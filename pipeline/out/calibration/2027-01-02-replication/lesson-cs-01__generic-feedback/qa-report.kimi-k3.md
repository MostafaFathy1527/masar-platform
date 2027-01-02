# QA gate report — handling-a-customer-complaint

**Result: FAIL**

Mean 4.50 over 8 scored criteria (threshold 4.0); lowest criterion 2 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 5 |  |
| level fidelity | 5 |  |
| worked example | 5 |  |
| knowledge check | 2 ⚠ | Distractors are genuinely strong — every wrong option is a behaviour real agents perform and the lesson explicitly warns against (the pseudo-apology, the cold transfer, the over-promise, the vague close, the customer-does-the-follow-up close). But the per-option feedback on both items is literally 'Not correct.' / 'Correct.' on every single option — no misconception named, no why, nothing a wrong answerer can learn from. This is precisely the recurring failure of feedback that restates correctness instead of naming the misconception; only the item-level rationale carries any explanation. Rubric 3 describes 'feedback thin on some'; this is feedback absent on all, so it sits below 3 despite the excellent distractors. |
| scenario authenticity | 5 |  |
| bilingual quality | 5 |  |
| concision | 5 |  |
| accessibility ip | 4 | Fully compliant: no images requiring alt text (only emoji icons on definition cards, which carry inherent accessible names), no colour-carried meaning, and no licensed code descriptors, payer policy text, or denylisted terms anywhere. Nothing minimal or missing against the stated requirements, but the constraint is not used as a teaching point, which caps it at 4. |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** knowledge_check. A single unacceptable criterion fails the gate regardless of the mean.

Judge's summary:

> The instructional core of this lesson is excellent: both levels are genuinely delivered, the worked example's step rationales name real judgements and what would change them, the scenario has authentic friction (no authority, the owning team is out until tomorrow, a customer who refuses to re-explain), and the Arabic reads as natively written with consistent terminology. The single serious defect is the knowledge-check feedback — 'Not correct.' on every option of both formative items guts the learning function of an otherwise well-built check. That criterion sits at 2, below the floor.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
