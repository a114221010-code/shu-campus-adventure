# Stage 00.1 最終報告

核對原 41 個待提交檔案，55 個基線檔未命中常見憑證格式。11 份規格逐份比對 SHA-256，與 3 份管理報告共同存於 docs/v3，兩份歷史報告的舊目錄連結已更新。空目錄已移除。基線提交 41 檔、1,126 行新增、50 行刪除。Git 工作區及暫存差異檢查通過。

專案根目錄為 `C:/Users/leeyc/OneDrive/桌面/SHU-Campus-Adventure/shu-campus-adventure`。V3.0 Campus Reality Edition 是精品校園風格的寫實戶外探索與遊戲化導覽。

## 版本與驗證

- `develop` 與 annotated `mvp-candidate` 指向 MVP 基線 `16403372afd9255734543f593ae2c25fd8ebdc87`，標籤物件為 `43ae4d724438b6d5a9165efeaffceae35cd1daad`。
- `feature/v3-campus-reality` 從 MVP 基線建立，追蹤 `origin/feature/v3-campus-reality`。交接提交 SHA 可用 `git log -1 -- docs/v3/V3_PROJECT_HANDOVER.md` 查詢。
- 本機及遠端 `preview` 維持 `271e685e96ff97764f8fc1abcf38dd9e42d4fb28`（公開 Day 2 Alpha），`main` 維持 `2f0adb65beb34594076814044541800f5f59abe3`。
- repo 外層 `SHU-V3-MVP-Baseline-1640337.zip` 共 55 檔、172,224 位元組，CRC、清單與 Git blob 逐檔比對通過。SHA-256 為 `6e0da99fb933719b4ba72a7f509c765281fac00884b84b1cc4f0ec5944de0b30`。含交接文件的 `SHU-V3-Stage00-Final.zip` 另存於同一層，最終 ZIP 的 SHA-256 記錄於 Stage 00.1 交付回報。
- Day 5 人工驗收共 44 項，26 PASS、13 IMPROVE、0 FAIL、5 NOT RUN，滿意度普通。[Day 5 人工驗收](../DAY05_ACCEPTANCE_REPORT.md)
- 本輪重跑 `node tests/day02-logic.mjs`、`node tests/day03-navigation.mjs`、`node tests/day04-progress.mjs` 共 11 PASS，`node tests/day02-browser.mjs` 在 Windows 無頭 Edge 159 共 28 PASS、0 FAIL、0 BLOCKED。涵蓋探索、雙視角、碰撞、21 地點、33 NPC、導航、任務、存檔及備援。

## 八階段決議

1. 以寫實校園探索及遊戲化導覽定位 V3。
2. 採精品校園與沉浸式遊戲風格，Manus 提案，Codex 整合。
3. 四頁為首頁、探索、任務、個人。地圖納入探索，保留文字與 2D 備援。
4. 保留 Three.js、雙視角、21 地點與 33 NPC。完整戶外寫實化採分區、LOD、多高度路網及碰撞回歸。
5. 經授權使用實拍照片與開放地理資料。Google Maps 僅供獨立查閱。
6. 改善百科、搜尋、資訊卡及建築互動，保留智慧導航，分階段補齊主題導覽。
7. 校園和 UI 完成後重製既有任務及成長玩法，涵蓋 EXP、徽章和個人頁。
8. 以核准節點管理開發、備份、回歸及發布。維持免費架構與電腦優先，禁止加入生成式 AI API。

[完整決議](V3_DECISION_LOG.md) · [規格索引](README.md)

## 分工、待驗收和後續啟動

Product Owner 負責方向、階段核准及驗收，ChatGPT 負責規格和技術品質管理，Manus 負責視覺原型，Codex 負責功能及設計整合、測試與版本管理。

MVP 版本保存、規格遷移及回歸已完成。V3 實作尚待階段指令。實體手機、效能、載入與長時間穩定性仍待驗收。素材權利、實拍覆蓋、地形高度及工期須盤點。未經 Product Owner 授權不得更新正式或公開網站。

- Stage 01 技術準備完成。收到正式指令後，在獨立工作區依 [Manus 設計簡報](MANUS_DESIGN_BRIEF.md) 製作四頁原型與設計系統，待 CP1 核准才整合。
- Stage 02 可另行授權並與 Stage 01 並行。依 [素材計畫](V3_ASSET_PLAN.md) 盤點授權、地點映射、來源與缺口。原始照片存於核准的私人工作區。
- 新聊天室建議指令：「閱讀 docs/v3/V3_PROJECT_HANDOVER.md、V3_REQUIREMENTS.md、V3_DECISION_LOG.md 及適用 brief，核對 feature/v3-campus-reality 與 mvp-candidate，依本次授權啟動 Stage 01 或 Stage 02，保護 main、preview 及公開網站。」
