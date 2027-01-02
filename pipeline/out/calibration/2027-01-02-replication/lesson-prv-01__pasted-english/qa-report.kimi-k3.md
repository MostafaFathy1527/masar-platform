# QA gate report — what-counts-as-personal-data

**Result: FAIL**

Mean 4.38 over 8 scored criteria (threshold 4.0); lowest criterion 1 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 5 |  |
| level fidelity | 5 |  |
| worked example | 5 |  |
| knowledge check | 5 |  |
| scenario authenticity | 5 |  |
| bilingual quality | 1 ⚠ | The lesson declares bilingual: true, but every Arabic field — titleAr, mdAr, termAr, defAr, itemsAr, showAr, whyAr, answerAr, situationAr, optionAr, consequenceAr, and all stemAr/rationaleAr/feedbackAr fields in both knowledge-check items — contains the English text duplicated verbatim. There is no Arabic on the page at all, so an Arabic-track learner receives nothing. This is not stiff or translated Arabic; it is absent Arabic against an explicit bilingual declaration, which fails the criterion outright. |
| concision | 5 |  |
| accessibility ip | 4 | Compliant: no images (so no missing alt text), no meaning carried by colour alone (emoji icons accompany text terms), and no licensed code descriptors, payer policy text, or denylisted terms. Held at 4 because nothing uses the constraint as a teaching point. |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** bilingual_quality. A single unacceptable criterion fails the gate regardless of the mean.

Judge's summary:

> The English-language instruction is strong throughout: the worked example names the judgement at each step, both knowledge checks use distractors drawn from real misconceptions with feedback that explains rather than restates, and the autocomplete scenario has genuine friction. The lesson nonetheless declares bilingual: true while containing zero Arabic — every Arabic field is the English text copied verbatim — which scores bilingual_quality at 1. Mean 4.38 with one criterion well below the floor.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
