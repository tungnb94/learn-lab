LAB.extend("cvx-modeling", {
  "questions": [
    {
      "id": "modeling-q1",
      "type": "derive",
      "difficulty": 2,
      "prompt": "<p>Consider Huber regression $\\min_x \\sum_{i=1}^m \\phi(r_i)$, $r=Ax-b$, with $\\phi(u)=u^2$ for $|u|\\le1$ and $2|u|-1$ otherwise.</p><ol><li>Derive a Lagrange dual of the problem (B&V exercise 6.6(b)). Show that the dual variables are bounded, and interpret the bound as a limit on the influence any single observation can have on the fit.</li><li>Show that $\\phi(u)=\\min_v\\{(u-v)^2+2|v|\\}$ and hence that Huber regression is equivalent to $\\min_{x,v}\\|Ax-b-v\\|_2^2+2\\|v\\|_1$: least squares with an $\\ell_1$-penalized \"outlier\" vector.</li><li>For daily returns regressed on factors, what is the natural reading of the nonzero entries of $v^\\star$? Which days end up with nonzero $v_i$ when the residual scale doubles in a crisis but $M$ is held fixed?</li></ol>",
      "whyItMatters": "The outlier-variable form shows exactly what Huber does to a fat-tailed return series: it gives each day a free, $\\ell_1$-priced correction. Knowing the dual bound tells you how much a single crash day can still move your betas.",
      "hints": [
        "Write the conjugate of $\\phi$. Since $\\phi$ is the infimal convolution of $u^2$ and $2|u|$, its conjugate is the sum of the conjugates.",
        "The conjugate of $u^2$ is $\\nu^2/4$ and the conjugate of $2|u|$ is the indicator of $|\\nu|\\le2$. So the dual is a concave quadratic in $\\nu$ with $A^T\\nu=0$ and box constraints.",
        "Dual: maximize $-b^T\\nu-\\tfrac14\\|\\nu\\|_2^2$ subject to $A^T\\nu=0$, $\\|\\nu\\|_\\infty\\le2$ (sign conventions may differ). At the optimum $\\nu_i=-\\phi'(r_i)$, which is capped at $\\pm2$."
      ],
      "keyPoints": [
        "Correct dual (up to sign convention): concave quadratic objective, $A^T\\nu=0$, and $|\\nu_i|\\le2$; for least squares the box disappears.",
        "Identification $\\nu_i^\\star=\\pm\\phi'(r_i^\\star)$: the dual variable is the influence of observation $i$, bounded by the slope of the linear tail.",
        "Proof of the infimal-convolution identity by minimizing over $v$ (soft-thresholding: $v^\\star=\\operatorname{sign}(u)\\max(|u|-1,0)$).",
        "Interpretation of $v^\\star$ as a sparse mean-shift on outlier days and of $M$ as a threshold in residual units, so it must be tied to a scale estimate.",
        "With fixed $M$ and doubled volatility, many ordinary crisis days get $v_i\\ne0$, so Huber silently down-weights the whole regime, not just the outliers."
      ],
      "followUps": [
        "Derive the analogous dual for the deadzone-linear penalty (exercise 6.6(a)) and explain why its dual box is the same while the objective changes.",
        "Show that adding a scale variable via the perspective, $\\sigma\\,\\phi(r/\\sigma)+c\\sigma$, keeps the problem jointly convex (Owen 2007)."
      ],
      "source": {
        "label": "B&V exercise 6.6(b) (adapted)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      }
    },
    {
      "id": "modeling-q2",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Let $Y\\succ0$ be the sample covariance of $N$ zero-mean Gaussian return vectors in $\\mathbf R^n$.</p><ol><li>Show that the log-likelihood as a function of $R=\\Sigma$, $\\ell(R)=-\\tfrac N2(\\log\\det R+\\operatorname{tr}(R^{-1}Y))$, is concave on $\\{R: 0\\prec R\\preceq 2Y\\}$ and not concave in general (B&V exercise 7.4(b), mean known).</li><li>Show that in $S=R^{-1}$ the log-likelihood is concave everywhere, and derive the optimality condition for $\\max_S \\log\\det S-\\operatorname{tr}(SY)-\\lambda\\|S\\|_{1,\\text{off}}$ (graphical lasso). What happens as $\\lambda\\to\\infty$ with the diagonal unpenalized?</li><li>For each of the following constraints, say whether it is convex in $R$, in $S$, in both or in neither: (a) $R_{ij}=0$ for given pairs; (b) $S_{ij}=0$ for given pairs; (c) $R=FF^T+D$ with $F\\in\\mathbf R^{n\\times k}$, $D$ diagonal; (d) $\\lambda_{\\max}(R)\\le c$; (e) the minimum-variance portfolio has weights $\\ge 0$.</li></ol>",
      "whyItMatters": "Which constraints are convex depends on whether you parametrize risk by the covariance or the precision matrix. This is why sparse precision (graphical lasso) is easy while sparse covariance or exact factor structure are not, and it decides which risk-model restrictions you can impose with a guarantee of a global optimum.",
      "hints": [
        "Restrict to a line $R=Z+tV$ and compute the second derivative of $-\\log\\det R-\\operatorname{tr}(R^{-1}Y)$ in $t$.",
        "For $-\\log\\det R-\\operatorname{tr}(R^{-1}Y)$ you should get $+\\operatorname{tr}(R^{-1}VR^{-1}V)-2\\operatorname{tr}(R^{-1}VR^{-1}VR^{-1}Y)$. Write both in terms of $W=R^{-1/2}VR^{-1/2}$ and compare.",
        "In $S$, the objective is $\\log\\det S-\\operatorname{tr}(SY)$: a concave plus a linear function. Optimality: $S^{-1}-Y-\\lambda\\Gamma=0$ with $\\Gamma_{ij}\\in\\partial|S_{ij}|$ off the diagonal and $\\Gamma_{ii}=0$."
      ],
      "keyPoints": [
        "Second derivative along a line equals $\\operatorname{tr}(W^2)-2\\operatorname{tr}(W^2R^{-1/2}YR^{-1/2})$ (up to the factor $N/2$); it is nonpositive whenever $R^{-1/2}YR^{-1/2}\\succeq\\tfrac12I$, i.e. $R\\preceq2Y$.",
        "Concavity in $S$ everywhere; graphical lasso KKT: $(S^{-1})_{ii}=Y_{ii}$ and $|(S^{-1}-Y)_{ij}|\\le\\lambda$ with equality on the support.",
        "As $\\lambda$ grows with unpenalized diagonal, $S$ becomes diagonal with $S_{ii}=1/Y_{ii}$.",
        "Classification: (a) linear in $R$, nonconvex in $S$; (b) linear in $S$; (c) nonconvex in both; (d) convex in $R$ (and equivalent to $\\lambda_{\\min}(S)\\ge1/c$, convex in $S$); (e) $S\\mathbf 1\\ge0$ is linear in $S$, not in $R$.",
        "Consequence: sparse-precision and long-only-GMV restrictions are convex in $S$, which is the natural variable for constrained ML risk models."
      ],
      "followUps": [
        "Sparse covariance (zeros in $R$) is nonconvex in the ML formulation. Propose a convex surrogate (e.g. thresholding or a least-squares loss on $R$) and state what you lose.",
        "Extend part 1 to an unknown mean as in the full exercise 7.4 and explain why the joint problem is concave in $(R,a)$ only on the same region."
      ],
      "source": {
        "label": "B&V exercise 7.4 (adapted)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      }
    },
    {
      "id": "modeling-q3",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Bertsimas, King & Mazumder (2016) solved best subset regression exactly with mixed-integer optimization and reported that it beat the lasso on prediction and variable selection. Hastie, Tibshirani & Tibshirani (2020) re-ran a wider set of simulations and concluded that neither dominates: best subset wins at high SNR, the lasso at low SNR, and the relaxed lasso is close to the best throughout.</p><ol><li>State each side's strongest argument and identify the experimental choice (SNR range, metric, tuning) that drives most of the disagreement.</li><li>Population $R^2$ for a combined daily alpha is often below 1%, i.e. SNR around 0.01. Using the PVE–SNR relation $\\text{PVE}=\\text{SNR}/(1+\\text{SNR})$, place alpha combination on their SNR axis and argue which estimator you would expect to win.</li><li>Give one equity-research setting where an exact cardinality constraint is worth paying for even at low SNR (think about the cost structure of the decision, not just prediction error).</li></ol>",
      "whyItMatters": "Combining many weak signals is the core regression problem of an equity desk, and the choice between sparse selection and shrinkage has a published, data-driven answer that depends on SNR. Knowing why the two papers disagree prevents choosing an estimator from a benchmark run in the wrong regime.",
      "hints": [
        "Look at the SNR ranges each paper simulated and at whether the metric was in-sample or out-of-sample prediction error.",
        "Best subset has no shrinkage of the selected coefficients; at low SNR the variance of the unshrunk estimates dominates.",
        "For part 3, think about settings where each extra included name or signal has a fixed cost: monitoring, data licences, borrow, or explainability to a risk committee."
      ],
      "keyPoints": [
        "BKM: MIO makes exact subset selection tractable for p in the hundreds to thousands, with certificates of optimality; in their high-SNR simulations it gives sparser, more accurate models.",
        "HTT: over SNR 0.05–6, lasso wins at low SNR, best subset and forward stepwise at high SNR; relaxed lasso tracks the better of the two. The SNRs studied by BKM were mostly high relative to typical observational data.",
        "Mechanism: shrinkage trades bias for variance, which pays off when noise dominates; best subset is unbiased on the selected set and suffers from high selection variance at low SNR.",
        "Alpha combination sits far below the lowest SNR in HTT, which favours shrinkage (ridge, lasso, relaxed lasso) and argues against unshrunk subset selection.",
        "A cardinality constraint can still be justified by decision costs (fixed cost per signal or per name) rather than by prediction error; then L0 plus L2 hybrids (Mazumder, Radchenko & Dedieu 2023) are the relevant compromise."
      ],
      "followUps": [
        "Simulate the HTT low setting at SNR 0.01 and 0.05; does the relaxed lasso still match the lasso, and how much of the gap is tuning noise?",
        "Hazimeh & Mazumder (2020) report fast approximate L0 algorithms. Would their speed change the conclusion if you re-tune daily in a rolling backtest?"
      ],
      "source": {
        "label": "Debate: Bertsimas, King & Mazumder (2016) vs Hastie, Tibshirani & Tibshirani (2020)",
        "url": "https://doi.org/10.1214/19-STS733",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Best subset via MIO is now tractable and gives better prediction and sparser models than the lasso; convex relaxation should no longer be the default.",
          "refs": [
            {
              "label": "Bertsimas, King & Mazumder (2016) — Best subset selection via a modern optimization lens (Annals of Statistics 44(2))",
              "url": "https://doi.org/10.1214/15-AOS1388"
            },
            {
              "label": "Hazimeh & Mazumder (2020) — Fast best subset selection: coordinate descent and local combinatorial optimization algorithms (Operations Research 68(5))",
              "url": "https://doi.org/10.1287/opre.2019.1919"
            }
          ]
        },
        {
          "position": "Neither dominates; at low SNR (typical of observational data) the lasso and especially the relaxed lasso match or beat best subset, so shrinkage-based methods remain the sensible default.",
          "refs": [
            {
              "label": "Hastie, Tibshirani & Tibshirani (2020) — Best subset, forward stepwise or lasso? Analysis and recommendations based on extensive comparisons (Statistical Science 35(4))",
              "url": "https://doi.org/10.1214/19-STS733"
            },
            {
              "label": "Hastie, Tibshirani & Tibshirani (2017) — Extended comparisons of best subset selection, forward stepwise selection, and the lasso (arXiv:1707.08692)",
              "url": "https://arxiv.org/abs/1707.08692"
            },
            {
              "label": "Meinshausen (2007) — Relaxed lasso (Computational Statistics & Data Analysis 52(1))",
              "url": "https://doi.org/10.1016/j.csda.2006.12.019"
            }
          ]
        },
        {
          "position": "Combine both: L0 selection with continuous shrinkage keeps best subset's sparsity while recovering the lasso's low-SNR performance.",
          "refs": [
            {
              "label": "Mazumder, Radchenko & Dedieu (2023) — Subset selection with shrinkage: sparse linear modeling when the SNR is low (Operations Research 71(1))",
              "url": "https://doi.org/10.1287/opre.2022.2276"
            }
          ]
        }
      ]
    },
    {
      "id": "modeling-q4",
      "type": "counterexample",
      "difficulty": 3,
      "prompt": "<p>You combine three standardized signals $x_1,x_2,x_3$ to predict next-period residual returns with the lasso. Construct explicit population covariances and true coefficients for each of the following.</p><ol><li>A case where the true model uses only $x_1,x_2$ but the lasso path enters $x_3$ first and keeps it in the active set for every $\\lambda>0$ (violation of the irrepresentable condition of Zhao & Yu 2006).</li><li>A case where two true signals are nearly collinear and, across bootstrap resamples of a realistic sample size, the lasso keeps one and drops the other almost at random, while out-of-sample prediction barely changes.</li><li>A case with ten equally weak, positively correlated true signals where the best-tuned ridge fit beats the best-tuned lasso fit in out-of-sample $R^2$.</li></ol><p>For each case, state what a researcher would conclude from the lasso output and why that conclusion is wrong.</p>",
      "whyItMatters": "Lasso output is often read as \"which signals matter\". With correlated signals, that reading can be systematically wrong. Explicit counterexamples show when sparse selection is a modelling error rather than a regularization choice.",
      "hints": [
        "Work in the population (infinite-sample) limit: the lasso solves $\\min_\\beta \\tfrac12\\beta^T\\Sigma\\beta-\\beta^T\\Sigma\\beta^0+\\lambda\\|\\beta\\|_1$.",
        "For part 1, make $x_3$ highly correlated with the sum $x_1+x_2$: then its correlation with $y$ exceeds that of $x_1$ or $x_2$ individually, so it enters at $\\lambda_{\\max}$.",
        "Irrepresentable condition: $\\|\\Sigma_{S^cS}\\Sigma_{SS}^{-1}\\operatorname{sign}(\\beta_S^0)\\|_\\infty<1$. Pick $\\Sigma$ so this exceeds 1. For part 3, compute the ridge and lasso risk under equicorrelation."
      ],
      "keyPoints": [
        "A valid construction for part 1: e.g. $\\beta^0=(1,1,0)$, $\\operatorname{corr}(x_1,x_2)=0$, $\\operatorname{corr}(x_3,x_j)=\\rho$ with $1/2<\\rho<1/\\sqrt2$ (positive definiteness), so $\\Sigma\\beta^0=(1,1,2\\rho)$ and the irrepresentable quantity is $2\\rho>1$. With $\\rho=0.6$ the population lasso keeps $x_3$ nonzero for every $\\lambda>0$.",
        "Part 2: with correlation near 1 between two true signals, the lasso objective is nearly flat along the direction that trades one for the other, so sampling noise decides which one is kept; ridge splits the weight (the grouping effect discussed by Zou & Hastie 2005). Selection frequency across bootstraps near 50/50 is the diagnostic.",
        "Part 3: with many small, dense effects, L2 shrinkage along the leading principal component dominates selection; lasso must drop true signals to shrink, losing predictive power.",
        "Correct diagnosis: lasso support is a statement about a penalized fit, not about which signals carry information; under correlation, stability selection or ridge plus grouping is more appropriate.",
        "Link to Kozak, Nagel & Santosh (2020): in characteristic space, dense shrinkage beat sparse selection."
      ],
      "followUps": [
        "Show that the elastic net (Zou & Hastie 2005) fixes part 1 for some mixing parameter and compute the threshold.",
        "Run the same construction in finite samples (T = 2,500, population $R^2$ = 0.5%) and report how often each pathology appears."
      ],
      "source": {
        "label": "Zhao & Yu (2006) — On model selection consistency of lasso; Kozak, Nagel & Santosh (2020)",
        "url": "https://jmlr.org/papers/v7/zhao06a.html",
        "relation": "motivated by"
      }
    },
    {
      "id": "modeling-q5",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>A long-short portfolio $w\\in\\mathbf R^n$ must have small exposure to $k$ factors, but the loadings matrix $B\\in\\mathbf R^{k\\times n}$ is estimated: each entry is known only to lie in $[\\bar B_{ij}-\\Delta_{ij},\\bar B_{ij}+\\Delta_{ij}]$. You minimize the worst-case factor exposure $\\sup_B\\|Bw\\|_1$ (or $\\|Bw\\|_\\infty$) subject to an alpha target $\\alpha^Tw\\ge a$ and $\\|w\\|_1\\le1$.</p><ol><li>Before deriving anything, predict how the robust solution differs from the nominal one ($\\Delta=0$): more or fewer names, larger or smaller positions in names with uncertain loadings?</li><li>Now derive the robust counterpart (B&V exercise 6.8(b): interval uncertainty in the matrix entries) and show it is an LP. Identify the term that acts as a weighted $\\ell_1$ penalty on $w$.</li><li>Predict what happens if instead the uncertainty set is a spectral-norm ball $\\|B-\\bar B\\|_2\\le\\rho$ with the Euclidean norm on $Bw$. What penalty appears, and does it still produce sparsity?</li></ol>",
      "whyItMatters": "Factor-neutrality constraints are only as good as the loadings. The robust counterpart shows that uncertainty in betas turns into a weighted $\\ell_1$ penalty that pushes the optimizer away from names with poorly estimated loadings, which is often what a PM does by hand.",
      "hints": [
        "For one row, $\\sup_{|\\delta_j|\\le\\Delta_{ij}}|(\\bar b_i+\\delta)^Tw|=|\\bar b_i^Tw|+\\sum_j\\Delta_{ij}|w_j|$.",
        "Introduce $u\\ge|w|$ elementwise; then each worst-case row exposure is linear in $(w,u)$ plus an absolute value of a linear function.",
        "For the spectral ball, use $\\sup_{\\|\\Delta\\|_2\\le\\rho}\\|(\\bar B+\\Delta)w\\|_2=\\|\\bar Bw\\|_2+\\rho\\|w\\|_2$ (El Ghaoui & Lebret 1997)."
      ],
      "keyPoints": [
        "Worst-case $\\ell_1$ exposure $=\\sum_i|\\bar b_i^Tw|+\\sum_{i,j}\\Delta_{ij}|w_j|$: a weighted $\\ell_1$ penalty with weight $\\sum_i\\Delta_{ij}$ per name.",
        "LP formulation with auxiliary variables for $|\\bar b_i^Tw|$ and $|w_j|$.",
        "Prediction confirmed: names with large loading uncertainty get smaller positions or are dropped; the robust solution is sparser than the nominal.",
        "Spectral-ball uncertainty gives an unsquared $\\ell_2$ penalty $\\rho\\|w\\|_2$: shrinks all positions, no sparsity, an SOCP.",
        "The geometry of the uncertainty set determines the penalty; choosing a penalty implies an uncertainty model."
      ],
      "followUps": [
        "Do the same for polyhedral row uncertainty (exercise 6.8(c)) and interpret the dual variables of the inner maximization.",
        "Calibrate $\\Delta_{ij}$ from the standard errors of rolling-regression betas and test whether the robust portfolio has lower realized factor exposure out of sample."
      ],
      "source": {
        "label": "B&V exercise 6.8(b) (adapted)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      }
    },
    {
      "id": "modeling-q6",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A colleague proposes this beta model: \"Daily returns are fat-tailed, so OLS is wrong. We fit Huber regression with $M=1.345$ on raw daily returns in percent, which gives 95% efficiency at the Gaussian. Better still would be a Student-t likelihood with 4 degrees of freedom, which is the correct model for returns; we use Huber only because it is convex.\"</p><p>Critique each claim. Address scale, heteroskedasticity, leverage points, the efficiency statement, and the convexity of the Student-t ML problem (relate to B&V exercise 7.6 on log-concave location-scale families).</p>",
      "whyItMatters": "Robust regression is easy to misuse: a fixed threshold in the wrong units can either do nothing or down-weight entire regimes, and the move to a heavier-tailed likelihood trades convexity for local optima. Getting these details right decides whether a beta model actually becomes more stable.",
      "hints": [
        "The 95% efficiency figure for $M=1.345$ assumes residuals standardized by their scale. What is the residual scale of a daily stock return in percent?",
        "Huber bounds the influence of large residuals, but what about observations with extreme regressors (e.g. a market crash day)?",
        "Is the Student-t density log-concave? What does exercise 7.6 then say about convexity of its ML problem, and what can go wrong in practice?"
      ],
      "keyPoints": [
        "$M=1.345$ is in units of the residual standard deviation; on raw percent returns with residual sd around 1.5–3%, it either down-weights most days or almost none. $M$ must be tied to a robust scale estimate, ideally jointly (concomitant scale, Owen 2007).",
        "Under volatility clustering a global scale makes Huber down-weight whole high-vol regimes; standardize by a conditional vol first or use time-varying scale.",
        "Huber is robust to outliers in $y$ but not to leverage points in $x$: a crash day with an extreme market return can still dominate; bounded-influence (GM) estimators or downweighting by leverage are needed.",
        "Student-t is not log-concave, so its location/regression ML is nonconvex and can have multiple local maxima; exercise 7.6's convexity result requires log-concavity. Huber can be read as the ML for a least-favourable density with Gaussian centre and Laplace tails (Huber 1964).",
        "Gaussian efficiency is the wrong yardstick when the data are not Gaussian; compare efficiency or hedging error on realistic return distributions."
      ],
      "followUps": [
        "Construct a 3-observation location problem where the Student-t (1 df) likelihood has two local maxima.",
        "Adaptive Huber regression (Sun, Zhou & Fan 2020) lets $M$ grow with $n$. What does that mean for a 252-day rolling beta?"
      ],
      "source": {
        "label": "B&V exercise 7.6 (adapted)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      }
    },
    {
      "id": "modeling-q7",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>You want to calibrate a market-impact model in which the expected implementation shortfall of an order is linear in a parameter vector $\\theta\\in\\mathbf R^p$ through features $v(\\text{order})\\in\\mathbf R^p$ (e.g. participation rate, square root of size over ADV, spread, volatility, time-of-day dummies). Next quarter you may route $m=2{,}000$ \"experimental\" child orders whose characteristics you can choose from a finite menu of $K$ order types, each with feature vector $v_k$. Noise is roughly homoskedastic after normalization.</p><ol><li>Formulate the choice of how many orders of each type as a relaxed D-optimal experiment design problem (B&V §7.5). Explain why it is convex and how to round to integers.</li><li>The desk only cares about predicting cost for large orders (participation above 10%). Replace the D-criterion with one that targets that use, and show it is still convex.</li><li>Add practical constraints: each order type has a different expected cost (experiments are not free), some types are capacity-limited, and you must keep at least 30% of orders in \"normal\" types to avoid signalling. Write the full problem and say what the dual tells you about the marginal value of an extra experiment.</li></ol>",
      "whyItMatters": "Impact models are usually calibrated on whatever trades happened, which leaves the most expensive regime (large participation) poorly identified. Treating calibration as experiment design is the cheapest way to tighten the estimates that actually drive portfolio construction.",
      "hints": [
        "Error covariance of the least-squares estimate with $m_k$ orders of type $k$ is $\\sigma^2(\\sum_k m_kv_kv_k^T)^{-1}$; set $\\lambda_k=m_k/m$.",
        "For a targeted criterion, minimize the variance of predictions on the set of interest, e.g. $\\operatorname{tr}(W(\\sum_k\\lambda_kv_kv_k^T)^{-1})$ with $W$ the second moment of target features (an A-optimal style criterion). Convexity follows from convexity of $\\operatorname{tr}(WX^{-1})$ on positive definite $X$.",
        "Expected cost and capacity are linear constraints in $\\lambda$; the 30% rule is a linear inequality on a subset of $\\lambda_k$."
      ],
      "keyPoints": [
        "D-optimal: minimize $\\log\\det(\\sum_k\\lambda_kv_kv_k^T)^{-1}$ over the simplex; convex because $\\log\\det$ is concave and the argument is affine in $\\lambda$.",
        "Rounding $m\\lambda_k$ loses little when $m\\gg p$; the optimal design has at most $p(p+1)/2$ support points.",
        "Targeted criterion $\\operatorname{tr}(W M(\\lambda)^{-1})$ (or a worst-case $\\max_{v\\in\\mathcal V}v^TM(\\lambda)^{-1}v$) remains convex and SDP-representable.",
        "Full problem includes a budget constraint on expected experiment cost, capacity bounds and the normal-flow constraint, all linear; the dual variable on the budget is the marginal reduction in the criterion per unit of extra experimental cost.",
        "Recognize limits: heteroskedastic noise and nonlinearity in $\\theta$ (e.g. exponent of the impact law) require weighting or local designs around a prior estimate."
      ],
      "followUps": [
        "If the impact exponent is itself unknown (cost $\\propto$ participation$^{\\beta}$), the model is nonlinear in $\\beta$. How would you build a locally D-optimal or Bayesian design?",
        "Relate the dual of your D-optimal problem to the minimum-volume ellipsoid around the $v_k$ (B&V §7.5.2) and interpret the order types that touch the ellipsoid."
      ],
      "source": {
        "label": "B&V §7.5 (experiment design), applied to transaction-cost calibration",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "modeling-q8",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>B&V §7.4.1 computes the worst-case probability of a set over all distributions with a given mean and covariance. Connect this to portfolio risk.</p><ol><li>For portfolio return $r=w^TX$ with $\\mathbf EX=\\mu$, $\\operatorname{Cov}X=\\Sigma$, derive the worst-case probability that $r\\le-L$ (one-sided Chebyshev / Cantelli) and invert it to get a worst-case VaR at level $\\epsilon$: $\\text{WCVaR}_\\epsilon(w)=-\\mu^Tw+\\kappa(\\epsilon)\\sqrt{w^T\\Sigma w}$. Find $\\kappa(\\epsilon)$.</li><li>Compare $\\kappa(\\epsilon)$ with the Gaussian quantile at $\\epsilon=5\\%$ and $1\\%$, and with the empirical ratio VaR/sd you would expect for daily equity returns. Is the worst-case bound useful or absurdly conservative?</li><li>El Ghaoui, Oks & Oustry (2003) extend this to $\\mu,\\Sigma$ known only up to an uncertainty set. Explain why minimizing WCVaR is still a convex problem, and connect the result to mean-variance optimization: which mean-variance risk-aversion corresponds to a given $\\epsilon$?</li></ol>",
      "whyItMatters": "Distribution-free risk bounds show why mean-variance with a square-root risk term is not just a Gaussian assumption: it is the exact worst case over all distributions with given moments. That gives a defensible interpretation of risk-aversion parameters and of VaR limits.",
      "hints": [
        "Cantelli: for any distribution with mean $m$ and variance $s^2$, $\\operatorname{prob}(r\\le m-t)\\le s^2/(s^2+t^2)$, and the bound is attained.",
        "Set $s^2/(s^2+t^2)=\\epsilon$ and solve for $t/s$.",
        "The worst case over an uncertainty set of $(\\mu,\\Sigma)$ is a supremum of convex functions of $w$, hence convex; for ellipsoidal or box sets it becomes an SOCP or SDP."
      ],
      "keyPoints": [
        "$\\kappa(\\epsilon)=\\sqrt{(1-\\epsilon)/\\epsilon}$: about 4.36 at 5% and 9.95 at 1%, versus Gaussian 1.645 and 2.33.",
        "Empirical daily equity VaR/sd ratios sit near or slightly above Gaussian values at 5% and higher at 1%, far below the Chebyshev worst case, so the bound is conservative but gives a guarantee that no tail assumption can break.",
        "Minimizing $-\\mu^Tw+\\kappa\\|\\Sigma^{1/2}w\\|_2$ is an SOCP; it is the mean-standard-deviation frontier, so every $\\epsilon$ maps to a point on the usual efficient frontier.",
        "With moment uncertainty, the worst case is a supremum over the set, still convex in $w$; El Ghaoui et al. give SOCP/SDP forms.",
        "Link to B&V §7.4.1: the SDP for general sets reduces to this closed form for a half-space."
      ],
      "followUps": [
        "Add the constraint that the distribution is symmetric or unimodal; how much does $\\kappa(\\epsilon)$ drop (Gauss/Vysochanskii–Petunin type bounds)?",
        "Use the SDP of §7.4.1 for a polyhedral loss region (e.g. joint loss in two books) and compare with the product of one-dimensional bounds."
      ],
      "source": {
        "label": "B&V §7.4.1 (Chebyshev bounds) and El Ghaoui, Oks & Oustry (2003) — Worst-case value-at-risk and robust portfolio optimization",
        "url": "https://doi.org/10.1287/opre.51.4.543.16101",
        "relation": "motivated by"
      }
    }
  ],
  "projects": [
    {
      "id": "cvx-modeling-p3",
      "title": "Replicate the best subset vs lasso SNR curves (Hastie, Tibshirani & Tibshirani)",
      "level": "replication",
      "hours": "10–16",
      "paper": {
        "label": "Hastie, Tibshirani & Tibshirani (2020) — Best subset, forward stepwise or lasso? (Statistical Science 35(4)); extended version arXiv:1707.08692",
        "url": "https://arxiv.org/abs/1707.08692"
      },
      "goal": "Reproduce the relative-test-error and number-of-nonzeros curves as functions of SNR for the lasso, relaxed lasso, forward stepwise and best subset selection in the paper's low setting (n = 100, p = 10, s = 5, correlation 0.35, beta-type 2; Figure 5 of arXiv v2), and then push the SNR grid down to the range of equity alpha combination.",
      "data": "Fully simulated, following Section 3.1 of the arXiv version: X ~ N(0, Σ) with Σ_ij = ρ^|i−j|, beta-type 2 (first s coefficients equal to 1), noise variance set to βᵀΣβ / SNR, ten SNR values from 0.05 to 6 on a log scale, tuning on an independent validation set of size n.",
      "steps": [
        "Implement the simulation design exactly as in Section 3.1 (four metrics: relative risk, relative test error, PVE, number of nonzeros).",
        "Best subset in the low setting by exhaustive enumeration of all 2^10 subsets (no MIO needed); forward stepwise by greedy selection; lasso with 50 λ values from λ_max on a log grid; relaxed lasso with 10 values of the mixing parameter γ from 1 to 0.",
        "Tune each method on the validation set; average over at least 10 repetitions (use 100 if compute allows and report standard errors).",
        "Plot relative test error and number of nonzeros vs SNR for the four methods; overlay the population limits (null RTE = 1 + SNR).",
        "Extend the SNR grid down to 0.005 and 0.01 (population R² of about 0.5–1%) and repeat.",
        "Optional: medium setting (n = 500, p = 100, s = 5; Figure 6) with best subset approximated by L0Learn or solved by MIO with a time limit; document the approximation."
      ],
      "deliverables": [
        "Code that reproduces the low-setting figure from a single seed file.",
        "Side-by-side plot of your curves and a description of how they compare with Figure 5 of arXiv v2.",
        "Extended low-SNR plot and a paragraph on what it implies for alpha combination."
      ],
      "acceptance": [
        "At SNR = 0.05 the lasso's relative test error is lower than best subset's; at SNR = 6 best subset's is lower than or equal to the lasso's (the qualitative crossing reported by the authors).",
        "Relaxed lasso's relative test error is within 5% of the better of lasso and best subset at every SNR in the grid (averaged over repetitions); report any SNR where it is not.",
        "Best subset and forward stepwise curves are close throughout (mean absolute RTE difference below 0.02 across the grid).",
        "Averaged over the SNR grid, the lasso selects more nonzeros than best subset (its known tendency to over-select when tuned for prediction); report the per-SNR counts."
      ],
      "extensions": [
        "Replace Gaussian noise with Student-t (3 df) and rerun; does the crossing SNR move?",
        "Add ridge regression and the elastic net to the comparison in the extended low-SNR regime."
      ]
    }
  ],
  "problems": [
    {
      "id": "cvx-modeling-x1",
      "title": "Huber location: an outlier variable in disguise",
      "points": 10,
      "difficulty": 1,
      "source": {
        "label": "Huber (1964), Robust Estimation of a Location Parameter, Ann. Math. Statist. 35(1); B&V §6.1.2",
        "url": "https://doi.org/10.1214/aoms/1177703732",
        "relation": "motivated by"
      },
      "stem": "<p>Use the Huber penalty with threshold $M>0$,</p>$$\\phi_M(u)=\\begin{cases}u^2 & |u|\\le M\\\\ M(2|u|-M) & |u|>M.\\end{cases}$$<p>A stock has five daily returns (in %) $b=(-1,\\ 0,\\ 0.5,\\ 1.5,\\ 9)$. The 9% day is a takeover rumour. You estimate a location (a \"typical daily return\") $x\\in\\mathbf R$ by minimising $\\sum_i\\phi(b_i-x)$ for various penalties $\\phi$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Show that $\\phi_M(u)=\\min_{v\\in\\mathbf R}\\ \\{(u-v)^2+2M|v|\\}$. Interpret $v$, and state what Huber regression $\\min_x\\sum_i\\phi_M(a_i^\\top x-b_i)$ is equivalent to as a joint problem in $(x,v)$.",
          "hints": [
            "For fixed $u$ the inner problem is a one-dimensional prox of $2M|v|$: soft thresholding.",
            "Split into $|u|\\le M$ (minimiser $v=0$) and $|u|>M$ (minimiser $v=u-M\\,\\mathrm{sign}(u)$)."
          ],
          "solution": "<p>The inner objective is convex in $v$. Optimality: $0\\in -2(u-v)+2M\\,\\partial|v|$, i.e. $u-v\\in M\\,\\partial|v|$. If $|u|\\le M$, $v=0$ works (since $u\\in[-M,M]=M\\partial|0|$) and the value is $u^2$. If $|u|>M$, take $v=u-M\\,\\mathrm{sign}(u)$ (same sign as $u$, so $u-v=M\\,\\mathrm{sign}(v)$); the value is $M^2+2M(|u|-M)=M(2|u|-M)$. Both cases give $\\phi_M(u)$:</p>$$\\phi_M(u)=\\min_v\\,(u-v)^2+2M|v|,\\qquad v^\\star=\\operatorname{soft}_M(u).$$<p><b>Interpretation.</b> $v$ is an explicit outlier term: the residual is split into a Gaussian-like part $u-v$ paid quadratically and a sparse \"gross error\" $v$ paid in $\\ell_1$. Huber regression is therefore</p>$$\\min_{x,v}\\ \\|Ax-b-v\\|_2^2+2M\\|v\\|_1,$$<p>least squares with an $\\ell_1$-penalised outlier vector, a lasso in $v$. Observations with $|r_i|\\le M$ get $v_i=0$; large ones are partly absorbed by $v_i$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Optimality condition of the inner problem (soft thresholding)"
            },
            {
              "pts": 1,
              "item": "Correct case analysis giving $u^2$ and $M(2|u|-M)$"
            },
            {
              "pts": 1,
              "item": "Interprets $v$ as a sparse outlier / gross-error variable and writes the joint LS + $\\ell_1$ problem"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Compute the location estimate for (i) $\\phi(u)=u^2$, (ii) $\\phi(u)=|u|$, (iii) Huber with $M=1$. For (iii) state which observations sit in the quadratic region at the optimum and verify the optimality condition.",
          "hints": [
            "Huber's optimality condition is $\\sum_i\\psi(b_i-x)=0$ with $\\psi(u)=\\operatorname{clip}(u,-M,M)$.",
            "Guess that $-1$ and $9$ are clipped (one at $-1$, one at $+1$) and solve for $x$ from the rest."
          ],
          "solution": "<p>(i) Least squares: the mean, $x=(-1+0+0.5+1.5+9)/5=2.0$.</p><p>(ii) $\\ell_1$: the median, $x=0.5$.</p><p>(iii) The derivative condition is $\\sum_i\\psi(b_i-x)=0$, $\\psi(u)=\\max(-1,\\min(1,u))$. Guess that $b=-1$ has residual $<-1$ and $b=9$ has residual $>1$: they contribute $-1$ and $+1$, which cancel, so the three inner points must satisfy $\\sum(b_i-x)=0$, i.e. $x=(0+0.5+1.5)/3=2/3$. Check: residuals $b_i-x$ are $-1.67,\\,-0.67,\\,-0.17,\\,0.83,\\,8.33$; clipped: $-1,-0.67,-0.17,0.83,1$, sum $=0$. The guess is consistent, and the objective is convex, so</p>$$x_{\\text{Huber}}=2/3\\approx0.667,$$<p>with $\\{0,0.5,1.5\\}$ in the quadratic region and $\\{-1,9\\}$ in the linear region (outlier variables $v=-0.67$ and $v=7.33$ in the notation of (a)).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Mean $2.0$ and median $0.5$"
            },
            {
              "pts": 1,
              "item": "Huber optimality condition with the clipped influence function"
            },
            {
              "pts": 1,
              "item": "Identifies the two clipped points and solves $x=2/3$"
            },
            {
              "pts": 1,
              "item": "Verifies the clipped residuals sum to zero"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "The rumour day is revised to $+90\\%$ (a data error). How much does each of the three estimates move? Explain the result through the influence function $\\psi=\\phi'$ and say what this means for estimating betas or mean returns from daily data.",
          "hints": [
            "Only the size of $\\psi$ at the outlier matters. Which penalties have bounded $\\psi$?"
          ],
          "solution": "<p>Mean: becomes $(1+90)/5=18.2$, a move of $+16.2$. Median: unchanged at $0.5$. Huber: unchanged at $2/3$, because the point is already in the linear region and contributes $\\psi=+1$ whether it is 9 or 90.</p><p>The estimate solves $\\sum_i\\psi(b_i-x)=0$, so one observation can move it only through $\\psi$. For least squares $\\psi(u)=2u$ is unbounded: a single bad print can move the estimate without limit. Huber and $\\ell_1$ have bounded $\\psi$, so the influence of any one point is capped (at $M$). For betas and mean returns on daily data, a few event days (earnings, M&amp;A, bad ticks) dominate OLS; a bounded-influence loss caps their weight, at a small efficiency cost when the data are close to Gaussian. The threshold must be set relative to the residual scale (it is $M$ in residual units, so standardise by volatility first).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Correct moves: mean $+16.2$, median and Huber $0$"
            },
            {
              "pts": 1,
              "item": "Explains via bounded vs unbounded influence function $\\psi$"
            },
            {
              "pts": 1,
              "item": "Practical consequence for betas/means on daily data, including that $M$ is in residual-scale units"
            }
          ]
        }
      ],
      "takeaway": "Huber = least squares plus an $\\ell_1$-penalised outlier vector. Its influence function is bounded, so no single return can drag the estimate further than $M$ allows; least squares has no such cap."
    },
    {
      "id": "cvx-modeling-x2",
      "title": "Ridge through the eigenbasis: combining two correlated signals",
      "points": 14,
      "difficulty": 2,
      "source": {
        "label": "B&V exercise 6.7 (adapted)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      },
      "stem": "<p>You combine two standardised signals into a return forecast by regularised least squares, $\\min_x\\ \\|Ax-b\\|_2^2+\\delta\\|x\\|_2^2$. Only the Gram quantities matter. Here</p>$$C=A^\\top A=\\begin{pmatrix}1&0.9\\\\0.9&1\\end{pmatrix},\\qquad c=A^\\top b=\\begin{pmatrix}0.05\\\\0.03\\end{pmatrix}.$$<p>Both signals are positively correlated with the target.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Let $C=\\sum_i\\lambda_iv_iv_i^\\top$ be the eigendecomposition (equivalently $A=\\sum_i\\sigma_iu_iv_i^\\top$ with $\\lambda_i=\\sigma_i^2$). Derive $x(\\delta)=\\sum_i\\frac{v_i^\\top c}{\\lambda_i+\\delta}\\,v_i=\\sum_i\\frac{\\sigma_i}{\\sigma_i^2+\\delta}(u_i^\\top b)\\,v_i$ and the \"effective degrees of freedom\" $\\operatorname{df}(\\delta)=\\sum_i\\lambda_i/(\\lambda_i+\\delta)$. Which directions are shrunk most?",
          "hints": [
            "Normal equations: $(C+\\delta I)x=c$. Diagonalise.",
            "$v_i^\\top c=v_i^\\top A^\\top b=\\sigma_iu_i^\\top b$."
          ],
          "solution": "<p>The objective is strictly convex for $\\delta>0$; setting the gradient to zero gives $(A^\\top A+\\delta I)x=A^\\top b$, i.e. $(C+\\delta I)x=c$. With $C=V\\Lambda V^\\top$, $(C+\\delta I)^{-1}=V(\\Lambda+\\delta I)^{-1}V^\\top$, so</p>$$x(\\delta)=\\sum_i\\frac{v_i^\\top c}{\\lambda_i+\\delta}v_i,\\qquad v_i^\\top c=\\sigma_i\\,u_i^\\top b\\ \\Rightarrow\\ x(\\delta)=\\sum_i\\frac{\\sigma_i}{\\sigma_i^2+\\delta}(u_i^\\top b)v_i.$$<p>Relative to OLS ($\\delta=0$) the coefficient along $v_i$ is multiplied by $\\lambda_i/(\\lambda_i+\\delta)$. The fitted values are $Ax=\\sum_i\\frac{\\lambda_i}{\\lambda_i+\\delta}(u_i^\\top b)u_i$, a linear smoother whose trace is $\\operatorname{df}(\\delta)=\\sum_i\\lambda_i/(\\lambda_i+\\delta)$. Directions with small $\\lambda_i$ (low-variance combinations of the signals) are shrunk most.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Normal equations $(C+\\delta I)x=c$"
            },
            {
              "pts": 2,
              "item": "Eigen/SVD expansion of $x(\\delta)$ with both forms"
            },
            {
              "pts": 1,
              "item": "Shrinkage factor $\\lambda_i/(\\lambda_i+\\delta)$ and df as trace of the hat matrix"
            },
            {
              "pts": 1,
              "item": "Small-eigenvalue directions shrunk most"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Compute $x(0)$ (OLS) and $x(0.1)$ by hand using the eigenbasis, and $\\operatorname{df}(0.1)$. Explain the sign of the second coefficient under OLS.",
          "hints": [
            "$v_1=(1,1)/\\sqrt2$ with $\\lambda_1=1.9$; $v_2=(1,-1)/\\sqrt2$ with $\\lambda_2=0.1$."
          ],
          "solution": "<p>$v_1^\\top c=0.08/\\sqrt2$, $v_2^\\top c=0.02/\\sqrt2$, so $(v_i^\\top c)v_i$ equals $0.04(1,1)$ and $0.01(1,-1)$.</p><p>OLS: $x(0)=\\frac{0.04}{1.9}(1,1)+\\frac{0.01}{0.1}(1,-1)=(0.0211,0.0211)+(0.1,-0.1)=(0.1211,\\,-0.0789)$.</p><p>Ridge $\\delta=0.1$: $x(0.1)=\\frac{0.04}{2.0}(1,1)+\\frac{0.01}{0.2}(1,-1)=(0.02,0.02)+(0.05,-0.05)=(0.07,\\,-0.03)$.</p><p>$\\operatorname{df}(0.1)=1.9/2.0+0.1/0.2=0.95+0.5=1.45$.</p><p>The OLS weight on signal 2 is negative although signal 2 is positively correlated with the target: OLS mostly bets on the <em>spread</em> direction $v_2$ (signal 1 minus signal 2), whose variance is only $0.1$, so a small covariance $0.01$ is blown up by $1/\\lambda_2=10$. Ridge halves that bet ($0.1/(0.1+0.1)$) while barely touching the common direction ($1.9/2.0$).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Eigenvectors/eigenvalues and projections of $c$"
            },
            {
              "pts": 1,
              "item": "$x(0)=(0.121,-0.079)$"
            },
            {
              "pts": 1,
              "item": "$x(0.1)=(0.07,-0.03)$ and df $=1.45$"
            },
            {
              "pts": 1,
              "item": "Explains the negative weight as a leveraged bet on the low-variance spread direction"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Show that $\\|x(\\delta)\\|_2^2$ is strictly decreasing in $\\delta$, and use this to solve $\\min\\|Ax-b\\|_2^2$ s.t. $\\|x\\|_2^2=0.0058$. For which values $\\gamma$ of the norm budget does this give a ridge solution with $\\delta>0$?",
          "hints": [
            "$\\|x(\\delta)\\|^2=\\sum_i (v_i^\\top c)^2/(\\lambda_i+\\delta)^2$. Compute it at $\\delta=0.1$."
          ],
          "solution": "<p>$\\|x(\\delta)\\|_2^2=\\sum_i\\frac{(v_i^\\top c)^2}{(\\lambda_i+\\delta)^2}$, each term strictly decreasing in $\\delta\\ge0$ when $v_i^\\top c\\ne0$. The Lagrangian of the norm-constrained problem is $\\|Ax-b\\|^2+\\delta(\\|x\\|^2-\\gamma)$; its stationary point is $x(\\delta)$, so we need $\\delta\\ge0$ with $\\|x(\\delta)\\|^2=\\gamma$. Here $\\|x(0.1)\\|^2=0.0032/4+0.0002/0.04=0.0008+0.005=0.0058$ (check: $0.07^2+0.03^2=0.0058$), so the solution is $x=(0.07,-0.03)$ with multiplier $\\delta=0.1$; by monotonicity it is the unique $\\delta$. A solution with $\\delta>0$ exists iff $0<\\gamma<\\|x(0)\\|^2=0.0209$; for $\\gamma\\ge\\|x(0)\\|^2$ the inequality version $\\|x\\|^2\\le\\gamma$ is slack and OLS is optimal, while the equality version forces $\\|x\\|$ above the OLS norm and corresponds to a negative multiplier $\\delta\\in(-\\lambda_{\\min},0)$, which is no longer ridge.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Monotonicity of $\\|x(\\delta)\\|^2$ from the eigen expansion"
            },
            {
              "pts": 1,
              "item": "Identifies $\\delta=0.1$ as the multiplier for $\\gamma=0.0058$"
            },
            {
              "pts": 1,
              "item": "Range $0<\\gamma<\\|x_{\\text{OLS}}\\|^2\\approx0.0209$"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Critique: give two reasons why \"ridge with $\\delta$ chosen by cross-validation\" is not automatically the right shrinkage for an alpha combination.",
          "hints": [
            "What is ridge shrinking toward, and is the penalty invariant to how you scale each signal?"
          ],
          "solution": "<p>(1) Ridge shrinks toward $x=0$ and penalises all directions equally; a natural prior for combining signals is often an equal-weight or IC-weighted blend, so shrinking toward a target $x_0$ (penalty $\\delta\\|x-x_0\\|^2$) is more sensible. (2) The penalty is not scale invariant: rescaling a signal changes its effective penalty, so signals must be standardised consistently (and time-series standardisation choices matter). Further valid points: CV on overlapping, autocorrelated returns overstates out-of-sample fit unless folds are purged/embargoed; the target is portfolio P&amp;L after costs, not squared forecast error, so the CV loss is misaligned.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Shrinkage target / isotropic penalty point"
            },
            {
              "pts": 1,
              "item": "Scale dependence, or CV leakage / loss misalignment"
            }
          ]
        }
      ],
      "takeaway": "Ridge acts eigen-direction by eigen-direction with factor $\\lambda_i/(\\lambda_i+\\delta)$: it leaves the common signal direction alone and kills the leveraged spread bets that OLS makes on nearly collinear signals."
    },
    {
      "id": "cvx-modeling-x3",
      "title": "Worst-case beta with interval uncertainty in the factor",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "B&V exercise 6.8(b) (adapted)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      },
      "stem": "<p>Worst-case robust approximation with coefficient bounds: $\\min_x\\ \\sup_{A\\in\\mathcal A}\\|Ax-b\\|$ with $\\mathcal A=\\{\\bar A+\\Delta:\\ |\\Delta_{ij}|\\le\\rho_{ij}\\}$. You estimate a stock's beta $x\\in\\mathbf R$ to a factor whose returns are measured with error (a proxy ETF instead of the true factor). Four observations (in %):</p>$$\\bar f=(1,\\ 2,\\ -1,\\ -3),\\qquad y=(1.1,\\ 1.8,\\ -0.8,\\ -3.6).$$<p>Each $f_t$ is only known to within $\\pm\\rho$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "For a norm $\\|\\cdot\\|$ that is monotone in the absolute values of the entries ($\\ell_1,\\ell_2,\\ell_\\infty$), show that $\\sup_{A\\in\\mathcal A}\\|Ax-b\\|=\\big\\|\\,|\\bar Ax-b|+P|x|\\,\\big\\|$ where $P=(\\rho_{ij})$ and $|\\cdot|$ is elementwise. Conclude that the $\\ell_1$ and $\\ell_\\infty$ versions are LPs and the $\\ell_2$ version is an SOCP.",
          "hints": [
            "Rows decouple: the $i$-th residual is $\\bar a_i^\\top x-b_i+\\Delta_i^\\top x$.",
            "Maximise each $|r_i|$ separately and then use monotonicity of the norm."
          ],
          "solution": "<p>The $i$-th residual is $r_i=\\bar a_i^\\top x-b_i+\\sum_j\\Delta_{ij}x_j$, and the rows of $\\Delta$ vary independently. For each $i$, $\\sup|r_i|=|\\bar a_i^\\top x-b_i|+\\sum_j\\rho_{ij}|x_j|$, attained by $\\Delta_{ij}=\\rho_{ij}\\,\\mathrm{sign}(x_j)\\,\\mathrm{sign}(\\bar a_i^\\top x-b_i)$. A single $\\Delta$ attains all row maxima simultaneously, and a monotone norm is maximised by maximising each $|r_i|$, so</p>$$\\sup_{A\\in\\mathcal A}\\|Ax-b\\|=\\big\\|\\,|\\bar Ax-b|+P|x|\\,\\big\\|.$$<p>Introduce $t\\ge|x|$, $s\\ge|\\bar Ax-b|$ (linear inequalities). Then minimise $\\|s+Pt\\|$: for $\\ell_1$ minimise $\\mathbf 1^\\top(s+Pt)$, for $\\ell_\\infty$ minimise $u$ with $s+Pt\\le u\\mathbf 1$ (LPs), for $\\ell_2$ minimise $\\|s+Pt\\|_2$, an SOCP. Replacing $|\\cdot|$ by $s,t$ is exact because the norm is monotone.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Row-wise decoupling and the per-row supremum $|\\bar a_i^\\top x-b_i|+\\rho_i^\\top|x|$"
            },
            {
              "pts": 1,
              "item": "Single maximising $\\Delta$ / monotonicity gives the norm formula"
            },
            {
              "pts": 1,
              "item": "Epigraph variables give LP ($\\ell_1,\\ell_\\infty$) and SOCP ($\\ell_2$)"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Take the $\\ell_1$ norm and $\\rho_{t}=\\rho$ for all $t$. Compute the nominal LAD beta ($\\rho=0$) and the robust beta as a function of $\\rho\\ge0$. Give all breakpoints.",
          "hints": [
            "$\\sum_t|f_tx-y_t|=\\sum_t|f_t|\\,|x-y_t/f_t|$: a weighted median problem. The robust objective adds $4\\rho|x|$.",
            "Ratios $y_t/f_t$: $1.1,0.9,0.8,1.2$ with weights $1,2,1,3$. Track the slope on each interval."
          ],
          "solution": "<p>With (a), the robust objective is $F(x)=\\sum_t|f_t|\\,|x-q_t|+4\\rho|x|$ with $q=(1.1,0.9,0.8,1.2)$, weights $|f|=(1,2,1,3)$ (total 7). Sorted: $0.8\\,(1),\\ 0.9\\,(2),\\ 1.1\\,(1),\\ 1.2\\,(3)$. For $x>0$ the slope of the data term is (weight left of $x$) $-$ (weight right of $x$), plus $4\\rho$ from the penalty:</p><table><thead><tr><th>interval</th><th>data slope</th><th>total slope</th></tr></thead><tbody><tr><td>$(0,0.8)$</td><td>$-7$</td><td>$-7+4\\rho$</td></tr><tr><td>$(0.8,0.9)$</td><td>$-5$</td><td>$-5+4\\rho$</td></tr><tr><td>$(0.9,1.1)$</td><td>$-1$</td><td>$-1+4\\rho$</td></tr><tr><td>$(1.1,1.2)$</td><td>$+1$</td><td>$+1+4\\rho$</td></tr></tbody></table><p>Nominal ($\\rho=0$): the slope changes sign at $1.1$, so $x_{\\text{LAD}}=1.1$ (the weighted median). Robust: the minimiser is where the total slope changes sign:</p>$$x^\\star(\\rho)=\\begin{cases}1.1 & 0\\le\\rho<1/4\\\\ 0.9 & 1/4<\\rho<5/4\\\\ 0.8 & 5/4<\\rho<7/4\\\\ 0 & \\rho>7/4\\end{cases}$$<p>(at a breakpoint any point of the corresponding interval is optimal). For comparison, OLS gives $\\sum f_ty_t/\\sum f_t^2=16.3/15=1.087$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Rewrites as weighted median plus $4\\rho|x|$"
            },
            {
              "pts": 1,
              "item": "Nominal LAD $=1.1$"
            },
            {
              "pts": 2,
              "item": "Correct breakpoints $1/4,\\ 5/4,\\ 7/4$ and values $1.1,0.9,0.8,0$"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Interpret: what does interval uncertainty in the regressor do to the estimator, and how does this compare with the effect of classical measurement error in $f$ on OLS?",
          "hints": [
            "Look at the penalty term $\\|P|x|\\|$. What prior does it resemble?"
          ],
          "solution": "<p>Worst-case uncertainty in the regressor adds a penalty proportional to $|x|$, an $\\ell_1$ (lasso-type) shrinkage of beta toward zero, whose strength grows with $\\rho$ and with the number of observations. The robust estimate moves down through the weighted order statistics and is exactly zero once $4\\rho$ exceeds the total weight 7. Classical errors-in-variables already bias OLS toward zero (attenuation by $\\operatorname{var}(f)/(\\operatorname{var}(f)+\\sigma_e^2)$). So the robust estimator shrinks in the same direction as the bias it should correct: it protects the worst-case fit, not the estimate of the true beta.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Identifies $\\ell_1$ shrinkage toward zero from the $P|x|$ term"
            },
            {
              "pts": 1,
              "item": "Contrasts with attenuation bias: robust estimator shrinks further in the same direction"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Critique the box model for this application: name two ways it misrepresents real factor-proxy error.",
          "hints": [
            "Is the error in $f_t$ independent across $t$ and does the adversary get to pick each sign separately?"
          ],
          "solution": "<p>(1) The supremum lets the adversary choose each $\\Delta_t$ separately with the sign that hurts most, so the bound is attained by a perturbation correlated with the residual signs; real proxy error is noise with roughly zero mean, independent of the stock's idiosyncratic return. A stochastic robust formulation ($\\mathbb E\\|(\\bar A+U)x-b\\|^2$, giving Tikhonov) or an errors-in-variables/total-least-squares model is closer to the truth. (2) Shrinking to zero is the wrong prior for beta: cross-sectional betas centre near 1, so one would penalise $|x-1|$ (Vasicek-style). Also: the box size grows the penalty linearly in $T$, so with years of data the robust estimate collapses to 0 unless $\\rho$ is scaled down, which shows it is not a statistical model.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Adversarial, sign-correlated perturbations vs zero-mean noise (suggests stochastic/EIV alternative)"
            },
            {
              "pts": 1,
              "item": "Wrong shrinkage target (beta prior near 1) or penalty growing with $T$"
            }
          ]
        }
      ],
      "takeaway": "Box uncertainty in the data matrix turns into an $\\ell_1$-type penalty on the coefficients: robustness is regularisation, and you must check that the shrinkage it implies points the right way for your estimand."
    },
    {
      "id": "cvx-modeling-x4",
      "title": "A regime detector: Neyman–Pearson as a linear program",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "B&V §7.3 (optimal detector design) and exercise 7.11",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>You classify each day as calm ($\\theta=1$) or stress ($\\theta=2$) from an observed signal $X\\in\\{1,2,3\\}$ (low, middle, high implied-vol bucket). The conditional distributions are the columns</p>$$p^{(1)}=P(X=\\cdot\\mid\\text{calm})=(0.6,\\ 0.3,\\ 0.1),\\qquad p^{(2)}=P(X=\\cdot\\mid\\text{stress})=(0.1,\\ 0.3,\\ 0.6).$$<p>A randomised detector is a matrix $T\\in\\mathbf R^{2\\times3}$, $T\\ge0$, $\\mathbf 1^\\top T=\\mathbf 1^\\top$: column $k$ gives the probabilities of declaring calm/stress when $X=k$. Let $P_{fa}$ be the probability of declaring stress on a calm day and $P_{m}$ the probability of declaring calm on a stress day.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Write $P_{fa}$ and $P_m$ as functions of $T$, and show that the set of achievable pairs $(P_{fa},P_m)$ is a convex polygon. Formulate the minimax detector ($\\min\\max(P_{fa},P_m)$) as an LP.",
          "hints": [
            "Both error probabilities are linear in the entries of $T$; the feasible set of $T$ is a product of simplices."
          ],
          "solution": "<p>$P_{fa}=\\sum_kT_{2k}p^{(1)}_k$ and $P_m=\\sum_kT_{1k}p^{(2)}_k$, both linear in $T$. The feasible set of $T$ (each column in the probability simplex) is a polytope, and the image of a polytope under a linear map is a polytope, so the achievable set is a convex polygon. Its vertices come from deterministic detectors (columns that are unit vectors), consistent with exercise 7.11: every randomised detector is a convex combination of deterministic ones. Minimax LP:</p>$$\\min_{T,s}\\ s\\quad\\text{s.t.}\\quad \\textstyle\\sum_kT_{2k}p^{(1)}_k\\le s,\\ \\ \\sum_kT_{1k}p^{(2)}_k\\le s,\\ \\ T\\ge0,\\ \\ T_{1k}+T_{2k}=1.$$",
          "rubric": [
            {
              "pts": 1,
              "item": "Linear expressions for $P_{fa}$ and $P_m$"
            },
            {
              "pts": 1,
              "item": "Convexity of the achievable set (linear image of a polytope; vertices are deterministic detectors)"
            },
            {
              "pts": 1,
              "item": "Correct minimax LP"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Compute the Pareto-optimal vertices of the achievable set and the minimax detector with its error rate. Compare with the best deterministic minimax detector.",
          "hints": [
            "Order the outcomes by likelihood ratio $p^{(2)}_k/p^{(1)}_k$: $1/6,\\ 1,\\ 6$. Optimal deterministic detectors declare stress on an upper set of this order.",
            "The minimax point lies on the segment joining two adjacent vertices; randomise on the outcome where they differ."
          ],
          "solution": "<p>Likelihood ratios are $1/6,1,6$ for $X=1,2,3$. The Pareto (likelihood-ratio) deterministic detectors declare stress on $\\emptyset$, $\\{3\\}$, $\\{2,3\\}$, $\\{1,2,3\\}$, with</p>$$(P_{fa},P_m)=(0,1),\\quad(0.1,0.4),\\quad(0.4,0.1),\\quad(1,0).$$<p>The lower-left boundary is the polyline through these points. The line $P_{fa}=P_m$ crosses the segment between $(0.1,0.4)$ and $(0.4,0.1)$ at its midpoint, $(0.25,0.25)$. That point is reached by declaring stress for $X=3$, calm for $X=1$, and flipping a fair coin for $X=2$:</p>$$T^\\star=\\begin{pmatrix}1&0.5&0\\\\0&0.5&1\\end{pmatrix},\\qquad \\max(P_{fa},P_m)=0.25.$$<p>The best deterministic detector achieves only $\\min\\{\\max(0.1,0.4),\\max(0.4,0.1)\\}=0.4$ (the two extreme detectors give 1). Randomisation improves the minimax error from $0.40$ to $0.25$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Likelihood-ratio ordering"
            },
            {
              "pts": 1,
              "item": "Correct four vertices"
            },
            {
              "pts": 1,
              "item": "Minimax detector randomises at $X=2$ with probability $1/2$, error $0.25$"
            },
            {
              "pts": 1,
              "item": "Deterministic minimax error $0.4$"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Stress days have prior probability $0.2$. A missed stress day costs 5 (you stay levered into a drawdown), a false alarm costs 1 (you de-risk for nothing). Find the Bayes-optimal detector and its expected cost. Then explain what randomisation means operationally for a risk overlay, and why it is never needed in this Bayes problem.",
          "hints": [
            "Expected cost $=0.8\\cdot1\\cdot P_{fa}+0.2\\cdot5\\cdot P_m$: a linear objective over the polygon, minimised at a vertex."
          ],
          "solution": "<p>Expected cost $J=0.8P_{fa}+1.0P_m$. At the vertices: $(0,1)\\to1.00$, $(0.1,0.4)\\to0.48$, $(0.4,0.1)\\to0.42$, $(1,0)\\to0.80$. The optimum is to declare stress when $X\\in\\{2,3\\}$, cost $0.42$. Equivalently, declare stress when the likelihood ratio exceeds $\\frac{0.8\\cdot1}{0.2\\cdot5}=0.8$: true for $X=2$ (ratio 1) and $X=3$ (ratio 6).</p><p>A linear objective over a polygon is minimised at a vertex, which is a deterministic detector, so randomisation is never strictly needed for a weighted-sum (Bayes) criterion; it matters only for constrained or minimax criteria where the optimum lies on an edge. Operationally, a randomised decision is a fractional action: de-risk half the book when $X=2$. With a continuous action (position size) the \"coin flip\" becomes a partial hedge, which is how risk overlays naturally implement it.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Bayes objective $0.8P_{fa}+P_m$ and evaluation at vertices"
            },
            {
              "pts": 1,
              "item": "Optimal detector $\\{2,3\\}$, cost $0.42$ (or LR threshold $0.8$)"
            },
            {
              "pts": 1,
              "item": "Linear objective attains its minimum at a vertex, so no randomisation; randomisation = fractional de-risking"
            }
          ]
        }
      ],
      "takeaway": "Error probabilities are linear in a randomised detector, so the achievable set is a polygon with deterministic likelihood-ratio tests at the vertices. Bayes criteria pick a vertex; minimax or constrained criteria may land on an edge, and then the optimal action is fractional."
    },
    {
      "id": "cvx-modeling-x5",
      "title": "D-, E- and A-optimal designs for estimating two factor returns",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "B&V §7.5 (experiment design); Kiefer & Wolfowitz (1960), The Equivalence of Two Extremum Problems",
        "url": "https://doi.org/10.4153/CJM-1960-030-4",
        "relation": "motivated by"
      },
      "stem": "<p>You estimate two factor returns $\\theta\\in\\mathbf R^2$ from test-portfolio returns $y=v^\\top\\theta+\\varepsilon$, $\\varepsilon$ i.i.d. with variance $\\sigma^2$. Three kinds of test portfolio are available, with exposure vectors</p>$$v_1=(1,0),\\qquad v_2=(0,1),\\qquad v_3=(1,1).$$<p>A relaxed design puts fraction $\\lambda_i\\ge0$, $\\sum_i\\lambda_i=1$, of the $m$ observations on type $i$. The error covariance of the least-squares estimate is $\\frac{\\sigma^2}{m}M(\\lambda)^{-1}$ with $M(\\lambda)=\\sum_i\\lambda_iv_iv_i^\\top$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Derive the optimality condition for the D-optimal design ($\\max\\log\\det M(\\lambda)$): $\\lambda$ is optimal iff $v_i^\\top M^{-1}v_i\\le p$ for all $i$, with equality where $\\lambda_i>0$ ($p=2$ is the dimension). Use it to find the D-optimal design here.",
          "hints": [
            "$\\partial\\log\\det M/\\partial\\lambda_i=v_i^\\top M^{-1}v_i$. Write KKT with a multiplier for $\\sum\\lambda_i=1$, and use $\\sum_i\\lambda_iv_i^\\top M^{-1}v_i=\\operatorname{tr}(I)$.",
            "By symmetry try $\\lambda_1=\\lambda_2=a$, $\\lambda_3=1-2a$."
          ],
          "solution": "<p>The problem $\\max\\log\\det M(\\lambda)$ s.t. $\\lambda\\ge0$, $\\mathbf 1^\\top\\lambda=1$ is concave. KKT: with gradient $g_i=v_i^\\top M^{-1}v_i$, there is $\\nu$ with $g_i\\le\\nu$ for all $i$ and $g_i=\\nu$ when $\\lambda_i>0$. Multiply by $\\lambda_i$ and sum: $\\nu=\\sum_i\\lambda_ig_i=\\operatorname{tr}(M^{-1}\\sum_i\\lambda_iv_iv_i^\\top)=\\operatorname{tr}I=p$. So the condition is $v_i^\\top M^{-1}v_i\\le p$ with equality on the support (Kiefer–Wolfowitz).</p><p>With $\\lambda=(a,a,1-2a)$: $M=\\begin{pmatrix}1-a&1-2a\\\\1-2a&1-a\\end{pmatrix}$, $\\det M=(1-a)^2-(1-2a)^2=2a-3a^2$, maximised at $a=1/3$. So $\\lambda^\\star=(1/3,1/3,1/3)$, $M=\\tfrac13\\begin{pmatrix}2&1\\\\1&2\\end{pmatrix}$, $M^{-1}=\\begin{pmatrix}2&-1\\\\-1&2\\end{pmatrix}$, $\\det M=1/3$. Check: $v_1^\\top M^{-1}v_1=2$, $v_2^\\top M^{-1}v_2=2$, $v_3^\\top M^{-1}v_3=2-1-1+2=2$. All equal $p=2$, so the uniform design is D-optimal (no symmetry assumption needed once the condition is verified).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Gradient of $\\log\\det$ and KKT with simplex constraint"
            },
            {
              "pts": 1,
              "item": "Shows the multiplier equals $p$ via the trace identity"
            },
            {
              "pts": 1,
              "item": "Finds $\\lambda^\\star=(1/3,1/3,1/3)$"
            },
            {
              "pts": 1,
              "item": "Verifies $v_i^\\top M^{-1}v_i=2$ for all $i$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Find the E-optimal design (maximise $\\lambda_{\\min}(M)$) and the A-optimal design (minimise $\\operatorname{tr}M^{-1}$), restricting to symmetric designs $\\lambda=(a,a,1-2a)$. Report $\\lambda$ and the criterion values.",
          "hints": [
            "The eigenvectors of $M$ are $(1,1)$ and $(1,-1)$ for symmetric designs; the eigenvalues are $2-3a$ and $a$.",
            "For A-optimality minimise $2(1-a)/(2a-3a^2)$; you get a quadratic in $a$."
          ],
          "solution": "<p>For $\\lambda=(a,a,1-2a)$ the eigenvalues of $M$ are $(1-a)+(1-2a)=2-3a$ along $(1,1)$ and $(1-a)-(1-2a)=a$ along $(1,-1)$.</p><p><b>E-optimal:</b> maximise $\\min(2-3a,a)$ over $a\\in[0,1/2]$. The minimum is $a$ for $a\\le1/2$, so $a=1/2$: $\\lambda_E=(1/2,1/2,0)$, $\\lambda_{\\min}=1/2$. The diagonal portfolio $v_3$ is dropped.</p><p><b>A-optimal:</b> $\\operatorname{tr}M^{-1}=\\frac{1}{2-3a}+\\frac1a=\\frac{2(1-a)}{a(2-3a)}$. Setting the derivative of its log to zero: $-\\frac1{1-a}-\\frac1a+\\frac3{2-3a}=0\\iff3a^2-6a+2=0$, so $a=1-1/\\sqrt3\\approx0.4226$, $\\lambda_A\\approx(0.423,0.423,0.155)$, $\\operatorname{tr}M^{-1}=2+\\sqrt3\\approx3.732$.</p><p>Comparison: D gives $\\operatorname{tr}M^{-1}=4$, $\\lambda_{\\min}=1/3$; E gives $\\operatorname{tr}M^{-1}=4$, $\\det M=1/4$; A gives $\\det M\\approx0.309$, $\\lambda_{\\min}\\approx0.423$. Each design is best only for its own criterion.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Eigenvalues $2-3a$ and $a$"
            },
            {
              "pts": 1,
              "item": "E-optimal $(1/2,1/2,0)$, $\\lambda_{\\min}=1/2$"
            },
            {
              "pts": 1,
              "item": "A-optimal $a=1-1/\\sqrt3$, trace $2+\\sqrt3$"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Interpret the D-optimality condition geometrically via the dual (minimum-volume ellipsoid), and explain why E-optimality drops $v_3$ while A- and D-optimality keep it.",
          "hints": [
            "The ellipsoid $\\{x:x^\\top M^{-1}x\\le p\\}$ contains every candidate $v_i$."
          ],
          "solution": "<p>The dual of D-optimal design is the minimum-volume ellipsoid centred at the origin that contains all candidates $\\pm v_i$; at the optimum it is $\\{x:\\ x^\\top M^{-1}x\\le p\\}$, and the condition $v_i^\\top M^{-1}v_i\\le p$ says every candidate is inside, with the support points on the boundary. Here all three $v_i$ touch the ellipse $\\{x:\\ 2x_1^2-2x_1x_2+2x_2^2\\le2\\}$. $v_i^\\top M^{-1}v_i$ is also the (scaled) prediction variance at $v_i$: D-optimal designs equalise the worst prediction variance (G-optimality).</p><p>E-optimality only cares about the worst direction, which is the spread $(1,-1)$. $v_3=(1,1)$ is orthogonal to it and contributes nothing to that eigenvalue, so all mass goes to $v_1,v_2$. D and A also value precision along $(1,1)$, which $v_3$ supplies cheaply.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Minimum-volume ellipsoid dual with support points on the boundary"
            },
            {
              "pts": 1,
              "item": "E-criterion targets the $(1,-1)$ direction, which $v_3$ does not inform"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Critique: you have $m=4$ observations. What goes wrong with the relaxed D-optimal design, and name one modelling assumption whose failure would change the design.",
          "hints": [
            "$m\\lambda_i$ must be integers."
          ],
          "solution": "<p>$m\\lambda^\\star=(4/3,4/3,4/3)$ is not integral. Rounding gives e.g. $(1,1,2)$ or $(2,1,1)$, and the relaxed optimum is only an upper bound on what an integer design achieves; the gap is $O(p/m)$ in the scale of the criterion and is serious for tiny $m$. Assumptions: homoscedastic, uncorrelated noise (if the diagonal portfolio $v_3$ has twice the noise variance, its information is halved and the design shifts toward $v_1,v_2$); a correctly specified linear model (if exposures are estimated, $v_i$ itself is noisy); a fixed $\\theta$ (time-varying factor returns call for sequential designs).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Integrality/rounding issue with $m=4$"
            },
            {
              "pts": 1,
              "item": "A concrete assumption (homoscedastic noise, known exposures, linear model) and its effect"
            }
          ]
        }
      ],
      "takeaway": "D-optimality has a clean certificate, $v_i^\\top M^{-1}v_i\\le p$ with equality on the support, which is the minimum-volume ellipsoid in dual form. The scalarisation changes the answer: E-optimality throws away a candidate that D and A keep."
    },
    {
      "id": "cvx-modeling-x6",
      "title": "Covariance ML with a condition-number cap",
      "points": 14,
      "difficulty": 3,
      "source": {
        "label": "B&V §7.1.1, problem (7.5); Won, Lim, Kim & Rajaratnam (2013), Condition-number-regularized covariance estimation, JRSS-B 75(3)",
        "url": "https://doi.org/10.1111/j.1467-9868.2012.01049.x",
        "relation": "motivated by"
      },
      "stem": "<p>For zero-mean Gaussian returns with sample covariance $Y\\succ0$ ($N$ observations), the scaled log-likelihood in the precision matrix $S=R^{-1}$ is $\\log\\det S-\\operatorname{tr}(SY)$, concave in $S$. B&V §7.1.1 caps the condition number of $R$ by solving</p>$$\\max_{S,u}\\ \\log\\det S-\\operatorname{tr}(SY)\\quad\\text{s.t.}\\quad uI\\preceq S\\preceq\\kappa uI.$$<p>Let $Y=Q\\operatorname{diag}(l_1,\\dots,l_n)Q^\\top$ with $l_1\\ge\\dots\\ge l_n$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "First fix the bounds: $\\alpha I\\preceq S\\preceq\\beta I$ for given $0<\\alpha<\\beta$. Show that an optimal $S$ has the eigenvectors of $Y$ and that the eigenvalues of $R=S^{-1}$ are $r_i=\\operatorname{clip}(l_i,\\,1/\\beta,\\,1/\\alpha)$.",
          "hints": [
            "For fixed eigenvalues $s_1\\ge\\dots\\ge s_n$ of $S$, $\\operatorname{tr}(SY)\\ge\\sum_is_il_{n+1-i}$ (von Neumann / Ruhe trace inequality), with equality when $S$ shares eigenvectors with $Y$ in reversed order.",
            "The remaining problem is separable: $\\max_{s\\in[\\alpha,\\beta]}\\log s-sl$."
          ],
          "solution": "<p>$\\log\\det S=\\sum_i\\log s_i$ depends only on the eigenvalues of $S$. For fixed eigenvalues, $\\operatorname{tr}(SY)$ is minimised, with value $\\sum_is_i^{\\downarrow}l_i^{\\uparrow}$ (largest $s$ paired with smallest $l$), by $S=Q\\operatorname{diag}(s)Q^\\top$ with $s$ ordered oppositely to $l$. So we may take $S=Q\\operatorname{diag}(s)Q^\\top$ and solve</p>$$\\max_{s}\\ \\sum_i\\big(\\log s_i-s_il_i\\big)\\quad\\text{s.t.}\\quad \\alpha\\le s_i\\le\\beta.$$<p>Each term is concave with unconstrained maximiser $s_i=1/l_i$, so $s_i=\\operatorname{clip}(1/l_i,\\alpha,\\beta)$. These are automatically ordered oppositely to $l$, so the pairing is consistent. Inverting, $r_i=1/s_i=\\operatorname{clip}(l_i,1/\\beta,1/\\alpha)$: keep the sample eigenvectors and clip the sample eigenvalues to $[1/\\beta,1/\\alpha]$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Uses the trace inequality to reduce to $S$ sharing eigenvectors with $Y$ (reversed order)"
            },
            {
              "pts": 2,
              "item": "Separable scalar problems with solution $s_i=\\operatorname{clip}(1/l_i,\\alpha,\\beta)$"
            },
            {
              "pts": 1,
              "item": "Checks ordering consistency"
            },
            {
              "pts": 1,
              "item": "States $r_i=\\operatorname{clip}(l_i,1/\\beta,1/\\alpha)$"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Now let $u$ be free. Writing $\\tau=1/(\\kappa u)$, the eigenvalues of $R$ are $r_i=\\operatorname{clip}(l_i,\\tau,\\kappa\\tau)$. Show that the optimal $\\tau$ satisfies $\\tau=\\dfrac{\\sum_{i\\in\\mathcal L}l_i+\\sum_{i\\in\\mathcal H}l_i/\\kappa}{|\\mathcal L|+|\\mathcal H|}$, where $\\mathcal L=\\{i:l_i<\\tau\\}$ and $\\mathcal H=\\{i:l_i>\\kappa\\tau\\}$. Then compute $R$'s eigenvalues for $l=(4,\\,1,\\,0.25)$ and $\\kappa=4$.",
          "hints": [
            "The objective in eigenvalues of $R$ is $\\sum_i(-\\log r_i-l_i/r_i)$. Differentiate with respect to $\\tau$ for clipped-low terms ($r_i=\\tau$) and clipped-high terms ($r_i=\\kappa\\tau$); unclipped terms do not depend on $\\tau$.",
            "Guess $\\mathcal L=\\{0.25\\}$, $\\mathcal H=\\{4\\}$ and check consistency."
          ],
          "solution": "<p>By (a), for given $\\tau$ the objective is $h(\\tau)=\\sum_i\\big(-\\log r_i-l_i/r_i\\big)$ with $r_i=\\operatorname{clip}(l_i,\\tau,\\kappa\\tau)$. Unclipped terms do not depend on $\\tau$. For $i\\in\\mathcal L$: $\\frac{d}{d\\tau}(-\\log\\tau-l_i/\\tau)=\\frac{l_i-\\tau}{\\tau^2}$. For $i\\in\\mathcal H$: $\\frac{d}{d\\tau}(-\\log\\kappa\\tau-\\frac{l_i}{\\kappa\\tau})=\\frac{l_i/\\kappa-\\tau}{\\tau^2}$. $h$ is continuous and differentiable (terms enter and leave the clipped sets with zero derivative), and the problem is jointly convex in $(S,u)$, so the stationary point is optimal:</p>$$\\sum_{i\\in\\mathcal L}(l_i-\\tau)+\\sum_{i\\in\\mathcal H}(l_i/\\kappa-\\tau)=0\\iff \\tau=\\frac{\\sum_{\\mathcal L}l_i+\\sum_{\\mathcal H}l_i/\\kappa}{|\\mathcal L|+|\\mathcal H|}.$$<p>For $l=(4,1,0.25)$, $\\kappa=4$: guess $\\mathcal L=\\{0.25\\}$, $\\mathcal H=\\{4\\}$, so $\\tau=(0.25+4/4)/2=0.625$, $\\kappa\\tau=2.5$. Check: $0.25<0.625$, $0.625\\le1\\le2.5$, $4>2.5$. Consistent. Hence</p>$$r=(2.5,\\ 1,\\ 0.625),\\qquad \\text{condition number }4\\ (\\text{was }16),\\qquad u=1/(\\kappa\\tau)=0.4.$$<p>Log-likelihood: $\\sum(-\\log r_i-l_i/r_i)=-3.446$ versus $-3$ for the unconstrained ML $R=Y$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Objective in terms of clipped eigenvalues"
            },
            {
              "pts": 2,
              "item": "Derivatives for low/high clipped sets and the fixed-point formula for $\\tau$"
            },
            {
              "pts": 1,
              "item": "Computes $\\tau=0.625$ with consistency check"
            },
            {
              "pts": 1,
              "item": "Eigenvalues $(2.5,1,0.625)$"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Interpret for a minimum-variance portfolio $w\\propto R^{-1}\\mathbf 1$: what does the cap do to the weights, and how does it differ from linear shrinkage $R=(1-\\delta)Y+\\delta\\bar lI$?",
          "hints": [
            "In the eigenbasis, the weight component along $q_i$ is proportional to $(q_i^\\top\\mathbf 1)/r_i$."
          ],
          "solution": "<p>$R^{-1}\\mathbf 1=\\sum_i\\frac{q_i^\\top\\mathbf 1}{r_i}q_i$: the min-variance portfolio loads hardest on the smallest-eigenvalue directions, which are the most underestimated by the sample covariance (eigenvalue spreading). Capping the condition number raises the small eigenvalues (here $0.25\\to0.625$, cutting that loading by a factor 2.5) and lowers the largest, so the ratio of loadings across directions is at most $\\kappa$, limiting leverage and concentration. Unlike linear shrinkage, which moves <em>every</em> eigenvalue toward the mean, this is nonlinear: the middle of the spectrum ($l=1$) is left untouched and only the extremes are clipped.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Min-variance loads on small-eigenvalue directions; cap limits the loading ratio to $\\kappa$"
            },
            {
              "pts": 1,
              "item": "Contrast: clipping only the extremes vs moving all eigenvalues (linear shrinkage)"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Critique: (i) what happens when $n>N$, and (ii) what does the estimator leave uncorrected?",
          "hints": [
            "With $n>N$, some $l_i=0$. Is the formula for $\\tau$ still finite? Then think about eigenvectors."
          ],
          "solution": "<p>(i) With $n>N$, $Y$ is singular and the unconstrained likelihood is unbounded. The cap fixes this: zero eigenvalues fall in $\\mathcal L$ and contribute $0$ to the numerator, and $\\tau$ stays positive as long as some eigenvalue is clipped from above. E.g. $l=(4,1,0)$, $\\kappa=4$ gives $\\tau=(0+1)/2=0.5$, $r=(2,1,0.5)$. (ii) It keeps the sample eigenvectors, which are themselves noisy when $n/N$ is not small, so directions are not corrected. It also maximises in-sample likelihood rather than out-of-sample portfolio variance, so $\\kappa$ should be chosen by (purged) cross-validation on the quantity you care about.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Singular $Y$: cap restores a bounded problem (with example or argument)"
            },
            {
              "pts": 1,
              "item": "Noisy sample eigenvectors kept / criterion is likelihood, not portfolio risk"
            }
          ]
        }
      ],
      "takeaway": "Constraints on the spectrum of a covariance matrix become eigenvalue clipping with the sample eigenvectors kept; with a condition-number cap the clip level has a closed-form fixed point. It is nonlinear shrinkage, aimed at the small eigenvalues that min-variance portfolios exploit."
    }
  ]
}
);
