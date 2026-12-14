// 戶籍登記原住民各民族別人口。來源：內政部統計處〈115年第8週內政統計通報〉表1、表3（資料至114年底，即2025年底）。
// 西拉雅族於2026年7月才核定為第17族，不在這份統計內。
export interface Pop { name: string; y110: number; y114: number }

export const pop: Pop[] = [
  { name: '阿美族', y110: 216835, y114: 234661 },
  { name: '排灣族', y110: 104555, y114: 114081 },
  { name: '泰雅族', y110: 93714, y114: 102638 },
  { name: '布農族', y110: 60633, y114: 65500 },
  { name: '太魯閣族', y110: 33217, y114: 36841 },
  { name: '卑南族', y110: 14891, y114: 16472 },
  { name: '魯凱族', y110: 13609, y114: 14540 },
  { name: '賽德克族', y110: 10805, y114: 12076 },
  { name: '賽夏族', y110: 6830, y114: 7631 },
  { name: '鄒族', y110: 6704, y114: 7005 },
  { name: '雅美族（達悟族）', y110: 4795, y114: 5086 },
  { name: '噶瑪蘭族', y110: 1550, y114: 1752 },
  { name: '撒奇萊雅族', y110: 1043, y114: 1205 },
  { name: '邵族', y110: 829, y114: 958 },
  { name: '拉阿魯哇族', y110: 445, y114: 514 },
  { name: '卡那卡那富族', y110: 391, y114: 484 },
  { name: '尚未申報族別', y110: 9912, y114: 8012 },
];

export const total = { y110: 580758, y114: 629456 };

// 其他數字（同一份通報）
export const facts = {
  share: 2.7,            // 占全國人口 %
  medianIndig: 34.9,     // 原住民年齡中位數
  medianAll: 45.7,       // 全體國民年齡中位數
  growth: 8.4,           // 2021→2025 年底原住民人口成長 %（580,758 → 629,456）
  unregistered: 8012,    // 尚未申報族別
};

/** 把總人口縮成 100 人：最大餘數法，讓加總剛好 100 */
export function hundred(): { name: string; n: number }[] {
  const raw = pop.map((p) => ({ name: p.name, x: (p.y114 / total.y114) * 100 }));
  const out = raw.map((r) => ({ name: r.name, n: Math.floor(r.x), rem: r.x - Math.floor(r.x) }));
  let left = 100 - out.reduce((s, r) => s + r.n, 0);
  [...out].sort((a, b) => b.rem - a.rem).forEach((r) => { if (left > 0) { r.n++; left--; } });
  return out.map(({ name, n }) => ({ name, n }));
}
