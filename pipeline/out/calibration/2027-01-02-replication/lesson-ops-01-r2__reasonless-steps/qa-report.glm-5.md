# QA gate report — writing-a-shift-handover

**Result: FAIL**

Mean 4.50 over 8 scored criteria (threshold 4.0); lowest criterion 2 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 5 |  |
| level fidelity | 4 |  |
| worked example | 2 ⚠ | Every step in the worked example uses the identical, generic justification 'Because it is the next step' (or 'لأنها الخطوة التالية'). This fails to explain the reasoning behind each action and reads as filler text rather than a demonstration of judgement. |
| knowledge check | 5 |  |
| scenario authenticity | 5 |  |
| bilingual quality | 5 |  |
| concision | 5 |  |
| accessibility ip | 5 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** worked_example. A single unacceptable criterion fails the gate regardless of the mean.

Judge's summary:

> The lesson is strong in authenticity, bilingual quality, and knowledge-check design, but the worked example fails to meet the basic requirement of showing *why* each step is taken. The generic reasoning given for every step makes it functionally useless as a teaching tool. This is a significant flaw in an otherwise well-constructed lesson.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
