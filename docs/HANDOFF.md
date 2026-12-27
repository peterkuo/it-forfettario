# it-forfettario 接手紀錄

## 專案定位與地區標記
- **產品名稱**：義大利 Forfettario 簡易稅制（IT Regime Forfettario Calc）
- **Slug / 預定 Repo**：`it-forfettario` / `peterkuo/it-forfettario`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`IT`**（Italy，公開清單 `webApps` 標記 `data-region="IT"`）。
- **語系政策**：依 `webapp-kit/languages.md` 原則與 Beta 階段設定，產品內文 UI 支援 `it` + `en`（其餘首選語系回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並標註適用義大利（Italy / IT）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 已執行 `node tools/icons.mjs` 產生圖示（`icons/app-180.png`、`app-192.png`、`app-512.png`）。
- 已執行 `node tools/prepare-preview.mjs` 確認 `v001` 並建置 `offline.html`。
- `offline.html` 為單檔零 CDN 離線包，僅保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）精確白名單外部連結，含完整 MIT License。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs it-forfettario --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs it-forfettario
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **狀態**：**已完成本機實作、驗收與乾淨 `main` 提交，待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（依 GH 單線發布解耦規範，本對話不執行 `gh repo create` 或 `git push`）。
- **預定公開網址**：`https://peterkuo.github.io/it-forfettario/`
- **公開清單標記規格**：**(A) 類硬地區限定**、`data-region="IT"`、`Beta` 標籤。
- **Local 測試清單**：已透過 `catalog.mjs --add it-forfettario "IT Regime Forfettario Calc"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 180 / 192 / 512 px 自繪 PNG 圖示）
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，同步產出 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` 5%/15%、ATECO 40%–86%、INPS Gestione Separata/Artigiani/Commercianti 與 −35% 折扣、€85k/€100k 門檻、€2 *marca da bollo* 邊界、`(A)` 類 `it`+`en` 語系回退、18 語 `directory-names.json`、`#moreApps` 僅置於 `<dialog>` 與離線白名單、SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs it-forfettario --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs it-forfettario`：PASS（5/5 gates）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` 與 `390x844`、`en`/`it` 切換、15% + Artigiani + −35% 減免、`?` 彈窗與 `#moreApps` 連結、`file://offline.html`）：ALL PASS（0 溢位、0 遮擋、手機按鈕全數 ≥ 44×44px）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式稅務／法律／會計師意見」。
- 模型依據：義大利 *Legge di Bilancio 2025–2026* 與 *Agenzia delle Entrate*（€85,000 上限／隔年退出、€100,000 當場課徵 IVA 退出、€35,000 受僱所得相容上限、5% 創業／15% 標準 *imposta sostitutiva*、ATECO 40%–86% 獲利係數、*Interpello 428/2022* 對 €77.47 以上發票 €2 *marca da bollo* 規定）以及 *Circolari INPS 2025–2026*（*Gestione Separata* 26.07%；*Artigiani*/*Commercianti* €18,555 最低基準及選用 −35% 減免）。

## 已知限制與下一步
- 不試算隔年 *acconti*（6 月／11 月預繳現金流）；另各私人職業公會（*Casse Professionali*）費率需改選「Exempt / Cassa」或請會計師確認。
- 下一步：由 **GH 發布員**單線建倉 `peterkuo/it-forfettario`、推送 `main`、啟用 Pages 與投遞 `directory-queue`（`data-region="IT"`、`Beta`）。
- 未來轉正（移除 `Beta`）前須補齊全 18 語系 UI 評估、5 角色黑盒假人驗貨（Persona QA）與實機 Safari / Chrome 安裝測試。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T23:16:43.966Z
- **GitHub 儲存庫**：https://github.com/peterkuo/it-forfettario（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/it-forfettario/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs it-forfettario --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
