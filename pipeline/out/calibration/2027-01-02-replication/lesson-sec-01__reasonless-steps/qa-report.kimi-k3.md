# QA gate report — recognising-a-phishing-email

**Result: FAIL**

Mean 4.25 over 8 scored criteria (threshold 4.0); lowest criterion 1 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 5 |  |
| level fidelity | 4 | L2 is genuinely applied (signal-by-signal walkthrough, a decision-based scenario, two APPLY-level checks), not an L1 with a question bolted on, and the definition cards are real term cards, not bordered lists. Held at 4 because the learner's actual L2 experience is thinned by the worked example's empty reasoning, even though that flaw is scored under criterion 3. |
| worked example | 1 ⚠ | All four steps use the identical placeholder rationale 'Because it is the next step' (لأنها الخطوة التالية) in both languages. The 'show' fields say what to do, but no step explains why — why the address outranks the display name, why the two-hour deadline is a signal rather than a fact, why the code request alone settles it. That is precisely the failure this criterion exists to catch: a printed solution wearing worked-example structure. The closing answer does carry real reasoning, which is the only thing keeping the block from being contentless. |
| knowledge check | 5 | Scored on the full supplied items SEC-01-KC-01 and SEC-01-KC-02 (the blocks themselves carry only itemRefs). All seven distractors across the two items are misconceptions people actually hold — trusting polish, logos, and work-address delivery; waiting to see; deleting evidence; asking the sender — and every option's feedback names why rather than restating the stem. |
| scenario authenticity | 5 |  |
| bilingual quality | 5 |  |
| concision | 5 |  |
| accessibility ip | 4 | No images requiring alt text (only decorative emoji icons beside text labels), no meaning carried by colour, no licensed code descriptors, payer policy text, or denylist content. Fully compliant but the constraint is not used as a teaching point. |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** worked_example. A single unacceptable criterion fails the gate regardless of the mean.

Judge's summary:

> The lesson is strong almost everywhere: natural Arabic, an authentic CEO-fraud scenario with real friction, lean prose, and knowledge checks whose distractors and feedback are the best part of the lesson. The worked example is the decisive flaw — four steps whose 'why' fields are the literal placeholder 'because it is the next step', which scores 1 and trips the any-criterion-below-3 floor regardless of the 4.25 mean. One block needs rewriting; the rest needs nothing.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
