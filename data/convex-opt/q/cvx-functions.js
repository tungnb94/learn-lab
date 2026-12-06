LAB.extend("cvx-functions", {
  "questions": [
    {
      "id": "cvx-functions-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Let $r_1,\\dots,r_N$ be equally likely return scenarios and $L_i(w)=-r_i^Tw$ the portfolio loss in scenario $i$. Define $F_\\alpha(w,\\zeta)=\\zeta+\\frac{1}{(1-\\alpha)N}\\sum_{i=1}^N(L_i(w)-\\zeta)_+$.</p><ol><li>For fixed $w$, show that $\\min_\\zeta F_\\alpha(w,\\zeta)$ is attained on the set of $\\alpha$-quantiles of the loss (the VaR interval), and that the minimum equals the mean of the worst $(1-\\alpha)N$ losses when $k=(1-\\alpha)N$ is an integer.</li><li>Prove that $\\operatorname{CVaR}_\\alpha(w)=\\min_\\zeta F_\\alpha(w,\\zeta)$ is convex in $w$ using only rules from B&V §3.2 (no appeal to coherence). Write the LP.</li><li>For integer $k$, show that $\\operatorname{CVaR}_\\alpha$ equals $\\tfrac1k\\times$ (sum of the $k$ largest entries of the loss vector). Then use B&V exercise 3.36(b) to write it as a support function $\\sup\\{q^TL: q\\in\\mathcal Q\\}$ for an explicit polytope $\\mathcal Q$ of reweighted probabilities. Interpret $\\mathcal Q$ as a set of stress scenarios.</li><li>Predict, then check: how does the minimum-CVaR portfolio compare with the minimum-variance portfolio when scenarios are drawn from a multivariate Gaussian with a large $N$? What changes with fat-tailed or skewed scenarios?</li></ol>",
      "whyItMatters": "CVaR is the tail-risk measure that fits convex optimization. Knowing exactly why it is convex (partial minimization, sum of largest entries, support function) lets you modify it (weighted scenarios, robust versions) without losing tractability.",
      "hints": [
        "For fixed $w$, $F_\\alpha(w,\\cdot)$ is a convex piecewise-linear function of $\\zeta$. Its right derivative is $1-\\frac{\\#\\{i:L_i>\\zeta\\}}{(1-\\alpha)N}$, so find where it changes sign.",
        "$(L_i(w)-\\zeta)_+$ is the max of two affine functions of $(w,\\zeta)$. Sum, then minimize over $\\zeta$ (§3.2.5). For the LP, add $u_i\\ge L_i(w)-\\zeta$ and $u_i\\ge0$.",
        "The conjugate of $f(x)=\\sum_{i\\le r}x_{[i]}$ is the indicator of $\\{y: 0\\preceq y\\preceq\\mathbf 1,\\ \\mathbf 1^Ty=r\\}$. Biconjugation gives $f(x)=\\sup\\{y^Tx: 0\\preceq y\\preceq \\mathbf 1, \\mathbf 1^Ty=r\\}$."
      ],
      "keyPoints": [
        "Subgradient in $\\zeta$: $1-\\frac{\\#\\{L_i>\\zeta\\}}{(1-\\alpha)N}$ goes from negative to nonnegative exactly on the $\\alpha$-quantile interval, so the minimizer is a VaR. Substituting a $\\zeta$ with $k$ losses above it gives the mean of the $k$ worst losses.",
        "Joint convexity of $F_\\alpha$: affine plus nonnegative sum of maxima of affine functions. CVaR is a partial minimum over $\\zeta\\in\\mathbb R$, hence convex. LP: minimize $\\zeta+\\frac{1}{(1-\\alpha)N}\\mathbf 1^Tu$ subject to $u\\succeq0$ and $u_i\\ge -r_i^Tw-\\zeta$.",
        "With $y=kq$: $\\operatorname{CVaR}=\\sup\\{q^TL:\\ 0\\preceq q\\preceq\\tfrac1k\\mathbf 1,\\ \\mathbf 1^Tq=1\\}$. These are probability vectors that inflate any scenario by at most a factor $N/k=1/(1-\\alpha)$, which is the dual (coherent) representation.",
        "Gaussian scenarios: for elliptical returns, CVaR is $-\\mu^Tw+c_\\alpha\\|\\Sigma^{1/2}w\\|$. Minimizing it subject to a return constraint or to budget with mean zero matches minimum variance, so the scenario solution converges to it as $N$ grows. Skew and fat tails make them diverge, and with few tail scenarios the CVaR solution is noisier.",
        "A strong answer notes non-differentiability and that the LP size grows with $N$. Also that CVaR estimation error at high $\\alpha$ is driven by about $(1-\\alpha)N$ observations."
      ],
      "followUps": [
        "Generalize to non-uniform scenario probabilities $\\pi_i$ and to fractional $(1-\\alpha)N$. What does the polytope $\\mathcal Q$ become?",
        "Replace the empirical distribution by a Wasserstein ball around it. Is the worst-case CVaR still convex in $w$, and which chapter-3 rule shows it?"
      ],
      "source": {
        "label": "B&V exercise 3.36(b) and Example 3.6 (adapted), combined with Rockafellar & Uryasev (2000) — Optimization of conditional value-at-risk",
        "url": "https://doi.org/10.21314/JOR.2000.038",
        "relation": "adapted from"
      }
    },
    {
      "id": "cvx-functions-q2",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>Each claim below has appeared in a portfolio-construction design review. Give a concrete counterexample with small numbers, then state the correct curvature property and the tractable reformulation if one exists.</p><ol><li>\"The Sharpe ratio $S(w)=\\mu^Tw/\\sqrt{w^T\\Sigma w}$ is concave on $\\{\\mu^Tw>0\\}$, so maximizing it is a convex problem.\" Use $\\mu=(1,1)$, $\\Sigma=I$ and the line $w=(1,t)$.</li><li>\"Value-at-risk is convex in the weights, because for Gaussian returns it is $-\\mu^Tw+z_\\alpha\\|\\Sigma^{1/2}w\\|$.\" Say when the formula gives convexity and construct a scenario-based example where VaR is not convex.</li><li>\"A product of two nonnegative convex penalties is a convex penalty, so we can multiply the turnover penalty by the risk penalty to make the trade-off scale-free.\" Find two convex nonnegative functions on $\\mathbb R$ whose product is not convex, and state the conditions from B&V exercise 3.32 under which a product is convex.</li></ol>",
      "whyItMatters": "Each of these errors makes an optimizer return a local or arbitrary solution while appearing to work. Ratios and products are the most common sources of hidden nonconvexity in portfolio objectives.",
      "hints": [
        "For (1), compute $g(t)=(1+t)/\\sqrt{1+t^2}$ at $t=10$, $55$ and $100$. Then show that superlevel sets of $S$ are second-order cones.",
        "For (2), Gaussian VaR is convex only when $z_\\alpha\\ge0$. For scenarios, take two assets that each lose 100 with probability 4%, independently, and compare VaR at 95%.",
        "For (3), try $f(x)=x^2$ and $g(x)=(x-1)^2$. B&V 3.32: both convex, positive and monotone in the same direction gives a convex product."
      ],
      "keyPoints": [
        "$g(10)\\approx1.0945$, $g(100)\\approx1.0100$, $g(55)\\approx1.0180<\\tfrac12(g(10)+g(100))\\approx1.0522$, so $S$ is not concave. It is quasiconcave: $\\{S\\ge s\\}=\\{\\mu^Tw\\ge s\\|\\Sigma^{1/2}w\\|\\}$ is a convex cone for $s\\ge0$. Solve by homogenization (minimize $y^T\\Sigma y$ s.t. $\\mu^Ty=1$) or by bisection.",
        "Gaussian (or elliptical) VaR at level $\\alpha\\ge1/2$ is convex (a norm with a nonnegative coefficient plus a linear term). Scenario VaR is a quantile, which is not convex: in the two-bond example each asset has VaR 0, but the 50/50 mix has VaR 50.",
        "$x^2(x-1)^2$ vanishes at 0 and 1 but equals $1/16$ at $1/2$, so it is not convex. Products are convex when both factors are convex, positive and monotone in the same direction on an interval; otherwise use a sum or a constraint.",
        "General lesson: ratios and products of convex functions should be handled by homogenization, perspectives or quasiconvex bisection, not passed to a solver as is (DCP will reject them, which is the point)."
      ],
      "followUps": [
        "Show that maximizing the information ratio $\\alpha^T(w-w_b)/\\|\\Sigma^{1/2}(w-w_b)\\|$ subject to linear constraints can be homogenized, and say which constraints survive the homogenization unchanged.",
        "Is the Sortino ratio (mean over downside deviation) quasiconcave in $w$ for scenario returns? Prove or give a counterexample."
      ],
      "source": {
        "label": "B&V exercises 3.16 and 3.32 (adapted) — curvature of ratios and products",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      }
    },
    {
      "id": "cvx-functions-q3",
      "type": "derive",
      "difficulty": 2,
      "prompt": "<p>A single-name trade $x$ (in dollars) costs $c(x)=a|x|+b|x|^{3/2}$, where $a$ is half-spread plus fees and $b=\\eta\\,\\sigma/\\sqrt{V}$ comes from the square-root impact law ($\\sigma$ daily volatility, $V$ daily dollar volume).</p><ol><li>Show that $c$ is convex, and explain why \"impact per share is concave in size\" is consistent with \"total cost is convex in size\".</li><li>Compute the conjugate $c^*(y)=\\sup_x(yx-c(x))$ and the optimal trade $x^\\star(y)$ for an alpha $y$ (expected dollar gain per dollar traded). Sketch $x^\\star(y)$ and compare with the purely linear and purely quadratic cost cases.</li><li>Show how $x^\\star$ scales with $\\sigma$ and $V$ at fixed edge. Interpret this for a cross-sectional signal applied to large caps versus small caps.</li><li>Under this static model, splitting a parent order $X$ into $n$ equal child orders executed in separate periods costs $n\\,b(X/n)^{3/2}$. Use convexity to explain why splitting helps, and say what the static model leaves out that stops you from splitting forever.</li></ol>",
      "whyItMatters": "The cost curve, through its conjugate, fixes the mapping from signal to trade size. Choosing linear, quadratic or 3/2-power costs changes how aggressively the book trades its strongest and weakest ideas.",
      "hints": [
        "Power functions $|x|^p$ with $p\\ge1$ are convex. For the conjugate, first handle $y>a$ and reduce to maximizing $(y-a)t-bt^{3/2}$ over $t\\ge0$.",
        "Stationarity gives $\\sqrt t=\\frac{2(y-a)}{3b}$. Substitute back.",
        "For (3), with $b\\propto\\sigma/\\sqrt V$, $x^\\star\\propto(|y|-a)_+^2\\,V/\\sigma^2$."
      ],
      "keyPoints": [
        "Convexity: a sum of a norm and a convex power. Impact per dollar, $b|x|^{1/2}$, is concave, while total cost, $|x|$ times impact per dollar, is $|x|^{3/2}$ and convex.",
        "$c^*(y)=\\frac{4}{27b^2}(|y|-a)_+^3$ and $x^\\star(y)=\\operatorname{sign}(y)\\frac{4}{9b^2}(|y|-a)_+^2=\\nabla c^*(y)$. There is a no-trade band $|y|\\le a$ (from the linear part), and trade size grows quadratically in excess edge, versus linearly for quadratic costs and bang-bang for purely linear costs with a position limit.",
        "Scaling $x^\\star\\propto V/\\sigma^2$ at fixed edge: liquid, low-vol names receive much larger dollar trades, so a signal is expressed mostly in large caps unless edge is larger in small caps.",
        "Splitting: $n\\,b(X/n)^{3/2}=bX^{3/2}/\\sqrt n$ decreases in $n$ (a convexity/Jensen effect). What stops it is alpha decay and price risk while waiting, plus transient impact that does not fully decay between child orders: the Almgren-Chriss trade-off.",
        "Fitting caution: estimated exponents vary across studies and samples (roughly 0.4–0.7 for impact), so the 3/2 cost exponent should be validated on your own data."
      ],
      "followUps": [
        "Add a quadratic risk penalty $\\tfrac{\\gamma}{2}\\sigma^2x^2$ and a current position. Derive the single-name optimality condition and describe the no-trade region around the current position.",
        "For $n$ names with independent costs and a shared budget constraint, show that the multiplier on the budget acts as a common shift in every name's alpha. What does that do to the set of names traded?"
      ],
      "source": {
        "label": "B&V exercise 3.36(d) (adapted) — conjugate of a power function; cost form motivated by Tóth et al. (2011) square-root impact",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      }
    },
    {
      "id": "cvx-functions-q4",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>B&V exercise 3.15 introduces the family $u_\\alpha(x)=(x^\\alpha-1)/\\alpha$ for $0<\\alpha\\le1$, with $u_0(x)=\\log x$ as the limit.</p><ol><li>Prove the limit, concavity and monotonicity. Then extend the family to $\\alpha<0$ and show that it stays concave.</li><li>Under geometric Brownian motion with drift $\\mu$, volatility $\\sigma$ and rate $r$, derive the optimal constant risky fraction for $u_\\alpha$. Show that full Kelly (log utility) corresponds to $\\alpha=0$ and that half-Kelly corresponds to $\\alpha=-1$, so B&V's family $0<\\alpha\\le1$ contains only strategies <em>more aggressive</em> than Kelly.</li><li>Now the debate. Kelly (1956) and Latané (1959) argue that maximizing expected log wealth is the right long-run criterion: it maximizes the asymptotic growth rate and, with probability tending to one, ends with more wealth than any essentially different strategy. Samuelson (1971, 1979) argues that this is a fallacy: an investor with any other utility should not maximize the geometric mean, however long the horizon. Lay out both arguments precisely.</li><li>Take a position for allocating capital across a book of equity strategies with estimated Sharpe ratios. Address estimation error and drawdown constraints, and say what MacLean, Thorp &amp; Ziemba (2010) and the risk-constrained Kelly formulation of Busseti, Ryu &amp; Boyd (2016) add.</li></ol>",
      "whyItMatters": "Sizing a book or a strategy allocation by growth optimality is common in practice. Knowing exactly what log utility does and does not guarantee, and how concavity of the objective interacts with estimation error, decides whether to use full, fractional or constrained Kelly.",
      "hints": [
        "For the limit, write $x^\\alpha=e^{\\alpha\\log x}$ and expand to first order in $\\alpha$. For concavity, $u_\\alpha''(x)=(\\alpha-1)x^{\\alpha-2}$.",
        "With constant fraction $\\pi$, terminal wealth is lognormal with log drift $r+\\pi(\\mu-r)-\\tfrac12\\pi^2\\sigma^2$. Maximize $\\mathbb E\\,u_\\alpha(W_T)$; the relative risk aversion is $1-\\alpha$.",
        "Samuelson's point is about expected utility, not about almost-sure growth: the strategy that wins with high probability can still have lower expected utility for an investor who is more (or less) risk-averse than log."
      ],
      "keyPoints": [
        "$\\lim_{\\alpha\\to0}(e^{\\alpha\\log x}-1)/\\alpha=\\log x$; $u_\\alpha'(x)=x^{\\alpha-1}>0$; $u_\\alpha''(x)=(\\alpha-1)x^{\\alpha-2}<0$ for $\\alpha<1$, so concave for all $\\alpha<1$, including $\\alpha<0$.",
        "Merton fraction $\\pi^\\star=(\\mu-r)/((1-\\alpha)\\sigma^2)$. Kelly is $\\alpha=0$; fraction $f$ of Kelly corresponds to relative risk aversion $1/f$, i.e. $\\alpha=1-1/f$ (half-Kelly at $\\alpha=-1$). B&V's range corresponds to leverage above Kelly.",
        "Pro-log: the growth rate is maximized, and the probability of outperforming any other fixed strategy tends to 1. This is a statement about the median and almost-sure behavior of compounded wealth.",
        "Contra (Samuelson): maximizing $\\mathbb E\\,u(W_T)$ for CRRA $u\\ne\\log$ gives a horizon-independent fraction different from Kelly. \"Winning with high probability\" does not imply higher expected utility, because the rare losing paths can be very costly for a more risk-averse investor.",
        "Practical synthesis: with estimation error in Sharpe ratios, full Kelly is badly overlevered (growth is a concave quadratic near its peak, and overbetting is penalized more than underbetting in the long run). Fractional Kelly or explicit drawdown-probability constraints (Busseti, Ryu & Boyd) keep the problem convex and address the risk objection."
      ],
      "followUps": [
        "Show that with Sharpe ratio $s$ estimated with standard error $\\delta$, the expected growth loss from using the estimated Kelly fraction is proportional to $\\delta^2$. What fraction of Kelly maximizes expected growth under this uncertainty?",
        "Write the log-optimal portfolio problem over historical scenarios in CVXPY and show which cone (exponential) it uses."
      ],
      "source": {
        "label": "B&V exercise 3.15 (adapted) — a family of concave utility functions",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      },
      "sides": [
        {
          "position": "Maximize expected log wealth: it maximizes the long-run growth rate and asymptotically dominates other strategies almost surely.",
          "refs": [
            {
              "label": "Kelly (1956) — A new interpretation of information rate",
              "url": "https://doi.org/10.1002/j.1538-7305.1956.tb03809.x"
            },
            {
              "label": "Latané (1959) — Criteria for choice among risky ventures",
              "url": "https://doi.org/10.1086/258157"
            }
          ]
        },
        {
          "position": "Maximizing the geometric mean is not justified by a long horizon: investors with other utilities should not do it, and almost-sure dominance does not imply higher expected utility.",
          "refs": [
            {
              "label": "Samuelson (1971) — The \"fallacy\" of maximizing the geometric mean in long sequences of investing or gambling",
              "url": "https://doi.org/10.1073/pnas.68.10.2493"
            },
            {
              "label": "Samuelson (1979) — Why we should not make mean log of wealth big though years to act are long",
              "url": "https://doi.org/10.1016/0378-4266(79)90023-2"
            }
          ]
        },
        {
          "position": "Synthesis: use growth as the objective but control risk explicitly (fractional Kelly, or convex drawdown-probability constraints), acknowledging both the good and bad properties of full Kelly.",
          "refs": [
            {
              "label": "MacLean, Thorp & Ziemba (2010) — Long-term capital growth: the good and bad properties of the Kelly and fractional Kelly capital growth criteria",
              "url": "https://doi.org/10.1080/14697688.2010.506108"
            },
            {
              "label": "Busseti, Ryu & Boyd (2016) — Risk-constrained Kelly gambling",
              "url": "https://doi.org/10.3905/joi.2016.25.3.118"
            }
          ]
        }
      ]
    },
    {
      "id": "cvx-functions-q5",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>For each chance constraint below, <strong>predict first</strong> whether the feasible set in $w$ is convex, then justify using §3.5 (log-concavity) or a direct argument.</p><ol><li>Execution noise: the realized portfolio is $w+\\varepsilon$ with $\\varepsilon$ Gaussian. Constraint: $\\Pr(w+\\varepsilon\\in S)\\ge0.95$, where $S$ is the (convex) polytope of risk limits.</li><li>Gaussian returns $r\\sim\\mathcal N(\\mu,\\Sigma)$: $\\Pr(r^Tw\\ge t)\\ge p$, for $p=0.95$ and for $p=0.3$.</li><li>Multivariate Student-t returns with 4 degrees of freedom, same constraint with $p=0.95$.</li><li>Historical scenarios with equal weights, same constraint with $p=0.95$.</li></ol><p>Then answer: which of the densities Gaussian, Laplace, Student-t, log-normal and uniform-on-a-box are log-concave? Where in your predictions was log-concavity the reason, and where was it irrelevant?</p>",
      "whyItMatters": "Probabilistic constraints are attractive in risk management, but they are convex only under specific structure. Knowing which structure (log-concavity, ellipticity, or neither) delivers convexity keeps you from posing problems a solver cannot actually solve.",
      "hints": [
        "Item 1 is B&V Example 3.43 (yield function): the integrand $\\mathbf 1_S(w+\\varepsilon)\\,p(\\varepsilon)$ is log-concave in $(w,\\varepsilon)$. Integrate out $\\varepsilon$.",
        "For elliptical returns, $\\Pr(r^Tw\\ge t)\\ge p$ is equivalent to $\\mu^Tw-t\\ge q_p\\|\\Sigma^{1/2}w\\|$ with $q_p$ a quantile of the standardized distribution. What is the sign of $q_p$ for $p=0.95$ and $p=0.3$?",
        "For log-concavity of the densities, check whether $\\log f$ is concave in the tails: polynomial tails give $\\log f\\sim-c\\log|x|$."
      ],
      "keyPoints": [
        "(1) Convex: the yield $Y(w)=\\Pr(w+\\varepsilon\\in S)$ is log-concave by the integration result, so $\\{Y\\ge0.95\\}=\\{\\log Y\\ge\\log0.95\\}$ is convex.",
        "(2) Equivalent to $\\mu^Tw-t\\ge\\Phi^{-1}(p)\\|\\Sigma^{1/2}w\\|$: a second-order cone constraint (convex) for $p\\ge1/2$. For $p=0.3$ the coefficient is negative and the set is generally nonconvex.",
        "(3) Convex for $p\\ge1/2$ by the same elliptical argument with the Student-t quantile, even though the Student-t density is not log-concave. Log-concavity is sufficient, not necessary.",
        "(4) Nonconvex in general: the constraint is a quantile (VaR) condition on the empirical distribution. A conservative convex substitute is a CVaR constraint.",
        "Gaussian, Laplace and uniform on a box are log-concave; Student-t and log-normal are not. Log-concavity was the reason only in (1). Ellipticity drove (2) and (3), and (4) has neither."
      ],
      "followUps": [
        "B&V exercise 3.53: the sum of independent log-concave random vectors has a log-concave density. Use it to say when a portfolio's idiosyncratic P&L has a log-concave density, and why that fails once you add a fat-tailed common factor.",
        "Consider a random right-hand side: $\\Pr(Aw\\succeq\\xi)\\ge p$ with $\\xi$ log-concave. Show convexity via the CDF result (Example 3.42) and give a portfolio interpretation."
      ],
      "source": {
        "label": "B&V Examples 3.42–3.43 and exercise 3.55 (adapted) — log-concave CDFs and yield functions",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      }
    },
    {
      "id": "cvx-functions-q6",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>B&V Example 3.25 shows that the conjugate of log-sum-exp $f(x)=\\log\\sum_ie^{x_i}$ is the negative entropy $\\sum_iy_i\\log y_i$ restricted to the probability simplex. Use this single fact to connect three places it shows up.</p><ol><li><strong>Risk.</strong> The entropic risk measure of a P&amp;L $X$ over scenarios with probabilities $q$ is $\\rho_\\gamma(X)=\\frac1\\gamma\\log\\sum_iq_ie^{-\\gamma X_i}$. Derive its dual representation as a supremum over reweighted probabilities $p$, penalized by $\\frac1\\gamma\\mathrm{KL}(p\\|q)$. Compare with the CVaR dual from the CVaR question in this module.</li><li><strong>Scenario views.</strong> Minimizing $\\mathrm{KL}(p\\|q)$ subject to linear views $Ap=b$ (as in entropy pooling) has a dual of the form $\\max_\\lambda\\ b^T\\lambda-\\log\\sum_iq_ie^{a_i^T\\lambda}$. Derive it and give the optimal $p$ (exponential tilting).</li><li><strong>Reinforcement learning.</strong> In entropy-regularized RL, the soft value is $V(s)=\\tau\\log\\sum_ae^{Q(s,a)/\\tau}$ and the policy is a softmax. Show that this is the same conjugate pair, and say what the temperature $\\tau$ corresponds to in items 1 and 2.</li></ol>",
      "whyItMatters": "One conjugate pair underlies exponential-utility risk, scenario reweighting for views and stress tests, and soft-max policies in RL. Recognizing it lets you move derivations and algorithms between finance and ML.",
      "hints": [
        "Write $\\log\\sum_iq_ie^{z_i}=\\sup_{p\\in\\Delta}\\{p^Tz-\\mathrm{KL}(p\\|q)\\}$. This is Example 3.25 with a shift by $\\log q$.",
        "For item 2, form the Lagrangian $\\sum_ip_i\\log(p_i/q_i)-\\lambda^T(Ap-b)$ with $p$ on the simplex, and minimize over $p$ using item 1.",
        "In RL, $\\max_\\pi\\{\\pi^TQ+\\tau H(\\pi)\\}=\\tau\\log\\sum_ae^{Q_a/\\tau}$, with maximizer $\\pi\\propto e^{Q/\\tau}$."
      ],
      "keyPoints": [
        "Variational formula: $\\log\\sum_iq_ie^{z_i}=\\max_{p\\in\\Delta}\\{p^Tz-\\mathrm{KL}(p\\|q)\\}$, maximized at $p_i\\propto q_ie^{z_i}$.",
        "Entropic risk: $\\rho_\\gamma(X)=\\sup_p\\{\\mathbb E_p[-X]-\\tfrac1\\gamma\\mathrm{KL}(p\\|q)\\}$, a convex (not coherent) risk measure. CVaR uses a hard box constraint on likelihood ratios; entropic risk uses a soft KL penalty.",
        "Entropy pooling dual: $g(\\lambda)=b^T\\lambda-\\log\\sum_iq_ie^{a_i^T\\lambda}$ (concave), with optimal $p_i^\\star\\propto q_ie^{a_i^T\\lambda^\\star}$. This is an exponential tilt of the prior scenarios.",
        "RL: soft value is $\\tau\\times$log-sum-exp of $Q/\\tau$; the policy is its gradient (softmax). The temperature $\\tau$ plays the role of $1/\\gamma$ in entropic risk: it is the price of deviating from the reference distribution.",
        "Common structure: a linear payoff plus an entropy or KL regularizer always gives log-sum-exp values and Gibbs/softmax optimizers."
      ],
      "followUps": [
        "Replace KL by a $\\chi^2$ divergence in item 1. What risk measure do you obtain, and how does it relate to a mean-variance penalty?",
        "In the Finance-ML module on portfolio construction (fml-portfolio-ml), where would an entropy-regularized allocation (softmax over strategy scores) be preferable to a hard optimizer, and why?"
      ],
      "source": {
        "label": "B&V Example 3.25 (conjugate of log-sum-exp), motivated by; RL link: Haarnoja, Tang, Abbeel & Levine (2017) — Reinforcement learning with deep energy-based policies",
        "url": "https://arxiv.org/abs/1702.08165",
        "relation": "motivated by"
      }
    },
    {
      "id": "cvx-functions-q7",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>A trading-cost model includes a fixed ticket charge: $f(x)=c\\,\\mathbf 1\\{x\\ne0\\}+a|x|+b|x|^{3/2}$ on $|x|\\le U$, per name. A colleague writes: <em>\"$f$ is not convex, so we replace it by its convex envelope, which is $\\frac cU|x|+a|x|+b|x|^{3/2}$. The relaxed problem is now exactly equivalent to the original, and we solve it with CVXPY.\"</em></p><ol><li>Is the colleague's function the convex envelope of $f$ on $[-U,U]$? Compute the true envelope (B&V exercise 3.30). Hint: find the tangent from the point $(0,0)$ to the graph of the continuous part.</li><li>Is the relaxed problem \"exactly equivalent\"? What does solving the relaxation give you (bound, feasible point, both, neither)? Explain using the relationship between a function, its envelope and their minima over a convex set.</li><li>For a 1,000-name rebalance, predict the qualitative difference between the relaxed solution and the true optimum (number of names traded, sizes). Propose a procedure that recovers good feasible solutions and a certificate of how far from optimal they are.</li><li>Does the convex envelope of a separable sum over a box equal the sum of the envelopes? Why does this matter here?</li></ol>",
      "whyItMatters": "Fixed costs, minimum tickets and per-order fees are common and nonconvex. Relaxing them is fine if you know what the relaxation guarantees; \"exactly equivalent\" claims lead to optimizers that trade hundreds of tiny positions.",
      "hints": [
        "On $[0,U]$ the envelope is $x\\cdot\\min_{y\\in[x,U]}\\frac{c+ay+by^{3/2}}{y}$ up to the tangent point, and equals $f$ beyond it. Minimize $c/y+a+b\\sqrt y$.",
        "The envelope is the largest convex minorant, so $\\min\\operatorname{env}f\\le\\min f$ over a convex set. When does equality hold, and when is the relaxed minimizer feasible for the original cost?",
        "For separable functions on a product set, the envelope separates. Think about which names end up with $0<|x_i|<y^\\star$ in the relaxed solution."
      ],
      "keyPoints": [
        "Tangent point $y^\\star=(2c/b)^{2/3}$ (if $\\le U$). Envelope slope $s^\\star=a+c/y^\\star+b\\sqrt{y^\\star}=a+\\tfrac32b\\sqrt{y^\\star}$. The envelope is $s^\\star|x|$ for $|x|\\le y^\\star$ and $f(x)$ beyond. If $y^\\star>U$, it is the chord to $(U,f(U))$.",
        "The colleague's function is convex and below $f$ but below the envelope too (looser). Both are relaxations: their minimum is a lower bound on the true optimal cost, not an equivalent problem.",
        "The relaxed solution is feasible (the constraints are unchanged), but its true cost includes $c$ for every nonzero trade. It typically trades many names in sizes below $y^\\star$, where the relaxation underestimates cost most.",
        "Procedure: solve the relaxation (bound), then round, e.g. drop trades below a threshold and re-solve with those names fixed, or use reweighted $\\ell_1$ iterations (as in Lobo, Fazel & Boyd 2007) or a MIO for exact. Report the true cost of the feasible point minus the relaxed bound as the certified gap.",
        "For separable functions on a box, the envelope of the sum is the sum of per-name envelopes, so the per-name tangent construction gives the exact envelope of the whole cost. With coupling (shared ticket budgets) this fails."
      ],
      "followUps": [
        "Use a Shapley-Folkman argument to bound the relaxation gap in terms of the number of coupling constraints rather than the number of names.",
        "Formulate the exact problem with binaries and the perspective reformulation of $b|x|^{3/2}$, and explain why it is tighter than a big-M formulation."
      ],
      "source": {
        "label": "B&V exercise 3.30 (adapted) — convex hull or envelope of a function; motivated by Lobo, Fazel & Boyd (2007) on fixed transaction costs",
        "url": "https://doi.org/10.1007/s10479-006-0145-1",
        "relation": "adapted from"
      }
    },
    {
      "id": "cvx-functions-q8",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>A PM asks for a portfolio that \"maximizes Sharpe, never had more than a 15% drawdown in the backtest window, keeps 95% CVaR under 3% daily, and pays realistic impact.\" Design a formulation that a convex solver (or a sequence of convex solves) can handle exactly, and make every curvature claim explicit. Use historical daily return scenarios $r_1,\\dots,r_T$ in order.</p><ol><li>Show that the <em>additive</em> drawdown $\\max_{s\\le t}\\big(P_s(w)-P_t(w)\\big)$, with $P_t(w)=\\sum_{u\\le t}r_u^Tw$, is convex in $w$. Write the drawdown cap with $O(T)$ auxiliary variables instead of $O(T^2)$ constraints.</li><li>For the <em>compounded</em> drawdown $1-\\min_{s\\le t}W_t/W_s$ with $W_t=\\prod_{u\\le t}(1+r_u^Tw)$, show that the drawdown function is not obviously convex. Then show that the constraint \"drawdown at most $d$\" is nonetheless convex, via logs. Classify the drawdown function (convex, quasiconvex, ...).</li><li>Combine the objective and constraints. Maximizing Sharpe is quasiconcave. Give two exact approaches: homogenization (with perspectives for the non-homogeneous cost and drawdown terms) and bisection (DQCP). State which constraints break the simple homogenization trick and why.</li><li>Critique the specification itself. What does an in-sample drawdown constraint do to out-of-sample behavior, and how would you validate it?</li></ol>",
      "whyItMatters": "PM requests mix ratios, path-dependent risk and costs. Turning them into a correct convex (or quasiconvex) program, and being honest about what in-sample path constraints mean, is the daily job of a portfolio-construction QR.",
      "hints": [
        "Each $P_s-P_t$ is linear in $w$, so the drawdown is a pointwise max of linear functions. For $O(T)$ variables, introduce a running maximum $M_t\\ge M_{t-1}$, $M_t\\ge P_t$, and impose $M_t-P_t\\le D$.",
        "$\\log W_s-\\log W_t=-\\sum_{u=s+1}^t\\log(1+r_u^Tw)$: a sum of convex functions of $w$. The drawdown fraction is a monotone transform of this.",
        "Homogenization sets $y=\\kappa w$, $\\kappa>0$. Linear constraints scale by $\\kappa$; a convex constraint $g(w)\\le0$ becomes $\\kappa g(y/\\kappa)\\le0$, a perspective."
      ],
      "keyPoints": [
        "Additive drawdown is a max of linear functions, hence convex and polyhedral. The running-max lift ($M_t\\ge M_{t-1}$, $M_t\\ge P_t$, $M_t-P_t\\le D$, $M_0\\ge 0$) is exact.",
        "Log-drawdown $\\max_{s\\le t}\\sum_{u=s+1}^t-\\log(1+r_u^Tw)$ is convex (a max of sums of convex functions) on the domain where all $1+r_u^Tw>0$. The fraction is $1-e^{-\\text{log-DD}}$, a monotone increasing transform, so the drawdown function is quasiconvex and the constraint $\\le d$ is the convex set $\\{\\text{log-DD}\\le-\\log(1-d)\\}$.",
        "CVaR cap: an LP by Rockafellar-Uryasev. Impact: $b|x|^{3/2}$ terms are convex (power cone).",
        "Max Sharpe by homogenization: minimize $y^T\\Sigma y$ subject to $\\mu^Ty=1$ and perspective versions of the convex constraints. This works because perspectives of convex functions are convex, but the log-drawdown and power-cost perspectives need exponential- or power-cone forms. Alternatively, bisect on the target Sharpe $s$ with feasibility problems $\\{\\mu^Tw\\ge s\\|\\Sigma^{1/2}w\\|,\\ \\text{constraints}\\}$ (DQCP).",
        "Critique: an in-sample drawdown cap is a constraint on one historical path. It overfits to that path's ordering of returns and gives no guarantee out of sample. Validate with block-bootstrap or CPCV paths and report the out-of-sample drawdown distribution, not the in-sample maximum."
      ],
      "followUps": [
        "Replace the historical drawdown cap by a constraint on CVaR of drawdown across bootstrap paths. Is it still convex in $w$?",
        "Use the purged/combinatorial cross-validation ideas from fml-cross-validation to choose the drawdown cap level. What exactly is the \"label\" and what leaks?"
      ],
      "source": {
        "label": "Original design question, informed by Agrawal & Boyd (2020) — Disciplined quasiconvex programming, and B&V §3.2.6 (perspective) and §3.4",
        "url": "https://doi.org/10.1007/s11590-020-01561-8",
        "relation": "original"
      }
    }
  ],
  "projects": [
    {
      "id": "cvx-functions-r1",
      "title": "Replicate Rockafellar & Uryasev (2000): minimum-CVaR versus minimum-variance portfolios",
      "level": "replication",
      "hours": "6–10",
      "paper": {
        "label": "Rockafellar & Uryasev (2000) — Optimization of conditional value-at-risk",
        "url": "https://doi.org/10.21314/JOR.2000.038"
      },
      "goal": "Reproduce the portfolio example of Rockafellar & Uryasev (2000). With normally distributed returns on three instruments (parameters given in the paper), the CVaR-minimizing portfolio computed by the scenario LP should approach the minimum-variance portfolio at the same expected-return constraint as the number of scenarios grows. Reproduce the tables of optimal weights, VaR and CVaR for the confidence levels and sample sizes the paper reports. Then break the equivalence with fat-tailed and skewed scenarios.",
      "data": "Simulation only: mean vector and covariance matrix of the three instruments as tabulated in the paper (a free preprint is on the University of Florida ISE site and the published version is in the Journal of Risk). Extension uses Ken French daily industry portfolios as real scenarios. Public data only.",
      "steps": [
        "Read the example section: record the instrument parameters, the expected-return constraint, the confidence levels and the sample sizes used, and the reported outputs (weights, VaR, CVaR, run statistics). Note any detail you must assume.",
        "Compute the analytic minimum-variance portfolio under the return constraint and its Gaussian VaR and CVaR (closed form) as the benchmark.",
        "Implement the Rockafellar-Uryasev LP in CVXPY; for each confidence level and sample size, draw scenarios (pseudo-random and, if the paper uses them, quasi-random sequences), solve, and record weights, zeta (VaR) and CVaR. Repeat over seeds for Monte Carlo error.",
        "Build the paper-versus-replication table and a convergence plot of weights toward the minimum-variance solution as N grows.",
        "Extension: replace the Gaussian by a multivariate Student-t with matched covariance and by a skewed mixture, and show the minimum-CVaR and minimum-variance portfolios separate; then repeat on historical industry scenarios."
      ],
      "deliverables": [
        "Script with fixed seeds and a config listing all parameters and assumptions.",
        "Side-by-side table: paper versus replication for weights, VaR and CVaR at each confidence level and sample size, with Monte Carlo standard errors.",
        "Convergence plot of LP weights toward minimum-variance weights versus N.",
        "One-page note on discrepancies and on the extension results."
      ],
      "acceptance": [
        "At the largest sample size, LP weights are within 0.01 (absolute, each instrument) of the analytic minimum-variance weights for every confidence level, averaged over at least 20 seeds.",
        "LP CVaR at the largest sample size matches the Gaussian closed-form CVaR of the minimum-variance portfolio within 2 Monte Carlo standard errors.",
        "Replicated weights and CVaR values match the paper within Monte Carlo error for at least two sample sizes, or the note explains the discrepancy (e.g. scenario-generation method).",
        "In the Student-t or skewed extension, the minimum-CVaR and minimum-variance weights differ by more than their Monte Carlo error for at least one instrument, and the note explains the direction of the difference."
      ],
      "extensions": [
        "Add the CVaR constraint version (maximize return subject to CVaR <= c) and verify the efficient frontiers coincide in the Gaussian case.",
        "Compare scenario counts needed for stable weights at alpha = 0.90, 0.95, 0.99, and relate them to the number of tail scenarios (1 - alpha) N."
      ]
    }
  ],
  "problems": [
    {
      "id": "cvx-functions-x1",
      "title": "Hessians of quadratic-over-linear and of portfolio volatility",
      "points": 8,
      "difficulty": 1,
      "source": {
        "label": "B&V §3.1.4 (second-order conditions) and §3.1.5 (quadratic-over-linear, norms)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Second-order checks of two functions that appear in every portfolio formulation: $f(x,y)=x^2/y$ on $y\\gt0$, and the ex-ante volatility $\\sigma(w)=\\sqrt{w^T\\Sigma w}$ with $\\Sigma\\succ0$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Compute $\\nabla^2 f$ for $f(x,y)=x^2/y$ and show it is PSD on $y\\gt0$. What is its rank, and which direction is flat?",
          "hints": [
            "Write the Hessian as a scalar times an outer product."
          ],
          "solution": "<p>$f_x=2x/y$, $f_y=-x^2/y^2$, $f_{xx}=2/y$, $f_{xy}=-2x/y^2$, $f_{yy}=2x^2/y^3$. Hence</p>$$\\nabla^2f(x,y)=\\frac{2}{y^3}\\begin{bmatrix}y^2&-xy\\\\-xy&x^2\\end{bmatrix}=\\frac{2}{y^3}\\begin{bmatrix}y\\\\-x\\end{bmatrix}\\begin{bmatrix}y\\\\-x\\end{bmatrix}^T\\succeq0\\quad(y\\gt0).$$<p>It has rank 1. The null direction is $(x,y)$ itself: $f$ is positively homogeneous of degree 1 ($f(tx,ty)=tf(x,y)$), so it is linear along rays through the origin. Example: at $(1.5,2)$ the Hessian is $\\begin{bmatrix}1&-0.75\\\\-0.75&0.5625\\end{bmatrix}$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Correct second derivatives"
            },
            {
              "pts": 1,
              "item": "Outer-product form, PSD for $y\\gt0$"
            },
            {
              "pts": 1,
              "item": "Rank 1, flat along rays (homogeneity)"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Show $\\sigma(w)$ is convex without computing a Hessian. Then compute $\\nabla^2\\sigma(w)$ for $w\\ne0$, show it is PSD and singular, and say where $\\sigma$ is not differentiable.",
          "hints": [
            "$\\sigma(w)=\\|L^Tw\\|_2$ with $\\Sigma=LL^T$.",
            "Differentiate $\\nabla\\sigma=\\Sigma w/\\sigma(w)$ once more."
          ],
          "solution": "<p>With $\\Sigma=LL^T$, $\\sigma(w)=\\|L^Tw\\|_2$, a norm composed with a linear map, hence convex.</p><p>$\\nabla\\sigma(w)=\\Sigma w/\\sigma(w)$. Differentiating,</p>$$\\nabla^2\\sigma(w)=\\frac{1}{\\sigma(w)}\\Big(\\Sigma-\\frac{\\Sigma ww^T\\Sigma}{w^T\\Sigma w}\\Big).$$<p>PSD: for any $z$, by Cauchy–Schwarz in the $\\Sigma$ inner product, $(z^T\\Sigma w)^2\\le(z^T\\Sigma z)(w^T\\Sigma w)$, so $z^T\\nabla^2\\sigma\\,z\\ge0$. Singular: $\\nabla^2\\sigma(w)\\,w=(\\Sigma w-\\Sigma w)/\\sigma=0$, again because $\\sigma$ is homogeneous of degree 1. $\\sigma$ is not differentiable at $w=0$ (it behaves like a cone point $\\|L^Tw\\|$ there); its subdifferential there is $\\{Lg:\\ \\|g\\|_2\\le1\\}$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Convexity via norm of a linear map"
            },
            {
              "pts": 1,
              "item": "Correct Hessian formula"
            },
            {
              "pts": 1,
              "item": "PSD by Cauchy–Schwarz, null direction $w$, nondifferentiable at 0"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Explain why, for a convex differentiable objective, a point with zero gradient is a global minimiser. Then give a function of one variable whose sublevel sets are all convex but which is not convex, with a numerical violation of the convexity inequality.",
          "hints": [
            "First-order condition: $f(y)\\ge f(x)+\\nabla f(x)^T(y-x)$."
          ],
          "solution": "<p>For convex differentiable $f$, $f(y)\\ge f(x)+\\nabla f(x)^T(y-x)$ for all $y$ (the tangent plane is a global underestimator). If $\\nabla f(x)=0$ this reads $f(y)\\ge f(x)$ for all $y$.</p><p>$f(x)=\\sqrt{|x|}$ has sublevel sets $\\{|x|\\le\\alpha^2\\}$, intervals, so it is quasiconvex. It is not convex: with $x=0$, $y=1$, $\\theta=\\tfrac34$, the point $0.25$ has $f(0.25)=0.5$ while $\\tfrac34f(0)+\\tfrac14f(1)=0.25\\lt0.5$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Tangent-plane argument"
            },
            {
              "pts": 1,
              "item": "Valid quasiconvex non-convex example with a numerical violation"
            }
          ]
        }
      ],
      "takeaway": "Homogeneous convex functions like volatility and $x^2/y$ have singular Hessians along rays: convexity is \"PSD\", not \"PD\". Convex sublevel sets alone give only quasiconvexity."
    },
    {
      "id": "cvx-functions-x2",
      "title": "Jensen, volatility drag and the diversification return",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "B&V §3.1.8 (Jensen's inequality) and the log-normal example in the EE364a functions deck",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Let $R\\gt0$ be a gross return. Long-run wealth grows at $\\mathbb E\\log R$, while the expected return is $\\log\\mathbb E R$ in log units. Throughout, assume log-normal returns or continuously rebalanced geometric Brownian motion (GBM) unless told otherwise.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "If $\\log R\\sim N(m,s^2)$, compute $\\log\\mathbb E R-\\mathbb E\\log R$. Show the sign agrees with Jensen's inequality and give the value at $s=30\\%$.",
          "hints": [
            "Use the normal moment-generating function: $\\mathbb E e^{X}=e^{m+s^2/2}$."
          ],
          "solution": "<p>$\\mathbb E\\log R=m$ and $\\mathbb E R=\\mathbb E e^{\\log R}=e^{m+s^2/2}$, so $\\log\\mathbb E R=m+s^2/2$ and the gap is</p>$$\\log\\mathbb E R-\\mathbb E\\log R=\\frac{s^2}{2}.$$<p>Jensen for the concave $\\log$: $\\mathbb E\\log R\\le\\log\\mathbb E R$, so the gap must be $\\ge0$: consistent. At $s=0.3$ the gap is $0.045$, i.e. 4.5% per year of \"volatility drag\".</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\mathbb E R=e^{m+s^2/2}$"
            },
            {
              "pts": 1,
              "item": "Gap $s^2/2$ and agreement with Jensen (log concave)"
            },
            {
              "pts": 1,
              "item": "Value 4.5% at 30% vol"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Two uncorrelated GBM assets each have drift $\\mu=8\\%$ and volatility $30\\%$. Compute the growth rate $g=\\mu-\\sigma^2/2$ of each asset and of the continuously rebalanced 50/50 portfolio. Then prove that for any long-only weights $w$ summing to 1, the diversification return $\\Delta=g_p-\\sum_iw_ig_i$ is nonnegative, where $g_p=w^T\\mu-\\tfrac12w^T\\Sigma w$ is the growth rate of the continuously rebalanced portfolio.",
          "hints": [
            "$g_p-\\sum_iw_ig_i=\\tfrac12\\big(\\sum_iw_i\\sigma_i^2-w^T\\Sigma w\\big)$.",
            "Bound $w^T\\Sigma w\\le(\\sum_iw_i\\sigma_i)^2$ and use Jensen on $x\\mapsto x^2$."
          ],
          "solution": "<p>Each asset: $g=0.08-0.09/2=3.5\\%$. Portfolio: $\\mu_p=8\\%$, $\\sigma_p^2=0.25\\cdot0.09+0.25\\cdot0.09=0.045$, so $g_p=0.08-0.0225=5.75\\%$: a diversification return of $2.25\\%$ per year with no change in expected arithmetic return.</p><p>General proof: $g_p-\\sum_iw_ig_i=\\tfrac12\\big(\\sum_iw_i\\sigma_i^2-w^T\\Sigma w\\big)$ since the drift terms cancel. By Cauchy–Schwarz on correlations $|\\Sigma_{ij}|\\le\\sigma_i\\sigma_j$, so $w^T\\Sigma w\\le(\\sum_iw_i\\sigma_i)^2$ for $w\\succeq0$. By Jensen (convexity of $x^2$, weights $w_i$ summing to 1), $(\\sum_iw_i\\sigma_i)^2\\le\\sum_iw_i\\sigma_i^2$. Hence</p>$$g_p-\\sum_iw_ig_i=\\tfrac12\\Big(\\sum_iw_i\\sigma_i^2-w^T\\Sigma w\\Big)\\ge0,$$<p>with equality iff all held assets have equal volatility and are perfectly correlated.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Asset growth 3.5%"
            },
            {
              "pts": 1,
              "item": "Portfolio growth 5.75% (variance 0.045)"
            },
            {
              "pts": 2,
              "item": "Proof via the two inequalities (correlation bound and Jensen for $x^2$) with the equality case"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "A PM claims the 2.25% is \"rebalancing alpha\". In one or two sentences, say precisely what it is and what it is not.",
          "hints": [
            "Compare expected arithmetic returns of the portfolio and of the assets."
          ],
          "solution": "<p>It is the gap between the portfolio's growth rate and the weighted average of the components' growth rates, which comes from lower portfolio variance (a Jensen/variance effect). It is not extra expected return: the portfolio's arithmetic mean is still 8%, the same as each asset. Expected terminal wealth is $e^{0.08T}$ either way; what rises is the median (typical) outcome, because the median grows at $g$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Identifies it as a growth-rate (variance) effect"
            },
            {
              "pts": 1,
              "item": "States it is not higher expected arithmetic return / not free alpha"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Critique: the formula $g\\approx\\mu-\\sigma^2/2$ relies on log-normality. For a one-period asset with return $+60\\%$ or $-50\\%$ with equal probability, compute the exact $\\mathbb E\\log(1+r)$, the approximation $\\mu-\\sigma^2/2$, and explain the discrepancy.",
          "hints": [
            "$\\mu=5\\%$, $\\sigma=55\\%$.",
            "Expand $\\log(1+r)$ to fourth order around 0."
          ],
          "solution": "<p>Exact: $\\mathbb E\\log(1+r)=\\tfrac12(\\log1.6+\\log0.5)=\\tfrac12(0.4700-0.6931)=-0.1116$. Moments: $\\mu=0.05$, $\\sigma=0.55$, so the approximation gives $0.05-0.15125=-0.1013$. The approximation overstates growth by about 1 percentage point.</p><p>Reason: $\\log(1+r)=r-\\tfrac{r^2}{2}+\\tfrac{r^3}{3}-\\tfrac{r^4}{4}+\\dots$; the quadratic approximation drops the skewness and kurtosis terms, which matter when single-period moves are large (or returns are fat-tailed or discretely rebalanced). For large drawdowns the log penalty is much more severe than quadratic, so Kelly-type sizing based on $\\mu-\\sigma^2/2$ is too aggressive when tails are heavy.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Exact value $-0.1116$"
            },
            {
              "pts": 1,
              "item": "Approximation $-0.1013$"
            },
            {
              "pts": 1,
              "item": "Explains via higher-order terms (skewness/kurtosis, large discrete moves)"
            }
          ]
        }
      ],
      "takeaway": "Jensen's inequality for $\\log$ is the whole theory of volatility drag: growth is mean minus half variance, and diversification raises growth without raising expected return."
    },
    {
      "id": "cvx-functions-x3",
      "title": "Pointwise max, smooth max and the composition rules",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "B&V Example 3.6 (sum of r largest components) and §3.2.3–3.2.4 (pointwise supremum, composition)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Let $x=(3,-1,4,1,-5)$ where needed. Risk teams use \"top-$r$ concentration\" limits, smooth approximations of maxima, and penalties on deviations from a risk target.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Show that $f_r(x)=\\sum_{i=1}^rx_{[i]}$ (sum of the $r$ largest entries) is convex and piecewise linear, compute $f_2(x)$ and $f_3(x)$, and write a constraint \"the 10 largest weights sum to at most 40%\" in a form a convex solver accepts (without introducing integer variables).",
          "hints": [
            "Write $f_r$ as a maximum over index sets of size $r$."
          ],
          "solution": "<p>$f_r(x)=\\max\\{\\sum_{i\\in I}x_i:\\ I\\subseteq\\{1,\\dots,n\\},\\ |I|=r\\}$, a pointwise maximum of $\\binom nr$ linear functions, hence convex and piecewise linear.</p><p>$x$ sorted: $4,3,1,-1,-5$. $f_2=4+3=7$, $f_3=8$.</p><p>The limit $f_{10}(w)\\le0.4$ is a convex constraint. Writing it literally needs $\\binom{n}{10}$ linear inequalities $\\sum_{i\\in I}w_i\\le0.4$; in practice it is passed as the atom <code>sum_largest(w, 10) &lt;= 0.4</code>, which the modelling layer expands with $O(n)$ auxiliary variables (that expansion comes from LP duality, covered in the duality module). On gross exposure use $|w|$ inside: $f_{10}(|w|)$ is convex because $f_{10}$ is convex and nondecreasing in each argument and $|w_i|$ is convex.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Max over subsets, so convex piecewise linear"
            },
            {
              "pts": 1,
              "item": "$f_2=7$, $f_3=8$"
            },
            {
              "pts": 1,
              "item": "Constraint written as a convex atom (or exponential family of inequalities), with the $|w|$ composition justified"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "For temperature $\\tau\\gt0$ let $g_\\tau(x)=\\tau\\log\\sum_{i=1}^ne^{x_i/\\tau}$. Prove $\\max_ix_i\\le g_\\tau(x)\\le\\max_ix_i+\\tau\\log n$. Evaluate $g_1$ at the given $x$ and check the bounds. What does the gradient of $g_\\tau$ converge to as $\\tau\\to0$?",
          "hints": [
            "Bound the sum below by its largest term and above by $n$ times its largest term."
          ],
          "solution": "<p>Let $M=\\max_ix_i$. Then $e^{M/\\tau}\\le\\sum_ie^{x_i/\\tau}\\le ne^{M/\\tau}$. Taking $\\tau\\log$: $M\\le g_\\tau(x)\\le M+\\tau\\log n$.</p><p>At $x=(3,-1,4,1,-5)$, $\\tau=1$: $g_1=4+\\log(1+e^{-1}+e^{-3}+e^{-5}+e^{-9})=4+\\log(1.4194)\\approx4.354$, within $[4,\\ 4+\\log5]=[4,\\ 5.609]$.</p><p>$\\nabla g_\\tau(x)=\\operatorname{softmax}(x/\\tau)$, with entries $e^{x_i/\\tau}/\\sum_je^{x_j/\\tau}$. As $\\tau\\to0$ it converges to the indicator vector of the argmax (here $e_3$), or to a uniform split among ties: the smooth max becomes the hard max, and its gradient becomes a subgradient of $\\max$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Proof of the two bounds"
            },
            {
              "pts": 1,
              "item": "Value $\\approx4.354$ and bound check"
            },
            {
              "pts": 1,
              "item": "Gradient is softmax, converging to the argmax indicator"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Classify each as convex or not, using composition rules or a counterexample: (i) $\\phi_1(w)=\\big(\\sigma(w)-\\sigma_{\\rm tgt}\\big)^2$ with $\\sigma(w)=\\|L^Tw\\|_2$ and $\\sigma_{\\rm tgt}\\gt0$; (ii) $\\phi_2(w)=\\big(\\sigma(w)-\\sigma_{\\rm tgt}\\big)_+^2$; (iii) $\\phi_3(w)=\\max_{\\Sigma\\in\\mathcal U}w^T\\Sigma w$ for an arbitrary, possibly nonconvex, set $\\mathcal U\\subseteq\\mathbb S^n_+$. Critique: what breaks (iii) if $\\mathcal U$ contains an indefinite matrix?",
          "hints": [
            "For (i), take $n=1$, $L=1$, $\\sigma_{\\rm tgt}=1$ and test $w=-1,0,1$.",
            "For (ii), $h(z)=(z)_+^2$ is convex and nondecreasing."
          ],
          "solution": "<p>(i) Not convex. With $n=1$, $\\sigma(w)=|w|$, $\\sigma_{\\rm tgt}=1$: $\\phi_1(\\pm1)=0$ but $\\phi_1(0)=1\\gt0=\\tfrac12\\phi_1(-1)+\\tfrac12\\phi_1(1)$. The composition rule fails because $h(z)=(z-\\sigma_{\\rm tgt})^2$ is convex but not monotone, and $\\sigma$ is convex, not affine.</p><p>(ii) Convex: $h(z)=(z-\\sigma_{\\rm tgt})_+^2$ is convex and nondecreasing, and $\\sigma$ is convex, so $h\\circ\\sigma$ is convex. It penalises only risk above target (DCP form <code>square(pos(norm(L.T@w) - s))</code>).</p><p>(iii) Convex for any $\\mathcal U\\subseteq\\mathbb S^n_+$: each $w\\mapsto w^T\\Sigma w$ is convex when $\\Sigma\\succeq0$, and a pointwise supremum of convex functions is convex, regardless of the index set's shape.</p><p>Critique: if $\\mathcal U$ contains an indefinite $\\Sigma_0$, the function $w^T\\Sigma_0w$ is not convex, and the supremum can lose convexity (e.g. $\\mathcal U=\\{\\Sigma_0\\}$ with $\\Sigma_0=\\operatorname{diag}(1,-1)$ gives the saddle $w_1^2-w_2^2$). This is the practical danger of stress matrices assembled from hand-edited correlations.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "(i) counterexample and the reason (non-monotone outer function)"
            },
            {
              "pts": 1,
              "item": "(ii) convex via nondecreasing convex outer function"
            },
            {
              "pts": 1,
              "item": "(iii) convex as a supremum of convex functions for any index set"
            },
            {
              "pts": 1,
              "item": "Indefinite member breaks convexity, with an example"
            }
          ]
        }
      ],
      "takeaway": "Sup of convex is convex whatever you index over; composition needs monotonicity of the outer function, which is why \"distance from target risk\" must be one-sided to be convex."
    },
    {
      "id": "cvx-functions-x4",
      "title": "Conjugates: log barrier, gross-leverage support function and biconjugates",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "B&V §3.3.1 (conjugate function; Examples 3.21, 3.24) and §3.3.2 (Fenchel's inequality, conjugate of the conjugate)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Recall $f^*(y)=\\sup_x\\big(y^Tx-f(x)\\big)$, which is convex for every $f$, and $f^{**}=f$ for closed convex $f$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the conjugate of the log barrier $f(x)=-\\sum_{i=1}^n\\log x_i$ on $\\mathbb R^n_{++}$, including its domain. Check your formula at $n=1$, $y=-2$.",
          "hints": [
            "The problem separates by coordinate. For $y_i\\ge0$, let $x_i\\to\\infty$."
          ],
          "solution": "<p>The supremum separates: $f^*(y)=\\sum_i\\sup_{x_i\\gt0}(y_ix_i+\\log x_i)$. If $y_i\\ge0$, the expression tends to $+\\infty$ as $x_i\\to\\infty$. If $y_i\\lt0$ it is strictly concave with stationary point $y_i+1/x_i=0$, i.e. $x_i=-1/y_i$, giving $-1+\\log(-1/y_i)=-1-\\log(-y_i)$. Hence</p>$$f^*(y)=-n-\\sum_{i=1}^n\\log(-y_i),\\qquad\\operatorname{dom}f^*=\\{y:\\ y\\prec0\\}.$$<p>Check: $n=1$, $y=-2$: $\\sup_x(-2x+\\log x)$ at $x=\\tfrac12$ is $-1+\\log\\tfrac12=-1.693=-1-\\log2$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Separation and $+\\infty$ for $y_i\\ge0$"
            },
            {
              "pts": 1,
              "item": "Stationary point $x_i=-1/y_i$"
            },
            {
              "pts": 1,
              "item": "Formula and domain $y\\prec0$"
            },
            {
              "pts": 1,
              "item": "Numerical check"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Let $I_L(w)$ be the indicator of the gross-leverage ball $\\{\\|w\\|_1\\le L\\}$. Compute $I_L^*(\\alpha)$ and interpret it as the best expected return a gross-$L$ book can achieve with alpha vector $\\alpha$. Which portfolio attains it, and why is that portfolio unrealistic?",
          "hints": [
            "The conjugate of an indicator is the support function $\\sup_{w\\in C}\\alpha^Tw$."
          ],
          "solution": "<p>$I_L^*(\\alpha)=\\sup_{\\|w\\|_1\\le L}\\alpha^Tw=L\\|\\alpha\\|_\\infty$, since $\\|\\cdot\\|_\\infty$ is the dual norm of $\\|\\cdot\\|_1$. It is the maximum expected return of a book with gross exposure at most $L$ and no other constraints.</p><p>Attained by $w=L\\operatorname{sign}(\\alpha_k)e_k$ with $k=\\arg\\max_i|\\alpha_i|$: everything in the single name with the largest absolute alpha. It is unrealistic because the $\\ell_1$ ball's vertices are single-name portfolios: without a risk term or position limits, a linear objective over a polytope sits at a vertex, so pure alpha maximisation under a gross cap concentrates completely.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Support function equals $L\\|\\alpha\\|_\\infty$ (dual norm)"
            },
            {
              "pts": 1,
              "item": "Maximiser is a single-name position"
            },
            {
              "pts": 1,
              "item": "Explains vertex solution and the need for risk/position limits"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Critique and compute: $f(x)=(x^2-1)^2$ on $\\mathbb R$ is not convex. Find $f^{**}$ (justify, you need not compute $f^*$ in closed form), compare $\\min f$ with $\\min f^{**}$ and their minimiser sets, and explain what this implies for \"convexifying\" a nonconvex cost (e.g. a fixed ticket charge) by its biconjugate.",
          "hints": [
            "$f^{**}$ is the largest closed convex function below $f$ (the convex envelope).",
            "Where is $f''\\ge0$? Check the tangent line at $x=\\pm1$."
          ],
          "solution": "<p>$f^{**}$ is the convex envelope of $f$. $f''(x)=12x^2-4\\ge0$ iff $|x|\\ge1/\\sqrt3$, so $f$ is convex on $|x|\\ge1$. At $x=\\pm1$, $f=0$ and $f'=0$, so the horizontal line $0$ supports $f$ at both points, and $f\\ge0$ everywhere. Hence</p>$$f^{**}(x)=\\begin{cases}0,&|x|\\le1,\\\\(x^2-1)^2,&|x|\\gt1.\\end{cases}$$<p>(A numerical double-Legendre transform confirms $f^{**}(0.5)=0$, $f^{**}(1.5)=1.5625$.)</p><p>$\\min f=\\min f^{**}=0$: the value is preserved. But $\\arg\\min f=\\{-1,1\\}$ while $\\arg\\min f^{**}=[-1,1]$, which includes $x=0$ where $f(0)=1$. Implication: replacing a nonconvex cost by its convex envelope gives a valid lower bound and the correct optimal <em>value</em> in simple cases, but a solver may return a point in the interior of the convexified region whose true cost is much higher (for a fixed charge: many small trades priced as if the fixed cost were spread linearly). The relaxed solution must be checked against, or rounded back to, the original cost.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Identifies $f^{**}$ as the convex envelope"
            },
            {
              "pts": 1,
              "item": "Correct piecewise formula with the tangent argument"
            },
            {
              "pts": 1,
              "item": "Same minimum value, larger minimiser set including $x=0$"
            },
            {
              "pts": 1,
              "item": "Consequence for convexified costs: lower bound, solutions may be infeasible/expensive in the original model"
            }
          ]
        }
      ],
      "takeaway": "Conjugates of indicators are support functions (gross cap gives $L\\|\\alpha\\|_\\infty$); biconjugates are convex envelopes, which keep the optimal value but can enlarge the set of minimisers."
    },
    {
      "id": "cvx-functions-x5",
      "title": "Internal rate of return is quasiconcave, not concave",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "B&V Example 3.34 (internal rate of return)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>For a cash flow $x=(x_0,\\dots,x_n)$ with $x_0\\lt0$ and $\\sum_ix_i\\gt0$, let $\\mathrm{PV}(x,r)=\\sum_{i=0}^n(1+r)^{-i}x_i$ and $\\mathrm{IRR}(x)=\\inf\\{r\\ge0:\\ \\mathrm{PV}(x,r)=0\\}$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that for every $R\\ge0$, $\\{x:\\ \\mathrm{IRR}(x)\\ge R\\}$ (within the domain) is an intersection of open halfspaces. Conclude that IRR is quasiconcave.",
          "hints": [
            "$\\mathrm{PV}(x,0)\\gt0$ and $\\mathrm{PV}$ is continuous in $r$. What does \"no root before $R$\" mean?"
          ],
          "solution": "<p>$\\mathrm{PV}(x,0)=\\sum_ix_i\\gt0$ and $\\mathrm{PV}(x,\\cdot)$ is continuous. $\\mathrm{IRR}(x)\\ge R$ means there is no root in $[0,R)$, which (by the intermediate value theorem and $\\mathrm{PV}(x,0)\\gt0$) is equivalent to $\\mathrm{PV}(x,r)\\gt0$ for all $0\\le r\\lt R$. Hence</p>$$\\{x:\\ \\mathrm{IRR}(x)\\ge R\\}=\\bigcap_{0\\le r\\lt R}\\Big\\{x:\\ \\sum_{i}(1+r)^{-i}x_i\\gt0\\Big\\}$$<p>(intersected with the convex domain). For each fixed $r$ the condition is linear in $x$: an open halfspace. An intersection of convex sets is convex, so all superlevel sets of IRR are convex: IRR is quasiconcave.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Equivalence $\\mathrm{IRR}\\ge R\\iff\\mathrm{PV}(x,r)\\gt0$ on $[0,R)$, using continuity"
            },
            {
              "pts": 1,
              "item": "Each condition is a halfspace in $x$"
            },
            {
              "pts": 1,
              "item": "Intersection is convex"
            },
            {
              "pts": 1,
              "item": "Superlevel sets convex implies quasiconcave"
            }
          ]
        },
        {
          "label": "b",
          "points": 2,
          "prompt": "Compute $\\mathrm{IRR}(-100,60,60)$ in closed form.",
          "hints": [
            "Put $u=1/(1+r)$ and solve the quadratic."
          ],
          "solution": "<p>$-100+60u+60u^2=0\\iff3u^2+3u-5=0\\iff u=\\dfrac{-3+\\sqrt{69}}{6}\\approx0.88443$. So $r=1/u-1\\approx13.07\\%$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Quadratic in $u$"
            },
            {
              "pts": 1,
              "item": "$r\\approx13.07\\%$"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Let $x=(-100,0,121)$ and $y=(-100,150,0)$. Compute their IRRs and the IRR of the midpoint $\\tfrac12(x+y)$. Show IRR is not concave, and check that the quasiconcavity inequality holds.",
          "hints": [
            "Midpoint is $(-100,75,60.5)$: solve $60.5u^2+75u-100=0$."
          ],
          "solution": "<p>$\\mathrm{IRR}(x)$: $121/(1+r)^2=100\\Rightarrow r=10\\%$. $\\mathrm{IRR}(y)$: $150/(1+r)=100\\Rightarrow r=50\\%$. Midpoint $(-100,75,60.5)$: $u=\\dfrac{-75+\\sqrt{5625+24200}}{121}=\\dfrac{-75+172.70}{121}\\approx0.8074$, $r\\approx23.85\\%$.</p><p>Concavity would require $\\mathrm{IRR}(\\text{mid})\\ge\\tfrac12(10\\%+50\\%)=30\\%$; but $23.85\\%\\lt30\\%$, so IRR is not concave. Quasiconcavity requires $\\mathrm{IRR}(\\text{mid})\\ge\\min(10\\%,50\\%)=10\\%$: holds.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "IRRs 10% and 50%"
            },
            {
              "pts": 1,
              "item": "Midpoint IRR $\\approx23.85\\%$"
            },
            {
              "pts": 1,
              "item": "Fails concavity, satisfies quasiconcavity"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Critique: the cash flow $(-100,230,-132)$ (an investment with a clean-up cost) lies outside the domain above. Compute its PV at $r=0,5\\%,10\\%,15\\%,20\\%$, discuss what \"the IRR\" means, and explain why ranking projects or strategies by IRR is unreliable compared with PV at the actual cost of capital.",
          "hints": [
            "Factor $-100+230u-132u^2$."
          ],
          "solution": "<p>$\\mathrm{PV}(r)=-100+230u-132u^2$ with $u=1/(1+r)$; roots $u=10/11$ and $u=5/6$, i.e. $r=10\\%$ and $r=20\\%$. Values: $r=0$: $-2$; $5\\%$: $-0.68$; $10\\%$: $0$; $15\\%$: $+0.19$; $20\\%$: $0$. Here $\\sum x_i=-2\\lt0$, so the domain assumption fails and there are two IRRs (B&V's definition would pick 10%).</p><p>An IRR of 10% or 20% suggests an attractive project, yet at a 5% cost of capital PV is negative: you lose money. Quasiconcavity and uniqueness of IRR depend on one sign change (an outlay followed by inflows); with several sign changes (strategies with financing legs, clean-up costs, margin calls) IRR can be multiple, nonexistent or misleading. Rank by PV (or NPV) at the relevant discount rate, which is linear in the cash flows.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "PV values and the two roots 10%, 20%"
            },
            {
              "pts": 1,
              "item": "Notes domain assumption fails ($\\sum x_i\\lt0$), multiple IRRs"
            },
            {
              "pts": 1,
              "item": "Explains why PV at cost of capital is the right criterion"
            }
          ]
        }
      ],
      "takeaway": "Ratios and rates such as IRR or Sharpe are typically quasiconcave: their superlevel sets are intersections of halfspaces, so bisection works, but averages of good projects can look worse than the average of their IRRs."
    },
    {
      "id": "cvx-functions-x6",
      "title": "log det: concavity, Gaussian covariance estimation and the T < n failure",
      "points": 14,
      "difficulty": 3,
      "source": {
        "label": "B&V §3.1.5 (log-determinant example) and §7.1.1 (covariance estimation for Gaussian variables)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Gaussian maximum likelihood for a covariance matrix with sample covariance $S\\succeq0$ (zero mean, $T$ observations) maximises, over the precision matrix $K=\\Sigma^{-1}\\succ0$,</p>$$\\ell(K)=\\log\\det K-\\operatorname{tr}(SK)$$<p>(up to constants and a factor $T/2$).</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Prove that $\\log\\det$ is concave on $\\mathbb S^n_{++}$ by restriction to a line: for $X\\succ0$ and symmetric $V$, express $g(t)=\\log\\det(X+tV)$ through eigenvalues and show $g''(t)\\le0$.",
          "hints": [
            "Factor $X+tV=X^{1/2}(I+tX^{-1/2}VX^{-1/2})X^{1/2}$."
          ],
          "solution": "<p>On the interval where $X+tV\\succ0$:</p>$$g(t)=\\log\\det X+\\log\\det(I+tM),\\qquad M=X^{-1/2}VX^{-1/2}\\in\\mathbb S^n.$$<p>With eigenvalues $\\lambda_i$ of $M$, $\\det(I+tM)=\\prod_i(1+t\\lambda_i)$, so</p>$$g(t)=\\log\\det X+\\sum_i\\log(1+t\\lambda_i),\\quad g'(t)=\\sum_i\\frac{\\lambda_i}{1+t\\lambda_i},\\quad g''(t)=-\\sum_i\\frac{\\lambda_i^2}{(1+t\\lambda_i)^2}\\le0.$$<p>$g$ is concave on every line through the domain, so $\\log\\det$ is concave (B&V: convexity is checked along lines).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Factorisation through $X^{1/2}$"
            },
            {
              "pts": 1,
              "item": "Eigenvalue expression of $g(t)$"
            },
            {
              "pts": 1,
              "item": "$g''\\le0$"
            },
            {
              "pts": 1,
              "item": "Restriction-to-line argument concludes concavity"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Using $\\nabla\\log\\det X=X^{-1}$ and the first-order condition for concave functions, show $\\log\\det K\\le-\\log\\det S+\\operatorname{tr}(SK)-n$ for $S\\succ0$, and deduce that the ML estimate is $K^\\star=S^{-1}$. Evaluate $K^\\star$ and $\\ell(K^\\star)$ for $S=\\begin{bmatrix}0.04&0.02\\\\0.02&0.04\\end{bmatrix}$.",
          "hints": [
            "Apply $\\log\\det Y\\le\\log\\det X+\\operatorname{tr}(X^{-1}(Y-X))$ with $X=S^{-1}$, $Y=K$."
          ],
          "solution": "<p>For concave differentiable $h$, $h(Y)\\le h(X)+\\langle\\nabla h(X),Y-X\\rangle$. With $h=\\log\\det$, $X=S^{-1}$, $Y=K$:</p>$$\\log\\det K\\le\\log\\det S^{-1}+\\operatorname{tr}\\big(S(K-S^{-1})\\big)=-\\log\\det S+\\operatorname{tr}(SK)-n.$$<p>Rearranged: $\\ell(K)=\\log\\det K-\\operatorname{tr}(SK)\\le-\\log\\det S-n=\\ell(S^{-1})$, with equality at $K=S^{-1}$. So $K^\\star=S^{-1}$, i.e. $\\hat\\Sigma=S$.</p><p>Numbers: $\\det S=0.0016-0.0004=0.0012$, $K^\\star=\\dfrac{1}{0.0012}\\begin{bmatrix}0.04&-0.02\\\\-0.02&0.04\\end{bmatrix}=\\begin{bmatrix}33.33&-16.67\\\\-16.67&33.33\\end{bmatrix}$, and $\\ell(K^\\star)=-\\log0.0012-2\\approx4.725$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "First-order (tangent) inequality for concave log det"
            },
            {
              "pts": 1,
              "item": "Inequality rearranged to $\\ell(K)\\le\\ell(S^{-1})$"
            },
            {
              "pts": 1,
              "item": "$K^\\star=S^{-1}$"
            },
            {
              "pts": 1,
              "item": "Numerical $K^\\star$ and $\\ell(K^\\star)\\approx4.725$"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Now $T\\lt n$: take $S=vv^T$ with $v=(0.2,0.1)$ (one observation, two assets). Show $\\sup_K\\ell(K)=+\\infty$ by exhibiting a family $K_t$, and identify the portfolio whose estimated variance goes to zero. Why is this dangerous for an optimiser?",
          "hints": [
            "Let $u\\perp v$ be a unit vector and try $K_t=t\\,uu^T+c\\,\\hat v\\hat v^T$ with $\\hat v=v/\\|v\\|$."
          ],
          "solution": "<p>Let $\\hat v=v/\\|v\\|$ and $u=(1,-2)/\\sqrt5\\perp v$. For $K_t=t\\,uu^T+c\\,\\hat v\\hat v^T$: $\\log\\det K_t=\\log t+\\log c$ and $\\operatorname{tr}(SK_t)=c\\,(v^T\\hat v)^2=c\\|v\\|^2=0.05c$. So $\\ell(K_t)=\\log t+\\log c-0.05c$, which tends to $+\\infty$ as $t\\to\\infty$ (best $c=20$). The ML \"estimate\" puts infinite precision, i.e. zero variance, on the direction $u$: the portfolio long 1 unit of asset 1 and short 2 of asset 2, which had zero return in the single observation.</p><p>Danger: a mean–variance optimiser using such an estimate sees a riskless portfolio $u$ and will lever it without bound (or up to other constraints). With $T\\lt n$ there is always an $(n-T)$-dimensional subspace of apparently riskless portfolios.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Valid family with $\\ell\\to\\infty$"
            },
            {
              "pts": 1,
              "item": "Zero-variance portfolio $u\\propto(1,-2)$"
            },
            {
              "pts": 1,
              "item": "Explains leverage on spurious riskless directions"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Fix: maximise $\\log\\det K-\\operatorname{tr}\\big((S+\\rho I)K\\big)$ for $\\rho\\gt0$. Give the solution, explain why it is always finite, and evaluate the smallest predicted variance for the data in (c) with $\\rho=0.01$. What does this penalty correspond to as a covariance estimator?",
          "hints": [
            "Repeat (b) with $S$ replaced by $S+\\rho I\\succ0$."
          ],
          "solution": "<p>$S+\\rho I\\succ0$, so by (b) the maximiser is $K^\\star=(S+\\rho I)^{-1}$: $\\hat\\Sigma=S+\\rho I$. It is finite because $\\operatorname{tr}((S+\\rho I)K)\\ge\\rho\\operatorname{tr}K$ grows linearly in every direction while $\\log\\det$ grows only logarithmically.</p><p>For $S=vv^T$, $\\rho=0.01$: eigenvalues of $S+\\rho I$ are $\\|v\\|^2+\\rho=0.06$ (along $v$) and $\\rho=0.01$ (along $u$). The smallest predicted variance is $0.01$ (10% vol per unit-norm portfolio) instead of 0.</p><p>This is ridge-type shrinkage toward a multiple of the identity (the $\\operatorname{tr}K$ penalty can be read as a MAP estimate under a Wishart prior on $K$); Ledoit–Wolf chooses the shrinkage intensity from data and also rescales $S$. The point of the convex analysis: the regularised problem is strictly concave with a unique, well-conditioned solution for every $T$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Solution $(S+\\rho I)^{-1}$ and finiteness argument"
            },
            {
              "pts": 1,
              "item": "Smallest eigenvalue 0.01 for the example"
            },
            {
              "pts": 1,
              "item": "Identifies ridge/identity shrinkage (Ledoit–Wolf style)"
            }
          ]
        }
      ],
      "takeaway": "$\\log\\det$ is concave by a one-line eigenvalue argument, its tangent inequality gives the Gaussian covariance MLE, and the same algebra shows why $T\\lt n$ produces fake riskless portfolios unless you shrink."
    }
  ]
}
);
