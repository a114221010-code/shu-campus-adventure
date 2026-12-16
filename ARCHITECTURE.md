# 系統架構設計書 V2.0

## MVP 本機候選實作

`data/places.mjs` 提供共用地點 ID、校方名稱查證及虛擬場景入口。`navigation.mjs` 使用場景碰撞矩形與角色半徑建立路網，產出 A* 路徑；`data/scene-colliders.mjs` 保存實際 Day 2 Three.js Box3 集合，供無 WebGL／CDN 的 2D 備援。修改場景碰撞時需同步核對此快照。既有移動函式處理自動行走與阻擋，手動接管後可循線步行。

`progress.mjs` 依共用地點 ID 與固定任務 ID 判定進度及一次性事件。版本 1 LocalStorage 保存地面位置、朝向、進度、設定與衍生獎勵摘要，再讀取時重新計算。任務、地圖及個人 UI 共用狀態並使用文字節點填入資料。

> 2026-12-15｜Day 3 與 Day 4 已獲連續開發授權。先完成五日 MVP，完整版非 AI 功能留待後續擴充。既有 AI 取消決議、Day 5 實體門檻及 Product Owner 簽收與發布權限維持有效。

> 2026-12-15 CR-01：角色視角只保留眼高第一人稱和預設平滑第三人稱。總覽、定位與 OrbitControls 手勢各自維持控制權，渲染相機遇障立即縮短，離牆平滑恢復。

> V2.2：任務完成事件以唯一 questId 去重；三個指定支線 ID 全部完成後解鎖隱藏關卡，獎勵事件去重。首頁不讀取進度數據；任務頁顯示，探索頁讀取地點。頁面隱藏停止 RAF 及清除輸入。
狀態：設計基準，非已實作。Day 1 檢查後選擇最小改動。

## 模組與資料流
UI（首頁、探索、地圖、百科、任務、個人）→ 共用狀態與事件 → 場景、角色、導航、NPC、遊戲規則、儲存。Three.js 渲染與遊戲規則分離；隱藏頁暫停渲染與輸入。所有模組使用同一 placeId。

## 建議資料契約（待實作驗證）
- Place: id, name, aliases, description, position, entrances, sources, verifiedAt, verificationStatus, assets。
- Node: id, position, floor, placeId；Edge: from, to, cost, passable, verified, accessibility。
- NPC: id, role, placeId, state, dialogueId, patrolNodes。
- Quest: id, steps, prerequisites, reward, repeatPolicy；Achievement: id, condition, reward。
- Save: schemaVersion, checkpoint, visitedIds, readIds, completedQuestIds, rewardEventIds, favorites, appearance, preferences。
- XP 由已確認獎勵事件重算；不可直接合併兩份 XP。匯入及遷移前備份，失敗保留舊資料。

## 演算法
A*：open set 起點，g=0；取最小 f=g+h；沿可通行邊更新 g 與 parent，抵達回溯。h 使用與成本一致的可容許下界；無可靠下界用0。無路徑提示，不穿牆；手動接管取消自走。
FSM：idle/patrol/avoid/interact；互動暫停移動，離開恢復；碰撞退讓安全優先。
規則：事件→驗證條件→檢查唯一 rewardEventId→原子保存→更新 UI。重複事件不發獎。保存失敗提示，不宣稱成功。
搜尋：精確→已驗證別名→模糊；歧義列候選。推薦可關閉，依角色、偏好、歷史、收藏、位置與任務規則。

## 安全與效能
固定依賴版本；不注入未消毒HTML、不存密鑰；GPS另行同意。低畫質保留碰撞與操作，3D失敗回2D。建議 src/{core,scene,player,navigation,npc,game,ui,storage}、assets、data、docs、tests；不強制重寫。部署使用相對路徑，Sites待驗證。
