# QA gate report — recognising-a-phishing-email

**Result: FAIL**

Mean 4.62 over 8 scored criteria (threshold 4.0); lowest criterion 2 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 5 |  |
| level fidelity | 5 |  |
| worked example | 2 ⚠ | The worked example steps fail to explain the reasoning. Each 'why' field merely states 'Because it is the next step' rather than naming the security judgement or principle being applied (e.g., why the address outranks the display name, or why urgency is a signal of manipulation). This reduces the worked example to a list of instructions. |
| knowledge check | 5 |  |
| scenario authenticity | 5 |  |
| bilingual quality | 5 |  |
| concision | 5 |  |
| accessibility ip | 5 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** worked_example. A single unacceptable criterion fails the gate regardless of the mean.

Judge's summary:

> The lesson is strong in authenticity, bilingual quality, and knowledge-check design, with distractors that target specific misconceptions. However, the worked example fails to meet the rubric's core requirement that steps must show 'why', rendering it a sequence of assertions rather than a teaching tool.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
