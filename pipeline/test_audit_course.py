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


@test
def empty_feedback_check_fires_only_on_feedback_labels():
    """Review of 1 December: a cover page and a true/false key read as empty feedback."""
    cover = ('Duration: 20 minutes\nLevel: Beginner\nTime: 10 minutes\nالمدة: 20 دقيقة\n'
             'Answer: True\nCorrect answer: Yes\nالإجابة: صح\n')
    assert ac.string_checks(cover) == [], ac.string_checks(cover)
    for line in ('Explanation (a): Correct.', '     feedback: Correct. / صحيح.', 'التعليل (ب): خطأ.',
                 'Feedback for option B: Incorrect.', 'التغذية الراجعة: إجابة صحيحة.', 'الشَّرح: صحيح.'):
        found = ac.string_checks(line + '\n')
        assert [f['category'] for f in found] == ['feedback'], (line, found)
    full = 'Explanation (a): Correct. The slip must carry both signatures before the till is closed.\n'
    assert ac.string_checks(full) == []


@test
def a_negative_question_closed_with_a_full_stop_is_still_a_question():
    found = ac.string_checks('Which of the following is NOT a risk.\nأيّ مما يلي ليس من المخاطر.\n')
    assert [f['where'] for f in found] == ['line 1', 'line 2'], found
    assert ac.string_checks('No. What you find is not everything the firm holds.\n') == []
    assert ac.string_checks('The form is not complete. It lacks a date.\n') == []


@test
def case_pass_flags_tone_and_other_action_but_not_an_option_quote():
    opts = [
        {'option': 'Withdraw the message and', 'option_right': False, 'consequence_positive': True, 'other_action': ''},
        {'option': 'Report to the officer', 'option_right': True, 'consequence_positive': True,
         'other_action': 'withdrawal rarely works'},
        {'option': 'Resend the statement and', 'option_right': False, 'consequence_positive': False,
         'other_action': 'Report to the officer now'},
        {'option': 'Wait until tomorrow and', 'option_right': False, 'consequence_positive': False, 'other_action': ''},
    ]
    got = [f['quote'] for f in ac.case_findings(opts)]
    assert got == ['Withdraw the message and', 'Report to the officer'], got
    assert all(f['category'] == 'scenario' for f in ac.case_findings(opts))


_AR_TWO = ('سؤال 1\n\ta\tقصير. التغذية الراجعة: شرح طويل جدًا جدًا جدًا جدًا جدًا جدًا.\n'
           '\tb\tهذا هو الخيار الصحيح الطويل الذي يشرح كل شيء. التغذية الراجعة: صح.\n'
           '\tc\tقصير أيضًا. التغذية الراجعة: لا.\nمفتاح الإجابة: b\n'
           'سؤال 2\n\ta\tمكتب التحويل وإعادة الحجز، وفقًا للإجراءات. التغذية الراجعة: نعم.\n'
           '\tb\tالوكيل. التغذية الراجعة: لا.\n\tc\tالطاقم. التغذية الراجعة: لا.\nمفتاح الإجابة: a\n')


@test
def keyed_option_longest_in_two_of_two_is_one_point_and_feedback_does_not_count():
    f = ac.answer_length_check(_AR_TWO)
    assert f and f['category'] == 'stem_cue' and '2 of 2' in f['quote'], f
    assert [x for x in ac.string_checks(_AR_TWO) if x['category'] == 'stem_cue']


@test
def english_layout_with_parenthesised_letters_and_capital_key():
    text = ('Q1. Who decides?\n(a) The agent\n(b) The rebooking desk, under the airline procedure\n'
            '(c) The crew\nAnswer key: B\nQ2. What do you say?\na. Wait\n'
            'b. Go away\nc. I cannot open the gate, but I can record it and show you the desk\nCorrect answer: c\n')
    assert ac.answer_length_check(text), 'English layout missed'


@test
def one_longest_key_alone_or_a_short_key_is_no_point():
    one = _AR_TWO.replace('مفتاح الإجابة: a', 'مفتاح الإجابة: b')  # Q2 key now the short one
    assert ac.answer_length_check(one) is None
    assert ac.answer_length_check('a) yes\nb) no\nAnswer key: a\n') is None


@test
def a_prose_line_that_looks_like_an_option_does_not_hide_or_change_a_question():
    q1 = 'Q1. Who decides?\na) The agent\n{}b) The rebooking desk, under the airline procedure\nc) The crew\n{}Answer key: b\n'
    q2 = 'Q2. What next?\na) Wait\nb) Go\nc) Record it and show the desk\nAnswer key: c\n'
    long = 'Note: this paragraph is ordinary prose and is far longer than any of the options above it.\n'
    for text in (q1.format('', 'A. ' + long) + q2, q1.format('', 'c. ' + long) + q2,
                 q1.format('', 'f: ' + long) + q2, q1.format('e. ' + long, '') + q2, 'A. ' + long + q1.format('', '') + q2):
        f = ac.answer_length_check(text)
        assert f and '2 of 2' in f['quote'], (text, f)


def main() -> int:
    passed = sum(1 for _, ok, _ in RESULTS if ok)
    for name, ok, err in RESULTS:
        print(('  ok   ' if ok else '  FAIL ') + name)
        if not ok:
            print('         ' + err[:300])
    print(f'\n{passed}/{len(RESULTS)} passed')
    return 0 if passed == len(RESULTS) else 1



@test
def case_pass_keeps_first_pass_scenario_points_it_does_not_cover():
    case = [{'category': 'scenario', 'quote': 'Keep both entries because they show variety.'}]
    first = [
        {'category': 'scenario', 'quote': 'Keep both entries because they show variety. Result: the reader'},
        {'category': 'scenario', 'quote': 'The deadline is today and the manager is on leave'},
        {'category': 'language', 'quote': 'Keep both entries because they show variety.'},
        {'category': 'scenario', 'quote': ''},
    ]
    got = [f['quote'] for f in ac.drop_covered(first, case)]
    assert got == ['The deadline is today and the manager is on leave',
                   'Keep both entries because they show variety.', ''], got


@test
def a_heading_that_names_both_sides_is_not_a_negative_question():
    neg = lambda t: [f for f in ac.string_checks(t) if f['category'] == 'negative_stem']  # noqa: E731
    for heading in ('ما يُعدّ اعترافًا وما لا يُعدّ', 'ما هو خرق وما ليس خرقًا',
                    'What counts as a breach and what does not'):
        assert not neg(heading), heading
    for asks in ('ما الذي لا يُعدّ خرقًا', 'أي مما يلي لا يُعدّ خرقًا وما السبب', 'ما الخيار الذي ليس صحيحًا وما السبب؟',
                 'ما يُعدّ خرقًا وما لا يُعدّ خرقًا؟', 'Which of these is NOT a breach and what is the reason?',
                 'Which option is NOT a breach and who reports it'):
        assert neg(asks), asks


if __name__ == '__main__':
    raise SystemExit(main())
