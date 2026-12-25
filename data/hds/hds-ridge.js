LAB.module("hds", {
  "id": "hds-ridge",
  "order": 6,
  "title": "Ridge regression and double descent",
  "summary": "A regression with more variables than observations can fit perfectly and still forecast. We compute its risk exactly in the eigenbasis of the design, see why it explodes at p = n and falls afterwards, find the best penalty, and learn how to choose it from data. The last lesson uses these results to read a much-discussed paper on return prediction, with its critics.",
  "sources": [
    {
      "label": "Hastie, Montanari, Rosset & Tibshirani — Surprises in high-dimensional ridgeless least squares interpolation (HMRT), arXiv v5",
      "url": "https://arxiv.org/abs/1903.08560"
    },
    {
      "label": "Kelly, Malamud & Zhou (2024) — The Virtue of Complexity in Return Prediction (KMZ), Journal of Finance 79(1)",
      "url": "https://doi.org/10.1111/jofi.13298"
    },
    {
      "label": "Nagel (2025) — Seemingly Virtuous Complexity in Return Prediction, NBER WP 34104",
      "url": "https://www.nber.org/papers/w34104"
    },
    {
      "label": "Fallahgoul (2025) — High-Dimensional Learning in Finance",
      "url": "https://arxiv.org/abs/2506.03780"
    },
    {
      "label": "Kilic (2026) — Virtue or Mirage? Complexity in Exchange Rate Prediction, FEDS 2025-089r1",
      "url": "https://www.federalreserve.gov/econres/feds/files/2025089r1pap.pdf"
    }
  ],
  "lessons": [
    {
      "id": "hds-ridge-1",
      "title": "Ridge and ridgeless risk conditional on X",
      "minutes": 100,
      "links": [
        {
          "label": "HMRT §2.1–2.4, 3; App. C.1–C.2",
          "url": "https://arxiv.org/abs/1903.08560"
        },
        {
          "label": "On this site: the Marchenko-Pastur law",
          "url": "#/m/hds-pca/learn/1"
        },
        {
          "label": "Belkin, Hsu, Ma & Mandal — the paper that named double descent",
          "url": "https://arxiv.org/abs/1812.11118"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The one-line proof of the conditional risk: the coordinate error is $\\frac{-\\lambda b_j+u_j}{s_j+\\lambda}$, and $u_j$ has variance $\\sigma^2s_j/n$. You should be able to write it without looking.</li><li>The role of $s_j=0$ against $s_j$ small and positive. One gives bias, the other gives variance.</li><li>Where Marchenko-Pastur enters: only in replacing two averages over eigenvalues by integrals.</li></ul><h3>Predict before you read</h3><ol><li>You add pure noise columns to a regression until $p$ is five times $n$, and always take the shortest exact fit. Does the forecast get worse without limit?</li><li>With $n=50$ and two signals of correlation $0.8$, which linear combination of them has the largest estimation error, and what share of the total?</li><li>Halve $n$ at fixed $p\\gt n$. Can the variance of the min-norm estimator fall?</li></ol><h3>Leave with</h3><p>The formula $\\sum_j\\frac{\\lambda^2b_j^2+\\sigma^2s_j/n}{(s_j+\\lambda)^2}$ with proof, its limit as $\\lambda\\to0$, and the two branches $\\sigma^2\\frac\\gamma{1-\\gamma}$ and $r^2(1-\\frac1\\gamma)+\\frac{\\sigma^2}{\\gamma-1}$ with the reason for each term.</p><h3>Equity-QR angle</h3><p>The variance part needs only the eigenvalues of your signal matrix. You can compute how much noise a combination model will add before you look at a single return.</p>"
    },
    {
      "id": "hds-ridge-2",
      "title": "Misspecified models: when more parameters help",
      "minutes": 90,
      "links": [
        {
          "label": "HMRT §5.1–5.4, 4; App. C.3–C.4",
          "url": "https://arxiv.org/abs/1903.08560"
        },
        {
          "label": "On this site: general covariance and the companion transform",
          "url": "#/m/hds-pca/learn/1"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>Lemma 2: the cross term vanishes because the omitted part has mean zero given $x_0$. Nothing about the estimator is used.</li><li>The difference between new information and new proxies. Both can move the best $p$ beyond $n$, for different reasons.</li><li>The number $v$ that solves $1-\\frac1\\gamma=\\int\\frac{H(ds)}{1+vs}$. Its inverse is a penalty that nobody chose.</li></ul><h3>Predict before you read</h3><ol><li>All true signals are independent, equally strong, and the SNR is 0.1. Can using more signals than observations, without a penalty, beat the forecast zero?</li><li>You have 20 hidden factors and 400 observations. Is it better to observe 100 noisy mixtures of the factors or 10 000?</li><li>All features have pairwise correlation $0.5$. Does min-norm regression suffer more or less than with independent features, for a randomly placed signal?</li></ol><h3>Leave with</h3><p>The substitution $r^2\\to\\kappa r^2$, $\\sigma^2\\to\\sigma^2+(1-\\kappa)r^2$ and three mechanisms that can put the best number of features beyond $n$: slowly arriving signal at high SNR, many proxies of few factors, an explicit penalty.</p><h3>Equity-QR angle</h3><p>Libraries of stock signals contain many versions of a few themes. This lesson says when the tenth version of a signal is worth keeping.</p>"
    },
    {
      "id": "hds-ridge-3",
      "title": "Optimal ridge and cross-validation",
      "minutes": 100,
      "links": [
        {
          "label": "HMRT §6–7",
          "url": "https://arxiv.org/abs/1903.08560"
        },
        {
          "label": "Nakkiran, Venkat, Kakade & Ma — Optimal Regularization Can Mitigate Double Descent",
          "url": "https://arxiv.org/abs/2003.01897"
        },
        {
          "label": "On this site: shrinkage of covariance matrices",
          "url": "#/m/fml-portfolio-ml/learn/1"
        },
        {
          "label": "On this site: cross-validation with overlapping labels",
          "url": "#/m/fml-cross-validation/learn/0"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>Why one $\\lambda$ is optimal for every eigenvalue: the derivative of the integrand has the common factor $r^2\\lambda-\\sigma^2\\gamma$.</li><li>The assumption of <em>equal strength</em> behind the rule that more features help.</li><li>In the leave-one-out proof, the equation $\\hat\\beta^{-i}=\\hat\\beta_\\lambda-A^{-1}x_ie_i$. Everything else is one multiplication.</li></ul><h3>Predict before you read</h3><ol><li>With the best penalty, does the risk still have a peak at $p=n$?</li><li>A new independent signal has 30% of the average strength of your current ones. You re-tune one common penalty. Does the forecast get better?</li><li>600 months, 60 features, true $R^2$ of 1%. Does ridge with cross-validated $\\lambda$ beat the forecast zero?</li></ol><h3>Leave with</h3><p>$\\lambda^\\ast=\\sigma^2\\gamma/r^2$ with its Bayes meaning, the closed form $(1-\\frac R{r^2})(1+\\frac{\\sigma^2}R)=\\frac1\\gamma$, and the proof of $e_i=(y_i-\\hat y_i)/(1-S_{ii})$.</p><h3>Equity-QR angle</h3><p>A penalty from a prior guess of the $R^2$ is often better than one from cross-validation, because at return-like signal strength the CV curve is mostly noise.</p>"
    },
    {
      "id": "hds-ridge-4",
      "title": "Reading \"The Virtue of Complexity in Return Prediction\"",
      "minutes": 120,
      "links": [
        {
          "label": "Kelly, Malamud & Zhou (2024) — The Virtue of Complexity in Return Prediction (open access)",
          "url": "https://doi.org/10.1111/jofi.13298"
        },
        {
          "label": "Nagel (2025) — Seemingly Virtuous Complexity in Return Prediction (BFI working paper, PDF)",
          "url": "https://bfi.uchicago.edu/wp-content/uploads/2025/08/BFI_WP_2025-104.pdf"
        },
        {
          "label": "Fallahgoul (2025) — High-Dimensional Learning in Finance",
          "url": "https://arxiv.org/abs/2506.03780"
        },
        {
          "label": "Kelly & Malamud (2025) — Understanding The Virtue of Complexity",
          "url": "https://www.aqr.com/Insights/Research/Working-Paper/Understanding-The-Virtue-of-Complexity"
        },
        {
          "label": "On this site: the debate on complexity and backtest overfitting",
          "url": "#/m/fml-backtest-overfitting"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>For each claim of the paper: is it a theorem, a calibration of the theorem, or an empirical result? They are easy to confuse because the plots look alike.</li><li>Assumptions A2 (no dependence over time) and A4 (all signals equally strong).</li><li>The Sharpe ratio is blind to the scale of the forecast. $R^2$ is not.</li></ul><h3>Predict before you read</h3><ol><li>A forecast has an out-of-sample $R^2$ of $-10$. Can a strategy that trades it have a positive Sharpe ratio?</li><li>With 12 training months and 15 slowly moving predictors, which training months will a kernel method weight most?</li><li>You replace the predictors by random series with the same persistence and volatility. What happens to the performance if the method learns from predictors? If it does not?</li></ol><h3>Leave with</h3><p>A table with three columns: claim, the ridge result it rests on, the assumption that fails in the data. And the four tests of the last section.</p><h3>Equity-QR angle</h3><p>The four tests (weights on training returns, placebos, reversed truth, regression on the simple rule) apply to any machine learning signal that you are asked to approve.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Ridge",
      "formula": "\\hat\\beta_\\lambda=(\\hat\\Sigma+\\lambda I)^{-1}\\tfrac1nX^Ty",
      "note": "The penalty on $\\|y-Xb\\|^2$ is $n\\lambda\\|b\\|^2$. Check which scale your software uses."
    },
    {
      "term": "Ridge in the eigenbasis",
      "formula": "v_j^T\\hat\\beta_\\lambda=\\frac{s_jb_j+u_j}{s_j+\\lambda},\\quad\\operatorname{Var}(u_j\\mid X)=\\frac{\\sigma^2s_j}n",
      "note": "$s_j$: eigenvalues of $X^TX/n$. $b_j=v_j^T\\beta$."
    },
    {
      "term": "Conditional risk, isotropic",
      "formula": "\\sum_j\\frac{\\lambda^2b_j^2+\\sigma^2s_j/n}{(s_j+\\lambda)^2}",
      "note": "For every $n$, $p$ and $X$. Needs uncorrelated errors with equal variance."
    },
    {
      "term": "Min-norm risk",
      "formula": "\\sum_{s_j=0}b_j^2+\\frac{\\sigma^2}n\\sum_{s_j\\gt0}\\frac1{s_j}",
      "note": "Unseen signal plus noise divided by small eigenvalues."
    },
    {
      "term": "Ridgeless limit",
      "formula": "\\sigma^2\\tfrac\\gamma{1-\\gamma}\\ (\\gamma\\lt1),\\qquad r^2\\big(1-\\tfrac1\\gamma\\big)+\\tfrac{\\sigma^2}{\\gamma-1}\\ (\\gamma\\gt1)",
      "note": "The first branch holds for every $\\Sigma$, the second for $\\Sigma=I$."
    },
    {
      "term": "Gaussian exact variance",
      "formula": "\\sigma^2\\frac p{n-p-1},\\qquad\\sigma^2\\frac n{p-n-1}",
      "note": "Infinite for $|p-n|\\le1$."
    },
    {
      "term": "Missing variables",
      "formula": "r^2\\to\\kappa r^2,\\ \\ \\sigma^2\\to\\sigma^2+(1-\\kappa)r^2,\\ \\ \\text{add }(1-\\kappa)r^2",
      "note": "Independent features, observed share $\\kappa$ of the signal."
    },
    {
      "term": "Implicit penalty",
      "formula": "\\frac1v=\\lambda+\\gamma\\int\\frac{s\\,H(ds)}{1+sv}",
      "note": "Component $s$ is shrunk by $\\frac{vs}{1+vs}$. For $\\lambda=0$: $1-\\frac1\\gamma=\\int\\frac{H(ds)}{1+vs}$."
    },
    {
      "term": "Test error, general covariance",
      "formula": "\\frac{\\sigma^2+\\sum_i s_i\\beta_i^2/(1+vs_i)^2}{1-\\frac1n\\sum_i(vs_i)^2/(1+vs_i)^2}",
      "note": "For ridge and min-norm regression. $\\beta_i$ are coordinates in the eigenbasis of $\\Sigma$."
    },
    {
      "term": "Optimal penalty",
      "formula": "\\lambda^\\ast=\\frac{\\sigma^2\\gamma}{r^2}=\\frac{\\sigma^2/n}{r^2/p}",
      "note": "Signal spread evenly. Noise variance per observation over signal variance per coefficient."
    },
    {
      "term": "Optimal risk",
      "formula": "\\Big(1-\\frac R{r^2}\\Big)\\Big(1+\\frac{\\sigma^2}R\\Big)=\\frac1\\gamma",
      "note": "Increasing in $\\gamma$: no double descent."
    },
    {
      "term": "Marginal feature rule",
      "formula": "\\frac{e_m}e\\gt\\frac\\varrho{1+\\varrho},\\quad\\varrho=\\frac RK",
      "note": "One tuned penalty for all. About $\\frac12$ when little is learned."
    },
    {
      "term": "Weak-signal rule",
      "formula": "R^2_{\\text{oos}}\\approx\\frac{\\pi^2n}{p+\\pi n}",
      "note": "$\\pi$: population $R^2$. Half of it is reached at $n=p/\\pi$."
    },
    {
      "term": "Leave-one-out",
      "formula": "y_i-x_i^T\\hat\\beta^{-i}=\\frac{y_i-\\hat y_i}{1-S_{ii}}=\\frac{[(K+n\\lambda)^{-1}y]_i}{[(K+n\\lambda)^{-1}]_{ii}}",
      "note": "$K=XX^T$. The second form also works for $\\lambda=0$, $p\\gt n$, and for kernels."
    },
    {
      "term": "Sharpe ratio at the optimal penalty",
      "formula": "SR=\\sqrt{\\nu/(1+2\\nu)}",
      "note": "$\\nu$: out-of-sample $R^2$ per period. Second-moment Sharpe ratio, Gaussian data, position = forecast."
    },
    {
      "term": "Random Fourier features",
      "formula": "\\tfrac2P\\sum_i\\cos\\big(\\gamma_k\\omega_i^T(G-G')\\big)\\to e^{-\\gamma_k^2\\|G-G'\\|^2/2}",
      "note": "$\\omega_i\\sim N(0,I)$. With fixed inputs, more features converge to one kernel method."
    }
  ],
  "flashcards": [
    {
      "q": "Why does min-norm regression have finite variance for $p\\gt n$, although $X^TX$ is singular?",
      "a": "In directions with $s_j=0$ the estimate is exactly $0$, so there is no noise in them. Only positive eigenvalues enter as $1/s_j$, and for $\\gamma\\gt1$ these stay above $(\\sqrt\\gamma-1)^2$."
    },
    {
      "q": "Where does the bias $r^2(1-\\frac1\\gamma)$ come from?",
      "a": "$\\hat\\beta$ lies in the row space of $X$, an $n$-dimensional subspace of $\\mathbf R^p$. It captures the share $n/p$ of an isotropic signal. The rest is lost."
    },
    {
      "q": "Why does the covariance of the features cancel for $\\gamma\\lt1$ but not for $\\gamma\\gt1$?",
      "a": "For $p\\lt n$, least squares is equivariant under invertible changes of the features. For $p\\gt n$ the min-norm rule depends on the coordinates in which length is measured."
    },
    {
      "q": "What is the smallest $n/p$ at which OLS beats zero, if the population $R^2$ is $\\pi$?",
      "a": "$\\frac\\gamma{1-\\gamma}\\lt\\mathrm{SNR}=\\frac\\pi{1-\\pi}$ means $\\gamma\\lt\\pi$. So $n\\gt p/\\pi$: 100 observations per feature at $\\pi=1\\%$."
    },
    {
      "q": "Why does the cross term vanish in the misspecification lemma?",
      "a": "$\\mathbb E(y_0\\mid x_0)-\\mathbb E(y_0\\mid x_0,w_0)$ has mean zero given $x_0$, and the other factor is a function of $x_0$ and the training data."
    },
    {
      "q": "Independent, unpenalised features with SNR at most 1: can interpolation beat the zero forecast in mean squared error?",
      "a": "No, whatever the speed at which signal arrives. $R-r^2\\ge-\\frac{r^2}\\gamma+\\frac{\\sigma^2}{\\gamma-1}\\gt0$ for $\\gamma\\gt1$."
    },
    {
      "q": "Why is one $\\lambda$ optimal for all eigenvalues in the isotropic model?",
      "a": "Every coordinate has the same prior variance $r^2/p$ of the signal. The derivative of each term is $\\frac{2x(r^2\\lambda-\\sigma^2\\gamma)}{(x+\\lambda)^3}$, so all change sign at $\\sigma^2\\gamma/r^2$."
    },
    {
      "q": "What does $1/v$ mean in the formulas for general covariance?",
      "a": "The effective penalty. Ridge on $n$ observations shrinks like a population ridge with penalty $1/v\\gt\\lambda$. The excess $\\frac1v-\\lambda$ comes from finite data."
    },
    {
      "q": "When does an additional signal hurt a tuned ridge?",
      "a": "When its strength is below $\\frac\\varrho{1+\\varrho}$ of the average, with $\\varrho$ the unlearned share. It raises the common penalty and the strong signals are shrunk more."
    },
    {
      "q": "Prove the leave-one-out shortcut in two lines.",
      "a": "$(A-x_ix_i^T)\\hat\\beta^{-i}=X^Ty-x_iy_i$ gives $\\hat\\beta^{-i}=\\hat\\beta-A^{-1}x_ie_i$. Multiply by $x_i^T$: $e_i=y_i-\\hat y_i+S_{ii}e_i$."
    },
    {
      "q": "What does leave-one-out estimate exactly, for independent data?",
      "a": "The expected test error of ridge trained on $n-1$ observations with the same $n\\lambda$. Its variance is a separate matter."
    },
    {
      "q": "How can the optimal penalty be zero?",
      "a": "If the signal sits on a few large eigenvalues of $\\Sigma$ and there are many small ones, the small directions act as a ridge penalty. When this implicit penalty is already large enough, more only hurts."
    },
    {
      "q": "Why can a forecast with very negative $R^2$ have a positive Sharpe ratio?",
      "a": "$SR$ does not change if the forecast is multiplied by a constant. $R^2$ punishes wrong scale."
    },
    {
      "q": "Why can the mechanism of KMZ's theorem not produce an information ratio of $0.3$ with $T=12$ and $P=12\\,000$?",
      "a": "Nagel's argument: with independent, equally strong signals ($\\Psi=I$) the best annual value is $0.18$ at $P=120$ and $0.018$ at $P=12\\,000$ for a true monthly $R^2$ of $17\\%$, and at most $0.11$ for any signal strength. KMZ claim agreement of shapes, not of levels."
    },
    {
      "q": "Why does a kernel forecast with persistent predictors look like momentum?",
      "a": "The forecast is a weighted sum of training returns, and weights follow similarity to today. Slowly moving predictors make recent months the most similar."
    }
  ],
  "projects": [
    {
      "id": "hds-ridge-p1",
      "title": "A risk-curve laboratory",
      "level": "core",
      "hours": "6–9",
      "goal": "Build a small tool that takes the spectrum of the features, the position of the signal, the noise, n, p and the penalty, and returns the predicted bias, variance and test error of ridge and min-norm regression. Check every prediction by simulation, then use the tool to find when more features help. An AI assistant can write the code. You write down the expected shape of each curve before you plot it and explain every surprise.",
      "data": "None. Everything is simulated.",
      "steps": [
        "Implement the conditional risk formula for a given X, and check it against the average over 2000 noise draws for one design.",
        "Isotropic features, r² = 5, σ² = 1, n = 200: plot limit, exact Gaussian mean and simulation for γ from 0.25 to 10. Add p = n and look at median, mean and maximum over 400 runs or more.",
        "Solve the fixed-point equation for v for a general list of eigenvalues and penalty. Compute the test error with the one-line formula.",
        "Test it with eigenvalues 1 and 4 in equal numbers, γ = 2, n = 200, unit signal and noise, once with the signal on the small eigenvalues and once on the large ones, for λ = 0 and 0.5.",
        "Latent factor model with 20 factors, n = 400, noise 0.5: curve of the risk against p, with and without the best penalty.",
        "Missing signal with 1 − κ = (1 + γ)^(−a): reproduce the table of minima for a = 1, 2, 5, and add the optimal ridge.",
        "Half a page: you are shown a curve of test error against p that falls far beyond n. Which two plots of the data would tell you the mechanism?"
      ],
      "deliverables": [
        "The tool with tests.",
        "Four figures: isotropic, two eigenvalues, latent factors, missing signal, each with theory and simulation.",
        "The half page."
      ],
      "acceptance": [
        "Isotropic means over 400 runs are within three standard errors of the exact mean: 1.01, 3.50 and 4.25 at γ = 0.5, 2, 5.",
        "At p = n = 200 the report uses the median of the variance (about 800; sets of 400 runs gave 650 to 870) and explains why the mean over runs is not stable.",
        "Two eigenvalues: v = 0.50 and 0.34 for λ = 0 and 0.5. Predicted risks R of 2.25 and 2.25 at λ = 0, 1.58 and 1.85 at λ = 0.5 (signal on the small, on the large eigenvalues). Simulation within 3%.",
        "Latent model, risk R without penalty: 0.29, 0.10, 0.043 at γ = 2, 4, 10. With the best penalty: 0.040, 0.033, 0.026.",
        "Missing signal: minima 4.62 at γ = 5.3 (a = 1), 4.09 at 2.8 (a = 2), 2.22 at 0.41 (a = 5).",
        "The half page names the eigenvalue spectrum of the features, and a regression on the leading components."
      ],
      "extensions": [
        "Replace the errors by errors that share a common shock in blocks of 20 rows. Which formula changes, and how would you define an effective n?",
        "Heavy-tailed features (t with 3 degrees of freedom): which of the predictions fail first?"
      ]
    },
    {
      "id": "hds-ridge-p2",
      "title": "Choosing the penalty when almost nothing can be learned",
      "level": "stretch",
      "hours": "7–10",
      "goal": "Find out how to set a ridge penalty for return forecasts. Compare cross-validation, a prior guess, and the forecast zero, as functions of the true R². Then test the marginal feature rule and the use of separate penalties per signal family.",
      "data": "None for the core. Optional: a public panel of firm characteristics and returns that you already use.",
      "steps": [
        "Write ridge through the eigenvalues, with leave-one-out and generalised cross-validation from one decomposition. Check both shortcuts against brute-force refits, including λ = 0 with p > n.",
        "Simulate n = 600, p = 60 with population R² of 1%, 2%, 5%, 20%. Compare the risk of: zero, OLS, ridge at the ideal penalty, ridge with λ from cross-validation (grid from 0.05 to 500), ridge with a prior guess of R² that is wrong by a factor of 3 in either direction.",
        "Compare cross-validation with the wrong prior guesses at each R². Record how often it picks the edge of the grid.",
        "Pool the choice of λ over 50 assets that share the same R² but have different coefficients. How much of the loss disappears?",
        "Marginal feature rule: n = 300, 300 features with total signal 0.3 and noise 1. Add 150 features of relative strength 0.1, 0.3, 0.5, 0.7, with one re-tuned penalty and with two penalties.",
        "One page of advice for a desk that combines 100 signals monthly."
      ],
      "deliverables": [
        "Tested code.",
        "Table: risk by method and by true R².",
        "Figure: gain from the additional family against its relative strength, theory and simulation, one and two penalties.",
        "The page of advice."
      ],
      "acceptance": [
        "Shortcut and brute force agree to 1e-10.",
        "R² of 1% (total variance 1): zero has risk 0.0100, the ideal ridge about 0.0091, cross-validation about 0.0107, OLS about 0.110 (leave-one-out on a grid of 40 values). In two check runs with 400 samples, 33% and 37% of the cross-validated penalties were at the top of the grid, and cross-validation was worse than zero in 30% of the samples.",
        "One penalty: gains in explained variance of about −0.013, −0.005, +0.004, +0.014 for relative strengths 0.1, 0.3, 0.5, 0.7 (tolerance 0.001 with 300 samples). The predicted threshold is 0.45.",
        "With two ideal penalties the gains were 0.001, 0.003, 0.008 and 0.015 in a check run. The report explains why they cannot be negative on average.",
        "At an R² of 1%, 2%, 5%, 20% a guess three times too small has risk 0.0094, 0.018, 0.039, 0.084, a guess three times too large 0.011, 0.022, 0.046, 0.076, cross-validation 0.011, 0.019, 0.036, 0.062 (tolerance 10%). Conclusion to defend: at 1% a guess that is too small beats cross-validation, at 2% they are level, from 5% on cross-validation wins.",
        "The advice states what must be assumed about the R², and what happens if the guess is wrong."
      ],
      "extensions": [
        "Autocorrelated errors: how far does cross-validation move towards too small penalties, and does purging repair it?",
        "Signals that decay in strength along a list: derive the best cut-off with the marginal rule and test it."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The linear theory of this module is settled for independent rows and features whose covariance is not extreme. Open questions concern its use: what happens when the data are dependent and non-stationary, whether results for random features say anything about financial forecasts, and how to separate learning from a well-chosen prior. The debate on the virtue of complexity is still moving.",
    "threads": [
      {
        "title": "When is interpolation harmless?",
        "why": "Fitting the noise is benign if the covariance has many small directions that absorb it without affecting the forecast. The conditions are now known in terms of effective ranks of the tail of the spectrum.",
        "refs": [
          {
            "label": "Bartlett, Long, Lugosi & Tsigler (2019) — Benign Overfitting in Linear Regression",
            "url": "https://arxiv.org/abs/1906.11300"
          },
          {
            "label": "Tsigler & Bartlett (2020) — Benign overfitting in ridge regression",
            "url": "https://arxiv.org/abs/2009.14286"
          }
        ]
      },
      {
        "title": "Zero and negative penalties",
        "why": "If the signal lies on the leading components, the implicit penalty can be too strong, and the best explicit one is zero or negative. Which condition describes a library of stock signals is an empirical question.",
        "refs": [
          {
            "label": "Kobak, Lomond & Sanchez (2018) — optimal ridge penalty can be zero or negative",
            "url": "https://arxiv.org/abs/1805.10939"
          },
          {
            "label": "Wu & Xu (2020) — On the Optimal Weighted ℓ2 Regularization in Overparameterized Linear Regression",
            "url": "https://arxiv.org/abs/2006.05800"
          },
          {
            "label": "Dobriban & Wager (2015) — High-Dimensional Asymptotics of Prediction: Ridge Regression and Classification",
            "url": "https://arxiv.org/abs/1507.03003"
          }
        ]
      },
      {
        "title": "Random features and neural networks",
        "why": "The step from linear regression to nonlinear random features can be made exactly when the input dimension grows with the sample. Finance has few inputs, so results for a fixed number of inputs are needed.",
        "refs": [
          {
            "label": "Mei & Montanari (2019) — The generalization error of random features regression",
            "url": "https://arxiv.org/abs/1908.05355"
          },
          {
            "label": "Belkin, Hsu, Ma & Mandal (2018) — Reconciling modern machine learning practice and the bias-variance trade-off",
            "url": "https://arxiv.org/abs/1812.11118"
          }
        ]
      },
      {
        "title": "Complexity in finance after the first round",
        "why": "The positions of the original debate are collected in the module on backtest overfitting. Newer work asks about portfolio weights, sparsity within large feature sets, and the trade-off between long samples and changing relations.",
        "refs": [
          {
            "label": "Lu, Yang & Zhang (2024) — Double Descent in Portfolio Optimization",
            "url": "https://arxiv.org/abs/2411.18830"
          },
          {
            "label": "Afsharhajari & Li (2026) — The Virtue of Sparsity in Complexity",
            "url": "https://arxiv.org/abs/2604.17166"
          },
          {
            "label": "Capponi et al. (2025) — The Nonstationarity-Complexity Tradeoff in Return Prediction",
            "url": "https://arxiv.org/abs/2512.23596"
          },
          {
            "label": "Laguerre (2026) — Is sophistication a panacea?",
            "url": "https://arxiv.org/abs/2610.27255"
          },
          {
            "label": "On this site: the debate question and frontier of the overfitting module",
            "url": "#/m/fml-backtest-overfitting"
          }
        ]
      }
    ],
    "openQuestions": [
      "Rows that share common shocks: the theory needs independent rows, a stock panel has a few hundred effective months. What replaces n in the formula for v when the errors have a factor structure?",
      "Persistent predictors: is there a version of the ridge risk formula for features that are nearly unit-root processes, and does it predict when a kernel method turns into momentum?",
      "How can a marginal feature rule be estimated, when the strength of a single signal is smaller than its standard error?",
      "The capacity side: more signals often mean lower turnover through averaging. What is the best number of signals after costs, when the statistical optimum is flat?"
    ],
    "brainstorm": [
      "Compute 1/v for the signal matrix of your own model each month. It is the effective penalty. Does it drift when the universe or the correlation of signals changes, although λ is fixed?",
      "Weights on training observations as a standard diagnostic: for every machine learning signal, project its implied weights on date, sector and size similarity and report the share that a simple rule explains.",
      "Give each signal family its own penalty from a prior on its information ratio, and test whether adding weak families stops hurting.",
      "Use the product of training error and cross-validated error of a tuned ridge as an estimate of the noise variance (see the problem on this), and compare it with realised idiosyncratic variance across stocks."
    ]
  }
});
