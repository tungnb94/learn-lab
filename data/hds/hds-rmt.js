LAB.module("hds", {
  "id": "hds-rmt",
  "order": 4,
  "title": "Cleaning a covariance matrix",
  "summary": "What an optimiser does with a noisy covariance matrix, and how to repair it. The predicted variance is too low and the realised one too high, each by a factor that depends on p/n only. The best eigenvalues for the sample eigenvectors can be computed from the sample spectrum alone, by a formula that contains linear shrinkage as a special case. The last lesson makes it a 20-line estimator and shows where optimality ends.",
  "sources": [
    {
      "label": "Bun, Bouchaud & Potters (2017) — Cleaning large correlation matrices (BBP), §5.3, 6.1–6.5, 7.1–7.2, 8.1",
      "url": "https://arxiv.org/abs/1610.08104"
    },
    {
      "label": "Ledoit & Wolf (2017) — Nonlinear shrinkage of the covariance matrix for portfolio selection: Markowitz meets Goldilocks, §2–5",
      "url": "https://doi.org/10.1093/rfs/hhx052"
    },
    {
      "label": "Ledoit & Wolf (2020) — Analytical nonlinear shrinkage of large-dimensional covariance matrices, §2–5, App. C–D",
      "url": "https://doi.org/10.1214/19-AOS1921"
    },
    {
      "label": "Ledoit & Péché (2011) — Eigenvectors of some large sample covariance matrix ensembles",
      "url": "https://arxiv.org/abs/0911.3010"
    }
  ],
  "lessons": [
    {
      "id": "hds-rmt-1",
      "title": "In-sample and out-of-sample risk of an optimised portfolio",
      "minutes": 80,
      "links": [
        {
          "label": "BBP §7.1.1–7.1.3",
          "url": "https://arxiv.org/abs/1610.08104"
        },
        {
          "label": "Kenneth French data library (industry portfolios)",
          "url": "https://mba.tuck.dartmouth.edu/pages/faculty/ken.french/data_library.html"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The three variances, and which of them you can observe.</li><li>The change of variables that turns minimum variance into a regression with $p-1$ useless regressors. After it, everything is textbook statistics.</li><li>Where the direction of $m$ matters and where it does not. For the sample covariance it drops out. For a cleaned matrix it does not.</li></ul><h3>Predict before you read</h3><ol><li>You optimise 250 stocks on 1000 days. The optimiser predicts 8.7% volatility. What will you realise, and what was the best possible?</li><li>Does your answer depend on the true covariance matrix?</li><li>Given the sample eigenvectors, would you attach the true eigenvalues to them if somebody told you?</li></ol><h3>Leave with</h3><p>The proof that $R_{\\rm in}^2/R_{\\rm true}^2\\sim\\chi^2_{n-p+1}/n$ on half a page, the limits $1-\\gamma$ and $1/(1-\\gamma)$, and the Cauchy-Schwarz argument for $\\delta_i\\propto u_i^T\\Sigma u_i$.</p><h3>Equity-QR angle</h3><p>The ratio of realised to predicted volatility of an optimised book is a number you already have. Noise alone explains $1/(1-p/n)$. What exceeds it is non-stationarity, common volatility or a signal fitted on the same window.</p>"
    },
    {
      "id": "hds-rmt-2",
      "title": "The oracle and the rotationally invariant estimator",
      "minutes": 110,
      "links": [
        {
          "label": "BBP §5.3, 6.1–6.5, 7.2, 8.1",
          "url": "https://arxiv.org/abs/1610.08104"
        },
        {
          "label": "Ledoit & Péché (2011)",
          "url": "https://arxiv.org/abs/0911.3010"
        },
        {
          "label": "On this site: Ledoit-Wolf shrinkage to the identity",
          "url": "#/m/fml-portfolio-ml/learn/1"
        },
        {
          "label": "On this site: constant-correlation target",
          "url": "#/m/cvx-portfolio/learn/2"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The weighted transform $\\frac1p\\operatorname{tr}\\Sigma(z-\\hat\\Sigma)^{-1}$. It contains the unknown $\\Sigma$, and one line of algebra removes it.</li><li>The product of two conjugate roots. It gives the null case and linear shrinkage without solving a quadratic.</li><li>What the average statement proves, and what the pointwise estimator needs in addition.</li></ul><h3>Predict before you read</h3><ol><li>A factor has true eigenvalue 2, sample eigenvalue 2.5, and $\\gamma=\\frac14$. Which value belongs in the cleaned matrix?</li><li>You have twice as many stocks as days. What true variance would you assign to a portfolio that never moved in the sample?</li><li>For which spectra is linear shrinkage exactly optimal?</li></ol><h3>Leave with</h3><p>$\\xi(\\lambda)=\\lambda/|1-\\gamma+\\gamma\\lambda g|^2$ with its proof, the rule $\\xi=\\mu^2/\\lambda$ for a spike, and the order of spread: oracle, truth, sample.</p><h3>Equity-QR angle</h3><p>The smallest eigenportfolios of a sample are where an optimiser puts its largest weights. On 49 industries the smallest one turned out about two and a half times as risky as in the sample. The formula predicts most of that without seeing the future.</p>"
    },
    {
      "id": "hds-rmt-3",
      "title": "Nonlinear shrinkage",
      "minutes": 100,
      "links": [
        {
          "label": "Ledoit & Wolf (2017), §2–5",
          "url": "https://doi.org/10.1093/rfs/hhx052"
        },
        {
          "label": "Ledoit & Wolf (2017), SSRN page",
          "url": "https://papers.ssrn.com/abstract=2383361"
        },
        {
          "label": "Ledoit & Wolf (2020), §2–5",
          "url": "https://doi.org/10.1214/19-AOS1921"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The loss function is the realised variance. Its limit is not random, so it can be minimised once and for all.</li><li>The surprise that a portfolio, which uses an inverse, wants the best estimate of $\\Sigma$ and not of $\\Sigma^{-1}$.</li><li>The class in which the estimator is optimal, and the simulation in which simple tricks outside that class beat its oracle.</li></ul><h3>Predict before you read</h3><ol><li>Linear shrinkage pulls every eigenvalue to the overall mean. Give a spectrum for which this moves some eigenvalues in the wrong direction.</li><li>By how much would you expect nonlinear shrinkage to lower realised volatility relative to linear shrinkage: 0.1, 1 or 5 percentage points? On what does it depend?</li><li>All days get one common volatility shock. Which part of the derivation breaks?</li></ol><h3>Leave with</h3><p>Formula $\\xi=x/([\\pi\\gamma xf]^2+[1-\\gamma-\\pi\\gamma x\\mathcal H_f]^2)$, its reading as local attraction, a bandwidth proportional to the eigenvalue, and a working implementation.</p><h3>Equity-QR angle</h3><p>The gain over linear shrinkage is real but modest, and depends on p/n. Working on correlations, removing known factors first and handling volatility clusters are worth as much. A long-only constraint makes the choice nearly irrelevant.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Minimum variance for a signal m",
      "formula": "w=\\frac{\\Sigma^{-1}m}{m^T\\Sigma^{-1}m},\\qquad R_{\\rm true}^2=\\frac1{m^T\\Sigma^{-1}m}",
      "note": "m = ones gives the minimum-variance portfolio."
    },
    {
      "term": "Predicted variance, Gaussian",
      "formula": "\\frac{R_{\\rm in}^2}{R_{\\rm true}^2}\\sim\\frac{\\chi^2_{n-p+1}}n,\\quad\\text{mean }\\frac{n-p+1}n\\to1-\\gamma",
      "note": "Any Σ, any fixed m. Use n−1 for n after demeaning."
    },
    {
      "term": "Realised variance, Gaussian",
      "formula": "\\frac{R_{\\rm out}^2}{R_{\\rm true}^2}\\sim1+\\frac{\\chi^2_{p-1}}{\\chi^2_{n-p+2}},\\quad\\text{mean }\\frac{n-1}{n-p}\\to\\frac1{1-\\gamma}",
      "note": "Independent of the predicted variance."
    },
    {
      "term": "Volatility ratio",
      "formula": "\\frac{R_{\\rm out}}{R_{\\rm in}}\\to\\frac1{1-\\gamma}",
      "note": "Square it for variances."
    },
    {
      "term": "Traces of inverses",
      "formula": "\\varphi(\\hat\\Sigma^{-1})\\to\\frac{\\varphi(\\Sigma^{-1})}{1-\\gamma},\\qquad\\varphi(W^{-2})\\to\\frac1{(1-\\gamma)^3}",
      "note": "φ is the trace divided by p; W is a white Wishart matrix."
    },
    {
      "term": "Oracle eigenvalues",
      "formula": "\\xi_i=u_i^T\\Sigma u_i=\\sum_j(u_i^Tv_j)^2\\tau_j",
      "note": "Best for the Frobenius loss and for realised variance with an isotropic signal. Less spread than the true eigenvalues."
    },
    {
      "term": "Ledoit-Péché formula",
      "formula": "\\xi(\\lambda)=\\frac{\\lambda}{|1-\\gamma+\\gamma\\lambda g(\\lambda-i0)|^2}=\\frac1{\\lambda|\\underline g(\\lambda-i0)|^2}",
      "note": "Same formula for bulk and outliers."
    },
    {
      "term": "Weighted transform",
      "formula": "\\frac1p\\operatorname{tr}\\Sigma(z-\\hat\\Sigma)^{-1}\\to\\frac1\\gamma\\Big(1-\\frac1{z\\underline g(z)}\\Big)",
      "note": "Its density is ξρ. This is the proof."
    },
    {
      "term": "Spike",
      "formula": "\\lambda=\\mu\\Big(1+\\frac\\gamma\\ell\\Big),\\quad\\xi=\\frac{\\mu^2}\\lambda,\\quad\\mu=1+\\ell",
      "note": "The truth is the geometric mean of sample and oracle. Needs ℓ above √γ."
    },
    {
      "term": "Null directions, p above n",
      "formula": "\\xi(0)=\\frac1{(\\gamma-1)|\\underline g(0)|},\\quad\\frac1u+\\gamma\\int\\frac{\\tau H(d\\tau)}{1-\\tau u}=0\\ \\text{at }u=\\underline g(0)",
      "note": "Zero sample variance, positive true variance."
    },
    {
      "term": "Extremes",
      "formula": "\\xi\\approx\\lambda-2\\gamma\\varphi(\\hat\\Sigma)\\ (\\lambda\\to\\infty),\\qquad\\xi\\approx\\frac\\lambda{(1-\\gamma)^2}\\ (\\lambda\\to0)",
      "note": "Isolated eigenvalues; the second needs γ below 1."
    },
    {
      "term": "Linear shrinkage",
      "formula": "\\xi=\\alpha\\lambda+(1-\\alpha),\\qquad\\alpha=\\frac1{1+2\\kappa\\gamma}=\\frac{\\alpha_{LW}^2}{\\alpha_{LW}^2+\\beta_{LW}^2}",
      "note": "Exact when Σ has an inverse Wishart spectrum with mean 1 and variance 1/(2κ). The Ledoit-Wolf quantities are 1/(2κ) and γ."
    },
    {
      "term": "Limiting portfolio loss",
      "formula": "\\mathcal L(\\delta)=\\frac{\\int\\xi\\rho/\\delta^2}{(\\int\\rho/\\delta)^2}\\ge\\frac1{\\int\\rho/\\xi}",
      "note": "Equality iff δ is proportional to ξ."
    },
    {
      "term": "Real form",
      "formula": "\\xi(x)=\\frac{x}{[\\pi\\gamma xf]^2+[1-\\gamma-\\pi\\gamma x\\mathcal H_f]^2},\\quad\\mathcal H_f=\\frac1\\pi\\mathrm{PV}\\!\\int\\frac{f(t)dt}{t-x}",
      "note": "H_f = −Re g/π, f = Im g/π."
    },
    {
      "term": "Kernel estimator",
      "formula": "\\tilde f(x)=\\frac1p\\sum_j\\frac1{h_j}k\\Big(\\frac{x-\\lambda_j}{h_j}\\Big),\\quad h_j=\\lambda_jn^{-1/3}",
      "note": "Epanechnikov kernel. The same sum with the kernel's Hilbert transform gives H."
    },
    {
      "term": "Cost of errors in the eigenvalues",
      "formula": "\\delta=\\xi(1+\\varepsilon):\\quad\\frac{\\mathcal L(\\delta)}{\\mathcal L(\\xi)}\\approx1+\\operatorname{Var}_\\pi(\\varepsilon),\\quad\\pi\\propto\\frac\\rho\\xi",
      "note": "Only relative errors count, and small eigenvalues weigh most."
    }
  ],
  "flashcards": [
    {
      "q": "Why is the predicted variance of an optimised portfolio too low, for any distribution?",
      "a": "$\\hat w$ minimises the sample variance, so $R_{\\rm in}^2\\le w_*^T\\hat\\Sigma w_*$ for the true optimum $w_*$. The mean of the right side is $R_{\\rm true}^2$."
    },
    {
      "q": "State the laws of predicted and realised variance for Gaussian returns.",
      "a": "Relative to $R_{\\rm true}^2$: $\\chi^2_{n-p+1}/n$ and $1+\\chi^2_{p-1}/\\chi^2_{n-p+2}$, independent. They hold for every $\\Sigma$ and every fixed $m$."
    },
    {
      "q": "What is the regression behind these laws?",
      "a": "After removing $\\Sigma$, minimum variance regresses one white column on $p-1$ unrelated white columns. Predicted variance is the residual variance, and the realised excess is $\\|\\hat b\\|^2$, the size of the spurious hedges."
    },
    {
      "q": "500 stocks, 1000 days, sample covariance. Realised over predicted volatility?",
      "a": "$1/(1-\\frac12)=2$. In variance, a factor of $4$."
    },
    {
      "q": "Which eigenvalues minimise realised variance when the sample eigenvectors are kept?",
      "a": "$\\xi_i=u_i^T\\Sigma u_i$, up to a common factor, for a signal with random direction. Proof: Cauchy-Schwarz on $\\sum1/\\delta_i=\\sum\\frac{\\sqrt{\\xi_i}}{\\delta_i}\\frac1{\\sqrt{\\xi_i}}$."
    },
    {
      "q": "Why not attach the true eigenvalues to the sample eigenvectors?",
      "a": "$\\xi_i=\\sum_j(u_i^Tv_j)^2\\tau_j$ is an average of the true ones. The sample directions mix good and bad true directions, so their variances are less extreme than the $\\tau_j$."
    },
    {
      "q": "Spike with $\\ell=1$ and $\\gamma=\\frac14$: sample, true and oracle eigenvalue?",
      "a": "$2.5$, $2$, $1.6$. In general $\\xi=\\mu^2/\\lambda$."
    },
    {
      "q": "State the Ledoit-Péché formula.",
      "a": "$\\xi(\\lambda)=\\dfrac{\\lambda}{|1-\\gamma+\\gamma\\lambda g(\\lambda-i0)|^2}=\\dfrac1{\\lambda|\\underline g|^2}$, with $g=\\frac1p\\operatorname{tr}(z-\\hat\\Sigma)^{-1}$."
    },
    {
      "q": "Which step of its proof removes the unknown Σ?",
      "a": "With $w=z\\underline g$, $\\ \\frac1p\\sum_j\\frac{\\tau_j}{z-\\tau_jw}=\\frac{zg-1}w=\\frac1\\gamma(1-\\frac1w)$. The sum over the unknown $\\tau_j$ is expressed by $g$ through the Marchenko-Pastur equation."
    },
    {
      "q": "Why is $\\xi=1$ in the whole band when $\\Sigma=I$?",
      "a": "$w=1-\\gamma+\\gamma zg$ solves $w^2-(z+1-\\gamma)w+z=0$. In the band the roots are conjugate, so $|w|^2$ is their product $\\lambda$, and $\\xi=\\lambda/\\lambda$."
    },
    {
      "q": "When is linear shrinkage exactly the oracle?",
      "a": "When the true spectrum is inverse Wishart. The weight on $\\hat\\Sigma$ is $1/(1+2\\kappa\\gamma)$, which equals the Ledoit-Wolf intensity for the variance $\\frac1{2\\kappa}$ of true eigenvalues."
    },
    {
      "q": "$p\\gt n$: what variance belongs to a direction with sample variance zero?",
      "a": "$\\xi(0)=\\dfrac1{(\\gamma-1)|\\underline g(0)|}\\gt0$. For $\\Sigma=I$ it is $1$."
    },
    {
      "q": "What does the discrete formula with $\\eta=p^{-1/2}$ get wrong?",
      "a": "The left edge. The Cauchy kernel leaks below the band, and the smallest cleaned values are too low (about $0.38$ in place of $1$ for $p=100$, $n=200$). A bandwidth proportional to $\\lambda_j$ removes most of it."
    },
    {
      "q": "What does the Hilbert transform do in nonlinear shrinkage?",
      "a": "It pulls an eigenvalue towards the mass near it: up if most of it lies above, down if below. Linear shrinkage always pulls towards the overall mean."
    },
    {
      "q": "A one-factor model plus shrinkage had a lower risk than the oracle. How can that be?",
      "a": "The oracle is best among estimators that keep the sample eigenvectors. A factor model uses information about directions and leaves that class."
    },
    {
      "q": "Which assumption of nonlinear shrinkage is most damaged by volatility clusters, and what is a remedy?",
      "a": "Rows with the same scale. One volatility shock per day changes the law of $\\hat\\Sigma$, so the Marchenko-Pastur equation is wrong. Estimate $u_i^T\\Sigma u_i$ on held-out days, or rescale each day by its volatility."
    }
  ],
  "projects": [
    {
      "id": "hds-rmt-p1",
      "title": "Predicted against realised: cleaning 49 industries",
      "level": "core",
      "hours": "7–10",
      "goal": "Run a minimum-variance backtest with five covariance estimators and several window lengths. Separate three sources of error: estimation noise, which the formula 1/(1−p/n) predicts; non-stationarity, which shuffling the days removes; and the choice of estimator. An AI assistant can write the code. You state the expected ratio for each window first, and explain each deviation.",
      "data": "49 Industry Portfolios, daily, value weighted, from Kenneth French's library (free). 1995-2025 for evaluation, with the days before 1995 for the first windows. Values of −99 mark missing data; there are none in this period. Caveat: industries are diversified portfolios, so p/n and idiosyncratic risk are smaller than for single stocks.",
      "steps": [
        "Write the five estimators: sample, linear shrinkage to a multiple of the identity, clipping, the discrete formula with its left-edge repair, and analytical nonlinear shrinkage. Apply the last three to correlations and restore the volatilities. Demean, and use n−1.",
        "Unit tests: for white data with p = 200, n = 600 the analytical estimator returns values between about 0.85 and 1.25 with median 0.99; for p = 2n with half of the true eigenvalues 1 and half 4 the null directions get about 1.9 for p = 200 and 1.97 for p = 1000 (the limit is 2).",
        "For n = 60, 125, 250, 500, 1250 compute the fully invested minimum-variance weights every 21 days and hold them for 21 days. Record predicted variance and mean squared realised return.",
        "Compare the ratio of root mean square realised to predicted volatility with √((m−1)/(m−p))·√(m/(m−p+1)), where m = n−1.",
        "Repeat the sample-covariance run after shuffling the days of each window together with the 21 following ones. Do it 20 times with different shuffles and report the mean and the spread.",
        "Differences between estimators: bootstrap blocks of 12 periods. Do not compare two volatilities without a standard error of the difference. Repeat with the first rebalancing date moved by 7 and by 14 days.",
        "Eigenportfolio table: for n = 250, average predicted (raw and cleaned) and realised variance by eigenvalue rank.",
        "Add the long-only constraint and repeat for the sample and the nonlinear estimator."
      ],
      "deliverables": [
        "Code with tests.",
        "Table: window length by estimator, realised volatility and ratio.",
        "Table of eigenportfolios.",
        "One page: which part of the gap is noise, which is change, and what cleaning can and cannot repair."
      ],
      "acceptance": [
        "Sample covariance, realised volatility in % for n = 60, 125, 250, 500, 1250: 24.6, 13.6, 12.1, 11.9, 12.4 (tolerance 0.2; the choice of the first rebalancing date moves these).",
        "Ratio realised to predicted for the sample covariance: 6.7, 1.92, 1.43, 1.28, 1.22 against the theory 5.6, 1.64, 1.24, 1.11, 1.04. After shuffling it is closer to the theory for every window (mean of 20 shuffles: 6.1, 1.76, 1.31, 1.16, 1.07; standard deviation between shuffles about 0.12 for n = 60 and 0.02–0.03 otherwise).",
        "Linear shrinkage: 12.7, 12.1, 11.8, 11.8, 12.3. Nonlinear on correlations minus linear: −0.27, −0.17, −0.09, 0.00, +0.04, with bootstrap standard errors of about 0.09, 0.07, 0.04, 0.03, 0.02. Require agreement within two standard errors, not the digits: with the start moved by 7 or 14 days the first three differences were −0.17 and −0.31, −0.14 and −0.16, −0.05 and −0.05.",
        "Equal weights: 18.7. Long-only minimum variance lies between 13.0 and 13.6 for both estimators and all windows.",
        "Nonlinear shrinkage of the covariance matrix (not of correlations) differs from linear shrinkage by less than two standard errors for every window.",
        "The smallest eigenportfolio of 250 days has average sample variance 0.05 and average subsequent variance 0.12 in units of the average variance. The cleaned value is about 0.10.",
        "The page does not claim that one estimator is best in general."
      ],
      "extensions": [
        "Replace the vector of ones by a momentum signal. Does the ranking of the estimators change?",
        "Use the 100 size and book-to-market portfolios. They have missing values: decide on a rule before looking at results."
      ]
    },
    {
      "id": "hds-rmt-p2",
      "title": "Beat the oracle, then break the formula",
      "level": "stretch",
      "hours": "6–9",
      "goal": "Two experiments that mark the borders of the theory. First, find estimators that do better than the oracle by leaving the rotation-equivariant class. Second, find data for which the analytical formula loses, and repair it with cross-validated eigenvalues.",
      "data": "None. Everything is simulated.",
      "steps": [
        "Truth A: 300 stocks, one market factor (volatility 16%, betas uniform on 0.5 to 1.5), ten equal sector factors (volatility 10%), residual volatilities uniform on 15% to 45%. Draw the parameters once.",
        "For n = 200, 400, 600, 1200 and 200 samples each compute the true volatility of the fully invested minimum-variance portfolio for: linear, nonlinear on covariances, the oracle on covariances, nonlinear on correlations, a one-factor model, and the one-factor model as preconditioner followed by nonlinear shrinkage.",
        "Explain in terms of eigenvectors why the last three can beat the oracle.",
        "Truth B: p = 100, n = 300, true eigenvalues 1, 3, 10 with weights 0.2, 0.4, 0.4. Three kinds of data: Gaussian, multivariate t with 4 degrees of freedom, and a log-volatility common to all stocks that follows an AR(1) with coefficient 0.95 and innovation 0.2.",
        "Implement cross-validated eigenvalues: ten folds, eigenvectors from nine, variances of the tenth in these directions, average by rank, then isotonic regression.",
        "Compare by the share of the possible improvement (0% sample covariance, 100% oracle), 300 samples.",
        "Work out which assumption of the Ledoit-Péché theorem fails for the common volatility, and why cross-validation survives."
      ],
      "deliverables": [
        "Table for truth A with the true optimum as reference.",
        "Table for truth B.",
        "One page with the two explanations."
      ],
      "acceptance": [
        "Truth A depends on the draw of the parameters. In our draw the optimum is 5.98% and the results for n = 400 were: linear 8.4, nonlinear 7.0, oracle 7.0, nonlinear on correlations 6.4, one factor 6.5, preconditioned 6.3. Require: nonlinear within 0.1 of the oracle, and the last three below the oracle, for n = 400, 600 and 1200.",
        "Truth B, Gaussian: linear about 50%, analytical and cross-validated both 94–96%.",
        "Truth B, multivariate t: linear about 15–20%, analytical about 83%, cross-validated about 94%.",
        "Truth B, common volatility: linear about 54%, analytical about 73–74%, cross-validated about 96%.",
        "Isotonic regression helps the cross-validated values in every case (check runs without it: 89%, 85%, 91%). All figures of truth B are from two runs of 300 samples that agreed within one point, except linear shrinkage for the multivariate t (two points)."
      ],
      "extensions": [
        "Rescale each day by its cross-sectional volatility and apply the analytical formula. In our run the realised variance fell to 1.29 times the optimum for both kinds of non-Gaussian data, below the oracle of the raw sample. Explain how an estimator can beat that oracle.",
        "Autocorrelated volatility with contiguous test folds or random ones: does it matter for the cross-validated estimator?"
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "For independent, identically distributed returns and no knowledge about directions, the problem is solved: the oracle is known, and simple estimators come close to it. Current work changes one of these conditions. Observations are weighted in time, eigenvectors are corrected with outside information, the spectrum is learned from past data because the covariance itself moves, and the loss is taken from the portfolio.",
    "threads": [
      {
        "title": "Weighted observations and heavier tails",
        "why": "Risk models use exponential weights, and the usual formula assumes equal ones. The analogue of the Ledoit-Péché formula for weighted samples is now known, with an algorithm. Eigenvector overlaps have also been controlled at the level of single eigenvectors with explicit rates.",
        "refs": [
          {
            "label": "Oriol (2024) — Asymptotic non-linear shrinkage and eigenvector overlap for weighted sample covariance",
            "url": "https://arxiv.org/abs/2410.14420"
          },
          {
            "label": "Oriol (2024) — WeSpeR: Computing non-linear shrinkage formulas for the weighted sample covariance",
            "url": "https://arxiv.org/abs/2410.14413"
          },
          {
            "label": "Lin & Pan (2024) — Eigenvector overlaps in large sample covariance matrices and nonlinear shrinkage estimators",
            "url": "https://arxiv.org/abs/2404.18173"
          }
        ]
      },
      {
        "title": "When the covariance moves",
        "why": "The oracle is defined by the true covariance of the sample period, but a portfolio needs that of the next one. Bongiorno and Challet compute the best eigenvalues for the realised future and find a sizeable gap to nonlinear shrinkage on US equities. One answer is to average oracle eigenvalues over long histories.",
        "refs": [
          {
            "label": "Bongiorno & Challet (2021) — Non-linear shrinkage of the price return covariance matrix is far from optimal for portfolio optimisation",
            "url": "https://arxiv.org/abs/2112.07521"
          },
          {
            "label": "Bongiorno, Challet & Loeper (2021) — Cleaning the covariance matrix of strongly nonstationary systems with time-independent eigenvalues",
            "url": "https://arxiv.org/abs/2111.13109"
          }
        ]
      },
      {
        "title": "Learning the shrinkage function",
        "why": "If the loss is the realised variance, one can train the map from sample eigenvalues to cleaned ones on past portfolios. Recent networks keep the rotation-equivariant structure and learn only this map, sometimes with the weighting of past days.",
        "refs": [
          {
            "label": "Bongiorno, Manolakis & Mantegna (2025) — End-to-End Large Portfolio Optimization for Variance Minimization with Neural Networks through Covariance Cleaning",
            "url": "https://arxiv.org/abs/2507.01918"
          },
          {
            "label": "Yang, Zhao & Chai (2026) — Neural Nonlinear Shrinkage of Covariance Matrices for Minimum Variance Portfolio Optimization",
            "url": "https://arxiv.org/abs/2601.15597"
          }
        ]
      },
      {
        "title": "Correcting eigenvectors, and other losses",
        "why": "Rotation equivariance gives up on eigenvectors. For the market direction there is prior knowledge, betas near one, and shrinking the leading eigenvector uses it. In another direction, polynomial estimators treat the covariance and its inverse with separate loss functions, also for singular sample matrices.",
        "refs": [
          {
            "label": "Gurdogan & Kercheval (2021) — Multi Anchor Point Shrinkage for the Sample Covariance Matrix",
            "url": "https://arxiv.org/abs/2109.00148"
          },
          {
            "label": "Bodnar, Derumigny & Parolya (2026) — Higher-order nonlinear shrinkage estimation of large-dimensional covariance and precision matrices",
            "url": "https://arxiv.org/abs/2612.04254"
          },
          {
            "label": "Donoho, Gavish & Johnstone (2013) — Optimal Shrinkage of Eigenvalues in the Spiked Covariance Model",
            "url": "https://arxiv.org/abs/1311.0851"
          }
        ]
      }
    ],
    "openQuestions": [
      "Which estimator that uses only past data is optimal when the covariance changes between the estimation and the holding period? What must be assumed about the change?",
      "How should signal and covariance errors be cleaned together, when the signal is correlated with the leading eigenvectors?",
      "How much of the gain from cleaning remains after turnover costs, position limits and factor constraints?",
      "Is there a useful theory for the uncertainty of a single cleaned eigenvalue, so that a risk forecast gets an error bar?"
    ],
    "brainstorm": [
      "Take your own risk model and sort its eigenportfolios by predicted variance. Where does realised variance leave the diagonal, and does the shape look like noise or like decay of hedges?",
      "Suppose you may spend one extra parameter: exponential weighting, a factor preconditioner, or nonlinear shrinkage. Which one first, for 1000 stocks and one year of data? How would you test it?",
      "Your optimiser has 40 constraints. Which effective p belongs in 1/(1−p/n)?"
    ]
  }
});
