LAB.module("hds", {
  "id": "hds-cov",
  "order": 2,
  "title": "How wrong is a sample covariance matrix",
  "summary": "Non-asymptotic bounds for the operator norm of a random matrix and for the error of a sample covariance matrix, proved in full: nets, two-sided singular value bounds, matrix Bernstein. The thread to follow: the error is of order √(p/n) and does not go away when p grows with n, and on returns the length of the daily return vector matters more than the tails of single stocks.",
  "sources": [
    {
      "label": "Vershynin — High-Dimensional Probability, 2nd ed., §4.2, 4.4, 4.6–4.7, 5.4, 5.6",
      "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf"
    },
    {
      "label": "Rigollet & Hutter — High-Dimensional Statistics, Theorem 1.19 and §1.5",
      "url": "https://arxiv.org/abs/2310.19244"
    },
    {
      "label": "Tropp (2015) — An Introduction to Matrix Concentration Inequalities",
      "url": "https://arxiv.org/abs/1501.01571"
    },
    {
      "label": "Vershynin (2010) — Introduction to the non-asymptotic analysis of random matrices",
      "url": "https://arxiv.org/abs/1011.3027"
    }
  ],
  "lessons": [
    {
      "id": "hds-cov-1",
      "title": "Nets and the operator norm of a random matrix",
      "minutes": 80,
      "links": [
        {
          "label": "HDP §4.2 and §4.4",
          "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf"
        },
        {
          "label": "Rigollet & Hutter, end of §1.4 (Lemma 1.18, Theorem 1.19)",
          "url": "https://arxiv.org/abs/2310.19244"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The three steps that return in every proof of this module: approximation on a net, concentration at one point, union bound.</li><li>Only $\\log|\\mathcal N|$ matters. A net with $9^p$ points is unusable on a computer and cheap in a proof.</li><li>The error of the net is relative to $\\|A\\|$ itself. That is why a resolution of $\\frac14$ suffices in every dimension.</li><li>Independence of the <em>entries</em> is used once. See what is left if only the rows are independent.</li></ul><h3>Predict before you read</h3><ol><li>A $1000\\times500$ matrix of independent $N(0,1)$ entries: is its largest singular value nearer to $32$, $54$ or $700$?</li><li>How many points at distance more than $\\frac12$ from each other fit on a circle of radius 1? How does the number grow with the dimension?</li><li>For which tail exponents $\\nu$ does one single entry of an $n\\times n$ matrix exceed $\\sqrt n$?</li></ol><h3>Leave with</h3><p>Taking a maximum over all directions of $\\mathbf R^p$ costs about as much as testing $e^{2.2p}$ hypotheses. Sub-Gaussian tails can pay for that, polynomial tails cannot.</p><h3>Equity-QR angle</h3><p>A panel of pure noise with volatility $\\sigma$ has a largest singular value of about $\\sigma(\\sqrt n+\\sqrt p)$. Any statistical factor in residual returns has to be compared with that number, not with zero.</p>"
    },
    {
      "id": "hds-cov-2",
      "title": "Two-sided bounds and covariance estimation",
      "minutes": 90,
      "links": [
        {
          "label": "HDP §4.6–4.7, with Lemma 4.1.17",
          "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf"
        },
        {
          "label": "Marchenko–Pastur as a benchmark (existing lesson)",
          "url": "#/m/fml-portfolio-ml/learn/0"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>Why the error has two terms, $\\sqrt{p/n}$ and $p/n$, and which regime of Bernstein each comes from.</li><li>The whitening step. It removes $\\Sigma$ from the problem, and it produces a bound on the <em>relative</em> variance error of all portfolios at once.</li><li>Condition (4) of the lesson: one constant $K$ for all portfolios, relative to each portfolio's own volatility. Ask whether your returns satisfy it.</li><li>The lower bound. It holds for every isotropic distribution, so no better proof can save the sample covariance matrix at fixed $p/n$.</li></ul><h3>Predict before you read</h3><ol><li>You double both the number of stocks and the number of days. What happens to the error of one covariance entry, and to the error in operator norm?</li><li>With 100 stocks and 250 days, how wrong can the variance estimate of the worst portfolio be, in per cent? And that of the equal-weight portfolio?</li><li>Does adding a strong market factor make $\\|\\hat\\Sigma-\\Sigma\\|/\\|\\Sigma\\|$ larger or smaller?</li></ol><h3>Leave with</h3><p>At fixed $\\gamma=p/n$ the error tends to $2\\sqrt\\gamma+\\gamma$. Data help only through the ratio.</p><h3>Equity-QR angle</h3><p>An error quoted relative to $\\|\\Sigma\\|$ is an error relative to market variance. For a hedged book the relevant number is the worst relative error, and at $\\gamma=0.4$ it exceeds 100%.</p>"
    },
    {
      "id": "hds-cov-3",
      "title": "Matrix Bernstein and heavier tails",
      "minutes": 110,
      "links": [
        {
          "label": "HDP §5.4 and §5.6",
          "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf"
        },
        {
          "label": "Rigollet & Hutter §1.5",
          "url": "https://arxiv.org/abs/2310.19244"
        },
        {
          "label": "Tropp (2015), chapters 6 and 8 (matrix Bernstein; proof of Lieb's theorem)",
          "url": "https://arxiv.org/abs/1501.01571"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The step where scalars use $e^{a+b}=e^ae^b$ and matrices cannot. Lieb's theorem is used there and nowhere else.</li><li>Which functions preserve the order $X\\preceq Y$: the logarithm does, the square and the exponential do not.</li><li>The two parameters of the covariance theorem. The effective rank $r$ is a property of $\\Sigma$, the constant $K$ a property of the days.</li><li>The one-sided version. It says that estimates which are too small need weaker assumptions than estimates which are too large.</li></ul><h3>Predict before you read</h3><ol><li>Drawing uniformly from $p$ orthogonal directions, how many draws until every direction has been seen? What does this say about the logarithm in the bound?</li><li>Two panels have the same Student-$t_5$ marginals and no correlation. In one the volatility is common to all stocks. Which has the larger top sample eigenvalue, and by how much?</li><li>If you drop the $0.5\\%$ of days with the largest cross-sectional moves, does the covariance estimate get better or worse?</li></ol><h3>Leave with</h3><p>For $\\hat\\Sigma$ the dangerous fat tail is the one of $\\|X\\|_2$, the size of the whole cross-section on one day.</p><h3>Equity-QR angle</h3><p>Two numbers are worth computing on every return panel before estimating anything: $r=\\operatorname{tr}\\hat\\Sigma/\\|\\hat\\Sigma\\|$ and $K_n^2=\\max_i\\|X_i\\|^2/\\operatorname{tr}\\hat\\Sigma$. For 49 daily industry portfolios since 2000 they are 1.7 and 61.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "ε-net",
      "formula": "\\mathcal N\\subset K,\\quad\\forall x\\in K\\ \\exists x_0\\in\\mathcal N:\\ d(x,x_0)\\le\\epsilon",
      "note": "A maximal ε-separated set is an ε-net."
    },
    {
      "term": "Covering the ball",
      "formula": "\\epsilon^{-p}\\le\\mathcal N(B^p,\\epsilon)\\le\\Big(\\frac2\\epsilon+1\\Big)^p",
      "note": "By comparing volumes. The upper bound also holds for the sphere: 9^p points for ε = 1/4."
    },
    {
      "term": "Norm on a net",
      "formula": "\\|A\\|\\le\\frac1{1-2\\epsilon}\\sup_{x\\in\\mathcal N,y\\in\\mathcal M}|\\langle Ax,y\\rangle|",
      "note": "ε < 1/2. For symmetric A take y = x. With ‖Ax‖ in place of the form the factor is 1/(1−ε)."
    },
    {
      "term": "Norm of a random matrix",
      "formula": "\\Pr\\big(\\|A\\|\\gt CK(\\sqrt n+\\sqrt p+t)\\big)\\le2e^{-t^2}",
      "note": "Independent mean-zero entries, K = max ψ2 norm. Independent sub-Gaussian rows suffice."
    },
    {
      "term": "Gaussian matrix, sharp",
      "formula": "\\mathbb E\\|A\\|\\le\\sqrt n+\\sqrt p",
      "note": "HDP Theorem 7.3.1, by Gaussian comparison and not by nets."
    },
    {
      "term": "Maximum over the ball",
      "formula": "\\mathbb E\\max_{\\|\\theta\\|\\le1}\\theta^TX=\\mathbb E\\|X\\|_2\\le4\\sigma\\sqrt p",
      "note": "Rigollet & Hutter 1.19. Variance proxy σ². No independence of coordinates."
    },
    {
      "term": "Two-sided bound",
      "formula": "\\sqrt n-CK^2(\\sqrt p+t)\\le s_p(A)\\le s_1(A)\\le\\sqrt n+CK^2(\\sqrt p+t)",
      "note": "Independent isotropic sub-Gaussian rows, probability at least 1 − 2exp(−t²)."
    },
    {
      "term": "Approximate isometry",
      "formula": "\\|A^TA-I\\|\\le\\max(\\delta,\\delta^2)\\Rightarrow|s_j(A)-1|\\le\\delta",
      "note": "Turns eigenvalue bounds into singular value bounds."
    },
    {
      "term": "Covariance error, sub-Gaussian",
      "formula": "\\mathbb E\\|\\hat\\Sigma-\\Sigma\\|\\le CK^2\\Big(\\sqrt{\\frac pn}+\\frac pn\\Big)\\|\\Sigma\\|",
      "note": "K compares the ψ2 norm of every portfolio return with its own standard deviation."
    },
    {
      "term": "Worst relative variance error",
      "formula": "\\sup_{w\\ne0}\\Big|\\frac{w^T\\hat\\Sigma w}{w^T\\Sigma w}-1\\Big|=\\|\\Sigma^{-1/2}\\hat\\Sigma\\Sigma^{-1/2}-I\\|",
      "note": "Independent of Σ if the whitened data have the same law."
    },
    {
      "term": "Lower bound",
      "formula": "\\mathbb E\\|\\hat\\Sigma-I\\|^2\\ge\\frac{p-1}n",
      "note": "For every isotropic distribution. Gaussian, general Σ: at least (r+1)‖Σ‖²/n."
    },
    {
      "term": "Limit at fixed ratio",
      "formula": "\\|\\hat\\Sigma-I\\|\\to2\\sqrt\\gamma+\\gamma,\\qquad\\gamma=p/n",
      "note": "From the Marchenko–Pastur edges (1±√γ)²."
    },
    {
      "term": "Matrix Bernstein",
      "formula": "\\Pr\\Big(\\Big\\|\\sum_iY_i\\Big\\|\\ge t\\Big)\\le2p\\exp\\Big(-\\frac{t^2/2}{\\sigma^2+Kt/3}\\Big),\\quad\\sigma^2=\\Big\\|\\sum_i\\mathbb EY_i^2\\Big\\|",
      "note": "Independent, mean zero, symmetric, ‖Y_i‖ ≤ K."
    },
    {
      "term": "Matrix Bernstein, expectation",
      "formula": "\\mathbb E\\Big\\|\\sum_iY_i\\Big\\|\\le\\sigma\\sqrt{2\\log(2p)}+\\frac K3\\log(2p)",
      "note": "From the trace bound directly, no tail integration."
    },
    {
      "term": "Lieb's theorem",
      "formula": "X\\mapsto\\operatorname{tr}\\exp(H+\\log X)\\ \\text{is concave on}\\ X\\succ0",
      "note": "Gives E tr exp(H+Z) ≤ tr exp(H + log E e^Z). Replaces e^{a+b} = e^a e^b."
    },
    {
      "term": "Effective rank",
      "formula": "r(\\Sigma)=\\frac{\\operatorname{tr}\\Sigma}{\\|\\Sigma\\|},\\qquad1\\le r\\le\\operatorname{rank}\\Sigma",
      "note": "Small when a few factors dominate."
    },
    {
      "term": "Covariance error, bounded length",
      "formula": "\\frac{\\mathbb E\\|\\hat\\Sigma-\\Sigma\\|}{\\|\\Sigma\\|}\\le\\sqrt{\\frac{2K^2r\\log(2p)}n}+\\frac{K^2r\\log(2p)}{3n}",
      "note": "Needs ‖X‖² ≤ K² tr Σ almost surely. The logarithm and K² cannot be removed in general."
    },
    {
      "term": "Largest day",
      "formula": "\\lambda_{\\max}(\\hat\\Sigma)\\ge\\frac1n\\max_{i\\le n}\\|X_i\\|_2^2=K_n^2\\,\\frac{\\operatorname{tr}\\Sigma}n",
      "note": "For t_ν tails with common volatility K_n² grows like n^{2/ν}."
    }
  ],
  "flashcards": [
    {
      "q": "Why does $S^{p-1}$ have a $\\frac14$-net with at most $9^p$ points?",
      "a": "Take a maximal $\\frac14$-separated set. The balls of radius $\\frac18$ around its points are disjoint and lie in the ball of radius $\\frac98$. Volumes: $N\\le(\\frac98/\\frac18)^p=9^p$."
    },
    {
      "q": "Why is a fixed $\\epsilon$ enough when passing to a net for $\\|A\\|$?",
      "a": "The error made by moving $x$ to the net is at most $\\epsilon\\|A\\|$, a fraction of the quantity itself. It is moved to the left side: $\\|A\\|\\le\\frac1{1-\\epsilon}\\sup_{\\mathcal N}\\|Ax\\|$."
    },
    {
      "q": "Three steps of the net argument for $\\|A\\|\\lesssim\\sqrt n+\\sqrt p$.",
      "a": "Approximation on $\\frac14$-nets (factor 2); Hoeffding for one pair, $\\Pr(|\\langle Ax,y\\rangle|\\ge u)\\le2e^{-cu^2/K^2}$; union bound over $9^{n+p}$ pairs with $u\\asymp K\\sqrt{n+p}$."
    },
    {
      "q": "Why can $\\|A\\|$ not be much smaller than $\\sqrt n+\\sqrt p$ for unit-variance entries?",
      "a": "The operator norm is at least the norm of any column ($\\approx\\sqrt n$) and of any row ($\\approx\\sqrt p$), and the maximum of two numbers is at least half their sum."
    },
    {
      "q": "Which tails $\\Pr(|A_{ij}|\\ge x)\\approx x^{-\\nu}$ destroy the bound for a square matrix, and why?",
      "a": "$\\nu\\lt4$. The largest of $n^2$ entries is of order $n^{2/\\nu}$, which exceeds $\\sqrt n$, and $\\|A\\|$ is at least the largest entry."
    },
    {
      "q": "Where do the two terms $\\sqrt{p/n}$ and $p/n$ of the covariance bound come from?",
      "a": "From the two regimes of Bernstein for $\\frac1n\\|Ax\\|^2-1$, evaluated at failure probability $e^{-Cp}$: Gaussian regime for $p\\lt n$, exponential regime for $p\\gt n$."
    },
    {
      "q": "Why does the relative variance error over all portfolios not depend on $\\Sigma$?",
      "a": "With $x=\\Sigma^{1/2}w$ the ratio is $x^T(\\frac1n\\sum Z_iZ_i^T)x/\\|x\\|^2$, where $Z_i=\\Sigma^{-1/2}X_i$ is isotropic."
    },
    {
      "q": "Error of a fixed portfolio's variance against that of the worst portfolio, Gaussian data.",
      "a": "Fixed: standard error $\\sqrt{2/n}$, any $p$. Worst: $2\\sqrt\\gamma+\\gamma$. For $p=100$, $n=250$: $9\\%$ against about $166\\%$."
    },
    {
      "q": "Prove $\\mathbb E\\|\\hat\\Sigma-I\\|^2\\ge(p-1)/n$ for any isotropic $X$ in one line.",
      "a": "$\\|E\\|^2\\ge\\frac1p\\|E\\|_F^2$, and $\\mathbb E\\|E\\|_F^2=\\frac1n(\\mathbb E\\|X\\|^4-p)\\ge\\frac1n(p^2-p)$ since $\\mathbb E\\|X\\|^4\\ge(\\mathbb E\\|X\\|^2)^2$."
    },
    {
      "q": "Give the constant in $\\|\\langle X,x\\rangle\\|_{\\psi_2}\\le K\\sqrt{x^T\\Sigma x}$ for Gaussian $X$.",
      "a": "$K=\\sqrt{8/3}\\approx1.63$, from $\\mathbb Ee^{g^2/K^2}=(1-2/K^2)^{-1/2}=2$. It is the same for every $\\Sigma$."
    },
    {
      "q": "What replaces $\\mathbb Ee^{\\lambda\\sum Y_i}=\\prod\\mathbb Ee^{\\lambda Y_i}$ for matrices?",
      "a": "$\\mathbb E\\operatorname{tr}e^{\\lambda\\sum Y_i}\\le\\operatorname{tr}\\exp(\\sum_i\\log\\mathbb Ee^{\\lambda Y_i})$, by applying Lieb's theorem and Jensen to one independent summand at a time."
    },
    {
      "q": "Does $X\\preceq Y$ imply $e^X\\preceq e^Y$?",
      "a": "No. It implies $\\operatorname{tr}e^X\\le\\operatorname{tr}e^Y$ and, for positive definite matrices, $\\log X\\preceq\\log Y$ and $X^{-1}\\succeq Y^{-1}$. Counterexample for the square and the exponential: $X$ all ones ($2\\times2$), $Y=X+\\operatorname{diag}(1,0)$."
    },
    {
      "q": "In matrix Bernstein, why $\\|\\sum\\mathbb EY_i^2\\|$ and not $\\sum\\|\\mathbb EY_i^2\\|$?",
      "a": "Lieb keeps the sum inside the exponential. Golden–Thompson forces one to take out $\\lambda_{\\max}$ of each factor. The two can differ by a factor $p$."
    },
    {
      "q": "Compute the matrix variance bound for $\\hat\\Sigma$ when $\\|X\\|^2\\le K^2\\operatorname{tr}\\Sigma$.",
      "a": "$\\mathbb E(XX^T-\\Sigma)^2\\preceq\\mathbb E\\|X\\|^2XX^T\\preceq K^2\\operatorname{tr}(\\Sigma)\\Sigma$, so $\\sigma^2\\le\\frac1nK^2r\\|\\Sigma\\|^2$."
    },
    {
      "q": "Example showing that $\\log p$ is necessary in the general covariance bound.",
      "a": "$X=\\sqrt p\\,e_J$, $J$ uniform. Until all $p$ coordinates have been drawn (about $p\\log p$ draws) $\\hat\\Sigma$ has a zero eigenvalue and the error is at least 1, although $K=1$."
    },
    {
      "q": "Two panels with identical $t_5$ marginals and zero correlation. Which has the worse $\\hat\\Sigma$?",
      "a": "The one with common volatility (multivariate $t$). Its $\\|X\\|^2$ does not concentrate, so one day can create the top eigenvalue: $\\lambda_{\\max}\\ge\\max_i\\|X_i\\|^2/n$."
    },
    {
      "q": "Why is $\\lambda_{\\min}(\\hat\\Sigma)$ less sensitive to fat tails than $\\lambda_{\\max}(\\hat\\Sigma)$?",
      "a": "$\\Sigma-XX^T$ has largest eigenvalue at most $\\|\\Sigma\\|$ whatever $X$ is. The one-sided matrix Bernstein inequality then needs only the matrix variance."
    }
  ],
  "projects": [
    {
      "id": "hds-cov-p1",
      "title": "Hold the bounds against simulation",
      "level": "core",
      "hours": "5–8",
      "goal": "Turn every theorem of the module into a prediction with numbers and test it: the norm of a noise matrix, the error of a sample covariance matrix along two paths of (n, p), the explicit matrix Bernstein bound, and the two ways of being heavy-tailed. The code can be written by an assistant; your job is to write down each number before you see it.",
      "data": "None (simulation). Everything runs in a few minutes on a laptop.",
      "steps": [
        "Draw matrices with independent Gaussian, Rademacher, $t_5$ and $t_3$ entries (unit variance) for $(n,p)=(100,100),(500,100),(1000,500),(1600,1600)$. Compare the largest singular value with $\\sqrt n+\\sqrt p$ and with the explicit net bound $2\\sqrt{2(n+p)\\log9+2t^2}$ at $t=2$.",
        "Covariance error for $\\Sigma=I$: path A with $p=100$ and $n=200,\\dots,20000$, path B with $n=2p$ and $p=20,\\dots,1000$. Add the lines $2\\sqrt\\gamma+\\gamma$ and $\\sqrt{(p-1)/n}$.",
        "Repeat path A with a one-factor $\\Sigma$ of your choice. Report $\\|\\hat\\Sigma-\\Sigma\\|/\\|\\Sigma\\|$, the lower bound $\\sqrt{(r+1)/n}$ and the worst relative variance error over portfolios.",
        "$K=1$ designs: uniform on the sphere of radius $\\sqrt p$, and $\\sqrt p\\,e_J$. Compare the mean error with the explicit bound of Theorem 5.6.1 in the lesson.",
        "Independent $t_\\nu$ entries against multivariate $t_\\nu$, $\\nu=3,5,10$, $p=100$, $n=1000$: error, smallest eigenvalue, $K_n^2$. Predict first which of the three separates the two models."
      ],
      "deliverables": [
        "Tested simulation module.",
        "Four tables or figures, each with a column “my prediction”.",
        "One page: which bound was tight, which loose, and which step of the proof loses the factor."
      ],
      "acceptance": [
        "Gaussian and Rademacher norms lie within 5% of $\\sqrt n+\\sqrt p$ in all four sizes; the explicit net bound is larger by a factor between 2.9 and 3.3.",
        "On path A the mean error is within 6% of $2\\sqrt\\gamma+\\gamma$ at every $n$. On path B it rises with $p$ (about 1.65 at $p=20$, 1.84 at $p=100$, 1.90 at $p=1000$) and does not fall.",
        "The root-mean-square error is never below $\\sqrt{(p-1)/n}$ for $\\Sigma=I$, nor below $\\sqrt{(r+1)/n}\\,\\|\\Sigma\\|$ for the factor model.",
        "For $p=100$ and both $K=1$ designs the ratio bound/error lies between 1.2 and 1.9 for $n$ from 200 to 20,000.",
        "For $\\nu=5$, $n=1000$ the median error over a few hundred samples is near 0.74 (independent) and between 1.7 and 2.1 (multivariate), while the median smallest eigenvalues (about 0.47 and 0.39) differ far less."
      ],
      "extensions": [
        "Replace the $\\frac14$-net by $\\epsilon=0.1$ in the explicit bound for $\\|A\\|$. Does the constant improve? Find the best $\\epsilon$.",
        "Estimate the exponent in $K_n^2\\sim n^{2/\\nu}$ for the multivariate $t_5$ and compare the decay of the error with $n^{-1/2}$."
      ]
    },
    {
      "id": "hds-cov-p2",
      "title": "Effective rank, large days and moving windows in 49 industries",
      "level": "stretch",
      "hours": "8–12",
      "goal": "Decide with real returns which assumption of the covariance theorems fails, and by how much: tails of the return vector, or one fixed covariance matrix. Resampling random days and taking consecutive days separate the two.",
      "data": "Ken French Data Library, 49 Industry Portfolios [Daily], value-weighted (free CSV). Use January 2000 to December 2025 (6,539 days, no missing values in the October 2026 file). Later file versions can change the numbers slightly.",
      "steps": [
        "Demean each series and scale it to unit variance. Compute $r=\\operatorname{tr}\\hat\\Sigma/\\|\\hat\\Sigma\\|$, $K_n^2=\\max_i\\|X_i\\|^2/\\operatorname{tr}\\hat\\Sigma$ and the ratio $\\overline{\\|X\\|^4}/(\\overline{\\|X\\|^2})^2$. List the five largest days.",
        "Repeat after (i) subtracting the cross-sectional mean each day, (ii) dividing each day by the root mean square of $\\|X\\|/\\sqrt p$ over the previous 21 days. Rescale to unit variance each time.",
        "Treat the full-sample matrix as $\\Sigma$. For $k=250$ and $k=1000$ draw $k$ random days (without replacement, 200 times) and record $\\|\\hat\\Sigma_k-\\Sigma\\|/\\|\\Sigma\\|$ and $\\|\\Sigma^{-1/2}\\hat\\Sigma_k\\Sigma^{-1/2}-I\\|$.",
        "Do the same with Gaussian data of equal length and covariance, and with all non-overlapping windows of $k$ consecutive days.",
        "Split the total error of a consecutive window into three parts: Gaussian sampling error, extra error from fat-tailed days, extra error from a changing covariance. State which one volatility scaling removes."
      ],
      "deliverables": [
        "Script with a loader that checks dates and missing values.",
        "Table: data version × (r, K_n², fourth-moment ratio).",
        "Table: k × (Gaussian, random days, consecutive days) for both error measures, raw and scaled.",
        "One-page memo on what this implies for the estimation window of a risk model."
      ],
      "acceptance": [
        "Raw unit-variance data: r between 1.6 and 1.8, K_n² between 55 and 68, largest day 16 March 2020.",
        "Cross-sectional demeaning raises r to about 6.8. Volatility scaling brings K_n² to about 27 and the fourth-moment ratio from about 6.2 to about 2.4.",
        "$k=250$, worst relative error: Gaussian about 1.0, random days between 1.9 and 2.2, consecutive days about 3.5. After volatility scaling random days give about 1.6.",
        "$k=250$, error relative to $\\|\\Sigma\\|$: random days about 0.21, consecutive days about 0.75; after scaling about 0.13 and 0.31.",
        "The memo does not claim that a longer window is better without comparing the random-day and the consecutive-day errors."
      ],
      "extensions": [
        "Repeat with 25 size/book-to-market portfolios or with your own stock universe at p/n near 0.5.",
        "Replace the full-sample matrix by the matrix of the following 250 days as the target, and compare raw and volatility-scaled estimates."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "For light tails the question of this module is settled: the operator norm error of the sample covariance matrix is of order √(r/n) + r/n with the effective rank r, with matching lower bounds in the Gaussian case. Work has moved in three directions. Estimators other than the sample covariance reach Gaussian rates when only four moments exist, and even under contamination. Matrix concentration has been extended to dependent sequences, and the logarithmic factor has been explained and often removed through a comparison with free probability. For returns the open part is not the rate but the model: common volatility and a covariance matrix that moves.",
    "threads": [
      {
        "title": "Dimension-free covariance bounds",
        "why": "Koltchinskii and Lounici show for Gaussian data that the expected operator norm error is of the order ‖Σ‖(√(r/n) + r/n), from above and below, and that the error concentrates tightly around its expectation. HDP proves the upper bound for sub-Gaussian vectors in chapter 9. For portfolios with a dominant market factor this explains why the relative error in operator norm looks small.",
        "refs": [
          {
            "label": "Koltchinskii & Lounici (2014) — Concentration Inequalities and Moment Bounds for Sample Covariance Operators",
            "url": "https://arxiv.org/abs/1405.2468"
          },
          {
            "label": "Vershynin — High-Dimensional Probability, 2nd ed., Theorem 9.2.2",
            "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf"
          }
        ]
      },
      {
        "title": "Gaussian rates with four moments",
        "why": "The sample covariance is a poor estimator when the length of the observation has heavy tails. Shrinking or truncating observations restores exponential concentration with a logarithmic loss. Mendelson and Zhivotovskiy construct an estimator with the Gaussian rate under equivalence of fourth and second moments; Abdalla and Zhivotovskiy add robustness to a corrupted fraction of the sample. Ke et al. remark that the first of these is computationally intractable as proposed, that polynomial-time algorithms were later found for related problems (mean estimation, covariance in Frobenius norm) while the spectral-norm case was still open when they wrote, and concentrate on simpler estimators.",
        "refs": [
          {
            "label": "Ke, Minsker, Ren, Sun & Zhou (2018) — User-Friendly Covariance Estimation for Heavy-Tailed Distributions",
            "url": "https://arxiv.org/abs/1811.01520"
          },
          {
            "label": "Fan, Wang & Zhu (2016) — A Shrinkage Principle for Heavy-Tailed Data: High-Dimensional Robust Low-Rank Matrix Recovery",
            "url": "https://arxiv.org/abs/1603.08315"
          },
          {
            "label": "Mendelson & Zhivotovskiy (2018) — Robust covariance estimation under L4–L2 norm equivalence",
            "url": "https://arxiv.org/abs/1809.10462"
          },
          {
            "label": "Abdalla & Zhivotovskiy (2022) — Covariance Estimation: Optimal Dimension-free Guarantees for Adversarial Corruption and Heavy Tails",
            "url": "https://arxiv.org/abs/2205.08494"
          }
        ]
      },
      {
        "title": "The smallest eigenvalue needs less",
        "why": "Portfolio optimisers invert the covariance matrix, so the lower edge matters most. Koltchinskii and Mendelson prove lower bounds on the smallest singular value under a condition only slightly stronger than two moments and without any assumption on the length of the vector. This is the strong form of the one-sided effect seen in the last lesson.",
        "refs": [
          {
            "label": "Koltchinskii & Mendelson (2013) — Bounding the smallest singular value of a random matrix without concentration",
            "url": "https://arxiv.org/abs/1312.3580"
          }
        ]
      },
      {
        "title": "Matrix concentration beyond independent sums",
        "why": "Matrix versions of Freedman's inequality, by Oliveira and by Tropp, cover martingale differences, which is the natural setting for daily returns with changing volatility. Bandeira, Boedihardjo and van Handel explain when the logarithm in matrix Bernstein is an artefact: it is sharp for commuting summands and can disappear when the summands are far from commuting.",
        "refs": [
          {
            "label": "Tropp (2011) — Freedman's inequality for matrix martingales",
            "url": "https://arxiv.org/abs/1101.3039"
          },
          {
            "label": "Oliveira (2009) — Concentration of the adjacency matrix and of the Laplacian in random graphs with independent edges",
            "url": "https://arxiv.org/abs/0911.0600"
          },
          {
            "label": "Bandeira, Boedihardjo & van Handel (2021) — Matrix Concentration Inequalities and Free Probability",
            "url": "https://arxiv.org/abs/2108.06312"
          }
        ]
      },
      {
        "title": "Elliptical returns and the noise benchmark",
        "why": "El Karoui derives a Marchenko–Pastur-type system of equations for the limiting spectrum of elliptical data; its solution is in general not the usual law. Frahm and Jaekel argue the same for financial data and propose a robust scatter estimator for which the law holds again. Any rule that counts eigenvalues above the Marchenko–Pastur edge inherits the problem.",
        "refs": [
          {
            "label": "El Karoui (2009) — Concentration of measure and spectra of random matrices: Applications to correlation matrices, elliptical distributions and beyond",
            "url": "https://arxiv.org/abs/0912.1950"
          },
          {
            "label": "Frahm & Jaekel (2005) — Random matrix theory and robust covariance matrix estimation for financial data",
            "url": "https://arxiv.org/abs/physics/0503007"
          }
        ]
      }
    ],
    "openQuestions": [
      "The theorems compare the estimate with one fixed Σ. What is the right error bound when the target is next month's covariance matrix, and which window length does it suggest?",
      "Is there a useful data-driven estimate of the constant K for a return panel, or is it as hard to estimate as the tail itself?",
      "Truncating large days improves operator norm error in simulations with a known Σ. Does it improve out-of-sample portfolio variance on real data, where the large days are also the informative ones?",
      "How much of the logarithm in matrix Bernstein is real for covariance matrices with factor structure?",
      "The factor-model bound is relative to the model. Can the error from wrong exposures and correlated residuals be bounded from data, uniformly over the portfolios an optimiser would choose?"
    ],
    "brainstorm": [
      "Write down, for the last risk model you used, n, p, the effective rank and the largest day. Which of the theorems says anything about it?",
      "Take a hedged portfolio from your book. Is its variance estimate closer to the fixed-portfolio error √(2/n) or to the worst case? How would you find out without knowing Σ?",
      "Which of your covariance inputs are really minima or maxima over many directions, and were they reported with the error of a single number?",
      "Invent a distribution of returns for which every stock looks Gaussian and the sample covariance matrix is still bad.",
      "If you could add either 100 days of history or one more reliable factor to your risk model, which would lower the worst relative error more? Put numbers on both."
    ]
  }
}
);
