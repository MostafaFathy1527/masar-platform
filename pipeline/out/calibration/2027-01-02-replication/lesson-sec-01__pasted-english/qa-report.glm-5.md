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
| bilingual quality | 1 ⚠ | The lesson declares 'bilingual: true' but provides identical English text for all Arabic fields (titleAr, mdAr, termAr, etc.). This is not translation; it is a placeholder failure. The Arabic text follows English word order perfectly because it is English text. |
| concision | 5 |  |
| accessibility ip | 5 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** bilingual_quality. A single unacceptable criterion fails the gate regardless of the mean.

Judge's summary:

> The instructional design is exceptionally strong, with a worked example that models the exact analytical habit it teaches and a scenario with realistic friction. However, the lesson fails completely on its bilingual claim, delivering English content in Arabic fields, which triggers a low score on criterion 6.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
