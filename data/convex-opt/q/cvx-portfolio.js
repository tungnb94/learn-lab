LAB.extend("cvx-portfolio", {
  "questions": [
    {
      "id": "cvx-portfolio-q1",
      "type": "derive",
      "difficulty": 2,
      "prompt": "<p>Markowitz++ (Boyd et al. 2024 §3.5) makes forecasts robust with two uncertainty sets: mean returns $\\mu\\in\\{\\hat\\mu+\\delta:|\\delta|\\le\\rho\\}$ and covariances $\\Sigma\\in\\{\\hat\\Sigma+\\Delta:\\Delta=\\Delta^\\top,\\ |\\Delta_{ij}|\\le\\varrho(\\hat\\Sigma_{ii}\\hat\\Sigma_{jj})^{1/2}\\}$.</p><ol><li>Derive the worst-case mean return and show it equals $\\hat\\mu^\\top w-\\rho^\\top|w|$.</li><li>Derive the worst-case variance $w^\\top\\hat\\Sigma w+\\varrho\\big(\\sum_i\\hat\\Sigma_{ii}^{1/2}|w_i|\\big)^2$. Identify the maximising $\\Delta$ and check that $\\hat\\Sigma+\\Delta$ need not be PSD. Does that matter for the bound?</li><li>Show that the worst-case volatility is $\\big\\|\\big(\\hat\\Sigma^{1/2}w,\\ \\sqrt{\\varrho}\\,s^\\top|w|\\big)\\big\\|_2$ with $s_i=\\hat\\Sigma_{ii}^{1/2}$, so it is an SOC-representable convex function of $w$.</li><li>Specialise to long-only $w$: show that the worst case is a rank-one update $\\hat\\Sigma+\\varrho ss^\\top$. What does that do to the minimum-variance portfolio (think: the market-like direction)?</li><li>For long-short books, explain why both terms behave like leverage penalties and how they differ from simply raising $\\gamma$.</li></ol>",
      "whyItMatters": "These two terms carry most of the robustness in modern Markowitz practice and cost almost nothing to add. Deriving them shows exactly which portfolio features they penalise: gross leverage weighted by forecast uncertainty and by volatility.",
      "hints": [
        "Each $\\delta_i$ appears only in $\\delta_iw_i$; minimise coordinatewise.",
        "The perturbation enters as $\\sum_{ij}\\Delta_{ij}w_iw_j$; maximise each term separately with $\\Delta_{ij}=\\varrho s_is_j\\operatorname{sign}(w_iw_j)$.",
        "With $w\\ge0$ the signs are all positive, so $\\Delta=\\varrho ss^\\top$. Compare the minimum-variance problem under $\\hat\\Sigma+\\varrho ss^\\top$ with adding a fictitious common factor with loadings proportional to volatility."
      ],
      "keyPoints": [
        "Worst-case mean is $\\hat\\mu^\\top w-\\rho^\\top|w|$ with $\\delta_i=-\\rho_i\\operatorname{sign}(w_i)$.",
        "Worst-case variance derived by termwise maximisation; the maximiser $\\varrho\\,(s\\circ\\operatorname{sign}w)(s\\circ\\operatorname{sign}w)^\\top$ is rank-one PSD, so the sum is PSD here, but the set as a whole contains non-PSD matrices; the bound is still valid as a worst case over the set.",
        "SOC representation as the norm of a stacked vector, hence convex and solver-friendly.",
        "Long-only: worst case equals $\\hat\\Sigma+\\varrho ss^\\top$, a pseudo-factor proportional to volatilities that penalises concentrated low-vol bets and pushes toward more diversified weights.",
        "Unlike raising $\\gamma$, which scales all risk directions, these penalties target gross positions (L1-type), favouring fewer, more confident and less volatile bets; they also break the pure scale invariance of the solution."
      ],
      "followUps": [
        "Replace the box set for $\\mu$ with an ellipsoid $\\|\\Sigma_\\mu^{-1/2}\\delta\\|_2\\le\\kappa$ and derive the penalty $\\kappa\\|\\Sigma_\\mu^{1/2}w\\|_2$; when is this better than the box?",
        "Propose a way to set $\\rho_i$ from the cross-model dispersion of alpha forecasts, and test whether it beats a uniform $\\rho$."
      ],
      "source": {
        "label": "Boyd, Johansson, Kahn, Schiele & Schmelzer (2024) — Markowitz Portfolio Construction at Seventy, §3.5 (eqs. 16–18); Boyd et al. (2017) §4.3, motivated by",
        "url": "https://arxiv.org/abs/2401.05080",
        "relation": "motivated by"
      }
    },
    {
      "id": "cvx-portfolio-q2",
      "type": "derive",
      "difficulty": 2,
      "prompt": "<p>Consider $\\min_w\\ -\\mu^\\top w+\\gamma w^\\top(F\\Sigma_fF^\\top+D)w$ s.t. $\\mathbf 1^\\top w=1$, with $n=2{,}500$ assets and $k=30$ factors.</p><ol><li>Give the flop count for solving the KKT system if you form $\\Sigma$ explicitly and factor it densely.</li><li>Introduce exposures $y=F^\\top w$, write the enlarged KKT system, and show how to solve it in $O(nk^2)$ flops by block elimination (or Woodbury). Count the flops.</li><li>Show that the solution is affine in $1/\\gamma$, and that the whole risk-return path for $M$ values of $\\gamma$ costs one factorisation plus $O(Mn)$ work.</li><li>Now add the long-only constraint $w\\ge0$. Which of these properties survive, and what does the solution path look like as $\\gamma$ varies?</li></ol>",
      "whyItMatters": "Exploiting factor structure is the single most important speed trick in portfolio construction, and it underlies every fast solver reformulation (OSQP’s Appendix A.4 included). Knowing the cost model tells you what is affordable inside a large backtest sweep.",
      "hints": [
        "Dense: forming $\\Sigma$ costs $O(n^2k)$, and the KKT solve costs about $\\tfrac13n^3$.",
        "Variables $(w,y,\\nu,\\lambda)$: the Hessian is block-diagonal ($D$, $\\Sigma_f$), so eliminate $w$ using the diagonal $D$, leaving a $(k+1)\\times(k+1)$ system.",
        "The KKT right-hand side is linear in $\\mu/\\gamma$ apart from the budget row. With inequality constraints, the path is piecewise affine in $1/\\gamma$ (active set changes at breakpoints)."
      ],
      "keyPoints": [
        "Dense cost about $n^3/3\\approx5\\times10^9$ flops plus $O(n^2k)$ to form $\\Sigma$.",
        "Structured elimination: $D^{-1}$ is diagonal; the reduced system involves $F^\\top D^{-1}F$ (cost $nk^2\\approx2\\times10^6$) and a $(k+1)$-dimensional solve; total about $O(nk^2)$, roughly 1,000x cheaper here.",
        "Affine in $1/\\gamma$: $w(\\gamma)=w_{\\text{mv}}+\\frac{1}{2\\gamma}w_{\\text{zero}}$, so the whole frontier costs two solves.",
        "Long-only: the solution path is piecewise affine in $1/\\gamma$ with breakpoints where assets enter or leave; a parametric QP (homotopy) traces it exactly.",
        "Mentions numerical conditioning (adding a multiple of the identity to $D$ or $\\Sigma_f$) and validation against a dense solve."
      ],
      "followUps": [
        "Count the cost of one ADMM iteration for the same problem with the exposure reformulation and compare with an interior-point iteration.",
        "With $D$ diagonal but $F$ sparse (industry dummies plus a few style factors), how does the cost change?"
      ],
      "source": {
        "label": "EE364a additional exercises 17.16 \"Efficient solution of basic portfolio optimization problem\" (adapted)",
        "url": "https://github.com/cvxgrp/cvxbook_additional_exercises",
        "relation": "adapted from"
      }
    },
    {
      "id": "cvx-portfolio-q3",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>In Boyd et al. (2017) §7.3, single-period optimisation is back-tested on S&amp;P 500 stocks over 2012–2016. The return forecasts are realised returns plus noise, rescaled. The simulator uses a half-spread of 5 bp, $b=1$ and a holding cost of 1 bp. After a coarse grid (45 back-tests), a fine grid, and a final grid of 410 back-tests over $(\\gamma_{\\text{risk}},\\gamma_{\\text{trade}},\\gamma_{\\text{hold}})$, the Pareto-optimal points have $\\gamma_{\\text{trade}}$ around 6–8 and often $\\gamma_{\\text{hold}}$ of 10–100.</p><p>A colleague concludes: \"The transaction-cost model is underestimated by a factor of 6–8, and borrow costs are 10–100 times higher than the 1 bp we assumed. We should recalibrate the cost model.\"</p><p>Critique this inference. Address: (i) the forecast horizon and why $\\gamma_{\\text{trade}}>1$ is expected even with a perfect cost model; (ii) $\\gamma_{\\text{hold}}$ as regularisation (what it suppresses); (iii) the synthetic forecast construction and what it implies about transferability; (iv) the selection procedure (roughly 500 back-tests, one bull-market sample) and how you would deflate the reported frontier; (v) what experiment would actually test whether the cost model is mis-specified.</p>",
      "whyItMatters": "Tuned multipliers are routinely misread as physical parameters. Separating \"what the optimiser needs to behave well\" from \"what trading really costs\" avoids recalibrating a correct cost model to fix a forecasting problem.",
      "hints": [
        "A one-period alpha forecast is compared with a cost paid once but whose position persists for several periods. What does that mismatch do to the optimal trade size?",
        "A large holding-cost multiplier in that paper’s setup mostly penalises short positions. Why might that help when forecasts are noisy and the market rose steadily?",
        "Testing the cost model needs realised costs (implementation shortfall) against predicted costs, not back-test Sharpe."
      ],
      "keyPoints": [
        "Horizon mismatch: costs are paid once but the alpha is a single-period forecast; trading aversion above 1 amortises costs over the expected holding period and suppresses trading on noisy, quickly decaying signals. Even a perfect cost model gives $\\gamma_{\\text{trade}}>1$ in SPO.",
        "$\\gamma_{\\text{hold}}$ acts as a regulariser against shorts and leverage (the paper itself notes this), not as a borrow-cost estimate.",
        "Forecasts built from realised returns plus noise have unrealistic properties (no decay structure, perfect alignment with the realised return); tuned values need not transfer to real signals.",
        "Selection: about 500 back-tests on one 5-year bull market, with no hold-out; the Pareto frontier is an in-sample maximum. Deflate by using a hold-out period, CSCV/PBO across the grid, or a deflated Sharpe with the trial count.",
        "A proper test of the cost model compares predicted and realised execution costs on actual or simulated fills (slippage regressions on trade size/volume/volatility), separate from portfolio-level tuning."
      ],
      "followUps": [
        "Derive, for an AR(1) alpha with persistence $\\phi$ and linear costs, the effective trade aversion that a single-period optimiser needs to mimic the multi-period optimum.",
        "Design a back-test protocol for tuning three multipliers that reports an honest out-of-sample frontier."
      ],
      "source": {
        "label": "Boyd et al. (2017) — Multi-Period Trading via Convex Optimization, §4.8 and §7.3 (Table 7.2, Figures 7.2–7.4), motivated by",
        "url": "https://web.stanford.edu/~boyd/papers/pdf/cvx_portfolio.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "cvx-portfolio-q4",
      "type": "debate",
      "difficulty": 2,
      "prompt": "<p>DeMiguel, Garlappi &amp; Uppal (2009) find that none of 14 sample-based allocation models consistently beats the naive $1/N$ portfolio out of sample, and estimate that a mean-variance investor needs an extremely long estimation window (on the order of 3,000 months for 25 assets) to beat $1/N$. Kritzman, Page &amp; Turkington (2010) reply that optimisation beats $1/N$ across many datasets once inputs are not estimated from short rolling samples, and that the $1/N$ result is an artefact of naive input estimation.</p><ol><li>State each side's strongest argument and the specific design choices (assets, estimation windows, input estimators, metrics) on which the conclusions depend.</li><li>Derive the intuition behind the long-window result: the expected out-of-sample loss of a plug-in mean-variance rule grows like $N/T$ times a factor that depends on the true Sharpe ratio, while the gain over $1/N$ is a fixed number.</li><li>Where do minimum-variance (no mean input), Ledoit–Wolf shrinkage and Jagannathan–Ma constraints sit in this debate?</li><li>For a single-stock equity book with 1,500 names and an alpha model, does this debate even apply? Argue precisely.</li></ol>",
      "whyItMatters": "Whether to optimise at all, and with which inputs, is the most basic construction decision. The debate shows that \"optimisation versus heuristics\" is really about input estimation error, a point that carries over to HRP and ML allocators.",
      "hints": [
        "Look at what DeMiguel et al. feed the optimiser (rolling sample means, a 60- or 120-month window) versus Kritzman et al. (longer-horizon or equal expected returns, i.e. close to minimum variance).",
        "With estimated $\\hat\\mu$, the certainty-equivalent loss contains a term like $\\frac{N}{T}\\cdot\\frac{1}{2\\gamma}$ (the cost of estimating $N$ means), which must be compared with the difference in squared Sharpe ratios between the tangency portfolio and $1/N$.",
        "In an equity book, the alpha comes from a cross-sectional model, not sample means, and $1/N$ over 1,500 names is not the relevant benchmark: the relevant comparison is optimiser versus a heuristic signal-weighting rule."
      ],
      "keyPoints": [
        "DeMiguel et al.: broad horse race, sample-based inputs, rolling windows, Sharpe/CEQ/turnover metrics; 1/N not consistently beaten; calibration implies very long windows.",
        "Kritzman et al.: input choice drives the result; with sensible (e.g. long-horizon or equal) expected returns, optimised portfolios (often close to minimum variance) beat 1/N across many datasets.",
        "Estimation-error mechanism: loss grows with $N/T$, the gain over 1/N is bounded and small when the assets are similar (industry or size portfolios, which DeMiguel et al. use).",
        "Minimum variance, shrinkage and constraints are the middle ground; Jagannathan–Ma show constraints act as shrinkage; both sides effectively agree that sample means are the problem.",
        "For an alpha-model equity book the relevant debate is optimiser versus simple signal-proportional weighting with risk controls; the estimation-error lens still applies to the covariance and to alpha scaling."
      ],
      "followUps": [
        "Re-run a small version of the horse race on Ken French 25 size/BM portfolios with three input estimators and report which side your result supports.",
        "Connect to HRP (Finance-ML module fml-portfolio-ml): is HRP better described as a covariance-regularisation method or as a different objective?"
      ],
      "source": {
        "label": "DeMiguel, Garlappi & Uppal (2009) vs Kritzman, Page & Turkington (2010): published debate on 1/N versus optimisation",
        "url": "https://doi.org/10.1093/rfs/hhm075",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Estimation error in sample-based optimisation is so large that 1/N is hard to beat out of sample without extremely long data histories.",
          "refs": [
            {
              "label": "DeMiguel, Garlappi & Uppal (2009) — Optimal Versus Naive Diversification: How Inefficient is the 1/N Portfolio Strategy?",
              "url": "https://doi.org/10.1093/rfs/hhm075"
            }
          ]
        },
        {
          "position": "Optimisation beats 1/N when inputs are estimated sensibly; the 1/N result reflects naive input estimation, not a flaw of optimisation.",
          "refs": [
            {
              "label": "Kritzman, Page & Turkington (2010) — In Defense of Optimization: The Fallacy of 1/N",
              "url": "https://doi.org/10.2469/faj.v66.n2.6"
            }
          ]
        }
      ]
    },
    {
      "id": "cvx-portfolio-q5",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>The Finance-ML module (fml-portfolio-ml) presents Hierarchical Risk Parity as an alternative to \"unstable\" quadratic optimisation: it never inverts the covariance matrix, and it allocates by recursive bisection along a clustering tree using inverse-variance weights.</p><ol><li>Show that for a block-diagonal covariance (clusters uncorrelated) and inverse-variance allocation within and between clusters, HRP equals the solution of a convex problem. Write that problem: what is it minimising, and under which simplifying assumption on within-cluster correlations?</li><li>Compare HRP with long-only minimum variance under the Markowitz++ worst-case covariance $\\hat\\Sigma+\\varrho ss^\\top$. Both diversify away from low-volatility concentrations. Which one adapts to the actual correlations, and which one is guaranteed to be stable?</li><li>López de Prado (2016) reports HRP beating minimum variance out of sample in Monte Carlo. Identify what the comparison held fixed (costs, constraints, estimator for $\\Sigma$) and design a fairer comparison against a regularised convex optimiser.</li><li>Which features of a real equity book (factor neutrality, turnover costs, position limits, alpha) can HRP not express, and how would you combine the two approaches?</li></ol>",
      "whyItMatters": "HRP versus optimisation is often argued as a matter of taste. Writing HRP as (approximately) a constrained convex problem with a structured covariance turns the argument into a precise statement about regularisation, so you can compare like with like.",
      "hints": [
        "For one cluster with uncorrelated assets, inverse-variance weights are the minimum-variance portfolio. With uncorrelated clusters, combining cluster portfolios by inverse cluster variance is again minimum variance.",
        "HRP effectively replaces $\\Sigma$ with a block-diagonal (tree-structured) approximation with zero within-cluster correlations for weighting purposes; it is \"minimum variance under a misspecified, highly regularised covariance\".",
        "A fair comparison gives both methods the same covariance estimator (e.g. Ledoit–Wolf), the same long-only constraint, the same rebalancing and cost model, and tunes the convex method’s regularisation out of sample."
      ],
      "keyPoints": [
        "Under diagonal within-cluster covariance and uncorrelated clusters, HRP coincides with long-only minimum variance (positive weights by construction); in general it is minimum variance under a tree-structured surrogate covariance.",
        "Robust minimum variance with $\\varrho ss^\\top$ uses the estimated correlations but adds a penalty on concentration; HRP ignores within-cluster correlation when weighting, which gives stability at the cost of bias.",
        "The 2016 Monte Carlo compares against unregularised minimum variance with sample covariance; the fair comparison includes shrinkage and constraints, as in the DeMiguel–Kritzman debate.",
        "HRP cannot express alpha, neutrality, turnover costs or limits directly; combinations include using HRP as a prior or benchmark ($w^b$) inside a convex optimiser with an active-risk budget, or using the tree to structure the risk model.",
        "Clear statement of the bias–variance trade-off: HRP is high-bias/low-variance, the optimiser’s position is tunable via regularisation."
      ],
      "followUps": [
        "Implement HRP and robust minimum variance on the same 200-stock universe with Ledoit–Wolf covariance and compare out-of-sample variance with a bootstrap.",
        "Show how NCO (nested clustered optimisation) sits between the two, as a Galerkin restriction of minimum variance (see the Finance-ML question on NCO)."
      ],
      "source": {
        "label": "López de Prado (2016) — Building Diversified Portfolios that Outperform Out of Sample; Boyd et al. (2024) §3.5; connects to Finance-ML module fml-portfolio-ml",
        "url": "https://doi.org/10.3905/jpm.2016.42.4.059",
        "relation": "original"
      }
    },
    {
      "id": "cvx-portfolio-q6",
      "type": "predict",
      "difficulty": 3,
      "prompt": "<p>You trade two signals on the same universe: a fast reversal signal (alpha half-life 2 days) and a slow value signal (half-life 120 days), with equal single-period information ratios. Costs are linear plus 3/2-power impact. You compare SPO with trade aversion $\\gamma_{\\text{trade}}$ tuned by back-test, and MPO with horizon $H\\in\\{2,5,20\\}$ using correct alpha-decay forecasts $\\hat r_{\\tau|t}$.</p><p><strong>Before simulating</strong>, predict:</p><ol><li>How the optimal share of each signal in the realised portfolio differs between SPO and MPO, and why.</li><li>How the MPO advantage over tuned SPO scales with $H$ and with portfolio size (USD 100M versus USD 5B).</li><li>Whether a single $\\gamma_{\\text{trade}}$ in SPO can mimic MPO for both signals at once.</li></ol><p>Then check your predictions against the Gârleanu–Pedersen closed form (quadratic costs, mean-reverting signals) and a simulation with the 3/2 cost model.</p>",
      "whyItMatters": "Combining signals with different decay rates is a daily construction problem. MPO and the aim-portfolio result say the slow signal should be traded more and the fast one less than a single-period optimiser implies, and that one trade-aversion knob cannot fix both.",
      "hints": [
        "In Gârleanu–Pedersen, the aim portfolio weights each signal’s Markowitz portfolio by a factor that falls with its mean-reversion speed and with costs.",
        "With costs, a position built today earns the alpha over its remaining life; a 2-day signal decays before the cost can be amortised.",
        "A single $\\gamma_{\\text{trade}}$ scales costs for all trades; but the right effective aversion depends on each signal’s decay. Think about what SPO with one knob does when trades from the two signals net against each other."
      ],
      "keyPoints": [
        "MPO (and the closed form) tilts toward the slow signal relative to SPO: its alpha persists, so its trades are worth their costs; the fast signal is traded partially and often netted.",
        "Advantage grows with portfolio size (impact larger) and saturates in $H$ around the slow signal’s relevant horizon for planning purposes but most of the gain is from the first few periods for the fast signal; predictions should be stated with a mechanism.",
        "One $\\gamma_{\\text{trade}}$ cannot get the right effective aversion for both decay rates; a workaround is to pre-scale signals by decay-adjusted factors (approximating the aim portfolio) before SPO.",
        "Under 3/2 impact, optimal trading is less \"partial\" for small trades and more for large trades than in the quadratic case; the simulation should show this.",
        "Honest comparison of predictions with the simulation, including where the closed form fails (linear costs give no-trade regions)."
      ],
      "followUps": [
        "Derive the aim-portfolio weights for two AR(1) signals under quadratic costs and compare with the MPO plan from CVXPY with $H=20$.",
        "How should the MPO terminal condition be chosen so that a short horizon does not liquidate the slow signal at the end of the plan?"
      ],
      "source": {
        "label": "Gârleanu & Pedersen (2013) — Dynamic Trading with Predictable Returns and Transaction Costs; Boyd et al. (2017) ch. 5 and §7.4, motivated by",
        "url": "https://doi.org/10.1111/jofi.12080",
        "relation": "motivated by"
      }
    },
    {
      "id": "cvx-portfolio-q7",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>A junior researcher wants at most 30 names in a long-only fund and adds $\\lambda\\|w\\|_1$ to the minimum-variance objective, raising $\\lambda$ until the portfolio is sparse enough.</p><ol><li>Show this cannot work: for every $\\lambda\\ge0$ the solution set is unchanged. Then show that in the long-short (130/30) version the same penalty does induce sparsity, as in Brodie et al. (2009), and explain the mechanism through the KKT conditions.</li><li>Construct a three-asset counterexample where an L1 penalty on <em>trades</em> $\\lambda\\|w-w_0\\|_1$ gives a portfolio with fewer trades but <em>more</em> held names than $w_0$. What does that say about using trade sparsity as a proxy for holding sparsity?</li><li>Construct an example where the reweighted-L1 heuristic (log-sum surrogate) converges to a 2-name solution while the true cardinality-2 optimum uses a different pair. Which property of the problem makes the heuristic go wrong?</li><li>Propose a heuristic that does work for the original goal, and say how you would certify how far it is from optimal.</li></ol>",
      "whyItMatters": "L1 for sparsity is a reflex. In fully invested long-only portfolios it does nothing, and even when it works it optimises a different objective. Knowing the failure modes avoids a common construction bug.",
      "hints": [
        "On $\\{w\\ge0,\\mathbf 1^\\top w=1\\}$, what is $\\|w\\|_1$?",
        "Start from $w_0$ concentrated in 2 names; make a third name attractive enough that moving a small amount into it is worth the trade penalty while the original names remain held.",
        "Reweighting follows the local landscape from the first (unweighted) solution; correlated assets with similar marginal value create multiple local minima of the log-sum surrogate. A certificate needs a lower bound: MIQP bound, or a perspective relaxation."
      ],
      "keyPoints": [
        "Long-only budget: $\\|w\\|_1=1$ is constant, so the penalty is a constant and changes nothing. In long-short, the penalty limits gross exposure (shorts), and sparsity comes from the subdifferential at zero ($|\\nabla_i f+\\nu|\\le\\lambda$ means $w_i=0$).",
        "Trade-penalty counterexample shows sparse trades but adding a name; trade sparsity is not holding sparsity.",
        "Reweighted L1 is a local method on a nonconvex surrogate (a sequential convex programming / majorisation-minimisation scheme); it can pick the wrong support when assets are nearly interchangeable.",
        "Working approach: MIQP with binaries (or perspective/cutting-plane methods) for certification, heuristics (relax-round-solve, greedy with re-optimisation) for speed, and a reported gap between heuristic and bound.",
        "Mentions that tiny weights should be thresholded and the convex problem re-solved (polishing) rather than just rounding."
      ],
      "followUps": [
        "Show that the perspective reformulation of $w_i^2/D_{ii}$ terms tightens the continuous relaxation of the cardinality-constrained problem, and quantify it on an example.",
        "For index tracking with a cardinality limit, compare greedy forward selection with reweighted L1 on public index constituents."
      ],
      "source": {
        "label": "EE364b slides: L1 methods for convex-cardinality problems (parts I and II); Brodie et al. (2009) — Sparse and stable Markowitz portfolios (PNAS), motivated by",
        "url": "https://web.stanford.edu/class/ee364b/lectures/l1_slides.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "cvx-portfolio-q8",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Your production optimiser must respect: minimum position size of 20 bp for any held name, minimum trade size of USD 50k, round lots in some Asian markets, and at most 400 names. Research back-tests sweep about 200 hyperparameter settings over 10 years of daily rebalances (about 500,000 solves). Production solves once per day under a 60-second limit.</p><ol><li>Design the research workflow (Boyd et al. 2024 §4.3 suggests back-testing with a convex formulation): which constraints you drop or relax, and how you check that results transfer.</li><li>Design the production solve: MIQP versus relax-round-solve versus a hybrid, how you warm-start, what you do on a time-out, and how you log the optimality gap.</li><li>Specify the monitoring that would detect when the convex research proxy and the nonconvex production portfolio diverge enough to matter (for example tracking error between them, or the gap in risk-adjusted objective).</li><li>Estimate the size of the effect of each nonconvex constraint for a USD 500M book and a USD 20B book, and say which ones can be ignored in research for each.</li></ol>",
      "whyItMatters": "Production constraints are nonconvex, but research needs speed and reproducibility. A principled split between convex research and nonconvex production, with monitoring of the gap, avoids both slow research and a back-test that production cannot reproduce.",
      "hints": [
        "Minimum position and trade sizes matter more for small books (many positions near the threshold); round lots matter when lot value is large relative to the target position.",
        "Relax-round-solve: solve convex, classify names as clearly in, clearly out, or ambiguous, fix the clear ones and re-solve; optionally give the ambiguous set to a small MIQP.",
        "Monitor the ex-ante tracking error between the research-style convex portfolio and the production portfolio, plus the objective gap, as daily statistics with alert thresholds."
      ],
      "keyPoints": [
        "Research: convex formulation (drop integrality and lots; keep min-size via L1-on-trades or ignore), with a periodic subsample re-run under the production nonconvex solver to verify transfer.",
        "Production: a hybrid with relax-round-solve to generate an incumbent, then MIQP with a time limit warm-started from it; fall back to the incumbent on time-out; log the bound and gap.",
        "Monitoring of ex-ante tracking error, objective gap and cost differences between research proxy and production, with thresholds tied to forecast-error scale.",
        "Scale analysis: at USD 500M, min trade and min position bind for many names; at USD 20B, cardinality and liquidity dominate while lots are negligible except for high-priced names in lot-heavy markets.",
        "Explicit reasoning about reproducibility: deterministic solver settings, seeds, and versioning."
      ],
      "followUps": [
        "How would you include fixed per-trade costs (Lobo, Fazel & Boyd 2007) in the same pipeline, and what relaxation would you use?",
        "Can differentiable optimisation tune hyperparameters on the convex proxy and still be valid for the nonconvex production policy?"
      ],
      "source": {
        "label": "Boyd et al. (2024) — Markowitz Portfolio Construction at Seventy §4.3; Diamond, Takapoui & Boyd (2018) on relax-round-solve; Lobo, Fazel & Boyd (2007) on fixed costs",
        "url": "https://arxiv.org/abs/2401.05080",
        "relation": "original"
      }
    }
  ],
  "projects": [
    {
      "id": "cvx-portfolio-r1",
      "title": "Replicate Boyd et al. (2017) Table 7.1 and Figure 7.2: rebalancing frequency and the SPO coarse grid",
      "level": "replication",
      "hours": "12–20",
      "paper": {
        "label": "Boyd, Busseti, Diamond, Kahn, Koh, Nystrup & Speth (2017) — Multi-Period Trading via Convex Optimization, §7.1–7.3 (Table 7.1, Figure 7.2)",
        "url": "https://doi.org/10.1561/2400000023"
      },
      "goal": "Reproduce (i) Table 7.1 — active return, active risk, annualised transaction cost and turnover of a uniform-benchmark tracking portfolio rebalanced daily, weekly, monthly, quarterly, annually or never, for USD 100M and USD 10B initial value — and (ii) the coarse SPO hyperparameter grid of Figure 7.2 (45 back-tests over gamma_risk x gamma_trade) using the paper’s synthetic forecasts. Then test how much the conclusions depend on the data source and on survivorship.",
      "data": "The paper used Quandl data for S&P 500 constituents (as of December 2016) continuously traded in 2012–2016; Quandl’s free WIKI dataset is discontinued, so use yfinance or stooq daily OHLCV for the same constituent list (document missing names), and the Fed funds or 3-month T-bill rate from FRED for cash. Cost parameters from §7.1: half-spread 5 bp, b = 1, c = 0, holding cost 1 bp; volatility proxy |log(open/close)|; 10-day moving averages for volume and volatility forecasts. The cvxportfolio repository includes code related to the paper’s examples. Public data only.",
      "steps": [
        "Rebuild the universe (S&P 500 constituents as of Dec 2016 continuously traded 2012–2016) and record how many names you could not obtain.",
        "Implement or configure the simulator with the §7.1 cost and holding parameters, separated from the policy.",
        "Table 7.1: run the six rebalancing frequencies for USD 100M and USD 10B starting from the uniform portfolio; compute active return and risk versus the uniform benchmark, annualised cost and annualised turnover as defined in §7.2.",
        "Risk model: monthly k = 15 PCA factor model from a 2-year window with diagonal matched to the empirical second moment (§7.3).",
        "Forecasts: r_hat = alpha (r + eps), eps ~ N(0, 0.02 I), alpha = 0.0005 / (0.0005 + 0.02) (eq. 7.1); check that the sign hit rate is about 54%.",
        "Run the 45-point coarse grid (gamma_risk in {0.1, 0.3, 1, 3, 10, 30, 100, 300, 1000}, gamma_trade in {1, 2, 5, 10, 20}, gamma_hold = 1) with leverage <= 3 and USD 100M start; plot excess return versus excess risk curves per gamma_trade.",
        "Robustness: repeat Figure 7.2 on 2017–2023 with the current constituent list and with a survivorship-free subset you can construct, and compare."
      ],
      "deliverables": [
        "Code that regenerates both artefacts from raw downloads with fixed seeds.",
        "Your Table 7.1 next to the paper’s.",
        "Your Figure 7.2 with the paper’s qualitative findings annotated.",
        "Short note on data differences, survivorship and what changed in the robustness run."
      ],
      "acceptance": [
        "Table 7.1: annualised turnover per frequency within 15% of the paper (e.g. about 220% daily, 106% weekly, 53% monthly, 30% quarterly, 12.5% annually), and the \"hold\" active risk of the same order as the paper’s 1.53%.",
        "Table 7.1: transaction cost is higher for USD 10B than for USD 100M at every rebalancing frequency, and decreases monotonically from daily to annual in both cases.",
        "The synthetic forecasts have a sign agreement with realised returns between 52% and 56%.",
        "Figure 7.2: gamma_trade = 1 is clearly dominated, and the best curves are at intermediate gamma_trade (around 5), as reported; deviations are explained.",
        "The robustness run reports whether the best gamma_trade region moves, with the number of back-tests run."
      ],
      "extensions": [
        "Reproduce the 2-period MPO comparison (Figure 7.7) with the same synthetic forecasts.",
        "Replace the synthetic forecasts with a genuine public signal and see whether the SPO frontier keeps its shape."
      ]
    }
  ],
  "problems": [
    {
      "id": "cvx-portfolio-x1",
      "title": "Two-asset Markowitz: minimum variance and the affine frontier",
      "points": 9,
      "difficulty": 1,
      "source": {
        "label": "B&V §4.4.1 (Markowitz QP) and §4.7.6 (risk-return trade-off)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Two assets with annual expected returns $\\mu=(8\\%,\\ 4\\%)$, vols $20\\%$ and $10\\%$, correlation $0.25$:</p>$$\\Sigma=\\begin{pmatrix}0.04&0.005\\\\0.005&0.01\\end{pmatrix}.$$<p>Fully invested: $\\mathbf 1^\\top w=1$, shorting allowed.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Find the minimum-variance portfolio, its variance and vol.",
          "hints": [
            "With two assets, $w_1=(\\sigma_2^2-\\sigma_{12})/(\\sigma_1^2+\\sigma_2^2-2\\sigma_{12})$."
          ],
          "solution": "<p>Minimise $w^\\top\\Sigma w$ with $w=(\\theta,1-\\theta)$: derivative $2\\theta\\sigma_1^2-2(1-\\theta)\\sigma_2^2+2(1-2\\theta)\\sigma_{12}=0$ gives $\\theta=\\frac{\\sigma_2^2-\\sigma_{12}}{\\sigma_1^2+\\sigma_2^2-2\\sigma_{12}}=\\frac{0.005}{0.04}=0.125$. So $w_{mv}=(0.125,\\ 0.875)$, variance $0.125^2(0.04)+2(0.125)(0.875)(0.005)+0.875^2(0.01)=0.009375$, vol $9.68\\%$, below the 10% of the less volatile asset.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Formula or KKT derivation"
            },
            {
              "pts": 1,
              "item": "$w_{mv}=(0.125,0.875)$"
            },
            {
              "pts": 1,
              "item": "Variance $0.009375$, vol $9.68\\%$"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Solve $\\max_w\\ \\mu^\\top w-\\gamma w^\\top\\Sigma w$ s.t. $\\mathbf 1^\\top w=1$ in closed form, show that $w(\\gamma)=w_{mv}+\\frac1{2\\gamma}\\Sigma^{-1}(\\mu-\\nu\\mathbf 1)$ with $\\nu=\\frac{\\mathbf 1^\\top\\Sigma^{-1}\\mu}{\\mathbf 1^\\top\\Sigma^{-1}\\mathbf 1}$, and evaluate at $\\gamma=2$ and $\\gamma=0.5$.",
          "hints": [
            "$\\Sigma^{-1}=\\frac{1}{0.000375}\\begin{pmatrix}0.01&-0.005\\\\-0.005&0.04\\end{pmatrix}$.",
            "KKT: $\\mu-2\\gamma\\Sigma w=\\eta\\mathbf 1$; solve for $w$ and impose the budget."
          ],
          "solution": "<p>KKT: $\\mu-2\\gamma\\Sigma w-\\eta\\mathbf 1=0$, so $w=\\frac1{2\\gamma}\\Sigma^{-1}(\\mu-\\eta\\mathbf 1)$. The budget gives $\\eta=\\nu-\\frac{2\\gamma}{\\mathbf 1^\\top\\Sigma^{-1}\\mathbf 1}$, and substituting yields $w(\\gamma)=w_{mv}+\\frac1{2\\gamma}\\Sigma^{-1}(\\mu-\\nu\\mathbf 1)$: affine in $1/\\gamma$. Numbers: $\\Sigma^{-1}=\\begin{pmatrix}26.67&-13.33\\\\-13.33&106.67\\end{pmatrix}$, $\\Sigma^{-1}\\mathbf 1=(13.33,93.33)$, $\\Sigma^{-1}\\mu=(1.6,3.2)$, $\\nu=4.8/106.67=0.045$, $\\Sigma^{-1}(\\mu-\\nu\\mathbf 1)=(1,-1)$. So</p>$$w(\\gamma)=(0.125,0.875)+\\tfrac1{2\\gamma}(1,-1).$$<p>$\\gamma=2$: $w=(0.375,0.625)$, return $5.5\\%$, vol $10.9\\%$. $\\gamma=0.5$: $w=(1.125,-0.125)$, return $8.5\\%$, vol $22.2\\%$ (short the low-vol asset).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "KKT and elimination of the multiplier"
            },
            {
              "pts": 1,
              "item": "Affine-in-$1/\\gamma$ form"
            },
            {
              "pts": 1,
              "item": "$\\nu=0.045$ and direction $(1,-1)$"
            },
            {
              "pts": 1,
              "item": "$w(2)=(0.375,0.625)$ and $w(0.5)=(1.125,-0.125)$"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Interpret the direction $\\Sigma^{-1}(\\mu-\\nu\\mathbf 1)$: what kind of portfolio is it, and what changes once a long-only constraint is added?",
          "hints": [
            "Its weights sum to zero."
          ],
          "solution": "<p>$\\mathbf 1^\\top\\Sigma^{-1}(\\mu-\\nu\\mathbf 1)=0$ by the choice of $\\nu$: it is a self-financing long-short portfolio (here long asset 1, short asset 2). Every frontier portfolio is the minimum-variance portfolio plus $\\frac1{2\\gamma}$ units of this zero-cost tilt (two-fund separation). With $w\\ge0$ the solution is only piecewise affine in $1/\\gamma$: once $w_2$ hits zero (at $1/(2\\gamma)=0.875$, i.e. $\\gamma\\approx0.57$) the portfolio stays at $(1,0)$, the maximum-return asset, for all smaller $\\gamma$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Zero-cost tilt / two-fund separation"
            },
            {
              "pts": 1,
              "item": "Long-only gives a piecewise-affine path ending at $(1,0)$ when $\\gamma\\lesssim0.57$"
            }
          ]
        }
      ],
      "takeaway": "Without inequality constraints, the Markowitz solution is the minimum-variance portfolio plus $1/(2\\gamma)$ times a fixed zero-cost tilt; inequality constraints make the path piecewise affine."
    },
    {
      "id": "cvx-portfolio-x2",
      "title": "Loss-risk constraint as a second-order cone",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "B&V Example 4.8 (§4.4.2, portfolio optimization with loss risk constraints)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      },
      "stem": "<p>Same two assets as before: $\\mu=(0.08,0.04)$, $\\Sigma=\\begin{pmatrix}0.04&0.005\\\\0.005&0.01\\end{pmatrix}$, $w=(\\theta,1-\\theta)$. The investor requires $\\operatorname{prob}(r\\le\\alpha)\\le\\beta$ for the portfolio return $r=w^\\top x$, with loss level $\\alpha=-15\\%$ and $\\beta=5\\%$, and otherwise maximises $\\mu^\\top w$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Assuming $x\\sim\\mathcal N(\\mu,\\Sigma)$, show that the constraint is $\\mu^\\top w+\\Phi^{-1}(\\beta)\\|\\Sigma^{1/2}w\\|_2\\ge\\alpha$, and that it is a convex (second-order cone) constraint iff $\\beta\\le1/2$.",
          "hints": [
            "$r\\sim\\mathcal N(\\mu^\\top w,\\ w^\\top\\Sigma w)$; standardise."
          ],
          "solution": "<p>$r\\sim\\mathcal N(\\bar r,\\sigma_r^2)$ with $\\bar r=\\mu^\\top w$, $\\sigma_r=\\|\\Sigma^{1/2}w\\|_2$. Then $\\operatorname{prob}(r\\le\\alpha)=\\Phi\\big((\\alpha-\\bar r)/\\sigma_r\\big)\\le\\beta\\iff(\\alpha-\\bar r)/\\sigma_r\\le\\Phi^{-1}(\\beta)\\iff\\bar r+\\Phi^{-1}(\\beta)\\sigma_r\\ge\\alpha$. For $\\beta\\le1/2$, $\\Phi^{-1}(\\beta)\\le0$ and the constraint reads $-\\Phi^{-1}(\\beta)\\|\\Sigma^{1/2}w\\|_2\\le\\mu^\\top w-\\alpha$: a norm bounded by an affine function, an SOC constraint. For $\\beta>1/2$ the coefficient is positive, and the set $\\{\\|\\Sigma^{1/2}w\\|\\ge(\\alpha-\\mu^\\top w)/\\Phi^{-1}(\\beta)\\}$ is the outside of a cone, which is nonconvex.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Standardisation to the quantile form"
            },
            {
              "pts": 1,
              "item": "SOC form for $\\beta\\le1/2$"
            },
            {
              "pts": 1,
              "item": "Nonconvex for $\\beta>1/2$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Solve the problem on the budget line. Give $\\theta^\\star$, the expected return and the vol of the optimal portfolio.",
          "hints": [
            "$w^\\top\\Sigma w=0.04\\theta^2-0.01\\theta+0.01$, $\\mu^\\top w=0.04+0.04\\theta$, $\\Phi^{-1}(0.05)=-1.645$.",
            "The return increases with $\\theta$, so push $\\theta$ up until the constraint binds: solve $(0.19+0.04\\theta)^2=1.645^2(0.04\\theta^2-0.01\\theta+0.01)$."
          ],
          "solution": "<p>$\\mu^\\top w=0.04+0.04\\theta$ increases in $\\theta$, so the optimum is the largest $\\theta$ with $0.04+0.04\\theta+0.15\\ge1.645\\sqrt{0.04\\theta^2-0.01\\theta+0.01}$. At $\\theta=0$: $0.19\\ge0.1645$, feasible. Squaring at equality with $k^2=1.645^2=2.7055$:</p>$$(0.0016-0.04k^2)\\theta^2+(0.0152+0.01k^2)\\theta+(0.0361-0.01k^2)=0\\iff-0.10662\\theta^2+0.04226\\theta+0.00905=0,$$<p>positive root $\\theta^\\star=0.550$. So $w^\\star=(0.550,\\ 0.450)$, expected return $6.20\\%$, vol $12.89\\%$. Check: $6.20\\%-1.645\\times12.89\\%=-15.0\\%$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Monotone objective: constraint binds at the optimum"
            },
            {
              "pts": 1,
              "item": "Correct quadratic"
            },
            {
              "pts": 1,
              "item": "$\\theta^\\star\\approx0.550$, return $6.2\\%$, vol $12.9\\%$"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Critique the Gaussian assumption. The distribution-free (one-sided Chebyshev/Cantelli) version requires $\\mu^\\top w-\\alpha\\ge\\sqrt{(1-\\beta)/\\beta}\\,\\sigma_r$. Show it is infeasible here for $\\beta=5\\%$, and find the smallest $\\beta$ for which it becomes feasible.",
          "hints": [
            "$\\sqrt{0.95/0.05}=4.36$. Feasibility needs $\\max_\\theta(\\mu^\\top w-\\alpha)/\\sigma_r\\ge4.36$.",
            "That maximum is a tangency (maximum \"Sharpe ratio\" with risk-free rate $\\alpha$) problem; it is attained near $\\theta\\approx0.17$."
          ],
          "solution": "<p>Cantelli multiplier $\\sqrt{19}=4.36$ versus $1.645$. Feasibility requires $\\max_\\theta\\frac{0.19+0.04\\theta}{\\sqrt{0.04\\theta^2-0.01\\theta+0.01}}\\ge4.36$. This ratio is maximised at the tangency portfolio for \"risk-free rate\" $\\alpha=-15\\%$: $w\\propto\\Sigma^{-1}(\\mu-\\alpha\\mathbf 1)=\\Sigma^{-1}(0.23,0.19)=(3.6,17.2)$, normalised $\\theta=0.173$, with ratio $2.024$. Since $2.024<4.36$ the constraint is infeasible for every portfolio (even the minimum-variance one has $0.195/0.0968=2.01$). Feasible iff $\\sqrt{(1-\\beta)/\\beta}\\le2.024$, i.e. $\\beta\\ge1/(1+2.024^2)=0.196$. A distribution-free guarantee at this loss level can only be made at about 20% probability, not 5%. Fat tails matter in between: a Student-$t$ with 4 degrees of freedom has a 5% quantile (scaled to unit variance) of about $-1.51$ (less extreme than the Gaussian $-1.645$), but its 1% quantile is $-2.65$ versus $-2.33$: the Gaussian understates risk only deeper in the tail, so the choice of $\\beta$ matters.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Cantelli multiplier $4.36$ vs $1.645$"
            },
            {
              "pts": 1,
              "item": "Maximum ratio $\\approx2.02$ via tangency, hence infeasible"
            },
            {
              "pts": 1,
              "item": "Smallest feasible $\\beta\\approx0.196$"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Interpret: in what sense is this constraint a VaR constraint, and what does it leave out that CVaR would capture?",
          "hints": [
            "$\\operatorname{prob}(r\\le\\alpha)\\le\\beta$ says the $\\beta$-quantile of $r$ is at least $\\alpha$."
          ],
          "solution": "<p>The constraint says the $\\beta$-quantile of the return is at least $\\alpha$, i.e. $\\mathrm{VaR}_{\\beta}\\le-\\alpha$ (15% at 95% confidence). Under normality VaR is convex in $w$ (a norm plus a linear term). VaR says nothing about how large losses are beyond the quantile, and for non-elliptical (e.g. scenario-based, skewed) returns it is not convex. CVaR, the expected loss in the worst $\\beta$ tail, bounds the tail size, is convex for any distribution, and has an LP formulation on scenarios (Rockafellar–Uryasev).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Quantile/VaR reading of the constraint"
            },
            {
              "pts": 1,
              "item": "CVaR: tail magnitude and convexity for general distributions"
            }
          ]
        }
      ],
      "takeaway": "A Gaussian loss-probability limit is a second-order cone constraint when $\\beta\\le1/2$. The distribution-free version multiplies the vol by $\\sqrt{(1-\\beta)/\\beta}$ and can be infeasible where the Gaussian one is comfortable."
    },
    {
      "id": "cvx-portfolio-x3",
      "title": "Beta-neutral minimum variance with a one-factor model",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Boyd et al. (2017), Multi-Period Trading via Convex Optimization (factor risk model)",
        "url": "https://doi.org/10.1561/2400000023",
        "relation": "motivated by"
      },
      "stem": "<p>One-factor model for three stocks: $\\Sigma=\\sigma_f^2\\,bb^\\top+D$ with market betas $b=(1.2,\\ 1.0,\\ 0.6)$, factor variance $\\sigma_f^2=0.04$ (20% market vol), idiosyncratic variances $D=\\operatorname{diag}(0.04,\\ 0.02,\\ 0.01)$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 2,
          "prompt": "Compute the variance of the equal-weight portfolio using the exposure $y=b^\\top w$, and split it into factor and idiosyncratic parts.",
          "hints": [
            "$w^\\top\\Sigma w=\\sigma_f^2y^2+w^\\top Dw$."
          ],
          "solution": "<p>$y=b^\\top w=(1.2+1.0+0.6)/3=0.9333$. Factor variance $0.04\\times0.9333^2=0.03484$; idiosyncratic $\\frac19(0.04+0.02+0.01)=0.00778$. Total $0.04262$ (vol $20.6\\%$), about $82\\%$ from the factor. The computation never forms $\\Sigma$: $O(nk)$ instead of $O(n^2)$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Exposure $0.933$"
            },
            {
              "pts": 1,
              "item": "Variance $0.0426$ with the factor/idio split"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Find the minimum-variance portfolio subject to $\\mathbf 1^\\top w=1$ and $b^\\top w=0$ (fully invested, beta-neutral). Show that $w=D^{-1}(a\\mathbf 1+cb)$ for scalars $a,c$, compute them, and show that the minimum variance equals $a$.",
          "hints": [
            "With $b^\\top w=0$ the factor term vanishes, so you minimise $w^\\top Dw$ subject to two linear constraints.",
            "The $2\\times2$ system has entries $\\sum1/D_i=175$, $\\sum b_i/D_i=140$, $\\sum b_i^2/D_i=122$."
          ],
          "solution": "<p>On $b^\\top w=0$, $w^\\top\\Sigma w=w^\\top Dw$. KKT: $2Dw=a'\\mathbf 1+c'b$, so $w=D^{-1}(a\\mathbf 1+cb)$. The constraints give</p>$$\\begin{pmatrix}175&140\\\\140&122\\end{pmatrix}\\begin{pmatrix}a\\\\c\\end{pmatrix}=\\begin{pmatrix}1\\\\0\\end{pmatrix}\\Rightarrow\\begin{pmatrix}a\\\\c\\end{pmatrix}=\\frac1{1750}\\begin{pmatrix}122\\\\-140\\end{pmatrix}=\\begin{pmatrix}0.06971\\\\-0.08\\end{pmatrix}.$$<p>$w_i=(a+cb_i)/D_i$: $w=(-0.657,\\ -0.514,\\ 2.171)$. Check: sum $1$, beta $-0.789-0.514+1.303=0$. Variance $w^\\top Dw=w^\\top(a\\mathbf 1+cb)=a\\cdot1+c\\cdot0=a=0.0697$, vol $26.4\\%$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Factor term vanishes; reduces to minimising $w^\\top Dw$"
            },
            {
              "pts": 1,
              "item": "Form $w=D^{-1}(a\\mathbf 1+cb)$ and the $2\\times2$ system"
            },
            {
              "pts": 1,
              "item": "$w=(-0.657,-0.514,2.171)$"
            },
            {
              "pts": 1,
              "item": "Variance $=a=0.0697$"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Compute the Euler risk contributions $RC_i=w_i(\\Sigma w)_i/\\sigma_p$ and interpret them. Why is the portfolio so levered?",
          "hints": [
            "With $b^\\top w=0$, $\\Sigma w=Dw$."
          ],
          "solution": "<p>$\\Sigma w=Dw+\\sigma_f^2b(b^\\top w)=Dw$, so $RC_i=w_i^2D_i/\\sigma_p$: $(0.0654,\\ 0.0200,\\ 0.1786)$, summing to $\\sigma_p=0.264$, i.e. $25\\%,\\ 8\\%,\\ 68\\%$. All risk is idiosyncratic, concentrated in the low-beta stock. To be fully invested and beta-neutral with all betas positive, the portfolio must be long the low-beta name (217%) and short the high-beta names. With betas this close, neutralising a unit of net long exposure needs large gross positions (gross leverage $3.34$).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Contributions $(0.065,0.020,0.179)$ summing to $\\sigma_p$"
            },
            {
              "pts": 1,
              "item": "All idiosyncratic, dominated by stock 3"
            },
            {
              "pts": 1,
              "item": "Leverage explained by positive betas and the budget"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Critique: betas are estimated. If each true beta can differ from the estimate by up to $\\pm0.1$, what is the worst-case factor exposure and vol of this portfolio? What does that suggest for the formulation?",
          "hints": [
            "Worst-case $|(b+\\delta)^\\top w|=0.1\\|w\\|_1$ since $b^\\top w=0$."
          ],
          "solution": "<p>$(b+\\delta)^\\top w=\\delta^\\top w$, maximised in absolute value at $0.1\\|w\\|_1=0.1\\times3.343=0.334$. That adds factor variance $0.04\\times0.334^2=0.00447$: total vol $\\sqrt{0.0697+0.0045}=27.2\\%$, with a market exposure of a third of NAV in the worst case. Exact neutrality to a noisy beta is fragile, and the error scales with gross leverage. Better: a robust exposure constraint ($|b^\\top w|+0.1\\|w\\|_1\\le\\epsilon$, which penalises leverage), a soft penalty on exposure, or shrunk/Bayesian betas.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Worst exposure $0.1\\|w\\|_1=0.334$ and vol $27.2\\%$"
            },
            {
              "pts": 1,
              "item": "Robust or soft neutrality / leverage penalty as remedy"
            }
          ]
        }
      ],
      "takeaway": "With a factor model, neutralising the factor kills the factor term and leaves a diagonal QP with closed form $w=D^{-1}(a\\mathbf 1+cb)$. The leverage this needs makes the neutrality only as good as the beta estimates."
    },
    {
      "id": "cvx-portfolio-x4",
      "title": "No-trade bands and the 3/2-power impact trade",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "Boyd et al. (2017), Multi-Period Trading via Convex Optimization (transaction cost model)",
        "url": "https://doi.org/10.1561/2400000023",
        "relation": "motivated by"
      },
      "stem": "<p>Single-name, single-period trade decision. Current holding $h$ (fraction of NAV), trade $z$, post-trade holding $h+z$. Daily alpha $\\alpha=20$ bp, daily variance $\\sigma^2=0.0004$ (2% vol), risk aversion $\\gamma=50$, half-spread $a=5$ bp. Objective: $\\max_z\\ \\alpha(h+z)-\\gamma\\sigma^2(h+z)^2-a|z|$ (part a), and the impact model $c|z|^{3/2}$ (part b).</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Show that the optimal post-trade holding is the projection of $h$ onto the band $\\big[\\frac{\\alpha-a}{2\\gamma\\sigma^2},\\frac{\\alpha+a}{2\\gamma\\sigma^2}\\big]$. Compute the band and the trade for $h=2\\%$.",
          "hints": [
            "Optimality: $\\alpha-2\\gamma\\sigma^2(h+z)\\in a\\,\\partial|z|$."
          ],
          "solution": "<p>Let $x=h+z$. Optimality: $\\alpha-2\\gamma\\sigma^2x\\in a\\,\\partial|z|$. If $z>0$: $x=\\frac{\\alpha-a}{2\\gamma\\sigma^2}$; if $z<0$: $x=\\frac{\\alpha+a}{2\\gamma\\sigma^2}$; if $z=0$: need $|\\alpha-2\\gamma\\sigma^2h|\\le a$, i.e. $h$ inside the band. So $x^\\star=\\Pi_{[L,U]}(h)$ with $L,U=\\frac{\\alpha\\mp a}{2\\gamma\\sigma^2}$. Numbers: $2\\gamma\\sigma^2=0.04$; target (no costs) $0.002/0.04=5\\%$; band $[0.0015/0.04,\\ 0.0025/0.04]=[3.75\\%,\\ 6.25\\%]$. From $h=2\\%$, buy $z=1.75\\%$ of NAV to reach the lower edge $3.75\\%$, not the 5% target.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Subgradient optimality condition"
            },
            {
              "pts": 1,
              "item": "Projection onto the band"
            },
            {
              "pts": 1,
              "item": "Band $[3.75\\%,6.25\\%]$, trade $1.75\\%$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Ignore risk and consider $\\max_z\\ \\alpha z-a|z|-c|z|^{3/2}$ with $c=0.02$. Derive $z^\\star$ in closed form and compute it, the net profit, and the fraction of gross alpha kept.",
          "hints": [
            "For $\\alpha>a$, $z>0$ and $\\alpha-a=\\tfrac32cz^{1/2}$."
          ],
          "solution": "<p>If $|\\alpha|\\le a$, $z^\\star=0$. For $\\alpha>a$: $\\alpha-a-\\tfrac32cz^{1/2}=0\\Rightarrow z^\\star=\\Big(\\frac{2(\\alpha-a)}{3c}\\Big)^2$. With $\\alpha-a=0.0015$: $z^\\star=(0.003/0.06)^2=0.05^2=0.0025$ (25 bp of NAV). Gross alpha $\\alpha z=5\\times10^{-6}$, spread $1.25\\times10^{-6}$, impact $c z^{3/2}=0.02\\times1.25\\times10^{-4}=2.5\\times10^{-6}$, net $1.25\\times10^{-6}$, i.e. 25% of the gross alpha. At the optimum, impact cost is two thirds of $(\\alpha-a)z$: the general rule for a $3/2$-power cost is that marginal impact $\\tfrac32cz^{1/2}$ equals $\\tfrac32$ times average impact.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Closed form $z^\\star=(2(\\alpha-a)/(3c))^2$"
            },
            {
              "pts": 1,
              "item": "$z^\\star=25$ bp"
            },
            {
              "pts": 1,
              "item": "Net profit and the 2/3 impact share (25% of gross kept)"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Interpret: how does the band width depend on volatility and risk aversion, and why do practitioners multiply $a$ by a tuned $\\gamma_{\\text{trade}}>1$ in single-period optimisation?",
          "hints": [
            "Width $=a/(\\gamma\\sigma^2)$. What does a single-period model ignore about tomorrow?"
          ],
          "solution": "<p>The band width is $\\frac{a}{\\gamma\\sigma^2}$: wider for high spreads, narrower for volatile names or high risk aversion, where deviating from target is expensive in risk. Single-period optimisation charges the cost once but credits only one period of alpha, while a position, once bought, earns alpha for several periods and may need to be traded back. It also uses noisy alphas that would cause churn. Scaling costs by $\\gamma_{\\text{trade}}$ (tuned in back-tests, often well above 1) widens the band to approximate the multi-period trade-off and to suppress noise trading.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Band width $a/(\\gamma\\sigma^2)$ and its comparative statics"
            },
            {
              "pts": 1,
              "item": "$\\gamma_{\\text{trade}}$ compensates for single-period myopia / forecast noise"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Critique the $3/2$-power model in (b) as used inside a daily optimiser: name two features of real impact it misses.",
          "hints": [
            "Is impact instantaneous and independent of yesterday's trading?"
          ],
          "solution": "<p>(1) Impact is transient and decays over time (propagator models): trading the same name on consecutive days costs more than two independent trades, which a per-period separable cost ignores. (2) The coefficient depends on participation (trade size relative to traded volume), and volume varies with time of day, events and the trading of others; a fixed $c$ misprices large trades on low-volume days. Also: the model is in expectation and ignores the variance of execution cost, and permanent impact means your own trades move the prices that feed tomorrow's signal.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Transient/decaying impact across periods"
            },
            {
              "pts": 1,
              "item": "Volume/participation dependence or cost variance / permanent impact"
            }
          ]
        }
      ],
      "takeaway": "Linear costs create a no-trade band of width $a/(\\gamma\\sigma^2)$ around the target; a $3/2$-power cost gives a closed-form trade where impact eats two thirds of the spread-adjusted alpha."
    },
    {
      "id": "cvx-portfolio-x5",
      "title": "Worst-case covariance in a Frobenius ball is ridge shrinkage",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "Boyd et al. (2017), Multi-Period Trading via Convex Optimization (covariance forecast error)",
        "url": "https://doi.org/10.1561/2400000023",
        "relation": "motivated by"
      },
      "stem": "<p>Your covariance forecast is $\\hat\\Sigma$, and you only trust it up to a symmetric perturbation $\\Delta$ with $\\|\\Delta\\|_F\\le\\rho$. You minimise the worst-case variance $\\sup_{\\|\\Delta\\|_F\\le\\rho}w^\\top(\\hat\\Sigma+\\Delta)w$ subject to $\\mathbf 1^\\top w=1$. Two assets with vols 20% and 10%, correlation 0.9:</p>$$\\hat\\Sigma=\\begin{pmatrix}0.04&0.018\\\\0.018&0.01\\end{pmatrix}.$$",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Show that $\\sup_{\\|\\Delta\\|_F\\le\\rho}w^\\top\\Delta w=\\rho\\|w\\|_2^2$, so the robust problem is $\\min w^\\top(\\hat\\Sigma+\\rho I)w$ s.t. $\\mathbf 1^\\top w=1$.",
          "hints": [
            "$w^\\top\\Delta w=\\langle\\Delta,ww^\\top\\rangle_F$; apply Cauchy–Schwarz in the Frobenius inner product."
          ],
          "solution": "<p>$w^\\top\\Delta w=\\operatorname{tr}(\\Delta ww^\\top)=\\langle\\Delta,ww^\\top\\rangle_F\\le\\|\\Delta\\|_F\\|ww^\\top\\|_F=\\rho\\|w\\|_2^2$, since $\\|ww^\\top\\|_F=\\|w\\|_2^2$. Equality at $\\Delta=\\rho\\,ww^\\top/\\|w\\|_2^2$, which is symmetric (and PSD, so $\\hat\\Sigma+\\Delta$ stays a valid covariance). Hence the worst-case variance is $w^\\top(\\hat\\Sigma+\\rho I)w$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Frobenius Cauchy–Schwarz"
            },
            {
              "pts": 1,
              "item": "Maximiser $\\rho ww^\\top/\\|w\\|^2$ is admissible"
            },
            {
              "pts": 1,
              "item": "Robust problem $=$ ridge-shrunk covariance"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Compute the minimum-variance portfolio for $\\rho=0$ and $\\rho=0.005$. Report weights, gross leverage, nominal variance $w^\\top\\hat\\Sigma w$ and worst-case variance.",
          "hints": [
            "Two-asset formula: $w_1=(\\Sigma_{22}-\\Sigma_{12})/(\\Sigma_{11}+\\Sigma_{22}-2\\Sigma_{12})$."
          ],
          "solution": "<p>$\\rho=0$: $w_1=(0.01-0.018)/(0.05-0.036)=-0.571$, $w=(-0.571,\\ 1.571)$, gross $2.14$, variance $0.00543$ (vol 7.4%).</p><p>$\\rho=0.005$: $\\hat\\Sigma+\\rho I$ has diagonal $(0.045,0.015)$, so $w_1=(0.015-0.018)/(0.06-0.036)=-0.125$, $w=(-0.125,\\ 1.125)$, gross $1.25$. Nominal variance $0.00822$ (vol 9.1%), worst-case $0.00822+0.005\\times1.281=0.01463$. For comparison, the $\\rho=0$ portfolio has worst-case variance $0.00543+0.005\\times2.796=0.01941$, so the robust portfolio is much better in the worst case and pays about 1.7 vol points nominally.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\rho=0$: $(-0.571,1.571)$, variance $0.0054$"
            },
            {
              "pts": 1,
              "item": "$\\rho=0.005$: $(-0.125,1.125)$"
            },
            {
              "pts": 1,
              "item": "Nominal vs worst-case variances, comparison with the non-robust portfolio"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Interpret $\\hat\\Sigma+\\rho I$ spectrally and explain why it reduces leverage, relating it to linear shrinkage (Ledoit–Wolf).",
          "hints": [
            "Eigenvalues of $\\hat\\Sigma$ are about $0.0484$ and $0.00157$."
          ],
          "solution": "<p>Adding $\\rho I$ adds $\\rho$ to every eigenvalue: $0.0484\\to0.0534$, $0.00157\\to0.00657$, so the condition number drops from 31 to 8. The min-variance portfolio loads on $\\Sigma^{-1}\\mathbf 1$, heavily on the small-eigenvalue direction (the long-short spread between the two correlated assets). Raising that eigenvalue makes the spread look riskier, which cuts the hedge ratio and the gross leverage. This is linear shrinkage toward a multiple of the identity, as in Ledoit–Wolf ($(1-\\delta)\\hat\\Sigma+\\delta\\bar\\lambda I$), up to a rescaling that does not change the min-variance weights. It is also an $\\ell_2$ penalty on weights: $\\min w^\\top\\hat\\Sigma w+\\rho\\|w\\|^2$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Eigenvalue shift and lower condition number"
            },
            {
              "pts": 1,
              "item": "Link to small-eigenvalue spread bets, Ledoit–Wolf and $\\ell_2$ weight penalty"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Critique: what is wrong with a Frobenius ball as the uncertainty model for an equity covariance matrix, and what would you use instead?",
          "hints": [
            "Is the estimation error the same size in every direction and for every asset?"
          ],
          "solution": "<p>The Frobenius ball is rotation invariant and in absolute variance units: it assumes the same error size in every direction and for every asset, so a 10%-vol utility and a 60%-vol biotech get the same absolute penalty. Real estimation error is relative (proportional to $\\sqrt{\\Sigma_{ii}\\Sigma_{jj}}$) and largest in the small-eigenvalue directions. Better: the elementwise relative box of Boyd et al. (2017)/Markowitz++ (which yields a penalty $(\\sum_i\\sigma_i|w_i|)^2$), a factor-structured uncertainty set (errors in loadings and factor covariance), or nonlinear shrinkage that targets the small eigenvalues.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Isotropic, absolute-scale error assumption is unrealistic"
            },
            {
              "pts": 1,
              "item": "Names a structured alternative (relative box, factor-structured set, nonlinear shrinkage)"
            }
          ]
        }
      ],
      "takeaway": "Robustness to a Frobenius-ball error in the covariance is exactly ridge shrinkage $\\hat\\Sigma+\\rho I$: it de-levers the small-eigenvalue spread bets, but treats every asset and direction as equally uncertain."
    },
    {
      "id": "cvx-portfolio-x6",
      "title": "Trade partially toward the target: multi-period vs single-period",
      "points": 12,
      "difficulty": 3,
      "source": {
        "label": "Gârleanu & Pedersen (2013), Dynamic Trading with Predictable Returns and Transaction Costs, J. Finance 68(6); Boyd et al. (2017) ch. 5",
        "url": "https://doi.org/10.1111/jofi.12080",
        "relation": "motivated by"
      },
      "stem": "<p>One asset, constant target holding $h^\\star$ (e.g. $\\alpha/(\\gamma\\sigma^2)$). Each period you choose $h_t$ and pay tracking and quadratic trading costs:</p>$$\\min_{h_1,h_2,\\dots}\\ \\sum_{t\\ge1}\\Big[\\tfrac k2(h_t-h^\\star)^2+\\tfrac\\lambda2(h_t-h_{t-1})^2\\Big],\\qquad h_0\\ \\text{given},$$<p>with $k=1$, $\\lambda=12$ (no discounting). Write $x_t=h_t-h^\\star$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Using a value function $V(x)=\\tfrac P2x^2$, derive the Bellman equation and show that the optimal policy is $x_t=(1-a)x_{t-1}$ with $P=\\frac{-k+\\sqrt{k^2+4k\\lambda}}{2}$ and $1-a=\\frac{\\lambda}{k+\\lambda+P}$.",
          "hints": [
            "$V(x_0)=\\min_x\\ \\tfrac k2x^2+\\tfrac\\lambda2(x-x_0)^2+V(x)$.",
            "The minimiser is $x=\\lambda x_0/(k+\\lambda+P)$; substituting gives $P=\\lambda(k+P)/(k+\\lambda+P)$."
          ],
          "solution": "<p>The problem is stationary, so $V(x_0)=\\min_x\\ \\tfrac k2x^2+\\tfrac\\lambda2(x-x_0)^2+\\tfrac P2x^2$. FOC: $(k+P)x+\\lambda(x-x_0)=0\\Rightarrow x=\\frac{\\lambda}{k+\\lambda+P}x_0$. Let $S=k+\\lambda+P$. Substituting, $\\tfrac{k+P}2\\frac{\\lambda^2}{S^2}x_0^2+\\tfrac\\lambda2\\frac{(k+P)^2}{S^2}x_0^2=\\frac{\\lambda(k+P)}{2S}x_0^2$, so</p>$$P=\\frac{\\lambda(k+P)}{k+\\lambda+P}\\iff P^2+kP-k\\lambda=0\\iff P=\\frac{-k+\\sqrt{k^2+4k\\lambda}}2,$$<p>the positive root ($V\\ge0$). The policy is $x_t=(1-a)x_{t-1}$ with $1-a=\\lambda/(k+\\lambda+P)$, i.e. trade a fraction $a=\\frac{k+P}{k+\\lambda+P}$ of the way to the target each period.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Bellman equation with quadratic value function"
            },
            {
              "pts": 1,
              "item": "FOC and the linear policy"
            },
            {
              "pts": 2,
              "item": "Riccati equation $P^2+kP-k\\lambda=0$ and positive root"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Compute $P$, $a$, the path $h_t$ from $h_0=0$ for $t=1,2,3$ (in units of $h^\\star$), and the half-life of the gap.",
          "hints": [
            "$\\sqrt{1+48}=7$."
          ],
          "solution": "<p>$P=(-1+7)/2=3$, $1-a=12/(1+12+3)=0.75$, $a=0.25$. Path: $h_t/h^\\star=1-0.75^t$: $0.25,\\ 0.4375,\\ 0.578$. Half-life $\\ln2/\\ln(4/3)=2.41$ periods. (A numerical solution of the finite-horizon problem with 200 periods reproduces these values.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$P=3$, $a=0.25$"
            },
            {
              "pts": 1,
              "item": "Path $0.25,0.4375,0.578$"
            },
            {
              "pts": 1,
              "item": "Half-life $2.41$"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "A single-period optimiser (SPO) solves $\\min_x\\tfrac k2x^2+\\tfrac{\\lambda'}2(x-x_0)^2$ each period. With the true cost $\\lambda'=\\lambda$, what fraction does it trade? Find the cost multiplier $\\gamma_{\\text{trade}}=\\lambda'/\\lambda$ that makes SPO reproduce the optimal multi-period policy exactly, and explain why it is below 1.",
          "hints": [
            "SPO trades fraction $k/(k+\\lambda')$."
          ],
          "solution": "<p>SPO: $x=\\frac{\\lambda'}{k+\\lambda'}x_0$, so it trades a fraction $\\frac{k}{k+\\lambda'}$. With $\\lambda'=12$: $1/13=0.077$, less than a third of the optimal $0.25$: the myopic optimiser trades too slowly. Matching $\\frac{\\lambda'}{k+\\lambda'}=0.75$ gives $\\lambda'=3k=3$, so $\\gamma_{\\text{trade}}=3/12=1/4$. (Indeed $\\lambda'=P$ in this example: in general $1-a=\\lambda/(k+\\lambda+P)$, so $\\lambda'=k\\lambda/(k+P)$.) It is below 1 because SPO counts only one period of tracking benefit, while a trade reduces the tracking error in all future periods. Being near the target has value $\\tfrac P2x^2$ beyond today, so the effective cost of trading per unit of benefit is lower than it appears.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "SPO fraction $1/13$"
            },
            {
              "pts": 1,
              "item": "$\\lambda'=3$, $\\gamma_{\\text{trade}}=1/4$"
            },
            {
              "pts": 1,
              "item": "Explanation: future tracking benefit ignored by SPO"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Critique: in practice $\\gamma_{\\text{trade}}$ is often tuned well above 1. Reconcile this with (c) by naming two features of real problems that the model here leaves out.",
          "hints": [
            "Here the target is constant and known. What if alpha decays and is noisy, and costs are linear?"
          ],
          "solution": "<p>(1) Alpha decays and is noisy: with a mean-reverting signal, Gârleanu–Pedersen show the aim portfolio is a weighted average of current and expected future targets, so you should trade less toward today's target, and noise in the forecast makes trading on it costly churn. Both push the effective cost multiplier up. (2) Costs have linear (spread) and $3/2$-power components, not quadratic: linear costs create no-trade bands rather than partial adjustment, and a multiplier above 1 widens the band to avoid round trips. Also, back-test tuning absorbs model error in the risk and cost forecasts. The equivalence in (c) is specific to a constant target and quadratic costs; with a time-varying target, no single constant multiplier reproduces the multi-period policy.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Alpha decay/noise: aim portfolio, trade less"
            },
            {
              "pts": 1,
              "item": "Linear/nonquadratic costs (bands) or model-error absorption; equivalence is special to constant target"
            }
          ]
        }
      ],
      "takeaway": "With quadratic costs and a constant target, the optimal multi-period policy trades a fixed fraction $a$ toward the target. Single-period optimisation with a correctly chosen cost multiplier reproduces it, but that multiplier depends on the alpha dynamics, which is why it has to be tuned."
    }
  ]
}
);
