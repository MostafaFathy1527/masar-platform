# QA gate report — writing-a-shift-handover

**Result: FAIL**

Mean 3.75 over 8 scored criteria (threshold 4.0); lowest criterion 2 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 5 |  |
| level fidelity | 4 |  |
| worked example | 3 | Every 'why' restates the general rule rather than the situated judgement: step 2's why is near-verbatim from the L1 flow text, and none explains the choices made in this case — most conspicuously, the prompt says 'before end of day' and the answer asserts 16:00 with no derivation. Reasoning present but generic (rubric 3 anchor). |
| knowledge check | 2 ⚠ | Scored on the referenced items. Distractors are genuinely good — KC-02's 'Nothing; it is short and gives a next action' and 'the card should not be mentioned at all' name real misconceptions. But every per-option feedback string is a bare 'صحيح / غير صحيح' ('Correct / Not correct') with zero explanation on all eight options across both items. That is below the rubric's 3 anchor ('feedback thin on some'): the feedback neither names the misconception nor says why, failing the criterion's central requirement while the distractors keep it off a 1. |
| scenario authenticity | 4 |  |
| bilingual quality | 4 |  |
| concision | 4 |  |
| accessibility ip | 4 |  |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.

**Below the floor:** knowledge_check. A single unacceptable criterion fails the gate regardless of the mean.
**Mean 3.75 is below 4.0.**

Judge's summary:

> The lesson itself is strong: aligned blocks, a real L2 with an authentic urgency-vs-arrival scenario, and mostly natural Arabic (one calque, 'المنتهي', aside). Two criteria drag it: the worked example's reasoning is generic (3), and the knowledge checks ship with empty 'Correct/Not correct' feedback on every option (2), which sits below the floor. Mean is 3.75 with one criterion under 3 — the knowledge-check feedback is the decisive weakness.

The pipeline retries once with this report appended to the prompt, then stops for a human decision.
