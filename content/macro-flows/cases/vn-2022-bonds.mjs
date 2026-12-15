// Dated case: Vietnam, end of September 2022. A dollar squeeze meets a corporate-bond clean-up.
// Data: HOSE prices and flows (SSI, CafeF), IMF IFS (via DBnomics), Yahoo Finance, FRED. Fetch: python tools/macro-data/fetch-vn.py
const IFS = "IMF International Financial Statistics (via DBnomics); values as later revised";
const HOSE = "Ho Chi Minh Stock Exchange data (via SSI iBoard and CafeF)";
export default {
  id: "mf-case-vn-2022-bonds",
  mode: "dated",
  module: "mf-vietnam",
  asOf: "2022-09-30",
  from: "2020-07-01",
  horizon: "3 months (to 30 December 2022)",
  minutes: 55,
  tags: ["Vietnam", "corporate bonds", "FX defence", "rate hikes", "margin and pledged shares", "USD cycle"],
  title: "Case V3 · Vietnam: a dollar squeeze and a corporate-bond clean-up",
  role: `<p>You run a long-only Vietnam equity book measured against the VN-Index. About 20% of it is in property developers and 30% in banks, close to index weight. You may hold up to 25% cash and may sell VN30 index futures against up to 20% of the book. Your investors report in US dollars.</p>`,
  brief: `<p>It is Friday 30 September 2022, after the close. The charts stop at what a careful reader could see today: prices and trading to today, consumer prices to September, reserves and credit two months earlier. Macro series are today's revised values, not the first prints.</p>
<p>What you know in words:</p>
<ul>
<li><b>The market.</b> The VN-Index closed at 1,132.11, down 24% this year and 12% this month. Daily turnover is about half of what it was in the first quarter.</li>
<li><b>The economy.</b> Third-quarter GDP, published yesterday, was 13.7% above a year earlier (last year's third quarter was the lockdown). Inflation is 3.9%, just under the 4% target.</li>
<li><b>The dollar.</b> The US central bank raised its rate by 75bp on 21 September, to 3.00–3.25%, and the dollar is at a 20-year high against major currencies. The dong has lost about 4.5% this year in the market, less than most Asian currencies, and now trades within 1% of the weak edge of the central bank's ±3% band.</li>
<li><b>The central bank.</b> The State Bank of Vietnam (SBV) has been selling dollars all year: reserves excluding gold fell from $111.6bn in January to $100.4bn in July (the latest published figure), and market estimates of total sales are higher. On 22 September it raised its policy rates by 100bp, the first rise in more than a decade: the refinancing rate went from 4% to 5% and the cap on short-term deposit rates from 4% to 5%.</li>
<li><b>Bank credit.</b> Each bank has an annual credit-growth quota from the SBV; the system-wide ceiling for 2022 is 14%. Many banks had used theirs up by the summer. Some were given more in early September.</li>
<li><b>Corporate bonds.</b> The market grew from a few per cent of GDP five years ago to roughly 15%. About nine-tenths of it is privately placed, mostly unrated paper; property developers are the largest group of non-bank issuers, and much of it was sold on to individuals through banks and brokers. In late March and early April the heads of two listed groups were arrested, one of them for fraud in bond issuance, and the regulator cancelled nine of that group's bond issues, worth about VND 10tn. New issuance has fallen sharply since. On 16 September the government issued Decree 65, which tightens who may buy privately placed bonds and how the proceeds may be used.</li>
</ul>`,
  series: [
    { id: "vni", group: "Markets", fred: "VN_INDEX", freq: "W", label: "VN-Index (weekly close)", unit: "index", source: HOSE },
    { id: "val", group: "Markets", fred: "VN_HOSE_VALUE", label: "HOSE order-matched value traded, daily average", unit: "VND bn", digits: 0, source: HOSE },
    { id: "fnet", group: "Markets", fred: "VN_FOREIGN_NET", agg: "sum", from: "2022-01-01", label: "Foreign investors' net buying on HOSE, per month (block deals included)", unit: "VND bn", digits: 0, source: HOSE },
    { id: "fx", group: "Money and currency", fred: "VN_USDVND", agg: "last", digits: 0, label: "Dong per US dollar, market quote, end of month (up = weaker dong)", unit: "VND", source: "Yahoo Finance VND=X" },
    { id: "ref", group: "Money and currency", fred: "VN_IFS_ENDE_XDC_USD_RATE", digits: 0, label: "SBV reference rate, dong per US dollar, end of month (the band is ±3% around it)", unit: "VND", source: IFS },
    { id: "pol", group: "Money and currency", fred: "VN_IFS_FPOLM_PA", label: "SBV refinancing rate", unit: "%", source: IFS },
    { id: "dep", group: "Money and currency", fred: "VN_IFS_FIDR_PA", lag: 1, label: "Bank deposit rate (IMF average)", unit: "%", source: IFS },
    { id: "cpi", group: "Macro", fred: "VN_IFS_PCPI_PC_CP_A_PT", digits: 1, label: "Consumer prices, % change on a year earlier", unit: "%", source: IFS },
    { id: "cred", group: "Macro", fred: "VN_IFS_32D___XDC", transform: "yoy", lag: 2, digits: 1, label: "Bank credit to the private sector, % change on a year earlier", unit: "%", source: IFS },
    { id: "res", group: "Macro", fred: "VN_IFS_RAXG_USD", lag: 2, scale: 0.001, digits: 1, label: "FX reserves excluding gold", unit: "$bn", source: IFS },
    { id: "ff", group: "Global", fred: "DFF", label: "US federal funds rate (monthly average)", unit: "%", source: "FRED DFF" },
    { id: "usd", group: "Global", fred: "DTWEXBGS", transform: "index", label: "Broad trade-weighted US dollar (up = stronger dollar)", unit: "index", source: "FRED DTWEXBGS" }
  ],
  priced: [
    "US rates: the central bank's own projections, published on 21 September, show its rate at about 4.4% at the end of 2022 and 4.6% at the end of 2023. Futures price about 125bp more by December.",
    "The band: with the market rate less than 1% from the weak edge, the market is asking whether the edge moves. The SBV has moved the reference rate up only slowly.",
    "Deposits: 12-month deposits at private banks pay roughly 6.5–7.5% and rising, against an index earnings yield of roughly 8–9% (about 11–12 times trailing earnings).",
    "Bonds: there is no reliable secondary price for privately placed developer bonds. What is 'priced' is visible only in the shares of the issuers."
  ],
  news: [
    { when: "29 Mar – 5 Apr", html: "The chairmen of two listed groups are arrested (stock manipulation; bond fraud). Nine bond issues of the second group, about VND 10tn, are cancelled. The securities regulator's chairman is dismissed in May." },
    { when: "Early Sep", html: "The SBV grants additional credit quota to a number of banks." },
    { when: "16 Sep", html: "Decree 65 on private placement of corporate bonds takes effect: stricter tests for 'professional investor' status, limits on use of proceeds, bondholder consent needed to change terms." },
    { when: "21 Sep", html: "US central bank: +75bp to 3.00–3.25%; projections imply another 125bp this year." },
    { when: "22 Sep", html: "SBV: +100bp on policy rates and on the cap for deposits under six months, effective 23 September." },
    { when: "29 Sep", html: "Third-quarter GDP +13.7% on a year earlier; September inflation 3.9%." }
  ],
  missing: [
    "The schedule of corporate bonds falling due over the next 12 months, by issuer, and how much carries a promise of early buy-back.",
    "Who holds the bonds: how much sits with individuals, and how much on banks' and brokers' own books.",
    "How many shares controlling owners have pledged for loans and bonds, and at what prices lenders can sell them.",
    "Which business groups are under investigation. This cannot be known in advance.",
    "How much more of its reserves the SBV is willing to sell before it chooses a wider band or higher rates instead.",
    "The path of the US dollar over the next three months."
  ],
  voi: { prompt: "From the list of what you do not have, pick the ONE item you would pay most to see. For two or three values it could plausibly take, write how each would move your probabilities and your position." },
  predictions: [
    { id: "dd15", prompt: "On some day by 30 December 2022 the VN-Index closes at least 15% below today's 1,132.11 (below 962).", outcome: 1, note: "947.24 on 10 November; the closing low was 911.90 on 15 November, 19.5% below T." },
    { id: "end950", prompt: "On 30 December 2022 the VN-Index closes below 950.", outcome: 0, note: "1,007.09. The index rose about 20% from its low in three weeks, then gave part of it back." },
    { id: "fxend", prompt: "At the end of December 2022 a dollar costs more dong in the market than it does today (23,820 in the chart).", outcome: 0, note: "The dong weakened by a further 4% to mid-November, then recovered all of it and more. It ended the year about 1% stronger than on the date of this case (Vietcombank's selling rate: 24,010 on 30 September, about 23,750 on 30 December)." },
    { id: "hike", prompt: "By 30 December the SBV raises its refinancing rate by at least another 100bp (to 6% or more).", outcome: 1, note: "+100bp on 24 October, effective the next day. On 17 October the band had been widened from ±3% to ±5%." },
    { id: "res80", prompt: "FX reserves excluding gold at the end of December 2022 (IMF data) are below $80bn.", outcome: 0, note: "$86.5bn. The low was $85.3bn in November." },
    { id: "fbuy", prompt: "Over October–December 2022, foreign investors are net buyers of more than VND 10tn on HOSE.", outcome: 1, note: "About +VND 27tn: −1.6tn in October, +15.9tn in November, +12.8tn in December." }
  ],
  action: { prompt: "What do you do today? Give: (1) cash weight (0–25%) and futures hedge (0–20%), (2) what you do with the 20% in developers and the 30% in banks, (3) the size of loss on the index at which you would stop cutting and start buying, and why that level, (4) one observable event that would make you cut further, and one that would make you add." },
  layers: [
    {
      title: "One month later", when: "31 October 2022", until: "2022-10-31",
      html: `<ul>
<li><b>8 October:</b> police announced the arrest of the head of a large private property group for alleged fraud in bond issuance. Depositors queued to withdraw from a mid-sized bank linked to the group; the SBV said deposits were safe and later placed the bank under special supervision.</li>
<li><b>17 October:</b> the SBV widened the dong's trading band from ±3% to ±5%. The market rate moved to about 24,800.</li>
<li><b>24 October:</b> the SBV raised policy rates by another 100bp (refinancing rate 6%) and the short-term deposit cap to 6%. Banks are raising 12-month deposit rates toward 8–9%.</li>
<li><b>Bonds:</b> holders are asking issuers and distributors to buy bonds back early. New issuance has almost stopped.</li>
<li><b>Equities:</b> the VN-Index closed below 1,000 on 24 October (986.15) and ends the month at 1,027.94. Foreigners were small net sellers in October.</li>
</ul>`,
      ask: "Update your probabilities. Two of the things you could not know a month ago have now happened. Does that make the remaining two months more dangerous, or less?",
      series: ["vni", "val", "fnet", "fx", "ref", "pol", "usd"]
    }
  ],
  outcome: {
    until: "2022-12-31", when: "October – December 2022",
    html: `<p><b>A 20% fall in six weeks, then a 20% rebound in three, while the dong round-tripped.</b></p>
<ul>
<li><b>October:</b> the arrest, the bank run, a wider band and a second 100bp rise, all within 17 days.</li>
<li><b>November, first half:</b> shares of the most indebted developers fell by the daily limit day after day with no buyers (17 sessions in a row for the largest of them), as lenders sold shares that owners had pledged. The VN-Index closed at 911.90 on 15 November and traded as low as 873.78 the next morning.</li>
<li><b>The turn:</b> on 10 November US inflation came in below expectations and the dollar began a steep fall. Foreign investors, led by exchange-traded funds, bought about VND 16tn on HOSE in November and 13tn in December. The index was back at 1,093.67 on 5 December and ended the year at 1,007.09, 11% below T.</li>
<li><b>Currency:</b> the market rate peaked near 24,880 in late October, stayed there until mid-November, and was back near 23,600 by year-end, stronger than on the date of this case. The SBV cut its dollar selling price in steps from 11 November. For the year the dong lost about 3.5%.</li>
<li><b>Reserves:</b> $85.3bn excluding gold in November, $86.5bn in December, from $111.6bn in January.</li>
<li><b>Credit:</b> on 5 December the SBV raised the 2022 credit ceiling by 1.5–2 points. Corporate bond issuance was about VND 4tn in the fourth quarter, against about 61tn in the third.</li>
<li><b>After the horizon:</b> in March 2023 a decree let issuers extend bond maturities and repay in assets with holders' consent, and the SBV began cutting rates. The bond problem was rescheduled rather than resolved.</li>
</ul>`,
    series: ["vni", "val", "fnet", "fx", "ref", "pol", "dep", "res", "usd"]
  },
  debrief: {
    hypotheses: [
      {
        claim: "A domestic credit event: enforcement and new rules broke confidence in privately placed bonds, developers lost their funding, and the stress reached equities through pledged shares and margin.",
        for: ["The sharpest falls were in developers and their lenders' collateral, with daily-limit declines and no buyers.", "The October leg began with an arrest and a bank run, not with any global news.", "Bond issuance had already collapsed after April; the refinancing gap was building before the equity fall."],
        against: ["The index was already down 24% before October, with the bond problem widely discussed.", "The rebound of 20% came with nothing fixed in the bond market; the legal relief arrived only in March 2023.", "If the problem were solvency, foreign investors buying VND 29tn in two months would have been badly wrong. They were not."]
      },
      {
        claim: "An imported squeeze: the dollar's rise forced the SBV to choose between its reserves and domestic liquidity. It raised rates 200bp into a fragile credit market. When the dollar turned, everything turned.",
        for: ["The low in equities and the peak in USD/VND are within days of the US inflation surprise of 10 November.", "The dong recovered its entire fourth-quarter loss by year-end without any domestic fix.", "The rate rises of September and October answered the currency, not inflation, which was at target."],
        against: ["Other Asian markets faced the same dollar and did not fall 20% in six weeks.", "The bank run and the limit-down chains were home-grown.", "The daily-limit falls in developers began on 3–4 November, a week before the dollar turned."]
      },
      {
        claim: "A liquidation cascade: retail margin and owner-pledged shares made the fall mechanical. Fundamentals were secondary on the way down and on the way up.",
        for: ["Limit-down queues with no bids, followed by a V-shaped recovery, are the signature of forced selling ending.", "Foreigners bought heavily at about 9–10 times earnings: they took the other side of forced sellers.", "Turnover was low on the way down and jumped at the turn."],
        against: ["A cascade needs a trigger; this story does not say why November rather than May, when the index also fell fast.", "It cannot be told apart from the first hypothesis without knowing who was selling.", "It says nothing about why the dong moved with equities."]
      }
    ],
    missedSignals: [
      "The September rate rise came with inflation below target. A central bank that tightens for the currency will tighten again if the dollar keeps rising, whatever credit conditions are at home.",
      "Reserves were falling by nearly $2bn a month on published data, and the market rate was less than 1% from the edge of the band. Either the band or interest rates had to give within weeks; in the event both did.",
      "With bank credit quotas exhausted, banks could not replace bond funding for developers even if they wished to.",
      "The enforcement campaign was six months old and had not ended. The next case was unknowable, but its possibility was not.",
      "At about 11–12 times earnings, a forced-selling low was likely to attract foreign buying. That bounded the downside in a way that was not true in 2018."
    ],
    traps: [
      "'GDP grew 13.7%, so the economy is fine.' That figure was last year's lockdown in the base.",
      "Treating the currency and the credit market as separate problems. The defence of one tightened the other.",
      "Extrapolating at the low. On 15 November the news was as bad as it had been all year; three weeks later the index was 20% higher.",
      "Trying to forecast the next arrest. The usable response to an unknowable event is position size, not prediction.",
      "Assuming foreigners were the sellers. They were the largest buyers of the quarter."
    ],
    baseRates: [
      "Baron & Xiong (2017): across 20 developed economies since 1920, rapid bank-credit expansion predicts a higher probability of bank-equity crashes and lower mean bank-equity returns over the following one to three years. Shareholders do not appear to be compensated for the risk in credit booms.",
      "Greenwood & Hanson (2013): when the share of debt issued by low-quality borrowers is high, subsequent returns to credit are low, and at times negative. Issuer quality is a better signal of an overheated credit market than spreads.",
      "Kaminsky & Reinhart (1999): banking and currency crises tend to arrive together, with banking problems typically starting first and the currency crash deepening them. Financial liberalisation and a credit boom usually precede both.",
      "Vietnam's own previous tightening, in 2011 (Case V1): the index fell 24% over ten months and bottomed five months after policy peaked. In 2022 the fall and the rebound each took weeks, with a far larger foreign and leveraged retail presence."
    ]
  },
  socratic: "Probe: why the SBV raised rates with inflation at target; the arithmetic of reserves, the band and the market rate; how bond stress reaches equities (pledged shares, margin, banks as distributors); what bounds the downside when valuations are low and foreigners can buy; how to act on an event that is unknowable in timing but not in kind; what would distinguish a solvency problem from a liquidity cascade in observable data; why the dollar's turn mattered more than any domestic fix.",
  sources: [
    { label: "Ho Chi Minh Stock Exchange — index, turnover and foreign trading history (via CafeF)", url: "https://cafef.vn/du-lieu/lich-su-giao-dich-vnindex-1.chn" },
    { label: "IMF International Financial Statistics, Viet Nam, via DBnomics (reserves, reference rate, policy rate, deposit rate, CPI, claims on private sector)", url: "https://db.nomics.world/IMF/IFS?dimensions=%7B%22REF_AREA%22%3A%5B%22VN%22%5D%7D" },
    { label: "Government of Vietnam — Decree 65/2022/ND-CP of 16 September 2022 on private placement of corporate bonds", url: "https://vanban.chinhphu.vn/?pageid=27160&docid=206522" },
    { label: "Federal Reserve — FOMC statement and projections, 21 September 2022", url: "https://www.federalreserve.gov/newsevents/pressreleases/monetary20220921a.htm" },
    { label: "Asian Development Bank — AsianBondsOnline, Viet Nam market summary, March 2023 (issuance by quarter)", url: "https://asianbondsonline.adb.org/vietnam/market_summary/vn_market_summary_202303.pdf" },
    { label: "FocusEconomics — Vietnam: central bank hikes rates for the first time since 2011 (September 2022)", url: "https://www.focus-economics.com/countries/vietnam/news/monetary-policy/central-bank-hikes-rates-for-the-first-time-since-2011/" },
    { label: "Sài Gòn Giải Phóng — the State Bank widens the USD/VND band from ±3% to ±5% (17 October 2022)", url: "https://www.sggp.org.vn/ngan-hang-nha-nuoc-tang-bien-do-ty-gia-usdvnd-tu-3-len-5-post655300.html" },
    { label: "Nhà Đầu Tư — two months of foreign buying (November–December 2022)", url: "https://nhadautu.vn/hai-thang-miet-mai-gom-hang-cua-khoi-ngoai-d73509.html" },
    { label: "IMF (2023). Vietnam: 2023 Article IV Consultation. Country Report 23/338", url: "https://www.imf.org/en/Publications/CR/Issues/2023/09/27/Vietnam-2023-Article-IV-Consultation-Press-Release-Staff-Report-and-Statement-by-the-539522" },
    { label: "Baron, M. & Xiong, W. (2017). Credit expansion and neglected crash risk. Quarterly Journal of Economics 132(2)", url: "https://doi.org/10.1093/qje/qjx004" },
    { label: "Greenwood, R. & Hanson, S. (2013). Issuer quality and corporate bond returns. Review of Financial Studies 26(6)", url: "https://doi.org/10.1093/rfs/hht016" },
    { label: "Kaminsky, G. & Reinhart, C. (1999). The twin crises: the causes of banking and balance-of-payments problems. American Economic Review 89(3)", url: "https://doi.org/10.1257/aer.89.3.473" }
  ]
};
