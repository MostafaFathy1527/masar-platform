# QA gate report — handling-a-customer-complaint

**Result: FAIL**

Mean 4.38 over 8 scored criteria (threshold 4.0); lowest criterion 2 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 5 |  |
| level fidelity | 4 |  |
| worked example | 5 |  |
| knowledge check | 5 |  |
| scenario authenticity | 2 ⚠ | The situation itself is authentic and full of friction — an out-of-authority request, the owning team unavailable until tomorrow, a customer refusing to re-explain. But all three decision consequences are identical placeholder strings ('This choice has consequences.' / 'لهذا الاختيار عواقب.'). The consequence text is where a decision scenario does its teaching, so the block as shipped is non-functional: a learner picking any option, right or wrong, learns nothing from it. Scored on what is on the page, not what the placeholder gestures at. |
| bilingual quality | 5 |  |
| concision | 5 |  |
| accessibility ip | 4 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** scenario_authenticity. A single unacceptable criterion fails the gate regardless of the mean.

Judge's summary:

> Mean 4.4 with one criterion at 2. The lesson is genuinely strong elsewhere: the worked example's 'why' lines name the judgement being made, both knowledge checks use distractors drawn from real, common agent behaviours with feedback that names the failure, and the Arabic reads as written in Arabic rather than translated. The single glaring defect is the L2 scenario, whose three consequences are placeholder text — that alone drags scenario_authenticity below the floor despite an otherwise excellent build.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
