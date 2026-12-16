# 世新探索物語 | SHU Campus Adventure

> 2026-12-15｜Day 3 與 Day 4 已獲連續開發授權。先完成五日 MVP，完整版非 AI 功能留待後續擴充。既有 AI 取消決議、Day 5 實體門檻及 Product Owner 簽收與發布權限維持有效。

## Day 2 Alpha 公開測試

[開啟 GitHub Pages Alpha](https://a114221010-code.github.io/shu-campus-adventure/)。發布來源為 `preview` 根目錄，啟用 HTTPS。部署快照為 `271e685e96ff97764f8fc1abcf38dd9e42d4fb28`，標籤為 `day-02`。目前電腦第二輪重點通過，實體手機、實體效能與長時間穩定性待驗收。

Day 2 預覽可執行 `powershell -NoProfile -File scripts/Start-Preview.ps1`。會顯示本機與區網候選網址，並在已有本機 qrencode 時顯示對應 QR Code。第一／第三人稱用 V 或探索工具鈕切換。

開啟你的校園冒險。資管系學生專題，非校方官方網站。

## 本機開發

Day 3／Day 4 候選版已加入地圖、百科、循線與自動行走，以及任務、徽章和本機續玩。從首頁開始後可透過底部導航開啟。使用 [驗收清單](docs/MVP_ACCEPTANCE_CHECKLIST.md) 操作，[整合報告](docs/MVP_INTEGRATION_REPORT.md) 記載測試指令。

從 repo 根目錄執行 `python -m http.server 8000` 或使用 VS Code Live Server，再開啟本機 HTTP 網址。Three.js r160 由 CDN 載入。Day 1 完成 V2.2 首頁及五頁切換，基線為 `develop` 的 `1425b81`（`day-01`）。Day 2 開發前 ZIP 置於專案外，campus.patch 已納入基線。

## 自主 Agent 開發模式 V1.0

2026-12-15 起依規格以完整階段授權。Product Owner 負責產品方向與驗收，ChatGPT 負責規格、技術及品質審查，Codex 自主實作、測試、除錯、整合及更新文件。重大產品及架構決策、Git 提交、push、發布均由 Product Owner 另行授權。

請見 [協作規範](AGENTS.md)、[開發計畫](DEVELOPMENT_PLAN.md)、[決議紀錄](DECISION_LOG.md) 與 [測試規格](TEST_PLAN.md)。[Day 1 紀錄](docs/DAY01_LOG.md) 與歷史 Word 規格保存在 `docs/`。

Day 1 的初始檢查以原始導覽介面為基線，當時尚未建立新版首頁、拆分模組或建立 GitHub repo。後續 Step 06 完成 V2.2 首頁及導航。

Day 2 的程式變更、重跑指令、量測結果與人工驗收清單見 [開發紀錄](docs/DAY02_LOG.md) 及 [測試報告](docs/DAY02_TEST_REPORT.md)。
