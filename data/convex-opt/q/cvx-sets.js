LAB.extend("cvx-sets", {
  "questions": [
    {
      "id": "cvx-sets-q1",
      "type": "derive",
      "difficulty": 2,
      "prompt": "<p>You run a long-only book benchmarked to a universe of $n$ stocks with betas $\\beta\\in\\mathbb R^n$. Risk wants every name held with strictly positive weight, the book fully invested, and a portfolio beta exactly equal to a target $\\beta_{\\rm tgt}$. In matrix form: find $w\\succ0$ with $Aw=b$, where $A=\\begin{bmatrix}\\mathbf 1^T\\\\ \\beta^T\\end{bmatrix}$ and $b=(1,\\beta_{\\rm tgt})$.</p><ol><li>Prove the alternative: there is a $w\\succ 0$ with $Aw=b$ if and only if there is no $\\lambda$ with $A^T\\lambda\\succeq0$, $A^T\\lambda\\ne0$ and $b^T\\lambda\\le0$. Assume $b\\in\\mathcal R(A)$.</li><li>Specialize it. Show that if every beta satisfies $\\beta_i\\ge\\beta_{\\min}>\\beta_{\\rm tgt}$, an explicit $\\lambda$ certifies infeasibility, and read it as a sentence a PM would understand.</li><li>Contrast with the non-strict version ($w\\succeq0$). Construct a universe where $w\\succeq0$ is feasible but $w\\succ0$ is not, and explain why the distinction matters for interior-point methods and for the strict-feasibility assumptions that appear later in duality.</li><li>Add $k$ sector-neutrality rows (benchmark-relative). Describe how you would extract, from a solver's dual output, the smallest subset of rows that is already infeasible.</li></ol>",
      "whyItMatters": "Every \"infeasible\" status from an optimizer has a separating hyperplane behind it. Being able to read that certificate in portfolio language turns a failed rebalance into a one-line diagnosis.",
      "hints": [
        "Follow the hint in B&V exercise 2.20: first characterize the linear functions that are constant on the affine set $\\{w: Aw=b\\}$.",
        "Apply the separating hyperplane theorem to the affine set $\\{w:Aw=b\\}$ and the open convex cone $\\mathbb R^n_{++}$. A hyperplane separating an affine set from something must be constant on the affine set (Example 2.19).",
        "For the beta case try $\\lambda=(-\\beta_{\\min},1)$: then $A^T\\lambda=\\beta-\\beta_{\\min}\\mathbf 1\\succeq0$ and $b^T\\lambda=\\beta_{\\rm tgt}-\\beta_{\\min}<0$."
      ],
      "keyPoints": [
        "Separation of the affine set from $\\mathbb R^n_{++}$ gives $c\\ne0$ with $c^Tw\\le d$ on the affine set and $c^Tw\\ge d$ on the open orthant. That forces $c\\succeq 0$, $c=A^T\\lambda$, $d=b^T\\lambda$, and $d\\le 0$. The converse direction is a one-line contradiction ($0<c^Tw=b^T\\lambda\\le0$).",
        "Beta certificate: $\\lambda=(-\\beta_{\\min},1)$, i.e. \"every stock has beta at least $\\beta_{\\min}$, so any fully invested long-only mix has beta at least $\\beta_{\\min}$\". Nonzero $A^T\\lambda$ needs at least one beta strictly above $\\beta_{\\min}$; if all betas equal the target, every $w\\succ0$ works.",
        "Non-strict example: one stock with beta exactly $\\beta_{\\rm tgt}$ and all others strictly above. Then $w=e_i$ is feasible, but no strictly positive $w$ exists. The feasible set has empty relative interior relative to the orthant, so interior-point methods and Slater-type conditions fail.",
        "Strict positivity is a relative-interior statement about the intersection of the affine set with the orthant, not a full-dimensional interior statement, because the equality constraints already remove dimensions.",
        "For subset extraction: the support of the certificate (rows with nonzero $\\lambda_j$) is a conflicting subset. Minimal subsets can be found by minimizing $\\|\\lambda\\|_1$ over normalized certificates, which is an LP."
      ],
      "followUps": [
        "Generalize to $w$ in a box $[\\ell,u]$ (position limits) and derive the corresponding certificate. What role do the box multipliers play?",
        "Formulate the \"smallest relaxation of $\\beta_{\\rm tgt}$ and sector bands that restores feasibility\" as an LP. How is its dual related to the certificate?"
      ],
      "source": {
        "label": "B&V exercise 2.20 (adapted) — strictly positive solution of linear equations",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      }
    },
    {
      "id": "cvx-sets-q2",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>A risk team proposes the constraints below for a long/short equity book with weights $w\\in\\mathbb R^n$. For each one, decide whether the feasible set is convex. If it is not, give an explicit two-point counterexample with small numbers, then give the convex hull or a tight convex inner or outer approximation and say which.</p><ol><li>Cardinality: at most $K$ nonzero positions, together with $|w_i|\\le u$.</li><li>Minimum holding: each $w_i\\in\\{0\\}\\cup[m,u]$ (long-only side).</li><li>Active-risk band: $\\sigma_{\\rm lo}\\le\\|\\Sigma^{1/2}(w-w_b)\\|_2\\le\\sigma_{\\rm hi}$.</li><li>Long/short ratio cap: total longs at most $1.2\\times$ total shorts, i.e. $\\sum_i(w_i)_+\\le1.2\\sum_i(w_i)_-$.</li><li>Scenario VaR: the 95% empirical VaR of the portfolio loss over historical scenarios is at most $c$.</li><li>Gross exposure pinned: $\\|w\\|_1=L$.</li></ol>",
      "whyItMatters": "Nonconvex constraints silently break solver guarantees, warm starts and the meaning of dual prices. Spotting them, and knowing the convex replacement, is a core skill for owning an optimizer.",
      "hints": [
        "For each set, look for two feasible points whose midpoint violates the constraint. Points that are symmetric about the origin, or about $w_b$, are a good first try.",
        "Rewrite the ratio cap with $\\sum(w_i)_+=\\tfrac12(\\|w\\|_1+\\mathbf 1^Tw)$ and $\\sum(w_i)_-=\\tfrac12(\\|w\\|_1-\\mathbf 1^Tw)$, and see which side of the inequality the convex function lands on.",
        "For VaR use two assets that each lose 100 with probability 4%, independently. Compare the 95% VaR of each alone with that of the 50/50 mix."
      ],
      "keyPoints": [
        "Cardinality: $e_1,e_2$ feasible for $K=1$, midpoint has two nonzeros. With the box, $\\operatorname{conv}=\\{\\|w\\|_\\infty\\le u,\\ \\|w\\|_1\\le Ku\\}$: exactly the convex hull, which is why $\\ell_1$ penalties appear as cardinality surrogates.",
        "Minimum holding: $0$ and $m$ feasible, $m/2$ not. The hull is $[0,u]$; the exact formulation needs a binary variable, with $m z_i\\le w_i\\le u z_i$.",
        "Risk band: the upper bound is an ellipsoid (convex), the lower bound is the complement of one. $w_b\\pm d$ are feasible, but the midpoint $w_b$ has zero active risk. Hull is the outer ellipsoid.",
        "Ratio cap becomes $11\\,\\mathbf 1^Tw\\le\\|w\\|_1$, a superlevel set of a convex function. Example: $(1,-0.9)$ and $(-0.9,1)$ satisfy it (1.1 <= 1.9), but the midpoint $(0.05,0.05)$ gives 1.1 > 0.1. Pinning net exposure does not rescue it for positive net: it becomes a minimum-gross requirement.",
        "VaR: each bond alone has 95% VaR 0 (default probability 4% < 5%). For the 50/50 mix, P(loss >= 50) = 1 - 0.96^2 = 7.84% > 5%, so VaR is 50 and the set $\\{\\text{VaR}\\le0\\}$ is not convex. The standard convex inner approximation is $\\text{CVaR}_{0.95}\\le c$, since CVaR >= VaR.",
        "$\\|w\\|_1=L$ contains $\\pm Le_1$ but not their midpoint; hull is the ball $\\|w\\|_1\\le L$. Gross is usually best as an inequality, perhaps with a penalty to encourage using it."
      ],
      "followUps": [
        "For the VaR case, show that if returns are jointly Gaussian (or elliptical) and the level is above 50%, the VaR constraint becomes a second-order cone constraint. What exactly breaks for empirical scenarios?",
        "Which of the six sets become convex if you are allowed to fix the signs of all positions in advance (long names and short names chosen)? Why does that observation underlie many production heuristics?"
      ],
      "source": {
        "label": "Motivated by Artzner, Delbaen, Eber & Heath (1999) — Coherent measures of risk (VaR fails subadditivity) and B&V §2.1–2.3",
        "url": "https://doi.org/10.1111/1467-9965.00068",
        "relation": "motivated by"
      }
    },
    {
      "id": "cvx-sets-q3",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>You stress-test a book by letting an adversary reweight historical scenarios. Scenario P&amp;L values $a_1<\\dots<a_N$ are fixed, and the adversary chooses probabilities $p$ in the simplex $\\{p\\succeq0,\\ \\mathbf 1^Tp=1\\}$ subject to \"plausibility views\". For each view below, <strong>predict first</strong> whether the set of admissible $p$ is convex, then justify. Let $x$ denote the P&amp;L under $p$.</p><ol><li>$\\mathbb E\\,f(x)\\ge\\alpha$ for a given function $f$.</li><li>$\\Pr(x<\\alpha)\\le\\beta$ (tail mass not too large).</li><li>$\\mathbb E\\,x^2\\le\\alpha$ and, separately, $\\mathbb E\\,x^2\\ge\\alpha$.</li><li>$\\operatorname{var}(x)\\le\\alpha$ and, separately, $\\operatorname{var}(x)\\ge\\alpha$.</li><li>Lower quartile of $x$ at least $\\alpha$, and separately at most $\\alpha$.</li></ol><p>Then explain the apparent paradox: as a function of portfolio <em>weights</em>, a variance cap is a convex constraint. As a function of scenario <em>probabilities</em>, the variance cap is the nonconvex one.</p>",
      "whyItMatters": "Distributionally robust stress tests and scenario reweighting schemes (entropy pooling, fully flexible probabilities) are convex only for some view types. Choosing views that keep the problem convex is what keeps the worst case computable.",
      "hints": [
        "Write each condition in terms of $p$. Anything of the form $c^Tp\\le d$ is a halfspace.",
        "Variance in $p$ is $\\sum_ip_ia_i^2-(\\sum_ip_ia_i)^2$: a linear function minus the square of a linear function. What is the curvature?",
        "Quartile conditions are statements about cumulative probabilities at fixed points. Express them as one or more linear inequalities in $p$, and watch strict versus non-strict inequalities."
      ],
      "keyPoints": [
        "Expectations of fixed functions are linear in $p$, so (1), (2) and both parts of (3) are halfspaces intersected with the simplex: convex.",
        "Variance is concave in $p$ (linear minus convex). So $\\operatorname{var}\\ge\\alpha$ is convex (superlevel set of a concave function) and $\\operatorname{var}\\le\\alpha$ is in general not. Counterexample: two point masses at the extremes each have variance 0, while their mixture has positive variance.",
        "Quartile at least $\\alpha$ means the cumulative probability below $\\alpha$ is below 0.25, and quartile at most $\\alpha$ means the cumulative probability up to $\\alpha$ is at least 0.25. Both are linear in $p$ (up to boundary strictness), hence convex.",
        "The paradox resolves because the two variables enter differently: in weights, variance is a convex quadratic form $w^T\\Sigma w$. In probabilities it is the concave function $\\mathbb E x^2-(\\mathbb E x)^2$. Convexity is a property of a function in a chosen variable, not of \"variance\".",
        "Consequence: a worst-case-variance stress test over $p$ with a variance cap is a nonconvex problem, but with moment and quantile views it is an LP over the simplex."
      ],
      "followUps": [
        "Replace the views by a KL-divergence ball around the empirical $p_0$. Show that the admissible set is convex, and derive the dual of the worst-case expected loss over it.",
        "Meucci-style entropy pooling minimizes KL divergence subject to linear views. Which of the views above can it accommodate exactly, and which require reformulation?"
      ],
      "source": {
        "label": "B&V exercise 2.15 (adapted) — some sets of probability distributions",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      }
    },
    {
      "id": "cvx-sets-q4",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Pairwise-complete correlations on a universe with staggered histories give a symmetric $A$ with unit diagonal that is not PSD.</p><ol><li>Using self-duality of $\\mathbb S^n_+$ (B&V Example 2.24) and the decomposition $A=A_+-A_-$ into PSD parts with $\\operatorname{tr}(A_+A_-)=0$, prove that the Frobenius projection of $A$ onto $\\mathbb S^n_+$ is $Q\\max(\\Lambda,0)Q^T$. Do not use unitary invariance; use the optimality condition for projection onto a closed convex cone.</li><li>Compute it for $A=\\begin{bmatrix}1&1&0\\\\1&1&1\\\\0&1&1\\end{bmatrix}$. Show that the result does not have a unit diagonal, so it is not the nearest correlation matrix.</li><li>The correlation set is $\\mathcal C=\\mathbb S^n_+\\cap\\{X:\\operatorname{diag}X=\\mathbf 1\\}$. Explain why alternating the two projections converges to <em>a</em> point of $\\mathcal C$ but in general not the nearest one, and what Dykstra's correction (as used by Higham 2002) changes.</li><li>For portfolio use, argue that the right target is $\\{X\\succeq\\epsilon I,\\ \\operatorname{diag}X=\\mathbf 1\\}$ rather than $\\mathcal C$. Show what a minimum-variance optimizer does with a matrix that has an eigenvalue exactly 0.</li></ol>",
      "whyItMatters": "Correlation repair is routine in equity risk and stress testing, and the naive version (clip eigenvalues, reset the diagonal, repeat) is both suboptimal and can leave near-zero-risk directions an optimizer will exploit.",
      "hints": [
        "For a closed convex cone $K$, $P_K(A)=X$ if and only if $X\\in K$, $X-A\\in K^*$ and $\\langle X,X-A\\rangle=0$. With $K=K^*=\\mathbb S^n_+$, check this for $X=A_+$.",
        "The matrix in part 2 is $I$ plus the adjacency matrix of a 3-node path, so its eigenvalues are $1+\\sqrt2$, $1$ and $1-\\sqrt2$.",
        "Alternating projections between two convex sets converge to a point in the intersection, but the limit depends on the path. Dykstra adds back, at each step, the increment removed by the previous projection onto the same set. This is what makes it converge to the projection of the starting point."
      ],
      "keyPoints": [
        "Cone projection conditions: $A_+\\in\\mathbb S^n_+$; $A_+-A=A_-\\in\\mathbb S^n_+=(\\mathbb S^n_+)^*$; $\\langle A_+,A_-\\rangle=0$ because their eigenvectors are orthogonal. This is the Moreau decomposition $A=P_K(A)-P_{K^*}(-A)$ specialized to a self-dual cone.",
        "For the example, $\\lambda_-=1-\\sqrt2\\approx-0.414$ with eigenvector $(1,-\\sqrt2,1)/2$. Clipping adds $0.414\\,vv^T$, raising the diagonal to roughly $(1.10,1.21,1.10)$, so the unit diagonal is lost.",
        "Plain alternating projections finds a feasible correlation matrix but not the Frobenius-nearest. Dykstra (or a Newton method on the dual, as in Qi & Sun 2006) returns the true projection. Report both distances to show the gap.",
        "Clipping at exactly 0 leaves $v$ with $v^TXv=0$. An unconstrained minimum-variance or alpha-maximizing optimizer can load on $v$ with no predicted risk; flooring at $\\epsilon$ (a convex set) bounds the leverage it can take.",
        "Frobenius distance treats all entries equally. Weighted norms (by confidence in each pairwise estimate) are still convex projections, and are often more appropriate for missing-data correlations."
      ],
      "followUps": [
        "Derive the dual of $\\min\\tfrac12\\|X-A\\|_F^2$ s.t. $X\\succeq0$, $\\operatorname{diag}X=\\mathbf 1$. Show that it is an unconstrained concave maximization over $y\\in\\mathbb R^n$ involving $\\|(A+\\operatorname{Diag}y)_+\\|_F^2$.",
        "EE364a additional exercise 2.6 asks whether nonnegative or \"highly correlated\" correlation matrices form convex sets. Use the answers to design a stress-test set of correlation matrices that stays convex."
      ],
      "source": {
        "label": "Motivated by Higham (2002) — Computing the nearest correlation matrix: a problem from finance; B&V Example 2.24 (self-duality of the PSD cone)",
        "url": "https://doi.org/10.1093/imanum/22.3.329",
        "relation": "motivated by"
      }
    },
    {
      "id": "cvx-sets-q5",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>A PM's optimizer minimizes $\\lambda_1\\,\\text{risk}(w)+\\lambda_2\\,\\text{cost}(w)-\\lambda_3\\,\\alpha^Tw$ over a convex feasible set $W$, and the team \"explores the frontier\" by sweeping $(\\lambda_1,\\lambda_2,\\lambda_3)\\succ0$. Connect this practice to B&V §2.4.2 and §2.6.3.</p><ol><li>Define the achievable objective set $\\mathcal O=\\{(\\text{risk}(w),\\text{cost}(w),-\\alpha^Tw): w\\in W\\}$, with the cone $K=\\mathbb R^3_+$. Show that $\\mathcal O+K$ is convex when risk and cost are convex functions and $W$ is convex, even though $\\mathcal O$ itself need not be.</li><li>Explain why every minimizer for strictly positive weights is Pareto-efficient (minimal), and why weights with a zero component can return weakly efficient points that are not minimal.</li><li>Add a cardinality cap. Build a two-asset toy example where a Pareto-efficient portfolio cannot be obtained for any choice of weights.</li><li>Connect to two other places where \"penalty vs. constraint\" equivalence appears: the lasso path in ML (penalized vs. norm-constrained regression) and risk-aversion vs. risk-target formulations in portfolio construction. State the condition under which the paths coincide.</li></ol>",
      "whyItMatters": "Sweeping trade-off parameters is the standard way to calibrate an optimizer. Knowing when that sweep can miss efficient portfolios, or return dominated ones, keeps a calibration study honest.",
      "hints": [
        "Use the epigraph idea: $(r,c,a)\\in\\mathcal O+K$ if and only if some $w\\in W$ has risk$(w)\\le r$, cost$(w)\\le c$ and $-\\alpha^Tw\\le a$. Show that the set of such $(w,r,c,a)$ is convex and project it.",
        "If a minimizer for $\\lambda\\succ0$ were dominated by some point, that point would have a strictly smaller weighted sum.",
        "For the counterexample, take two assets and $K=1$: the achievable set is the union of two curves (all in asset 1, or all in asset 2). A mixture sits in the dent between them, and no supporting line touches it."
      ],
      "keyPoints": [
        "The set $\\{(w,r,c,a): w\\in W,\\ \\text{risk}(w)\\le r,\\ \\dots\\}$ is convex (intersection of epigraphs), and $\\mathcal O+K$ is its projection, so it is convex. $\\mathcal O$ itself is convex only in special cases.",
        "Strictly positive weights give minimal points (§2.6.3). For convex $\\mathcal O+K$, every minimal point is a minimizer for some nonzero $\\lambda\\succeq0$, but possibly only with a zero component, and such weights can also return weakly efficient points.",
        "With cardinality, $\\mathcal O+K$ is not convex. Points in nonconvex dents are Pareto-efficient but unsupported, so no weighted sum finds them. Use epsilon-constraint scalarization (minimize one objective with bounds on the others) to reach them.",
        "Penalty and constraint forms trace the same path when the problem is convex and a constraint qualification holds. The multiplier of the constraint form equals the penalty weight (preview of Lagrange duality). The lasso path and the risk-aversion/risk-target equivalence are both instances.",
        "In practice, a sweep over risk aversion and t-cost multiplier with integer constraints can jump between corners. That instability is a nonconvexity symptom, not noise."
      ],
      "followUps": [
        "Use the Shapley-Folkman idea (EE364a additional exercise 2.3; Udell & Boyd 2016) to argue why, with thousands of names and few coupling constraints, the dents in the cardinality-constrained frontier become relatively small.",
        "Design a calibration protocol that picks $(\\lambda_1,\\lambda_2)$ from backtests without overfitting. Which module on backtest overfitting (fml-backtest-overfitting) applies, and how?"
      ],
      "source": {
        "label": "B&V §2.4.2 and §2.6.3 (minimal elements via dual inequalities; Example 2.27 Pareto optimal production frontier), motivated by",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "cvx-sets-q6",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Design the feasible set for a 1,500-name US market-neutral book, to be solved every morning by a conic solver. Requirements: dollar neutral; ex-ante beta within $\\pm0.05$; each GICS sector net within $\\pm2\\%$ of gross; position limits $|w_i|\\le\\min(0.5\\%,\\ 5\\%\\times\\text{ADV}_i/\\text{NAV})$; gross at most 4x; daily one-way turnover at most 15%; hard-to-borrow names may not be increased short; predicted volatility at most 6% annualized using a factor model $\\Sigma=BFB^T+D$ with 60 factors.</p><ol><li>Write each requirement as a named convex set (hyperplane, slab, box, $\\ell_1$ ball, second-order cone, ...). Give the exact lifted formulation, including how you avoid forming the $1500\\times1500$ matrix $\\Sigma$.</li><li>Classify the overall problem (LP, QP, SOCP) and give its size (variables, cone dimensions, nonzeros) to within a factor of 2.</li><li>Before solving, how would you detect that the set is empty or has tiny relative interior (e.g. a sector band that conflicts with the beta band given the box)? Use a quantity from this chapter.</li><li>Two desk requests are nonconvex: a minimum trade size of \\$50k, and \"no more than 300 names traded per day\". Propose how to handle each, and the experiment that would tell you whether the convex surrogate costs real performance.</li></ol>",
      "whyItMatters": "This is the daily object an equity optimizer solves. Writing it cleanly as an intersection of convex sets fixes its solve time, its numerical robustness and the meaning of every shadow price the PM looks at.",
      "hints": [
        "Risk: introduce factor exposures $f=B^Tw\\in\\mathbb R^{60}$ and stack $(F^{1/2}f,\\ D^{1/2}w)$ inside one second-order cone with radius $\\sigma$. Use a Cholesky factor of $F$, not of $\\Sigma$.",
        "Turnover and gross: split trades and positions into positive and negative parts. Hard-to-borrow is a one-sided bound on the trade of those names.",
        "For emptiness, compute the Chebyshev radius of the polyhedral part, or solve a phase-I problem that minimizes the largest constraint violation. Its dual gives you a certificate if the set is empty."
      ],
      "keyPoints": [
        "Correct set types: dollar neutrality is a hyperplane; beta and sector bands are slabs; position limits are a box (ADV-dependent bounds are data, still a box); gross is an $\\ell_1$ ball; turnover is an $\\ell_1$ ball centred at $w_0$; HTB is a halfspace per name; risk is a second-order cone in the lifted variables $(w,f)$.",
        "Sparse formulation: variables about $w,\\ u,\\ v$ (trade split), $s,t$ (position split), $f$, so roughly 7,500 variables. The single SOC has dimension about $1+60+1500$. Constraint nonzeros are dominated by $B$ (about $90{,}000$) and the sector matrix. Problem class: SOCP. Never form $\\Sigma$ explicitly.",
        "Emptiness and conditioning: a phase-I LP or SOCP with a slack variable, or the Chebyshev radius. A negative minimum slack yields a separating-hyperplane certificate; a tiny positive one warns of a nearly empty set, where solver accuracy and stability of the solution degrade.",
        "Minimum trade size: either a MIO with indicator variables and perspective tightening, or a two-stage heuristic (solve convex, freeze the small trades to zero, re-solve). Trade-count cap: $\\ell_1$ or reweighted-$\\ell_1$ surrogate on trades, or MIO for exact.",
        "Evaluation design: compare the convex surrogate with the exact MIO on a subsample of days (a smaller universe if needed). Report the objective gap, the realized tracking of the alpha and the transaction costs, not just the solver gap."
      ],
      "followUps": [
        "Which constraints in your formulation would you convert to penalties so that the problem is always feasible, and how do you choose the penalty weights so that they behave like the original limits in normal conditions?",
        "How does the affine dimension of the feasible set change if you also add industry-level (about 70) neutrality instead of sector-level (11)? What does this do to achievable alpha?"
      ],
      "source": {
        "label": "Original design question, informed by Boyd et al. (2017) — Multi-period trading via convex optimization",
        "url": "https://doi.org/10.1561/2400000023",
        "relation": "original"
      }
    },
    {
      "id": "cvx-sets-q7",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Is shrinking the feasible set (no-short constraints, gross-exposure or norm caps) a good way to deal with estimation error, or does it throw away information the optimizer should use?</p><ol><li>First derive the Jagannathan-Ma (2003) result. Let $w^\\star$ solve $\\min w^TSw$ s.t. $\\mathbf 1^Tw=1$, $w\\succeq0$, with multipliers $\\lambda\\succeq0$ for the nonnegativity constraints. Show that $w^\\star$ also solves the <em>unconstrained</em> minimum-variance problem with $\\tilde S=S-(\\lambda\\mathbf 1^T+\\mathbf 1\\lambda^T)$. Interpret which covariances get shrunk.</li><li>Present the case that constraints help. Use Jagannathan &amp; Ma (2003), DeMiguel, Garlappi, Nogales &amp; Uppal (2009) on norm constraints, and Fan, Zhang &amp; Yu (2012) on gross exposure.</li><li>Present the case that constraints are costly or mis-specified. Use Green &amp; Hollifield (1992), who argue that factor structure makes extreme long/short weights a feature of truly efficient portfolios, and Clarke, de Silva &amp; Thorley (2002), whose transfer coefficient measures how constraints dilute the expression of the alpha.</li><li>Take a position for a large-cap market-neutral book with a strong risk model, and say what empirical evidence would change your mind.</li></ol>",
      "whyItMatters": "Whether the long-only or gross limit is a risk-control device, a statistical regularizer or a tax on the alpha changes how you set it, and whether relaxing it is worth the PM's capital.",
      "hints": [
        "Write the KKT conditions: $Sw-\\lambda-\\mu\\mathbf 1=0$, $\\lambda_iw_i=0$. Compute $\\tilde Sw^\\star$ and use $\\mathbf 1^Tw^\\star=1$ and $\\lambda^Tw^\\star=0$.",
        "Stocks whose constraint binds ($\\lambda_i>0$) are those the unconstrained optimizer wants to short. Which entries of $S$ does $\\tilde S$ reduce, and are those entries likely to be over- or under-estimated?",
        "The transfer coefficient is the correlation between risk-adjusted active weights and risk-adjusted forecasts. In the fundamental law it multiplies IC times square root of breadth."
      ],
      "keyPoints": [
        "Derivation: $\\tilde Sw^\\star=Sw^\\star-\\lambda(\\mathbf 1^Tw^\\star)-\\mathbf 1(\\lambda^Tw^\\star)=Sw^\\star-\\lambda=\\mu\\mathbf 1$, which is the unconstrained first-order condition. Rows and columns of names with binding constraints have their covariances reduced by $\\lambda_i+\\lambda_j$.",
        "Pro-constraint: large sample covariances tend to be overestimates in high dimensions, so the implied shrinkage can move $S$ toward $\\Sigma$. Norm balls are regularizers with a tunable radius; gross caps bound risk-estimation error by $\\|\\hat\\Sigma-\\Sigma\\|_{\\max}\\|w\\|_1^2$.",
        "Anti-constraint: with a strong factor structure, efficient portfolios legitimately take large offsetting positions (Green & Hollifield). Long-only constraints sharply cut the transfer coefficient and hence the realized information ratio (Clarke, de Silva & Thorley).",
        "Resolution hinges on how good the covariance and alpha estimates are. The shrinkage argument predicts that constraints help most with the raw sample covariance and much less once a structured or shrunk estimator is used. Treat that as a hypothesis to test on public data, not a settled fact.",
        "A good answer specifies the test, for example out-of-sample variance and IR for sample vs. shrunk vs. factor covariance with and without the constraint, over the same universe, and states which result would flip the position."
      ],
      "followUps": [
        "Derive the analogous shrinkage interpretation for an upper bound $w\\preceq u$ and for the gross-exposure constraint $\\|w\\|_1\\le c$.",
        "Measure the transfer coefficient of your own constrained backtests on public data (e.g. a momentum signal on Ken French industries) as gross leverage varies."
      ],
      "source": {
        "label": "Jagannathan & Ma (2003) — Risk reduction in large portfolios: why imposing the wrong constraints helps",
        "url": "https://doi.org/10.1111/1540-6261.00580",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Constraints act as shrinkage or regularization and reduce out-of-sample risk; norm and gross-exposure caps are a principled, tunable version of this.",
          "refs": [
            {
              "label": "Jagannathan & Ma (2003) — Risk reduction in large portfolios: why imposing the wrong constraints helps",
              "url": "https://doi.org/10.1111/1540-6261.00580"
            },
            {
              "label": "DeMiguel, Garlappi, Nogales & Uppal (2009) — A generalized approach to portfolio optimization: improving performance by constraining portfolio norms",
              "url": "https://doi.org/10.1287/mnsc.1080.0986"
            },
            {
              "label": "Fan, Zhang & Yu (2012) — Vast portfolio selection with gross-exposure constraints",
              "url": "https://doi.org/10.1080/01621459.2012.682825"
            }
          ]
        },
        {
          "position": "Extreme weights are a natural feature of efficient portfolios under factor structure, and constraints materially reduce how much of the forecast reaches the portfolio (transfer coefficient), so they are a costly, blunt tool.",
          "refs": [
            {
              "label": "Green & Hollifield (1992) — When will mean-variance efficient portfolios be well diversified?",
              "url": "https://doi.org/10.2307/2328996"
            },
            {
              "label": "Clarke, de Silva & Thorley (2002) — Portfolio constraints and the fundamental law of active management",
              "url": "https://doi.org/10.2469/faj.v58.n5.2468"
            }
          ]
        }
      ]
    },
    {
      "id": "cvx-sets-q8",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A colleague writes in a design doc: <em>\"A gross-leverage cap $\\|w\\|_1\\le L$ and an $\\ell_2$ weight cap $\\|w\\|_2\\le c$ are both norm balls, so they do the same job: they shrink the portfolio toward zero. We'll use the $\\ell_2$ cap because it is smooth and the solver likes it. As a bonus, either cap protects us from covariance estimation error equally well.\"</em></p><p>Critique each claim. In particular:</p><ol><li>Compare the geometry (vertices, faces, supporting hyperplanes) of the two balls and predict the structure of solutions when maximizing $\\alpha^Tw-\\gamma w^T\\hat\\Sigma w$ over each.</li><li>Prove $|w^T(\\hat\\Sigma-\\Sigma)w|\\le\\|\\hat\\Sigma-\\Sigma\\|_{\\max}\\|w\\|_1^2$. Then show that the best analogous bound in terms of $\\|w\\|_2$ scales with $n$, so the \"equal protection\" claim fails for large universes.</li><li>Show that adding $\\mathbf 1^Tw=1$ and $\\|w\\|_1\\le1$ gives exactly the long-only set. Show that the Lagrangian of the $\\ell_2$ cap is equivalent to replacing $\\hat\\Sigma$ by $\\hat\\Sigma+\\eta I$.</li><li>Use the dual norm to compute the maximum alpha reachable with each cap, $\\sup\\{\\alpha^Tw:\\|w\\|\\le r\\}$. Interpret it for a signal concentrated in a few names versus one spread evenly.</li></ol>",
      "whyItMatters": "The choice between $\\ell_1$ and $\\ell_2$ geometry decides whether the book is concentrated or diffuse and how risk-estimation error propagates. \"It is just a norm ball\" hides all of that.",
      "hints": [
        "Expand $w^TEw=\\sum_{ij}w_iw_jE_{ij}$ and bound each term by $\\max|E_{ij}|\\,|w_i||w_j|$.",
        "For the $\\ell_2$ version, use $\\|w\\|_1\\le\\sqrt n\\|w\\|_2$, and find a $w$ and an $E$ with bounded max-entry for which the bound is nearly tight.",
        "The support function of a norm ball of radius $r$ is $r\\|\\alpha\\|_*$: the $\\ell_\\infty$ norm for the $\\ell_1$ ball and the $\\ell_2$ norm for the $\\ell_2$ ball."
      ],
      "keyPoints": [
        "The $\\ell_1$ ball is a polytope with $2n$ vertices on the axes, so linear objectives are maximized at vertices or low-dimensional faces, giving sparse, concentrated solutions. The $\\ell_2$ ball is smooth, giving dense solutions proportional to $\\alpha$ (or $(\\hat\\Sigma+\\eta I)^{-1}\\alpha$).",
        "Bound: $|w^TEw|\\le\\max|E_{ij}|(\\sum_i|w_i|)^2$. With an $\\ell_2$ cap, $\\|w\\|_1^2\\le n\\|w\\|_2^2$ and $E=\\epsilon\\mathbf 1\\mathbf 1^T$, $w=c\\mathbf 1/\\sqrt n$ gives $w^TEw=\\epsilon c^2n$, so the protection degrades linearly in $n$.",
        "$\\|w\\|_1\\ge\\mathbf 1^Tw=1$ with equality iff $w\\succeq0$, so the long-only constraint is a special case of the gross cap (Fan, Zhang & Yu 2012; DeMiguel et al. 2009).",
        "The $\\ell_2$ cap is equivalent, via its multiplier $\\eta\\ge0$, to ridge shrinkage of the covariance toward the identity: $w^T(\\hat\\Sigma+\\eta I)w$.",
        "Max alpha: $L\\|\\alpha\\|_\\infty$ for the gross cap versus $c\\|\\alpha\\|_2$ for the $\\ell_2$ cap. A concentrated signal fares relatively well under $\\ell_1$; a diffuse signal under $\\ell_2$. The choice should match the breadth of the alpha."
      ],
      "followUps": [
        "Combine both (an elastic-net ball). What is its dual norm, and what portfolio structure does it produce?",
        "In a market-neutral book, is $\\|w\\|_1\\le L$ together with $\\mathbf 1^Tw=0$ still a cross-polytope in the subspace? Count its vertices."
      ],
      "source": {
        "label": "Fan, Zhang & Yu (2012) — Vast portfolio selection with gross-exposure constraints",
        "url": "https://doi.org/10.1080/01621459.2012.682825",
        "relation": "motivated by"
      }
    }
  ],
  "projects": [
    {
      "id": "cvx-sets-r1",
      "title": "Replicate DeMiguel, Garlappi, Nogales & Uppal (2009): norm-constrained minimum-variance portfolios",
      "level": "replication",
      "hours": "10–16",
      "paper": {
        "label": "DeMiguel, Garlappi, Nogales & Uppal (2009) — A generalized approach to portfolio optimization: improving performance by constraining portfolio norms",
        "url": "https://doi.org/10.1287/mnsc.1080.0986"
      },
      "goal": "Reproduce the paper's main out-of-sample comparison of minimum-variance policies on the Ken French datasets it uses: sample covariance, the shortsale-constrained version of Jagannathan & Ma, and the 1-norm- and 2-norm-constrained portfolios with the norm radius chosen by cross-validation. Report portfolio variance (and Sharpe ratio, turnover) out of sample. Then extend with a gross-exposure sweep that makes the set-geometry interpretation explicit.",
      "data": "Ken French Data Library: the industry and size/book-to-market portfolio datasets the paper reports on (read its data section and match datasets, frequency and sample period as closely as the current library allows; the library is revised over time, so document any difference). Any dataset in the paper that is not public (e.g. one built from CRSP) is skipped and listed. Public data only.",
      "steps": [
        "Read the paper's methodology: rolling estimation window length, rebalancing frequency, the exact constrained problems, and the calibration of the norm radius (cross-validation on the estimation window). Record every choice and any assumption you make where details are unspecified.",
        "Implement the policies in CVXPY: minimum variance with sample covariance; with no-short constraint; with ||w||_1 <= delta; with ||w||_2^2 <= delta; plus 1/N as a benchmark.",
        "Implement the cross-validation of delta exactly as the paper describes (or your closest documented reading), using only data inside each estimation window.",
        "Run the rolling out-of-sample evaluation and compute out-of-sample variance, Sharpe ratio and turnover for each policy and dataset.",
        "Extension: sweep the gross-exposure radius from 1 (long-only) to unconstrained and plot out-of-sample variance against radius, marking the cross-validated choice."
      ],
      "deliverables": [
        "Reproducible script with a config file listing datasets, dates and all assumptions.",
        "Side-by-side table: paper versus replication for each policy and dataset you could reproduce, with differences highlighted.",
        "Plot of out-of-sample variance versus gross-exposure radius per dataset.",
        "Discrepancy note (1–2 pages) explaining differences (data revisions, calibration details), backed by at least one sensitivity run."
      ],
      "acceptance": [
        "For every dataset reproduced, the ranking by out-of-sample variance of sample-covariance minimum variance versus the norm-constrained policies matches the paper's qualitative conclusion, or the note explains the discrepancy with a sensitivity run.",
        "Replicated out-of-sample standard deviations are within 15% (relative) of the paper's values for at least two datasets, or the gap is attributed to a documented data revision.",
        "At radius 1 the gross-constrained solution equals the no-short solution to 1e-6 in weights (asserted), confirming the set identity.",
        "Cross-validation never uses data from the out-of-sample month (asserted by an index check in code)."
      ],
      "extensions": [
        "Replace the sample covariance with Ledoit-Wolf and check whether the norm constraint still helps, the empirical heart of the debate question in this module.",
        "Add a market-neutral variant (1^T w = 0) and compare the l1 and l2 caps by number of positions and realized volatility."
      ]
    }
  ],
  "problems": [
    {
      "id": "cvx-sets-x1",
      "title": "A dollar-neutral, gross-2 book as a polytope",
      "points": 8,
      "difficulty": 1,
      "source": {
        "label": "B&V §2.1.3 (affine dimension, relative interior) and §2.2.4 (polyhedra)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>A market-neutral book on $n$ names has weights $w\\in\\mathbb R^n$ with dollar neutrality $\\mathbf 1^Tw=0$ and gross leverage at most 2: $\\|w\\|_1\\le 2$. Let</p>$$S_n=\\{w\\in\\mathbb R^n:\\ \\mathbf 1^Tw=0,\\ \\|w\\|_1\\le 2\\}.$$",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that $S_n$ is a polyhedron and that $S_n=\\operatorname{conv}\\{e_i-e_j:\\ i\\ne j\\}$. How many vertices does it have?",
          "hints": [
            "Write $w=p-q$ with $p=\\max(w,0)$, $q=\\max(-w,0)$. What do dollar neutrality and the gross cap say about $\\mathbf 1^Tp$ and $\\mathbf 1^Tq$?",
            "Try the coefficients $\\theta_{ij}=p_iq_j/s$ with $s=\\mathbf 1^Tp$, and put the leftover weight $1-s$ on the origin."
          ],
          "solution": "<p><b>Polyhedron.</b> $\\|w\\|_1\\le 2$ is equivalent to the $2^n$ linear inequalities $\\sigma^Tw\\le 2$, $\\sigma\\in\\{\\pm1\\}^n$ (since $\\|w\\|_1=\\max_\\sigma\\sigma^Tw$). Together with the hyperplane $\\mathbf 1^Tw=0$ this is a finite intersection of halfspaces and a hyperplane, hence a polyhedron.</p><p><b>Each $e_i-e_j$ is in $S_n$</b>: its entries sum to 0 and $\\|e_i-e_j\\|_1=2$. Since $S_n$ is convex, $\\operatorname{conv}\\{e_i-e_j\\}\\subseteq S_n$.</p><p><b>Converse.</b> Take $w\\in S_n$, $w\\ne0$, and split $w=p-q$ with $p,q\\succeq0$ of disjoint support. Dollar neutrality gives $\\mathbf 1^Tp=\\mathbf 1^Tq=:s$, and $\\|w\\|_1=2s\\le 2$ gives $0\\lt s\\le1$. Set $\\theta_{ij}=p_iq_j/s\\ge0$ (nonzero only for $i\\ne j$ because supports are disjoint). Then</p>$$\\sum_{i,j}\\theta_{ij}(e_i-e_j)=\\sum_i p_i\\Big(\\tfrac{\\sum_jq_j}{s}\\Big)e_i-\\sum_jq_j\\Big(\\tfrac{\\sum_ip_i}{s}\\Big)e_j=p-q=w,\\qquad \\sum_{i,j}\\theta_{ij}=\\frac{s\\cdot s}{s}=s\\le1.$$<p>Put the remaining weight $1-s$ on $0=\\tfrac12(e_1-e_2)+\\tfrac12(e_2-e_1)$. This writes $w$ as a convex combination of the points $e_i-e_j$, so $S_n=\\operatorname{conv}\\{e_i-e_j\\}$.</p><p><b>Vertices.</b> Each $e_i-e_j$ is extreme: it is the unique maximiser over $S_n$ of the linear function $w_i-w_j$ (value 2; any other point of the hull puts weight on some $e_k-e_l$ with $w_i-w_j\\lt2$). So there are $n(n-1)$ vertices: 6 for $n=3$, 12 for $n=4$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Writes the $\\ell_1$ ball as the $2^n$ inequalities $\\sigma^Tw\\le2$ and concludes polyhedron"
            },
            {
              "pts": 2,
              "item": "Decomposition $w=p-q$, $\\mathbf 1^Tp=\\mathbf 1^Tq=s\\le1$, and explicit convex weights reproducing $w$"
            },
            {
              "pts": 1,
              "item": "Vertex count $n(n-1)$ with a reason each $e_i-e_j$ is extreme"
            }
          ]
        },
        {
          "label": "b",
          "points": 2,
          "prompt": "What is the affine dimension of $S_n$? Does $S_n$ have an interior in $\\mathbb R^n$? Describe its relative interior and say why the distinction matters for the strict-feasibility (Slater) assumptions used later in the course.",
          "hints": [
            "The affine hull of $S_n$ is the hyperplane $\\mathbf 1^Tw=0$."
          ],
          "solution": "<p>The affine hull is the hyperplane $\\{\\mathbf 1^Tw=0\\}$, so the affine dimension is $n-1$. A set inside a hyperplane contains no ball of $\\mathbb R^n$, so $\\operatorname{int}S_n=\\varnothing$. Its relative interior (interior within the hyperplane) is $\\{w:\\mathbf 1^Tw=0,\\ \\|w\\|_1\\lt2\\}$, which is nonempty (it contains $0$).</p><p>Why it matters: Slater's condition asks for a point that satisfies the <em>nonaffine</em> inequalities strictly while satisfying the equalities, i.e. a point in the relative interior of the domain. A dollar-neutral book can never be in the interior, but equalities are allowed to hold exactly, so the refined Slater condition only needs $\\|w\\|_1\\lt2$ with $\\mathbf 1^Tw=0$, here satisfied by $w=0$. Confusing interior with relative interior would wrongly suggest that every equality-constrained portfolio problem fails Slater.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Affine dimension $n-1$, empty interior, relative interior $\\{\\mathbf 1^Tw=0,\\|w\\|_1\\lt2\\}$"
            },
            {
              "pts": 1,
              "item": "Links to refined Slater: equalities may hold exactly, only nonaffine inequalities must be strict"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "For $n=3$, sketch $S_3$ in the plane $\\mathbf 1^Tw=0$ and identify which of the 8 inequalities $\\sigma^Tw\\le 2$ are facets and which are redundant. For general $n$, compare the number of facets with the number of vertices. What does this say about converting between the two descriptions of a polyhedron?",
          "hints": [
            "On the plane $\\mathbf 1^Tw=0$, the two sign vectors $\\pm\\mathbf 1$ give $\\sigma^Tw=0$."
          ],
          "solution": "<p>For $n=3$, $\\sigma=\\pm(1,1,1)$ gives $\\sigma^Tw=0\\le2$ on the plane: redundant. The other 6 sign vectors (two signs equal, one different) each cut out one edge, so $S_3$ is a hexagon with 6 vertices $e_i-e_j$ and 6 edges.</p><p>For general $n$, a sign vector with $k$ plus signs and $n-k$ minus signs ($1\\le k\\le n-1$) touches $S_n$ in $\\operatorname{conv}\\{e_i-e_j:\\sigma_i=1,\\sigma_j=-1\\}$, which has affine dimension $(k-1)+(n-k-1)=n-2$, one less than $S_n$: a facet. So there are $2^n-2$ facets but only $n(n-1)$ vertices (for $n=4$: 14 facets, 12 vertices; for $n=20$: about $10^6$ facets versus 380 vertices). One description can be exponentially larger than the other, which is why polyhedral conversion is expensive and why solvers use the lifted form $w=p-q$, $\\mathbf 1^T(p+q)\\le2$ with $2n$ extra variables and $O(n)$ constraints instead.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Hexagon for $n=3$; $\\pm\\mathbf 1$ redundant, 6 facets"
            },
            {
              "pts": 1,
              "item": "General count $2^n-2$ facets vs $n(n-1)$ vertices and the conclusion about conversion cost / lifted formulation"
            }
          ]
        }
      ],
      "takeaway": "A dollar-neutral gross cap is a polytope with few vertices and exponentially many facets; it has no interior but a nonempty relative interior, which is all Slater needs."
    },
    {
      "id": "cvx-sets-x2",
      "title": "The PSD cone: Schur complements and the floor on average correlation",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "B&V §2.2.5 (PSD cone) and Appendix A.5.5 (Schur complement)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Covariance and correlation matrices live in the cone $\\mathbb S^n_+$. This problem uses two tools: the Schur-complement characterisation of block matrices, and eigenvalues of structured matrices.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Let $Y\\in\\mathbb S^n_{++}$, $x\\in\\mathbb R^n$, $t\\in\\mathbb R$. Prove that $\\begin{bmatrix}Y&x\\\\x^T&t\\end{bmatrix}\\succeq0$ if and only if $t-x^TY^{-1}x\\ge0$. Deduce that for $\\Sigma\\succ0$ the set $\\{(w,t):\\ w^T\\Sigma w\\le t\\}$ is convex and is described by a linear matrix inequality in $(w,t)$.",
          "hints": [
            "Minimise the quadratic form $[z;s]^T M[z;s]$ over $z$ for fixed $s$.",
            "For the deduction use $Y=\\Sigma^{-1}$."
          ],
          "solution": "<p>Let $M=\\begin{bmatrix}Y&x\\\\x^T&t\\end{bmatrix}$ and evaluate the quadratic form at $(z,s)$:</p>$$q(z,s)=z^TYz+2s\\,x^Tz+t s^2.$$<p>For fixed $s$, $q$ is strictly convex in $z$ (since $Y\\succ0$) with minimiser $z=-sY^{-1}x$, giving $\\min_z q=s^2(t-x^TY^{-1}x)$.</p><p>($\\Rightarrow$) If $M\\succeq0$ then $q\\ge0$ everywhere, in particular at $s=1$, $z=-Y^{-1}x$: $t-x^TY^{-1}x\\ge0$. ($\\Leftarrow$) If $t-x^TY^{-1}x\\ge0$ then for every $(z,s)$, $q(z,s)\\ge\\min_{z'}q(z',s)=s^2(t-x^TY^{-1}x)\\ge0$, so $M\\succeq0$.</p><p><b>Deduction.</b> With $Y=\\Sigma^{-1}\\succ0$ and $x=w$:</p>$$w^T\\Sigma w\\le t\\iff\\begin{bmatrix}\\Sigma^{-1}&w\\\\w^T&t\\end{bmatrix}\\succeq0.$$<p>The matrix is affine in $(w,t)$, so the set is the preimage of the convex cone $\\mathbb S^{n+1}_+$ under an affine map, hence convex. (The same argument with $Y$ also a variable shows the matrix-fractional set $\\{(x,Y,t):x^TY^{-1}x\\le t\\}$ is convex.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Writes the quadratic form and minimises over $z$, getting $s^2(t-x^TY^{-1}x)$"
            },
            {
              "pts": 1,
              "item": "Necessity direction"
            },
            {
              "pts": 1,
              "item": "Sufficiency direction"
            },
            {
              "pts": 1,
              "item": "Deduction: LMI with $Y=\\Sigma^{-1}$, affine preimage of the PSD cone, hence convex"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Let $C(\\rho)=(1-\\rho)I+\\rho\\mathbf 1\\mathbf 1^T\\in\\mathbb S^n$ (equicorrelation). Find its eigenvalues and the exact range of $\\rho$ for which $C(\\rho)$ is a valid correlation matrix. Then show that <em>every</em> $n\\times n$ correlation matrix has average off-diagonal correlation $\\bar\\rho\\ge-1/(n-1)$. Give the numbers for $n=3$ and $n=500$, and interpret for a long/short book.",
          "hints": [
            "$\\mathbf 1$ is an eigenvector; any vector orthogonal to $\\mathbf 1$ is too.",
            "For the general bound, evaluate $\\mathbf 1^TC\\mathbf 1$."
          ],
          "solution": "<p>$C(\\rho)\\mathbf 1=(1-\\rho+n\\rho)\\mathbf 1$, so $1+(n-1)\\rho$ is an eigenvalue. For $v\\perp\\mathbf 1$, $C(\\rho)v=(1-\\rho)v$, an eigenvalue of multiplicity $n-1$. Unit diagonal holds for every $\\rho$, so $C(\\rho)$ is a correlation matrix iff both eigenvalues are $\\ge0$:</p>$$-\\frac{1}{n-1}\\le\\rho\\le1.$$<p>For any correlation matrix $C\\succeq0$: $0\\le\\mathbf 1^TC\\mathbf 1=n+n(n-1)\\bar\\rho$, so $\\bar\\rho\\ge-1/(n-1)$. For $n=3$: $\\rho\\ge-0.5$; for $n=500$: $\\rho\\ge-0.002$.</p><p>Interpretation: you cannot have many assets that are all mutually negatively correlated. With 500 names, the average pairwise correlation is essentially nonnegative by geometry alone, so diversification in a large book comes from low (not negative) correlations, and hedges are necessarily concentrated in a few directions. An estimated correlation matrix whose average off-diagonal entry is below $-1/(n-1)$ is certainly not PSD.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Eigenvalues $1+(n-1)\\rho$ (once) and $1-\\rho$ ($n-1$ times)"
            },
            {
              "pts": 1,
              "item": "Range $-1/(n-1)\\le\\rho\\le1$"
            },
            {
              "pts": 1,
              "item": "General bound via $\\mathbf 1^TC\\mathbf 1\\ge0$; numbers $-0.5$ and $-0.002$"
            },
            {
              "pts": 1,
              "item": "Interpretation: mutual negative correlation impossible at scale; diversification comes from low correlation"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Critique. A risk manager proposes to search over \"all covariance models with at most $k$ factors\", i.e. $\\{\\Sigma\\succeq0:\\operatorname{rank}\\Sigma\\le k\\}$, and over \"all models with eigenvalues at least $\\epsilon$\", $\\{\\Sigma:\\Sigma\\succeq\\epsilon I\\}$. Which of these sets is convex? Give a counterexample for the one that is not, and say what goes wrong in practice if a repaired covariance has an eigenvalue clipped to exactly $0$.",
          "hints": [
            "Try $e_1e_1^T$ and $e_2e_2^T$ with $k=1$."
          ],
          "solution": "<p>$\\{\\Sigma\\succeq\\epsilon I\\}=\\epsilon I+\\mathbb S^n_+$ is a translate of a convex cone, hence convex (equivalently, the intersection over $z$ of halfspaces $z^T\\Sigma z\\ge\\epsilon\\|z\\|^2$).</p><p>The rank-$\\le k$ set is not convex. With $k=1$, $n=2$: $e_1e_1^T$ and $e_2e_2^T$ have rank 1 but their midpoint $\\tfrac12 I$ has rank 2. (Its convex hull is all of $\\mathbb S^n_+$, because every PSD matrix is a sum of rank-one terms.) So \"best $k$-factor model\" problems are nonconvex; they are solved by eigen-truncation or heuristics, not by convex search over $\\Sigma$.</p><p>If a repair clips an eigenvalue to exactly 0 with eigenvector $v$, the model predicts zero risk for the portfolio $v$. A mean–variance optimiser will load on $v$ without limit (or up to other constraints), because each unit of it costs no predicted variance. Clipping to $\\epsilon\\gt0$, i.e. projecting onto $\\{\\Sigma\\succeq\\epsilon I\\}$, avoids this.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\{\\Sigma\\succeq\\epsilon I\\}$ convex with reason"
            },
            {
              "pts": 1,
              "item": "Rank set not convex, explicit counterexample"
            },
            {
              "pts": 1,
              "item": "Zero eigenvalue gives a zero-risk portfolio the optimiser will lever"
            }
          ]
        }
      ],
      "takeaway": "Schur complements turn quadratic risk constraints into LMIs; the PSD cone alone forces average correlation $\\ge-1/(n-1)$; rank constraints are where convexity ends."
    },
    {
      "id": "cvx-sets-x3",
      "title": "Which sets are convex: distance sets and a Sharpe floor",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "B&V exercise 2.12 (adapted)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      },
      "stem": "<p>Decide convexity by construction (intersections, affine preimages) or by an explicit counterexample. All distances are Euclidean, $\\Sigma\\succ0$, $\\Sigma=LL^T$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Let $a\\ne b$ and $0\\le\\theta\\lt1$. Show that $A=\\{x:\\ \\|x-a\\|_2\\le\\theta\\|x-b\\|_2\\}$ is a Euclidean ball (or a point), and give its centre and radius. Evaluate for $a=(0,0)$, $b=(3,0)$, $\\theta=\\tfrac12$ and check one boundary point.",
          "hints": [
            "Square both sides and collect the $\\|x\\|^2$ terms; the coefficient $1-\\theta^2$ is positive."
          ],
          "solution": "<p>Both sides are nonnegative, so square: $\\|x-a\\|^2\\le\\theta^2\\|x-b\\|^2$, i.e.</p>$$(1-\\theta^2)\\|x\\|^2-2(a-\\theta^2b)^Tx+\\|a\\|^2-\\theta^2\\|b\\|^2\\le0.$$<p>Divide by $1-\\theta^2\\gt0$ and complete the square with $c=\\dfrac{a-\\theta^2b}{1-\\theta^2}$:</p>$$\\|x-c\\|^2\\le\\|c\\|^2-\\frac{\\|a\\|^2-\\theta^2\\|b\\|^2}{1-\\theta^2}=\\frac{\\theta^2\\|a-b\\|^2}{(1-\\theta^2)^2}.$$<p>(The last equality is a direct expansion.) So $A$ is the ball with centre $c$ and radius $r=\\theta\\|a-b\\|/(1-\\theta^2)$, a point when $\\theta=0$; balls are convex.</p><p>Numbers: $c=\\big((0,0)-\\tfrac14(3,0)\\big)/\\tfrac34=(-1,0)$, $r=\\tfrac12\\cdot3/\\tfrac34=2$. Check $x=(1,0)$: distance to $a$ is 1, to $b$ is 2, ratio $\\tfrac12$, and $\\|x-c\\|=2=r$. Likewise $x=(-3,0)$: $3$ vs $6$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Squares and collects terms correctly"
            },
            {
              "pts": 1,
              "item": "Completes the square: centre $(a-\\theta^2b)/(1-\\theta^2)$"
            },
            {
              "pts": 1,
              "item": "Radius $\\theta\\|a-b\\|/(1-\\theta^2)$"
            },
            {
              "pts": 1,
              "item": "Numbers $c=(-1,0)$, $r=2$ with a boundary check"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Is $\\{x:\\ \\operatorname{dist}(x,S)\\le\\operatorname{dist}(x,T)\\}$ convex when $S$ and $T$ are both convex? Prove it or give a counterexample in $\\mathbb R^2$ with explicit points.",
          "hints": [
            "Take $S$ a line and $T$ a single point, and compute the set exactly."
          ],
          "solution": "<p>No. Take $S=\\{x:x_2=0\\}$ and $T=\\{(0,1)\\}$, both convex. Then $\\operatorname{dist}(x,S)=|x_2|$ and the set is</p>$$\\{x:\\ x_2^2\\le x_1^2+(x_2-1)^2\\}=\\{x:\\ x_2\\le\\tfrac12(x_1^2+1)\\},$$<p>the region below a parabola, which is not convex. Explicitly: $(-2,2.5)$ and $(2,2.5)$ satisfy $2.5\\le2.5$, but their midpoint $(0,2.5)$ violates $2.5\\le0.5$.</p><p>(Contrast: the set of points closer to a fixed point $x_0$ than to <em>every</em> point of an arbitrary set $S$ is $\\bigcap_{y\\in S}\\{x:\\|x-x_0\\|\\le\\|x-y\\|\\}$, an intersection of halfspaces, hence convex.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Answer: not convex in general"
            },
            {
              "pts": 1,
              "item": "Explicit convex $S,T$ and the resulting set"
            },
            {
              "pts": 1,
              "item": "Two points in the set whose midpoint is not"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "A PM wants only portfolios whose ex-ante Sharpe ratio is at least $s$: $\\mathcal W_s=\\{w:\\ \\mu^Tw\\ge s\\,\\|L^Tw\\|_2\\}$. Show $\\mathcal W_s$ is a convex cone for $s\\ge0$. Then show it can fail to be convex for $s\\lt0$ using $\\mu=(1,0)$, $\\Sigma=I$, $s=-\\tfrac12$, and explain in one sentence why the sign of $s$ matters.",
          "hints": [
            "For $s\\ge0$, $\\mathcal W_s$ is the preimage of the second-order cone under $w\\mapsto(sL^Tw,\\ \\mu^Tw)$.",
            "For $s\\lt0$ the constraint reads $\\mu^Tw+|s|\\,\\|w\\|\\ge0$: a superlevel set of a convex function."
          ],
          "solution": "<p>For $s\\ge0$: $\\mathcal W_s=\\{w:\\ \\|sL^Tw\\|_2\\le\\mu^Tw\\}$ is the preimage of the second-order cone $\\{(u,t):\\|u\\|_2\\le t\\}$ under the linear map $w\\mapsto(sL^Tw,\\mu^Tw)$. Preimages of convex cones under linear maps are convex cones.</p><p>For $s=-\\tfrac12$, $\\mu=(1,0)$, $\\Sigma=I$, the constraint is $w_1+\\tfrac12\\|w\\|_2\\ge0$. At $w=(-1,2)$ and $w=(-1,-2)$: $-1+\\tfrac12\\sqrt5\\approx0.118\\ge0$, feasible. Their midpoint $(-1,0)$ gives $-1+\\tfrac12=-0.5\\lt0$, infeasible. Not convex.</p><p>Why the sign matters: for $s\\ge0$ the set is a sublevel set of the convex function $s\\|L^Tw\\|-\\mu^Tw$; for $s\\lt0$ it is a superlevel set of the convex function $\\mu^Tw+|s|\\|L^Tw\\|$, and superlevel sets of convex functions are generally not convex (here, adding risk can rescue a negative expected return).</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "SOC preimage argument for $s\\ge0$, concluding convex cone"
            },
            {
              "pts": 1,
              "item": "Explicit counterexample for $s=-\\tfrac12$ with values"
            },
            {
              "pts": 1,
              "item": "Explains sublevel vs superlevel set of a convex function"
            }
          ]
        }
      ],
      "takeaway": "Prove convexity by recognising balls, halfspace intersections and cone preimages; \"closer to one convex set than another\" and \"Sharpe above a negative floor\" are the classic traps."
    },
    {
      "id": "cvx-sets-x4",
      "title": "Comparing risk models in the Loewner order",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "B&V §2.4 (generalized inequalities) and Example 2.15 (PSD cone and matrix inequality)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Two risk models for the same two assets:</p>$$\\Sigma_A=\\begin{bmatrix}0.040&0.006\\\\0.006&0.090\\end{bmatrix},\\qquad\\Sigma_B=\\begin{bmatrix}0.050&0.015\\\\0.015&0.060\\end{bmatrix}.$$<p>$X\\succeq Y$ means $X-Y\\in\\mathbb S^n_+$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Prove: if $\\Sigma_1\\succeq\\Sigma_2\\succ0$ then (i) $w^T\\Sigma_1w\\ge w^T\\Sigma_2w$ for every $w$; (ii) for any constraint set $\\mathcal W$, $\\min_{w\\in\\mathcal W}w^T\\Sigma_1w\\ge\\min_{w\\in\\mathcal W}w^T\\Sigma_2w$; (iii) $\\Sigma_2^{-1}\\succeq\\Sigma_1^{-1}$. Use (iii) to compare the unconstrained global-minimum-variance (GMV) variances $1/(\\mathbf 1^T\\Sigma^{-1}\\mathbf 1)$.",
          "hints": [
            "(iii): congruence by $\\Sigma_2^{-1/2}$ turns the hypothesis into $M\\succeq I$."
          ],
          "solution": "<p>(i) $w^T\\Sigma_1w-w^T\\Sigma_2w=w^T(\\Sigma_1-\\Sigma_2)w\\ge0$ by definition of $\\succeq$.</p><p>(ii) Let $w_1$ minimise under $\\Sigma_1$. Then $\\min_{\\mathcal W}w^T\\Sigma_2w\\le w_1^T\\Sigma_2w_1\\le w_1^T\\Sigma_1w_1$ by (i).</p><p>(iii) Let $M=\\Sigma_2^{-1/2}\\Sigma_1\\Sigma_2^{-1/2}$. Congruence preserves $\\succeq$, so $M\\succeq I$: all eigenvalues of $M$ are $\\ge1$, hence those of $M^{-1}=\\Sigma_2^{1/2}\\Sigma_1^{-1}\\Sigma_2^{1/2}$ are $\\le1$, i.e. $M^{-1}\\preceq I$. Congruence by $\\Sigma_2^{-1/2}$ again gives $\\Sigma_1^{-1}\\preceq\\Sigma_2^{-1}$.</p><p>Consequently $\\mathbf 1^T\\Sigma_1^{-1}\\mathbf 1\\le\\mathbf 1^T\\Sigma_2^{-1}\\mathbf 1$ and the GMV variance $1/\\mathbf 1^T\\Sigma^{-1}\\mathbf 1$ is larger under $\\Sigma_1$, consistent with (ii).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "(i) from the definition"
            },
            {
              "pts": 1,
              "item": "(ii) via the minimiser of one problem as a feasible point of the other"
            },
            {
              "pts": 1,
              "item": "(iii) congruence argument"
            },
            {
              "pts": 1,
              "item": "GMV variance comparison"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Is either of $\\Sigma_A\\succeq\\Sigma_B$ or $\\Sigma_B\\succeq\\Sigma_A$ true? Exhibit a portfolio that model A calls riskier and one that model B calls riskier, and find the unit-norm portfolio that maximises $w^T(\\Sigma_A-\\Sigma_B)w$ (the portfolio an adversarial optimiser using model B would exploit if A is the truth).",
          "hints": [
            "Compute $D=\\Sigma_A-\\Sigma_B$ and its determinant.",
            "The maximiser over $\\|w\\|_2=1$ is the top eigenvector of $D$."
          ],
          "solution": "<p>$D=\\Sigma_A-\\Sigma_B=\\begin{bmatrix}-0.010&-0.009\\\\-0.009&0.030\\end{bmatrix}$, $\\det D=-0.0003-0.000081=-0.000381\\lt0$: one positive and one negative eigenvalue, so $D$ is indefinite and neither order holds.</p><p>$w=(1,0)$: A gives $0.040$, B gives $0.050$ (B riskier). $w=(0,1)$: A gives $0.090$, B $0.060$ (A riskier).</p><p>Eigenvalues of $D$: $\\lambda=\\tfrac{0.020\\pm\\sqrt{0.040^2+4\\cdot0.009^2}}{2}=0.010\\pm0.02193$, i.e. $0.03193$ and $-0.01193$. The top eigenvector solves $(-0.010-0.03193)v_1-0.009v_2=0$, so $v\\propto(-0.009,\\,0.04193)$, normalised $v\\approx(-0.210,\\ 0.978)$: short a little of asset 1, long asset 2. On it model A predicts $0.0319$ more variance than model B: B understates its variance by about $0.032$ (volatility about 29% under A versus 23% under B).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$D$ indefinite (determinant or eigenvalues), so no order"
            },
            {
              "pts": 1,
              "item": "Two explicit portfolios with opposite rankings"
            },
            {
              "pts": 2,
              "item": "Top eigenvector $\\approx(-0.21,0.98)$ with eigenvalue $\\approx0.032$"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Critique the statement: \"Model 1 dominates model 2 in the Loewner order, so model 1 is more conservative and its minimum-variance portfolio is the safer one to trade.\" Use $\\Sigma_1=\\Sigma_B+0.05\\,e_2e_2^T$ and $\\Sigma_2=\\Sigma_B$ to show what dominance does and does not tell you about weights.",
          "hints": [
            "Compute the GMV weights $\\Sigma^{-1}\\mathbf 1/\\mathbf 1^T\\Sigma^{-1}\\mathbf 1$ under both."
          ],
          "solution": "<p>Here $\\Sigma_1-\\Sigma_2=0.05e_2e_2^T\\succeq0$, so $\\Sigma_1\\succeq\\Sigma_2$. GMV weights: under $\\Sigma_B$, $w=(0.5625,\\ 0.4375)$ with variance $0.0347$; under $\\Sigma_1$, $w=(0.7308,\\ 0.2692)$ with variance $0.0406$.</p><p>Dominance orders <em>risk numbers</em> for every fixed portfolio and the optimal values (part a), so model 1 is more conservative in reporting. It says nothing about which <em>weights</em> are better: the two optimisers hold different portfolios (and a pure scaling $\\Sigma_1=c\\Sigma_2$ dominates while leaving weights unchanged). Which portfolio is safer depends on the true covariance, not on the ordering between two estimates. A conservative model can still tilt you into the direction where it happens to be too optimistic relative to the truth.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Verifies dominance and computes both GMV weight vectors"
            },
            {
              "pts": 1,
              "item": "Dominance orders risk numbers/optimal values, not weights (scaling example or the computed weights)"
            },
            {
              "pts": 1,
              "item": "Safety depends on the true covariance; conservative is not the same as better portfolio"
            }
          ]
        }
      ],
      "takeaway": "The Loewner order compares risk models portfolio by portfolio; when the difference is indefinite, its top eigenvector is exactly where an optimiser will exploit the disagreement."
    },
    {
      "id": "cvx-sets-x5",
      "title": "Minimal portfolios, scalarisation and the dual cone",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "B&V §2.4.2 (minimum and minimal elements) and §2.6.3 (minimal elements via dual inequalities)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Six candidate portfolios have ex-ante (volatility, expected return) in %:</p><table><thead><tr><th></th><th>P1</th><th>P2</th><th>P3</th><th>P4</th><th>P5</th><th>P6</th></tr></thead><tbody><tr><td>$\\sigma$</td><td>10</td><td>12</td><td>15</td><td>18</td><td>14</td><td>20</td></tr><tr><td>$\\mu$</td><td>4</td><td>7</td><td>7.5</td><td>10</td><td>5</td><td>9</td></tr></tbody></table><p>Order them with the cone $K=\\mathbb R^2_+$ applied to $x=(\\sigma,-\\mu)$: lower risk and higher return are better.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Which points are minimal? Is there a minimum element? Justify both answers from the definitions.",
          "hints": [
            "A point is dominated if another point has $\\sigma$ no larger and $\\mu$ no smaller."
          ],
          "solution": "<p>P5 $=(14,5)$ is dominated by P2 $=(12,7)$; P6 $=(20,9)$ is dominated by P4 $=(18,10)$. P1, P2, P3, P4 are not dominated by any other point (each has a strictly larger $\\mu$ than every point with lower $\\sigma$), so the minimal elements are $\\{P1,P2,P3,P4\\}$.</p><p>A minimum element would have to be $\\preceq_K$ every point, i.e. lowest $\\sigma$ <em>and</em> highest $\\mu$. Lowest $\\sigma$ is P1, highest $\\mu$ is P4; no point is both, so there is no minimum.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Identifies P5 and P6 as dominated, with dominators"
            },
            {
              "pts": 1,
              "item": "Minimal set $\\{P1,P2,P3,P4\\}$"
            },
            {
              "pts": 1,
              "item": "No minimum, with reason"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "For weights $\\lambda=(1,t)$, $t\\gt0$ (so $\\lambda\\succ_{K^*}0$), find the minimiser of $\\lambda^Tx=\\sigma-t\\mu$ over the six points as a function of $t$. Show that P3 is never selected, and explain this geometrically.",
          "hints": [
            "Compare the scores $10-4t$, $12-7t$, $18-10t$ pairwise.",
            "Check whether P3 lies above or below the segment from P2 to P4 in the $(\\sigma,\\mu)$ plane."
          ],
          "solution": "<p>Scores: P1 $10-4t$, P2 $12-7t$, P3 $15-7.5t$, P4 $18-10t$ (P5, P6 are dominated, so never strictly best). P2 beats P1 iff $12-7t\\lt10-4t\\iff t\\gt\\tfrac23$; P4 beats P2 iff $18-10t\\lt12-7t\\iff t\\gt2$. So the minimiser is</p>$$P1\\ (t\\lt\\tfrac23),\\qquad P2\\ (\\tfrac23\\lt t\\lt2),\\qquad P4\\ (t\\gt2),$$<p>with ties at the breakpoints. P3 would beat P2 only if $15-7.5t\\lt12-7t\\iff t\\gt6$, but P3 beats P4 only if $15-7.5t\\lt18-10t\\iff t\\lt1.2$: impossible together, so P3 is never chosen.</p><p>Geometry: on the segment from P2 $(12,7)$ to P4 $(18,10)$, at $\\sigma=15$ the return is $8.5\\gt7.5$. P3 lies strictly below the efficient (upper-left) boundary of the convex hull of the points, so no supporting line touches it: it is minimal but not a scalarisation minimiser. B&V §2.6.3 says the converse (\"every minimal point is a minimiser for some $\\lambda\\succeq_{K^*}0$\") needs the set to be convex.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Correct breakpoints $t=\\tfrac23$ and $t=2$ and the three regimes"
            },
            {
              "pts": 1,
              "item": "Shows P3 never selected (contradictory inequalities)"
            },
            {
              "pts": 1,
              "item": "Geometric explanation: P3 not on the convex hull boundary; convexity needed for the converse"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Now allow mixtures: holding half of portfolio P2 and half of P4 (in weights). Show the mixture dominates P3, whatever the correlation between P2 and P4. Then critique: in which practical setting does the \"sweep risk aversion\" method miss genuinely efficient portfolios?",
          "hints": [
            "Volatility is a norm of the weight vector: $\\sigma(w)=\\|L^Tw\\|_2$."
          ],
          "solution": "<p>Mixture weights $w=\\tfrac12w_2+\\tfrac12w_4$. Expected return is linear: $\\mu^Tw=\\tfrac12(7+10)=8.5$. Volatility is a norm, so by the triangle inequality $\\sigma(w)\\le\\tfrac12\\sigma(w_2)+\\tfrac12\\sigma(w_4)=15$, with equality only at correlation 1. The mixture has $\\sigma\\le15$ and $\\mu=8.5\\gt7.5$, so it dominates P3: once the feasible set is convex, P3 is no longer efficient and the efficient set is exactly what scalarisation reaches.</p><p>The method misses efficient portfolios when the achievable set is not convex: cardinality limits, minimum position sizes, round lots, or a discrete menu of strategies that cannot be blended (e.g. a choice among model portfolios). Then points like P3, efficient but in a \"dent\" of the achievable set, are skipped by every $\\lambda$; one must use constraints ($\\epsilon$-constraint method: minimise $\\sigma$ s.t. $\\mu\\ge m$) or enumerate.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Linear return, triangle inequality on volatility, so the mixture dominates P3 for any correlation"
            },
            {
              "pts": 1,
              "item": "Conclusion: with convexity the efficient set is reachable by scalarisation"
            },
            {
              "pts": 1,
              "item": "Names nonconvex settings (cardinality, lots, discrete menus) and the $\\epsilon$-constraint remedy"
            }
          ]
        }
      ],
      "takeaway": "Minimal is not the same as \"minimises some weighted score\": that equivalence is a convexity result, and diversification (norm subadditivity) is what supplies the convexity."
    },
    {
      "id": "cvx-sets-x6",
      "title": "Separating hyperplanes and infeasibility certificates",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "B&V exercise 2.23 and Example 2.21 (adapted)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      },
      "stem": "<p>Separation theorems are existence results with constructive proofs. This problem computes a separating hyperplane, an infeasibility certificate for a set of desk limits, and the limit of strict separation.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Let $C=\\{x\\in\\mathbb R^2:\\|x-(3,3)\\|_2\\le1\\}$ and $D=\\{x\\in\\mathbb R^2:\\ x\\succeq0,\\ x_1+x_2\\le2\\}$. Compute $\\operatorname{dist}(C,D)$, the closest pair of points, and a strictly separating hyperplane $a^Tx=b$. Give the full range of $b$ (for your $a$) that strictly separates.",
          "hints": [
            "Project the centre $(3,3)$ onto $D$ first; by symmetry the projection lies on $x_1=x_2$."
          ],
          "solution": "<p>The projection of $(3,3)$ onto $D$ is $(1,1)$ (the closest point of the edge $x_1+x_2=2$; it lies inside the edge since $1\\ge0$). The distance from the centre is $\\|(2,2)\\|=2\\sqrt2\\approx2.828$, so</p>$$\\operatorname{dist}(C,D)=2\\sqrt2-1\\approx1.828.$$<p>Closest points: $d=(1,1)\\in D$ and $c=(3,3)-\\tfrac{1}{\\sqrt2}(1,1)\\approx(2.293,2.293)\\in C$. The perpendicular bisector has normal $a=c-d\\propto(1,1)$ and passes through the midpoint $\\approx(1.646,1.646)$:</p>$$x_1+x_2=4-\\tfrac{\\sqrt2}{2}\\approx3.293.$$<p>With $a=(1,1)$: $\\max_Da^Tx=2$ and $\\min_Ca^Tx=6-\\sqrt2\\approx4.586$, so any $b\\in(2,\\ 6-\\sqrt2)$ gives strict separation ($a^Tx\\lt b$ on $D$, $\\gt b$ on $C$).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Projection $(1,1)$ and distance $2\\sqrt2-1$"
            },
            {
              "pts": 1,
              "item": "Closest point on $C$"
            },
            {
              "pts": 1,
              "item": "Bisector hyperplane $x_1+x_2=4-\\sqrt2/2$"
            },
            {
              "pts": 1,
              "item": "Full range $b\\in(2,6-\\sqrt2)$ via support values"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "A three-name book must satisfy the strict desk limits $w_1-w_2\\gt0.02$, $w_2-w_3\\gt0.02$, $w_1-w_3\\lt0.03$. Write them as $Aw\\prec b$ and use the theorem of alternatives for strict inequalities (exactly one of: $Aw\\prec b$ solvable; or $\\exists\\lambda\\succeq0$, $\\lambda\\ne0$, $A^T\\lambda=0$, $\\lambda^Tb\\le0$) to produce a certificate of infeasibility. Is it unique up to scaling? Prove the easy direction of the theorem.",
          "hints": [
            "Rows: $(-1,1,0)$, $(0,-1,1)$, $(1,0,-1)$.",
            "Easy direction: if both held, multiply $Aw\\prec b$ by $\\lambda$."
          ],
          "solution": "<p>$A=\\begin{bmatrix}-1&1&0\\\\0&-1&1\\\\1&0&-1\\end{bmatrix}$, $b=(-0.02,-0.02,0.03)$. Take $\\lambda=(1,1,1)$: $A^T\\lambda=0$ (each column sums to 0) and $\\lambda^Tb=-0.01\\le0$. This certifies infeasibility: adding the three limits gives $0\\lt-0.01$. In words, the first two imply $w_1-w_3\\gt0.04$, which contradicts the third.</p><p>Uniqueness: $A$ has rank 2 (rows sum to zero, and any two are independent), so $\\ker A^T$ is one-dimensional, spanned by $(1,1,1)$. Every certificate is a positive multiple of $(1,1,1)$.</p><p>Easy direction: suppose $Aw\\prec b$ and $\\lambda\\succeq0$, $\\lambda\\ne0$, $A^T\\lambda=0$. Then $\\lambda^T(b-Aw)\\gt0$ because $b-Aw\\succ0$ and $\\lambda$ is nonnegative and nonzero; but $\\lambda^T(b-Aw)=\\lambda^Tb-(A^T\\lambda)^Tw=\\lambda^Tb\\le0$. Contradiction, so at most one system is solvable. (The converse: if $Aw\\prec b$ is infeasible, the affine set $\\{b-Aw\\}$ misses the open convex cone $\\mathbb R^m_{++}$; a separating hyperplane gives $\\lambda\\ne0$ with $\\lambda^Ty\\ge0$ on the cone, so $\\lambda\\succeq0$, and $\\lambda^T(b-Aw)\\le0$ for all $w$, which forces $A^T\\lambda=0$ and $\\lambda^Tb\\le0$.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Correct $A$, $b$"
            },
            {
              "pts": 1,
              "item": "Certificate $\\lambda=(1,1,1)$ with $A^T\\lambda=0$, $\\lambda^Tb=-0.01$, and interpretation"
            },
            {
              "pts": 1,
              "item": "Uniqueness up to scaling via rank of $A$"
            },
            {
              "pts": 1,
              "item": "Proof of the easy direction"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Give two disjoint, closed, convex subsets of $\\mathbb R^2$ that cannot be strictly separated, and prove that no strict separation exists. State an extra hypothesis that guarantees strict separation.",
          "hints": [
            "Use the region above the hyperbola $x_1x_2\\ge1$ in the positive quadrant and a halfplane it approaches asymptotically."
          ],
          "solution": "<p>$C=\\{x:\\ x_1\\gt0,\\ x_2\\ge1/x_1\\}$ (closed: it is $\\{x_1\\ge0,x_2\\ge0,x_1x_2\\ge1\\}$; convex: epigraph of the convex function $1/x_1$ on $x_1\\gt0$) and $D=\\{x:\\ x_2\\le0\\}$. They are disjoint since points of $C$ have $x_2\\gt0$.</p><p>Suppose $a^Tx\\gt b$ on $C$ and $a^Tx\\lt b$ on $D$ strictly with a gap, i.e. $\\inf_Ca^Tx\\gt\\sup_Da^Tx$. $\\sup_D a^Tx\\lt\\infty$ forces $a_1=0$ and $a_2\\ge0$; then $\\sup_D=0$ and $\\inf_Ca^Tx=\\inf_C a_2x_2=0$ (take $x=(t,1/t)$, $t\\to\\infty$). So the gap is zero: no strict separation. The sets have distance $0$ although they are disjoint.</p><p>Sufficient extra hypothesis: one set compact (both closed and convex), which makes the distance positive and the bisector of the closest pair strictly separating.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Valid example, with closedness, convexity and disjointness checked"
            },
            {
              "pts": 1,
              "item": "Proof that any separating hyperplane has zero gap (distance 0)"
            },
            {
              "pts": 1,
              "item": "Compactness of one set as the sufficient condition"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Critique: suppose the third limit is instead the non-strict $w_1-w_3\\le0.04$ and all limits are non-strict ($\\ge0.02$, $\\ge0.02$, $\\le0.04$). Is the system feasible? Explain why the certificate for a non-strict system needs $\\lambda^Tb\\lt0$ rather than $\\le0$, and what this means for solvers reporting \"infeasible\" on near-boundary limits.",
          "hints": [
            "Try $w=(0.04,0.02,0)$."
          ],
          "solution": "<p>Feasible: $w=(0.04,0.02,0)$ meets all three with equality. The same $\\lambda=(1,1,1)$ now gives $\\lambda^Tb=-0.02-0.02+0.04=0$, which certifies nothing for non-strict inequalities (summing gives $0\\le0$). Farkas for $Aw\\preceq b$ requires $\\lambda^Tb\\lt0$. With the strict version the boundary case $\\lambda^Tb=0$ already proves infeasibility, because a strict system cannot sit exactly on the boundary.</p><p>Practical point: when limits are exactly tight (feasible set a single point or lower-dimensional), a solver works with tolerances and may report \"infeasible\", \"inaccurate\" or return a certificate with $\\lambda^Tb\\approx0$. Before acting on it, check the size of $\\lambda^Tb$ relative to the data scale, and loosen limits by a small $\\epsilon$ to see whether the conclusion is robust.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Feasible point exhibited; $\\lambda^Tb=0$ certifies nothing here"
            },
            {
              "pts": 1,
              "item": "Explains strict vs non-strict alternatives and the solver-tolerance caveat"
            }
          ]
        }
      ],
      "takeaway": "Every infeasibility claim has a separating-hyperplane certificate: for linear limits it is a nonnegative combination of the rows that sums to a contradiction. Strict separation needs more than closed and disjoint."
    }
  ]
}
);
