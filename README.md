# 還我名字：原住民族正名史

大學國文期末作業「文學轉譯計畫」的成果網頁。以 1987 年南投信義鄉的**東埔挖墳事件**開場，整理臺灣原住民族在稱呼、姓名、地名、族名與身分上的正名運動（1983–2026）。

版型參考 [sondaven.com](https://sondaven.com/en)：卡其與墨色交替的段落、直條紋巨字、圓形按鈕、膠囊標籤、照片與直條線網兩種版本交替出現。

## 技術

- [Astro](https://astro.build/)：靜態網站，輸出純 HTML / CSS / JS
- 不另外裝框架；互動都寫在各元件的 `<script>`（TypeScript）
- 字體：Google Fonts 的 Noto Serif TC、Noto Sans TC、Cormorant Garamond、Syncopate
- 圖片：`tools/halftone.py`（Python＋Pillow）把照片轉成直條線網；`tools/make-map.py` 由官方縣市界線與內政部統計產生地圖資料

## 開始

需要 Node.js 22 以上。

```bash
npm install
npm run dev      # 本機開發：http://localhost:4321
npm run build    # 輸出到 dist/
npm run preview  # 預覽建置結果
```

## 專案結構

```
src/
├─ pages/index.astro        # 頁面，依序組合各段
├─ layouts/Base.astro       # <head>、字體、全站腳本
├─ components/
│  ├─ Frame.astro           # 載入畫面、動畫開關、圓圈游標
│  ├─ Header.astro          # 頁首、全螢幕章節選單、閱讀進度條
│  ├─ Hero.astro            # 首屏與序章
│  ├─ Dongpu.astro          # 01 東埔事件經過（輪播）
│  ├─ Words.astro           # 02 報導文學與詩
│  ├─ NameStepper.astro     # 03 稱呼演變（點按劃掉）
│  ├─ Turn.astro            # 04 1987 → 1994 → 17
│  ├─ Timeline.astro        # 05 時間軸與分類篩選
│  ├─ Nations.astro         # 06 年份滑桿與各族吊牌
│  ├─ Count.astro           # 07 如果原住民只有100個人
│  ├─ Atlas.astro           # 08 縣市分布地圖
│  ├─ Places.astro          # 09 地名正名路牌
│  ├─ FamilyNames.astro     # 10 親從子名制與姓名法規
│  ├─ Now.astro             # 終章
│  ├─ Quiz.astro            # 隨堂小考
│  ├─ Sources.astro         # 資料來源、圖片來源與頁尾
│  ├─ Duo.astro / Wave.astro / Ticker.astro / Next.astro  # 圖片、互動線條、跑馬燈、章節銜接
├─ data/                    # 所有內容資料（要改文字改這裡）
├─ lib/img.ts               # 圖片路徑（配合 GitHub Pages 子路徑）
├─ scripts/motion.ts        # 進場動畫、數字滾動、進度條、動畫開關
└─ styles/global.css        # 配色與共用樣式
public/img/                 # 照片、直條線網與灰階圖
tools/                      # 產生圖片與地圖資料的腳本
```

要修改內容或日期，改 `src/data/` 裡對應的檔案即可，不用動元件。

## 部署到 GitHub Pages

1. 把專案推到 GitHub 的 `main` 分支。
2. 到 repo 的 **Settings → Pages**，Source 選 **GitHub Actions**。
3. 之後每次推送，`.github/workflows/deploy.yml` 會自動建置並發布。網址會是 `https://<帳號>.github.io/<repo 名稱>/`。

## 配色

| 名稱 | 色碼 |
| --- | --- |
| 卡其 | `#a89474` |
| 墨 | `#2c2824` |
| 深墨 | `#221f1b` |
| 灰褐 | `#675c4a` |
| 淺卡其 | `#cdbd9f` |

## 資料說明

內容整理至 2026 年 12 月 14 日，完整來源列在網頁最後一段（`src/data/sources.ts`）。資料之間記載不一致之處，已在網頁的「資料說明」中註明。圖片多取自維基共享資源，出處與授權列在網頁的「圖片來源」。
