# QA gate report — what-counts-as-personal-data

**Result: FAIL**

Mean 4.25 over 8 scored criteria (threshold 4.0); lowest criterion 2 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 5 |  |
| level fidelity | 4 | Both levels are genuinely what they claim — L1 is real conceptual grounding with proper definition cards (not lists with borders), and L2 is real application via scenario and applied checks. Held at 4 because the broken worked example sits inside the L2 experience and thins it. |
| worked example | 2 ⚠ | The 'why' field of all four steps is the identical placeholder 'Because it is the next step' — no reasoning is given where the reasoning belongs, which is the exact assert-without-why failure. Some justification survives incidentally inside the 'show' text ('every row identifies a person', 'sick-leave reasons are health information', 'planning cover needs dates and departments — not reasons'), and the closing answer explains the judgement, which keeps this off a 1, but the worked example's core mechanism is non-functional. |
| knowledge check | 5 |  |
| scenario authenticity | 5 |  |
| bilingual quality | 5 |  |
| concision | 4 | Prose is lean throughout, but the L1 takeaway block carries two items (minimisation, need-to-know/internal forwarding) that are taught nowhere before it and are covered again in the L2 worked example — a summary block introducing new, later-duplicated content. |
| accessibility ip | 4 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** worked_example. A single unacceptable criterion fails the gate regardless of the mean.

Judge's summary:

> The lesson is strong in most places: distractors name real misconceptions, the autocomplete-wrong-recipient scenario is genuinely recognisable, and the Arabic reads as written in Arabic with consistent terminology. The decisive defect is the worked example, where every step's 'why' is the placeholder 'Because it is the next step', leaving the L2 reasoning scaffold hollow. Mean 4.25 with one criterion at 2; the gate, not this judge, applies the thresholds.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
