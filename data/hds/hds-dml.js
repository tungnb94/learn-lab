LAB.module("hds", {
  "id": "hds-dml",
  "order": 10,
  "title": "Double/debiased machine learning",
  "summary": "How to estimate one coefficient with a standard error when the controls enter through functions learned by machine learning. Regress residuals on residuals, understand why this cancels the learners' errors to first order, and learn on one part of the data what is used on another. The thread to follow: the final error splits into noise, a product of two learning errors, and an overfitting term, and each has its own remedy.",
  "sources": [
    {
      "label": "Chernozhukov, Chetverikov, Demirer, Duflo, Hansen, Newey & Robins (2018) — Double/Debiased Machine Learning for Treatment and Structural Parameters (DML), arXiv version 7",
      "url": "https://arxiv.org/abs/1608.00060"
    },
    {
      "label": "Chernozhukov, Hansen, Kallus, Spindler & Syrgkanis — Applied Causal Inference Powered by ML and AI, ch. 1, 4, 5, 9",
      "url": "https://causalml-book.org/"
    },
    {
      "label": "Belloni, Chernozhukov & Hansen — Inference on Treatment Effects After Selection Amongst High-Dimensional Controls",
      "url": "https://arxiv.org/abs/1201.0224"
    }
  ],
  "lessons": [
    {
      "id": "hds-dml-1",
      "title": "Frisch-Waugh-Lovell and the bias of plugging in ML",
      "minutes": 85,
      "links": [
        {
          "label": "DML §1.1",
          "url": "https://arxiv.org/abs/1608.00060"
        },
        {
          "label": "CausalML book, ch. 1 (§1.4)",
          "url": "https://causalml-book.org/chapters/CausalML_chap_1.pdf"
        },
        {
          "label": "CausalML book, ch. 4 (§4.2–4.5)",
          "url": "https://causalml-book.org/chapters/CausalML_chap_4.pdf"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>Which assumption makes $\\theta_0$ a forecast coefficient and which one makes it causal. They are different.</li><li>In the proof of Frisch-Waugh-Lovell: why the residual of the long regression survives multiplication by $M$ unchanged.</li><li>The naive estimator is computed on a separate sample and is still biased. Note what splitting does and does not remove.</li><li>The control that is weak for the return and strong for the signal. It is the one that hurts.</li></ul><h3>Predict before you read</h3><ol><li>You regress factor-neutral returns on a raw signal, and factors explain half of the signal. By how much is the coefficient off?</li><li>A learner for $g_0$ converges at the rate $n^{-1/4}$. How does the naive $t$-statistic behave as $n$ grows?</li><li>One control is dropped when its $t$-statistic is below $1.96$. How low can the coverage of a $95\\%$ interval for the other coefficient fall?</li></ol><h3>Leave with</h3><p>The proof of Frisch-Waugh-Lovell from memory, and the bias formula $\\mathbb E[m_0(g_0-\\hat g)]/\\mathbb E D^2$.</p><h3>Equity-QR angle</h3><p>“Does the new signal add anything beyond the library?” is the question of this lesson. Neutralising the return alone answers it with the wrong number.</p>"
    },
    {
      "id": "hds-dml-2",
      "title": "Neyman orthogonality",
      "minutes": 75,
      "links": [
        {
          "label": "DML §2.1–2.2, §4.1",
          "url": "https://arxiv.org/abs/1608.00060"
        },
        {
          "label": "CausalML book, ch. 4 (§4.3)",
          "url": "https://causalml-book.org/chapters/CausalML_chap_4.pdf"
        },
        {
          "label": "CausalML book, ch. 9 (§9.4, App. 9.B)",
          "url": "https://causalml-book.org/chapters/CausalML_chap_9.pdf"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The derivative is taken of an expectation, at the true parameters, along a straight line of functions.</li><li>In the proof: which cross term is killed by $\\mathbb E[U\\mid X]=0$, which by $\\mathbb E[V\\mid X]=0$, and which survives.</li><li>The difference between the score with $\\ell$ and the score with $g$. Only one of them forgives a bad $\\hat m$.</li><li>Every general construction subtracts a projection. Find it each time.</li></ul><h3>Predict before you read</h3><ol><li>Both learners shrink by $20\\%$. Is the bias of the residual-on-residual estimator nearer to $20\\%$ or to $4\\%$ of the confounding?</li><li>$\\hat\\ell$ is perfect and $\\hat m$ is wrong. Is the estimator consistent?</li><li>Under which condition on $m_0$ is the naive score orthogonal?</li></ol><h3>Leave with</h3><p>$\\mathbb E\\psi=r^2\\,\\mathbb E[\\Delta_m(\\Delta_\\ell-\\theta_0\\Delta_m)]$ along the path, with its three-line proof.</p><h3>Equity-QR angle</h3><p>In the example of the lesson, two models with errors of $10\\%$, one for returns and one for the signal, beat a single model with an error of $5\\%$ used on returns only.</p>"
    },
    {
      "id": "hds-dml-3",
      "title": "Cross-fitting and the DML theorem",
      "minutes": 110,
      "links": [
        {
          "label": "DML §3 and §4.1",
          "url": "https://arxiv.org/abs/1608.00060"
        },
        {
          "label": "CausalML book, ch. 9 (§9.2, §9.4)",
          "url": "https://causalml-book.org/chapters/CausalML_chap_9.pdf"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The three terms $a^*$, $b^*$, $c^*$ and the single condition that controls each of them.</li><li>“Condition on the training data” turns learned functions into fixed ones. This is all that cross-fitting does for the proof.</li><li>$c^*$ needs consistency, $b^*$ needs a rate. Why is there no rate condition on $\\hat\\ell$ alone?</li><li>Where i.i.d. sampling is used. There are three places, and returns break each in a different way.</li></ul><h3>Predict before you read</h3><ol><li>A learner overfits returns in sample, and the signal equation is fitted smoothly. Is the coefficient too large or too small?</li><li>Errors of order $n^{-0.15}$ for the signal and $n^{-0.45}$ for returns: is the interval valid?</li><li>$500$ stocks, $120$ months, and a premium that varies from month to month. Which number decides the standard error?</li></ol><h3>Leave with</h3><p>The proof in three terms, and the product-rate condition $\\sqrt N\\|\\Delta_m\\|(\\|\\Delta_m\\|+\\|\\Delta_\\ell\\|)\\to0$.</p><h3>Equity-QR angle</h3><p>Folds and standard errors must follow the independent units. In a stock panel these are closer to months than to stock-months.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Partially linear model",
      "formula": "Y=D\\theta_0+g_0(X)+U,\\ \\mathbb E[U\\mid X,D]=0;\\qquad D=m_0(X)+V,\\ \\mathbb E[V\\mid X]=0",
      "note": "The second equation defines V. The first assumes one linear, constant effect."
    },
    {
      "term": "Causal reading",
      "formula": "Y=Y(D),\\quad D\\perp Y(d)\\mid X,\\quad\\mathbb E V^2\\gt0",
      "note": "Consistency, ignorability, overlap. Ignorability cannot be tested."
    },
    {
      "term": "Omitted confounder A with effect α",
      "formula": "\\theta_0+\\alpha\\,\\frac{\\mathbb E[VA]}{\\mathbb E V^2}",
      "note": "No learner for X changes this."
    },
    {
      "term": "Frisch-Waugh-Lovell",
      "formula": "\\hat\\theta=\\frac{D^TMY}{D^TMD},\\qquad M=I-X(X^TX)^{-1}X^T",
      "note": "Same residual vector as the long regression."
    },
    {
      "term": "Only the return residualised",
      "formula": "\\frac{D^TMY}{D^TD}=\\hat\\theta\\,(1-R^2_{D\\mid X})",
      "note": "Attenuated. Residualising only the signal gives the right coefficient."
    },
    {
      "term": "Bias of the naive plug-in",
      "formula": "\\frac{\\mathbb E[m_0(X)(g_0-\\hat g)(X)]}{\\mathbb E D^2}",
      "note": "First order in the learner's error, also with sample splitting."
    },
    {
      "term": "Neyman orthogonality",
      "formula": "\\frac{\\partial}{\\partial r}\\mathbb E\\,\\psi\\big(W;\\theta_0,\\eta_0+r(\\eta-\\eta_0)\\big)\\Big|_{r=0}=0",
      "note": "For every direction η − η₀ in the set where the learner lives."
    },
    {
      "term": "Residual-on-residual score",
      "formula": "\\psi=\\{Y-\\ell-\\theta(D-m)\\}(D-m),\\qquad\\mathbb E\\psi=r^2\\,\\mathbb E[\\Delta_m(\\Delta_\\ell-\\theta_0\\Delta_m)]",
      "note": "Orthogonal. Needs a good m̂."
    },
    {
      "term": "Score with g",
      "formula": "\\psi=\\{Y-D\\theta-g\\}(D-m),\\qquad\\mathbb E\\psi=r^2\\,\\mathbb E[\\Delta_m\\Delta_g]",
      "note": "Orthogonal and doubly robust. g₀ is not a plain conditional mean."
    },
    {
      "term": "Exact population bias (residual score)",
      "formula": "\\frac{\\mathbb E[\\Delta_m(\\Delta_\\ell-\\theta_0\\Delta_m)]}{\\mathbb E V^2+\\|\\Delta_m\\|^2}",
      "note": "For fixed wrong functions."
    },
    {
      "term": "Neyman's construction",
      "formula": "\\psi=\\partial_\\theta l-\\mu_0\\,\\partial_\\beta l,\\qquad\\mu_0=J_{\\theta\\beta}J_{\\beta\\beta}^{-1}",
      "note": "For least squares this residualises D on X."
    },
    {
      "term": "Three terms",
      "formula": "\\underbrace{\\tfrac1{\\sqrt n}\\textstyle\\sum U_iV_i}_{\\text{noise}}-\\underbrace{\\tfrac1{\\sqrt n}\\textstyle\\sum(U_i\\Delta_m+V_ih)}_{\\text{overfitting}}+\\underbrace{\\tfrac1{\\sqrt n}\\textstyle\\sum\\Delta_mh}_{\\text{regularisation}}",
      "note": "h = Δ_ℓ − θ₀Δ_m. CLT; sample splitting and consistency; product rate."
    },
    {
      "term": "Product rate",
      "formula": "\\sqrt N\\,\\|\\Delta_m\\|\\,(\\|\\Delta_m\\|+\\|\\Delta_\\ell\\|)\\to0",
      "note": "With equal rates: faster than N^(−1/4)."
    },
    {
      "term": "DML limit",
      "formula": "\\sqrt N(\\tilde\\theta-\\theta_0)\\to N\\Big(0,\\frac{\\mathbb E[U^2V^2]}{(\\mathbb E V^2)^2}\\Big)",
      "note": "As if the functions were known. The robust standard error of the last regression is right for i.i.d. data."
    },
    {
      "term": "Double lasso, exact sparsity",
      "formula": "\\frac{k\\log(pn)}{\\sqrt n}\\to0",
      "note": "Without splitting. With cross-fitting, up to logarithms: s_g s_m ≪ N."
    },
    {
      "term": "Panel with a random premium",
      "formula": "\\operatorname{Var}(\\tilde\\theta)\\approx\\frac{\\sigma_e^2}{NT\\sigma_V^2}+\\frac{\\sigma_f^2}T",
      "note": "N stocks, T independent months, premium with sd σ_f. More stocks do not reduce the second term."
    }
  ],
  "flashcards": [
    {
      "q": "State Frisch-Waugh-Lovell and the key step of its proof.",
      "a": "The coefficient of $D$ in the regression on $(D,X)$ is the slope of $MY$ on $MD$. Multiply $Y=D\\hat\\theta+X\\hat\\beta+\\hat e$ by $M$: $MX=0$, $M\\hat e=\\hat e$, and $\\hat e\\perp MD$."
    },
    {
      "q": "You residualise only the return on the factors and regress on the raw signal. What do you get?",
      "a": "$\\hat\\theta(1-R^2_{D\\mid X})$: too small by the share of the signal that the factors explain."
    },
    {
      "q": "You residualise only the signal. What do you get?",
      "a": "The right coefficient, since $D^TMY=(MD)^TY$. The residual, and so the usual standard error, still contains what $X$ explains in $Y$."
    },
    {
      "q": "What does a causal reading of $\\theta_0$ need beyond the partially linear model?",
      "a": "Consistency, $Y=Y(D)$ with no effects between units, and ignorability, $D\\perp Y(d)\\mid X$. The data cannot confirm ignorability."
    },
    {
      "q": "Why is the naive plug-in estimator biased even when $\\hat g$ is learned on a separate sample?",
      "a": "The error $g_0-\\hat g$ is multiplied by $D=m_0(X)+V$, and $\\mathbb E[m_0(g_0-\\hat g)]$ is of the order of the learner's error, which is larger than $n^{-1/2}$."
    },
    {
      "q": "Which controls does single selection by a lasso of $Y$ on $(D,X)$ miss at a cost?",
      "a": "Those with a small coefficient for $Y$ and a strong relation to $D$. Dropping them gives omitted variable bias of the order of the standard error or larger."
    },
    {
      "q": "Define Neyman orthogonality in one sentence.",
      "a": "At the true parameters, the derivative of $\\mathbb E\\psi(W;\\theta_0,\\eta_0+r(\\eta-\\eta_0))$ at $r=0$ is zero for every allowed direction."
    },
    {
      "q": "Prove that the residual-on-residual score is orthogonal.",
      "a": "Along the path $\\psi=(U-rh)(V-r\\Delta_m)$ with $h=\\Delta_\\ell-\\theta_0\\Delta_m$. Since $\\mathbb E[U\\mid X]=\\mathbb E[V\\mid X]=0$ and $\\mathbb E[UV]=0$, only $r^2\\mathbb E[h\\Delta_m]$ remains."
    },
    {
      "q": "When is the naive score $D(Y-D\\theta-g(X))$ orthogonal?",
      "a": "Only if $m_0(X)=0$ almost surely. Its derivative is $-\\mathbb E[m_0\\Delta]$."
    },
    {
      "q": "$\\hat\\ell$ is exact, $\\hat m$ is not. Is the residual score consistent for $\\theta_0$?",
      "a": "No, unless $\\theta_0=0$. The bias is $-\\theta_0\\|\\Delta_m\\|^2/(\\mathbb E V^2+\\|\\Delta_m\\|^2)$. The score with $g$ would be consistent if $\\hat g$ were exact."
    },
    {
      "q": "What does cross-fitting do for the proof?",
      "a": "Given the training folds the learned functions are fixed. So $U_i\\Delta_m(X_i)$ and $V_ih(X_i)$ have mean zero and variance at most $C\\|\\Delta\\|^2$, and consistency is enough to remove them."
    },
    {
      "q": "Give an example where overfitting without splitting destroys inference.",
      "a": "$\\hat g(X_i)=g_0+c_N(Y_i-g_0)$ with $c_N=N^{-1/2+\\epsilon}$. With $m_0$ known the estimator is $(1-c_N)$ times the oracle, so the scaled bias is $-\\theta_0N^\\epsilon$."
    },
    {
      "q": "What is the difference between DML1 and DML2?",
      "a": "DML1 solves the moment equation in each fold and averages the solutions. DML2 pools the equations and solves once. They are equivalent for a fixed number of folds. DML2 is more stable, since it has one pooled denominator."
    },
    {
      "q": "Which rate must a learner reach if both functions are learned equally well?",
      "a": "Faster than $N^{-1/4}$ in $L^2$. The product of the two errors must be smaller than $N^{-1/2}$."
    },
    {
      "q": "Stock returns share monthly shocks. Which part of the DML theorem fails?",
      "a": "The central limit theorem with variance $\\mathbb E[U^2V^2]/N$: the $U_iV_i$ of a month are correlated. Sum the scores by month before squaring."
    },
    {
      "q": "What goes wrong with random folds when both signal and returns are persistent or overlapping?",
      "a": "Near-copies of a test observation are in the training folds. The learned error is then correlated with $U_i$ and $V_i$, and overfitting bias returns although the sample was split."
    }
  ],
  "projects": [
    {
      "id": "hds-dml-p1",
      "title": "Three terms, three remedies",
      "level": "core",
      "hours": "6–9",
      "goal": "See each error term of the DML proof in isolation: regularisation, product of errors, overfitting. Break one condition at a time and predict the bias from a formula before you simulate it. An AI assistant can write the code; you make the predictions and explain every gap.",
      "data": "None. Everything is simulated with known functions.",
      "steps": [
        "Write one function that takes residuals of Y and D and returns the slope and its robust standard error. Test Frisch-Waugh-Lovell with it: residuals from a regression on X must reproduce the coefficient of the long regression to 1e-10.",
        "Shrinkage. X, V standard normal, m₀(x) = x, g₀(x) = x + sin x, θ₀ = 0.5. Shrink all functions by λ = 0.4, 0.2, 0.1, 0.05. Predict the bias of the naive score, the residual score and the score with g from the exact formulas, then check on a sample of several million draws.",
        "Rates. X, U, V standard normal, m₀(x) = x, θ₀ = 1. Plug in Δ_m = 0.7 N^(−φ_m) x and Δ_ℓ = −0.7 N^(−φ_ℓ) x for (φ_m, φ_ℓ) = (0.35, 0.35), (0.25, 0.25), (0.15, 0.15), (0.45, 0.15), (0.15, 0.45), N = 1,000, 10,000 and 100,000, 1,000 runs. Report √N times the bias and the coverage. Then repeat the last pair with the score that uses g.",
        "Overfitting by construction. ĝ(X_i) = g₀ + N^(−1/4)(Y_i − g₀) with m₀ known. Verify the identity with the oracle and run θ₀ = 1 and θ₀ = 0.",
        "Overfitting by a real learner. X uniform on [−1, 1], m₀ = g₀ = sin 3x, θ₀ = 1, N = 1,000, nearest neighbours with (k_ℓ, k_m) = (5, 50), (50, 50), (50, 5), (5, 5), in sample and with five folds. Predict each centre from the ratio formula of the lesson.",
        "Replace nearest neighbours by a learner of your choice. Measure ‖Δ_m‖ and ‖Δ_ℓ‖ (you know the truth) and compare the bias with the exact formula.",
        "Write one page: for each table, which of the three terms is it about, and which remedy works?"
      ],
      "deliverables": [
        "Tested estimator code.",
        "Four tables with predictions made before the run.",
        "A figure of √N times the bias against N on logarithmic axes for the rate pairs.",
        "The one-page note."
      ],
      "acceptance": [
        "Shrinkage: naive 0.321, 0.161, 0.080, 0.040; residual score 0.222, 0.062, 0.016, 0.004; score with g 0.184, 0.054, 0.015, 0.004 for λ = 0.4, 0.2, 0.1, 0.05 (within 0.002 with 8 million draws).",
        "Rates, √N times the exact bias at N = 10³, 10⁴, 10⁵: (0.35, 0.35) −0.25, −0.16, −0.10; (0.25, 0.25) about −0.97 at all three; (0.15, 0.15) −3.7, −6.0, −9.7; (0.45, 0.15) −0.28, −0.21, −0.16; (0.15, 0.45) −2.1, −3.2, −5.0. Simulated values agree within 0.1.",
        "Coverage of the nominal 95% interval at N = 10⁵: about 95% for (0.35, 0.35) and (0.45, 0.15), 83% for (0.25, 0.25), 0% for (0.15, 0.15) and (0.15, 0.45), and about 95% for the last pair with the score that uses g (each within 3 points).",
        "Constructed overfitting: √N times the bias is about −3.2, −5.6, −10 at N = 100, 1,000, 10,000 for θ₀ = 1 and 0 for θ₀ = 0 (within 0.1); the identity holds to 1e-12.",
        "Nearest neighbours, mean estimate in sample and with five folds: (5, 50) 0.82 and 1.00; (50, 50) 1.00 and 1.00; (50, 5) 1.00 and 0.85; (5, 5) 1.00 and 1.00 (within 0.01 with 1,000 runs). For (5, 5) coverage is about 91% in sample and 90% with five folds, not 95%."
      ],
      "extensions": [
        "Let U depend on X through its variance. Compare the residual score with the efficient weighted score when the variance function is known.",
        "Give V a skewed distribution and build the second-order orthogonal score of Mackey, Syrgkanis and Zadik. How large must the learners' errors be before it wins?"
      ]
    },
    {
      "id": "hds-dml-p2",
      "title": "The incremental premium of one characteristic",
      "level": "stretch",
      "hours": "12–18",
      "goal": "Estimate what one characteristic adds to a library of others with learned controls, and get a standard error you would defend. Start on a simulated panel where the answer is known, then move to real data. The point is the design of folds and standard errors, not the size of the coefficient.",
      "data": "Simulated panel first. Then a monthly panel of stock returns and characteristics that you may use, with at least ten years and a few hundred stocks per month.",
      "steps": [
        "Simulate 500 stocks and 120 months: three independent standard normal characteristics, D = 0.5X₁ + 0.3X₂ + V, Y = 0.005(X₁ + X₃) + V f_t + e, with f_t normal with mean 0 and standard deviation 2% per month and e with standard deviation 10%. The true coefficient is 0. Use linear learners and five folds of whole months.",
        "Report the standard deviation of the estimate over runs, the i.i.d. standard error and the standard error with scores summed by month. Predict both from the variance formula first.",
        "Repeat with f_t = 0, with standard deviation 0.5%, and with 24, 60 and 120 months and 200 stocks. When does the choice of standard error not matter? When are there too few months for the clustered one?",
        "Leakage. Nearest neighbours with (k_ℓ, k_m) = (5, 50) on 1,000 observations that come in 500 pairs with the same X and noise correlated 0.9 within a pair, for U and for V. Compare random folds with folds that keep pairs together.",
        "Real data: standardise everything within the month. Choose one characteristic as D, the others as X, next month's return as Y. Fix the folds before looking at results: contiguous blocks of months with a gap.",
        "Use a linear model, a lasso and boosted trees for both equations. Report the out-of-fold R² of each, the estimate, the i.i.d. and the clustered standard error.",
        "Repeat with random stock-month folds, and with learners trained on the past only. Explain each change by a term of the proof.",
        "Write the paragraph you would put in a research note: what the coefficient means, which assumption a causal reading would need, and why you do or do not claim it."
      ],
      "deliverables": [
        "Simulation report with predictions.",
        "Table for real data: three learners, two standard errors, three fold schemes.",
        "Plot of the monthly slopes of residual on residual with their mean.",
        "The paragraph on interpretation."
      ],
      "acceptance": [
        "500 stocks, 120 months, premium sd 2%: standard deviation of the estimate 0.0018 to 0.0019, mean i.i.d. standard error about 0.0004, clustered about 0.0019. Coverage of nominal 95% intervals about 38% and 95% (within 4 points with 1,000 runs).",
        "200 stocks, 120 months: with a constant premium both standard errors are about 0.00065 and both coverages about 95%. With premium sd 0.5% the standard deviation is about 0.0008 and i.i.d. coverage about 89%.",
        "200 stocks, 24 months, premium sd 2%: clustered coverage is a little low, about 93% (within 3 points with 1,000 runs).",
        "Pairs: mean estimate about 0.87 with random folds and 1.00 with grouped folds (within 0.01 with 1,000 runs). With grouped folds the i.i.d. interval still covers only about 80%.",
        "Real data: the folds, the learners and the characteristic are written down with a date before the first estimate, and every reported number has its out-of-fold R² next to it."
      ],
      "extensions": [
        "Let the monthly premium be autocorrelated and add autocovariances of the monthly scores to the variance.",
        "Estimate the effect separately by size group and test whether one coefficient is a fair summary."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "For independent data the first-order theory is settled. Open work is about what lies around it: whether samples are large enough for the asymptotics, when splitting is needed and with how many folds, what is optimal when nothing is known about the nuisance functions, and dependent data. In asset pricing the same tools are used to test new factors against a large set of known ones.",
    "threads": [
      {
        "title": "Does the asymptotic theory describe real samples?",
        "why": "Wüthrich and Zhu show that post double lasso and the debiased lasso can keep a substantial omitted variable bias because the lasso misses relevant controls, even with sparse coefficients and large samples. Fuhr, Berens and Papies compare DML with traditional methods on simulated data: flexible learners help with nonlinear confounding, and the identification assumptions remain critical.",
        "refs": [
          {
            "label": "Wüthrich & Zhu — Omitted variable bias of Lasso-based inference methods: A finite sample analysis",
            "url": "https://arxiv.org/abs/1903.08704"
          },
          {
            "label": "Fuhr, Berens & Papies — Estimating Causal Effects with Double Machine Learning: A Method Evaluation",
            "url": "https://arxiv.org/abs/2403.14385"
          }
        ]
      },
      {
        "title": "Splitting: is it needed, and into how many folds?",
        "why": "Chen, Syrgkanis and Austern show that splitting is unnecessary for learners with leave-one-out stability, such as bagging on subsamples. Velez lets the number of folds grow: DML1 can become biased when it grows like √n, while DML2 stays valid under a stability condition up to leave-one-out.",
        "refs": [
          {
            "label": "Chen, Syrgkanis & Austern — Debiased Machine Learning without Sample-Splitting for Stable Estimators",
            "url": "https://arxiv.org/abs/2206.01825"
          },
          {
            "label": "Velez — Debiased Machine Learning with Many Cross-Fitting Folds",
            "url": "https://arxiv.org/abs/2411.01864"
          }
        ]
      },
      {
        "title": "Beyond first order, and the limits of agnosticism",
        "why": "Mackey, Syrgkanis and Zadik build second-order orthogonal scores for the partially linear model, possible exactly when the treatment residual is not normal. Balakrishnan, Kennedy and Wasserman show that first-order methods are optimal, in a strong sense, if one only knows the learners' error rates. Jin and Syrgkanis prove such a result for doubly robust estimators of average treatment effects.",
        "refs": [
          {
            "label": "Mackey, Syrgkanis & Zadik — Orthogonal Machine Learning: Power and Limitations",
            "url": "https://arxiv.org/abs/1711.00342"
          },
          {
            "label": "Balakrishnan, Kennedy & Wasserman — The Fundamental Limits of Structure-Agnostic Functional Estimation",
            "url": "https://arxiv.org/abs/2305.04116"
          },
          {
            "label": "Jin & Syrgkanis — Structure-agnostic Optimality of Doubly Robust Learning for Treatment Effect Estimation",
            "url": "https://arxiv.org/abs/2402.14264"
          }
        ]
      },
      {
        "title": "What sparsity can buy",
        "why": "Bradic, Chernozhukov, Newey and Zhu ask when a regression coefficient in a partially linear model can be estimated at the parametric rate under approximate sparsity. It is enough that one of the two functions is sparse enough, which relaxes the product condition of this module.",
        "refs": [
          {
            "label": "Bradic, Chernozhukov, Newey & Zhu — Minimax Semiparametric Learning With Approximate Sparsity",
            "url": "https://arxiv.org/abs/1912.12213"
          }
        ]
      },
      {
        "title": "Orthogonal scores for other targets",
        "why": "Chernozhukov, Escanciano, Ichimura, Newey and Robins give a general recipe: add the influence function of the first step to the moment condition. The paper applies it to functionals of high-dimensional quantile regressions and to dynamic discrete choice.",
        "refs": [
          {
            "label": "Chernozhukov, Escanciano, Ichimura, Newey & Robins — Locally Robust Semiparametric Estimation",
            "url": "https://arxiv.org/abs/1608.00033"
          }
        ]
      },
      {
        "title": "Dependent data and panels",
        "why": "Chiang, Kato, Ma and Sasaki combine cross-fitting with clustering in several dimensions. Semenova, Goldman, Chernozhukov and Taddy leave out neighbouring blocks for weakly dependent panels. For linear models, Adamek, Smeekes and Wilms extend the debiased lasso to time series, and Hecq, Margaritella and Smeekes use double selection for Granger causality in large VARs.",
        "refs": [
          {
            "label": "Chiang, Kato, Ma & Sasaki — Multiway Cluster Robust Double/Debiased Machine Learning",
            "url": "https://arxiv.org/abs/1909.03489"
          },
          {
            "label": "Semenova, Goldman, Chernozhukov & Taddy — Estimation and Inference on Heterogeneous Treatment Effects in High-Dimensional Dynamic Panels under Weak Dependence",
            "url": "https://arxiv.org/abs/1712.09988"
          },
          {
            "label": "Adamek, Smeekes & Wilms — Lasso Inference for High-Dimensional Time Series",
            "url": "https://arxiv.org/abs/2007.10952"
          },
          {
            "label": "Hecq, Margaritella & Smeekes — Granger Causality Testing in High-Dimensional VARs",
            "url": "https://arxiv.org/abs/1902.10991"
          }
        ]
      },
      {
        "title": "Testing factors",
        "why": "Feng, Giglio and Xiu combine double selection with cross-sectional regressions to ask whether a new factor adds to the existing ones. They find most recent factors redundant and a few significant.",
        "refs": [
          {
            "label": "Feng, Giglio & Xiu — Taming the Factor Zoo: A Test of New Factors",
            "url": "https://repec.cepr.org/repec/cpr/ceprdp/DP14266.pdf"
          }
        ]
      }
    ],
    "openQuestions": [
      "The product rate cannot be checked from the data, since the true functions are unknown. Which diagnostic would warn you that the bias is as large as the standard error?",
      "A panel has a few hundred months and strong common shocks. Is there a cross-fitting scheme whose validity rests on the number of months and still allows learners that pool thousands of stocks?",
      "If m₀ drifts over time, consistency on past folds does not give consistency on the next one. Which notion of slow change is enough for the product term?",
      "First-order methods are optimal if nothing is known about the functions. We do know something about returns: they are nearly unpredictable. What is optimal under that knowledge?",
      "The effect of a signal differs across stocks and months. Which weighted average should be the target, and can its weights be made those of a portfolio?"
    ],
    "brainstorm": [
      "Take the last test of a new signal you ran. Was the return residualised, the signal, or both? Compute the R² of the signal on your controls and correct the coefficient.",
      "Measure the out-of-fold R² of your signal on the library. How much of the signal is left to test, and how many years would you need for a t-statistic of two?",
      "List three variables that a good trader sees and your control set does not contain. In which direction would each push the coefficient of your own order flow on returns?",
      "Which of your controls are measured after the signal? Would removing them change the answer?",
      "Your colleague uses random five-fold cross-fitting on a daily panel with a five-day return. Draw a time line and mark which observations leak."
    ]
  }
});
