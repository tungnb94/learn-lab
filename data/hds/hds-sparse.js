LAB.module("hds", {
  "id": "hds-sparse",
  "order": 5,
  "title": "Sparse regression",
  "summary": "What can be learned when there are more variables than observations but few of them matter. Least squares under constraints, thresholding, the lasso with its slow and fast rates, support recovery, and lower bounds that hold for every method. The thread to follow: compare the estimator with the truth, separate noise from error by a dual norm, then use the structure of the error.",
  "sources": [
    {
      "label": "Rigollet & Hütter — High-Dimensional Statistics, lecture notes (RH), ch. 2 and §4.1–4.5",
      "url": "https://arxiv.org/abs/2310.19244"
    },
    {
      "label": "Vershynin (2026) — High-Dimensional Probability, 2nd ed. (HDP), §9.4–9.5",
      "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf"
    },
    {
      "label": "Zhao & Yu (2006) — On Model Selection Consistency of Lasso",
      "url": "https://www.jmlr.org/papers/volume7/zhao06a/zhao06a.pdf"
    },
    {
      "label": "Wainwright (2006 preprint, published 2009) — Sharp thresholds for high-dimensional and noisy recovery of sparsity",
      "url": "https://arxiv.org/abs/math/0605740"
    },
    {
      "label": "Raskutti, Wainwright & Yu (2010) — Restricted Eigenvalue Properties for Correlated Gaussian Designs",
      "url": "https://www.jmlr.org/papers/volume11/raskutti10a/raskutti10a.pdf"
    }
  ],
  "lessons": [
    {
      "id": "hds-sparse-1",
      "title": "Least squares in fixed design",
      "minutes": 80,
      "links": [
        {
          "label": "RH §2.1–2.2",
          "url": "https://arxiv.org/abs/2310.19244"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The loss is $\\frac1n\\|X(\\hat\\theta-\\theta^*)\\|_2^2$. It is not the residual sum of squares, and it says nothing about new rows.</li><li>The pattern “compare with the truth, then take a supremum”. It has three versions here: a subspace, a polytope, a union of subspaces.</li><li>Where the unknown direction of the error is replaced by a maximum over all possible directions. That step costs the dimension.</li><li>In the $\\ell_0$ case, count the subspaces. Why $2k$ and not $k$?</li></ul><h3>Predict before you read</h3><ol><li>With $p$ variables, $n$ observations and unit noise, how large is the average loss of least squares? Does it depend on the correlation of the columns?</li><li>Searching over all pairs among $30$ variables: by what factor does the loss grow compared with knowing the pair?</li><li>When is the $\\ell_1$ constraint better than no constraint at all?</li></ol><h3>Leave with</h3><p>Dimension costs $\\sigma^2r/n$, an $\\ell_1$ ball costs $\\sigma R\\sqrt{\\log p/n}$, a search for $k$ variables costs $\\sigma^2k\\log(ep/k)/n$.</p><h3>Equity-QR angle</h3><p>The third formula is the price of a specification search. It depends on the number of models you could have chosen, not on the number you looked at with care.</p>"
    },
    {
      "id": "hds-sparse-2",
      "title": "The sequence model, thresholding, and the BIC estimator",
      "minutes": 85,
      "links": [
        {
          "label": "RH §2.3–2.4 up to Theorem 2.14, Problems 2.4 and 2.6",
          "url": "https://arxiv.org/abs/2310.19244"
        },
        {
          "label": "On this site: selection bias and hurdles for many trials",
          "url": "#/m/fml-backtest-overfitting/learn/3"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>One event, $\\max_j|\\xi_j|\\le\\tau$, carries all the probability. The rest is a case distinction.</li><li>The sum $\\sum_j\\min(\\theta_j^{*2},\\tau^2)$. It is the honest measure of difficulty; $k\\tau^2$ is only its worst case.</li><li>In the BIC proof the penalty is placed inside the union bound, so that it pays for the number of models of each size.</li></ul><h3>Predict before you read</h3><ol><li>Coefficients of what size are the most expensive to estimate: zero, half the threshold, the threshold, three times the threshold?</li><li>Hard or soft: which is better for strong coefficients, and why?</li><li>Why must a penalty per variable grow with $p$?</li></ol><h3>Leave with</h3><p>With orthogonal columns, thresholding at $\\sigma\\sqrt{2\\log p/n}$ adapts to unknown sparsity. BIC does the same for any design, at the price of a combinatorial search.</p><h3>Equity-QR angle</h3><p>A $t$-hurdle is a hard threshold. It protects you from noise and destroys a portfolio of many weak signals.</p>"
    },
    {
      "id": "hds-sparse-3",
      "title": "The lasso: basic inequality and the slow rate",
      "minutes": 85,
      "links": [
        {
          "label": "RH §2.4, Theorem 2.15",
          "url": "https://arxiv.org/abs/2310.19244"
        },
        {
          "label": "On this site: ISTA, FISTA and the elastic net",
          "url": "#/m/cvx-first-order/learn/5"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The basic inequality uses only that the lasso objective at $\\hat\\theta$ is not above its value at $\\theta^*$. No probability.</li><li>Hölder with the pair $\\ell_1,\\ell_\\infty$. The dual norm of the penalty decides how large the noise looks.</li><li>The scaling of the objective. The penalty of one paper is $2n$ times that of another.</li></ul><h3>Predict before you read</h3><ol><li>What does the theorem assume about the correlation of the columns?</li><li>Two variables with correlation $0.99$ and true coefficients $(a,-a)$. What does the lasso return?</li><li>When $n$ is multiplied by four, by how much does the slow bound fall? And the actual loss for a good design?</li></ol><h3>Leave with</h3><p>Penalty at the level of the noise maximum gives $\\mathrm{MSE}\\le4\\tau\\|\\theta^*\\|_1$ for every design. You should be able to write the proof without notes.</p><h3>Equity-QR angle</h3><p>The penalty is a detection limit on the correlation with the residual. Spreads between similar characteristics lie below it unless you enter them as one variable.</p>"
    },
    {
      "id": "hds-sparse-4",
      "title": "The fast rate, support recovery, and correlated designs",
      "minutes": 120,
      "links": [
        {
          "label": "RH §2.4, Lemma 2.17 to Theorem 2.22",
          "url": "https://arxiv.org/abs/2310.19244"
        },
        {
          "label": "Zhao & Yu (2006)",
          "url": "https://www.jmlr.org/papers/volume7/zhao06a/zhao06a.pdf"
        },
        {
          "label": "Wainwright (2006)",
          "url": "https://arxiv.org/abs/math/0605740"
        },
        {
          "label": "Raskutti, Wainwright & Yu (2010)",
          "url": "https://www.jmlr.org/papers/volume11/raskutti10a/raskutti10a.pdf"
        },
        {
          "label": "HDP §9.4–9.5",
          "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>Doubling the penalty turns the basic inequality into a cone condition. This is the main trick of the module.</li><li>Four design conditions of different strength: incoherence, restricted eigenvalues, restricted nullspace, irrepresentability. For each: which conclusion needs it?</li><li>The irrepresentable condition contains the signs of $\\theta^*$ and no sample size.</li><li>In the simulation tables, compare the prediction columns with the selection columns.</li></ul><h3>Predict before you read</h3><ol><li>All pairs of variables have correlation $0.5$. Does the fast rate survive?</li><li>A composite of four true signals is offered as a fifth variable. Will more data make the lasso drop it?</li><li>Two independent samples, five correlated variables per group. What share of the selected variables is common to both?</li></ol><h3>Leave with</h3><p>Fast rate: $9k\\tau^2/\\kappa$. Prediction needs little, coefficients need restricted eigenvalues, selection needs irrepresentability and strong coefficients.</p><h3>Equity-QR angle</h3><p>Use a lasso on correlated characteristics as a forecaster. Its list of variables is close to a random draw from each group.</p>"
    },
    {
      "id": "hds-sparse-5",
      "title": "Minimax lower bounds: two hypotheses",
      "minutes": 80,
      "links": [
        {
          "label": "RH §4.1–4.3",
          "url": "https://arxiv.org/abs/2310.19244"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The direction of the reduction: a good estimator gives a good test. So a hard testing problem means a hard estimation problem.</li><li>Two jobs of the two points: far apart for the loss, close together for the data.</li><li>Why KL is used although total variation is the exact quantity.</li><li>The corrected constant $2\\alpha^2$ in the final theorem, and the midpoint estimator that refutes the printed one.</li></ul><h3>Predict before you read</h3><ol><li>Two normal means are one standard error apart. What is the smallest possible maximum error probability of a test?</li><li>Can a lower bound be proved for one fixed $\\theta$?</li><li>Could two points ever give a bound that grows with $p$?</li></ol><h3>Leave with</h3><p>No estimator can be better than about half the distance between two parameters that the data cannot tell apart.</p><h3>Equity-QR angle</h3><p>To separate a Sharpe ratio of $0.5$ from zero with $5\\%$ errors takes $43$ years for every method that sees only the returns.</p>"
    },
    {
      "id": "hds-sparse-6",
      "title": "(Optional) Many hypotheses: Fano and sparse rates",
      "minutes": 90,
      "links": [
        {
          "label": "RH §4.4–4.5",
          "url": "https://arxiv.org/abs/2310.19244"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>Fano compares the average success probability with $\\frac1M$. Find the two uses of convexity.</li><li>The probabilistic method: random vectors are well separated, so well separated vectors exist.</li><li>The scaling of the packing: distances of order $\\sqrt{\\log M}$ standard errors.</li><li>In the sparse construction the logarithm comes from the number of supports.</li></ul><h3>Predict before you read</h3><ol><li>With $M$ equally likely hypotheses at pairwise KL distance $\\frac14\\log M$, is the right one usually found?</li><li>How many binary vectors of length $p$ can differ pairwise in a quarter of the places: about $p$, $p^2$ or $e^{cp}$?</li><li>Is the factor $\\log(ep/k)$ in best subset selection a weakness of the proof?</li></ol><h3>Leave with</h3><p>The logarithm is the price of not knowing the support. No method avoids it.</p><h3>Equity-QR angle</h3><p>Finding the one good strategy among $N$ takes time of order $\\log N/s^2$ for Sharpe ratio $s$. A better selection algorithm cannot change that; fewer candidates or more information can.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Least squares",
      "formula": "\\Pr\\Big(\\mathrm{MSE}\\ge\\tfrac{4\\sigma^2}n\\big(\\tfrac r2\\log2+\\log\\tfrac1\\delta\\big)\\Big)\\le\\delta,\\qquad\\mathbb E\\,\\mathrm{MSE}=\\frac{\\sigma^2r}n\\ \\text{(uncorrelated, homoskedastic noise)}",
      "note": "r = rank of X. Holds for every correlation of the columns."
    },
    {
      "term": "ℓ₁-constrained least squares",
      "formula": "\\|\\theta^*\\|_1\\le R,\\ \\|X_j\\|_2\\le\\sqrt n:\\quad\\mathbb E\\,\\mathrm{MSE}\\le4R\\sigma\\sqrt{\\frac{2\\log(2p)}n}",
      "note": "Maximum over 2p vertices. Better than σ²p/n for large p and small R."
    },
    {
      "term": "Best subset of size k",
      "formula": "\\mathrm{MSE}\\lesssim\\frac{\\sigma^2}n\\Big(k\\log\\frac{ep}k+\\log\\frac1\\delta\\Big)",
      "note": "The error lies in one of C(p,2k) subspaces of dimension 2k."
    },
    {
      "term": "Thresholds",
      "formula": "\\hat\\theta^{\\mathrm{hard}}_j=y_j\\mathbf 1[|y_j|\\gt u],\\qquad\\hat\\theta^{\\mathrm{soft}}_j=\\operatorname{sign}(y_j)(|y_j|-u)_+",
      "note": "ℓ₀ and ℓ₁ penalised least squares for orthogonal columns. Hard: no bias when kept. Soft: bias u."
    },
    {
      "term": "Thresholding bound",
      "formula": "\\tau=\\sigma\\sqrt{\\tfrac{2\\log(2p/\\delta)}n},\\ u=2\\tau:\\quad\\|\\hat\\theta^{\\mathrm{hard}}-\\theta^*\\|_2^2\\le9\\sum_j\\min(\\theta_j^{*2},\\tau^2)",
      "note": "Deterministic once max|ξ| ≤ τ."
    },
    {
      "term": "BIC-type penalty",
      "formula": "\\min_\\theta\\tfrac1n\\|Y-X\\theta\\|_2^2+\\tau^2\\|\\theta\\|_0,\\quad\\tau^2\\asymp\\frac{\\sigma^2\\log(ep)}n\\ \\Rightarrow\\ \\mathrm{MSE}\\lesssim\\frac{\\sigma^2}n\\Big(s\\log(ep)+\\log\\frac1\\delta\\Big)",
      "note": "Any design, s unknown. Traditional BIC has log n in place of log p."
    },
    {
      "term": "Lasso and KKT",
      "formula": "\\min_\\theta\\tfrac1n\\|Y-X\\theta\\|_2^2+2\\tau\\|\\theta\\|_1:\\quad\\tfrac1nX_j^T(Y-X\\hat\\theta)=\\tau\\operatorname{sign}\\hat\\theta_j\\ \\text{or}\\ |\\cdot|\\le\\tau\\ \\text{if}\\ \\hat\\theta_j=0",
      "note": "scikit-learn's alpha equals τ. Zhao and Yu's λ equals 2nτ."
    },
    {
      "term": "Basic inequality",
      "formula": "\\tfrac1n\\|X\\Delta\\|_2^2\\le\\tfrac2n\\varepsilon^TX\\Delta+2\\tau\\big(\\|\\theta^*\\|_1-\\|\\hat\\theta\\|_1\\big),\\qquad\\Delta=\\hat\\theta-\\theta^*",
      "note": "Compare objective values and expand. No probability, no design condition."
    },
    {
      "term": "Slow rate",
      "formula": "\\tau\\ge\\tfrac1n\\|X^T\\varepsilon\\|_\\infty\\ \\Rightarrow\\ \\mathrm{MSE}\\le4\\tau\\|\\theta^*\\|_1",
      "note": "Every design. The KKT conditions improve 4 to 2."
    },
    {
      "term": "Cone",
      "formula": "\\tau\\ge\\tfrac2n\\|X^T\\varepsilon\\|_\\infty\\ \\Rightarrow\\ \\tfrac1n\\|X\\Delta\\|_2^2\\le3\\tau\\|\\Delta_S\\|_1-\\tau\\|\\Delta_{S^c}\\|_1\\ \\Rightarrow\\ \\|\\Delta_{S^c}\\|_1\\le3\\|\\Delta_S\\|_1",
      "note": "S = support of θ*. The second half of the penalty creates the negative term."
    },
    {
      "term": "Restricted eigenvalue and fast rate",
      "formula": "\\tfrac1n\\|X\\theta\\|_2^2\\ge\\kappa\\|\\theta\\|_2^2\\ \\text{on the cone}\\ \\Rightarrow\\ \\mathrm{MSE}\\le\\frac{9k\\tau^2}\\kappa,\\ \\ \\|\\Delta\\|_2^2\\le\\frac{9k\\tau^2}{\\kappa^2},\\ \\ \\|\\Delta\\|_1\\le\\frac{12k\\tau}\\kappa",
      "note": "Entries of XᵀX/n − I below 1/(32k) give κ = 1/2. Equal correlation ρ gives κ ≥ 1 − ρ."
    },
    {
      "term": "Irrepresentable condition",
      "formula": "\\big\\|X_{S^c}^TX_S(X_S^TX_S)^{-1}\\operatorname{sign}(\\theta_S^*)\\big\\|_\\infty\\le1-\\eta",
      "note": "Regress each irrelevant variable on the relevant ones and add the coefficients with signs. No sample size in it."
    },
    {
      "term": "Support recovery threshold",
      "formula": "X_{ij}\\sim N(0,1)\\ \\text{i.i.d.}:\\quad n\\approx2k\\log(p-k)+k",
      "note": "Below it the lasso misses the signed support, above it finds it (minimum signal condition)."
    },
    {
      "term": "Total variation",
      "formula": "1-\\mathrm{TV}(P,Q)=\\int\\min(p,q)=\\min_\\psi\\{P(\\psi=1)+Q(\\psi=0)\\}",
      "note": "Gaussians Δ standard deviations apart: TV = 2Φ(Δ/2) − 1."
    },
    {
      "term": "KL divergence",
      "formula": "\\mathrm{KL}\\big(N(\\theta,s^2I),N(\\theta',s^2I)\\big)=\\frac{\\|\\theta-\\theta'\\|_2^2}{2s^2},\\qquad\\mathrm{TV}\\le\\sqrt{\\mathrm{KL}/2}",
      "note": "Non-negative, convex, additive over independent observations."
    },
    {
      "term": "Two-point bound",
      "formula": "\\|\\theta_0-\\theta_1\\|_2^2=\\frac{8\\alpha^2\\sigma^2}n\\ \\Rightarrow\\ \\inf_{\\hat\\theta}\\max_j\\Pr_{\\theta_j}\\Big(\\|\\hat\\theta-\\theta_j\\|_2^2\\ge\\frac{2\\alpha^2\\sigma^2}n\\Big)\\ge\\tfrac12-\\alpha",
      "note": "α², not α as printed in RH Theorem 4.9."
    },
    {
      "term": "Fano",
      "formula": "\\frac1M\\sum_jP_j(\\psi\\ne j)\\ge1-\\frac{\\frac1{M^2}\\sum_{i,j}\\mathrm{KL}(P_i,P_j)+\\log2}{\\log M}",
      "note": "Many hypotheses, each pair close, none identifiable."
    },
    {
      "term": "Minimax rates",
      "formula": "\\mathbf R^p:\\ \\frac{\\sigma^2p}n,\\qquad\\|\\theta\\|_0\\le k:\\ \\frac{\\sigma^2k}n\\log\\frac{ep}k",
      "note": "Gaussian sequence model. The logarithm is the cost of the unknown support."
    }
  ],
  "flashcards": [
    {
      "q": "Least squares with rank $r$: what is the expected fixed-design MSE, and does collinearity change it?",
      "a": "$\\sigma^2r/n$ for uncorrelated noise with variance $\\sigma^2$. Collinearity does not change it. It changes the error of the coefficients."
    },
    {
      "q": "Why does best subset selection of size $k$ involve $\\binom p{2k}$ subspaces?",
      "a": "The error $\\hat\\theta-\\theta^*$ is a difference of two $k$-sparse vectors, so it has up to $2k$ non-zero entries, in an unknown place."
    },
    {
      "q": "Hard threshold at $2\\tau$ with $\\max|\\xi_j|\\le\\tau$: why is each error at most $3\\min(|\\theta_j^*|,\\tau)$?",
      "a": "Kept: the error is $|\\xi_j|\\le\\tau$ and $|\\theta_j^*|\\gt\\tau$. Dropped: the error is $|\\theta_j^*|\\le2\\tau+\\tau$."
    },
    {
      "q": "What are the traditional BIC and the high-dimensional penalty per variable?",
      "a": "$\\sigma^2\\log n$ against a multiple of $\\sigma^2\\log p$ (in units of the residual sum of squares). Only the second pays for a search among $p$ candidates."
    },
    {
      "q": "State the basic inequality of the lasso (objective $\\frac1n\\|Y-X\\theta\\|_2^2+2\\tau\\|\\theta\\|_1$).",
      "a": "$\\frac1n\\|X\\Delta\\|_2^2\\le\\frac2n\\varepsilon^TX\\Delta+2\\tau(\\|\\theta^*\\|_1-\\|\\hat\\theta\\|_1)$ with $\\Delta=\\hat\\theta-\\theta^*$."
    },
    {
      "q": "What does the slow rate $4\\tau\\|\\theta^*\\|_1$ assume about the design?",
      "a": "Only column norms at most $\\sqrt n$. Columns may be identical, $p$ may exceed $n$, and $\\theta^*$ need not be sparse."
    },
    {
      "q": "Why must $\\tau$ be twice the noise level for the fast rate?",
      "a": "One half beats $\\frac1n\\|X^T\\varepsilon\\|_\\infty$. The other half leaves $-\\tau\\|\\Delta_{S^c}\\|_1$, which puts $\\Delta$ in the cone $\\|\\Delta_{S^c}\\|_1\\le3\\|\\Delta_S\\|_1$."
    },
    {
      "q": "Where does $\\sqrt k$ enter the fast rate?",
      "a": "$\\|\\Delta_S\\|_1\\le\\sqrt k\\|\\Delta_S\\|_2$. Then RE bounds $\\|\\Delta\\|_2$ by $\\|X\\Delta\\|_2/\\sqrt{n\\kappa}$, and one factor of the loss cancels."
    },
    {
      "q": "Restricted eigenvalues for equal correlation $\\rho\\gt0$ between all pairs?",
      "a": "$\\kappa\\ge1-\\rho$ for every $k$, since $\\rho\\mathbf 1\\mathbf 1^T$ only adds. Incoherence fails."
    },
    {
      "q": "Give a design with good restricted eigenvalues where the lasso cannot select the right variables.",
      "a": "$k$ independent signals with equal signs and a composite with correlation $\\frac1{2\\sqrt k}$ to each. The smallest eigenvalue is $\\frac12$, the irrepresentable sum is $\\frac{\\sqrt k}2$, above one for $k\\gt4$."
    },
    {
      "q": "Two identical columns: what do lasso, ridge and elastic net do with the weight?",
      "a": "Lasso: any split with equal signs is optimal. Ridge and elastic net: equal split."
    },
    {
      "q": "Why does an accurate estimator give an accurate test?",
      "a": "Choose the nearest candidate. If it is wrong, the estimate is at least half the distance between two candidates away from the truth."
    },
    {
      "q": "Smallest possible maximum error between $N(0,1)$ and $N(\\Delta,1)$?",
      "a": "$\\Phi(-\\Delta/2)$. For $\\Delta=1$ it is $31\\%$, for $\\Delta=2$ it is $16\\%$, and $5\\%$ needs $\\Delta=3.29$."
    },
    {
      "q": "Why is KL and not TV used in lower bounds?",
      "a": "KL adds up over independent observations, is convex, and has a closed form for Gaussians. Pinsker's inequality brings it back to TV."
    },
    {
      "q": "Fano in words.",
      "a": "With $M$ hypotheses, a test succeeds on average with probability at most (average pairwise KL + $\\log2$) divided by $\\log M$."
    },
    {
      "q": "Why is $\\log\\frac{ep}k$ unavoidable in sparse estimation?",
      "a": "There are more than $\\exp\\big(\\frac k8\\log(1+\\frac p{2k})\\big)$ well separated $k$-sparse vectors at mutual distance about $\\sigma\\sqrt{k\\log(p/k)/n}$. The data cannot tell which one is true."
    }
  ],
  "projects": [
    {
      "id": "hds-sparse-p1",
      "title": "Theory against practice: exact lasso losses under five designs",
      "level": "core",
      "hours": "6–9",
      "goal": "Measure how the lasso's loss compares with its slow and fast bounds, and find out which design property decides between them. You should finish able to look at a correlation matrix and say what the lasso will do well and what it will do badly. An AI assistant can write the code; you predict every table first and explain each gap.",
      "data": "None. Everything is simulated with known coefficients. Any lasso solver will do; scikit-learn's alpha is τ of this module.",
      "steps": [
        "Write a check of the KKT conditions: selected variables have residual correlation ±τ, the others at most τ. Run it on every fit.",
        "Independent Gaussian design with columns scaled to norm √n: p = 500, five coefficients ±0.3, σ = 1, δ = 0.05, n = 250, 1,000 and 4,000, at least 200 repetitions with a new design each time. Use τ = σ√(2 log(2p/δ)/n) and twice that value. Compare losses with 4τ‖θ*‖₁ and 9kτ².",
        "Two variables with correlation ρ and coefficients (a, −a), a = τ/(2(1 − ρ)), n = 100. Compute how often the lasso returns zero, and the mean loss for ρ = 0.9, 0.99, 0.999.",
        "Exact equal correlation: build X with XᵀX/n = (1 − ρ)I + ρ11ᵀ from a QR decomposition. n = 400, p = 200, coefficients (1, −1, 1, −1, 1), ρ = 0, 0.5, 0.9. Report prediction loss, ‖Δ‖₂², ‖Δ‖₁ and the three bounds with κ = 1 − ρ.",
        "Repeat step 4 with all coefficients equal to +1. Before running: which of the three errors changes most?",
        "For each design plot the loss against τ on a grid. Mark the theoretical τ, the best τ and the value chosen by cross-validation.",
        "Write one page: which bound has the right rate, which constant is useless, and which design property explains the ranking?"
      ],
      "deliverables": [
        "KKT checker with tests.",
        "Three tables: independent, two collinear, equal correlation, each with predictions made before the run.",
        "Figure: loss against τ for the five designs with the three marks.",
        "The one-page note."
      ],
      "acceptance": [
        "The KKT check passes on every fit with a tolerance of 1e-4.",
        "Independent design, τ at the noise level: mean loss about 0.35, 0.10 and 0.026 for n = 250, 1,000 and 4,000 (within 20%), against slow bounds 1.69, 0.84 and 0.42. Multiplying n by 4 divides the loss by about 3.3 to 4 and the bound by 2.",
        "With twice that τ the losses are about 0.45, 0.38 and 0.10 (within 10%). At n = 250 the lasso returns zero almost always, and the loss is that of predicting zero, θ*ᵀ(XᵀX/n)θ*: 0.45 on average, between about 0.37 and 0.53 for a single design. The bounds 9kτ² are 14.3, 3.6 and 0.89.",
        "Two collinear variables, ρ = 0.99: the lasso is exactly zero in 86% of the samples (±3 points with 1,000 samples) and the mean loss is about 4.4, against 0.02 for least squares.",
        "Equal correlation 0, 0.5, 0.9: mean prediction loss about 0.91, 1.70, 0.53 and mean ‖Δ‖₂² about 0.91, 3.37, 3.94 (within 10%; 400 noise draws in the check run). No bound is violated."
      ],
      "extensions": [
        "Replace normal noise by t₃ noise with the same variance. Which line of the proof fails first, and at what n does it stop to matter?",
        "Add the square-root lasso, whose penalty does not depend on σ, and compare the two when σ is wrong by a factor of two."
      ]
    },
    {
      "id": "hds-sparse-p2",
      "title": "Selecting signals that share factors: raw lasso against factor-adjusted lasso",
      "level": "stretch",
      "hours": "8–12",
      "goal": "Signals in a library load on a few common factors with different strengths. Study what this does to selection, and test the remedy of Fan, Ke and Wang: remove the leading principal components from predictors and response, then run the lasso on the rest. The interesting part is to find where the remedy fails.",
      "data": "Simulation first: X = FBᵀ + U with K = 2 standard normal factors, loadings N(0, B²) that are fixed across samples, standard normal U, p = 200, n = 250, five coefficients of 0.5 on the first five variables, σ = 1. Optional second part: your own panel of standardised characteristics.",
      "steps": [
        "Compute the irrepresentable sum from the population correlation matrix for B = 0, 0.5, 1, 2 and several draws of the loadings.",
        "Raw lasso: scale columns, compute the whole path on 80 penalties, record whether any point of the path has exactly the right signed support, and the number of false variables at the first point where all five true ones are in.",
        "Factor-adjusted lasso: project X and Y on the orthogonal complement of the first K left singular vectors of X, then do the same.",
        "Before running: write down for which B the raw lasso fails, and which quantity from step 1 predicts it.",
        "Break the remedy: smaller n, too few or too many removed components, a coefficient on the factor itself, weak factors that principal components cannot find (an earlier module on spiked covariance matrices gives the threshold).",
        "Compare out-of-sample prediction of the two methods as well. Does better selection mean better forecasts?",
        "Optional: on real characteristics, count how often each variable is selected in 50 half-samples, raw and adjusted."
      ],
      "deliverables": [
        "Table: B, irrepresentable sum, recovery rate and false positives, raw and adjusted.",
        "A figure of recovery rate against the irrepresentable sum over many random loadings.",
        "A list of failures of the adjusted method, each with its cause.",
        "One page on what this implies for reading published lasso selections."
      ],
      "acceptance": [
        "B = 0: both methods have the right model on the path in at least 95% of 100 samples.",
        "B = 1: the adjusted path contains the right model in at least 95% of the samples for every draw of the loadings (check runs with 100 samples: 98 to 100% in six draws). The raw path does so in at most 3% of the samples whenever the irrepresentable sum exceeds 1 (check runs: sums 1.24, 1.38 and 1.71 gave 0%, 1% and 0%).",
   "A sum below 1 does not guarantee success at n = 250: draws with sums 0.08, 0.19 and 0.74 gave raw recovery in 0%, 72% and 42% of the samples. The note explains the first case: the five true variables are nearly collinear through the factors (smallest eigenvalue of their correlation matrix 0.09), so the shrinkage bias exceeds the coefficients at every penalty that controls the noise. With n = 1,000 the same draw gives 95%.",
        "B = 2, loadings with a sum above 1.1: raw 0% with about 10 to 15 false variables (median) at the first point of the path where all true ones are in; adjusted at least 95% with a median of 0.",
        "With n = 100 and B = 1 the adjusted method also fails often (34% and 42% recovery in two check runs), and the note explains why: too few observations for the signal, not correlation."
      ],
      "extensions": [
        "Let the true coefficients have alternating signs and explain what changes in the irrepresentable sum.",
        "Replace the lasso by the elastic net and by Slope in both versions."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The rates of this module are settled for Gaussian noise and well-behaved designs. Work continues on what the rates leave open: confidence statements after selection, the gap between what is possible and what is computable, tuning without knowledge of σ and k, and designs with strong common factors. In asset pricing the first question is whether sparsity is the right assumption at all, and the published evidence points in different directions.",
    "threads": [
      {
        "title": "Inference for single coefficients",
        "why": "The lasso gives biased estimates without standard errors. The debiased (desparsified) lasso adds a correction step and gives confidence intervals for single coefficients under sparsity conditions. A different route controls false discoveries: Slope was built for this, while Su, Bogdan and Candès show that on the lasso path false discoveries appear early even for strong signals and independent designs.",
        "refs": [
          {
            "label": "van de Geer, Bühlmann, Ritov & Dezeure (2014) — On asymptotically optimal confidence regions and tests for high-dimensional models",
            "url": "https://arxiv.org/abs/1303.0518"
          },
          {
            "label": "Su, Bogdan & Candès (2015) — False Discoveries Occur Early on the Lasso Path",
            "url": "https://arxiv.org/abs/1511.01957"
          },
          {
            "label": "Bogdan et al. (2015) — SLOPE: adaptive variable selection via convex optimization",
            "url": "https://arxiv.org/abs/1407.3824"
          }
        ]
      },
      {
        "title": "Statistics against computation",
        "why": "Best subset selection needs no design condition, the lasso does. Zhang, Wainwright and Jordan show that this gap is not an accident: under a complexity assumption no polynomial-time method closes it, and for a broad class of penalised estimators the slow rate cannot be avoided for some designs. In the other direction, mixed-integer solvers made best subset practical for moderate sizes.",
        "refs": [
          {
            "label": "Zhang, Wainwright & Jordan (2014) — Lower bounds on the performance of polynomial-time algorithms for sparse linear regression",
            "url": "https://arxiv.org/abs/1402.1918"
          },
          {
            "label": "Zhang, Wainwright & Jordan (2015) — Optimal prediction for sparse linear models? Lower bounds for coordinate-separable M-estimators",
            "url": "https://arxiv.org/abs/1503.03188"
          },
          {
            "label": "Bertsimas, King & Mazumder (2016) — Best Subset Selection via a Modern Optimization Lens",
            "url": "https://arxiv.org/abs/1507.03133"
          }
        ]
      },
      {
        "title": "Which method predicts best at low signal-to-noise?",
        "why": "Hastie, Tibshirani and Tibshirani compare best subset, forward selection, lasso and relaxed lasso over a wide range of signal strengths. The winner changes with the signal-to-noise ratio, and shrinkage helps when it is low. Return prediction is at the low end.",
        "refs": [
          {
            "label": "Hastie, Tibshirani & Tibshirani (2017) — Extended Comparisons of Best Subset Selection, Forward Stepwise Selection, and the Lasso",
            "url": "https://arxiv.org/abs/1707.08692"
          }
        ]
      },
      {
        "title": "Correlated and factor-driven designs",
        "why": "Dalalyan, Hebiri and Lederer connect the lasso's prediction error to the correlation structure in both directions: strong correlation can help or hurt. Fan, Ke and Wang remove latent factors before selection. For characteristics of stocks, where a few factors dominate, this is the relevant case.",
        "refs": [
          {
            "label": "Dalalyan, Hebiri & Lederer (2014) — On the Prediction Performance of the Lasso",
            "url": "https://arxiv.org/abs/1402.1700"
          },
          {
            "label": "Fan, Ke & Wang (2016) — Factor-Adjusted Regularized Model Selection",
            "url": "https://arxiv.org/abs/1612.08490"
          }
        ]
      },
      {
        "title": "Sharp and adaptive rates",
        "why": "Bellec, Lecué and Tsybakov show that both the lasso with suitable tuning and Slope reach the rate (k/n) log(p/k) that the lower bound demands. Raskutti, Wainwright and Yu give minimax rates over ℓq balls for general designs, which covers many small coefficients instead of exact zeros.",
        "refs": [
          {
            "label": "Bellec, Lecué & Tsybakov (2018) — Slope meets Lasso: improved oracle bounds and optimality",
            "url": "https://arxiv.org/abs/1605.08651"
          },
          {
            "label": "Raskutti, Wainwright & Yu (2011) — Minimax rates of estimation for high-dimensional linear regression over ℓq-balls",
            "url": "https://arxiv.org/abs/0910.2042"
          }
        ]
      },
      {
        "title": "Is return predictability sparse?",
        "why": "Giannone, Lenza and Primiceri let the data choose between sparse and dense models in six economic applications and find that the posterior rarely concentrates on one sparse model. Kozak, Nagel and Santosh find that a few characteristic-based factors do not summarise the cross-section, while a few principal components do well. Chinco, Clark-Joseph and Ye find short-lived sparse signals at the one-minute horizon.",
        "refs": [
          {
            "label": "Giannone, Lenza & Primiceri (2021) — Economic predictions with big data: the illusion of sparsity",
            "url": "https://econpapers.repec.org/paper/ecbecbwps/20212542.htm"
          },
          {
            "label": "Kozak, Nagel & Santosh (2020) — Shrinking the cross-section",
            "url": "https://econpapers.repec.org/RePEc:eee:jfinec:v:135:y:2020:i:2:p:271-292"
          },
          {
            "label": "Chinco, Clark-Joseph & Ye (2019) — Sparse Signals in the Cross-Section of Returns",
            "url": "https://ideas.repec.org/p/nbr/nberwo/23933.html"
          }
        ]
      }
    ],
    "openQuestions": [
      "Sparse in which coordinates? A model can be dense in characteristics and sparse in their principal components. Is there a data-driven way to choose the coordinates before selecting, with a guarantee?",
      "The theory takes τ from the noise level. Practice takes it from cross-validation on dependent, overlapping, heteroskedastic returns. Which guarantee survives?",
      "Restricted eigenvalues cannot be verified from the data in general. What should a referee ask for instead?",
      "Selection is unstable among correlated characteristics. What is the right object to report: a group, a posterior over models, a projection?",
      "At daily signal-to-noise ratios the theoretical penalty returns the empty model. Is there a useful theory for the regime in which no single coefficient is detectable but the forecast is still worth trading?"
    ],
    "brainstorm": [
      "Take the last lasso you ran at work. Convert its penalty to τ and compare it with σ√(2 log p / n), using an effective n. Are you above or below the noise level?",
      "Choose five characteristics from your model and one composite of them. Compute the irrepresentable sum. Would the lasso keep the composite?",
      "Find a paper that says “the lasso selects X, so X matters”. Which condition of this module would make the sentence true, and could the authors have checked it?",
      "Your model has 200 weak signals. Estimate Σ min(θ², τ²) under a guess for the distribution of the true coefficients. Is thresholding or shrinkage the better tool?",
      "How many candidates did you exclude for economic reasons before the last search? What did this save, in terms of log N?"
    ]
  }
});
