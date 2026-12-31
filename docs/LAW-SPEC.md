# LAW-SPEC: Italy 2026 Regime Forfettario (€85k/€100k Limits, 15% / 5% Startup, €35k Employee Cap) (`it-forfettario`)

## 1. Metadata & Effective Window
- **App Slug**: `it-forfettario`
- **Jurisdiction**: Italy (IT — Agenzia delle Entrate)
- **Statute / Scheme**: Legge 190/2014 (Art. 1 commi 54–89) & Legge di Bilancio 2025/2026 — Revenue Limit €85,000 (Next-Year Exit €85,000.01–€100,000.00; Immediate Exit > €100,000.00), Substitute Tax 15% Standard / 5% Startup (First 5 Years) on `max(0, Revenue × ATECO Profitability Coefficient − Deductible INPS Paid)`, & Prior-Year Employment Income Cap €35,000
- **Active Law Window**: `2025-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); exact integer euro-cents (`1 EUR = 100 cents`), rounded half-up to 2 decimal places (`HALF_UP`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Agenzia delle Entrate (agenziaentrate.gov.it) | Regime forfetario — Requisiti (€85.000 limite, €100.000 decadenza immediata, €35.000 lavoro dipendente) & Aliquote 15% / 5% startup | https://www.agenziaentrate.gov.it/portale/web/guest/regime-forfetario-le-regole-2020-/infogen-regime-forfetario-le-regole-2020- |
| S2 | Normattiva | Legge 23 dicembre 2014, n. 190 (Art. 1 commi 54–89, Allegato 4 coefficienti ATECO, modificato da Legge di Bilancio 2025/2026) | https://www.normattiva.it/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `annualRevenueEur` | money (EUR, 2dp) | `0.00` .. `1000000.00` | `50000.00` | Annual collected revenue (*ricavi/compensi incassati*): `<= €85,000.00` stays; `€85,000.01–€100,000.00` exits next year; `> €100,000.00` exits immediately. |
| `atecoCoeffPct` | enum | `40` \| `54` \| `62` \| `67` \| `78` \| `86` | `78` | Statutory Allegato 4 ATECO profitability coefficient (`78%` professionals, `67%` IT/crafts/services, `86%` construction, `62%` trade agents, `54%` street non-food, `40%` commerce/retail/food). |
| `inpsPaidEur` | money (EUR, 2dp) | `0.00` .. `1000000.00` | `0.00` | Mandatory INPS social contributions actually paid in cash during the year (*principio di cassa*, only deductible cost in forfettario). |
| `isStartup5Pct` | enum | `false` \| `true` | `false` | `true` (first 5 years meeting startup criteria) = `5%`; `false` = `15%`. |
| `priorYearEmploymentIncomeEur` | money (EUR, 2dp) | `0.00` .. `1000000.00` | `0.00` | Prior-year employment or pension income: must be `<= €35,000.00` (raised from €30,000 in Legge di Bilancio 2025/2026) to remain eligible. |

### 3.2 Core Statutory Constants (2025–2026, S1, S2)
1. **Revenue Thresholds**: **`€85,000.00`** standard cap; **`€100,000.00`** immediate mid-year exit cliff (`> €100,000.00` triggers immediate IVA & ordinary regime).
2. **Prior-Year Employment Income Cap**: **`€35,000.00`** (2025–2026 extended threshold; `> €35,000.00` causes ineligibility unless employment ceased in prior year).
3. **Taxable Base**: `max(0, roundHalfUp(annualRevenueEur × atecoCoeffPct / 100) − inpsPaidEur)`.
4. **Substitute Tax (*Imposta Sostitutiva*)**: **`15%`** standard / **`5%`** startup (first 5 years).

### 3.3 Exact Calculation Algorithm
```text
revenueEligible = (annualRevenueEur <= 85000.00)
employmentEligible = (priorYearEmploymentIncomeEur <= 35000.00)
eligible = revenueEligible and employmentEligible
nextYearExit = (annualRevenueEur > 85000.00) and (annualRevenueEur <= 100000.00)
immediateExit = (annualRevenueEur > 100000.00)
grossTaxableEur = roundHalfUp(annualRevenueEur * atecoCoeffPct / 100)
netTaxableEur = max(0, grossTaxableEur - inpsPaidEur)
taxRatePct = (isStartup5Pct == 'true') ? 5 : 15
forfettarioTaxEur = roundHalfUp(netTaxableEur * taxRatePct / 100)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Professional 78%, €50,000 revenue, €0 INPS, 15% standard -> taxable €39,000, tax €5,850.00)**: `annualRevenueEur=50000, atecoCoeffPct=78, inpsPaidEur=0, isStartup5Pct=false, netTaxableEur=39000, forfettarioTaxEur=5850` (S1).
2. **Case 2 (Startup 5% rate: 78%, €50,000 revenue, €9,000 INPS paid -> net taxable €30,000 × 5% = €1,500.00)**: `annualRevenueEur=50000, atecoCoeffPct=78, inpsPaidEur=9000, isStartup5Pct=true, netTaxableEur=30000, forfettarioTaxEur=1500` (S1).
3. **Case 3 (Revenue €85,000 exact -> eligible true; €90,000 -> next-year exit; €100,001 -> immediateExit true)**: `annualRevenueEur=100001, immediateExit=true` (S1, S2).
4. **Case 4 (Prior employment income €35,000 exact -> eligible true; €35,001 -> ineligible false)**: `annualRevenueEur=40000, priorYearEmploymentIncomeEur=35000, eligible=true` (S1).
5. **Case 5 (Commerce 40% ATECO, €80,000 revenue, €4,000 INPS, 15% -> taxable €28,000 × 15% = €4,200.00)**: `annualRevenueEur=80000, atecoCoeffPct=40, inpsPaidEur=4000, isStartup5Pct=false, netTaxableEur=28000, forfettarioTaxEur=4200` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `implementation-bug` | Independent R0 audit found `calc.js` matches Case 1 and Case 3 limits, but omits the €35,000 prior-year employment check and direct `inpsPaidEur` input (using 2025 INPS constants). | S1, S2 |
| 2026-12-31 | T1-URGENT #29 v1.2 Upgrade | `verified-enacted-in-force` | Added explicit `priorYearEmploymentIncomeEur` (<= €35,000) eligibility guard and direct `inpsPaidEur` cash-basis deduction in `descriptor.json` + compiled `calc.js` + UI; upgraded to `calculator-kit v1.2` (`v1.1.0-shell`) with 34 independent hand-calculated Oracles matching all 5 LAW-SPEC cases. | S1, S2 |
