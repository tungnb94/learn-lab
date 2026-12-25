LAB.module("hds", {
  "id": "hds-conc",
  "order": 1,
  "title": "Concentration inequalities",
  "summary": "How far a sum, a maximum or a norm can be from its typical value, with constants you can use: sub-Gaussian and sub-exponential variables, Hoeffding and Bernstein, the maximum of N candidates, and random vectors up to the Johnson-Lindenstrauss lemma. The thread to follow: control a moment generating function, use independence once, optimise one parameter.",
  "sources": [
    {
      "label": "Vershynin (2026) — High-Dimensional Probability, 2nd ed. (HDP), §2.6–2.9, 3.1–3.4, 5.3",
      "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf"
    },
    {
      "label": "Rigollet & Hütter — High-Dimensional Statistics, lecture notes (RH), ch. 1",
      "url": "https://arxiv.org/abs/2310.19244"
    },
    {
      "label": "Larsen & Nelson (2016) — Optimality of the Johnson-Lindenstrauss Lemma",
      "url": "https://arxiv.org/abs/1609.02094"
    }
  ],
  "lessons": [
    {
      "id": "hds-conc-1",
      "title": "Sub-Gaussian variables and the general Hoeffding inequality",
      "minutes": 75,
      "links": [
        {
          "label": "HDP §2.6–2.7 (without 2.7.3)",
          "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf"
        },
        {
          "label": "RH §1.1–1.2",
          "url": "https://arxiv.org/abs/2310.19244"
        },
        {
          "label": "On this site: Hoeffding for bounded variables, union bound, martingales",
          "url": "#/m/rlt-sample/learn/0"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>Two ways to measure the same thing: the variance proxy $\\sigma^2$ (sharp numbers, mean zero required) and the norm $\\|\\cdot\\|_{\\psi_2}$ (a true norm, no centring, loose constants). Know when to switch.</li><li>The single line where independence is used. Everything else is about one variable.</li><li>The step (iii) ⇒ (iv): where does $\\mathbb EX=0$ enter?</li><li>The averaging trick with a Gaussian $\\lambda$. It returns later in self-normalised bounds.</li></ul><h3>Predict before you read</h3><ol><li>Can the variance proxy be smaller than the variance? Can it be much larger?</li><li>If $X$ and $Y$ are sub-Gaussian and dependent, is $X+Y$ sub-Gaussian? What is lost?</li><li>A variable is $0$ with probability $0.99$ and $1$ otherwise. Is its $\\psi_2$ norm close to its standard deviation $0.0995$?</li></ol><h3>Leave with</h3><p>For independent centred variables, variance proxies add. This is the variance rule of elementary probability, upgraded to exponential tails.</p><h3>Equity-QR angle</h3><p>Raw daily returns do not fit the definition, volatility-scaled returns nearly do. A bound with “sub-Gaussian parameter $\\sigma$” charges you for the worst case tail, not for the measured standard deviation.</p>"
    },
    {
      "id": "hds-conc-2",
      "title": "Sub-exponential variables and Bernstein's inequality",
      "minutes": 75,
      "links": [
        {
          "label": "HDP §2.8–2.9",
          "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf"
        },
        {
          "label": "RH §1.3 and Problem 1.2",
          "url": "https://arxiv.org/abs/2310.19244"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The MGF bound now holds only for $|\\lambda|\\le1/b$. That restriction alone produces the second regime.</li><li>The constrained minimisation in the proof: two cases, one line each.</li><li>Variance ($\\sum_ia_i^2\\nu_i^2$) rules small deviations, the single worst term ($\\max_i|a_i|b_i$) rules large ones.</li><li>The chi-square lower tail is Gaussian all the way. Ask why.</li></ul><h3>Predict before you read</h3><ol><li>Why can the square of a normal variable not be sub-Gaussian? One line with moments is enough.</li><li>At what deviation of an average of $n$ terms does the bound change shape? Does the point move with $n$?</li><li>For $250$ daily returns with $t_3$ tails, how wrong is the normal approximation at four standard deviations: 10%, a factor of 2, a factor of 10?</li></ol><h3>Leave with</h3><p>Averages of squares and products concentrate like Gaussians for ordinary deviations and like one bad observation for extreme ones.</p><h3>Equity-QR angle</h3><p>Every variance, covariance and beta is an average of products. The entrywise bound $\\sqrt{\\log p/n}$ is the first line of most covariance and lasso papers, and it needs sub-Gaussian data.</p>"
    },
    {
      "id": "hds-conc-3",
      "title": "The maximum of N variables",
      "minutes": 70,
      "links": [
        {
          "label": "RH §1.4, Theorems 1.14 and 1.16",
          "url": "https://arxiv.org/abs/2310.19244"
        },
        {
          "label": "HDP §2.7.3 and Exercise 2.38",
          "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf"
        },
        {
          "label": "On this site: selection bias and the Deflated Sharpe Ratio",
          "url": "#/m/fml-backtest-overfitting/learn/1"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>“Maximum ≤ sum” inside the MGF. It holds outcome by outcome, which is why no independence is needed.</li><li>The polytope: an infinite family with finitely many vertices. This is where the lasso's $\\sqrt{\\log p}$ comes from.</li><li>The lower bound uses independence and the lower Mills bound. Mark both places.</li><li>How slowly the ratio to $\\sqrt{2\\log N}$ approaches one.</li></ul><h3>Predict before you read</h3><ol><li>The best of 100 useless signals on five years of data: guess its annual Sharpe ratio.</li><li>Going from 100 to 10,000 trials: by what factor does the expected best result grow?</li><li>If all trials have correlation $0.5$, does the expected maximum halve?</li></ol><h3>Leave with</h3><p>Selection from $N$ candidates costs $\\sqrt{2\\log N}$ standard errors when tails are Gaussian. The upper bound survives any dependence.</p><h3>Equity-QR angle</h3><p>Count vertices, not strategies. An $\\ell_1$ constraint on $p$ stocks lets noise in at rate $\\sqrt{\\log p}$, a pure risk constraint at rate $\\sqrt p$.</p>"
    },
    {
      "id": "hds-conc-4",
      "title": "Random vectors: norm concentration, isotropy, Johnson-Lindenstrauss",
      "minutes": 90,
      "links": [
        {
          "label": "HDP §3.1, 3.2, 3.4 and 5.3",
          "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf"
        },
        {
          "label": "RH Theorem 1.28 and Problem 1.9 (random projection)",
          "url": "https://arxiv.org/abs/2310.19244"
        },
        {
          "label": "Larsen & Nelson (2016)",
          "url": "https://arxiv.org/abs/1609.02094"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The passage from $\\|X\\|_2^2$ to $\\|X\\|_2$, which removes the exponential regime.</li><li>Three different properties: isotropic (second moments), sub-Gaussian (tails in each direction), independent coordinates. Find an example that has one without the others.</li><li>In the Johnson-Lindenstrauss proof the randomness is in the map and not in the data. Reverse the order and the theorem is false.</li></ul><h3>Predict before you read</h3><ol><li>The length of a standard normal vector in dimension 10,000 is about 100. What is its standard deviation: 10, 1 or 0.01?</li><li>How large is a typical cosine between two independent random directions in dimension 250? How large is the largest among 100,000 pairs?</li><li>Does the number of dimensions needed to keep all distances depend on the original dimension?</li></ol><h3>Leave with</h3><p>With independent coordinates, length is almost constant and random directions are almost orthogonal. Both facts fail when the coordinates share a factor.</p><h3>Equity-QR angle</h3><p>The highest of 125,000 sample correlations between independent stocks is about $0.28$ over a year. That number is geometry, not a pair trade.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Mills bounds",
      "formula": "\\frac{t}{t^2+1}\\varphi(t)\\le\\Pr(g\\gt t)\\le\\frac1t\\varphi(t),\\qquad g\\sim N(0,1),\\ t\\gt0",
      "note": "The lower half drives the Gaussian lower bound for the maximum."
    },
    {
      "term": "Variance proxy",
      "formula": "X\\in\\mathrm{subG}(\\sigma^2):\\ \\mathbb EX=0,\\ \\mathbb Ee^{\\lambda X}\\le e^{\\lambda^2\\sigma^2/2}\\ \\forall\\lambda\\ \\Rightarrow\\ \\Pr(X\\ge t)\\le e^{-t^2/(2\\sigma^2)}",
      "note": "Var X ≤ σ². Range R gives σ² = R²/4."
    },
    {
      "term": "ψ₂ norm",
      "formula": "\\|X\\|_{\\psi_2}=\\inf\\{K\\gt0:\\mathbb Ee^{X^2/K^2}\\le2\\}",
      "note": "A norm; no centring needed. Normal: σ√(8/3). Bounded by M: at most M/√log 2."
    },
    {
      "term": "Conversions",
      "formula": "\\mathbb EX=0\\Rightarrow X\\in\\mathrm{subG}(3\\|X\\|_{\\psi_2}^2);\\quad X\\in\\mathrm{subG}(\\sigma^2)\\Rightarrow\\|X\\|_{\\psi_2}\\le\\sqrt{8/3}\\,\\sigma;\\quad\\|X-\\mathbb EX\\|_{\\psi_2}\\le2\\|X\\|_{\\psi_2}",
      "note": "The second is an equality for normal variables."
    },
    {
      "term": "General Hoeffding",
      "formula": "\\Pr\\Big(\\sum_ia_iX_i\\ge t\\Big)\\le\\exp\\Big(-\\frac{t^2}{2\\sum_ia_i^2\\sigma_i^2}\\Big)",
      "note": "Independent, Xᵢ in subG(σᵢ²). In ψ₂ form the exponent is t²/(6 Σ aᵢ²‖Xᵢ‖²), two-sided with factor 2."
    },
    {
      "term": "Khintchine",
      "formula": "\\|a\\|_2\\le\\Big\\|\\sum_ia_iX_i\\Big\\|_{L^r}\\le6K\\sqrt r\\,\\|a\\|_2,\\quad r\\ge2",
      "note": "Independent, mean 0, variance 1, K = max ψ₂ norm."
    },
    {
      "term": "ψ₁ norm and products",
      "formula": "\\|X^2\\|_{\\psi_1}=\\|X\\|_{\\psi_2}^2,\\qquad\\|XY\\|_{\\psi_1}\\le\\|X\\|_{\\psi_2}\\|Y\\|_{\\psi_2}",
      "note": "X and Y may be dependent."
    },
    {
      "term": "Two-parameter class",
      "formula": "X\\in\\mathrm{subE}(\\nu^2,b):\\ \\mathbb Ee^{\\lambda X}\\le e^{\\lambda^2\\nu^2/2},\\ |\\lambda|\\le1/b",
      "note": "g²−1 is in subE(4,4). Centred X with K = ‖X‖ψ₁ is in subE(9K²/2, 2K)."
    },
    {
      "term": "Bernstein, two regimes",
      "formula": "\\Pr(S\\ge t)\\le\\exp\\Big[-\\tfrac12\\min\\Big(\\tfrac{t^2}V,\\tfrac tB\\Big)\\Big],\\quad V=\\sum_ia_i^2\\nu_i^2,\\ B=\\max_i|a_i|b_i",
      "note": "Gaussian up to t = V/B, exponential beyond. In ψ₁ form: min(t²/(9Σaᵢ²Kᵢ²), t/(4 max|aᵢ|Kᵢ)), two-sided with factor 2."
    },
    {
      "term": "Chi-square tails",
      "formula": "\\Pr(\\chi_n^2\\ge n+2\\sqrt{nx}+2x)\\le e^{-x},\\qquad\\Pr(\\chi_n^2\\le n-2\\sqrt{nx})\\le e^{-x}",
      "note": "Short form: P(|χ²/n − 1| ≥ ε) ≤ 2exp(−nε²/8) for ε ≤ 1."
    },
    {
      "term": "Entrywise covariance error",
      "formula": "\\max_{j,k}|\\hat\\Sigma_{jk}-\\Sigma_{jk}|\\le6K^2\\sqrt{\\frac{\\log(2p^2/\\delta)}n}",
      "note": "Probability 1−δ, mean-zero data with coordinate ψ₂ norms ≤ K, n ≥ 2 log(2p²/δ)."
    },
    {
      "term": "Maximum, upper bound",
      "formula": "\\mathbb E\\max_{i\\le N}X_i\\le\\sigma\\sqrt{2\\log N},\\qquad\\Pr\\Big(\\max_{i\\le N}X_i\\ge t\\Big)\\le Ne^{-t^2/(2\\sigma^2)}",
      "note": "Any dependence. For |Xᵢ| use 2N. For a polytope use its number of vertices."
    },
    {
      "term": "Maximum, Gaussian lower bound",
      "formula": "\\mathbb E\\max_{i\\le N}g_i\\ge t\\big(1-e^{-N\\bar\\Phi(t)}\\big)-\\frac{2^{-(N-1)}}{\\sqrt{2\\pi}}",
      "note": "Independent normals, any t > 0. Gives (1−o(1))√(2 log N)."
    },
    {
      "term": "Norm concentration",
      "formula": "\\Pr\\big(|\\|X\\|_2-\\sqrt p|\\ge t\\big)\\le2e^{-t^2/(36K^4)};\\qquad\\Pr(\\|g\\|_2\\ge\\sqrt p+t)\\le e^{-t^2/2}",
      "note": "Independent coordinates with second moment 1."
    },
    {
      "term": "Uniform direction",
      "formula": "\\Pr(v^TU\\ge t)\\le(1-t^2)^{(p-1)/2}\\le e^{-(p-1)t^2/2},\\quad U\\sim\\mathrm{Unif}(S^{p-1})",
      "note": "For the correlation of two centred normal series replace p by n−1."
    },
    {
      "term": "Johnson-Lindenstrauss",
      "formula": "m\\ge\\frac8{\\varepsilon^2}\\log\\frac{N^2}\\delta\\ \\Rightarrow\\ \\|Ax_i-Ax_j\\|_2^2=(1\\pm\\varepsilon)\\|x_i-x_j\\|_2^2\\ \\ \\forall i,j",
      "note": "A = G/√m Gaussian, points fixed in advance, probability 1−δ. No p."
    }
  ],
  "flashcards": [
    {
      "q": "Where does the proof of the general Hoeffding inequality use independence?",
      "a": "Once: $\\mathbb Ee^{\\lambda\\sum X_i}=\\prod\\mathbb Ee^{\\lambda X_i}$. The rest is Markov's inequality and the choice $\\lambda=t/\\sum\\sigma_i^2$."
    },
    {
      "q": "Why must a variable with $\\mathbb Ee^{\\lambda X}\\le e^{\\lambda^2\\sigma^2/2}$ for all $\\lambda$ have mean zero?",
      "a": "Near $\\lambda=0$ the left side is $1+\\lambda\\mathbb EX+O(\\lambda^2)$ and the right side $1+O(\\lambda^2)$. A nonzero mean violates this for small $\\lambda$ of the same sign."
    },
    {
      "q": "Give four equivalent descriptions of a centred sub-Gaussian variable.",
      "a": "Tail $2e^{-t^2/K^2}$; moments $\\|X\\|_{L^r}\\le K\\sqrt r$; $\\mathbb Ee^{X^2/K^2}\\le2$; $\\mathbb Ee^{\\lambda X}\\le e^{K^2\\lambda^2}$ for all $\\lambda$. The constants $K$ differ by absolute factors."
    },
    {
      "q": "How do you prove $\\|X\\|_{\\psi_2}\\le\\sqrt{8/3}\\,\\sigma$ for $X\\in\\mathrm{subG}(\\sigma^2)$?",
      "a": "Average the MGF bound over $\\lambda\\sim N(0,s^2)$: $\\mathbb Ee^{s^2X^2/2}\\le(1-s^2\\sigma^2)^{-1/2}$, which equals $2$ at $s^2=3/(4\\sigma^2)$."
    },
    {
      "q": "Variance against variance proxy for a Bernoulli variable with $\\pi=0.01$?",
      "a": "The variance is $0.0099$ and $\\|X\\|_{\\psi_2}^2=1/\\log101=0.217$, about 22 times as large. The proxy sees the size of a value, hardly its rarity."
    },
    {
      "q": "Why does Bernstein's bound have two regimes?",
      "a": "The MGF bound holds only for $\\lambda\\le1/B$. The best $\\lambda=t/V$ is allowed while $t\\le V/B$; beyond that one uses $\\lambda=1/B$ and gets $e^{-t/(2B)}$."
    },
    {
      "q": "Which quantity controls each regime of Bernstein's inequality?",
      "a": "Small deviations: the total $V=\\sum a_i^2\\nu_i^2$. Large deviations: the single worst term $B=\\max|a_i|b_i$."
    },
    {
      "q": "Why is the lower tail of $\\chi_n^2$ Gaussian for all deviations?",
      "a": "$g^2-1\\ge-1$ is bounded below, and $\\log\\mathbb Ee^{-s(g^2-1)}\\le s^2$ for <em>every</em> $s\\ge0$. There is no restriction on $s$, so no second regime."
    },
    {
      "q": "Prove $\\mathbb E\\max X_i\\le\\sigma\\sqrt{2\\log N}$ in one line.",
      "a": "$\\mathbb EM\\le\\frac1\\lambda\\log\\mathbb Ee^{\\lambda M}\\le\\frac1\\lambda\\log\\sum_i\\mathbb Ee^{\\lambda X_i}\\le\\frac{\\log N}\\lambda+\\frac{\\lambda\\sigma^2}2$; take $\\lambda=\\sqrt{2\\log N}/\\sigma$."
    },
    {
      "q": "Which assumption does the lower bound for the Gaussian maximum need that the upper bound does not?",
      "a": "Independence, for $\\Pr(M_N\\lt t)=(1-\\bar\\Phi(t))^N$. If all variables are equal, the expected maximum is $0$."
    },
    {
      "q": "Best of 100 useless signals on 5 years: bound and exact mean of the annual Sharpe ratio?",
      "a": "Bound $\\sqrt{2\\log100/5}=1.36$; exact for independent signals $2.508/\\sqrt5=1.12$."
    },
    {
      "q": "Why is the maximum of $\\theta^TX$ over the $\\ell_1$ ball only of order $\\sqrt{\\log p}$?",
      "a": "A linear form is maximal at a vertex, and the ball has $2p$ vertices $\\pm e_j$. So the maximum is $\\|X\\|_\\infty$."
    },
    {
      "q": "Expected Gaussian maximum when all correlations equal $\\rho\\ge0$?",
      "a": "$\\sqrt{1-\\rho}$ times the independent value. The common part $\\sqrt\\rho Z$ leaves the maximum and has mean zero."
    },
    {
      "q": "How wide is the shell that contains a standard normal vector in $\\mathbf R^p$?",
      "a": "Constant width: the standard deviation of $\\|g\\|_2$ is about $0.71$ for every large $p$, around the radius $\\sqrt p$."
    },
    {
      "q": "Name an isotropic vector whose norm does not concentrate.",
      "a": "$\\sqrt s\\,g$ with one random scale $s$, $\\mathbb Es=1$. Its length is about $\\sqrt{sp}$. This is what a common volatility factor does."
    },
    {
      "q": "Why must the points be fixed before the Johnson-Lindenstrauss matrix is drawn?",
      "a": "The bound holds for a fixed $z$ and random $A$. If $m\\lt p$, $A$ has a kernel, and points chosen after seeing $A$ can be mapped to the same image."
    }
  ],
  "projects": [
    {
      "id": "hds-conc-p1",
      "title": "Put the inequalities on trial: exact tails against four bounds",
      "level": "core",
      "hours": "5–8",
      "goal": "Build a small library of concentration bounds with explicit constants and hold each one against exact probabilities. You should finish with a feel for three things: how loose a bound is, which part of the proof makes it loose, and what a violation looks like when an assumption fails. An AI assistant can write the code; you predict each table first and explain each gap.",
      "data": "None. Everything is simulated or computed from known distributions.",
      "steps": [
        "Write functions for the subG(σ²) bound, the ψ₂ bound, the two-parameter Bernstein bound, the ψ₁ bound and the chi-square bounds. Compute ψ₂ and ψ₁ norms numerically by solving E exp(·) = 2.",
        "Exact tails: sum of 100 random signs (binomial), centred sum of 50 exponentials (Gamma), chi-square with 50, 250 and 1000 degrees of freedom. Tabulate exact value, normal approximation and every bound that applies.",
        "For each bound report the ratio of log-probabilities, bound against exact. This compares exponents and ignores constants in front.",
        "Break the tails: sum of 250 independent t₃ variables, standardised by the true standard deviation. Get the exact tail by inverting the characteristic function e^{−√3|u|}(1+√3|u|) to the power 250, and compare with the normal value and with n times the tail of one term.",
        "Break independence: the same marginals with a common random volatility per sample, and separately an AR(1) series of signs. State which line of the proof fails in each case, then measure the damage.",
        "Write one page: for which of your daily research quantities (mean return, hit rate, volatility, correlation) would you use which bound, and which would you simulate instead?"
      ],
      "deliverables": [
        "Tested bound library.",
        "Four tables: signs, exponentials, chi-square, t₃.",
        "One figure: −log probability against t for the exponential sum, exact, normal and Bernstein, with the switch point marked.",
        "The one-page note."
      ],
      "acceptance": [
        "Numerical ψ₂ norms agree with the closed forms to 1e-6: normal 1.63299 σ, random sign 1.20112, Bernoulli(0.01) 0.46549.",
        "Signs, n = 100, t = 30, two-sided: exact 0.00352, subG bound 0.0222, ψ₂ bound 0.707.",
        "Exponentials, n = 50, t = 50: exact 1.18e-8, normal 7.7e-13, Bernstein with subE(2,2) 3.7e-6. The normal value is below the exact one, the bound above it.",
        "Chi-square, ε = 0.2: exact 0.314, 0.0253 and 1.31e-5 for n = 50, 250, 1000, each below 2exp(−nε²/8).",
        "t₃ sum, n = 250, four standard deviations: exact 3.9e-4 against normal 3.2e-5, and the one-large-term value 2.1e-4 explains more than half.",
        "No bound is violated on data that satisfy its assumptions, and the note names the failing assumption for each violation you produced."
      ],
      "extensions": [
        "Add the exact Chernoff bound (numerical minimisation over λ) and measure how much of the looseness disappears.",
        "Repeat the t₃ experiment for the median-of-means estimator and find the confidence level at which it overtakes the mean."
      ]
    },
    {
      "id": "hds-conc-p2",
      "title": "The best of N portfolios when nothing works: 49 industries with the signal removed",
      "level": "stretch",
      "hours": "6–10",
      "goal": "Test the √(2 log N) law on real returns under a null that you control. Remove the mean from daily industry returns and flip the sign of each whole day at random. This keeps the cross-sectional covariance and the clustering of volatility and leaves no predictability. Then search over N random portfolios and record the best Sharpe ratio. The interesting part is the slow departure from the theory when the portfolios live in a low-dimensional space.",
      "data": "Ken French Data Library, 49 Industry Portfolios [Daily], value-weighted (free). Use 3 January 2000 to 31 December 2024, 6,289 days. Check for the missing-data codes −99.99 and −999.",
      "steps": [
        "Subtract the equal-weighted average across industries each day, then subtract each industry's full-sample mean.",
        "One null sample: multiply each day's vector of 49 returns by an independent random sign. Explain why every portfolio has true mean zero and which features of the data survive.",
        "Draw N random dollar-neutral weight vectors (normal, demeaned), compute all in-sample Sharpe ratios from the mean vector and covariance matrix, keep the largest. Repeat for 200 null samples and N = 10, 100, 1,000, 10,000.",
        "Before running: write down the prediction √(2 log N / Y) and the exact independent-normal value E max / √Y.",
        "Compute the in-sample Sharpe ratio of the best possible portfolio, √(μ̂ᵀΣ̂⁺μ̂), under the same null, and compare it with √(48/Y).",
        "Explain the shape of the gap between simulation and the independent-normal value as N grows. Relate it to the dimension 48 and to the eigenvalues of the covariance matrix.",
        "Optional: flip signs in blocks of 21 days and see whether anything changes."
      ],
      "deliverables": [
        "Null generator with a test that portfolio means are centred at zero.",
        "Figure: expected best Sharpe ratio against log N, with the bound, the independent-normal value and the ceiling √(48/Y).",
        "Half a page: what is the honest N for a search over linear combinations of a few factors?"
      ],
      "acceptance": [
        "The mean of the best annualised Sharpe ratio over 200 null samples is within 0.03 of 0.31, 0.48, 0.59 and 0.68 for N = 10, 100, 1,000 and 10,000 (check run with the October 2026 data file).",
        "Every value is below the bound √(2 log N / Y) = 0.43, 0.61, 0.74, 0.86 with Y = 24.96 years.",
        "The best in-sample portfolio averages about 1.38, within 0.03 of √(48/Y) = 1.387.",
        "The simulated values fall below the independent-normal values (0.31, 0.50, 0.65, 0.77) by more as N grows, and the write-up explains why."
      ],
      "extensions": [
        "Replace random portfolios by long-only ones or by single-industry bets and compare the growth in N.",
        "Leave the real means in and ask how many random portfolios beat the null's 95% quantile."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "For independent light-tailed variables the theory of this module is finished: rates and mostly also constants are known. Current work relaxes its three assumptions. Heavy tails: better estimators than the mean, or finer tail classes. Dependence: Bernstein-type inequalities for mixing data. A fixed sample size: bounds that hold at all times at once. A fourth line replaces crude maxima by Gaussian approximations that use the actual correlations.",
    "threads": [
      {
        "title": "Sub-Gaussian estimates from heavy-tailed data",
        "why": "The empirical mean has sub-Gaussian deviations only for sub-Gaussian data. Catoni showed that other estimators achieve Gaussian-size deviations under a finite variance alone, and Devroye and co-authors map out what is possible and what is not. Lugosi and Mendelson survey the field, including median of means and trimmed means and extensions to regression. For returns this is the natural replacement of the sub-Gaussian assumption.",
        "refs": [
          {
            "label": "Catoni (2010) — Challenging the empirical mean and empirical variance: a deviation study",
            "url": "https://arxiv.org/abs/1009.2048"
          },
          {
            "label": "Devroye, Lerasle, Lugosi & Oliveira (2015) — Sub-Gaussian mean estimators",
            "url": "https://arxiv.org/abs/1509.05845"
          },
          {
            "label": "Lugosi & Mendelson (2019) — Mean estimation and regression under heavy-tailed distributions: a survey",
            "url": "https://arxiv.org/abs/1906.04280"
          }
        ]
      },
      {
        "title": "Between exponential and polynomial tails",
        "why": "Products of more than two light-tailed variables leave the sub-exponential class. Sub-Weibull (or general ψ_α) variables fill the gap, and the resulting inequalities keep a Gaussian part for small deviations. Kuchibhotla and Chakrabortty develop them with applications to covariance estimation and linear regression.",
        "refs": [
          {
            "label": "Kuchibhotla & Chakrabortty (2022) — Moving Beyond Sub-Gaussianity in High-Dimensional Statistics",
            "url": "https://arxiv.org/abs/1804.02605"
          }
        ]
      },
      {
        "title": "Dependent observations",
        "why": "Financial series are not independent over time. Merlevède, Peligrad and Rio prove a Bernstein-type inequality for the maximum of partial sums of weakly dependent, possibly unbounded sequences and list ARCH models among the applications. The price appears in the tail and in constants that depend on mixing rates, which are hard to estimate.",
        "refs": [
          {
            "label": "Merlevède, Peligrad & Rio (2009) — A Bernstein type inequality and moderate deviations for weakly dependent sequences",
            "url": "https://arxiv.org/abs/0902.0582"
          }
        ]
      },
      {
        "title": "Bounds that are valid at every sample size",
        "why": "A Hoeffding interval is valid at one fixed n. Confidence sequences hold for all n at once, so that one may look at the data every day. Howard and co-authors build them from exponential supermartingales, the same objects as in our proofs. Waudby-Smith and Ramdas obtain much tighter intervals for bounded data by a betting argument that adapts to the variance.",
        "refs": [
          {
            "label": "Howard, Ramdas, McAuliffe & Sekhon (2021) — Time-uniform, nonparametric, nonasymptotic confidence sequences",
            "url": "https://arxiv.org/abs/1810.08240"
          },
          {
            "label": "Waudby-Smith & Ramdas (2020) — Estimating means of bounded random variables by betting",
            "url": "https://arxiv.org/abs/2010.09686"
          }
        ]
      },
      {
        "title": "Maxima of many statistics with their real correlation",
        "why": "The union bound ignores correlation. Chernozhukov, Chetverikov and Kato show that the maximum of a high-dimensional vector of sums is close in law to the maximum of a Gaussian vector with the same covariance, even when p is much larger than n, and that a multiplier bootstrap estimates its quantiles. This gives sharper thresholds for families of related signals.",
        "refs": [
          {
            "label": "Chernozhukov, Chetverikov & Kato (2013) — Gaussian approximations and multiplier bootstrap for maxima of sums of high-dimensional random vectors",
            "url": "https://arxiv.org/abs/1212.6906"
          }
        ]
      }
    ],
    "openQuestions": [
      "Which tail class describes volatility-scaled daily stock returns well enough to use its constants, and how stable is the answer across stocks and decades?",
      "Mixing coefficients enter every bound for dependent data and can hardly be estimated. Is there a version whose constants can be computed from the sample?",
      "How should one count trials when research is adaptive and the trials span a low-dimensional space? Neither N nor an average correlation captures both effects.",
      "Robust mean estimators win at extreme confidence levels. At the levels and sample sizes used in asset pricing, is the gain worth the bias under skewness?"
    ],
    "brainstorm": [
      "Take the last ten signals you rejected and the last one you accepted. Write the honest N, the pairwise correlation of their returns and the resulting hurdle. Would the accepted one pass?",
      "Choose one risk number that you report daily. Which concentration result, if any, justifies its error bar? Which assumption would a sceptical colleague attack first?",
      "Find a paper in your field that assumes sub-Gaussian returns or errors. Which of its results survive with four finite moments only?",
      "List three places in your process where a maximum is taken silently (best lag, best universe, best start date). Put a number on each.",
      "Your cross-section has 500 names but few effective ones. For which of your statistics does the effective number, and not 500, decide the precision?"
    ]
  }
});
