import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { describe, expect, it } from 'vitest'
import { buildScorm, mdToHtml, RUNTIME, zipStore } from '@/lib/scorm'

const DIR = 'pipeline/out/lesson-cs-01/v1'
const lesson = JSON.parse(readFileSync(`${DIR}/lesson.json`, 'utf-8'))
const items = JSON.parse(readFileSync(`${DIR}/items.json`, 'utf-8'))

/** Names of the entries in a zip, read from its central directory. */
function zipNames(buf: Buffer): string[] {
  const end = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]))
  const count = buf.readUInt16LE(end + 10)
  let p = buf.readUInt32LE(end + 16)
  const names: string[] = []
  for (let i = 0; i < count; i++) {
    expect(buf.readUInt32LE(p)).toBe(0x02014b50)
    const n = buf.readUInt16LE(p + 28)
    const extra = buf.readUInt16LE(p + 30)
    const comment = buf.readUInt16LE(p + 32)
    names.push(buf.subarray(p + 46, p + 46 + n).toString('utf-8'))
    p += 46 + n + extra + comment
  }
  return names
}

describe('SCORM 1.2 export', () => {
  it('puts imsmanifest.xml at the root of the zip, next to the one SCO page', () => {
    const { files } = buildScorm(lesson, items, 'en')
    expect(zipNames(zipStore(files))).toEqual(['imsmanifest.xml', 'index.html'])
  })

  it('declares SCORM 1.2 and points the item at a sco resource', () => {
    const manifest = buildScorm(lesson, items, 'ar').files[0].data.toString('utf-8')
    expect(manifest).toContain('<schemaversion>1.2</schemaversion>')
    expect(manifest).toContain('adlcp:scormtype="sco" href="index.html"')
    expect(manifest).toContain(lesson.titleAr)
  })

  it('renders every knowledge check of CS-01 and leaves nothing out', () => {
    const { checks, skipped, files } = buildScorm(lesson, items, 'ar')
    expect(checks).toBe(2)
    expect(skipped).toEqual([])
    const html = files[1].data.toString('utf-8')
    expect(html).toContain('dir="rtl"')
    // Self-contained: no request leaves the LMS.
    expect(html).not.toMatch(/(src|href)="https?:/)
  })

  it('renders a process_flow as its steps in order', () => {
    const withFlow = structuredClone(lesson)
    withFlow.blocks.l1.push({
      id: 'b_l1_flow_test',
      type: 'process_flow',
      objectiveId: lesson.objectives[0],
      payload: {
        steps: [
          { id: 's1', labelAr: 'أولاً', labelEn: 'First', detailAr: 'اسمع', detailEn: 'Listen' },
          { id: 's2', labelAr: 'ثانياً', labelEn: 'Second', detailAr: 'أقرّ', detailEn: 'Acknowledge' },
        ],
      },
    })
    const { files, skipped } = buildScorm(withFlow, items, 'en')
    expect(skipped).toEqual([])
    expect(files[1].data.toString('utf-8')).toMatch(/<ol class="card flow"><li><strong>First<\/strong><br>Listen<\/li><li><strong>Second/)
  })

  it('renders a compare_table as a table with column and row headers', () => {
    const cell = (en: string) => ({ textAr: `${en} (ع)`, textEn: en })
    const withTable = structuredClone(lesson)
    withTable.blocks.l1.push({
      id: 'b_l1_table_test',
      type: 'compare_table',
      objectiveId: lesson.objectives[0],
      payload: {
        captionAr: 'مقارنة',
        captionEn: 'Refund or <replacement>',
        columns: [
          { labelAr: 'الحالة', labelEn: 'Case' },
          { labelAr: 'الإجراء', labelEn: 'Action' },
        ],
        rows: [
          [cell('Within 14 days'), cell('Refund')],
          [cell('After 14 days'), cell('Replacement')],
        ],
      },
    })
    const { files, skipped } = buildScorm(withTable, items, 'en')
    expect(skipped).toEqual([])
    const html = files[1].data.toString('utf-8')
    expect(html).toContain('<caption>Refund or &lt;replacement&gt;</caption>')
    expect(html).toContain('<th scope="col">Case</th><th scope="col">Action</th>')
    expect(html).toContain('<tr><th scope="row">After 14 days</th><td>Replacement</td></tr>')
    const ar = buildScorm(withTable, items, 'ar').files[1].data.toString('utf-8')
    expect(ar).toContain('<th scope="row">Within 14 days (ع)</th><td>Refund (ع)</td>')
  })

  it('shows practice_sim as a note with no link, and still lists it as not inside the package', () => {
    const withSim = structuredClone(lesson)
    withSim.levels = [...new Set([...withSim.levels, 'L3'])]
    withSim.blocks.l3 = [
      ...(withSim.blocks.l3 ?? []),
      { id: 'b_l3_sim_test', type: 'practice_sim', objectiveId: lesson.objectives[0], payload: { simSlug: 'claim-review' } },
    ]
    const { files, skipped, checks } = buildScorm(withSim, items, 'en')
    expect(skipped).toEqual(['b_l3_sim_test (practice_sim)'])
    expect(checks).toBe(buildScorm(lesson, items, 'en').checks)
    const html = files[1].data.toString('utf-8')
    expect(html).toContain('<section class="card sim" data-sim-slug="claim-review"><h3>Applied practice</h3>')
    expect(html).toContain('not inside this package')
    expect(html).not.toMatch(/(src|href)="https?:/)
    expect(html).not.toContain('/practice/claim-review')
    const ar = buildScorm(withSim, items, 'ar').files[1].data.toString('utf-8')
    expect(ar).toContain('<h3>تدريب تطبيقي</h3>')
  })

  it('renders sort_buckets as one question per card with the groups as answers', () => {
    const { files, skipped, checks } = buildScorm(withSort(), items, 'en')
    expect(skipped).toEqual([])
    expect(checks).toBe(buildScorm(lesson, items, 'en').checks)
    const html = files[1].data.toString('utf-8')
    expect(html).toContain('<h3>Sort</h3>')
    expect(html).toContain(
      '<div class="grp" role="group" aria-label="Item 6 days old"><button type="button" class="pick" data-correct="0">Refund</button><button type="button" class="pick" data-correct="1">Replace &amp; repair</button></div>',
    )
    const ar = buildScorm(withSort(), items, 'ar').files[1].data.toString('utf-8')
    expect(ar).toContain('<strong>مضى 30 يومًا</strong>')
  })

  it('escapes content and turns **bold** into strong', () => {
    expect(mdToHtml('a <b> **c**\n\n- x\n- y')).toBe('<p>a &lt;b&gt; <strong>c</strong></p>\n<ul><li>x</li><li>y</li></ul>')
  })

  it('initialises, scores, completes and finishes against a 1.2 API', () => {
    const calls: string[] = []
    const store: Record<string, string> = { 'cmi.core.lesson_status': 'not attempted' }
    const API = {
      LMSInitialize: () => (calls.push('init'), 'true'),
      LMSGetValue: (k: string) => store[k] ?? '',
      LMSSetValue: (k: string, v: string) => ((store[k] = v), 'true'),
      LMSCommit: () => (calls.push('commit'), 'true'),
      LMSFinish: () => (calls.push('finish'), 'true'),
    }
    const handlers: Record<string, () => void> = {}
    const win: Record<string, unknown> = { API, addEventListener: (e: string, f: () => void) => (handlers[e] = f) }
    win.parent = win
    runInNewContext(RUNTIME, { window: win })
    const M = win.MasarScorm as {
      setTotal(n: number): void
      answer(k: string, c: string, r: boolean): boolean
    }
    expect(store['cmi.core.lesson_status']).toBe('incomplete')
    M.setTotal(2)
    expect(M.answer('CS-01-KC-01', '1', true)).toBe(false)
    expect(M.answer('CS-01-KC-02', '0', false)).toBe(true)
    expect(store['cmi.core.lesson_status']).toBe('completed')
    expect(store['cmi.core.score.raw']).toBe('50')
    expect(store['cmi.interactions.1.result']).toBe('wrong')
    handlers.pagehide()
    handlers.beforeunload()
    expect(store['cmi.core.session_time']).toMatch(/^\d{4}:\d{2}:\d{2}\.\d{2}$/)
    expect(calls.filter((c) => c === 'finish')).toHaveLength(1)
  })

  it('on a second visit keeps the recorded score and adds answers after the earlier ones', () => {
    const store: Record<string, string> = {
      'cmi.core.lesson_status': 'completed',
      'cmi.core.score.raw': '100',
      'cmi.interactions._count': '2',
      'cmi.interactions.0.result': 'correct',
    }
    const API = {
      LMSInitialize: () => 'true',
      LMSGetValue: (k: string) => store[k] ?? '',
      LMSSetValue: (k: string, v: string) => ((store[k] = v), 'true'),
      LMSCommit: () => 'true',
      LMSFinish: () => 'true',
    }
    const win: Record<string, unknown> = { API, addEventListener: () => {} }
    win.parent = win
    runInNewContext(RUNTIME, { window: win })
    const M = win.MasarScorm as { setTotal(n: number): void; answer(k: string, c: string, r: boolean): boolean }
    M.setTotal(2)
    M.answer('CS-01-KC-01', '0', false)
    expect(M.answer('CS-01-KC-02', '0', false)).toBe(true)
    expect(store['cmi.interactions.0.result']).toBe('correct')
    expect(store['cmi.interactions.2.result']).toBe('wrong')
    expect(store['cmi.interactions.3.id']).toBe('CS-01-KC-02')
    expect(store['cmi.core.score.raw']).toBe('100')
    expect(store['cmi.core.lesson_status']).toBe('completed')
  })

  it('finds the API in a parent frame', () => {
    const top: Record<string, unknown> = { API: { LMSInitialize: () => 'true', LMSGetValue: () => 'incomplete', LMSSetValue: () => 'true', LMSCommit: () => 'true', LMSFinish: () => 'true' } }
    top.parent = top
    const win: Record<string, unknown> = { parent: top, addEventListener: () => {} }
    runInNewContext(RUNTIME, { window: win })
    expect((win.MasarScorm as { live(): boolean }).live()).toBe(true)
  })
})

describe('plain page for a browser with no LMS', () => {
  it('leaves out the minutes and objective code only when asked', () => {
    const page = (opts: { plain: boolean; meta?: boolean }) =>
      buildScorm(lesson, items, 'en', opts).files[1].data.toString('utf-8')
    const line = `<p class="meta">${lesson.estMinutes} min · ${lesson.objectives.join(', ')}</p>\n`
    expect(page({ plain: true })).toContain(line)
    expect(page({ plain: true, meta: false })).toBe(page({ plain: true }).replace(line, ''))
  })

  it('drops the LMS wording and still marks answers', async () => {
    type Dom = { window: Window & typeof globalThis }
    type Ctor = new (html: string, o: { runScripts: string }) => Dom
    const { JSDOM } = (await import(/* untyped */ 'jsdom' as string)) as { JSDOM: Ctor }
    const html = buildScorm(lesson, items, 'en', { plain: true }).files[1].data.toString('utf-8')
    expect(html).not.toMatch(/LMS found|recorded as completed/)
    const d = new JSDOM(html, { runScripts: 'dangerously' }).window.document
    expect(d.getElementById('lms')).toBeNull()
    for (const kc of d.querySelectorAll('.kc')) (kc.querySelector('[data-correct="1"]') as HTMLButtonElement).click()
    expect(d.getElementById('done')!.hidden).toBe(false)
    expect(d.getElementById('done')!.textContent).toBe('All questions answered.')
  })
})

function withSort() {
  const l = structuredClone(lesson)
  l.blocks.l2.push({
    id: 'b_l2_sort_test',
    type: 'sort_buckets',
    objectiveId: lesson.objectives[0],
    payload: {
      buckets: [
        { id: 'refund', labelAr: 'استرداد', labelEn: 'Refund' },
        { id: 'replace', labelAr: 'استبدال وإصلاح', labelEn: 'Replace & repair' },
      ],
      cards: [
        { id: 'c1', textAr: 'مضى 6 أيام', textEn: 'Item 6 days old', bucketId: 'replace', whyAr: 'سبب 1', whyEn: 'Reason one' },
        { id: 'c2', textAr: 'مضى 30 يومًا', textEn: 'Item 30 days old', bucketId: 'refund', whyAr: 'سبب 2', whyEn: 'Reason two' },
      ],
    },
  })
  return l
}

describe('SCORM page in a browser DOM', () => {
  it('answers both checks, says right or wrong in words, and marks the lesson completed', async () => {
    // jsdom ships without types here; only the constructor is used.
    type Dom = { window: Window & typeof globalThis }
    type Ctor = new (html: string, o: { runScripts: string; beforeParse(w: Window): void }) => Dom
    const { JSDOM } = (await import(/* untyped */ 'jsdom' as string)) as { JSDOM: Ctor }
    const html = buildScorm(lesson, items, 'en').files[1].data.toString('utf-8')
    const store: Record<string, string> = {}
    const dom = new JSDOM(html, {
      runScripts: 'dangerously',
      beforeParse(w: Window) {
        ;(w as unknown as { API: unknown }).API = {
          LMSInitialize: () => 'true',
          LMSGetValue: (k: string) => store[k] ?? 'not attempted',
          LMSSetValue: (k: string, v: string) => ((store[k] = v), 'true'),
          LMSCommit: () => 'true',
          LMSFinish: () => 'true',
        }
      },
    })
    const d = dom.window.document
    expect(d.getElementById('lms')!.hidden).toBe(true)
    const checks = [...d.querySelectorAll('.kc')]
    // First check: the correct option. Second: a wrong one.
    ;(checks[0].querySelector('[data-correct="1"]') as HTMLButtonElement).click()
    ;(checks[1].querySelector('[data-correct="0"]') as HTMLButtonElement).click()
    const said = (kc: Element, sel: string) => kc.querySelector(sel)!.parentNode!.querySelector('.verdict')?.textContent
    expect(said(checks[0], '[data-correct="1"]')).toBe('Correct answer.')
    expect(checks[0].querySelectorAll('.verdict')).toHaveLength(1)
    // After a wrong answer the correct option is named in words too, with its
    // feedback open, and only the chosen option is announced.
    expect(said(checks[1], '.wrong')).toBe('Not the correct answer.')
    expect(said(checks[1], '[data-correct="1"]')).toBe('Correct answer.')
    expect(checks[1].querySelectorAll('.verdict')).toHaveLength(2)
    expect([...checks[1].querySelectorAll<HTMLElement>('.fb')].filter((f) => !f.hidden)).toHaveLength(2)
    expect(checks[1].querySelectorAll('[role="status"]')).toHaveLength(1)
    expect(d.getElementById('done')!.hidden).toBe(false)
    expect(store['cmi.core.lesson_status']).toBe('completed')
    expect(store['cmi.core.score.raw']).toBe('50')
    // A second click on an answered check changes nothing.
    ;(checks[0].querySelector('.opt') as HTMLButtonElement).click()
    expect(d.querySelectorAll('.verdict')).toHaveLength(3)
  })

  it('resumes: answers come back from suspend_data, exit is suspend until the end, score counts both visits', async () => {
    type Dom = { window: Window & typeof globalThis }
    type Ctor = new (html: string, o: { runScripts: string; beforeParse(w: Window): void }) => Dom
    const { JSDOM } = (await import(/* untyped */ 'jsdom' as string)) as { JSDOM: Ctor }
    const html = buildScorm(lesson, items, 'en').files[1].data.toString('utf-8')
    const store: Record<string, string> = { 'cmi.core.lesson_status': 'not attempted' }
    const open = () =>
      new JSDOM(html, {
        runScripts: 'dangerously',
        beforeParse(w: Window) {
          ;(w as unknown as { API: unknown }).API = {
            LMSInitialize: () => 'true',
            LMSGetValue: (k: string) => store[k] ?? '',
            LMSSetValue: (k: string, v: string) => ((store[k] = v), 'true'),
            LMSCommit: () => 'true',
            LMSFinish: () => 'true',
          }
        },
      })
    // Visit 1: answer only the first check (right), then leave.
    const one = open()
    const first = one.window.document.querySelectorAll('.kc')[0]
    ;(first.querySelector('[data-correct="1"]') as HTMLButtonElement).click()
    one.window.dispatchEvent(new one.window.Event('pagehide'))
    expect(store['cmi.core.exit']).toBe('suspend')
    expect(store['cmi.core.lesson_status']).toBe('incomplete')
    expect(JSON.parse(store['cmi.suspend_data']).a).toEqual({ [first.getAttribute('data-key')!]: [first.querySelector('[data-correct="1"]')!.getAttribute('data-i'), 1] })
    store['cmi.interactions._count'] = '1'
    // Visit 2: the first check is shown answered, the second is still open.
    const two = open()
    const d = two.window.document
    const checks = [...d.querySelectorAll('.kc')]
    expect(checks[0].querySelector('.verdict')!.textContent).toBe('Correct answer.')
    expect((checks[0].querySelector('.opt') as HTMLButtonElement).disabled).toBe(true)
    expect(checks[1].querySelector('.verdict')).toBeNull()
    expect(d.getElementById('done')!.hidden).toBe(true)
    ;(checks[1].querySelector('[data-correct="0"]') as HTMLButtonElement).click()
    expect(store['cmi.core.lesson_status']).toBe('completed')
    expect(store['cmi.core.score.raw']).toBe('50')
    expect(store['cmi.interactions.1.id']).toBe(checks[1].getAttribute('data-key'))
    expect(store['cmi.interactions.2.id']).toBeUndefined()
    two.window.dispatchEvent(new two.window.Event('pagehide'))
    expect(store['cmi.core.exit']).toBe('')
    // Visit 3: the finished lesson is only reopened and closed, so there is nothing to resume.
    const three = open()
    three.window.dispatchEvent(new three.window.Event('pagehide'))
    expect(store['cmi.core.exit']).toBe('')
    expect(store['cmi.core.lesson_status']).toBe('completed')
    expect(store['cmi.core.score.raw']).toBe('50')
  })

  it('never sends suspend_data over the SCORM 1.2 cap of 4096 characters', async () => {
    type Dom = { window: Window & typeof globalThis }
    type Ctor = new (html: string, o: { runScripts: string; beforeParse(w: Window): void }) => Dom
    const { JSDOM } = (await import(/* untyped */ 'jsdom' as string)) as { JSDOM: Ctor }
    const html = buildScorm(lesson, items, 'en').files[1].data.toString('utf-8')
    // A saved copy just under the cap, as a long lesson would leave it.
    const a: Record<string, [string, number]> = {}
    for (let i = 0; JSON.stringify({ a }).length < 4080; i++) a[`X-${String(i).padStart(4, '0')}`] = ['1', 1]
    const near = JSON.stringify({ a })
    const store: Record<string, string> = { 'cmi.core.lesson_status': 'incomplete', 'cmi.suspend_data': near }
    const sent: string[] = []
    const dom = new JSDOM(html, {
      runScripts: 'dangerously',
      beforeParse(w: Window) {
        ;(w as unknown as { API: unknown }).API = {
          LMSInitialize: () => 'true',
          LMSGetValue: (k: string) => store[k] ?? '',
          LMSSetValue: (k: string, v: string) => (k === 'cmi.suspend_data' && sent.push(v), (store[k] = v), 'true'),
          LMSCommit: () => 'true',
          LMSFinish: () => 'true',
        }
      },
    })
    const first = dom.window.document.querySelectorAll('.kc')[0]
    ;(first.querySelector('[data-correct="1"]') as HTMLButtonElement).click()
    // The answer would push it past 4096: nothing is sent, the old copy stays valid.
    expect(sent).toEqual([])
    expect(store['cmi.suspend_data']).toBe(near)
    // The interaction itself is still recorded.
    expect(store['cmi.interactions.0.id']).toBe(first.getAttribute('data-key'))
  })

  it('a lesson with no knowledge checks exits with "" instead of "suspend"', async () => {
    type Dom = { window: Window & typeof globalThis }
    type Ctor = new (html: string, o: { runScripts: string; beforeParse(w: Window): void }) => Dom
    const { JSDOM } = (await import(/* untyped */ 'jsdom' as string)) as { JSDOM: Ctor }
    const none = structuredClone(lesson)
    for (const lv of ['l1', 'l2', 'l3'] as const)
      none.blocks[lv] = (none.blocks[lv] ?? []).filter((b: { type: string }) => b.type !== 'knowledge_check')
    const { files, checks } = buildScorm(none, items, 'en')
    expect(checks).toBe(0)
    const store: Record<string, string> = { 'cmi.core.lesson_status': 'not attempted' }
    const dom = new JSDOM(files[1].data.toString('utf-8'), {
      runScripts: 'dangerously',
      beforeParse(w: Window) {
        ;(w as unknown as { API: unknown }).API = {
          LMSInitialize: () => 'true',
          LMSGetValue: (k: string) => store[k] ?? '',
          LMSSetValue: (k: string, v: string) => ((store[k] = v), 'true'),
          LMSCommit: () => 'true',
          LMSFinish: () => 'true',
        }
      },
    })
    dom.window.dispatchEvent(new dom.window.Event('pagehide'))
    expect(store['cmi.core.exit']).toBe('')
  })

  it('sort_buckets says right or wrong with the reason and sends nothing to the LMS', async () => {
    type Dom = { window: Window & typeof globalThis }
    type Ctor = new (html: string, o: { runScripts: string; beforeParse(w: Window): void }) => Dom
    const { JSDOM } = (await import(/* untyped */ 'jsdom' as string)) as { JSDOM: Ctor }
    const html = buildScorm(withSort(), items, 'en').files[1].data.toString('utf-8')
    const sets: string[] = []
    const dom = new JSDOM(html, {
      runScripts: 'dangerously',
      beforeParse(w: Window) {
        ;(w as unknown as { API: unknown }).API = {
          LMSInitialize: () => 'true',
          LMSGetValue: () => 'not attempted',
          LMSSetValue: (k: string) => (sets.push(k), 'true'),
          LMSCommit: () => 'true',
          LMSFinish: () => 'true',
        }
      },
    })
    const d = dom.window.document
    const before = sets.length
    const cards = [...d.querySelectorAll('.sort .sc')]
    expect(cards).toHaveLength(2)
    ;(cards[0].querySelector('[data-correct="1"]') as HTMLButtonElement).click()
    ;(cards[1].querySelector('[data-correct="0"]') as HTMLButtonElement).click()
    const fbs = cards.map((c) => c.querySelector('.fb') as HTMLElement)
    expect(fbs.map((f) => f.hidden)).toEqual([false, false])
    expect(fbs.map((f) => f.textContent)).toEqual([
      'Correct answer.Reason one',
      'Not the correct answer. Correct group: Refund.Reason two',
    ])
    expect(cards[1].querySelector('.wrong')!.textContent).toBe('Replace & repair')
    expect(cards[1].querySelector('.right')!.textContent).toBe('Refund')
    // The group's name is read out with the verdict, and only once per card.
    expect(cards[1].querySelectorAll('.verdict')).toHaveLength(1)
    expect(fbs[1].getAttribute('role')).toBe('status')
    expect(sets.length).toBe(before)
    expect(d.getElementById('done')!.hidden).toBe(true)

    // Arabic page: same rule, in Arabic.
    const ar = new JSDOM(buildScorm(withSort(), items, 'ar').files[1].data.toString('utf-8'), {
      runScripts: 'dangerously',
      beforeParse() {},
    }).window.document
    const first = ar.querySelector('.sort .sc')!
    ;(first.querySelector('[data-correct="0"]') as HTMLButtonElement).click()
    expect(first.querySelector('.verdict')!.textContent).toBe('ليست الإجابة الصحيحة. التصنيف الصحيح: استبدال وإصلاح.')
  })
})

/** CS-01 with its second check turned into "select all that apply": right = 0, 1 and 2, wrong = the rest. */
function withMulti() {
  const it = structuredClone(items)
  it.items[1].type = 'MULTI_SELECT'
  it.items[1].options.forEach((o: { isCorrect: boolean }, i: number) => (o.isCorrect = i < 3))
  return it
}

describe('select all that apply', () => {
  type Dom = { window: Window & typeof globalThis }
  type Ctor = new (html: string, o: { runScripts: string; beforeParse(w: Window): void }) => Dom
  async function opener(store: Record<string, string>) {
    const { JSDOM } = (await import(/* untyped */ 'jsdom' as string)) as { JSDOM: Ctor }
    const { files, skipped, checks } = buildScorm(lesson, withMulti(), 'en')
    expect(skipped).toEqual([])
    expect(checks).toBe(2)
    return () =>
      new JSDOM(files[1].data.toString('utf-8'), {
        runScripts: 'dangerously',
        beforeParse(w: Window) {
          ;(w as unknown as { API: unknown }).API = {
            LMSInitialize: () => 'true',
            LMSGetValue: (k: string) => store[k] ?? '',
            LMSSetValue: (k: string, v: string) => ((store[k] = v), 'true'),
            LMSCommit: () => 'true',
            LMSFinish: () => 'true',
          }
        },
      })
  }
  const parts = (dom: Dom) => {
    const kc = dom.window.document.querySelector('.kc[data-multi]')!
    return { kc, opts: [...kc.querySelectorAll('.opt')] as HTMLButtonElement[], go: kc.querySelector('.go') as HTMLButtonElement }
  }

  it.each([
    { picks: [0, 1, 2], raw: '100', result: 'correct', verdict: 'Correct answer.' },
    { picks: [0, 2], raw: '83', result: 'wrong', verdict: 'Partly correct.' },
    { picks: [3], raw: '50', result: 'wrong', verdict: 'Not the correct answer.' },
    { picks: [0, 3], raw: '50', result: 'wrong', verdict: 'Not the correct answer.' },
  ])('picks $picks: $verdict score $raw, and the same after a resume', async ({ picks, raw, result, verdict }) => {
    const store: Record<string, string> = { 'cmi.core.lesson_status': 'not attempted' }
    const open = await opener(store)
    const one = open()
    const { kc, opts, go } = parts(one)
    expect(go.disabled).toBe(true)
    // A choice can be taken back before checking, and nothing is sent until then.
    opts[1].click()
    opts[1].click()
    expect(go.disabled).toBe(true)
    for (const i of picks) opts[i].click()
    expect(store['cmi.suspend_data']).toBeUndefined()
    go.click()
    expect(kc.querySelector('.verdict')!.textContent).toBe(verdict)
    expect(store['cmi.interactions.0.student_response']).toBe(picks.join(','))
    expect(store['cmi.interactions.0.result']).toBe(result)
    expect(opts.every((o) => o.disabled)).toBe(true)
    expect([...kc.querySelectorAll('.mark')].map((m) => m.textContent)).toEqual(
      opts.map((_, i) => `${i < 3 ? 'Correct' : 'Not correct'}${picks.includes(i) ? ' — you chose this' : ''}: `),
    )
    one.window.dispatchEvent(new one.window.Event('pagehide'))
    store['cmi.interactions._count'] = '1'
    // Next visit: same choices, same verdict; the other check finishes the lesson.
    const two = open()
    const again = parts(two)
    expect(again.kc.querySelector('.verdict')!.textContent).toBe(verdict)
    expect(again.opts.flatMap((o, i) => (o.getAttribute('aria-pressed') === 'true' ? [i] : []))).toEqual(picks)
    expect(again.go.hidden).toBe(true)
    ;(two.window.document.querySelector('.kc:not([data-multi]) [data-correct="1"]') as HTMLButtonElement).click()
    expect(store['cmi.core.lesson_status']).toBe('completed')
    expect(store['cmi.core.score.raw']).toBe(raw)
  })

  it('an option with no feedback shows its mark without a trailing colon', async () => {
    const { JSDOM } = (await import(/* untyped */ 'jsdom' as string)) as { JSDOM: Ctor }
    const it2 = withMulti()
    it2.items[1].options[3].feedbackEn = ''
    const dom = new JSDOM(buildScorm(lesson, it2, 'en').files[1].data.toString('utf-8'), {
      runScripts: 'dangerously',
      beforeParse() {},
    })
    const { kc, opts, go } = parts(dom)
    opts[0].click()
    go.click()
    const marks = [...kc.querySelectorAll('.mark')].map((m) => m.textContent)
    expect(marks[0]).toBe('Correct — you chose this: ')
    expect(marks[3]).toBe('Not correct')
  })

  it('refuses an item whose key cannot tell answers apart', () => {
    const all = withMulti()
    all.items[1].options.forEach((o: { isCorrect: boolean }) => (o.isCorrect = true))
    expect(() => buildScorm(lesson, all, 'en')).toThrow(/at least one wrong/)
  })
})
