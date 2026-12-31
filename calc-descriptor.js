'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "it-forfettario",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "IT",
    "jurisdiction": "Italy — Agenzia delle Entrate",
    "taxYear": 2026,
    "effectiveFrom": "2025-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Agenzia delle Entrate — Legge 23 dicembre 2014, n. 190 (Art. 1 commi 54–89, Allegato 4) & Legge di Bilancio 2025/2026 (€85,000 / €100,000 revenue caps, €35,000 prior-year employment cap, 15% / 5% imposta sostitutiva)",
    "officialUrl": "https://www.agenziaentrate.gov.it/portale/web/guest/regime-forfetario-le-regole-2020-/infogen-regime-forfetario-le-regole-2020-",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Rome",
    "sources": [
      "Agenzia delle Entrate — Regime forfetario: requisiti di accesso (€85.000 limite ricavi, €100.000 decadenza immediata, €35.000 redditi lavoro dipendente anno precedente) e aliquote 15% / 5% startup.",
      "Normattiva — Legge 23 dicembre 2014, n. 190, Art. 1 commi 54–89 e Allegato 4 (coefficienti di redditività ATECO 40%–86%), modificata dalla Legge di Bilancio 2025/2026."
    ],
    "exclusions": [
      "Excludes prior-year employment termination exception (cessazione del rapporto di lavoro nell'anno precedente, which waives the €35,000 cap) and other subjective exclusion causes (e.g. controlling stakes in S.r.l., residency, €20,000 employee cost cap).",
      "Excludes next-year advance tax installments (acconti di giugno e novembre), INPS contribution schedule estimation (enter actual cash-paid deductible INPS in inpsPaidEur), and €2 marca da bollo on invoices over €77.47."
    ],
    "assumptions": [
      "All EUR amounts are computed in exact integer euro-cents (1 EUR = 100 cents; zero IEEE-754 floats) with HALF_UP rounding to 2 decimal places.",
      "Deductible INPS contributions follow the cash-basis principle (principio di cassa): only contributions actually paid during the tax year reduce the ATECO taxable base, floored at €0.00."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "it-forfettario-2026",
      "from": "2025-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "it2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "annualRevenueEur",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "50000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "atecoCoeffPct",
      "type": "enum",
      "options": [
        "40",
        "54",
        "62",
        "67",
        "78",
        "86"
      ],
      "default": "78",
      "privacy": "private",
      "required": true
    },
    {
      "id": "inpsPaidEur",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "isStartup5Pct",
      "type": "enum",
      "options": [
        "false",
        "true"
      ],
      "default": "false",
      "privacy": "private",
      "required": true
    },
    {
      "id": "priorYearEmploymentIncomeEur",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "it2026": {
      "zero": "0",
      "one": "1",
      "five": "5",
      "twelve": "12",
      "fifteen": "15",
      "hundred": "100",
      "tenThousand": "10000",
      "revenueCapStandardCents": "8500000",
      "revenueCapImmediateExitCents": "10000000",
      "employmentCapCents": "3500000",
      "atecoCoeffTable": {
        "40": "40",
        "54": "54",
        "62": "62",
        "67": "67",
        "78": "78",
        "86": "86"
      },
      "validStartupTable": {
        "false": "1",
        "true": "1"
      },
      "isStartupTable": {
        "false": "0",
        "true": "1"
      }
    }
  },
  "nodes": [
    {
      "id": "guardRevenue",
      "op": "round.clamp",
      "args": [
        "$in.annualRevenueEur"
      ],
      "hardMin": "0",
      "hardMax": "100000000",
      "errorField": "annualRevenueEur"
    },
    {
      "id": "guardInps",
      "op": "round.clamp",
      "args": [
        "$in.inpsPaidEur"
      ],
      "hardMin": "0",
      "hardMax": "100000000",
      "errorField": "inpsPaidEur"
    },
    {
      "id": "guardEmployment",
      "op": "round.clamp",
      "args": [
        "$in.priorYearEmploymentIncomeEur"
      ],
      "hardMin": "0",
      "hardMax": "100000000",
      "errorField": "priorYearEmploymentIncomeEur"
    },
    {
      "id": "atecoCoeffRaw",
      "op": "lookup.exact",
      "args": [
        "$p.atecoCoeffTable",
        "$in.atecoCoeffPct"
      ]
    },
    {
      "id": "guardAteco",
      "op": "round.clamp",
      "args": [
        "$n.atecoCoeffRaw"
      ],
      "hardMin": "40",
      "hardMax": "86",
      "errorField": "atecoCoeffPct"
    },
    {
      "id": "startupValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validStartupTable",
        "$in.isStartup5Pct"
      ]
    },
    {
      "id": "guardStartup",
      "op": "round.clamp",
      "args": [
        "$n.startupValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "isStartup5Pct"
    },
    {
      "id": "zeroVal",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ],
      "requires": [
        "$n.guardRevenue",
        "$n.guardInps",
        "$n.guardEmployment",
        "$n.guardAteco",
        "$n.guardStartup"
      ]
    },
    {
      "id": "atecoCoeffNum",
      "op": "math.add",
      "args": [
        "$n.atecoCoeffRaw",
        "$n.zeroVal"
      ]
    },
    {
      "id": "isStartupNum",
      "op": "lookup.exact",
      "args": [
        "$p.isStartupTable",
        "$in.isStartup5Pct"
      ],
      "requires": [
        "$n.guardStartup"
      ]
    },
    {
      "id": "isStartupBool",
      "op": "logic.eq",
      "args": [
        "$n.isStartupNum",
        "$p.one"
      ]
    },
    {
      "id": "revenueEligible",
      "op": "logic.lte",
      "args": [
        "$in.annualRevenueEur",
        "$p.revenueCapStandardCents"
      ],
      "requires": [
        "$n.zeroVal"
      ]
    },
    {
      "id": "employmentEligible",
      "op": "logic.lte",
      "args": [
        "$in.priorYearEmploymentIncomeEur",
        "$p.employmentCapCents"
      ],
      "requires": [
        "$n.zeroVal"
      ]
    },
    {
      "id": "eligible",
      "op": "logic.and",
      "args": [
        "$n.revenueEligible",
        "$n.employmentEligible"
      ]
    },
    {
      "id": "over85k",
      "op": "logic.gt",
      "args": [
        "$in.annualRevenueEur",
        "$p.revenueCapStandardCents"
      ]
    },
    {
      "id": "lte100k",
      "op": "logic.lte",
      "args": [
        "$in.annualRevenueEur",
        "$p.revenueCapImmediateExitCents"
      ]
    },
    {
      "id": "nextYearExit",
      "op": "logic.and",
      "args": [
        "$n.over85k",
        "$n.lte100k"
      ]
    },
    {
      "id": "immediateExit",
      "op": "logic.gt",
      "args": [
        "$in.annualRevenueEur",
        "$p.revenueCapImmediateExitCents"
      ]
    },
    {
      "id": "grossTaxableEur",
      "op": "math.mulDivRound",
      "args": [
        "$in.annualRevenueEur",
        "$n.atecoCoeffNum",
        "$p.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "netTaxableRaw",
      "op": "math.sub",
      "args": [
        "$n.grossTaxableEur",
        "$in.inpsPaidEur"
      ]
    },
    {
      "id": "netTaxableEur",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.netTaxableRaw"
      ]
    },
    {
      "id": "taxRatePctRaw",
      "op": "logic.if",
      "args": [
        "$n.isStartupBool",
        "$p.five",
        "$p.fifteen"
      ]
    },
    {
      "id": "taxRatePct",
      "op": "math.add",
      "args": [
        "$n.taxRatePctRaw",
        "$n.zeroVal"
      ]
    },
    {
      "id": "altTaxRatePctRaw",
      "op": "logic.if",
      "args": [
        "$n.isStartupBool",
        "$p.fifteen",
        "$p.five"
      ]
    },
    {
      "id": "altTaxRatePct",
      "op": "math.add",
      "args": [
        "$n.altTaxRatePctRaw",
        "$n.zeroVal"
      ]
    },
    {
      "id": "taxAt5PctEur",
      "op": "math.mulDivRound",
      "args": [
        "$n.netTaxableEur",
        "$p.five",
        "$p.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "taxAt15PctEur",
      "op": "math.mulDivRound",
      "args": [
        "$n.netTaxableEur",
        "$p.fifteen",
        "$p.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "forfettarioTaxEur",
      "op": "logic.if",
      "args": [
        "$n.isStartupBool",
        "$n.taxAt5PctEur",
        "$n.taxAt15PctEur"
      ]
    },
    {
      "id": "altForfettarioTaxEur",
      "op": "logic.if",
      "args": [
        "$n.isStartupBool",
        "$n.taxAt15PctEur",
        "$n.taxAt5PctEur"
      ]
    },
    {
      "id": "startupSavingsEur",
      "op": "math.sub",
      "args": [
        "$n.taxAt15PctEur",
        "$n.taxAt5PctEur"
      ]
    },
    {
      "id": "totalOutflowEur",
      "op": "math.add",
      "args": [
        "$n.forfettarioTaxEur",
        "$in.inpsPaidEur"
      ]
    },
    {
      "id": "netAnnualIncomeEur",
      "op": "math.sub",
      "args": [
        "$in.annualRevenueEur",
        "$n.totalOutflowEur"
      ]
    },
    {
      "id": "netMonthlyIncomeEur",
      "op": "math.mulDivRound",
      "args": [
        "$n.netAnnualIncomeEur",
        "$p.one",
        "$p.twelve"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "headroomTo85kEur",
      "op": "math.sub",
      "args": [
        "$p.revenueCapStandardCents",
        "$in.annualRevenueEur"
      ]
    },
    {
      "id": "headroomTo100kEur",
      "op": "math.sub",
      "args": [
        "$p.revenueCapImmediateExitCents",
        "$in.annualRevenueEur"
      ]
    },
    {
      "id": "hasRevenue",
      "op": "logic.gt",
      "args": [
        "$in.annualRevenueEur",
        "$n.zeroVal"
      ]
    },
    {
      "id": "safeRevenueDenom",
      "op": "logic.if",
      "args": [
        "$n.hasRevenue",
        "$in.annualRevenueEur",
        "$p.one"
      ]
    },
    {
      "id": "effectiveTaxRateRawBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.forfettarioTaxEur",
        "$p.tenThousand",
        "$n.safeRevenueDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveTaxRateBps",
      "op": "logic.if",
      "args": [
        "$n.hasRevenue",
        "$n.effectiveTaxRateRawBps",
        "$n.zeroVal"
      ]
    },
    {
      "id": "totalBurdenRateRawBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalOutflowEur",
        "$p.tenThousand",
        "$n.safeRevenueDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "totalBurdenRateBps",
      "op": "logic.if",
      "args": [
        "$n.hasRevenue",
        "$n.totalBurdenRateRawBps",
        "$n.zeroVal"
      ]
    }
  ],
  "outputs": [
    {
      "id": "forfettarioTaxEur",
      "ref": "$n.forfettarioTaxEur",
      "type": "money",
      "primary": true
    },
    {
      "id": "grossTaxableEur",
      "ref": "$n.grossTaxableEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "netTaxableEur",
      "ref": "$n.netTaxableEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "taxRatePct",
      "ref": "$n.taxRatePct",
      "type": "integer",
      "primary": false
    },
    {
      "id": "altTaxRatePct",
      "ref": "$n.altTaxRatePct",
      "type": "integer",
      "primary": false
    },
    {
      "id": "altForfettarioTaxEur",
      "ref": "$n.altForfettarioTaxEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "startupSavingsEur",
      "ref": "$n.startupSavingsEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalOutflowEur",
      "ref": "$n.totalOutflowEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "netAnnualIncomeEur",
      "ref": "$n.netAnnualIncomeEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "netMonthlyIncomeEur",
      "ref": "$n.netMonthlyIncomeEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "headroomTo85kEur",
      "ref": "$n.headroomTo85kEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "headroomTo100kEur",
      "ref": "$n.headroomTo100kEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "effectiveTaxRateBps",
      "ref": "$n.effectiveTaxRateBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "totalBurdenRateBps",
      "ref": "$n.totalBurdenRateBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "revenueEligible",
      "ref": "$n.revenueEligible",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "employmentEligible",
      "ref": "$n.employmentEligible",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "eligible",
      "ref": "$n.eligible",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "nextYearExit",
      "ref": "$n.nextYearExit",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "immediateExit",
      "ref": "$n.immediateExit",
      "type": "boolean",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
