/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.itForfettarioCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('it-forfettario: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "it-forfettario-2026",
    region: "IT",
    taxYear: 2026,
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-01-15",
    authority: "Agenzia delle Entrate — Legge 23 dicembre 2014, n. 190 (Art. 1 commi 54–89, Allegato 4) & Legge di Bilancio 2025/2026 (€85,000 / €100,000 revenue caps, €35,000 prior-year employment cap, 15% / 5% imposta sostitutiva)",
    officialUrl: "https://www.agenziaentrate.gov.it/portale/web/guest/regime-forfetario-le-regole-2020-/infogen-regime-forfetario-le-regole-2020-",
    currency: "EUR",
    timeZone: "Europe/Rome"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'it-forfettario-state-v2',
    mirrorV2: 'it-forfettario-mirror-v2',
    optIn: 'it-forfettario-optin-v2',
    optInGen: 'it-forfettario-optingen-v2',
    lang: 'it-forfettario-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "annualRevenueEur": "50000.00",
  "atecoCoeffPct": "78",
  "inpsPaidEur": "0.00",
  "isStartup5Pct": "false",
  "priorYearEmploymentIncomeEur": "0.00"
});

  const PRESETS = Object.freeze({
  "profStandard": {
    "annualRevenueEur": "50000.00",
    "atecoCoeffPct": "78",
    "inpsPaidEur": "0.00",
    "isStartup5Pct": "false",
    "priorYearEmploymentIncomeEur": "0.00"
  },
  "startupInps": {
    "annualRevenueEur": "50000.00",
    "atecoCoeffPct": "78",
    "inpsPaidEur": "9000.00",
    "isStartup5Pct": "true",
    "priorYearEmploymentIncomeEur": "0.00"
  },
  "commerce40": {
    "annualRevenueEur": "80000.00",
    "atecoCoeffPct": "40",
    "inpsPaidEur": "4000.00",
    "isStartup5Pct": "false",
    "priorYearEmploymentIncomeEur": "0.00"
  },
  "empCapCheck": {
    "annualRevenueEur": "40000.00",
    "atecoCoeffPct": "78",
    "inpsPaidEur": "5000.00",
    "isStartup5Pct": "false",
    "priorYearEmploymentIncomeEur": "35000.00"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeItForfettario: evaluate,
    evaluateRuntimeWithDrafts
  });
});
