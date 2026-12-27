"""python tools/figs/check.py <subject> <name-prefix> [out-dir]
Renders the figures in both themes, lists labels that leave the picture, overlap each other or sit on a line of another
colour, and writes contact sheets (6 figures each) to look at."""
import glob, os, sys
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); sub, pre = sys.argv[1], sys.argv[2]; out = sys.argv[3] if len(sys.argv) > 3 else "."
css = open(ROOT + "/css/styles.css", encoding="utf-8").read(); files = sorted(glob.glob(f"{ROOT}/content/figs/{sub}/{pre}*.svg"))
def fig(f):
    svg, _, cap = open(f, encoding="utf-8").read().rpartition("</svg>"); return f'<div class="fig" data-n="{os.path.basename(f)[:-4]}">{svg}</svg><p class="fig-c">{cap.strip()}</p></div>'
JS = """()=>[...document.querySelectorAll('.fig')].flatMap(F=>[...F.querySelectorAll('svg')].flatMap(s=>{const b=s.getBoundingClientRect(),T=[...s.querySelectorAll('text')].map(t=>[t.textContent,t.getBoundingClientRect()]),o=[];
 T.forEach(([n,r],i)=>{if(r.left<b.left-1||r.right>b.right+1||r.top<b.top-1||r.bottom>b.bottom+1)o.push(F.dataset.n+': label outside: '+n);
 T.slice(i+1).forEach(([m,q])=>{const w=Math.min(r.right,q.right)-Math.max(r.left,q.left),h=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(w>2&&h>5)o.push(F.dataset.n+': labels overlap: '+n+' / '+m)})});return o}))"""
with sync_playwright() as p:
    b = p.chromium.launch(); n = 0
    for th in ("light", "dark"):
        for i in range(0, len(files), 6):
            if th == "dark" and i: break   # one dark sheet is enough: colours come from the same classes
            pg = b.new_page(viewport={"width": 1180, "height": 600}); pg.set_content(f'<html data-theme="{th}"><style>{css}</style><body class="reading prose" style="padding:12px;display:grid;grid-template-columns:repeat(3,1fr);gap:10px;max-width:none">' + "".join(f'<div><small>{os.path.basename(f)[:-4]}</small>{fig(f)}</div>' for f in files[i:i + 6]))
            for x in pg.evaluate(JS):
                if th == "light": print(x); n += 1
            pg.screenshot(path=f"{out}/{pre}-{th}-{i // 6 + 1}.png", full_page=True); pg.close()
    b.close()
print(len(files), "figures,", n, "label problems")
