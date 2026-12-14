# 測試與驗收規格｜114 案例

> V2.2 修訂：GAME-001 改接受支線；GAME-002 包含三個不同支線解鎖隱藏關卡及重複任務不累計；GAME-005 驗證一次性獎勵不重複；TC002 驗證首頁無地點數/進度/等級；TC003 驗證五頁切換與資訊歸屬。仍為114個索引案例，新增子條件尚未執行。

全部初始 NOT RUN；未實作經檢查後標 NOT IMPLEMENTED。PASS/FAIL/BLOCKED/NOT RUN/NOT IMPLEMENTED。每次記錄版本、裝置、步驟、預期、實際、證據、修正及複測。下表為案例索引及預期條件，具體操作腳本於開發時補齊。

## TC

| ID | 預期驗收條件 | 狀態 |
|---|---|---|
| TC001 | 網站開啟正常或符合規格 | NOT RUN |
| TC002 | 首頁正常正常或符合規格 | NOT RUN |
| TC003 | 首頁探索地圖百科切換正常或符合規格 | NOT RUN |
| TC004 | 響應式無嚴重重疊正常或符合規格 | NOT RUN |
| TC005 | 21地點正常或符合規格 | NOT RUN |
| TC006 | 建築道路地面正常或符合規格 | NOT RUN |
| TC007 | 前校門可通過正常或符合規格 | NOT RUN |
| TC008 | 無穿牆正常或符合規格 | NOT RUN |
| TC009 | 不掉落正常或符合規格 | NOT RUN |
| TC010 | 33 NPC正常或符合規格 | NOT RUN |
| TC011 | WASD及方向鍵正常或符合規格 | NOT RUN |
| TC012 | Shift跑步正常或符合規格 | NOT RUN |
| TC013 | Space跳躍正常或符合規格 | NOT RUN |
| TC014 | 基本鏡頭正常或符合規格 | NOT RUN |
| TC015 | 三鏡頭正常或符合規格 | NOT RUN |
| TC016 | 放手停止正常或符合規格 | NOT RUN |
| TC017 | 切頁停止正常或符合規格 | NOT RUN |
| TC018 | 手機搖桿正常或符合規格 | NOT RUN |
| TC019 | 搖桿放手停止正常或符合規格 | NOT RUN |
| TC020 | 觸控鏡頭正常或符合規格 | NOT RUN |
| TC021 | 直橫向正常或符合規格 | NOT RUN |
| TC022 | 背景及觸控取消正常或符合規格 | NOT RUN |
| TC023 | 21地點搜尋正常或符合規格 | NOT RUN |
| TC024 | 正確建築正常或符合規格 | NOT RUN |
| TC025 | 資訊卡正常或符合規格 | NOT RUN |
| TC026 | 未知提示正常或符合規格 | NOT RUN |
| TC027 | 3D失敗文字備援正常或符合規格 | NOT RUN |
| TC028 | 卡住復原正常或符合規格 | NOT RUN |
| TC029 | 效能正常或符合規格 | NOT RUN |
| TC030 | 素材權利正常或符合規格 | NOT RUN |
| TC031 | 無密鑰或未授權費用正常或符合規格 | NOT RUN |

## NAV-T

| ID | 預期驗收條件 | 狀態 |
|---|---|---|
| NAV-T01 | 21地點搜尋正常或符合規格 | NOT RUN |
| NAV-T02 | 已驗證別名正常或符合規格 | NOT RUN |
| NAV-T03 | 模糊搜尋正常或符合規格 | NOT RUN |
| NAV-T04 | 歧義候選正常或符合規格 | NOT RUN |
| NAV-T05 | 未知提示正常或符合規格 | NOT RUN |
| NAV-T06 | 地圖3D一致正常或符合規格 | NOT RUN |
| NAV-T07 | 角色位置正常或符合規格 | NOT RUN |
| NAV-T08 | 目的地正常或符合規格 | NOT RUN |
| NAV-T09 | A*正常或符合規格 | NOT RUN |
| NAV-T10 | 無穿牆正常或符合規格 | NOT RUN |
| NAV-T11 | 路線指引正常或符合規格 | NOT RUN |
| NAV-T12 | 取消正常或符合規格 | NOT RUN |
| NAV-T13 | 手動接管正常或符合規格 | NOT RUN |
| NAV-T14 | 偏航重算或提示正常或符合規格 | NOT RUN |
| NAV-T15 | 抵達停止正常或符合規格 | NOT RUN |
| NAV-T16 | 21地點百科正常或符合規格 | NOT RUN |
| NAV-T17 | 資料一致正常或符合規格 | NOT RUN |
| NAV-T18 | 素材權利正常或符合規格 | NOT RUN |
| NAV-T19 | 資料來源正常或符合規格 | NOT RUN |
| NAV-T20 | 未知標示正常或符合規格 | NOT RUN |
| NAV-T21 | 三導覽員固定對話正常或符合規格 | NOT RUN |
| NAV-T22 | NPC資訊正常或符合規格 | NOT RUN |
| NAV-T23 | 切頁保留目的地正常或符合規格 | NOT RUN |
| NAV-T24 | 探索進度保存正常或符合規格 | NOT RUN |
| NAV-T25 | 收藏保存正常或符合規格 | NOT RUN |

## GAME-

| ID | 預期驗收條件 | 狀態 |
|---|---|---|
| GAME-001 | 接受主支線正常或符合規格 | NOT RUN |
| GAME-002 | 任務條件判斷正常或符合規格 | NOT RUN |
| GAME-003 | 進度更新正常或符合規格 | NOT RUN |
| GAME-004 | 獎勵正確正常或符合規格 | NOT RUN |
| GAME-005 | 一次性獎勵不重複正常或符合規格 | NOT RUN |
| GAME-006 | 暫停放棄正常或符合規格 | NOT RUN |
| GAME-007 | EXP計算正常或符合規格 | NOT RUN |
| GAME-008 | 升級正常或符合規格 | NOT RUN |
| GAME-009 | 稱號正常或符合規格 | NOT RUN |
| GAME-010 | 成就條件正常或符合規格 | NOT RUN |
| GAME-011 | 徽章解鎖正常或符合規格 | NOT RUN |
| GAME-012 | 重整不重發正常或符合規格 | NOT RUN |
| GAME-013 | 首次抵達記錄正常或符合規格 | NOT RUN |
| GAME-014 | 完成率正常或符合規格 | NOT RUN |
| GAME-015 | 四身分切換正常或符合規格 | NOT RUN |
| GAME-016 | 切換不遺失正常或符合規格 | NOT RUN |
| GAME-017 | 收藏取消正常或符合規格 | NOT RUN |
| GAME-018 | 外觀調整正常或符合規格 | NOT RUN |
| GAME-019 | 解鎖外觀保存正常或符合規格 | NOT RUN |
| GAME-020 | 規則推薦正常或符合規格 | NOT RUN |
| GAME-021 | 重整任務保存正常或符合規格 | NOT RUN |
| GAME-022 | 重開XP等級保存正常或符合規格 | NOT RUN |
| GAME-023 | 成就收藏保存正常或符合規格 | NOT RUN |
| GAME-024 | 偏好保存正常或符合規格 | NOT RUN |
| GAME-025 | 重置確認正常或符合規格 | NOT RUN |
| GAME-026 | 異常復原正常或符合規格 | NOT RUN |
| GAME-027 | 儲存失敗提示正常或符合規格 | NOT RUN |
| GAME-028 | 無額外費用正常或符合規格 | NOT RUN |

## IMM-

| ID | 預期驗收條件 | 狀態 |
|---|---|---|
| IMM-001 | 台灣時間正常或符合規格 | NOT RUN |
| IMM-002 | 手動時間正常或符合規格 | NOT RUN |
| IMM-003 | 恢復同步正常或符合規格 | NOT RUN |
| IMM-004 | 光影變化正常或符合規格 | NOT RUN |
| IMM-005 | 夜間導航正常或符合規格 | NOT RUN |
| IMM-006 | 音效調整關閉正常或符合規格 | NOT RUN |
| IMM-007 | 外觀切換正常或符合規格 | NOT RUN |
| IMM-008 | 預覽正常或符合規格 | NOT RUN |
| IMM-009 | 外觀解鎖正常或符合規格 | NOT RUN |
| IMM-010 | 外觀保存正常或符合規格 | NOT RUN |
| IMM-011 | 碰撞移動不受影響正常或符合規格 | NOT RUN |
| IMM-012 | 重置外觀不清進度正常或符合規格 | NOT RUN |
| IMM-013 | 寫實載入正常或符合規格 | NOT RUN |
| IMM-014 | 旋轉縮放正常或符合規格 | NOT RUN |
| IMM-015 | 外觀查證正常或符合規格 | NOT RUN |
| IMM-016 | 室內進出正常或符合規格 | NOT RUN |
| IMM-017 | 樓層碰撞正常或符合規格 | NOT RUN |
| IMM-018 | 出口安全位置正常或符合規格 | NOT RUN |
| IMM-019 | 彩蛋條件正常或符合規格 | NOT RUN |
| IMM-020 | 彩蛋不重發正常或符合規格 | NOT RUN |
| IMM-021 | 不計核心完成率正常或符合規格 | NOT RUN |
| IMM-022 | 語言切換保留進度正常或符合規格 | NOT RUN |
| IMM-023 | 朗讀失敗仍可閱讀正常或符合規格 | NOT RUN |
| IMM-024 | 無障礙防暈眩正常或符合規格 | NOT RUN |
| IMM-025 | 設定保存正常或符合規格 | NOT RUN |
| IMM-026 | 雲端同步正常或符合規格 | NOT RUN |
| IMM-027 | 低畫質正常或符合規格 | NOT RUN |
| IMM-028 | 核心操作不受影響正常或符合規格 | NOT RUN |
| IMM-029 | 素材權利正常或符合規格 | NOT RUN |
| IMM-030 | 零額外費用正常或符合規格 | NOT RUN |

## 量化及發布門檻
P0全通過，S0/S1零，S2修正或經確認記錄，S3後續。實體電腦與手機、直橫向、Chrome/Edge/iOS Safari/Android Chrome依可取得裝置。效能門檻見 REQUIREMENTS.md。搜尋21/21；模糊五日90%、完整95%；資訊抽測30/100項，正確率95%/100%，已知錯誤修正或移除。路線5/20條，已實作抽測全過，穿牆0。候選前門→圖書館、前門→舍我R、言論→翠谷、圖書館→管院、學校廣場→操場，須查證路網。任務、XP、等級、成就100%；重整10次、重開5次、重複抵達10次，正常資料遺失及重複發獎0。

13項簽收：P0、S0、S1、已實作必要測試、實體電腦、實體手機、效能、回歸、資料與授權、未完成紀錄、備份、零額外費用、使用者授權。未執行不得標通過。
