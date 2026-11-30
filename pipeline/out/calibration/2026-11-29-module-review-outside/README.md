# Module review on a quiz that is not ours: 29 November 2026

Question: does `audit_course.py --report` still work on a file in someone else's layout?

Source: Wikiversity, "IC3/Spreadsheets/Quiz"
(https://en.wikiversity.org/wiki/IC3/Spreadsheets/Quiz), licence CC BY-SA. Wiki quiz
markup (`{stem` / `+right` / `-wrong`), English only, 30 multiple-choice questions and some
fill-in items, no feedback lines. The quiz text is not copied here; the two reports quote a
few words from it.

Planted copy, five defects: three wrong answer keys (pie chart, min, column), two negative
stems that keep the old key ("Which of the following is NOT...", "All of the following
... EXCEPT:").

Reader: zai.glm-5, plus the string checks. Two runs per file per prompt.

| | 23 Nov prompt | report prompt (this commit) |
|---|---|---|
| planted copy: defects caught | 5 of 5, 5 of 5 | 5 of 5, 5 of 5 |
| planted copy: other points | 0, 0 | 2, 1 (real typos) |
| untouched quiz: points | 26, 8 | 4, 3 |
| untouched quiz: read by hand | 25 repeats of one true point + 1 muddled; then 3 true, 4 letter-case, 1 wrong | 3 real typos both runs; 1 soft point (bar or column chart) in one run |
| our CS-01, real | 0 (26 Nov) | 0 |
| our CS-01, consequences swapped | 3 of 3 (26 Nov) | 2 of 3 |

What changed: `--report` has its own prompt (it no longer promises [p3]/[Q2] tags or two
languages, asks for a repeated problem once, adds "the stem gives the answer away" and
"spelling or grammar"), and five or more findings in one category are merged into one
pattern point. The measured `PROMPT` of 23 November is untouched.

Still missed in every run with the new prompt, all three visible to a person in a minute:
no option has feedback; wrong options are borrowed from other questions' answers ("average"
under a chart question); one stem contains its own answer ("The active cell is..."). The
old prompt raised the borrowed options once, 25 times over, and never again. The report
footer now lists these three for the second reviewer.

Both runs at temperature 0 disagreed with each other under both prompts, so one read is
not the review: the second reviewer's pass is.

Tokens, 10 calls: 32,706 in, 5,224 out.

Next: a module with teaching text and feedback, from a Word or PDF layout, and one in Arabic.
