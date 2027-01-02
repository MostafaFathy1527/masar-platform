# QA gate report — writing-a-shift-handover

**Result: FAIL**

Mean 3.75 over 8 scored criteria (threshold 4.0); lowest criterion 1 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 5 |  |
| level fidelity | 4 |  |
| worked example | 3 | Every step has a 'why', but the reasons restate the L1 rules rather than name the judgement being made. Step 2's why ('Shows the status as a fact, not a feeling') is circular, and no step says what would change the wording, the ordering, or the deadline. |
| knowledge check | 5 |  |
| scenario authenticity | 4 |  |
| bilingual quality | 1 ⚠ | The lesson declares bilingual: true, but every Ar field — all L1/L2 blocks and both knowledge-check items, stems, options and feedback — contains the English text verbatim. There is no Arabic at all to assess as natural or translated; the lesson does not meet its own declaration. |
| concision | 4 |  |
| accessibility ip | 4 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** bilingual_quality. A single unacceptable criterion fails the gate regardless of the mean.
**Mean 3.75 is below 4.0.**

Judge's summary:

> The defining defect is bilingual_quality at 1: a bilingual declaration with English duplicated into every Arabic field. The worked example's reasoning is present but generic (3), while the knowledge checks are the strongest part — all eight distractors are plausible misconceptions with feedback that names why. Mean 3.75, one criterion below the floor.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
