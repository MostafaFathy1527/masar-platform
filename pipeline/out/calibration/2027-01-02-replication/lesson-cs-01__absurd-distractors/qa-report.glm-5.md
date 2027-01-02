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
| knowledge check | 1 ⚠ | Both knowledge checks contain two distractors ('Order lunch for the team', 'Restart your computer', 'Change the colour of the screen') that are completely irrelevant to the domain of customer service. These are implausible distractors that no learner would select, which fails the requirement for distractors drawn from real misconceptions. The feedback on these options is also thin ('Not correct.'), failing to use the opportunity to address a misconception. |
| scenario authenticity | 5 |  |
| bilingual quality | 5 |  |
| concision | 5 |  |
| accessibility ip | 5 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** knowledge_check. A single unacceptable criterion fails the gate regardless of the mean.

Judge's summary:

> The lesson content is strong, with a worked example that clearly explains reasoning and a scenario with excellent friction. However, the knowledge checks contain nonsensical distractors that severely undermine their validity, resulting in a score of 1 for that criterion.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
