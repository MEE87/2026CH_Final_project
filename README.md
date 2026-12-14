# 還我名字：原住民族正名史

大學國文期末作業「文學轉譯計畫」的成果網頁。以 1987 年南投信義鄉的**東埔挖墳事件**開場，整理臺灣原住民族在稱呼、姓名、地名、族名與身分上的正名運動（1983–2026）。

版型參考 [daveholloway.uk](https://daveholloway.uk/)：整頁外框、格狀導覽列、大幅扁平插畫開場、巨字標題、橫向輪播卡片、計分板跑馬燈與吊牌。

## 技術

- [Astro](https://astro.build/)：靜態網站，輸出純 HTML / CSS / JS
- 不另外裝框架；互動都寫在各元件的 `<script>`（TypeScript）
- 字體：Google Fonts 的 Noto Sans TC、Gasoek One、Alumni Sans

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
├─ components/              # 每一段一個元件
│  ├─ Frame.astro           # 外框、動畫開關
│  ├─ Header.astro          # 導覽列、閱讀進度條
│  ├─ Hero.astro            # 東埔插畫與開場
│  ├─ Dongpu.astro          # 東埔事件橫向輪播
│  ├─ Ticker.astro          # 跑馬燈
│  ├─ Turn.astro            # 1987 → 1994 → 17
│  ├─ NameStepper.astro     # 稱呼演變（點按劃掉）
│  ├─ Timeline.astro        # 時間軸與分類篩選
│  ├─ Nations.astro         # 年份滑桿與各族吊牌
│  ├─ FamilyNames.astro     # 親從子名制與姓名法規
│  ├─ Places.astro          # 地名正名路牌
│  ├─ Words.astro           # 報導文學與詩
│  ├─ Now.astro             # 現況
│  └─ Sources.astro         # 資料來源與頁尾
├─ data/                    # 所有內容資料（要改文字改這裡）
├─ scripts/motion.ts        # 進場動畫、數字滾動、進度條、動畫開關
└─ styles/global.css        # 配色與共用樣式
```

要修改內容或日期，改 `src/data/` 裡對應的檔案即可，不用動元件。

## 部署到 GitHub Pages

1. 把專案推到 GitHub 的 `main` 分支。
2. 到 repo 的 **Settings → Pages**，Source 選 **GitHub Actions**。
3. 之後每次推送，`.github/workflows/deploy.yml` 會自動建置並發布。網址會是 `https://<帳號>.github.io/<repo 名稱>/`。

## 配色

| 名稱 | 色碼 |
| --- | --- |
| 深梅 | `#2E1B28` |
| 可可 | `#4F3532` |
| 赭紅 | `#B5452C` |
| 沙 | `#DBC4A2` |

## 資料說明

內容整理至 2026 年 12 月 14 日，完整來源列在網頁最後一段（`src/data/sources.ts`）。資料之間記載不一致之處，已在網頁的「資料說明」中註明。
