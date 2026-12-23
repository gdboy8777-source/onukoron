"""Turn a flat drawing on a plain green ground into vector layers for src/puppet.

  python3 scripts/trace.py src/puppet/people/<name>.trace.json     (needs: pip install vtracer pillow numpy scipy resvg-py)

The JSON names the picture, its layers (a polygon in picture pixels, or null for everything), the areas to paint
over first (eyes and mouth, which the code draws and moves), and the palette: [colour in the picture, colour we want],
the line colour first. Output: `<name>.json` next to it,
or with "plate": a large picture file (for places).
Every layer becomes closed paths of cubic curves: {f: fill, p: [[x, y, x, y, ...], ...]}: per closed line
a start point, then three points per curve; the second and later lines of a path are holes.
"""
import json, re, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
import vtracer

UP = 3   # the picture is enlarged first: smoother curves


def hexrgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def polygon(size, pts):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).polygon([(x * UP, y * UP) for x, y in pts], fill=255)
    return np.array(m) > 0


def key(i):
    """A colour for tracing that is far from all others, so that the tracer cannot mix up two dark tones."""
    return "#%02x%02x%02x" % (40 + 70 * (i % 4 % 2 * 2 + i // 32 % 2), 30 + 55 * (i // 2 % 4), 30 + 50 * (i // 8 % 5)) if i else "#000000"


def flatten(a, palette, spread):
    """Give every pixel one of the palette colours. The half-tones beside a line vanish: a colour must win its 5x5 neighbourhood."""
    src = np.array([hexrgb(p[0]) for p in palette], float); dst = np.array([hexrgb(key(i)) for i in range(len(palette))]) if spread else np.array([hexrgb(p[-1]) for p in palette])
    weight = np.array([1, 1.1, 0.9]) ; best = None
    for k, c in enumerate(src):
        d = (((a - c) * weight) ** 2).sum(-1)
        if best is None: best, idx = d, np.zeros(d.shape, int)
        else: idx = np.where(d < best, k, idx); best = np.minimum(d, best)
    votes = [ndimage.uniform_filter((idx == k).astype(np.float32), 5) * (1.25 if k == 0 else 1) for k in range(len(src))]
    return dst[np.argmax(votes, axis=0)]


def trace(rgba, spec):
    flat = "palette" in spec
    if flat: spec = {**spec, "colors": None, "step": 1, "speckle": spec.get("speckle", 5)}
    names = {key(i) if spec.get("ground", True) else p[-1]: p[-1] for i, p in enumerate(spec.get("palette", []))}
    cfg = vtracer.Config(mode="spline", hierarchical="stacked", filter_speckle=spec.get("speckle", 5), color_precision=8 if flat else 6,
                         layer_difference=spec.get("step", 14), corner_threshold=65, length_threshold=5.0, path_precision=1,
                         max_colors=spec.get("colors", 14), **({"palette": list(names)} if flat else {}))
    h, w = rgba.shape[:2]
    svg = cfg.convert_pixels(rgba.tobytes(), w, h)
    out = []
    for tag in re.findall(r"<path[^>]*>", svg):
        d = re.search(r' d="([^"]*)"', tag).group(1)
        fill = re.search(r'fill="([^"]*)"', tag).group(1)
        t = re.search(r"translate\(([-\d.]+)[ ,]+([-\d.]+)\)", tag)
        ox, oy = (float(t.group(1)), float(t.group(2))) if t else (0, 0)
        subs = [[round((c + (ox if k % 2 == 0 else oy)) / UP, 1) for k, c in enumerate(sub)] for sub in parse(d)]
        if subs: out.append({"f": names.get(fill.lower(), fill.lower()), "p": subs})
    return out


def parse(d):
    """All subpaths as flat lists, everything turned into cubic curves with absolute points."""
    tok = re.findall(r"[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?", d)
    i, cmd, cur, start, subs, sub = 0, "", (0, 0), (0, 0), [], []
    def num():
        nonlocal i
        v = float(tok[i]); i += 1
        return v
    def line(x, y):
        nonlocal cur
        a = cur
        sub.extend([a[0] + (x - a[0]) / 3, a[1] + (y - a[1]) / 3, a[0] + (x - a[0]) * 2 / 3, a[1] + (y - a[1]) * 2 / 3, x, y]); cur = (x, y)
    while i < len(tok):
        if tok[i].isalpha(): cmd = tok[i]; i += 1
        rel = cmd.islower(); c = cmd.upper()
        bx, by = cur if rel else (0, 0)
        if c == "M":
            if sub: subs.append(sub)
            cur = start = (bx + num(), by + num()); sub = [*cur]; cmd = "l" if rel else "L"
        elif c == "L": line(bx + num(), by + num())
        elif c == "H": line(bx + num(), cur[1])
        elif c == "V": line(cur[0], by + num())
        elif c == "C":
            p = [num() for _ in range(6)]
            sub.extend([v + (bx if k % 2 == 0 else by) for k, v in enumerate(p)]); cur = tuple(sub[-2:])
        elif c == "Z":
            subs.append(sub); sub = []; cur = start
        else: raise SystemExit("unknown path command " + cmd)
    if sub: subs.append(sub)
    return [s for s in subs if len(s) > 6]


def main(path):
    path = Path(path); spec = json.loads(path.read_text())
    global UP
    UP = spec.get("up", UP)
    img = Image.open(spec["picture"]).convert("RGB")
    draw = ImageDraw.Draw(img)
    for p in spec.get("paint", []):
        draw.polygon([tuple(q) for q in p["poly"]], fill=hexrgb(p["fill"]))
        for a, b in zip(p.get("line", []), p.get("line", [])[1:]): draw.line([tuple(a), tuple(b)], fill=(12, 8, 10), width=3)
    big = img.resize((img.width * UP, img.height * UP), Image.LANCZOS)
    a = np.array(big).astype(int)
    if spec.get("ground", True):
        r, g, b = a[..., 0], a[..., 1], a[..., 2]
        green = (g - np.maximum(r, b)) > 14
        body = ndimage.binary_opening(~green, iterations=2)
        # antialiased edge pixels are half green: give them the colour of the nearest clean pixel
        solid = ndimage.binary_erosion(body, iterations=2)
        idx = ndimage.distance_transform_edt(~solid, return_distances=False, return_indices=True)
        a = np.where(body[..., None], a[idx[0], idx[1]], 0)
    else: body = np.ones(a.shape[:2], bool)
    if spec.get("palette"): a = flatten(a, spec["palette"], spec.get("ground", True))
    out = {"size": [img.width, img.height], "layers": {}}
    for name, layer in spec["layers"].items():
        m = body.copy() if not layer.get("poly") else body & polygon(big.size, layer["poly"])
        for cut in layer.get("without", []): m &= ~polygon(big.size, cut)
        rgba = np.dstack([a, m * 255]).astype(np.uint8)
        out["layers"][name] = trace(rgba, {**spec, **layer})
    if spec.get("plate"):    # a place: redrawn sharp at three times the size, saved as one picture (much faster to render than its curves)
        d = lambda subs: "".join(f"M{p[0]:g} {p[1]:g}" + "".join("C" + " ".join(f"{v:g}" for v in p[i:i + 6]) for i in range(2, len(p), 6)) + "Z" for p in subs)
        body = "".join(f'<g id="{n}">' + "".join(f'<path fill="{q["f"]}" stroke="{q["f"]}" d="{d(q["p"])}"/>' for q in l) + "</g>" for n, l in out["layers"].items())
        import io, resvg_py
        svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {img.width} {img.height}" width="{img.width}" height="{img.height}" fill-rule="evenodd" stroke-width="0.6">{body}</svg>'
        target = Path(spec["plate"]); target.parent.mkdir(parents=True, exist_ok=True)
        Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=svg, zoom=3)))).convert("RGB").save(target, quality=90)
        return print(target, f"{target.stat().st_size / 1000:.0f} kB")
    target = path.with_name(path.name.replace(".trace.json", ".json"))
    target.write_text(json.dumps(out, separators=(",", ":")))
    print(target, f"{target.stat().st_size / 1000:.0f} kB", {k: len(v) for k, v in out["layers"].items()})


main(sys.argv[1])
