#!/usr/bin/env python3
"""Tools of the critic (docs/CRITIC.md). Needs: python3 -m pip install pillow numpy imageio-ffmpeg

  audit.py sheet  <video> <out>            [--words x.words.json] [--from S] [--to S] [--every S]   pages of frames: time + words spoken
  audit.py strip  <video> <from> <to> <out.jpg> [--count 12]       one movement, frame after frame
  audit.py still  <video> <seconds> <out.jpg> [--grid]             one full frame; --grid helps to read box numbers
  audit.py scan   <video> [--from S] [--to S]                      measures cuts, shot lengths, frozen stretches, jumps
  audit.py report <folder>                 findings.json -> checked, marked/<id>.jpg, FINDINGS.md, showreel.json
"""
import argparse, json, os, re, subprocess, sys

try:
    import imageio_ffmpeg
    import numpy as np
    from PIL import Image, ImageDraw, ImageFont
except ImportError as e:
    sys.exit(f"{e}. Run: python3 -m pip install pillow numpy imageio-ffmpeg")

FF = imageio_ffmpeg.get_ffmpeg_exe()
RED, INK, PAPER = "#e02020", "#1f2a37", "#f7f0e3"
SEVERITY = {"blocker": "🔴", "major": "🟠", "minor": "🟡"}
AREAS = "story logic staging camera acting motion face hands hair body clothes place prop light sound sync text".split()
ROLES = "viewer director senior-animator 2d-animator critic".split()
STATUS = "new open worse fixed".split()
ORIGINS = "part between-parts directing engine".split()
WHO = {"viewer": "দর্শক", "director": "পরিচালক", "senior-animator": "সিনিয়র অ্যানিমেটর", "2d-animator": "2D অ্যানিমেটর", "critic": "সমালোচক"}

font = lambda size: ImageFont.load_default(size)


def info(video):
    out = subprocess.run([FF, "-i", video], capture_output=True, text=True).stderr
    d = re.search(r"Duration: (\d+):(\d+):([\d.]+)", out)
    f = re.search(r"([\d.]+) fps", out)
    if not d: sys.exit(f"Cannot read {video}")
    return int(d[1]) * 3600 + int(d[2]) * 60 + float(d[3]), float(f[1])


def grab(video, at, width):
    length, _ = info(video)
    if not 0 <= at < length: sys.exit(f"{video}: {at} s is outside the video (0 to {length:.1f} s)")
    h = width * 9 // 16
    raw = subprocess.run([FF, "-v", "error", "-ss", f"{at:.3f}", "-i", video, "-frames:v", "1", "-vf", f"scale={width}:{h}",
                          "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    if len(raw) != width * h * 3: sys.exit(f"{video}: no picture at {at} s")
    return Image.frombytes("RGB", (width, h), raw)


def wrap(draw, text, f, width):
    lines, line = [], ""
    for word in text.split():
        if draw.textlength(f"{line} {word}", font=f) > width and line: lines.append(line); line = word
        else: line = f"{line} {word}".strip()
    return lines + [line]


def page(cells, columns, width):
    """cells: [(picture, label)]"""
    h, strip = width * 9 // 16, 46
    rows = -(-len(cells) // columns)
    out = Image.new("RGB", (columns * (width + 6), rows * (h + strip + 6)), "white")
    d = ImageDraw.Draw(out)
    for i, (im, label) in enumerate(cells):
        x, y = (i % columns) * (width + 6), (i // columns) * (h + strip + 6)
        out.paste(im, (x, y))
        for k, line in enumerate(wrap(d, label, font(17), width - 8)[:2]): d.text((x + 4, y + h + 2 + k * 21), line, fill=INK, font=font(17))
    return out


def spoken(words, a, b):
    return " ".join(w["word"] for w in words if w["startS"] < b and w["endS"] > a)


def save(im, path, limit=480_000):
    """JPG below 500 KB, as AGENTS.md asks for committed pictures."""
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    for q in (88, 80, 70, 60, 50):
        im.save(path, quality=q)
        if os.path.getsize(path) < limit: break
    print(path)


def sheet(a):
    words = json.load(open(a.words)) if a.words else []
    end = min(a.to or 1e9, info(a.video)[0] - 0.05)
    times = [round(a.start + i * a.every, 3) for i in range(int((end - a.start) / a.every) + 1)]
    base = re.sub(r"\.jpe?g$", "", a.out)
    for p in range(0, len(times), 12):
        cells = [(grab(a.video, t, 520), f"{t:.2f} s   {spoken(words, t, t + a.every)}") for t in times[p:p + 12]]
        save(page(cells, 3, 520), f"{base}-{p // 12 + 1:02d}.jpg", 1_500_000)


def strip(a):
    if a.end <= a.start: sys.exit("<to> must be later than <from>")
    n = max(2, a.count)
    times = [a.start + i * (a.end - a.start) / (n - 1) for i in range(n)]
    save(page([(grab(a.video, t, 520), f"{t:.3f} s") for t in times], 4, 520), a.out, 1_500_000)


def still(a):
    im = grab(a.video, a.at, 1920)
    if a.grid:
        d = ImageDraw.Draw(im)
        for i in range(1, 10):
            d.line([(i * 192, 0), (i * 192, 1080)], fill="#ffffff80"); d.line([(0, i * 108), (1920, i * 108)], fill="#ffffff80")
            d.text((i * 192 + 4, 2), f"{i / 10}", fill="yellow", font=font(26)); d.text((4, i * 108 + 2), f"{i / 10}", fill="yellow", font=font(26))
    save(im, a.out, 1_500_000)


def scan(a):
    length, fps = info(a.video)
    end = min(a.to or 1e9, length)
    W, H = 160, 90
    p = subprocess.Popen([FF, "-v", "error", "-ss", str(a.start), "-t", str(end - a.start), "-i", a.video, "-vf", f"scale={W}:{H}",
                          "-f", "rawvideo", "-pix_fmt", "gray", "-"], stdout=subprocess.PIPE)
    diffs, last = [], None
    while len(raw := p.stdout.read(W * H)) == W * H:
        now = np.frombuffer(raw, np.uint8).astype(int)
        if last is not None: diffs.append(float(np.abs(now - last).mean()))
        last = now
    d = np.array(diffs)
    at = lambda i: a.start + (i + 1) / fps
    near = lambda i: np.median(np.r_[d[max(0, i - 6):i], d[i + 1:i + 7]])
    peaks = [i for i in range(len(d)) if d[i] > 1.2 and d[i] > 6 * near(i) + 0.4 and d[i] == d[max(0, i - 3):i + 4].max()]
    cuts = [i for i in peaks if d[i] > 7]
    edges = [a.start, *[at(i) for i in cuts], end]
    shots = [b - c for c, b in zip(edges, edges[1:])]
    print(f"{len(shots)} shots found (soft transitions are not counted), average {np.mean(shots):.2f} s, longest {max(shots):.1f} s")
    print("cuts:", ", ".join(f"{at(i):.2f}" for i in cuts))
    print("shots longer than 4 s:", ", ".join(f"{c:.1f}-{b:.1f}" for c, b in zip(edges, edges[1:]) if b - c > 4) or "none")
    print("possible jumps inside a shot, or cuts between similar pictures (look with `strip`):", ", ".join(f"{at(i):.2f}" for i in peaks if i not in cuts) or "none")
    still_from, frozen = None, []
    for i, v in enumerate([*d, 99.0]):
        if v < 0.02: still_from = i if still_from is None else still_from
        else:
            if still_from is not None and (i - still_from) / fps > 0.7: frozen.append(f"{at(still_from):.1f}-{at(i):.1f}")
            still_from = None
    print("nothing moves for more than 0.7 s:", ", ".join(frozen) or "never")
    print("Numbers only say where to look. They do not replace looking.")


def check(data, folder):
    errors, seen = [], set()
    if not data.get("films"): errors.append('"films" is missing')
    for key in ("verdict_bn", "verdict"):
        if not data.get(key): errors.append(f'"{key}" is missing')
    if not data.get("next_bn"): errors.append('"next_bn" is missing: up to 5 short lines in Bengali, what must be repaired first')
    for name, film in data.get("films", {}).items():
        for key in ("video", "words"):
            if film.get(key) and not os.path.exists(film[key]): errors.append(f"film {name}: {film[key]} does not exist (paths start at the root of the repository)")
    for f in data.get("findings", []):
        i = f.get("id", "?")
        if not re.fullmatch(r"C-\d{3}", i): errors.append(f"{i}: the id must look like C-001")
        if i in seen: errors.append(f"{i}: this id is used twice")
        seen.add(i)
        for key in ("film", "atS", "box", "severity", "area", "seenBy", "origin", "status", "what", "why", "fix", "done_when", "title_bn", "note_bn"):
            if f.get(key) in (None, "", []): errors.append(f"{i}: \"{key}\" is missing")
        for key, allowed in (("severity", SEVERITY), ("area", AREAS), ("seenBy", ROLES), ("status", STATUS), ("origin", ORIGINS), ("film", data.get("films", {}))):
            if f.get(key) and f[key] not in allowed: errors.append(f"{i}: {key} \"{f[key]}\" is not one of {', '.join(allowed)}")
        b = f.get("box") or [0, 0, 1, 1]
        if len(b) != 4 or min(b) < 0 or b[2] <= 0 or b[3] <= 0 or b[0] + b[2] > 1.001 or b[1] + b[3] > 1.001:
            errors.append(f"{i}: box is [left, top, width, height] as parts of the picture, 0 to 1")
    if errors: sys.exit("findings.json is not right:\n  " + "\n  ".join(errors))


def mark(f, film, path):
    """Whole frame with a red box on the left, the box enlarged on the right, the words of that moment below."""
    im = grab(film["video"], f["atS"], 1920)
    x, y, w, h = f["box"]
    # Enlarged part: 16:10, at least a quarter of the picture wide, never outside it.
    cw = min(1920, max(w * 1920 * 1.25, h * 1080 * 1.25 * 1.2, 480)); ch = min(1080, cw / 1.2); cw = min(cw, ch * 1.2)
    cx = min(max((x + w / 2) * 1920 - cw / 2, 0), 1920 - cw); cy = min(max((y + h / 2) * 1080 - ch / 2, 0), 1080 - ch)
    crop = im.crop((int(cx), int(cy), int(cx + cw), int(cy + ch))).resize((810, 675))
    out = Image.new("RGB", (1920, 1080), PAPER)
    d = ImageDraw.Draw(im)
    box = [x * 1920, y * 1080, (x + w) * 1920 - 1, (y + h) * 1080 - 1]
    d.rectangle(box, outline="white", width=16); d.rectangle(box, outline=RED, width=10)
    out.paste(im.resize((1080, 608)), (10, 90))
    out.paste(crop, (1100, 90))
    d = ImageDraw.Draw(out)
    d.rectangle([1100, 90, 1909, 764], outline=RED, width=6)
    words = spoken(json.load(open(film["words"])), f["atS"] - 0.6, f["atS"] + 0.9) if film.get("words") else ""
    d.text((14, 18), f"{f['id']}   {f['severity'].upper()}   {f['film']}  {f['atS']:.1f} s", fill=RED, font=font(46))
    if words: d.text((14, 712), f"Voice: \"... {words} ...\"", fill=INK, font=font(32))
    y0 = 800
    for label, text in (("PROBLEM", f["what"]), ("FIX", f["fix"])):
        d.text((14, y0), label, fill=RED if label == "PROBLEM" else "#2b7a5b", font=font(32))
        for line in wrap(d, text, font(32), 1680)[:3]: d.text((200, y0), line, fill=INK, font=font(32)); y0 += 42
        y0 += 12
    framed = Image.new("RGB", out.size, PAPER)  # room at the edges: the showreel zooms in a little
    framed.paste(out.resize((1792, 1008)), (64, 36))
    save(framed, path)


def report(a):
    folder = a.folder.rstrip("/")
    data = json.load(open(f"{folder}/findings.json", encoding="utf-8"))
    check(data, folder)
    order = {"blocker": 0, "major": 1, "minor": 2}
    items = sorted(data["findings"], key=lambda f: (f["status"] == "fixed", order[f["severity"]], f["film"], f["atS"]))
    opened = [f for f in items if f["status"] != "fixed"]
    os.makedirs(f"{folder}/marked", exist_ok=True)
    for f in items: mark(f, data["films"][f["film"]], f"{folder}/marked/{f['id']}.jpg")
    count = {s: sum(f["severity"] == s for f in opened) for s in SEVERITY}
    lines = ["# Findings", "", "Made by `scripts/audit.py report` from `findings.json`. Do not edit by hand.", "", data["verdict"], "",
             " · ".join(f"{SEVERITY[s]} {s}: {n}" for s, n in count.items()) + f" · fixed since the last audit: {len(items) - len(opened)}", "",
             "Where they come from: " + " · ".join(f"{o}: {sum(f['origin'] == o for f in opened)}" for o in ORIGINS), "",
             "| Id | | Film, time | Area | Problem | Fix | Status |", "|---|---|---|---|---|---|---|"]
    cell = lambda s: str(s).replace("|", "/").replace("\n", " ")
    lines += [f"| [{f['id']}](#{f['id'].lower()}) | {SEVERITY[f['severity']]} | {f['film']} {f['atS']:.1f} s | {f['area']} | {cell(f['what'])} | {cell(f['fix'])} | {f['status']} |" for f in items]
    for f in items:
        lines += ["", f"## {f['id']}", "", f"![{f['id']}](marked/{f['id']}.jpg)", "", f"**{f['title_bn']}** {f['note_bn']}", "",
                  f"- **Seen by:** {f['seenBy']} · **{f['severity']}** · {f['area']} · from: {f['origin']} · {f['status']}", f"- **Problem:** {f['what']}", f"- **Why it hurts:** {f['why']}",
                  f"- **Fix:** {f['fix']}", f"- **Cause in the code:** {f.get('cause') or 'not found'}", f"- **Done when:** {f['done_when']}"]
        if f.get("alsoAt"): lines.append(f"- **Also at:** {', '.join(map(str, f['alsoAt']))}")
    open(f"{folder}/FINDINGS.md", "w", encoding="utf-8").write("\n".join(lines) + "\n")
    top = [f for f in opened if f["severity"] != "minor"][:18] or opened[:18]
    if top:
        reel = {"who": "সমালোচক", "title": "কোথায় কোথায় সমস্যা", "subtitle": data["verdict_bn"],
                "items": [{"title": f["title_bn"], "note": f"{WHO[f['seenBy']]}: {f['note_bn']}", "seconds": 6, "src": f"marked/{f['id']}.jpg"} for f in top],
                "weak": [f["title_bn"] for f in top[:6]], "next": data["next_bn"][:5]}
        json.dump(reel, open(f"{folder}/showreel.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print(f"{len(items)} findings: {count}. Wrote FINDINGS.md and showreel.json. Now: npm run reel -- {folder}")


p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
sub = p.add_subparsers(dest="cmd", required=True)
s = sub.add_parser("sheet"); s.add_argument("video"); s.add_argument("out"); s.add_argument("--words"); s.add_argument("--from", dest="start", type=float, default=0)
s.add_argument("--to", type=float); s.add_argument("--every", type=float, default=1); s.set_defaults(run=sheet)
s = sub.add_parser("strip"); s.add_argument("video"); s.add_argument("start", type=float); s.add_argument("end", type=float); s.add_argument("out"); s.add_argument("--count", type=int, default=12); s.set_defaults(run=strip)
s = sub.add_parser("still"); s.add_argument("video"); s.add_argument("at", type=float); s.add_argument("out"); s.add_argument("--grid", action="store_true"); s.set_defaults(run=still)
s = sub.add_parser("scan"); s.add_argument("video"); s.add_argument("--from", dest="start", type=float, default=0); s.add_argument("--to", type=float); s.set_defaults(run=scan)
s = sub.add_parser("report"); s.add_argument("folder"); s.set_defaults(run=report)
args = p.parse_args()
args.run(args)
