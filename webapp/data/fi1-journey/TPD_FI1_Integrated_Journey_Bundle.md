# Fire Inspector I (`ICC Exam 66 / 2021 IFC & IBC`) — Existing Joined Journey Integration Bundle

**Lane Guardrail:** `ICC Exam 66` ONLY — strictly separate from `NFPA 1030 CFI` (`1RdWoIryDyK0n-bNrFxjtAombU_SM_9VqKddAhUVF970`).
**Status:** Educational inputs ready for existing joined Fire Inspector I build (NO competing demo). `scoredSimulationEligible: false` | `PENDING SME — NOT GRANTED`.

## 1. Linked 16 Canonical FI-I Lessons (`FI1-M1-L01` through `FI1-M4-L04`)
| Lesson ID | Google Doc ID | Status |
|---|---|---|
| `FI1-M1-L01` | `1xHl8DFpzNRVmycbmLkZiEl17GXKVopnA_kWwPhdKjXc` | `COMPLETE_DRAFT` |
| `FI1-M1-L02` | `1LkI6WGNtNUMZ-3J4lLVrg2BGssQU2Ix0FU9rCcyIwo4` | `COMPLETE_DRAFT` |
| `FI1-M1-L03` | `1WDq2Hrx5a15b4Tq8Xl2_gYHYjdg2HNcH3QSaXnsF2ZI` | `COMPLETE_DRAFT` |
| `FI1-M1-L04` | `1NdbV0QpEzJtd3Uue9M3d3x79Tk9XwdjPQYt5GMw5EEg` | `COMPLETE_DRAFT` |
| `FI1-M2-L01` | `1KCVbWcQKazCvojyjtE3ymkqzKem9pyyby0LwdJCe8ig` | `COMPLETE_DRAFT` |
| `FI1-M2-L02` | `16Rp3fnTK57508l_y2T7JEtzc6C8IQHhsnRcpw0axwpI` | `COMPLETE_DRAFT` |
| `FI1-M2-L03` | `15Nnp5HDnDXfo1Oa-wnZK0FynGEv5jgfKqD4je1ok0hk` | `COMPLETE_DRAFT` |
| `FI1-M2-L04` | `1lwTmwnto7APED2Vi1PJ-TLWmKUOlqLHsObHatxtdF4A` | `COMPLETE_DRAFT` |
| `FI1-M3-L01` | `1d1slWznVZwDxOhFcGt3sikDtDLLJzSyIU1bc3BAiyNM` | `COMPLETE_DRAFT` |
| `FI1-M3-L02` | `1cmyWwDdW0WYr3GeVXlx66mcZnjUSBlMvWpC6G7DLsyw` | `COMPLETE_DRAFT` |
| `FI1-M3-L03` | `1GGt1hfV_issNWijnF678ul3EAHMpZETx-Wz4QS7oIhQ` | `COMPLETE_DRAFT` |
| `FI1-M3-L04` | `1-l_z2lpi3hf1g29Rq-dKw8t2KGhYnss5nRL1PmYKbVQ` | `COMPLETE_DRAFT` |
| `FI1-M4-L01` | `1K659-bOV97AOTrdrh4R7kBHj3I5WTs7v75_jKyI9Gp0` | `COMPLETE_DRAFT` |
| `FI1-M4-L02` | `1dZ-qLJcIMjSUZ8kHhkJtvTisN48ZsuOa8SJoxc6OAG8` | `COMPLETE_DRAFT` |
| `FI1-M4-L03` | `1d7Kqh_-AMlu0zEGnNqZoJ1kMdRYtP2cSUrRfH2GrlbE` | `COMPLETE_DRAFT` |
| `FI1-M4-L04` | `18U8AL8rpbE2EaY2jRh3_Cqza9bECF5ewjjTRvjuAe3g` | `COMPLETE_DRAFT` |

## 2. Supporting Educational Assets & Labs
- **Pilot Walkthrough (`AdvExp19`):** `1vzwCkyMUt7r7hIE-GoXzSEdDQDuDUGkdIY8mgujr9Kk` (Side A address/FDC, Interior `Area ÷ 60 gross sq ft` per `2021 IBC Table 1004.5`, Side B/D `18 in` sprinkler deflector clearance / `30x36x78` panel / `75 ft` Class A extinguisher, Side C unlocked egress & `≥ 5 ft` dumpster setback).
- **Question Banks:** `fi1_question_bank_g2.json` (`1mqvLI9wf2h7hLOm8orrp87Jxe7xfyJOwCwdNAIuCM3Y`), `fi1_expansion_s28.json` (`1Mrpd9fhvJpz1KW4bfJIYT2M255uAilGNSZ_w0GdsJG8`).
- **Interactive Labs/Refs:** `fi1_field_inspection_simulator.html` (`15iPaBSpiKPDGojYBMJTJ5stdJAlKSs9CNVBxXQ7Jsf4`), `fi1-egress-interactive-lab.html` (`1jh5PlRNXg_dfCELM3pjacfjg_KcVJKuoY9DPZbSnlks`).
- **Rubric Spec:** `AdvExp08` `LAB-FI1-01` (Mercantile Egress & Extinguisher Field Audit, spec only — NOT runtime).
- **Media Gap Note:** `flow-interactive-dec19.zip` (`riser-room`, `exterior-access`, `kitchen-hood`, `assembly-video-01`) lacks `playbackRate`, transcript path, `localStorage`/resume persistence, `visibilitychange` pause, and corrective/reinspection flow.

## 3. Required Serial Acceptance Test Script (P0 Audit `1a291ded7a296647`)
1. Start Fire Inspector I joined build flow on existing Increment 04 / Expo integrated target (NO separate demo).
2. Complete a partial mercantile walkthrough / inspection attempt while OFFLINE (capture Side A/B/C/D findings + occupant load calc + 18 in sprinkler clearance + 30x36x78 electrical clearance + 75 ft Class A travel + >=5 ft dumpster setback).
3. Force-terminate app process while offline; relaunch and verify durable local state resumption with zero lost fields.
4. Restore connectivity and trigger a DUPLICATED sync attempt (verifying operation-specific ack, stable retry ID, account isolation, and Batch 07 concurrent-sync regression guard so attempt B is NOT dropped when attempt A acks).
5. Record instructor observation & feedback against AdvExp08 LAB-FI1-01 rubric criteria (Pass / Needs Coaching).
6. Verify exactly 4 SEPARATE Career Passport record types are written (e.g., Lesson Completion, Practical Exercise Attempt, Instructor Observation, Reinspection/Documentation).
7. Fail one specific LAB-FI1-01 rubric criterion and verify EXACTLY 1 targeted Miss Journal follow-up entry is generated and tied to that failed criterion ID (no duplicates, no generic catch-all).
