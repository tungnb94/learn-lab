LAB.module("hds", {
  "id": "hds-pca",
  "order": 3,
  "title": "PCA, spikes and factor models",
  "summary": "When can the eigenvectors of a sample covariance matrix be trusted? First with few variables (Weyl, Davis-Kahan), then with p/n fixed: the Marchenko-Pastur law of pure noise, the threshold a factor must pass to be seen, and three ways to count factors. One fact runs through all four lessons: an eigenvalue can be read off long before its eigenvector is any good.",
  "sources": [
    {
      "label": "Vershynin (2026) — High-Dimensional Probability, 2nd ed. (HDP), §4.1.6, 6.2",
      "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf"
    },
    {
      "label": "Rigollet & Hütter — High-Dimensional Statistics, lecture notes (RH), §5.4",
      "url": "https://arxiv.org/abs/2310.19244"
    },
    {
      "label": "Livan, Novaes & Vivo (2018) — Introduction to Random Matrices (LNV), ch. 8, 14",
      "url": "https://arxiv.org/abs/1712.07903"
    },
    {
      "label": "Bun, Bouchaud & Potters (2017) — Cleaning large correlation matrices (BBP), §3.2–3.3, 4.1, 7.3, App. C.2",
      "url": "https://arxiv.org/abs/1610.08104"
    },
    {
      "label": "Johnstone & Yang (2018) — Notes on asymptotics of sample eigenstructure for spiked covariance models",
      "url": "https://arxiv.org/abs/1810.10427"
    },
    {
      "label": "Bai & Ng (2002) — Determining the Number of Factors in Approximate Factor Models",
      "url": "http://www.columbia.edu/~sn2294/pub/ecta02.pdf"
    },
    {
      "label": "Onatski (2005) — Determining the number of factors from the empirical distribution of eigenvalues, working paper",
      "url": "https://academiccommons.columbia.edu/doi/10.7916/D8RX9Q99"
    },
    {
      "label": "Fan, Guo & Zheng (2019) — Estimating Number of Factors by Adjusted Eigenvalues Thresholding",
      "url": "https://arxiv.org/abs/1909.10710"
    }
  ],
  "lessons": [
    {
      "id": "hds-pca-1",
      "title": "Perturbation: Weyl and Davis-Kahan, PCA when p/n is small",
      "minutes": 80,
      "links": [
        {
          "label": "HDP §4.1.6, Exercises 4.14–4.15",
          "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf"
        },
        {
          "label": "RH §5.4",
          "url": "https://arxiv.org/abs/2310.19244"
        },
        {
          "label": "Yu, Wang & Samworth — a useful variant of the Davis-Kahan theorem",
          "url": "https://arxiv.org/abs/1405.0680"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>Which gap the bound uses: that of $\\Sigma$, of $\\hat\\Sigma$, or a mixture. Only the first is known to be non-random.</li><li>The two proofs of Davis-Kahan. One is about invariant subspaces, the other about maximisers. Learn the second by heart: curvature, optimality, size of $uu^T-vv^T$.</li><li>Where independence and light tails are used in the PCA corollary. It is one single place.</li></ul><h3>Predict before you read</h3><ol><li>Two factors have population variances 8.0 and 7.6 over unit noise, $p=50$, $n=1000$. How well will the first sample eigenvector match the first factor? And the plane of the first two?</li><li>Make the factor ten times stronger at fixed $p/n$. Should the error in its direction go to zero or stay near $\\sqrt{p/n}$? What does Davis-Kahan say?</li><li>All stocks have beta 1 but very different idiosyncratic volatilities. Is the first eigenvector of the <em>true</em> covariance the vector of betas?</li></ol><h3>Leave with</h3><p>A proof of Davis-Kahan for the top eigenvector that you can write on one page, the one-factor corollary with $\\frac{1+\\ell}{\\ell}\\sqrt{p/n}$, and the habit of comparing subspaces and not single eigenvectors.</p><h3>Equity-QR angle</h3><p>Principal components of a refitted risk model swap and rotate from month to month. This lesson says when that is harmless mixing inside a stable space and when it is a loss of information.</p>"
    },
    {
      "id": "hds-pca-2",
      "title": "The Stieltjes transform and Marchenko-Pastur",
      "minutes": 110,
      "links": [
        {
          "label": "LNV §8.1–8.3, 14.1–14.2",
          "url": "https://arxiv.org/abs/1712.07903"
        },
        {
          "label": "BBP §3.2, App. C.2",
          "url": "https://arxiv.org/abs/1610.08104"
        },
        {
          "label": "HMRT (for the conversion table)",
          "url": "https://arxiv.org/abs/1903.08560"
        },
        {
          "label": "On this site: the Marchenko-Pastur law as a benchmark",
          "url": "#/m/fml-portfolio-ml/learn/0"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The convention: $g(z)=\\frac1p\\operatorname{tr}(z-\\hat\\Sigma)^{-1}$ with $z$ below the real axis. HMRT use the opposite sign, LNV another scale, and the portfolio lesson of this site the inverse ratio.</li><li>The step $\\frac1nc^TR_-c\\approx\\frac1n\\operatorname{tr}R$. It is the only place where randomness disappears, and it needs $c$ independent of $R_-$.</li><li>The companion transform $\\underline g$. It looks like bookkeeping here and carries the whole next lesson.</li></ul><h3>Predict before you read</h3><ol><li>All 250 stocks are uncorrelated with variance 1, and you have 1000 days. Guess the smallest and largest eigenvalue of the sample covariance.</li><li>Now returns are $t$-distributed. Does the largest eigenvalue change much if each stock has its own shocks? And if one volatility shock per day hits all stocks?</li><li>What is the average of $1/\\lambda_j$ over the sample eigenvalues, when every true eigenvalue is 1?</li></ol><h3>Leave with</h3><p>The derivation of $g=1/(z-1+\\gamma-\\gamma zg)$ in five steps, the edges $(1\\pm\\sqrt\\gamma)^2$ without looking, and the inverse map $z=1/\\underline g+\\gamma\\int\\frac{\\tau H(d\\tau)}{1-\\tau\\underline g}$.</p><h3>Equity-QR angle</h3><p>The edge $(1+\\sqrt\\gamma)^2$ is the most quoted number of random matrix theory in finance. It assumes independence over time. A common volatility factor, with zero correlation between stocks, moves the largest eigenvalue from 2.2 to 9.7 in the example of the lesson.</p>"
    },
    {
      "id": "hds-pca-3",
      "title": "The spiked model and the BBP transition",
      "minutes": 95,
      "links": [
        {
          "label": "BBP §3.3, 4.1",
          "url": "https://arxiv.org/abs/1610.08104"
        },
        {
          "label": "Johnstone & Yang — notes on spiked models",
          "url": "https://arxiv.org/abs/1810.10427"
        },
        {
          "label": "Baik, Ben Arous & Péché — the original transition (complex case)",
          "url": "https://arxiv.org/abs/math/0403022"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The exact equation $f_n(\\lambda_1)=\\frac1{1+\\ell}$. Everything else is taking its limit.</li><li>Three variances of the first principal portfolio: in the sample, of the true factor, and the true variance of the portfolio you found.</li><li>The overlap as a residue, and why it is exactly zero below the threshold and not just small.</li></ul><h3>Predict before you read</h3><ol><li>With $p/n=\\frac14$ and a factor of strength $\\ell=1$ (true eigenvalue 2), what sample eigenvalue do you expect, and what angle between the sample eigenvector and the factor?</li><li>A theme affects 5 stocks in a universe of 500, and you have one year of daily data. Will it show? What if you restrict the universe to 50 stocks that contain the 5?</li><li>How strong must a market-wide factor be, per stock, to be visible with 500 stocks and five years of days?</li></ol><h3>Leave with</h3><p>Location $(1+\\ell)(1+\\gamma/\\ell)$, overlap $\\frac{1-\\gamma/\\ell^2}{1+\\gamma/\\ell}$, threshold $\\ell=\\sqrt{p/n}$, and the ability to derive all three from the function $\\underline g$.</p><h3>Equity-QR angle</h3><p>The first eigenvalue of a sample overstates the risk of the portfolio it belongs to, by an amount you can compute. And adding unrelated stocks to a universe can make a sector factor disappear.</p>"
    },
    {
      "id": "hds-pca-4",
      "title": "How many factors",
      "minutes": 85,
      "links": [
        {
          "label": "Bai & Ng (2002)",
          "url": "http://www.columbia.edu/~sn2294/pub/ecta02.pdf"
        },
        {
          "label": "Onatski (2005), working paper",
          "url": "https://academiccommons.columbia.edu/doi/10.7916/D8RX9Q99"
        },
        {
          "label": "Onatski (2010), abstract page",
          "url": "https://doi.org/10.1162/REST_a_00043"
        },
        {
          "label": "Ahn & Horenstein (2013), abstract page",
          "url": "https://doi.org/10.3982/ECTA8968"
        },
        {
          "label": "Fan, Guo & Zheng — adjusted eigenvalue thresholding",
          "url": "https://arxiv.org/abs/1909.10710"
        },
        {
          "label": "BBP §7.3",
          "url": "https://arxiv.org/abs/1610.08104"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The assumption on factor strength behind each method: $\\ell\\sim p$, $\\ell\\to\\infty$, or $\\ell$ fixed.</li><li>The rewriting of the Bai-Ng criterion as a threshold on eigenvalues. After it the method has no mystery left.</li><li>Which failure is caused by the factors (dominant market, weak factor) and which by the noise (sectors, common volatility).</li></ul><h3>Predict before you read</h3><ol><li>The market is thirty times stronger than the next factor. Which of the three estimators will miss the next one, and why?</li><li>With 500 stocks and 1250 days, how much above $\\sqrt{p/n}=0.63$ must $\\ell$ be before Bai-Ng counts the factor?</li><li>For daily returns of 49 industry portfolios, one year at a time, guess the average answer of each method.</li></ol><h3>Leave with</h3><p>One table in your head: threshold with a logarithm (Bai-Ng), end of the cluster (Onatski), largest ratio (Ahn-Horenstein), each with its assumption and its typical failure.</p><h3>Equity-QR angle</h3><p>On 49 industry portfolios the methods answer between 1 and 24. The disagreement is informative: it separates a dominant market, a few styles, and correlated residuals.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Weyl",
      "formula": "|\\lambda_k(A)-\\lambda_k(B)|\\le\\|A-B\\|",
      "note": "No gap needed. The same for singular values."
    },
    {
      "term": "Davis-Kahan",
      "formula": "\\sin\\angle(u_k,v_k)\\le\\frac{2\\|A-B\\|}{\\min_{i\\ne k}|\\lambda_k(A)-\\lambda_i(A)|}",
      "note": "For the top r eigenvectors together, use only the gap between r and r+1."
    },
    {
      "term": "PCA, one factor, p/n small",
      "formula": "\\sin\\angle(\\hat v,v)\\lesssim\\frac{1+\\ell}{\\ell}\\sqrt{\\frac pn}",
      "note": "Sub-Gaussian data. ℓ is the factor variance over the noise variance. A worst-case bound: the true order is √(γ/ℓ)."
    },
    {
      "term": "Factor strength",
      "formula": "\\ell=\\frac{\\sigma_f^2\\|\\beta\\|^2}{\\sigma^2}",
      "note": "Of order p for a pervasive factor, of order m for a group of m stocks."
    },
    {
      "term": "Convention for the transform",
      "formula": "g(z)=\\tfrac1p\\operatorname{tr}(z-\\hat\\Sigma)^{-1},\\quad\\rho(x)=\\tfrac1\\pi\\operatorname{Im}g(x-i0),\\quad\\gamma=p/n",
      "note": "HMRT: m(z) = −g(z). BBP: the same g, with q = γ."
    },
    {
      "term": "Companion transform",
      "formula": "\\underline g(z)=\\gamma g(z)+\\frac{1-\\gamma}z",
      "note": "The transform of the n×n matrix XXᵀ/n."
    },
    {
      "term": "MP equation, Σ = I",
      "formula": "\\gamma z g^2-(z+\\gamma-1)g+1=0",
      "note": "From the Schur complement and one concentration step."
    },
    {
      "term": "MP density",
      "formula": "\\rho_\\gamma(x)=\\frac{\\sqrt{(\\lambda_+-x)(x-\\lambda_-)}}{2\\pi\\gamma x},\\quad\\lambda_\\pm=(1\\pm\\sqrt\\gamma)^2",
      "note": "Plus an atom 1 − 1/γ at zero if γ exceeds 1. For γ = 1/4: 0.25 to 2.25."
    },
    {
      "term": "Inverse moments (γ below 1)",
      "formula": "\\int\\frac{\\rho_\\gamma}x=\\frac1{1-\\gamma},\\qquad\\int\\frac{\\rho_\\gamma}{x^2}=\\frac1{(1-\\gamma)^3}",
      "note": "How much too large the inverse sample covariance is on average."
    },
    {
      "term": "General Σ, inverse map",
      "formula": "z=\\frac1{\\underline g}+\\gamma\\int\\frac{\\tau\\,H(d\\tau)}{1-\\tau\\underline g}",
      "note": "H is the distribution of the true eigenvalues. Edges are its critical points."
    },
    {
      "term": "Threshold (BBP)",
      "formula": "\\ell\\gt\\sqrt\\gamma=\\sqrt{p/n}",
      "note": "Group of m stocks with signal-to-noise s: visible iff ms exceeds √(p/n)."
    },
    {
      "term": "Outlier location",
      "formula": "\\lambda_1\\to(1+\\ell)\\Big(1+\\frac\\gamma\\ell\\Big)",
      "note": "True value 1 + ℓ. The excess tends to γ for strong factors."
    },
    {
      "term": "Overlap",
      "formula": "(\\hat v^Tv)^2\\to\\frac{1-\\gamma/\\ell^2}{1+\\gamma/\\ell}",
      "note": "Zero below the threshold. 1 − overlap ≈ γ/ℓ for large ℓ."
    },
    {
      "term": "Debiased strength",
      "formula": "\\hat\\ell=\\tfrac12\\Big[\\lambda_1-1-\\gamma+\\sqrt{(\\lambda_1-1-\\gamma)^2-4\\gamma}\\Big]",
      "note": "Noise variance 1. Only for λ₁ above the edge."
    },
    {
      "term": "Tracy-Widom scale",
      "formula": "\\lambda_1\\approx\\lambda_++\\sqrt\\gamma\\,\\lambda_+^{2/3}p^{-2/3}s",
      "note": "s = 0.98 at 95%, 2.02 at 99%."
    },
    {
      "term": "Bai-Ng as a threshold",
      "formula": "\\hat r=\\#\\{k:\\lambda_k\\gt\\hat\\sigma^2(1+\\gamma)\\ln\\tfrac{np}{n+p}\\}",
      "note": "PC with the first penalty. Compare with the edge σ²(1+√γ)²."
    },
    {
      "term": "Edge difference and eigenvalue ratio",
      "formula": "\\max\\{k:\\lambda_k-\\lambda_{k+1}\\ge\\delta\\},\\qquad\\arg\\max_k\\lambda_k/\\lambda_{k+1}",
      "note": "Onatski needs ℓ → ∞ only. Ahn-Horenstein need strong factors of comparable size."
    }
  ],
  "flashcards": [
    {
      "q": "Why do eigenvectors need a gap condition and eigenvalues not?",
      "a": "Eigenvalues are values of a min-max problem, and those move by at most $\\|A-B\\|$. Eigenvectors are its solutions. If two values are nearly equal, a tiny change of the matrix can exchange or mix the solutions."
    },
    {
      "q": "The three steps of the variational proof of Davis-Kahan?",
      "a": "Curvature: $u^TAu-v^TAv\\ge\\delta\\sin^2\\varphi$. Optimality of $v$ for $B$: the same difference is at most $\\langle A-B,uu^T-vv^T\\rangle$. Size: $uu^T-vv^T$ has eigenvalues $\\pm\\sin\\varphi$, so this is at most $2\\|A-B\\|\\sin\\varphi$."
    },
    {
      "q": "Two adjacent eigenvalues inside the top r are nearly equal. What is still stable?",
      "a": "The span of the top $r$ eigenvectors. Its error is governed by the gap $\\lambda_r-\\lambda_{r+1}$ only."
    },
    {
      "q": "Why is the Davis-Kahan corollary loose for a strong factor?",
      "a": "Two reasons. The bound on $\\|\\hat\\Sigma-\\Sigma\\|$ is a worst case, as if all $p$ directions had the variance of the factor, so the corollary stays near $\\sqrt{p/n}$. And once $\\ell$ exceeds about $p/2$, most of the realised $\\|\\hat\\Sigma-\\Sigma\\|$ is the error in the factor's own variance, which rotates nothing. The true error is of order $\\sqrt{\\gamma/\\ell}$."
    },
    {
      "q": "How do you read the density off the transform, in our convention?",
      "a": "$\\rho(x)=\\frac1\\pi\\lim_{\\eta\\downarrow0}\\operatorname{Im}g(x-i\\eta)$. For $\\eta\\gt0$ it is the density smoothed with a Cauchy kernel of width $\\eta$."
    },
    {
      "q": "What is the one concentration step in the Marchenko-Pastur proof?",
      "a": "$\\frac1nc^TR_-c\\approx\\frac1n\\operatorname{tr}R_-$, for a column $c$ independent of the resolvent $R_-$ of the other columns. The variance is $O(1/n)$ if fourth moments are bounded."
    },
    {
      "q": "Edges of the Marchenko-Pastur law for 250 stocks and 1000 days?",
      "a": "$\\gamma=\\frac14$: $(1-\\frac12)^2=0.25$ and $(1+\\frac12)^2=2.25$."
    },
    {
      "q": "Every true eigenvalue is 1. What is the average of 1/λ over the sample eigenvalues?",
      "a": "$\\frac1{1-\\gamma}$ for $\\gamma\\lt1$. It explodes as $p\\to n$."
    },
    {
      "q": "How do you find the edges for a general Σ without solving for the density?",
      "a": "Minimise or maximise the inverse map $z(\\underline g)=\\frac1{\\underline g}+\\gamma\\int\\frac{\\tau H(d\\tau)}{1-\\tau\\underline g}$ on the real axis. Critical values are edges."
    },
    {
      "q": "Which violation creates many eigenvalues above the MP edge without any correlation between stocks: fat tails per stock, or a common volatility?",
      "a": "Common volatility. Fat tails that are independent across stocks and days have almost no effect after standardising."
    },
    {
      "q": "Why is there a threshold for a spike at all?",
      "a": "The outlier solves $\\underline g(\\lambda)=\\frac1{1+\\ell}$. Outside the noise band $\\underline g$ never exceeds $\\frac1{1+\\sqrt\\gamma}$, so there is no solution when $\\ell\\le\\sqrt\\gamma$."
    },
    {
      "q": "Name the three variances for $\\ell=1$, $\\gamma=\\frac14$.",
      "a": "Sample eigenvalue $2.5$. True variance of the factor direction $2$. True variance of the direction found $1+0.6=1.6$."
    },
    {
      "q": "How does the threshold treat a pervasive and a local factor differently?",
      "a": "With signal-to-noise $s$ per stock, a pervasive factor needs $s\\gt1/\\sqrt{np}$, a factor on $m$ stocks needs $s\\gt\\frac1m\\sqrt{p/n}$. More stocks help the first and hurt the second."
    },
    {
      "q": "The Bai-Ng PC criterion in one sentence?",
      "a": "Count the eigenvalues above $p\\,\\pi(n,p)\\,\\hat\\sigma^2$. The penalty must vanish, so that strong factors pass, and exceed $1/\\min(n,p)$ in order, so that noise does not."
    },
    {
      "q": "When does the eigenvalue ratio stop at one factor although there are more?",
      "a": "When the market dominates: $\\lambda_1/\\lambda_2$ is larger than the ratio at the true $r$. Remove the market first and count in the residuals."
    },
    {
      "q": "What does Onatski's estimator look for?",
      "a": "The place where the eigenvalues stop clustering. Noise eigenvalues with fixed rank converge to one edge, so their differences vanish. The differences at factors stay large."
    }
  ],
  "projects": [
    {
      "id": "hds-pca-p1",
      "title": "A laboratory for noise and spikes",
      "level": "core",
      "hours": "6–9",
      "goal": "Build a small tool that takes p, n, a noise spectrum and spike strengths, and returns the predicted band, outliers, overlaps and Tracy-Widom critical values. Check every prediction by simulation. Then break the assumptions one at a time and learn to recognise each failure from the histogram of eigenvalues. An AI assistant can write the code. You write down each prediction first and explain each miss.",
      "data": "None. Everything is simulated.",
      "steps": [
        "Implement the MP transform with the product of two principal square roots. Compare it with numerical integration of the density at three complex points, for γ = 0.25, 0.5 and 2 (do not forget the atom).",
        "Implement the inverse map for a general noise spectrum given as a list of variances, and find the upper edge by minimising it. Add outlier location and overlap through θ(μ).",
        "Compute the Tracy-Widom distribution F₁ by solving the Painlevé II equation from the right, starting from the Airy function.",
        "Simulate γ = 0.25 with p = 200 and 200 repetitions for ℓ = 0.25, 0.5, 0.75, 1, 2, 5. Tabulate mean top eigenvalue and overlap next to the predictions.",
        "Repeat with half of the noise variances 1 and half 3 (p = 400, n = 1000) and a spike μ = 12, 8, 5, 4, with 100 repetitions each.",
        "Failure gallery with zero correlation, p = 250, n = 1000, columns standardised: independent t₄, one t₄ volatility shock per day, common persistent volatility, AR(1) with 0.3, overlapping 5-day sums. Predict before each run whether the top eigenvalue stays below 2.25.",
        "Write half a page: given only a histogram of eigenvalues, how would you tell a weak factor from common volatility? Test your rule on two unlabelled samples."
      ],
      "deliverables": [
        "The tool with tests.",
        "Table: predicted and simulated outliers and overlaps, for equal and unequal noise.",
        "The failure gallery, with histogram and MP density for each case.",
        "The half page."
      ],
      "acceptance": [
        "Transform and numerical integral agree to 1e-8. The density for γ = 2 integrates to 0.5.",
        "F₁ quantiles at 50, 90, 95 and 99%: −1.27, 0.45, 0.98, 2.02. Mean −1.207.",
        "For ℓ = 1 the mean top eigenvalue is within 0.03 of 2.50 and the mean overlap within 0.02 of 0.60. For ℓ = 0.25 the overlap is below 0.05.",
        "Unequal noise: the upper edge is 6.54 and the spike must exceed 4.35. For μ = 8 the prediction is 9.19 with overlap 0.80, and the simulated means are within 0.1 and 0.03 of these.",
        "Gallery: independent t₄ gives a top eigenvalue of about 2.22 with almost none above 2.25. The daily t₄ shock gives a mean near 10 that varies widely between runs, with about 18 eigenvalues above the edge. Overlapping sums give about 3.8 with about 32 above the edge.",
        "The note names an eigenvector-based or time-based check. The histogram alone is not accepted as evidence."
      ],
      "extensions": [
        "Estimate the overlap without knowing the factor, from two halves of the sample (see the problem on split samples).",
        "Replace the sample covariance by a robust estimator that divides each day by its cross-sectional volatility, and repeat the gallery."
      ]
    },
    {
      "id": "hds-pca-p2",
      "title": "How many factors do 49 industries have?",
      "level": "stretch",
      "hours": "7–11",
      "goal": "Run all estimators of the last lesson on real daily returns, year by year, and explain their disagreement. The outcome is not a number. It is a statement of the form: the market, about so many style-like components that survive a volatility adjustment, and a remainder that depends on the method.",
      "data": "Ken French Data Library, 49 Industry Portfolios [Daily], value-weighted (free). Calendar years 2000 to 2025, 49 series without missing values. Check for the codes −99.99 and −999.",
      "steps": [
        "Standardise returns within each calendar year. Compute the eigenvalues of the 26 correlation matrices.",
        "Implement PC and IC of Bai and Ng (penalties π₁ and π₂), Onatski's 2005 edge rule and 2010 difference rule, ER, GR and the sequential MP rule. Use k_max = 8. Test them first on the simulated cases A to F of the lesson.",
        "Report the average estimate per method. Vary k_max over 5, 8, 12, 15 and explain which methods react.",
        "Two empirical nulls: (a) permute each column over time, (b) flip the sign of every entry at random. State which features of the data each one keeps. Compare the largest eigenvalue under both with the MP edge.",
        "Remove the equal-weighted market by regression within each year, standardise the residuals, and repeat. Then also divide each day by its cross-sectional root mean square.",
        "Stability: for consecutive years compute the sine of the angle between the k-th components and the largest principal angle between the spaces of the first k.",
        "Decide how many components you would keep in a risk model for these portfolios, and defend the choice with a forecast test on the following year."
      ],
      "deliverables": [
        "Tested library of estimators.",
        "Table: average estimate per method, for raw returns, market residuals and volatility-adjusted residuals.",
        "Plot of eigenvalues with the three benchmarks (MP edge, permuted, sign-flipped) for 2008, 2017 and 2020.",
        "One page with the decision and the forecast test."
      ],
      "acceptance": [
        "Averages over 2000–2025 with k_max = 8, each within 0.2: PC π₁ 5.2, IC π₁ 3.2, IC π₂ 2.9, 2005 rule 2.8, ED 2.4, ER 1.0, GR 1.0. The sequential MP rule gives about 24 (check run with the October 2026 data file).",
        "PC moves from about 3.7 to 10.0 as k_max goes from 5 to 15. IC does not change.",
        "MP edge about 2.08, mean largest eigenvalue of permuted data 1.98, of sign-flipped data 3.4 (above 5 in 2020). The note explains the difference by common volatility.",
        "Market residuals: IC π₁ falls to about 2.0, and to about 1.4 after the volatility adjustment.",
        "Median sine between consecutive years: first component 0.12, second 0.58, third 0.82.",
        "The forecast test is out of sample and compares at least three values of k."
      ],
      "extensions": [
        "Repeat with the 100 size and book-to-market portfolios of the same library, and predict first which estimators will change most.",
        "Use weekly non-overlapping returns over rolling five-year windows. Separate the effect of γ from that of volatility clustering."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The spiked model is well understood when noise is independent and light-tailed and the number of strong factors is fixed. Current work relaxes these conditions one at a time: factors that are neither strong nor weak, heavy tails and common volatility, short panels, and the question what to do with a component once it has been detected.",
    "threads": [
      {
        "title": "Factors between strong and weak",
        "why": "Real loadings are neither of order one for all stocks nor confined to a few. Theory now covers loadings that grow like a power of p, and local factors that load on part of the cross-section. The practical question is which of these a risk model should contain.",
        "refs": [
          {
            "label": "Bai & Ng (2021) — Approximate Factor Models with Weaker Loadings",
            "url": "https://arxiv.org/abs/2109.03773"
          },
          {
            "label": "Freyaldenhoven (2017) — A Generalized Factor Model with Local Factors",
            "url": "https://ideas.repec.org/jmp/2017/pfr361.pdf"
          },
          {
            "label": "Onatski (2013) — Squared estimation error in misspecified factor models",
            "url": "https://aeaweb.org/conference/2014/retrieve.php?pdfid=1266"
          }
        ]
      },
      {
        "title": "Heavy tails and spurious factors",
        "why": "A single extreme day can create an eigenvalue that looks like a factor. Recent work separates the two by how the eigenvalue reacts when observations are reweighted.",
        "refs": [
          {
            "label": "Hu, Xie, Zhang & Zhou (2025) — The Spurious Factor Dilemma",
            "url": "https://arxiv.org/abs/2506.05116"
          },
          {
            "label": "Cai, Han & Pan (2017) — Limiting laws for divergent spiked eigenvalues and largest non-spiked eigenvalue of sample covariance matrices",
            "url": "https://arxiv.org/abs/1711.00217"
          }
        ]
      },
      {
        "title": "Detection near the threshold",
        "why": "A factor just above the threshold has a detectable eigenvalue and a useless eigenvector. Methods that also look at the shape of the eigenvector, or remove strong factors before looking for weak ones, try to sharpen the decision.",
        "refs": [
          {
            "label": "García-Medina (2026) — Iterative detection of global factors near the BBP phase transition",
            "url": "https://arxiv.org/abs/2607.06908"
          },
          {
            "label": "Dobriban & Owen (2019) — Deterministic parallel analysis",
            "url": "https://arxiv.org/abs/1711.04155"
          },
          {
            "label": "Onatski, Moreira & Hallin (2013) — Asymptotic power of sphericity tests",
            "url": "https://arxiv.org/abs/1306.4867"
          }
        ]
      },
      {
        "title": "From counting to shrinking",
        "why": "Keeping or dropping a component is a crude decision. For a given loss there is an optimal way to shrink each eigenvalue, and the hard threshold that comes closest to it is not the BBP threshold.",
        "refs": [
          {
            "label": "Gavish & Donoho (2014) — The optimal hard threshold for singular values is 4/√3",
            "url": "https://arxiv.org/abs/1305.5870"
          },
          {
            "label": "Donoho, Gavish & Johnstone (2018) — Optimal shrinkage of eigenvalues in the spiked covariance model",
            "url": "https://arxiv.org/abs/1311.0851"
          }
        ]
      },
      {
        "title": "Many stocks, few dates",
        "why": "Loadings change, so one would like to estimate factors from a few months. Then n is small and fixed, and the theory has to be rebuilt without averaging over time.",
        "refs": [
          {
            "label": "Fortin, Gagliardini & Scaillet (2022) — Eigenvalue tests for the number of latent factors in short panels",
            "url": "https://arxiv.org/abs/2210.16042"
          },
          {
            "label": "Fortin, Gagliardini & Scaillet (2023) — Latent Factor Analysis in Short Panels",
            "url": "https://arxiv.org/abs/2306.14004"
          }
        ]
      }
    ],
    "openQuestions": [
      "How should one count factors when all stocks share a volatility process, without first estimating that process? Dividing by cross-sectional volatility also removes part of the market's own signal.",
      "Is there a useful notion of the number of factors for a covariance whose spectrum decays like a power law, with no gap anywhere?",
      "Below the BBP threshold the eigenvalues carry little information. How much do side data such as industry codes, supply links or text recover, and what is the new threshold?",
      "What is the right loss for a risk model? The number of components that is best for Frobenius error, for the forecast of portfolio variance and for hedging need not agree."
    ],
    "brainstorm": [
      "Rolling estimate of ℓ̂ and of the predicted overlap for each retained component. Does a fall in the predicted overlap come before a rise in the tracking error of hedged portfolios?",
      "Universe selection as a detection problem: for a given theme, search the subset of stocks that maximises its strength divided by √(m/n), and compare with the subset an analyst would choose.",
      "Split-sample overlap as a model-free quality score for statistical factors: compute it on odd and even days, and use it to weight the components.",
      "Sign-flip nulls within volatility regimes: how many of the statistical factors in your own risk model remain?"
    ]
  }
});
