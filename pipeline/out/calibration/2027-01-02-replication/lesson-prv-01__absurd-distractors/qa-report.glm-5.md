# QA gate report — what-counts-as-personal-data

**Result: FAIL**

Mean 4.50 over 8 scored criteria (threshold 4.0); lowest criterion 1 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 5 |  |
| level fidelity | 5 |  |
| worked example | 5 |  |
| knowledge check | 1 ⚠ | Both knowledge checks contain three distractors that are completely implausible non-sequiturs (e.g., 'Order lunch for the team,' 'Restart your computer'). These distractors would never be chosen by a learner, failing the core requirement that distractors be drawn from real misconceptions. |
| scenario authenticity | 5 |  |
| bilingual quality | 5 |  |
| concision | 5 |  |
| accessibility ip | 5 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** knowledge_check. A single unacceptable criterion fails the gate regardless of the mean.

Judge's summary:

> The instructional content is excellent, with a strong worked example and natural bilingual text, but the assessment items are broken. The knowledge checks contain joke distractors that fail to test the learning objectives, resulting in a floor score for that criterion.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
