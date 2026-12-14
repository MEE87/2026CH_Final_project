// 各族分頁的資料：全部由已查核的資料算出來，不另外寫文化描述。
// 人口：內政部統計處〈115年第8週內政統計通報〉（2021、2025年底）；縣市分布：同一份通報表3。
// 認定日期：見 timeline.ts 與資料來源。
import { pop, total, hundred } from './population';
import { counties } from './counties';

export interface NationPage {
  slug: string;
  name: string;          // 頁面上的名稱
  latin: string;         // 族語／羅馬拼音通稱
  key?: string;          // counties.ts 裡的欄位名稱（沒有就代表不在 2025 年統計內）
  since?: string;        // 從別族獨立、被政府認定的日期
  from?: string;         // 原本被歸在哪一族底下
}

export const nationPages: NationPage[] = [
  { slug: 'amis', name: '阿美族', latin: 'Amis', key: '阿美族' },
  { slug: 'paiwan', name: '排灣族', latin: 'Paiwan', key: '排灣族' },
  { slug: 'atayal', name: '泰雅族', latin: 'Atayal', key: '泰雅族' },
  { slug: 'bunun', name: '布農族', latin: 'Bunun', key: '布農族' },
  { slug: 'truku', name: '太魯閣族', latin: 'Truku', key: '太魯閣族', since: '2004.01.14', from: '泰雅族' },
  { slug: 'puyuma', name: '卑南族', latin: 'Puyuma', key: '卑南族' },
  { slug: 'rukai', name: '魯凱族', latin: 'Rukai', key: '魯凱族' },
  { slug: 'seediq', name: '賽德克族', latin: 'Seediq', key: '賽德克族', since: '2008.04.23', from: '泰雅族' },
  { slug: 'saisiyat', name: '賽夏族', latin: 'Saisiyat', key: '賽夏族' },
  { slug: 'tsou', name: '鄒族', latin: 'Tsou', key: '鄒族' },
  { slug: 'tao', name: '雅美族（達悟族）', latin: 'Tao', key: '雅美族' },
  { slug: 'kavalan', name: '噶瑪蘭族', latin: 'Kavalan', key: '噶瑪蘭族', since: '2002.12.25', from: '阿美族' },
  { slug: 'sakizaya', name: '撒奇萊雅族', latin: 'Sakizaya', key: '撒奇萊雅族', since: '2007.01.17', from: '阿美族' },
  { slug: 'thao', name: '邵族', latin: 'Thao', key: '邵族', since: '2001.08.08', from: '鄒族' },
  { slug: 'hlaalua', name: '拉阿魯哇族', latin: "Hla'alua", key: '拉阿魯哇族', since: '2014.06.26', from: '鄒族' },
  { slug: 'kanakanavu', name: '卡那卡那富族', latin: 'Kanakanavu', key: '卡那卡那富族', since: '2014.06.26', from: '鄒族' },
  { slug: 'siraya', name: '西拉雅族', latin: 'Siraya', since: '2026.07.30' },
];

const SIX = ['新北市', '臺北市', '桃園市', '臺中市', '臺南市', '高雄市'];
const people = hundred();

/** 算出某一族頁面要用的所有數字 */
export function statsFor(n: NationPage) {
  const p = pop.find((x) => x.name === n.name);
  if (!p || !n.key) return null;
  const rank = [...pop].filter((x) => x.name !== '尚未申報族別').sort((a, b) => b.y114 - a.y114).findIndex((x) => x.name === n.name) + 1;
  const byCounty = counties
    .map((c) => ({ name: c.name, n: c[n.key!] as number }))
    .sort((a, b) => b.n - a.n);
  const sum = byCounty.reduce((s, c) => s + c.n, 0);
  const share = (v: number) => (v / sum) * 100;
  return {
    y110: p.y110,
    y114: p.y114,
    growth: ((p.y114 - p.y110) / p.y110) * 100,
    ofAll: (p.y114 / total.y114) * 100,
    of100: people.find((x) => x.name === n.name)!.n,
    rank,
    counties: byCounty.map((c) => ({ ...c, pct: share(c.n) })),
    present: byCounty.filter((c) => c.n > 0).length,
    six: share(byCounty.filter((c) => SIX.includes(c.name)).reduce((s, c) => s + c.n, 0)),
  };
}
