LAB.extend("cvx-problems", {
  "questions": [
    {
      "id": "cvx-problems-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>You want the maximum-Sharpe portfolio under realistic constraints:</p>$$\\max_w\\ \\frac{(\\mu-r_f\\mathbf 1)^Tw}{\\sqrt{w^T\\Sigma w}}\\quad\\text{s.t.}\\quad \\mathbf 1^Tw=1,\\ \\ Aw\\preceq b,\\ \\ \\|w-w_0\\|_1\\le\\tau,$$<p>with $\\Sigma\\succ0$ and $w_0$ the current book.</p><ol><li>Show that the problem is quasiconvex (after a sign change) on the set where the numerator is positive. Explain why naive gradient ascent on the ratio is fragile.</li><li>Using the convex–concave fractional transform, derive an equivalent <em>convex</em> problem in $(y,t)$. Say exactly what each constraint becomes, including the turnover constraint.</li><li>Which of the following survive the transformation as convex constraints: (i) long-only, (ii) $\\beta^Tw=0$, (iii) a gross-leverage cap $\\|w\\|_1\\le L$, (iv) proportional costs $c\\|w-w_0\\|_1$ subtracted in the numerator, (v) \"at most 30 names\", (vi) a fixed cost per traded name?</li><li>What happens to the transformed problem if no feasible $w$ has positive excess return, or if the feasible set is unbounded?</li></ol>",
      "whyItMatters": "Max-Sharpe is the most commonly requested and most commonly mis-solved portfolio. Homogenization makes it a single convex solve and shows exactly which constraints are compatible with it.",
      "hints": [
        "Superlevel sets of the ratio, $\\{w:(\\mu-r_f\\mathbf1)^Tw\\ge s\\sqrt{w^T\\Sigma w}\\}$, are SOC constraints for $s\\ge0$.",
        "Set $y=tw$ with $t>0$ and normalise $(\\mu-r_f\\mathbf1)^Ty=1$. A convex constraint $g(w)\\le0$ becomes $t\\,g(y/t)\\le0$, the perspective (B&V §3.2.6 and exercise 4.7).",
        "For the turnover constraint, the perspective of $\\|w-w_0\\|_1-\\tau$ is $\\|y-tw_0\\|_1-\\tau t$. For (iv) use exercise 4.7(c): numerator concave and positive, denominator convex and nonnegative."
      ],
      "keyPoints": [
        "For $s\\ge0$ the superlevel sets are second-order cones, so the problem is quasiconvex and bisection on $s$ with SOCP feasibility problems is valid. The ratio is not concave, though, so gradient methods can stall or diverge near the boundary.",
        "Transformed problem: $\\min_{y,t} y^T\\Sigma y$ s.t. $(\\mu-r_f\\mathbf1)^Ty=1$, $\\mathbf1^Ty=t$, $Ay\\preceq bt$, $\\|y-tw_0\\|_1\\le\\tau t$, $t\\ge0$, and recover $w^\\star=y^\\star/t^\\star$.",
        "(i), (ii) and (iii) survive: cones stay unchanged, and non-homogeneous convex constraints become perspectives. (iv) survives by the convex–concave fractional argument, using the perspective of the concave numerator. (v) and (vi) are nonconvex before the transform and stay so.",
        "If $\\max_w(\\mu-r_f\\mathbf1)^Tw\\le0$ on the feasible set, the normalisation is infeasible and the problem should be reformulated (e.g. minimise risk). If the feasible set is unbounded, $t^\\star\\to0$ can occur, i.e. the optimum is approached only along a recession direction and is not attained.",
        "The objective can equivalently be $\\|L^Ty\\|_2$, which is better conditioned and is the SOC form a solver prefers."
      ],
      "followUps": [
        "Show that the KKT multiplier of the normalisation constraint equals twice the optimal (minimised) $y^T\\Sigma y$, and relate it to the maximal squared Sharpe ratio.",
        "Max-Sharpe with a volatility floor (risk must be at least σ_min) is no longer convex. Why, and what would you do instead?"
      ],
      "source": {
        "label": "B&V exercise 4.7 (adapted): convex–concave fractional problems",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      }
    },
    {
      "id": "cvx-problems-q2",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>A PM asks for four extra constraints on a long-only book with $\\mathbf 1^Tw=1$: (a) no position smaller than 1% unless it is zero; (b) at most $k$ names; (c) an $\\ell_1$ \"sparsity penalty\" $\\rho\\|w\\|_1$ in the objective to get fewer names; (d) turnover $\\|w-w_0\\|_1\\le\\tau$.</p><ol><li>For each of (a), (b) and (d), either prove convexity or give an explicit two- or three-asset counterexample (two feasible points whose midpoint is infeasible).</li><li>Show that (c) cannot reduce the number of names at all in this setting.</li><li>Write (a) and (b) with binary variables and big-M bounds, and form the continuous relaxation $z\\in[0,1]^n$. Build a small example where the relaxation's optimal value is far from the integer optimum. Relate it to the LP relaxation of a Boolean LP: what does the relaxation give you, and when is it exact?</li></ol>",
      "whyItMatters": "Spotting nonconvexity before writing code saves days. The fact that ℓ1 sparsity disappears under a long-only budget catches out experienced researchers.",
      "hints": [
        "For (a), try $w=(1,0)$ and $w'=(0,1)$ in a two-asset world with a 60% floor to make the effect obvious, then scale to 1%.",
        "Under $w\\succeq0$ and $\\mathbf1^Tw=1$, what is $\\|w\\|_1$?",
        "With $w_i\\le z_i$, $z\\in[0,1]$, the relaxation can set every $z_i=w_i$. How small can $\\mathbf1^Tz$ then be?"
      ],
      "keyPoints": [
        "(a) $\\{0\\}\\cup[\\ell,u]$ per coordinate is a union of disjoint sets, hence nonconvex. Midpoints of semicontinuous points can land in $(0,\\ell)$. (b) The midpoint of two $k$-sparse portfolios with disjoint supports has $2k$ names. (d) is a norm ball, hence convex.",
        "With $w\\succeq0$ and $\\mathbf1^Tw=1$, $\\|w\\|_1=1$ is constant on the feasible set, so the penalty changes nothing. Sparsity from $\\ell_1$ needs shorting or a free budget, or a nonconvex penalty.",
        "Big-M model: $\\ell z_i\\le w_i\\le u_iz_i$, $\\mathbf1^Tz\\le k$, $z_i\\in\\{0,1\\}$. The relaxation lets $z_i=w_i/u_i$, so with $u_i=1$ the cardinality constraint $\\mathbf1^Tz\\le k$ is implied by the budget whenever $k\\ge1$, and the bound is useless.",
        "As for Boolean LPs (exercise 4.15): the relaxation gives a lower bound on the minimum, infeasibility of the relaxation proves infeasibility of the integer problem, and an integral relaxed solution is optimal for the integer problem.",
        "Tighter big-M values (smaller $u_i$) and perspective reformulations of $w_i^2/z_i$ strengthen the relaxation. This is why MIQP portfolio solvers use them."
      ],
      "followUps": [
        "Show that the perspective relaxation of $\\sum_i\\delta_iw_i^2$ (with diagonal specific risk $\\delta_i$) gives $\\sum_i\\delta_iw_i^2/z_i$, and explain why it is tighter than big-M.",
        "Is the \"minimum trade size\" constraint (|w_i − w0_i| ≥ 0.2% or no trade) also nonconvex? How does it interact with turnover?"
      ],
      "source": {
        "label": "B&V exercise 4.15 (adapted): relaxation of Boolean LP; see also Bienstock (1996)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      }
    },
    {
      "id": "cvx-problems-q3",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Your alpha model gives $\\hat\\mu$ with an estimation-error covariance $\\Omega$ (from the regression standard errors of the signal). Design a robust mean–variance optimizer.</p><ol><li>Derive the robust counterpart of $\\max_w\\min_{\\mu\\in\\mathcal U}\\mu^Tw-\\tfrac\\gamma2w^T\\Sigma w$ for (i) the ellipsoid $\\mathcal U=\\{\\hat\\mu+\\Omega^{1/2}u:\\|u\\|_2\\le\\kappa\\}$ and (ii) the box $|\\mu_i-\\hat\\mu_i|\\le\\kappa\\,\\omega_i$. State the resulting problem class.</li><li>Prove that if $\\Omega=c\\,\\Sigma$ the robust portfolio is a point on the nominal efficient frontier (under the same constraints). So in that case robustness is equivalent to choosing a different risk level.</li><li>Ceria and Stubbs argue for adjusting the uncertainty set so that the worst case does not move the whole alpha vector in one direction (a \"zero net alpha adjustment\"). Formulate one version of that constraint on $u$ and show that the counterpart is still an SOCP.</li><li>Choose $\\kappa$ and $\\Omega$ for a monthly-rebalanced equity long–short book, and propose an out-of-sample test that separates \"robustness helped\" from \"we just took less risk\".</li></ol>",
      "whyItMatters": "Robust optimization is sold as protection against alpha error. Whether it does more than de-risk depends entirely on how the uncertainty set is shaped relative to Σ.",
      "hints": [
        "$\\min_{\\|u\\|_2\\le\\kappa}u^T\\Omega^{1/2}w=-\\kappa\\|\\Omega^{1/2}w\\|_2$ (Cauchy–Schwarz). For the box, the dual norm is a weighted $\\ell_1$.",
        "If $\\Omega=c\\Sigma$, the objective is an increasing function of $\\hat\\mu^Tw$ and a decreasing function of $\\sqrt{w^T\\Sigma w}$. Any optimum must therefore be mean–standard-deviation efficient within the feasible set.",
        "Constrain $u$ to $\\{u:\\|u\\|_2\\le\\kappa,\\ \\mathbf 1^T\\Omega^{1/2}u=0\\}$. The inner minimisation is then the norm of a projection of $\\Omega^{1/2}w$."
      ],
      "keyPoints": [
        "Ellipsoid: $\\max\\ \\hat\\mu^Tw-\\kappa\\|\\Omega^{1/2}w\\|_2-\\tfrac\\gamma2\\|L^Tw\\|_2^2$, an SOCP (convex, since the norm enters with a minus sign in a maximisation). Box: $\\hat\\mu^Tw-\\kappa\\sum_i\\omega_i|w_i|$, a QP with auxiliary variables, like B&V exercise 4.13.",
        "Frontier argument: if $w_r$ were dominated by a feasible $w$ with $\\hat\\mu^Tw\\ge\\hat\\mu^Tw_r$ and $\\sigma(w)\\le\\sigma(w_r)$, at least one strictly, the robust objective would strictly improve. So $w_r$ lies on the constrained mean–σ frontier.",
        "With the zero-net constraint the inner problem gives $-\\kappa\\|P\\,\\Omega^{1/2}w\\|_2$, where $P$ projects onto the orthogonal complement of $\\Omega^{1/2}\\mathbf1$. It is still a norm of an affine map of $w$, so still an SOCP. It penalises only dispersion-type alpha errors.",
        "$\\kappa^2$ as a $\\chi^2_n$ quantile is far too conservative for large $n$. A design should pick $\\kappa$ by validation or by a target probability for portfolio-level error, not per asset.",
        "The test should compare the robust book against a nominal book at matched ex-ante risk (or matched realised volatility). Only then can a difference in Sharpe ratio or turnover be attributed to the shape of Ω."
      ],
      "followUps": [
        "Derive the robust counterpart when Σ is also uncertain within a spectral-norm ball (B&V exercise 4.28(b)) and compare its effect with ridge shrinkage of Σ.",
        "Show that robust mean–variance with ellipsoidal Ω has the same KKT structure as a Black–Litterman posterior with a particular view confidence, or explain why it does not."
      ],
      "source": {
        "label": "B&V exercise 4.13 (adapted) and B&V §4.4.2; Ceria & Stubbs (2006); Goldfarb & Iyengar (2003)",
        "url": "https://doi.org/10.1057/palgrave.jam.2240207",
        "relation": "adapted from"
      }
    },
    {
      "id": "cvx-problems-q4",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A junior researcher hands you this CVXPY model and says \"CVXPY is broken, it rejects a convex problem\".</p><pre><code class=\"language-python\">w = cp.Variable(n)\nrisk = cp.sqrt(cp.quad_form(w, Sigma_hat))       # (a)  Sigma_hat: sample cov, T=60, n=200\nobj  = cp.Maximize((mu @ w - rf) / risk)          # (b)\ncons = [cp.sum(w) == 1,\n        cp.abs(w) &gt;= 0.005,                       # (c) \"no dust positions\"\n        cp.norm1(w - w0) &lt;= 0.2,                  # (d)\n        cp.max(B.T @ w) == 0,                     # (e) \"no positive factor exposure\"\n        cp.quad_form(w, Sigma_hat) &lt;= s2]         # (f)\ncp.Problem(obj, cons).solve()</code></pre><p>For each line, decide whether it is (1) fine, (2) convex but not DCP, (3) genuinely nonconvex, or (4) DCP but numerically or statistically broken. Give the fix, and say what the researcher actually meant where the code differs from the intent.</p>",
      "whyItMatters": "Telling \"the modelling language is pedantic\" apart from \"the model is wrong\" is the core DCP skill, and the same mistakes recur in every optimizer codebase.",
      "hints": [
        "sqrt is concave and nondecreasing. What does the composition rule need from its argument?",
        "An equality constraint needs affine expressions on both sides. A constraint $f(w)\\ge c$ needs $f$ concave.",
        "With $T=60\\lt n=200$, what is the rank of the sample covariance, and what does that do to \"minimum risk\" directions?"
      ],
      "keyPoints": [
        "(a) Convex but not DCP: a concave increasing function of a convex argument. Rewrite as <code>cp.norm(L.T @ w)</code> with $\\Sigma=LL^T$ (or use a factor model).",
        "(b) Quasiconcave ratio, not DCP. Use the homogenized problem (B&V exercise 4.7) or DQCP bisection. Do not hand a ratio to a convex solver.",
        "(c) Genuinely nonconvex: $|w_i|\\ge\\epsilon$ is the complement of a convex set, and the intent (\"zero or at least ε\") needs binaries. As written it also forbids zero positions entirely.",
        "(d) Fine. (e) Not DCP and nonconvex as written: $\\max_k b_k^Tw=0$ forces at least one exposure to be exactly zero. The intent \"no positive exposure\" is $B^Tw\\preceq0$, which is convex.",
        "(f) DCP, but $\\hat\\Sigma$ has rank at most $59$, so there are zero-risk directions and the optimizer will load on them (risk underestimation). Tiny negative eigenvalues can also make the PSD check of <code>quad_form</code> fail. Use shrinkage or a factor model, and pass the factor form.",
        "General point: DCP is sufficient, not necessary. Failure means \"not verified\", and the fix is either a rewrite (cases a and b) or an admission that the model is nonconvex (cases c and e)."
      ],
      "followUps": [
        "Write the factor-model version of the risk (Σ = FΩFᵀ + D) in DCP form with auxiliary factor exposures. Count variables and nonzeros versus the dense version for n = 3,000 and k = 50.",
        "Which CVXPY atoms would you add to a team library (e.g. sum_largest, perspective-based costs) to stop these mistakes recurring?"
      ],
      "source": {
        "label": "Grant, Boyd & Ye (2006) — Disciplined convex programming; CVXPY DCP tutorial",
        "url": "https://doi.org/10.1007/0-387-30528-9_7",
        "relation": "motivated by"
      }
    },
    {
      "id": "cvx-problems-q5",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>Take 49 industry portfolios, long-only, $\\mathbf 1^Tw=1$. Before computing anything, predict and justify:</p><ol><li>The shape of $V(m)=\\min\\{w^T\\Sigma w:\\mu^Tw\\ge m\\}$ as a function of $m$. Is it convex? Is $\\sqrt{V(m)}$ convex? Is the frontier in $(\\sigma,\\mu)$ concave?</li><li>Whether sweeping risk aversion $\\gamma\\in(0,\\infty)$ in $\\max\\mu^Tw-\\tfrac\\gamma2w^T\\Sigma w$ reaches every point of that frontier, including its two ends.</li><li>The same two questions after adding \"at most 5 names\". In particular, will weighted-sum scalarization find all Pareto-efficient 5-name portfolios?</li><li>As $\\gamma$ moves, which quantity in the long-only problem changes piecewise linearly, and where are the kinks?</li></ol>",
      "whyItMatters": "Frontier shape, completeness of scalarization and the piecewise structure of the solution path decide whether risk-aversion sweeps, risk targeting and hyperparameter searches over γ are trustworthy.",
      "hints": [
        "$V(m)$ is the optimal value of a convex problem perturbed in the right-hand side of a constraint. Recall what is known about such perturbation functions.",
        "B&V §4.7.4: for convex problems every Pareto point is a scalarization minimiser for some nonzero $\\lambda\\succeq0$. Which points need a zero weight?",
        "For a QP with linear constraints, on a fixed active set the KKT system is linear in $(w,\\nu,\\lambda)$ and in $1/\\gamma$."
      ],
      "keyPoints": [
        "$V(m)$ is convex: it is the perturbation function of a convex problem, jointly convex in $(w,m)$ and minimised over $w$. $\\sigma(m)=\\sqrt{V(m)}$ is also convex, because $\\sqrt{w^T\\Sigma w}$ is a norm, so the $(\\sigma,\\mu)$ frontier is concave.",
        "Interior points are reached for finite $\\gamma>0$. The maximum-return corner needs $\\gamma\\to0$ (weight 0 on risk) and the global minimum-variance point needs $\\gamma\\to\\infty$ (weight 0 on return). These are the zero-weight cases of the convex scalarization theorem.",
        "With cardinality the achievable set is a union of up to $\\binom{49}{5}$ convex pieces, so $V(m)$ is the lower envelope of convex functions. It is not convex in general, and Pareto points in non-convex dents are unsupported: no $\\gamma$ finds them. ε-constraint sweeps (fix $m$ or $\\sigma$) still find them.",
        "For the long-only convex problem, $w^\\star$ is piecewise affine in $1/\\gamma$, with breakpoints where an asset enters or leaves the support. This is the critical-line structure (Markowitz's critical line algorithm)."
      ],
      "followUps": [
        "Show that with a variance budget instead of γ the solution path is no longer piecewise affine in the parameter, and explain why this does not matter for practical sweeps.",
        "Under cardinality, can the frontier have jumps (not just kinks)? Construct an example."
      ],
      "source": {
        "label": "B&V §4.7.4–4.7.6 (scalarization, risk–return trade-off) and exercise 4.54 (adapted)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      }
    },
    {
      "id": "cvx-problems-q6",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>B&amp;V exercise 4.60 maximises long-run growth $\\sum_j\\pi_j\\log(p_j^Tx)$ over the simplex with discrete return scenarios $p_j$.</p><ol><li>Show that it is a convex problem, write it in DCP form, and identify the cone a solver uses (exponential cone).</li><li>Expand $\\log(1+r^Tw)$ to second order and show that the log-optimal problem is approximately mean–variance with a specific risk aversion. Which \"variance\" appears, centred or uncentred?</li><li>Explain, as a convex-analysis statement, why the log objective forbids any portfolio with a scenario of total loss, while mean–variance happily accepts one.</li><li>Connect to fractional Kelly as practised in sizing, and to RL agents trained with log-wealth rewards: what does the convex structure guarantee there, and what does it not?</li></ol>",
      "whyItMatters": "Kelly sizing, mean–variance and log-utility RL are often discussed as rivals. Seen as convex programs they are close relatives with different tail treatment.",
      "hints": [
        "$\\log$ of an affine function is concave. A nonnegative sum of concave functions is concave.",
        "$\\log(1+z)\\approx z-z^2/2$ with $z=r^Tw$, and $\\mathbb E[(r^Tw)^2]=w^T(\\Sigma+\\mu\\mu^T)w$.",
        "What is $\\operatorname{dom}\\log$, and what does the implicit constraint $p_j^Tx\\gt0$ do?"
      ],
      "keyPoints": [
        "Concave objective over the simplex. In CVXPY: <code>cp.Maximize(pi @ cp.log(P @ x))</code> with <code>x &gt;= 0, sum(x) == 1</code>. Each log term is an exponential-cone constraint.",
        "Second order: $\\max\\ \\mu^Tw-\\tfrac12w^T(\\Sigma+\\mu\\mu^T)w$, i.e. mean–variance with $\\gamma\\approx1$ on the uncentred second moment. Fractional Kelly with fraction $f$ corresponds roughly to $\\gamma\\approx1/f$.",
        "The implicit domain constraint $p_j^Tx\\gt0$ for every scenario with $\\pi_j\\gt0$ makes ruin infeasible: the objective is $-\\infty$ there. Mean–variance has no such barrier, so a tiny-probability total-loss scenario barely moves the variance.",
        "The approximation is poor exactly where it matters: fat left tails and leverage. The exact convex program handles scenario tails at little extra cost.",
        "For RL, a concave per-step objective in the action does not make the dynamic problem convex. The guarantee is per-period (myopic optimality of Kelly with IID returns), not for the learned policy."
      ],
      "followUps": [
        "Add a drawdown-style constraint (probability of losing more than 20% at most 5%) to the Kelly problem. Is it convex? Compare with the risk-constrained Kelly literature.",
        "With scenario returns estimated from history, how does the log-optimal portfolio respond to removing the single worst month? Relate to the influence function of the optimizer."
      ],
      "source": {
        "label": "B&V exercise 4.60 (adapted): log-optimal investment strategy",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      }
    },
    {
      "id": "cvx-problems-q7",
      "type": "debate",
      "difficulty": 2,
      "prompt": "<p>DeMiguel, Garlappi and Uppal (2009) report that none of 14 optimized portfolio models consistently beats the $1/N$ rule out of sample. They estimate that sample-based mean–variance needs estimation windows of thousands of months to win. Kirby and Ostdiek (2012) answer that this result depends on the design: unconstrained targets produce extreme turnover, and simple volatility- and reward-to-risk-timing rules beat $1/N$ net of costs. Tu and Zhou (2011) show that combining $1/N$ with optimized rules can beat both.</p><ol><li>Write $1/N$ as the exact solution of a convex problem in at least two ways (as a minimum-norm problem, and as a mean–variance problem under specific $\\mu,\\Sigma$).</li><li>Using that, argue each side: is $1/N$ \"no optimization\", or \"optimization with an extreme prior and a strong regulariser\"?</li><li>Which convex-modelling choices (vol targeting instead of a fixed $\\gamma$, norm constraints, turnover limits, robust terms) address the DGU critique directly, and which do not touch its root cause (noise in $\\hat\\mu$)?</li></ol>",
      "whyItMatters": "This is the empirical debate behind every \"why not just equal-weight?\" question a PM will face. The convex-problem view makes it precise.",
      "hints": [
        "$\\min\\|w\\|_2^2$ s.t. $\\mathbf1^Tw=1$. Also: minimum variance when $\\Sigma=\\sigma^2I$, or tangency when $\\mu\\propto\\Sigma\\mathbf1$.",
        "DeMiguel et al. (2009, Management Science) link norm constraints to shrinkage and show that $1/N$ is a corner of the norm-constrained family.",
        "Separate estimation error in μ from that in Σ, and separate the effect of the objective from the effect of the turnover it produces."
      ],
      "keyPoints": [
        "$1/N=\\arg\\min\\{\\|w\\|_2^2:\\mathbf1^Tw=1\\}$. It is also the minimum-variance portfolio for $\\Sigma\\propto I$ (or any $\\Sigma$ with $\\Sigma\\mathbf1\\propto\\mathbf1$), and the tangency portfolio when $\\mu\\propto\\Sigma\\mathbf1$.",
        "Pro-DGU: the estimation error of $\\hat\\mu$ dominates (an $O(n/T)$ loss in certainty equivalent), and no amount of solver sophistication repairs bad inputs.",
        "Pro-optimization: constrained and timed rules with turnover control, together with combination rules, beat 1/N in published tests. 1/N is itself an optimizer with a degenerate model, so the real question is how much shrinkage to use.",
        "Norm constraints, minimum-variance (μ-free) objectives, vol targeting and turnover limits act on variance and costs. Only better or shrunk μ estimates (or robust terms calibrated to their error) attack the root cause."
      ],
      "followUps": [
        "Replicate the industry-portfolio rows of DGU Table 3 (Sharpe ratios) and add a norm-constrained minimum-variance rule. Where does it fall?",
        "Is 1/N robust optimal for some uncertainty set? Construct one."
      ],
      "source": {
        "label": "DeMiguel, Garlappi & Uppal (2009) vs Kirby & Ostdiek (2012); Tu & Zhou (2011)",
        "url": "https://doi.org/10.1093/rfs/hhm075",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Optimized portfolios do not reliably beat 1/N out of sample, because estimation error in the inputs swamps the gains from optimization.",
          "refs": [
            {
              "label": "DeMiguel, Garlappi & Uppal (2009) — Optimal versus naive diversification: how inefficient is the 1/N portfolio strategy?",
              "url": "https://doi.org/10.1093/rfs/hhm075"
            }
          ]
        },
        {
          "position": "Well-designed optimized or timed strategies with turnover control, or combinations of 1/N with optimized rules, do outperform 1/N, and the negative result reflects the design of the tests.",
          "refs": [
            {
              "label": "Kirby & Ostdiek (2012) — It's all in the timing: simple active portfolio strategies that outperform naïve diversification",
              "url": "https://doi.org/10.1017/S0022109012000117"
            },
            {
              "label": "Tu & Zhou (2011) — Markowitz meets Talmud: a combination of sophisticated and naive diversification strategies",
              "url": "https://doi.org/10.1016/j.jfineco.2010.08.013"
            },
            {
              "label": "DeMiguel, Garlappi, Nogales & Uppal (2009) — A generalized approach to portfolio optimization: improving performance by constraining portfolio norms",
              "url": "https://doi.org/10.1287/mnsc.1080.0986"
            }
          ]
        }
      ]
    },
    {
      "id": "cvx-problems-q8",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Three modelling primitives used in equity optimizers. Show that each is SOC-representable, or prove that it is not convex.</p><ol><li><strong>Market impact.</strong> A cost $\\sum_i c_i|x_i|^{3/2}$ on trades $x$ (square-root impact times trade size), with $c\\succeq0$. Represent $\\sum_ic_i|x_i|^{3/2}\\le q$ using only hyperbolic constraints $u^2\\le vw$, $v,w\\ge0$.</li><li><strong>Worst-case variance.</strong> $\\max\\{w^T\\Sigma w:\\ \\Sigma=\\hat\\Sigma+\\Delta,\\ \\Delta\\in\\mathbb S^n,\\ \\|\\Delta\\|_2\\le\\rho\\}\\le\\sigma^2$, with $\\hat\\Sigma\\succ0$. Find a closed form and an SOC representation, and compare with ridge shrinkage $\\hat\\Sigma+\\rho I$.</li><li><strong>Loss probability.</strong> Under Gaussian returns, $\\Pr(r^Tw\\le-\\ell)\\le\\beta$. Show that it is convex for $\\beta\\le1/2$, and give a one-asset counterexample to convexity for $\\beta\\gt1/2$.</li></ol>",
      "whyItMatters": "Impact costs, covariance-robust risk limits and parametric VaR are standard optimizer features. Knowing their cone representation decides whether the whole optimizer stays a fast SOCP.",
      "hints": [
        "For $y\\ge0$: $y^{3/2}\\le t$ iff there is $s\\ge0$ with $y^2\\le st$ and $s^2\\le y$. Then bound $|x_i|\\le y_i$.",
        "Over symmetric $\\Delta$ with $\\|\\Delta\\|_2\\le\\rho$, $\\max_\\Delta w^T\\Delta w=\\rho\\|w\\|_2^2$ (take $\\Delta=\\rho\\,ww^T/\\|w\\|^2$).",
        "The constraint becomes $-\\mu^Tw+\\Phi^{-1}(1-\\beta)\\,\\sigma(w)\\le\\ell$. What is the sign of the coefficient on $\\sigma(w)$ when $\\beta\\gt1/2$?"
      ],
      "keyPoints": [
        "Impact: introduce $y_i\\ge|x_i|$, $s_i\\ge0$, $t_i\\ge0$ with $y_i^2\\le s_it_i$, $s_i^2\\le y_i$ (that is, $s_i^2\\le y_i\\cdot1$), and $\\sum_ic_it_i\\le q$. Each hyperbolic constraint is an SOC by B&V exercise 4.26. Check both directions: $s_i\\le\\sqrt{y_i}$ gives $y_i^{3/2}\\le t_i$, and $s_i=\\sqrt{y_i}$ attains it.",
        "Worst-case variance: $w^T\\hat\\Sigma w+\\rho\\|w\\|_2^2=w^T(\\hat\\Sigma+\\rho I)w\\le\\sigma^2$, i.e. $\\left\\|\\begin{bmatrix}\\hat L^Tw\\\\ \\sqrt\\rho\\,w\\end{bmatrix}\\right\\|_2\\le\\sigma$. For a spectral-norm ball, worst-case risk is exactly ridge shrinkage, so ridge has a robust interpretation.",
        "Loss probability: for $\\beta\\le1/2$, $\\Phi^{-1}(1-\\beta)\\ge0$, so the constraint is convex function ≤ constant, an SOC (B&V Example 4.8).",
        "Counterexample for $\\beta\\gt1/2$: one asset with $\\mu=0$, $\\sigma=1$. The constraint reads $\\Phi^{-1}(1-\\beta)|w|\\le\\ell$ with a negative coefficient, i.e. $|w|\\ge\\ell/|\\Phi^{-1}(1-\\beta)|$, which is nonconvex (it excludes a neighbourhood of 0).",
        "With Frobenius-norm uncertainty, symmetric $\\Delta$ with $\\|\\Delta\\|_F\\le\\rho$ gives the same $\\rho\\|w\\|_2^2$. Elementwise (box) uncertainty gives a different, $\\ell_1$-type penalty $\\rho\\|w\\|_1^2$."
      ],
      "followUps": [
        "Generalise the impact cost to |x|^p for rational p > 1 and count how many SOCs you need. Compare with CVXPY's power atom and the power cone.",
        "Under elementwise covariance uncertainty |Δ_ij| ≤ ρ_ij, is the worst-case variance still SOC-representable, or do you need an SDP?"
      ],
      "source": {
        "label": "B&V exercises 4.26 and 4.28 (adapted), with B&V §4.4.2 Example 4.8",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      }
    }
  ],
  "projects": [
    {
      "id": "cvx-problems-r1",
      "title": "Replicate the industry-portfolio Sharpe ratios of DeMiguel, Garlappi & Uppal (2009), then add convex regularisers",
      "level": "replication",
      "hours": "10–16",
      "paper": {
        "label": "DeMiguel, Garlappi & Uppal (2009) — Optimal versus naive diversification: how inefficient is the 1/N portfolio strategy? (Review of Financial Studies 22(5))",
        "url": "https://doi.org/10.1093/rfs/hhm075"
      },
      "goal": "Reproduce, for the Ken French industry-portfolio dataset, the out-of-sample Sharpe ratios reported in the paper's Sharpe-ratio table for 1/N, sample mean–variance, minimum-variance and their short-sale-constrained versions, using a rolling estimation window. Then add three convex variants (norm-constrained minimum variance, vol-targeted mean–variance with a turnover cap, and robust mean–variance) and place them in the same table.",
      "data": "Ken French Data Library: 10 Industry Portfolios (monthly) plus the market and the risk-free rate from the F-F factors file. Use the sample period and estimation window stated in the paper (record them; the paper uses a 120-month rolling window as its main case). Data revisions in the library mean small differences are expected. Use public or personal data only, never employer data or code.",
      "steps": [
        "Read the paper's data section and the definitions of each strategy (including how the risk-free asset and the market are treated in the industry dataset). Record every choice in a config file.",
        "Implement the strategies as CVXPY problems: sample tangency or mean–variance, minimum variance, their short-sale-constrained (w ≥ 0) versions, and 1/N. Use closed forms where they exist and check that CVXPY matches them to 1e-8.",
        "Roll the estimation window, compute monthly out-of-sample excess returns, and compute Sharpe ratios. Apply the paper's significance test for differences from 1/N (Jobson–Korkie with the Memmel correction) or a bootstrap equivalent.",
        "Add three convex variants: (i) min variance with ‖w‖₂² ≤ δ/N, with δ chosen by the paper-style cross-validation of DeMiguel et al. (2009, Management Science); (ii) max μ̂ᵀw subject to a vol target and ‖w − w_prev‖₁ ≤ τ; (iii) robust mean–variance with ellipsoidal Ω = diag(σ̂²)/T.",
        "Report turnover for every strategy."
      ],
      "deliverables": [
        "Reproduction table next to the paper's values, with absolute differences.",
        "Extended table including the three convex variants, with Sharpe ratios, p-values versus 1/N, and turnover.",
        "Short write-up: which convex modelling choices close the gap to 1/N and why, in the language of the debate question cvx-problems-q7."
      ],
      "acceptance": [
        "Every CVXPY solution matches its closed form (where one exists) to within 1e-8 in the ℓ∞ norm.",
        "Reproduced Sharpe ratios for 1/N and minimum variance are within 0.02 (monthly units) of the paper's values, and any larger deviation is explained (sample period, data revisions).",
        "The ranking of 1/N against unconstrained sample mean–variance agrees with the paper.",
        "Each strategy's Sharpe-ratio difference versus 1/N is reported with a p-value from the stated test.",
        "Turnover is reported with the paper's definition for all strategies, including the three convex extensions."
      ],
      "extensions": [
        "Repeat on the 49-industry dataset and on a post-2005 sample. Does the conclusion survive?",
        "Add the Tu & Zhou (2011) combination rule and check whether it dominates the convex variants."
      ]
    }
  ],
  "problems": [
    {
      "id": "cvx-problems-x1",
      "title": "ℓ∞ and ℓ1 fits as LPs: worst-day versus average-day tracking",
      "points": 8,
      "difficulty": 1,
      "source": {
        "label": "B&V exercise 4.11 (a)–(b) (adapted)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      },
      "stem": "<p>You approximate a target return series $b\\in\\mathbb R^m$ by $Ax$ (a tracking portfolio $x\\in\\mathbb R^k$ with asset returns $A\\in\\mathbb R^{m\\times k}$). Two criteria: worst-day error $\\|Ax-b\\|_\\infty$ and total absolute error $\\|Ax-b\\|_1$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Write both problems as LPs. For each, state the number of extra variables and inequality constraints, and explain why the LP optimum gives the original optimum.",
          "hints": [
            "Epigraph trick: $|z_i|\\le t\\iff -t\\le z_i\\le t$."
          ],
          "solution": "<p><b>$\\ell_\\infty$:</b> $\\min_{x,t}\\ t$ s.t. $-t\\mathbf 1\\preceq Ax-b\\preceq t\\mathbf 1$. One extra variable, $2m$ inequalities. For fixed $x$ the smallest feasible $t$ is $\\max_i|(Ax-b)_i|$, so minimising over $(x,t)$ equals minimising $\\|Ax-b\\|_\\infty$ over $x$.</p><p><b>$\\ell_1$:</b> $\\min_{x,s}\\ \\mathbf 1^Ts$ s.t. $-s\\preceq Ax-b\\preceq s$. $m$ extra variables, $2m$ inequalities. For fixed $x$ the optimal $s_i=|(Ax-b)_i|$ (any larger $s_i$ only raises the objective), so the optimal values coincide and the $x$-parts of LP solutions are exactly the $\\ell_1$ minimisers.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\ell_\\infty$ LP with 1 extra variable and $2m$ inequalities"
            },
            {
              "pts": 1,
              "item": "$\\ell_1$ LP with $m$ extra variables and $2m$ inequalities"
            },
            {
              "pts": 1,
              "item": "Argument that partial minimisation over $t$ or $s$ recovers the norm"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Take $k=1$, $A=\\mathbf 1$ (fit a constant) and $b=(1,2,6)$. Solve both problems by hand: optimal $x$, optimal value, and the set of minimisers.",
          "hints": [
            "$\\ell_\\infty$: midrange. $\\ell_1$: median."
          ],
          "solution": "<p>$\\ell_\\infty$: minimise $\\max(|x-1|,|x-2|,|x-6|)=\\max(|x-1|,|x-6|)$, minimised where $x-1=6-x$: $x^\\star=3.5$, value $2.5$, unique.</p><p>$\\ell_1$: $f(x)=|x-1|+|x-2|+|x-6|$ has slope $-3,-1,+1,+3$ on the successive intervals, so the minimum is at the median $x^\\star=2$, value $1+0+4=5$, unique (an odd number of points).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\ell_\\infty$: $x=3.5$, value 2.5"
            },
            {
              "pts": 1,
              "item": "$\\ell_1$: $x=2$, value 5"
            },
            {
              "pts": 1,
              "item": "Justification (slopes / balancing) and uniqueness"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Interpret: which fit is pulled by the outlier day $b_3=6$, and how is that visible in the LP solution? Which criterion would you use to monitor a tracking portfolio and why?",
          "hints": [
            "At an LP vertex, how many residuals are zero in the $\\ell_1$ fit?"
          ],
          "solution": "<p>The $\\ell_\\infty$ fit is the midrange: it moves halfway toward the outlier ($3.5$ instead of $2$), because it only looks at the two extreme residuals, which are active (equal to $t$) at the optimum. The $\\ell_1$ fit is the median: some optimal solution (a vertex of the LP) makes at least $k$ residuals zero\n (here $x=2$ interpolates $b_2$), and the outlier only enters through the sign of its residual, not its size.</p><p>For monitoring, $\\ell_1$ (mean absolute tracking error) is robust to a single bad print or event day; $\\ell_\\infty$ is the right criterion only if the mandate is about worst-day deviation, and then data cleaning matters a lot because one outlier sets the answer.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Midrange pulled by the outlier vs median insensitive; vertex/zero-residual structure"
            },
            {
              "pts": 1,
              "item": "Sensible choice with the robustness reason"
            }
          ]
        }
      ],
      "takeaway": "Anything convex and piecewise linear is an LP after the epigraph trick; $\\ell_1$ fits are medians (robust), $\\ell_\\infty$ fits are midranges (set by the extremes)."
    },
    {
      "id": "cvx-problems-x2",
      "title": "Linear-fractional programming by homogenisation",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "B&V §4.3.2 (linear-fractional programming)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>A desk allocates capital $x_1,x_2\\ge0$ (in millions) to two strategies with expected P&amp;L $3x_1+4x_2$. Capital consumed is $1+x_1+2x_2$ (a fixed overhead of 1 plus margin; strategy 2 uses twice the margin). Limits: $x_1+x_2\\le4$, $x_1\\le3$. The desk maximises return on capital consumed:</p>$$\\max_x\\ \\frac{3x_1+4x_2}{x_1+2x_2+1}\\quad\\text{s.t.}\\quad x_1+x_2\\le4,\\ x_1\\le3,\\ x\\succeq0.$$",
      "parts": [
        {
          "label": "a",
          "points": 2,
          "prompt": "Show the objective is quasilinear (both quasiconvex and quasiconcave) on the feasible set. What does this imply about where an optimum can be found?",
          "hints": [
            "Write the superlevel set $\\{f\\ge\\gamma\\}$ using positivity of the denominator."
          ],
          "solution": "<p>The denominator is $\\ge1\\gt0$ on the feasible set. For any $\\gamma$, $f(x)\\ge\\gamma\\iff3x_1+4x_2-\\gamma(x_1+2x_2+1)\\ge0$, a halfspace; similarly $\\{f\\le\\gamma\\}$ is a halfspace. All super- and sublevel sets are convex, so $f$ is quasilinear. Consequently the level sets are lines, and a maximum over a polytope (if it exists) is attained at a vertex, as for an LP.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Level sets are halfspaces using denominator $\\gt0$"
            },
            {
              "pts": 1,
              "item": "Quasilinear, optimum at a vertex"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Apply the Charnes–Cooper change of variables $y=x/(x_1+2x_2+1)$, $z=1/(x_1+2x_2+1)$ to obtain an LP. Prove the two problems are equivalent here, paying attention to the case $z=0$.",
          "hints": [
            "Multiply each constraint by $z\\gt0$; the denominator becomes the normalisation $y_1+2y_2+z=1$.",
            "If $z=0$ were feasible, what would the constraints force on $y$?"
          ],
          "solution": "<p>Multiplying constraints by $z\\gt0$:</p>$$\\max_{y,z}\\ 3y_1+4y_2\\quad\\text{s.t.}\\quad y_1+y_2\\le4z,\\ \\ y_1\\le3z,\\ \\ y_1+2y_2+z=1,\\ \\ y\\succeq0,\\ z\\ge0.$$<p><b>Primal to LP:</b> any feasible $x$ maps to a feasible $(y,z)$ with $z\\gt0$ and the same objective value.</p><p><b>LP to primal:</b> if $(y,z)$ is feasible with $z\\gt0$, then $x=y/z$ is feasible (divide each constraint by $z$) and $f(y/z)=\\dfrac{3y_1+4y_2}{y_1+2y_2+z}=3y_1+4y_2$, using the normalisation $y_1+2y_2+z=1$.</p><p><b>$z=0$ is impossible:</b> then $y_1+y_2\\le0$ and $y\\succeq0$ force $y=0$, contradicting $y_1+2y_2+z=1$. (In general this is where boundedness of the original feasible set is used.) So optimal values and solutions correspond one-to-one.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Correct LP"
            },
            {
              "pts": 1,
              "item": "Feasible $x$ maps to feasible $(y,z)$ with equal objective"
            },
            {
              "pts": 1,
              "item": "Converse map $x=y/z$ for $z\\gt0$"
            },
            {
              "pts": 1,
              "item": "Rules out $z=0$ using the constraints"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Solve the LP (or the original problem via its vertices), recover $x^\\star$, and state the optimal ratio. Relate the transformation to the max-Sharpe reformulation used in portfolio construction.",
          "hints": [
            "Vertices of the original polytope: $(0,0),(3,0),(3,1),(0,4)$."
          ],
          "solution": "<p>Values at the vertices: $(0,0)$: 0; $(3,0)$: $9/4=2.25$; $(3,1)$: $13/6\\approx2.167$; $(0,4)$: $16/9\\approx1.78$. Optimum $x^\\star=(3,0)$, ratio $2.25$. In LP variables: $z^\\star=1/4$, $y^\\star=(3/4,0)$, objective $3\\cdot\\tfrac34=2.25$, and $y^\\star/z^\\star=(3,0)$.</p><p>Intuition: the marginal P&amp;L per unit of capital consumed is $3/1=3$ for strategy 1 and $4/2=2$ for strategy 2. Capital goes to strategy 1 up to its cap; at $(3,0)$ the ratio is already $2.25\\gt2$, so adding strategy 2 would lower it.</p><p>Max-Sharpe uses the same homogenisation: maximise $(\\mu-r_f\\mathbf 1)^Tw/\\sqrt{w^T\\Sigma w}$ by scaling $y=w\\cdot\\kappa$ so that the numerator is fixed to 1, then minimise $y^T\\Sigma y$; constraints are multiplied by the scale variable $t$, exactly as $z$ multiplies $b$ here.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Vertex values and $x^\\star=(3,0)$, ratio 2.25"
            },
            {
              "pts": 1,
              "item": "LP solution $(y,z)=((3/4,0),1/4)$ consistent"
            },
            {
              "pts": 1,
              "item": "Connection to max-Sharpe homogenisation"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Critique: drop the limits $x_1+x_2\\le4$ and $x_1\\le3$ (keep $x\\succeq0$). What is the supremum of the ratio, is it attained, and what does the LP return? What breaks in the equivalence?",
          "hints": [
            "Let $x_1\\to\\infty$."
          ],
          "solution": "<p>With only $x\\succeq0$: as $x_1\\to\\infty$ (with $x_2=0$), $f\\to3$; with $x_2\\to\\infty$, $f\\to2$; and $f\\lt3$ everywhere since $3x_1+4x_2\\lt3(x_1+2x_2+1)$ for $x\\succeq0$. So $\\sup f=3$, not attained.</p><p>The LP $\\max 3y_1+4y_2$ s.t. $y_1+2y_2+z=1$, $y,z\\succeq0$ has optimum $3$ at $y=(1,0)$, $z=0$. Since $z=0$, there is no $x=y/z$: the LP solution is a direction of recession (\"infinitely large position in strategy 1\") rather than a portfolio. The equivalence requires that $z\\gt0$ at the optimum, which holds when the original feasible set is bounded; otherwise the LP value equals the supremum but the optimiser must be interpreted as a limit. In practice this is a sign that a capacity or capital constraint is missing.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Supremum 3, not attained"
            },
            {
              "pts": 1,
              "item": "LP returns $z=0$, $y=(1,0)$"
            },
            {
              "pts": 1,
              "item": "Explains failure of the back-substitution and the role of boundedness / missing constraint"
            }
          ]
        }
      ],
      "takeaway": "A ratio of affine functions becomes an LP once you fix the denominator to 1 and scale every constraint; check $z\\gt0$, or the LP answer is a direction, not a portfolio."
    },
    {
      "id": "cvx-problems-x3",
      "title": "Loss-probability constraints: SOC when cautious, nonconvex when greedy",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "B&V Example 4.8 (portfolio optimization with loss risk constraints), §4.4.2",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Portfolio returns are $r^Tw$ with $r\\sim N(\\mu,\\Sigma)$, $\\Sigma=LL^T\\succ0$. A loss-probability constraint requires $\\Pr(r^Tw\\le-\\ell)\\le\\varepsilon$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show the constraint is equivalent to $\\mu^Tw+\\Phi^{-1}(\\varepsilon)\\|L^Tw\\|_2\\ge-\\ell$, and that it is a second-order cone constraint when $\\varepsilon\\le\\tfrac12$.",
          "hints": [
            "Standardise $r^Tw$; $\\Phi$ is increasing."
          ],
          "solution": "<p>$r^Tw\\sim N(\\mu^Tw,\\ \\|L^Tw\\|_2^2)$. For $w\\ne0$:</p>$$\\Pr(r^Tw\\le-\\ell)=\\Phi\\Big(\\frac{-\\ell-\\mu^Tw}{\\|L^Tw\\|_2}\\Big)\\le\\varepsilon\\iff\\frac{-\\ell-\\mu^Tw}{\\|L^Tw\\|_2}\\le\\Phi^{-1}(\\varepsilon)\\iff\\mu^Tw+\\Phi^{-1}(\\varepsilon)\\|L^Tw\\|_2\\ge-\\ell.$$<p>(At $w=0$ both sides reduce to $0\\ge-\\ell$.) If $\\varepsilon\\le\\tfrac12$ then $\\Phi^{-1}(\\varepsilon)=-\\kappa$ with $\\kappa\\ge0$, and the constraint is $\\kappa\\|L^Tw\\|_2\\le\\mu^Tw+\\ell$: a norm bounded by an affine function, i.e. an SOC constraint.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Distribution of $r^Tw$"
            },
            {
              "pts": 1,
              "item": "Inversion through $\\Phi^{-1}$ (monotone)"
            },
            {
              "pts": 1,
              "item": "Final inequality"
            },
            {
              "pts": 1,
              "item": "SOC form for $\\varepsilon\\le1/2$ (coefficient $\\le0$)"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "One risky asset with $\\mu=5\\%$, $\\sigma=20\\%$, plus cash at 0%; position $w\\in\\mathbb R$ (short allowed). With $\\ell=10\\%$ and $\\varepsilon=5\\%$, find the feasible set of $w$ and the maximum expected return.",
          "hints": [
            "$\\Phi^{-1}(0.05)\\approx-1.645$. Split into $w\\ge0$ and $w\\lt0$."
          ],
          "solution": "<p>Constraint: $0.05w-1.645\\cdot0.2|w|\\ge-0.1$, i.e. $0.05w-0.329|w|\\ge-0.1$.</p><p>$w\\ge0$: $0.279w\\le0.1\\Rightarrow w\\le0.358$. $w\\lt0$: $0.379w\\ge-0.1\\Rightarrow w\\ge-0.264$. Feasible set $[-0.264,\\ 0.358]$, an interval (convex, as predicted). Maximum expected return $0.05\\times0.358\\approx1.79\\%$, at $w=0.358$ where $\\Pr(\\text{loss}\\ge10\\%)=5\\%$ exactly.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Correct scalar inequality with $\\Phi^{-1}(0.05)$"
            },
            {
              "pts": 1,
              "item": "Interval $[-0.264,0.358]$"
            },
            {
              "pts": 1,
              "item": "Maximum expected return $\\approx1.79\\%$"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Now a \"greedy\" constraint: two zero-mean assets, $\\Sigma=0.04I$, and the requirement $\\Pr(r^Tw\\le0.02)\\le0.6$ (at least a 40% chance of beating +2%). Write it in the form of (a), show the feasible set is not convex with explicit points, and explain the shape.",
          "hints": [
            "Here $-\\ell=0.02$ and $\\Phi^{-1}(0.6)\\approx0.253\\gt0$."
          ],
          "solution": "<p>With $\\mu=0$, $L=0.2I$, $-\\ell=0.02$ and $\\Phi^{-1}(0.6)=0.253$: $0.253\\cdot0.2\\|w\\|_2\\ge0.02\\iff\\|w\\|_2\\ge0.395$. The feasible set is the complement of an open disc: $w=(0.5,0)$ and $(-0.5,0)$ are feasible (each has $\\Pr(r^Tw\\gt0.02)=0.42\\ge0.4$), but their midpoint $0$ is not (probability 0).</p><p>Shape: when $\\varepsilon\\gt\\tfrac12$ the coefficient of the norm is positive, so the constraint is a superlevel set of a convex function. With zero mean the only way to raise the chance of beating a positive target is to take more risk: the constraint rewards variance, which is a nonconvex requirement.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Constraint $\\|w\\|\\ge0.395$"
            },
            {
              "pts": 1,
              "item": "Explicit nonconvexity with two points and midpoint"
            },
            {
              "pts": 1,
              "item": "Explanation: positive coefficient, superlevel set, risk-seeking"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Critique: returns are fat-tailed. Using Cantelli's inequality $\\Pr(X\\le\\mathbb EX-k\\sigma_X)\\le1/(1+k^2)$, write a distribution-free version of the constraint in (b) (valid for any distribution with the given mean and variance), compute the new maximum $w$, and comment.",
          "hints": [
            "Choose $k$ with $1/(1+k^2)=\\varepsilon$."
          ],
          "solution": "<p>Choose $k=\\sqrt{(1-\\varepsilon)/\\varepsilon}=\\sqrt{19}\\approx4.359$. If $\\mu w-k\\sigma|w|\\ge-\\ell$, then $-\\ell\\le\\mathbb E-k\\,\\mathrm{sd}$ and Cantelli gives $\\Pr(rw\\le-\\ell)\\le1/(1+k^2)=5\\%$ for every distribution with these two moments. The constraint has the same SOC shape with $k$ in place of $1.645$.</p><p>For $w\\ge0$: $(4.359\\cdot0.2-0.05)w\\le0.1\\Rightarrow w\\le0.122$, about a third of the Gaussian answer $0.358$.</p><p>Comment: the Gaussian SOC constraint can badly understate tail risk when returns are skewed or fat-tailed; the moment-only bound is safe but very conservative. Middle grounds: a Student-$t$ quantile (still SOC, since the family is elliptical) or a scenario-based CVaR constraint (an LP), which uses the empirical tail.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$k=\\sqrt{19}$ and why the constraint is distribution-free"
            },
            {
              "pts": 1,
              "item": "New maximum $w\\approx0.122$"
            },
            {
              "pts": 1,
              "item": "Comment on Gaussian understatement and alternatives (t quantile, CVaR)"
            }
          ]
        }
      ],
      "takeaway": "A Gaussian loss-probability limit is an SOC with coefficient $\\Phi^{-1}(\\varepsilon)$: convex for cautious $\\varepsilon\\le\\tfrac12$, nonconvex for greedy targets; distribution-free versions keep the shape but change the multiplier."
    },
    {
      "id": "cvx-problems-x4",
      "title": "Risk parity as a convex problem in disguise",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Maillard, Roncalli & Teïletche (2010), The properties of equally weighted risk contribution portfolios, J. Portfolio Management 36(4); B&V §4.2.3",
        "url": "https://doi.org/10.3905/jpm.2010.36.4.060",
        "relation": "motivated by"
      },
      "stem": "<p>The risk contribution of asset $i$ is $\\mathrm{RC}_i(w)=w_i(\\Sigma w)_i$, so that $\\sum_i\\mathrm{RC}_i=w^T\\Sigma w$. An equal-risk-contribution (ERC) portfolio has all $\\mathrm{RC}_i$ equal. Solving \"$\\mathrm{RC}_i=\\mathrm{RC}_j$ for all $i,j$\" directly is a nonconvex system. Consider instead, for $c\\gt0$ and $\\Sigma\\succ0$,</p>$$\\min_{w\\succ0}\\ \\ \\phi(w)=\\tfrac12w^T\\Sigma w-c\\sum_{i=1}^n\\log w_i.$$",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that $\\phi$ is strictly convex, that a minimiser exists and is unique, and that its optimality condition makes all risk contributions equal to $c$. Why does normalising $w/\\mathbf 1^Tw$ give the long-only ERC portfolio?",
          "hints": [
            "Unconstrained optimality on an open domain: $\\nabla\\phi(w)=0$.",
            "Existence: what happens to $\\phi$ as some $w_i\\to0^+$ or $\\|w\\|\\to\\infty$?"
          ],
          "solution": "<p>$\\tfrac12w^T\\Sigma w$ is strictly convex ($\\Sigma\\succ0$) and $-\\log w_i$ is convex, so $\\phi$ is strictly convex on $\\mathbb R^n_{++}$. As $w_i\\to0^+$, $-c\\log w_i\\to+\\infty$; as $\\|w\\|\\to\\infty$, the quadratic term $\\ge\\tfrac12\\lambda_{\\min}\\|w\\|^2$ dominates the logarithms. So the sublevel sets are compact subsets of $\\mathbb R^n_{++}$ and a minimiser exists; strict convexity makes it unique.</p><p>The domain is open, so the minimiser satisfies $\\nabla\\phi(w)=\\Sigma w-c/w=0$ (elementwise), i.e.</p>$$w_i(\\Sigma w)_i=c\\quad\\text{for all }i.$$<p>Risk contributions are homogeneous of degree 2, so $\\tilde w=w/\\mathbf 1^Tw$ has $\\mathrm{RC}_i(\\tilde w)=c/(\\mathbf 1^Tw)^2$, still all equal, with $\\tilde w\\succ0$ and $\\mathbf 1^T\\tilde w=1$: the long-only ERC portfolio (unique, since any ERC $\\tilde w\\succ0$ scaled appropriately satisfies the stationarity condition).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Strict convexity"
            },
            {
              "pts": 1,
              "item": "Existence via barrier and coercivity; uniqueness"
            },
            {
              "pts": 1,
              "item": "Stationarity gives $w_i(\\Sigma w)_i=c$"
            },
            {
              "pts": 1,
              "item": "Normalisation preserves equality of RCs"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "For two assets with volatilities $\\sigma_1,\\sigma_2$ and correlation $\\rho$, derive the ERC weights. Evaluate for $\\sigma=(10\\%,20\\%)$, $\\rho=0.3$, and comment on the role of $\\rho$.",
          "hints": [
            "Write $\\mathrm{RC}_1=\\mathrm{RC}_2$; the cross terms are identical."
          ],
          "solution": "<p>$\\mathrm{RC}_1=\\sigma_1^2w_1^2+\\rho\\sigma_1\\sigma_2w_1w_2$ and $\\mathrm{RC}_2=\\sigma_2^2w_2^2+\\rho\\sigma_1\\sigma_2w_1w_2$. Equality gives $\\sigma_1^2w_1^2=\\sigma_2^2w_2^2$, and for $w\\succ0$, $\\sigma_1w_1=\\sigma_2w_2$:</p>$$w_i=\\frac{1/\\sigma_i}{1/\\sigma_1+1/\\sigma_2}.$$<p>For $\\sigma=(0.1,0.2)$: $w=(2/3,\\ 1/3)$, whatever $\\rho$ is (a numerical solve of the barrier problem with $\\rho=0.3$ gives $(0.6667,0.3333)$ with equal RCs). With two assets the correlation term is shared equally, so ERC is inverse-volatility; with three or more assets and unequal correlations ERC differs from inverse-volatility.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Cancels the common cross term"
            },
            {
              "pts": 1,
              "item": "Inverse-volatility formula"
            },
            {
              "pts": 1,
              "item": "Numbers $(2/3,1/3)$ and independence of $\\rho$ for $n=2$"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Explain in two or three sentences why the log-barrier problem is a convex reformulation of a nonconvex-looking problem, and connect it to the \"log coordinates\" idea of geometric programming.",
          "hints": [
            "Which constraint does the barrier encode, and in which variables is the problem natural?"
          ],
          "solution": "<p>ERC is a fixed-point condition, not an obvious optimisation problem; the barrier formulation is equivalent (via its KKT/stationarity condition) to minimising variance subject to $\\sum_i\\log w_i\\ge\\kappa$, a convex constraint that forces diversification, with $c$ the multiplier. As in GP, the structure appears through logarithms of positive variables: $\\sum\\log w_i$ is the log of the product $\\prod w_i$, a \"volume\" constraint, and positivity of $w$ is what makes the reformulation possible.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Equivalent constrained form (variance s.t. $\\sum\\log w_i\\ge\\kappa$) with $c$ as multiplier"
            },
            {
              "pts": 1,
              "item": "Link to log of a product of positive variables / positivity"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Critique: with long/short weights allowed, show that $w\\propto(1/\\sigma_1,\\ -1/\\sigma_2)$ also equalises the two risk contributions, and explain why the convex formulation cannot find such portfolios.",
          "hints": [
            "Compute $\\mathrm{RC}_i$ at $w=(1/\\sigma_1,-1/\\sigma_2)$."
          ],
          "solution": "<p>At $w=(1/\\sigma_1,-1/\\sigma_2)$: $(\\Sigma w)_1=\\sigma_1-\\rho\\sigma_1=\\sigma_1(1-\\rho)$, so $\\mathrm{RC}_1=1-\\rho$; $(\\Sigma w)_2=\\rho\\sigma_2-\\sigma_2$, so $\\mathrm{RC}_2=(-1/\\sigma_2)\\cdot\\sigma_2(\\rho-1)=1-\\rho$. Equal (with $\\rho=0.3$ both are $0.7$).</p><p>The barrier lives on $\\mathbb R^n_{++}$, so it selects the unique long-only solution. Once signs are free, the set of ERC portfolios has many components (one per sign pattern, up to $2^{n-1}$), the equal-RC set is not convex, and there is no single convex program that enumerates them; one solves one barrier problem per sign orthant (substituting $w_i=s_iv_i$, $v\\succ0$) or uses nonconvex methods.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Verifies equal RCs $1-\\rho$ for the long/short vector"
            },
            {
              "pts": 1,
              "item": "Explains that convexity holds only within a sign orthant; multiple solutions"
            }
          ]
        }
      ],
      "takeaway": "Long-only risk parity is the stationarity condition of a strictly convex barrier problem, so it exists, is unique and is easy to compute; with free signs that convexity is lost."
    },
    {
      "id": "cvx-problems-x5",
      "title": "Worst-case variance with incomplete correlation information",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "B&V §4.6.3 (bounding portfolio risk with incomplete covariance information)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Three stocks each have volatility 20%. The correlations $\\rho_{12}=\\rho_{23}=0.9$ are well estimated; $\\rho_{13}$ is unknown (the two names have little overlapping history). You hold the pair trade $w=(1,0,-1)$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Find the set of $\\rho_{13}$ for which the correlation matrix is PSD. Explain why it is an interval, and give it numerically.",
          "hints": [
            "All $2\\times2$ principal minors are fine; the binding condition is $\\det C\\ge0$."
          ],
          "solution": "<p>The set $\\{\\rho_{13}:\\ C(\\rho_{13})\\succeq0\\}$ is the preimage of the convex cone $\\mathbb S^3_+$ under an affine map of a scalar, so it is convex: an interval. The $2\\times2$ minors require $|\\rho_{13}|\\le1$. The determinant is</p>$$\\det C=1-\\rho_{12}^2-\\rho_{23}^2-\\rho_{13}^2+2\\rho_{12}\\rho_{23}\\rho_{13}\\ge0,$$<p>a concave quadratic in $\\rho_{13}$ with roots $\\rho_{12}\\rho_{23}\\pm\\sqrt{(1-\\rho_{12}^2)(1-\\rho_{23}^2)}=0.81\\pm0.19$. So</p>$$\\rho_{13}\\in[0.62,\\ 1.00].$$<p>(Check: the smallest eigenvalue of $C$ is $0$ at both endpoints and $0.066$ at $\\rho_{13}=0.8$.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Convexity argument (affine preimage of PSD cone), hence interval"
            },
            {
              "pts": 1,
              "item": "Determinant condition"
            },
            {
              "pts": 1,
              "item": "Roots $0.81\\pm0.19$"
            },
            {
              "pts": 1,
              "item": "Interval $[0.62,1]$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Compute the worst-case and best-case variance (and volatility) of $w=(1,0,-1)$ over all PSD-consistent $\\rho_{13}$. Compare with the worst case if you ignored PSD and only used $|\\rho_{13}|\\le1$.",
          "hints": [
            "$w^T\\Sigma w=\\sigma^2(2-2\\rho_{13})$."
          ],
          "solution": "<p>$w^T\\Sigma w=0.04\\,(2-2\\rho_{13})$, decreasing in $\\rho_{13}$. Worst case at $\\rho_{13}=0.62$: $0.04\\times0.76=0.0304$, volatility $17.4\\%$. Best case at $\\rho_{13}=1$: variance $0$. Ignoring PSD, the worst case is $\\rho_{13}=-1$: variance $0.16$, volatility $40\\%$. The PSD cone alone cuts the worst-case volatility from 40% to 17.4%: two strong correlations through stock 2 force $\\rho_{13}$ to be high.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Variance formula in $\\rho_{13}$"
            },
            {
              "pts": 1,
              "item": "Worst case 0.0304 (17.4% vol), best case 0"
            },
            {
              "pts": 1,
              "item": "Comparison with 40% vol without PSD"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Write the general problem \"worst-case variance of a fixed $w$ given some known entries of $\\Sigma$\" as an SDP. What is the decision variable, and why is the worst-case variance a convex function of $w$?",
          "hints": [
            "The objective $w^T\\Sigma w=\\operatorname{tr}(\\Sigma ww^T)$ is linear in $\\Sigma$."
          ],
          "solution": "<p>$$\\max_{\\Sigma}\\ \\operatorname{tr}(ww^T\\Sigma)\\quad\\text{s.t.}\\quad\\Sigma\\succeq0,\\ \\ \\Sigma_{ij}=s_{ij}\\ \\ ((i,j)\\in\\mathcal K),\\ \\ (\\text{optionally } L_{ij}\\le\\Sigma_{ij}\\le U_{ij}).$$</p><p>The variable is the covariance matrix $\\Sigma$, not $w$; objective and constraints are linear plus an LMI, so it is an SDP. As a function of $w$, the value is $\\sup_{\\Sigma\\in\\mathcal U}w^T\\Sigma w$, a supremum of convex quadratics, hence convex: one can minimise worst-case risk over $w$ as a robust problem (by dualising the inner SDP).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "SDP with variable $\\Sigma$, linear objective, PSD and equality constraints"
            },
            {
              "pts": 1,
              "item": "Convexity in $w$ as a supremum of convex functions"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Critique: show the worst-case correlation matrix (at $\\rho_{13}=0.62$) is singular and find the portfolio it calls riskless. What goes wrong if this matrix is fed to an optimiser as a point estimate?",
          "hints": [
            "Look for a null vector of the form $(1,a,1)$."
          ],
          "solution": "<p>At $\\rho_{13}=0.62$, $\\det C=0$. Try $v=(1,a,1)$: first row $1+0.9a+0.62=0\\Rightarrow a=-1.8$; second row $0.9-1.8+0.9=0$; third row symmetric. So $v=(1,-1.8,1)$ has zero predicted variance.</p><p>The worst case for one portfolio is a boundary point of the PSD cone, so it is degenerate for others: an optimiser using it would treat $(1,-1.8,1)$ as riskless and lever it. Worst-case matrices are for bounding the risk of a given book, not for estimating the covariance used to build one.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Null vector $(1,-1.8,1)$"
            },
            {
              "pts": 1,
              "item": "Explains degenerate boundary point and the leverage danger"
            }
          ]
        }
      ],
      "takeaway": "Partial covariance information plus the PSD cone pins down unknown correlations to an interval; worst-case risk is an SDP in $\\Sigma$, and its solution sits on the boundary of the cone."
    },
    {
      "id": "cvx-problems-x6",
      "title": "First-order optimality on the simplex: long-only minimum variance",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "B&V §4.2.3 (optimality criterion for differentiable objectives)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Let $f$ be convex and differentiable and $\\Delta=\\{w\\in\\mathbb R^n:\\ w\\succeq0,\\ \\mathbf 1^Tw=1\\}$. Three stocks have volatilities $\\sigma=(15\\%,20\\%,25\\%)$ and correlations $\\rho_{12}=0.2$, $\\rho_{13}=0.8$, $\\rho_{23}=0.3$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Starting from the criterion $\\nabla f(w)^T(y-w)\\ge0$ for all $y\\in\\Delta$, prove: $w\\in\\Delta$ is optimal iff there is a scalar $\\nu$ with $\\nabla_if(w)=\\nu$ for every $i$ with $w_i\\gt0$ and $\\nabla_if(w)\\ge\\nu$ for every $i$ with $w_i=0$.",
          "hints": [
            "$\\min_{y\\in\\Delta}g^Ty=\\min_jg_j$."
          ],
          "solution": "<p>Let $g=\\nabla f(w)$. The criterion says $g^Tw\\le g^Ty$ for all $y\\in\\Delta$, i.e. $g^Tw=\\min_{y\\in\\Delta}g^Ty=\\min_jg_j=:\\nu$ (minimise a linear function over the simplex by putting all weight on a smallest coordinate).</p><p>Since $g^Tw=\\sum_iw_ig_i$ is a weighted average of the $g_i$ with weights $w_i\\ge0$ summing to 1, it equals $\\min_jg_j$ iff every $i$ with $w_i\\gt0$ has $g_i=\\nu$. The remaining coordinates satisfy $g_i\\ge\\nu$ by definition of the minimum. Conversely, if the stated conditions hold, $g^Tw=\\nu=\\min_jg_j\\le g^Ty$ for all $y\\in\\Delta$, so $w$ is optimal by the criterion (sufficient for convex $f$).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Reduces to $g^Tw=\\min_j g_j$"
            },
            {
              "pts": 1,
              "item": "Weighted-average argument for the support"
            },
            {
              "pts": 1,
              "item": "Inequality for zero weights"
            },
            {
              "pts": 1,
              "item": "Converse / sufficiency for convex $f$"
            }
          ]
        },
        {
          "label": "b",
          "points": 2,
          "prompt": "Apply this to $f(w)=w^T\\Sigma w$ and interpret the condition in terms of marginal risk. What is $\\nu$?",
          "hints": [
            "$\\sum_iw_i(\\Sigma w)_i=w^T\\Sigma w$."
          ],
          "solution": "<p>$\\nabla f=2\\Sigma w$. The condition: $(\\Sigma w)_i$ is equal across held names and at least as large for excluded names. Since $\\sum_iw_i(\\Sigma w)_i=w^T\\Sigma w$, the common value is the portfolio variance: $(\\Sigma w)_i=w^T\\Sigma w$ on the support, so $\\nu=2w^T\\Sigma w$. Interpretation: every held name has the same marginal contribution to risk (the covariance of the asset with the portfolio equals the portfolio variance, i.e. beta to the portfolio is 1); a name is excluded when its covariance with the portfolio exceeds the portfolio variance, so adding a little of it would raise risk.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Equal $(\\Sigma w)_i$ on support, larger off support"
            },
            {
              "pts": 1,
              "item": "Common value equals the portfolio variance; beta-to-portfolio interpretation"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "For the three stocks, guess that stock 3 is excluded, solve the two-asset problem for stocks 1 and 2, and verify optimality on the full simplex. Report $w^\\star$, the portfolio variance and $(\\Sigma w^\\star)_3$. Compare with the unconstrained (shorting allowed) GMV portfolio.",
          "hints": [
            "$\\Sigma_{11}=0.0225$, $\\Sigma_{22}=0.04$, $\\Sigma_{12}=0.006$, $\\Sigma_{13}=0.03$, $\\Sigma_{23}=0.015$.",
            "Two-asset GMV: $w_1=(\\Sigma_{22}-\\Sigma_{12})/(\\Sigma_{11}+\\Sigma_{22}-2\\Sigma_{12})$."
          ],
          "solution": "<p>$\\Sigma_{11}=0.0225$, $\\Sigma_{22}=0.04$, $\\Sigma_{33}=0.0625$, $\\Sigma_{12}=0.2\\cdot0.15\\cdot0.2=0.006$, $\\Sigma_{13}=0.8\\cdot0.15\\cdot0.25=0.03$, $\\Sigma_{23}=0.3\\cdot0.2\\cdot0.25=0.015$.</p><p>Two-asset GMV: $w_1=\\dfrac{0.04-0.006}{0.0225+0.04-0.012}=\\dfrac{0.034}{0.0505}=0.6733$, $w_2=0.3267$, $w_3=0$. Portfolio variance $0.6733^2(0.0225)+0.3267^2(0.04)+2(0.6733)(0.3267)(0.006)=0.01711$ (vol 13.1%).</p><p>Check: $(\\Sigma w)_1=0.0225(0.6733)+0.006(0.3267)=0.01711$, $(\\Sigma w)_2=0.006(0.6733)+0.04(0.3267)=0.01711$: equal to the variance. $(\\Sigma w)_3=0.03(0.6733)+0.015(0.3267)=0.02510\\gt0.01711$: the condition for the excluded name holds, so</p>$$w^\\star=(0.673,\\ 0.327,\\ 0),\\qquad w^{\\star T}\\Sigma w^\\star=0.01711.$$<p>The multiplier of $w_3\\ge0$ is $2(0.02510-0.01711)=0.0160$. Unconstrained GMV ($\\Sigma^{-1}\\mathbf 1$ normalised) is $(0.984,\\ 0.336,\\ -0.320)$ with variance $0.01455$: it shorts stock 3 as a hedge for stock 1 (correlation 0.8), reducing variance by about 15% in-sample.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Covariance entries and two-asset solution"
            },
            {
              "pts": 1,
              "item": "Portfolio variance 0.01711"
            },
            {
              "pts": 1,
              "item": "Verification: equal marginal risk on support, $(\\Sigma w)_3=0.0251$ larger"
            },
            {
              "pts": 1,
              "item": "Unconstrained GMV with the short in stock 3"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Holding the other inputs fixed, find the threshold $\\rho_{13}^\\ast$ below which stock 3 enters the long-only portfolio. Then critique: what does this threshold behaviour imply about the stability of long-only optimal weights when correlations are estimated with error?",
          "hints": [
            "Stock 3 enters when $(\\Sigma w)_3$ falls to the portfolio variance at the current two-asset solution."
          ],
          "solution": "<p>The two-asset solution does not depend on $\\rho_{13}$, so stock 3 stays out as long as $\\Sigma_{13}w_1+\\Sigma_{23}w_2\\ge0.01711$, i.e. $\\Sigma_{13}\\ge(0.01711-0.015\\cdot0.3267)/0.6733=0.01813$, i.e.</p>$$\\rho_{13}\\ge\\rho_{13}^\\ast=0.01813/(0.15\\cdot0.25)\\approx0.484.$$<p>(Numerically, at $\\rho_{13}=0.49$ the optimum still has $w_3=0$; at $0.48$ it has $w_3\\approx0.002$.)</p><p>Critique: the support of the solution changes at a threshold of an estimated parameter. Near the threshold, weights move continuously but the set of held names flips; far from it, the solution is insensitive to $\\rho_{13}$ altogether (a flat region: the constraint \"absorbs\" estimation error). So long-only solutions are piecewise smooth in the inputs: stable within an active set, with kinks where names enter or leave. Turnover from re-estimation concentrates in names near their thresholds; reporting the multipliers of $w_i\\ge0$ shows how close each excluded name is to entering.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Threshold condition derived from the excluded-name inequality"
            },
            {
              "pts": 1,
              "item": "$\\rho_{13}^\\ast\\approx0.484$"
            },
            {
              "pts": 1,
              "item": "Critique: active-set changes, piecewise behaviour, turnover near thresholds / use of multipliers"
            }
          ]
        }
      ],
      "takeaway": "On the simplex, optimality means equal marginal cost on the support and higher marginal cost off it; for minimum variance that is \"every held name has beta 1 to the portfolio\", and names enter or leave at sharp thresholds."
    }
  ]
}
);
