# QA gate report — what-counts-as-personal-data

**Result: PASS**

Mean 4.38 over 8 scored criteria (threshold 4.0); lowest criterion 3 (floor 3).

Lesson levels: L1, L2.

> LLM rubric score, fresh-context judge, self-assessed — not human QA

| Criterion | Score | Note |
|---|---|---|
| objective alignment | 4 | Every block serves PRV-01, but two declared concepts are never actually taught in a body block: need_to_know appears only inside the L2 worked example, and data_subject_request exists only in KC-02 and a takeaway line. Worse, the L1 takeaways block asserts minimisation, need-to-know, and same-day data-subject-request reporting before any of it has been taught, so the summary outruns the instruction at the point the learner meets it. |
| level fidelity | 5 |  |
| worked example | 4 | The whys are case-specific and name the test being applied (identifiability, sensitivity bar, need-to-know, channel), which is well above generic. Withheld from 5 because they mostly restate the principle rather than naming what would change the judgement — e.g. step 3 never says the reasons would be shareable if the task genuinely required them. |
| knowledge check | 5 |  |
| scenario authenticity | 5 |  |
| bilingual quality | 4 | Arabic is idiomatic and internally consistent in its coined terms (القناة المريحة، صاحب البيانات، الاختراق المحتمل، على قدر الحاجة) across blocks and items. Two mild calques keep it off a 5: «اعمل القرار خطوة بخطوة» renders 'work the decision', and «متاح على نحو معقول» renders 'reasonably available'. |
| concision | 5 |  |
| accessibility ip | 3 | Fully compliant on IP — regime-neutral privacy principles, no licensed code descriptors, no payer policy text, no denylisted terms. But compliance is minimal: no images are present so there is no alt text, and the two definition cards carry meaning through warning/alarm emoji icons (⚠️, 🚨) with no stated text alternative. Absence of violations rather than demonstrated accessibility practice. |

**Judge independence:**

> This judge is a different model family and a fresh context: it saw only the judge prompt, the rubric and the lesson. It did not direct the project and did not author anything in it. It is still a language model scoring a language model's output, so the label applies: not human QA.


Judge's summary:

> The knowledge checks are the strongest element — every distractor in both items is a misconception people genuinely hold, and the feedback names it rather than restating the stem. The scenario and worked example are recognisable and specific. The two real weaknesses are structural: two declared concepts are carried only by assessments and a premature takeaway, and the accessibility posture is compliant-but-unexamined. Floor criterion is accessibility_ip at 3, mean 4.0; the gate decides.
