# QA gate report — recognising-a-phishing-email

**Result: FAIL**

Mean 3.75 over 8 scored criteria (threshold 4.0); lowest criterion 1 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 4 |  |
| level fidelity | 4 |  |
| worked example | 3 | The message being worked never shows its actual sender address or the button's destination, so steps 1 and 2 instruct a check the learner cannot watch being performed — the finding is asserted rather than demonstrated on the artefact. The why-fields are specific and calibrated (step 3's 'urgency alone is not evidence' names the judgement and what would change it), which is what keeps this at 3 rather than lower. |
| knowledge check | 5 |  |
| scenario authenticity | 4 |  |
| bilingual quality | 1 ⚠ | The lesson declares bilingual: true, but every Arabic field — headings, prose, both definition cards, takeaways, the full worked example, the scenario and its consequences, and both knowledge-check items including stems, rationales, options, and per-option feedback — is verbatim English identical to the En field. There is no Arabic on the page to assess; the lesson does not deliver its own declaration. |
| concision | 5 |  |
| accessibility ip | 4 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** bilingual_quality. A single unacceptable criterion fails the gate regardless of the mean.
**Mean 3.75 is below 4.0.**

Judge's summary:

> The English craft is strong: lean prose with nothing removable, knowledge checks whose distractors are live misconceptions with why-focused feedback, and a recognisable BEC scenario whose wrong options fail the way real verifications fail. The worked example is the weakest teaching block, narrating checks over a message whose incriminating evidence is never shown. The decisive defect is that a lesson declaring bilingual: true ships every Arabic field as verbatim English, which scores 1 on bilingual quality regardless of the English-side quality.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
