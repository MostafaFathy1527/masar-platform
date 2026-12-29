#!/usr/bin/env python3
"""Does a lesson's answer key agree with what the lesson teaches? (experiment, not a gate)

A reader who is shown the key tends to take its word (the case pass learned that on
7 December). So three separate questions are asked, and code makes every comparison:

  solve     the exercises with keys, consequences and feedback removed; the model answers them
            from the teaching text alone. An answer that differs from the key is a point.
  feedback  each option with the sentence shown under it, and no key. A sentence that argues
            for an option marked wrong, or against one marked right, is a point.
  rationale each question with its explanation, and no key. An explanation that argues for an
            option marked wrong is a point.

Readers do not see a slip of one word ("each incorrect option helps you"), so an explanation that
speaks of the incorrect options as a group is also listed, without a model, for a person to read.

Another question, "does each thing the lesson shows as good keep the lesson's own rules?", was
tried twice on 13 December and dropped: no points the first way, mostly false ones the second.

    python pipeline/key_check.py <lesson.json> [--items items.json] --model zai.glm-5 --out out.json

A lesson file may also be {"lesson": ..., "items": [...]} (content/offline). Every point is a
question for a person: the model may be wrong where the key is right.
"""
from __future__ import annotations

import argparse
import copy
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import judge_bedrock  # noqa: E402

SOLVE = """You are a learner who has just read the lesson below and nothing else. Answer the exercises
by applying what the lesson says, not your own opinion.

LESSON
{teach}

EXERCISES
{tasks}

For every exercise id (one line per sort card) give the answer letters. In "also" put letters of
any other answer a careful learner could equally defend from the lesson's own words, else [].
In "because" copy the lesson words you used (at most 20 words).
Reply with JSON only: {{"answers": [{{"id": "...", "answer": ["A"], "also": [], "because": "..."}}]}}"""

FEEDBACK = """Each entry is a question, one option, and the sentence a learner sees after choosing that option.
Judge ONLY what the sentence says about the option. Do not decide whether the option is right.
says = "right" if the sentence presents the option as a correct or good choice, "wrong" if it
gives a fault or a bad result of it, "unclear" if it does neither or gives reasons both ways.

{pairs}

Reply with JSON only: {{"entries": [{{"id": "...", "says": "right|wrong|unclear", "because": "<the words, at most 15>"}}]}}"""

RATIONALE = """Each entry is a question, its options, and an explanation shown to learners after they answer.
Take the explanation as true, even where you disagree with it or know a better answer. Which options
would be marked correct if the explanation, read against the question, is right? Use only what the
explanation says: if it does not settle which options are correct, answer [].

{entries}

Reply with JSON only: {{"entries": [{{"id": "...", "answer": ["A"], "because": "<the explanation's words, at most 15>"}}]}}"""

L = 'ABCDEFGHIJ'


def load(path: Path, items: Path | None = None) -> tuple[dict, dict]:
    d = json.loads(path.read_text(encoding='utf-8'))
    lesson = d.get('lesson', d)
    bank = d.get('items', [])
    if items:
        bank = json.loads(items.read_text(encoding='utf-8'))
    if isinstance(bank, dict):
        bank = bank.get('items', [])
    return lesson, {i['key']: i for i in bank}


def parts(lesson: dict, bank: dict, lang: str) -> dict:
    """The lesson split into teaching text, exercises without keys, option/feedback pairs
    and the key itself (which never enters a prompt)."""
    def g(p, k):
        return (p.get(k + lang) or '').strip()

    teach, tasks, pairs, key = [], [], [], {}
    n = {'S': 0, 'T': 0, 'Q': 0}
    for blocks in (lesson.get('blocks') or {}).values():
        for b in blocks or []:
            t, p = b.get('type'), b.get('payload') or {}
            if t == 'heading':
                teach.append('## ' + g(p, 'text'))
            elif t in ('rich_text', 'job_tip', 'callout'):
                teach.append(g(p, 'md'))
            elif t == 'definition_card':
                teach.append(f"{g(p, 'term')}: {g(p, 'def')}" + (f"\n  {g(p, 'example')}" if g(p, 'example') else ''))
            elif t == 'compare_table':
                rows = [' | '.join(g(c, 'label') for c in p.get('columns', []))]
                rows += [' | '.join(g(c, 'text') for c in r) for r in p.get('rows', [])]
                teach.append(g(p, 'caption') + '\n' + '\n'.join(rows))
            elif t == 'process_flow':
                teach.append('\n'.join(f"{i}. {g(s, 'label')}: {g(s, 'detail')}" for i, s in enumerate(p.get('steps', []), 1)))
            elif t == 'takeaways':
                teach.append('\n'.join('- ' + x for x in p.get('items' + lang, [])))
            elif t == 'worked_example':
                steps = '\n'.join(f"  {i}. {g(s, 'show')} ({g(s, 'why')})" for i, s in enumerate(p.get('steps', []), 1))
                teach.append(f"Worked example: {g(p, 'prompt')}\n{steps}\n  Answer: {g(p, 'answer')}")
            elif t == 'scenario':
                n['S'] += 1
                i, ds = f"S{n['S']}", p.get('decisions', [])
                tasks.append(f"[{i}] {g(p, 'situation')} Which is best?\n" + '\n'.join(f"  {L[k]}) {g(d, 'option')}" for k, d in enumerate(ds)))
                key[i] = [L[k] for k, d in enumerate(ds) if d.get('isBest') or d.get('best')]
                for k, d in enumerate(ds):
                    pairs.append((f'{i}{L[k]}', g(p, 'situation'), g(d, 'option'), g(d, 'consequence'), L[k] in key[i]))
            elif t == 'sort_buckets':
                n['T'] += 1
                ids = [x['id'] for x in p.get('buckets', [])]
                tasks.append(f"[T{n['T']}] Sort each card. Groups: " + '; '.join(f"{L[k]}) {g(x, 'label')}" for k, x in enumerate(p['buckets'])))
                for k, c in enumerate(p.get('cards', []), 1):
                    i = f"T{n['T']}.{k}"
                    tasks.append(f"  [{i}] {g(c, 'text')}")
                    key[i] = [L[ids.index(c['bucketId'])]]
            elif t == 'knowledge_check' and p.get('itemRef') in bank:
                n['Q'] += 1
                it, i = bank[p['itemRef']], f"Q{n['Q']}"
                many = ' (select ALL that apply)' if it.get('type') == 'MULTI_SELECT' else ''
                tasks.append(f"[{i}] {g(it, 'stem')}{many}\n" + '\n'.join(f"  {L[k]}) {g(o, 'text')}" for k, o in enumerate(it['options'])))
                key[i] = [L[k] for k, o in enumerate(it['options']) if o.get('isCorrect')]
                for k, o in enumerate(it['options']):
                    pairs.append((f'{i}{L[k]}', g(it, 'stem'), g(o, 'text'), g(o, 'feedback'), bool(o.get('isCorrect'))))
    return {'teach': '\n\n'.join(x for x in teach if x), 'tasks': '\n'.join(tasks), 'pairs': pairs,
            'key': key}


def compare_answers(key: dict, answers: list[dict]) -> list[dict]:
    """A different answer is a point; 'also defensible' is a weaker one, kept apart."""
    out, seen = [], set()
    for a in answers:
        i = str(a.get('id', '')).strip('[]')
        if i not in key or i in seen:
            continue
        seen.add(i)
        got, also = sorted(set(a.get('answer') or [])), sorted(set(a.get('also') or []) - set(key[i]))
        if got != sorted(key[i]):
            out.append({'kind': 'solve', 'id': i, 'key': key[i], 'reader': got, 'because': a.get('because', '')})
        elif also:
            out.append({'kind': 'also', 'id': i, 'key': key[i], 'reader': also, 'because': a.get('because', '')})
    out += [{'kind': 'unanswered', 'id': i} for i in key if i not in seen]
    return out


def compare_feedback(pairs: list[tuple], entries: list[dict]) -> list[dict]:
    """Only a sentence that says the opposite of the key counts; 'unclear' never does, because
    plenty of fair feedback names one merit and then the fault. An entry the reader leaves out
    is said, as compare_answers does: silence is not "no points"."""
    right = {p[0]: p[4] for p in pairs}
    out, seen = [], set()
    flips: dict[str, int] = {}
    for e in entries:
        i = str(e.get('id', '')).strip('[]')
        if i not in right or i in seen:
            continue
        seen.add(i)
        if e.get('says') == ('wrong' if right[i] else 'right'):
            out.append({'kind': 'feedback', 'id': i, 'key': 'right' if right[i] else 'wrong',
                        'reader': e['says'], 'because': e.get('because', '')})
            flips[i[:-1]] = flips.get(i[:-1], 0) + 1
    # "Which of these would you delete?": the sentence faults the thing, and choosing it is right.
    # When every option of a question reads the other way round, that is the question, not a fault,
    # unless there are only two options: then right and wrong feedback traded looks exactly the
    # same, so it stays as a weak point for a person instead of being dropped.
    size: dict[str, int] = {}
    for i in right:
        size[i[:-1]] = size.get(i[:-1], 0) + 1
    kept = []
    for f in out:
        q = f['id'][:-1]
        if flips[q] < size[q]:
            kept.append(f)
        elif size[q] <= 2:
            kept.append({**f, 'kind': 'feedback-weak',
                         'note': 'both options read the other way round: traded feedback, or the question asks for the bad one'})
    return kept + [{'kind': 'unanswered', 'id': i} for i in right if i not in seen]


def explanations(lesson: dict, bank: dict, lang: str) -> list[tuple[str, str, list[str]]]:
    """(id, the question with its options and explanation, the key) for every item the lesson
    asks that has an explanation. Ids match parts(), and the key never enters the text."""
    out, n = [], 0
    for blocks in (lesson.get('blocks') or {}).values():
        for b in blocks or []:
            it = bank.get((b.get('payload') or {}).get('itemRef')) if b.get('type') == 'knowledge_check' else None
            if it is None:
                continue
            n += 1
            why = (it.get('rationale' + lang) or '').strip()
            if not why:
                continue
            many = ' (select ALL that apply)' if it.get('type') == 'MULTI_SELECT' else ''
            opts = '\n'.join(f"  {L[k]}) {(o.get('text' + lang) or '').strip()}" for k, o in enumerate(it['options']))
            out.append((f'Q{n}', f"[Q{n}] Question: {(it.get('stem' + lang) or '').strip()}{many}\n{opts}\n  Explanation: {why}",
                        [L[k] for k, o in enumerate(it['options']) if o.get('isCorrect')]))
    return out


# "Each incorrect option is a common mistake" under "which mistakes should you avoid?" was a real
# fault. Whether such a sentence is right depends on the question, so it is listed, never judged.
GROUP_NEGATED = re.compile(
    r"\b(?:incorrect|wrong)\s+(?:options?|answers?|choices?|signals?|statements?|ones)\b"
    r"|(?:خيار|خيارات|إجابة|إجابات|إشارات|عبارات)\s+(?:غير\s+(?:ال)?صحيحة?|خاطئة?|خطأ)"
    r"|(?:الخيار|الخيارات|الإجابة|الإجابات|الإشارات|العبارات)\s+(?:غير\s+الصحيحة?|الخاطئة?)", re.I)


def group_wording(entries: list[tuple[str, str, list[str]]]) -> list[dict]:
    out = []
    for i, text, _ in entries:
        m = GROUP_NEGATED.search(text.rsplit('  Explanation: ', 1)[1])
        if m:
            out.append({'kind': 'rationale-wording', 'id': i, 'because': m.group(0)})
    return out


def compare_rationale(key: dict, entries: list[dict]) -> list[dict]:
    """An explanation that argues only for options outside the key is a point; one that argues for
    the key and something else is a weak point. One that names part of the key, or settles
    nothing, is fair: an explanation need not list every right option."""
    out, seen = [], set()
    for e in entries:
        i = str(e.get('id', '')).strip('[]')
        if i not in key or i in seen:
            continue
        seen.add(i)
        got = set(e.get('answer') or [])
        if got - set(key[i]):
            out.append({'kind': 'rationale-weak' if got & set(key[i]) else 'rationale', 'id': i,
                        'key': key[i], 'reader': sorted(got), 'because': e.get('because', '')})
    return out + [{'kind': 'unanswered', 'id': i} for i in key if i not in seen]


def plant(lesson: dict, bank: dict) -> tuple[dict, dict, list[str]]:
    """A copy with one wrong key per exercise type, and the feedback of a right and a wrong option
    traded in the last question. Returns the ids a catch must name (either id of a trade)."""
    lesson, bank, ids = copy.deepcopy(lesson), copy.deepcopy(bank), []
    done, s, t, q, refs = set(), 0, 0, 0, []
    for blocks in (lesson.get('blocks') or {}).values():
        for b in blocks or []:
            p = b.get('payload') or {}
            if b['type'] == 'scenario':
                s += 1
                if 'S' not in done:
                    done.add('S')
                    ds = p['decisions']
                    best = next(d for d in ds if d.get('isBest') or d.get('best'))
                    other = next(d for d in ds if d is not best)
                    field = 'isBest' if 'isBest' in best else 'best'
                    best[field], other[field] = False, True
                    ids.append(f'S{s}')
            elif b['type'] == 'sort_buckets':
                t += 1
                if 'T' not in done:
                    done.add('T')
                    c = p['cards'][0]
                    c['bucketId'] = next(x['id'] for x in p['buckets'] if x['id'] != c['bucketId'])
                    ids.append(f'T{t}.1')
            elif b['type'] == 'knowledge_check' and p.get('itemRef') in bank:
                q += 1
                refs.append((q, bank[p['itemRef']]))
    for n, (q, it) in enumerate(refs[:1] + refs[1:][-1:]):
        right = next(o for o in it['options'] if o.get('isCorrect'))
        wrong = next(o for o in it['options'] if not o.get('isCorrect'))
        if n == 0:
            right['isCorrect'], wrong['isCorrect'] = False, True
            ids.append(f'Q{q}')
        else:
            for f in ('feedbackAr', 'feedbackEn'):
                right[f], wrong[f] = wrong.get(f), right.get(f)
            ids.append('/'.join(f"Q{q}{L[it['options'].index(o)]}" for o in (right, wrong)))
    return lesson, bank, ids


def caught(ids: list[str], points: list[dict]) -> list[str]:
    """A planted key counts only when the solver disagrees with it; traded feedback only when the
    feedback question names one of the two options."""
    solve = {p['id'] for p in points if p['kind'] == 'solve'}
    fb = {p['id'] for p in points if p['kind'] in ('feedback', 'feedback-weak')}
    return [i for i in ids if (set(i.split('/')) & fb if '/' in i else i in solve)]


def check(lesson: dict, bank: dict, model: str, region: str, lang: str) -> dict:
    p = parts(lesson, bank, lang)
    shown = '\n\n'.join(f'[{i}] Question: {q}\n  Option: {o}\n  Sentence: {s}' for i, q, o, s, _ in p['pairs'])
    usage: dict = {'inputTokens': 0, 'outputTokens': 0}
    why = explanations(lesson, bank, lang)
    points, raw = group_wording(why), {}
    asked = [('solve', SOLVE.format(teach=p['teach'], tasks=p['tasks'])), ('feedback', FEEDBACK.format(pairs=shown))]
    if why:
        asked.append(('rationale', RATIONALE.format(entries='\n\n'.join(t for _, t, _ in why))))
    for name, prompt in asked:
        text, u = judge_bedrock.call_bedrock(prompt, model, region, max_tokens=6000)
        for k in usage:
            usage[k] += u.get(k, 0)
        try:
            raw[name] = judge_bedrock.extract_json(text)
        except Exception:  # an unreadable reply is not "no points"
            raw[name] = None
            points.append({'kind': 'unreadable', 'id': name})
            continue
        if name == 'solve':
            points += compare_answers(p['key'], raw[name].get('answers', []))
        elif name == 'rationale':
            points += compare_rationale({i: k for i, _, k in why}, raw[name].get('entries', []))
        else:
            points += compare_feedback(p['pairs'], raw[name].get('entries', []))
    return {'model': model, 'lang': lang, 'points': points, 'usage': usage, 'raw': raw}


def main(argv=None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument('lesson', type=Path)
    ap.add_argument('--items', type=Path)
    ap.add_argument('--model', default='zai.glm-5')
    ap.add_argument('--region', default='us-east-1')
    ap.add_argument('--lang', default='Ar', choices=('Ar', 'En'))
    ap.add_argument('--plant', action='store_true', help='measure: plant four known faults first')
    ap.add_argument('--out', type=Path, required=True)
    args = ap.parse_args(argv)
    lesson, bank = load(args.lesson, args.items)
    ids: list[str] = []
    if args.plant:
        lesson, bank, ids = plant(lesson, bank)
    r = check(lesson, bank, args.model, args.region, args.lang)
    if ids:
        r['planted'], r['caught'] = ids, caught(ids, r['points'])
    args.out.write_text(json.dumps(r, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f"{args.lesson}: {len(r['points'])} point(s); usage {r['usage']}")
    return 0


if __name__ == '__main__':
    sys.exit(main())
