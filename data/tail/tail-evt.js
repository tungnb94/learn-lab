LAB.module("tail", {
  "id": "tail-evt",
  "order": 1,
  "title": "Extremes",
  "summary": "What a power tail is, what it does to sums, moments and maxima, and how well a century of daily returns can pin one down. The thread to follow: one large term decides the sum, the excess over a high threshold has one possible shape, and clustered losses carry less information than their number suggests.",
  "sources": [
    {
      "label": "Nair, Wierman & Zwart — The Fundamentals of Heavy Tails (NWZ), draft of May 2021, ch. 2, 3, 7, 9",
      "url": "https://adamwierman.com/wp-content/uploads/2021/05/book-05-11.pdf"
    },
    {
      "label": "QRM tutorial slides, chapter 5: Extreme value theory (qrm_05)",
      "url": "https://github.com/qrmtutorial/qrm/tree/master/slides"
    },
    {
      "label": "Clauset, Shalizi & Newman (2009) — Power-law distributions in empirical data, §3",
      "url": "https://arxiv.org/abs/0706.1062"
    },
    {
      "label": "Laurini, Fearnhead & Tawn (2019) — Evaluation of extremal properties of GARCH(p,q) processes",
      "url": "https://arxiv.org/abs/1908.06835"
    },
    {
      "label": "Li & Peng (2026) — Time-Varying Tails, §4",
      "url": "https://arxiv.org/abs/2611.06005"
    },
    {
      "label": "Optional, paid: Tsay — Analysis of Financial Time Series, 3rd ed., §7.5–7.8; McNeil, Frey & Embrechts — Quantitative Risk Management, chapter “Extreme Value Theory”",
      "url": ""
    }
  ],
  "lessons": [
    {
      "id": "tail-evt-1",
      "title": "What a heavy tail does",
      "minutes": 80,
      "links": [
        {
          "label": "NWZ §2.1–2.4 and §3.1–3.2",
          "url": "https://adamwierman.com/wp-content/uploads/2021/05/book-05-11.pdf"
        },
        {
          "label": "Mikosch & Wintenberger, GARCH as an example of a regularly varying series",
          "url": "https://arxiv.org/abs/1509.00253"
        },
        {
          "label": "Stochastic notes: tails of GARCH",
          "url": "stochastic-notes/ch03.html#sec-vol-tails"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The proof of one big jump uses independence exactly once, to make “both are large” negligible. Find the line.</li><li>Nothing is assumed about the left tail. See why a heavy left tail cannot spoil the limit.</li><li>The limit is about $x\\to\\infty$ with a fixed number of terms. The table for a year of 252 days shows when it starts to be true.</li><li>In the GARCH theorem both directions take three lines. Where does $\\omega\\gt0$ enter?</li></ul><h3>Predict before you read</h3><ol><li>Two independent $t_3$ returns with variance one add up to more than 5. How much likelier is that than one of them alone exceeding 5: 1.2 times, 5 times, 300 times? And for normal returns?</li><li>The market lost 44% in 1931. What share of it came on the worst day?</li><li>An ARCH(1) model has normal shocks. Can its returns have infinite kurtosis?</li></ol><h3>Leave with</h3><p>With a power tail, a large total means one large term, as long as the terms are independent. In market data the terms share a volatility, and the worst years are built from many bad days.</p><h3>Equity-QR angle</h3><p>Sample kurtosis of daily returns is close to a report on the single largest day. Do not compare it across stocks or calibrate a Student law to it.</p>"
    },
    {
      "id": "tail-evt-2",
      "title": "Maxima and exceedances",
      "minutes": 80,
      "links": [
        {
          "label": "NWZ §7.1–7.3 and §9.5.3",
          "url": "https://adamwierman.com/wp-content/uploads/2021/05/book-05-11.pdf"
        },
        {
          "label": "QRM tutorial qrm_05, §5.1 and §5.2.1–5.2.3",
          "url": "https://github.com/qrmtutorial/qrm/tree/master/slides"
        },
        {
          "label": "Laurini, Fearnhead & Tawn, extremal index of GARCH",
          "url": "https://arxiv.org/abs/1908.06835"
        },
        {
          "label": "On this site: the maximum of N variables",
          "url": "#/m/hds-conc/learn/2"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>One line, $n\\bar F(u_n)\\to\\tau$, gives every limit law for the maximum of independent data.</li><li>The excess of a Pareto variable is <em>exactly</em> generalized Pareto. For other tails read (6) as an approximation whose quality you can check.</li><li>The shape seen at a finite threshold, $g'(u)$, against its limit. A lognormal law shows $0.25$ at the 1% level.</li><li>What the extremal index changes and what it leaves alone. The marginal quantile stays.</li></ul><h3>Predict before you read</h3><ol><li>The worst day in ten years of $t_3$ returns: how wide is its 90% range, as a ratio of the ends?</li><li>You know the 1-in-1,000-day loss exactly and days are independent. What is the chance to see at least one such loss in the next 1,000 days?</li><li>The 264 worst days of the last century: in how many calendar years do they fall?</li></ol><h3>Leave with</h3><p>Above a high threshold a two-parameter law is enough: a shape and a scale. How often the threshold is passed, and in what groups, are separate questions with separate parameters.</p><h3>Equity-QR angle</h3><p>A drawdown limit is hit by clusters, not by single days. If your limit survives the 1-in-1,000-day loss once, ask whether it survives it twice within three weeks.</p>"
    },
    {
      "id": "tail-evt-3",
      "title": "Estimating a tail",
      "minutes": 90,
      "links": [
        {
          "label": "NWZ §9.2–9.4 and §9.6.1",
          "url": "https://adamwierman.com/wp-content/uploads/2021/05/book-05-11.pdf"
        },
        {
          "label": "QRM tutorial qrm_05, §5.2.2–5.2.5",
          "url": "https://github.com/qrmtutorial/qrm/tree/master/slides"
        },
        {
          "label": "Clauset, Shalizi & Newman §3.1–3.3",
          "url": "https://arxiv.org/abs/0706.1062"
        },
        {
          "label": "Li & Peng §4: inference for the Hill estimator under dependence",
          "url": "https://arxiv.org/abs/2611.06005"
        },
        {
          "label": "On this site: the bootstrap for dependent data",
          "url": "#/m/hds-boot/learn/1"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The Rényi lemma turns order statistics into independent exponentials. After that, everything about Hill is a statement about a mean.</li><li>Bias against variance in $k$, with an answer for $t_3$: 60 days out of 2,520.</li><li>$S=\\mathbb EN^2/\\mathbb EN$ and not the mean cluster size decides the width of the interval.</li><li>The last table: the interval for the level nearly works, the interval for the index does not. Know why.</li></ul><h3>Predict before you read</h3><ol><li>Ten years of daily data, true index 3, best possible $k$. What is the standard error of $\\hat\\alpha$: 0.05, 0.15, 0.4?</li><li>How often does a nominal 95% interval that assumes independent days contain the true 1-in-1,000-day loss of a GARCH process?</li><li>Hill and the generalized Pareto fit are given the same 264 days. At which level will they start to disagree?</li></ol><h3>Leave with</h3><p>A tail estimate is a level, with the number of days used, the period, and an interval that respects clustering. Beyond the length of the sample it is an extrapolation, and two reasonable models can differ by a fifth.</p><h3>Equity-QR angle</h3><p>Ranking stocks by estimated tail index over a few years is ranking noise. Pool names, or compare loss levels inside the sample.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Regular variation",
      "formula": "\\frac{\\bar F(\\lambda x)}{\\bar F(x)}\\to\\lambda^{-\\alpha}\\quad\\text{for every }\\lambda\\gt0",
      "note": "Student t with ν degrees of freedom has α = ν. Normal and lognormal laws have no finite index."
    },
    {
      "term": "Local index",
      "formula": "\\alpha(x)=\\frac{x f(x)}{\\bar F(x)}",
      "note": "Slope of the log-log plot. For t₅ it is 3.7 at the 1% level, not 5."
    },
    {
      "term": "Moments",
      "formula": "\\mathbb EX^p\\lt\\infty\\ (p\\lt\\alpha),\\qquad\\mathbb EX^p=\\infty\\ (p\\gt\\alpha)",
      "note": "At p = α either case can occur."
    },
    {
      "term": "One big jump",
      "formula": "\\Pr(X_1+\\dots+X_n\\gt x)\\sim n\\bar F(x)\\sim\\Pr(\\max_iX_i\\gt x)",
      "note": "Independent terms, n fixed, x to infinity. No condition on the left tail."
    },
    {
      "term": "Weighted sum",
      "formula": "\\Pr\\Big(\\sum_iw_iX_i\\gt x\\Big)\\sim\\Big(\\sum_iw_i^\\alpha\\Big)\\bar F(x)",
      "note": "Equal weights: factor n^{1−α}. A common factor breaks it."
    },
    {
      "term": "Tail index of GARCH(1,1)",
      "formula": "\\mathbb E(\\alpha Z^2+\\beta)^{\\kappa/2}=1",
      "note": "κ is the index of the returns, always below that of the shocks. ARCH(1), normal shocks: κ = 4 at α = 0.577."
    },
    {
      "term": "Maximum of independent data",
      "formula": "n\\bar F(u_n)\\to\\tau\\iff\\Pr(M_n\\le u_n)\\to e^{-\\tau}",
      "note": "The Poisson approximation. Source of all limits below."
    },
    {
      "term": "Three types (GEV)",
      "formula": "H_\\xi(x)=\\exp\\big(-(1+\\xi x)^{-1/\\xi}\\big),\\quad H_0(x)=\\exp(-e^{-x})",
      "note": "ξ > 0 Fréchet, ξ = 1/α; ξ = 0 Gumbel; ξ < 0 finite end point."
    },
    {
      "term": "Generalized Pareto tail",
      "formula": "\\bar G_{\\xi,\\beta}(y)=\\Big(1+\\frac{\\xi y}{\\beta}\\Big)^{-1/\\xi}",
      "note": "Exact for the excess of a Pareto variable with ξ = 1/α, β = u/α."
    },
    {
      "term": "Raising the threshold",
      "formula": "\\beta(v)=\\beta+\\xi(v-u),\\qquad e(v)=\\frac{\\beta+\\xi(v-u)}{1-\\xi}",
      "note": "The shape stays, the scale grows. Mean excess needs ξ < 1."
    },
    {
      "term": "Level exceeded once in m days",
      "formula": "x_m=u+\\frac\\beta\\xi\\big((m\\zeta)^\\xi-1\\big),\\qquad\\zeta=\\Pr(X\\gt u)",
      "note": "Equals VaR at level 1 − 1/m."
    },
    {
      "term": "Worst day of n",
      "formula": "\\Pr(M_n\\le x)\\approx F(x)^{n\\theta}",
      "note": "θ is the extremal index, 1/θ the mean cluster size."
    },
    {
      "term": "Hill estimator",
      "formula": "H_k=\\frac1k\\sum_{i=1}^k\\log\\frac{X_{(i)}}{X_{(k+1)}},\\qquad\\frac{2kH_k}{\\xi}\\sim\\chi^2_{2k}",
      "note": "The chi-square law is exact for independent Pareto data. Variance ξ²/k."
    },
    {
      "term": "Bias and best k",
      "formula": "\\mathbb EH_k-\\xi\\approx B(k/n)^\\rho,\\qquad k^*=\\Big(\\frac{\\xi^2}{2\\rho B^2}\\Big)^{\\frac1{1+2\\rho}}n^{\\frac{2\\rho}{1+2\\rho}}",
      "note": "For t₃: ρ = 2/3, B = 0.450, k* = 0.684 n^{4/7}."
    },
    {
      "term": "Clustering factor",
      "formula": "\\mathrm{Var}(H_k)\\approx\\frac{\\xi^2}k\\,S,\\qquad S=1+2\\sum_{j\\ge1}\\lim_u\\Pr(X_{t+j}\\gt u\\mid X_t\\gt u)",
      "note": "S = E N²/E N for cluster size N, at least 1/θ."
    },
    {
      "term": "Extrapolated level",
      "formula": "\\hat x_m=X_{(k+1)}\\Big(\\frac{mk}n\\Big)^{H_k},\\qquad\\mathrm{sd}(\\log\\hat x_m)\\approx\\log\\frac{mk}n\\cdot\\frac{\\xi\\sqrt S}{\\sqrt k}",
      "note": "The factor log(mk/n) is the price of extrapolation."
    }
  ],
  "flashcards": [
    {
      "q": "Where does the proof of one big jump use independence?",
      "a": "To make $\\Pr(X\\gt\\delta x,\\,Y\\gt\\delta x)=\\Pr(X\\gt\\delta x)\\Pr(Y\\gt\\delta x)$ negligible against $\\bar F(x)$. With dependence this event can be as likely as one large term."
    },
    {
      "q": "Why does a heavy left tail not matter in $\\Pr(X+Y\\gt x)\\sim2\\bar F(x)$?",
      "a": "To cancel a jump, the other variable must fall below $-\\delta x$ at the same time. That probability goes to zero, however slowly, so it removes a vanishing fraction of the jumps."
    },
    {
      "q": "$t_3$ shocks: factor by which 25 independent equal positions reduce the probability of a given far loss?",
      "a": "$n^{1-\\alpha}=25^{-2}=1/625$ against one position of the full size. The variance falls only by 25."
    },
    {
      "q": "What does the sample kurtosis estimate when $\\alpha\\lt4$?",
      "a": "Nothing. The fourth moment is infinite, so it grows without limit, in jumps made by single days."
    },
    {
      "q": "Condition for $\\mathbb E\\sigma_t^{2s}\\lt\\infty$ in GARCH(1,1)?",
      "a": "$\\mathbb E(\\alpha Z^2+\\beta)^s\\lt1$, necessary and sufficient. For $s=1$: $\\alpha+\\beta\\lt1$."
    },
    {
      "q": "Tail index of an integrated GARCH(1,1), $\\alpha+\\beta=1$?",
      "a": "$2$, for every shock law with variance one, since $\\kappa=2$ solves $\\mathbb E(\\alpha Z^2+\\beta)^{\\kappa/2}=1$."
    },
    {
      "q": "How does the maximum of $n$ variables grow for a Pareto tail and for an exponential one?",
      "a": "Like $n^{1/\\alpha}$, with randomness of the same size; like $\\log n$, with randomness of order one."
    },
    {
      "q": "Excess of a Pareto variable over $u$: which law?",
      "a": "Exactly generalized Pareto with $\\xi=1/\\alpha$ and $\\beta=u/\\alpha$."
    },
    {
      "q": "Slope of the mean excess function under a generalized Pareto tail?",
      "a": "$\\xi/(1-\\xi)$. For $\\xi=0.2$ it is $0.25$."
    },
    {
      "q": "Chance of at least one 1-in-$m$-day loss within $m$ days, independent days and extremal index $\\theta$?",
      "a": "$1-e^{-1}=63\\%$, and $1-e^{-\\theta}$ with clustering. For $\\theta=0.5$: $39\\%$."
    },
    {
      "q": "Does the extremal index change the 1-in-1,000-day level?",
      "a": "No. The level belongs to the marginal law. $\\theta$ changes how exceedances are grouped, and it enters when you go from block maxima to daily quantiles."
    },
    {
      "q": "Lemma behind the Hill estimator?",
      "a": "Rényi: for sorted exponentials with mean $\\xi$ the scaled gaps $j(E_{(j)}-E_{(j+1)})$ are independent exponentials with mean $\\xi$."
    },
    {
      "q": "Standard error of $\\hat\\alpha=3$ from 100 independent tail days?",
      "a": "$\\alpha/\\sqrt k=0.3$. With a clustering factor $S=4$ it is $0.6$."
    },
    {
      "q": "Why is $S$ larger than the mean cluster size?",
      "a": "$S=\\mathbb EN^2/\\mathbb EN\\ge\\mathbb EN$. Clusters of very unequal size carry less information than equal ones."
    },
    {
      "q": "Variance of $\\hat\\xi$: Hill against the generalized Pareto fit?",
      "a": "$\\xi^2/k$ against about $(1+\\xi)^2/k$. At $\\xi=\\frac13$ a factor of 16, bought by assuming $\\beta=\\xi u$."
    },
    {
      "q": "In the GARCH simulation, coverage of nominal 95% intervals for the 1-in-1,000-day loss?",
      "a": "Independent-days Hill 60%, generalized Pareto profile 54%, block bootstrap 88%."
    }
  ],
  "projects": [
    {
      "id": "tail-evt-p1",
      "title": "Do industries differ in their tail index?",
      "level": "core",
      "hours": "5–8",
      "goal": "Estimate the tail index of 49 US industry portfolios and decide how much of the spread between them is sampling error. The second half compares the loss level of an equally weighted portfolio with that of its members and measures how much tail diversification is left when a market factor is present. An AI assistant can write the code. You state each expected number first and explain each gap.",
      "data": "Kenneth French library, 49 industry portfolios, daily, value-weighted, and the daily factors for the risk-free rate. Use complete rows from January 1970. Losses are minus the simple return in percent. Our check used the file downloaded on 31 December 2026: 14,329 days to October 2026.",
      "steps": [
        "Before computing: write down the standard error of the tail index for k = 1% of the days if days were independent, and your guess of the spread of the 49 estimates.",
        "Compute the Hill estimate and the level exceeded once in 1,000 days for each industry, with k equal to 1% of the days.",
        "For each industry, run a block bootstrap with blocks of 250 days. Record the standard deviation of the estimate and a 95% interval.",
        "Compare the standard deviation of the 49 estimates with the typical bootstrap standard deviation. Remember that the 49 estimates are positively correlated, which reduces their spread.",
        "Count how many intervals contain 3, 4 and the median estimate.",
        "Build the equally weighted portfolio. Compare its 1,000-day level with the median industry level, with the ratio of volatilities, and with the ratio n^{(1−α)/α} that independent industries would give.",
        "Write half a page: would you give two industries different tail indices in a risk model?"
      ],
      "deliverables": [
        "Table of 49 estimates with intervals.",
        "One figure: the sorted estimates with their intervals and a line at the median.",
        "The diversification comparison, with three ratios.",
        "The half-page answer."
      ],
      "acceptance": [
        "k = 143. Estimates run from about 2.64 (insurance) to 4.18 (gold), median about 3.25.",
        "Standard deviation across industries about 0.30; median bootstrap standard deviation about 0.39; independent-days value about 0.27.",
        "About 41 of 49 intervals contain 3, about 41 contain 4 and about 46 contain the median. Counts may move by two or three with the seed.",
        "1,000-day loss: equally weighted about 6.3%, median industry about 7.7%, ratio about 0.82. Volatility ratio about 0.75. Independence would give about 0.07 (0.075 with α = 3, 0.068 with the median estimate 3.25).",
        "The text states that the data do not show different indices, and that this is not the same as showing equal ones."
      ],
      "extensions": [
        "Force a common index and re-estimate the levels. Whose level moves most?",
        "Repeat for the residuals after removing the market return with a rolling beta."
      ]
    },
    {
      "id": "tail-evt-p2",
      "title": "Replicate the “cubic law” for the daily US index",
      "level": "replication",
      "hours": "6–9",
      "paper": {
        "label": "Gopikrishnan, Plerou, Amaral, Meyer & Stanley (1999) — Scaling of the distribution of fluctuations of financial market indices",
        "url": "https://arxiv.org/abs/cond-mat/9905305"
      },
      "goal": "The paper reports a tail exponent near 3 for S&P 500 returns from minutes to days. Replicate its daily estimates on a public market index for the same years, with its two methods, and add the thing the paper's error bars leave out: dependence and the choice of the fitting range.",
      "data": "Kenneth French daily factors, market return Mkt−RF+RF, 1962 to 1996, as log returns minus their mean, divided by their standard deviation (the paper's normalised return). The paper uses the S&P 500 itself, so agreement can only be approximate. Our sample has 8,812 days.",
      "steps": [
        "Read the paper's data section, its definition of the normalised return and Table I. Note the four daily values with their errors.",
        "Compute the empirical tail of positive and of negative normalised returns. Regress its logarithm on log g over the range 1 to 10, and again over 2 to 10.",
        "Compute the Hill estimate for the largest 0.5%, 1%, 2% and 5% of days, for both signs.",
        "Give a block-bootstrap interval for one Hill estimate per sign and compare it with the printed errors.",
        "Vary the lower end of the regression range from 1 to 4 and plot the exponent.",
        "Write a page: which part of the claim “α is about 3” survives, and what your sample cannot say."
      ],
      "deliverables": [
        "Table: paper against replication, both methods and signs.",
        "Figure: exponent against the lower end of the fitting range.",
        "The one-page judgement."
      ],
      "acceptance": [
        "The paper's daily S&P values are quoted correctly: regression 3.66 ± 0.11 (positive) and 3.61 ± 0.11 (negative); Hill 3.19 ± 0.17 and 3.33 ± 0.16.",
        "Hill, negative returns: about 3.4 to 3.5 at 1% to 2% of the days and 3.0 to 3.1 at 5%. Positive: about 3.5 at 2% and 2.9 to 3.0 at 5%. The values move by up to 0.1 with the rounding of k.",
        "Regression over 1 to 10 gives about 2.8 for both signs; over 2 to 10 about 3.4 (negative) and 3.7 (positive). The write-up says that the regression depends on the range more than its printed error suggests.",
        "The write-up names at least two reasons why the printed errors are too small."
      ],
      "extensions": [
        "Repeat on 1997 to 2026, which the authors could not see.",
        "Fit a stretched exponential above the same threshold and compare the likelihoods, as in the debate question of this module."
      ]
    },
    {
      "id": "tail-evt-p3",
      "title": "Which interval for a rare loss can you trust?",
      "level": "stretch",
      "hours": "8–12",
      "goal": "Measure the coverage of four 95% intervals for the 1-in-1,000-day loss when the truth is known: Hill with independent days, generalized Pareto profile likelihood, empirical quantile with block bootstrap, Hill with block bootstrap. Then find out which part of the failure is dependence and which part is bias.",
      "data": "Simulation. GARCH(1,1) with α = 0.08, β = 0.90, t₆ shocks scaled to variance one, unconditional variance one, series of 26,360 days. The true levels come from one very long simulation.",
      "steps": [
        "Get the true tail index from the moment equation and the true levels from at least 20 million days. Give a simulation error for each.",
        "Simulate 200 or more series. For each one compute the four intervals with k = 1% of the days, 200 bootstrap samples and blocks of 250 days.",
        "Tabulate coverage, mean width, and misses on each side.",
        "Repeat with independent draws from the same marginal law (shuffle one long simulated series and cut it). This isolates bias from dependence.",
        "Do the same for the tail index itself and explain the difference.",
        "Change the block length to 21 and 1,000 days and the series length to 2,520 days. Predict each effect first."
      ],
      "deliverables": [
        "Coverage table with Monte Carlo errors.",
        "A second table for the shuffled data.",
        "One page: the interval you would put in a risk report, with its true coverage in your experiments."
      ],
      "acceptance": [
        "True index 4.29; true levels about 5.14 (1,000 days) and 9.2 (10,000 days).",
        "Coverage for the 1,000-day level near 60% for the independent-days Hill interval, 49 to 54% for the profile interval, 82 to 86% for the empirical quantile and 86 to 88% for Hill with block bootstrap (ranges from two independent runs of 200 to 400 series), each within Monte Carlo error.",
        "When the block-bootstrap Hill interval misses, the truth lies above it in almost every case (13% of the series against 1% in our run).",
        "Independent draws from the same marginal law: both the independent-days and the block-bootstrap Hill interval cover about 96%, and the bootstrap interval for ξ covers below 10%. The write-up concludes that the level fails through dependence and the index through bias.",
        "Blocks of 21 days: coverage of the bootstrap Hill interval falls to about 72%. Blocks of 1,000 days: about 86%, no better than 250.",
        "Series of 2,520 days (k = 25): about 64% for the independent-days interval and 68% for the block bootstrap, with nearly all misses below the truth; for independent draws 94% and 89%.",
        "Coverage for the inverse index ξ at 26,360 days is far below nominal even with the bootstrap (33 to 39%), and the write-up traces it to bias: mean estimate about 0.285 against 0.233.",
        "Every coverage number has a standard error (about 2.3 points for 88% from 200 series)."
      ],
      "extensions": [
        "Estimate the clustering factor S and widen the independent-days interval by its square root. Does it match the bootstrap?",
        "Replace the percentile bootstrap by a studentised one."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The limit theory of univariate extremes is largely settled. The open problems are statistical and all three appear in daily returns: how to choose the threshold and carry its uncertainty along, how to do inference when extremes cluster, and how to treat a tail that may change over time. A smaller line asks for estimates that err on the safe side by design.",
    "threads": [
      {
        "title": "Tails that move through time",
        "why": "Is the tail index a constant of the market or a state variable? Li and Peng give a local Hill estimator with inference that is valid under dependence, using the clustering factor S of the third lesson. In their S&P 500 application the shape of the loss tail is compatible with a constant for raw returns and varies for volatility-filtered ones.",
        "refs": [
          {
            "label": "Li & Peng (November 2026) — Time-Varying Tails",
            "url": "https://arxiv.org/abs/2611.06005"
          }
        ]
      },
      {
        "title": "Choosing the threshold",
        "why": "Every estimate of this module depends on k. Belzile and Davison review more than 40 selection procedures, compare them in a large simulation study and stress that the uncertainty of the choice is usually ignored.",
        "refs": [
          {
            "label": "Belzile & Davison (June 2026) — Choosing the Threshold in Extreme Value Analysis",
            "url": "https://arxiv.org/abs/2606.28540"
          }
        ]
      },
      {
        "title": "Conservative estimates",
        "why": "Overestimating α is the dangerous error. Gösgens, van Parys and Zwart compute how fast the probability of that error decays for the Hill estimator and show that a simple rescaling of it is optimal in a precise sense.",
        "refs": [
          {
            "label": "Gösgens, van Parys & Zwart (September 2026) — Large and Moderate Deviations for Conservative Tail-Index Estimation",
            "url": "https://arxiv.org/abs/2609.31127"
          }
        ]
      },
      {
        "title": "Block maxima return",
        "why": "Threshold methods had pushed block maxima aside. Carl, Padoan and Rizzelli develop likelihood and Bayesian theory for block maxima of time series, with intervals for the extremal index and return levels. Neves and Xu combine both views by applying a Hill-type estimate to the larger block maxima.",
        "refs": [
          {
            "label": "Carl, Padoan & Rizzelli (2025) — Asymptotic theory for the likelihood-based block maxima method in time series",
            "url": "https://arxiv.org/abs/2506.17448"
          },
          {
            "label": "Neves & Xu (December 2025) — A hybrid-Hill estimator enabled by heavy-tailed block maxima",
            "url": "https://arxiv.org/abs/2512.19338"
          }
        ]
      },
      {
        "title": "Many correlated stocks at once",
        "why": "Köhler, Heckens and Guhr rotate high-frequency stock returns into the eigenvectors of their correlation matrix and fit threshold models to each rotated series. This separates the tail of the market mode from sector and residual tails.",
        "refs": [
          {
            "label": "Köhler, Heckens & Guhr (2026) — Extreme Value Analysis for Finite, Multivariate and Correlated Systems with Finance as an Example",
            "url": "https://arxiv.org/abs/2603.05260"
          }
        ]
      }
    ],
    "openQuestions": [
      "Is there a block bootstrap, or a correction of it, whose intervals for a 1-in-1,000-day loss reach nominal coverage on GARCH-like series of realistic length?",
      "How should the uncertainty from choosing k enter a reported interval?",
      "Can a slowly changing tail index be told apart from a constant index with changing volatility, with a century of one market's data?"
    ],
    "brainstorm": [
      "Pool 49 industries with a common tail index and different scales. How many effective tail days does the pooled estimate have, given that their worst days coincide?",
      "Use the opposite finite-sample errors of the Hill and the generalized Pareto estimates to build a range for a loss level. Does it cover better than a bootstrap interval of one method?",
      "Compare the clustering factor S of raw losses and of losses divided by a volatility forecast. Is most of the lost information recovered?"
    ]
  }
});
