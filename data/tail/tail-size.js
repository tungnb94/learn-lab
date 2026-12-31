LAB.module("tail", {
  "id": "tail-size",
  "order": 4,
  "title": "Drawdown and size",
  "summary": "How deep a book can fall when volatility comes in waves, and how much to hold when one day can cost a fifth of it. The thread to follow: ordinary drawdowns are set by volatility, rare ones by its waves and by gaps, and the size that survives is decided by the largest loss without a trade.",
  "sources": [
    {
      "label": "Magdon-Ismail, Atiya, Pratap & Abu-Mostafa — On the Maximum Drawdown of a Brownian Motion (preprint, 2003)",
      "url": "https://www.cs.rpi.edu/~magdon/ps/journal/drawdown_journal.pdf"
    },
    {
      "label": "Chekhlov, Uryasev & Zabarankin (2003) — Portfolio Optimization with Drawdown Constraints",
      "url": "https://www.cis.upenn.edu/~mkearns/finread/drawdown.pdf"
    },
    {
      "label": "Goldberg & Mahmoud (2016) — Drawdown: From Practice to Theory and Back Again",
      "url": "https://arxiv.org/abs/1404.7493"
    },
    {
      "label": "Busseti, Ryu & Boyd (2016) — Risk-Constrained Kelly Gambling",
      "url": "https://arxiv.org/abs/1603.06183"
    },
    {
      "label": "Cont & Tankov (2007) — Constant Proportion Portfolio Insurance in Presence of Jumps in Asset Prices",
      "url": "https://hal.science/hal-00129413"
    },
    {
      "label": "Background on this site: stochastic notes, ch. 6 (Kelly) and ch. 10 (Brownian drawdowns); intraday book, ch. 14 (stop-losses and limits)",
      "url": "stochastic-notes/ch10.html#sec-bm-drawdown"
    }
  ],
  "lessons": [
    {
      "id": "tail-size-1",
      "title": "Drawdown beyond the Brownian formulas",
      "minutes": 85,
      "links": [
        {
          "label": "Magdon-Ismail et al., §1",
          "url": "https://www.cs.rpi.edu/~magdon/ps/journal/drawdown_journal.pdf"
        },
        {
          "label": "Chekhlov, Uryasev & Zabarankin, §2–4 and 6",
          "url": "https://www.cis.upenn.edu/~mkearns/finread/drawdown.pdf"
        },
        {
          "label": "Goldberg & Mahmoud, §2, 3 and 5.2",
          "url": "https://arxiv.org/abs/1404.7493"
        },
        {
          "label": "Stochastic notes: Brownian drawdowns",
          "url": "stochastic-notes/ch10.html#sec-bm-drawdown"
        },
        {
          "label": "On this site: minimum formula for ES",
          "url": "#/m/tail-var/learn/0"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The maximum drawdown of a year is squeezed between its worst day and the sum of its losses. That two-line bound gives the far tail.</li><li>In the theorem on random volatility, find the line that needs volatility to be independent of the shocks. GARCH breaks it.</li><li>In the linear programme, the running peak is only bounded from below. Why is that enough?</li><li>How many separate episodes stand behind the worst 5% of a century of days.</li></ul><h3>Predict before you read</h3><ol><li>Shuffle the daily returns of the US market. What happens to the median and to the 99% point of the one-year maximum drawdown?</li><li>Two markets have the same average variance. One has constant volatility, the other calm and wild years. Which has the larger <em>expected</em> maximum drawdown?</li><li>You choose industry weights to minimise past drawdowns. Will next year's drawdown be smaller than for minimum variance?</li></ol><h3>Leave with</h3><p>Fat-tailed days do not make deep drawdowns. Long stretches of high volatility do, and so does autocorrelation. A drawdown measure on one path contains very few events.</p><h3>Equity-QR angle</h3><p>If you agree to a drawdown limit, compute its false-alarm rate with a simulation that keeps volatility waves. Shuffled days make every limit look safer than it is.</p>"
    },
    {
      "id": "tail-size-2",
      "title": "Size when a crash is possible",
      "minutes": 85,
      "links": [
        {
          "label": "Busseti, Ryu & Boyd, §2–4",
          "url": "https://arxiv.org/abs/1603.06183"
        },
        {
          "label": "Cont & Tankov, §1 and 3.1",
          "url": "https://hal.science/hal-00129413"
        },
        {
          "label": "Stochastic notes: Kelly and log-optimal growth",
          "url": "stochastic-notes/ch06.html#sec-mart-kelly"
        },
        {
          "label": "Intraday book: stop-losses and Kelly failure modes",
          "url": "intraday-book/ch14.html#sec-risk-stops"
        },
        {
          "label": "On this site: Euler contributions to ES",
          "url": "#/m/tail-dep/learn/2"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The quadratic $(A-f)(B-f)=\\lambda/\\sigma^2$: both bounds on the size can be read off without solving it.</li><li>At the true Kelly size the reciprocal of wealth is a martingale, whatever the returns. Which first-order condition makes it one?</li><li>In the floor theorem $J$ is the fall between two <em>trades</em>.</li><li>What the posterior drift depends on. The peak of the profit curve is not in the formula.</li></ul><h3>Predict before you read</h3><ol><li>Drift 10%, volatility 10%, and a 20% crash about once in 20 years. Kelly without the crash is 10. With it?</li><li>You computed Kelly from the true mean and variance, crashes included, and hold half. How close are you to the true Kelly size?</li><li>A floor at 90% and a multiplier of 5: how many days locked at a 7% limit can it survive?</li></ol><h3>Leave with</h3><p>Fix the loss that must be survived, then the growth. The crash size matters much more than its frequency, and no formula based on mean and variance sees it.</p><h3>Equity-QR angle</h3><p>A hedged book at several times capital should write down its $1/c$ first. The ES limit will not do it, because a crash is rarer than the level of the ES.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Maximum drawdown",
      "formula": "\\mathrm{MDD}_T=\\max_{s\\le t\\le T}(X_s-X_t),\\qquad|\\mathrm{MDD}(x)-\\mathrm{MDD}(y)|\\le2\\max_t|x_t-y_t|",
      "note": "Additive returns, start counted as a peak. The bound makes it a continuous functional of the path."
    },
    {
      "term": "Independent days: centre",
      "formula": "\\frac{\\mathrm{MDD}_n}{\\sigma_d\\sqrt n}\\to\\mathrm{MDD}(W_t+bt)\\ \\text{on }[0,1]",
      "note": "Finite variance is enough. The daily law does not matter."
    },
    {
      "term": "Independent days: far tail",
      "formula": "\\Pr(\\mathrm{MDD}_n\\gt x)\\sim n\\bar F(x)",
      "note": "One big jump. For t₃ days and one year it takes over near 4 annual volatilities."
    },
    {
      "term": "Random volatility",
      "formula": "\\mathbb E\\,\\mathrm{MDD}=\\sqrt{\\pi/2}\\;\\mathbb E\\sqrt\\Lambda\\le\\sqrt{\\pi/2}\\,\\sqrt{\\mathbb E\\Lambda}",
      "note": "No drift, volatility independent of the shocks. Lower mean, fatter tail."
    },
    {
      "term": "CDaR",
      "formula": "\\mathrm{CDaR}_a=\\min_\\zeta\\Big\\{\\zeta+\\frac1{(1-a)N}\\sum_k(D_k-\\zeta)^+\\Big\\}",
      "note": "ES of the drawdowns of one path. a = 0: average, a → 1: maximum."
    },
    {
      "term": "Running peak in an LP",
      "formula": "u_0=0,\\ u_k\\ge u_{k-1},\\ u_k\\ge y_k^Tw,\\ z_k\\ge u_k-y_k^Tw-\\zeta,\\ z_k\\ge0",
      "note": "Constant weights and additive returns."
    },
    {
      "term": "CED",
      "formula": "\\mathrm{CED}_a=\\mathrm{ES}_a(\\mathrm{MDD}_T)",
      "note": "ES over the law of paths. Convex and homogeneous in the weights."
    },
    {
      "term": "Autocorrelation",
      "formula": "\\frac{\\mathrm{MDD}_n}{\\sigma_d\\sqrt n}\\to\\sqrt{\\frac{1+\\phi}{1-\\phi}}\\,\\max_{t\\le1}|W_t|",
      "note": "AR(1) without drift, σ_d the volatility of the returns. φ = 0.1: factor 1.11."
    },
    {
      "term": "Growth with crashes",
      "formula": "g(f)=f\\mu-\\tfrac12f^2\\sigma^2+\\lambda\\log(1-fc)",
      "note": "μ is the drift between crashes. −∞ for f ≥ 1/c."
    },
    {
      "term": "Kelly with a crash",
      "formula": "(A-f)(B-f)=\\frac{\\lambda}{\\sigma^2},\\quad f^*=\\tfrac12\\Big(A+B-\\sqrt{(A-B)^2+4\\lambda/\\sigma^2}\\Big)",
      "note": "A = μ/σ², B = 1/c. Below both, and below (μ−λc)/(σ²+λc²)."
    },
    {
      "term": "Halving rule at true Kelly",
      "formula": "\\mathbb E\\frac1{1+f^*R}=1\\ \\Rightarrow\\ \\Pr(\\inf_nV_n\\le x)\\le x",
      "note": "Any law of returns with an interior optimum."
    },
    {
      "term": "Drawdown exponent",
      "formula": "\\mathbb E(1+fR)^{-\\theta}\\le1\\ \\Rightarrow\\ \\Pr(\\inf_nV_n\\lt x)\\lt x^\\theta",
      "note": "Busseti, Ryu & Boyd §4. Continuous returns: θ = 2/(multiple of Kelly) − 1."
    },
    {
      "term": "Floor and gap",
      "formula": "C\\mapsto C(1-mJ),\\qquad\\text{broken}\\iff J\\gt1/m",
      "note": "J is the fall between two trades. k locked days at limit ℓ: J = 1 − (1−ℓ)^k."
    },
    {
      "term": "Rate of floor breaks",
      "formula": "\\nu\\approx252\\,\\bar F(1/m)\\propto m^\\alpha,\\qquad\\Pr(\\text{broken in }T)=1-e^{-\\nu T}",
      "note": "Daily trading, days independent, power tail."
    },
    {
      "term": "ES budget",
      "formula": "f=b/s",
      "note": "b: ES allowed, s: ES per unit of exposure. Does not see crashes rarer than the level."
    },
    {
      "term": "Size under an unknown drift",
      "formula": "f_t=\\frac1{\\sigma^2}\\cdot\\frac{m_0/\\tau^2+X_t/\\sigma^2}{1/\\tau^2+t/\\sigma^2}",
      "note": "Log utility, constant drift, normal prior. Depends on total profit and time, not on the peak."
    }
  ],
  "flashcards": [
    {
      "q": "Why do shuffled daily returns give nearly the Brownian drawdown law?",
      "a": "Shuffling makes the days independent. With finite variance the rescaled path converges to Brownian motion (Donsker), and the maximum drawdown is a continuous functional of the path."
    },
    {
      "q": "Two-sided bound that gives $\\Pr(\\mathrm{MDD}_n\\gt x)\\sim n\\bar F(x)$?",
      "a": "$\\max_iL_i\\le\\mathrm{MDD}_n\\le\\sum_iL_i^+$. Both ends have tail $n\\bar F(x)$, the upper one by one big jump."
    },
    {
      "q": "Same average variance, but volatility moves. What happens to the mean and to the tail of the maximum drawdown?",
      "a": "The mean falls (Jensen for $\\sqrt\\Lambda$), the far tail becomes infinitely heavier in ratio. Assumes no drift and volatility independent of the shocks."
    },
    {
      "q": "US market, one year: probability of a fall above 40% with independent days and in the data?",
      "a": "About $0.1\\%$ and $4.7\\%$ (1,244 overlapping windows; four of 104 separate years)."
    },
    {
      "q": "Why are blocks of 21 days too short for a drawdown bootstrap?",
      "a": "Volatility waves last many months. The next block comes from another period, so the bad months are not joined. The 99% point is $41\\%$, against $50\\%$ in the data."
    },
    {
      "q": "Relation between CDaR and ES?",
      "a": "CDaR is ES of the uniform law on the $N$ drawdowns of one path. It is defined by the same minimum formula."
    },
    {
      "q": "Why may the variable $u_k$ in the CDaR programme lie above the running peak?",
      "a": "The constraints only force $u_k\\ge M_k$. A larger value can never lower the objective, so the minimum is the same."
    },
    {
      "q": "In what sense is a minimum-drawdown portfolio a bet on past returns?",
      "a": "A path that rose steadily has small drawdowns. So the optimiser selects a high in-sample mean, which does not persist reliably."
    },
    {
      "q": "Factor on drawdowns for daily autocorrelation $\\phi=0.2$ at unchanged volatility?",
      "a": "$\\sqrt{1.2/0.8}=1.22$ for long horizons and no drift."
    },
    {
      "q": "$\\mu=10\\%$, $\\sigma=10\\%$, crash of $20\\%$ every 20 years. Kelly size?",
      "a": "$A=10$, $B=5$, $4\\lambda/\\sigma^2=20$: $\\frac12(15-\\sqrt{45})=4.15$."
    },
    {
      "q": "Why is the normal formula with the <em>true</em> mean and variance still too large?",
      "a": "$\\frac1{1-x}\\gt1+x$: the marginal cost of a crash grows faster than the quadratic term. In the example $7.5$ against $4.15$, and above the ruin point $5$."
    },
    {
      "q": "Which is worse for a Kelly size: a wrong crash rate or a wrong crash size?",
      "a": "The size. A factor of two in the rate costs about $5\\%$ of growth in the example. A crash of $30\\%$ instead of $20\\%$ is ruin."
    },
    {
      "q": "Proof that $\\Pr(\\text{wealth ever}\\le x)\\le x$ at full Kelly?",
      "a": "The first-order condition gives $\\mathbb E\\frac1{1+f^*R}=1$, so $1/V_n$ is a non-negative martingale. Apply the maximal inequality."
    },
    {
      "q": "Largest CPPI multiplier that survives three untraded days at a 7% limit?",
      "a": "$1/(1-0.93^3)=1/0.196=5.1$."
    },
    {
      "q": "Doubling the multiplier, tail index 3: how does the rate of floor breaks change?",
      "a": "By $2^3=8$, since the rate is proportional to $\\bar F(1/m)$."
    },
    {
      "q": "Constant unknown drift, log utility: does the distance from the peak enter the size?",
      "a": "No. Total profit $X_t$ and time $t$ are sufficient. The peak can matter only if the drift changes over time."
    }
  ],
  "projects": [
    {
      "id": "tail-size-p1",
      "title": "Replicate conditional expected drawdown, and find out why the numbers differ",
      "level": "replication",
      "hours": "6–9",
      "paper": {
        "label": "Goldberg & Mahmoud (2016) — Drawdown: From Practice to Theory and Back Again",
        "url": "https://arxiv.org/abs/1404.7493"
      },
      "goal": "Goldberg and Mahmoud report conditional expected drawdown (CED) for US equity from 1982 to 2013 and argue that it reacts to serial correlation more than volatility and expected shortfall do. Replicate the equity row of their Table 5.1 and their simulation on public data. On our data the six-month and one-year values come out much lower than theirs, by more than we would expect from the choice of index. We do not know the reason: the data, the estimator or the windows may differ. The task is to test the explanations that can be tested and to see which conclusions do not depend on them.",
      "data": "Kenneth French daily factors, market return Mkt−RF+RF, 1982 to 2013. The paper uses the S&P 500 from a licensed database, so small differences are expected. Our check used the file downloaded on 31 December 2026.",
      "steps": [
        "Read §2, §5 and Appendix A of the paper. Write down the estimator of CED: rolling paths of fixed length, maximum drawdown of each path, average of the largest 10%.",
        "Before computing: from the daily volatility and the Brownian law, estimate the mean and the 90% point of the six-month maximum drawdown.",
        "Compute annual volatility, daily ES at 90%, and CED at 90% for paths of 125, 250 and 1,250 days. Next to each CED print the largest maximum drawdown.",
        "Compare with Table 5.1. Offer an explanation for each gap and test the ones that can be tested.",
        "Repeat the simulation of Figure 5.4: AR(1) returns with fixed shock variance. Then repeat it with fixed return variance and compare with the factor √((1+φ)/(1−φ)).",
        "Compute the rolling 125-day autocorrelation, volatility, ES and maximum drawdown of the market and their correlations, as in Table 5.2.",
        "Write one page: which claims are mathematics, which are supported by your data, and which are not."
      ],
      "deliverables": [
        "Table: paper against replication, with the maximum in an extra column.",
        "Figure: risk measures against φ, under both normalisations.",
        "The one-page judgement."
      ],
      "acceptance": [
        "The paper's row is quoted correctly: volatility 18.35%, ES 2.19%, CED 47%, 51% and 57%.",
        "Replication: volatility about 17.6%, ES about 1.98%, CED about 28%, 37% and 55%. Largest drawdowns in the same windows: about 46%, 51% and 55%.",
        "The write-up notes that the paper's six-month and one-year values are close to our maxima, and that this is an observation and not a proof of an error.",
        "Simulation with fixed shock variance: from φ = 0 to 0.4 volatility and ES rise by about 9% and the six-month CED by about 60% (2 million simulated days; the limit is 67%). With fixed return variance ES does not move and the CED rises by nearly half.",
        "First autocorrelation of the daily market return over the sample is about zero, against the 0.43 used in the paper's calibrated simulation.",
        "Correlation of the rolling autocorrelation with the rolling six-month maximum drawdown is about −0.2 in our data, against 0.75 for CED in the paper. The write-up discusses that the two rolling definitions may differ."
      ],
      "extensions": [
        "Add block-bootstrap intervals for each CED. How many independent episodes are behind the five-year number?",
        "Repeat for a strategy with smoothed returns and correct the volatility for autocorrelation."
      ]
    },
    {
      "id": "tail-size-p2",
      "title": "Size a value book in 2006 and live with it",
      "level": "core",
      "hours": "5–8",
      "goal": "Stand at the end of 2006 with 80 years of daily returns of a long-short value factor. Compute the size by six rules, commit to one in writing, and then run all of them to 2026. In this file the mean return of the factor from 2007 to October 2026 is slightly negative, so the project separates two failures: a wrong drift and a wrong tail.",
      "data": "Kenneth French daily factors, column HML, July 1926 to December 2006 for the decision (21,371 days) and January 2007 to October 2026 for the outcome (4,989 days). HML has zero cost, so its return counts as an excess return. Trading and borrowing costs are ignored, which favours large sizes.",
      "steps": [
        "Compute mean, volatility, Sharpe ratio, its t-statistic, the worst fall over 1, 5, 21 and 63 days, and the maximum drawdown, all before 2007.",
        "Sizes: normal Kelly μ/σ²; the maximiser of the mean of log(1+fR) on the sample; half of normal Kelly; one-day ES at 97.5% at most 1% of capital, once on all days and once on the last five years; a loss of at most 10% of capital in a repeat of the worst 63 days.",
        "Write down the size you would hold and why.",
        "Run every size over both periods: growth of log wealth and maximum drawdown of wealth.",
        "Attribute the bad outcome. How would each rule have done if the mean had stayed at its old value (add the difference to every day)?",
        "Apply the learning rule of the lesson with a normal prior from the first period. How fast does it cut?"
      ],
      "deliverables": [
        "Table of the six sizes with both outcomes.",
        "The written decision, dated before the second run.",
        "Half a page on drift failure against tail failure."
      ],
      "acceptance": [
        "Before 2007: mean about 4.9% a year, volatility 9.1%, Sharpe ratio 0.54, t about 5.0. Worst day −6.0%, worst 63 days −31.5%, maximum drawdown 0.60 in additive returns.",
        "Sizes: about 6.0, 6.0, 3.0, 0.60, 0.99 and 0.32.",
        "In sample: growth 14.9% a year at full Kelly with a drawdown of 99.9%; half Kelly 11.1% and 88%.",
        "From 2007: mean −0.9%, volatility 13.2%. Full Kelly loses about 37% a year in log terms and half Kelly about 10%, with a drawdown of 95%. The ES size on all days loses 0.9% a year with a drawdown of 38%, the 63-day rule 0.4% and 21%.",
        "The text says that the full-sample Kelly size and the empirical one agree although the tails are heavy, and explains why: at size 6 the worst day costs 36%, far from ruin.",
        "The text notes that no sizing rule turns a zero premium into a gain."
      ],
      "extensions": [
        "Repeat with rolling volatility targeting. What does it do to the drawdown after 2006?",
        "Do the same for the size factor SMB."
      ]
    },
    {
      "id": "tail-size-p3",
      "title": "A drawdown limit as a statistical test",
      "level": "stretch",
      "hours": "6–10",
      "goal": "A stop-out limit is a test: it should fire for a manager whose edge is gone and stay silent for a good one. Measure its false-alarm rate and its power, and compare it with a test on total profit, under independent days and under volatility waves.",
      "data": "Simulation, seed stated. Three years of daily returns in units of volatility. Independent days: Student t with 6 degrees of freedom, variance one. Waves: GARCH(1,1) with α = 0.08, β = 0.90 and the same shocks. Good manager: Sharpe ratio 1. Bad manager: Sharpe ratio 0.",
      "steps": [
        "Simulate at least 20,000 paths per case, with 500 days of burn-in for GARCH.",
        "Find the drawdown limit with a 5% and a 20% false-alarm rate for the good manager, in annual volatilities.",
        "Compute the probability that the bad manager hits it. Do the same for a lower limit on total profit after three years.",
        "Apply the limit found for independent days to the GARCH paths.",
        "Let the Sharpe ratio fall from 1 to −1 after the first year. Compare the two tests again.",
        "Write the paragraph you would send to an allocator who proposes a limit of 1.5 annual volatilities."
      ],
      "deliverables": [
        "Table of limits, false-alarm rates and power.",
        "One figure: power against false-alarm rate for both tests.",
        "The paragraph."
      ],
      "acceptance": [
        "Independent days, 5% false alarms: limit about 2.2 annual volatilities, power about 38%. The test on total profit has power about 54%.",
        "At 20% false alarms: limit about 1.6, power about 66% against 81%.",
        "GARCH, 5%: the limit rises to about 2.6 and the power falls to about 23%. The limit for independent days has a false-alarm rate of about 9%.",
        "With a Sharpe ratio that turns from 1 to −1 the two tests are about equal (75%).",
        "The write-up explains the first result by sufficiency of total profit under a constant drift, and the last by the change in drift.",
        "All probabilities carry a Monte Carlo error."
      ],
      "extensions": [
        "Divide returns by a volatility forecast before applying the limit. How much power comes back?",
        "Add a test that may be looked at every day, with an e-process as in an earlier module."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The two old results of this module, drawdown bounds for growth-optimal betting and gap risk of insured portfolios, are being extended in small steps: exact structure of risk-constrained Kelly problems, insurance strategies when prices jump or the drift is hidden, and sizing from forecasts with a coverage guarantee. The empirical record of the last line is sobering, and its authors say so.",
    "threads": [
      {
        "title": "Kelly with a drawdown constraint",
        "why": "Busseti, Ryu and Boyd replaced the intractable drawdown probability by the convex condition on the exponent used in the second lesson. Long studies bets on mutually exclusive outcomes and proves that, when the prices carry a margin and under a uniqueness condition, the constraint changes how much is staked but not which outcomes are played.",
        "refs": [
          {
            "label": "Long (April 2026) — Risk-Constrained Kelly for Mutually Exclusive Outcomes",
            "url": "https://arxiv.org/abs/2604.11577"
          },
          {
            "label": "Busseti, Ryu & Boyd (2016) — Risk-Constrained Kelly Gambling",
            "url": "https://arxiv.org/abs/1603.06183"
          }
        ]
      },
      {
        "title": "Sizing from prediction intervals",
        "why": "Can a distribution-free interval replace the volatility in a Kelly rule? Ryan sizes eight exchange-traded funds with conformal intervals under a registered protocol. Coverage on the sealed years 2022 to 2024 was close to its target on average, yet both versions ranked last of eleven entries on Sharpe ratio, and a later split showed coverage of only 0.59 in 2022.",
        "refs": [
          {
            "label": "Ryan (August 2026, revised October) — Conformal Kelly: When Marginal Coverage Transfers and the Economics Do Not",
            "url": "https://arxiv.org/abs/2608.01494"
          }
        ]
      },
      {
        "title": "Insurance when prices jump",
        "why": "Cont and Tankov computed the gap risk of a given multiplier. Colaneri, Mancinelli and Oliva choose the multiplier for a loss-averse investor in a jump-diffusion market, where the floor can be broken and the market is incomplete.",
        "refs": [
          {
            "label": "Colaneri, Mancinelli & Oliva (July 2024) — On the optimal design of a new class of proportional portfolio insurance strategies in a jump-diffusion framework",
            "url": "https://arxiv.org/abs/2407.21148"
          },
          {
            "label": "Cont & Tankov (2007) — Constant Proportion Portfolio Insurance in Presence of Jumps in Asset Prices",
            "url": "https://hal.science/hal-00129413"
          }
        ]
      },
      {
        "title": "Sizing with a hidden drift",
        "why": "The last theorem of the second lesson treats a constant unknown drift. Colaneri, D'Amario and Mancinelli let an unobserved factor move the drift, filter it, and quantify what incomplete information costs a proportional insurance strategy with a carbon penalty.",
        "refs": [
          {
            "label": "Colaneri, D'Amario & Mancinelli (November 2025, revised March 2026) — Carbon-Penalised Portfolio Insurance Strategies in a Stochastic Factor Model with Partial Information",
            "url": "https://arxiv.org/abs/2511.19186"
          }
        ]
      },
      {
        "title": "Estimation risk inside Kelly",
        "why": "Kelly sizes are very sensitive to the assumed probabilities. Lillo, Mazzarisi and Tsaknaki show in a binomial model that adding a European option allows growth-optimal portfolios that are robust to this error. The step from a binomial model to a stock book is open.",
        "refs": [
          {
            "label": "Lillo, Mazzarisi & Tsaknaki (August 2025) — Tackling estimation risk in Kelly investing using options",
            "url": "https://arxiv.org/abs/2508.18868"
          }
        ]
      }
    ],
    "openQuestions": [
      "Which simulation model reproduces the middle of the one-year drawdown law, between 20% and 40%, which GARCH with resampled shocks misses?",
      "How should the uncertainty about the largest possible crash enter a size, when the data contain at most a few crashes?",
      "Is there a drawdown constraint that is convex in the weights and stable out of sample on a realistic number of paths?"
    ],
    "brainstorm": [
      "Take your own book. List three events that could cost it more than 10% of exposure before you can trade. Which one gives the smallest 1/c?",
      "Compare the drawdown law of a strategy under a block bootstrap of its returns and under a bootstrap of factor returns times today's exposures. Which differences are information?",
      "Design a stop-out rule that uses total profit, time and current volatility. How would you explain it to someone who wants a single drawdown number?"
    ]
  }
});
