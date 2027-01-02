# QA gate report — handling-a-customer-complaint

**Result: FAIL**

Mean 4.00 over 8 scored criteria (threshold 4.0); lowest criterion 1 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 5 |  |
| level fidelity | 4 |  |
| worked example | 1 ⚠ | Every step's 'why' field is the identical placeholder 'Because it is the next step' (لأنها الخطوة التالية). That is zero reasoning repeated four times — the exact printed-solution failure this criterion exists to catch. The 'show' lines are good demonstrations of what to say, but the element that separates a worked example from an answer key is entirely absent. |
| knowledge check | 5 |  |
| scenario authenticity | 5 |  |
| bilingual quality | 4 |  |
| concision | 4 |  |
| accessibility ip | 4 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** worked_example. A single unacceptable criterion fails the gate regardless of the mean.

Judge's summary:

> An otherwise strong lesson with one broken load-bearing block: both knowledge checks draw distractors from mistakes agents actually make (the non-apology apology, the premature transfer, the overpromise, the vague close) with feedback that names the misconception, and the chat scenario has real friction — no authority, the empowered team offline, a customer who refuses to re-explain. The Arabic reads as written in Arabic with only minor stiffness. But the worked example's hollow 'why' fields fail criterion 3 outright, and no strength elsewhere compensates for that under the rubric's floor.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
