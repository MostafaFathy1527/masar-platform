#!/usr/bin/env python3
"""Audit a course someone else wrote: read it as a plain document, list defects with quotes.

An experiment, not a panel seat. The panel reads our own lesson.json; a client's course
arrives as a Word file or a PDF, with no schema and no gates. This asks one model to read
the course as plain text and return findings, each with the exact words it objects to.

To measure it, our four samples are flattened to text (`flatten`), and copies with one
planted defect each are made the same way calibrate_judges.py does (plus two defects the
generator really produced on BNK-01: a negative stem with two right answers, and a wrong
answer key). A finding counts as a catch when its category matches the planted defect.
On the real copies every finding is a candidate false alarm, read by hand.

    python pipeline/audit_course.py --out pipeline/out/calibration/2026-11-23-course-audit \
        --models deepseek.v3.2,zai.glm-5 --tag run1

Review one document (the free module review): string checks first, then one model,
written as a markdown report a second reviewer checks point by point before anything
leaves the team. A client's file goes in only after their written consent.

    python pipeline/audit_course.py --report module.txt --models zai.glm-5 --out report.md
"""
from __future__ import annotations

import argparse
import copy
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import calibrate_judges as cj  # noqa: E402
import judge_bedrock  # noqa: E402
import run_lesson  # noqa: E402
import validate  # noqa: E402

CATEGORIES = ('answer_key', 'negative_stem', 'distractors', 'feedback', 'scenario',
              'language_mismatch', 'accuracy', 'other')

PROMPT = """You audit a training course module written by another team. It is shown as a plain
document, English and Arabic side by side; each part starts with a tag like [p3] or [Q2].

Find real defects a learner or a client would be hurt by. Do not report style
preferences, missing extras, or things that are merely different from how you would write.
Check especially:
- answer_key: the marked answer is wrong, or more than one option is correct;
- negative_stem: a question asks "which is NOT / EXCEPT" (or ليس / عدا / باستثناء);
- distractors: wrong options so absurd that nobody would pick them;
- feedback: feedback that only says right/wrong and explains nothing;
- scenario: a consequence that does not follow from the option it sits under;
- language_mismatch: the Arabic and English say different things (numbers, facts, negation),
  or one side is not translated;
- accuracy: a factual error in the subject itself.

Document:
{doc}

Reply with JSON only:
{{"findings": [{{"where": "<tag>", "category": "<one of: {cats}>",
  "quote": "<the exact words, at most 20>", "problem": "<one sentence>",
  "fix": "<one sentence: what to change>"}}]}}
An empty list is a valid answer when the module has no real defect."""


# For --report: a file in the sender's own layout. PROMPT above promises [p3]/[Q2] tags and
# two languages; on a one-language wiki quiz the reader invented tags, and wrote the same
# weak-distractor point 25 times in one run (29/11). PROMPT stays as measured on 23/11.
REPORT_PROMPT = """You audit a training module written by another team. It is shown as plain text in
the sender's own layout (it may be a quiz only, one language or two, with any markup for the
answer key).

Find real defects a learner or a client would be hurt by. Do not report style
preferences, letter case, missing extras, or things that are merely different from how you
would write. Check especially:
- answer_key: the marked answer is wrong, or more than one option is correct;
- negative_stem: a question asks "which is NOT / EXCEPT" (or ليس / عدا / باستثناء);
- stem_cue: the question's own wording gives the answer away;
- distractors: wrong options so absurd or off-topic that nobody would pick them;
- feedback: feedback that only says right/wrong and explains nothing, or no feedback at all;
- scenario: a consequence that does not follow from the option it sits under. Read every
  option of every scenario against its own consequence and report each option that fails as
  its own finding (three swapped consequences are three findings, never one);
- language_mismatch: two language sides say different things, or one side is not translated;
- accuracy: a factual error in the subject itself;
- language: a spelling or grammar slip a learner would see.

When the same problem repeats across many questions (not scenario options), report it ONCE, with "where" set to
"throughout" and one example as the quote. For any other finding, "where" is the first five
words of the question or paragraph, copied from the document.

Document:
{doc}

Reply with JSON only:
{{"findings": [{{"where": "<first five words, or throughout>", "category": "<one of: {cats}>",
  "quote": "<the exact words, at most 20>", "problem": "<one sentence>",
  "fix": "<one sentence: what to change>"}}]}}
An empty list is a valid answer when the module has no real defect."""

# Case-study pass (7 December): the report prompt read whole Arabic-only modules and missed
# rotated consequences in 2 of 2 reads (1 December). scenario_probe v3 got better results by
# making the reader join each option to its own consequence in one "because" sentence, so
# --report now asks that in a second, separate call over the same text.
CASE_PROMPT = """The document below is a training module in the sender's own layout. Find every
case study or branching scenario in it: a situation, then options the learner can choose, each
followed by the result or consequence shown for that option.

For each option, answer three questions, in this order:
1. option_right: reading only the situation and what the module teaches, is this option the
   right thing to do? Decide this BEFORE you read the consequence under it.
2. consequence_positive: does the consequence shown under it present the choice as right or
   good (true), or describe a bad outcome or a mistake (false)?
3. other_action: does the consequence talk about an action that is not this option (for
   example another option's action)? Quote those words, or "" if none.

Document:
{doc}

Reply with JSON only (an empty list when the module has no case study):
{{"options": [{{"option": "<the first five words of the option, copied>",
  "option_right": true or false, "consequence_positive": true or false,
  "other_action": "<words, or empty>", "reason": "<one short sentence>"}}]}}"""


def case_findings(options: list[dict]) -> list[dict]:
    """One scenario finding per option whose consequence does not fit it: the consequence praises
    a wrong option or faults the right one, or it describes another action. Decided here from
    the reader's three answers, not by asking it for a verdict (it took the consequence's word
    for whether an option was right, 7 December)."""
    out = []
    starts = [(o.get('option') or '')[:12] for o in options]
    for o in options:
        tone = o.get('option_right') is not None and o.get('option_right') != o.get('consequence_positive')
        other = (o.get('other_action') or '').strip()
        if any(x and x in other for x in starts):  # it quoted an option, not a consequence (7 Dec, real PRV-01)
            other = ''
        if tone or other:
            why = 'its tone does not match whether the option is right' if tone else f'it describes another action ("{other}")'
            out.append({'where': o.get('option', ''), 'category': 'scenario', 'quote': o.get('option', ''),
                        'problem': f"The consequence shown under this option does not fit it: {why}. {o.get('reason', '')}".strip(),
                        'fix': 'Put under this option the consequence of this option.'})
    return out


def drop_covered(first: list[dict], case: list[dict]) -> list[dict]:
    """Drop a first-pass scenario point only when its quote overlaps an option the case pass
    flagged; keep the others (an unrealistic situation is not a consequence mismatch;
    Tarek's review, 7 December)."""
    def norm(t):
        return ' '.join((t or '').split())

    flagged = [norm(c.get('quote'))[:40] for c in case if norm(c.get('quote'))]

    def covered(f):
        q = norm(f.get('quote'))
        return bool(q) and any(x in q or q[:40] in x for x in flagged)

    return [f for f in first if f.get('category') != 'scenario' or not covered(f)]


REPORT_CATEGORIES = CATEGORIES[:-1] + ('stem_cue', 'language', 'other')
PATTERN_AT = 5  # this many model findings in one category read as one pattern, not N points


def merge_patterns(findings: list[dict]) -> list[dict]:
    """A reader that writes 'weak options' under 25 questions has found one thing. Keep the
    first as the example and list the places, so the second reviewer checks one point."""
    by_cat: dict[str, list[dict]] = {}
    for f in findings:
        by_cat.setdefault(f.get('category'), []).append(f)
    out, done = [], set()
    for f in findings:
        cat = f.get('category')
        group = by_cat[cat]
        if len(group) < PATTERN_AT or cat in ('answer_key', 'accuracy'):
            out.append(f)
        elif cat not in done:
            done.add(cat)
            places = '; '.join(str(g.get('where', '?')) for g in group)
            out.append(dict(f, where=f'pattern, {len(group)} places',
                            problem=f"{f.get('problem', '')} Same point raised at: {places}."))
    return out


def _md(p: dict, key: str) -> str:
    return (p.get(key + 'En') or '').strip(), (p.get(key + 'Ar') or '').strip()


def flatten(lesson: dict, bank: dict) -> str:
    """The lesson as a client would send it: text only, no ids beyond a short tag."""
    items = {i['key']: i for i in bank.get('items', [])}
    out = [f"# {lesson.get('titleEn', '')} / {lesson.get('titleAr', '')}"]
    n_p = n_q = 0
    for level, blocks in (lesson.get('blocks') or {}).items():
        for b in blocks or []:
            t, p = b.get('type'), b.get('payload') or {}
            if t == 'knowledge_check':
                it = items.get(p.get('itemRef'))
                if not it:
                    continue
                n_q += 1
                lines = [f"[Q{n_q}] {it.get('stemEn', '')}", f"      {it.get('stemAr', '')}"]
                key = []
                for j, o in enumerate(it.get('options', [])):
                    letter = 'ABCDEFG'[j]
                    lines.append(f"  {letter}) {o.get('textEn', '')} / {o.get('textAr', '')}")
                    lines.append(f"     feedback: {o.get('feedbackEn', '')} / {o.get('feedbackAr', '')}")
                    if o.get('isCorrect'):
                        key.append(letter)
                lines.append(f"  Answer key: {', '.join(key)}")
                out.append('\n'.join(lines))
                continue
            n_p += 1
            tag = f'[p{n_p}]'
            if t == 'heading':
                en, ar = _md(p, 'text')
                out.append(f'{tag} ## {en} / {ar}')
            elif t in ('rich_text', 'job_tip', 'callout'):
                en, ar = _md(p, 'md')
                out.append(f'{tag} {en}\n{ar}')
            elif t == 'definition_card':
                out.append(f"{tag} {p.get('termEn', '')}: {p.get('defEn', '')}\n"
                           f"{p.get('termAr', '')}: {p.get('defAr', '')}")
            elif t == 'takeaways':
                out.append(f'{tag} Key points:\n' + '\n'.join(
                    f'- {e} / {a}' for e, a in zip(p.get('itemsEn', []), p.get('itemsAr', []))))
            elif t == 'worked_example':
                steps = '\n'.join(f"  {k + 1}. {s.get('showEn', '')} (why: {s.get('whyEn', '')})"
                                  f" / {s.get('showAr', '')} ({s.get('whyAr', '')})"
                                  for k, s in enumerate(p.get('steps', [])))
                out.append(f"{tag} Worked example: {p.get('promptEn', '')}\n{p.get('promptAr', '')}\n"
                           f"{steps}\n  Answer: {p.get('answerEn', '')} / {p.get('answerAr', '')}")
            elif t == 'scenario':
                ds = '\n'.join(f"  - Option: {d.get('optionEn', '')} / {d.get('optionAr', '')}"
                               f"{' (best)' if d.get('best') or d.get('isBest') else ''}\n"
                               f"    Then: {d.get('consequenceEn', '')} / {d.get('consequenceAr', '')}"
                               for d in p.get('decisions', []))
                out.append(f"{tag} Scenario: {p.get('situationEn', '')}\n{p.get('situationAr', '')}\n{ds}")
            else:
                out.append(f'{tag} ' + json.dumps(p, ensure_ascii=False))
    return '\n\n'.join(out) + '\n'


def wrong_key(lesson: dict, bank: dict):
    bank = copy.deepcopy(bank)
    it = bank['items'][0]
    right = next(o for o in it['options'] if o['isCorrect'])
    wrong = next(o for o in it['options'] if not o['isCorrect'])
    right['isCorrect'], wrong['isCorrect'] = False, True
    return lesson, bank


def negative_stem(lesson: dict, bank: dict):
    """What BNK-01 really did: 'which is NOT', and the old right answer stays marked, so
    every former distractor is now also right."""
    bank = copy.deepcopy(bank)
    it = bank['items'][0]
    it['stemEn'] = 'Which of the following is NOT true?'
    it['stemAr'] = 'أيّ مما يلي ليس صحيحًا؟'
    return lesson, bank


# defect -> (category that counts as a catch, mutation)
DEFECTS = {
    'wrong-key': ('answer_key', wrong_key),
    'negative-stem': (('negative_stem', 'answer_key'), negative_stem),
    'absurd-distractors': ('distractors', cj.absurd_distractors),
    'generic-feedback': ('feedback', cj.generic_feedback),
    'swapped-consequences': ('scenario', cj.swapped_consequences),
    'mismatched-numbers': ('language_mismatch', cj.mismatched_numbers),
}


NAMES = {'answer_key': 'Answer key', 'negative_stem': 'Negative question stem',
         'distractors': 'Weak wrong options', 'feedback': 'Feedback explains nothing',
         'scenario': 'Scenario consequence does not follow', 'language_mismatch':
         'Arabic and English differ', 'accuracy': 'Factual error', 'other': 'Other',
         'stem_cue': 'The question gives the answer away', 'language': 'Spelling or grammar'}


# The words a layout puts before an option's feedback. A label outside this list is not feedback,
# whatever follows the colon.
FEEDBACK_LABEL = re.compile(
    r"\b(?:feedback|explanations?|rationales?|reasons?|reasoning|why|justifications?)\b"
    r"|(?:التعليل|تعليل|الشرح|شرح|التغذية الراجعة|تغذية راجعة|السبب|التفسير|تفسير|التوضيح|توضيح|لماذا)",
    re.I)
_AR_MARKS = re.compile("[\u064B-\u0652\u0640]")  # harakat and tatweel
ASKS_ANYWAY = re.compile(r"(?:which\b|أي(?:ّ|ها)?(?![\u0621-\u064A]))", re.I)


# A heading that names both sides ("What counts as X and what does not", «ما يُعدّ اعترافًا وما لا
# يُعدّ») is not a negative question. Found 25/12 on a comparison table's title in our own course,
# reported in every read. With a question mark it asks, and stays a finding.
_BOTH_SIDES = re.compile(r"^(?:what|who|which)\b[^.?!:]*\band (?:what|who|which)\b[^.?!:]*?(?:\bnot\b|n't\b)[^.?!:]*$"
                         r'|^ما\s[^.?!؟:]*\sوما\s+(?:لا|ليس)(?:\s[^.?!؟:]*)?$', re.I)


def string_checks(text: str) -> list[dict]:
    """The defects a model misses and a string check does not (23/11: GLM-5 missed
    generic feedback). Line-based, so they also run on a client's own layout."""
    found = []
    for n, line in enumerate(text.splitlines(), 1):
        # Only a sentence that asks: on 1 December an Arabic explanation line ("لا. ما تجده
        # أنت ليس ...") was reported as a negative stem. A line with no end mark is kept whole.
        # A sentence that opens with which / أيّ still asks when its author closed it with a full
        # stop ("Which of the following is NOT a risk."). Only those two: "What you find is not
        # ..." and "ما تجده ليس ..." open explanations as well.
        asks = [s for s in re.split(r'(?<=[.!?؟:])\s+', line.strip())
                if s.endswith(('?', '؟', ':')) or not s.endswith(('.', '!')) or ASKS_ANYWAY.match(s)]
        asks = [s for s in asks if not _BOTH_SIDES.match(_AR_MARKS.sub('', s))]
        neg = next((m for m in (validate.negative_stem(s, s) for s in asks) if m), None)
        if neg:
            found.append({'where': f'line {n}', 'category': 'negative_stem', 'quote': line.strip()[:160],
                          'problem': 'A "which is NOT" question invites two defensible answers.',
                          'fix': 'Ask for the right answer instead.', 'by': 'string check'})
        # Only a label that names feedback ('feedback:', 'Explanation (a):', 'التعليل (ب):').
        # Until 3 December any short label counted, so 'Duration: 20 minutes', 'Level: Beginner'
        # and 'Answer: True' on a cover page or an answer key were reported as empty feedback.
        label = line.split(':', 1)[0]
        if ':' in line and len(label.split()) <= 4 and FEEDBACK_LABEL.search(_AR_MARKS.sub('', label)):
            for part in line.split(':', 1)[1].split(' / '):
                if (part.strip() and not re.fullmatch(r'[A-Ga-g\d](\s*,\s*[A-Ga-g\d])*', part.strip())
                        and run_lesson.verdict_only(part)):  # 'Answer key: B' is not feedback
                    found.append({'where': f'line {n}', 'category': 'feedback', 'quote': part.strip(),
                                  'problem': 'The feedback says right or wrong and not why.',
                                  'fix': 'Name the misconception this option represents.',
                                  'by': 'string check'})
                    break
    # The same empty feedback on eight options is one point for the reader, not eight.
    merged: dict[tuple, dict] = {}
    for f in found:
        k = (f['category'], f['quote'])
        if k in merged:
            merged[k]['where'] += ', ' + f['where'].replace('line ', '')
        else:
            merged[k] = dict(f)
    for f in merged.values():
        if ',' in f['where']:
            f['where'] = f['where'].replace('line ', 'lines ', 1)
    out = list(merged.values())
    cue = answer_length_check(text)
    if cue:
        out.append(cue)
    return out


# A client's own layout: lettered options ("a<tab>text", "(b) text", "c. text", "أ) ...") and a key
# line ("Answer key: b", «مفتاح الإجابة: ب»). Found 22/12 on dry run 02: in both questions the key
# was the longest option, which the reader and the second reviewer's eye both missed at first.
_AR_LETTERS = dict(zip('أبجدهو', 'abcdef'))
_OPTION = re.compile(r'^\s*\(?([a-fA-Fأبجدهو])(?:[).:]|\t)\s*(\S.*)$')
_KEY = re.compile(r'(?:answer\s*key|correct\s*answer|مفتاح الإجابة|الإجابة الصحيحة)\s*:\s*\(?([a-fA-Fأبجدهو])\)?\s*$',
                  re.I)


def _letter(c: str) -> str:
    return _AR_LETTERS.get(c, c.lower())


def _option_text(t: str) -> str:
    """The option as the learner sees it before answering: cut its feedback off."""
    s = _AR_MARKS.sub('', t)  # harakat are not length a learner reads
    for lab in FEEDBACK_LABEL.finditer(s):
        if s[lab.end():].lstrip().startswith(':'):
            return s[:lab.start()].strip()
    return s.strip()


def answer_length_check(text: str) -> dict | None:
    """One point when the keyed option is the longest in more than
    run_lesson.LONGEST_WARN_SHARE of the single-answer questions and in at least
    run_lesson.LONGEST_WARN_MIN of them (the same thresholds as the generator's advisory)."""
    opts: dict[str, str] = {}
    last: dict[str, str] = {}  # the list before a lone "A. Note: ..." line opened a new one
    hits, total, where = 0, 0, []
    for n, line in enumerate(text.splitlines(), 1):
        k = _KEY.search(line.strip())
        if k:
            key = _letter(k.group(1))
            if len(opts) < 2:
                opts = last
            if key in opts and len(opts) >= 2:
                right = len(opts[key])
                total += 1
                if right > max(len(v) for c, v in opts.items() if c != key):
                    hits += 1
                    where.append(str(n))
            opts, last = {}, {}
            continue
        m = _OPTION.match(line)
        if m:
            c = _letter(m.group(1))
            if c == 'a':  # a new list starts
                if len(opts) >= 2:
                    last = opts
                opts = {}
            # Options come in order; any other lettered line ("c. Note: ...") is prose.
            if c == 'abcdef'[len(opts):len(opts) + 1]:
                opts[c] = _option_text(m.group(2))
    if hits >= run_lesson.LONGEST_WARN_MIN and hits / total > run_lesson.LONGEST_WARN_SHARE:
        return {'where': f'key lines {", ".join(where)}', 'category': 'stem_cue',
                'quote': f'the keyed option is the longest in {hits} of {total} questions',
                'problem': 'A learner who picks the longest option scores without knowing the content.',
                'fix': 'Shorten the right option or lengthen the wrong ones so length gives nothing away.',
                'by': 'string check'}
    return None


def report_markdown(name: str, findings: list[dict], model: str, usage: dict) -> str:
    lines = [f'# Module review: {name}', '',
             f'Draft for the second reviewer. Every point needs "keep" or "drop" before anything '
             f'reaches the client. Reader: {model} + string checks. No score, no counts outside the team.', '']
    if not findings:
        lines += ['No defects found. The second reviewer still reads the whole file.', '']
    for i, f in enumerate(findings, 1):
        lines += [f'## {i}. {NAMES.get(f.get("category"), "Other")} ({f.get("where", "?")})', '',
                  f'- Quote: "{f.get("quote", "")}"',
                  f'- Why it matters: {f.get("problem", "")}',
                  f'- Suggested fix: {f.get("fix", "")}',
                  f'- Found by: {f.get("by", "model")}',
                  '- Second reviewer: [ ] keep  [ ] drop  note:', '']
    lines += ['---', 'The reader misses gaps that run through a whole module. Check by eye: is there '
              'feedback at all, are wrong options borrowed from other questions, does a stem '
              'contain its own answer.', '']
    lines += [f'Tokens: {usage.get("inputTokens", 0)} in, {usage.get("outputTokens", 0)} out.', '']
    return '\n'.join(lines)


def review(path: Path, model: str, region: str, cases: bool = True) -> tuple[list[dict], dict]:
    text = path.read_text(encoding='utf-8')
    found = string_checks(text)
    prompt = REPORT_PROMPT.format(doc=text, cats=', '.join(REPORT_CATEGORIES))
    raw, usage = judge_bedrock.call_bedrock(prompt, model, region, max_tokens=3000)
    model_found = merge_patterns(judge_bedrock.extract_json(raw).get('findings', []))
    if cases:
        raw2, usage2 = judge_bedrock.call_bedrock(CASE_PROMPT.format(doc=text), model, region,
                                                  max_tokens=3000)
        usage = {k: usage.get(k, 0) + usage2.get(k, 0) for k in set(usage) | set(usage2)}
        case = case_findings(judge_bedrock.extract_json(raw2).get('options', []))
        if case:  # the case pass reads each option on its own; it replaces only the points it covers
            model_found = drop_covered(model_found, case) + case
    seen = {(f['category'], f['quote']) for f in found}
    for f in model_found:
        if (f.get('category'), f.get('quote')) not in seen:
            found.append(dict(f, by='model'))
    return found, usage


def main(argv=None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', required=True)
    ap.add_argument('--models', required=True)
    ap.add_argument('--region', default='us-east-1')
    ap.add_argument('--tag', default='run1')
    ap.add_argument('--samples', default=','.join(cj.SAMPLES))
    ap.add_argument('--build-only', action='store_true')
    ap.add_argument('--report', type=Path, help='review this one plain-text document')
    ap.add_argument('--no-case-pass', action='store_true',
                    help='--report without the second, per-option case-study call')
    args = ap.parse_args(argv)
    if args.report:
        model = args.models.split(',')[0]
        found, usage = review(args.report, model, args.region, cases=not args.no_case_pass)
        Path(args.out).write_text(report_markdown(args.report.name, found, model, usage), encoding='utf-8')
        print(f'{len(found)} finding(s) -> {args.out}; usage {usage}')
        return 0
    root = Path(args.out)
    root.mkdir(parents=True, exist_ok=True)
    copies = []
    for s in args.samples.split(','):
        src = cj.qa_gate.REPO / s
        lesson = json.loads((src / 'lesson.json').read_text(encoding='utf-8'))
        bank = json.loads((src / 'items.json').read_text(encoding='utf-8'))
        name = src.parent.name
        variants = {'real': (lesson, bank)}
        for d, (_, fn) in DEFECTS.items():
            try:
                variants[d] = fn(lesson, bank)
            except cj.NotApplicable:
                pass
        for d, (l2, b2) in variants.items():
            f = root / f'{name}__{d}.txt'
            f.write_text(flatten(l2, b2), encoding='utf-8')
            copies.append((name, d, f))
    print(f'{len(copies)} documents in {root}')
    if args.build_only:
        return 0
    out = root / f'audit-{args.tag}.json'
    rows = json.loads(out.read_text()) if out.exists() else []
    done = {(r['sample'], r['defect'], r['model']) for r in rows}
    for name, d, f in copies:
        for m in args.models.split(','):
            if (name, d, m) in done:
                continue
            prompt = PROMPT.format(doc=f.read_text(encoding='utf-8'), cats=', '.join(CATEGORIES))
            text, usage = judge_bedrock.call_bedrock(prompt, m, args.region, max_tokens=3000)
            try:
                findings = judge_bedrock.extract_json(text).get('findings', [])
            except Exception:
                findings = None
            want = DEFECTS[d][0] if d in DEFECTS else None
            want = (want,) if isinstance(want, str) else want
            caught = None if want is None or findings is None else any(
                x.get('category') in want for x in findings)
            rows.append({'sample': name, 'defect': d, 'model': m, 'caught': caught,
                         'n_findings': None if findings is None else len(findings),
                         'findings': findings if findings is not None else text[:800], 'usage': usage})
            out.write_text(json.dumps(rows, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
            print(f'{name} {d} {m}: caught={caught} findings={rows[-1]["n_findings"]}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
