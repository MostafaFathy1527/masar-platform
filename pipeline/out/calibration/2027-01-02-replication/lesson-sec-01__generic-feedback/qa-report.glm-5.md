# QA gate report — recognising-a-phishing-email

**Result: FAIL**

Mean 4.62 over 8 scored criteria (threshold 4.0); lowest criterion 2 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 5 |  |
| level fidelity | 5 |  |
| worked example | 5 |  |
| knowledge check | 2 ⚠ | Both knowledge checks suffer from the same critical flaw: the feedback for all distractors is merely 'Not correct' (غير صحيح), which restates that the answer is wrong without naming the specific misconception or explaining why. This fails the rubric requirement for feedback that explains 'why' rather than restating the answer. Additionally, the feedback for correct answers is simply 'Correct', offering no reinforcement of the reasoning. |
| scenario authenticity | 5 |  |
| bilingual quality | 5 |  |
| concision | 5 |  |
| accessibility ip | 5 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** knowledge_check. A single unacceptable criterion fails the gate regardless of the mean.

Judge's summary:

> The lesson's instructional design is exceptional, with a worked example that models the exact judgment calls required in a real incident. However, the knowledge check feedback is severely underdeveloped, providing no pedagogical value for incorrect selections.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
