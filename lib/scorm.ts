import { crc32 } from 'node:zlib'
import { LessonDoc, type Block } from './schema/lesson.ts'

/**
 * SCORM 1.2 export, prototype.
 *
 * One lesson becomes one SCO: a single self-contained index.html (no network,
 * no fonts fetched, so it runs inside an LMS that blocks outside requests) plus
 * imsmanifest.xml at the root of the zip. The page finds the LMS API the way
 * SCORM 1.2 says (walk window.parent, then window.opener), calls LMSInitialize,
 * marks the lesson "incomplete", and once every knowledge check is answered
 * writes the score and sets "completed", then LMSCommit. LMSFinish runs on
 * pagehide. On a later visit to a completed lesson the recorded score stays
 * and new answers are added after the earlier ones. Without an LMS the page still works and says it is in preview.
 *
 * Resume: each answer is also kept in cmi.suspend_data, and a learner who
 * leaves before the end exits with "suspend". On the next visit the answered
 * checks come back answered (same choice, same feedback) and only the rest are
 * left to do; the score at the end counts both visits.
 *
 * A "select all that apply" check is answered with a button once the learner
 * has chosen. It earns the same partial credit as on the platform (scoreItem in
 * lib/assessment/scoring.ts); the LMS interaction says "correct" only for the
 * exact set, and student_response lists the choices as "0,2".
 *
 * Known limits:
 * - Resume brings back the knowledge checks only, not the scroll position or
 *   the scenario and sort cards already opened.
 * - A retake keeps the first score: once the lesson is "completed", a later
 *   visit with a higher score does not replace the recorded one.
 * - practice_sim is not inside the package: the learner sees a note that the
 *   exercise runs on the platform (no link), and the CLI lists the block.
 * - sort_buckets is practice: each card asks for its group and says right or
 *   wrong with the reason, but it is not part of the LMS score.
 * - SCORM 1.2 caps cmi.suspend_data at 4096 characters. One saved answer
 *   costs about 22 (an item key like CS-01-KC-01 plus [choice, 0|1]), so
 *   roughly 180 checks fit in one lesson. Past the cap the page stops updating
 *   suspend_data (the last copy that fit stays, still valid JSON) instead of
 *   sending a value the LMS would cut or refuse; the score and the
 *   interactions are still recorded, only resume forgets the later answers.
 * - A lesson with no knowledge checks never completes from the page, and it
 *   exits with "" (not "suspend"): there is nothing to resume.
 *
 * One package per language: an LMS course usually has one language, and the
 * manifest's title and the page's dir follow it.
 */

export type ScormLocale = 'ar' | 'en'

/**
 * A knowledge-check item as the pipeline writes it. ItemDoc in lib/schema/item.ts
 * only accepts the demo course's MI-* keys, so draft items are checked here for
 * the fields the export reads.
 */
type ItemDoc = {
  key: string
  type: string
  formative?: boolean
  stemAr: string
  stemEn: string
  rationaleAr?: string
  rationaleEn?: string
  options: { textAr: string; textEn: string; isCorrect: boolean; feedbackAr?: string; feedbackEn?: string }[]
}

function readItems(json: unknown): ItemDoc[] {
  const items = (json as { items?: unknown })?.items
  if (!Array.isArray(items) || items.length === 0) throw new Error('items.json has no items')
  return items.map((raw) => {
    const it = raw as ItemDoc
    if (typeof it.key !== 'string' || !Array.isArray(it.options) || it.options.length < 2) {
      throw new Error(`item ${String(it?.key)} is missing a key or options`)
    }
    // A package is content handed to someone else's LMS: a scored item would
    // leave with its answer key in the page. Only formative checks go.
    if (it.formative !== true) throw new Error(`item ${it.key} is not formative; scored items are never exported`)
    if (it.type === 'MCQ_SINGLE' && it.options.filter((o) => o.isCorrect).length !== 1) {
      throw new Error(`item ${it.key} needs exactly one correct option`)
    }
    if (it.type === 'MULTI_SELECT') {
      const right = it.options.filter((o) => o.isCorrect).length
      if (right < 2 || right === it.options.length) {
        throw new Error(`item ${it.key} needs at least two correct options and at least one wrong one`)
      }
    }
    return it
  })
}

export type ScormFile = { name: string; data: Buffer }

export type ScormResult = { files: ScormFile[]; skipped: string[]; checks: number }

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** The small markdown subset the pipeline emits: paragraphs, "- " lists, **bold**. */
export function mdToHtml(md: string): string {
  const inline = (s: string) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  return md
    .split(/\n{2,}/)
    .map((para) => {
      const lines = para.split('\n')
      if (lines.every((l) => /^\s*[-*] /.test(l))) {
        return `<ul>${lines.map((l) => `<li>${inline(l.replace(/^\s*[-*] /, ''))}</li>`).join('')}</ul>`
      }
      return `<p>${lines.map(inline).join('<br>')}</p>`
    })
    .join('\n')
}

const T = {
  ar: {
    l1: 'المستوى الأول', l2: 'المستوى الثاني', l3: 'المستوى الثالث',
    tip: 'نصيحة عملية', takeaways: 'الخلاصة', example: 'مثال محلول', why: 'لماذا',
    answer: 'الخلاصة', check: 'سؤال للتحقق', scenario: 'موقف', minutes: 'دقيقة',
    sort: 'صنّف', sortHow: 'لكل بطاقة، اختر التصنيف الذي تنتمي إليه.', sortNamed: 'التصنيف الصحيح: ',
    preview: 'معاينة: لم يُعثر على نظام إدارة تعلّم، فلن يُسجَّل التقدّم.',
    done: 'أنهيت الأسئلة. سُجِّل الدرس مكتملاً.', donePlain: 'أنهيت أسئلة الدرس.',
    right: 'إجابة صحيحة.', wrong: 'ليست الإجابة الصحيحة.',
    all: 'اختر كل ما ينطبق.', submit: 'تحقّق من إجابتي', part: 'إجابة صحيحة جزئيًا.',
    optRight: 'صحيح', optWrong: 'غير صحيح', chose: ' — اخترتها',
    practice: 'تدريب تطبيقي',
    practiceNote: 'هذا الجزء تدريب تفاعلي يعمل على منصة مسار، وليس داخل هذه الحزمة. اسأل مسؤول التدريب عن طريقة الوصول إليه.',
  },
  en: {
    l1: 'Level 1', l2: 'Level 2', l3: 'Level 3',
    tip: 'On the job', takeaways: 'Takeaways', example: 'Worked example', why: 'Why',
    answer: 'Answer', check: 'Knowledge check', scenario: 'Scenario', minutes: 'min',
    sort: 'Sort', sortHow: 'For each card, choose the group it belongs to.', sortNamed: 'Correct group: ',
    preview: 'Preview: no LMS found, so progress is not recorded.',
    done: 'All questions answered. The lesson is recorded as completed.', donePlain: 'All questions answered.',
    right: 'Correct answer.', wrong: 'Not the correct answer.',
    all: 'Select all that apply.', submit: 'Check my answer', part: 'Partly correct.',
    optRight: 'Correct', optWrong: 'Not correct', chose: ' — you chose this',
    practice: 'Applied practice',
    practiceNote: 'This part is an interactive exercise that runs on the Masār platform and is not inside this package. Ask your training lead how to reach it.',
  },
} as const

function renderCheck(item: ItemDoc, loc: ScormLocale, t: (typeof T)[ScormLocale]): string {
  const pick = (ar: string, en: string) => (loc === 'ar' ? ar : en)
  const multi = item.type === 'MULTI_SELECT'
  const opts = item.options
    .map(
      (o, i) =>
        `<li><button type="button" class="opt"${multi ? ' aria-pressed="false"' : ''} data-i="${i}" data-correct="${o.isCorrect ? 1 : 0}">${esc(
          pick(o.textAr, o.textEn),
        )}</button><div class="fb" hidden>${esc(pick(o.feedbackAr ?? '', o.feedbackEn ?? ''))}</div></li>`,
    )
    .join('')
  const words = multi
    ? ` data-multi="1" data-part="${esc(t.part)}" data-opt-right="${esc(t.optRight)}" data-opt-wrong="${esc(t.optWrong)}" data-chose="${esc(t.chose)}"`
    : ''
  return `<section class="kc" data-key="${esc(item.key)}" data-right="${esc(t.right)}" data-wrong="${esc(t.wrong)}"${words}><h3>${t.check}</h3><p class="stem">${esc(
    pick(item.stemAr, item.stemEn),
  )}</p>${multi ? `<p class="how">${t.all}</p>` : ''}<ol class="opts">${opts}</ol>${
    multi ? `<button type="button" class="go" disabled>${t.submit}</button>` : ''
  }<p class="why" hidden>${esc(pick(item.rationaleAr ?? '', item.rationaleEn ?? ''))}</p></section>`
}

function renderBlock(
  b: Block,
  loc: ScormLocale,
  items: Map<string, ItemDoc>,
  skipped: string[],
): string {
  const t = T[loc]
  const pick = (ar: string, en: string) => (loc === 'ar' ? ar : en)
  switch (b.type) {
    case 'heading': {
      const lvl = Math.min(Math.max(b.payload.level, 2), 4)
      return `<h${lvl}>${esc(pick(b.payload.textAr, b.payload.textEn))}</h${lvl}>`
    }
    case 'rich_text':
      return `<div class="prose">${mdToHtml(pick(b.payload.mdAr, b.payload.mdEn))}</div>`
    case 'definition_card':
      return `<dl class="card"><dt>${esc(pick(b.payload.termAr, b.payload.termEn))}</dt><dd>${esc(
        pick(b.payload.defAr, b.payload.defEn),
      )}</dd></dl>`
    case 'job_tip':
      return `<aside class="card tip"><strong>${t.tip}</strong>${mdToHtml(pick(b.payload.mdAr, b.payload.mdEn))}</aside>`
    case 'takeaways':
      return `<section class="card"><h3>${t.takeaways}</h3><ul>${(loc === 'ar'
        ? b.payload.itemsAr
        : b.payload.itemsEn
      )
        .map((s) => `<li>${esc(s)}</li>`)
        .join('')}</ul></section>`
    case 'worked_example':
      return `<section class="card"><h3>${t.example}</h3><p>${esc(pick(b.payload.promptAr, b.payload.promptEn))}</p><ol>${b.payload.steps
        .map(
          (s) =>
            `<li>${esc(pick(s.showAr, s.showEn))}<br><small><strong>${t.why}:</strong> ${esc(pick(s.whyAr, s.whyEn))}</small></li>`,
        )
        .join('')}</ol><p><strong>${t.answer}:</strong> ${esc(pick(b.payload.answerAr, b.payload.answerEn))}</p></section>`
    case 'scenario':
      return `<section class="card scn"><h3>${t.scenario}</h3><p>${esc(
        pick(b.payload.situationAr, b.payload.situationEn),
      )}</p><ol class="opts">${b.payload.decisions
        .map(
          (d) =>
            `<li><button type="button" class="dec">${esc(pick(d.optionAr, d.optionEn))}</button><div class="fb" hidden>${esc(
              pick(d.consequenceAr, d.consequenceEn),
            )}</div></li>`,
        )
        .join('')}</ol></section>`
    case 'knowledge_check': {
      const item = items.get(b.payload.itemRef)
      if (!item) throw new Error(`knowledge_check ${b.id} points at ${b.payload.itemRef}, which is not in items.json`)
      if (item.type !== 'MCQ_SINGLE' && item.type !== 'MULTI_SELECT') {
        skipped.push(`${b.id} (${item.type})`)
        return ''
      }
      return renderCheck(item, loc, t)
    }
    case 'process_flow':
      // The steps in their order. The live site can turn this into an ordering
      // exercise; here it is always the plain list, and the CLI says so.
      if (b.payload.interactive) skipped.push(`${b.id} (process_flow: shown as a list, not as the ordering exercise)`)
      return `<ol class="card flow">${b.payload.steps
        .map(
          (s) =>
            `<li><strong>${esc(pick(s.labelAr, s.labelEn))}</strong><br>${esc(pick(s.detailAr, s.detailEn))}</li>`,
        )
        .join('')}</ol>`
    case 'compare_table': {
      // A real table: the first cell of each row is its header, so a screen
      // reader says which row a value belongs to. The wrapper scrolls sideways
      // on a phone instead of squeezing the columns.
      const cell = (c: { textAr: string; textEn: string }) => esc(pick(c.textAr, c.textEn))
      return `<div class="card tbl" role="region" tabindex="0" aria-label="${esc(
        pick(b.payload.captionAr, b.payload.captionEn),
      )}"><table><caption>${esc(pick(b.payload.captionAr, b.payload.captionEn))}</caption><thead><tr>${b.payload.columns
        .map((c) => `<th scope="col">${esc(pick(c.labelAr, c.labelEn))}</th>`)
        .join('')}</tr></thead><tbody>${b.payload.rows
        .map(
          (r) =>
            `<tr>${r.map((c, i) => (i === 0 ? `<th scope="row">${cell(c)}</th>` : `<td>${cell(c)}</td>`)).join('')}</tr>`,
        )
        .join('')}</tbody></table></div>`
    }
    case 'sort_buckets': {
      // One question per card: the groups are its answer buttons. Same idea as
      // the site's pick-then-place, but with no state across cards, so it works
      // by keyboard and on a phone. Practice only: not counted in the score.
      const groups = b.payload.buckets.map((g) => ({ id: g.id, label: esc(pick(g.labelAr, g.labelEn)) }))
      return `<section class="card sort" data-right="${esc(t.right)}" data-wrong="${esc(t.wrong)}" data-named="${esc(t.sortNamed)}"><h3>${t.sort}</h3><p>${esc(
        t.sortHow,
      )}</p><ol class="cards">${b.payload.cards
        .map(
          (c) =>
            `<li class="sc"><p><strong>${esc(pick(c.textAr, c.textEn))}</strong></p><div class="grp" role="group" aria-label="${esc(
              pick(c.textAr, c.textEn),
            )}">${groups
              .map(
                (g) =>
                  `<button type="button" class="pick" data-correct="${g.id === c.bucketId ? 1 : 0}">${g.label}</button>`,
              )
              .join('')}</div><div class="fb" hidden>${esc(pick(c.whyAr, c.whyEn))}</div></li>`,
        )
        .join('')}</ol></section>`
    }
    case 'practice_sim':
      // The workbench reads its dataset from the database, so it cannot run
      // inside a self-contained SCO. The learner sees a plain note (no link:
      // nothing in the page reaches outside the LMS), and the block is still
      // listed as skipped so the CLI says the exercise itself is not inside.
      skipped.push(`${b.id} (${b.type})`)
      return `<section class="card sim" data-sim-slug="${esc(b.payload.simSlug)}"><h3>${t.practice}</h3><p>${t.practiceNote}</p></section>`
  }
}

const CSS = `
:root{color-scheme:light;--ink:#1d1d1b;--muted:#5b5b57;--line:#d9d6cf;--bg:#fbfaf7;--card:#fff;--ok:#1f6f43;--no:#9b2c2c;--acc:#2b4c7e}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.65 system-ui,-apple-system,"Segoe UI","Noto Sans Arabic",Tahoma,sans-serif}
main{max-width:720px;margin:0 auto;padding:24px 16px 64px}h1{font-size:1.6rem;line-height:1.3;margin:.2em 0}
.meta{color:var(--muted);font-size:.9rem}.level{margin-top:2.2rem;border-top:2px solid var(--ink);padding-top:.6rem;font-size:.85rem;letter-spacing:.04em;color:var(--muted)}
.card,.kc{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:14px 16px;margin:16px 0}.card dt{font-weight:700}.card dd{margin:4px 0 0}
.tip strong:first-child{display:block;color:var(--acc)}.flow{padding-inline-start:2.2em}.flow li{margin:8px 0}h3{font-size:1rem;margin:0 0 6px}
.tbl{overflow-x:auto}.tbl:focus-visible{outline:3px solid var(--acc);outline-offset:2px}table{border-collapse:collapse;width:100%;font-size:.95rem}caption{caption-side:top;text-align:start;font-weight:700;padding-bottom:6px}
th,td{border:1px solid var(--line);padding:8px 10px;text-align:start;vertical-align:top}thead th{background:var(--bg)}tbody th{font-weight:600}
.opts{list-style:none;padding:0;margin:8px 0}.opts li{margin:6px 0}
.cards{list-style:none;padding:0;margin:8px 0}.sc{border-top:1px solid var(--line);padding:10px 0}.sc p{margin:0 0 6px}
.grp{display:flex;flex-wrap:wrap;gap:8px}.grp button{width:auto;flex:1 1 9em}
button{font:inherit;text-align:start;width:100%;padding:10px 12px;border:1px solid var(--line);border-radius:8px;background:#fff;color:inherit;cursor:pointer}
button:focus-visible{outline:3px solid var(--acc);outline-offset:2px}button[disabled]{cursor:default}
.right{border-color:var(--ok);border-inline-start-width:5px}.wrong{border-color:var(--no);border-inline-start-width:5px}
.how{color:var(--muted);font-size:.95rem;margin:4px 0}.opt[aria-pressed="true"]:not([disabled]){border-color:var(--acc);box-shadow:inset 0 0 0 2px var(--acc)}
.opt[aria-pressed]::before{content:"\\2610";margin-inline-end:.5em}.opt[aria-pressed="true"]::before{content:"\\2611"}
.go{width:auto;margin:4px 0 8px;font-weight:600}.go[disabled]{color:var(--muted)}
.mark{font-weight:600}.verdict{font-weight:700;margin-inline-end:.4em}
.fb{padding:6px 12px;color:var(--muted);font-size:.95rem}.why{font-size:.95rem}
#lms{font-size:.85rem;color:var(--muted);border:1px dashed var(--line);padding:6px 10px;border-radius:6px}
`

/**
 * The SCORM 1.2 runtime. Kept as a plain string with no DOM work at the top
 * level beyond wiring, so tests can run it against a fake window and API.
 */
export const RUNTIME = `
(function (w) {
  function findAPI(win) {
    var n = 0;
    while (win && !win.API && win.parent && win.parent !== win && n < 10) { win = win.parent; n++; }
    return win && win.API ? win.API : null;
  }
  var api = findAPI(w) || (w.opener ? findAPI(w.opener) : null);
  var started = Date.now(), finished = false, live = false;
  function call(fn, a, b) { try { return api ? String(api[fn](a === undefined ? '' : a, b)) : ''; } catch (e) { return ''; } }
  function pad(n, l) { n = String(n); while (n.length < l) n = '0' + n; return n; }
  function span(ms) { var s = ms / 1000, h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    return pad(h, 4) + ':' + pad(m, 2) + ':' + (r < 10 ? '0' : '') + r.toFixed(2); }
  var total = 0, answered = 0, correct = 0, n = 0, doneBefore = false, saved = {};
  if (api) {
    live = call('LMSInitialize', '') === 'true';
    if (live) {
      var st = call('LMSGetValue', 'cmi.core.lesson_status');
      if (st === 'not attempted' || st === '') call('LMSSetValue', 'cmi.core.lesson_status', 'incomplete');
      // A second visit: keep the score the LMS already holds, and write new
      // answers after the ones recorded last time instead of over them.
      doneBefore = st === 'completed' || st === 'passed';
      var c = parseInt(call('LMSGetValue', 'cmi.interactions._count'), 10);
      if (c > 0) n = c;
      // Resume: answers kept from a visit that ended before the last check.
      if (!doneBefore) {
        try { var sd = JSON.parse(call('LMSGetValue', 'cmi.suspend_data') || '{}'); if (sd && sd.a) saved = sd.a; } catch (e) { saved = {}; }
      }
      call('LMSCommit', '');
    }
  }
  var M = w.MasarScorm = {
    live: function () { return live; },
    setTotal: function (t) { total = t; },
    // An answer kept from the last visit: [choice, credit 0 to 1], or null. It
    // counts again for the score, but nothing is sent to the LMS twice.
    restore: function (key, ok) {
      var s = saved[key];
      if (!s || typeof s[0] !== 'string' || (ok && !ok(s[0]))) return null;
      answered++; if (s[1] > 0 && s[1] <= 1) correct += s[1];
      return s;
    },
    // credit: true/false, or a part of 1 for "select all that apply".
    answer: function (key, choice, credit) {
      credit = Math.round(Number(credit) * 10000) / 10000;
      answered++; correct += credit;
      saved[key] = [String(choice), credit];
      if (live) {
        // SCORM 1.2 caps suspend_data at 4096 characters: never send more.
        var sd = JSON.stringify({ a: saved });
        if (sd.length <= 4096) call('LMSSetValue', 'cmi.suspend_data', sd);
        var p = 'cmi.interactions.' + (n++) + '.';
        call('LMSSetValue', p + 'id', key);
        call('LMSSetValue', p + 'type', 'choice');
        call('LMSSetValue', p + 'student_response', String(choice));
        call('LMSSetValue', p + 'result', credit === 1 ? 'correct' : 'wrong');
      }
      if (M.complete()) {
        if (live && !doneBefore) {
          call('LMSSetValue', 'cmi.core.score.min', '0');
          call('LMSSetValue', 'cmi.core.score.max', '100');
          call('LMSSetValue', 'cmi.core.score.raw', String(Math.round((100 * correct) / total)));
          call('LMSSetValue', 'cmi.core.lesson_status', 'completed');
          call('LMSCommit', '');
        }
        return true;
      }
      if (live) call('LMSCommit', '');
      return false;
    },
    finish: function () {
      if (!live || finished) return; finished = true;
      call('LMSSetValue', 'cmi.core.session_time', span(Date.now() - started));
      // "suspend" asks the LMS to resume next time; a finished lesson (also
      // when it is only reopened to read), or one with no checks, exits normally.
      call('LMSSetValue', 'cmi.core.exit', !doneBefore && total > 0 && answered < total ? 'suspend' : '');
      call('LMSCommit', ''); call('LMSFinish', '');
    },
    complete: function () { return total > 0 && answered >= total; },
    span: span
  };
  w.addEventListener('pagehide', M.finish);
  w.addEventListener('beforeunload', M.finish);
})(window);
`

const WIRING = `
(function (d, M) {
  var lms = d.getElementById('lms');
  if (lms && !M.live()) lms.hidden = false;
  var checks = d.querySelectorAll('.kc');
  M.setTotal(checks.length);
  function show(kc, btns, b, right) {
    Array.prototype.forEach.call(btns, function (x) { x.disabled = true; if (x.getAttribute('data-correct') === '1') x.classList.add('right'); });
    function say(x, word) {
      var fb = x.parentNode.querySelector('.fb'), v = d.createElement('span');
      v.className = 'verdict'; v.textContent = kc.getAttribute(word);
      fb.insertBefore(v, fb.firstChild); fb.hidden = false; return fb;
    }
    say(b, right ? 'data-right' : 'data-wrong').setAttribute('role', 'status');
    if (!right) {
      b.classList.add('wrong');
      // Name the correct option in words too, not only by its green border.
      Array.prototype.forEach.call(btns, function (x) { if (x.getAttribute('data-correct') === '1') say(x, 'data-right'); });
    }
    kc.querySelector('.why').hidden = false;
  }
  // "Select all that apply": toggles, then one button. Every option then says
  // in words whether it belongs, and which ones the learner chose.
  function multi(kc) {
    var btns = Array.prototype.slice.call(kc.querySelectorAll('.opt')), key = kc.getAttribute('data-key'), go = kc.querySelector('.go');
    function on(b) { return b.getAttribute('aria-pressed') === 'true'; }
    function reveal() {
      var need = 0, hits = 0, miss = 0;
      btns.forEach(function (b) {
        var ok = b.getAttribute('data-correct') === '1', fb = b.parentNode.querySelector('.fb'), v = d.createElement('span');
        if (ok) need++;
        if (on(b)) { if (ok) hits++; else miss++; }
        b.disabled = true; if (ok) b.classList.add('right'); else if (on(b)) b.classList.add('wrong');
        v.className = 'mark'; v.textContent = kc.getAttribute(ok ? 'data-opt-right' : 'data-opt-wrong') + (on(b) ? kc.getAttribute('data-chose') : '') + (fb.textContent.trim() ? ': ' : '');
        fb.insertBefore(v, fb.firstChild); fb.hidden = false;
      });
      var credit = Math.max(0, hits - miss) / need, why = kc.querySelector('.why'), w = d.createElement('span');
      w.className = 'verdict'; w.textContent = kc.getAttribute(credit === 1 ? 'data-right' : credit > 0 ? 'data-part' : 'data-wrong');
      why.insertBefore(w, why.firstChild); why.hidden = false; why.setAttribute('role', 'status'); go.hidden = true;
      return credit;
    }
    function at(i) { return btns.filter(function (b) { return b.getAttribute('data-i') === i; })[0]; }
    var was = M.restore(key, function (c) { return c.split(',').every(at); });
    if (was) { was[0].split(',').forEach(function (i) { at(i).setAttribute('aria-pressed', 'true'); }); reveal(); }
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        b.setAttribute('aria-pressed', on(b) ? 'false' : 'true'); go.disabled = !btns.some(on);
      });
    });
    go.addEventListener('click', function () {
      var picked = btns.filter(on).map(function (b) { return b.getAttribute('data-i'); }).join(',');
      if (M.answer(key, picked, reveal())) d.getElementById('done').hidden = false;
    });
  }
  Array.prototype.forEach.call(checks, function (kc) {
    if (kc.getAttribute('data-multi')) return multi(kc);
    var btns = kc.querySelectorAll('.opt'), key = kc.getAttribute('data-key');
    var pick = function (c) { return kc.querySelector('.opt[data-i="' + c + '"]'); };
    var was = M.restore(key, pick);
    if (was) { var wb = pick(was[0]); show(kc, btns, wb, wb.getAttribute('data-correct') === '1'); }
    Array.prototype.forEach.call(btns, function (b) {
      b.addEventListener('click', function () {
        var right = b.getAttribute('data-correct') === '1';
        show(kc, btns, b, right);
        if (M.answer(key, b.getAttribute('data-i'), right)) d.getElementById('done').hidden = false;
      });
    });
  });
  if (M.complete()) d.getElementById('done').hidden = false;
  // sort_buckets: practice, so nothing goes to the LMS.
  Array.prototype.forEach.call(d.querySelectorAll('.sort .sc'), function (sc) {
    var sec = sc.parentNode.parentNode, btns = sc.querySelectorAll('.pick');
    Array.prototype.forEach.call(btns, function (b) {
      b.addEventListener('click', function () {
        var right = b.getAttribute('data-correct') === '1';
        Array.prototype.forEach.call(btns, function (x) { x.disabled = true; if (x.getAttribute('data-correct') === '1') x.classList.add('right'); });
        if (!right) b.classList.add('wrong');
        var fb = sc.querySelector('.fb'), v = d.createElement('span');
        v.className = 'verdict'; v.textContent = sec.getAttribute(right ? 'data-right' : 'data-wrong');
        // Name the correct group in words too, not only by its green border.
        if (!right) v.textContent += ' ' + sec.getAttribute('data-named') + sc.querySelector('.pick[data-correct="1"]').textContent + '.';
        fb.insertBefore(v, fb.firstChild); fb.hidden = false; fb.setAttribute('role', 'status');
      });
    });
  });
  Array.prototype.forEach.call(d.querySelectorAll('.dec'), function (b) {
    b.addEventListener('click', function () { b.parentNode.querySelector('.fb').hidden = false; b.setAttribute('aria-expanded', 'true'); });
  });
})(document, window.MasarScorm);
`

/**
 * `plain: true` gives the same page for reading in a browser with no LMS: the
 * "preview, nothing is recorded" line is left out and the closing line makes no
 * claim about a record. files[1] is then the page to hand over on its own.
 *
 * `meta: false` leaves out the line under the title (estimated minutes and
 * objective code): the minutes are an estimate, not a measurement, and the code
 * means nothing to a client.
 */
export function buildScorm(
  lessonJson: unknown,
  itemsJson: unknown,
  loc: ScormLocale,
  opts: { plain?: boolean; meta?: boolean } = {},
): ScormResult {
  const lesson = LessonDoc.parse(lessonJson)
  const items = new Map(readItems(itemsJson).map((i) => [i.key, i]))
  const t = T[loc]
  const skipped: string[] = []
  const title = loc === 'ar' ? lesson.titleAr : lesson.titleEn
  const code = String(lesson.objectives[0] ?? lesson.slug).toLowerCase()

  const levels = (['l1', 'l2', 'l3'] as const)
    .filter((k) => lesson.blocks[k]?.length)
    .map(
      (k) =>
        `<p class="level">${t[k]}</p>\n${lesson.blocks[k]!.map((b) => renderBlock(b, loc, items, skipped)).join('\n')}`,
    )
    .join('\n')
  const checks = (levels.match(/class="kc"/g) ?? []).length

  const html = `<!doctype html>
<html lang="${loc}" dir="${loc === 'ar' ? 'rtl' : 'ltr'}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><style>${CSS}</style></head>
<body><main>
${opts.plain ? '' : `<p id="lms" hidden>${t.preview}</p>\n`}<h1>${esc(title)}</h1>
${opts.meta === false ? '' : `<p class="meta">${lesson.estMinutes} ${t.minutes} · ${esc(lesson.objectives.join(', '))}</p>\n`}${levels}
<p id="done" class="card" hidden>${opts.plain ? t.donePlain : t.done}</p>
</main>
<script>${RUNTIME}</script>
<script>${WIRING}</script>
</body></html>
`

  const id = `masar-${code}-${loc}`
  const manifest = `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="${id}" version="1.0"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">
  <metadata><schema>ADL SCORM</schema><schemaversion>1.2</schemaversion></metadata>
  <organizations default="org-${id}">
    <organization identifier="org-${id}">
      <title>${esc(title)}</title>
      <item identifier="item-${id}" identifierref="res-${id}" isvisible="true">
        <title>${esc(title)}</title>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="res-${id}" type="webcontent" adlcp:scormtype="sco" href="index.html">
      <file href="index.html"/>
    </resource>
  </resources>
</manifest>
`
  return {
    // imsmanifest.xml first and at the root: some LMSs only look there.
    files: [
      { name: 'imsmanifest.xml', data: Buffer.from(manifest, 'utf-8') },
      { name: 'index.html', data: Buffer.from(html, 'utf-8') },
    ],
    skipped,
    checks,
  }
}

/**
 * A stored (uncompressed) zip. The package is two small text files, so
 * compression buys nothing and this avoids a dependency. Fixed DOS time
 * (1980-01-01) keeps the bytes the same for the same input.
 */
export function zipStore(files: ScormFile[]): Buffer {
  const locals: Buffer[] = []
  const centrals: Buffer[] = []
  let offset = 0
  for (const f of files) {
    const name = Buffer.from(f.name, 'utf-8')
    const crc = crc32(f.data) >>> 0
    const lh = Buffer.alloc(30)
    lh.writeUInt32LE(0x04034b50, 0)
    lh.writeUInt16LE(20, 4) // version needed
    lh.writeUInt16LE(0x0800, 6) // UTF-8 names
    lh.writeUInt16LE(0, 8) // stored
    lh.writeUInt16LE(0, 10) // time
    lh.writeUInt16LE(0x21, 12) // date 1980-01-01
    lh.writeUInt32LE(crc, 14)
    lh.writeUInt32LE(f.data.length, 18)
    lh.writeUInt32LE(f.data.length, 22)
    lh.writeUInt16LE(name.length, 26)
    lh.writeUInt16LE(0, 28)
    locals.push(lh, name, f.data)

    const ch = Buffer.alloc(46)
    ch.writeUInt32LE(0x02014b50, 0)
    ch.writeUInt16LE(20, 4)
    ch.writeUInt16LE(20, 6)
    ch.writeUInt16LE(0x0800, 8)
    ch.writeUInt16LE(0, 10)
    ch.writeUInt16LE(0, 12)
    ch.writeUInt16LE(0x21, 14)
    ch.writeUInt32LE(crc, 16)
    ch.writeUInt32LE(f.data.length, 20)
    ch.writeUInt32LE(f.data.length, 24)
    ch.writeUInt16LE(name.length, 28)
    ch.writeUInt32LE(offset, 42)
    centrals.push(ch, name)
    offset += 30 + name.length + f.data.length
  }
  const cd = Buffer.concat(centrals)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(files.length, 8)
  end.writeUInt16LE(files.length, 10)
  end.writeUInt32LE(cd.length, 12)
  end.writeUInt32LE(offset, 16)
  return Buffer.concat([...locals, cd, end])
}
