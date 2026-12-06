LAB.extend("cvx-duality", {
  "questions": [
    {
      "id": "cvx-duality-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Consider the factor-neutral mean–variance problem</p>$$\\max_w\\ \\mu^Tw-\\tfrac\\gamma2w^T\\Sigma w\\quad\\text{s.t.}\\quad C^Tw=d,\\qquad C=[\\mathbf 1\\ \\ B]\\in\\mathbb R^{n\\times(k+1)},$$<p>with $\\Sigma\\succ0$, $B$ the factor loadings, and $d=(1,0,\\dots,0)$ (fully invested) or $d=0$ (dollar neutral).</p><ol><li>Write the KKT conditions and solve them for $w^\\star$ and the multiplier $\\theta^\\star$.</li><li>For $d=0$, show that $\\theta^\\star$ is the generalized least-squares regression coefficient of $\\mu$ on $C$ with weight matrix $\\Sigma^{-1}$, and that $w^\\star$ is the unconstrained solution applied to the GLS residual alpha.</li><li>Interpret $\\theta^\\star_j$ as a shadow price. If the mandate allowed a small exposure $\\delta$ to factor $j$, how much objective would you gain to first order, and what happens to second order?</li><li>Derive $\\partial w^\\star/\\partial\\mu$ and show it is $\\Sigma^{-1/2}$ times a projection times $\\Sigma^{-1/2}$, scaled by $1/\\gamma$. Which alpha errors are amplified most, and which are annihilated?</li></ol>",
      "whyItMatters": "This is the closed form behind every factor-neutral book. It shows that neutrality constraints \"orthogonalise alpha\" in a Σ⁻¹ metric, prices each neutrality constraint, and explains why alpha noise in low-risk directions is so damaging.",
      "hints": [
        "Stationarity: $\\mu-\\gamma\\Sigma w-C\\theta=0$. Substitute $w$ into $C^Tw=d$.",
        "GLS of $\\mu$ on $C$ with weight $\\Sigma^{-1}$ minimises $(\\mu-C\\theta)^T\\Sigma^{-1}(\\mu-C\\theta)$.",
        "Differentiate $w^\\star(\\mu)$ with $\\theta^\\star(\\mu)$ substituted, and write $P=\\Sigma^{-1/2}C(C^T\\Sigma^{-1}C)^{-1}C^T\\Sigma^{-1/2}$."
      ],
      "keyPoints": [
        "$w^\\star=\\tfrac1\\gamma\\Sigma^{-1}(\\mu-C\\theta^\\star)$ and $\\theta^\\star=(C^T\\Sigma^{-1}C)^{-1}(C^T\\Sigma^{-1}\\mu-\\gamma d)$. KKT is a linear system because there are no inequalities.",
        "For $d=0$, $\\theta^\\star$ is exactly the GLS coefficient and $\\mu-C\\theta^\\star$ is the GLS residual, so the portfolio sees only the part of alpha that is not explained by the budget and factor directions in the $\\Sigma^{-1}$ metric.",
        "By the envelope theorem $\\partial p^\\star/\\partial d=\\theta^\\star$, so allowing exposure $\\delta$ to factor $j$ gains $\\theta^\\star_j\\delta$ to first order. The second-order term is $-\\tfrac\\gamma2\\delta^2[(C^T\\Sigma^{-1}C)^{-1}]_{jj}$, since $p^\\star$ is concave quadratic in $d$.",
        "$\\partial w^\\star/\\partial\\mu=\\tfrac1\\gamma\\Sigma^{-1/2}(I-P)\\Sigma^{-1/2}$. Errors in the span of $C$ are annihilated, and errors along low-variance eigen-directions of $\\Sigma$ are amplified by up to $1/(\\gamma\\lambda_{\\min})$.",
        "For $d=(1,0,\\dots)$ the budget multiplier picks up the extra term $-\\gamma(C^T\\Sigma^{-1}C)^{-1}d$: the alpha-free minimum-variance component of the solution."
      ],
      "followUps": [
        "Add the long-only constraint. Show that on a fixed active set the same formulas hold with C augmented by the active bound normals, and discuss what happens to the sensitivity at the moment an asset enters the support.",
        "Relate θ* to the \"factor-mimicking\" portfolio returns that a risk model attributes to each factor."
      ],
      "source": {
        "label": "B&V exercise 5.27 (adapted): equality-constrained least squares, KKT and dual solution; B&V §5.5.3 and §5.6.3",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      }
    },
    {
      "id": "cvx-duality-q2",
      "type": "derive",
      "difficulty": 2,
      "prompt": "<p>Your risk committee imposes \"no more than 40% of gross exposure in any 10 names\" on a 500-stock long–short book.</p><ol><li>Show that $f(x)=\\sum_{i=1}^rx_{[i]}$ equals the optimal value of an LP in a variable $y$ with $0\\preceq y\\preceq\\mathbf1$, $\\mathbf1^Ty=r$. Derive its dual and conclude that $f(x)\\le c$ iff there exist $t,u$ with $rt+\\mathbf1^Tu\\le c$, $t\\mathbf1+u\\succeq x$, $u\\succeq0$.</li><li>Apply it to absolute weights to write the committee's rule with $O(n)$ variables and constraints. Count both representations.</li><li>Interpret the optimal $t$ and $u$ and the primal $y$. What is $t$ at the optimum, and when is $y$ fractional?</li><li>Show that the same LP, applied to equally weighted scenario losses, is the CVaR representation of Rockafellar and Uryasev, with $t$ playing the role of VaR.</li></ol>",
      "whyItMatters": "Concentration limits and CVaR constraints enter production optimizers through exactly this duality trick. Without it they would need combinatorially many constraints or scenario enumeration.",
      "hints": [
        "For (1): the LP picks a fractional subset of size $r$, and its vertices are 0/1 vectors.",
        "Lagrangian with multiplier $t$ on $\\mathbf1^Ty=r$ and $u\\succeq0$ on $y\\preceq\\mathbf1$. The bound $y\\succeq0$ can stay implicit.",
        "Use $v\\succeq|w|$ elementwise. $f$ is nondecreasing, so $f(v)\\le c$ with $v\\succeq|w|$ is equivalent to $f(|w|)\\le c$."
      ],
      "keyPoints": [
        "Dual: $\\min rt+\\mathbf1^Tu$ s.t. $t\\mathbf1+u\\succeq x$, $u\\succeq0$. LP strong duality gives equality with $f(x)$, so the constraint has an \"exists\" representation with $2n+1$ linear inequalities instead of $\\binom{n}{r}$.",
        "For gross exposure $G$: $-v\\preceq w\\preceq v$, $rt+\\mathbf1^Tu\\le0.4\\,G$, $t\\mathbf1+u\\succeq v$, $u\\succeq0$, giving $3n+1$ variables and about $4n$ inequalities against $\\binom{500}{10}\\approx2.5\\times10^{20}$. Writing the right-hand side as $0.4\\|w\\|_1$ with gross free would be convex ≤ convex, i.e. nonconvex, so fix or cap gross and state the rule against that number.",
        "At the optimum $t$ can be any value between $x_{[r+1]}$ and $x_{[r]}$, and $u_i=(x_i-t)_+$. The primal $y$ is the indicator of the top $r$ entries, and it is fractional only when there are ties at the threshold. $y$ is the dual of the constraint $t\\mathbf1+u\\succeq x$.",
        "With $N$ equally likely losses $\\ell_j$ and $k=(1-\\beta)N$, $\\mathrm{CVaR}_\\beta=\\tfrac1k\\sum_{j=1}^k\\ell_{[j]}=\\min_t\\ t+\\tfrac1{k}\\sum_j(\\ell_j-t)_+$, which is the same LP. $t^\\star$ is a VaR.",
        "The B&V exercise 5.19(c) diversification QP is the long-only special case."
      ],
      "followUps": [
        "Write the dual variable of the concentration constraint as a shadow price. How would you report the alpha cost of the 40% rule?",
        "Extend to \"no more than 25% of gross in any single GICS industry plus its 3 largest names\", and check that the representation stays polynomial."
      ],
      "source": {
        "label": "B&V exercise 5.19 (adapted): the sum of the r largest elements of a vector",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      }
    },
    {
      "id": "cvx-duality-q3",
      "type": "counterexample",
      "difficulty": 3,
      "prompt": "<p>Shadow prices are only as good as the constraint qualification behind them. Build the failures explicitly.</p><ol><li><strong>Zero risk budget.</strong> $\\min_w -\\alpha^Tw$ s.t. $w^T\\Sigma w\\le u$, with $\\Sigma\\succ0$ and $\\alpha\\ne0$. Compute $p^\\star(u)$ and the dual at $u=0$. Is there a duality gap? Is the dual optimum attained? What happens to the global sensitivity inequality?</li><li><strong>A genuine gap.</strong> B&amp;V's example $\\min e^{-x}$ s.t. $x^2/y\\le0$ on $\\{y\\gt0\\}$. Compute $p^\\star$, $d^\\star$ and $p^\\star(u)$ for $u\\gt0$. Explain the gap through the shape of $p^\\star(u)$ near 0.</li><li>List three portfolio constraints that commonly break Slater in practice. For each, say what a solver will typically report and how to restate the constraint so the duals become meaningful.</li></ol>",
      "whyItMatters": "Desks do set limits at zero (zero tracking error to a model portfolio, zero turnover on frozen names, equal lower and upper bounds). Those are exactly the cases where reported duals are meaningless or huge.",
      "hints": [
        "For (1): $\\max_w\\alpha^Tw$ s.t. $\\|\\Sigma^{1/2}w\\|\\le\\sqrt u$ gives $\\sqrt u\\,\\mathrm{IR}$. The dual function is $g(\\lambda)=-\\alpha^T\\Sigma^{-1}\\alpha/(4\\lambda)$.",
        "For (2): the only feasible points of the unperturbed problem have $x=0$. With $u\\gt0$, let $x\\to\\infty$ and $y=x^2/u$.",
        "Strong duality with attainment would give $p^\\star(u)\\ge p^\\star(0)-\\lambda^\\star u$. Check whether any finite $\\lambda^\\star$ can satisfy that near $u=0$."
      ],
      "keyPoints": [
        "(1) $p^\\star(u)=-\\sqrt u\\,\\mathrm{IR}$. At $u=0$: $\\sup_{\\lambda\\gt0}g(\\lambda)=0=p^\\star(0)$, so there is no gap, but the supremum is not attained ($\\lambda\\to\\infty$). $p^\\star$ has infinite slope at 0, so no finite multiplier satisfies the global inequality: the shadow price of the first unit of risk is infinite.",
        "(2) $p^\\star=1$ (since $x=0$ is forced), $g(\\lambda)=0$ for all $\\lambda\\ge0$, so $d^\\star=0$ and the gap is 1. $p^\\star(u)=0$ (an infimum, not attained) for every $u\\gt0$, so $p^\\star$ jumps at 0: it is not lower semicontinuous, which is how a gap shows up in the perturbation picture.",
        "Slater fails in both: there is no strictly feasible point.",
        "Practical failures: a tracking-error limit of 0 (restate as an equality $w=w_b$ on the affected names); equal lower and upper bounds (restate as a fixed variable and remove it); a turnover cap of 0 on frozen names (substitute the fixed positions). Solvers report huge duals, \"inaccurate\" status, or duals that change wildly with tolerance.",
        "After restating, report the price of a small positive relaxation (finite differences at u = ε) instead of the dual at the degenerate point."
      ],
      "followUps": [
        "Show that if $\\Sigma$ is singular and $\\alpha$ lies outside its range, problem (1) is unbounded for every $u\\gt0$. Interpret this as \"riskless alpha\" from a rank-deficient risk model.",
        "For the Boolean relaxation of a cardinality-constrained portfolio, show the Lagrangian and LP relaxation bounds coincide (B&V exercise 5.13) and estimate the gap on a small example."
      ],
      "source": {
        "label": "B&V exercise 5.21 (adapted): a convex problem in which strong duality fails; B&V §5.6.2",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      }
    },
    {
      "id": "cvx-duality-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>Compare (A) $\\max\\alpha^Tw-\\tfrac\\gamma2w^T\\Sigma w$ with (B) $\\max\\alpha^Tw$ s.t. $w^T\\Sigma w\\le\\sigma^2$, with no other constraints and $\\Sigma\\succ0$. Predict, then verify:</p><ol><li>The multiplier $\\lambda^\\star$ of (B) as a function of $\\sigma$ and $\\alpha$, and the value of $\\gamma$ for which (A) and (B) give the same portfolio.</li><li>What happens to $\\lambda^\\star$ and to the portfolio of (A) and of (B) if the alpha model's scale doubles (e.g. a recalibrated IC)?</li><li>The multiplier if (B) is written as $\\|L^Tw\\|_2\\le\\sigma$ instead.</li><li>After adding long-only and position caps (so that $w=0$ is still feasible): is $p^\\star(\\sigma)$ still linear in $\\sigma$? Concave? What does that say about the marginal versus the average alpha per unit of risk?</li></ol>",
      "whyItMatters": "Choosing between risk aversion and a risk budget, and interpreting the risk multiplier, is a daily PM decision. The predictions tell you which parametrization is stable when the alpha model changes scale.",
      "hints": [
        "KKT of (B): $\\alpha=2\\lambda\\Sigma w$ with the constraint active.",
        "$p^\\star(\\sigma)$ for (B) is $\\sigma\\sqrt{\\alpha^T\\Sigma^{-1}\\alpha}$.",
        "Is $\\{(w,\\sigma):\\|L^Tw\\|_2\\le\\sigma\\}$ jointly convex? What does that imply for a maximisation's optimal value as a function of $\\sigma$?"
      ],
      "keyPoints": [
        "$w_B=\\sigma\\Sigma^{-1}\\alpha/\\mathrm{IR}$ and $\\lambda^\\star=\\mathrm{IR}/(2\\sigma)$ with $\\mathrm{IR}=\\sqrt{\\alpha^T\\Sigma^{-1}\\alpha}$. (A) matches (B) for $\\gamma=2\\lambda^\\star=\\mathrm{IR}/\\sigma$.",
        "Doubling $\\alpha$ doubles $\\lambda^\\star$ and leaves $w_B$ unchanged (risk budget fixed), but doubles $w_A$ and quadruples its variance. A risk budget is invariant to alpha scale, and risk aversion is not.",
        "With $\\|L^Tw\\|\\le\\sigma$ the multiplier is $\\mathrm{IR}$ itself, i.e. $2\\sigma\\lambda^\\star$: the same economics in different units.",
        "With extra constraints $p^\\star(\\sigma)$ is concave in $\\sigma$ (the perturbation function of a convex problem). The marginal alpha per unit of risk (the multiplier) is at most the average $p^\\star(\\sigma)/\\sigma$, and it falls as the budget grows and other constraints start to bind."
      ],
      "followUps": [
        "Show that in (B) with long-only, the multiplier is piecewise smooth in σ with breakpoints where names enter or leave. Predict the sign of the jump in its derivative.",
        "If you target realised rather than ex-ante risk, what extra term enters the shadow price?"
      ],
      "source": {
        "label": "B&V §5.6.3 (local sensitivity) and §5.5.3 (KKT)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "cvx-duality-q5",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>Jagannathan and Ma (2003) explain why long-only minimum-variance portfolios built from a sample covariance often have <em>lower</em> out-of-sample risk than unconstrained ones, even though the constraint is \"wrong\" when the population optimum has short positions.</p><ol><li>From the KKT conditions of $\\min\\tfrac12w^T\\Sigma w$ s.t. $\\mathbf1^Tw=1$, $w\\succeq0$, show that the solution is the unconstrained minimum-variance portfolio for $\\tilde\\Sigma=\\Sigma-(\\lambda\\mathbf1^T+\\mathbf1\\lambda^T)$, where $\\lambda$ are the multipliers of $w\\succeq0$. Extend to upper bounds $w\\preceq\\bar w$.</li><li>Explain why the adjustment acts as covariance shrinkage, and which stocks it shrinks.</li><li>Connect to the norm-constrained portfolios of DeMiguel et al. (2009) and to ridge and lasso in ML: in each case, which KKT multiplier plays the role of the regularisation strength?</li><li>Connect to the Finance-ML module on portfolio construction (fml-portfolio-ml): how does hierarchical risk parity's robustness compare with \"constraints as shrinkage\"?</li></ol>",
      "whyItMatters": "It turns the folklore that \"constraints help\" into a precise statement about implied inputs. It also gives you a way to read off the covariance your position limits are implicitly using.",
      "hints": [
        "Stationarity: $\\Sigma w=\\nu\\mathbf1+\\lambda$. Use $\\lambda^Tw=0$ and $\\mathbf1^Tw=1$ to compute $\\tilde\\Sigma w$.",
        "$\\lambda_i\\gt0$ only for assets at the bound. In the sample, which assets would want short positions?",
        "For $\\|w\\|_2^2\\le\\delta$ the KKT stationarity has $(\\Sigma+\\eta I)w$. For $\\|w\\|_1\\le c$ it has a subgradient term."
      ],
      "keyPoints": [
        "$\\tilde\\Sigma w=\\Sigma w-\\lambda(\\mathbf1^Tw)-\\mathbf1(\\lambda^Tw)=\\nu\\mathbf1$, so $w$ satisfies the unconstrained minimum-variance optimality conditions under $\\tilde\\Sigma$. Upper bounds with multipliers $\\delta$ add $+(\\delta\\mathbf1^T+\\mathbf1\\delta^T)$.",
        "Assets that the sample says are great hedges (they want negative weights) usually have overestimated covariances with the rest. The constraint lowers their covariances by $\\lambda_i$, which is shrinkage toward less extreme values exactly where estimation error tends to push. Upper bounds raise the covariances of overweighted assets.",
        "For the 2-norm constraint (DeMiguel et al. 2009) the multiplier $\\eta$ gives $\\Sigma+\\eta I$, which is ridge or Ledoit–Wolf-type shrinkage. The 1-norm (gross leverage) constraint generalises the short-sale constraint: its multiplier acts like the lasso penalty and nests Jagannathan–Ma. Regularisation strength equals the multiplier of the constraint.",
        "Caveat: the shrinkage is data-dependent and only \"helps\" when the sample errors align with it. If the true optimum is heavily short, the constraint adds bias. Jagannathan and Ma report both effects empirically.",
        "HRP avoids inverting Σ altogether, while constraints keep the inversion but distort Σ. Both are implicit regularisers, and comparing their implied covariances is a concrete research exercise."
      ],
      "followUps": [
        "Compute $\\tilde\\Sigma$ for a 49-industry long-only minimum-variance portfolio and compare its eigenvalues with those of $\\Sigma$ and of a Ledoit–Wolf estimate.",
        "Is the implied covariance always positive semidefinite? If not, what does that mean?"
      ],
      "source": {
        "label": "Jagannathan & Ma (2003) — Risk reduction in large portfolios: why imposing the wrong constraints helps",
        "url": "https://doi.org/10.1111/1540-6261.00580",
        "relation": "adapted from"
      }
    },
    {
      "id": "cvx-duality-q6",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Design an LP-based static-arbitrage checker for a listed option chain on a single stock at one expiry. The quotes are a bond, the stock, and calls and puts at strikes $K_1\\lt\\dots\\lt K_m$ with bid and ask prices.</p><ol><li>Start from B&amp;V's two-scenario example (bond, stock, one call). Show that the option price is pinned down by no arbitrage, and say which matrix property makes the market \"complete\".</li><li>Generalise: write a primal LP that searches for an arbitrage portfolio (long at ask, short at bid) and its alternative system in state prices $y\\succeq0$. Show how bid–ask spreads turn the equality $V^Ty=p$ into a pair of inequalities.</li><li>Terminal prices are a continuum. How do you choose the scenario grid so that the checker neither misses real arbitrage nor reports spurious arbitrage caused by discretisation? (Think about which payoffs are piecewise linear in $S_T$.)</li><li>Distinguish \"type I\" arbitrage (negative cost, nonnegative payoff) from \"type II\" (zero cost, nonnegative and somewhere positive payoff), and say which needs strictly positive state prices. How does strictness change the alternative?</li><li>What should the tool output when it finds arbitrage, and how would you use the dual (state prices) when it finds none?</li></ol>",
      "whyItMatters": "Option-implied inputs (implied vol surfaces, risk-neutral densities, implied correlations) are used in equity signals and risk. A theorem of alternatives gives both the cleaning tool and the certificate.",
      "hints": [
        "Two scenarios and three assets with the bond and stock payoff vectors linearly independent: $y$ is determined by two equations.",
        "Split $x=x^+-x^-$ with cost $p_{\\text{ask}}^Tx^+-p_{\\text{bid}}^Tx^-$. Dualising gives $p_{\\text{bid}}\\preceq V^Ty\\preceq p_{\\text{ask}}$.",
        "Every payoff is piecewise linear in $S_T$ with kinks only at strikes. A nonnegativity condition on such a function needs to be checked only at the kinks, at 0, and on the slope beyond the last strike."
      ],
      "keyPoints": [
        "Two-scenario case: the bond and stock payoff rows fix $(y_u,y_d)$ uniquely (risk-neutral probabilities times discount), so $C=y^T(\\text{call payoff})$. Completeness means the payoff matrix has rank equal to the number of scenarios.",
        "Primal: find $x^\\pm\\succeq0$ with $V(x^+-x^-)\\succeq0$ and cost $p_{\\text{ask}}^Tx^+-p_{\\text{bid}}^Tx^-\\lt0$ (normalise, e.g. cost $\\le-1$, to keep it an LP). Alternative: $\\exists y\\succeq0$ with $p_{\\text{bid}}\\preceq V^Ty\\preceq p_{\\text{ask}}$.",
        "Use scenarios $S_T\\in\\{0,K_1,\\dots,K_m\\}$ plus an asymptotic slope condition (or a scenario far beyond $K_m$ with a linear tail). Because payoffs are piecewise linear with kinks at strikes, nonnegativity at these points is exact. Coarser grids miss arbitrage, and grids that ignore the tail slope create spurious arbitrage.",
        "Type II arbitrage requires $y\\succ0$ for its alternative (Stiemke's lemma rather than Farkas). Numerically, use $y\\succeq\\epsilon\\mathbf1$ or a two-stage LP, and report the strictness tolerance.",
        "Output: the arbitrage portfolio as a certificate (legs, size, worst-case payoff) and the quotes involved. When there is no arbitrage, the state prices give a discrete risk-neutral density, which is non-unique in an incomplete market, so report bounds on it via LPs."
      ],
      "followUps": [
        "Extend to several expiries (calendar arbitrage). Which additional linear constraints on state prices across maturities are needed?",
        "Using the dual LPs, compute arbitrage-free bounds on an unquoted strike (B&V Example 5.10) and compare with a smooth implied-vol interpolation."
      ],
      "source": {
        "label": "B&V exercise 5.38 (adapted): option pricing; B&V Example 5.10 (arbitrage-free bounds on price)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      }
    },
    {
      "id": "cvx-duality-q7",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A weekly portfolio-construction report contains these statements, all based on CVXPY dual values. Critique each one and say what you would report instead.</p><ol><li>\"The turnover constraint's dual is 0.0000, so turnover costs us nothing and we can tighten it further for free.\"</li><li>\"The 5% position cap has the largest dual (0.83), so it is our most expensive constraint. The risk constraint's dual is only 0.02.\"</li><li>\"Relaxing the position cap from 5% to 7% will add 0.83 × 2% = 1.66% of alpha.\"</li><li>\"The beta-neutrality dual flipped sign from last week, so our beta bet reversed.\"</li><li>\"The dual of the variance constraint fell 50% this week, so the risk model says risk is now cheap.\"</li></ol>",
      "whyItMatters": "Misread shadow prices drive bad decisions about limits. The errors are systematic: units, local versus global, degeneracy, sign conventions and confounding with alpha scale.",
      "hints": [
        "A dual describes a one-sided local derivative at the current point. What does it say about tightening an inactive constraint?",
        "Duals carry the units of objective per unit of constraint. Compare $w_i\\le0.05$ with $\\|L^Tw\\|\\le0.05$.",
        "Recall the global inequality $p^\\star(u)\\ge p^\\star(0)-\\lambda^{\\star T}u$ and the concavity of $p^\\star$ in the relaxation for a maximisation."
      ],
      "keyPoints": [
        "(1) A zero dual on an inactive constraint means only that small changes in its right-hand side do not matter. Tightening past the current turnover makes it active, with a positive and possibly large price. With $\\ell_1$ turnover and degeneracy, left and right derivatives can also differ.",
        "(2) Duals are not comparable across constraints without normalisation: alpha per 1% of position versus alpha per unit of variance (or volatility). Many position caps share the load, so compare aggregated, unit-consistent prices or use constraint attribution.",
        "(3) For a maximisation, $p^\\star$ is concave in the relaxation, so the dual is an upper bound on the gain per unit for a finite relaxation, not a forecast. Relaxing one limit can also activate others. Re-solve instead.",
        "(4) The sign of an equality multiplier tells you which direction of exposure the alpha \"wants\" under CVXPY's conventions, not the realised exposure, which is held at zero. A sign flip means the alpha's projection on beta changed sign. Check the conventions and the GLS coefficient (see q1).",
        "(5) The variance multiplier is $\\mathrm{IR}/(2\\sigma)$ in the simple case, so it moves with the scale and quality of alpha, not only with risk. A 50% drop may be a recalibrated signal. Decompose the change into alpha scale and risk-model effects."
      ],
      "followUps": [
        "Design a normalised shadow-price table (units, one-sided derivatives, degeneracy flag) that would avoid all five errors.",
        "Propose a test that detects degenerate duals automatically from solver output."
      ],
      "source": {
        "label": "B&V §5.6 (perturbation and sensitivity); Stubbs & Vandenbussche (2010) — Constraint attribution",
        "url": "https://doi.org/10.3905/jpm.2010.36.4.048",
        "relation": "motivated by"
      }
    },
    {
      "id": "cvx-duality-q8",
      "type": "debate",
      "difficulty": 2,
      "prompt": "<p>The KKT sensitivity $\\partial w^\\star/\\partial\\mu=\\tfrac1\\gamma\\Sigma^{-1/2}(I-P)\\Sigma^{-1/2}$ formalises Michaud's (1989) claim that mean–variance optimizers are \"estimation-error maximizers\". Best and Grauer (1991) and Chopra and Ziemba (1993) quantify the sensitivity to errors in the means. Michaud proposed resampled efficiency: average the optimal portfolios over bootstrap draws of the inputs. Scherer (2002) argues that resampling has no decision-theoretic foundation, inherits the estimation error of the original sample, and can be matched by simpler shrinkage or Bayesian methods.</p><ol><li>Using the KKT view, explain what averaging solutions over resampled inputs does that averaging inputs does not. Where in the solution path does the difference arise?</li><li>Argue for resampling as a practical regulariser, then argue against it as a decision rule.</li><li>Propose an experiment that would separate the two positions on public data.</li></ol>",
      "whyItMatters": "Every PM is asked how the book handles alpha uncertainty. This debate frames the choice between ad hoc averaging of solutions and principled modelling of estimation error.",
      "hints": [
        "Without inequality constraints, $w^\\star$ is affine in $\\mu$, so the average of solutions equals the solution at the average input. With inequalities it is only piecewise affine.",
        "Consider which portfolios the averaging produces near the long-only boundary, and whether they are optimal for any single (μ, Σ).",
        "A fair comparison holds risk fixed out of sample and uses the same information set for every method."
      ],
      "keyPoints": [
        "Unconstrained (equality-only) case: averaging solutions over resampled $\\mu$ equals the solution at the mean input, so it is only as good as averaging the inputs (Σ resampling adds a little nonlinearity). With bounds, the piecewise-affine map makes the averaged portfolio smoother and more diversified than any single solution.",
        "Pro-resampling: it is a cheap way to smooth across active-set changes, it produces stable and diversified weights, and it is easy to explain.",
        "Against: the averaged portfolio need not be optimal for any belief, it is centred on the sample estimate and so keeps that estimate's error, and shrinkage, Bayesian or robust methods address the root cause with a coherent objective (Scherer 2002).",
        "Experiment: same data, same risk target, compare resampled, Bayes–Stein or Ledoit–Wolf, and robust SOCP portfolios on out-of-sample Sharpe ratio, turnover and realised risk, with bootstrap CIs, on simulated data where the truth is known and on real data."
      ],
      "followUps": [
        "Show that the resampled portfolio for a long-only problem violates the KKT conditions of the original problem in general, and quantify its suboptimality in-sample.",
        "Can resampling be interpreted as a robust optimization over some uncertainty set? Try to construct one."
      ],
      "source": {
        "label": "Michaud (1989) vs Scherer (2002); sensitivity results of Best & Grauer (1991) and Chopra & Ziemba (1993)",
        "url": "https://doi.org/10.2469/faj.v58.n6.2489",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Mean–variance optimizers maximise estimation error, and resampling or averaging over input uncertainty gives more robust, better-diversified portfolios.",
          "refs": [
            {
              "label": "Michaud (1989) — The Markowitz optimization enigma: is 'optimized' optimal?",
              "url": "https://doi.org/10.2469/faj.v45.n1.31"
            }
          ]
        },
        {
          "position": "Resampling lacks a decision-theoretic foundation, keeps the sample estimate's error, and is matched or beaten by shrinkage and Bayesian methods.",
          "refs": [
            {
              "label": "Scherer (2002) — Portfolio resampling: review and critique",
              "url": "https://doi.org/10.2469/faj.v58.n6.2489"
            }
          ]
        }
      ]
    }
  ],
  "projects": [
    {
      "id": "cvx-duality-r1",
      "title": "Replicate Chopra & Ziemba (1993): the relative cost of errors in means, variances and covariances",
      "level": "replication",
      "hours": "8–14",
      "paper": {
        "label": "Chopra & Ziemba (1993) — The effect of errors in means, variances, and covariances on optimal portfolio choice (Journal of Portfolio Management 19(2))",
        "url": "https://doi.org/10.3905/jpm.1993.409440"
      },
      "goal": "Reproduce the paper's main simulation: perturb, one at a time, the means, the variances and the covariances of a 10-asset universe; re-solve the long-only mean–variance problem; and measure the certainty-equivalent loss (CEL) relative to the true optimum across error sizes and risk tolerances. Then explain the ranking with the KKT sensitivity formulas of this module.",
      "data": "The paper uses monthly returns on 10 Dow Jones Industrial Average stocks over the 1980s. Use public monthly prices from stooq or yfinance for 10 long-lived large US stocks over a comparable 10-year window (document the substitutions and survivorship), or the Ken French 10 Industry Portfolios as a robustness universe. Use public or personal data only, never employer data or code.",
      "steps": [
        "Read the paper and record the exact objective (how risk tolerance enters), the perturbation scheme (multiplicative noise with scale k on each parameter class), the values of k and of risk tolerance, the number of replications, and the CEL definition.",
        "Estimate the \"true\" μ and Σ from your sample. Solve the long-only problem with CVXPY and record the optimal certainty equivalent.",
        "For each parameter class (means; variances with correlations held fixed; covariances with variances held fixed) and each k, draw perturbed inputs, re-solve, and evaluate the resulting portfolio under the TRUE parameters. Average CEL over replications.",
        "Reproduce the paper's CEL table or exhibit for your universe and the ratios of CEL(means) : CEL(variances) : CEL(covariances) at each risk tolerance.",
        "Explain the results with the module's sensitivity formulas: show that, on a fixed active set, the second-order utility loss from mean errors scales with (1/γ)·εᵀ(Σ⁻¹ − projection)ε, while covariance errors enter through Σ⁻¹ΔΣ w*, and relate the ratio to risk tolerance."
      ],
      "deliverables": [
        "Simulation code with fixed seeds and a config file of all paper parameters.",
        "Reproduced CEL table next to the paper's values, with your universe documented.",
        "Plot of the CEL ratios versus risk tolerance.",
        "A one-page explanation linking the ratios to the KKT sensitivity analysis."
      ],
      "acceptance": [
        "CEL increases monotonically with the error size k for all three parameter classes, at every risk tolerance tested.",
        "The ordering CEL(means) > CEL(variances) > CEL(covariances) holds at the paper's central risk tolerance, and the reported ratios are compared numerically with the paper's (the commonly cited headline: mean errors roughly an order of magnitude costlier than variance errors, which are roughly twice as costly as covariance errors). Deviations are explained.",
        "The mean-to-variance CEL ratio is reported as a function of risk tolerance, and its trend is compared with the paper's.",
        "A second-order prediction of CEL for mean errors from the Jacobian (on the base active set) is within 15% of the simulated CEL for the smallest k."
      ],
      "extensions": [
        "Repeat with a factor-neutral long–short active portfolio instead of long-only, and check whether the ranking survives when equality constraints project out common-factor alpha errors.",
        "Replace the multiplicative noise by sampling error of a T-month estimator and report how T changes the ratios."
      ]
    }
  ],
  "problems": [
    {
      "id": "cvx-duality-x1",
      "title": "Least-norm portfolio with a beta target: dual function and multipliers",
      "points": 9,
      "difficulty": 1,
      "source": {
        "label": "B&V §5.1.3–5.1.5 (lower bounds; least-squares solution of linear equations)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Find the least-concentrated portfolio, measured by $\\|w\\|_2^2$, that is fully invested and has a target beta:</p>$$\\min_w\\ w^Tw\\quad\\text{s.t.}\\quad Aw=b,\\qquad A=\\begin{bmatrix}1&1&1\\\\0.8&1.0&1.2\\end{bmatrix},\\ \\ b=\\begin{bmatrix}1\\\\1.1\\end{bmatrix}.$$",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Derive the dual function $g(\\nu)$ for general $A$ (full row rank) and $b$. Explain why $g(\\nu)\\le p^\\star$ for every $\\nu$ and evaluate the bound at $\\nu=(-2/3,\\,0)$.",
          "hints": [
            "Minimise $L(w,\\nu)=w^Tw+\\nu^T(Aw-b)$ over $w$: set the gradient to zero."
          ],
          "solution": "<p>$L(w,\\nu)=w^Tw+\\nu^T(Aw-b)$ is a strictly convex quadratic in $w$, minimised at $w=-\\tfrac12A^T\\nu$. Substituting:</p>$$g(\\nu)=-\\tfrac14\\nu^TAA^T\\nu-b^T\\nu.$$<p>Lower bound: for any feasible $\\tilde w$, $g(\\nu)\\le L(\\tilde w,\\nu)=\\tilde w^T\\tilde w$ because $A\\tilde w=b$; minimising over feasible $\\tilde w$ gives $g(\\nu)\\le p^\\star$.</p><p>Here $AA^T=\\begin{bmatrix}3&3\\\\3&3.08\\end{bmatrix}$. At $\\nu=(-2/3,0)$: $g=-\\tfrac14\\cdot\\tfrac49\\cdot3+\\tfrac23=\\tfrac13$. So $p^\\star\\ge1/3$ (this $\\nu$ is the optimal multiplier when only the budget constraint is imposed).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Minimiser $w=-\\tfrac12A^T\\nu$ and $g(\\nu)$"
            },
            {
              "pts": 1,
              "item": "Weak-duality argument"
            },
            {
              "pts": 1,
              "item": "$AA^T$ and the bound $1/3$"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Maximise $g$, show $d^\\star=p^\\star=b^T(AA^T)^{-1}b$, and compute $\\nu^\\star$, $w^\\star$ and $p^\\star$ for the data. Verify the constraints.",
          "hints": [
            "$\\nabla g=-\\tfrac12AA^T\\nu-b=0$.",
            "$(AA^T)^{-1}=\\frac{1}{0.24}\\begin{bmatrix}3.08&-3\\\\-3&3\\end{bmatrix}$."
          ],
          "solution": "<p>$g$ is a concave quadratic; $\\nabla g=0$ gives $\\nu^\\star=-2(AA^T)^{-1}b$ and $d^\\star=g(\\nu^\\star)=-b^T(AA^T)^{-1}b+2b^T(AA^T)^{-1}b=b^T(AA^T)^{-1}b$. The primal minimiser is $w^\\star=-\\tfrac12A^T\\nu^\\star=A^T(AA^T)^{-1}b$, with $w^{\\star T}w^\\star=b^T(AA^T)^{-1}b$: zero gap (as Slater predicts for a feasible convex problem with linear constraints).</p><p>Data: $(AA^T)^{-1}b=\\frac{1}{0.24}(3.08-3.3,\\ -3+3.3)=(-0.9167,\\ 1.25)$. So</p>$$\\nu^\\star=(1.833,\\ -2.5),\\quad w^\\star=-0.9167\\,\\mathbf 1+1.25\\,\\beta=(0.0833,\\ 0.3333,\\ 0.5833),\\quad p^\\star=d^\\star=0.4583.$$<p>Check: weights sum to 1; beta $=0.8(0.0833)+1.0(0.3333)+1.2(0.5833)=1.1$; $\\|w^\\star\\|^2=0.0069+0.1111+0.3403=0.4583$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\nu^\\star=-2(AA^T)^{-1}b$, $d^\\star=b^T(AA^T)^{-1}b$"
            },
            {
              "pts": 1,
              "item": "Recovers $w^\\star=A^T(AA^T)^{-1}b$ and zero gap"
            },
            {
              "pts": 1,
              "item": "Numbers for $\\nu^\\star$, $w^\\star$, $p^\\star=0.4583$"
            },
            {
              "pts": 1,
              "item": "Constraint verification"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Interpret $\\nu^\\star_2$: by how much does $p^\\star$ change if the beta target rises from 1.10 to 1.11? What would $\\nu^\\star_2$ be with a beta target of 1.0, and why?",
          "hints": [
            "$p^\\star(b)=b^T(AA^T)^{-1}b$, so $\\nabla_bp^\\star=-\\nu^\\star$."
          ],
          "solution": "<p>$\\partial p^\\star/\\partial b_2=-\\nu_2^\\star=2.5$, so raising the target by $0.01$ increases $\\|w^\\star\\|^2$ by about $0.025$ (from 0.458 to about 0.485): the concentration cost of a beta tilt. With target 1.0, $(AA^T)^{-1}b=(1/3,0)$, so $\\nu_2^\\star=0$: the equal-weight portfolio already has beta $\\bar\\beta=1.0$, so the beta constraint is \"free\" (it would be satisfied even if dropped) and its price is zero.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Sensitivity 2.5 per unit, about 0.025 for +0.01"
            },
            {
              "pts": 1,
              "item": "Zero multiplier at target 1.0 because equal weight already satisfies it"
            }
          ]
        }
      ],
      "takeaway": "For least-norm problems the dual is an unconstrained concave quadratic; its maximiser gives the portfolio, the optimal value and the price of each linear target in one formula."
    },
    {
      "id": "cvx-duality-x2",
      "title": "LP duality for a two-strategy allocation, and a degenerate kink",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "B&V §5.2.1 (making dual constraints explicit; LP duals) and §5.6 (sensitivity)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Allocate capital $x_1,x_2\\ge0$ to two strategies with alpha $3x_1+2x_2$, a capital limit $x_1+x_2\\le4$ and a risk-budget limit $2x_1+x_2\\le6$:</p>$$\\max\\ 3x_1+2x_2\\quad\\text{s.t.}\\quad x_1+x_2\\le4,\\ \\ 2x_1+x_2\\le6,\\ \\ x\\succeq0.$$",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Derive the dual LP from the Lagrangian (write the primal as a minimisation of $-3x_1-2x_2$ first).",
          "hints": [
            "Use multipliers $y\\succeq0$ for the two limits and $s\\succeq0$ for $x\\succeq0$; $g$ is finite only when the coefficient of $x$ vanishes."
          ],
          "solution": "<p>Primal as $\\min\\ -c^Tx$ with $c=(3,2)$, $Gx\\preceq h$, $G=\\begin{bmatrix}1&1\\\\2&1\\end{bmatrix}$, $h=(4,6)$, $-x\\preceq0$. Lagrangian $L=-c^Tx+y^T(Gx-h)-s^Tx$. Its infimum over $x$ is $-h^Ty$ if $G^Ty-c-s=0$ and $-\\infty$ otherwise. Eliminating $s\\succeq0$: $G^Ty\\succeq c$. The dual of the min-form is $\\max -h^Ty$ s.t. $G^Ty\\succeq c$, $y\\succeq0$; in the original max-form,</p>$$\\min_y\\ 4y_1+6y_2\\quad\\text{s.t.}\\quad y_1+2y_2\\ge3,\\ \\ y_1+y_2\\ge2,\\ \\ y\\succeq0.$$",
          "rubric": [
            {
              "pts": 1,
              "item": "Lagrangian with correct signs"
            },
            {
              "pts": 1,
              "item": "Implicit constraint $G^Ty\\succeq c$ from $g\\gt-\\infty$"
            },
            {
              "pts": 1,
              "item": "Final dual LP"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Solve both LPs and verify strong duality and complementary slackness.",
          "hints": [
            "Primal vertices: $(0,0),(3,0),(2,2),(0,4)$."
          ],
          "solution": "<p>Primal: values $0,\\ 9,\\ 10,\\ 8$ at the vertices; optimum $x^\\star=(2,2)$, $p^\\star=10$. Both limits are active, and both $x_i\\gt0$.</p><p>Complementary slackness: $x_1,x_2\\gt0$ force both dual constraints to be tight: $y_1+2y_2=3$, $y_1+y_2=2$, giving $y^\\star=(1,1)\\succeq0$. Dual value $4+6=10=p^\\star$. Both primal limits are active, consistent with $y^\\star\\succ0$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Primal optimum $(2,2)$, value 10"
            },
            {
              "pts": 1,
              "item": "Dual optimum $(1,1)$, value 10"
            },
            {
              "pts": 1,
              "item": "Complementary slackness verified both ways"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Interpret $y^\\star$ as shadow prices. Predict the new optimum if the capital limit rises to 4.1, then verify by re-solving.",
          "hints": [
            "The same two limits stay active; intersect $x_1+x_2=4.1$ with $2x_1+x_2=6$."
          ],
          "solution": "<p>$y_1^\\star=1$: one more unit of capital is worth one unit of alpha; $y_2^\\star=1$: one more unit of risk budget is worth one unit of alpha. Prediction: $p^\\star(4.1)\\approx10+0.1\\cdot1=10.1$.</p><p>Re-solve: $x_1+x_2=4.1$, $2x_1+x_2=6$ gives $x=(1.9,2.2)$, alpha $5.7+4.4=10.1$. Exact, because $p^\\star$ is piecewise linear in the right-hand side and the active set does not change.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Price interpretation of both multipliers"
            },
            {
              "pts": 1,
              "item": "Prediction 10.1"
            },
            {
              "pts": 1,
              "item": "Verification $x=(1.9,2.2)$, value 10.1"
            }
          ]
        },
        {
          "label": "d",
          "points": 4,
          "prompt": "Critique: change the risk limit to $2x_1+x_2\\le8$. Find the primal optimum, show the dual optimum is not unique (give the whole set), and compute the left and right derivatives of $p^\\star$ with respect to the capital limit. What should a report say about \"the shadow price of capital\"?",
          "hints": [
            "At the new optimum three constraints are active.",
            "Re-solve with capital $4\\pm\\delta$."
          ],
          "solution": "<p>Vertices: $(0,0)$: 0; $(4,0)$: 12; $(0,4)$: 8. Optimum $x^\\star=(4,0)$, $p^\\star=12$. Active: capital ($4=4$), risk ($8=8$) and $x_2\\ge0$: three active constraints in two dimensions, a degenerate vertex.</p><p>Dual: $\\min 4y_1+8y_2$ s.t. $y_1+2y_2\\ge3$, $y_1+y_2\\ge2$, $y\\succeq0$. Since $x_1\\gt0$, $y_1+2y_2=3$; then the objective is $4(y_1+2y_2)=12$ for every such point. Feasibility: $y_1+y_2=3-y_2\\ge2\\Rightarrow y_2\\le1$. Dual optimal set:</p>$$\\{(3-2t,\\ t):\\ 0\\le t\\le1\\},\\quad\\text{so } y_1\\in[1,3].$$<p>Right derivative (capital $4+\\delta$): optimum moves to the intersection $x=(4-\\delta,2\\delta)$, alpha $12+\\delta$: slope $1$. Left derivative (capital $4-\\delta$): optimum $(4-\\delta,0)$, alpha $12-3\\delta$: slope $3$. These are exactly the endpoints of the dual interval for $y_1$: $p^\\star$ has a kink.</p><p>Report: there is no single shadow price. Extra capital is worth 1 per unit, losing capital costs 3 per unit. A solver returns one arbitrary dual vertex (often $y_1=1$ or $3$), so a single reported dual can mislead in either direction; report one-sided sensitivities (or re-solve with small perturbations).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Primal optimum $(4,0)$ and degeneracy"
            },
            {
              "pts": 1,
              "item": "Dual optimal set $y_1\\in[1,3]$, $y_2=(3-y_1)/2$"
            },
            {
              "pts": 1,
              "item": "One-sided derivatives 1 and 3 via re-solving"
            },
            {
              "pts": 1,
              "item": "Reporting recommendation"
            }
          ]
        }
      ],
      "takeaway": "LP multipliers are prices only where $p^\\star$ is differentiable; at degenerate vertices the dual optimum is a set and its endpoints are the one-sided sensitivities."
    },
    {
      "id": "cvx-duality-x3",
      "title": "A Lagrangian bound for a sign-constrained long/short book",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "B&V §5.1.5 (two-way partitioning) and exercise 5.39 (SDP relaxation of two-way partitioning)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Each of three names is held at exactly one unit long or one unit short, $x\\in\\{-1,1\\}^3$, and you want the minimum-variance sign pattern:</p>$$p^\\star=\\min_x\\ x^TCx\\quad\\text{s.t.}\\quad x_i^2=1,\\qquad C=\\begin{bmatrix}1&0.6&0.3\\\\0.6&1&0.5\\\\0.3&0.5&1\\end{bmatrix}.$$<p>This is nonconvex (it is B&V's two-way partitioning problem).</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Derive the Lagrange dual function using multipliers $\\nu_i$ for $x_i^2=1$. Show it is concave even though the primal is not, and write the dual problem as an SDP.",
          "hints": [
            "$L=x^T(C+\\operatorname{diag}\\nu)x-\\mathbf 1^T\\nu$. When is a quadratic form bounded below?"
          ],
          "solution": "<p>$L(x,\\nu)=x^TCx+\\sum_i\\nu_i(x_i^2-1)=x^T(C+\\operatorname{diag}(\\nu))x-\\mathbf 1^T\\nu$. Its infimum over $x\\in\\mathbb R^3$ is $-\\mathbf 1^T\\nu$ if $C+\\operatorname{diag}(\\nu)\\succeq0$ (attained at $x=0$) and $-\\infty$ otherwise:</p>$$g(\\nu)=\\begin{cases}-\\mathbf 1^T\\nu,&C+\\operatorname{diag}(\\nu)\\succeq0\\\\-\\infty,&\\text{otherwise.}\\end{cases}$$<p>$g$ is the pointwise infimum over $x$ of functions affine in $\\nu$, hence concave regardless of the primal (here: linear on a convex set, the LMI region). Dual problem:</p>$$d^\\star=\\max_\\nu\\ -\\mathbf 1^T\\nu\\quad\\text{s.t.}\\quad C+\\operatorname{diag}(\\nu)\\succeq0,$$<p>an SDP, and $d^\\star\\le p^\\star$ by weak duality.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Lagrangian in quadratic-form form"
            },
            {
              "pts": 1,
              "item": "Infimum: $-\\mathbf 1^T\\nu$ under the LMI, else $-\\infty$"
            },
            {
              "pts": 1,
              "item": "Concavity argument (infimum of affine functions)"
            },
            {
              "pts": 1,
              "item": "Dual SDP"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Compute $p^\\star$ by enumeration and the simple bound obtained from $\\nu=-\\lambda_{\\min}(C)\\mathbf 1$, given $\\lambda_{\\min}(C)\\approx0.349$.",
          "hints": [
            "Only 4 sign patterns up to a global sign flip."
          ],
          "solution": "<p>$x^TCx=3+2(0.6x_1x_2+0.3x_1x_3+0.5x_2x_3)$. Patterns (up to sign): $(1,1,1)$: $5.8$; $(1,1,-1)$: $3+2(0.6-0.3-0.5)=2.6$; $(1,-1,1)$: $3+2(-0.6+0.3-0.5)=1.4$; $(1,-1,-1)$: $3+2(-0.6-0.3+0.5)=2.2$. So $p^\\star=1.4$ at $x=\\pm(1,-1,1)$.</p><p>With $\\nu=-\\lambda_{\\min}\\mathbf 1$, $C+\\operatorname{diag}(\\nu)=C-\\lambda_{\\min}I\\succeq0$, so the bound is $g=3\\lambda_{\\min}\\approx1.048\\le1.4$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Enumeration with $p^\\star=1.4$ at $\\pm(1,-1,1)$"
            },
            {
              "pts": 1,
              "item": "Feasibility of $\\nu=-\\lambda_{\\min}\\mathbf 1$"
            },
            {
              "pts": 1,
              "item": "Bound $\\approx1.048$"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Show that $\\nu=(-0.64,\\ 0,\\ -0.75)$ is dual feasible and compute its bound. Then verify that it is dual optimal using the primal SDP relaxation $\\min\\{\\operatorname{tr}(CX):\\ X\\succeq0,\\ X_{ii}=1\\}$ and the matrix $X=\\begin{bmatrix}1&-0.925&0.65\\\\-0.925&1&-0.89\\\\0.65&-0.89&1\\end{bmatrix}$. What is the duality gap?",
          "hints": [
            "$C+\\operatorname{diag}(\\nu)=vv^T$ for a simple $v$.",
            "Check $Xv=0$ and compute $\\operatorname{tr}(CX)$."
          ],
          "solution": "<p>$C+\\operatorname{diag}(\\nu)=\\begin{bmatrix}0.36&0.6&0.3\\\\0.6&1&0.5\\\\0.3&0.5&0.25\\end{bmatrix}=vv^T$ with $v=(0.6,1,0.5)$: rank one and PSD, so $\\nu$ is feasible with bound $-\\mathbf 1^T\\nu=1.39$.</p><p>The relaxation: for any $X\\succeq0$ with unit diagonal, $\\operatorname{tr}(CX)=\\operatorname{tr}((C+\\operatorname{diag}\\nu)X)-\\mathbf 1^T\\nu\\ge-\\mathbf 1^T\\nu$, and every $\\pm1$ vector gives $X=xx^T$ feasible, so this SDP sits between $d^\\star$ and $p^\\star$. The given $X$ has unit diagonal; it is the Gram matrix of three unit vectors in $\\mathbb R^2$ (so PSD, rank 2), and $Xv=0$ (row 1: $0.6-0.925+0.325=0$; row 2: $-0.555+1-0.445=0$; row 3: $0.39-0.89+0.5=0$). Then $\\operatorname{tr}(CX)=3+2(-0.555+0.195-0.445)=1.39$. A feasible relaxation point and a dual point with equal values certify that both are optimal: $d^\\star=1.39$.</p><p>Duality gap: $p^\\star-d^\\star=1.4-1.39=0.01$. Nonzero, as expected for a nonconvex problem, but small.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Rank-one PSD check and bound 1.39"
            },
            {
              "pts": 1,
              "item": "Weak duality between the SDP relaxation and the dual"
            },
            {
              "pts": 1,
              "item": "Verifies $X$ feasible (unit diagonal, PSD) with $\\operatorname{tr}(CX)=1.39$, hence optimality"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Interpret: how are such bounds used for larger cardinality or sign-constrained books, and how can $X$ suggest a good feasible $x$? Critique: what does a positive gap tell you, and what does it not?",
          "hints": [
            "Look at the signs of the first row of $X$."
          ],
          "solution": "<p>Use: in branch-and-bound over sign or inclusion decisions, the dual (or SDP) bound prunes any branch whose bound exceeds the best feasible value found; tighter bounds (SDP 1.39 versus eigenvalue 1.048) prune more. Rounding: the signs of row 1 of $X$, $(+,-,+)$, or randomised rounding of a factor of $X$ (Goemans–Williamson style), give $x=(1,-1,1)$, which is optimal here.</p><p>Critique: a positive gap proves that no multiplier certifies the true optimum, i.e. the problem is genuinely nonconvex; it does not tell you how far a heuristic is from optimal unless you also have a feasible point. Here the bound certifies that $(1,-1,1)$ is within $0.01$ (0.7%) of optimal, and the enumeration shows it is optimal.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Use in branch-and-bound and rounding from $X$ to $(1,-1,1)$"
            },
            {
              "pts": 1,
              "item": "Correct reading of the gap (nonconvexity certificate, needs a feasible point for a quality bound)"
            }
          ]
        }
      ],
      "takeaway": "The dual of a nonconvex problem is still a concave (here SDP) problem and gives a certified lower bound; the SDP relaxation and its dual meet, and the remaining gap measures the nonconvexity."
    },
    {
      "id": "cvx-duality-x4",
      "title": "Water-filling: KKT as an algorithm",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "B&V Example 5.2 (water-filling), §5.5.3",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Allocate a budget $P$ across $n$ channels with base levels $\\alpha_i\\gt0$:</p>$$\\min_x\\ -\\sum_{i=1}^n\\log(\\alpha_i+x_i)\\quad\\text{s.t.}\\quad x\\succeq0,\\ \\ \\mathbf 1^Tx=P.$$<p>Take $\\alpha=(0.1,0.3,0.8)$ for the numbers.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Write the KKT conditions and show they reduce to $x_i=\\max\\{0,\\ 1/\\nu-\\alpha_i\\}$ with $\\nu$ chosen so that $\\sum_ix_i=P$. Why are KKT conditions sufficient here?",
          "hints": [
            "Multipliers $\\lambda\\succeq0$ for $x\\succeq0$, $\\nu$ for the budget. Eliminate $\\lambda$."
          ],
          "solution": "<p>KKT: $x\\succeq0$, $\\mathbf 1^Tx=P$, $\\lambda\\succeq0$, $\\lambda_ix_i=0$, and stationarity $-1/(\\alpha_i+x_i)-\\lambda_i+\\nu=0$.</p><p>So $\\lambda_i=\\nu-1/(\\alpha_i+x_i)\\ge0$. If $\\nu\\lt1/\\alpha_i$, then $x_i=0$ would make $\\lambda_i\\lt0$, so $x_i\\gt0$, $\\lambda_i=0$ and $x_i=1/\\nu-\\alpha_i$. If $\\nu\\ge1/\\alpha_i$, then $x_i\\gt0$ would give $\\lambda_i=\\nu-1/(\\alpha_i+x_i)\\gt0$, contradicting $\\lambda_ix_i=0$; hence $x_i=0$. Together: $x_i=\\max\\{0,1/\\nu-\\alpha_i\\}$, with $\\nu$ fixed by $\\sum_i\\max\\{0,1/\\nu-\\alpha_i\\}=P$ (the left side is decreasing in $\\nu$, so there is a unique solution).</p><p>The problem is convex (convex objective, affine constraints) and Slater holds (e.g. $x=P\\mathbf 1/n\\succ0$), so KKT is necessary and sufficient.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Correct KKT system"
            },
            {
              "pts": 1,
              "item": "Case analysis giving $x_i=\\max\\{0,1/\\nu-\\alpha_i\\}$"
            },
            {
              "pts": 1,
              "item": "Sufficiency: convexity (+ Slater for necessity)"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "For $P=1$ compute the water level $1/\\nu^\\star$, $x^\\star$, $\\nu^\\star$ and $\\lambda^\\star$. Find the budget $P$ at which channel 3 starts to receive capacity, and $x^\\star$ for $P=1.5$.",
          "hints": [
            "Guess that only channels 1 and 2 are filled: $(L-0.1)+(L-0.3)=1$."
          ],
          "solution": "<p>$P=1$: try two channels: $2L-0.4=1\\Rightarrow L=0.7\\lt\\alpha_3=0.8$, consistent. So $x^\\star=(0.6,\\ 0.4,\\ 0)$, $\\nu^\\star=1/0.7\\approx1.4286$, $\\lambda^\\star=(0,\\ 0,\\ \\nu^\\star-1/0.8)=(0,0,0.1786)$.</p><p>Channel 3 enters when the level reaches $0.8$: $P=(0.8-0.1)+(0.8-0.3)=1.2$.</p><p>$P=1.5$: three channels, $3L-1.2=1.5\\Rightarrow L=0.9\\gt0.8$, consistent: $x^\\star=(0.8,\\ 0.6,\\ 0.1)$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Level 0.7 and $x^\\star=(0.6,0.4,0)$"
            },
            {
              "pts": 1,
              "item": "$\\nu^\\star\\approx1.4286$ and $\\lambda_3^\\star\\approx0.1786$"
            },
            {
              "pts": 1,
              "item": "Entry threshold $P=1.2$"
            },
            {
              "pts": 1,
              "item": "$P=1.5$: level 0.9, $x^\\star=(0.8,0.6,0.1)$"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Interpret $\\nu^\\star$ and $\\lambda_3^\\star$ in sensitivity terms, and give the picture that names the method.",
          "hints": [
            "Perturb the budget: $\\mathbf 1^Tx=P+v$."
          ],
          "solution": "<p>$\\nu^\\star=-\\partial p^\\star/\\partial P$: one extra unit of budget raises total capacity $\\sum\\log(\\alpha_i+x_i)$ by about $1.43$ (the marginal value $1/(\\alpha_i+x_i)$ common to all filled channels). $\\lambda_3^\\star=0.179$ is how much the marginal value of the budget exceeds what channel 3 offers at zero allocation ($1/0.8=1.25$): forcing a small allocation into channel 3 costs about $0.179$ per unit.</p><p>Picture: vessels with floor heights $\\alpha_i$; pour total water $P$; it settles at a common level $1/\\nu$, and channels whose floor is above the level stay dry.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\nu^\\star$ as marginal value of budget, $\\lambda_3^\\star$ as cost of forcing channel 3"
            },
            {
              "pts": 1,
              "item": "Water-level picture"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Critique: a colleague replaces $\\log$ by the convex payoff $(\\alpha_i+x_i)^2$ and keeps \"maximise\". Show that a stationary point of the Lagrangian can now be the worst allocation, and identify the true optimum.",
          "hints": [
            "Maximising a convex function over a simplex: where is the maximum?"
          ],
          "solution": "<p>Maximising $\\sum_i(\\alpha_i+x_i)^2$ (i.e. minimising a concave function) is not a convex problem, so KKT points need not be optimal. With all channels interior, stationarity gives $2(\\alpha_i+x_i)=\\nu$: equal levels; for $P=1.5$ the levels are all $0.9$\n, $x=(0.8,0.6,0.1)$, value $3\\cdot0.81=2.43$. That point <em>minimises</em> the convex payoff over the simplex. The maximum of a convex function over a polytope is at a vertex: put everything in the channel with the largest $\\alpha$, $x=(0,0,1.5)$, value $0.01+0.09+2.3^2=5.39$. KKT is sufficient only with convexity of the minimised objective.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Stationary point equalises levels and is the minimiser (value 2.43 for $P=1.5$)"
            },
            {
              "pts": 1,
              "item": "True maximum at a vertex, $(0,0,1.5)$ with value 5.39; convexity needed for sufficiency"
            }
          ]
        }
      ],
      "takeaway": "For convex problems with simple constraints, solving KKT is the algorithm: a single scalar multiplier (the water level) determines the whole allocation, and zero allocations are where the multiplier of $x_i\\ge0$ is positive."
    },
    {
      "id": "cvx-duality-x5",
      "title": "Shadow price of a return target and the global sensitivity inequality",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "B&V §5.6.1–5.6.3 (perturbed problem, global inequality, local sensitivity)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Three uncorrelated assets with $\\Sigma=\\operatorname{diag}(0.04,0.09,0.16)$ and $\\mu=(4\\%,6\\%,10\\%)$. For a target $m$:</p>$$p^\\star(m)=\\min_w\\ \\tfrac12w^T\\Sigma w\\quad\\text{s.t.}\\quad\\mathbf 1^Tw=1,\\ \\ \\mu^Tw\\ge m.$$<p>Let $A=\\mathbf 1^T\\Sigma^{-1}\\mathbf 1$, $B=\\mathbf 1^T\\Sigma^{-1}\\mu$, $C=\\mu^T\\Sigma^{-1}\\mu$, $D=AC-B^2$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Write the KKT conditions with multipliers $\\nu$ (budget) and $\\lambda\\ge0$ (return). Solve them when the return constraint is active, giving $w^\\star$, $\\lambda^\\star$ and $p^\\star(m)$ in terms of $A,B,C,D$. For which $m$ is the constraint inactive?",
          "hints": [
            "Stationarity: $\\Sigma w=\\nu\\mathbf 1+\\lambda\\mu$. Substitute into the two constraints."
          ],
          "solution": "<p>Lagrangian $\\tfrac12w^T\\Sigma w-\\nu(\\mathbf 1^Tw-1)-\\lambda(\\mu^Tw-m)$, $\\lambda\\ge0$. KKT: $\\Sigma w=\\nu\\mathbf 1+\\lambda\\mu$, $\\mathbf 1^Tw=1$, $\\mu^Tw\\ge m$, $\\lambda(\\mu^Tw-m)=0$.</p><p>Active case: $w=\\Sigma^{-1}(\\nu\\mathbf 1+\\lambda\\mu)$, and the constraints give $A\\nu+B\\lambda=1$, $B\\nu+C\\lambda=m$, so</p>$$\\lambda^\\star=\\frac{Am-B}{D},\\qquad\\nu^\\star=\\frac{C-Bm}{D},\\qquad p^\\star(m)=\\tfrac12w^{\\star T}\\Sigma w^\\star=\\tfrac12(\\nu^\\star+\\lambda^\\star m)=\\frac{Am^2-2Bm+C}{2D}.$$<p>$\\lambda^\\star\\ge0$ iff $m\\ge B/A=m_0$, the GMV return. For $m\\le m_0$ the GMV portfolio $\\Sigma^{-1}\\mathbf 1/A$ is feasible and optimal, $\\lambda^\\star=0$, $p^\\star=1/(2A)$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "KKT system with correct signs and complementary slackness"
            },
            {
              "pts": 1,
              "item": "Linear system for $(\\nu,\\lambda)$ and its solution"
            },
            {
              "pts": 1,
              "item": "$p^\\star(m)=(Am^2-2Bm+C)/(2D)$"
            },
            {
              "pts": 1,
              "item": "Inactive for $m\\le B/A$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Evaluate for $m=8\\%$: $A,B,C,D$, $m_0$, $w^\\star$, $\\lambda^\\star$ and $p^\\star$. Check that $\\lambda^\\star=dp^\\star/dm$.",
          "hints": [
            "$\\Sigma^{-1}=\\operatorname{diag}(25,\\ 11.11,\\ 6.25)$."
          ],
          "solution": "<p>$A=25+11.11+6.25=42.36$, $B=1+0.6667+0.625=2.2917$, $C=0.04+0.04+0.0625=0.1425$, $D=AC-B^2=0.7847$. $m_0=B/A=5.41\\%$, so $m=8\\%$ is active.</p><p>$\\lambda^\\star=(42.36\\cdot0.08-2.2917)/0.7847=1.398$, $\\nu^\\star=(0.1425-2.2917\\cdot0.08)/0.7847=-0.0520$. $w^\\star=\\Sigma^{-1}(\\nu^\\star\\mathbf 1+\\lambda^\\star\\mu)=(0.097,\\ 0.354,\\ 0.549)$. $p^\\star=0.02991$ (variance $0.0598$, vol $24.5\\%$).</p><p>$dp^\\star/dm=(Am-B)/D=\\lambda^\\star=1.398$: the multiplier is the marginal cost (in half-variance) per unit of target return.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$A,B,C,D$ and $m_0=5.41\\%$"
            },
            {
              "pts": 1,
              "item": "$w^\\star$, $\\lambda^\\star=1.398$, $p^\\star=0.0299$"
            },
            {
              "pts": 1,
              "item": "$dp^\\star/dm=\\lambda^\\star$"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "State the global sensitivity inequality for this problem and verify it numerically for $m=8\\%\\pm1\\%$. Explain the asymmetry, and how $\\lambda^\\star$ changes if returns are expressed in basis points.",
          "hints": [
            "The constraint is $m-\\mu^Tw\\le u$; raising the target by $\\delta$ is $u=-\\delta$."
          ],
          "solution": "<p>Writing the constraint as $m-\\mu^Tw\\le u$, B&V's inequality $p^\\star(u)\\ge p^\\star(0)-\\lambda^\\star u$ becomes, with $u=-\\delta$,</p>$$p^\\star(m+\\delta)\\ge p^\\star(m)+\\lambda^\\star\\delta\\quad\\text{for all }\\delta.$$<p>$\\delta=+0.01$: $p^\\star(0.09)=0.04659\\ge0.02991+0.01398=0.04389$. $\\delta=-0.01$: $p^\\star(0.07)=0.01863\\ge0.02991-0.01398=0.01593$. Both hold, each with slack $0.0027=\\tfrac{A}{2D}\\delta^2$.</p><p>Asymmetry: $p^\\star$ is convex in $m$, so the tangent line is a global underestimator. Tightening ($\\delta\\gt0$) costs <em>at least</em> $\\lambda^\\star\\delta$; loosening ($\\delta\\lt0$) saves <em>at most</em> $\\lambda^\\star|\\delta|$. If the constraint is written in basis points ($10^4\\mu^Tw\\ge10^4m$), the multiplier is divided by $10^4$: $1.4\\times10^{-4}$ per bp. Multipliers are prices per unit of the constraint as written.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Correct inequality with the sign of the perturbation"
            },
            {
              "pts": 1,
              "item": "Numerical verification for both signs"
            },
            {
              "pts": 1,
              "item": "Asymmetry and scaling (bp) explanation"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Critique: at $m=5\\%$ the reported $\\lambda^\\star$ is 0. A PM concludes \"the return target is free, so we can raise it at no cost.\" What is right and wrong about this, and what is $p^\\star$ at $m=6\\%$ versus $5\\%$?",
          "hints": [
            "$m_0=5.41\\%$."
          ],
          "solution": "<p>At $m=5\\%\\lt m_0$ the constraint is slack, $\\lambda^\\star=0$, and small increases (up to $m_0=5.41\\%$) are indeed free: $p^\\star=1/(2A)=0.01180$. Beyond $m_0$ the cost is positive and grows quadratically: $p^\\star(6\\%)=(42.36\\cdot0.0036-2\\cdot2.2917\\cdot0.06+0.1425)/(2\\cdot0.7847)=0.01274$, about 8% more half-variance than at 5%. The dual value is a local statement at the current point; the global inequality only gives a lower bound ($\\ge p^\\star(m)+0\\cdot\\delta$), so a zero multiplier says nothing about the cost of large tightenings. Report the distance to the point where the constraint becomes active ($m_0-m$), not just the multiplier.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Free only up to $m_0=5.41\\%$; $p^\\star(5\\%)=0.0118$ vs $p^\\star(6\\%)=0.0127$"
            },
            {
              "pts": 1,
              "item": "Zero dual is local; global inequality gives only a lower bound"
            }
          ]
        }
      ],
      "takeaway": "The multiplier of a target is the slope of the convex optimal-value curve: tightening costs at least the multiplier times the change, loosening saves at most that, and a zero multiplier is only a local statement."
    },
    {
      "id": "cvx-duality-x6",
      "title": "Hedging error: reformulate to get a useful dual certificate",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "B&V §5.7.1 (introducing new variables and equality constraints) and §5.1.6 (dual via conjugates)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>You hedge a stock with a factor. Over $T=3$ days the stock returns are $b=(2,-1,4)$ (in %) and the factor returns are $a=(1,-1,2)$. The hedge ratio $x\\in\\mathbb R$ minimises the residual $\\|ax-b\\|$ for a norm $\\|\\cdot\\|$ with dual norm $\\|\\cdot\\|_*$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 2,
          "prompt": "Write the Lagrange dual of the unconstrained problem $\\min_x\\|ax-b\\|$ as it stands. Why is it useless?",
          "hints": [
            "There are no constraints, so there are no multipliers."
          ],
          "solution": "<p>With no constraints the Lagrangian is the objective itself, so $g=\\inf_x\\|ax-b\\|=p^\\star$, a constant. The \"dual problem\" is trivial: weak and strong duality hold but tell you nothing new, and there is no certificate to check.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$g$ is the constant $p^\\star$"
            },
            {
              "pts": 1,
              "item": "No information / no certificate"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Introduce $y=ax-b$ as a new variable with an equality constraint. Derive the dual for a general norm and show it is $\\max_\\nu\\ b^T\\nu$ s.t. $a^T\\nu=0$, $\\|\\nu\\|_*\\le1$. Explain directly (without strong duality) why every dual-feasible $\\nu$ gives a lower bound on the hedging error of <em>every</em> hedge ratio.",
          "hints": [
            "$\\inf_y(\\|y\\|-\\nu^Ty)=0$ if $\\|\\nu\\|_*\\le1$, else $-\\infty$."
          ],
          "solution": "<p>$\\min_{x,y}\\|y\\|$ s.t. $y=ax-b$. Lagrangian $L=\\|y\\|+\\nu^T(ax-b-y)$. Minimise over $x$: finite only if $a^T\\nu=0$. Minimise over $y$: $\\inf_y(\\|y\\|-\\nu^Ty)=0$ if $\\|\\nu\\|_*\\le1$, $-\\infty$ otherwise (conjugate of a norm is the indicator of the dual unit ball). So $g(\\nu)=-b^T\\nu$ on that set; replacing $\\nu$ by $-\\nu$:</p>$$d^\\star=\\max_\\nu\\ b^T\\nu\\quad\\text{s.t.}\\quad a^T\\nu=0,\\ \\ \\|\\nu\\|_*\\le1.$$<p>Direct bound: for any $x$ and feasible $\\nu$, $b^T\\nu=(b-ax)^T\\nu\\le\\|b-ax\\|\\,\\|\\nu\\|_*\\le\\|ax-b\\|$, using $a^T\\nu=0$ and the definition of the dual norm. So $\\nu$ certifies that no hedge ratio can do better than $b^T\\nu$: a certificate of unhedgeable risk.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Reformulated problem and Lagrangian"
            },
            {
              "pts": 1,
              "item": "Constraint $a^T\\nu=0$ from minimising over $x$"
            },
            {
              "pts": 1,
              "item": "Dual-norm ball from minimising over $y$, final dual"
            },
            {
              "pts": 1,
              "item": "Direct lower-bound argument via $a^T\\nu=0$ and Hölder"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Euclidean case. Compute the least-squares hedge $x^\\star$, the residual and its norm. Construct the optimal dual $\\nu^\\star$, verify feasibility and $b^T\\nu^\\star=p^\\star$, and interpret $a^T\\nu^\\star=0$.",
          "hints": [
            "$x^\\star=a^Tb/a^Ta$.",
            "Try $\\nu^\\star=r/\\|r\\|_2$ with $r=b-ax^\\star$."
          ],
          "solution": "<p>$x^\\star=a^Tb/a^Ta=(2+1+8)/6=11/6\\approx1.833$. Residual $r=b-ax^\\star=(0.1667,\\ 0.8333,\\ 0.3333)$, $\\|r\\|_2=\\sqrt{0.8333}=0.9129$.</p><p>$\\nu^\\star=r/\\|r\\|_2$: $\\|\\nu^\\star\\|_2=1$; $a^T\\nu^\\star=(0.1667-0.8333+0.6667)/0.9129=0$ (the normal equations). $b^T\\nu^\\star=b^Tr/\\|r\\|=(r+ax^\\star)^Tr/\\|r\\|=\\|r\\|=0.9129=p^\\star$: zero gap, and the certificate is tight.</p><p>Interpretation: $\\nu^\\star$ is the direction of the residual, orthogonal to the factor. Any hedge only moves along $a$, and the component of $b$ along $\\nu^\\star$ (which is $0.9129$) cannot be removed by trading the factor: it is idiosyncratic risk on this sample.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$x^\\star=11/6$, residual and norm 0.9129"
            },
            {
              "pts": 1,
              "item": "$\\nu^\\star=r/\\|r\\|$ feasible ($a^T\\nu^\\star=0$, unit norm)"
            },
            {
              "pts": 1,
              "item": "$b^T\\nu^\\star=p^\\star$, zero gap"
            },
            {
              "pts": 1,
              "item": "Interpretation: orthogonal residual direction = unhedgeable component"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "$\\ell_1$ case (dual norm $\\ell_\\infty$). Find the least-absolute-deviation hedge and its error, and a dual certificate $\\nu$ with $\\|\\nu\\|_\\infty\\le1$, $a^T\\nu=0$, $b^T\\nu=p^\\star$. Is the certificate unique? Critique: compare the two hedges and say which days drive each.",
          "hints": [
            "$\\sum_t|a_tx-b_t|=|x-2|+|x-1|+2|x-2|$: a weighted median of $b_t/a_t$.",
            "Complementary slackness: $\\nu_t=\\operatorname{sign}(r_t)$ where $r_t\\ne0$."
          ],
          "solution": "<p>$\\sum_t|a_tx-b_t|=|x-2|+|{-x}+1|+|2x-4|=3|x-2|+|x-1|$, minimised at $x=2$ (weighted median of ratios $2,1,2$ with weights $1,1,2$), error $p^\\star=1$. Residual $r=b-2a=(0,1,0)$: days 1 and 3 hedged exactly.</p><p>Certificate: $\\nu_2=\\operatorname{sign}(r_2)=1$ is forced; the rest must satisfy $a^T\\nu=\\nu_1-1+2\\nu_3=0$ with $|\\nu_1|,|\\nu_3|\\le1$. Then $b^T\\nu=2\\nu_1-1+4\\nu_3=2(\\nu_1+2\\nu_3)-1=1=p^\\star$. E.g. $\\nu=(1,1,0)$ or $(-1,1,1)$: not unique (a segment), because two residuals are zero.</p><p>Critique: least squares gives $x=1.833$ with errors spread over all days ($\\ell_1$ error 1.333); LAD gives $x=2$, fitting days 1 and 3 exactly and assigning all error to day 2, the day that disagrees. With three observations both hedges are fragile: the LAD hedge is set by which days happen to be fitted, and the dual non-uniqueness signals that the hedge ratio is not well pinned down. Use far more data, and judge hedge ratios by out-of-sample residual risk.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "LAD hedge $x=2$ with error 1"
            },
            {
              "pts": 1,
              "item": "Valid certificate with $b^T\\nu=1$; non-uniqueness explained"
            },
            {
              "pts": 1,
              "item": "Comparison of hedges and which days drive them; fragility caveat"
            }
          ]
        }
      ],
      "takeaway": "Unconstrained problems have empty duals until you name the residual; then the dual is a norm-bounded vector orthogonal to the hedges, and any such vector certifies a floor on hedging error."
    }
  ]
}
);
