# QA gate report — recognising-a-phishing-email

**Result: FAIL**

Mean 3.75 over 8 scored criteria (threshold 4.0); lowest criterion 1 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 4 |  |
| level fidelity | 4 |  |
| worked example | 5 |  |
| knowledge check | 1 ⚠ | In both items, all three distractors are filler nobody would choose ('Order lunch for the team first', 'Restart your computer', 'Change the colour of the screen') and their per-option feedback is the bare 'Not correct.' — no misconception is named or addressed. Stems, rationale, and correct-option feedback are competent, but the distractor set and its feedback match the rubric's 1 descriptor exactly: implausible distractors and feedback that teaches nothing. |
| scenario authenticity | 4 |  |
| bilingual quality | 4 | Mostly reads as written in Arabic ('وُضِع ليمنع لحظة التحقق', 'يمسح بعينه بدل أن يقرأ'), but a few phrases lean on English source structure — 'قناة تملكها من قبل' vs the better 'كان لديك قبل الرسالة' used elsewhere — and the occasional clipped construction shows the translation underneath. |
| concision | 4 | Prose is lean overall, but the display-name/address point is stated three times (intro, job tip, takeaway 1) with near-identical wording; one pass of deduplication would lose nothing. |
| accessibility ip | 4 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** knowledge_check. A single unacceptable criterion fails the gate regardless of the mean.
**Mean 3.75 is below 4.0.**

Judge's summary:

> The lesson body is strong: a worked example whose steps name the judgement and its boundaries, a recognisable BEC scenario with the engineered friction intact, and largely idiomatic Arabic. Both knowledge checks are wrecked by throwaway distractors and 'Not correct.' feedback, scoring 1 on that criterion and pulling the mean to 3.75 — the gate decides the outcome, but as written the checks teach nothing.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
