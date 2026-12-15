"""Recorta as fotos de frente do piloto do provador para PNG transparente."""

import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "provador" / "frames"
MAX_SIDE = 1400

FRAMES = [
    {
        "code": "CA7701",
        "name": "",
        "line": "Ateliê",
        "category": "Solar",
        "price": 499,
        "horizontal": 55,
        "bridge": 19,
        "colors": [("C2", "#5e766e", "assets/cores/ca7701/c2.jpg")],
    },
    {
        "code": "CA3011",
        "name": "Apolo",
        "line": "Ateliê",
        "category": "Acetato",
        "price": 699,
        "horizontal": 49,
        "bridge": 21,
        "colors": [
            ("C1", "#b23600", "assets/cores/ca3011/c1.jpg"),
            ("C2", "#667c95", "assets/cores/ca3011/c2.jpg"),
            ("C4", "#b8b1b6", "assets/cores/ca3011/c4.jpg"),
        ],
    },
    {
        "code": "CL7106",
        "name": "",
        "line": "Studio",
        "category": "Solar",
        "price": 399,
        "horizontal": 52,
        "bridge": 19,
        "colors": [("C2", "#626f5e", "assets/cores/cl7106/c2.jpg")],
    },
    {
        "code": "CL7107",
        "name": "",
        "line": "Studio",
        "category": "Solar",
        "price": 399,
        "horizontal": 52,
        "bridge": 17,
        "colors": [
            ("C1", "#c1a171", "assets/cores/cl7107/c1.jpg"),
            ("C3", "#62606a", "assets/cores/cl7107/c3.jpg"),
        ],
    },
    {
        "code": "CL7110",
        "name": "",
        "line": "Studio",
        "category": "Solar",
        "price": 399,
        "horizontal": 54,
        "bridge": 17,
        "colors": [
            ("C1", "#605f5d", "assets/cores/cl7110/c1.jpg"),
            ("C4", "#936a3e", "assets/cores/cl7110/c4.jpg"),
        ],
    },
    {
        "code": "SHA089",
        "name": "Diamante",
        "line": "Heritage",
        "category": "Solar",
        "price": 799,
        "horizontal": 55,
        "bridge": 15,
        "colors": [
            ("C3", "#e2e2e2", "assets/cores/sha089/c3.jpg"),
            ("C4", "#e5e5e5", "assets/cores/sha089/c4.jpg"),
        ],
    },
    {
        "code": "SHA090",
        "name": "Bosco",
        "line": "Heritage",
        "category": "Solar",
        "price": 799,
        "horizontal": 50,
        "bridge": 22,
        "colors": [
            ("C1", "#e8e0d9", "assets/cores/sha090/c1.jpg"),
            ("C3", "#bfbebf", "assets/cores/sha090/c3.jpg"),
            ("C4", "#e6e6e6", "assets/cores/sha090/c4.jpg"),
        ],
    },
    {
        "code": "SHA092",
        "name": "Collage",
        "line": "Heritage",
        "category": "Solar",
        "price": 799,
        "horizontal": 52,
        "bridge": 17,
        "colors": [
            ("C2", "#bb8d62", "assets/cores/sha092/c2.jpg"),
            ("C3", "#e5e5e4", "assets/cores/sha092/c3.jpg"),
            ("C4", "#dddcda", "assets/cores/sha092/c4.jpg"),
        ],
    },
    {
        "code": "SSM047",
        "name": "Zaha",
        "line": "Heritage",
        "category": "Solar",
        "price": 799,
        "horizontal": 53,
        "bridge": 18,
        "colors": [
            ("C1", "#d1cfba", "assets/cores/ssm047/c1.jpg"),
            ("C3", "#e7ccc4", "assets/cores/ssm047/c3.jpg"),
            ("C4", "#bbbbc2", "assets/cores/ssm047/c4.jpg"),
        ],
    },
]


def load_rgb(path):
    image = Image.open(ROOT / path).convert("RGB")
    scale = min(1, MAX_SIDE / max(image.size))
    if scale < 1:
        image = image.resize(
            (round(image.width * scale), round(image.height * scale)),
            Image.Resampling.LANCZOS,
        )
    return np.asarray(image).astype(np.float32)


def background_mask(rgb, loose):
    height, width = rgb.shape[:2]
    sample = np.concatenate(
        [
            rgb[:12, :, :].reshape(-1, 3),
            rgb[-12:, :, :].reshape(-1, 3),
            rgb[:, :12, :].reshape(-1, 3),
            rgb[:, -12:, :].reshape(-1, 3),
        ]
    )
    bg = np.median(sample, axis=0)
    dist = np.sqrt(((rgb - bg) ** 2).sum(axis=2))
    luma = rgb.mean(axis=2)
    sat = rgb.max(axis=2) - rgb.min(axis=2)
    bg_luma = float(bg.mean())
    if loose:
        near = (dist < 36) | ((sat < 24) & (np.abs(luma - bg_luma) < 32) & (luma > 150))
    else:
        near = dist < 18
    labeled, _ = ndimage.label(near)
    border = np.unique(
        np.concatenate([labeled[0], labeled[-1], labeled[:, 0], labeled[:, -1]])
    )
    border = border[border != 0]
    exterior = np.isin(labeled, border) if border.size else np.zeros((height, width), dtype=bool)

    holes = near & ~exterior
    labeled_holes, count = ndimage.label(holes)
    clear = np.zeros((height, width), dtype=bool)
    minimum = int(height * width * 0.004)
    for index in range(1, count + 1):
        component = labeled_holes == index
        if int(component.sum()) < minimum:
            continue
        ring = ndimage.binary_dilation(component, iterations=2) & ~component
        if np.any(ring & exterior):
            continue
        clear |= component
    return exterior | clear, bg


def cut(rgb):
    mask, _ = background_mask(rgb, loose=True)
    opaque = ~mask
    ratio = float(opaque.mean())
    if ratio < 0.025 or ratio > 0.72:
        mask, _ = background_mask(rgb, loose=False)
        opaque = ~mask
    alpha = np.where(mask, 0, 255).astype(np.uint8)
    deep = ndimage.binary_erosion(mask, iterations=2)
    soft = np.array(
        Image.fromarray(alpha).filter(ImageFilter.GaussianBlur(radius=0.7))
    )
    soft[deep] = 0
    pieces, count = ndimage.label(soft > 16)
    if count > 1:
        sizes = np.bincount(pieces.ravel())
        biggest = float(sizes[1:].max())
        for index in range(1, count + 1):
            if sizes[index] < biggest * 0.04:
                soft[pieces == index] = 0
    ys, xs = np.where(soft > 16)
    if xs.size == 0:
        raise RuntimeError("recorte vazio")
    pad = 10
    top = max(0, int(ys.min()) - pad)
    left = max(0, int(xs.min()) - pad)
    bottom = min(soft.shape[0], int(ys.max()) + pad + 1)
    right = min(soft.shape[1], int(xs.max()) + pad + 1)
    crop = rgb[top:bottom, left:right].astype(np.uint8)
    crop_alpha = soft[top:bottom, left:right]
    out = np.dstack([crop, crop_alpha])
    return Image.fromarray(out, "RGBA"), float((soft > 16).mean())


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    catalog = []
    thumbs = []
    for frame in FRAMES:
        colors = []
        for name, color, source in frame["colors"]:
            rgb = load_rgb(source)
            image, ratio = cut(rgb)
            slug = f"{frame['code'].lower()}-{name.lower().replace(' ', '-')}.png"
            image.save(OUT / slug, "PNG", optimize=True)
            colors.append({"name": name, "color": color, "image": f"/assets/provador/frames/{slug}"})
            thumbs.append((image, f"{frame['code']} {name}", ratio))
            print(f"{slug} opaco={ratio:.3f} {image.size}")
        catalog.append(
            {
                "code": frame["code"],
                "name": frame["name"],
                "line": frame["line"],
                "category": frame["category"],
                "price": frame["price"],
                "horizontal": frame["horizontal"],
                "bridge": frame["bridge"],
                "colors": colors,
            }
        )
    body = "window.PROVADOR = " + json.dumps(catalog, ensure_ascii=False, indent=2) + ";\n"
    (ROOT / "js" / "provador-catalog.js").write_text(body, encoding="utf-8")

    cell = 240
    label = 28
    cols = 5
    rows = int(np.ceil(len(thumbs) / cols))
    sheet = Image.new("RGB", (cols * cell, rows * (cell + label)), (196, 164, 132))
    draw = ImageDraw.Draw(sheet)
    for index, (image, title, ratio) in enumerate(thumbs):
        column = index % cols
        row = index // cols
        x = column * cell
        y = row * (cell + label)
        fitted = image.copy()
        fitted.thumbnail((cell - 16, cell - 16), Image.Resampling.LANCZOS)
        sheet.paste(fitted, (x + (cell - fitted.width) // 2, y + (cell - fitted.height) // 2), fitted)
        draw.text((x + 8, y + cell + 6), f"{title} {ratio:.0%}", fill=(28, 23, 18))
    preview = ROOT / "_crops" / "provador-preview.png"
    preview.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(preview)
    print(preview)


if __name__ == "__main__":
    main()
