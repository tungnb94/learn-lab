"""Original figures for the written lessons, as small SVG files that follow the site's light and dark theme.

A figure script (tools/figs/<module>.py) draws figures and saves them to content/figs/<subject>/<name>.svg.
A lesson shows one with a line of its own:   <!--fig <name>-->
tools/pack-readings.mjs puts the SVG there. Coordinates are computed from the mathematics, never traced from a book.

    F = Fig("cvx-sets-1-line", 420, 200, alt="...", cap="...")
    a = F.ax((10, 10, 400, 180), x=(-1, 5), y=(0, 3))        # pixel box; equal=True (default) keeps circles round
    a.poly(pts, "a"); a.line(pts, "ink", w=2, dash=True); a.dot((1, 2)); a.arrow(p, q, "b"); a.math((1, 2), "x_1", "ne")
    F.save("convex-opt")

Colours (roles, not values): ink, mute, a (blue), b (amber), c (red), g (green). Fills use the same names, softened.
math(): letters italic, _ and ^ (with {..}) for sub/superscripts, Unicode for the rest (θ ≤ ‖ ∇). text(): plain words.
"""
import math, os, re
from html import escape
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
ANCH = {"n": ("middle", 0, -8), "s": ("middle", 0, 17), "e": ("start", 8, 4.5), "w": ("end", -8, 4.5), "ne": ("start", 6, -6), "nw": ("end", -6, -6), "se": ("start", 6, 15), "sw": ("end", -6, 15), "c": ("middle", 0, 4.5)}
def r1(v):
    t = "%.1f" % v
    return "0" if t in ("-0.0", "0.0") else t[:-2] if t.endswith(".0") else t


def _runs(s):
    """'x_1^{T}y' -> [(text, level)] with level -1 sub, 0 base, 1 super"""
    out, i = [], 0
    while i < len(s):
        if s[i] in "_^" and i + 1 < len(s):
            lv = -1 if s[i] == "_" else 1
            if s[i + 1] == "{":
                j = s.index("}", i); out.append((s[i + 2:j], lv)); i = j + 1
            else: out.append((s[i + 1], lv)); i += 2
        else:
            j = i
            while j < len(s) and s[j] not in "_^": j += 1
            out.append((s[i:j], 0)); i = j
    return out


def _ital(t):
    return "".join(f'<tspan class="i">{escape(p)}</tspan>' if re.match(r"[A-Za-zα-ωϕ𝒫]", p) and p not in ("log", "exp", "max", "min", "epi", "dom", "tr", "det", "sup", "inf", "prox", "sign") else escape(p)
                   for p in re.findall(r"[A-Za-zα-ωϕ]+|[^A-Za-zα-ωϕ]+", t))


def mathspan(s):
    out, up = "", 0.0
    for t, lv in _runs(s):
        want = {0: 0, -1: 4, 1: -6}[lv]; dy = want - up; up = want
        a = (f' dy="{r1(dy)}"' if dy else "") + (' class="ss"' if lv else "")
        out += f"<tspan{a}>{_ital(t)}</tspan>" if a else _ital(t)
    return out


class Ax:
    def __init__(s, F, box, x, y, equal):
        s.F, s.box = F, box; s.pan = max(i for i, x0 in enumerate(F.panels) if box[0] >= x0); X, Y, W, H = box; sx, sy = W / (x[1] - x[0]), H / (y[1] - y[0])
        if equal:
            k = min(sx, sy); X += (W - k * (x[1] - x[0])) / 2; Y += (H - k * (y[1] - y[0])) / 2; sx = sy = k
        s.sx, s.sy, s.X, s.Y, s.x, s.y = sx, sy, X, Y, x, y; s.bottom = Y + sy * (y[1] - y[0]); s._clip = ""
    def px(s, p): return (s.X + (p[0] - s.x[0]) * s.sx, s.bottom - (p[1] - s.y[0]) * s.sy)
    def _d(s, pts, close=False): return "M" + "L".join(f"{r1(a)} {r1(b)}" for a, b in map(s.px, pts)) + ("Z" if close else "")
    def _add(s, t): s.F.items.append((s.pan, t))
    def clip(s, on=True):
        """clip(): what follows is cut at the axis box; clip(False) ends it"""
        if on:
            i = f"{s.F.name}-c{len(s.F.items)}"; (x0, y1), (x1, y0) = s.px((s.x[0], s.y[0])), s.px((s.x[1], s.y[1]))
            s._add(f'<clipPath id="{i}"><rect x="{r1(x0)}" y="{r1(y0)}" width="{r1(x1 - x0)}" height="{r1(y1 - y0)}"/></clipPath><g clip-path="url(#{i})">')
        else: s._add("</g>")
    def line(s, pts, col="ink", w=1.6, dash=False): s._add(f'<path class="s-{col}{" dash" if dash else ""}" stroke-width="{w}" d="{s._d(pts)}"/>')
    def curve(s, f, t0, t1, col="a", w=2, dash=False, n=120): s.line([(t, f(t)) for t in (t0 + (t1 - t0) * i / n for i in range(n + 1))], col, w, dash)
    def param(s, f, t0, t1, col="a", w=2, dash=False, n=120): s.line([f(t0 + (t1 - t0) * i / n) for i in range(n + 1)], col, w, dash)
    def poly(s, pts, col="a", edge=True, w=1.6, dash=False): s._add(f'<path class="f-{col}{" s-" + col if edge else ""}{" dash" if dash else ""}" stroke-width="{w if edge else 0}" d="{s._d(pts, True)}"/>')
    def ellipse(s, c, A, col="a", fill=True, w=1.6, dash=False, n=90):
        """the set {c + A u : |u| = 1}, A a 2x2 nested tuple"""
        P = [(c[0] + A[0][0] * math.cos(t) + A[0][1] * math.sin(t), c[1] + A[1][0] * math.cos(t) + A[1][1] * math.sin(t)) for t in (2 * math.pi * i / n for i in range(n))]
        s.poly(P, col, True, w, dash) if fill else s.line(P + P[:1], col, w, dash); return P
    def dot(s, p, col="ink", r=3.6, open=False): x, y = s.px(p); s._add(f'<circle class="{"o" if open else "d"}-{col}" cx="{r1(x)}" cy="{r1(y)}" r="{r}"/>')
    def arrow(s, p, q, col="b", w=1.8, dash=False):
        (x0, y0), (x1, y1) = s.px(p), s.px(q); L = math.hypot(x1 - x0, y1 - y0) or 1; ux, uy = (x1 - x0) / L, (y1 - y0) / L; bx, by = x1 - 8 * ux, y1 - 8 * uy
        s._add(f'<path class="s-{col}{" dash" if dash else ""}" stroke-width="{w}" d="M{r1(x0)} {r1(y0)}L{r1(bx)} {r1(by)}"/><path class="d-{col}" d="M{r1(x1)} {r1(y1)}L{r1(bx - 4 * uy)} {r1(by + 4 * ux)}L{r1(bx + 4 * uy)} {r1(by - 4 * ux)}Z"/>')
    def right(s, v, u1, u2, size=9, col="mute"):
        """right-angle mark at v between the directions u1 and u2 (data units)"""
        x, y = s.px(v); q = []
        for u in (u1, u2): a, b = u[0] * s.sx, -u[1] * s.sy; L = math.hypot(a, b); q.append((a / L * size, b / L * size))
        (a, b), (c, d) = q; s._add(f'<path class="s-{col}" stroke-width="1.2" d="M{r1(x + a)} {r1(y + b)}L{r1(x + a + c)} {r1(y + b + d)}L{r1(x + c)} {r1(y + d)}"/>')
    def _text(s, p, body, at, col, size, dx, dy):
        an, ox, oy = ANCH[at]; x, y = s.px(p); s._add(f'<text class="t-{col}"{f""" font-size="{size}" """.rstrip() if size else ""} text-anchor="{an}" x="{r1(x + ox + dx)}" y="{r1(y + oy + dy)}">{body}</text>')
    def math(s, p, t, at="ne", col="ink", size=None, dx=0, dy=0): s._text(p, mathspan(t), at, col, size, dx, dy)
    def text(s, p, t, at="c", col="mute", size=None, dx=0, dy=0): s._text(p, escape(t), at, col, size, dx, dy)
    def axes(s, xl="", yl="", xt=(), yt=(), origin=None, arrows=True):
        """axis lines through origin (default: the lower-left corner); ticks as numbers or (value, label)"""
        ox, oy = origin or (s.x[0], s.y[0]); (s.arrow if arrows else lambda p, q, c, w: s.line([p, q], c, w))((s.x[0], oy), (s.x[1], oy), "mute", 1.1); (s.arrow if arrows else lambda p, q, c, w: s.line([p, q], c, w))((ox, s.y[0]), (ox, s.y[1]), "mute", 1.1)
        lab = lambda t: (t if isinstance(t, tuple) else (t, f"{t:g}".replace("-", "−")))
        for v, l in map(lab, xt): x, y = s.px((v, oy)); s._add(f'<path class="s-mute" stroke-width="1" d="M{r1(x)} {r1(y - 3)}V{r1(y + 3)}"/>'); s._text((v, oy), mathspan(l), "s", "mute", 11.5, 0, 0)
        for v, l in map(lab, yt): x, y = s.px((ox, v)); s._add(f'<path class="s-mute" stroke-width="1" d="M{r1(x - 3)} {r1(y)}H{r1(x + 3)}"/>'); s._text((ox, v), mathspan(l), "w", "mute", 11.5, 0, 0)
        if xl: s._text((s.x[1], oy), mathspan(xl), "nw", "mute", None, 4, 0)
        if yl: s._text((ox, s.y[1]), mathspan(yl), "se", "mute", None, 2, -4)


class Fig:
    """panels: left edges of side-by-side parts, e.g. (0, 320) in a figure 640 wide. Each part becomes its own SVG, so on a
    phone they go under each other instead of shrinking. Keep every part at most 460 wide; an ax belongs to the part
    its box starts in, and nothing may cross from one part into another."""
    def __init__(s, name, w, h, alt, cap="", panels=(0,)): s.name, s.w, s.h, s.alt, s.cap, s.items, s.panels = name, w, h, alt, cap, [], tuple(panels)
    def ax(s, box, x, y, equal=True): return Ax(s, box, x, y, equal)
    def title(s, x, y, t): s.items.append((max(i for i, x0 in enumerate(s.panels) if x >= x0), f'<text class="t-ink" font-weight="600" text-anchor="middle" x="{x}" y="{y}">{escape(t)}</text>'))
    def save(s, subject):
        d = os.path.join(ROOT, "content", "figs", subject); os.makedirs(d, exist_ok=True)
        E = s.panels + (s.w,); svg = "".join(f'<svg viewBox="{E[i]} 0 {E[i + 1] - E[i]} {s.h}" width="{E[i + 1] - E[i]}" ' + (f'role="img" aria-label="{escape(s.alt, True)}">' if i == 0 else 'aria-hidden="true">') + "".join(t for p, t in s.items if p == i) + "</svg>" for i in range(len(s.panels)))
        with open(os.path.join(d, s.name + ".svg"), "w", encoding="utf-8", newline="\n") as f: f.write(svg + (f"\n{escape(s.cap)}" if s.cap else "") + "\n")


def smooth(pts, closed=True, n=10):
    """points along a smooth closed curve through pts (Catmull-Rom)"""
    N = len(pts); out = []
    for i in range(N if closed else N - 1):
        g = lambda j: pts[j % N] if closed else pts[max(0, min(N - 1, j))]
        a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
        for k in range(n):
            t = k / n; out.append(tuple(.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3) for m in (0, 1)))
    return out + ([] if closed else [pts[-1]])


def hull(P):
    P = sorted(set(P)); cr = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    def half(Q):
        h = []
        for p in Q:
            while len(h) > 1 and cr(h[-2], h[-1], p) <= 0: h.pop()
            h.append(p)
        return h[:-1]
    return half(P) + half(P[::-1])


def halfplane(a, b, box):
    """polygon {x in box : a.x <= b}; box = (x0, x1, y0, y1)"""
    x0, x1, y0, y1 = box; P = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]; return cut(P, a, b)


def cut(P, a, b):
    """polygon P intersected with {a.x <= b}"""
    out = []; v = lambda p: a[0] * p[0] + a[1] * p[1] - b
    for p, q in zip(P, P[1:] + P[:1]):
        if v(p) <= 0: out.append(p)
        if v(p) * v(q) < 0: t = v(p) / (v(p) - v(q)); out.append((p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])))
    return out
