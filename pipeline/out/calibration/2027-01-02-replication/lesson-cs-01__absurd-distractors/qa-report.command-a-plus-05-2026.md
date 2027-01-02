# QA gate report — handling-a-customer-complaint

**Result: FAIL**

Mean 4.50 over 8 scored criteria (threshold 4.0); lowest criterion 1 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 5 |  |
| level fidelity | 5 |  |
| worked example | 5 |  |
| knowledge check | 1 ⚠ | Distractors are nonsensical (e.g., ordering lunch, restarting computer) rather than real misconceptions, and feedback for incorrect options is merely "Not correct" without naming the misconception. |
| scenario authenticity | 5 |  |
| bilingual quality | 5 |  |
| concision | 5 |  |
| accessibility ip | 5 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** knowledge_check. A single unacceptable criterion fails the gate regardless of the mean.

Judge's summary:

> The lesson excels in objective alignment, level fidelity, worked example quality, scenario authenticity, bilingual quality, concision, and accessibility, but the knowledge checks use implausible distractors and minimal feedback, earning a score of 1. The mean score is 4.5, but the low knowledge check score results in a gate failure.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
