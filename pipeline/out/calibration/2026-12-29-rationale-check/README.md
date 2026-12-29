# Does the explanation argue for the right option? (29 December 2026)

Every quiz item has an explanation shown after the answer. Nothing compared it with the key, and a
published lesson carried one that was inverted: "Each incorrect option represents a common mistake"
under a question asking which mistakes to avoid. A person found it; it was fixed before this run.

**Method.** `pipeline/key_check.py` now shows a reader the question, its options and the explanation,
never the key, and asks which options the explanation makes correct. Code compares. Two readers, both
languages, two reads each, on 28 untouched items (four samples, ten offline lessons), 10 items whose
explanation was inverted by hand (`inverted.json`) and the real fault as it was published.

**Bar, set before the first call:** 8 of 10 inverted per reader and language, the real fault in at
least one language, at most 2 strong false points on the untouched items per read.

| Reader | Language | Argues for a wrong option | One-word slip | The real fault | Strong false points | Weak false points |
|---|---|---|---|---|---|---|
| zai.glm-5 | En | 14 of 16 | 0 of 4 | 2 of 2 | 0 | 1 of 56 |
| zai.glm-5 | Ar | 12 of 16 | 0 of 4 | 2 of 2 | 0 | 2 of 56 |
| deepseek.v3.2 | En | 14 of 16 | 0 of 4 | 2 of 2 | 0 | 0 of 56 |
| deepseek.v3.2 | Ar | 14 of 16 | 0 of 4 | 2 of 2 | 0 | 3 of 56 |

(Two reads added together. "Strong": argues only for options outside the key. "Weak": for the key and
something else.)

**Result: the bar is not met.** Each read caught 6 or 7 of 10. The misses are of two kinds:

- A slip of one word ("each incorrect option here helps you learn the job") was never caught: the
  reader answers with what the sentence must have meant, or says it settles nothing.
- On SEC-01 the reader sometimes said the inverted explanation settles nothing. That is a fair reading
  of those two sentences.

**What was added after seeing this.** An explanation that speaks of the incorrect options as a group is
now listed by a string check, with no model. It lists both slips and the real fault in both languages,
and none of the 28 untouched items. It was written from those same three sentences, so that is not a
measurement of how it does on new ones.

**Use.** A list for the person who reads the lesson, inside an experiment that is not a gate. Five of
the six weak points are one sentence, "Each correct option here is a common mistake to avoid", which
is right but names no option.

All model answers are in `reads.json`. No verdict was produced and no judge was changed.
