"""把照片轉成 sondaven.com 那種「直條線網」的雙色圖，並產生自製插圖。

用法：python tools/halftone.py <下載好的原圖資料夾>
原圖是 src/data/images.ts 列出的維基共享資源檔案，下載後依下方 JOBS 的註解改名成 00.jpg、01.jpg…；
hillside（山坡墓地）與 tags（吊牌）兩張是程式自己畫的，不需要原圖。
輸出到 public/img/：<名稱>.jpg（調色照片）、<名稱>-lines.png（直條線網）、hillside-gray.png 與 clouds-gray.png（互動畫布用）。
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageOps

OUT = Path(__file__).resolve().parent.parent / "public" / "img"
INK = (44, 40, 36)        # #2c2824
KHAKI = (168, 148, 116)   # #a89474


def lines(gray: Image.Image, width: int, pitch: int = 6, color=INK, jitter=0.0,
          gamma=1.0, seed=1, invert=False) -> Image.Image:
    """灰階圖 → 透明底的直條線。越暗的地方線越粗。"""
    h = round(gray.height * width / gray.width)
    cols = width // pitch
    g = np.asarray(gray.convert("L").resize((cols, h), Image.LANCZOS), dtype=np.float32) / 255
    if invert:
        g = 1 - g
    dark = (1 - g) ** gamma                       # 0 = 亮，1 = 暗
    rng = np.random.default_rng(seed)
    if jitter:                                    # 部分直欄上下錯位，做出掃描錯位感
        for c in range(cols):
            if rng.random() < jitter:
                dark[:, c] = np.roll(dark[:, c], int(rng.integers(-h // 30, h // 30)))
    w = dark * pitch                              # 每格線寬
    off = np.arange(width) % pitch
    col = np.minimum(np.arange(width) // pitch, cols - 1)
    mask = off[None, :] < w[:, col]
    rgba = np.zeros((h, width, 4), np.uint8)
    rgba[mask] = (*color, 255)
    return Image.fromarray(rgba, "RGBA")


def tone(img: Image.Image, width: int) -> Image.Image:
    """照片調成暖褐、低彩度，接近參考網站的照片色調。"""
    img = img.convert("RGB")
    img = img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)
    img = ImageEnhance.Color(img).enhance(0.55)
    sepia = ImageOps.colorize(img.convert("L"), (30, 26, 22), (236, 222, 198))
    return Image.blend(img, sepia, 0.45)


def save(img: Image.Image, name: str):
    p = OUT / name
    if name.endswith(".png"):
        img.save(p, optimize=True)
    else:
        img.convert("RGB").save(p, quality=78, optimize=True, progressive=True)
    print(f"{p.name:24s} {img.size[0]}x{img.size[1]}  {p.stat().st_size // 1024} KB")


def hillside(w=1600, h=900) -> Image.Image:
    """自製：山坡墓地的灰階場景（之後轉成直條線）。不取材自任何照片。"""
    im = Image.new("L", (w, h), 235)
    d = ImageDraw.Draw(im)
    for y in range(h):                       # 天空由上往下變亮
        d.line([(0, y), (w, y)], fill=int(150 + 95 * y / h))
    d.ellipse([w * .66, h * .16, w * .66 + 130, h * .16 + 130], fill=250)   # 太陽
    ridge = lambda pts, f: d.polygon(pts + [(w, h), (0, h)], fill=f)
    ridge([(0, h * .52), (w * .14, h * .40), (w * .3, h * .47), (w * .46, h * .3), (w * .6, h * .43),
           (w * .78, h * .32), (w, h * .44)], 175)
    ridge([(0, h * .62), (w * .2, h * .5), (w * .42, h * .58), (w * .64, h * .47), (w * .84, h * .55), (w, h * .5)], 120)
    ridge([(0, h * .8), (w * .35, h * .72), (w * .6, h * .62), (w * .8, h * .52), (w, h * .48)], 55)
    # 墓碑與十字架
    for i, x in enumerate(np.linspace(w * .46, w * .9, 8)):
        base = h * (.75 - (x - w * .46) / w * .5)
        if i % 2:
            d.rectangle([x - 4, base - 70, x + 5, base], fill=225)
            d.rectangle([x - 20, base - 54, x + 21, base - 44], fill=225)
        else:
            d.rounded_rectangle([x - 18, base - 58, x + 18, base], radius=16, fill=215)
    # 前景挖開的土堆
    d.pieslice([w * .12, h * .78, w * .4, h * 1.08], 180, 360, fill=25)
    return im.filter(ImageFilter.GaussianBlur(1.2))


def tags(w=1400, h=700, seed=4) -> Image.Image:
    """自製：一排名牌（族名吊牌）的灰階剪影。"""
    rng = np.random.default_rng(seed)
    im = Image.new("L", (w, h), 230)
    d = ImageDraw.Draw(im)
    d.rectangle([0, 80, w, 96], fill=30)
    for i in range(9):
        x = 60 + i * 150 + rng.integers(-10, 10)
        d.line([(x + 55, 96), (x + 55, 170)], fill=30, width=5)
        ang = rng.uniform(-8, 8)
        card = Image.new("L", (110, 300), 0)
        ImageDraw.Draw(card).rounded_rectangle([0, 0, 109, 299], radius=14, fill=255)
        card = card.rotate(ang, expand=True, fillcolor=0)
        shade = Image.new("L", card.size, int(60 + 120 * rng.random()))
        im.paste(shade, (x, 165), card)
    return im.filter(ImageFilter.GaussianBlur(1))


# 裁切範圍（左、上、右、下，比例）。紀念碑照片右側有超商招牌，裁掉。
CROP = {"monument": (0.0, 0.0, 0.74, 1.0)}

# 深底（KHAKI 線）的圖：越亮的地方線越粗，才不會變成負片。
JOBS = [
    # (原圖, 輸出名, 寬, 線距, 抖動, gamma, 做彩色版, 線色)
    ("01.jpg", "hero", 2000, 9, 0.0, 1.0, True, INK),             # 阿里山雨後日出
    ("11.jpg", "clouds", 1800, 9, 0.08, 1.3, True, KHAKI),       # 東埔山頂雲海
    ("07.jpg", "monument", 1200, 7, 0.05, 1.0, True, INK),       # 信義鄉布農族紀念碑
    ("04.jpg", "laipunuk", 1600, 8, 0.06, 0.9, True, KHAKI),     # 內本鹿布農族人 1930
    ("03.jpg", "torii", 900, 6, 0.0, 1.0, True, INK),            # 鳥居龍藏 1900 布農族
    ("00.jpg", "shaman", 1000, 7, 0.04, 1.0, True, INK),       # 1935 布農族巫師
    ("12.jpg", "slate", 1400, 8, 0.0, 1.1, True, KHAKI),           # 布農族石板屋
    ("10.jpg", "ridge", 2400, 9, 0.1, 1.4, False, KHAKI),        # 東埔山山頂全景
]


def main(src: Path):
    OUT.mkdir(parents=True, exist_ok=True)
    for fn, name, width, pitch, jit, gam, color, ink in JOBS:
        img = Image.open(src / fn)
        if name in CROP:
            l, t, r, b = CROP[name]
            img = img.crop((int(img.width * l), int(img.height * t), int(img.width * r), int(img.height * b)))
        if color:
            save(tone(img, min(width, 1800)), f"{name}.jpg")
        save(lines(ImageOps.autocontrast(img.convert("L"), cutoff=1), width, pitch, ink, jit, gam,
                         invert=ink == KHAKI), f"{name}-lines.png")
    save(lines(hillside(), 1600, 8, INK, 0.05, 1.0), "hillside-lines.png")
    # 給互動線條畫布（Wave.astro）用的小張灰階圖
    hillside().resize((320, 180), Image.LANCZOS).save(OUT / "hillside-gray.png", optimize=True)
    ImageOps.autocontrast(Image.open(src / "11.jpg").convert("L"), cutoff=1).resize((360, 240), Image.LANCZOS).save(OUT / "clouds-gray.png", optimize=True)
    save(lines(tags(), 1400, 7, INK, 0.0, 1.0), "tags-lines.png")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
