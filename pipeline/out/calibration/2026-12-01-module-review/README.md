# Module review: Word layout, Arabic, and the swapped consequences again (1 December 2026)

Three questions, all on our own samples (no outside text). Reader: zai.glm-5 plus the
string checks, `audit_course.py --report`.

## 1. Does the report prompt keep missing a swapped consequence on CS-01?

Yes. Three reads of the copy whose three scenario consequences are rotated:

| prompt | swapped options reported, per read | real CS-01, points per read |
|---|---|---|
| 29 November | 2, 1, 2 of 3 | 0, 0, 1, 0 |
| this commit | 3, 3, 2 of 3 | 0, 2, 0, 0 |

The same option ("Write the facts into the record...") was the one left out. The scenario
line is word for word the 23 November one; what the report prompt added is "report a
repeated problem ONCE", and the reader applied it to the three options. The line now says
each option that fails is its own finding. The points raised on the real lesson are not
scenario points under either prompt (a title metaphor, an idiom): noise of the same size.

## 2. A module in a Word layout (English)

`make_word_module.py` writes one of our samples as a .docx in one language: headings, a
case-study table, numbered questions, and the answer key with explanations at the END of
the file. `textutil -convert txt` turns it to the text a client's file would give. SEC-01,
and a copy with four planted defects: a wrong key, a "NOT true" stem with the old key,
explanations that only say Correct / Incorrect, consequences rotated.

| | read 1 | read 2 |
|---|---|---|
| untouched | 0 points | 0 points |
| planted: kinds caught | 4 of 4 | 4 of 4 |

The rotated consequences were named through one option of three in each read.

## 3. The same in Arabic only (PRV-01)

| | read 1 | read 2 |
|---|---|---|
| untouched: model points | 1, false | 1, false |
| untouched: string checks | 1, false | 1, false |
| planted: wrong key, negative stem, empty explanations | 3 of 3 | 3 of 3 |
| planted: rotated consequences | missed | missed (a "scenario" point that quotes question 2) |

- Both model points on the untouched module are about question 1 and both are wrong: one
  calls "ordinary facts" a contradiction, the other compares the question with an example
  from the teaching text. A different false point in each read.
- The string check reported an explanation line as a negative stem ("لا. ما تجده أنت ليس
  ..."). It now tests only a sentence that asks (ends with a question mark or a colon, or
  has no end mark). The empty-feedback check also read only lines starting "feedback:";
  it now reads any short label before a colon, and skips "Answer key: B".
  Corrected on 3 December: "any short label" reported "Duration: 20 minutes", "Level:
  Beginner" and "Answer: True" as empty feedback, so the label must now be a feedback word
  (feedback, explanation, rationale, التعليل, الشرح ...). A question that opens with which /
  أيّ and is closed with a full stop is read as a question too.
- After both fixes the string checks give 0 points on every untouched document here and in
  the 23 and 26 November folders, and catch the negative stem and the empty explanations in
  both planted copies without the model.

## What this says

English in a Word layout reads as well as our own format. Arabic alone does not: the reader
missed the rotated consequences twice and raised one false point per read, so an Arabic
module needs the second reviewer on every point and a by-eye read of each case study.
Arabic scenarios were also the weak side of the 21 November probe.

Tokens, 20 calls: 67,949 in, 3,004 out.
Not committed: the .docx and .txt files (rebuild with the script).
