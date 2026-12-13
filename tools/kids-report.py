#!/usr/bin/env python3
"""Learner report for the kids balance game ("Cân thăng bằng").  Schema: kids/LOGGING.md.

Reads the events the helper saved (events-*.jsonl in the helper's private folder) and/or files exported from the
parent corner (can-thang-bang-<date>.json), and prints: sessions per day and minutes; per problem type and week the
first-try rate, median time and hint rate; the most common wrong answers; tool use; abandon rate; exam scores.

    python tools/kids-report.py                       # the helper folder: %LOCALAPPDATA%/learn-lab-ask/kids
    python tools/kids-report.py export.json more/     # exported files, folders of .jsonl, or single .jsonl files
    python tools/kids-report.py --csv problems.csv    # also write one row per problem (for pandas / a spreadsheet)

Standard library only. If pandas is installed, a weekly first-try pivot table is printed as well.
"""
import argparse, collections, csv, datetime as dt, glob, json, os, statistics, sys

def default_dir():
    base = os.environ.get("LOCALAPPDATA") or os.environ.get("HOME") or "."
    return os.path.join(base, "learn-lab-ask", "kids")

def load(paths):
    evs, seen = [], set()
    files = []
    for p in paths:
        if os.path.isdir(p):
            files += sorted(glob.glob(os.path.join(p, "events-*.jsonl"))) + sorted(glob.glob(os.path.join(p, "can-thang-bang-*.json")))
        elif os.path.isfile(p):
            files.append(p)
        else:
            print("Not found:", p, file=sys.stderr)
    for f in files:
        with open(f, encoding="utf-8") as fh:
            if f.endswith(".jsonl"):
                rows = []
                for line in fh:
                    line = line.strip()
                    if not line:
                        continue
                    try:
                        rows.append(json.loads(line))
                    except ValueError:
                        pass                       # a torn last line
            else:
                d = json.load(fh)
                rows = d["events"] if isinstance(d, dict) else d
        for e in rows:
            if isinstance(e, dict) and e.get("id") and e["id"] not in seen:
                seen.add(e["id"]); evs.append(e)
    evs.sort(key=lambda e: e.get("t", 0))
    return evs, files

def local(t):
    return dt.datetime.fromtimestamp(t / 1000)

def week(t):
    y, w, _ = local(t).isocalendar()
    return f"{y}-W{w:02d}"

def pct(a, b):
    return f"{100 * a / b:5.0f}%" if b else "    –"

def med(xs):
    return f"{statistics.median(xs) / 1000:6.1f}s" if xs else "      –"

def table(rows, head):
    if not rows:
        print("  (none)"); return
    w = [max(len(str(x)) for x in col) for col in zip(head, *rows)]
    print("  " + "  ".join(str(h).ljust(n) for h, n in zip(head, w)))
    for r in rows:
        print("  " + "  ".join(str(x).ljust(n) for x, n in zip(r, w)))

def fmt_answer(v):
    if isinstance(v, list):
        return "[" + ",".join(map(str, v)) + "]"
    return str(v)

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("paths", nargs="*", help="folders, .jsonl files or exported .json files (default: the helper folder)")
    ap.add_argument("--csv", help="write one row per problem to this CSV file")
    args = ap.parse_args()
    paths = args.paths or [default_dir()]
    evs, files = load(paths)
    if not evs:
        print("No events found in:", ", ".join(paths)); return 1
    by = collections.defaultdict(list)
    for e in evs:
        by[e.get("ev")].append(e)
    print(f"Kids learner report — {len(evs)} events from {len(files)} file(s), {local(evs[0]['t']):%Y-%m-%d} to {local(evs[-1]['t']):%Y-%m-%d}")

    # ---- sessions per day and minutes (visible time; falls back to first..last event) ----
    sess = collections.defaultdict(lambda: {"t0": None, "t1": 0, "vis": 0, "problems": 0})
    for e in evs:
        s = sess[e.get("sid")]
        s["t0"] = e["t"] if s["t0"] is None else min(s["t0"], e["t"])
        s["t1"] = max(s["t1"], e["t"])
        if e.get("ev") in ("visibility_hidden", "session_end", "visibility_visible"):
            s["vis"] = max(s["vis"], e.get("vis_ms") or 0)
        if e.get("ev") == "problem":
            s["problems"] += 1
    days = collections.defaultdict(lambda: [0, 0.0, 0])
    for s in sess.values():
        d = days[local(s["t0"]).strftime("%Y-%m-%d %a")]
        d[0] += 1; d[1] += (s["vis"] or (s["t1"] - s["t0"])) / 60000; d[2] += s["problems"]
    print("\nSessions per day")
    table([(k, v[0], f"{v[1]:.1f}", v[2]) for k, v in sorted(days.items())], ("day", "sessions", "minutes", "problems"))

    probs = by["problem"]
    play = [p for p in probs if p.get("mode") == "play"]

    # ---- per type and week ----
    print("\nPractice by problem type and week (rounds that were solved or abandoned)")
    g = collections.defaultdict(list)
    for p in play:
        g[(p.get("type"), week(p["t"]))].append(p)
    rows = []
    for (ty, wk), ps in sorted(g.items()):
        solved = [p for p in ps if p.get("outcome") == "solved"]
        rows.append((ty, wk, len(ps), pct(sum(1 for p in solved if p.get("first_try")), len(solved)), med([p.get("ms", 0) for p in solved]),
                     pct(sum(1 for p in ps if (p.get("hints") or 0) > 0), len(ps)), pct(sum(1 for p in ps if p.get("outcome") == "abandoned"), len(ps)),
                     med([p["first_ms"] for p in ps if isinstance(p.get("first_ms"), (int, float))])))
    table(rows, ("type", "week", "rounds", "first-try", "median time", "used hints", "abandoned", "time to 1st act"))

    # ---- most common wrong answers ----
    print("\nMost common wrong answers per type (answer given → times; for number pads also the offset from the right answer)")
    wrong = collections.defaultdict(collections.Counter); off = collections.defaultdict(collections.Counter)
    for p in probs:
        ans = (p.get("sum") or {}).get("ans")
        for x in p.get("acts", []):
            if x.get("a") == "ans" and x.get("ok") is False and not x.get("empty"):
                wrong[p.get("type")][fmt_answer(x.get("v"))] += 1
                if isinstance(x.get("v"), (int, float)) and isinstance(ans, (int, float)):
                    d = x["v"] - ans; off[p.get("type")][f"{d:+d}"] += 1
        if p.get("mode") == "exam" and p.get("correct") is False and p.get("chosen"):
            wrong[p.get("type")]["exam option " + fmt_answer(p["chosen"])] += 1
    rows = [(ty, ", ".join(f"{k}×{n}" for k, n in c.most_common(4)), ", ".join(f"{k}×{n}" for k, n in off[ty].most_common(3)) or "–") for ty, c in sorted(wrong.items())]
    table(rows, ("type", "wrong answers", "offset"))

    # ---- tools, hints, demos ----
    print("\nTool and help use (play mode): count of actions")
    tools = collections.defaultdict(collections.Counter)
    for p in play:
        for x in p.get("acts", []):
            a = x.get("a")
            k = {"tool": f"chip:{x.get('tool')}", "sub": "Đổi ok" if x.get("ok") else f"Đổi err:{x.get('err')}", "cancel": "Bỏ cặp ok" if x.get("ok") else "Bỏ cặp sai cặp",
                 "hint": f"hint{x.get('rung')}:{x.get('via')}", "try": "Thử", "demo": "demo", "speak": "nghe lại", "read": "nghe cân", "drag": "kéo", "drag_cancel": "kéo hủy"}.get(a)
            if k:
                tools[p.get("type")][k] += 1
    table([(ty, len([p for p in play if p.get("type") == ty]), ", ".join(f"{k} {n}" for k, n in sorted(c.items()))) for ty, c in sorted(tools.items())], ("type", "rounds", "actions"))

    # ---- abandon rate ----
    print("\nAbandon rate (play rounds left before solving)")
    ab = collections.defaultdict(lambda: [0, 0])
    for p in play:
        ab[p.get("type")][0] += 1; ab[p.get("type")][1] += p.get("outcome") == "abandoned"
    table([(ty, n, k, pct(k, n)) for ty, (n, k) in sorted(ab.items())], ("type", "rounds", "abandoned", "rate"))

    # ---- levels ----
    if by["level_end"]:
        print("\nLevels finished")
        table([(f"{local(e['t']):%Y-%m-%d %H:%M}", e.get("level"), "★" * (e.get("stars") or 0), f"{e.get('first')}/{e.get('rounds')}", e.get("hints"), f"{(e.get('ms') or 0) / 60000:.1f}") for e in by["level_end"]],
              ("when", "level", "stars", "first-try", "hints", "minutes"))

    # ---- exams ----
    print("\nExam score trend")
    ex = by["exam_end"]
    table([(f"{local(e['t']):%Y-%m-%d %H:%M}", f"{e.get('score')}/{e.get('n')}", f"{(e.get('ms') or 0) / 60000:.1f}",
            " ".join(("✔" if it.get("correct") else "✘") + it.get("type", "?") for it in e.get("items", []))) for e in ex], ("when", "score", "minutes", "questions"))
    if ex:
        per = collections.defaultdict(lambda: [0, 0, []])
        for e in ex:
            for it in e.get("items", []):
                r = per[it.get("type")]; r[0] += 1; r[1] += bool(it.get("correct"))
                if isinstance(it.get("ms"), (int, float)): r[2].append(it["ms"])
        print("\nExam questions by type")
        table([(ty, n, pct(k, n), med(ms)) for ty, (n, k, ms) in sorted(per.items())], ("type", "questions", "correct", "median time"))

    # ---- CSV / pandas ----
    cols = ["t", "date", "week", "sid", "mode", "type", "level", "world", "round", "d", "outcome", "first_try", "correct", "wrongs", "hints", "hint_btn", "max_rung", "demo", "ms", "first_ms", "n_acts", "seed"]
    flat = [{"t": p["t"], "date": f"{local(p['t']):%Y-%m-%d}", "week": week(p["t"]), "n_acts": len(p.get("acts", [])), "seed": (p.get("gen") or {}).get("seed"),
             **{k: p.get(k) for k in cols if k not in ("t", "date", "week", "n_acts", "seed")}} for p in probs]
    if args.csv:
        with open(args.csv, "w", newline="", encoding="utf-8") as fh:
            w = csv.DictWriter(fh, fieldnames=cols); w.writeheader(); w.writerows(flat)
        print(f"\nWrote {len(flat)} rows to {args.csv}")
    try:
        import pandas as pd
        df = pd.DataFrame([r for r in flat if r["mode"] == "play" and r["outcome"] == "solved"])
        if len(df):
            print("\n(pandas) first-try rate by type and week")
            print(df.pivot_table(index="type", columns="week", values="first_try", aggfunc="mean").round(2).to_string())
    except ImportError:
        pass
    return 0

if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    sys.exit(main())
