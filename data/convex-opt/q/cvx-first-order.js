LAB.extend("cvx-first-order", {
  "questions": [
    {
      "id": "cvx-first-order-q1",
      "type": "derive",
      "difficulty": 2,
      "prompt": "<p>You track an index with a long-only basket by minimising the mean absolute tracking error over $T$ historical days, $f(w)=\\frac1T\\|Rw-r\\|_1$, over the simplex $\\Delta$. The objective is nonsmooth and piecewise linear.</p><ol><li>Give a subgradient of $f$ that costs one matrix-vector product, and a bound $G$ on its norm in terms of the rows of $R$.</li><li>Starting from $\\|x^{k+1}-x^\\star\\|_2^2\\le\\|x^k-\\alpha_kg^k-x^\\star\\|_2^2$ (non-expansiveness of the projection), derive the bound $f^{(k)}_{\\text{best}}-f^\\star\\le\\big(R_0^2+G^2\\sum\\alpha_i^2\\big)/\\big(2\\sum\\alpha_i\\big)$, where $R_0$ is the initial distance to $x^\\star$. Bound $R_0$ on the simplex.</li><li>For a fixed budget of $k$ iterations, find the constant step minimising the bound, and the resulting accuracy. How many iterations for $\\epsilon=10^{-4}$ when $n=500$ and daily returns are around 1–2%?</li><li>Now assume a perfect tracker exists, so $f^\\star=0$. Derive the Polyak step and show that the resulting bound no longer requires knowing $k$ in advance.</li></ol>",
      "whyItMatters": "The subgradient bound is the template for every later first-order proof (stochastic, mirror, proximal). Computing actual iteration counts for a realistic tracking problem shows when the method is usable and when you need an LP or a smoothing.",
      "hints": [
        "$\\partial|u|=\\operatorname{sign}(u)$ off zero; chain through the affine map. Bound $\\|R^\\top s\\|_2$ for $s\\in[-1,1]^T$ by the sum (or root-sum-square times $\\sqrt T$) of row norms.",
        "Expand the square, use $g^{k\\top}(x^k-x^\\star)\\ge f(x^k)-f^\\star\\ge f_{\\text{best}}-f^\\star$, sum over $k$ and drop the final nonnegative distance. On the simplex, any two points are at most $\\sqrt2$ apart.",
        "Minimising $(R_0^2+G^2k\\alpha^2)/(2k\\alpha)$ over $\\alpha$ gives $\\alpha=R_0/(G\\sqrt k)$ and accuracy $R_0G/\\sqrt k$. For Polyak, plug $\\alpha_k=f(x^k)/\\|g^k\\|^2$ into the expanded square to get a sum of $f(x^k)^2/G^2$ bounded by $R_0^2$."
      ],
      "keyPoints": [
        "Subgradient $g=\\frac1TR^\\top\\operatorname{sign}(Rw-r)$ (any value in $[-1,1]$ at zeros); $\\|g\\|_2\\le\\frac1T\\sum_t\\|R_{t,:}\\|_2$, which is roughly the cross-sectional root-sum-square of returns, around $0.015\\sqrt n$.",
        "Correct telescoping derivation, explicitly using the projection step and the convexity inequality, with $R_0\\le\\sqrt2$ on the simplex.",
        "Optimal constant step $R_0/(G\\sqrt k)$ gives $R_0G/\\sqrt k$. With $G\\approx0.3$ and $R_0\\approx1.4$, $\\epsilon=10^{-4}$ needs $k$ around $10^7$–$10^8$, which is impractical, so an LP or a smoothed/prox method is the right tool at this accuracy.",
        "The Polyak step gives $\\sum_k f(x^k)^2\\le G^2R_0^2$, so $f_{\\text{best}}\\le GR_0/\\sqrt k$ for every $k$ simultaneously (anytime), and it adapts to sharper local geometry.",
        "Recognises that piecewise-linear objectives can show much faster convergence than the worst case with Polyak steps (sharpness), and why that does not contradict the lower bound."
      ],
      "followUps": [
        "Show that with a sharp minimum ($f(w)-f^\\star\\ge\\mu\\,\\mathrm{dist}(w,W^\\star)$) the Polyak step converges linearly, and estimate $\\mu$ for the tracking problem.",
        "Replace the projection by entropic mirror descent and recompute the iteration count with $\\|\\cdot\\|_\\infty$ subgradient bounds."
      ],
      "source": {
        "label": "EE364b lecture notes: Subgradient methods (convergence proof and Polyak step), motivated by",
        "url": "https://web.stanford.edu/class/ee364b/lectures/subgrad_method_notes.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "cvx-first-order-q2",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>The workhorse prox in long-only portfolio problems with turnover control is</p>$$\\operatorname{prox}(v)=\\arg\\min_{w}\\ \\tfrac12\\|w-v\\|_2^2+\\lambda\\|w-w_0\\|_1\\quad\\text{s.t.}\\quad \\mathbf 1^\\top w=1,\\ \\ l\\le w\\le u.$$<ol><li>Write the KKT conditions with a single multiplier $\\tau$ for the budget, and show that for fixed $\\tau$ the solution separates by coordinate. Give $w_i(\\tau)$ in closed form: a soft-threshold around $w_{0,i}$ followed by clipping to $[l_i,u_i]$.</li><li>Show that $\\phi(\\tau)=\\mathbf 1^\\top w(\\tau)$ is continuous, piecewise linear and nonincreasing. Give an exact $O(n\\log n)$ algorithm based on its breakpoints, and explain how the Duchi et al. (2008) / Condat (2016) pivot ideas reduce it to expected linear time.</li><li>Characterise which coordinates end exactly at $w_{0,i}$ (\"no trade\") in terms of $|v_i-\\tau-w_{0,i}|$, and interpret $\\tau$ economically.</li><li>Use the Moreau decomposition to obtain the prox of the convex conjugate of $g(w)=\\lambda\\|w-w_0\\|_1+I_{\\{\\mathbf 1^\\top w=1,\\,l\\le w\\le u\\}}$ at no extra cost. Where would a primal-dual method (e.g. PDHG) need it?</li></ol>",
      "whyItMatters": "If this prox is cheap, proximal gradient, FISTA and ADMM handle the usual long-only turnover-constrained portfolio at near gradient-descent cost. Writing it correctly, including degenerate breakpoints, is where most hand-rolled implementations break.",
      "hints": [
        "Stationarity: $0\\in w_i-v_i+\\tau+\\lambda\\,\\partial|w_i-w_{0,i}|+N_{[l_i,u_i]}(w_i)$. For fixed $\\tau$, this is a 1-D prox of an L1 term plus an interval indicator, which is soft-threshold then clip (prove the composition is valid in 1-D).",
        "Each $w_i(\\tau)$ is a nonincreasing piecewise-linear function with at most four breakpoints (two from clipping, two from the threshold). Sort all breakpoints, evaluate $\\phi$ at them, then interpolate linearly inside the bracketing segment.",
        "No trade happens when $|v_i-\\tau-w_{0,i}|\\le\\lambda$ (and $w_{0,i}\\in[l_i,u_i]$). Moreau: $\\operatorname{prox}_{g^*}(v)=v-\\operatorname{prox}_g(v)$."
      ],
      "keyPoints": [
        "Coordinate solution $w_i(\\tau)=\\operatorname{clip}_{[l_i,u_i]}\\big(w_{0,i}+S_\\lambda(v_i-\\tau-w_{0,i})\\big)$, with a short argument that clipping after soft-thresholding is exact in 1-D (convex 1-D function with interval constraint).",
        "$\\phi(\\tau)$ is monotone, continuous and piecewise linear with at most $4n$ breakpoints. A sort plus a scan gives an exact root in $O(n\\log n)$; randomized pivot or Condat-style methods give expected $O(n)$. Feasibility requires $\\mathbf 1^\\top l\\le1\\le\\mathbf 1^\\top u$.",
        "The set of untraded names is an interval condition $|v_i-\\tau-w_{0,i}|\\le\\lambda$; $\\tau$ is the marginal value of budget (cash), the shadow price shared by all names.",
        "Moreau gives $\\operatorname{prox}_{g^*}$ by subtraction (with scaling for general $\\lambda$-prox), needed by PDHG and Chambolle–Pock-type splittings when $g$ is composed with a linear map.",
        "Notes on degeneracy: flat segments of $\\phi$ (non-unique $\\tau$ but unique $w$) and floating-point handling of ties."
      ],
      "followUps": [
        "Extend to a gross-leverage constraint $\\|w\\|_1\\le L$ instead of long-only, and say whether one multiplier still suffices.",
        "Replace the L1 turnover term with the 3/2-power cost $\\sum_i b_i|w_i-w_{0,i}|^{3/2}$: is the 1-D prox still closed-form?"
      ],
      "source": {
        "label": "Parikh & Boyd (2014), Proximal Algorithms §6 (evaluating proximal operators), with Duchi et al. (2008) and Condat (2016) on simplex projection, motivated by",
        "url": "https://web.stanford.edu/~boyd/papers/pdf/prox_algs.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "cvx-first-order-q3",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>You fit a lasso combining $p=200$ candidate signals into a return forecast, $\\min_\\beta \\frac1{2T}\\|X\\beta-y\\|_2^2+\\lambda\\|\\beta\\|_1$, with $T=2{,}500$. The signals share a strong common component, so $X^\\top X/T$ has condition number around $10^4$; the solution has about 15 nonzeros. You run ISTA, FISTA and FISTA with O'Donoghue–Candès adaptive restart from $\\beta=0$ with step $1/L$.</p><p><strong>Before running anything</strong>, predict and justify:</p><ol><li>The shape of $\\log(F(\\beta^k)-F^\\star)$ versus $k$ for each method: monotone or not, sublinear or linear, and roughly when each changes regime.</li><li>How the iteration count to $10^{-8}$ suboptimality scales if you orthogonalise the signals against the common component first.</li><li>Whether the identified support stabilises before the objective converges, and which method identifies it first.</li></ol><p>Then run the experiment (synthetic data are fine) and explain every discrepancy with your prediction.</p>",
      "whyItMatters": "Acceleration is often described only by its $O(1/k^2)$ worst-case rate. Correlated financial signals are a textbook case where local strong convexity on the support, oscillation and restart dominate the behaviour you actually see.",
      "hints": [
        "Globally the problem is not strongly convex if $p>$ rank, but here $T>p$, so $\\mu=\\lambda_{\\min}(X^\\top X/T)>0$. What linear rate does ISTA get with $\\kappa=10^4$, and what does accelerated get?",
        "Once the support is identified, the iteration is a gradient method on a smaller quadratic: what is the condition number of the restricted Gram matrix compared with the full one?",
        "FISTA with fixed momentum overshoots on strongly convex problems and produces a rippling objective with period related to $\\sqrt{\\kappa}$. Restart resets momentum whenever the objective increases."
      ],
      "keyPoints": [
        "ISTA is monotone with a linear rate of about $1-1/\\kappa$ (here very slow) after an initial sublinear phase. FISTA is non-monotone with ripples, and its envelope decays like $1-1/\\sqrt\\kappa$ only if the momentum is tuned to $\\mu$, otherwise it behaves sublinearly with oscillation. Restart achieves roughly the $\\sqrt\\kappa$ linear rate without knowing $\\mu$.",
        "Orthogonalising against the common factor reduces $\\kappa$ substantially, reducing ISTA iterations roughly proportionally to $\\kappa$ and FISTA-restart roughly with $\\sqrt\\kappa$; but it changes the problem (L1 penalty on transformed coefficients) unless the transform is applied only as a preconditioner.",
        "Finite support identification under nondegeneracy (strict complementarity); after identification the rate is governed by the restricted condition number, often far smaller than $10^4$.",
        "Accelerated methods often identify the support earlier but can temporarily add and drop variables due to momentum. The answer should compare against the experiment honestly.",
        "Concrete check: plotted curves with the ripple period and a fitted linear rate, compared with $1-1/\\kappa$ and $1-1/\\sqrt\\kappa$."
      ],
      "followUps": [
        "Show that a diagonal rescaling of the columns changes the lasso solution unless $\\lambda$ is rescaled per coordinate, and discuss what that means for \"preconditioning\" a lasso.",
        "Use the duality gap from a dual-feasible point (scaled residual) as a stopping rule and compare it with the true suboptimality."
      ],
      "source": {
        "label": "Beck & Teboulle (2009) — FISTA; O’Donoghue & Candès (2015) — Adaptive Restart for Accelerated Gradient Schemes, motivated by",
        "url": "https://doi.org/10.1007/s10208-013-9150-3",
        "relation": "motivated by"
      }
    },
    {
      "id": "cvx-first-order-q4",
      "type": "counterexample",
      "difficulty": 3,
      "prompt": "<p>Reddi, Kale &amp; Kumar (2018) show that Adam can fail on a one-dimensional online convex problem. Rebuild their construction and then reconcile it with the later positive results.</p><ol><li>On $\\mathcal X=[-1,1]$, consider linear losses $f_t(x)=Cx$ when $t\\bmod 3=1$ and $f_t(x)=-x$ otherwise, with $C>2$. What is the best fixed decision in hindsight, and what is its average loss?</li><li>Take $\\beta_1=0$ (RMSProp-like) and $\\beta_2$ such that the large gradient $C$ dominates $v_t$ only briefly. Explain, with an explicit computation over one period of three steps, why the net movement can push $x$ toward $+1$ (the worst point) and why the average regret does not vanish.</li><li>Pin down the step in the Adagrad regret proof that fails: identify the quantity $\\Gamma_{t}=\\sqrt{v_{t}}/\\alpha_t-\\sqrt{v_{t-1}}/\\alpha_{t-1}$ and show where its sign matters. Show how AMSGrad restores it.</li><li>Zhang et al. (2022) argue that Adam converges without modification when $\\beta_2$ is large enough, with hyperparameters chosen <em>after</em> the problem. State precisely the order of quantifiers in each result and explain why both can be true.</li></ol>",
      "whyItMatters": "It shows exactly which piece of a convergence proof an exponential moving average breaks, and why \"Adam does not converge\" and \"Adam converges\" are both theorems. That is the right mental model when an alpha model trains erratically.",
      "hints": [
        "Linear losses on an interval: the comparator is an endpoint. Average the gradient over a period: $(C-2)/3>0$, so the best fixed point is $x=-1$.",
        "With $\\beta_1=0$ the update is $x_{t+1}=\\Pi(x_t-\\alpha_t g_t/\\sqrt{v_t})$. After the big gradient $C$, $v$ is large and the step is small; during the two $-1$ gradients $v$ has decayed so the steps toward $+1$ are relatively large. Compare effective step-weighted gradients over a period.",
        "Adagrad's proof telescopes $\\sum_t\\|x_t-x^\\star\\|^2(\\sqrt{v_t}/\\alpha_t-\\sqrt{v_{t-1}}/\\alpha_{t-1})$ using nonnegativity of each term. With an exponential average, $v_t$ can drop, making $\\Gamma_t$ negative."
      ],
      "keyPoints": [
        "Best fixed decision $x^\\star=-1$ with average loss $-(C-2)/3$ per step; the sequence is periodic so regret is linear if iterates sit near $+1$.",
        "Clear mechanism: effective step $\\alpha_t/\\sqrt{v_t}$ is small exactly when the informative large gradient arrives and larger when the misleading small gradients arrive, so the step-weighted average gradient has the wrong sign. The paper shows convergence to $x=+1$ for suitable $\\beta_2$ and $C$.",
        "Identifies $\\Gamma_t\\succeq0$ (non-increasing effective step sizes) as the assumption used in the Adagrad/online gradient regret proof; AMSGrad's $\\hat v_t=\\max(\\hat v_{t-1},v_t)$ enforces it.",
        "Quantifiers: Reddi et al. — for any fixed $(\\beta_1,\\beta_2)$ with $\\beta_1<\\sqrt{\\beta_2}$ there exists a problem on which Adam fails; Zhang et al. — for each problem there exist $\\beta_2$ close enough to 1 (problem-dependent) for which Adam converges to a neighbourhood of stationary points. These do not contradict each other.",
        "Practical translation: default $\\beta_2=0.999$ is \"large\" for many problems but not uniformly; heavy-tailed, intermittent gradients (rare events, earnings days) are the regime the counterexample models."
      ],
      "followUps": [
        "Construct a stochastic (not adversarial) version of the counterexample in which the large gradient appears with probability $1/3$; does the failure persist?",
        "Map the counterexample to a return-prediction setting where one feature fires rarely with large gradient and often with small opposite gradient."
      ],
      "source": {
        "label": "Reddi, Kale & Kumar (2018) — On the Convergence of Adam and Beyond (ICLR), Theorem 1 and §3; Zhang et al. (2022) — Adam Can Converge Without Any Modification On Update Rules, adapted from",
        "url": "https://arxiv.org/abs/1904.09237",
        "relation": "adapted from"
      }
    },
    {
      "id": "cvx-first-order-q5",
      "type": "debate",
      "difficulty": 2,
      "prompt": "<p>Do adaptive gradient methods generalise worse than well-tuned SGD with momentum? Wilson et al. (2017) build a linearly separable problem where adaptive methods converge to a solution with poor test error while SGD finds the minimum-norm one, and report worse test performance for adaptive methods on deep-learning benchmarks. Choi et al. (2019) argue that optimiser comparisons are dominated by the tuning protocol: because Adam can emulate momentum SGD in limiting hyperparameter settings (including $\\epsilon$), a properly tuned more general optimiser should never lose.</p><ol><li>State the strongest version of each position and the evidence each offers.</li><li>Explain the implicit-bias argument: which solution does gradient descent select on underdetermined least squares from zero initialisation, and why does diagonal preconditioning change it?</li><li>Your team trains a cross-sectional return model on noisy daily targets. Design an optimiser comparison that would convince both camps, with a fixed tuning budget, the search space, and the out-of-sample metric (IC, decile spread, turnover-adjusted).</li></ol>",
      "whyItMatters": "Choosing an optimiser silently selects among many near-equivalent fits in overparameterised alpha models. Whether that selection is benign or harmful is exactly what this debate is about.",
      "hints": [
        "Gradient descent iterates on least squares from 0 stay in the row space of $X$; what does that imply about the limit?",
        "Adagrad-type scaling makes the effective geometry $\\|\\cdot\\|_{H}$ with a data-dependent diagonal $H$; the selected interpolant changes accordingly.",
        "Choi et al.'s inclusion hierarchy: if optimiser A can approximate B by setting hyperparameters, a fair comparison must search a space that includes those settings."
      ],
      "keyPoints": [
        "Wilson et al.: constructed counterexample plus empirical evidence; claim that adaptive methods find qualitatively different (worse-generalising) solutions.",
        "Choi et al.: empirical comparisons are sensitive to the search space; with tuning of all hyperparameters (incl. $\\epsilon$, momentum), more general optimisers match or beat their special cases; claims of inferiority were artefacts of tuning.",
        "GD on underdetermined least squares from zero converges to the minimum $\\ell_2$-norm interpolant; preconditioning changes the implicit bias to a different, data-dependent norm (sign-like updates behave closer to $\\ell_\\infty$ geometry).",
        "A credible design fixes compute budget, uses nested time-series CV (purged), reports out-of-sample metrics across many seeds, and separates optimisation speed from generalisation.",
        "Low signal-to-noise financial data make the implicit bias (effective regularisation) more important than in vision benchmarks."
      ],
      "followUps": [
        "Relate the minimum-norm implicit bias to ridge regression in the \"benign overfitting / virtue of complexity\" literature on return prediction.",
        "Does weight decay (decoupled, as in AdamW) restore an explicit bias that makes the comparison moot?"
      ],
      "source": {
        "label": "Wilson et al. (2017) vs Choi et al. (2019): published disagreement on adaptive methods and generalisation",
        "url": "https://arxiv.org/abs/1705.08292",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Adaptive methods find different, often worse-generalising solutions than SGD; prefer SGD with momentum when generalisation matters.",
          "refs": [
            {
              "label": "Wilson, Roelofs, Stern, Srebro & Recht (2017) — The Marginal Value of Adaptive Gradient Methods in Machine Learning",
              "url": "https://arxiv.org/abs/1705.08292"
            }
          ]
        },
        {
          "position": "Differences reflect the tuning protocol; with a search space that includes all hyperparameters, more general adaptive optimisers do not underperform.",
          "refs": [
            {
              "label": "Choi, Shallue, Nado, Lee, Maddison & Dahl (2019) — On Empirical Comparisons of Optimizers for Deep Learning",
              "url": "https://arxiv.org/abs/1910.05446"
            }
          ]
        }
      ]
    },
    {
      "id": "cvx-first-order-q6",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Design an ADMM solver for the daily long-short problem</p>$$\\max_w\\ \\alpha^\\top w-\\gamma\\big(w^\\top F\\Omega F^\\top w+w^\\top Dw\\big)-\\kappa^\\top|w-w_0|\\quad\\text{s.t.}\\quad \\mathbf 1^\\top w=0,\\ \\ B^\\top w=0,\\ \\ |w|\\le u,\\ \\ \\|w\\|_1\\le L,$$<p>with $n=5{,}000$ names, $k=60$ factors, $B$ a set of $20$ neutrality exposures, and about 750 consecutive daily solves in a backtest.</p><ol><li>Propose a splitting and say which matrix is factored, its size and sparsity, and why introducing $y=F^\\top w$ matters. Compare with OSQP's generic splitting of $l\\le Ax\\le u$.</li><li>Which steps are closed-form projections or proxes (absolute-value cost, box, gross limit), and which need a linear solve?</li><li>Specify $\\rho$ selection and adaptation, the stopping tolerances you would use (justify them against forecast error), and what you cache from one day to the next.</li><li>A day's constraints are infeasible (neutrality to 20 exposures under tight position limits). What does your solver return, and how do you degrade gracefully (soft constraints, priority layers)?</li></ol>",
      "whyItMatters": "This is the solver design behind fast, large backtests. The choices (factor reformulation, caching, tolerance, infeasibility handling) determine whether a parameter sweep takes minutes or days.",
      "hints": [
        "With $y=F^\\top w$ the quadratic becomes $w^\\top Dw+y^\\top \\Omega y$, block diagonal; the coupling moves into a sparse equality constraint. The KKT matrix then has dimension about $n+k+$ constraints, with only $O(nk)$ nonzeros.",
        "The gross limit with absolute costs: split $z=w$ and project/prox $z$ onto $\\{|z|\\le u,\\|z\\|_1\\le L\\}$ plus the L1 cost around $w_0$. That prox is a 1-D root-find like the budget prox.",
        "OSQP detects infeasibility from $\\delta y^k=y^k-y^{k-1}$ converging to a certificate. Warm starts help most when only $\\alpha$ (the linear term) changes; refactor only when the risk model updates."
      ],
      "keyPoints": [
        "Factor reformulation with block-diagonal Hessian and a sparse quasi-definite KKT matrix factored by sparse $LDL^\\top$ ($O(nk^2)$ or better), versus a dense $n\\times n$ covariance which would cost $O(n^3)$.",
        "Correct allocation of work: linear solve for the equality-constrained quadratic step; closed-form or 1-D root-find prox for box + gross + L1 cost; cheap dual updates.",
        "Sensible $\\rho$ policy (residual balancing with limited refactorisation), tolerances around $10^{-4}$ relative justified by alpha/risk error being orders larger, and caching of factorisations (refactor monthly with the risk model) and warm starts of $(w,z,u)$.",
        "Infeasibility: return a certificate, then fall back to soft constraints (penalised neutrality violation) or lexicographic priorities; log the event for research review.",
        "Mentions validation against an interior-point solver on a sample of days and monitoring of residuals in production."
      ],
      "followUps": [
        "How would you exploit the fact that the backtest sweep solves the same day for 50 risk-aversion values? (Hint: parametric warm starts, or a homotopy in $\\gamma$.)",
        "Would a GPU PDHG-type QP solver beat this design at $n=5{,}000$? At $n=50{,}000$ with scenario-based risk?"
      ],
      "source": {
        "label": "Stellato et al. (2020) — OSQP (§3–6, warm starting and factorisation caching; Appendix A.4 portfolio reformulation), motivated by",
        "url": "https://doi.org/10.1007/s12532-020-00179-2",
        "relation": "motivated by"
      }
    },
    {
      "id": "cvx-first-order-q7",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>A platform runs $M$ sub-portfolios (pods). Pod $i$ chooses holdings $w_i$ to maximise its own utility $U_i(w_i)$ (concave: alpha minus risk minus costs). The firm imposes a shared constraint on aggregate factor exposure, $\\sum_i E^\\top w_i\\le e_{\\max}$ elementwise, and a shared gross limit.</p><ol><li>Write the dual-decomposition algorithm. Show that each pod solves its own problem with a factor-exposure charge $\\lambda^\\top E^\\top w_i$, and that the master updates $\\lambda$ by a projected subgradient step on the aggregate residual.</li><li>Interpret $\\lambda$ as an internal \"risk price\". What happens to it when two pods take opposite exposures, and how does netting show up?</li><li>Rewrite the scheme as ADMM for the <em>sharing problem</em> (Boyd et al. 2011 §7.3). Which pod-level problem changes, and why does ADMM converge in cases where dual decomposition oscillates (e.g. pods with linear utilities in some names)?</li><li>Name two practical reasons a real platform would not run this to convergence every day, and what you would do instead.</li></ol>",
      "whyItMatters": "Shadow prices on shared risk give a principled answer to \"how much should pod X pay for using factor capacity?\". The decomposition view also explains when decentralised allocation reaches the centralised optimum.",
      "hints": [
        "Form the Lagrangian with multiplier $\\lambda\\ge0$ for the coupling constraint; it separates across $i$.",
        "The dual subgradient is $\\sum_i E^\\top w_i^\\star(\\lambda)-e_{\\max}$; $\\lambda$ rises only when the aggregate exposure binds, so offsetting exposures across pods reduce the charge for everyone.",
        "Sharing ADMM adds a quadratic penalty pulling each pod toward its share of the average residual; this makes subproblems strictly convex and stabilises the iteration."
      ],
      "keyPoints": [
        "Correct separable Lagrangian and price-update master step, with projection onto $\\lambda\\ge0$.",
        "Economic reading: $\\lambda$ is the marginal value of aggregate exposure capacity; offsetting pods net out, lowering the price; zero price when the constraint is slack.",
        "Sharing-form ADMM with quadratic proximal terms; convergence without strict convexity of $U_i$, unlike dual decomposition whose subproblem solutions can jump.",
        "Practical limits: information leakage/agency (pods gaming the price), stale alphas, latency, non-convex pod constraints; use a few iterations with warm-started prices, or a central optimiser with pod-level constraints.",
        "Links to risk-budgeting practice and to the duality module (interpretation of multipliers as sensitivities)."
      ],
      "followUps": [
        "Show that at the optimum, $\\lambda$ equals the sensitivity of total firm utility to $e_{\\max}$, and discuss using it to set risk limits.",
        "How would you handle a pod whose problem is a mixed-integer (lot-constrained) program inside this scheme?"
      ],
      "source": {
        "label": "Boyd et al. (2011), Distributed Optimization and Statistical Learning via ADMM, §7.3 (sharing); EE364b decomposition notes (dual decomposition), motivated by",
        "url": "https://web.stanford.edu/~boyd/papers/pdf/admm_distr_stats.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "cvx-first-order-q8",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A research note claims: \"Exponentiated-gradient (EG) online portfolio selection has regret $O(\\sqrt{T\\log n})$ against the best constant-rebalanced portfolio (CRP) in hindsight, for any sequence of returns. So, on our 500-stock universe, EG is guaranteed to approach the best CRP's growth rate, and it beats any static optimiser in the long run.\"</p><p>Critique the claim. Address at least: (i) what the comparator class is and how good the best CRP in hindsight is likely to be; (ii) the role of the bound on price relatives (the gradient bound) and what happens in a crash; (iii) transaction costs, which are absent from the regret bound; (iv) the time scale on which $\\sqrt{T\\log n}/T$ becomes economically small; (v) what the mirror-descent view says about why $\\log n$ and not $n$ appears.</p>",
      "whyItMatters": "Online-learning guarantees are elegant and genuinely worst-case, but the comparator and the cost model decide whether they mean anything for a real book. Reading regret bounds critically is a transferable skill.",
      "hints": [
        "Helmbold et al. (1998) derive EG as a multiplicative update on log-wealth; the bound depends on a lower bound $r$ on price relatives through the gradient norm of $-\\log(w^\\top x_t)$.",
        "Convert regret on log-wealth into growth rate per period: divide by $T$. Plug in $n=500$, daily $T$, and see how many years until the gap is below, say, 1% per year.",
        "Entropic mirror descent on the simplex: Bregman radius $\\log n$, gradient measured in $\\|\\cdot\\|_\\infty$. Projected gradient would pay a factor involving $\\sqrt n$."
      ],
      "keyPoints": [
        "Comparator is the best CRP chosen in hindsight: a strong benchmark in-sample, but it is fixed weights; regret says nothing about beating time-varying strategies or about absolute performance.",
        "Gradient bound depends on the smallest price relative; in a crash (price relative near 0) the bound and constants blow up; bounds are worst-case in returns but not in this parameter.",
        "Costs: EG rebalances every period; net-of-cost performance can be far below the bound; cost-aware variants or lazy updates are needed.",
        "Time scale: with realistic constants, average regret per day around $\\sqrt{\\log n/T}$ times a gradient constant needs decades of daily data to be economically small.",
        "Mirror descent: entropy geometry matches the simplex, so dimension enters as $\\log n$; this is a real advantage over Euclidean projection but doesn't fix the comparator or cost issues."
      ],
      "followUps": [
        "Derive the EG update as entropic mirror descent on $f_t(w)=-\\log(w^\\top x_t)$ and recover its regret bound from the mirror-descent template.",
        "Propose a cost-aware online update (e.g. a mirror step with an L1 trade penalty) and state what regret notion it could satisfy."
      ],
      "source": {
        "label": "Helmbold, Schapire, Singer & Warmuth (1998) — On-Line Portfolio Selection Using Multiplicative Updates; EE364b mirror descent slides, motivated by",
        "url": "https://doi.org/10.1111/1467-9965.00058",
        "relation": "motivated by"
      }
    }
  ],
  "projects": [
    {
      "id": "cvx-first-order-r1",
      "title": "Replicate OSQP Table 7 (portfolio rows): warm starting and factorisation caching in a back test",
      "level": "replication",
      "hours": "8–12",
      "paper": {
        "label": "Stellato, Banjac, Goulart, Bemporad & Boyd (2020) — OSQP: an operator splitting solver for quadratic programs, §8 (parametric programs) and Appendix A.4",
        "url": "https://doi.org/10.1007/s12532-020-00179-2"
      },
      "goal": "Reproduce the Portfolio rows of Table 7 in the OSQP paper: time and iteration counts with and without warm starting over a simulated 4-year back test of factor-model portfolio QPs with k = 100, 200, 300, 400 factors. Then extend the experiment to a long-short problem with turnover costs and see whether the warm-start benefit survives.",
      "data": "Fully synthetic, following Appendix A.4 and the back-test description in §8: F with N(0,1) entries and 50% density, D_ii ~ U[0, k], mu_i ~ N(0,1), gamma = 1; 20 QPs per month for 48 months (960 QPs); daily update mu_i <- 0.9 mu_i + N(0, 0.1); monthly updates of the nonzeros of F and D as described in the paper. Note: Appendix A.4 states n = 100k assets, while the back-test paragraph reads \"n = 10k\"; record which you use. The arXiv preprint (1711.08013) is free.",
      "steps": [
        "Read Appendix A.4 and the parametric back-test paragraph of §8; list every generation detail and every ambiguity (e.g. the exact noise in the monthly update) with the assumption you make.",
        "Implement reformulation (37): variables (x, y) with y = F^T x, diagonal Hessian, constraints y = F^T x, 1^T x = 1, x >= 0. Build it directly with the osqp Python interface (not via a modelling layer) so that you control updates.",
        "Run the 960-QP back test twice per k: cold start (new setup each QP) and warm start with update_q / update of the matrix values, reusing the symbolic factorisation.",
        "Record per-QP solve time and iteration counts with the paper’s default settings, and average them as in the table.",
        "Extension: switch to a long-short version (1^T x = 0, |x| <= u, linear turnover cost via an auxiliary variable) and repeat."
      ],
      "deliverables": [
        "Script that regenerates the table with fixed seeds.",
        "Your Table 7 portfolio rows next to the paper’s numbers (time no-ws, ws, improvement; iterations no-ws, ws, improvement).",
        "Plot of per-QP iterations over the back test, showing the monthly risk-model updates.",
        "Short note on hardware, OSQP version, and the deviations from the paper."
      ],
      "acceptance": [
        "For each k, warm-start iteration counts are within 30% of the paper’s values (about 25–26) and cold-start counts within 30% of the paper’s values (about 76–93).",
        "The time improvement factor from warm starting is at least 4x for every k (the paper reports roughly 5.8x to 7x); absolute times are reported but not required to match.",
        "The iteration improvement factor decreases with k, as in the paper (about 3.7x to 2.9x), or you explain why it does not.",
        "All solutions satisfy 1^T x = 1 within 1e-3 and x >= -1e-3 at the default tolerances, and a random sample of 20 QPs matches Clarabel’s objective to 1e-3 relative.",
        "The long-short extension reports the same metrics and states whether the warm-start benefit persists."
      ],
      "extensions": [
        "Compare with a modelling-layer workflow (CVXPY parameters) to measure the overhead of canonicalisation in back tests.",
        "Replace OSQP by a GPU QP solver and compare scaling in k."
      ]
    }
  ],
  "problems": [
    {
      "id": "cvx-first-order-x1",
      "title": "Flat minima: volume of the low-loss region",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Hochreiter & Schmidhuber (1997), Flat Minima, Neural Computation 9(1)",
        "url": "https://doi.org/10.1162/neco.1997.9.1.1",
        "relation": "motivated by"
      },
      "stem": "<p>Flat minima of a training loss are often observed to generalise better than sharp ones (Hochreiter &amp; Schmidhuber 1997; Keskar et al. 2017). Let $L:\\mathbb{R}^d\\to\\mathbb{R}$ be twice differentiable with a strict local minimum $\\theta^*$ and Hessian $H=\\nabla^2 L(\\theta^*)\\succ 0$, eigenvalues $\\lambda_1,\\dots,\\lambda_d$. For a small tolerance $\\epsilon>0$ define the low-loss region</p>$$R_\\epsilon=\\{\\theta:\\ L(\\theta)\\le L(\\theta^*)+\\epsilon\\}.$$",
      "parts": [
        {
          "label": "a",
          "points": 6,
          "prompt": "Approximate the volume of (the connected component around $\\theta^*$ of) $R_\\epsilon$ and express it through $H$. What are the semi-axes, and what happens as some $\\lambda_i\\to 0$?",
          "hints": [
            "Expand $L$ to second order around $\\theta^*$. What is the gradient there?",
            "The set $\\{\\delta:\\delta^\\top A\\delta\\le 1\\}$ is an ellipsoid. Map it to a ball with $\\delta=H^{-1/2}u$ and track the Jacobian."
          ],
          "solution": "<p>Since $\\nabla L(\\theta^*)=0$, with $\\delta=\\theta-\\theta^*$: $L(\\theta)\\approx L(\\theta^*)+\\tfrac12\\delta^\\top H\\delta$. So for small $\\epsilon$</p>$$R_\\epsilon\\approx\\{\\theta^*+\\delta:\\ \\delta^\\top H\\delta\\le 2\\epsilon\\},$$<p>an ellipsoid. Substitute $\\delta=H^{-1/2}u$: the condition becomes $\\|u\\|_2^2\\le 2\\epsilon$, a ball of radius $\\sqrt{2\\epsilon}$, and $d\\delta=\\det(H^{-1/2})\\,du=(\\det H)^{-1/2}du$. Hence</p>$$\\operatorname{vol}(R_\\epsilon)\\approx \\frac{V_d\\,(2\\epsilon)^{d/2}}{\\sqrt{\\det H}}=V_d\\,(2\\epsilon)^{d/2}\\prod_{i=1}^d\\lambda_i^{-1/2},\\qquad V_d=\\frac{\\pi^{d/2}}{\\Gamma(d/2+1)}.$$<p>Semi-axes lie along the eigenvectors of $H$ with lengths $\\sqrt{2\\epsilon/\\lambda_i}$. In logs: $\\log\\operatorname{vol}=\\text{const}+\\tfrac d2\\log(2\\epsilon)-\\tfrac12\\sum_i\\log\\lambda_i$, so volume is governed by $\\log\\det H$, not by $\\lambda_{\\max}$ alone. As $\\lambda_i\\to0$ the axis length diverges and the quadratic approximation stops being valid in that direction: the region is then controlled by higher-order terms (or is genuinely a flat valley, as with the symmetries of neural nets), and the formula overstates volume.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Second-order Taylor expansion with zero gradient at the minimum"
            },
            {
              "pts": 1,
              "item": "Identifies the region as the ellipsoid $\\delta^\\top H\\delta\\le 2\\epsilon$"
            },
            {
              "pts": 2,
              "item": "Change of variables giving the factor $(\\det H)^{-1/2}$ (or equivalent via semi-axes $\\sqrt{2\\epsilon/\\lambda_i}$)"
            },
            {
              "pts": 1,
              "item": "Final formula including the unit-ball volume $V_d$ and $(2\\epsilon)^{d/2}$"
            },
            {
              "pts": 1,
              "item": "Discusses $\\lambda_i\\to0$: approximation breaks down / flat valley, higher-order terms matter"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Give two distinct arguments for why a larger low-loss volume might correspond to better generalisation.",
          "hints": [
            "Think of the test loss as a slightly shifted or perturbed copy of the training loss.",
            "How many bits do you need to write down $\\theta$ to the precision at which the loss is still low? Equivalently, what does the Laplace approximation say about the marginal likelihood?"
          ],
          "solution": "<p><b>Robustness to a shifted landscape.</b> If the test loss behaves like the training loss evaluated at a perturbed point, $L_{\\text{test}}(\\theta)\\approx L(\\theta+\\Delta)$ with random $\\Delta$ of covariance $\\Sigma$, then the expected excess loss at $\\theta^*$ is $\\approx\\tfrac12\\mathbb{E}[\\Delta^\\top H\\Delta]=\\tfrac12\\operatorname{tr}(H\\Sigma)$: small curvature means the same sampling noise costs less.</p><p><b>Description length / Occam.</b> To specify a solution you only need $\\theta$ to the precision of the low-loss region; the number of bits is about $-\\log_2\\big(\\operatorname{vol}(R_\\epsilon)/\\operatorname{vol}(\\text{prior region})\\big)=\\tfrac12\\log_2\\det H+\\text{const}$. Fewer bits means a simpler hypothesis, and MDL / Occam bounds then give a smaller generalisation gap (the original Hochreiter–Schmidhuber argument).</p><p><b>Bayesian evidence and PAC-Bayes (equivalent view).</b> The Laplace approximation gives $\\log p(D)\\approx -NL(\\theta^*)+\\log p(\\theta^*)+\\tfrac d2\\log 2\\pi-\\tfrac12\\log\\det(NH)$: the Occam factor rewards small $\\det H$. In PAC-Bayes, a Gaussian posterior can be wide along flat directions while keeping the training loss low, so its KL to the prior is small and the bound is tighter (Dziugaite &amp; Roy 2017 made such bounds non-vacuous for neural nets).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Perturbation / shift argument with the expected excess loss $\\approx\\tfrac12\\operatorname{tr}(H\\Sigma)$ or an equivalent quantitative statement"
            },
            {
              "pts": 1,
              "item": "Description-length argument: bits $\\approx\\tfrac12\\log\\det H$, fewer bits = simpler model"
            },
            {
              "pts": 1,
              "item": "Bayesian Occam factor or PAC-Bayes KL argument"
            },
            {
              "pts": 1,
              "item": "States the mechanism explicitly: volume acts as a complexity measure that enters a generalisation bound"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Critique: show that the volume in (a) is not a property of the function the model computes, using a two-layer ReLU network $f(x)=W_2\\,\\mathrm{relu}(W_1x)$. What would a better flatness measure need?",
          "hints": [
            "$\\mathrm{relu}(\\alpha z)=\\alpha\\,\\mathrm{relu}(z)$ for $\\alpha>0$. Compare $(\\alpha W_1, W_2/\\alpha)$ with $(W_1,W_2)$."
          ],
          "solution": "<p>For any $\\alpha>0$, $(\\alpha W_1,\\,W_2/\\alpha)$ computes exactly the same function, so it has the same training and test loss. But in the new coordinates the Hessian is $DHD$ with $D=\\operatorname{diag}(\\alpha^{-1}I,\\ \\alpha I)$: the $W_1$ block scales by $\\alpha^{-2}$ and the $W_2$ block by $\\alpha^{2}$, so letting $\\alpha$ grow makes the largest eigenvalue arbitrarily large. Same function and same generalisation, very different \"sharpness\". (Note also that $H$ is singular along the rescaling orbit, so the assumption $H\\succ0$ in (a) already fails for such networks.) Dinh, Pascanu, Bengio &amp; Bengio (2017) show that with more general reparametrisations, volume-based flatness can be manipulated too. A useful measure must be invariant to such reparametrisations: e.g. measure curvature in function space or with the Fisher metric, normalise by parameter scale (scale-invariant / relative sharpness), or use PAC-Bayes with a posterior whose scale adapts to the parametrisation.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Constructs the rescaling $(\\alpha W_1, W_2/\\alpha)$ and shows same function but different Hessian"
            },
            {
              "pts": 1,
              "item": "Names a reparametrisation-invariant alternative (function-space / Fisher / normalised sharpness / PAC-Bayes)"
            }
          ]
        }
      ],
      "takeaway": "Volume of a basin is $\\propto(\\det H)^{-1/2}$: flatness is a log-determinant, it links to description length and Bayesian evidence, and it is only meaningful in a parametrisation you have justified (Dinh et al. 2017). SAM (Foret et al. 2021) is the optimiser built on this idea."
    },
    {
      "id": "cvx-first-order-x2",
      "title": "Subgradients of a worst-scenario loss",
      "points": 8,
      "difficulty": 1,
      "source": {
        "label": "EE364b notes: Subgradients (pointwise maximum rule)",
        "url": "https://web.stanford.edu/class/ee364b/lectures/subgradients_notes.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>A two-asset portfolio $w=(w_1,w_2)$ with $w_1+w_2=1$ is evaluated on three stress scenarios with asset returns (in %)</p>$$r_1=(2,-1),\\qquad r_2=(-1,1),\\qquad r_3=(-3,3).$$<p>The worst-scenario loss is $f(w)=\\max_{s=1,2,3}\\ \\ell_s(w)$, $\\ell_s(w)=-r_s^\\top w$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Compute $\\partial f(w)$ at $w=(0.5,0.5)$, and give the single subgradient a subgradient method would use.",
          "hints": [
            "Evaluate the three losses; only active ones enter. $\\partial f=\\operatorname{conv}\\{\\nabla\\ell_s:\\ s\\text{ active}\\}$."
          ],
          "solution": "<p>Losses at $(0.5,0.5)$: $\\ell_1=-(1-0.5)=-0.5$, $\\ell_2=-(-0.5+0.5)=0$, $\\ell_3=-(-1.5+1.5)=0$. Active: scenarios 2 and 3, so</p>$$\\partial f(0.5,0.5)=\\operatorname{conv}\\{-r_2,-r_3\\}=\\{(a,-a):\\ a\\in[1,3]\\}.$$<p>An algorithm needs just one element, e.g. $-r_2=(1,-1)$ (weak calculus: gradient of any active piece).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Identifies active scenarios 2 and 3"
            },
            {
              "pts": 1,
              "item": "$\\partial f$ as the convex hull $\\{(a,-a):a\\in[1,3]\\}$"
            },
            {
              "pts": 1,
              "item": "Any one active gradient suffices for the method"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Is $(0.5,0.5)$ optimal for $\\min f(w)$ s.t. $\\mathbf 1^\\top w=1$? Find the minimiser and verify it with the optimality condition $0\\in\\partial f(w)+\\{\\nu\\mathbf 1\\}$.",
          "hints": [
            "On the budget line $w=(\\theta,1-\\theta)$ the losses are $1-3\\theta$, $2\\theta-1$, $6\\theta-3$.",
            "At the optimum you need a convex combination of active gradients that is a multiple of $\\mathbf 1$."
          ],
          "solution": "<p>At $(0.5,0.5)$, elements of $\\partial f$ have the form $(a,-a)$ with $a\\ge1$, never a multiple of $\\mathbf 1$; so $0\\notin\\partial f+\\operatorname{span}\\{\\mathbf 1\\}$ and the point is not optimal.</p><p>On $w=(\\theta,1-\\theta)$: $f(\\theta)=\\max(1-3\\theta,\\ 2\\theta-1,\\ 6\\theta-3)$. The decreasing piece $1-3\\theta$ meets $2\\theta-1$ at $\\theta=0.4$ (value $-0.2$), where $6\\theta-3=-0.6$ is inactive. So $w^\\star=(0.4,0.6)$, $f^\\star=-0.2$: the worst scenario gains 0.2%.</p><p>Certificate: active scenarios 1 and 2, $\\partial f(w^\\star)=\\operatorname{conv}\\{(-2,1),(1,-1)\\}$. With weights $(0.4,0.6)$: $0.4(-2,1)+0.6(1,-1)=(-0.2,-0.2)=-0.2\\cdot\\mathbf 1$. So $0=g+\\nu\\mathbf 1$ with $\\nu=0.2$: optimal.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Shows $(0.5,0.5)$ fails the condition"
            },
            {
              "pts": 1,
              "item": "Finds $w^\\star=(0.4,0.6)$, $f^\\star=-0.2$"
            },
            {
              "pts": 1,
              "item": "Explicit convex combination $(0.4,0.6)$ giving a multiple of $\\mathbf 1$"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Interpret the weights $(0.4,0.6,0)$ in the certificate, and explain the difference between the \"weak\" and \"strong\" subgradient calculus in this example.",
          "hints": [
            "Write $\\min_w\\max_s\\ell_s(w)$ as $\\min_w\\max_{p\\in\\Delta}\\sum_sp_s\\ell_s(w)$."
          ],
          "solution": "<p>$\\max_s\\ell_s(w)=\\max_{p\\in\\Delta}\\sum_sp_s\\ell_s(w)$, so the problem is a game against an adversary who mixes scenarios. The certificate weights are the adversary's optimal mixed strategy (the dual variables): probability 0.4 on scenario 1 and 0.6 on scenario 2, none on the irrelevant scenario 3. At $w^\\star$ the portfolio is indifferent between the two active scenarios, and under that mixture every budget-feasible portfolio has the same expected loss, so no reallocation helps. Weak calculus (one subgradient) is all the subgradient method needs to make progress; strong calculus (the whole set) is what you need to <em>certify</em> optimality, as in (b).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Weights = worst-case scenario probabilities / dual variables"
            },
            {
              "pts": 1,
              "item": "Weak calculus for algorithms vs strong calculus for certificates"
            }
          ]
        }
      ],
      "takeaway": "For a max of losses, the subdifferential is the convex hull of the active gradients, and the certificate's weights are the adversary's worst-case scenario probabilities."
    },
    {
      "id": "cvx-first-order-x3",
      "title": "Mirror descent on the simplex: exponentiated gradient vs projection",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Beck & Teboulle (2003), Mirror descent and nonlinear projected subgradient methods, Oper. Res. Lett. 31(3); EE364b mirror descent slides",
        "url": "https://doi.org/10.1016/S0167-6377(02)00231-6",
        "relation": "motivated by"
      },
      "stem": "<p>Minimise a convex function over the probability simplex $\\Delta_n=\\{x\\ge0,\\ \\mathbf 1^\\top x=1\\}$ (e.g. long-only weights) using subgradients $g_k$ with $\\|g_k\\|_\\infty\\le G_\\infty$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Derive the mirror-descent step with the negative-entropy mirror map $h(x)=\\sum_ix_i\\log x_i$: $x^{k+1}=\\arg\\min_{x\\in\\Delta}\\ \\alpha g_k^\\top x+D_h(x\\|x^k)$. Show that it gives $x^{k+1}_i\\propto x^k_i\\,e^{-\\alpha g_{k,i}}$.",
          "hints": [
            "$D_h(x\\|y)=\\sum_ix_i\\log(x_i/y_i)-\\mathbf 1^\\top x+\\mathbf 1^\\top y$, the KL divergence on the simplex.",
            "Lagrangian with a multiplier for $\\mathbf 1^\\top x=1$; positivity is automatic."
          ],
          "solution": "<p>On $\\Delta$, $D_h(x\\|x^k)=\\sum_ix_i\\log(x_i/x^k_i)$. Lagrangian $\\alpha g^\\top x+\\sum_ix_i\\log(x_i/x^k_i)+\\nu(\\mathbf 1^\\top x-1)$; stationarity gives $\\alpha g_i+\\log(x_i/x^k_i)+1+\\nu=0$, so $x_i=x^k_ie^{-\\alpha g_i}e^{-1-\\nu}$. The budget fixes the constant:</p>$$x^{k+1}_i=\\frac{x^k_ie^{-\\alpha g_{k,i}}}{\\sum_jx^k_je^{-\\alpha g_{k,j}}}.$$<p>The entropy acts as a barrier at $x_i=0$, so the iterates stay strictly positive and no projection is needed.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "KL form of the Bregman divergence"
            },
            {
              "pts": 1,
              "item": "Stationarity condition"
            },
            {
              "pts": 1,
              "item": "Normalised multiplicative update; positivity automatic"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "From $x^0=(1/3,1/3,1/3)$ with $g=(1,0,-1)$ and $\\alpha=0.5$, compute one exponentiated-gradient step and one Euclidean projected-subgradient step $\\Pi_\\Delta(x^0-\\alpha g)$.",
          "hints": [
            "Projection onto the simplex: $\\Pi_\\Delta(v)=(v-\\tau\\mathbf 1)_+$ with $\\tau$ chosen so the result sums to one."
          ],
          "solution": "<p>EG: weights $\\propto(e^{-0.5},1,e^{0.5})=(0.6065,1,1.6487)$, sum $3.2552$: $x^1=(0.186,\\ 0.307,\\ 0.506)$.</p><p>Projected: $v=x^0-\\alpha g=(-0.1667,\\ 0.3333,\\ 0.8333)$. Try two positive entries: $(0.3333-\\tau)+(0.8333-\\tau)=1\\Rightarrow\\tau=0.0833$; check $-0.1667<\\tau$, so the first entry is clipped. $x^1=(0,\\ 0.25,\\ 0.75)$.</p><p>The projected step hits a vertex face (sets a weight to zero); EG moves multiplicatively and keeps all weights positive.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "EG step $(0.186,0.307,0.506)$"
            },
            {
              "pts": 1,
              "item": "Projection threshold $\\tau=1/12$"
            },
            {
              "pts": 1,
              "item": "Projected step $(0,0.25,0.75)$"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "With optimally tuned constant steps, mirror descent gives $f_{\\text{best}}-f^\\star\\le G_\\infty\\sqrt{2\\log n/k}$ (entropy is 1-strongly convex in $\\|\\cdot\\|_1$, $D_h(x^\\star\\|x^0)\\le\\log n$ from the uniform start), while projected subgradient gives $RG_2/\\sqrt k$. Using worst-case relations between $G_2$ and $G_\\infty$ and $R=\\|x^0-x^\\star\\|_2\\le\\sqrt{1-1/n}$, compute the ratio of the two bounds for $n=500$ and the corresponding ratio of iteration counts.",
          "hints": [
            "$G_2\\le\\sqrt n\\,G_\\infty$, tight for dense gradients."
          ],
          "solution": "<p>Euclidean: $RG_2/\\sqrt k\\le\\sqrt{1-1/n}\\,\\sqrt n\\,G_\\infty/\\sqrt k=\\sqrt{n-1}\\,G_\\infty/\\sqrt k$. Ratio to mirror descent:</p>$$\\frac{\\sqrt{n-1}}{\\sqrt{2\\log n}}=\\sqrt{\\frac{499}{2\\cdot6.215}}=\\sqrt{40.1}\\approx6.3.$$<p>Since both bounds scale as $1/\\sqrt k$, reaching the same accuracy takes about $40$ times as many Euclidean iterations in the worst case. The gain grows like $\\sqrt{n/\\log n}$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Uses $G_2\\le\\sqrt nG_\\infty$ and $R\\le\\sqrt{1-1/n}$"
            },
            {
              "pts": 1,
              "item": "Bound ratio $\\approx6.3$"
            },
            {
              "pts": 1,
              "item": "Iteration ratio $\\approx40$ (square of the bound ratio)"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Critique: give two situations where the advantage computed in (c) disappears or reverses.",
          "hints": [
            "When is $G_2\\approx G_\\infty$? What if you start near a vertex, or want exact zeros?"
          ],
          "solution": "<p>(1) Sparse gradients: if each subgradient has only a few large entries (one stock jumps), $G_2\\approx G_\\infty$ and the Euclidean bound is $\\approx G_\\infty/\\sqrt k$, better than mirror descent by $\\sqrt{2\\log n}$. (2) Starting point and target: the $\\log n$ comes from the uniform start; warm-starting from a concentrated portfolio makes $D_h(x^\\star\\|x^0)$ large (unbounded as a starting weight approaches zero while $x^\\star$ needs it), whereas the Euclidean distance stays $\\le\\sqrt2$. Also, EG never produces exact zeros, so when the solution is sparse (few names) projected methods identify the support in finite time and EG only shrinks weights geometrically.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Sparse/heavy-tailed gradient case"
            },
            {
              "pts": 1,
              "item": "Warm start / KL blow-up or no exact sparsity"
            }
          ]
        }
      ],
      "takeaway": "Mirror descent picks the geometry: entropy on the simplex turns the dimension factor $\\sqrt n$ into $\\sqrt{\\log n}$ for dense gradients, at the price of never producing exact zeros."
    },
    {
      "id": "cvx-first-order-x4",
      "title": "Prox operators: soft thresholding, Moreau and one ISTA step",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Parikh & Boyd (2014), Proximal Algorithms, §2.5 and §6",
        "url": "https://web.stanford.edu/~boyd/papers/pdf/prox_algs.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>$\\operatorname{prox}_{\\lambda f}(v)=\\arg\\min_x\\ f(x)+\\frac1{2\\lambda}\\|x-v\\|_2^2$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Derive $\\operatorname{prox}_{\\lambda|\\cdot|}(v)=\\operatorname{sign}(v)\\max(|v|-\\lambda,0)$. Then use the Moreau decomposition $v=\\operatorname{prox}_{\\lambda f}(v)+\\lambda\\operatorname{prox}_{f^*/\\lambda}(v/\\lambda)$ to show $\\operatorname{prox}_{\\lambda\\|\\cdot\\|_\\infty}(v)=v-\\Pi_{\\{\\|z\\|_1\\le\\lambda\\}}(v)$.",
          "hints": [
            "Optimality: $0\\in\\partial|x|+(x-v)/\\lambda$.",
            "The conjugate of $\\|\\cdot\\|_\\infty$ is the indicator of the unit $\\ell_1$ ball; the prox of an indicator is a projection."
          ],
          "solution": "<p>Optimality: $v-x\\in\\lambda\\partial|x|$. If $|v|\\le\\lambda$, $x=0$ works. If $v>\\lambda$, $x=v-\\lambda>0$; if $v<-\\lambda$, $x=v+\\lambda$. Together: soft thresholding.</p><p>For $f=\\|\\cdot\\|_\\infty$, $f^*=I_{B_1}$ (indicator of $\\{\\|z\\|_1\\le1\\}$), and the prox of an indicator (any scaling) is the projection, so $\\lambda\\operatorname{prox}_{f^*/\\lambda}(v/\\lambda)=\\lambda\\Pi_{B_1}(v/\\lambda)=\\Pi_{\\lambda B_1}(v)$. Moreau then gives</p>$$\\operatorname{prox}_{\\lambda\\|\\cdot\\|_\\infty}(v)=v-\\Pi_{\\{\\|z\\|_1\\le\\lambda\\}}(v).$$",
          "rubric": [
            {
              "pts": 1,
              "item": "Soft-thresholding derivation"
            },
            {
              "pts": 1,
              "item": "Conjugate of $\\ell_\\infty$ is the $\\ell_1$-ball indicator"
            },
            {
              "pts": 1,
              "item": "Moreau gives $v-\\Pi_{\\lambda B_1}(v)$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Compute $\\operatorname{prox}_{2\\|\\cdot\\|_\\infty}(v)$ for $v=(3,-1,0.5)$ and describe in words what the prox of $\\lambda\\|\\cdot\\|_\\infty$ does.",
          "hints": [
            "$\\Pi_{\\lambda B_1}(v)$ soft-thresholds $v$ at the level $\\tau$ with $\\sum_i(|v_i|-\\tau)_+=\\lambda$."
          ],
          "solution": "<p>$\\|v\\|_1=4.5>2$, so project: find $\\tau$ with $\\sum(|v_i|-\\tau)_+=2$. Try two active entries: $(3-\\tau)+(1-\\tau)=2\\Rightarrow\\tau=1$; $0.5<1$ is consistent. Projection $=(2,0,0)$. So</p>$$\\operatorname{prox}_{2\\|\\cdot\\|_\\infty}(v)=(3,-1,0.5)-(2,0,0)=(1,-1,0.5).$$<p>It clips the largest-magnitude entries down to a common level $\\tau=1$ (the $\\ell_1$ threshold) and leaves small entries alone: the opposite of soft thresholding, which zeroes small entries. In portfolio terms, a penalty on the largest position trims the biggest bets to a common cap.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Threshold $\\tau=1$ and projection $(2,0,0)$"
            },
            {
              "pts": 1,
              "item": "Answer $(1,-1,0.5)$"
            },
            {
              "pts": 1,
              "item": "Interpretation: clips the largest entries to a common level"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Lasso combination of two signals: $\\min_\\beta\\ \\tfrac12\\|X\\beta-y\\|^2+\\|\\beta\\|_1$ with $X^\\top X=\\begin{pmatrix}2&1\\\\1&2\\end{pmatrix}$, $X^\\top y=(3,\\,0.5)$. Take one ISTA step from $\\beta^0=0$ with step $1/L$, $L=\\lambda_{\\max}(X^\\top X)$. Then find $\\beta^\\star$, verify it with the KKT conditions, and show that once the support is identified ISTA converges linearly with factor $1/3$.",
          "hints": [
            "$L=3$. ISTA: $\\beta^+=\\operatorname{soft}_{1/L}(\\beta-\\frac1L(X^\\top X\\beta-X^\\top y))$.",
            "Guess $\\beta_2^\\star=0$ and solve for $\\beta_1$; then check $|X_2^\\top(y-X\\beta)|\\le1$."
          ],
          "solution": "<p>$L=3$. At $\\beta^0=0$ the gradient is $-X^\\top y=(-3,-0.5)$; the gradient step gives $(1,\\ 0.1667)$; soft-thresholding at $1/3$ gives</p>$$\\beta^1=(0.6667,\\ 0).$$<p>KKT: $X^\\top(y-X\\beta)\\in\\partial\\|\\beta\\|_1$. Guess $\\beta_2=0$, $\\beta_1>0$: $3-2\\beta_1=1\\Rightarrow\\beta_1=1$. Check coordinate 2: $0.5-1\\cdot1=-0.5$, and $|-0.5|\\le1$. So $\\beta^\\star=(1,0)$. On the support, ISTA iterates $\\beta_1^+=\\beta_1-\\frac13(2\\beta_1-3)-\\frac13=\\frac13\\beta_1+\\frac23$, so $\\beta_1^k-1=\\frac13(\\beta_1^{k-1}-1)$: iterates $0.667,0.889,0.963,\\dots$, error factor $1-2/3=1/3$ (the curvature on the support is 2, not the global $\\lambda_{\\min}=1$).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$L=3$ and $\\beta^1=(2/3,0)$"
            },
            {
              "pts": 1,
              "item": "$\\beta^\\star=(1,0)$ with KKT check on coordinate 2"
            },
            {
              "pts": 1,
              "item": "Linear rate $1/3$ on the identified support"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Explain why \"$\\beta$ is a fixed point of the ISTA map\" is equivalent to optimality, and why this makes prox-gradient preferable to subgradient descent on the lasso.",
          "hints": [
            "$\\beta=\\operatorname{prox}_{tg}(\\beta-t\\nabla f(\\beta))\\iff\\beta-t\\nabla f(\\beta)-\\beta\\in t\\,\\partial g(\\beta)$."
          ],
          "solution": "<p>$\\beta=\\operatorname{prox}_{tg}(\\beta-t\\nabla f(\\beta))$ iff $(\\beta-t\\nabla f(\\beta))-\\beta\\in t\\partial g(\\beta)$, i.e. $0\\in\\nabla f(\\beta)+\\partial g(\\beta)$, the optimality condition. So the method's fixed points are exactly the minimisers, with any step $t>0$. Prox-gradient treats the nonsmooth part exactly (backward step), keeps the $O(1/k)$ rate of smooth gradient descent ($O(1/k^2)$ with FISTA, linear on a strongly convex support), and produces exact zeros. The subgradient method only reaches $O(1/\\sqrt k)$, needs diminishing steps, and its iterates are almost never exactly sparse.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Fixed point equivalence with $0\\in\\nabla f+\\partial g$"
            },
            {
              "pts": 1,
              "item": "Rates and exact sparsity vs subgradient method"
            }
          ]
        }
      ],
      "takeaway": "Proxes of norms are thresholding rules linked by Moreau: $\\ell_1$ zeroes small entries, $\\ell_\\infty$ clips large ones. ISTA's fixed points are exactly the lasso optima, and once the support is found it converges linearly at the restricted curvature."
    },
    {
      "id": "cvx-first-order-x5",
      "title": "Smoothing the absolute value: Moreau envelope, Huber and complexity",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Nesterov (2005), Smooth minimization of non-smooth functions, Math. Program. 103; Parikh & Boyd (2014) §3.1",
        "url": "https://doi.org/10.1007/s10107-004-0552-5",
        "relation": "motivated by"
      },
      "stem": "<p>The Moreau envelope of a closed convex $f$ with parameter $\\mu>0$ is $M_\\mu f(x)=\\min_z\\ f(z)+\\frac1{2\\mu}(x-z)^2$. You want to minimise the mean absolute tracking error $F(w)=\\sum_{t=1}^m|a_t^\\top w-b_t|$ over a set of diameter $R$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Compute $M_\\mu|\\cdot|$ in closed form and its derivative. Show that it is differentiable with $1/\\mu$-Lipschitz derivative and that $0\\le|x|-M_\\mu|x|\\le\\mu/2$.",
          "hints": [
            "The minimiser is $\\operatorname{prox}_{\\mu|\\cdot|}(x)$, soft thresholding at $\\mu$.",
            "$\\nabla M_\\mu f(x)=(x-\\operatorname{prox}_{\\mu f}(x))/\\mu$."
          ],
          "solution": "<p>The minimiser is $z=\\operatorname{soft}_\\mu(x)$. If $|x|\\le\\mu$, $z=0$ and $M_\\mu|x|=x^2/(2\\mu)$. If $|x|>\\mu$, $z=x-\\mu\\,\\mathrm{sign}(x)$ and $M_\\mu|x|=|x|-\\mu+\\mu/2=|x|-\\mu/2$. So</p>$$M_\\mu|x|=\\begin{cases}x^2/(2\\mu)&|x|\\le\\mu\\\\|x|-\\mu/2&|x|>\\mu\\end{cases},\\qquad (M_\\mu|\\cdot|)'(x)=\\operatorname{clip}(x/\\mu,-1,1).$$<p>This is the Huber function (scaled). The derivative is piecewise linear with slope at most $1/\\mu$, so it is $1/\\mu$-Lipschitz. The gap $|x|-M_\\mu|x|$ equals $|x|-x^2/(2\\mu)\\in[0,\\mu/2]$ on $|x|\\le\\mu$ (maximum $\\mu/2$ at $|x|=\\mu$) and exactly $\\mu/2$ outside.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Closed form (Huber)"
            },
            {
              "pts": 1,
              "item": "Derivative $\\operatorname{clip}(x/\\mu,\\pm1)$ and Lipschitz constant $1/\\mu$"
            },
            {
              "pts": 1,
              "item": "Approximation gap in $[0,\\mu/2]$"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Smooth each term: $F_\\mu(w)=\\sum_tM_\\mu|a_t^\\top w-b_t|$. Show $\\nabla F_\\mu$ is $\\|A\\|_2^2/\\mu$-Lipschitz and $F-m\\mu/2\\le F_\\mu\\le F$. Choose $\\mu$ and an iteration count for an accelerated gradient method (error $\\le2LR^2/(k+1)^2$) to get $F(w)-F^\\star\\le\\epsilon$, and compare with the subgradient method's $k\\approx(RG/\\epsilon)^2$ where $G=\\|A\\|_2\\sqrt m$. Evaluate for $R=1$, $\\|A\\|_2=2$, $m=100$, $\\epsilon=0.01$.",
          "hints": [
            "Split the error budget: $m\\mu/2=\\epsilon/2$ and the optimisation error $\\epsilon/2$.",
            "$\\nabla F_\\mu(w)=A^\\top\\psi(Aw-b)$ with $\\psi$ $1/\\mu$-Lipschitz."
          ],
          "solution": "<p>$\\nabla F_\\mu(w)=A^\\top\\psi_\\mu(Aw-b)$ with $\\psi_\\mu$ coordinatewise $1/\\mu$-Lipschitz, so $\\|\\nabla F_\\mu(w)-\\nabla F_\\mu(w')\\|\\le\\|A\\|\\cdot\\frac1\\mu\\|A(w-w')\\|\\le\\frac{\\|A\\|^2}\\mu\\|w-w'\\|$. Summing (a) over $m$ terms: $F-m\\mu/2\\le F_\\mu\\le F$.</p><p>Choose $\\mu=\\epsilon/m$ (smoothing error $\\epsilon/2$) and run until $2LR^2/(k+1)^2\\le\\epsilon/2$ with $L=\\|A\\|^2m/\\epsilon$: $k\\approx2R\\sqrt{L/\\epsilon}=\\frac{2R\\|A\\|\\sqrt m}{\\epsilon}$. Then $F(w_k)-F^\\star\\le F_\\mu(w_k)+\\frac{m\\mu}2-F_\\mu^\\star\\le\\epsilon$.</p><p>Numbers: smoothed accelerated $k\\approx2\\cdot1\\cdot2\\cdot10/0.01=4{,}000$; subgradient $k\\approx(1\\cdot2\\cdot10/0.01)^2=4{,}000{,}000$. The complexity improves from $O(1/\\epsilon^2)$ to $O(1/\\epsilon)$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Lipschitz constant $\\|A\\|^2/\\mu$"
            },
            {
              "pts": 1,
              "item": "Sandwich $F-m\\mu/2\\le F_\\mu\\le F$"
            },
            {
              "pts": 1,
              "item": "Choice $\\mu=\\epsilon/m$ and $k\\approx2R\\|A\\|\\sqrt m/\\epsilon$"
            },
            {
              "pts": 1,
              "item": "Numbers 4,000 vs 4,000,000"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Interpret $M_\\mu f$ as an infimal convolution, and explain why one does not simply use proximal gradient on $F$ directly.",
          "hints": [
            "What is $\\operatorname{prox}$ of $w\\mapsto\\|Aw-b\\|_1$ for a general $A$?"
          ],
          "solution": "<p>$M_\\mu f=f\\,\\square\\,\\frac1{2\\mu}\\|\\cdot\\|^2$: an infimal convolution with a quadratic, which replaces the kink by a parabola of curvature $1/\\mu$ while keeping the same minimisers (for the envelope of $f$ itself). Proximal gradient needs the prox of the nonsmooth term: $\\operatorname{prox}$ of $|\\cdot|$ is trivial, but $\\operatorname{prox}$ of $w\\mapsto\\|Aw-b\\|_1$ for general $A$ is itself an optimisation problem as hard as the original. Smoothing avoids that and needs only matrix-vector products with $A$ and $A^\\top$. (ADMM with the splitting $z=Aw-b$ is the other way out.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Infimal convolution with a quadratic"
            },
            {
              "pts": 1,
              "item": "Prox of $\\|Aw-b\\|_1$ not simple for general $A$; smoothing needs only mat-vecs"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Critique: what are the costs of the smoothing approach compared to solving the LP formulation, and what does the smoothed solution lose?",
          "hints": [
            "$\\mu$ must be fixed in advance, and the Huber loss has no kinks."
          ],
          "solution": "<p>$\\mu$ depends on the target accuracy $\\epsilon$ chosen in advance; to refine the solution you must decrease $\\mu$ (continuation) and the condition number $L\\propto1/\\mu$ worsens. The smoothed minimiser does not reproduce the exact structure of the $\\ell_1$ solution: LAD fits interpolate some observations exactly (zero residuals at vertices), whereas the Huber solution has residuals inside $[-\\mu,\\mu]$ that are small but not zero. For moderate $m$ and $n$ an interior-point LP solver gets $10^{-8}$ accuracy in a few dozen iterations, so smoothing pays off only at large scale where factorisations are too expensive.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\mu$ tied to target accuracy / conditioning worsens"
            },
            {
              "pts": 1,
              "item": "Loses exact interpolation/kink structure; IPM better at moderate scale"
            }
          ]
        }
      ],
      "takeaway": "The Moreau envelope of $|x|$ is the Huber function: smoothing at level $\\mu=\\epsilon/m$ plus acceleration solves nonsmooth problems in $O(1/\\epsilon)$ iterations instead of $O(1/\\epsilon^2)$."
    },
    {
      "id": "cvx-first-order-x6",
      "title": "ADMM on a box-constrained QP: the step size and the linear rate",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "Stellato et al. (2020), OSQP: an operator splitting solver for quadratic programs, Math. Prog. Comp. 12; Ghadimi et al. (2015), IEEE TAC 60(3)",
        "url": "https://doi.org/10.1007/s12532-020-00179-2",
        "relation": "motivated by"
      },
      "stem": "<p>OSQP-style splitting for a separable QP with position limits:</p>$$\\min_x\\ \\sum_i\\big(\\tfrac12q_ix_i^2+c_ix_i\\big)\\quad\\text{s.t.}\\quad l\\le x\\le u,$$<p>written as $\\min f(x)+g(z)$ s.t. $x=z$, with $f$ the quadratic and $g$ the indicator of the box. Scaled ADMM with parameter $\\rho>0$: $x^{k+1}=\\arg\\min_x f(x)+\\frac\\rho2\\|x-z^k+y^k\\|^2$, $z^{k+1}=\\Pi_{[l,u]}(x^{k+1}+y^k)$, $y^{k+1}=y^k+x^{k+1}-z^{k+1}$. The problem is separable, so analyse one coordinate with curvature $q>0$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Write the $x$-update in closed form. Then analyse the two local regimes, assuming the active set has been identified: (i) the solution is interior ($l<x^\\star<u$) and (ii) the bound is active ($x^\\star=u$, $-c/q>u$). Show that the errors contract by the factors $\\rho/(q+\\rho)$ and $q/(q+\\rho)$ respectively.",
          "hints": [
            "$x^{k+1}=(\\rho(z^k-y^k)-c)/(q+\\rho)$.",
            "(i) If the projection is inactive, $z^{k+1}=x^{k+1}+y^k$, so $y^{k+1}=0$. (ii) If $z\\equiv u$, track $e^k=y^k-y^\\star$ with $y^\\star=(-c-qu)/\\rho$."
          ],
          "solution": "<p>$x$-update: $qx+c+\\rho(x-z+y)=0\\Rightarrow x^{k+1}=\\frac{\\rho(z^k-y^k)-c}{q+\\rho}$.</p><p>(i) Interior: the projection is inactive, so $z^{k+1}=x^{k+1}+y^k$ and $y^{k+1}=0$; from then on $z^{k+1}=x^{k+1}=\\frac{\\rho z^k-c}{q+\\rho}$. With $x^\\star=-c/q$: $z^{k+1}-x^\\star=\\frac{\\rho z^k+qx^\\star-(q+\\rho)x^\\star}{q+\\rho}=\\frac{\\rho}{q+\\rho}(z^k-x^\\star)$.</p><p>(ii) Active: $z^k=u$. The fixed point has $x^\\star=u$ and $y^\\star=(-c-qu)/\\rho>0$ (check: $\\frac{\\rho(u-y^\\star)-c}{q+\\rho}=\\frac{\\rho u+qu}{q+\\rho}=u$). Then $x^{k+1}-u=-\\frac{\\rho}{q+\\rho}e^k$ and $e^{k+1}=e^k+(x^{k+1}-u)=\\frac{q}{q+\\rho}e^k$.</p>$$\\text{interior: }\\ \\frac{\\rho}{q+\\rho},\\qquad\\text{active: }\\ \\frac{q}{q+\\rho}.$$",
          "rubric": [
            {
              "pts": 1,
              "item": "Closed-form $x$-update"
            },
            {
              "pts": 2,
              "item": "Interior regime: $y=0$ and contraction $\\rho/(q+\\rho)$"
            },
            {
              "pts": 2,
              "item": "Active regime: fixed point $y^\\star$ and contraction $q/(q+\\rho)$"
            }
          ]
        },
        {
          "label": "b",
          "points": 2,
          "prompt": "Check with $q=2$, $c=-6$, box $[0,1]$ (active at $u=1$) for $\\rho=1,2,8$, and with $c=-1$ (interior solution $x^\\star=0.5$) for the same $\\rho$. Which $\\rho$ is best in each case?",
          "hints": [
            "Just plug into the factors from (a)."
          ],
          "solution": "<p>Active case ($-c/q=3>1$, $x^\\star=1$, $y^\\star=4/\\rho$): factors $q/(q+\\rho)=2/3,\\ 1/2,\\ 1/5$ for $\\rho=1,2,8$. Larger $\\rho$ is faster. Interior case ($x^\\star=0.5$): factors $\\rho/(q+\\rho)=1/3,\\ 1/2,\\ 4/5$. Smaller $\\rho$ is faster. (Simulating the iteration from $z=y=0$ reproduces these ratios exactly after a few transient steps.) The two regimes pull $\\rho$ in opposite directions; $\\rho=q$ gives $1/2$ in both.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Active factors $2/3,1/2,1/5$"
            },
            {
              "pts": 1,
              "item": "Interior factors $1/3,1/2,4/5$ and the opposite preferences"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Now the curvatures $q_i$ range over $[m,M]$ (e.g. idiosyncratic variances), and any coordinate may be active or inactive. Find the $\\rho$ minimising the worst-case local factor, the optimal factor in terms of $\\kappa=M/m$, and evaluate for $m=0.01$, $M=1$: factor and iterations for a $10^{-6}$ error reduction.",
          "hints": [
            "The worst case is $\\max\\{\\rho/(m+\\rho),\\ M/(M+\\rho)\\}$: the first increases in $\\rho$, the second decreases."
          ],
          "solution": "<p>Worst interior factor is at the smallest curvature, $\\rho/(m+\\rho)$; worst active factor at the largest, $M/(M+\\rho)$. The first increases and the second decreases in $\\rho$, so the minimax is where they are equal: $\\rho(M+\\rho)=M(m+\\rho)\\Rightarrow\\rho^2=mM$,</p>$$\\rho^\\star=\\sqrt{mM},\\qquad\\text{factor}=\\frac{\\sqrt M}{\\sqrt M+\\sqrt m}=\\frac{\\sqrt\\kappa}{\\sqrt\\kappa+1}.$$<p>For $m=0.01$, $M=1$: $\\rho^\\star=0.1$, factor $=1/1.1=0.909$, iterations $\\lceil\\ln10^6/\\ln1.1\\rceil=\\lceil145.0\\rceil=145$ (a simulation with one interior coordinate at $q=0.01$ and one active coordinate at $q=1$ gives the ratio $0.9091$).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Identifies the two worst cases"
            },
            {
              "pts": 1,
              "item": "$\\rho^\\star=\\sqrt{mM}$, factor $\\sqrt\\kappa/(\\sqrt\\kappa+1)$"
            },
            {
              "pts": 1,
              "item": "Numbers: $\\rho=0.1$, $0.909$, 145 iterations"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Interpret: how do OSQP's adaptive-$\\rho$ rule and its diagonal scaling (Ruiz equilibration) relate to (a) and (c)? Then critique: name two assumptions of this analysis that fail for a real factor-model portfolio QP.",
          "hints": [
            "What do the primal residual $x-z$ and dual residual $\\rho(z^{k+1}-z^k)$ look like in each regime?"
          ],
          "solution": "<p>Large $\\rho$ forces $x\\approx z$ (small primal residual) but slows the dual; small $\\rho$ does the reverse, mirroring the active/interior factors. OSQP adapts $\\rho$ to balance the normalised primal and dual residual norms, which pushes toward the balanced choice found in (c). Equilibration rescales the problem to shrink the spread $\\kappa$ of curvatures, which directly improves $\\sqrt\\kappa/(\\sqrt\\kappa+1)$. (Ghadimi et al. 2015 derive optimal ADMM parameters for quadratic problems in a similar spirit.)</p><p>Critique: (1) the analysis is local and assumes the active set is already identified; the transient before that can be long and is not covered. (2) Separability: with a factor model $P=F\\Sigma_fF^\\top+D$ the coordinates couple, the iteration matrix is not diagonal, and the rate depends on the eigenvalues of $P$ restricted to the free coordinates, not on individual $q_i$. Also, real problems have equality constraints (budget, neutrality) and solver-level relaxation ($\\alpha\\approx1.6$), which change the constants.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Adaptive $\\rho$ balances primal/dual residuals; equilibration reduces $\\kappa$"
            },
            {
              "pts": 1,
              "item": "Local / active-set-identified assumption"
            },
            {
              "pts": 1,
              "item": "Coupling through a non-diagonal $P$ (factor model) or equality constraints changes the rate"
            }
          ]
        }
      ],
      "takeaway": "On a box-constrained QP, ADMM's local rate is $\\rho/(q+\\rho)$ on free coordinates and $q/(q+\\rho)$ on active ones. The best compromise $\\rho=\\sqrt{mM}$ gives $\\sqrt\\kappa/(\\sqrt\\kappa+1)$, which is why OSQP balances residuals and equilibrates the data."
    }
  ]
}
);
