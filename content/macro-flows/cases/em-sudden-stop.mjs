// Blind case: an emerging-market sudden stop. Country and dates are hidden until the outcome.
// Data: public FRED/OECD/IMF monthly series (ids listed in `reveal`). Build: node tools/macro-data/build.mjs
const SRC = "Public monthly data (FRED); identifier shown after the outcome";
export default {
  id: "mf-case-em-sudden-stop",
  mode: "blind",
  module: "mf-global-flows",
  asOf: "2018-04-30",
  from: "2016-10-01",
  horizon: "6 months",
  minutes: 50,
  tags: ["sudden stop", "currency crash", "central-bank credibility", "current account", "USD cycle"],
  title: "Case B1 · A deficit country, an election and a firming dollar",
  reveal: "Turkey, April 2018 (t0 = April 2018). The lira crisis of 2018.",
  forbid: ["lira", "Ankara", "Istanbul", "BIST", "TCMB", "CBRT", "Albayrak", "Brunson", "Moody", "S&P", "Fitch"],
  role: `<p>You manage a global emerging-market equity book benchmarked to a broad EM index. This country is about 1% of the benchmark; you hold about 1.5%, mostly in large banks you liked on valuation. You can also run a small currency overlay. Your investors measure you in US dollars.</p>`,
  brief: `<p>It is the last day of month <b>t0</b>. The charts below stop where the data a careful reader could have seen on that day stop: market prices to the end of t0, most monthly macro data one month earlier, the labour market three months earlier. Dates are shown as months relative to today (t−18 … t0); index series are set to 100 at the first month shown.</p>
<p>What you know in words:</p>
<ul>
<li>Last year real GDP grew by roughly 7%, among the fastest of large economies, helped by a large state-backed credit-guarantee programme that pushed bank lending to firms.</li>
<li>Last year's current-account deficit was about 5½% of GDP. It is financed mainly by portfolio inflows and by banks and firms borrowing abroad; non-financial firms carry a large net foreign-currency liability.</li>
<li>The posted policy rates (the chart shows the floor of the rate corridor) have not moved for many months, but most central-bank funding to banks runs through a separate, higher-cost lending window. That window is the effective rate.</li>
</ul>`,
  series: [
    { id: "fx", group: "Markets", fred: "CCUSMA02TRM618N", transform: "index", label: "Local currency per US dollar (index; up = weaker local currency)", unit: "index", source: SRC },
    { id: "eq", group: "Markets", fred: "SPASTT01TRM661N", transform: "index", label: "Equity index in local currency (monthly average)", unit: "index", source: SRC },
    { id: "equsd", group: "Markets", fred: ["SPASTT01TRM661N", "CCUSMA02TRM618N"], combine: "a/b", transform: "index", label: "Equity index in US dollars (what your investors see)", unit: "index", source: SRC },
    { id: "rate", group: "Markets", fred: "IRSTCI01TRM156N", label: "Central-bank overnight borrowing rate (floor of the rate corridor)", unit: "%", source: SRC, note: "The posted policy rate (one-week repo) was 8%; the effective funding rate is higher: see the news." },
    { id: "cpi", group: "Macro", fred: "CPALTT01TRM659N", lag: 1, label: "Consumer prices, % change on a year earlier", unit: "%", source: SRC },
    { id: "res", group: "Macro", fred: "TRESEGTRM052N", lag: 1, scale: 0.001, digits: 1, label: "FX reserves excluding gold", unit: "$bn", source: SRC },
    { id: "imp", group: "Macro", fred: "XTIMVA01TRM667S", lag: 1, transform: "index", label: "Imports, seasonally adjusted", unit: "index", source: SRC },
    { id: "tb", group: "Macro", fred: ["XTEXVA01TRM667S", "XTIMVA01TRM667S"], combine: "a-b", transform: "sum12", scale: 1e-9, digits: 1, lag: 1, label: "Trade balance, 12-month sum", unit: "$bn", source: SRC },
    { id: "unemp", group: "Macro", fred: "LRHUTTTTTRM156S", lag: 3, label: "Unemployment rate", unit: "%", source: SRC },
    { id: "us10", group: "Global", fred: "DGS10", label: "US 10-year Treasury yield (monthly average)", unit: "%", source: SRC },
    { id: "usd", group: "Global", fred: "DTWEXBGS", transform: "index", label: "Broad trade-weighted US dollar (up = stronger dollar)", unit: "index", source: SRC },
    { id: "brent", group: "Global", fred: "DCOILBRENTEU", digits: 1, label: "Brent crude oil (the country imports almost all its energy)", unit: "$/bbl", source: SRC }
  ],
  priced: [
    "The effective central-bank funding rate is about 13.5% (after this month's 75bp rise in the higher-cost window), against consumer-price inflation a little over 10% (latest published print): a real rate of roughly 3%.",
    "Covered interest parity: with local short rates near 13.5% and US short rates near 1.7%, a one-year forward already prices roughly 11–12% depreciation. Hedging the currency for a year costs about that much in carry.",
    "US: the policy rate is 1.50–1.75% and futures price another 25bp rise at the next meeting with high probability; the 10-year yield touched 3% this month for the first time in several years.",
    "The local currency has lost about 7% against the dollar over the last three months (chart), more than twice the roughly 3% the interest differential paid a carry investor over that quarter."
  ],
  news: [
    { when: "t−1", html: "A major rating agency cut the sovereign one notch deeper into sub-investment grade, citing weaker institutional checks and the external deficit." },
    { when: "t0 (mid-month)", html: "Snap presidential and parliamentary elections were called for about two months from now (≈ t+2). They bring forward the switch to a new constitutional system." },
    { when: "t0 (last week)", html: "The central bank raised the rate on its higher-cost lending window by 75bp to 13.5%. The posted policy rate was left unchanged." },
    { when: "ongoing", html: "The head of state has argued in public, repeatedly, that high interest rates cause inflation, and has called for lower rates." }
  ],
  missing: [
    "Sovereign CDS, local-bond yields and currency option prices: the market's own price of default, inflation and crash risk.",
    "Who holds the country's bonds and equities: how much is foreign, how much is leveraged or fast money.",
    "External debt falling due in the next 12 months, against reserves that are actually usable (net of swaps and short-term liabilities).",
    "Whether firms with dollar debt have hedged it, and when it matures.",
    "How far the central bank can raise rates before it meets political resistance.",
    "The election result, and what institutional changes follow it."
  ],
  voi: { prompt: "From the list of what you do not have, pick the ONE item you would pay most to see. For two or three values it could plausibly take, write how each would move your probabilities and your position." },
  predictions: [
    { id: "fx25", prompt: "In some month within the next 6 months (t+1 … t+6), the local currency's monthly-average value against the dollar is at least 25% below its t0 value.", outcome: 1, note: "Monthly average reached 6.35 per dollar at t+5 against 4.06 at t0: a 36% loss of value (intraday the fall was larger)." },
    { id: "eqloc25", prompt: "In some month within the next 6 months, the equity index in LOCAL currency (monthly average) is at least 25% below t0.", outcome: 0, note: "The local-currency low was t+4, about 16% below t0." },
    { id: "equsd30", prompt: "In some month within the next 6 months, the equity index in US DOLLARS is at least 30% below t0.", outcome: 1, note: "In dollars the index was about 42% below t0 by t+4 and 45% by t+5." },
    { id: "rate5", prompt: "Within the next 6 months, the short-term rate in the chart is at least 5 percentage points higher than at t0.", outcome: 1, note: "The corridor floor went from 7.25% to 16.25% at t+2 and 22.5% after mid-t+5; the one-week repo policy rate was raised to 17.75% at t+2 and 24% at t+5." },
    { id: "cpi30", prompt: "In some month within the next 6 months, consumer-price inflation reaches 30% or more year on year.", outcome: 0, note: "Inflation peaked at about 25% at t+6." },
    { id: "imp15", prompt: "In some month within the next 6 months, seasonally adjusted imports are at least 15% below their t0 level (published next month).", outcome: 1, note: "Imports were about 25% below t0 by t+6: the deficit closed by import compression, not by export growth." }
  ],
  action: { prompt: "What do you do today? Give: (1) your position in this country versus the 1% benchmark weight, (2) whether you hedge the currency and how much, given the hedge costs roughly 11–12% a year in carry, (3) one observable event that would make you add, and one that would make you exit completely." },
  layers: [
    {
      title: "Four weeks later", when: "End of t+1", whenBlind: "End of t+1", until: "2018-05-31",
      html: `<ul>
<li>Early in the month a second major rating agency cut the sovereign rating, citing the currency, inflation and the external deficit.</li>
<li>In an interview abroad in mid-month, the head of state said he expected to take a larger role in monetary policy after the election. The currency fell sharply over the following days; at its worst, intraday, the dollar was up roughly 20% against it from the t0 average.</li>
<li>In the last week of the month the central bank held an emergency meeting and raised the higher-cost lending window rate by 300bp to 16.5%. A few days later it announced that from next month the one-week repo rate becomes the single policy rate, set at 16.5%. The currency recovered part of its fall.</li>
</ul>`,
      ask: "Update your probabilities. Then say what changed your mind most: the emergency hike, or the interview?",
      series: ["fx", "eq", "equsd", "us10", "usd"]
    }
  ],
  outcome: {
    until: "2018-10-31", when: "t+1 … t+6",
    html: `<p><b>Turkey, April 2018.</b> What followed, in order:</p>
<ul>
<li><b>t+2 (June):</b> another 125bp hike to 17.75%. The incumbent won the election under the new executive-presidential system.</li>
<li><b>t+3 (July):</b> the new cabinet named the president's son-in-law as treasury and finance minister, and a decree let the president appoint the central-bank governor. Late in the month the central bank left rates unchanged when markets expected a hike, and the currency fell.</li>
<li><b>t+4 (August):</b> a dispute with the United States over a detained American pastor led to sanctions on two ministers, and on 10 August to doubled US tariffs on Turkish steel and aluminium. The lira fell to about 7.2 per dollar intraday on 13 August, from about 4 at t0. The bank regulator restricted banks' swap transactions with foreigners, which squeezed short sellers.</li>
<li><b>t+5 (September):</b> the central bank raised the policy rate by 625bp to 24%, more than expected. The currency stabilised, and recovered further after the pastor was released in October.</li>
<li><b>Real economy:</b> imports collapsed and the external deficit closed quickly; output fell in the second half of the year; inflation peaked at about 25% in October.</li>
</ul>`,
    series: ["fx", "eq", "equsd", "rate", "cpi", "res", "imp", "tb"]
  },
  debrief: {
    hypotheses: [
      {
        claim: "A global sudden stop: US rates near 3% and a firming dollar pulled funding from the most deficit-dependent emerging markets.",
        for: ["The broad dollar turned up from mid-t0 (visible in the monthly chart from t+1), and the US 10-year yield touched 3% the same month.", "Argentina, also a large-deficit country, had a crisis in the same months.", "Empirical work on capital-flow waves (Forbes & Warnock 2012) finds global risk the most consistent predictor of sudden stops."],
        against: ["Most other deficit countries (India, Indonesia, South Africa) lost far less in 2018, so the global factor alone does not explain the size.", "The largest single moves came on country-specific news: the interview, the July hold, the sanctions."]
      },
      {
        claim: "A credibility crisis: markets doubted the central bank could act independently, so hikes that came under visible duress did not anchor the currency.",
        for: ["The interview in t+1 and the July hold were each followed by large falls.", "Stabilisation came only after a hike larger than expected (to 24%), read as a sign of independence."],
        against: ["The central bank did raise rates by 425bp in May–June and the currency still fell, so the hikes did act.", "The October recovery coincided with the pastor's release, so the effect of credibility cannot be separated from geopolitics."]
      },
      {
        claim: "A bilateral geopolitical shock turned a vulnerable position into a crash.",
        for: ["The biggest daily falls came on 10 and 13 August, around the tariff announcement.", "The recovery followed de-escalation."],
        against: ["By July the monthly-average currency was already about 15% weaker than at t0, before any sanctions.", "Without the deficit and the dollar debt, a tariff on steel exports would be a small shock."]
      }
    ],
    missedSignals: [
      "From t−7 to t−3 imports ran 22–33% above a year earlier as the credit boom fed demand, and the 12-month trade deficit kept widening. Flows that can stop were financing that deficit.",
      "Reserves were falling while the currency weakened, so the capacity to intervene was shrinking.",
      "The posted rates (7.25–8%) were below inflation; even the effective rate left a thin real cushion for a currency under pressure.",
      "A snap election is a variance event. Before it, policy is likely to favour growth over the currency.",
      "The hedge cost of 11–12% a year looked expensive, but it was small next to a realistic crash scenario."
    ],
    traps: [
      "Judging the position in local currency: local equities fell about 16%, but a dollar investor lost about 40%.",
      "\"Cheap\" is not a catalyst: valuation does not protect a position in a funding crisis.",
      "Reading every rate hike as stabilising. A hike that looks forced, or that comes with signs of political pressure, can be read as weakness.",
      "Using the posted policy rate instead of the effective funding rate.",
      "Treating the global story as enough, without asking why this country rather than its peers."
    ],
    baseRates: [
      "Frankel & Rose (1996) define a currency crash as a nominal fall of at least 25% in a year that is also at least 10 points faster than the previous year. In their sample of developing-country years (105 countries, 1971–92) such crashes are uncommon (a few per cent a year). They are more likely with low reserves, falling FDI, fast domestic credit growth and high foreign interest rates; notably, current-account and budget deficits did not predict crashes in their data.",
      "Forbes & Warnock (2012): sudden stops in gross inflows cluster across countries and line up with global risk (for example the VIX) far more than with domestic fundamentals.",
      "Eichengreen & Gupta (2015), on the 2013 'taper tantrum': the countries hit hardest had received large inflows and had big, liquid markets. Budget balance, debt, reserves and growth gave no insulation; prior real appreciation and a wider current-account deficit made it worse."
    ]
  },
  socratic: "Probe: who is the marginal funder of the deficit and what makes them stop; local-currency versus dollar returns; the posted rate versus the effective funding rate; the hedge cost versus a realistic crash scenario; the election as a variance event; what the surge in imports says about the credit boom.",
  sources: [
    { label: "FRED / OECD MEI: share prices (SPASTT01TRM661N), exchange rate (CCUSMA02TRM618N), immediate rate (IRSTCI01TRM156N), CPI (CPALTT01TRM659N), imports and exports (XTIMVA01TRM667S, XTEXVA01TRM667S), unemployment (LRHUTTTTTRM156S)", url: "https://fred.stlouisfed.org/" },
    { label: "FRED / IMF IFS: total reserves excluding gold (TRESEGTRM052N)", url: "https://fred.stlouisfed.org/series/TRESEGTRM052N" },
    { label: "Central Bank of the Republic of Turkey — press releases on monetary policy (2018)", url: "https://www.tcmb.gov.tr/wps/wcm/connect/EN/TCMB+EN/Main+Menu/Announcements/Press+Releases" },
    { label: "Frankel, J. & Rose, A. (1996). Currency crashes in emerging markets: an empirical treatment. Journal of International Economics 41(3–4)", url: "https://doi.org/10.1016/S0022-1996(96)01441-9" },
    { label: "Forbes, K. & Warnock, F. (2012). Capital flow waves: surges, stops, flight, and retrenchment. Journal of International Economics 88(2)", url: "https://doi.org/10.1016/j.jinteco.2012.03.006" },
    { label: "Eichengreen, B. & Gupta, P. (2015). Tapering talk: the impact of expectations of reduced Federal Reserve security purchases on emerging markets. Emerging Markets Review 25", url: "https://doi.org/10.1016/j.ememar.2015.07.002" },
    { label: "Calvo, G. (1998). Capital flows and capital-market crises: the simple economics of sudden stops. Journal of Applied Economics 1(1)", url: "https://doi.org/10.1080/15140326.1998.12040516" }
  ]
};
