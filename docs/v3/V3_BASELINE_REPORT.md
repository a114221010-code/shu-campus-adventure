# V3.0｜MVP 基線實測

2026-12-16。測試對象為 `develop` 的 `261e2659a19dab5c939a854e4f264b7b18866846` 加上本機已驗收候選工作區內容。原 MVP 候選 ZIP 的 39 檔均與本次開發前工作區逐位元組相同；另有 11 份未追蹤 V3 規格。

| 命令 | PASS | FAIL | BLOCKED | NOT RUN |
|---|---:|---:|---:|---:|
| `node tests/day02-logic.mjs` | 5 | 0 | 0 | 0 |
| `node tests/day03-navigation.mjs` | 3 | 0 | 0 | 0 |
| `node tests/day04-progress.mjs` | 3 | 0 | 0 | 0 |
| `node tests/day02-browser.mjs` | 28 | 0 | 0 | 0 |
| **合計** | **39** | **0** | **0** | **0** |

Windows、Node v26.15.0、無頭 Edge 159.0.0.0。瀏覽器套件以本機 HTTP 與 Pages 子路徑模擬載入，實際啟動 Three.js，GPU 回報 Intel Arc 130V、ANGLE／D3D11。已重跑首頁、五頁切換、第一／第三人稱、並行輸入、走跑跳、碰撞、33 NPC 及導覽互動、21 地點搜尋與百科、A* 通行及自動行走、支線與隱藏關卡、EXP 去重、成就、LocalStorage 保存、續玩／確認重置及 2D 備援。CDN 逾時測試約 12.022 秒，無未捕捉瀏覽器例外。故障注入案例中的載入失敗屬預期結果。

短時無頭樣本約 60 FPS，仍需原門檻所定的實體環境量測。實體手機、實體效能／耐久及 V3 功能測試為 NOT RUN。人工 44 項見 [Day 5 驗收報告](../DAY05_ACCEPTANCE_REPORT.md)，此次 MVP 重跑結果與 V3 驗收獨立。
