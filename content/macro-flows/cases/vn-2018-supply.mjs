// Dated case: Vietnam, end of March 2018. A record high, a queue of new listings, and a turning dollar.
// Data: HOSE prices and flows (SSI, CafeF), IMF IFS (via DBnomics), Yahoo Finance, FRED. Fetch: python tools/macro-data/fetch-vn.py
const IFS = "IMF International Financial Statistics (via DBnomics); values as later revised";
const HOSE = "Ho Chi Minh Stock Exchange data (via SSI iBoard and CafeF)";
export default {
  id: "mf-case-vn-2018-supply",
  mode: "dated",
  module: "mf-vietnam",
  asOf: "2018-03-31",
  from: "2016-01-01",
  horizon: "6 months (to 28 September 2018)",
  minutes: 50,
  tags: ["Vietnam", "equity supply", "IPO wave", "margin", "foreign flows", "USD cycle"],
  title: "Case V2 · Vietnam at a record high, with a queue of new listings",
  role: `<p>You run a long-only Vietnam equity book measured against the VN-Index. You are fully invested and overweight the large caps that led the rally. You may hold up to 20% cash and may sell VN30 index futures against up to 20% of the book. Your investors can redeem monthly.</p>`,
  brief: `<p>It is Saturday 31 March 2018. The charts stop at what a careful reader could see today: prices and trading to Friday's close, consumer prices to March, reserves and credit two months earlier. Macro series are today's revised values, not the first prints.</p>
<p>What you know in words:</p>
<ul>
<li><b>The market.</b> The VN-Index closed on Friday at 1,174.46, a record. It first closed above its 2007 peak of 1,170.67 on 22 March. It rose 48% in 2017 and another 19% this quarter. A small number of large caps did most of the lifting.</li>
<li><b>The economy.</b> First-quarter GDP grew 7.4% on a year earlier, the best first quarter in ten years. Inflation is 2.7%. Credit grew about 18% in 2017 and the central bank's target for 2018 is about 17%. Reserves are at a record.</li>
<li><b>Supply of shares.</b> Since November the market has taken a string of large deals: a mall operator's IPO, the sale of a majority of the state brewer to a foreign buyer for about $4.8bn, a bank's pre-listing share sale, and in January the IPOs of three state energy companies. More is queued: a large private bank that sold a stake to a foreign private-equity fund this month is preparing to list, and in February the country's biggest developer said it would list its housing arm. Neither deal's size is public yet; both companies are among the largest unlisted businesses in the country.</li>
<li><b>Leverage.</b> Brokers' margin loan books are at a record according to their own filings. No official total is published.</li>
<li><b>Abroad.</b> On 21 March the US central bank raised its rate to 1.50–1.75%. On 22 March the US announced tariffs on up to $60bn of imports from China. Global equities fell about 10% in early February and have not regained their January highs; the VN-Index fell 9% in that week and then went on to new highs.</li>
</ul>`,
  series: [
    { id: "vni", group: "Markets", fred: "VN_INDEX", freq: "W", label: "VN-Index (weekly close)", unit: "index", source: HOSE },
    { id: "val", group: "Markets", fred: "VN_HOSE_VALUE", label: "HOSE order-matched value traded, daily average", unit: "VND bn", digits: 0, source: HOSE },
    { id: "fnet", group: "Markets", fred: "VN_FOREIGN_NET", agg: "sum", label: "Foreign investors' net buying on HOSE, per month (block deals included)", unit: "VND bn", digits: 0, source: HOSE },
    { id: "fx", group: "Markets", fred: "VN_IFS_ENDE_XDC_USD_RATE", digits: 0, label: "SBV reference rate, dong per US dollar, end of month (up = weaker dong)", unit: "VND", source: IFS, note: "Banks may quote within ±3% of this rate. The market rate sits about 1.5% above it." },
    { id: "cpi", group: "Macro", fred: "VN_IFS_PCPI_PC_CP_A_PT", digits: 1, label: "Consumer prices, % change on a year earlier", unit: "%", source: IFS },
    { id: "cred", group: "Macro", fred: "VN_IFS_32D___XDC", transform: "yoy", lag: 2, digits: 1, label: "Bank credit to the private sector, % change on a year earlier", unit: "%", source: IFS },
    { id: "res", group: "Macro", fred: "VN_IFS_RAXG_USD", lag: 2, scale: 0.001, digits: 1, label: "FX reserves excluding gold", unit: "$bn", source: IFS },
    { id: "tb", group: "Macro", fred: ["VN_IFS_TXG_FOB_USD", "VN_IFS_TMG_CIF_USD"], combine: "a-b", transform: "sum12", scale: 0.001, digits: 1, label: "Goods trade balance, 12-month sum", unit: "$bn", source: IFS },
    { id: "us10", group: "Global", fred: "DGS10", label: "US 10-year Treasury yield (monthly average)", unit: "%", source: "FRED DGS10" },
    { id: "usd", group: "Global", fred: "DTWEXBGS", transform: "index", label: "Broad trade-weighted US dollar (up = stronger dollar)", unit: "index", source: "FRED DTWEXBGS" },
    { id: "vix", group: "Global", fred: "VIXCLS", digits: 1, label: "VIX (monthly average)", unit: "index", source: "FRED VIXCLS" }
  ],
  priced: [
    "Valuation: the index trades at about 21 times trailing earnings, an earnings yield under 5%. A 12-month deposit at a large bank pays about 6.5–7%.",
    "Sell-side: local brokers' published year-end targets are mostly between 1,200 and 1,300.",
    "US rates: futures price about two more 25bp rises in 2018, and the central bank's own projections show the same.",
    "Currency: the dong has moved less than 1% against the dollar in a year. Nobody is paying for protection against it."
  ],
  news: [
    { when: "Nov 2017 – Jan 2018", html: "Large deals absorbed: a mall operator's IPO (about $0.7bn), the brewer stake sale (about $4.8bn, bought by a foreign strategic investor), a bank's pre-listing share sale (about $0.3bn), and three state energy IPOs in January (about $0.7bn together)." },
    { when: "5–9 Feb", html: "Global volatility shock. The VN-Index fell from 1,105 to 1,004 in a week, then recovered all of it within three weeks." },
    { when: "21 Mar", html: "The US central bank raises its policy rate to 1.50–1.75%." },
    { when: "22 Mar", html: "The US announces tariffs on up to $60bn of Chinese imports; China announces retaliation." },
    { when: "February – March", html: "The largest developer says it will list its housing arm. A foreign private-equity fund buys a $370m stake in a large private bank that is preparing to list." }
  ],
  missing: [
    "Total margin debt, which accounts hold it, and in which stocks it is concentrated.",
    "How foreign buying splits between negotiated block deals in new listings and ordinary trades on the order book.",
    "The dated calendar of new supply for the next two quarters, including lock-up expiries from last year's listings.",
    "First-quarter earnings (most companies report in the second half of April).",
    "Whether index providers will move Vietnam toward emerging-market status this year.",
    "How far the US dollar and US yields go from here."
  ],
  voi: { prompt: "From the list of what you do not have, pick the ONE item you would pay most to see. For two or three values it could plausibly take, write how each would move your probabilities and your position." },
  predictions: [
    { id: "dd20", prompt: "On some day by 28 September 2018 the VN-Index closes at least 20% below Friday's 1,174.46 (below 940).", outcome: 1, note: "931.75 on 28 May; the low was 893.16 on 11 July, 24% below T and 26% below the 9 April high." },
    { id: "end1000", prompt: "On 28 September 2018 the VN-Index closes below 1,000.", outcome: 0, note: "1,017.13. The index recovered about 14% from its July low." },
    { id: "fnet", prompt: "Over April–September 2018, foreign investors are net buyers on HOSE, counting all trades including block deals.", outcome: 1, note: "About +VND 20.6tn in total. May alone was +22.8tn, nearly all of it block purchases in one newly listed developer; the other five months sum to about −2.2tn." },
    { id: "val30", prompt: "Average daily order-matched value on HOSE in July–September 2018 is at least 30% below March's level (March: about VND 6.0tn a day).", outcome: 1, note: "About VND 3.5tn a day in the third quarter, some 40% below March." },
    { id: "fx2", prompt: "At the end of September 2018 the SBV reference rate is more than 2% weaker than at the end of March (22,458 dong per dollar).", outcome: 0, note: "22,714: 1.1% weaker. Banks' quoted rates moved about 2.5%, most of it in July." },
    { id: "hike", prompt: "The State Bank of Vietnam raises its refinancing rate (6.25%) at some point by 28 September.", outcome: 0, note: "Unchanged all year. Inflation peaked at 4.7% in June." }
  ],
  action: { prompt: "What do you do today? Give: (1) cash weight (0–20%) and futures hedge (0–20%), (2) what you do with the large caps that led the rally, (3) whether you take part in the two big second-quarter deals, and what you sell to fund them, (4) one observable event that would make you cut risk further, and one that would make you add." },
  layers: [
    {
      title: "Two months later", when: "31 May 2018", until: "2018-05-31",
      html: `<ul>
<li><b>The index</b> made its high at 1,204.33 on 9 April, six trading days after the date of this case. It closed April at 1,050 and fell to 931.75 on 28 May.</li>
<li><b>The deals came.</b> The private bank priced its IPO in April (about $0.9bn, sold almost entirely to foreign institutions). The developer's housing arm listed on 17 May; foreign investors bought more than $1bn of it through block trades.</li>
<li><b>Foreign flows</b> show a record net purchase for May. Nearly all of it is that one block placement. On the order book, foreigners were net sellers.</li>
<li><b>Abroad:</b> the US 10-year yield went above 3% in late April and the dollar rose. Argentina asked the IMF for a programme on 8 May; Turkey raised rates in an emergency meeting on 23 May.</li>
<li><b>At home:</b> brokers report margin calls. The dong's market rate is about where it was.</li>
</ul>`,
      ask: "Update your probabilities. The index is already 20% below T. Is that information about the next four months, or has the adjustment simply happened?",
      series: ["vni", "val", "fnet", "fx", "us10", "usd"]
    }
  ],
  outcome: {
    until: "2018-09-30", when: "April – September 2018",
    html: `<p><b>The high came six trading days later. Three months after that the index was 26% lower.</b></p>
<ul>
<li><b>Index:</b> 1,204.33 on 9 April; 893.16 on 11 July; 1,017.13 on 28 September (13% below T).</li>
<li><b>Turnover:</b> daily order-matched value fell from about VND 6.0tn in March to about 3.1tn in July.</li>
<li><b>Foreign flows:</b> a net purchase of about VND 20.6tn over the six months on the headline numbers, almost all in block deals for new listings. Away from those, foreigners were modest net sellers.</li>
<li><b>Currency and rates:</b> the reference rate moved 1.1% and banks' quoted rates about 2.5%, most of it in July. The SBV sold dollars in July and did not change its policy rates. Inflation peaked at 4.7% in June.</li>
<li><b>Economy and earnings:</b> growth stayed above 7% for the year, and listed-company profits kept growing. The fall was a fall in the multiple.</li>
<li><b>Index status:</b> in late September FTSE Russell put Vietnam on its watch list for an upgrade to Secondary Emerging.</li>
<li><b>After the horizon:</b> in October, with global equities falling, the index dropped to 888.69. It ended 2018 at 892.54, down 9% for the year.</li>
</ul>`,
    series: ["vni", "val", "fnet", "fx", "cpi", "res", "us10", "usd"]
  },
  debrief: {
    hypotheses: [
      {
        claim: "Supply and funding: the wave of IPOs, state sales and placements, bought partly on margin, used up the marginal buyer. The top was mechanical.",
        for: ["The high came within days of the two largest deals of the year being marketed.", "Turnover fell by roughly 40–50% from March to July: buyers stepped back rather than sellers rushing in.", "Foreign money went into primary deals through block trades while foreigners sold on the order book, so the new paper was funded partly by selling old paper."],
        against: ["The deal calendar had been public for months, and the market rose through the earlier, even larger deals in November–January.", "Stocks with no new supply fell too.", "The fall lines up day by day with a global emerging-market sell-off."]
      },
      {
        claim: "Global: a stronger dollar, a 3% US 10-year yield and the tariff fight pulled money from emerging and frontier markets; Vietnam, the best performer, had the most to give back.",
        for: ["Emerging-market equities peaked in late January and fell through the same months; China's market entered a bear market by June.", "The second leg down, in October, coincided with a global sell-off.", "Vietnam is an open, export-heavy economy with China as its largest trading partner, so tariffs were a direct question for it."],
        against: ["The VN-Index fell about 26% in three months, much more than emerging markets as a group over the same window.", "The dong moved 2% and reserves stayed near their record: there was no funding squeeze of the kind Turkey or Argentina had.", "On the headline numbers foreigners were net buyers."]
      },
      {
        claim: "A momentum blow-off: +75% in 15 months, 21 times earnings, narrow leadership and retail leverage. In that state any shock is enough, and which one it was matters little.",
        for: ["Earnings kept growing and macro data stayed strong while the multiple fell from about 22 times earnings at the high to about 17 times in July.", "The leaders of the rally led the fall.", "Margin calls turn a 10% dip into forced selling, which fits the speed of May's decline."],
        against: ["The market was 'expensive' at 1,000 in January as well; valuation gave no timing.", "Cheaper emerging markets fell in the same months.", "This story predicts a crash but not a recovery of 14% by September with nothing fixed."]
      }
    ],
    missedSignals: [
      "Turnover peaked in January (about VND 7.2tn a day) and was lower in February and March while the index made new highs.",
      "Foreign investors' net flow on HOSE turned negative in March for the first time since September, in the month of the record high.",
      "The supply calendar bunched in the second quarter, and the buyers of the big deals had to raise cash somewhere.",
      "The earnings yield (about 5%) was below a one-year bank deposit (6.5–7%). For a domestic saver the equity premium was negative.",
      "Emerging-market equities had already peaked in January, and US yields and the dollar were turning. Vietnam's February recovery to new highs was the exception, not the rule."
    ],
    traps: [
      "Reading the headline foreign-flow number. A record 'net buy' in May was one placement; the order book said the opposite.",
      "'The macro is excellent, so equities are safe.' GDP grew 7% and the index fell 26%.",
      "Treating a stable currency as protection for equity holders.",
      "Thinking only about direction. When the fall came, turnover halved: the question was how much you could sell, not whether you wanted to.",
      "Anchoring on the 2007 peak as either a ceiling or a breakout."
    ],
    baseRates: [
      "Baker & Wurgler (2000): in US data for 1928–1997, the share of equity in total new issues is a strong predictor of market returns; years of heavy equity issuance are followed by low returns. Firms sell shares when prices are high.",
      "Greenwood, Shleifer & You (2019): among US industries that rose 100% or more in two years (1926–2014), average returns afterwards were not unusually low, but the chance of a crash of 40% or more within two years was about one half, rising with the size of the run-up. A sharp rise raises crash risk more than it lowers expected return.",
      "Vietnam's own history offers one earlier case: the index peaked at 1,170.67 in March 2007 after a similar wave of listings and retail leverage, and fell about 80% to its February 2009 low. One case is not a base rate."
    ]
  },
  socratic: "Probe: who the marginal buyer was and where their cash came from; the difference between headline foreign flows and order-book flows; why strong GDP did not protect the index; earnings yield against the deposit rate; what falling turnover at new highs means; how to size a position when liquidity may halve; what separates the supply story from the global story in observable terms.",
  sources: [
    { label: "Ho Chi Minh Stock Exchange — index, turnover and foreign trading history (via CafeF)", url: "https://cafef.vn/du-lieu/lich-su-giao-dich-vnindex-1.chn" },
    { label: "IMF International Financial Statistics, Viet Nam, via DBnomics (CPI, reserves, trade, claims on private sector)", url: "https://db.nomics.world/IMF/IFS?dimensions=%7B%22REF_AREA%22%3A%5B%22VN%22%5D%7D" },
    { label: "General Statistics Office of Vietnam — socio-economic situation, first quarter 2018", url: "https://www.gso.gov.vn/en/data-and-statistics/2019/04/socio-economic-situation-in-the-first-quarter-of-2018/" },
    { label: "VnExpress International — Techcombank kicks off Vietnam's biggest IPO (April 2018)", url: "https://e.vnexpress.net/news/business/techcombank-kicks-off-vietnam-s-biggest-ipo-that-aims-to-raise-922-million-3736448.html" },
    { label: "Nhà Đầu Tư — margin debt near VND 43tn, under the regulator's watch (State Securities Commission figures, May 2018)", url: "https://nhadautu.vn/du-no-margin-dat-gan-43000-ty-dong-trong-tam-kiem-soat-d10252.html" },
    { label: "Nhà Đầu Tư — after the fall, the VN-Index P/E against regional markets (July 2018)", url: "https://nhadautu.vn/du-lao-doc-manh-p-e-vn-index-chua-re-hon-nhieu-so-voi-cac-thi-truong-trong-khu-vuc-d11687.html" },
    { label: "FTSE Russell — country classification update, September 2018", url: "https://www.lseg.com/content/dam/ftse-russell/en_us/documents/country-classification/ftse-country-classification-update-2018.pdf" },
    { label: "Federal Reserve — FOMC statement, 21 March 2018", url: "https://www.federalreserve.gov/newsevents/pressreleases/monetary20180321a.htm" },
    { label: "Baker, M. & Wurgler, J. (2000). The equity share in new issues and aggregate stock returns. Journal of Finance 55(5)", url: "https://doi.org/10.1111/0022-1082.00285" },
    { label: "Greenwood, R., Shleifer, A. & You, Y. (2019). Bubbles for Fama. Journal of Financial Economics 131(1)", url: "https://doi.org/10.1016/j.jfineco.2018.09.002" }
  ]
};
