# Batches 20–25 + CurricBatches 26–32 + AdvExp01 — Binding Record (Increment 08, 2026-12-19)

**Standard:** IMPLEMENTATION-REPORT-06 §3 gate, applied first-hand in this lane. **Posture:** isolated development build only, branch `isolated/integration-2026-12-19` — NOT committed, NOT pushed (tree left ready for the coordinator's commit). CLOSURE_ACTIVE · RC1 HOLD · $0 · no deploy/merge · no package file executed (verify_*.py members read as text only, never run) · archives read read-only via python3 zipfile + hashlib streaming · binding sources are ZIP archive bytes only (Google-Doc mirror exports never used) · no bank bytes edited · no body bytes edited · Talk to Dispatch stays dark (grep: no 'Talk to Dispatch' in any of the 87 bodies).

## 1. Census

**152 slots · 151 BODY_BOUND (registry 5 + supplemental 146) · 0 fail-closed · 1 not-integrated.** Before this increment: 64 bound / 88 not-integrated. This increment bound **87 bodies** (42 from Batches 20–25 + 45 from CB26–CB32). The one remaining slot is **FO1-M2-L01** 'Structured Initial Radio Size-Up (Side A/B/C/D)': the only body ever delivered under that code is the Batch 10B body, which is off-title/off-topic and stands considered-not-bound — no gate-passing body for the slot exists in any custodied package through CB32 + AdvExp01.

## 2. Delivered-vs-bound accounting (kept distinct, per the sprint evidence requirement)

- **Batches 20–25:** gate-passing-identity bodies DELIVERED for **42 slots**; newly BOUND **42**. No second bodies, no failures.
- **CB26–CB32 + AdvExp01 (the extension):** gate-passing-identity bodies DELIVERED for **45 slots**; newly BOUND **45**. No second bodies among them (every delivered slot was unbound). AdvExp01 delivered **0** slot bodies (3 non-body components, §5).
- **Extension + base combined (Batches 20–32):** DELIVERED (gate-passing identity) **87 slots**; BOUND **87**.
- **Gemini's '152/152 delivered' claim: NOT VERIFIED against custody.** In this lane's verified custody, production through CB32 + AdvExp01 leaves FO1-M2-L01 without any gate-passing body (see §1). The claim is not adopted; the verified figures are 151/152 bound in this build, 87 of them bound this increment.

## 3. Per-package custody + verification verdicts

| Package | ZIP sha256 (whole file) | Custody source | Internal MANIFEST.sha256 |
|---|---|---|---|
| Batch 20 — TPD_Batch20_AllAcademy_11Sec_SetD_20261219.zip | `08d4514ad0cbea953c8199792b0df116c0505a657c39d02c324cbe5fbf90ba0d` | Watch lane custody (addendum-batches20-25-increment06-2026-12-19.md); whole-file sha256 recomputed in this lane = addendum | **10/10 PASS** |
| Batch 21 — TPD_Batch21_AllAcademy_11Sec_SetE_20261219.zip | `5f4e739e48cb3e87b75dee5355646b1a5234e0d1c19d8fefd3aed2ab1075ee3b` | Watch lane custody (same addendum); whole-file sha256 recomputed = addendum | **10/10 PASS** |
| Batch 22 — TPD_Batch22_AllAcademy_11Sec_SetF_20261219.zip | `94b50cf3732af8809a0d209cbee42e0d355467e7ca12b6369d144fe72d86cdd3` | Watch lane custody (same addendum); whole-file sha256 recomputed = addendum | **10/10 PASS** |
| Batch 23 — TPD_CurricBatch23_AllAcademy_11Sec_SetG_20261219.zip | `28bc8dde6fc01222cf5c8152d4a19986d3ab6d1ecd103d7c7721dd85d12fbfdb` | Watch lane custody (same addendum); whole-file sha256 recomputed = addendum | **10/10 PASS** |
| Batch 24 — TPD_CurricBatch24_AllAcademy_11Sec_SetH_20261219.zip | `d54ff7000d17a7e93fb0f55e9acdb92ffc21eb5ef817046225c2bd2215363548` | Watch lane custody (same addendum); whole-file sha256 recomputed = addendum | **10/10 PASS** |
| Batch 25 — TPD_CurricBatch25_AllAcademy_11Sec_SetI_20261219.zip | `e4e965fc55eeb677715dd0032f436eeb8f97f31139e30370717bcc68e1cf2a1f` | Watch lane custody (same addendum); whole-file sha256 recomputed = addendum | **10/10 PASS** |
| Batch 26 — TPD_CurricBatch26_AllAcademy_11Sec_SetJ_20261219.zip | `34aa2bd080c67186de43f3b949230b8715cd33439e443875f0c46d81f0de1f14` | This lane's Drive download (alt=media): 29,586 B; MD5 ea7944cb750c6299c094e684de22b485 = Drive md5Checksum | **10/10 PASS** |
| Batch 27 — TPD_CurricBatch27_AllAcademy_11Sec_SetK_20261219.zip | `f476322f5ce4ec1c85bd04a9a20aa9556a6c3f0c9e365c66556cb0dc019ab6e4` | This lane's Drive download (alt=media): 29,351 B; MD5 53e3b88e4d3138ab4a2bc1be775b4752 = Drive md5Checksum | **10/10 PASS** |
| Batch 28 — TPD_CurricBatch28_AllAcademy_11Sec_SetL_20261219.zip | `1f7c7437ce573b610ad3136dc9d2e1fcc7c74b86228e5714b36ef7707671768c` | This lane's Drive download (alt=media): 28,699 B; MD5 3be3168fac390b34f2d08b0e1a3b255e = Drive md5Checksum | **10/10 PASS** |
| Batch 29 — TPD_CurricBatch29_AllAcademy_11Sec_SetM_20261219.zip | `b991922475e18373cd36f1cb9a13f885cb33e712e7747adb3c5ad7984cccc605` | This lane's Drive download (alt=media): 27,888 B; MD5 addeac1251ecf2943c4610d9f50a0e82 = Drive md5Checksum | **10/10 PASS** |
| Batch 30 — TPD_CurricBatch30_AllAcademy_11Sec_SetN_20261219.zip | `a1b3d502d0fe8eeee94b121284b20ca05d2df8b4da8bf8ba79c185f6c6982b24` | This lane's Drive download (alt=media): 27,212 B; MD5 551f2df9a2214725aa27a4a6d6af9124 = Drive md5Checksum | **10/10 PASS** |
| Batch 31 — TPD_CurricBatch31_AllAcademy_11Sec_SetO_20261219.zip | `9a160bf781b21bfccc23679384dd7aeef9341ae8caaf758853f326dc3621eb4b` | This lane's Drive download (alt=media): 27,447 B; MD5 694cab02aaec4f896e3c6b424412c429 = Drive md5Checksum | **10/10 PASS** |
| Batch 32 — TPD_CurricBatch32_AllAcademy_11Sec_SetP_20261219.zip | `f04d06af7925e47d755f8860cac17632159c1907c0f87c43e291bd9ca073389c` | This lane's Drive download (alt=media): 13,802 B; MD5 c64f2def616bd466b276a9f9e6dbfba0 = Drive md5Checksum | **6/6 PASS** |
| Batch AdvExp01 — TPD_AdvExp01_HMAwareness_Labs_Calcs_Instructor_20261219.zip | `6867724f4a637faf73486f3ecf69de560b3ecb9d29b7723e3a3bdc34beea7acf` | This lane's Drive download (alt=media): 7,459 B; MD5 aab7237eaad85715541a5551bd26a03a = Drive md5Checksum | **4/4 PASS** |

No package was held-unverified: every whole-file hash matched its record and every internal manifest verified complete (each member's sha256 recomputed from the archive stream and compared).

## 4. Per-lesson bindings (87 — all bound)

Gate applied to every body: (a) stated code exists in the S27 canonical index; (b) title is the slot's S27 title verbatim; (c) taught content is the slot's topic — title + objectives/section structure for all (every body carries the full 11-section envelope: principles, equipment, worked example, decision scenario, individually-rationaled practice questions, flashcards, graphic/narration/mobile/LIMITLESS specs), FULL read for the refusal-adjacent bodies (Batch 20 EMT-M3-L01, EMT-M3-L02; CB27 EMT-M3-L03, EMT-M3-L04, EMT-M3-L05; CB29 FI1-M3-L04 — all read in full and on-topic, EMT-Basic scope only where applicable); (d) slot not already BODY_BOUND. Member sha256 below = package MANIFEST.sha256 = copied destination file (re-verified after copy).

### Batch 20

| Slot | S27 canonical title | Member sha256 |
|---|---|---|
| EMT-M2-L03 | Age-Specific Pediatric & Geriatric Vital Norms | `5b6994e4e60c64596c050cbf682bcfae03db2971ce155c15bd1d82d3e1b9ac43` |
| EMT-M2-L05 | Focused Trauma vs. Medical Physical Examinations | `9bc46fd9a00fd03b0a1a61e61d3891a04d5b693a3e06b4c095ff64c70bfaba76` |
| EMT-M3-L01 | OPA/NPA Adjuncts, Suctioning & BVM Ventilation | `90f361997952a44eccc358a8951124983db4f8c5210e15f1a507b0e6ccddf660` |
| EMT-M3-L02 | Oxygen Delivery Devices & Pulse Oximetry | `50f9386cd3bc3f29c7e8fff9d495c6dd6914cb2a1cb0672e87ef77cdf2627a1a` |
| HM_AWARENESS-M3-L02 | Shipping Papers, Dispatch Notification & Awareness Capstone | `c12c5fcaed4583b58c3b4a8971c90c838fe7f5cd1282ab7bdcd004e608f31112` |
| HM_OPERATIONS-M2-L03 | Material Compatibility & Waterway Protection | `75188338c680273b718c7ae7c949431cf96e0550160ec9817ce37eea7b2008ff` |
| HM_TECHNICIAN-M2-L03 | Pre/Post-Entry Medical Monitoring & Technical Decon Lines | `e915d08cc14f401da4a5c371856569afa8d800d7e271898b9d17de8b5399376e` |
### Batch 21

| Slot | S27 canonical title | Member sha256 |
|---|---|---|
| DO-M3-L03 | Static Drafting, Priming & Relay Pumping Coordination | `7559a99bf208e02bf5e9e347388cca8b58d9159481fa64f83bb3f467c754a86f` |
| DO-M4-L01 | Firm Bearing, Outrigger Pads & Avoiding Subsurface Vaults | `617c21d7ef75f8b5a3c3be5bf4d74464f9a93f4f19d55521d9f51f007f9ad38c` |
| FF1-M2-L04 | Standardized Side A/B/C/D Orientation & 360 Support | `e60a17ca562f8d7282ffb7e4439d034cfd8b1bc64fe99d4eb02da975c84e69e4` |
| FF1-M2-L05 | Forcible Entry Tools, Locks & Through-the-Lock Discipline | `21fd2ff2cb7e7a365e78ca693feb9775522b8aa594a7c2b155b227a9bbfb297d` |
| FF1-M3-L01 | Ground Ladder Selection, Carries, 75-Degree Angle & Rescue Placement | `fbed3d7e5c0a5496ce03fec5baddb33818da44536cb8e774c5bac4f94306f3ff` |
| FF2-M2-L01 | Traffic Blocking, Scene Stabilization & Cribbing Systems | `8238a3a1c9a13ccfd4617159cb73ab5a8616efb111d6fcba432d55cf67bc5e0c` |
| FF2-M2-L03 | Hydraulic Rescue Tool Sequencing & Patient Packaging | `7e33d589ab36ae43f63223c3307fd8eea4d1e72c56ffc5c71195d9cafcbfbcf0` |
### Batch 22

| Slot | S27 canonical title | Member sha256 |
|---|---|---|
| CFI-M2-L04 | Health Care, Assembly & Educational Special Occupancy Features | `1f2bd9a641cead5ae50dfa5f50d2d4ea5d656954bdc62b0a378fb4c5366565dc` |
| FI1-M2-L02 | Single-Motion Egress Door Hardware & Panic Hardware | `61a75d53aa11076d2369229b579b756a2ed6419605508375622ef82fccb303e0` |
| FI1-M2-L03 | Exit Signage, Illumination & Exterior Clearance | `30cab0b94c8f9055b713ed79bb09a6cbc262c0234c68ba9ddd498195b79c39f2` |
| FI2-M1-L05 | Assembly Seating, Aisles & Exterior Discharge Capacity | `8046e054085ff113f4bfcc38ff508daffd003c1a751153d7feec1a8ed6d8eebd` |
| FI2-M2-L02 | Fire Barriers, Fire Partitions, Smoke Barriers & Opening Protectives | `d043e087f09f203fdd89702cfc43265256efd68266836921553e9ab286c2a7eb` |
| FO1-M3-L01 | Four-Step Instructional Method (Prep/Present/Apply/Eval) | `8951cb9ab053c02ebb30bb5b1efab1040577d69b14795d9b21911aa83f04a799` |
| FO1-M3-L02 | Bureau Drill Capture & Immutable Training Documentation | `17bd502b0df9e043056050367063dea57f717c9d67216c7ec1519d8611542a40` |
### Batch 23

| Slot | S27 canonical title | Member sha256 |
|---|---|---|
| DO-M4-L02 | Overhead Power-Line Standoff (10 ft+ Minimum) & Scrub Area | `53e283e6864fc4ed81332baf17729b5ff650818798fb6bd3a9074e2a6dcdd935` |
| DO-M4-L03 | Elevated Master Stream Limits & D/O Capstone | `06a06ff8460e156b91daaadc32a4be8b5272dc1835be15118302308f06d9af9b` |
| FF1-M3-L02 | Oriented Primary Search, VEIS & Victim Removal Carries | `65119a39a4336127de029c3a5fab95ec69cbf6ad29fff93efdc527d0e7492bcf` |
| FO1-M3-L03 | Non-Punitive Post-Incident Analysis (PIA) & Safety Reviews | `dfe75d55c55e72acd5a8233a239eed3fa597822f23326030cdf0b342628165e9` |
| FO1-M4-L01 | Company-Level Equipment Requests & Documentation | `554b10bf2cf394c301aa46f25627a98d7c4a28980721096c09aaf2842d2a1f14` |
| FO1-M4-L02 | Community Risk Reduction & Pre-Incident Inspections | `51fdba00435bdd8110d19e5b14dc5ce94177f15cd6e71d9b4f03dcfccdfdc722` |
| FO1-M4-L03 | Fire Officer I Oral-Board & Tactical Capstone | `b1ff7d353cb4f5d672ca08b6937d921a1f4c8d91cd4c34a9f94f7b9bc581ae47` |
### Batch 24

| Slot | S27 canonical title | Member sha256 |
|---|---|---|
| FF1-M3-L03 | Tactical Horizontal & Vertical Ventilation Coordination | `9f4db59010786353f37557c851d67c8a74f1b78716d29f4ffa92132b4f34bc14` |
| FF1-M3-L04 | Water Supply, Hydrants, Static Sources & Hose Coupling | `4079d7d8dd453bcccefd56c52760b1d593fa326b37cafcdff78778a1b5723999` |
| FF1-M4-L01 | Attack Line Selection, Flaking, Advancement & Nozzle Reaction | `acc2a756fee2ddc9216525780c422aa46005d793349a4060090be0cd758f158c` |
| FF1-M4-L02 | Direct, Indirect & Combination Interior Fire Attack | `e943acbd1d759a885504c205def70da841b81a41254df5bff56edf00994dce2e` |
| FF1-M4-L03 | Salvage Operations, Water Chutes & Property Conservation | `36639d5d6f8f22a0622f2fe6abeb5151d05a974f100d08185160ba7b26c51b11` |
| FF1-M4-L04 | Overhaul Air Monitoring, Utility Control & FF-I Capstone | `a9ef279e26620b6ee292de07ea607a183b71f8958e14ba0c06c83f74ff030a47` |
| FF2-M2-L04 | Technical Rescue Support (Rope, Confined Space, Trench Awareness) | `de7338a2ca3e7e52c922a590e867e1414c6485de315828961980e00242bffda8` |
### Batch 25

| Slot | S27 canonical title | Member sha256 |
|---|---|---|
| FF2-M3-L01 | Class B Foam Concentrates, Proportioning & Nozzle Selection | `1c4b9bea176ba903872850f23dcbeedfab612880feb9872e176673d4cf93f97e` |
| FF2-M3-L02 | Roll-On, Bank-Down & Rain-Down Foam Blanketing Tactics | `78ba25fad08a35bc95e9be22faa990f947d88f9080b59daf2084093632054d94` |
| FF2-M3-L03 | Pressurized Flammable Gas Fires & Energized Electrical Control | `c81c626a6439260a95270fb6b2f3133b378f93c230ba98c63f8de20cdb9f39f4` |
| FF2-M4-L01 | Fire Cause Indicators, Area of Origin & Evidence Chain of Custody | `cbd13a23086b7d512dbfed72091a630839cf85bd4129eadd7bd4d5f16d0e543e` |
| FF2-M4-L02 | Annual Fire Hose, Coupling & Appliance Service Testing | `61b95da713c2676281751f9e39133390958e0fbcb565a231b82ef77636c1b89e` |
| FF2-M4-L03 | Pre-Incident Planning, Private Fire Protection & Fire Safety Education | `a2e6cfe8c614fd7604360fbfbe9cb8c6a9c7e60ef515cec1b26f9e32d52c36cb` |
| FF2-M4-L04 | Multi-Company FF-II Tactical Capstone | `d93f9a9a53b9d193f7a21afbbe2d5bc67c6832d9750eb4749a8bbf561b33031b` |
### Batch 26

| Slot | S27 canonical title | Member sha256 |
|---|---|---|
| HM_OPERATIONS-M3-L01 | Why Structural Turnout Gear Fails Chemical Vapors | `6061be9eeedb9d45dc1205411d97319cc103ffcf4f120d9386d6150bec05e33e` |
| HM_OPERATIONS-M3-L02 | Emergency Gross Decon & Clothing Removal Priority | `329bde48e56b1456da18a0a796ee4ad52cb97d612cb3a4e54e81754955de31b2` |
| HM_OPERATIONS-M4-L01 | Water-Reactive Screening, Evidence & Tech Coordination | `eee11a1b53b095152af44baf3c6f16900827d0c93cf72918a2e9112adf7298d5` |
| HM_OPERATIONS-M4-L02 | HazMat Operations Defensive Capstone | `c250ef4bf065f3d51523d918dccfb6fdfbb553748095e13b5d904f94cb4aace9` |
| HM_TECHNICIAN-M3-L01 | MC-306/DOT-406, MC-307, MC-331 & Railcar Anatomy | `752360eaf18f69af4e9b79babcae7c1721f838a6278c42c5a93e234e472eb5b1` |
| HM_TECHNICIAN-M3-L02 | Chlorine Institute Kits A, B & C Deployment | `e954b679eea45100b33864d3a7cbe7b3310579a4dc4e9ec8a8220ed3ad292794` |
| HM_TECHNICIAN-M3-L03 | Flammable Transfer Grounding & Bonding Physics | `31b5c8365359ae57ae73f7b32f6a31734e03d8cff80cc3d9f46e3ee0bcd70d39` |
### Batch 27

| Slot | S27 canonical title | Member sha256 |
|---|---|---|
| EMT-M3-L03 | Respiratory, Cardiac & Anaphylaxis EMT-Scope Care | `461422792cf5ed8b459fe1b65df0039b77bf0e811fb12c3287148b4f3fdfb5bd` |
| EMT-M3-L04 | Neurologic, Diabetic, Behavioral & Toxicological Emergencies | `e7ef9ddd2f1309615f79133676ca9443d0da08d6363eadda6e54607a632c02d9` |
| EMT-M3-L05 | Soft-Tissue, Musculoskeletal, Head & Chest Trauma | `e109a0868c8e27ec8d04f0e111e07be1508d153763b3e4e648b31668a72117a4` |
| EMT-M4-L01 | Obstetrics, Neonatal & Pediatric Emergencies | `137d401b30e48d2a7df1c9d62e1f5eb75202cef5f3f0c32319e81214d15a1177` |
| HM_TECHNICIAN-M4-L01 | Hot Zone Withdrawal, Technical Decon & Rehab | `e5f85495b485cb29787eae6dd068e2cb0d187daf3f1d5bb1ff88a9932723e078` |
| HM_TECHNICIAN-M4-L02 | Incident Debriefing, Exposure Logs & Waste Transfer | `15ef1adbbc3f4743ccc2a822e93a32b1e5a9cdbdc4b26366f6e0557bb4f38bf4` |
| HM_TECHNICIAN-M4-L03 | HazMat Technician Full Offensive Capstone | `5c1433d226a3b43a1847a49b87ecfd501258b67650a25e888c17ef5ff4090728` |
### Batch 28

| Slot | S27 canonical title | Member sha256 |
|---|---|---|
| EMT-M4-L02 | High-Performance CPR & Rapid AED Defibrillation | `dde005693309d8ec4131fa6a20ee55be102954086a8d9ac49472eda243549d7c` |
| EMT-M4-L03 | Bleeding Control, Splinting & Spinal Motion Restriction | `2f2600032796df60b050a87d1163ca83a7bca92fbd31211e38017a88c84ad52d` |
| EMT-M4-L04 | Transport Decisions, Radio Handoffs & Documentation | `771f122f25123fa3b936a158b08f82287b7eab6320a9f8db945c78893f6b4a15` |
| EMT-M4-L05 | Ambulance Safety, MCI Triage & EMT Capstone | `d2ef27aff020a25866d2bcf2e883cb363e3f04da9bff25bfeb101bb3bd6d4dba` |
| FI1-M2-L04 | Corridor Obstructions, Key-Deadbolt Exceptions & Assembly Doors | `2a1a44b7dcf02c877a9ab9e9a3bb256a7333bae9be484835288dfc56ba062959` |
| FI1-M3-L01 | IBC/IFC Occupancy Group Recognition (A, B, E, M, S) | `267b160504a4248c5ce7666f296b4de9204ffec5ccf03d2018cb65bdec2fbe5e` |
| FI1-M3-L02 | Portable Extinguisher Selection, Mounting & Tag Audits | `b74bc8bb7e7fbfbc5a91e785200534a37d19d9d3eec89d7359a2ab08ca0ee101` |
### Batch 29

| Slot | S27 canonical title | Member sha256 |
|---|---|---|
| CFI-M3-L01 | NFPA 13 Installation Basics & NFPA 25 Owner ITM Duties | `b76bd94ba59c1ca24372cda05688fea4f07ffa466757b9f49a34fb6337875825` |
| FI1-M3-L03 | Sprinkler Deflector Clearance & Riser Room Access | `cb6eec2bf4f4135cd3c4a462d659caaac5f021d4beef8a4b93834fce557b2c53` |
| FI1-M3-L04 | Commercial Kitchen Hood & Fire Alarm Basic Field Checks | `c280b525ff440347aaf9bbcffeedcda88c6284c295228b84ca2f56ec292fa0d2` |
| FI1-M4-L01 | Electrical Panel Clearances, Extension Cords & RPTs | `865ac9572d9a07d26436ef5ccd515c8cc0d6d12ce4696243c3d48a8005356ff5` |
| FI1-M4-L02 | Combustible Storage, Mechanical Rooms & Dumpster Setbacks | `26ee39ef3c6628d8c7cc2c80ff2bf88ca76666da88abab30ff79463d5410c7a6` |
| FI1-M4-L03 | Fire Lanes, Hydrants, FDCs & Street Addressing | `045df24fea7a8e7df294ebeaa4fabe3a3ade9fb64d4a9ccc08169a6f5dd95994` |
| FI1-M4-L04 | Follow-Up Re-Inspection, Abatement & FI-I Capstone | `1ce862cf6cb81ba18d5cda7de2da9dc38bf722b9a00a35c05166be6d5a770d98` |
### Batch 30

| Slot | S27 canonical title | Member sha256 |
|---|---|---|
| CFI-M3-L02 | NFPA 25 Quarterly, Annual & 5-Year Internal Inspections | `d42cf235bb7aa766e1556e0a46cc2b84869cccb569e67ae5c99a8de4b3defb43` |
| CFI-M3-L03 | NFPA 72 Fire Alarm Testing, Troubles & Impairment Tagging | `e0f2a93ca29dcdbeacf4f806129045e8f5e478786ab4421cbbb8654f48b8ca01` |
| CFI-M3-L04 | Fire Pump & Standpipe NFPA 25 Record Audits | `a218847d50dfac794fbf85c97667f42879f49a5f90a8ce0667a5422857c0d421` |
| CFI-M4-L01 | NFPA 30 Flammable Liquids & Compressed Gases | `cd2672056fc027279b75e2d3fe9731d745fd96daf1b211f20d78ae81ef53437f` |
| CFI-M4-L02 | NFPA 51B Hot Work Permits & NFPA 96 Cooking Operations | `63d25f07619e1bcbb84050cb8fd21b35c4658721380ae18e1644a0cfa7aa51a3` |
| CFI-M4-L03 | Multi-System Existing Occupancy CFI Capstone | `ad73273b201c4ac6728f4f7115adf389d1f334fc5148d1fa4473519a1782d007` |
| FI2-M2-L03 | Through-Penetration Firestopping & Construction Types I–V | `7e74514990ac9dcdbe48950fc7e73226f37ab174908863bcb8a3e3b5e4578811` |
### Batch 31

| Slot | S27 canonical title | Member sha256 |
|---|---|---|
| FI2-M2-L04 | Atriums, Shafts & Fire/Smoke Damper Field Audits | `7fd3f5e31905f560605bdd9173c337f9efe120494f7a4c08d571b2f2719e35cf` |
| FI2-M3-L01 | 2021 IFC Ch. 50 Hazard Classes & MAQ Tables | `ed3e9b5ca75cd77ac5d299eb29c28e711090017e19cd8013aa13a24111a2e70e` |
| FI2-M3-L02 | Control Area Aggregation, Cabinet/Sprinkler Modifiers & Group H Triggers | `78ba1c153070773b4b29b6c27d1c2db05a4d4cacf72b77d291bf58f5064fcd19` |
| FI2-M3-L03 | Secondary Containment, Ventilation & Incompatible Separation | `26f7f9f3c04895840b394e84f9107956df697da60a1e7e002e493761607d4e52` |
| FI2-M3-L04 | Multi-Story Control Area Reductions & Flammable Finishing | `f780810650a566d9f19b7c3b4c39450e31ed8e8a0e69c925025ff5f1903bc4ed` |
| FI2-M3-L05 | Compressed Gases, Cryogenics & Industrial Storage Audits | `af569ec964faffa3780a6277ab7121bbd8488d410256ce58fe490ad5d4dc0fae` |
| FI2-M4-L01 | Witnessing Sprinkler Hydrostatic, Main-Drain & Waterflow Tests | `15666f093e9ddf5e6c8c77f011372e15a0b8521816ae9e6f1e6be3da3a52829a` |
### Batch 32

| Slot | S27 canonical title | Member sha256 |
|---|---|---|
| FI2-M4-L02 | Fire Alarm NAC/SLC/Supervisory & Kitchen Hood Interlock Acceptance | `0abd814e989c1968f05a4023686f774e563e3b8c68ec25da03f93e0eaef87d77` |
| FI2-M4-L03 | Standpipes, Fire Pumps & Smoke Control Acceptance Witnessing | `c3c9a45ffdcfd215a208c525c635d5ef454c23e34079031db1dc1b7a14593752` |
| FI2-M4-L04 | Code Modifications, Appeals & FI-II Full Capstone | `3f68f5f26fdff53d989c444afff1446bf1dc2cea53d6f6e5a180b2b7a19f6898` |

## 5. Considered and NOT bound (this increment)

All recorded in `supplemental-bodies.json → consideredNotBound` (count 13 → 16; the only other change there is the updated Session 20 graphics record, §7):

- **AdvExp01 worked-calculations compendium** (member sha256 `771f54dd…`) — cross-academy reference spanning all 11 tracks; no S27 lesson code, maps to no single slot. Not a lesson body.
- **AdvExp01 equipment laboratories + instructor guide** (member sha256 `d338b7a0…`) — six lab station designs + instructor debrief protocol spanning six academies; no S27 lesson code, maps to no single slot. Not a lesson body.
- **AdvExp01 HazMat Awareness practical scenarios** (member sha256 `6dab3cba…`) — scenario expansion for an already-bound track; states on its face 'zero duplicate lesson records'; no single-slot code. Binding any part would create a second body of record.
- No lesson body in Batches 20–32 was refused: zero second bodies, zero title mismatches, zero topic mismatches, zero non-canonical codes.

## 6. Content flags (bytes unedited in every case)

1. **FO-I authority pins (Batch 22 FO1-M3-L01/L02; Batch 23 FO1-M3-L03, FO1-M4-L01/L02/L03 — 6 of the 7 FO-I bodies; FO1-M3-L01's §1 additionally cites NFPA 1021/6e for its method):** each body's authority pin cites ONLY the national development references (NFPA 1020 (2025) / IFSTA Company Officer 7e, labeled DEV ONLY / LAUNCH HOLD) and does not state the WA baseline (NFPA 1021 / Company Officer 6e) separately on its face, unlike the Increment 06 FO-I bindings. The pin does not present the national references AS the WA baseline (no conflation), but the standing separation is not stated on the face — flagged on each binding record for the SME/production lane.
2. **FI1-M3-L04 (CB29) binds as a body; its media collision stands.** The Batch 09 Flow-media collision (kitchen scene vs alarm control room scene) concerns the slot's MEDIA only; no media was bound, and the route check's media-slot-unbound assertion still passes.
3. **EMT-M3-L01 / EMT-M3-L02 (Batch 20) and the Airway exclusion:** both read in full and judged ONLY against their own S27 slot titles/topics. Binding them adopts no part of the unruled S28A proposed airway mapping; the uncoded Session 28 airway body (sha256 `9e4babf7…`) is in none of these packages, was bound nowhere, and the route-check hash scan confirms it is absent from the webapp.
4. **HazMat Technician bodies (Batch 20 HM_TECHNICIAN-M2-L03; CB26 M3-L01/L02/L03; CB27 M4-L01/L02/L03)** bind with their DEV ONLY / NOT SETTLED labels on their faces, unchanged — development track, outside the ruled sequence.
5. **SCBA retired-pressure grep (all FF-I/FF-II bodies bound this increment, and all 87 bodies):** 2,216 / 4,500 / 5,500 psi appear **nowhere** in any of the 87 bodies. No occurrences to report.
6. **Combined FI1/FI2 material:** none appeared in Batches 20–32 or AdvExp01; nothing was bound across codes.

## 7. Graphics + engine links (Increment 07 standard)

**Graphics — all five held Session 20 graphics now wired.** The extracted Session 20 custody package (`/tmp/inc07/s20/…`, the engines harness's pinned location) supplied the bytes; each file's sha256 re-verified against the package MANIFEST_SHA256.csv pin at copy time and at the destination. Mapping evidence is the package's own exercise payloads (parsed first-hand from the served academy pages):

| Graphic | sha256 | Wired to (all newly bound this increment) |
|---|---|---|
| commercial_floorplan_sides.svg | `f8fac93ed24314c01d78d52ffca007d9b613633ff491936c16d3da80384d1c0f` | FI1-M2-L02 · FI1-M3-L01 · FI2-M2-L02 |
| fire_alarm_facp_diagram.svg | `a7905d8202716c350d6c85ab6e011698ee329178c55a5479bc676bd819b51070` | FI1-M3-L04 · CFI-M3-L03 |
| hazmat_control_area_layout.svg | `db67cff9257d9e024deffdfe72784752891c7de74f4c4008d1fba12f1c977822` | FI2-M3-L03 · CFI-M4-L01 |
| kitchen_suppression_hood.svg | `56b1f57f634342f94ee1893270445e969aacaa0936fc812ab56f346864e979d4` | FI2-M4-L02 · CFI-M4-L02 |
| sprinkler_riser_assembly.svg | `7fcc185eacc9408e2d22d6737f97446d6348e7f54dd3e0a9ce9c7eb0c07d29f0` | FI2-M4-L03 · CFI-M3-L01 |

Each wired slot carries an `assets` record mirroring the CFI-M2-L03 egress wiring (fixed-geometry drawing, natural-size scrollable figure rationale). The Increment 07 held-graphics consideredNotBound record is updated with this disposition (discharged for all five files; FI1-M3-L04's media collision remains a separate record about media, not this graphic).

**Engine links — completed to 48/48.** The Session 20 48-exercise linkage was re-checked against ALL newly bound slots: **32 new `engineLinks` records** (the 16 Increment 07 links + 32 = 48; FI1 16 · FI2 18 · CFI 14), one for every exercise whose lesson is now BODY_BOUND — which is now every exercise in the package. New links: CFI-M2-L04, CFI-M3-L01, CFI-M3-L02, CFI-M3-L03, CFI-M3-L04, CFI-M4-L01, CFI-M4-L02, CFI-M4-L03, FI1-M2-L02, FI1-M2-L03, FI1-M2-L04, FI1-M3-L01, FI1-M3-L02, FI1-M3-L03, FI1-M3-L04, FI1-M4-L01, FI1-M4-L02, FI1-M4-L03, FI1-M4-L04, FI2-M1-L05, FI2-M2-L02, FI2-M2-L03, FI2-M2-L04, FI2-M3-L01, FI2-M3-L02, FI2-M3-L03, FI2-M3-L04, FI2-M3-L05, FI2-M4-L01, FI2-M4-L02, FI2-M4-L03, FI2-M4-L04. Each record mirrors the Increment 07 shape exactly (academy, engine kind and PRACTICE_KEY_PENDING_SME_APPROVAL key status from the served page's own exercise set). The route check's link-count assertion was updated 16 → 48 in the existing style; no existing assertion was weakened.

## 8. Functional evidence (first-hand, this increment)

- `node scripts/canonical-route-check.mjs` → **exit 0, ALL CHECKS PASSED** (489 PASS lines). Verbatim census + result lines:

```
CENSUS  slots=152 bound=151 (registry 5 + supplemental 146) fail-closed=0 not-integrated=1
RESULT  ALL CHECKS PASSED
```
- `node scripts/engines-harness.mjs` → **exit 0**. Verbatim closing lines:

```

ENGINES HARNESS: 48/48 exercises contract-valid
Harness result: PASS (hashes, vm load, CSV cross-check, all contracts)
```
- Full build / tsc: NOT RUN in this lane, per task — the coordinator runs the full functional pass.

## 9. Files changed (this increment only)

| File | Change |
|---|---|
| `webapp/data/canonical/bodies/*.md` | 87 NEW files — byte-exact Batch 20–32 lesson members (§4) |
| `webapp/data/canonical/assets/{commercial_floorplan_sides,fire_alarm_facp_diagram,hazmat_control_area_layout,kitchen_suppression_hood,sprinkler_riser_assembly}.svg` | 5 NEW files — byte-exact Session 20 package graphics (§7) |
| `webapp/data/canonical/supplemental-bodies.json` | 87 binding records added (`bodies`: 59 → 146); 11 asset records added across 11 slots; 32 `engineLinks` added (16 → 48); 3 AdvExp01 consideredNotBound records added (13 → 16); held-graphics record disposition updated; `note` extended with the Increment 08 record |
| `webapp/scripts/canonical-route-check.mjs` | Engine-link count assertion updated 16 → 48 (existing style; nothing weakened) |
| `webapp/lib/canonical.ts` | Header comment only: Increment 08 provenance/census note. No behavior change |
| `~/workspace/gemini-session11-custody/TPD_CurricBatch{26..32}_*.zip`, `TPD_AdvExp01_*.zip` | 8 NEW custody files — this lane's Drive downloads (§3) |

No registry bytes changed; no bank bytes changed; no body bytes changed. (Unrelated miss-journal/site-map working-tree changes in the same tree belong to the coordinator's Sprint Block 3 lane and were not touched by this increment.) Nothing committed or pushed.
