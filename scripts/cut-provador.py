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


def open_lenses(rgb, alpha):
    """Deixa a área da lente semitransparente e tira a haste que aparece atrás do vidro."""
    solid = alpha > 180
    if int(solid.sum()) < 80:
        return alpha, None
    transparent = alpha < 30
    holes, _ = ndimage.label(transparent)
    border = np.unique(np.concatenate([holes[0], holes[-1], holes[:, 0], holes[:, -1]]))
    border = border[border != 0]
    enclosed = transparent & ~np.isin(holes, border) if border.size else transparent
    if int(enclosed.sum()) > int(solid.sum()) * 0.35:
        return alpha, None
    outer = transparent & ~enclosed
    rim = ndimage.binary_dilation(outer, iterations=3) & solid
    dist = ndimage.distance_transform_edt(solid)
    inside = dist[solid]
    if inside.size == 0:
        return alpha, None
    core_level = max(5.0, float(np.percentile(inside, 72)))
    cores = dist >= core_level
    labeled, count = ndimage.label(cores)
    if count == 0:
        return alpha, None
    height, width = solid.shape
    ys, xs = np.where(solid)
    top, bottom = int(ys.min()), int(ys.max())
    band = (top + bottom) / 2
    pieces = []
    for index in range(1, count + 1):
        component = labeled == index
        area = int(component.sum())
        if area < 30:
            continue
        cy, cx = ndimage.center_of_mass(component)
        if cy > band + (bottom - top) * 0.18:
            continue
        pieces.append((area, cx, cy, component))
    if len(pieces) < 2:
        return alpha, None
    pieces.sort(key=lambda item: item[1])
    left = max(pieces[: len(pieces) // 2], key=lambda item: item[0])
    right = max(pieces[len(pieces) // 2 :], key=lambda item: item[0])
    if right[1] - left[1] < width * 0.12:
        return alpha, None

    lens = np.zeros(solid.shape, dtype=bool)
    luma = rgb.mean(axis=2)
    reach2 = (abs(float(right[1]) - float(left[1])) * 0.4) ** 2
    for _, cx, cy, component in (left, right):
        seed = component & solid
        lens_luma = float(np.median(luma[seed]))
        lens_color = np.median(rgb[seed], axis=0)
        grown = seed.copy()
        edge = ndimage.binary_dilation(grown) & solid & ~grown
        ys_e, xs_e = np.where(edge)
        queue = list(zip(ys_e.tolist(), xs_e.tolist()))
        seen = grown.copy()
        while queue:
            y, x = queue.pop()
            for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                if ny < 0 or nx < 0 or ny >= height or nx >= width or seen[ny, nx] or not solid[ny, nx] or rim[ny, nx]:
                    continue
                if (ny - cy) ** 2 + (nx - cx) ** 2 > reach2:
                    continue
                color_gap = float(np.linalg.norm(rgb[ny, nx] - lens_color))
                darker = luma[ny, nx] < lens_luma * 0.72 and color_gap > 28
                if darker:
                    continue
                seen[ny, nx] = True
                grown[ny, nx] = True
                queue.append((ny, nx))
        if int(grown.sum()) >= 3:
            from scipy.spatial import ConvexHull
            from skimage.draw import polygon
            points = np.column_stack(np.where(grown))
            hull = ConvexHull(points)
            vertices = points[hull.vertices]
            rows, cols = polygon(vertices[:, 0], vertices[:, 1], solid.shape)
            cover = np.zeros(solid.shape, dtype=bool)
            cover[rows, cols] = True
            grown = cover & ~rim
        lens |= grown

    tint = alpha.copy()
    cores = left[3] | right[3]
    glass = cores if np.any(cores) else lens
    lens_color = np.median(rgb[glass], axis=0)
    lens_luma = float(np.median(luma[glass]))
    tint_alpha = 46 if lens_luma > 80 else 72
    if int(lens.sum()) < int(solid.sum()) * 0.85:
        rgb[lens] = lens_color
        tint[lens] = tint_alpha
    centers = []
    for _, cx, cy, _ in (left, right):
        centers.append((float(cx), float(cy)))
    span = ((centers[0][0] - centers[1][0]) ** 2 + (centers[0][1] - centers[1][1]) ** 2) ** 0.5
    anchor = (
        (centers[0][0] + centers[1][0]) / 2,
        (centers[0][1] + centers[1][1]) / 2,
        span,
    )
    return tint, anchor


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
    soft, anchor = open_lenses(rgb, soft)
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
    placed = None
    if anchor:
        crop_w = max(1, right - left)
        crop_h = max(1, bottom - top)
        placed = {
            "anchorX": round((anchor[0] - left) / crop_w, 4),
            "anchorY": round((anchor[1] - top) / crop_h, 4),
            "centerDist": round(anchor[2] / crop_w, 4),
        }
    out = np.dstack([crop, crop_alpha])
    return Image.fromarray(out, "RGBA"), float((soft > 16).mean()), placed


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    catalog = []
    thumbs = []
    for frame in FRAMES:
        colors = []
        for name, color, source in frame["colors"]:
            rgb = load_rgb(source)
            image, ratio, placed = cut(rgb)
            slug = f"{frame['code'].lower()}-{name.lower().replace(' ', '-')}.png"
            image.save(OUT / slug, "PNG", optimize=True)
            entry = {"name": name, "color": color, "image": f"/assets/provador/frames/{slug}?v=5"}
            sane = placed and 0.42 <= placed["anchorX"] <= 0.58 and 0.34 <= placed["anchorY"] <= 0.62 and 0.32 <= placed["centerDist"] <= 0.62
            if sane:
                entry.update(placed)
            colors.append(entry)
            thumbs.append((image, f"{frame['code']} {name}", ratio))
            print(f"{slug} opaco={ratio:.3f} {image.size} {placed}")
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
    sheet = Image.new("RGB", (cols * cell, rows * (cell + label)), (232, 228, 222))
    draw = ImageDraw.Draw(sheet)
    for index, (image, title, ratio) in enumerate(thumbs):
        column = index % cols
        row = index // cols
        x = column * cell
        y = row * (cell + label)
        tile = Image.new("RGB", (cell, cell), (232, 228, 222))
        checker = ImageDraw.Draw(tile)
        for gy in range(0, cell, 12):
            for gx in range(0, cell, 12):
                if (gx // 12 + gy // 12) % 2 == 0:
                    checker.rectangle((gx, gy, gx + 12, gy + 12), fill=(186, 214, 196))
        fitted = image.copy()
        fitted.thumbnail((cell - 16, cell - 16), Image.Resampling.LANCZOS)
        tile.paste(fitted, ((cell - fitted.width) // 2, (cell - fitted.height) // 2), fitted)
        sheet.paste(tile, (x, y))
        draw.text((x + 8, y + cell + 6), f"{title} {ratio:.0%}", fill=(28, 23, 18))
    preview = ROOT / "_crops" / "provador-preview.png"
    preview.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(preview)
    print(preview)


if __name__ == "__main__":
    main()
