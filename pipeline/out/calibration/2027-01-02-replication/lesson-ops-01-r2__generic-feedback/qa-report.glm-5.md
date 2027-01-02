# QA gate report — writing-a-shift-handover

**Result: FAIL**

Mean 4.62 over 8 scored criteria (threshold 4.0); lowest criterion 2 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 5 |  |
| level fidelity | 5 |  |
| worked example | 5 |  |
| knowledge check | 2 ⚠ | Feedback on distractors is thin to the point of absence — 'Not correct' teaches nothing. The correct-option feedback is merely 'Correct', failing to reinforce the rationale. This is precisely the 'feedback that restates the answer' failure mode called out in the rubric. |
| scenario authenticity | 5 |  |
| bilingual quality | 5 |  |
| concision | 5 |  |
| accessibility ip | 5 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** knowledge_check. A single unacceptable criterion fails the gate regardless of the mean.

Judge's summary:

> A strong lesson with excellent bilingual quality and a realistic scenario, undermined by knowledge checks that offer no instructional feedback on wrong answers. The mean will pass, but the floor on knowledge_check quality is a significant weakness.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
