# QA gate report — recognising-a-phishing-email

**Result: FAIL**

Mean 4.25 over 8 scored criteria (threshold 4.0); lowest criterion 2 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 5 |  |
| level fidelity | 4 |  |
| worked example | 2 ⚠ | The 'why' explanations are generic and repetitive ('Because it is the next step.'). They do not name the specific judgement being made or what would change it, failing to separate a worked example from a printed solution. |
| knowledge check | 4 |  |
| scenario authenticity | 5 |  |
| bilingual quality | 5 |  |
| concision | 4 |  |
| accessibility ip | 5 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** worked_example. A single unacceptable criterion fails the gate regardless of the mean.

Judge's summary:

> The lesson is strong on objective alignment, scenario authenticity, and bilingual quality. The worked example is a significant weakness, with its steps providing no meaningful reasoning. The knowledge checks are plausible but could be stronger. No issues with accessibility or IP.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
