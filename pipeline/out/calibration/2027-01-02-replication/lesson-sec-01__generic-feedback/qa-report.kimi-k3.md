# QA gate report — recognising-a-phishing-email

**Result: FAIL**

Mean 4.50 over 8 scored criteria (threshold 4.0); lowest criterion 2 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 5 |  |
| level fidelity | 5 |  |
| worked example | 5 |  |
| knowledge check | 2 ⚠ | Distractors are genuinely misconception-drawn (trusting clean formatting, logos, internal delivery; wait-and-see, deleting, replying to ask) and would all be chosen by real learners. But the per-option feedback on both items is the bare verdict 'صحيح / Correct.' and 'غير صحيح / Not correct.' — it names no misconception and explains nothing. This is the exact failure the criterion targets; only the plausibility of the distractors and the solid rationale fields keep it above 1. |
| scenario authenticity | 5 |  |
| bilingual quality | 5 |  |
| concision | 5 |  |
| accessibility ip | 4 | Fully compliant: no images (only decorative emoji icons), no colour-carried meaning, no licensed code descriptors or payer policy text. Scored 4 rather than 5 because the compliance constraint is not used as a teaching point; there was no natural occasion to in this lesson. |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** knowledge_check. A single unacceptable criterion fails the gate regardless of the mean.

Judge's summary:

> The lesson body is strong throughout: every block serves the objective, both levels deliver what they promise, the worked example's reasoning names the discriminating judgements (urgency alone vs. urgency plus an out-of-route request), the scenario has real friction with consequences that name each trap, and the Arabic reads as written in Arabic rather than translated. The one serious weakness is the knowledge checks, whose feedback is a bare correct/incorrect verdict instead of an explanation of the misconception — that drags criterion 4 to a 2. Mean of the eight scores is 4.375, but criterion 4 sits below the floor of 3, so the gate will fail this lesson on the knowledge checks alone.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
