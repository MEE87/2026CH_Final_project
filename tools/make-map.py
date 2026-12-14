"""產生 src/data/counties.ts：縣市界線（SVG 路徑）＋各縣市原住民與各族人口。

用法：python -I tools/make-map.py <縣市界線 .shp 前綴> <內政統計通報 PDF>
界線：內政部國土測繪中心〈直轄市、縣市界線(TWD97經緯度)〉1140318 版，政府資料開放授權條款第1版。
人口：內政部統計處〈115年第8週內政統計通報〉表2、表3（114年底）。
"""
import json, math, re, struct, sys
from pathlib import Path
import pypdf

sys.setrecursionlimit(20000)

OUT = Path(__file__).resolve().parent.parent / "src" / "data" / "counties.ts"


def read_dbf(path):
    b = Path(path).read_bytes()
    n, hlen, rlen = struct.unpack("<IHH", b[4:12])
    fields, pos = [], 32
    while b[pos] != 0x0D:
        name = b[pos:pos + 11].split(b"\0")[0].decode()
        fields.append((name, b[pos + 16]))
        pos += 32
    rows = []
    for i in range(n):
        rec, off, row = b[hlen + i * rlen: hlen + (i + 1) * rlen], 1, {}
        for name, ln in fields:
            row[name] = rec[off:off + ln].decode("utf-8", "ignore").strip(); off += ln
        rows.append(row)
    return rows


def read_shp(path):
    b = Path(path).read_bytes()
    pos, shapes = 100, []
    while pos < len(b):
        _, clen = struct.unpack(">ii", b[pos:pos + 8]); pos += 8
        rec = b[pos:pos + clen * 2]; pos += clen * 2
        typ = struct.unpack("<i", rec[:4])[0]
        if typ != 5: shapes.append([]); continue
        nparts, npts = struct.unpack("<ii", rec[36:44])
        parts = list(struct.unpack(f"<{nparts}i", rec[44:44 + 4 * nparts])) + [npts]
        pts = struct.unpack(f"<{2 * npts}d", rec[44 + 4 * nparts: 44 + 4 * nparts + 16 * npts])
        xy = [(pts[2 * k], pts[2 * k + 1]) for k in range(npts)]
        shapes.append([xy[parts[k]:parts[k + 1]] for k in range(nparts)])
    return shapes


def simplify(pts, tol):
    """Douglas–Peucker"""
    if len(pts) < 3: return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]
    dx, dy = x2 - x1, y2 - y1
    L = math.hypot(dx, dy) or 1e-12
    dmax, idx = 0, 0
    for i in range(1, len(pts) - 1):
        d = abs(dy * pts[i][0] - dx * pts[i][1] + x2 * y1 - y2 * x1) / L
        if d > dmax: dmax, idx = d, i
    if dmax <= tol: return [pts[0], pts[-1]]
    return simplify(pts[:idx + 1], tol)[:-1] + simplify(pts[idx:], tol)


NATIONS = ["阿美族", "排灣族", "泰雅族", "布農族", "太魯閣族", "卑南族", "魯凱族", "賽德克族",
           "賽夏族", "鄒族", "雅美族", "噶瑪蘭族", "撒奇萊雅族", "邵族", "拉阿魯哇族", "卡那卡那富族", "尚未申報"]


def tables(pdf):
    r = pypdf.PdfReader(pdf)
    num = lambda s: 0 if s in ("－", "-") else float(s.replace(",", ""))
    rows = {}
    for line in r.pages[2].extract_text().splitlines():          # 表2：占縣市人口比率
        m = re.match(r"^(\S{2}[市縣])\s+([\d,]+)\s+([\d.]+)\s", line)
        if m: rows.setdefault(m[1], {})["share"] = float(m[3]); rows[m[1]]["total"] = int(num(m[2]))
    for page, cols in ((3, NATIONS[:8]), (4, NATIONS[8:])):      # 表3：各族
        for line in r.pages[page].extract_text().splitlines():
            parts = line.split()
            if parts and re.fullmatch(r"\S{2}[市縣]", parts[0]) and parts[0] in rows:
                vals = [int(num(v)) for v in parts[1:]]
                if page == 3: vals = vals[1:]                     # 第一欄是總計
                rows[parts[0]].update(dict(zip(cols, vals)))
    for k, v in rows.items():
        assert sum(v[n] for n in NATIONS) == v["total"], (k, sum(v[n] for n in NATIONS), v["total"])
    return rows


def main(shp, pdf):
    data = tables(pdf)
    meta, shapes = read_dbf(shp + ".dbf"), read_shp(shp + ".shp")
    # 本島＋澎湖用同一個投影；金門、連江另做小框
    lon0, lat0 = 120.9, 23.7
    k = math.cos(math.radians(lat0))
    proj = lambda x, y: ((x - lon0) * k, -(y - lat0))
    out = []
    for m, parts in zip(meta, shapes):
        name = m.get("COUNTYNAME")
        inset = name in ("金門縣", "連江縣")
        polys = []
        for p in parts:
            if not inset and not all(119.2 < x < 122.2 and 21.8 < y < 25.4 for x, y in p[:5]):
                continue                                              # 東沙、南沙、釣魚臺等遠離島不畫
            q = [proj(x, y) for x, y in p]
            area = abs(sum(q[i][0] * q[i - 1][1] - q[i - 1][0] * q[i][1] for i in range(len(q)))) / 2
            if area < (2e-6 if inset else 3e-5): continue          # 太小的離島略過
            h = len(q) // 2                                         # 封閉環要拆成兩半再簡化
            tol = 0.0009 if inset else 0.0035
            q = simplify(q[:h + 1], tol)[:-1] + simplify(q[h:], tol)
            if len(q) >= 4: polys.append(q)
        out.append((name, inset, polys))
    # 本島範圍 → viewBox 座標
    xs = [x for n, i, ps in out if not i for p in ps for x, _ in p]
    ys = [y for n, i, ps in out if not i for p in ps for _, y in p]
    minx, miny, W = min(xs), min(ys), 600
    s = W / (max(xs) - minx)
    H = math.ceil((max(ys) - miny) * s)
    insets = {"連江縣": (16, 20), "金門縣": (16, 150)}
    res = []
    for name, inset, polys in out:
        if inset:
            ix = [x for p in polys for x, _ in p]; iy = [y for p in polys for _, y in p]
            sc = 70 / max(max(ix) - min(ix), max(iy) - min(iy))
            ox, oy = insets[name]
            f = lambda x, y: (ox + (x - min(ix)) * sc, oy + (y - min(iy)) * sc)
        else:
            f = lambda x, y: ((x - minx) * s, (y - miny) * s)
        d = "".join("M" + "L".join(f"{f(x, y)[0]:.1f},{f(x, y)[1]:.1f}" for x, y in p) + "Z" for p in polys)
        cx = sum(f(x, y)[0] for p in polys for x, y in p) / sum(len(p) for p in polys)
        cy = sum(f(x, y)[1] for p in polys for x, y in p) / sum(len(p) for p in polys)
        res.append({"name": name, "inset": inset, "d": d, "cx": round(cx, 1), "cy": round(cy, 1), **data[name]})
    res.sort(key=lambda r: -r["total"])
    OUT.write_text(
        "// 由 tools/make-map.py 產生，請勿手改。\n"
        "// 界線：內政部國土測繪中心〈直轄市、縣市界線〉；人口：內政部統計處〈115年第8週內政統計通報〉表2、表3（2025年底）。\n"
        f"export const viewBox = '0 0 {W} {H}';\n"
        f"export const nations = {json.dumps(NATIONS, ensure_ascii=False)} as const;\n"
        "export interface County { name: string; inset: boolean; d: string; cx: number; cy: number; total: number; share: number; [k: string]: string | number | boolean }\n"
        f"export const counties: County[] = {json.dumps(res, ensure_ascii=False)};\n", encoding="utf-8")
    print("ok", len(res), "counties", OUT.stat().st_size // 1024, "KB", "viewBox", W, H)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
