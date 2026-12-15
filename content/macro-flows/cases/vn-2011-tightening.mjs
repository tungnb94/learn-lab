// Dated case: Vietnam, end of February 2011. A 9.3% devaluation, then a tightening package.
// Data: IMF IFS (via DBnomics), HOSE prices and flows (SSI, CafeF), FRED. Fetch: python tools/macro-data/fetch-vn.py
const IFS = "IMF International Financial Statistics (via DBnomics); values as later revised";
const HOSE = "Ho Chi Minh Stock Exchange data (via SSI iBoard and CafeF)";
export default {
  id: "mf-case-vn-2011-tightening",
  mode: "dated",
  module: "mf-vietnam",
  asOf: "2011-02-28",
  from: "2008-07-01",
  horizon: "6 months (to 31 August 2011)",
  minutes: 55,
  tags: ["Vietnam", "devaluation", "inflation", "credit cap", "dollarisation", "policy credibility"],
  title: "Case V1 · Vietnam, two weeks after a 9% devaluation",
  role: `<p>You manage an offshore Vietnam equity fund that reports to its investors in US dollars. You are fully invested; about 35% of the book is in banks, brokers and property developers. You may hold up to 30% cash. There is no practical way to hedge the dong for a year, so your currency exposure is whatever your equity exposure is.</p>`,
  brief: `<p>It is Monday 28 February 2011. The charts stop at what a careful reader could see today: market prices to today, the consumer-price index to February (Vietnam publishes it before the month ends), reserves and credit two months earlier. Macro series are today's revised values, not the first prints.</p>
<p>What you know in words:</p>
<ul>
<li><b>The devaluation.</b> On 11 February the State Bank of Vietnam (SBV) moved its official reference rate from 18,932 to 20,693 dong per dollar (9.3%), and narrowed the trading band around it from ±3% to ±1%. It was the fourth devaluation in 15 months (after November 2009, February 2010 and August 2010) and by far the largest.</li>
<li><b>Two prices for the dollar.</b> For months before the move, banks could not quote above the official ceiling of 19,500 while the street market paid well over 21,000. Importers who could not get dollars from banks bought them in the street.</li>
<li><b>The economy.</b> GDP grew 6.8% in 2010. Bank credit to the private sector grew about 32% in 2010 after about 40% in 2009 (chart). The goods trade deficit was about $12.6bn in 2010, roughly 11% of GDP. Reserves excluding gold were $12.5bn at the end of 2010, down from $23.9bn two years earlier: less than two months of imports.</li>
<li><b>Prices.</b> Consumer prices in February were 12.3% higher than a year earlier, and rose 2.1% in the month alone (the Lunar New Year fell in early February). The National Assembly's inflation target for 2011 is 7%.</li>
<li><b>Credit standing.</b> In December 2010 the state shipbuilder Vinashin missed a $60m principal payment on a $600m syndicated loan; the government declined to pay for it. Moody's and S&P both cut the sovereign rating that month, citing the external position and the banks.</li>
</ul>`,
  series: [
    { id: "vni", group: "Markets", fred: "VN_INDEX", freq: "W", label: "VN-Index (weekly close)", unit: "index", source: HOSE },
    { id: "val", group: "Markets", fred: "VN_HOSE_VALUE", label: "HOSE order-matched value traded, daily average", unit: "VND bn", digits: 0, source: HOSE },
    { id: "fnet", group: "Markets", fred: "VN_FOREIGN_NET", agg: "sum", from: "2009-01-01", label: "Foreign investors' net buying on HOSE, per month (block deals included)", unit: "VND bn", digits: 0, source: HOSE },
    { id: "fx", group: "Money and prices", fred: "VN_IFS_ENDE_XDC_USD_RATE", digits: 0, label: "Official dong per US dollar, end of month (up = weaker dong)", unit: "VND", source: IFS, note: "This is the SBV reference rate. The street rate is not in any official series: see 'what is priced'." },
    { id: "pol", group: "Money and prices", fred: "VN_IFS_FPOLM_PA", label: "SBV refinancing rate", unit: "%", source: IFS },
    { id: "lend", group: "Money and prices", fred: "VN_IFS_FILR_PA", lag: 1, label: "Bank lending rate (IMF average)", unit: "%", source: IFS },
    { id: "cpi", group: "Money and prices", fred: "VN_IFS_PCPI_PC_CP_A_PT", digits: 1, label: "Consumer prices, % change on a year earlier", unit: "%", source: IFS },
    { id: "cred", group: "Money and prices", fred: "VN_IFS_32D___XDC", transform: "yoy", lag: 2, digits: 1, label: "Bank credit to the private sector, % change on a year earlier", unit: "%", source: IFS },
    { id: "res", group: "External", fred: "VN_IFS_RAXG_USD", lag: 2, scale: 0.001, digits: 1, label: "FX reserves excluding gold", unit: "$bn", source: IFS },
    { id: "tb", group: "External", fred: ["VN_IFS_TXG_FOB_USD", "VN_IFS_TMG_CIF_USD"], combine: "a-b", transform: "sum12", scale: 0.001, digits: 1, label: "Goods trade balance, 12-month sum", unit: "$bn", source: IFS },
    { id: "brent", group: "Global", fred: "DCOILBRENTEU", digits: 1, label: "Brent crude oil (monthly average)", unit: "$/bbl", source: "FRED DCOILBRENTEU" },
    { id: "usd", group: "Global", fred: "DTWEXBGS", transform: "index", label: "Broad trade-weighted US dollar (up = stronger dollar)", unit: "index", source: "FRED DTWEXBGS" }
  ],
  priced: [
    "The street market: after the devaluation banks may quote up to about 20,900 (the new reference rate plus 1%), and the street paid about 22,000 a week after the move. The gap is the depreciation that households and importers are still paying to insure against.",
    "Deposits: banks pay about 14% on dong deposits (an agreed ceiling, with reports of more paid under the table) against inflation of 12.3%. The real return on dong is barely positive before this week's fuel and power increases reach the index.",
    "Equities: the VN-Index is at 461, down 12% from its high three weeks ago. A saver can earn 14% in a bank; the market's earnings yield is about 10% (roughly 9–10 times trailing earnings).",
    "Official targets, which is all the forward guidance there is: inflation 7% for 2011, and from this week credit growth below 20% (it was 23%)."
  ],
  news: [
    { when: "11 Feb", html: "SBV devalues the reference rate 9.3% to 20,693 and narrows the band to ±1%." },
    { when: "17 Feb", html: "SBV raises its refinancing rate from 9% to 11%. A few days later its open-market lending rate goes from 11% to 12%." },
    { when: "24 Feb", html: "The government issues Resolution 11: 2011 credit growth to be kept below 20% (the earlier target was 23%) and money growth to 15–16%; public investment to be cut and the budget deficit held below 5% of GDP; state firms to sell foreign currency to banks; street trading of dollars to be stopped and gold-bar trading restricted." },
    { when: "24 Feb", html: "Regulated petrol prices are raised by about 18% and diesel by about 24%. Electricity tariffs rise 15% from 1 March." },
    { when: "Dec 2010", html: "Vinashin misses a $60m loan repayment. Moody's cuts Vietnam to B1, S&P to BB−." }
  ],
  missing: [
    "Usable reserves: the headline less forward sales and swaps the SBV has already committed.",
    "How many dollars and how much gold households and firms hold outside the banks, and at what interest rate they would switch back to dong.",
    "Banks' true bad loans, their loan-to-deposit ratios, and which banks depend on overnight interbank funding.",
    "How much of banks' lending is to property and securities, and what the regulator will do about it.",
    "Whether the government keeps to Resolution 11 once growth slows. In 2008 it tightened hard, then reversed into stimulus within a year.",
    "The path of world food and oil prices over the next six months."
  ],
  voi: { prompt: "From the list of what you do not have, pick the ONE item you would pay most to see. For two or three values it could plausibly take, write how each would move your probabilities and your position." },
  predictions: [
    { id: "cpi20", prompt: "In some month from March to August 2011, consumer-price inflation is 20% or more year on year.", outcome: 1, note: "20.8% in June; the peak was 23.0% in August." },
    { id: "fx5", prompt: "At the end of August 2011 the official reference rate is more than 5% weaker than today's 20,673 (above 21,700 dong per dollar).", outcome: 0, note: "20,628 at the end of August: marginally stronger than at T. The peg held for the rest of the year (20,828 in December)." },
    { id: "rate14", prompt: "At some point by 31 August the SBV refinancing rate is 14% or higher (today 11%).", outcome: 1, note: "12% on 8 March, 13% on 1 April, 14% on 1 May." },
    { id: "eq20", prompt: "On some day by 31 August the VN-Index closes at least 20% below today's 461.4 (below 369).", outcome: 0, note: "The lows were 386.4 (25 May) and 383.9 (12 August), about 17% below T. The index did reach −20% later: it first closed below 369 on 14 December and ended 2011 at 351.6." },
    { id: "res", prompt: "FX reserves excluding gold at the end of June 2011 (IMF data) are higher than the $12.5bn of end-2010.", outcome: 1, note: "$15.2bn at end-June and $17.0bn at end-July, then down again to $13.5bn by December." },
    { id: "cred20", prompt: "In June 2011, bank credit to the private sector is less than 20% higher than a year earlier (IMF data; the government's cap for the calendar year is 20%).", outcome: 0, note: "27% in June and 23% in August. Growth reached 14% only in December." }
  ],
  action: { prompt: "What do you do today? Give: (1) cash weight (0–30%), (2) what you do with the 35% in banks, brokers and developers, and what you would rather own, (3) what you tell your dollar investors about currency risk over six months, (4) one observable event that would make you buy back risk, and one that would make you cut further." },
  layers: [
    {
      title: "Three months later", when: "31 May 2011", until: "2011-05-31",
      html: `<ul>
<li><b>1 March:</b> an SBV directive tells every bank to keep 2011 credit growth below 20% and to cut loans for 'non-productive' purposes (securities and property among them) to 22% of its book by 30 June and 16% by year-end. Banks that miss face doubled reserve requirements.</li>
<li><b>Rates:</b> the refinancing rate went to 12% in March, 13% in April and 14% on 1 May. A 14% ceiling on dong deposits was made a formal rule in early March. Dollar deposits were capped in April at 3% for individuals and 1% for firms; reserve requirements on dollar deposits were raised.</li>
<li><b>Prices:</b> inflation was 13.9% in March, 17.5% in April and 19.8% in May. April's rise was 3.3% in one month.</li>
<li><b>The dollar:</b> the street market was largely shut down. By April the street rate had fallen back to the bank rate, banks reported that firms and households were selling dollars, and from 29 April the SBV began buying dollars (about $1bn in the first weeks, by press reports). The official rate is 20,643: slightly stronger than three months ago.</li>
<li><b>Equities:</b> the VN-Index fell from 480 at the end of April to 386 on 25 May and is 421 today. Daily turnover on HOSE is about half of February's.</li>
</ul>`,
      ask: "Update your probabilities. Inflation is far above what you probably expected, and the currency is far calmer. Which of the two surprised you more, and what does that say about your model of this economy?",
      series: ["vni", "val", "fx", "pol", "cpi", "res", "cred"]
    }
  ],
  outcome: {
    until: "2011-12-31", when: "March – December 2011",
    html: `<p><b>Inflation went to 23% and the peg held.</b></p>
<ul>
<li><b>Prices:</b> inflation peaked at 23.0% in August and was 18.1% in December. Monthly increases fell below 1% from August.</li>
<li><b>Currency:</b> the official rate ended August at 20,628 and December at 20,828, less than 1% weaker than on the day of this case. The street premium disappeared in the spring.</li>
<li><b>Reserves:</b> rebuilt from $12.0bn (February) to $17.0bn (July), then drawn down again to $13.5bn by December.</li>
<li><b>Rates and credit:</b> the refinancing rate reached 14% in May and 15% in October; average lending rates went above 18%. Credit growth fell from 35% (February) to 14% (December), below the 20% cap. The goods trade deficit narrowed to about $9.8bn.</li>
<li><b>Equities:</b> the VN-Index made lows near 385 in May and again in August, rallied to 471 in mid-September, and then fell to 351.6 at year-end, 24% below T. The Hanoi index, heavy in small caps, brokers and developers, roughly halved in 2011. Turnover on HOSE fell by more than half.</li>
<li><b>Banks and growth:</b> smaller banks fought for deposits and for overnight money in the second half; in December three of them were merged under SBV direction. GDP growth slowed to 5.9%.</li>
<li><b>After the horizon:</b> the index bottomed at 336.7 on 6 January 2012, five months after inflation peaked. Inflation was 6.8% by December 2012.</li>
</ul>`,
    series: ["vni", "val", "fnet", "fx", "pol", "lend", "cpi", "cred", "res", "tb"]
  },
  debrief: {
    hypotheses: [
      {
        claim: "A credible regime change: the devaluation closed the gap in one step, and high dong rates plus a hard credit cap turned residents back from dollars and gold to dong. That is why the peg held.",
        for: ["The street premium vanished within about two months and reserves rose by about $5bn between February and July.", "Credit growth more than halved within the year, and the trade deficit narrowed.", "Unlike the three earlier devaluations, this one came with a narrower band, rate rises and a fiscal and credit package in the same fortnight."],
        against: ["Inflation kept rising for six more months, to 23%: an odd result for a 'credible' stabilisation.", "Much of the calm was administrative: a ban on street trading, caps on deposit rates, forced dollar sales by state firms. Repression can hold a price without changing beliefs.", "Reserves fell again by $3.5bn in the second half, so the pressure had not gone."]
      },
      {
        claim: "The inflation was mostly a one-off pass-through of the devaluation, fuel, electricity and world food prices. It would have peaked anyway; the tightening mainly hit asset prices and weak banks.",
        for: ["The largest monthly jumps (March, April) follow the fuel and power increases directly.", "Food is a large share of the consumer basket, and world food prices set a record in early 2011.", "Monthly inflation dropped below 1% by August while policy rates were still at their peak, which fits a level shift working through."],
        against: ["Money and credit had grown at 30–40% a year for two years. Neighbours faced the same food and oil prices with single-digit inflation.", "Inflation fell durably (to 6.8% by end-2012) only after credit growth collapsed.", "A one-off shock does not explain why households had been fleeing the dong for 18 months before it."]
      },
      {
        claim: "For equities the channel was credit rationing, not inflation or the currency: the cap on lending for securities and property and the banks' funding stress removed the marginal buyer.",
        for: ["Turnover fell by more than half, and the indices heavy in brokers, developers and small caps fell about twice as much as the VN-Index.", "Equities kept falling in the fourth quarter while inflation was already declining.", "Foreign investors were small net buyers over March–August, so the selling was domestic."],
        against: ["With lending rates of 18–20%, earnings and discount rates alone justify lower prices; no rationing story is needed.", "The index fell 12% in February, before the credit directive existed.", "The bottom came in January 2012, when rate cuts were being signalled, which is what a plain discount-rate story also predicts."]
      }
    ],
    missedSignals: [
      "The package was different in kind from the previous three devaluations: a narrower band and higher rates in the same week say the aim is to defend the new level, not to slide.",
      "With deposits at 14% and administered price rises of 15–24% announced on 24 February, the real deposit rate was about to turn negative. More rate rises were close to forced.",
      "A cap of 20% on credit that is growing at 35% is not a trim. It means new lending nearly stops for the rest of the year, and leveraged buyers of shares and land are first in line.",
      "The pressure on the dong came from residents (dollar and gold hoarding), not from foreign portfolio investors, who hold little. Residents respond to relative deposit rates and to enforcement, so the pressure could reverse quickly.",
      "The country had run the same film in 2008: inflation 28%, policy rate 15%, and an equity market that fell by two thirds."
    ],
    traps: [
      "Importing the emerging-market template 'devaluation, then spiral' into an economy with a closed capital account, state banks and administrative controls.",
      "Treating the peak in inflation as the bottom for equities. Inflation peaked in August 2011; the index bottomed in January 2012.",
      "Reading headline reserves without asking who the marginal seller of dong is.",
      "Forecasting the disease and ignoring the cure. Over these ten months the policy response did more damage to equity prices than inflation did.",
      "A six-month horizon. Four of the six questions resolve differently if you extend them to December."
    ],
    baseRates: [
      "Vietnam's own previous episode: in 2008 inflation peaked at 28.3% (August), the refinancing rate was raised to 15% (June), and the VN-Index fell 66% over the year.",
      "Burstein, Eichenbaum & Rebelo (2005): after large devaluations, consumer prices rise far less than the exchange rate moves, because non-tradable goods and distribution costs dominate the basket. A 9% devaluation alone does not produce 23% inflation.",
      "Fama & Schwert (1977): US common stock returns were negatively related to both expected and unexpected inflation. Equities have not been a short-run inflation hedge.",
      "Frankel (2005): devaluations in developing countries are often contractionary in the short run, largely through balance sheets (dollar debts) and the policy tightening that accompanies them."
    ]
  },
  socratic: "Probe: who is the marginal seller of dong (residents, not foreigners) and what makes them stop; why this devaluation differs from the previous three; the arithmetic of a 20% credit cap when credit grows 35%; real deposit rates after the administered price rises; which equity sectors depend on credit; why the inflation peak and the equity bottom need not coincide; what the 2008 episode implies as a base rate, and how it differs.",
  sources: [
    { label: "IMF International Financial Statistics, Viet Nam, via DBnomics (CPI, exchange rate, policy rate, lending rate, reserves, trade, claims on private sector)", url: "https://db.nomics.world/IMF/IFS?dimensions=%7B%22REF_AREA%22%3A%5B%22VN%22%5D%7D" },
    { label: "Ho Chi Minh Stock Exchange — index, turnover and foreign trading history (via CafeF)", url: "https://cafef.vn/du-lieu/lich-su-giao-dich-vnindex-1.chn" },
    { label: "Government of Vietnam — Resolution 11/NQ-CP of 24 February 2011 on curbing inflation and stabilising the macro-economy", url: "https://vanban.chinhphu.vn/default.aspx?pageid=27160&docid=99325" },
    { label: "SBV Directive 01/CT-NHNN of 1 March 2011 (credit growth below 20%; non-productive lending to 22% then 16% of loans)", url: "https://thuvienphapluat.vn/van-ban/EN/Tien-te-Ngan-hang/Directive-01-CT-NHNN-2011-implementing-monetary-and-banking-measures-for-inflation-control/443986/tieng-anh.aspx" },
    { label: "VnEconomy — the gap between the two exchange rates keeps narrowing (street-market quotes, February 2011)", url: "https://vneconomy.vn/khoang-cach-hai-ty-gia-tiep-tuc-duoc-thu-hep.htm" },
    { label: "VnEconomy — the State Bank has bought 4 billion dollars (June 2011)", url: "https://vneconomy.vn/ngan-hang-nha-nuoc-da-mua-vao-4-ty-usd.htm" },
    { label: "Bloomberg — Vinashin said to miss third payment on $600 million facility (background on the December 2010 default)", url: "https://www.bloomberg.com/news/articles/2012-01-18/vinashin-said-to-miss-third-payment-on-600-million-facility-1-" },
    { label: "IMF (2012). Vietnam: 2012 Article IV Consultation. Country Report 12/165", url: "https://www.imf.org/en/Publications/CR/Issues/2016/12/31/Vietnam-2012-Article-IV-Consultation-Staff-Report-and-Public-Information-Notice-26049" },
    { label: "Burstein, A., Eichenbaum, M. & Rebelo, S. (2005). Large devaluations and the real exchange rate. Journal of Political Economy 113(4)", url: "https://doi.org/10.1086/431254" },
    { label: "Fama, E. & Schwert, G. W. (1977). Asset returns and inflation. Journal of Financial Economics 5(2)", url: "https://doi.org/10.1016/0304-405X(77)90014-9" },
    { label: "Frankel, J. (2005). Contractionary currency crashes in developing countries. IMF Staff Papers 52(2)", url: "https://doi.org/10.2307/30035893" }
  ]
};
