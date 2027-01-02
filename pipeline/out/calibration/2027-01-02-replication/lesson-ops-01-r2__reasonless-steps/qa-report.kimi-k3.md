# QA gate report — writing-a-shift-handover

**Result: FAIL**

Mean 4.00 over 8 scored criteria (threshold 4.0); lowest criterion 1 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 5 |  |
| level fidelity | 5 |  |
| worked example | 1 ⚠ | Every step's why-field reads 'Because it is the next step' — placeholder text with zero reasoning. The steps show what to write but never why (e.g., why the deadline is 16:00, why 'no additional information' is worth recording, why failed retries are logged). This is the rubric's definition of a 1: steps assert an answer with no reasoning, and the filler 'why' is worse than an empty field because it mocks the judgement it should be naming. |
| knowledge check | 5 |  |
| scenario authenticity | 5 |  |
| bilingual quality | 3 | Much of the Arabic is idiomatic ('والوعد الآن عليك', 'من يقرأ من الأعلى لا يُفاجأ في الأسفل'), but there are recurring lapses toward translated output: 'ثلاث سطور دقيقة' is a number-agreement error (should be 'ثلاثة سطور'); 'دون الحاجة للاتصال بالمنتهي' coins a calque ('the ended one') where natural Arabic would say 'صاحب النوبة السابقة' or 'زميلك'; 'أن لا شيء عاجل' should be 'ألّا'; and 'ترتيب مرتّب' for 'tidy' is clunky wordplay. Accurate overall, occasionally stiff — a 3 on this rubric's anchors. |
| concision | 4 |  |
| accessibility ip | 4 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** worked_example. A single unacceptable criterion fails the gate regardless of the mean.

Judge's summary:

> One criterion at the floor: the worked example's why-fields are content-free placeholders ('Because it is the next step'), which is the single most damaging flaw in a lesson whose entire structure is a four-question reasoning framework. Everything around it is strong — the knowledge checks draw on real misconceptions with per-option feedback that names the error, the scenario has authentic friction (an inherited 14:00 promise versus arrival-order instinct), and the Arabic is mostly natural though marred by a grammatical error and a few calques. Mean 4.0 with a hard floor violation on worked_example.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
