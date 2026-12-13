# Does the answer key agree with the lesson? (13 December 2026)

Question: a wrong key, or feedback that argues for a wrong option, passes every mechanical gate,
and a reader who is shown the key tends to accept it. Does a reader who never sees the key
disagree with it in the right places?

Method (`pipeline/key_check.py`): the model solves the lesson's exercises from the teaching text
with keys, consequences and feedback removed; separately it says, for each option, whether the
sentence shown under it presents the option as right or wrong. Code compares both with the key.

Documents: the four samples, untouched, and a copy of each with three or four planted faults: a
wrong best choice, a wrong key, one sort card in the wrong group (only OPS-01 has a sort), and
the feedback of a right and a wrong option traded.

| Reader | Planted faults caught | Points on the untouched lessons |
|---|---|---|
| GLM-5, Arabic, read 1 | 13 of 13 | 0 |
| GLM-5, Arabic, read 2 | 13 of 13 | 0 |
| GLM-5, English | 12 of 13 | 0 |
| DeepSeek V3.2, Arabic | 13 of 13 | 0 |

## What this does not say
- A planted wrong key is a plain fault. The faults people write are subtler, and on lessons with
  faults that were not planted the check finds a minority of them and raises false points too.
- It cannot see a lesson whose model answer or good example breaks its own rule. A third
  question asked exactly that, twice. The first wording found nothing with GLM-5, the second
  mostly false points, so it was dropped.
- It needs the lesson as data. A client's Word file still goes through `audit_course.py --report`.

So it is an advisory list for the person who reads the lesson, not a gate and not a seat.
Two faults of the first version were fixed before this run: the reader was not told a question was
"select all", and a question that asks for the bad ones ("which would you delete?") turned every
option's feedback into a point.

Tokens: 94,026 in, 20,596 out (32 reads, two calls each). Every point is in `results.json`.
