LAB.module("rl-theory", {
  "id": "rlt-lqr",
  "order": 6,
  "title": "Linear quadratic regulators",
  "summary": "AJKS chapter 16 (chapter 14 in the 2026 draft) without §16.5: the Riccati equation, LQR as a semidefinite program with its dual, and policy search on the gain matrix. The equity-QR thread: trading with quadratic costs is an LQR, so the partial-adjustment rule of Gârleanu–Pedersen and the Almgren–Chriss schedule are two readings of one Riccati equation.",
  "sources": [
    {
      "label": "Agarwal, Jiang, Kakade & Sun (draft of 31 January 2022) — Reinforcement Learning: Theory and Algorithms, §16.1–16.4 (§14.1–14.4 in the draft of 27 June 2026)",
      "url": "https://rltheorybook.github.io/"
    },
    {
      "label": "Stanford EE365 lectures: Linear quadratic stochastic control; Linear quadratic regulator; Linear quadratic trading example",
      "url": "https://web.stanford.edu/class/ee365/lectures.html"
    },
    {
      "label": "Stanford EE363 (Lall) lectures 15, 16, 17 and 19: discrete-time LQR, Lagrange multipliers, infinite horizon, stochastic control",
      "url": "https://web.stanford.edu/class/ee363/lectures.html"
    },
    {
      "label": "Rao & Jelvis — Foundations of Reinforcement Learning with Applications in Finance (Stanford CME 241), ch. 10",
      "url": "https://stanford.edu/~ashlearn/RLForFinanceBook/book.pdf"
    },
    {
      "label": "Fazel, Ge, Kakade & Mesbahi (2018) — Global Convergence of Policy Gradient Methods for the Linear Quadratic Regulator",
      "url": "https://arxiv.org/abs/1801.05039"
    },
    {
      "label": "Gârleanu & Pedersen (2013) — Dynamic Trading with Predictable Returns and Transaction Costs, Journal of Finance 68(6)",
      "url": "https://doi.org/10.1111/jofi.12080"
    },
    {
      "label": "Almgren & Chriss (2001) — Optimal Execution of Portfolio Transactions, Journal of Risk 3(2)",
      "url": "https://ideas.repec.org/a/rsk/journ4/2161150.html"
    }
  ],
  "lessons": [
    {
      "id": "rlt-lqr-1",
      "title": "The LQR model and the Riccati equation, with trading under quadratic costs",
      "minutes": 120,
      "links": [
        {
          "label": "AJKS §16.1–16.2 (2022 draft; §14.1–14.2 in the 2026 draft)",
          "url": "https://rltheorybook.github.io/rltheorybook_AJKS_V3.pdf"
        },
        {
          "label": "EE365: Linear quadratic regulator (slides 2–5: the recursion with noise)",
          "url": "https://web.stanford.edu/class/ee365/lectures/lqr.pdf"
        },
        {
          "label": "EE365: Linear quadratic trading example (slides 2–7)",
          "url": "https://web.stanford.edu/class/ee365/lectures/lqtrading.pdf"
        },
        {
          "label": "EE363 lecture 17: infinite-horizon LQR (slides 2–7, and 11 for stability)",
          "url": "https://web.stanford.edu/class/ee363/lectures/017_dlqrss.pdf"
        },
        {
          "label": "EE363 lecture 19: linear quadratic stochastic control (slides 5–10)",
          "url": "https://web.stanford.edu/class/ee363/lectures/019_stoch_lqr.pdf"
        },
        {
          "label": "CME 241 book §10.2: optimal execution of a market order",
          "url": "https://stanford.edu/~ashlearn/RLForFinanceBook/book.pdf"
        },
        {
          "label": "Gârleanu & Pedersen (2013), Propositions 1–5 (accepted manuscript, free PDF)",
          "url": "https://research-api.cbs.dk/ws/portalfiles/portal/60191441/lasse_heje_pedersen_et_al_dynamic_trading_acceptedmanuscript.pdf"
        },
        {
          "label": "Almgren & Chriss (2001), §2.2",
          "url": "https://ideas.repec.org/a/rsk/journ4/2161150.html"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>Completing the square once does all the work. It gives the gain, the Riccati map and the excess cost of every other policy.</li><li>Where the noise goes: into a constant, $\\sigma^2\\sum_h\\operatorname{Trace}(P_h)$, and nowhere else. Note which property of the noise is used (zero mean given the past, additive) and which is not (normality).</li><li>Both drafts of the book (2022 and 2026) say \"controllable\" for \"the optimal cost is finite\". The right condition is stabilisability. The infinite-horizon theorem also needs the cost to see every unstable direction.</li><li>In the trading part, the signal is a state that nobody controls. The theorem still applies, because the signal decays.</li></ul><h3>Predict before you read</h3><ol><li>$x_{t+1}=x_t+u_t+w_t$, cost $x^2+2u^2$. Which fraction of the error should be corrected each period, and does it change if the noise doubles?</li><li>Near the last period, is the gain larger or smaller than the steady one? What if the final position must be exactly zero?</li><li>Two signals have the same forecast today, one with a half-life of 5 days and one of 60. Trading is expensive. How should their target positions differ?</li></ol><h3>Leave with</h3><p>With linear dynamics and quadratic costs, dynamic programming is a recursion on one matrix, and the optimal control is linear in the state.</p><h3>Equity-QR angle</h3><p>The trading rate depends on the ratio of trading cost to risk, $\\tau^2/(1-\\tau)=g/\\kappa$. Signal strength and decay move only the aim. This separation holds for quadratic costs only. A half-spread cost gives a no-trade band instead.</p>"
    },
    {
      "id": "rlt-lqr-2",
      "title": "LQR as a semidefinite program and its dual",
      "minutes": 75,
      "links": [
        {
          "label": "AJKS §16.3 (2022 draft; §14.3 in the 2026 draft)",
          "url": "https://rltheorybook.github.io/rltheorybook_AJKS_V3.pdf"
        },
        {
          "label": "Cohen, Koren & Mansour (2019) — §2.2: the SDP formulation of LQR",
          "url": "https://arxiv.org/abs/1902.06223"
        },
        {
          "label": "Balakrishnan & Vandenberghe (2003) — Semidefinite programming duality and linear time-invariant systems (continuous time)",
          "url": "https://doi.org/10.1109/TAC.2002.806652"
        },
        {
          "label": "CVXPY: semidefinite programs",
          "url": "https://www.cvxpy.org/examples/basic/sdp.html"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The Riccati equation becomes the inequality $\\mathcal R(P)\\succeq P$, and the problem <em>maximises</em> the trace. Check the direction: $P$ is a lower bound on the cost-to-go.</li><li>The Schur complement needs $R+B^\\top PB\\succ0$. Both drafts (2022 and 2026) omit this condition and print a formula with mismatched dimensions.</li><li>The dual variable is the second moment of $(x,u)$ in the stationary law. Compare each line with the occupancy measure of a finite MDP.</li></ul><h3>Predict before you read</h3><ol><li>Which of the two programs gives a usable controller from a point that is feasible but not optimal?</li><li>What rank do you expect for the optimal $\\Sigma$, and what would a higher rank mean?</li><li>You add the constraint \"average squared trade at most $b$\". Which program takes it as one linear constraint, and what is its multiplier?</li></ol><h3>Leave with</h3><p>The LQR semidefinite program is the MDP linear program restricted to quadratic value functions. Nothing is lost, because the optimal value function is quadratic.</p><h3>Equity-QR angle</h3><p>Average limits on squared turnover, tracking error or factor variance are linear in $\\Sigma$. The dual form prices them directly. Hard limits on single trades are not of this kind.</p>"
    },
    {
      "id": "rlt-lqr-3",
      "title": "Policy iteration, Gauss–Newton and natural policy gradient for LQR",
      "minutes": 110,
      "links": [
        {
          "label": "AJKS §16.4 (2022 draft; §14.4 in the 2026 draft)",
          "url": "https://rltheorybook.github.io/rltheorybook_AJKS_V3.pdf"
        },
        {
          "label": "Fazel, Ge, Kakade & Mesbahi (2018) — §3–4 and appendices B–C",
          "url": "https://arxiv.org/abs/1801.05039"
        },
        {
          "label": "Hewer (1971) — An iterative technique for the computation of the steady state gains for the discrete optimal regulator",
          "url": "https://doi.org/10.1109/TAC.1971.1099755"
        },
        {
          "label": "Hu et al. (2022) — Towards a Theoretical Foundation of Policy Optimization for Learning Control Policies (survey)",
          "url": "https://arxiv.org/abs/2210.04810"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>$\\nabla C(K)=2E_K\\Sigma_K$: one-step improvement times visits. The three algorithms differ only in how much of this product they divide out.</li><li>The factor of two. In both drafts (2022 and 2026) the proofs use $E_K$ where the formulas say $\\nabla C(K)\\Sigma_K^{-1}=2E_K$. Taken literally, the printed Gauss–Newton step with $\\eta=1$ makes no progress.</li><li>The cost difference uses the visits $\\Sigma_{K'}$ of the new policy, so you must first know that the new policy is stable. Both drafts skip this step.</li></ul><h3>Predict before you read</h3><ol><li>Two gains each give finite cost. Must their average?</li><li>At a point where $\\nabla C(K)=0$, what else do you need before you can say that $K$ is optimal?</li><li>Policy iteration from a bad start: how many steps until the cost is correct to six digits, 3, 30 or 300?</li></ol><h3>Leave with</h3><p>The problem is not convex in $K$, but the gap to the optimum is bounded by the squared gradient. With a start distribution that covers all directions, local search is global.</p><h3>Equity-QR angle</h3><p>The gain matrix of a tracking problem is a trading rule. Policy search can find it without a model, but only if the simulated episodes start from varied positions and the class of linear rules contains a good one.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "LQR problem",
      "formula": "x_{t+1}=Ax_t+Bu_t+w_t,\\quad \\min\\ \\mathbb E\\Big[x_H^\\top Qx_H+\\sum_{t\\lt H}(x_t^\\top Qx_t+u_t^\\top Ru_t)\\Big]",
      "note": "Q ⪰ 0, R ≻ 0, additive zero-mean noise with covariance σ²I."
    },
    {
      "term": "One-step identity",
      "formula": "x^\\top Qx+u^\\top Ru+(Ax+Bu)^\\top P(Ax+Bu)=x^\\top\\mathcal R(P)x+\\|u+K_Px\\|^2_{R+B^\\top PB}",
      "note": "Completing the square in u. Everything else follows from it."
    },
    {
      "term": "Riccati recursion",
      "formula": "P_t=Q+A^\\top P_{t+1}A-A^\\top P_{t+1}B(R+B^\\top P_{t+1}B)^{-1}B^\\top P_{t+1}A",
      "note": "Value iteration for LQR. Start from P_H = Q and go backwards."
    },
    {
      "term": "Optimal gain",
      "formula": "K_t^\\star=(R+B^\\top P_{t+1}B)^{-1}B^\\top P_{t+1}A,\\qquad u_t=-K_t^\\star x_t",
      "note": "Does not depend on σ (certainty equivalence)."
    },
    {
      "term": "Value with noise",
      "formula": "V_t^\\star(x)=x^\\top P_tx+\\sigma^2\\sum_{h=t+1}^H\\operatorname{Trace}(P_h)",
      "note": "Average cost over an infinite horizon: σ² Trace(P)."
    },
    {
      "term": "Conditions for the infinite horizon",
      "formula": "R\\succ0,\\ (A,B)\\ \\text{stabilisable},\\ (A,Q^{1/2})\\ \\text{detectable}",
      "note": "Then the ARE has one PSD solution, value iteration converges to it, and the closed loop is stable. Q ≻ 0 implies detectability."
    },
    {
      "term": "Partial adjustment (one asset)",
      "formula": "x_t=(1-\\tau)x_{t-1}+\\tau\\,\\mathrm{aim}_t,\\qquad\\frac{\\tau^2}{1-\\tau}=\\frac g\\kappa,\\qquad\\mathrm{aim}_t=\\frac{\\tau}{1-(1-\\tau)\\varphi}\\frac{f_t}g",
      "note": "g: risk aversion × variance. κ: quadratic cost. φ: signal persistence. No discounting."
    },
    {
      "term": "Gârleanu–Pedersen aim",
      "formula": "\\mathrm{aim}_t=\\sum_{s\\ge0}z(1-z)^s\\,\\mathbb E_t[\\mathrm{Markowitz}_{t+s}],\\qquad z=\\frac\\gamma{\\gamma+a}",
      "note": "Under Λ = λΣ. Trading rate a/λ. Equal to z only without discounting."
    },
    {
      "term": "Almgren–Chriss schedule",
      "formula": "x_j=X\\frac{\\sinh((N-j)\\theta)}{\\sinh(N\\theta)},\\qquad2(\\cosh\\theta-1)=\\frac{\\lambda\\sigma^2\\Delta}{\\tilde\\eta/\\Delta}",
      "note": "Terminal constraint x_N = 0, i.e. P_N = ∞. θ → 0 gives an even split."
    },
    {
      "term": "Primal SDP",
      "formula": "\\max\\ \\sigma^2\\operatorname{Trace}(P)\\ \\ \\text{s.t.}\\ \\begin{bmatrix}A^\\top PA+Q-P&A^\\top PB\\\\B^\\top PA&B^\\top PB+R\\end{bmatrix}\\succeq0,\\ P\\succeq0",
      "note": "P* is the largest feasible matrix."
    },
    {
      "term": "Dual SDP",
      "formula": "\\min\\ \\operatorname{Trace}(\\Sigma\\operatorname{diag}(Q,R))\\ \\ \\text{s.t.}\\ \\Sigma_{xx}=(A\\ B)\\Sigma(A\\ B)^\\top+\\sigma^2I,\\ \\Sigma\\succeq0",
      "note": "Σ is the stationary second moment of (x,u). K = −Σ_ux Σ_xx⁻¹ is stabilising for every feasible Σ."
    },
    {
      "term": "Policy gradient for LQR",
      "formula": "\\nabla C(K)=2E_K\\Sigma_K,\\qquad E_K=(R+B^\\top P_KB)K-B^\\top P_KA",
      "note": "σ = 0, total cost, Σ_K = E Σ x_t x_tᵀ."
    },
    {
      "term": "NPG and Gauss–Newton steps",
      "formula": "K-\\eta E_K,\\qquad K-\\eta(R+B^\\top P_KB)^{-1}E_K",
      "note": "E_K = ½∇C Σ_K⁻¹. Gauss–Newton with η = 1 is policy iteration."
    },
    {
      "term": "Gradient domination",
      "formula": "C(K)-C(K^\\star)\\le\\|\\Sigma_{K^\\star}\\|_2\\operatorname{Trace}(E_K^\\top G_K^{-1}E_K)\\le\\frac{\\|\\Sigma_{K^\\star}\\|_2}{4\\mu^2\\sigma_{\\min}(R)}\\|\\nabla C(K)\\|_F^2",
      "note": "G_K = R + BᵀP_K B and μ = σ_min(E x₀x₀ᵀ) > 0."
    }
  ],
  "flashcards": [
    {
      "q": "Why is the LQR value function quadratic at every step?",
      "a": "Backward induction. If $V_{t+1}$ is quadratic, then $V_{t+1}(Ax+Bu+w)$ averaged over $w$ is quadratic in $(x,u)$. Adding the quadratic cost and minimising over $u$ leaves a quadratic in $x$."
    },
    {
      "q": "What is certainty equivalence in LQR, and which noise breaks it?",
      "a": "The optimal gain is the one for the noise-free system; additive zero-mean noise adds only a constant to the cost. Noise that multiplies the state or the control changes the gain."
    },
    {
      "q": "Stabilisable versus controllable?",
      "a": "Controllable: any state can be reached. Stabilisable: every mode that cannot be influenced decays by itself. A decaying trading signal is stabilisable and not controllable."
    },
    {
      "q": "What goes wrong with $A=2$, $B=1$, $Q=0$, $R=1$?",
      "a": "The ARE has two PSD solutions, $0$ and $3$. The optimal cost is $0$ with $u=0$, and the state explodes. $(A,Q^{1/2})$ is not detectable."
    },
    {
      "q": "Scalar $A=B=1$, $Q=1$, $R=2$: $P$, $K^\\star$, average cost?",
      "a": "$P^2-P-2=0$ gives $P=2$ (the other root is $-1$). $K^\\star=P/(P+R)=\\frac12$. Average cost $2\\sigma^2$."
    },
    {
      "q": "What sets the trading rate with quadratic costs, and what does not?",
      "a": "The ratio $g/\\kappa$ of risk penalty to trading cost: $\\tau^2/(1-\\tau)=g/\\kappa$. Signal strength and decay do not enter the rate. They move the aim."
    },
    {
      "q": "Why is a fast signal scaled down in the aim portfolio?",
      "a": "The aim averages today's and expected future Markowitz positions. A fast signal has small expected future positions. The factor is $\\tau/(1-(1-\\tau)\\varphi)$."
    },
    {
      "q": "How is Almgren–Chriss an LQR?",
      "a": "State: shares left. Control: shares sold. State cost $\\lambda\\sigma^2\\Delta$, control cost $\\tilde\\eta/\\Delta$, and terminal constraint $x_N=0$, which is $P_N=\\infty$."
    },
    {
      "q": "Why does the primal SDP maximise the trace of $P$?",
      "a": "The constraint $\\mathcal R(P)\\succeq P$ makes $x^\\top Px$ a lower bound on the cost-to-go. The largest lower bound is $P^\\star$."
    },
    {
      "q": "What is the dual variable $\\Sigma$ in the LQR semidefinite program?",
      "a": "The second-moment matrix of $(x,u)$ in the stationary law: the LQR form of an occupancy measure. The constraint says that the state's second moment is stationary."
    },
    {
      "q": "Complementary slackness for the LQR programs?",
      "a": "$\\Sigma^\\star Z(P^\\star)=0$, equivalently $[K^\\star\\ I]\\Sigma^\\star=0$: under the optimal law $u=-K^\\star x$ with probability one. $\\Sigma^\\star$ has rank $d$."
    },
    {
      "q": "Smallest example where two stabilising gains have an average that does not stabilise?",
      "a": "$A=0$, $B=I$ in dimension two, $K_1=\\begin{bmatrix}0&2\\\\0&0\\end{bmatrix}$ and $K_2=K_1^\\top$. Both closed loops are nilpotent. The average has eigenvalues $\\pm1$."
    },
    {
      "q": "Why does $\\nabla C(K)=0$ imply optimality for LQR?",
      "a": "$\\nabla C=2E_K\\Sigma_K$ and $\\Sigma_K\\succeq\\mu I\\succ0$, so $E_K=0$. Then $K$ is greedy for its own value function, which is the Bellman equation. If $\\mu=0$, the conclusion holds only from the start states that occur."
    },
    {
      "q": "Which visits weight the cost difference $C(K')-C(K)$?",
      "a": "Those of the new policy, $\\Sigma_{K'}$, with advantages computed from the old value function $P_K$, as in the performance difference lemma."
    }
  ],
  "projects": [
    {
      "id": "rlt-lqr-p1",
      "title": "Trade towards the aim: a net-of-cost backtest with alpha decay",
      "level": "core",
      "hours": "12–18",
      "goal": "Build the one-asset and multi-asset partial-adjustment rules, check them against a Riccati solver, and test on public data whether the two ideas of Gârleanu and Pedersen (right speed, right aim) each add net performance over a myopic cost-aware optimiser.",
      "data": "Ken French Data Library: daily returns of the 10 or 49 industry portfolios (free). Signals: 5-day reversal and 12-1 month momentum, both cross-sectionally demeaned. These portfolios are not traded instruments, so the costs are assumed: use a quadratic cost Λ = λΣ and report results for a grid of λ. Use public or personal data only, never employer data or code.",
      "steps": [
        "Simulated check first. For one asset with an AR(1) signal, compute the closed-form rate and aim, solve the same problem with scipy.linalg.solve_discrete_are, and compare the gains.",
        "Compute the exact long-run objective of four policies (optimal, myopic, right speed with aim = Markowitz, jump to Markowitz) from the stationary covariance, and reproduce the table in the first lesson.",
        "Estimate signal decay by regressing each signal on its own lag, and return predictability by a pooled regression on an expanding window. Estimate Σ with shrinkage.",
        "Implement the four policies in the multi-asset case under Λ = λΣ, with positions updated daily and one day of delay between signal and trade.",
        "Run the λ grid. For each policy report gross and net Sharpe ratio, turnover, average trading cost and the average net objective with a block-bootstrap confidence interval.",
        "Robustness: replace quadratic costs by a proportional cost of the same average size in the simulator only, keep the policies unchanged, and see how the ranking changes."
      ],
      "deliverables": [
        "Tested code for the Riccati solution and the closed form.",
        "Table and figure: net objective against λ for the four policies, with intervals.",
        "A one-page note: how much comes from speed, how much from the aim, and which estimate (decay, cost, covariance) the result is most sensitive to."
      ],
      "acceptance": [
        "Closed-form and Riccati gains agree to 1e-8 on at least 20 random parameter sets.",
        "The four values for κ/g = 20 and a 5-day half-life match 0.217, 0.131, 0.159 and −2.089 to three decimals.",
        "No look-ahead: a test shows that shuffling future returns leaves today's positions unchanged.",
        "Every claim that one policy beats another comes with a bootstrap interval for the paired difference."
      ],
      "extensions": [
        "Add discounting and check the formula for a in Proposition 2 of the paper.",
        "Add persistent price impact (section IV of the paper) as an extra state and solve it numerically with the Riccati equation."
      ]
    },
    {
      "id": "rlt-lqr-p2",
      "title": "Three ways to one gain: Riccati, semidefinite program and policy search",
      "level": "stretch",
      "hours": "8–12",
      "goal": "Solve the same tracking problem by value iteration, by the primal and dual semidefinite programs and by policy search with exact and simulated gradients, and explain the speed of each method with the quantities in the theorems.",
      "data": "No external data. Use the two-state tracking problem of the lessons and random stable systems with d = 4, k = 2.",
      "steps": [
        "Reproduce P*, K* and Σ* for the tracking problem with all three methods.",
        "Implement gradient descent, NPG and Gauss–Newton with exact P_K and Σ_K from a Lyapunov solver. Plot the cost gap on a log scale, together with the guarantees of Theorem 16.5.",
        "Show the factor-of-two effect: run Gauss–Newton with step η = 2 in the E_K normalisation and explain the flat cost curve.",
        "Replace the exact gradient by a two-point random-perturbation estimate from rollouts of length T. Study the bias from truncating at T and the variance as the perturbation shrinks.",
        "Add the constraint E[u²] ≤ b to the dual program. Plot tracking error against b and compare the slope with the multiplier.",
        "Vary the start distribution so that μ goes to zero, and record the number of steps of the three methods."
      ],
      "deliverables": [
        "A notebook with the comparison table and three figures.",
        "A half-page explanation of why the number of steps is far below the bound of Theorem 16.5 on the example, and an attempt to build a system where the gap is smaller."
      ],
      "acceptance": [
        "Primal value, dual value and σ² Trace(P*) agree to 1e-6.",
        "Finite differences confirm ∇C(K) = 2E_KΣ_K to a relative error below 1e-5 on 20 random stabilising gains.",
        "Gauss–Newton, NPG with the step of the theorem and gradient descent with step 0.03 reach a gap of 1e-6 in 3, 12 and 20 steps from K₀ = (1, 0) on the tracking problem with Σ₀ = I.",
        "The slope of tracking error in b equals minus the multiplier within 2% at three values of b."
      ],
      "extensions": [
        "Use a neural policy instead of a linear one and check whether it finds the linear rule.",
        "Make the trading cost grow with power 3/2 of the trade size in the simulator and compare the best linear rule with a policy trained by policy gradient."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "Planning in a known LQR is a solved problem. Work since 2018 uses it as a test bed: when does policy search on a non-convex objective reach the optimum, how many samples do model-based and model-free methods need, and which conclusions survive partial observation, constraints and costs that are not quadratic. In finance, the quadratic-cost solution is the reference point for trading with alpha decay, and recent work learns cost-aware positions directly instead of deriving them from a forecast.",
    "threads": [
      {
        "title": "Policy optimisation landscapes in control",
        "why": "Fazel et al. showed gradient domination for state feedback. The property is fragile. With partial observation (LQG), the landscape can have strictly suboptimal stationary points. The survey by Hu et al. maps which control problems keep a benign landscape.",
        "refs": [
          {
            "label": "Fazel, Ge, Kakade & Mesbahi (2018) — Global Convergence of Policy Gradient Methods for the Linear Quadratic Regulator",
            "url": "https://arxiv.org/abs/1801.05039"
          },
          {
            "label": "Hu, Zhang, Li, Mesbahi, Fazel & Başar (2022) — Towards a Theoretical Foundation of Policy Optimization for Learning Control Policies",
            "url": "https://arxiv.org/abs/2210.04810"
          },
          {
            "label": "Zheng, Tang & Li (2021) — Analysis of the Optimization Landscape of Linear Quadratic Gaussian (LQG) Control",
            "url": "https://arxiv.org/abs/2102.04393"
          }
        ]
      },
      {
        "title": "Learning an unknown LQR: estimate and plug in",
        "why": "Fitting A and B by regression and then acting as if the estimates were true is hard to beat. Dean et al. give end-to-end sample bounds for a robust design that also uses an estimate of the model error. Mania et al. show that the plain plug-in (certainty-equivalent) controller does better once the estimate is accurate: its excess cost scales as the square of the parameter error. Simchowitz and Foster show that the plug-in controller with added random exploration attains the optimal regret, of order √T, and that polylogarithmic regret is impossible. Tu and Recht give instances where policy gradient needs many more samples.",
        "refs": [
          {
            "label": "Dean, Mania, Matni, Recht & Tu (2017) — On the Sample Complexity of the Linear Quadratic Regulator",
            "url": "https://arxiv.org/abs/1710.01688"
          },
          {
            "label": "Mania, Tu & Recht (2019) — Certainty Equivalence is Efficient for Linear Quadratic Control",
            "url": "https://arxiv.org/abs/1902.07826"
          },
          {
            "label": "Simchowitz & Foster (2020) — Naive Exploration is Optimal for Online LQR",
            "url": "https://arxiv.org/abs/2001.09576"
          },
          {
            "label": "Tu & Recht (2018) — The Gap Between Model-Based and Model-Free Methods on the Linear Quadratic Regulator",
            "url": "https://arxiv.org/abs/1812.03565"
          }
        ]
      },
      {
        "title": "Dynamic trading beyond the quadratic benchmark",
        "why": "The aim-portfolio logic has been extended to continuous time and to regimes in which liquidity and risk change. Machine-learning work now optimises net-of-cost performance directly. The open modelling issue is the cost function: quadratic costs give closed forms, while proportional and power costs do not.",
        "refs": [
          {
            "label": "Gârleanu & Pedersen (2016) — Dynamic portfolio choice with frictions, Journal of Economic Theory 165",
            "url": "https://doi.org/10.1016/j.jet.2016.06.001"
          },
          {
            "label": "Collin-Dufresne, Daniel & Sağlam (2020) — Liquidity regimes and optimal dynamic asset allocation, Journal of Financial Economics 136",
            "url": "https://doi.org/10.1016/j.jfineco.2019.09.011"
          },
          {
            "label": "Jensen, Kelly, Malamud & Pedersen (2026) — Machine Learning and the Implementable Efficient Frontier, Review of Financial Studies 39",
            "url": "https://doi.org/10.1093/rfs/hhag022"
          },
          {
            "label": "Boyd et al. (2017) — Multi-Period Trading via Convex Optimization",
            "url": "https://arxiv.org/abs/1705.00109"
          }
        ]
      },
      {
        "title": "Policy gradient for execution",
        "why": "Hambly, Xu and Yang prove global linear convergence for the noisy finite-horizon LQR, including a projected version for constraints, and test it on optimal liquidation. It connects convergence theory to an execution problem directly.",
        "refs": [
          {
            "label": "Hambly, Xu & Yang (2021) — Policy Gradient Methods for the Noisy Linear Quadratic Regulator over a Finite Horizon",
            "url": "https://arxiv.org/abs/2011.10300"
          }
        ]
      }
    ],
    "openQuestions": [
      "How much net performance is lost by using the linear partial-adjustment rule when true costs are proportional or grow with power 3/2 of the trade size, and can a simple correction recover most of it?",
      "The rate constants contain μ, the least covered start direction. What replaces them when episodes always start flat, as most trading simulators do?",
      "Alpha decay, trading costs and covariance are all estimated. Which of the three errors matters most for the aim portfolio, and does a robust version of the Riccati solution help?"
    ],
    "brainstorm": [
      "Take one signal you know well from public data. Estimate its decay in two subsamples and compute the change in the aim factor. Is the change larger than the statistical error of the forecast?",
      "Take the trading rate as given and ask what cost-to-risk ratio it implies. For a strategy with public holdings, such as an index fund around a rebalance, what does the implied ratio say?",
      "Write down the state you would need for a trading problem with persistent impact. Which part is observable, and is the system still stabilisable?"
    ]
  }
}
);
