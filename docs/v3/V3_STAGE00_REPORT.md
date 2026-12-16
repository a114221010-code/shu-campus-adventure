# V3.0｜Stage 00 保存與交接

2026-12-16。Stage 00 已完成，待 Product Owner 審查及下一階段授權。實際 repo 根目錄為 `C:\Users\leeyc\OneDrive\桌面\SHU-Campus-Adventure\shu-campus-adventure`。

## 工作區與規格

> Stage 00.1: [V3.0 specs now in docs/v3](README.md).

已核對 AGENTS、CLAUDE、REQUIREMENTS、ARCHITECTURE、DEVELOPMENT_PLAN、TEST_PLAN、DECISION_LOG、README、Day 1–4 紀錄與測試報告、MVP 整合報告及人工清單。11 份 V3 文件均在 `docs/SHU_V3_specs/`，預期的 `docs/v3/` 原先不存在。原檔保留，該目錄現含三份 Stage 00 報告。見[規格差異](V3_SPEC_CONFLICT_REPORT.md)。

| Ref | 本機及 GitHub 遠端核對 |
|---|---|
| `develop`，目前 HEAD | `261e2659a19dab5c939a854e4f264b7b18866846` |
| `preview`、`day-02` 指向的提交 | `271e685e96ff97764f8fc1abcf38dd9e42d4fb28` |
| `main` | `2f0adb65beb34594076814044541800f5f59abe3` |
| `mvp-candidate`、`feature/v3-campus-reality` | 查無本機或遠端同名，建立前需再核對 |

執行前有 12 個追蹤檔修改及 24 個未追蹤檔。候選 ZIP 逐檔比對顯示原 39 檔完全一致，差額為 11 份 V3 規格。改動歸屬無法由 Git 工作區狀態判定，現有有效內容均保留。

## 備份與驗收

備份位於 repo 外層 `C:\Users\leeyc\OneDrive\桌面\SHU-Campus-Adventure\SHU-PreV3-MVP-Baseline-2026-12-16.zip`。以工作區檔案建檔，50 檔，164,149 位元組。SHA-256 為 `2495d81100f4ac7dab89ec6b53c4324ed42bcbedbcf1fa088ace9ef60855c9e9`。ZIP CRC、清單與逐檔解壓內容比對通過，包含入口程式、素材、測試、MVP 文件及 11 份 V3 規格。採 Git 追蹤與未忽略檔案清單，排除 Git 資料庫、忽略檔、依賴快取及常見憑證檔名，常見私鑰與權杖格式掃描未命中。此 ZIP 代表本次撰寫報告前的基線。

[人工驗收](../DAY05_ACCEPTANCE_REPORT.md)為 26 PASS、13 IMPROVE、0 FAIL、5 NOT RUN，滿意度普通。[本次基線測試](V3_BASELINE_REPORT.md)為 39 PASS、0 FAIL、0 BLOCKED。

## 待授權的 Git 方案

1. 在 `develop` 核對差異、空的暫存區、備份雜湊及遠端 HEAD。提案是先把 12 個已修改檔與 13 個 MVP／報告前新增檔分組審查，其中 MVP 新增 13 檔列於下方。另檢視 11 份 V3 規格與本次 5 份報告，確認公開 repo 可收錄。
2. 授權後，明確暫存下列 41 個檔案，執行 `git diff --cached --check`、`git diff --cached --stat`，在 `develop` 以 `chore: preserve MVP candidate and V3 baseline` 提交，記錄完整 SHA。
3. 以該 SHA 建立 annotated tag `git tag -a mvp-candidate <SHA> -m "MVP candidate baseline"`。另獲准開發分支後，使用 `git branch feature/v3-campus-reality <SHA>`。取得推送授權再以 `git push --atomic origin refs/heads/develop refs/tags/mvp-candidate refs/heads/feature/v3-campus-reality` 推送已建立的 refs，並以 `git ls-remote` 核對。若授權範圍只包含其中部分，推送清單隨之縮減。

### 待提交文件與程式清單

- 12 個既有修改：`ARCHITECTURE.md`、`DECISION_LOG.md`、`DEVELOPMENT_PLAN.md`、`README.md`、`REQUIREMENTS.md`、`TEST_PLAN.md`、`css/home.css`、`docs/DAY02_LOG.md`、`docs/DAY02_TEST_REPORT.md`、`index.html`、`src/core/app.js`、`tests/day02-browser.mjs`。
- 13 個 MVP 新檔：`data/places.mjs`、`data/scene-colliders.mjs`、`docs/DAY03_LOG.md`、`docs/DAY03_TEST_REPORT.md`、`docs/DAY04_LOG.md`、`docs/DAY04_TEST_REPORT.md`、`docs/MVP_ACCEPTANCE_CHECKLIST.md`、`docs/MVP_INTEGRATION_REPORT.md`、`src/core/mvp-ui.mjs`、`src/core/navigation.mjs`、`src/core/progress.mjs`、`tests/day03-navigation.mjs`、`tests/day04-progress.mjs`。
- 11 份 V3 規格：實際 `docs/SHU_V3_specs/` 下的 README、V3_REQUIREMENTS、V3_DESIGN_SYSTEM、V3_CAMPUS_MODEL_SPEC、V3_ASSET_PLAN、V3_GAME_DESIGN、V3_DEVELOPMENT_PLAN、V3_TEST_PLAN、MANUS_DESIGN_BRIEF、CODEX_IMPLEMENTATION_BRIEF、V3_DECISION_LOG，皆為 Markdown。
- 5 份報告：`docs/DAY05_LOG.md`、`docs/DAY05_ACCEPTANCE_REPORT.md`、`docs/v3/V3_BASELINE_REPORT.md`、`docs/v3/V3_SPEC_CONFLICT_REPORT.md`、`docs/v3/V3_STAGE00_REPORT.md`。

## Stage 01 進入條件

基線備份、規格核對及 MVP 重新測試已具備。Stage 01 待 Product Owner 審查並授權。若依 V3 的 W1／W2 開始，Manus 原型與素材盤點可依計畫並行，原型使用獨立工作目錄且需 CP1 核准後才整合。實拍授權與覆蓋、地形量測、實體驗收仍是後續風險。Git 版本保存及分支建立各依其授權範圍執行。此次沒有 Git 寫入、產品程式修改或部署設定變更。
