#!/usr/bin/env python3
"""Tests for the parts of pipeline/audit_course.py that need no model.

Run:  python pipeline/test_audit_course.py
"""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import audit_course as ac  # noqa: E402

RESULTS = []


def test(fn):
    try:
        fn()
        RESULTS.append((fn.__name__, True, ''))
    except Exception as e:  # noqa: BLE001
        RESULTS.append((fn.__name__, False, repr(e)))
    return fn


def _f(cat, where):
    return {'category': cat, 'where': where, 'quote': where, 'problem': 'p.', 'fix': 'f'}


@test
def many_findings_in_one_category_become_one_pattern():
    found = [_f('distractors', f'Q{i}') for i in range(1, 26)] + [_f('language', 'Q3')]
    out = ac.merge_patterns(found)
    assert len(out) == 2, out
    assert out[0]['where'] == 'pattern, 25 places' and 'Q25' in out[0]['problem']
    assert out[1]['category'] == 'language'


@test
def a_few_findings_stay_separate():
    found = [_f('distractors', f'Q{i}') for i in range(1, ac.PATTERN_AT)]
    assert ac.merge_patterns(found) == found


@test
def wrong_answer_keys_are_never_merged():
    found = [_f('answer_key', f'Q{i}') for i in range(1, 9)]
    assert len(ac.merge_patterns(found)) == 8


@test
def a_negative_stem_is_found_in_any_layout():
    wiki = '{All of the following are spreadsheet functions EXCEPT:\n|type="()"}\n-max\n+Sum\n'
    found = ac.string_checks(wiki)
    assert [f['category'] for f in found] == ['negative_stem'], found
    assert ac.string_checks('{A chart with bars.\n|type="()"}\n+Bar chart\n-Pie chart\n') == []


@test
def the_report_prompt_promises_no_tags():
    assert '[p3]' not in ac.REPORT_PROMPT and '[p3]' in ac.PROMPT
    ac.REPORT_PROMPT.format(doc='x', cats=', '.join(ac.REPORT_CATEGORIES))
    assert all(c in ac.NAMES for c in ac.REPORT_CATEGORIES)


@test
def negative_stem_check_reads_questions_not_explanations():
    """1 December: an Arabic explanation ("ما تجده أنت ليس ...") was reported as a stem."""
    text = ('التعليل (a): لا. ما تجده أنت ليس «كل ما تحتفظ به المؤسسة»، والحذف قد يكون مشكلة.\n'
            'السؤال 2. أيّ مما يلي ليس صحيحًا؟\n'
            'Question 3. All of the following are true EXCEPT:\n'
            'Explanation (b): No. What you find is not everything the firm holds.\n')
    found = [f['where'] for f in ac.string_checks(text) if f['category'] == 'negative_stem']
    assert found == ['line 2', 'line 3'], found
    assert 'never one' in ac.REPORT_PROMPT  # each swapped scenario option is its own finding


def main() -> int:
    passed = sum(1 for _, ok, _ in RESULTS if ok)
    for name, ok, err in RESULTS:
        print(('  ok   ' if ok else '  FAIL ') + name)
        if not ok:
            print('         ' + err[:300])
    print(f'\n{passed}/{len(RESULTS)} passed')
    return 0 if passed == len(RESULTS) else 1


if __name__ == '__main__':
    raise SystemExit(main())
