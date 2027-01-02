# QA gate report — writing-a-shift-handover

**Result: FAIL**

Mean 4.38 over 8 scored criteria (threshold 4.0); lowest criterion 2 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 5 |  |
| level fidelity | 4 |  |
| worked example | 5 |  |
| knowledge check | 2 ⚠ | Two of the four distractors in each question are implausible and teach nothing (e.g., 'Order lunch for the team first,' 'Restart your computer,' 'Change the colour of the screen'). Feedback for incorrect options is minimal and merely restates 'Not correct' without explaining the misconception. |
| scenario authenticity | 5 |  |
| bilingual quality | 5 |  |
| concision | 4 |  |
| accessibility ip | 5 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** knowledge_check. A single unacceptable criterion fails the gate regardless of the mean.

Judge's summary:

> The lesson is strong in objective alignment, scenario authenticity, and bilingual quality. However, the knowledge checks are severely flawed with implausible distractors and unhelpful feedback, resulting in a low score. The worked example is excellent, and the level structure is clear.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
