# Lesson 3.2 (`DO-M3-L02`): Relay Pumping, Friction Loss & Intake Pressure Safety

- **Canonical Track:** Driver/Operator (`DO`)
- **Approval Status:** `DEV_ONLY_UNVERIFIED` | **Instructional Approval:** `PENDING SME — NOT GRANTED` | **Scored Use:** `NOT AUTHORIZED`

## Learning Objectives
1. Calculate estimated hose friction loss using standard fire-service formula `FL = C * (Q / 100)^2 * (L / 100)` with explicitly stated coefficient assumptions.
2. Calculate Pump Discharge Pressure (`PDP`) for a relay supply pumper while protecting the receiving pump from intake cavitation.
3. Describe the `20 psi` residual intake pressure floor rule for safe relay pumping operations.

## Core Instructional Content
### Standard Friction Loss Formula
$$FL = C \times \left(\frac{Q}{100}\right)^2 \times \left(\frac{L}{100}\right)$$
Where:
- `FL` = estimated friction loss (`psi`)
- `C` = hose friction coefficient (varies by hose diameter, lining, and manufacturer — always state the assumed coefficient, e.g., `C = 0.08` for single `5-inch` LDH in typical training problems)
- `Q` = flow rate (`gpm`)
- `L` = hose lay length (`feet`)

### Worked Relay Calculation (Stated Assumptions)
Assume a source pumper relays **`500 gpm`** through **`600 ft`** of single **`5-inch` LDH** (`C = 0.08` training assumption) on flat ground (`0 psi` elevation change) to an attack pumper, maintaining **`20 psi`** residual intake pressure at the attack pumper:
- $Q / 100 = 500 / 100 = 5 \rightarrow 5^2 = 25$
- $L / 100 = 600 / 100 = 6$
- $FL = 0.08 \times 25 \times 6 = 12\text{ psi}$
- Required Source `PDP` = $FL + \text{Elevation} + \text{Target Intake Pressure} = 12 + 0 + 20 = 32\text{ psi}$ (adjust upward if pumping uphill at roughly `+0.5 psi/ft`, or downward slightly downhill, always staying within pump/hose safe operating limits).

### Intake Safety & Cavitation Guardrail
- Never let the receiving pumper pull its intake below **`20 psi` residual** on a pressurized/relay supply. Dropping below safe residual pressure risks hose collapse, loss of prime/cavitation, and sudden attack-line pressure loss.

## Supplemental Practice Questions (Practice Only — Zero Credential Credit)

### Q1. Friction Loss Calculation (`5-inch` LDH)
Using `FL = C * (Q/100)^2 * (L/100)` with `C = 0.08`, what is the estimated friction loss for `500 gpm` flowing through `600 ft` of single `5-inch` hose?
- A. `6 psi`
- **B. `12 psi`** *(Correct)*
- C. `24 psi`
- D. `40 psi`
- **Rationale:** `0.08 * (5^2) * 6 = 0.08 * 25 * 6 = 12 psi`.

### Q2. Relay Intake Residual Floor
What minimum residual intake pressure is commonly maintained at the receiving pumper during relay operations to guard against cavitation and hose collapse?
- A. `0 psi`
- B. `5 psi`
- **C. `20 psi`** *(Correct)*
- D. `150 psi`
- **Rationale:** Holding at least `20 psi` residual intake provides a safety margin against cavitation and sudden supply collapse.

### Q3. Effect of Doubling Flow Rate (`Q`)
If flow rate `Q` doubles through the same hose diameter and length, how does friction loss change according to the formula?
- A. It stays the same.
- B. It doubles (`2x`).
- **C. It quadruples (`4x`).** *(Correct)*
- D. It is cut in half.
- **Rationale:** Friction loss varies with the **square** of flow rate (`(2Q)^2 = 4Q^2`).
