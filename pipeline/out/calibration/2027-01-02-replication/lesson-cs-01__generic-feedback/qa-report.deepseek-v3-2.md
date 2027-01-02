# QA gate report — handling-a-customer-complaint

**Result: FAIL**

Mean 4.38 over 8 scored criteria (threshold 4.0); lowest criterion 2 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 5 |  |
| level fidelity | 4 | L2 is present and distinct (scenario, worked example), but the L1 block is rich and could arguably stand alone as a lesson. The L2 feels like a natural extension, but the distinction is not as stark as it could be. |
| worked example | 5 |  |
| knowledge check | 2 ⚠ | Feedback for incorrect options is minimal ('Not correct.' / 'غير صحيح.') and does not name the misconception. Distractors are plausible, but the feedback fails to explain why they are wrong, which is a core requirement of the rubric. |
| scenario authenticity | 5 |  |
| bilingual quality | 5 |  |
| concision | 4 |  |
| accessibility ip | 5 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** knowledge_check. A single unacceptable criterion fails the gate regardless of the mean.

Judge's summary:

> The lesson is strong in most areas, with excellent Arabic, authentic scenarios, and a high-quality worked example. However, the knowledge check feedback is severely lacking, providing no learning value for incorrect answers. This is a critical failure in instructional design for the given rubric.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
