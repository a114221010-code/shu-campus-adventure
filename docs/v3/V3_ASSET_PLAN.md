> 世新探索物語｜V3.0 Campus Reality Edition｜2026-12-16
> 八階段產品方向已確認；實作、測試及發布尚未授權。本文不代表已完成新版。

# 素材與資料計畫
多來源交叉比對：自行拍攝照片、校方正式地圖及網站、OpenStreetMap、政府開放地理資料、必要時現地量測。Google Maps 僅供獨立查閱；不擷取、下載街景材質、描繪其衛星圖建立模型或導入 Google 3D Tiles，不使用付費 API。來源參考入口（非已下載或已授權清單）：https://www.shu.edu.tw/SHU-Location.aspx 、https://www.openstreetmap.org/ 、https://www.openstreetmap.org/copyright 、https://data.gov.tw/ 。下載時核對個別資料集條款，OSM 遵守 ODbL 標示及適用衍生資料庫要求；校方公開不等於授權重用。政府地形網格不能當作樓梯精確量測。
## 素材目錄（建議，不強制改寫既有專案）
原始庫 campus-assets/originals/{buildings,roads,terrain,facilities,panorama}；加工庫 processed/{homepage,encyclopedia,textures,modeling-references}；models、geographic-data、metadata。原始庫在本機，公開 repo 僅放必要壓縮及權利確認資產。素材索引與模型使用相對路徑；不得誤提交私人照片。
## 登記欄位
PHOTO_INDEX：photoId、placeId/areaId、檔名、地點、角度、拍攝日期、特徵、用途、辨識狀態、待確認事項。
ASSET_REGISTRY：assetId、來源 URL/作者、授權版本、使用限制、取得/查證日期、修改方式、歸屬標示、原始檔及發布檔、隱私審查、發布狀態。
CAMPUS_SURVEY：分區、尺寸/高度/輪廓證據、測量方式、估計或查證、缺漏、補拍需求。SOURCES：官方資料與地理資料的來源、版本及條款。
## 流程
AI 初分類與判讀→PO 確認疑難地點→隱私及授權檢查→壓縮/裁切/去 EXIF、模糊可辨識人臉及車牌→建模參考/百科/首頁/材質分配→索引→分區審查。無公開授權的素材不部署；不明地點不擅自命名。先完成已知部分並列補拍清單。原始照片目前未完成盤點，本包不含任何照片或模型。
