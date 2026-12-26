# it-forfettario 專案知識庫

> 最後壓縮日期：2026-12-27
> 本檔為 `it-forfettario` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓義大利 *Partita IVA*（自由工作者、顧問、技術接案者、工匠與小型商業）在手機上 1 秒試算 *Regime Forfettario* 的實質稅後淨額、5% 創業減稅 vs 15% 標準稅率差距、€85k／€100k 上限警戒線、INPS 社保扣除與 €2 印花稅（*marca da bollo*）。

### 🏛️ 不可動憲法原則
- **(A) 類硬地區限定 (`IT`)**：僅針對義大利（Italy / `IT`）*Regime Forfettario* 稅制設計，公開清單標記 `data-region="IT"`。
- **語系規則（Beta 期）**：Beta 階段產品內文 UI 提供義大利語（`it`）與英語（`en`），其餘首選語系依規範回退 `en`；公開清單 `tools/directory-names.json` 維持全 18 語系。
- **雙導流按鈕與白名單**：`#moreApps` 固定指向 `https://peterkuo.github.io/webApps/` 且只放「？」彈窗底部；主頁結果高動機處提供分享摘要按鈕（`#shareBtn`）；離線包僅放行 `#moreApps` 與 `#feedback`。
- **100% 本機試算＋明確免責**：所有收入與參數只存本機 `localStorage`，零上傳、零外部 CDN，並在主畫面結果區與「？」頁面明示「僅供本機試算參考，非正式稅務／會計師意見」及 2025–2026 年度官方常數來源。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：「Italy flat-tax Partita IVA (5% startup / 15% standard, €85k cap), ATECO profitability coefficient (40%-86%), INPS Gestione Separata/Artigiani, and €2 marca da bollo」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-27`｜INPS 先扣除再算扁平稅率＋−35% 折扣適用限制｜義大利 Forfettario 計算順序為 `Reddito Lordo = Ricavi × ATECO%` → 扣除當年實際繳納之強制 INPS 取得 `Reddito Imponibile` → 再乘以 5% 或 15%。實務最常見誤區是自由職業者（*Gestione Separata*）誤以為也能申請 −35% 社保減免；該減免依法**僅限 *Artigiani* 與 *Commercianti***。因此在 UI 中當選中 *Gestione Separata* 或 *Esente* 時直接停用減免切換並顯示說明提示。
- `2026-12-27`｜€2 *Marca da Bollo* 向客戶請款（*rivalsa*）計入 €85k 額度｜依 *Agenzia delle Entrate Interpello 428/2022*，若將超過 €77.47 發票的 €2 虛擬印花稅轉嫁客戶（*rivalsa bollo*），該 €2 視為應稅 *ricavi*（計入 €85,000 門檻與 ATECO 計算）；若自行吸收則不計入 *ricavi*、直接從淨額扣除。本試算器內建兩模式切換以防踩線。
- `2026-12-27`｜離線封存與 `localStorage` 隔離｜`tools/history.mjs` 的 `fixedHTML` 嚴格要求只能透過 `localStorage.getItem/setItem/removeItem` 存取，且僅允許 `#moreApps` 與 `#feedback` 兩個外部連結；所有圖表與圖示皆用純內聯 SVG／PNG 產生。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-27`｜主動在結果區呈現「5% Startup vs 15% Standard」差額與雙門檻量尺｜使用者最關心的兩個痛點分別是「5 年後跳回 15% 會多繳多少稅」與「何時會撞到 €85k（隔年退出）或 €100k（當場強制課徵 IVA）」，把這兩項做進主結果卡可讓手機用戶 1 秒看懂並有動機分享結果。

### 🚫 故意不做／已否決方案
- 不試算複雜的隔年 *acconti*（6 月／11 月預繳現金流排程），避免首屏過度複雜且預繳金額取決於前一年度實際已繳稅額，改在說明頁提醒向 *commercialista* 確認 *acconti* 時程。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
