# MK QC 工具箱 · 展示版（Showcase）

現場 QC / 紡織 / 染整自建小工具站。手機桌面（springboard）風格首頁，零相依、可離線、加到主畫面即 App。

> **展示版 — 全示範資料 / 通用工具，無任何真客戶或內網資料**，可公開部署（內部分享給主管/同事看）。
> 真實資料版（接真案）另存私人，不在此公開站。

## 工具
| 圖示 | 名稱 | 說明 |
|---|---|---|
| 🧵✓ | [FabQC 驗布](fabqc/) | 面料驗布 4-point：登入→逐疋輸入＋瑕疵計分→拍照(瑕疵綁照片)→簽名→報告。示範案＝DEMO BRAND。登入 `admin/111`。 |
| 👕📐 | [裁片量測](card-measure/) | 信用卡定標 → 拍裁片算真實尺寸（homography）。 |
| 🟪 | [換片率模擬](cut-loss/) | 程序生成上衣嘜架 × 驗報扣點 → Monte Carlo 換片率分布。 |
| 💧 | [水分回報](dye-moisture/) | 缸×工段×照片離線記錄（PWA / 三語）。 |

## 加一支工具
1. 工具放一個子資料夾（含 `index.html`）。
2. 首頁 `index.html` 的 `TOOLS` 陣列加一筆（`title`/`folder`/`bg`/`icon`）。
3. `sw.js` 的 `SHELL` 把新工具的檔加進離線快取。

## 站殼
沿用 textile-tools / stock-tools 站殼。主題 key `qctoolbox_theme`。
