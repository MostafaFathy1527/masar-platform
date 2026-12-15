#!/usr/bin/env python3
"""Tests for the parts of pipeline/key_check.py that need no model.

Run:  python pipeline/test_key_check.py
"""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import key_check as kc  # noqa: E402

LESSON = {'blocks': {'l2': [
    {'type': 'job_tip', 'payload': {'mdEn': 'Say when you need it.'}},
    {'type': 'sort_buckets', 'payload': {
        'buckets': [{'id': 'x', 'labelEn': 'Purpose'}, {'id': 'y', 'labelEn': 'Ask'}],
        'cards': [{'textEn': 'card one', 'bucketId': 'y', 'whyEn': 'SECRET why'}]}},
    {'type': 'scenario', 'payload': {'situationEn': 'A case.', 'decisions': [
        {'optionEn': 'do this', 'consequenceEn': 'SECRET good', 'isBest': True},
        {'optionEn': 'do that', 'consequenceEn': 'SECRET bad'}]}},
    {'type': 'knowledge_check', 'payload': {'itemRef': 'K1'}}]}}
BANK = {'K1': {'key': 'K1', 'type': 'MULTI_SELECT', 'stemEn': 'Which?', 'options': [
    {'textEn': 'one', 'isCorrect': True, 'feedbackEn': 'SECRET f1'},
    {'textEn': 'two', 'isCorrect': False, 'feedbackEn': 'SECRET f2'},
    {'textEn': 'three', 'isCorrect': True, 'feedbackEn': 'SECRET f3'}]}}


def the_solver_never_sees_the_key():
    p = kc.parts(LESSON, BANK, 'En')
    assert p['key'] == {'T1.1': ['B'], 'S1': ['A'], 'Q1': ['A', 'C']}, p['key']
    assert 'SECRET' not in p['teach'] + p['tasks'] and 'isBest' not in p['tasks']
    assert 'select ALL' in p['tasks']


def a_different_answer_is_a_point_and_a_missing_one_is_said():
    key = {'Q1': ['A', 'C'], 'S1': ['A'], 'T1.1': ['B']}
    got = kc.compare_answers(key, [{'id': '[Q1]', 'answer': ['C', 'A']},
                                   {'id': 'S1', 'answer': ['A'], 'also': ['B', 'A']}])
    assert [(g['kind'], g['id']) for g in got] == [('also', 'S1'), ('unanswered', 'T1.1')], got
    assert kc.compare_answers(key, [{'id': 'Q1', 'answer': ['A']}])[0]['kind'] == 'solve'


PAIRS = [('Q1A', '', '', '', True), ('Q1B', '', '', '', False), ('Q1C', '', '', '', False)]


def feedback_that_argues_for_a_wrong_option_is_a_point():
    got = kc.compare_feedback(PAIRS, [{'id': 'Q1A', 'says': 'right'}, {'id': 'Q1B', 'says': 'right'},
                                      {'id': 'Q1C', 'says': 'unclear'}])
    assert [g['id'] for g in got] == ['Q1B'], got


def a_question_that_asks_for_the_bad_ones_is_not_a_fault():
    assert kc.compare_feedback(PAIRS, [{'id': 'Q1A', 'says': 'wrong'}, {'id': 'Q1B', 'says': 'right'},
                                       {'id': 'Q1C', 'says': 'right'}]) == []


def planted_faults_change_the_key_and_leave_the_original_alone():
    before = kc.parts(LESSON, BANK, 'En')['key']
    lesson, bank, ids = kc.plant(LESSON, BANK)
    after = kc.parts(lesson, bank, 'En')['key']
    assert ids == ['T1.1', 'S1', 'Q1'], ids
    assert all(after[i] != before[i] for i in ids) and kc.parts(LESSON, BANK, 'En')['key'] == before
    assert kc.caught(['S1', 'Q2A/Q2B'], [{'kind': 'also', 'id': 'S1'}, {'kind': 'feedback', 'id': 'Q2B'}]) == ['Q2A/Q2B']


def a_feedback_entry_the_reader_leaves_out_is_said():
    got = kc.compare_feedback(PAIRS, [])
    assert [(g['kind'], g['id']) for g in got] == [('unanswered', 'Q1A'), ('unanswered', 'Q1B'), ('unanswered', 'Q1C')], got
    got = kc.compare_feedback(PAIRS, [{'id': 'Q1A', 'says': 'right'}, {'id': 'Q1B', 'says': 'wrong'}])
    assert [(g['kind'], g['id']) for g in got] == [('unanswered', 'Q1C')], got


def traded_feedback_on_two_options_stays_as_a_weak_point():
    two = [('S1A', '', '', '', True), ('S1B', '', '', '', False)]
    got = kc.compare_feedback(two, [{'id': 'S1A', 'says': 'wrong'}, {'id': 'S1B', 'says': 'right'}])
    assert [(g['kind'], g['id']) for g in got] == [('feedback-weak', 'S1A'), ('feedback-weak', 'S1B')], got
    assert kc.caught(['S1A/S1B'], got) == ['S1A/S1B']
    # three or more options all reversed is still the question, not a fault
    assert kc.compare_feedback(PAIRS, [{'id': 'Q1A', 'says': 'wrong'}, {'id': 'Q1B', 'says': 'right'},
                                       {'id': 'Q1C', 'says': 'right'}]) == []


if __name__ == '__main__':
    tests = [v for v in list(globals().values()) if callable(v) and getattr(v, '__module__', '') == '__main__']
    bad = 0
    for t in tests:
        try:
            t()
            print('ok  ', t.__name__)
        except Exception as e:  # noqa: BLE001
            bad += 1
            print('FAIL', t.__name__, repr(e))
    print(f'{len(tests) - bad}/{len(tests)}')
    sys.exit(1 if bad else 0)
