'use strict';

const el = id => document.getElementById(id);
const storageKey = 'it-forfettario.language';
const stateKey = 'it-forfettario.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  taxRate: 5,
  grossRevenue: 45000,
  atecoCoeff: 78,
  inpsMode: 'gs',
  inpsDiscount35: false,
  invoicesCount: 12,
  bolloMode: 'client'
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatEur(amount) {
  const num = Math.round(amount);
  const abs = Math.abs(num).toLocaleString('en-US');
  return (num < 0 ? '−€' : '€') + abs;
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'it-forfettario', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderCapGauge(result) {
  const svg = el('capSvg');
  if (!svg) return;
  const W = 600;
  const barY = 4;
  const barH = 12;
  const maxScale = 110000;
  const xOf = val => Math.min(W, Math.max(0, (val / maxScale) * W));

  const fillColor = result.capStatus === 'exit-now'
    ? '#a63429'
    : (result.capStatus === 'exit-next' || result.capStatus === 'near')
      ? '#9a5b13'
      : '#2f5746';

  const nodes = [
    svgEl('rect', { x: 0, y: barY, width: W, height: barH, rx: 6, fill: '#ebe8dd' }),
    svgEl('rect', {
      x: xOf(CAP_STANDARD), y: barY,
      width: xOf(CAP_IMMEDIATE_EXIT) - xOf(CAP_STANDARD), height: barH,
      fill: '#9a5b13', 'fill-opacity': 0.22
    }),
    svgEl('rect', {
      x: xOf(CAP_IMMEDIATE_EXIT), y: barY,
      width: W - xOf(CAP_IMMEDIATE_EXIT), height: barH,
      rx: 4, fill: '#a63429', 'fill-opacity': 0.22
    }),
    svgEl('rect', {
      x: 0, y: barY,
      width: Math.max(result.taxableRicavi > 0 ? 4 : 0, xOf(result.taxableRicavi)),
      height: barH, rx: 6, fill: fillColor
    }),
    svgEl('line', {
      x1: xOf(CAP_STANDARD), y1: 1, x2: xOf(CAP_STANDARD), y2: 19,
      stroke: '#252f28', 'stroke-width': 1.5
    }),
    svgEl('text', {
      x: xOf(CAP_STANDARD), y: 30, 'text-anchor': 'middle',
      fill: '#5b665e', 'font-size': 11, 'font-weight': 600
    }, '€85k'),
    svgEl('line', {
      x1: xOf(CAP_IMMEDIATE_EXIT), y1: 1, x2: xOf(CAP_IMMEDIATE_EXIT), y2: 19,
      stroke: '#a63429', 'stroke-width': 1.5
    }),
    svgEl('text', {
      x: xOf(CAP_IMMEDIATE_EXIT), y: 30, 'text-anchor': 'middle',
      fill: '#a63429', 'font-size': 11, 'font-weight': 600
    }, '€100k')
  ];

  svg.replaceChildren(...nodes);
}

function renderSplitBar(result) {
  const svg = el('splitSvg');
  if (!svg) return;
  const W = 600;
  const H = 18;
  const total = Math.max(1, result.grossRevenue, result.netAnnual + result.flatTax + result.inps + result.outOfPocketBollo);
  const netPos = Math.max(0, result.netAnnual);
  const parts = [
    { val: netPos, color: '#2f5746' },
    { val: result.flatTax, color: '#c27d2c' },
    { val: result.inps, color: '#5d707f' },
    { val: result.outOfPocketBollo, color: '#9d998b' }
  ];

  const nodes = [
    svgEl('rect', { x: 0, y: 2, width: W, height: 14, rx: 7, fill: '#ebe8dd' })
  ];
  let cursor = 0;
  for (const p of parts) {
    if (p.val <= 0) continue;
    const w = (p.val / total) * W;
    nodes.push(svgEl('rect', {
      x: cursor.toFixed(1), y: 2, width: Math.max(2, w).toFixed(1), height: 14,
      rx: cursor === 0 ? 4 : 0, fill: p.color
    }));
    cursor += w;
  }
  svg.replaceChildren(...nodes);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const res = calculateForfettario(state);
  state = res.config;

  // Status pill
  const pill = el('statusPill');
  const statusLabels = {
    safe: t.statusSafe,
    near: t.statusNear,
    'exit-next': t.statusExitNext,
    'exit-now': t.statusExitNow
  };
  pill.dataset.status = res.capStatus;
  pill.textContent = statusLabels[res.capStatus];

  // Hero numbers
  el('netAnnualValue').textContent = formatEur(res.netAnnual);
  el('netMonthlyValue').textContent = formatEur(res.netMonthly) + ' ' + t.monthlySuffix;
  el('effectiveRateValue').textContent = t.effectiveLabel.replace('{pct}', res.effectivePct.toFixed(1));

  if (res.headroomTo85k >= 0) {
    el('headroomLabel').textContent = t.headroomLabel;
    el('headroomValue').textContent = formatEur(res.headroomTo85k);
  } else {
    el('headroomLabel').textContent = t.overCapLabel;
    el('headroomValue').textContent = '+' + formatEur(Math.abs(res.headroomTo85k));
  }

  // Breakdown cells
  el('bdGross').textContent = formatEur(res.grossRevenue);
  el('bdProfitLabel').textContent = t.bdProfit.replace('{pct}', String(state.atecoCoeff));
  el('bdCoeffProfit').textContent = formatEur(res.grossProfit);
  el('bdInps').textContent = '−' + formatEur(res.inps);
  el('bdTaxable').textContent = formatEur(res.taxableBase);
  el('bdTaxLabel').textContent = t.bdTax.replace('{rate}', String(state.taxRate));
  el('bdTax').textContent = '−' + formatEur(res.flatTax);
  el('bdNet').textContent = formatEur(res.netAnnual);

  // 5% vs 15% comparison strip
  const diffYr = Math.abs(res.startupDeltaAnnual);
  const diffMo = diffYr / 12;
  const cmpKey = state.taxRate === 5 ? 'compareStartupSave' : 'compareStandardDiff';
  el('compareText').textContent = t[cmpKey]
    .replace('{yr}', formatEur(diffYr))
    .replace('{mo}', formatEur(diffMo));

  // Segmented buttons active states
  for (const btn of document.querySelectorAll('[data-rate]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.rate) === state.taxRate));
  }
  for (const btn of document.querySelectorAll('[data-preset]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.preset) === state.grossRevenue));
  }
  for (const btn of document.querySelectorAll('[data-ateco]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.ateco) === state.atecoCoeff));
  }
  for (const btn of document.querySelectorAll('[data-inps]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.inps === state.inpsMode));
  }
  for (const btn of document.querySelectorAll('[data-bollo]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.bollo === state.bolloMode));
  }

  // INPS 35% discount availability
  const discountAllowed = state.inpsMode === 'artigiani' || state.inpsMode === 'commercianti';
  const discountBtn = el('inpsDiscountBtn');
  discountBtn.disabled = !discountAllowed;
  discountBtn.setAttribute('aria-pressed', String(discountAllowed && state.inpsDiscount35));
  el('inpsDiscountHint').textContent = discountAllowed ? '' : t.inpsDiscountNA;

  // Input sync
  const grossInput = el('gross');
  if (document.activeElement !== grossInput) grossInput.value = String(state.grossRevenue);
  el('grossRange').value = String(Math.min(120000, state.grossRevenue));
  el('ricaviEquiv').textContent = state.bolloMode === 'client' && res.bolloTotal > 0
    ? t.ricaviEquiv.replace('{amt}', formatEur(res.taxableRicavi))
    : '';

  const invInput = el('invoices');
  if (document.activeElement !== invInput) invInput.value = String(state.invoicesCount);
  el('bolloTotalValue').textContent = t.bolloSummary
    .replace('{n}', String(state.invoicesCount))
    .replace('{total}', formatEur(res.bolloTotal));

  renderCapGauge(res);
  renderSplitBar(res);
}

// Event wiring
for (const btn of document.querySelectorAll('[data-rate]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, taxRate: Number(btn.dataset.rate) });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-preset]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, grossRevenue: Number(btn.dataset.preset) });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-ateco]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, atecoCoeff: Number(btn.dataset.ateco) });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-inps]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, inpsMode: btn.dataset.inps });
    saveState();
    render();
  };
}

el('inpsDiscountBtn').onclick = () => {
  if (el('inpsDiscountBtn').disabled) return;
  state = normalizeConfig({ ...state, inpsDiscount35: !state.inpsDiscount35 });
  saveState();
  render();
};

for (const btn of document.querySelectorAll('[data-bollo]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, bolloMode: btn.dataset.bollo });
    saveState();
    render();
  };
}

function updateGross(next) {
  state = normalizeConfig({ ...state, grossRevenue: next });
  saveState();
  render();
}

el('grossDown').onclick = () => updateGross(state.grossRevenue - 1000);
el('grossUp').onclick = () => updateGross(state.grossRevenue + 1000);
el('gross').oninput = () => {
  const v = Number(el('gross').value);
  if (Number.isFinite(v) && v >= 0) updateGross(v);
};
el('gross').onblur = () => { el('gross').value = String(state.grossRevenue); };
el('grossRange').oninput = () => updateGross(Number(el('grossRange').value));

function updateInvoices(next) {
  state = normalizeConfig({ ...state, invoicesCount: next });
  saveState();
  render();
}

el('invoicesDown').onclick = () => updateInvoices(state.invoicesCount - 1);
el('invoicesUp').onclick = () => updateInvoices(state.invoicesCount + 1);
el('invoices').oninput = () => {
  const v = Number(el('invoices').value);
  if (Number.isFinite(v) && v >= 0) updateInvoices(v);
};
el('invoices').onblur = () => { el('invoices').value = String(state.invoicesCount); };

el('shareBtn').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  const res = calculateForfettario(state);
  const inpsNames = {
    gs: t.inpsGs,
    artigiani: t.inpsArt,
    commercianti: t.inpsCom,
    esente: t.inpsEsente
  };
  const statusLabels = {
    safe: t.statusSafe,
    near: t.statusNear,
    'exit-next': t.statusExitNext,
    'exit-now': t.statusExitNow
  };
  const summary = t.summaryTemplate
    .replace('{rate}', String(state.taxRate))
    .replace('{ateco}', String(state.atecoCoeff))
    .replace('{gross}', formatEur(res.grossRevenue))
    .replace('{inps}', inpsNames[state.inpsMode])
    .replace('{inpsAmt}', formatEur(res.inps))
    .replace('{taxAmt}', formatEur(res.flatTax))
    .replace('{netYr}', formatEur(res.netAnnual))
    .replace('{netMo}', formatEur(res.netMonthly))
    .replace('{eff}', res.effectivePct.toFixed(1))
    .replace('{status}', statusLabels[res.capStatus]);

  if (navigator.share && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: t.appTitle, text: summary });
      showToast(t.shared);
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
  }
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(summary);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

// Global keyboard shortcut '?' to open Help when not typing in an input
document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

// Global error boundary fallback
window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();
