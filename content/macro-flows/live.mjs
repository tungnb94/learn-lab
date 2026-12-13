// Live forecast questions. Each is settled by a stated rule; numeric rules are settled from FRED by
// tools/macro-data/resolve-live.mjs. Bases are written into the criterion so each question stands on its own.
// Criterion types: level (last value on or before resolveBy), obs (the observation dated `date`), max / min (over opened..resolveBy),
// drawdown (min over the window vs base, in %), change (value at resolveBy vs base, %), obschange (obs `date` vs obs `date2`, %),
// rel (change of series minus change of series b, in % points), manual.
// Context facts as of 2026-12-14; sources listed per question. Never write events after `opened` into a question.
const W = (id, fred, label, unit, extra) => Object.assign({ id, fred, label, unit, freq: "W", from: "2025-01-01" }, extra || {});
const M = (id, fred, label, unit, extra) => Object.assign({ id, fred, label, unit, freq: "M", from: "2024-01-01" }, extra || {});
const FOMC = { label: "Federal Reserve: FOMC statement, 9 December 2026", url: "https://www.federalreserve.gov/monetarypolicy/files/monetary20261209a1.pdf" };
const CAL = { label: "Federal Reserve: 2027 FOMC calendar (revised 12 November 2026)", url: "https://www.federalreserve.gov/newsevents/pressreleases/monetary20261112a.htm" };
const MKT = { label: "Yahoo Finance: markets live, week ending 11 December 2026", url: "https://finance.yahoo.com/markets/live/stock-market-today-dow-sp-500-nasdaq-rise-as-falling-oil-prices-offset-ai-jitters-184710504.html" };
const FRED = id => ({ label: `FRED ${id}`, url: `https://fred.stlouisfed.org/series/${id}` });

export default [
  {
    id: "mf-live-2026w50-fed-march", topic: "Fed", opened: "2026-12-14", resolveBy: "2027-03-19",
    prompt: "Will the Fed raise rates again at or before its 16–17 March 2027 meeting?",
    criterion: { type: "level", series: "DFF", op: ">=", value: 4.30, text: "Effective fed funds rate (FRED DFF) on 19 March 2027, or the last value before it, is 4.30% or higher. Today's target range is 4.00–4.25% (EFFR 4.14%); one more 25bp hike would put EFFR near 4.39%." },
    context: `<p>On 9 December the FOMC raised the target range by 25bp to 4.00–4.25%, its second hike of 2026 (September hike, October hold). The vote was unanimous. The median dot for end-2027 moved up to 4.6% from 4.1% in September, i.e. roughly two more hikes next year. Meetings before the deadline: 26–27 January and 16–17 March.</p>
<p>Data: headline CPI is up about 3.7% on a year earlier (November) and core about 2.9%; unemployment is 4.0% and has been falling; Brent has been near $100 with a war-related premium, while WTI futures fell to about $77 on 11 December on hopes of an end to the Iran war.</p>`,
    priced: ["The 2-year Treasury yield is 4.78% against EFFR 4.14%: the curve prices higher policy rates over the next two years, consistent with two to three hikes (8 of 18 dots show three; a term premium blurs the exact count; futures are not shown here).",
      "The 3-month bill is 22bp above EFFR, more than a fully priced January hike would justify (about 12bp over the bill's life); heavy bill supply is probably part of it, so read it as 'a hike by March is largely priced', not as a clean probability."],
    series: [W("dff", "DFF", "Effective fed funds rate", "%"), W("dgs2", "DGS2", "2-year Treasury yield", "%"), W("dgs3m", "DGS3MO", "3-month Treasury bill", "%"), M("core", "CPILFESL", "Core CPI, % on a year earlier", "%", { transform: "yoy", from: "2024-01-01" })],
    sources: [FOMC, CAL, FRED("DFF"), FRED("DGS2")]
  },
  {
    id: "mf-live-2026w50-spx-dd10", topic: "Equities", opened: "2026-12-14", resolveBy: "2027-01-29",
    prompt: "Will the S&P 500 close at least 10% below its 11 December close at any point before 30 January 2027?",
    criterion: { type: "drawdown", series: "SP500", base: 7066.17, op: "<=", value: -10, text: "Lowest S&P 500 close (FRED SP500) from 14 December 2026 to 29 January 2027 is at or below 6,359.55, i.e. 10% under the 11 December close of 7,066.17." },
    context: `<p>The S&P 500 lost 3.2% in the week to 11 December and is 9.6% below its 6 October record, having briefly closed more than 10% below it on 20 November; the Nasdaq is about 14.5% below its October record. Commentary blamed the Fed's hike and signal of more, and worries about how AI investment is being financed. High-yield spreads widened from about 2.7% three months ago to 3.76%. VIX closed at 23.3 on 11 December after 26.2 the day before.</p>`,
    priced: ["VIX 23.3 implies about 8.5% volatility over the seven weeks to the deadline. Under that (risk-neutral, lognormal) distribution the chance of touching −10% at some point is roughly 18–22% (22% for continuous monitoring, about 18% for daily closes; VIX is a 30-day measure stretched to seven weeks). VIX usually exceeds the volatility that is later realised, so the real-world probability is likely lower, all else equal."],
    series: [W("spx", "SP500", "S&P 500", "index"), W("vix", "VIXCLS", "VIX", "index"), W("hy", "BAMLH0A0HYM2", "US high-yield option-adjusted spread", "%")],
    sources: [MKT, FRED("SP500"), FRED("VIXCLS")]
  },
  {
    id: "mf-live-2026w50-ndx-vs-spx", topic: "Equity style", opened: "2026-12-14", resolveBy: "2027-01-29",
    prompt: "From the 11 December close to 29 January 2027, will the Nasdaq Composite outperform the S&P 500?",
    criterion: { type: "rel", series: "NASDAQCOM", base: 23587.96, b: "SP500", bBase: 7066.17, op: ">", value: 0, text: "Percentage change of the Nasdaq Composite (FRED NASDAQCOM) from 23,587.96 minus that of the S&P 500 from 7,066.17, both at the last close on or before 29 January 2027, is above zero." },
    context: `<p>The Nasdaq is about 14.5% below its October record, against a smaller fall in the S&P 500; commentary points to worries about AI capital spending and its financing, plus higher real yields (10-year TIPS yield 2.80%, up from about 1.9% a year ago). Long-duration growth equities are more sensitive to real rates.</p>`,
    priced: ["Nothing in public prices gives a clean probability for relative performance; treat 50% as the uninformed anchor and argue from there (real yields, earnings revisions, positioning, January seasonality)."],
    series: [W("ndx", "NASDAQCOM", "Nasdaq Composite", "index"), W("spx", "SP500", "S&P 500", "index"), W("tips", "DFII10", "10-year TIPS real yield", "%")],
    sources: [MKT, FRED("NASDAQCOM"), FRED("DFII10")]
  },
  {
    id: "mf-live-2026w50-hy450", topic: "Credit", opened: "2026-12-14", resolveBy: "2027-02-26",
    prompt: "Will US high-yield spreads reach 4.50% at any point by 26 February 2027?",
    criterion: { type: "max", series: "BAMLH0A0HYM2", op: ">=", value: 4.50, text: "The ICE BofA US High Yield option-adjusted spread (FRED BAMLH0A0HYM2) is 4.50% or higher on any day from 14 December 2026 to 26 February 2027." },
    context: `<p>The spread has widened from about 2.7% in September to 3.76% on 10 December, alongside the equity sell-off and a hawkish Fed. Since the late 1990s it has averaged around 5% (ICE BofA history; FRED now shows only the last three years), so it is still tight by long-run standards, but the move has been fast.</p>`,
    priced: ["The spread itself is the price: 3.76% compensates for expected default losses plus a risk premium. Equity volatility (VIX 23) is elevated relative to the spread level."],
    series: [W("hy", "BAMLH0A0HYM2", "US high-yield option-adjusted spread", "%"), W("vix", "VIXCLS", "VIX", "index")],
    sources: [FRED("BAMLH0A0HYM2")]
  },
  {
    id: "mf-live-2026w50-ust10", topic: "Rates", opened: "2026-12-14", resolveBy: "2027-02-26",
    prompt: "Will the 10-year Treasury yield be below 4.75% on 26 February 2027?",
    criterion: { type: "level", series: "DGS10", op: "<", value: 4.75, text: "10-year Treasury constant-maturity yield (FRED DGS10) on 26 February 2027, or the last value before it, is below 4.75%. It was 4.93% on 10 December." },
    context: `<p>The 10-year yield has swung between 4.8% and 5.3% over three months (peak 5.31% on 5 October) and is back where it started, while the Fed hiked twice. Within that, the real yield rose about 20bp (2.60% → 2.80%) and the breakeven fell 27bp (2.36% → 2.09%). Over a year the 10-year is up about 80bp, all of it real. The 2s10s curve is only slightly positive (4.78% vs 4.93%). Data as of 10–11 December.</p>`,
    priced: ["The forward curve embeds a small rise in yields from carry and term premium, so 'below 4.75%' needs a rally of about 18bp from 4.93% against roughly flat forwards."],
    series: [W("dgs10", "DGS10", "10-year Treasury yield", "%"), W("tips", "DFII10", "10-year TIPS real yield", "%"), W("bei", "T10YIE", "10-year breakeven inflation", "%")],
    sources: [FRED("DGS10"), FRED("DFII10"), FRED("T10YIE")]
  },
  {
    id: "mf-live-2026w50-bei", topic: "Inflation", opened: "2026-12-14", resolveBy: "2027-02-26",
    prompt: "Will 10-year breakeven inflation be 2.20% or higher on 26 February 2027?",
    criterion: { type: "level", series: "T10YIE", op: ">=", value: 2.20, text: "10-year breakeven inflation (FRED T10YIE) on 26 February 2027, or the last value before it, is at least 2.20%. It was 2.09% on 11 December." },
    context: `<p>Breakevens have fallen 27bp in three months even though headline CPI inflation is about 3.7%. Two forces: oil (a war premium that markets now expect to fade, WTI futures down to about $77) and a Fed that is hiking, which lowers long-run inflation compensation if it is believed.</p>`,
    priced: ["2.09% is the market's average CPI inflation expectation for ten years plus an inflation risk premium, minus a liquidity discount on TIPS."],
    series: [W("bei", "T10YIE", "10-year breakeven inflation", "%"), W("wti", "DCOILWTICO", "WTI crude oil, spot", "$/bbl"), M("cpi", "CPIAUCSL", "Headline CPI, % on a year earlier", "%", { transform: "yoy" })],
    sources: [FRED("T10YIE"), FRED("DCOILWTICO"), MKT]
  },
  {
    id: "mf-live-2026w50-wti72", topic: "Oil", opened: "2026-12-14", resolveBy: "2027-01-29",
    prompt: "Will WTI crude be at or below $72 a barrel on 29 January 2027?",
    criterion: { type: "level", series: "DCOILWTICO", op: "<=", value: 72, text: "WTI spot price (FRED DCOILWTICO) on 29 January 2027, or the last value before it, is $72.00 or less." },
    context: `<p>WTI futures fell nearly 6% to about $77 on 11 December, the lowest since August, on hopes of an end to the Iran war and forecasts of a supply surplus through 2027. The spot series on FRED was $84 on 8 December, and Brent spot about $101, an unusually wide gap that reflects disruption in Middle East supply.</p>`,
    priced: ["WTI futures traded near $77 for the front month on 11 December. On 29 January the front contract will be March, which in a backwardated wartime curve trades below January, so $72 is less than 7% below the relevant anchor. FRED's spot series lags several days (last $84.21 on 8 December). Oil-option volatility is high during the war, so a 7% move in seven weeks is well within one standard deviation."],
    series: [W("wti", "DCOILWTICO", "WTI crude oil, spot", "$/bbl"), W("brent", "DCOILBRENTEU", "Brent crude oil, spot", "$/bbl")],
    sources: [MKT, { label: "TradingKey: oil prices tumble over 5% (December 2026)", url: "https://www.tradingkey.com/analysis/commodities/oil/262345903-oil-wti-brent-cvx-xom-cop-oxy-iea-tradingkey" }, FRED("DCOILWTICO")]
  },
  {
    id: "mf-live-2026w50-unrate", topic: "Labour", opened: "2026-12-14", resolveBy: "2027-01-15",
    prompt: "Will the December 2026 US unemployment rate be 4.1% or higher?",
    criterion: { type: "obs", series: "UNRATE", date: "2026-12-01", op: ">=", value: 4.1, text: "The unemployment rate for December 2026 (FRED UNRATE, observation dated 2026-12-01) is 4.1% or higher, as shown on FRED when settled (settle soon after the January release, before February's seasonal revisions). November was 4.0%." },
    context: `<p>Unemployment has fallen from 4.5% a year ago to 4.0%; initial jobless claims are low (about 193k). Payroll growth has been slow, which with falling unemployment suggests slower labour-force growth. A 0.1pp move is within monthly noise (the survey's error is about ±0.2pp); a rise of 0.2pp or more happened in about 13% of months in 1990–2019.</p>`,
    priced: ["The Fed's hike and its projections assume a tight labour market; a rise would challenge the case for more hikes and would likely move 2-year yields down."],
    series: [M("ur", "UNRATE", "Unemployment rate", "%"), W("claims", "ICSA", "Initial jobless claims", "thousands", { scale: 0.001, digits: 0 })],
    sources: [FRED("UNRATE"), FRED("ICSA")]
  },
  {
    id: "mf-live-2026w50-core-mom", topic: "Inflation", opened: "2026-12-14", resolveBy: "2027-01-22",
    prompt: "Will December 2026 core CPI rise by 0.3% or more on the month?",
    criterion: { type: "obschange", series: "CPILFESL", date: "2026-12-01", date2: "2026-11-01", op: ">=", value: 0.295, text: "Seasonally adjusted core CPI (FRED CPILFESL) for December 2026 is at least 0.295% above November (rounds to 0.3% or more), as shown on FRED when settled (settle soon after the January release, before February's seasonal revisions). November's rise was about 0.24%." },
    context: `<p>Core CPI rose about 0.24% in November; over the last three months it averaged about 0.29% a month, near a 3.5% annual pace, above the 2.9% year-on-year rate. The Fed's hikes are aimed at this persistence. Energy pass-through from $100 oil into core (airfares, transport) works with a lag.</p>`,
    priced: ["A 0.3% print is close to the recent three-month average, so the question sits near the middle of the distribution; the market reaction is asymmetric because the Fed has signalled more hikes."],
    series: [M("core", "CPILFESL", "Core CPI, % on a year earlier", "%", { transform: "yoy" }), M("cpi", "CPIAUCSL", "Headline CPI, % on a year earlier", "%", { transform: "yoy" })],
    sources: [FRED("CPILFESL"), FOMC]
  },
  {
    id: "mf-live-2026w50-reserves", topic: "Liquidity", opened: "2026-12-14", resolveBy: "2027-03-31",
    prompt: "Will bank reserves at the Fed fall below $2.85 trillion in any week through March 2027?",
    criterion: { type: "min", series: "WRESBAL", op: "<", value: 2850000, text: "Reserve balances with Federal Reserve Banks (FRED WRESBAL, weekly, $ millions) are below 2,850,000 in any week from 14 December 2026 to 31 March 2027. The 9 December value was 2,992,000." },
    context: `<p>Reserves are about $2.99tn. The Fed's balance sheet ($6.74tn) has grown about $200bn over the year; overnight reverse repo has run near zero, so it no longer cushions drains. The main swing factor is the Treasury General Account ($868bn on 9 December): tax receipts in January and March and any change in bill issuance move reserves one for one in the other direction.</p>`,
    priced: ["Repo rates relative to the Fed's interest on reserves (SOFR 4.15% vs IORB 4.15% from 10 December) show how scarce reserves feel; a SOFR persistently above IORB is the warning sign."],
    series: [W("res", "WRESBAL", "Reserve balances", "$bn", { scale: 0.001, digits: 0 }), W("tga", "WTREGEN", "Treasury General Account", "$bn", { scale: 0.001, digits: 0 }), W("walcl", "WALCL", "Fed total assets", "$bn", { scale: 0.001, digits: 0 }), W("rrp", "RRPONTSYD", "Overnight reverse repo", "$bn")],
    sources: [FRED("WRESBAL"), FRED("WTREGEN"), FRED("WALCL"), FOMC]
  },
  {
    id: "mf-live-2026w50-vnd", topic: "Vietnam FX", opened: "2026-12-14", resolveBy: "2027-02-26",
    prompt: "Will the SBV central rate be 25,900 VND per dollar or higher on 26 February 2027?",
    criterion: { type: "manual", text: "The State Bank of Vietnam's published central rate (tỷ giá trung tâm) for 26 February 2027 (or the last business day before it) is 25,900 or higher. It was 25,689 on 11 December 2026. Settle by hand from the SBV site or a news report." },
    context: `<p>The central rate has moved in a narrow band of about 25,689–25,700 in December while bank selling rates rose (about 26,250–26,490 in early December) on a strong dollar and seasonal year-end FX demand. The trading band is ±5% around the central rate. The Fed's December hike and signal of more widen the USD–VND rate gap.</p>`,
    priced: ["Bank selling rates already sit about 2–3% above the central rate, which tells you where the market clears; Tet (early February 2027) usually brings remittance inflows that ease pressure."],
    series: [W("usd", "DTWEXBGS", "Broad US dollar index", "index")],
    sources: [{ label: "VOV: central rate 25,689 VND/USD (12 December 2026)", url: "http://vov.vn/thi-truong/ty-gia-usd-hom-nay-1212-ty-gia-trung-tam-25689-vnd-dongusd-post1357695.vov" }, { label: "Báo Đấu thầu: Tỷ giá USD/VND trước sức ép cuối năm", url: "https://baodauthau.vn/ty-gia-usdvnd-truoc-suc-ep-cuoi-nam-post215276.html" }, { label: "State Bank of Vietnam", url: "https://www.sbv.gov.vn/" }]
  },
  {
    id: "mf-live-2026w50-vnindex", topic: "Vietnam equities", opened: "2026-12-14", resolveBy: "2027-02-26",
    prompt: "Will the VN-Index close at 1,700 or higher on 26 February 2027?",
    criterion: { type: "manual", text: "VN-Index closing level on 26 February 2027 (or the last trading day before it) is at least 1,700, against about 1,665 in early December (news reports; check the close of 11 December when you commit). Settle by hand from HOSE or a news report." },
    context: `<p>Reports put the VN-Index around 1,660–1,670 in early December after heavy foreign net selling. Drivers to weigh: the Fed's hikes and a strong dollar (pressure on the dong and on foreign flows), domestic credit growth and SBV liquidity at year-end, and the Tet holiday in early February, when trading stops for several days.</p>`,
    priced: ["No liquid options on the VN-Index; use its realised volatility (historically about 15–25% a year) to judge how far 1,700 is: from about 1,665, roughly a 2% rise over ten weeks; at 20% volatility that is about a 40% chance before any view."],
    series: [W("usd", "DTWEXBGS", "Broad US dollar index", "index"), W("dff", "DFF", "Effective fed funds rate", "%")],
    sources: [{ label: "Vietstock: tuần 07–11/12, USD-Index tăng sau cuộc họp Fed", url: "https://vietstock.vn/2026/12/tuan-07-1112-usd-index-tang-vot-sau-cuoc-hop-fed-usd-tu-do-di-xuong-757-1522945.htm" }, { label: "HOSE", url: "https://www.hsx.vn/" }]
  }
];
