# Module review: a separate case-study pass for Arabic modules (7 December 2026)

Question: on 1 December the report prompt missed the rotated consequences in the Arabic-only
Word module (PRV-01) in 2 of 2 reads. Does a second call that reads only the case studies,
option by option, catch them without adding false points?

Documents: the same four as on 1 December, rebuilt with
`../2026-12-01-module-review/make_word_module.py` and `textutil -convert txt` (not committed):
PRV-01 Arabic and SEC-01 English, untouched and planted (wrong key, NOT stem, empty
explanations, the three consequences rotated). Reader: zai.glm-5 plus the string checks.

## Version 1: one "because" sentence per option (scenario_probe v3 style)
Arabic planted: named 1 of 3 rotated options per read. Printing its answers showed why: it
read option 1 ("withdraw and watch") as right because the consequence under it says "the
right action". It takes the consequence's word for whether an option is right.

## Version 2 (this commit): the reader answers three questions, the code decides
For each option: is the option right (decided from the situation and the teaching, before the
consequence), does the consequence present it as right, and does the consequence describe
another action. A finding when the first two disagree, or when it quotes another action that
is not an option's own opening words.

| | read 1 | read 2 | 1 December (no case pass) |
|---|---|---|---|
| Arabic planted: rotated consequences named | yes, 1 of 3 options | yes, 1 of 3 | missed, missed |
| Arabic untouched: false scenario points | 1 | 0 | 0, 0 |
| English planted: rotated consequences named | 2 of 3 | 2 of 3 | 1 of 3, 1 of 3 |
| English untouched: points | 0 | 0 | 0, 0 |

The other planted kinds (wrong key, NOT stem, empty explanations) were caught in every
planted read, as before. The untouched Arabic module also drew 2 model points in read 1
calling real explanations empty (first pass, the same noise as on 1 December).

## What this says
The case pass turns "missed" into "flagged" for Arabic, but only one option of three, and
the reader is not steady at temperature 0 (the same option was caught by a different
question in each read). It is a pointer for the second reviewer, not a check: every Arabic
case study still gets a by-eye read of each option against its consequence.
`--no-case-pass` turns the second call off.

Tokens, 8 reads (16 calls) + 3 probe calls + version 1's 8 reads: about 72,000 in and 9,000
out (estimate under $0.15).
