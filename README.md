# IT Regime Forfettario Calc (`it-forfettario`)

**Live App**: https://peterkuo.github.io/it-forfettario/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable flat-tax calculator for Italy's **Regime Forfettario** (*Partita IVA*, `IT` region only). Models **5% startup** vs **15% standard** *imposta sostitutiva*, the **€85,000** revenue cap and **€100,000** immediate IVA exit threshold, **ATECO profitability coefficients (40%–86%)**, **INPS** (*Gestione Separata*, *Artigiani*, *Commercianti* + optional **−35% Forfettario reduction**), and the **€2 virtual *marca da bollo*** on invoices over **€77.47**.

> **Disclaimer**: For local estimation reference only — not official tax, legal, or *commercialista* advice. Constants reflect Italy's 2025–2026 *Legge di Bilancio*, *Agenzia delle Entrate* rules (including Interpello 428/2022 on *rivalsa bollo*), and 2025–2026 INPS reference rates.

## Features

- **Net Take-Home & 5% vs 15% Comparison**: Enter gross annual revenue (*fatturato*) to see estimated annual/monthly net income, effective tax + INPS burden, and the exact annual/monthly savings between **5% Startup** and **15% Standard**.
- **€85k / €100k Cap Radar**: Visual gauge tracking headroom to the **€85,000** cap (next-year exit to *Regime Ordinario*) and the **€100,000** immediate IVA exit cliff.
- **ATECO 40%–86% & INPS Regimes**: Switch between the 6 official ATECO coefficients (`78%`, `67%`, `86%`, `62%`, `54%`, `40%`) and INPS regimes (*Gestione Separata* 26.07%, *Artigiani*, *Commercianti* with optional **−35% discount**, or Exempt).
- **€2 Marca da Bollo Helper**: Track annual invoices over €77.47 (`€2 × N`) and toggle whether bollo is billed to the client (*rivalsa*, counting toward *ricavi*) or absorbed.
- **100% Local & Offline**: All inputs stay in browser `localStorage` on your device. Zero tracking of inputs, zero runtime CDN dependencies.
- **Languages**: Supports Italian (`it`) and English (`en`) UI (`Beta` stage, `data-region="IT"`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/it-forfettario/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
