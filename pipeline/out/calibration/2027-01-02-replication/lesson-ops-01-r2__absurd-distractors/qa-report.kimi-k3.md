# QA gate report — writing-a-shift-handover

**Result: FAIL**

Mean 3.75 over 8 scored criteria (threshold 4.0); lowest criterion 1 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 5 |  |
| level fidelity | 4 |  |
| worked example | 4 |  |
| knowledge check | 1 ⚠ | Both referenced items fail the rubric's core test. Each has one correct option and three distractors nobody would ever choose ('Order lunch for the team first', 'Restart your computer', 'Change the colour of the screen') — nonsense options rather than misconceptions, so guessing is eliminated by inspection and the item measures nothing. Feedback on every wrong option is literally 'Not correct.' / 'غير صحيح.', which neither names a misconception nor explains anything. The stems themselves are good (ordering by urgency; an unlabelled guess becoming the next shift's fact) and the correct-option feedback is substantive, which makes the wasted distractors worse. This is the rubric's definition of a 1: implausible distractors and non-feedback. |
| scenario authenticity | 4 |  |
| bilingual quality | 4 |  |
| concision | 4 |  |
| accessibility ip | 4 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** knowledge_check. A single unacceptable criterion fails the gate regardless of the mean.
**Mean 3.75 is below 4.0.**

Judge's summary:

> The lesson body is strong: every block serves the handover objective, L2 is genuinely applied (interactive flow, worked example with real 'why' lines, a sort activity), the scenario has authentic friction (arrival order versus a 14:00 promise, with the institution-owns-the-promise consequence named), and the Arabic is largely natural with only minor slips ('ثلاث سطور' for 'ثلاثة سطور'). The knowledge checks are the failure — two stems with joke distractors and 'Not correct.' feedback drag that criterion to 1. Mean 3.75 with one criterion below the floor; the gate decides the outcome.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
