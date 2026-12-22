# Driver/Operator Academy — Module 2: Fireground Hydraulics & Pump Panel Calculations (Lessons DO-M2-L01 to L03)

**Instructional Basis:** IFSTA *Pumping & Aerial D/O Handbook*, 4th Ed. (2024) & **NFPA 1010 (2024) Ch. 11**.

---

## Lesson 2.1 (DO-M2-L01): Pump Discharge Pressure ($PDP = NP + FL + EL + APL$)
Every fireground pump calculation solves the master discharge equation (`IFSTA D/O 4th Ed. Ch. 7–8 [UNVERIFIED]`):
$$PDP = NP + FL + EL + APL$$
- **$NP$ (Nozzle Pressure):** Commonly **50 psi** (smooth-bore handline), **80 psi** (smooth-bore master stream), or **75 / 100 psi** (combination fog nozzle — verify department nozzle spec `[UNVERIFIED]`).
- **$FL$ (Friction Loss):** $FL = C 	imes Q^2 	imes L$, where $C$ is the hose friction-loss coefficient, $Q = 	ext{GPM} / 100$, and $L = 	ext{hose length in feet} / 100$.
- **$EL$ (Elevation Pressure):** Add **+0.5 psi per foot** (roughly **+5 psi per floor** above pump, excluding ground floor) when pumping uphill/upstairs; subtract **-0.5 psi per foot** pumping downhill.
- **$APL$ (Appliance Loss):** Add **10 psi** for wyes/Siamese appliances flowing $\ge 350$ GPM, **15 psi** for standpipes/monitor appliances, or **25 psi** for master stream devices (`[UNVERIFIED — verify IFSTA 4th Ed. table]`).

**Worked Field Example (3rd-Floor Commercial Attack):**
- 200 ft of 1-3/4 in. hose ($C = 15.5$ illustrative `[UNVERIFIED]`) flowing 150 GPM ($Q = 1.5$) through a 75-psi fog nozzle up to Floor 3 (+20 ft elevation):
  1. $FL = 15.5 	imes (1.5)^2 	imes 2.0 = 15.5 	imes 2.25 	imes 2.0 = 69.75	ext{ psi} pprox 70	ext{ psi}$.
  2. $EL = 20	ext{ ft} 	imes 0.5	ext{ psi/ft} = +10	ext{ psi}$.
  3. $APL = 0	ext{ psi}$ (direct preconnect, $<350$ GPM).
  4. $PDP = 75 + 70 + 10 + 0 = \mathbf{155	ext{ psi}}$.

## Lesson 2.2 (DO-M2-L02): Friction Loss Coefficients, Appliances & Elevation
Doubling flow ($Q$) **quadruples** friction loss ($Q^2$)! When crews demand high flows (e.g., 250–300 GPM), stepping up from 1-3/4 in. to **2-1/2 in.** hose ($C pprox 2.0$ `[UNVERIFIED]`) slashes friction loss dramatically, keeping pump pressures safe and hose handling manageable.

## Lesson 2.3 (DO-M2-L03): Two-Stage Transfer Valve (Parallel Volume vs. Series Pressure)
Two-stage centrifugal pumps use a transfer valve (`IFSTA D/O 4th Ed. Ch. 6 [UNVERIFIED]`):
- **Parallel (Volume) Mode:** Both impellers draw from intake and discharge independently—delivers **100% rated GPM** for high-volume master streams and multiple attack lines.
- **Series (Pressure) Mode:** Impeller 1 feeds directly into Impeller 2—doubles pressure capability at **~50% rated GPM** for high-rise standpipes or long uphill stretches.
- **Rule:** Throttle down to safe changeover pressure (commonly $\le 50$ psi `[UNVERIFIED]`) before shifting the transfer valve to avoid violent pressure surges on nozzle teams.
