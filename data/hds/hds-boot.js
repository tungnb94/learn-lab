LAB.module("hds", {
  "id": "hds-boot",
  "order": 9,
  "title": "Bootstrap for dependent data",
  "summary": "When resampling gives honest error bars for market data, and when it does not. The ordinary bootstrap and its failures, block and stationary resampling with a data-driven block length, and the two uses that matter most in research: comparing Sharpe ratios and testing the best of many strategies. The thread to follow: write the statistic as a mean of influence values, then ask whether the resampling reproduces their long-run variance.",
  "sources": [
    {
      "label": "Wasserman (2006) — All of Nonparametric Statistics, ch. 3 (Springer)",
      "url": ""
    },
    {
      "label": "Politis & White (2004) — Automatic Block-Length Selection for the Dependent Bootstrap (author's version)",
      "url": "https://mathweb.ucsd.edu/~politis/SBblock-revER.pdf"
    },
    {
      "label": "Patton, Politis & White (2009) — Correction to the above",
      "url": "https://mathweb.ucsd.edu/~politis/PAPER/SBblockCORRECTION.pdf"
    },
    {
      "label": "Politis & Romano (1992) — Limit theorems for weakly dependent Hilbert space valued random variables with application to the stationary bootstrap (technical report)",
      "url": "https://mathweb.ucsd.edu/~politis/PAPER/tr92-49purdue.pdf"
    },
    {
      "label": "Nordman (2009) — A note on the stationary bootstrap's variance",
      "url": "https://arxiv.org/abs/0903.0474"
    },
    {
      "label": "Ledoit & Wolf (2008) — Robust performance hypothesis testing with the Sharpe ratio (author's page)",
      "url": "http://www.ledoit.net/jef_2008pdf.pdf"
    },
    {
      "label": "Hansen (2005) — A Test for Superior Predictive Ability (author's page)",
      "url": "https://reinhardhansen.github.io/papers/2005Hansen-SPA-JBES.pdf"
    },
    {
      "label": "Romano & Wolf (2003 working paper) — Stepwise multiple testing as formalized data snooping",
      "url": "https://econ-papers.upf.edu/papers/712.pdf"
    }
  ],
  "lessons": [
    {
      "id": "hds-boot-1",
      "title": "The bootstrap and where it breaks",
      "minutes": 80,
      "links": [
        {
          "label": "Wasserman, All of Nonparametric Statistics (Springer, 2006), ch. 3: §3.2, §3.4, §3.5, §3.7",
          "url": ""
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>Two approximations: Monte Carlo error, which more resamples remove, and $\\hat F_n$ in place of $F$, which they do not.</li><li>What is matched in the two worlds is the <em>error</em>, $T_n-\\theta$ with $T_n^*-\\hat\\theta_n$.</li><li>The consistency proof applies one inequality to two distributions. Note which moments it needs.</li><li>Three failures, three different reasons: no smoothness, no variance, no independence.</li></ul><h3>Predict before you read</h3><ol><li>How often does a resample of size $n$ contain the sample maximum?</li><li>The data are AR(1) with $\\rho=0.5$. By what factor is the ordinary bootstrap standard error of the mean wrong, and does it improve with $n$?</li><li>Which interval copies the skewness of the sampling distribution on the correct side: percentile or pivotal?</li></ol><h3>Leave with</h3><p>The bootstrap works when the statistic is nearly a mean of independent influence values with finite variance. Each word in that sentence can fail.</p><h3>Equity-QR angle</h3><p>Returns are close to uncorrelated, their squares are not, and their tails are heavy. So the same resampling can be right for a mean and wrong for a volatility, a drawdown or a variance ratio.</p>"
    },
    {
      "id": "hds-boot-2",
      "title": "Block and stationary bootstrap, block length",
      "minutes": 100,
      "links": [
        {
          "label": "Politis & White 2004 (author's version)",
          "url": "https://mathweb.ucsd.edu/~politis/SBblock-revER.pdf"
        },
        {
          "label": "Correction 2009",
          "url": "https://mathweb.ucsd.edu/~politis/PAPER/SBblockCORRECTION.pdf"
        },
        {
          "label": "Politis & Romano, technical report 92-49, §5",
          "url": "https://mathweb.ucsd.edu/~politis/PAPER/tr92-49purdue.pdf"
        },
        {
          "label": "Nordman 2009",
          "url": "https://arxiv.org/abs/0903.0474"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The block-bootstrap variance of a mean is a weighted sum of autocovariances. No simulation is needed to know it.</li><li>The sign of the bias $-G/b$, and the second downward push from the estimated mean.</li><li>In the stationarity proof: where the geometric law is used, and where the circle is used.</li><li>The corrected constant for the stationary bootstrap. Old code may have the wrong one.</li></ul><h3>Predict before you read</h3><ol><li>What is the bootstrap variance of the mean if the block length equals the sample size?</li><li>Sample size times eight: by what factor does the best block length grow?</li><li>With 250 observations of an AR(1) with $\\rho=0.8$, can any block length give a normal interval with 95% coverage?</li></ol><h3>Leave with</h3><p>Blocks trade bias against noise at the slow rate $n^{-1/3}$. The right block length belongs to the influence values of your statistic, not to the return series.</p><h3>Equity-QR angle</h3><p>Overlapping holding periods, volatility clustering and stale prices are three sources of dependence with very different ranges. Each needs its own answer for $b$.</p>"
    },
    {
      "id": "hds-boot-3",
      "title": "Testing Sharpe ratios and data snooping",
      "minutes": 105,
      "links": [
        {
          "label": "Ledoit & Wolf 2008",
          "url": "http://www.ledoit.net/jef_2008pdf.pdf"
        },
        {
          "label": "Hansen 2005",
          "url": "https://reinhardhansen.github.io/papers/2005Hansen-SPA-JBES.pdf"
        },
        {
          "label": "Romano & Wolf, 2003 working paper",
          "url": "https://econ-papers.upf.edu/papers/712.pdf"
        },
        {
          "label": "Site lesson: sampling distribution of the Sharpe ratio",
          "url": "#/m/fml-backtest-overfitting/learn/0"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The gradient of four moments collapses to one scalar series $\\psi_t=z_t-\\frac S2(z_t^2-1)$.</li><li>In the bootstrap test: pairs, centring at $\\hat\\Delta$, and a new standard error for every resample.</li><li>The least-favourable argument is one inequality that holds on every sample.</li><li>Which candidates matter for the law of the maximum, and which ones the Reality Check counts anyway.</li></ul><h3>Predict before you read</h3><ol><li>Two strategies with correlation $0.9$, ten years of data: what difference in annual Sharpe ratio is one standard error?</li><li>You add 49 bad and volatile strategies to one good one. What happens to the power of the Reality Check?</li><li>In a stepwise test, why is there no extra charge for the second step?</li></ol><h3>Leave with</h3><p>Compare strategies through the series of differences. Test the best of many with a studentised maximum, resampling whole dates, over everything that was tried.</p><h3>Equity-QR angle</h3><p>“Is version B better than version A?” and “is the best of our 200 signals real?” are the two questions of every research meeting. Both have a bootstrap answer, and both answers need the stored return series of all variants.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Bootstrap variance of a mean",
      "formula": "\\operatorname{Var}^*(\\bar X_n^*)=\\hat\\sigma^2/n",
      "note": "Exact, for any data. Right only if the observations are uncorrelated."
    },
    {
      "term": "Pivotal interval",
      "formula": "\\big(2\\hat\\theta-\\theta^*_{1-\\alpha/2},\\ 2\\hat\\theta-\\theta^*_{\\alpha/2}\\big)",
      "note": "Reflects the bootstrap quantiles, because errors are matched, not estimates."
    },
    {
      "term": "Studentised interval",
      "formula": "\\big(\\hat\\theta-t^*_{1-\\alpha/2}\\,\\widehat{\\mathrm{se}},\\ \\hat\\theta-t^*_{\\alpha/2}\\,\\widehat{\\mathrm{se}}\\big)",
      "note": "Needs a standard error for every resample. The leading term is free of unknowns."
    },
    {
      "term": "Monte Carlo error of a bootstrap standard error",
      "formula": "\\approx\\frac{1}{\\sqrt{2B}}\\ \\text{(relative)}",
      "note": "5% for B = 200, when the resampled statistic is roughly normal."
    },
    {
      "term": "Long-run variance",
      "formula": "\\sigma_\\infty^2=\\sum_{k=-\\infty}^{\\infty}R(k)",
      "note": "The variance that matters for a mean of a stationary series."
    },
    {
      "term": "Circular block variance",
      "formula": "\\hat\\sigma_{b}^2=\\sum_{|k|\\lt b}\\Big(1-\\frac{|k|}b\\Big)\\hat R_c(k)",
      "note": "Newey-West with b − 1 lags, up to wrap-around terms. Zero for b = n."
    },
    {
      "term": "Stationary bootstrap variance",
      "formula": "\\hat\\sigma_{b}^2=\\sum_{|k|\\lt n}\\Big(1-\\frac{|k|}n\\Big)\\Big(1-\\frac1b\\Big)^{|k|}\\hat R_c(k)",
      "note": "Geometric weights, b = 1/p. No simulation needed for a mean."
    },
    {
      "term": "Block bias",
      "formula": "\\mathbb E\\hat\\sigma_b^2-\\sigma_\\infty^2=-\\frac Gb+o(1/b),\\quad G=\\sum_k|k|R(k)",
      "note": "Downwards for positive autocorrelation. Needs a summable |k||R(k)| and b²/n → 0."
    },
    {
      "term": "Block variance constant",
      "formula": "\\operatorname{Var}(\\hat\\sigma_b^2)\\approx\\frac bnD,\\quad D_{\\mathrm{CB}}=\\tfrac43\\sigma_\\infty^4,\\ D_{\\mathrm{SB}}=2\\sigma_\\infty^4",
      "note": "The stationary constant is the 2009 corrected one."
    },
    {
      "term": "Best block length",
      "formula": "b_{\\mathrm{opt}}=\\Big(\\frac{2G^2}{D}\\Big)^{1/3}n^{1/3}",
      "note": "Minimises the mean square error of the variance, not the coverage error."
    },
    {
      "term": "AR(1) ratio",
      "formula": "\\frac{G}{\\sigma_\\infty^2}=\\frac{2\\rho}{1-\\rho^2}",
      "note": "All that the block formula needs from the process."
    },
    {
      "term": "Date chain of the stationary bootstrap",
      "formula": "J_{t+1}=J_t+1\\ \\text{w.p. }1-p,\\quad\\text{else uniform on }\\{1,\\dots,n\\}",
      "note": "The uniform law is invariant, so the resample is stationary given the data."
    },
    {
      "term": "Sharpe influence series",
      "formula": "\\psi_t=z_t-\\frac S2(z_t^2-1),\\quad z_t=\\frac{r_t-\\mu}\\sigma",
      "note": "√n(Ŝ − S) behaves like the normalised sum of ψ."
    },
    {
      "term": "Variance of a Sharpe difference",
      "formula": "V=\\sum_k\\operatorname{Cov}(d_t,d_{t+k}),\\quad d_t=\\psi_{1t}-\\psi_{2t}",
      "note": "Valid with autocorrelation and fat tails, given enough moments."
    },
    {
      "term": "Independent normal returns",
      "formula": "V=2-2\\rho+\\tfrac12\\big(S_1^2+S_2^2-2S_1S_2\\rho^2\\big)",
      "note": "The Jobson-Korkie-Memmel variance. Too small for fat tails at any n."
    },
    {
      "term": "Reality Check",
      "formula": "V_n^*=\\max_k\\sqrt n\\,(\\bar d_k^*-\\bar d_k)",
      "note": "Same resampled dates for all candidates. Tests against µ = 0, the least favourable null."
    },
    {
      "term": "SPA recentring",
      "formula": "\\hat\\mu_k^c=\\bar d_k\\,\\mathbf 1\\{\\sqrt n\\,\\bar d_k/\\hat\\omega_k\\le-\\sqrt{2\\log\\log n}\\}",
      "note": "Only clearly bad candidates keep a negative mean in the bootstrap world."
    },
    {
      "term": "StepM critical value",
      "formula": "c_{\\mathcal S}=\\text{the }1-\\alpha\\text{ quantile of }\\max_{k\\in\\mathcal S}\\sqrt n\\,(\\bar d_k^*-\\bar d_k)",
      "note": "Recomputed on the survivors. Grows with S, which is the whole proof."
    }
  ],
  "flashcards": [
    {
      "q": "What does a larger number of resamples B fix, and what does it not fix?",
      "a": "It removes Monte Carlo error. It does not touch the error of using $\\hat F_n$ in place of $F$."
    },
    {
      "q": "Why does the ordinary bootstrap fail for the maximum of uniforms?",
      "a": "$\\Pr^*(X^*_{(n)}=X_{(n)})\\to1-e^{-1}\\approx0.632$, while the true limit law, an exponential, is continuous."
    },
    {
      "q": "Why does the bootstrap of a mean fail with infinite variance?",
      "a": "A few extreme observations dominate the sum. The resample repeats them a random number of times, so the bootstrap law stays random as $n\\to\\infty$."
    },
    {
      "q": "AR(1) with coefficient ρ: by what factor is the ordinary bootstrap variance of the mean wrong in the limit?",
      "a": "It estimates $R(0)$ instead of $\\sigma_\\infty^2$. The ratio is $\\frac{1-\\rho}{1+\\rho}$: one third for $\\rho=0.5$, at any sample size."
    },
    {
      "q": "What is the circular block bootstrap variance of a mean in HAC language?",
      "a": "The Newey-West estimator with $b-1$ lags, plus wrap-around terms $\\hat R(n-k)$."
    },
    {
      "q": "Which way is the block variance biased for positive autocorrelation, and why?",
      "a": "Down, by about $G/b$: every block boundary cuts covariance. The estimated mean adds about $-b\\sigma_\\infty^2/n$ for circular blocks and about twice that for the stationary bootstrap."
    },
    {
      "q": "Why must the block lengths be geometric for the resample to be stationary?",
      "a": "The geometric law has no memory, so the chance that a block ends now does not depend on its age. With fixed blocks, the joint law of two neighbours depends on their position in the block."
    },
    {
      "q": "Rate of the best block length, and of the resulting relative error of the variance?",
      "a": "$b\\propto n^{1/3}$, error of order $n^{-1/3}$."
    },
    {
      "q": "What did the 2009 correction change?",
      "a": "The variance constant of the stationary bootstrap: $2\\sigma_\\infty^4$ instead of a larger expression (about $6\\sigma_\\infty^4$ for an AR(1) with $\\rho=0.3$). The best stationary block length is $(2/3)^{1/3}\\approx0.87$ of the circular one, and circular blocks win by a factor $0.76$ in mean square error, not $0.33$ to $0.48$."
    },
    {
      "q": "To which series do you apply the automatic block-length rule?",
      "a": "To the influence values of your statistic. For a volatility these are the squared returns, not the returns."
    },
    {
      "q": "Why does the bootstrap Sharpe test centre at the estimated difference and not at zero?",
      "a": "The resamples come from data whose difference is $\\hat\\Delta$. The test asks whether $0$ lies in the interval built around $\\hat\\Delta$."
    },
    {
      "q": "What goes wrong with one common standard error for all resamples?",
      "a": "The resampled statistic is no longer studentised, and the reason for the better accuracy is gone."
    },
    {
      "q": "State the least-favourable argument of the Reality Check in one line.",
      "a": "If all $\\mu_k\\le0$, then $\\max_k\\sqrt n\\,\\bar d_k\\le\\max_k\\sqrt n(\\bar d_k-\\mu_k)$ on every sample, with equality at $\\mu=0$."
    },
    {
      "q": "Why can bad strategies hide a good one in the Reality Check?",
      "a": "They are recentred to mean zero in the bootstrap world and, if volatile, they set the critical value, although in truth they never compete for the maximum."
    },
    {
      "q": "Under the null, $\\min(\\bar d_k,0)$ is a consistent estimate of $\\mu_k$. Why is it a bad centre?",
      "a": "For $\\mu_k=0$ its error is of order $1/\\sqrt n$, the same as the statistic's own scale. The test then rejects too often."
    },
    {
      "q": "Why does StepM need no penalty for repeated steps?",
      "a": "At the first false rejection the current set still contains all true nulls, so $c_{\\mathcal S}\\ge c_{I_0}$. One fixed event of probability $\\alpha$ covers every step."
    }
  ],
  "projects": [
    {
      "id": "hds-boot-p1",
      "title": "A block bootstrap you can trust: exact formulas, coverage and block choice",
      "level": "core",
      "hours": "8–12",
      "goal": "Build a small library for the circular and stationary bootstrap, check it against closed formulas, and map where its intervals are honest. The code can be written by an AI assistant. Your job is to predict each table before you see it and to explain every gap between the asymptotic formulas and the simulation.",
      "data": "None for the main part: AR(1) and GARCH(1,1) series that you simulate, so that the truth is known. For the last step, daily returns of one liquid index or stock that you have the right to use.",
      "steps": [
        "Write circular and stationary resampling as an index matrix (resamples × dates). Write the closed variance formulas for a mean with an FFT of the circular autocovariances, so that thousands of series can be processed at once.",
        "Check the simulated bootstrap variance of a mean against the closed formula for both methods. Check the two edge cases: block length 1 gives the ordinary bootstrap, block length n gives zero.",
        "Compute the exact expectation of the circular estimate for an AR(1) and compare it with the first-order bias −G/b. Find where the two part and say which term is responsible.",
        "Implement the automatic block length with the corrected constants. Compare its output over many series with the theoretical optimum.",
        "Coverage: nominal 95% intervals for the mean of an AR(1), n = 250 and 1000, ρ ∈ {0.3, 0.5, 0.8}, several block lengths. Compare the variance-based interval with the studentised one that uses a standard error per resample.",
        "GARCH(1,1), α = 0.05, β = 0.93, n = 2500: coverage of intervals for the variance with block lengths 1, 20, 60, 125 and 200. Apply the automatic rule to returns and to squared returns.",
        "Real data: report the standard error of the volatility, with the block length from the automatic rule on squared returns and with half and twice that value."
      ],
      "deliverables": [
        "A library with tests for the closed formulas",
        "A coverage table with Monte Carlo errors",
        "A one-page note: which block length you will use for a mean, a volatility and a Sharpe ratio on daily data, and why"
      ],
      "acceptance": [
        "Simulated and closed-form bootstrap variances of a mean agree within Monte Carlo error (relative sd about $\\sqrt{2/B}$, so 3% for 2,000 resamples), and block length n returns zero up to rounding.",
        "AR(1), $\\rho=0.5$, $n=500$, unit innovations: the exact expectation of the circular estimate is 2.92, 3.38 and 3.57 for b = 5, 10, 20, against the true 4, and 4,000 simulated series reproduce it within 0.05. Root mean square errors: about 1.15, 0.87 and 0.99 (circular) and 1.09, 0.98 and 1.16 (stationary).",
        "Theoretical best block lengths for $\\rho=0.7$: 11.5 (stationary) and 13.1 (circular) at $n=200$, 18.2 and 20.8 at $n=800$.",
        "Coverage at $n=250$, $\\rho=0.5$: about 74% for b = 1 and 90–92% for b between 5 and 20 with the variance-based interval; about 94% for the studentised interval at b = 10.",
        "GARCH: about 43% coverage for the variance with b = 1, about 79% with b = 60, about 87% with b = 200 (our run had 2,000 series, an error of about one point; with 600 series expect up to two). The rule gives a median block between 1 and 2 on returns and near 55–65 on squared returns.",
        "The note names one table entry that contradicted your prediction and explains it."
      ],
      "extensions": [
        "Replace the normal quantile by fixed-b critical values and compare with the studentised bootstrap.",
        "Add a trend break in the middle of the series and watch the block bootstrap report a wrong standard error with full confidence.",
        "Panel version: resample blocks of dates for 50 correlated stocks, and compare with resampling stocks and dates independently."
      ]
    },
    {
      "id": "hds-boot-p2",
      "title": "Snooping lab: Reality Check, SPA and StepM on a graveyard of strategies",
      "level": "stretch",
      "hours": "10–15",
      "goal": "Implement the three tests on one common set of resampled dates and measure size, power and sensitivity to bad candidates. Then run them on the complete record of one real research question of yours, failures included.",
      "data": "Simulated strategy returns with a known truth: AR(1) coefficient 0.1, cross-correlation 0.3, 1,000 days. Then your own stored daily returns of every variant tried for one signal, on common dates.",
      "steps": [
        "Generate the resampling as a weight matrix (resamples × dates). One matrix product then gives the resampled means of all candidates, on the same dates.",
        "Implement the Reality Check, the studentised maximum with recentring at 0, at the thresholded mean and at min(mean, 0), and StepM.",
        "Size: 50 candidates with mean zero. Then one candidate with mean zero and 49 bad ones with mean −0.3 and volatility 3. Predict both columns first.",
        "Power: one good candidate (mean 0.1, volatility 1) together with 0, 1, 9 and 49 of the bad ones.",
        "StepM: 10 good and 40 null candidates, then 30 good and 20 null ones. Measure the familywise error and the average share of good candidates found, in the first step and at the end.",
        "Real record: run all tests on all variants. Then repeat with only the ten variants you would have shown to a colleague, and compare the p-values."
      ],
      "deliverables": [
        "Code with fixed seeds",
        "A size and power table",
        "A one-page memo on the real record: what is significant, against which list of candidates, and what the short list would have claimed"
      ],
      "acceptance": [
        "50 null candidates with equal volatility: the Reality Check and the studentised tests with recentring at 0 or at the thresholded mean reject in 4–8% of 1,000 samples at the 5% level (block length 5; our run gave 5.4%, 6.5% and 6.5%). Recentring at min(mean, 0) is the most liberal, about 8%.",
        "One good candidate with one bad one: the Reality Check rejects in about 3%, the studentised test in about 84%, the recentred one in about 88% of samples. With 49 bad ones: about 0%, 49% and 74%. Allow two to three points either way with 1,000 samples.",
        "One null and 49 bad candidates: all tests with recentring at 0 or by the threshold reject in under 1% of samples. Recentring at min(mean, 0) rejects in about 3–4%.",
        "The three SPA p-values are ordered lower ≤ consistent ≤ upper on every sample, without exception, because they share the resamples.",
        "StepM never rejects fewer candidates than its first step. With good candidates at mean 0.12 and volatility 1, the share found rises from about 70% to 71% with 10 good candidates of 50 and from about 70% to 74% with 30. The familywise error stays between 5% and 8%.",
        "The memo states how many variants were tried and how you know that none is missing."
      ],
      "extensions": [
        "Give the candidates unequal histories. Decide on a rule for resampling dates and show by simulation what it does to size.",
        "Replace the maximum by the k-th largest statistic and control the probability of k or more false rejections.",
        "Compare the conclusion with the deflated Sharpe ratio on the same record."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "For a mean of a short stationary series the first-order theory is settled. Work has moved in three directions. The first is honest coverage in small samples: larger bandwidths together with critical values that account for the noise in the variance estimate. The second is many series at once, with more means than dates, where the bootstrap is applied to a maximum. The third is heavy tails, where the usual statistics have no normal limit and resampling at full sample size fails.",
    "threads": [
      {
        "title": "Wider windows, fatter critical values",
        "why": "Choosing a block or bandwidth for the mean square error of the variance is not the same as choosing it for the size of a test. Lazarus, Lewis, Stock and Watson recommend a much larger Newey-West truncation, 1.3 times the square root of the sample size, with fixed-b critical values, or an equal-weighted cosine estimator with t critical values. The follow-up paper studies the trade between size and power.",
        "refs": [
          {
            "label": "Lazarus, Lewis, Stock & Watson (2018), HAR Inference: Recommendations for Practice",
            "url": "https://ideas.repec.org/a/taf/jnlbes/v36y2018i4p541-559.html"
          },
          {
            "label": "Lazarus, Lewis & Stock, The Size-Power Tradeoff in HAR Inference",
            "url": "https://ebenlazarus.github.io/SizePower.pdf"
          }
        ]
      },
      {
        "title": "More strategies than dates",
        "why": "The classical tests fix the number of candidates while the sample grows. Chernozhukov, Chetverikov and Kato showed for independent data that the maximum of very many means can be approximated by a Gaussian one and bootstrapped with multipliers. Zhang and Cheng extend this to weakly dependent series with a blockwise multiplier bootstrap. Adamek, Smeekes and Wilms capture the dependence with a sparse vector autoregression.",
        "refs": [
          {
            "label": "Chernozhukov, Chetverikov & Kato, Gaussian approximations and multiplier bootstrap for maxima",
            "url": "https://arxiv.org/abs/1212.6906"
          },
          {
            "label": "Zhang & Cheng, Bootstrapping High Dimensional Time Series",
            "url": "https://arxiv.org/abs/1406.1037"
          },
          {
            "label": "Adamek, Smeekes & Wilms, Sparse High-Dimensional Vector Autoregressive Bootstrap",
            "url": "https://arxiv.org/abs/2302.01233"
          }
        ]
      },
      {
        "title": "Many inequalities and the bad candidates",
        "why": "The problem that Hansen's recentring addresses, many inequalities of which few bind, became a field of its own. Two- and three-step methods first select the inequalities that can matter and pay a small explicit price for the selection.",
        "refs": [
          {
            "label": "Chernozhukov, Chetverikov & Kato, Inference on causal and structural parameters using many moment inequalities",
            "url": "https://arxiv.org/abs/1312.7614"
          },
          {
            "label": "Hansen (2003), Asymptotic Tests of Composite Hypotheses",
            "url": "https://economics.brown.edu/sites/g/files/dprerj726/files/papers/2003-9_paper.pdf"
          }
        ]
      },
      {
        "title": "From one winner to a set of survivors",
        "why": "The model confidence set drops the benchmark: it returns a set of models that contains the best one with a given probability, and the set is large when the data say little. For strategy selection this is often the more honest output.",
        "refs": [
          {
            "label": "Hansen, Lunde & Nason (2011), The Model Confidence Set",
            "url": "https://reinhardhansen.github.io/papers/2011HansenLundeNason-MCS-Econometrica.pdf"
          }
        ]
      },
      {
        "title": "Loss differences without a variance",
        "why": "If returns have a tail index near 3, squared-error losses have infinite variance. Frederiksen, Matsui and Pedersen show that a nominal 5% Diebold-Mariano test can then reject a true null in up to 70% of cases, and propose subsampling, which does not need the tail index.",
        "refs": [
          {
            "label": "Frederiksen, Matsui & Pedersen (2026), Heavy Tails and Predictive Ability Testing",
            "url": "https://arxiv.org/abs/2605.16866"
          }
        ]
      }
    ],
    "openQuestions": [
      "Block length for studentised tests on short samples: calibration works in simulations, but it leans on a fitted model of the very dependence one is unsure about.",
      "A snooping test for a sequence of strategies in which each trial was chosen after seeing the earlier results. The resampled dates do not reproduce the search.",
      "Inference for Sharpe differences when fourth moments may not exist, without giving up most of the power.",
      "How to resample dates when candidates have unequal histories, without breaking either the cross-correlation or the block structure."
    ],
    "brainstorm": [
      "Take three published anomalies with overlapping holding periods. Rebuild the t statistics from non-overlapping daily returns and compare.",
      "Compute the automatic block length for the influence series of ten statistics you report every week. Which of your error bars rely on independent days?",
      "Give the full graveyard of one signal to StepM and to a formula-based deflated Sharpe ratio. Explain the first case in which they disagree.",
      "Measure how often the ordering of two of your model versions would flip under a block bootstrap of dates."
    ]
  }
});
