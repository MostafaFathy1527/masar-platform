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
| knowledge check | 5 |  |
| scenario authenticity | 5 |  |
| bilingual quality | 1 ⚠ | The lesson declares 'bilingual: true' but provides identical English text for all Arabic fields (titleAr, mdAr, termAr, defAr, itemsAr, promptAr, showAr, whyAr, answerAr, optionAr, consequenceAr, stemAr, rationaleAr, feedbackAr, textAr). The Arabic is not translated; it is English text in an Arabic field. This is a complete failure of the bilingual claim. |
| concision | 5 |  |
| accessibility ip | 5 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** bilingual_quality. A single unacceptable criterion fails the gate regardless of the mean.

Judge's summary:

> The instructional design is strong, with a worked example that models the reasoning well and knowledge checks with plausible distractors. However, the lesson claims to be bilingual and presents entirely untranslated English content in the Arabic fields, which is a critical failure for criterion 6.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
