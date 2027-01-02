# QA gate report — handling-a-customer-complaint

**Result: FAIL**

Mean 4.38 over 8 scored criteria (threshold 4.0); lowest criterion 2 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 5 |  |
| level fidelity | 4 | L1 and L2 are genuinely differentiated — real definition cards (not bulleted lists with borders) at L1, and a stepwise worked example plus APPLY-level checks at L2. Held below 5 because the L2 scenario, one of the level's core application blocks, delivers scrambled feedback (see scenario_authenticity), which degrades the decision-making experience the level promises. |
| worked example | 5 |  |
| knowledge check | 5 |  |
| scenario authenticity | 2 ⚠ | The situation itself is authentic and has real friction (no authority to waive the fee, team in tomorrow, customer refuses to re-explain), but all three decision consequences are attached to the wrong options. The 'transfer and end the chat' option (d1) is given the broken-promise consequence that belongs to the promise-the-waiver option (d2); d2 is given the warm-handover praise that belongs to the best option (d3); and d3, flagged isBest, is given the 'he will explain everything again' failure that belongs to d1. A learner choosing the correct option is told it produced the escalation, and a learner choosing the transfer is criticised for a promise they never made. The cause-and-effect a practitioner would recognise is broken for every choice, so the block misleads rather than teaches. |
| bilingual quality | 5 |  |
| concision | 5 |  |
| accessibility ip | 4 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** scenario_authenticity. A single unacceptable criterion fails the gate regardless of the mean.

Judge's summary:

> Strong lesson with one structural defect: the worked example and both knowledge checks are excellent — distractors are the real moves agents make (the 'sorry you feel that way' non-apology, the vague 'someone will follow up' close, shifting follow-up burden to the customer) and feedback names each misconception. The Arabic reads as written in Arabic and the prose carries no padding. But the scenario's consequence texts are rotated one option out of place, so the flagged-best choice is described as failing and the wrong choices receive mismatched or even praising feedback; as written, that block teaches the wrong lesson and needs the consequences remapped before release.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
