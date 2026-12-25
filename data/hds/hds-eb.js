LAB.module("hds", {
  "id": "hds-eb",
  "order": 8,
  "title": "Empirical Bayes",
  "summary": "Many parallel estimates, one prior learned from all of them. Why the raw estimates can always be beaten (James–Stein), how to correct the best of a thousand signals for luck without knowing the prior (Tweedie), and how likely each signal is to be worthless (local false discovery rate). The thread to follow: everything is read off the histogram of your t-statistics, so ask what moved the histogram.",
  "sources": [
    {
      "label": "Efron (2011) — Tweedie's Formula and Selection Bias",
      "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3325056/"
    },
    {
      "label": "Efron (2008) — Microarrays, Empirical Bayes and the Two-Groups Model",
      "url": "https://arxiv.org/abs/0808.0572"
    },
    {
      "label": "Stein (1981) — Estimation of the Mean of a Multivariate Normal Distribution",
      "url": "https://doi.org/10.1214/aos/1176345632"
    },
    {
      "label": "Wasserman — All of Nonparametric Statistics, ch. 7",
      "url": ""
    },
    {
      "label": "STATS 300C — student-written lecture notes (unofficial), 2025, lectures 17–18",
      "url": "https://web.stanford.edu/~lindrew/stats300C.pdf"
    },
    {
      "label": "Brandwein & Strawderman (2012) — Stein Estimation for Spherically Symmetric Distributions: Recent Developments",
      "url": "https://arxiv.org/abs/1203.4724"
    }
  ],
  "lessons": [
    {
      "id": "hds-eb-1",
      "title": "James–Stein and Stein's identity",
      "minutes": 100,
      "links": [
        {
          "label": "Wasserman, All of Nonparametric Statistics, §7.4 and §7.6",
          "url": ""
        },
        {
          "label": "STATS 300C notes, lectures 17–18",
          "url": "https://web.stanford.edu/~lindrew/stats300C.pdf"
        },
        {
          "label": "Stein (1981), the original paper (not used for the lesson text)",
          "url": "https://doi.org/10.1214/aos/1176345632"
        },
        {
          "label": "Tan (2015), §2: the classical condition for a known covariance matrix",
          "url": "https://arxiv.org/abs/1505.07607"
        },
        {
          "label": "Brandwein & Strawderman (2012), open review",
          "url": "https://arxiv.org/abs/1203.4724"
        },
        {
          "label": "On this site: the sequence model and thresholding",
          "url": "#/m/hds-sparse/learn/1"
        },
        {
          "label": "On this site: Ledoit–Wolf shrinkage",
          "url": "#/m/fml-portfolio-ml/learn/1"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The single integration by parts behind everything. Which two properties, one of the noise and one of the estimator, does it need?</li><li>Where $p\\ge3$ enters: twice, once in the divergence and once in the existence of $\\mathbb E[1/\\|z\\|^2]$.</li><li>The two readings. The theorem promises a smaller total for every $\\mu$. The prior promises near-optimality, if it is right.</li><li>The table for the top 20 signals: a better total and a worse top.</li></ul><h3>Predict before you read</h3><ol><li>You estimate three unrelated quantities: an IC, a temperature and an exam score. Can using all three improve the estimate of each? Of their sum of errors?</li><li>All $p$ true means are zero. What is the total risk of James–Stein for $p=10$, and for $p=1000$?</li><li>Twenty signals share a common shock with correlation $0.5$. Does the theorem still hold?</li></ol><h3>Leave with</h3><p>Expand, integrate by parts, one divergence. The proof fits on one page and you should be able to write it.</p><h3>Equity-QR angle</h3><p>One shrinkage factor for all signals changes your leverage and not your portfolio. And correlated signals have an effective dimension of about $1/\\rho$, however long the list is.</p>"
    },
    {
      "id": "hds-eb-2",
      "title": "Tweedie's formula and selection bias",
      "minutes": 95,
      "links": [
        {
          "label": "Efron (2011), §1–3 and §5",
          "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3325056/"
        },
        {
          "label": "Chen (2022), empirical Bayes on published return predictors",
          "url": "https://arxiv.org/abs/2204.10275"
        },
        {
          "label": "On this site: the best of many Sharpe ratios",
          "url": "#/m/fml-backtest-overfitting/learn/1"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The three-line proof of the formula: write $f$ as an integral, differentiate the normal density, recognise the posterior.</li><li>What is not assumed. Nothing about the prior, and nothing about independence, until $l'$ has to be estimated.</li><li>The table of haircuts for the library. The correction is not monotone in $z$.</li><li>What a common factor does to the histogram, and how recentring repairs it.</li></ul><h3>Predict before you read</h3><ol><li>Two signals have t-statistics 2 and 4. Which one should lose more, in absolute terms, if 90% of the library is dead?</li><li>Can the corrected estimate be larger than the raw one?</li><li>Someone deleted all signals with $z\\lt2$ from the data base. Can you still correct the survivors?</li></ol><h3>Leave with</h3><p>$\\mathbb E[\\mu\\mid z]=z+\\sigma^2(\\log f)'(z)$. The prior matters only through the density of what you can see.</p><h3>Equity-QR angle</h3><p>This is the haircut for the best backtest. It needs the t-statistics of everything that was tried.</p>"
    },
    {
      "id": "hds-eb-3",
      "title": "Local FDR and thousands of signals",
      "minutes": 95,
      "links": [
        {
          "label": "Efron (2008), §2–6",
          "url": "https://arxiv.org/abs/0808.0572"
        },
        {
          "label": "Efron (2011), §6",
          "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3325056/"
        },
        {
          "label": "On this site: BH, proof and dependence",
          "url": "#/m/hds-mult/learn/1"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The difference between a signal <em>at</em> $z$ and a signal <em>beyond</em> $z$. Reports often quote the second for the first.</li><li>The proof that BH is a plug-in Bayes rule. What is estimated, and what is rounded up?</li><li>In the fixed-threshold theorem: which step needs independence, and what remains without it.</li><li>The two examples at the end. The same estimated null rescues one library and empties the other.</li></ul><h3>Predict before you read</h3><ol><li>90% of a library is dead. A signal has a one-sided p-value of $0.0013$. Roughly how likely is it to be dead?</li><li>BH at 10% accepts 53 signals. How likely is the 53rd to be dead?</li><li>All dead signals are exactly $N(0,1)$, but they share a factor. Is their histogram $N(0,1)$?</li></ol><h3>Leave with</h3><p>Local rate for a decision about one signal, tail rate for a statement about a list. Look at the bell in the middle before you trust either.</p><h3>Equity-QR angle</h3><p>Plot the t-statistics of the whole library against $N(0,1)$. A shifted or misshapen bell tells you more than any single p-value.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Stein's identity",
      "formula": "\\mathbb E[(z-\\mu)g(z)]=\\sigma^2\\,\\mathbb E[g'(z)]",
      "note": "Normal noise, g without jumps, integrable slope."
    },
    {
      "term": "Stein's identity, covariance V",
      "formula": "\\mathbb E[(z-\\mu)^Tg(z)]=\\mathbb E[\\operatorname{tr}(V\\,\\nabla g(z))]",
      "note": "Any nonsingular V."
    },
    {
      "term": "SURE",
      "formula": "p\\sigma^2+\\|g(z)\\|^2+2\\sigma^2\\operatorname{div}g(z)",
      "note": "Unbiased for the risk of z + g(z). Not valid for hard thresholds."
    },
    {
      "term": "James–Stein",
      "formula": "\\hat\\mu^{JS}=\\Big(1-\\frac{(p-2)\\sigma^2}{\\|z\\|^2}\\Big)z",
      "note": "Beats z for every μ if p ≥ 3. Use the positive part."
    },
    {
      "term": "James–Stein risk",
      "formula": "p\\sigma^2-(p-2)^2\\sigma^4\\,\\mathbb E\\big[1/\\|z\\|^2\\big]\\le2\\sigma^2+\\frac{p\\sigma^2\\|\\mu\\|^2}{p\\sigma^2+\\|\\mu\\|^2}",
      "note": "Within 2σ² of the best linear rule. Equals 2σ² at μ = 0."
    },
    {
      "term": "Shrinking to the mean",
      "formula": "\\bar z+\\Big(1-\\frac{(p-3)\\sigma^2}{\\sum_j(z_j-\\bar z)^2}\\Big)(z_i-\\bar z)",
      "note": "p ≥ 4. A target with k coefficients costs k."
    },
    {
      "term": "Normal prior",
      "formula": "\\mu\\sim N(0,A):\\ \\ \\mathbb E[\\mu\\mid z]=\\Big(1-\\frac{\\sigma^2}{A+\\sigma^2}\\Big)z",
      "note": "The only prior with linear shrinkage."
    },
    {
      "term": "Correlated noise",
      "formula": "0\\lt c\\lt2(\\operatorname{tr}V-2\\|V\\|)",
      "note": "For the rule (1 − c/‖z‖²)z and plain squared error (classical). Effective dimension tr V/‖V‖ must exceed 2."
    },
    {
      "term": "Tweedie's formula",
      "formula": "\\mathbb E[\\mu\\mid z]=z+\\sigma^2\\,\\frac{d}{dz}\\log f(z)",
      "note": "Any prior. f is the marginal density of z."
    },
    {
      "term": "Posterior variance",
      "formula": "\\operatorname{Var}(\\mu\\mid z)=\\sigma^2\\big(1+\\sigma^2(\\log f)''(z)\\big)",
      "note": "So the posterior mean is non-decreasing in z."
    },
    {
      "term": "Bayes risk",
      "formula": "\\sigma^2-\\sigma^4\\,\\mathbb E\\big[((\\log f)'(z))^2\\big]",
      "note": "The gain over z is the mean squared correction."
    },
    {
      "term": "Robbins' formula (Poisson)",
      "formula": "\\mathbb E[\\mu\\mid z]=\\frac{(z+1)\\,f(z+1)}{f(z)}",
      "note": "Needs only the frequencies of the counts."
    },
    {
      "term": "Lindsey's method",
      "formula": "y_k\\sim\\mathrm{Poisson}(\\nu_k),\\quad\\log\\nu_k=\\log(pd)+\\sum_j\\beta_jx_k^j",
      "note": "Density estimation as a Poisson regression on bin counts."
    },
    {
      "term": "Two-groups model",
      "formula": "f=\\pi_0f_0+\\pi_1f_1",
      "note": "Only f is observable."
    },
    {
      "term": "Local and tail rate",
      "formula": "\\mathrm{fdr}=\\frac{\\pi_0f_0(z)}{f(z)},\\quad\\mathrm{Fdr}=\\frac{\\pi_0\\bar F_0(z)}{\\bar F(z)}=\\mathbb E[\\mathrm{fdr}(Z)\\mid Z\\ge z]",
      "note": "One signal; the list beyond z."
    },
    {
      "term": "Tweedie and fdr",
      "formula": "\\mathbb E[\\mu\\mid z]=-\\sigma^2\\frac{d}{dz}\\log\\mathrm{fdr}(z)",
      "note": "For the null μ = 0 and normal noise."
    },
    {
      "term": "BH as plug-in rule",
      "formula": "\\frac{\\bar F_0(z)}{\\#\\{i:z_i\\ge z\\}/p}\\le q",
      "note": "Smallest such z gives the BH list."
    },
    {
      "term": "Empirical null",
      "formula": "\\sigma_0^2=\\frac1{1-V_0},\\quad\\delta_0=\\frac{E_0}{1-V_0}",
      "note": "E₀, V₀: posterior mean and variance at z = 0. Weak effects widen it."
    }
  ],
  "flashcards": [
    {
      "q": "State Stein's identity and its two assumptions.",
      "a": "$\\mathbb E[(z-\\mu)g(z)]=\\sigma^2\\mathbb E[g'(z)]$. The noise is normal, and $g$ is absolutely continuous (no jumps) with $\\mathbb E|g'(z)|\\lt\\infty$."
    },
    {
      "q": "Prove dominance of James–Stein in three steps.",
      "a": "SURE $=p+\\|g\\|^2+2\\operatorname{div}g$. For $g=-cz/\\|z\\|^2$: $\\|g\\|^2=c^2/\\|z\\|^2$, $\\operatorname{div}g=-c(p-2)/\\|z\\|^2$. So the risk is $p-c(2(p-2)-c)\\,\\mathbb E[1/\\|z\\|^2]$, smallest at $c=p-2$."
    },
    {
      "q": "Why does James–Stein need $p\\ge3$?",
      "a": "$c(2(p-2)-c)\\gt0$ has a solution $c\\gt0$ only if $p\\gt2$, and $\\mathbb E[1/\\|z\\|^2]$ is finite only if $\\int_0r^{p-3}dr$ is."
    },
    {
      "q": "What is the risk of James–Stein at $\\mu=0$?",
      "a": "$2\\sigma^2$, for every $p\\ge3$. The estimate $z$ has $p\\sigma^2$."
    },
    {
      "q": "What does James–Stein not promise?",
      "a": "Anything about single coordinates. Means far from the others are shrunk too much. In the module's library the top 20 signals get a larger error than without shrinkage."
    },
    {
      "q": "Why does SURE fail for hard thresholding?",
      "a": "The rule jumps. Integration by parts leaves a term of jump height times density at the threshold. Without it the risk is understated by $2\\lambda(\\varphi(\\lambda-\\mu)+\\varphi(\\lambda+\\mu))$ per coordinate ($\\sigma=1$)."
    },
    {
      "q": "What replaces $p$ in James–Stein when errors are correlated?",
      "a": "For the plain rule $(1-c/\\|z\\|^2)z$ and plain squared error: the effective dimension $\\operatorname{tr}V/\\|V\\|$. It must exceed $2$. With common correlation $\\rho$ it is about $1/\\rho$. In whitened coordinates, with the loss weighted by $V^{-1}$, it is $p$ again."
    },
    {
      "q": "Prove Tweedie's formula.",
      "a": "$f(z)=\\int\\varphi_\\sigma(z-\\mu)dg(\\mu)$. Differentiate under the integral: $f'(z)=\\int\\frac{\\mu-z}{\\sigma^2}\\varphi_\\sigma(z-\\mu)dg(\\mu)$. Divide by $f(z)$: $\\frac{f'}f=\\frac{\\mathbb E[\\mu\\mid z]-z}{\\sigma^2}$."
    },
    {
      "q": "What does Tweedie's formula assume about the prior?",
      "a": "Nothing. It assumes normal noise with a known variance that does not depend on $\\mu$. Independence across cases matters only for estimating $\\log f$."
    },
    {
      "q": "Why are Bayes estimates immune to selection?",
      "a": "Given the data the selected set is fixed, and each error $\\mathbb E[\\mu_i\\mid z]-\\mu_i$ has conditional mean zero. It requires the right prior and conditioning on all data used to select."
    },
    {
      "q": "Can Tweedie's formula change the ranking of signals?",
      "a": "No, for equal $\\sigma$. The slope of the posterior mean is $\\operatorname{Var}(\\mu\\mid z)/\\sigma^2\\ge0$."
    },
    {
      "q": "Which priors give linear shrinkage?",
      "a": "Only normal ones. $\\mathbb E[\\mu\\mid z]=bz$ means $(\\log f)'=-(1-b)z/\\sigma^2$, so $f$ is normal, and then the prior is."
    },
    {
      "q": "fdr or Fdr: which is larger, and why?",
      "a": "$\\mathrm{Fdr}(z)$ is the average of $\\mathrm{fdr}$ over $[z,\\infty)$. If fdr falls with $z$, then $\\mathrm{Fdr}(z)\\le\\mathrm{fdr}(z)$. The marginal discovery is worse than the list."
    },
    {
      "q": "In what sense is BH empirical Bayes?",
      "a": "It accepts as far as $\\widehat{\\mathrm{Fdr}}(z)=\\bar F_0(z)/\\hat{\\bar F}(z)\\le q$, the Bayes tail probability of the null with the marginal tail estimated by counting and $\\pi_0$ set to $1$."
    },
    {
      "q": "Accept a signal if fdr is below what?",
      "a": "$C_M/(C_F+C_M)$, with $C_F$ the cost of accepting a dead signal and $C_M$ the cost of missing a live one. Efron's $0.2$ means $C_F=4C_M$."
    },
    {
      "q": "What is the zero assumption and when is it false?",
      "a": "Almost all statistics near $0$ are null. It is false when many effects are small but real. The empirical null then becomes wider and absorbs them."
    },
    {
      "q": "Every null is $N(0,1)$, all share one factor with correlation $\\rho$. What does the histogram of nulls look like?",
      "a": "Given the factor $W$: $N(\\sqrt\\rho\\,W,1-\\rho)$. Shifted and too narrow."
    }
  ],
  "projects": [
    {
      "id": "hds-eb-p1",
      "title": "A shrinkage desk for a library of signals",
      "level": "core",
      "hours": "8–12",
      "goal": "Build the module's pipeline from t-statistics to usable numbers: histogram, null, local false discovery rate, Tweedie estimate. Test it on libraries where you know the truth, with and without a common factor. You should finish able to explain to a portfolio manager why a signal with t = 3 keeps most of its IC and one with t = 2 does not.",
      "data": "Simulated. 1000 signals, true mean 0 with probability 0.9 and N(2.5, 1) otherwise, unit noise with common correlation ρ. Optional: the t-statistics of your own signal library, including the failures.",
      "steps": [
        "Derive the true posterior mean, posterior variance and fdr of the prior in closed form and plot them against z from −2 to 6.",
        "Implement Lindsey's method with a natural spline (5 degrees of freedom, knots at quantiles of z, bins of 0.1) and the Tweedie estimate. Compare with a polynomial of degree 5.",
        "Compare z, James–Stein towards 0 and towards the mean, a hard threshold at 3, Tweedie, and the true Bayes rule on 400 libraries: mean squared error, bias and RMSE among the 20 largest z.",
        "Compute the quality of a combination with weights proportional to each estimate, for independent signals of equal risk. Explain why James–Stein towards 0 changes nothing.",
        "Repeat with ρ = 0.1 and 0.3. Plot three single histograms with the N(0, 1) curve on top.",
        "Add the empirical null (truncated normal within 1.5 robust standard deviations of the median). Recentre, rescale, apply Tweedie, and repeat the comparison.",
        "Replace the prior by one with many weak effects (half zero, half N(0, 1)). Which step of your pipeline fails, and could you have noticed?"
      ],
      "deliverables": [
        "A function from z to a table with raw IC, shrunk IC and local fdr.",
        "The comparison table for ρ = 0, 0.1 and 0.3.",
        "Figure: true and estimated correction against z, with the region where the estimate is unreliable marked.",
        "One page: rules for using the tool on real signals."
      ],
      "acceptance": [
        "The closed-form values at z = 3 are: posterior mean 2.39, fdr 0.131, posterior standard deviation 1.14.",
        "ρ = 0, averages over 400 libraries: MSE 1.00 for z, 0.42 for James–Stein, 0.26 ± 0.01 for Tweedie, 0.22 for the Bayes rule. Bias in the top 20: +1.00, −1.58, about +0.2, 0.00.",
        "Combination quality about 0.65 for z and for James–Stein, 0.81 for Tweedie, 0.83 for the Bayes rule.",
        "ρ = 0.3: average MSE of plain Tweedie between 0.5 and 0.65 with a wide spread over libraries, and about 0.20 after recentring.",
        "The write-up says why more signals do not reduce the error caused by the common factor."
      ],
      "extensions": [
        "Estimate the prior itself by nonparametric maximum likelihood on a grid and use its posterior mean. In our runs with 1000 independent signals it reached an MSE of 0.227 and a top-20 bias of about 0.",
        "Give signals different history lengths and compare shrinkage in t-units with shrinkage in IC units."
      ]
    },
    {
      "id": "hds-eb-p2",
      "title": "The baseball experiment with industries",
      "level": "core",
      "hours": "6–10",
      "goal": "Efron and Morris predicted batting averages from an early sample. Do the same with 49 US industry portfolios: estimate mean returns on one window, predict the next, and see whether James–Stein beats the raw means. Then ask the harder question, whether it beats saying that all industries have the same mean.",
      "data": "Kenneth French's data library: 49 Industry Portfolios (average value-weighted returns, monthly) and the Fama–French factors for the risk-free rate, from https://mba.tuck.dartmouth.edu/pages/faculty/ken.french/data_library.html. Missing values are coded −99.99. Our numbers use the 202610 vintage.",
      "steps": [
        "From July 1966 on, form consecutive pairs of 60-month windows, estimation then evaluation. Use industries without missing values in the pair.",
        "Subtract the equal-weighted industry average each month. Estimate mean returns on the first window.",
        "Compute the James–Stein estimate towards the mean, with the average sampling variance as σ² and the shrinkage share capped at 1.",
        "Compare raw means, a common mean and James–Stein by mean squared error against the realised means of the next window.",
        "Compute the bias of the five industries with the highest estimated mean.",
        "Estimate the covariance matrix of the 49 mean estimates and its effective dimension tr V/‖V‖. Is the usual constant p − 3 covered by the theorem of the lesson?",
        "Repeat with CAPM residual returns and with raw excess returns."
      ],
      "deliverables": [
        "Table: mean squared error by window and method.",
        "Table: shrinkage share and effective dimension by window.",
        "Half a page: what this says about estimating expected returns from five years of data."
      ],
      "acceptance": [
        "Demeaned returns, 11 window pairs: average mean squared errors near 0.98 (raw), 0.58 (James–Stein) and 0.48 (common mean), in (percent per month)².",
        "James–Stein beats the raw means in all 11 windows and the common mean in only 4.",
        "The five best industries are overestimated by about 1.2 percent per month with raw means and 0.35 with James–Stein.",
        "The effective dimension lies between about 3 and 6, against 49 industries, and the write-up draws the conclusion for the constant.",
        "The write-up explains why the realised mean is itself noisy and why this adds about the same amount to every method."
      ],
      "extensions": [
        "Shrink towards a target with a covariate, for example CAPM beta times a common premium, and correct the constant for the number of coefficients.",
        "Use whitened James–Stein with a shrunk covariance matrix. Does it help, and in which loss?"
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "Two ways of doing empirical Bayes compete: model the density of the data (Lindsey, Tweedie) or model the prior and compute everything from it. The second, through nonparametric maximum likelihood, now has strong theory for independent normal data. Current work goes into what practice needs: unequal and informative standard errors, honest intervals, dependence, and side information. In asset pricing, empirical Bayes has become the main tool for measuring how much of published predictability is luck.",
    "threads": [
      {
        "title": "Estimating the prior instead of the density",
        "why": "The nonparametric maximum likelihood estimate of the prior is a convex problem and has no tuning parameter. Its posterior means are automatically monotone, unlike those from a fitted log density. Its weak point is inference about the prior itself, since the estimate is discrete. A smooth variant from 2026 addresses this.",
        "refs": [
          {
            "label": "Efron (2014) — Two Modeling Strategies for Empirical Bayes Estimation",
            "url": "https://arxiv.org/abs/1409.2677"
          },
          {
            "label": "Soloff, Guntuboyina & Sen (2021) — Multivariate, Heteroscedastic Empirical Bayes via Nonparametric Maximum Likelihood",
            "url": "https://arxiv.org/abs/2109.03466"
          },
          {
            "label": "Kim & Sen (2026) — Empirical Bayes Estimation and Inference via Smooth Nonparametric Maximum Likelihood",
            "url": "https://arxiv.org/abs/2603.27843"
          }
        ]
      },
      {
        "title": "Dependence between the observations",
        "why": "Practice ignores the correlation when it estimates the prior. Han and Zhang show what this costs: the sample size n is replaced by n divided by the largest eigenvalue of the correlation matrix, and no method can do much better in general. This is the effective dimension of this module in another role. Signals with a common factor are the bad case. Efron's earlier work measures the loss of accuracy by the root mean square correlation.",
        "refs": [
          {
            "label": "Han & Zhang (2026) — Empirical Bayes for Correlated Gaussian Sequence Model",
            "url": "https://arxiv.org/abs/2607.03596"
          },
          {
            "label": "Efron (2010) — Correlated z-Values and the Accuracy of Large-Scale Statistical Estimates",
            "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC2967047/"
          }
        ]
      },
      {
        "title": "Standard errors that carry information, and intervals",
        "why": "Most methods assume that the true effect is independent of its standard error. Signals with short histories break this. CLOSE models the effect given the standard error. A second line builds intervals that cover on average even when the assumed prior is wrong, which a posterior from an estimated prior does not guarantee.",
        "refs": [
          {
            "label": "Chen, J. (2022) — Empirical Bayes When Estimation Precision Predicts Parameters",
            "url": "https://arxiv.org/abs/2212.14444"
          },
          {
            "label": "Armstrong, Kolesár & Plagborg-Møller (2020) — Robust Empirical Bayes Confidence Intervals",
            "url": "https://arxiv.org/abs/2004.03448"
          },
          {
            "label": "Ignatiadis & Wager (2019) — Confidence Intervals for Nonparametric Empirical Bayes Analysis",
            "url": "https://arxiv.org/abs/1902.02774"
          }
        ]
      },
      {
        "title": "How much of the factor zoo is luck?",
        "why": "Chen and Zimmermann summarise three meta-studies: the average correction of in-sample mean returns is 10–15%, and the false discovery rate is below 10%. Chen argues that shrinkage and FDR for published findings are well identified, while a new t-hurdle is not, because it depends on the unpublished results. The numbers concern statistical bias only and say nothing about costs or decay.",
        "refs": [
          {
            "label": "Chen & Zimmermann (2022) — Publication Bias in Asset Pricing Research",
            "url": "https://arxiv.org/abs/2209.13623"
          },
          {
            "label": "Chen, A. (2022) — Most Claimed Statistical Findings in Cross-Sectional Return Predictability Are Likely True",
            "url": "https://arxiv.org/abs/2206.15365"
          },
          {
            "label": "Chen, A. (2022) — Do t-Statistic Hurdles Need to Be Raised?",
            "url": "https://arxiv.org/abs/2204.10275"
          }
        ]
      },
      {
        "title": "Objections from full Bayes",
        "why": "Polson, Sokolov and Zantedeschi argue that empirical Bayes uses the data twice, that its uncertainty statements differ from those of a hierarchical model, and that hierarchical models have become cheap enough. Their case study is Tweedie's formula.",
        "refs": [
          {
            "label": "Polson, Sokolov & Zantedeschi (2026) — An Old Look at Empirical Bayes",
            "url": "https://arxiv.org/abs/2605.21535"
          }
        ]
      }
    ],
    "openQuestions": [
      "Library errors have a factor structure, with a few large eigenvalues. When does removing estimated factors before shrinkage recover the full sample size, and how should the estimation error of the factors enter the posterior?",
      "Signals are generated by people who react to earlier results. Which form of empirical Bayes remains valid for a library that grows adaptively?",
      "Can a wide central bell be split into wrong standard errors and many small true effects, with one sample and weak assumptions?"
    ],
    "brainstorm": [
      "Plot the t-statistics of every signal your team has tested in the past two years. If you cannot, because the failures were not kept, write down which of this module's numbers you can still compute.",
      "Take your five best live signals. What would their shrunk ICs have been on the day of acceptance, and what have they delivered since?",
      "Which grouping of your signals would you defend as one prior? Find one pair of families where pooling helps and one where it misleads."
    ]
  }
});
