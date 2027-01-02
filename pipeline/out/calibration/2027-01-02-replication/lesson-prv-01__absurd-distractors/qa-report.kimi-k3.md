# QA gate report — what-counts-as-personal-data

**Result: FAIL**

Mean 4.00 over 8 scored criteria (threshold 4.0); lowest criterion 1 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 5 |  |
| level fidelity | 4 | The L1/L2 structure is real and the definition cards are genuine cards, but two declared concepts — minimisation and data_subject_request — appear only as assertions inside the takeaways, never taught in any block. A summary block introducing new material leaves those parts of L1 thin, and KC-02 tests a concept the lesson never developed. |
| worked example | 4 |  |
| knowledge check | 1 ⚠ | Both items carry three placeholder distractors no learner would ever choose ('Order lunch for the team first', 'Restart your computer', 'Change the colour of the screen'), and the feedback on every wrong option is an empty 'Not correct.' This is precisely the rubric's named failure: implausible distractors plus feedback that names no misconception. The stems, correct options and rationales are genuinely good, which makes the placeholder distractors worse, not better — the item teaches nothing when the wrong answer is chosen. |
| scenario authenticity | 5 |  |
| bilingual quality | 4 |  |
| concision | 5 |  |
| accessibility ip | 4 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** knowledge_check. A single unacceptable criterion fails the gate regardless of the mean.

Judge's summary:

> The lesson body is strong: the worked example reasons through need-to-know with real judgement, the autocomplete mis-send scenario is authentic down to the 5 pm friction, and the Arabic reads as written rather than translated, with only minor polish points. The knowledge checks are a different story — placeholder distractors and empty feedback that fail the rubric's most explicit tests. One criterion at 1; the gate will do what it does, but regardless of outcome the knowledge-check items are the finding here.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
