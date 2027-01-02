# QA gate report — recognising-a-phishing-email

**Result: FAIL**

Mean 4.50 over 8 scored criteria (threshold 4.0); lowest criterion 1 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 5 |  |
| level fidelity | 5 |  |
| worked example | 5 |  |
| knowledge check | 5 |  |
| scenario authenticity | 5 |  |
| bilingual quality | 1 ⚠ | Arabic content is essentially English text repeated verbatim, not natural Arabic, and follows English word order, resulting in a literal translation rather than an authentic Arabic presentation. |
| concision | 5 |  |
| accessibility ip | 5 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** bilingual_quality. A single unacceptable criterion fails the gate regardless of the mean.

Judge's summary:

> The lesson scores 5 on seven criteria but receives a 1 on bilingual quality because the Arabic text is a literal English rendering, causing a sub‑3 score and gate failure. With a mean of 4.5, the lesson would otherwise pass, but the bilingual deficiency is a critical failure.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
