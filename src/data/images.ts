// 頁面圖片與出處。演示用：網路圖片皆取自維基共享資源，經調色並轉成直條線網（tools/halftone.py）。
export interface Pic {
  id: string;        // 對應 public/img/<id>.jpg 與 <id>-lines.png
  alt: string;
  caption: string;   // 圖說（頁面上顯示）
  title: string;     // 原始檔名或作品名
  author: string;
  license: string;
  url?: string;
  made?: boolean;    // 自製圖片
}

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, '_'))}`;

export const pics: Record<string, Pic> = {
  hero: {
    id: 'hero', alt: '雨後的山林日出，雲層透出暖光，前景是深色樹林。',
    caption: '山林清晨（示意，攝於阿里山，非東埔現場）',
    title: 'Alishan rainy sunrise.png', author: 'Bpp88520', license: 'CC0',
    url: commons('Alishan rainy sunrise.png'),
  },
  clouds: {
    id: 'clouds', alt: '山頂俯瞰的雲海與層層山稜。',
    caption: '南投縣信義鄉東埔山頂的雲海',
    title: '南投縣信義鄉 東埔山頂景色 - panoramio.jpg', author: 'Chi-Hung Lin', license: 'CC BY-SA 3.0',
    url: commons('南投縣信義鄉 東埔山頂景色 - panoramio.jpg'),
  },
  monument: {
    id: 'monument', alt: '布農族射日英雄的雕像，立在圓形廣場中央的高台上。',
    caption: '南投縣信義鄉的布農族射日英雄紀念碑',
    title: 'Xinyi Nantou Taiwan Bunun-Monument-01.jpg', author: 'CEphoto, Uwe Aranas', license: 'CC BY-SA 3.0',
    url: commons('Xinyi Nantou Taiwan Bunun-Monument-01.jpg'),
  },
  laipunuk: {
    id: 'laipunuk', alt: '幾位身穿傳統服飾的布農族人在山路上並排站立的黑白老照片。',
    caption: '內本鹿（Laipunuk）各社的布農族頭目，約1930年，原刊於日本出版的《日本地理大系・臺灣篇》',
    title: 'Bunun people of the Laipunuk tribe circa 1930.jpg', author: '作者不詳', license: '公有領域',
    url: commons('Bunun people of the Laipunuk tribe circa 1930.jpg'),
  },
  torii: {
    id: 'torii', alt: '1900年的布農族人合影，黑白照片。',
    caption: '1900年，人類學者鳥居龍藏拍下的布農族人',
    title: 'Bunun people in 1900 (No.7474).jpg', author: '鳥居龍藏', license: '公有領域',
    url: commons('Bunun people in 1900 (No.7474).jpg'),
  },
  shaman: {
    id: 'shaman', alt: '一位布農族巫師舉著芒草祈禱，身前坐著病人與家屬的黑白照片。',
    caption: '1935年，布農族 Qanituan（加年端）社的巫師舉著芒草，為病人祈禱',
    title: '1935年布農族qainituan社巫師.jpg', author: '鈴木秀夫', license: '公有領域',
    url: commons('1935年布農族qainituan社巫師.jpg'),
  },
  slate: {
    id: 'slate', alt: '森林裡長滿青苔的石板屋遺構。',
    caption: '玉山國家公園東部園區內，已損毀的布農族石板屋',
    title: '玉山國家公園布農族石板屋.jpg', author: '李泓誼', license: 'CC BY-SA 4.0',
    url: commons('玉山國家公園布農族石板屋.jpg'),
  },
  ridge: {
    id: 'ridge', alt: '',
    caption: '東埔山山頂全景（轉成直條線）',
    title: '南投縣信義鄉 東埔山山頂風景 - panoramio.jpg', author: 'Chi-Hung Lin', license: 'CC BY-SA 3.0',
    url: commons('南投縣信義鄉 東埔山山頂風景 - panoramio.jpg'),
  },
  hillside: {
    id: 'hillside', alt: '直條線構成的山坡墓地：遠山、太陽、一排墓碑與十字架，前景是被挖開的土堆。',
    caption: '山坡上的墓地（自製示意圖）',
    title: '山坡墓地示意圖', author: '本專題自製（程式繪製）', license: '自製', made: true,
  },
  tags: {
    id: 'tags', alt: '',
    caption: '吊牌（自製示意圖）',
    title: '族名吊牌示意圖', author: '本專題自製（程式繪製）', license: '自製', made: true,
  },
};
