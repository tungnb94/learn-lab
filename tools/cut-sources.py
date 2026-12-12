"""Cut the pages of each lesson out of its source PDFs, for this computer only.

    python tools/cut-sources.py tools/excerpts/<module>.json

Downloads the source PDFs to local/sources/, finds each section through the PDF's own outline
(bookmarks), crops the first and last page at the section headings, and writes page images to
local/excerpts/<module>/ plus local/excerpts/<module>.js, which the site loads when opened from
this folder. Everything lands under local/, which is git-ignored: the sources are copyrighted
and must not be published. The public site and the installed app keep showing links only.
"""
import io, json, re, sys, urllib.request
from pathlib import Path
import fitz
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
LOCAL = ROOT / "local"
DPI = 144          # 2x of the 72 dpi page; sharp on a laptop screen
TOP_PAD = 14       # points kept above a section heading
TOP_OF_PAGE = 140  # a heading higher than this (in points from the top) starts its page


def fetch(url):
    dst = LOCAL / "sources" / url.rsplit("/", 1)[1]
    dst.parent.mkdir(parents=True, exist_ok=True)
    if not dst.exists() or dst.stat().st_size == 0:
        print("downloading", url)
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        dst.write_bytes(urllib.request.urlopen(req, timeout=120).read())
    return dst


def outline(doc, within=None):
    """[(title, page_index, y_from_top or None)] in document order, optionally only inside one chapter."""
    out, on, lvl0 = [], within is None, None
    for lvl, title, page, extra in doc.get_toc(simple=False):
        title = title.strip()
        if within is not None:
            if not on and title == within:
                on, lvl0 = True, lvl
                continue
            if on and lvl <= lvl0:
                break
        if on:
            to = extra.get("to") if isinstance(extra, dict) else None
            h = doc[page - 1].rect.height
            out.append((title, page - 1, (h - to.y) if to is not None and to.y > 0 else None))
    return out


def find(entries, title, start=0):
    for k in range(start, len(entries)):
        if entries[k][0] == title:
            return k
    raise SystemExit(f"outline entry not found: {title!r}; available: {[e[0] for e in entries]}")


def content_box(page, clip):
    """Tight box around ink inside clip, with a little padding."""
    box = fitz.Rect()
    for b in page.get_text("blocks", clip=clip):
        box |= fitz.Rect(b[:4])
    for d in page.get_drawings():
        r = fitz.Rect(d["rect"])
        if r.intersects(clip) and r.width < clip.width and r.height < clip.height:
            box |= (r & clip)
    if box.is_empty:
        return None
    box = fitz.Rect(box.x0 - 12, box.y0 - 8, box.x1 + 12, box.y1 + 10) & clip
    return box


def cut(doc, entries, spec, outdir, tag):
    a = find(entries, spec["from"])
    p0, y0 = entries[a][1], entries[a][2]
    if spec.get("to"):
        b = find(entries, spec["to"], a + 1)
        p1, y1 = entries[b][1], entries[b][2]
        if y1 is None or y1 < TOP_OF_PAGE:      # next section opens a page: stop on the page before
            p1, y1 = p1 - 1, None
    else:
        p1, y1 = doc.page_count - 1, None
    imgs = []
    for p in range(p0, p1 + 1):
        page = doc[p]
        r = fitz.Rect(page.rect)
        whole_slide = r.width > r.height        # slide decks: keep the frame as is
        if p == p0 and y0 is not None and y0 > TOP_OF_PAGE:
            r.y0 = y0 - TOP_PAD
        if p == p1 and y1 is not None:
            r.y1 = y1 - TOP_PAD
        if not whole_slide:
            r = content_box(page, r)
            if r is None or r.height < 20:
                continue
        pix = page.get_pixmap(clip=r, dpi=DPI, alpha=False)
        im = Image.open(io.BytesIO(pix.tobytes("png")))
        name = f"{tag}-{p + 1:04d}.webp"
        im.save(outdir / name, "WEBP", lossless=True, method=6)
        imgs.append({"src": f"excerpts/{outdir.name}/{name}", "w": im.width // 2, "h": im.height // 2})
    def label(p):
        t = doc[p].get_label() or str(p + 1)
        m = re.fullmatch(r"<FEFF([0-9A-Fa-f]+)>", t)      # some PDFs store labels as UTF-16 hex
        return bytes.fromhex(m.group(1)).decode("utf-16-be") if m else t
    lab0, lab1 = label(p0), label(p1)
    kind = "slides" if doc[p0].rect.width > doc[p0].rect.height else "pp."
    pages = f"{kind} {lab0}" + (f"–{lab1}" if lab1 != lab0 else "")
    return {"label": spec["label"], "pages": pages, "imgs": imgs}


def main(cfg_path):
    cfg = json.loads(Path(cfg_path).read_text(encoding="utf-8"))
    mod = cfg["module"]
    outdir = LOCAL / "excerpts" / mod
    outdir.mkdir(parents=True, exist_ok=True)
    for old in outdir.glob("*.webp"):
        old.unlink()
    docs = {}
    for key, s in cfg["sources"].items():
        doc = fitz.open(fetch(s["url"]))
        docs[key] = (doc, outline(doc, s.get("within")), s)
    result, n = {}, 0
    for li, (lesson, specs) in enumerate(cfg["lessons"].items()):
        result[lesson] = []
        for si, spec in enumerate(specs):
            doc, entries, s = docs[spec["source"]]
            ex = cut(doc, entries, spec, outdir, f"{lesson.rsplit('-', 1)[1]}{chr(97 + si)}")
            ex["source"], ex["url"] = s["title"], s["url"]
            result[lesson].append(ex)
            n += len(ex["imgs"])
            print(f"{lesson}: {ex['label']} ({ex['pages']}), {len(ex['imgs'])} images")
    js = LOCAL / "excerpts" / f"{mod}.js"
    js.write_text("// Generated by tools/cut-sources.py. Local only: never commit or publish.\n"
                  "Object.assign(window.LAB_EXCERPTS = window.LAB_EXCERPTS || {}, "
                  + json.dumps(result, ensure_ascii=False) + ");\n", encoding="utf-8")
    # register with local/index.js so the site loads it
    idx = LOCAL / "index.js"
    rel = f"excerpts/{mod}.js"
    text = idx.read_text(encoding="utf-8") if idx.exists() else "window.LAB_LOCAL = [];\n"
    m = re.search(r"window\.LAB_LOCAL\s*=\s*(\[.*?\])\s*;", text, re.S)
    files = json.loads(m.group(1)) if m else []
    if rel not in files:
        files.append(rel)
        new = "window.LAB_LOCAL = " + json.dumps(files) + ";"
        text = (text[:m.start()] + new + text[m.end():]) if m else text + new + "\n"
        idx.write_text(text, encoding="utf-8")
    size = sum(f.stat().st_size for f in outdir.glob("*.webp")) / 1e6
    print(f"{n} images, {size:.1f} MB in {outdir}")


if __name__ == "__main__":
    main(sys.argv[1])
