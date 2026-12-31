# LAW-SPEC: Italy 2026 Regime Forfettario (€85k/€100k Limits, 15% / 5% Startup, €35k Employee Cap) (`it-forfettario`)

## 1. Metadata & Effective Window
- **App Slug**: `it-forfettario`
- **Jurisdiction**: Italy (IT — Agenzia delle Entrate)
- **Statute / Scheme**: Legge 190/2014 & Legge di Bilancio 2025/2026 — Revenue Limit €85,000 (Immediate Exit > €100,000), Substitute Tax 15% Standard / 5% Startup (First 5 Years) on (Revenue × ATECO Profitability Coefficient - Deductible INPS), & Prior-Year Employment Income Threshold €35,000
- **Active Law Window**: `2025-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Agenzia delle Entrate (agenziaentrate.gov.it) | Regime forfetario — Requisiti (€85.000 limite, €100.000 decadenza immediata, €35.000 lavoro dipendente) & Aliquote 15 % / 5 % startup | https://www.agenziaentrate.gov.it/portale/web/guest/regime-forfetario-le-regole-2020-/infogen-regime-forfetario-le-regole-2020- |
| S2 | Normattiva | Legge 23 dicembre 2014, n. 190 (Art. 1 commi 54–89, modificato da Legge di Bilancio 2025/2026) | https://www.normattiva.it/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `annualRevenueEur` | number | `>= 0` | `50000` | Annual collected revenue (*ricavi/compensi incassati*): `<= €85,000` stays; `€85,001–€100,000` exits next year; `> €100,000` exits immediately. |
| `atecoCoeffPct` | number | `40..86` | `78` | ATECO profitability coefficient (e.g. `78%` professionals, `67%` IT/crafts, `40%` commerce). |
| `inpsPaidEur` | number | `>= 0` | `0` | Mandatory INPS social contributions paid in cash during the year (only deductible cost in forfettario). |
| `isStartup5Pct` | boolean | `true` \| `false` | `false` | `true` (first 5 years meeting startup criteria) = `5%`; `false` = `15%`. |
| `priorYearEmploymentIncomeEur` | number | `>= 0` | `0` | Must be `<= €35,000` (raised from €30,000 in 2025/2026) to remain eligible. |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **Revenue Thresholds**: **`€85,000`** standard; **`€100,000`** immediate mid-year exit.
2. **Employment Income Cap**: **`€35,000`** (2025–2026 extended threshold).
3. **Taxable Base**: `max(0, annualRevenueEur × (atecoCoeffPct / 100) - inpsPaidEur)`.
4. **Substitute Tax**: **`15%`** standard / **`5%`** startup (first 5 years).

### 3.3 Exact Calculation Algorithm
```text
eligible = (annualRevenueEur <= 85000) and (priorYearEmploymentIncomeEur <= 35000)
immediateExit = (annualRevenueEur > 100000)
grossTaxable = round2(annualRevenueEur * (atecoCoeffPct / 100))
netTaxableEur = round2(max(0, grossTaxable - inpsPaidEur))
taxRate = isStartup5Pct ? 0.05 : 0.15
forfettarioTaxEur = round2(netTaxableEur * taxRate)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Professional 78%, €50,000 revenue, €0 INPS, 15% standard -> taxable €39,000, tax €5,850.00)**: `annualRevenueEur=50000, atecoCoeffPct=78, inpsPaidEur=0, isStartup5Pct=false, netTaxableEur=39000, forfettarioTaxEur=5850` (S1).
2. **Case 2 (Startup 5% rate: 78%, €50,000 revenue, €9,000 INPS paid -> net taxable €30,000 × 5% = €1,500.00)**: `annualRevenueEur=50000, atecoCoeffPct=78, inpsPaidEur=9000, isStartup5Pct=true, netTaxableEur=30000, forfettarioTaxEur=1500` (S1).
3. **Case 3 (Revenue €85,000 exact -> eligible true; €90,000 -> next-year exit; €100,001 -> immediateExit true)**: `annualRevenueEur=100001, immediateExit=true` (S1, S2).
4. **Case 4 (Prior employment income €35,000 exact -> eligible true; €35,001 -> ineligible false)**: `annualRevenueEur=40000, priorYearEmploymentIncomeEur=35000, eligible=true` (S1).
5. **Case 5 (Commerce 40% ATECO, €80,000 revenue, €4,000 INPS, 15% -> taxable €28,000 × 15% = €4,200.00)**: `annualRevenueEur=80000, atecoCoeffPct=40, inpsPaidEur=4000, isStartup5Pct=false, netTaxableEur=28000, forfettarioTaxEur=4200` (S1).

## 5. Uncertainties & Open Questions
- **Runtime Audit (`MISMATCH`, `HIGH`)**: `calc.js` matches Case 1 (€39,000 taxable, €5,850 tax with `esente`) and Case 3 limits (€85,000 `near`, €90,000 `exit-next`, €100,001 `exit-now`), but lacks the `priorYearEmploymentIncomeEur` <= €35,000 eligibility check for Case 4 (text-only in `locales.js`) and lacks a direct `inpsPaidEur` input (using 2025 INPS constants €18,555 minimal / 26.07% GS in `calculateInps`), preventing exact matches on Cases 2 (€1,441.64 GS vs €1,500.00) and 5 (€3,623.84 Commercianti vs €4,200.00), while `app.js` displays whole euros via `formatEur`.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `implementation-bug` | Independent R0 audit found `calc.js` matches Case 1 and Case 3 limits, but omits the €35,000 prior-year employment check and direct `inpsPaidEur` input (using 2025 INPS constants). | S1, S2 |
