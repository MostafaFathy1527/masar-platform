# QA gate report — handling-a-customer-complaint

**Result: FAIL**

Mean 4.00 over 8 scored criteria (threshold 4.0); lowest criterion 1 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 5 |  |
| level fidelity | 4 |  |
| worked example | 4 |  |
| knowledge check | 5 |  |
| scenario authenticity | 5 |  |
| bilingual quality | 1 ⚠ | The lesson declares bilingual: true, but there is no Arabic anywhere. Every Arabic field — titleAr, all textAr/mdAr/defAr/termAr/itemsAr, the worked example's promptAr/showAr/whyAr/answerAr, the scenario's situationAr/optionAr/consequenceAr, and both knowledge-check items' stemAr, rationaleAr, textAr and feedbackAr — contains the English text verbatim. This is not translated or literal Arabic; it is absent Arabic against an explicit bilingual declaration, which is below even the rubric's 1-anchor description. |
| concision | 4 |  |
| accessibility ip | 4 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** bilingual_quality. A single unacceptable criterion fails the gate regardless of the mean.

Judge's summary:

> The pedagogy is genuinely strong: the worked example's whys name the judgement being made, both knowledge checks use distractors drawn from things agents actually say with feedback that diagnoses the misconception, and the scenario carries real friction (no authority, the owning team out until tomorrow, a customer refusing to re-explain). But the bilingual claim is empty — every Arabic field is English — scoring 1 on bilingual_quality, which breaches the floor regardless of the 4.0 mean.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
