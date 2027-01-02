# QA gate report — handling-a-customer-complaint

**Result: FAIL**

Mean 4.00 over 8 scored criteria (threshold 4.0); lowest criterion 1 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 5 |  |
| level fidelity | 4 | L1 and L2 are genuinely different experiences (concept teaching vs. guided application), but takeaway item 2 ('Facts come from the record...') asserts a behaviour no L1 block teaches — it is only developed in the L2 worked example. |
| worked example | 4 | Steps 1, 2 and 4 name the judgement and what would change it (the fault/experience distinction, silence reading as abandonment, promising only what you control). Step 3's 'why' is thinner — it asserts that arguing policy is pointless without naming when explanation is warranted. |
| knowledge check | 1 ⚠ | Both items have three distractors nobody would ever choose — 'Order lunch for the team first.', 'Restart your computer.', 'Change the colour of the screen.' — reused verbatim across two unrelated stems, with feedback of 'Not correct.' / 'غير صحيح.' on every one. That is both flagged failures at once: implausible distractors and feedback that names no misconception. The correct-option feedback is genuinely good, but three of four options per item teach nothing. |
| scenario authenticity | 5 |  |
| bilingual quality | 4 | Arabic is idiomatic and rhetorically strong, but the English calque 'هو حيث...' ('is where...') appears twice as a rhetorical frame and reads as transplanted structure rather than native phrasing. |
| concision | 5 |  |
| accessibility ip | 4 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** knowledge_check. A single unacceptable criterion fails the gate regardless of the mean.

Judge's summary:

> The lesson body is strong: natural Arabic with a real voice, an L2 that is genuine application rather than L1-plus-question, and a scenario with authentic friction (authority limits, an unavailable team, a customer refusing to re-explain). Both knowledge checks are wrecked by joke distractors with non-feedback, which drags criterion 4 to 1. One criterion at 1; mean 4.0 — the gate decides the outcome, but the knowledge checks are the obvious repair.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
