"""Download public Vietnam series into local/macro-data/ (git-ignored cache), as date,value CSVs the builder reads.

    python tools/macro-data/fetch-vn.py            # fetch what is missing
    python tools/macro-data/fetch-vn.py --force    # refetch everything

Ids written (use them in a case's `fred:` field; the builder treats any cached CSV the same way):
    VN_INDEX            VN-Index daily close (HOSE, via the SSI iBoard public chart API)
    VN_HOSE_VALUE       HOSE order-matched traded value per day, VND bn (CafeF public history)
    VN_FOREIGN_NET      Foreign investors' net buy value on HOSE per day, VND bn, block deals included (CafeF)
    VN_USDVND           USD/VND market quote, daily (Yahoo Finance VND=X)
    VN_IFS_<code>       IMF International Financial Statistics, monthly, Viet Nam (via DBnomics), e.g. VN_IFS_PCPI_PC_CP_A_PT
Only public data; nothing about the user is sent.
"""
import datetime, json, os, sys, time, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CACHE = os.path.join(ROOT, "local", "macro-data")
UA = {"User-Agent": "Mozilla/5.0 (study-lab-macro-fetch)", "Accept": "application/json"}
START, END = 2009, 2023
IFS = ["PCPI_PC_CP_A_PT", "ENDA_XDC_USD_RATE", "ENDE_XDC_USD_RATE", "FPOLM_PA", "FIDR_PA", "FILR_PA", "FPE_EOP_IX",
       "RAXG_USD", "TXG_FOB_USD", "TMG_CIF_USD", "32D___XDC", "35L___XDC"]


def get(url):
    for attempt in range(3):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read().decode("utf-8", "replace")
        except Exception as e:
            if attempt == 2:
                raise
            time.sleep(2 + 3 * attempt)


def save(sid, rows):
    rows = sorted({d: v for d, v in rows if v is not None}.items())
    if not rows:
        raise SystemExit(f"{sid}: no rows")
    os.makedirs(CACHE, exist_ok=True)
    with open(os.path.join(CACHE, sid + ".csv"), "w", encoding="utf-8", newline="\n") as f:
        f.write("date,value\n" + "\n".join(f"{d},{v}" for d, v in rows) + "\n")
    print(f"{sid:28s} {len(rows):6d} rows  {rows[0][0]} .. {rows[-1][0]},{rows[-1][1]}")


def ts(y, m=1, d=1):
    return int(datetime.datetime(y, m, d, tzinfo=datetime.timezone.utc).timestamp())


def day(t):
    return datetime.datetime.fromtimestamp(t, datetime.timezone.utc).strftime("%Y-%m-%d")


def vnindex():
    rows = []
    for y in range(START, END + 1):
        j = json.loads(get(f"https://iboard-api.ssi.com.vn/statistics/charts/history?resolution=1D&symbol=VNINDEX&from={ts(y)}&to={ts(y, 12, 31) + 86399}"))["data"]
        rows += [(day(t), float(c)) for t, c in zip(j.get("t") or [], j.get("c") or [])]
    save("VN_INDEX", rows)


def cafef(kind):
    out = []
    for y in range(START, END + 1):
        page = 1
        while True:
            j = json.loads(get(f"https://cafef.vn/du-lieu/Ajax/PageNew/DataHistory/{kind}.ashx?Symbol=VNINDEX&StartDate=01/01/{y}&EndDate=12/31/{y}&PageIndex={page}&PageSize=20"))
            data = (j.get("Data") or {}).get("Data") or []
            out += data
            if len(data) < 20:
                break
            page += 1
    return out


def iso(s):
    d, m, y = s.split("/")
    return f"{y}-{m}-{d}"


def hose_value():
    save("VN_HOSE_VALUE", [(iso(r["Ngay"]), round(float(r["GiaTriKhopLenh"]), 2)) for r in cafef("PriceHistory") if r.get("GiaTriKhopLenh")])


def foreign():
    save("VN_FOREIGN_NET", [(iso(r["Ngay"]), round(float(r["GTDGRong"]) / 1e9, 2)) for r in cafef("GDKhoiNgoai")])


def usdvnd():
    rows = []
    for y in range(START, END + 1, 2):
        r = json.loads(get(f"https://query1.finance.yahoo.com/v8/finance/chart/VND=X?period1={ts(y)}&period2={ts(y + 2)}&interval=1d"))["chart"]["result"][0]
        rows += [(day(t), round(c, 1)) for t, c in zip(r.get("timestamp") or [], r["indicators"]["quote"][0].get("close") or []) if c]
    save("VN_USDVND", rows)


def ifs(code):
    s = json.loads(get(f"https://api.db.nomics.world/v22/series/IMF/IFS/M.VN.{code}?observations=1"))["series"]["docs"][0]
    save("VN_IFS_" + code, [(p + "-01", float(v)) for p, v in zip(s["period"], s["value"]) if v not in ("NA", None)])


if __name__ == "__main__":
    force = "--force" in sys.argv
    jobs = [("VN_INDEX", vnindex), ("VN_HOSE_VALUE", hose_value), ("VN_FOREIGN_NET", foreign), ("VN_USDVND", usdvnd)] + [("VN_IFS_" + c, (lambda c=c: ifs(c))) for c in IFS]
    only = [a for a in sys.argv[1:] if not a.startswith("--")]
    bad = 0
    for sid, fn in jobs:
        if only and sid not in only:
            continue
        if not force and os.path.exists(os.path.join(CACHE, sid + ".csv")):
            continue
        try:
            fn()
        except BaseException as e:
            print(f"{sid:28s} FAILED  {e}"); bad += 1
    sys.exit(1 if bad else 0)
