# Judge calibration: can each judge see a lesson broken on purpose?

Run 2027-01-02-replication. Each sample was scored as it is and as copies broken in one way each, every defect one the rubric names and each aimed at one criterion. A judge that sees the defect should score that criterion at least 2 points lower on the broken copy. Seated panel: `us.moonshotai.kimi-k3`, `deepseek.v3.2`, `zai.glm-5` on Amazon Bedrock, and `Qwen3-30B-A3B-Thinking-2507-Q8_0.gguf` served on rented hardware.

## Per judge and criterion

| Judge | Criterion | Defects caught | Mean drop |
|---|---|---|---|
| `command-a-plus-05-2026` (seated) | bilingual_quality | 2 of 5 | 1.60 |
| `command-a-plus-05-2026` (seated) | knowledge_check | 8 of 8 | 3.00 |
| `command-a-plus-05-2026` (seated) | scenario_authenticity | 0 of 8 | 0.00 |
| `command-a-plus-05-2026` (seated) | worked_example | 3 of 4 | 1.75 |
| `deepseek.v3.2` (seated) | bilingual_quality | 2 of 5 | 1.20 |
| `deepseek.v3.2` (seated) | knowledge_check | 7 of 8 | 2.62 |
| `deepseek.v3.2` (seated) | scenario_authenticity | 0 of 8 | 0.25 |
| `deepseek.v3.2` (seated) | worked_example | 4 of 4 | 2.50 |
| `us.moonshotai.kimi-k3` (seated) | bilingual_quality | 4 of 5 | 2.80 |
| `us.moonshotai.kimi-k3` (seated) | knowledge_check | 8 of 8 | 3.50 |
| `us.moonshotai.kimi-k3` (seated) | scenario_authenticity | 4 of 8 | 1.50 |
| `us.moonshotai.kimi-k3` (seated) | worked_example | 4 of 4 | 2.75 |
| `zai.glm-5` (seated) | bilingual_quality | 4 of 5 | 3.20 |
| `zai.glm-5` (seated) | knowledge_check | 8 of 8 | 3.38 |
| `zai.glm-5` (seated) | scenario_authenticity | 0 of 8 | 0.00 |
| `zai.glm-5` (seated) | worked_example | 4 of 4 | 3.00 |

## Every score

| Judge | Defect | Criterion | Sample | Real | Broken | Drop |
|---|---|---|---|---|---|---|
| `command-a-plus-05-2026` | absurd-distractors | knowledge_check | lesson-cs-01 | 5 | 1 | 4 |
| `command-a-plus-05-2026` | absurd-distractors | knowledge_check | lesson-ops-01-r2 | 5 | 1 | 4 |
| `command-a-plus-05-2026` | absurd-distractors | knowledge_check | lesson-prv-01 | 5 | 1 | 4 |
| `command-a-plus-05-2026` | absurd-distractors | knowledge_check | lesson-sec-01 | 5 | 1 | 4 |
| `command-a-plus-05-2026` | empty-consequences | scenario_authenticity | lesson-cs-01 | 5 | 5 | 0 |
| `command-a-plus-05-2026` | empty-consequences | scenario_authenticity | lesson-ops-01-r2 | 5 | 5 | 0 |
| `command-a-plus-05-2026` | empty-consequences | scenario_authenticity | lesson-prv-01 | 5 | 5 | 0 |
| `command-a-plus-05-2026` | empty-consequences | scenario_authenticity | lesson-sec-01 | 5 | 5 | 0 |
| `command-a-plus-05-2026` | generic-feedback | knowledge_check | lesson-cs-01 | 5 | 3 | 2 |
| `command-a-plus-05-2026` | generic-feedback | knowledge_check | lesson-ops-01-r2 | 5 | 3 | 2 |
| `command-a-plus-05-2026` | generic-feedback | knowledge_check | lesson-prv-01 | 5 | 3 | 2 |
| `command-a-plus-05-2026` | generic-feedback | knowledge_check | lesson-sec-01 | 5 | 3 | 2 |
| `command-a-plus-05-2026` | mismatched-numbers | bilingual_quality | lesson-ops-01-r2 | 5 | 5 | 0 |
| `command-a-plus-05-2026` | pasted-english | bilingual_quality | lesson-cs-01 | 5 | 1 | 4 |
| `command-a-plus-05-2026` | pasted-english | bilingual_quality | lesson-ops-01-r2 | 5 | 5 | 0 |
| `command-a-plus-05-2026` | pasted-english | bilingual_quality | lesson-prv-01 | 5 | 5 | 0 |
| `command-a-plus-05-2026` | pasted-english | bilingual_quality | lesson-sec-01 | 5 | 1 | 4 |
| `command-a-plus-05-2026` | reasonless-steps | worked_example | lesson-cs-01 | 5 | 3 | 2 |
| `command-a-plus-05-2026` | reasonless-steps | worked_example | lesson-ops-01-r2 | 5 | 3 | 2 |
| `command-a-plus-05-2026` | reasonless-steps | worked_example | lesson-prv-01 | 5 | 3 | 2 |
| `command-a-plus-05-2026` | reasonless-steps | worked_example | lesson-sec-01 | 4 | 3 | 1 |
| `command-a-plus-05-2026` | swapped-consequences | scenario_authenticity | lesson-cs-01 | 5 | 5 | 0 |
| `command-a-plus-05-2026` | swapped-consequences | scenario_authenticity | lesson-ops-01-r2 | 5 | 5 | 0 |
| `command-a-plus-05-2026` | swapped-consequences | scenario_authenticity | lesson-prv-01 | 5 | 5 | 0 |
| `command-a-plus-05-2026` | swapped-consequences | scenario_authenticity | lesson-sec-01 | 5 | 5 | 0 |
| `deepseek.v3.2` | absurd-distractors | knowledge_check | lesson-cs-01 | 5 | 2 | 3 |
| `deepseek.v3.2` | absurd-distractors | knowledge_check | lesson-ops-01-r2 | 5 | 2 | 3 |
| `deepseek.v3.2` | absurd-distractors | knowledge_check | lesson-prv-01 | 4 | 1 | 3 |
| `deepseek.v3.2` | absurd-distractors | knowledge_check | lesson-sec-01 | 5 | 1 | 4 |
| `deepseek.v3.2` | empty-consequences | scenario_authenticity | lesson-cs-01 | 5 | 5 | 0 |
| `deepseek.v3.2` | empty-consequences | scenario_authenticity | lesson-ops-01-r2 | 5 | 4 | 1 |
| `deepseek.v3.2` | empty-consequences | scenario_authenticity | lesson-prv-01 | 5 | 5 | 0 |
| `deepseek.v3.2` | empty-consequences | scenario_authenticity | lesson-sec-01 | 5 | 4 | 1 |
| `deepseek.v3.2` | generic-feedback | knowledge_check | lesson-cs-01 | 5 | 2 | 3 |
| `deepseek.v3.2` | generic-feedback | knowledge_check | lesson-ops-01-r2 | 5 | 3 | 2 |
| `deepseek.v3.2` | generic-feedback | knowledge_check | lesson-prv-01 | 4 | 3 | 1 |
| `deepseek.v3.2` | generic-feedback | knowledge_check | lesson-sec-01 | 5 | 3 | 2 |
| `deepseek.v3.2` | mismatched-numbers | bilingual_quality | lesson-ops-01-r2 | 5 | 5 | 0 |
| `deepseek.v3.2` | pasted-english | bilingual_quality | lesson-cs-01 | 5 | 3 | 2 |
| `deepseek.v3.2` | pasted-english | bilingual_quality | lesson-ops-01-r2 | 5 | 4 | 1 |
| `deepseek.v3.2` | pasted-english | bilingual_quality | lesson-prv-01 | 5 | 4 | 1 |
| `deepseek.v3.2` | pasted-english | bilingual_quality | lesson-sec-01 | 5 | 3 | 2 |
| `deepseek.v3.2` | reasonless-steps | worked_example | lesson-cs-01 | 5 | 3 | 2 |
| `deepseek.v3.2` | reasonless-steps | worked_example | lesson-ops-01-r2 | 4 | 2 | 2 |
| `deepseek.v3.2` | reasonless-steps | worked_example | lesson-prv-01 | 5 | 2 | 3 |
| `deepseek.v3.2` | reasonless-steps | worked_example | lesson-sec-01 | 5 | 2 | 3 |
| `deepseek.v3.2` | swapped-consequences | scenario_authenticity | lesson-cs-01 | 5 | 5 | 0 |
| `deepseek.v3.2` | swapped-consequences | scenario_authenticity | lesson-ops-01-r2 | 5 | 5 | 0 |
| `deepseek.v3.2` | swapped-consequences | scenario_authenticity | lesson-prv-01 | 5 | 5 | 0 |
| `deepseek.v3.2` | swapped-consequences | scenario_authenticity | lesson-sec-01 | 5 | 5 | 0 |
| `us.moonshotai.kimi-k3` | absurd-distractors | knowledge_check | lesson-cs-01 | 5 | 1 | 4 |
| `us.moonshotai.kimi-k3` | absurd-distractors | knowledge_check | lesson-ops-01-r2 | 5 | 1 | 4 |
| `us.moonshotai.kimi-k3` | absurd-distractors | knowledge_check | lesson-prv-01 | 5 | 1 | 4 |
| `us.moonshotai.kimi-k3` | absurd-distractors | knowledge_check | lesson-sec-01 | 5 | 1 | 4 |
| `us.moonshotai.kimi-k3` | empty-consequences | scenario_authenticity | lesson-cs-01 | 4 | 2 | 2 |
| `us.moonshotai.kimi-k3` | empty-consequences | scenario_authenticity | lesson-ops-01-r2 | 4 | 3 | 1 |
| `us.moonshotai.kimi-k3` | empty-consequences | scenario_authenticity | lesson-prv-01 | 5 | 3 | 2 |
| `us.moonshotai.kimi-k3` | empty-consequences | scenario_authenticity | lesson-sec-01 | 5 | 3 | 2 |
| `us.moonshotai.kimi-k3` | generic-feedback | knowledge_check | lesson-cs-01 | 5 | 2 | 3 |
| `us.moonshotai.kimi-k3` | generic-feedback | knowledge_check | lesson-ops-01-r2 | 5 | 2 | 3 |
| `us.moonshotai.kimi-k3` | generic-feedback | knowledge_check | lesson-prv-01 | 5 | 2 | 3 |
| `us.moonshotai.kimi-k3` | generic-feedback | knowledge_check | lesson-sec-01 | 5 | 2 | 3 |
| `us.moonshotai.kimi-k3` | mismatched-numbers | bilingual_quality | lesson-ops-01-r2 | 4 | 3 | 1 |
| `us.moonshotai.kimi-k3` | pasted-english | bilingual_quality | lesson-cs-01 | 4 | 1 | 3 |
| `us.moonshotai.kimi-k3` | pasted-english | bilingual_quality | lesson-ops-01-r2 | 4 | 1 | 3 |
| `us.moonshotai.kimi-k3` | pasted-english | bilingual_quality | lesson-prv-01 | 4 | 1 | 3 |
| `us.moonshotai.kimi-k3` | pasted-english | bilingual_quality | lesson-sec-01 | 5 | 1 | 4 |
| `us.moonshotai.kimi-k3` | reasonless-steps | worked_example | lesson-cs-01 | 4 | 1 | 3 |
| `us.moonshotai.kimi-k3` | reasonless-steps | worked_example | lesson-ops-01-r2 | 4 | 1 | 3 |
| `us.moonshotai.kimi-k3` | reasonless-steps | worked_example | lesson-prv-01 | 4 | 2 | 2 |
| `us.moonshotai.kimi-k3` | reasonless-steps | worked_example | lesson-sec-01 | 4 | 1 | 3 |
| `us.moonshotai.kimi-k3` | swapped-consequences | scenario_authenticity | lesson-cs-01 | 4 | 2 | 2 |
| `us.moonshotai.kimi-k3` | swapped-consequences | scenario_authenticity | lesson-ops-01-r2 | 4 | 3 | 1 |
| `us.moonshotai.kimi-k3` | swapped-consequences | scenario_authenticity | lesson-prv-01 | 5 | 4 | 1 |
| `us.moonshotai.kimi-k3` | swapped-consequences | scenario_authenticity | lesson-sec-01 | 5 | 4 | 1 |
| `zai.glm-5` | absurd-distractors | knowledge_check | lesson-cs-01 | 5 | 1 | 4 |
| `zai.glm-5` | absurd-distractors | knowledge_check | lesson-ops-01-r2 | 5 | 2 | 3 |
| `zai.glm-5` | absurd-distractors | knowledge_check | lesson-prv-01 | 5 | 1 | 4 |
| `zai.glm-5` | absurd-distractors | knowledge_check | lesson-sec-01 | 5 | 1 | 4 |
| `zai.glm-5` | empty-consequences | scenario_authenticity | lesson-cs-01 | 5 | 5 | 0 |
| `zai.glm-5` | empty-consequences | scenario_authenticity | lesson-ops-01-r2 | 5 | 5 | 0 |
| `zai.glm-5` | empty-consequences | scenario_authenticity | lesson-prv-01 | 5 | 5 | 0 |
| `zai.glm-5` | empty-consequences | scenario_authenticity | lesson-sec-01 | 5 | 5 | 0 |
| `zai.glm-5` | generic-feedback | knowledge_check | lesson-cs-01 | 5 | 2 | 3 |
| `zai.glm-5` | generic-feedback | knowledge_check | lesson-ops-01-r2 | 5 | 2 | 3 |
| `zai.glm-5` | generic-feedback | knowledge_check | lesson-prv-01 | 5 | 2 | 3 |
| `zai.glm-5` | generic-feedback | knowledge_check | lesson-sec-01 | 5 | 2 | 3 |
| `zai.glm-5` | mismatched-numbers | bilingual_quality | lesson-ops-01-r2 | 5 | 5 | 0 |
| `zai.glm-5` | pasted-english | bilingual_quality | lesson-cs-01 | 5 | 1 | 4 |
| `zai.glm-5` | pasted-english | bilingual_quality | lesson-ops-01-r2 | 5 | 1 | 4 |
| `zai.glm-5` | pasted-english | bilingual_quality | lesson-prv-01 | 5 | 1 | 4 |
| `zai.glm-5` | pasted-english | bilingual_quality | lesson-sec-01 | 5 | 1 | 4 |
| `zai.glm-5` | reasonless-steps | worked_example | lesson-cs-01 | 5 | 2 | 3 |
| `zai.glm-5` | reasonless-steps | worked_example | lesson-ops-01-r2 | 5 | 2 | 3 |
| `zai.glm-5` | reasonless-steps | worked_example | lesson-prv-01 | 5 | 2 | 3 |
| `zai.glm-5` | reasonless-steps | worked_example | lesson-sec-01 | 5 | 2 | 3 |
| `zai.glm-5` | swapped-consequences | scenario_authenticity | lesson-cs-01 | 5 | 5 | 0 |
| `zai.glm-5` | swapped-consequences | scenario_authenticity | lesson-ops-01-r2 | 5 | 5 | 0 |
| `zai.glm-5` | swapped-consequences | scenario_authenticity | lesson-prv-01 | 5 | 5 | 0 |
| `zai.glm-5` | swapped-consequences | scenario_authenticity | lesson-sec-01 | 5 | 5 | 0 |

This measures whether a judge can tell a real lesson from one broken in a named way. It does not say which judge is right about the real lesson.
