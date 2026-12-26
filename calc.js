'use strict';

// Pure calculation engine for Italian Regime Forfettario (Legge di Bilancio 2025–2026 & INPS 2025–2026).
// Local estimation only — not official tax or commercialista advice.

const CAP_STANDARD = 85000;
const CAP_IMMEDIATE_EXIT = 100000;
const BOLLO_THRESHOLD = 77.47;
const BOLLO_UNIT = 2;

// 2025–2026 INPS reference parameters
const INPS_GS_RATE = 0.2607; // Gestione Separata (25% IVS + 0.72% + 0.35% ISCRO)
const INPS_MINIMAL_INCOME = 18555;
const INPS_MAX_BAND1 = 55448;
const INPS_CEILING = 105000;
const INPS_ART_FIXED = 4460.64; // ~24% of €18,555 + €7.44 maternità
const INPS_COM_FIXED = 4549.70; // ~24.48% of €18,555 + €7.44 maternità
const INPS_ART_RATE1 = 0.24;
const INPS_ART_RATE2 = 0.25;
const INPS_COM_RATE1 = 0.2448;
const INPS_COM_RATE2 = 0.2548;

const VALID_ATECO = [40, 54, 62, 67, 78, 86];
const VALID_INPS = ['gs', 'artigiani', 'commercianti', 'esente'];

function clamp(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeConfig(input = {}) {
  const taxRate = Number(input.taxRate) === 15 ? 15 : 5;
  const grossRevenue = Math.round(clamp(input.grossRevenue, 0, 150000, 45000));
  const rawAteco = Math.round(clamp(input.atecoCoeff, 40, 86, 78));
  const atecoCoeff = VALID_ATECO.includes(rawAteco) ? rawAteco : 78;
  const inpsMode = VALID_INPS.includes(input.inpsMode) ? input.inpsMode : 'gs';
  const inpsDiscount35 = Boolean(input.inpsDiscount35) && (inpsMode === 'artigiani' || inpsMode === 'commercianti');
  const invoicesCount = Math.round(clamp(input.invoicesCount, 0, 1000, 12));
  const bolloMode = input.bolloMode === 'absorbed' ? 'absorbed' : 'client';

  return {
    schemaVersion: 1,
    taxRate,
    grossRevenue,
    atecoCoeff,
    inpsMode,
    inpsDiscount35,
    invoicesCount,
    bolloMode
  };
}

function calculateInps(grossProfit, inpsMode, inpsDiscount35) {
  if (inpsMode === 'esente') return 0;
  if (inpsMode === 'gs') {
    return Math.max(0, grossProfit) * INPS_GS_RATE;
  }

  const isCom = inpsMode === 'commercianti';
  const fixed = isCom ? INPS_COM_FIXED : INPS_ART_FIXED;
  const r1 = isCom ? INPS_COM_RATE1 : INPS_ART_RATE1;
  const r2 = isCom ? INPS_COM_RATE2 : INPS_ART_RATE2;

  let total = fixed;
  if (grossProfit > INPS_MINIMAL_INCOME) {
    const band1 = Math.min(grossProfit, INPS_MAX_BAND1) - INPS_MINIMAL_INCOME;
    total += band1 * r1;
    if (grossProfit > INPS_MAX_BAND1) {
      const band2 = Math.min(grossProfit, INPS_CEILING) - INPS_MAX_BAND1;
      total += band2 * r2;
    }
  }

  if (inpsDiscount35) total *= 0.65;
  return total;
}

function evaluateScenario(config, overrideRate) {
  const cfg = normalizeConfig(config);
  const rate = overrideRate ?? cfg.taxRate;
  const bolloTotal = cfg.invoicesCount * BOLLO_UNIT;
  // Agenzia delle Entrate Interpello 428/2022: €2 bollo charged to client counts as ricavi.
  const taxableRicavi = cfg.bolloMode === 'client' ? cfg.grossRevenue + bolloTotal : cfg.grossRevenue;
  const grossProfit = taxableRicavi * (cfg.atecoCoeff / 100);
  const inps = calculateInps(grossProfit, cfg.inpsMode, cfg.inpsDiscount35);
  const taxableBase = Math.max(0, grossProfit - inps);
  const flatTax = taxableBase * (rate / 100);
  const outOfPocketBollo = cfg.bolloMode === 'absorbed' ? bolloTotal : 0;
  const totalBurden = inps + flatTax + outOfPocketBollo;
  const netAnnual = cfg.grossRevenue - totalBurden;
  const effectivePct = cfg.grossRevenue > 0 ? (totalBurden / cfg.grossRevenue) * 100 : 0;

  return {
    rate,
    grossRevenue: cfg.grossRevenue,
    taxableRicavi,
    bolloTotal,
    outOfPocketBollo,
    grossProfit,
    inps,
    taxableBase,
    flatTax,
    totalBurden,
    netAnnual,
    netMonthly: netAnnual / 12,
    effectivePct
  };
}

function calculateForfettario(input = {}) {
  const config = normalizeConfig(input);
  const active = evaluateScenario(config, config.taxRate);
  const altRate = config.taxRate === 5 ? 15 : 5;
  const alternative = evaluateScenario(config, altRate);

  const net5 = config.taxRate === 5 ? active.netAnnual : alternative.netAnnual;
  const net15 = config.taxRate === 15 ? active.netAnnual : alternative.netAnnual;
  const startupDeltaAnnual = net5 - net15;

  const headroomTo85k = CAP_STANDARD - active.taxableRicavi;
  const headroomTo100k = CAP_IMMEDIATE_EXIT - active.taxableRicavi;

  let capStatus = 'safe';
  if (active.taxableRicavi > CAP_IMMEDIATE_EXIT) capStatus = 'exit-now';
  else if (active.taxableRicavi > CAP_STANDARD) capStatus = 'exit-next';
  else if (active.taxableRicavi >= 75000) capStatus = 'near';

  return {
    config,
    ...active,
    altRate,
    altNetAnnual: alternative.netAnnual,
    altFlatTax: alternative.flatTax,
    startupDeltaAnnual,
    headroomTo85k,
    headroomTo100k,
    capStatus
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    CAP_STANDARD,
    CAP_IMMEDIATE_EXIT,
    BOLLO_THRESHOLD,
    BOLLO_UNIT,
    INPS_GS_RATE,
    INPS_MINIMAL_INCOME,
    VALID_ATECO,
    VALID_INPS,
    normalizeConfig,
    calculateInps,
    evaluateScenario,
    calculateForfettario
  };
}
