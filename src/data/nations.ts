// year: 0 = 日治以來即被分類；-1 = 已提出民族核定申請、審議中（至2026年12月）。
export interface Nation { name: string; year: number; note: string }

export const nations: Nation[] = [
  ...['阿美族', '泰雅族', '排灣族', '布農族', '卑南族', '魯凱族', '鄒族', '賽夏族', '雅美族（達悟族）']
    .map((name) => ({ name, year: 0, note: '日治以來' })),
  { name: '邵族', year: 2001, note: '2001・原歸鄒族' },
  { name: '噶瑪蘭族', year: 2002, note: '2002・原歸阿美族' },
  { name: '太魯閣族', year: 2004, note: '2004・原歸泰雅族' },
  { name: '撒奇萊雅族', year: 2007, note: '2007・原歸阿美族' },
  { name: '賽德克族', year: 2008, note: '2008・原歸泰雅族' },
  { name: '拉阿魯哇族', year: 2014, note: '2014・原歸鄒族' },
  { name: '卡那卡那富族', year: 2014, note: '2014・原歸鄒族' },
  { name: '西拉雅族', year: 2026, note: '2026・平埔族群' },
  ...['噶哈巫族', '巴宰族', '道卡斯族', '大武壠族', '拍瀑拉族', '馬卡道族', '巴布薩族', '凱達格蘭族']
    .map((name) => ({ name, year: -1, note: '審議中' })),
];

export const jumpYears = [1994, 2001, 2002, 2004, 2007, 2008, 2014, 2026];
