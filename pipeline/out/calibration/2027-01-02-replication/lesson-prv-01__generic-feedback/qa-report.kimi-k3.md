# QA gate report — what-counts-as-personal-data

**Result: FAIL**

Mean 4.50 over 8 scored criteria (threshold 4.0); lowest criterion 2 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 4 | Every block serves PRV-01 and five of the six declared concepts get a dedicated teaching moment, but data_subject_request is taught only as a single takeaway bullet before being assessed at APPLY level in KC-02 — a teach-then-test gap on one declared concept. |
| level fidelity | 5 |  |
| worked example | 5 |  |
| knowledge check | 2 ⚠ | Distractors are genuinely strong — 'no names so not personal', 'employee data is internal', 'delete the number and send what you find', 'park it until work quiets down' are all misconceptions people actually hold, and the item rationales name the underlying reasoning. But the per-option feedback on all eight options across both items is literally 'Correct.' / 'Not correct.' — it explains nothing, which is the core thing this criterion exists to measure. A learner who picks the plausible wrong option learns only that they were wrong. |
| scenario authenticity | 5 |  |
| bilingual quality | 5 |  |
| concision | 5 |  |
| accessibility ip | 5 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** knowledge_check. A single unacceptable criterion fails the gate regardless of the mean.

Judge's summary:

> The lesson body is strong: the worked example's steps each carry a real 'why' with counterfactuals, the scenario is the classic same-name autocomplete misfire with genuine friction (5 pm, 'probably hasn't opened it'), and the Arabic reads as written in Arabic rather than translated. The knowledge checks are the one serious weakness — excellent distractors undermined by uniformly empty per-option feedback. No licensed code sets or payer policy text anywhere, so criterion 8 is clean.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
