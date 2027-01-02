# QA gate report — what-counts-as-personal-data

**Result: FAIL**

Mean 4.62 over 8 scored criteria (threshold 4.0); lowest criterion 2 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 5 |  |
| level fidelity | 5 |  |
| worked example | 2 ⚠ | The 'why' fields for every step in the worked example are tautological ('Because it is the next step'). This fails to explain the reasoning or judgement required at each stage, turning a decision-making exercise into a mere sequence of assertions. |
| knowledge check | 5 |  |
| scenario authenticity | 5 |  |
| bilingual quality | 5 |  |
| concision | 5 |  |
| accessibility ip | 5 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** worked_example. A single unacceptable criterion fails the gate regardless of the mean.

Judge's summary:

> The lesson is strong in content, scenario design, and bilingual quality, but the worked example fails to meet the rubric's core requirement for explained reasoning. The tautological 'why' steps reduce a potentially excellent lesson to a superficial one in that specific block.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
