"""Download public FRED series as CSV into local/macro-data/ (git-ignored cache).

    python tools/macro-data/fetch.py DGS10 SP500 VIXCLS        # fetch if missing or older than a day
    python tools/macro-data/fetch.py --force DGS10              # always refetch
    python tools/macro-data/fetch.py --vintage 2018-04-30 GDPC1 # ALFRED real-time vintage (as published on that date)

Uses the public fredgraph.csv download (no API key). Only public data; nothing about the user is sent.
"""
import os, sys, time, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CACHE = os.path.join(ROOT, "local", "macro-data")
UA = {"User-Agent": "study-lab-macro-fetch/1.0"}


def path_for(sid, vintage=None):
    return os.path.join(CACHE, f"{sid}@{vintage}.csv" if vintage else f"{sid}.csv")


def fetch(sid, force=False, vintage=None):
    os.makedirs(CACHE, exist_ok=True)
    p = path_for(sid, vintage)
    if not force and os.path.exists(p) and (vintage or time.time() - os.path.getmtime(p) < 86400):
        return p
    base = "https://alfred.stlouisfed.org/graph/fredgraph.csv" if vintage else "https://fred.stlouisfed.org/graph/fredgraph.csv"
    url = f"{base}?id={sid}" + (f"&vintage_date={vintage}" if vintage else "")
    for attempt in range(3):
        try:
            body = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read().decode("utf-8")
            break
        except Exception as e:  # network hiccup: retry
            if attempt == 2:
                raise SystemExit(f"{sid}: {e}")
            time.sleep(2 + 3 * attempt)
    lines = body.strip().splitlines()
    if len(lines) < 2 or "," not in lines[0]:
        raise SystemExit(f"{sid}: unexpected response")
    with open(p, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")
    return p


if __name__ == "__main__":
    args, force, vintage = sys.argv[1:], False, None
    if "--force" in args:
        force = True; args.remove("--force")
    if "--vintage" in args:
        i = args.index("--vintage"); vintage = args[i + 1]; del args[i:i + 2]
    if not args:
        print(__doc__); sys.exit(1)
    bad = 0
    for s in args:
        try:
            p = fetch(s, force, vintage)
        except SystemExit as e:
            print(f"{s:24s} FAILED  {e}"); bad += 1; continue
        with open(p, encoding="utf-8") as f:
            rows = f.read().strip().splitlines()
        print(f"{s:24s} {len(rows) - 1:6d} rows  {rows[1].split(',')[0]} .. {rows[-1]}")
    sys.exit(1 if bad else 0)
