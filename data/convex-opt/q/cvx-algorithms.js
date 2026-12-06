LAB.extend("cvx-algorithms", {
  "questions": [
    {
      "id": "algorithms-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Consider one Newton step of the barrier method for the long-only, fully invested factor-model QP</p>$$\\min_w\\ \\gamma\\,w^T(F\\Omega F^T+D)w-\\alpha^Tw\\quad\\text{s.t.}\\ \\mathbf 1^Tw=1,\\ 0\\preceq w\\preceq u,$$<p>with $n$ assets, $k\\ll n$ factors, $D$ diagonal, $\\Omega\\succ0$.</p><ol><li>Write the Hessian of $t\\cdot\\text{objective}+\\text{barrier}$ and show that it is diagonal plus rank $k$.</li><li>Derive an $O(nk^2+k^3)$ method for the KKT system with the single equality constraint, using block elimination and the matrix inversion lemma (B&V §9.7.2, §C.4). Count flops.</li><li>Alternatively introduce $y=F^Tw$ as a variable (the reformulation used by OSQP). Write the resulting KKT matrix, show it is sparse with $O(nk)$ nonzeros, and compare the cost of a sparse $LDL^T$ factorization with your elimination.</li><li>Which of the two approaches survives the addition of (a) a turnover penalty $\\|w-w_0\\|_1$, (b) a few dozen sector-neutrality equalities, (c) a second risk model with different factors?</li></ol>",
      "whyItMatters": "This is the calculation behind fast large-universe portfolio optimization: if each Newton step costs $O(nk^2)$ and the number of steps is nearly constant, the solve time grows linearly with the universe. Choosing the formulation that keeps the structure visible to the solver is often worth more than choosing the solver.",
      "hints": [
        "The barrier contributes $\\operatorname{diag}(1/w_i^2+1/(u_i-w_i)^2)$; the objective contributes $2t\\gamma(F\\Omega F^T+D)$.",
        "Let $H=\\Lambda+GG^T$ with $\\Lambda$ diagonal and $G=\\sqrt{2t\\gamma}\\,F\\Omega^{1/2}$. Solve $Hz=r$ via $(\\Lambda+GG^T)^{-1}=\\Lambda^{-1}-\\Lambda^{-1}G(I+G^T\\Lambda^{-1}G)^{-1}G^T\\Lambda^{-1}$, then handle the equality by eliminating $\\Delta w$ in the KKT system (one extra solve with $\\mathbf 1$).",
        "In the $(w,y)$ formulation the Hessian block is $\\operatorname{diag}(\\Lambda,2t\\gamma\\Omega)$ and the constraints are $F^Tw-y=0$ and $\\mathbf 1^Tw=1$; the KKT matrix has about $nk$ nonzeros from $F$."
      ],
      "keyPoints": [
        "Hessian $=\\Lambda+2t\\gamma F\\Omega F^T$ with $\\Lambda=2t\\gamma D+\\operatorname{diag}(w_i^{-2}+(u_i-w_i)^{-2})$: diagonal plus rank $k$.",
        "Elimination: forming $G^T\\Lambda^{-1}G$ costs about $nk^2$ flops, factoring it $k^3/3$; each solve then costs $O(nk)$; the equality adds one extra solve and a scalar Schur complement.",
        "The $(w,y)$ formulation gives a sparse quasi-definite KKT matrix whose $LDL^T$ factorization, with a good ordering, costs about the same, and a generic sparse solver discovers it automatically.",
        "Turnover via buy/sell splitting keeps the Hessian diagonal plus low rank (only more diagonal entries); sector equalities add $p$ rows, raising the cost to $O(n(k+p)^2)$; a second risk model adds another low-rank block, which the $(w,y)$ form handles naturally.",
        "Practical conclusion: pass the factor model to the solver in factored form; never build the $n\\times n$ covariance."
      ],
      "followUps": [
        "If the factors include 70 sparse industry dummies, $F$ is sparse. How does that change the cost of each approach?",
        "B&V exercise 9.26 treats Hessians of the form $\\sum_iA_i^TH_iA_i$ with sparse $A_i$. Map the multi-period trading problem of Boyd et al. (2017) onto it."
      ],
      "source": {
        "label": "B&V §9.7.2 (diagonal plus low rank) and appendix C.4, applied to the factor-model portfolio QP",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      }
    },
    {
      "id": "algorithms-q2",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>Before running anything, write down your predictions, then check them against B&V §11.3.2 (the LP and GP examples and the family of standard-form LPs) or your own implementation.</p><ol><li>For a barrier method with $\\mu=20$, target gap $10^{-8}$, $t_0=1$, applied to random LPs with $m$ constraints and $n=m/2$ variables, how does the total number of Newton steps change as $m$ goes from 50 to 1,000? What does the worst-case bound $O(\\sqrt m\\log(m/\\epsilon))$ predict over the same range?</li><li>How does the total Newton count depend on $\\mu$ between 2 and 200? Sketch the curve.</li><li>A colleague's portfolio QP with $n=4{,}000$ assets takes 140 IPM iterations while a similar one with $n=400$ took 25. Give three hypotheses for the difference, none of which is \"the problem is bigger\".</li></ol>",
      "whyItMatters": "The near-constant iteration count of IPMs is the basis for budgeting solve time in production. Knowing what does and does not drive iteration counts tells you where to look when a solver suddenly slows down.",
      "hints": [
        "Outer iterations are $\\lceil\\log(m/(\\epsilon t_0))/\\log\\mu\\rceil$; newton steps per centering depend on $\\mu$ but hardly on $m$ in practice.",
        "For small $\\mu$ there are many outer iterations with 1–2 Newton steps each; for large $\\mu$ few outer iterations but more steps each. The product is flat over a broad middle range.",
        "Iteration counts blow up with poor scaling (assets with very different variances, huge bounds), near-infeasibility or near-degeneracy, and loose initial points."
      ],
      "keyPoints": [
        "Total Newton steps grow very slowly with $m$ (roughly like $\\log m$ in practice, staying in a band of a few tens), while the $\\sqrt m$ bound predicts a factor of about 4.5 increase from 50 to 1,000.",
        "The total vs $\\mu$ curve is U-shaped and flat for $\\mu$ roughly between 10 and 100 or more.",
        "The gap between theory and practice comes from the worst-case analysis using short steps; practical long steps work because centering from a nearby point takes few Newton steps.",
        "Credible hypotheses for 140 iterations: bad scaling of data (units, tiny residual variances), a nearly infeasible or degenerate constraint set (e.g. tight neutrality plus bounds), numerical issues in the KKT factorization (regularization kicking in), or a tolerance set much tighter than in the small case.",
        "Diagnostic: inspect the primal and dual residual histories and the step lengths; short steps signal ill-conditioning or degeneracy."
      ],
      "followUps": [
        "Reproduce the B&V plot of Newton steps vs $m$ for standard-form LPs and overlay $c\\sqrt m$ fitted at $m=50$.",
        "Repeat with a primal-dual IPM and Mehrotra's predictor-corrector: how much flatter does the curve become?"
      ],
      "source": {
        "label": "B&V §11.3.2 (examples) and §11.5 (complexity analysis)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "algorithms-q3",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>Find concrete low-dimensional examples for each claim and explain what each one teaches.</p><ol><li>Pure Newton (step size 1) can diverge on a smooth strictly convex function with a unique minimizer (B&V exercise 9.10(a): $f(x)=\\log(e^x+e^{-x})$). Find the threshold starting point beyond which it diverges.</li><li>Pure Newton can leave the domain of a self-concordant function (exercise 9.10(b): $f(x)=-\\log x+x$ from $x_0=3$). Reconcile this with the self-concordant convergence theory.</li><li>The classical (non-self-concordant) bound of §9.5.3 is not affine invariant. Take $f(x)=\\sum_{j=1}^2(x_j-\\log x_j)$ on $\\mathbf R^2_{++}$ and $g_a(y)=f(y_1,ay_2)$. Show that damped Newton on $g_a$ produces exactly the transformed iterates of Newton on $f$ for every $a>0$, while the classical bound computed from $m$, $M$, $L$ on the sublevel set grows without limit as $a\\to\\infty$. What does the self-concordant bound say?</li></ol>",
      "whyItMatters": "Production solvers never take raw Newton steps; understanding exactly why line search and self-concordance are needed explains failure modes such as solvers stalling on poorly scaled or non-self-concordant formulations (e.g. exponentials of large arguments in utility or impact models).",
      "hints": [
        "For (1), the Newton map is $x^+=x-\\tanh(x)/\\operatorname{sech}^2(x)=x-\\tfrac12\\sinh(2x)$. Look for the 2-cycle $x^+=-x$.",
        "For (2), compute $x^+=2x-x^2$ and the Newton decrement $\\lambda(x_0)$. Self-concordant theory guarantees a feasible full step only when $\\lambda<1$.",
        "For (3), Newton directions transform covariantly under $y=T^{-1}x$ with $T=\\operatorname{diag}(1,a)$. Under that map the Hessian eigenvalue bounds become roughly $m\\min(1,a^2)$ and $M\\max(1,a^2)$, and $L$ picks up up to $\\max(1,a^3)$. Plug into the number of damped steps $\\propto M^2L^2/m^5$."
      ],
      "keyPoints": [
        "Threshold for (1) solves $\\sinh(2x)=4x$ (the 2-cycle $x^+=-x$), $x\\approx1.09$: starting at 1 converges, at 1.1 diverges with growing oscillation.",
        "$\\log(e^x+e^{-x})$ is not self-concordant (requires $|\\sinh x|\\le1$), so the affine-invariant theory gives no guarantee.",
        "In (2), $\\lambda(3)=2>1$: outside the region $\\lambda<1$ where the full step stays in the domain; the damped phase with backtracking handles it.",
        "In (3), the iterates are identical up to the linear map (affine invariance of Newton), but the classical damped-phase bound, proportional to $(f(x_0)-p^\\star)M^2L^2/m^5$, grows like a power of $a$; the self-concordant bound depends only on $f(x_0)-p^\\star$ and the line search parameters and is unchanged. This mismatch is why the self-concordant analysis was developed.",
        "Lesson for practice: keep the line search, formulate with self-concordant barriers (exponential cone instead of raw exponentials), and scale data."
      ],
      "followUps": [
        "Show that $f(x)=x^4$ has a Newton iteration that converges only linearly to its minimizer. Which assumption of §9.5.3 fails?",
        "Exercise 9.11: compare gradient and Newton steps for $f$ and $\\phi(f)$ with $\\phi$ increasing convex. Which method is invariant?"
      ],
      "source": {
        "label": "B&V exercise 9.10 (adapted)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      }
    },
    {
      "id": "algorithms-q4",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Why the logarithm? Let $h:\\mathbf R\\to\\mathbf R$ be closed, increasing, convex and twice differentiable with $\\operatorname{dom}h=-\\mathbf R_{++}$ (so $h(u)\\to\\infty$ as $u\\to0^-$). Define the $h$-barrier $\\phi_h(x)=\\sum_ih(f_i(x))$ and the $h$-central path $x^\\star(t)=\\arg\\min_x tf_0(x)+\\phi_h(x)$ (B&V exercise 11.6).</p><ol><li>Show that $tf_0+\\phi_h$ is convex.</li><li>Construct a dual feasible $\\lambda$ from $x^\\star(t)$ and compute the resulting duality gap.</li><li>Show that the gap depends only on $t$ and $m$, independently of the data, if and only if $h(u)=-c\\log(-u)+d$.</li><li>Compare the inverse barrier $h(u)=-1/u$: what does the gap depend on, and what would a barrier method using it need to monitor?</li></ol>",
      "whyItMatters": "The fact that the log barrier's gap is exactly $m/t$ is what makes interior-point methods predictable: progress can be scheduled without looking at the data. Deriving it from the general family shows the choice is forced, not conventional.",
      "hints": [
        "Composition rule: $h$ increasing convex and $f_i$ convex.",
        "Stationarity of $tf_0+\\phi_h$: $t\\nabla f_0+\\sum_ih'(f_i)\\nabla f_i=0$. So $\\lambda_i=h'(f_i(x^\\star))/t\\ge0$ makes $x^\\star$ minimize the Lagrangian.",
        "Gap $=-\\sum_i\\lambda_if_i=-\\tfrac1t\\sum_ih'(f_i)f_i$. It is data-independent iff $u\\,h'(u)$ is constant on $u<0$."
      ],
      "keyPoints": [
        "Convexity by composition of an increasing convex $h$ with convex $f_i$.",
        "Dual point $\\lambda_i=h'(f_i(x^\\star(t)))/t$; gap $=-\\frac1t\\sum_if_i(x^\\star)h'(f_i(x^\\star))$.",
        "$uh'(u)=-c$ for all $u<0$ gives $h'(u)=-c/u$ and $h(u)=-c\\log(-u)+d$; conversely the log gives gap $cm/t$.",
        "Inverse barrier: $h'(u)=1/u^2$, gap $=\\frac1t\\sum_i1/|f_i|$, which depends on how close constraints are to active; the method must compute the gap from the iterate rather than schedule $t$ from $m$ alone.",
        "Connects to self-concordance: the log barrier is also the one with the right third-derivative scaling."
      ],
      "followUps": [
        "B&V exercise 11.7: derive the tangent $dx^\\star(t)/dt$ to the central path and show $f_0(x^\\star(t))$ decreases in $t$. How could the tangent be used to warm start the next centering step?",
        "For generalized inequalities, what replaces the log and what replaces $m$?"
      ],
      "source": {
        "label": "B&V exercise 11.6 (adapted)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      }
    },
    {
      "id": "algorithms-q5",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>Critique this design note from a portfolio-construction team:</p><blockquote>\"Interior-point methods cannot be warm started, so for our daily rebalance of 3,000 names we switched from an IPM to ADMM (OSQP) with warm start. OSQP is 7x faster in our tests, so we also run it at default tolerances (1e-3) in the backtest. Since both are convex solvers, they return the same portfolio.\"</blockquote><p>Address: what is and is not true about IPM warm starting; what the 7x actually measures; the accuracy of ADMM at default tolerances on problems with many active bounds; and whether \"same portfolio\" holds when the optimum is not unique or nearly so.</p>",
      "whyItMatters": "Solver choice and tolerances silently change realized turnover and constraint compliance. A 1e-3 tolerance on a fully invested, bound-constrained portfolio can mean visible constraint violations and weights that differ from the true optimum by more than the trade threshold.",
      "hints": [
        "Where on the central path does yesterday's optimum lie, and what do warm-start strategies (Yildirim & Wright 2002; Gondzio & Grothey 2008) do about it?",
        "In the OSQP paper's parametric portfolio benchmark, how much of the speed-up comes from factorization caching versus fewer iterations?",
        "ADMM tolerances are on primal and dual residuals, not on the objective gap; with a flat objective along some directions, many portfolios are near-optimal."
      ],
      "keyPoints": [
        "IPM warm starts are hard, not impossible: the old solution sits on the boundary with near-zero complementarity, so it must be pushed into the interior, which loses much of the benefit; reported gains exist but are modest and problem-dependent.",
        "The OSQP paper reports for its portfolio back test roughly 6–7x time reduction but only about 3x fewer iterations with warm start, so factorization reuse is a large part of the gain; an IPM refactors each iteration.",
        "At 1e-3 residual tolerance, budget and bound constraints can be violated at the 0.1% level and weights can differ materially from the optimum; solution polishing or tighter tolerances are needed for compliance-critical constraints.",
        "With nearly flat directions (highly correlated names, weak alphas), different solvers return different but near-optimal portfolios, so turnover and backtest P&L differ; backtests should use the same solver and tolerance as production or a high-accuracy reference.",
        "A balanced design: IPM (or ADMM with polishing) at tight tolerance for the production trade, ADMM warm-started for scenario sweeps, with a check of constraint residuals each day."
      ],
      "followUps": [
        "Measure, in a backtest, the turnover difference between tolerance 1e-3 and 1e-7 solutions and express it in basis points of cost per year.",
        "Would an active-set QP method be a better fit for daily warm starts than either? What is its worst case?"
      ],
      "source": {
        "label": "Yildirim & Wright (2002); Gondzio & Grothey (2008); Stellato et al. (2020) OSQP, Table 7",
        "url": "https://doi.org/10.1137/S1052623400369235",
        "relation": "motivated by"
      }
    },
    {
      "id": "algorithms-q6",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Design the optimization layer of a daily rebalancing system: 3,000 names, a 60-factor risk model, alpha forecasts, transaction costs with a linear spread term and a $|\\text{trade}|^{3/2}$ impact term, position bounds, sector and beta neutrality, a gross leverage limit, and a hard tracking-error limit. The solve must finish in under 2 seconds and run 500 times per night for scenario analysis.</p><ol><li>Write the problem in a form an IPM sees as sparse: which auxiliary variables do you introduce, which cones appear, and what is the size and sparsity of the KKT system?</li><li>Choose a solver strategy for (a) the production solve and (b) the 500 scenarios. Justify with iteration counts and per-iteration costs from this module.</li><li>Specify tolerances, scaling, infeasibility handling (what if the tracking-error limit and neutrality constraints conflict?), and a test suite that would catch a silent solver failure.</li></ol>",
      "whyItMatters": "This is the concrete engineering problem that every systematic equity team faces. A design based on structure, iteration counts and per-step costs gives predictable latency; a design based on trial and error breaks when the universe or constraint set changes.",
      "hints": [
        "Use $y=F^Tw$, buy/sell splits for the linear cost, a power-cone or SOC representation for the 3/2 term, and an SOC constraint for tracking error in factored form.",
        "Count nonzeros: $F$ contributes about $nk$; each other block is diagonal or a few dense rows. Per-iteration cost is roughly a sparse $LDL^T$ with $O(nk^2)$ fill at worst.",
        "Infeasibility: IPMs with homogeneous self-dual embedding return certificates; decide in advance which constraints are soft (penalized) and which are hard."
      ],
      "keyPoints": [
        "A formulation with $w$, $y=F^Tw$, trade variables $b,s\\ge0$, cone variables for the impact term and one SOC for tracking error $\\|(\\Omega^{1/2}y,\\,D^{1/2}(w-w_b))\\|_2\\le\\sigma$, giving a KKT system with $O(nk)$ nonzeros.",
        "Production: primal-dual conic IPM (e.g. MOSEK, Clarabel) with about 20–50 iterations of $O(nk^2)$ work, comfortably within 2 seconds at $n=3{,}000$, $k=60$.",
        "Scenarios: parameterize the problem once (no recompilation), warm-start a first-order or parametric method, or exploit that only alphas change (same KKT pattern, possibly same factorization structure); parallelize across cores.",
        "Tolerances tied to economic significance (e.g. weight error far below trade threshold), data scaling (vol-normalized units), soft versions of conflict-prone constraints with large penalties, and use of infeasibility certificates.",
        "Tests: KKT residual checks on every solve, comparison with a reference solver on a sample, invariance tests (permuting assets, rescaling units), and alerting on iteration-count jumps."
      ],
      "followUps": [
        "How would you extend this to a multi-period problem with 5 periods (Boyd et al. 2017)? What happens to KKT structure and cost?",
        "Where would differentiable optimization (cvxpylayers) fit, and what would you use the gradients for?"
      ],
      "source": {
        "label": "Boyd et al. (2017) — Multi-period trading via convex optimization; B&V §11.8 (implementation)",
        "url": "https://doi.org/10.1561/2400000023",
        "relation": "motivated by"
      }
    },
    {
      "id": "algorithms-q7",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>B&V exercise 9.31 tests two approximate Newton methods on an analytic-centering problem: reusing the Hessian factorization for $N$ steps, and replacing the Hessian by its diagonal.</p><ol><li>Explain, in terms of the change-of-coordinates view of steepest descent (§9.4.1), what the diagonal approximation does and when it recovers most of Newton's benefit.</li><li>Connect this to diagonal preconditioners in ML optimizers (AdaGrad/Adam scale each coordinate by a running root-mean-square of gradients). What curvature quantity do they approximate, and why is that not the diagonal of the Hessian in general?</li><li>Shampoo and K-FAC-type methods use Kronecker-factored, non-diagonal preconditioners. Relate them to the \"diagonal plus low rank\" and block structures of §9.7.2. Which would you expect to help most for a covariance with a dominant market factor?</li></ol>",
      "whyItMatters": "The same trade-off between curvature information and per-step cost governs portfolio solvers and neural-network training. Knowing what a diagonal preconditioner can and cannot fix explains why factor-structured curvature matters for both.",
      "hints": [
        "Diagonal scaling is steepest descent in the norm $\\|z\\|_{\\operatorname{diag}(H)}$; it is exact when the Hessian is diagonal and fails when off-diagonal correlation dominates.",
        "Adam's second-moment estimate is $\\mathbb E[g_i^2]$, related to the diagonal of the empirical Fisher (Gauss-Newton-like) matrix, not the Hessian; its square root is used, which is neither.",
        "A covariance $\\beta\\beta^T\\sigma_m^2+D$ has a dominant rank-one part that no diagonal preconditioner removes; a rank-one correction (matrix inversion lemma) does."
      ],
      "keyPoints": [
        "Diagonal approximation = coordinate rescaling; it removes ill-conditioning due to scale differences but not due to correlation.",
        "Hessian reuse trades a slower (linear) convergence rate for cheaper iterations; useful when factorization dominates and the Hessian changes slowly.",
        "Adam/AdaGrad use squared-gradient statistics (empirical Fisher diagonal), take a square root and add momentum; they are diagonal preconditioners, not diagonal Newton.",
        "For a market-factor-dominated covariance, condition number after diagonal scaling remains of order $n$ times the factor-to-idiosyncratic variance ratio; a low-rank correction is needed, which is what factor-aware solvers do.",
        "Kronecker-factored preconditioners capture block correlation cheaply, analogous to exploiting block or low-rank structure in Newton systems."
      ],
      "followUps": [
        "Run gradient descent, diagonal-scaled descent and Newton on a mean-variance problem with a one-factor covariance and plot iterations vs $n$.",
        "Show that adding a rank-one correction to the diagonal preconditioner makes the iteration count independent of the market-factor variance."
      ],
      "source": {
        "label": "B&V exercise 9.31 (adapted)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      }
    },
    {
      "id": "algorithms-q8",
      "type": "derive",
      "difficulty": 2,
      "prompt": "<p>Infeasible-start Newton for equality constraints (B&V §10.3).</p><ol><li>Show that along the primal-dual Newton direction, the primal residual satisfies $r_{\\rm pri}(x+t\\Delta x)=(1-t)\\,r_{\\rm pri}(x)$. Deduce that if an equality is satisfied at the start it stays satisfied, and that after the first full step all equalities hold (exercise 10.8).</li><li>You rebalance daily starting from yesterday's weights $w_0$. Today the beta vector changes, so the beta-neutrality constraint $\\beta^Tw=0$ is violated by $\\beta^Tw_0=0.04$, while the budget constraint still holds. Trace what the infeasible-start method does to each constraint along the iterations.</li><li>Compare with first projecting $w_0$ onto $\\{w:Aw=b\\}$ and then running feasible-start Newton. When can the projection hurt (think about inequality constraints that the projected point may violate)?</li></ol>",
      "whyItMatters": "Daily rebalancing always starts from a point that is close to optimal but infeasible for today's constraints. Knowing that infeasible-start Newton handles this exactly, and how quickly, removes the need for ad hoc projection steps that can break other constraints.",
      "hints": [
        "The second block row of the KKT system is $A\\Delta x=-(Ax-b)$. Apply it to $A(x+t\\Delta x)-b$.",
        "Every equality is scaled by the same factor $(1-t)$, so constraints satisfied at the start remain satisfied for any $t$.",
        "The Euclidean projection onto $Aw=b$ is $w_0-A^T(AA^T)^{-1}(Aw_0-b)$; it can push weights below zero or above their bounds, which a barrier method cannot accept as a starting point."
      ],
      "keyPoints": [
        "Derivation: $A(x+t\\Delta x)-b=(1-t)(Ax-b)$ from the KKT system.",
        "Satisfied constraints remain satisfied; a single full step ($t=1$) makes all equalities exact, after which the method coincides with feasible-start Newton.",
        "In the example the budget residual stays zero, the beta residual shrinks geometrically with the accepted step sizes and is exactly zero after the first full step.",
        "The projection approach may break bound or long-only constraints and then needs a phase I; infeasible-start Newton (or a primal-dual IPM) avoids this.",
        "The line search is on the norm of the full residual, which can increase the objective temporarily; this is expected."
      ],
      "followUps": [
        "Exercise 10.9: for equality-constrained entropy maximization, show the sublevel set can fail to be closed for some feasible starting points, so the feasible-start analysis does not apply, while the infeasible-start one does.",
        "In a primal-dual IPM, the same residual-scaling property holds for the equality constraints. What happens to the inequality residuals?"
      ],
      "source": {
        "label": "B&V exercise 10.8 (adapted)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      }
    }
  ],
  "projects": [
    {
      "id": "cvx-algorithms-p3",
      "title": "Replicate the warm-start portfolio back test of the OSQP paper and add an IPM baseline",
      "level": "replication",
      "hours": "10–16",
      "paper": {
        "label": "Stellato, Banjac, Goulart, Bemporad & Boyd (2020) — OSQP: an operator splitting solver for quadratic programs, Table 7 (portfolio rows), arXiv:1711.08013 v4",
        "url": "https://arxiv.org/abs/1711.08013"
      },
      "goal": "Reproduce the portfolio rows of Table 7 of the OSQP paper (parametric back test with and without warm start for k = 100, 200, 300, 400 factors) and extend it with an interior-point baseline to show the contrast this module is about: ADMM benefits from warm starts and factorization caching, while an IPM's iteration count is small and nearly flat but hard to reduce by warm starting.",
      "data": "Simulated exactly as in the paper: problem (37) with y = Fᵀx, n assets tied to the number of factors k as described in the paper's back test section (check the exact n–k relation in v4 before running), sparse F with Gaussian entries, diagonal D, monthly risk-model perturbations and daily expected-return updates, 20 QPs per month for 4 years (960 QPs). Optionally calibrate F and D to Kenneth French factor data.",
      "steps": [
        "Implement the problem generator and the update scheme from the paper (appendix A.4 and the parametric section).",
        "Solve each sequence with OSQP cold (no warm start, new factorization) and warm (warm start plus cached factorization), at the paper's tolerances.",
        "Record time and iterations per QP; compute averages per k and the improvement ratios as in Table 7.",
        "Add Clarabel (or another IPM) cold and with a naive warm start; record iterations and time per QP.",
        "Plot iteration counts for both solver families vs k and the distribution over the back test."
      ],
      "deliverables": [
        "Script reproducing the portfolio rows of Table 7 from a seed.",
        "Table: your numbers next to the paper's for each k, with your hardware stated.",
        "Figure and paragraph comparing ADMM and IPM iteration counts and warm-start benefits."
      ],
      "acceptance": [
        "Warm-start iteration reduction for OSQP is between 2x and 5x for every k (the paper reports roughly 2.9–3.7x); time reduction is above 3x (paper: roughly 5.8–7x).",
        "Warm-started OSQP iteration counts are roughly constant across k (paper: about 25–26).",
        "IPM iteration counts vary by less than 30% across k and the naive warm start reduces them by less than 30% (report the actual numbers and explain either way).",
        "All OSQP solutions satisfy the constraints to the stated tolerance, verified independently."
      ],
      "extensions": [
        "Add the solution-polishing step and measure its cost and accuracy gain.",
        "Replace the IPM's naive warm start with a shifted interior point (Yildirim & Wright 2002) and report whether it helps."
      ]
    }
  ],
  "problems": [
    {
      "id": "cvx-algorithms-x1",
      "title": "Gradient descent zig-zag on a badly scaled quadratic",
      "points": 9,
      "difficulty": 1,
      "source": {
        "label": "B&V exercise 9.6 (adapted)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      },
      "stem": "<p>Let $f(x)=\\tfrac12(x_1^2+\\gamma x_2^2)$ with $\\gamma\\ge1$, minimised by gradient descent with exact line search from $x^{(0)}=(\\gamma,1)$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Show that the iterates are $x^{(k)}=\\left(\\frac{\\gamma-1}{\\gamma+1}\\right)^k\\big(\\gamma,\\ (-1)^k\\big)$ and hence $f(x^{(k)})=\\left(\\frac{\\gamma-1}{\\gamma+1}\\right)^{2k}f(x^{(0)})$.",
          "hints": [
            "For a quadratic with Hessian $H$, the exact step along $-g$ is $t=g^\\top g/g^\\top Hg$.",
            "Do one step from a point of the form $c(\\gamma,\\pm1)$ and use induction."
          ],
          "solution": "<p>Suppose $x=c(\\gamma,s)$ with $s=\\pm1$. Then $g=\\nabla f(x)=(x_1,\\gamma x_2)=c\\gamma(1,s)$, $g^\\top g=2c^2\\gamma^2$, $g^\\top Hg=c^2\\gamma^2(1+\\gamma)$, so $t=2/(1+\\gamma)$. The new point is</p>$$x^+=c\\Big(\\gamma-\\tfrac{2\\gamma}{1+\\gamma},\\ s-\\tfrac{2\\gamma s}{1+\\gamma}\\Big)=c\\,\\frac{\\gamma-1}{\\gamma+1}\\,(\\gamma,\\,-s).$$<p>Starting from $c=1$, $s=1$, induction gives $x^{(k)}=\\big(\\frac{\\gamma-1}{\\gamma+1}\\big)^k(\\gamma,(-1)^k)$. Since $f$ is quadratic (homogeneous of degree 2) and $f(\\gamma,\\pm1)$ is the same, $f(x^{(k)})=\\big(\\frac{\\gamma-1}{\\gamma+1}\\big)^{2k}f(x^{(0)})$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Exact step $t=2/(1+\\gamma)$"
            },
            {
              "pts": 1,
              "item": "One-step map $c(\\gamma,s)\\mapsto c\\frac{\\gamma-1}{\\gamma+1}(\\gamma,-s)$"
            },
            {
              "pts": 1,
              "item": "Induction and the rate for $f$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "How many iterations are needed to reduce $f$ by a factor $10^6$ for $\\gamma=10$ and $\\gamma=100$? Compare with the general bound $f(x^{(k)})-p^\\star\\le(1-m/M)^k(f(x^{(0)})-p^\\star)$.",
          "hints": [
            "Solve $\\big(\\frac{\\gamma-1}{\\gamma+1}\\big)^{2k}\\le10^{-6}$."
          ],
          "solution": "<p>Need $k\\ge\\frac{6\\ln10}{2\\ln\\frac{\\gamma+1}{\\gamma-1}}$. For $\\gamma=10$: $\\ln(11/9)=0.2007$, $k\\ge13.82/0.401=34.4$, so $35$ iterations. For $\\gamma=100$: $\\ln(101/99)=0.0200$, $k\\ge345.4$, so $346$ iterations. The general bound with $m=1$, $M=\\gamma$ gives $k\\ge6\\ln10/(-\\ln(1-1/\\gamma))$: $132$ for $\\gamma=10$, $1375$ for $\\gamma=100$. Both scale linearly with the condition number $\\kappa=\\gamma$ ($\\ln\\frac{\\gamma+1}{\\gamma-1}\\approx2/\\gamma$, so the actual count is $\\approx\\frac{3\\ln10}{2}\\,\\kappa\\approx3.45\\kappa$); the bound is about 4 times pessimistic here, but the scaling is right.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Iteration formula"
            },
            {
              "pts": 1,
              "item": "35 and 346"
            },
            {
              "pts": 1,
              "item": "Bound counts (132, 1375) and the linear-in-$\\kappa$ scaling"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Interpret for a portfolio problem: $x_1,x_2$ are positions (in dollars) in two uncorrelated stocks with daily vols 1% and 10%, and $f$ is the variance part of the objective. What is $\\gamma$, and what one-line change makes gradient descent converge in one step? What does this say about first-order solvers on unscaled data?",
          "hints": [
            "Change variables to risk units: $\\tilde x_i=\\sigma_ix_i$."
          ],
          "solution": "<p>Curvatures are $\\sigma_1^2$ and $\\sigma_2^2$, so $\\gamma=(0.10/0.01)^2=100$: about 346 exact-line-search steps for $10^{-6}$. Rescaling to risk units $\\tilde x_i=\\sigma_ix_i$ (equivalently, steepest descent in the norm $\\|x\\|_P$ with $P=\\operatorname{diag}(\\sigma_i^2)$, a diagonal preconditioner) gives $f=\\tfrac12\\|\\tilde x\\|^2$, condition number 1, and one step reaches the optimum. First-order methods (gradient, ADMM, OSQP) are not affine invariant: their speed depends on the coordinates, so solvers equilibrate (rescale rows and columns) before iterating, and you should state portfolio problems in risk-scaled units. Newton's method, being affine invariant, would not care.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\gamma=100$ from the vol ratio squared"
            },
            {
              "pts": 1,
              "item": "Diagonal rescaling / preconditioning gives one-step convergence"
            },
            {
              "pts": 1,
              "item": "First-order methods are coordinate dependent (equilibration), Newton is affine invariant"
            }
          ]
        }
      ],
      "takeaway": "Gradient descent on a quadratic contracts by $\\big(\\frac{\\kappa-1}{\\kappa+1}\\big)^2$ per exact step, so iteration counts grow linearly in the condition number; diagonal rescaling into risk units is the cheapest fix."
    },
    {
      "id": "cvx-algorithms-x2",
      "title": "Damped Newton on a self-concordant barrier",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "B&V §9.5–9.6 (Newton decrement, self-concordance)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Consider $f(x)=4x-\\log x-\\log(1-x)$ on $\\operatorname{dom}f=(0,1)$: the centering objective of a barrier method for $\\min 4x$ s.t. $0\\le x\\le1$ at $t=4$. Start at $x^{(0)}=1/2$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 2,
          "prompt": "Show that $f$ is self-concordant, and find the minimiser $x^\\star$ and $p^\\star$.",
          "hints": [
            "$-\\log x$ satisfies $|f'''|=2f''^{3/2}$; self-concordance is preserved by affine composition and sums, and adding a linear term changes neither $f''$ nor $f'''$.",
            "$f'(x)=0$ reduces to $4x^2-6x+1=0$."
          ],
          "solution": "<p>$g(x)=-\\log x$ has $g''=1/x^2$, $g'''=-2/x^3$, so $|g'''|=2g''^{3/2}$: self-concordant. $-\\log(1-x)$ is $g$ composed with the affine map $1-x$, hence self-concordant; their sum is self-concordant; the linear term $4x$ changes neither $f''$ nor $f'''$.</p><p>$f'(x)=4-\\frac1x+\\frac1{1-x}=0\\iff4x(1-x)-(1-x)+x=0\\iff4x^2-6x+1=0$, root in $(0,1/2)$: $x^\\star=\\frac{6-\\sqrt{20}}{8}=\\frac{3-\\sqrt5}{4}\\approx0.19098$. $p^\\star=f(x^\\star)\\approx2.6314$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Self-concordance via $-\\log$, affine composition, sums, linear term"
            },
            {
              "pts": 1,
              "item": "$x^\\star=(3-\\sqrt5)/4$ and $p^\\star\\approx2.631$"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "At $x^{(0)}=1/2$ compute the Newton step and the Newton decrement $\\lambda$. Show that the pure Newton step leaves the domain, while the damped step $x^+=x+\\Delta x_{nt}/(1+\\lambda)$ is feasible, and compute it. Why is the damped step guaranteed feasible for any self-concordant $f$?",
          "hints": [
            "$f'(1/2)=4$, $f''(1/2)=8$.",
            "The open Dikin ellipsoid $\\{y:\\ (y-x)^\\top\\nabla^2f(x)(y-x)<1\\}$ lies in the domain of a self-concordant function."
          ],
          "solution": "<p>$f'(1/2)=4$, $f''(1/2)=4+4=8$. Newton step $\\Delta x_{nt}=-4/8=-1/2$; decrement $\\lambda=\\sqrt{f'^2/f''}=\\sqrt{16/8}=\\sqrt2\\approx1.414$. The pure step lands at $x=0$, on the boundary of the domain where $f=+\\infty$: it fails. The damped step: $x^+=\\tfrac12-\\frac{1/2}{1+\\sqrt2}=\\tfrac12-\\tfrac12(\\sqrt2-1)=1-\\tfrac{\\sqrt2}2\\approx0.2929$, inside $(0,1)$.</p><p>Reason: the Hessian-norm length of the damped step is $\\|\\Delta x_{nt}\\|_x/(1+\\lambda)=\\lambda/(1+\\lambda)<1$, and for a self-concordant function the open unit Dikin ellipsoid around any $x\\in\\operatorname{dom}f$ is contained in $\\operatorname{dom}f$. So the step $1/(1+\\lambda)$ is always feasible, and it also guarantees a decrease of at least $\\lambda-\\log(1+\\lambda)$ ($\\approx0.533$ here; the actual decrease is $0.640$).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\Delta x_{nt}=-1/2$, $\\lambda=\\sqrt2$"
            },
            {
              "pts": 1,
              "item": "Pure step hits the boundary; damped step $x^+=1-\\sqrt2/2\\approx0.293$"
            },
            {
              "pts": 1,
              "item": "Dikin ellipsoid argument with $\\lambda/(1+\\lambda)<1$"
            },
            {
              "pts": 1,
              "item": "Guaranteed decrease $\\lambda-\\log(1+\\lambda)$ (or equivalent statement)"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Compare $\\lambda^2/2$ with the true gap $f(x^{(0)})-p^\\star$. Then show that $\\lambda$ does not change if you reparametrise $x=2y$ (or any affine change of variable), and explain why that matters for stopping rules.",
          "hints": [
            "$f(1/2)=2+2\\log2$."
          ],
          "solution": "<p>$f(1/2)=2-2\\log(1/2)=2+2\\log2\\approx3.3863$, so the true gap is $3.3863-2.6314=0.7549$, while $\\lambda^2/2=1$. The quadratic-model estimate is off by about 30% this far from the optimum. It becomes accurate in the quadratic phase; for self-concordant $f$ there is a guaranteed bound $f(x)-p^\\star\\le\\lambda^2$ once $\\lambda\\le0.68$.</p><p>If $\\tilde f(y)=f(Ay+b)$ with $A$ nonsingular, then $\\nabla\\tilde f=A^\\top\\nabla f$ and $\\nabla^2\\tilde f=A^\\top\\nabla^2fA$, so $\\tilde\\lambda^2=\\nabla f^\\top A(A^\\top\\nabla^2fA)^{-1}A^\\top\\nabla f=\\lambda^2$. With $x=2y$: $\\tilde f'=2f'$, $\\tilde f''=4f''$, $\\tilde\\lambda^2=4f'^2/(4f'')=\\lambda^2$. Hence a stopping rule $\\lambda^2/2\\le\\epsilon$ means the same thing whatever units the variables are in (shares, dollars, weights), unlike $\\|\\nabla f\\|\\le\\epsilon$, which depends on scaling.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "True gap $0.755$ vs estimate $1$"
            },
            {
              "pts": 1,
              "item": "Proof of affine invariance of $\\lambda$"
            },
            {
              "pts": 1,
              "item": "Consequence: unit-free stopping criterion vs gradient norm"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "With backtracking parameters $\\alpha=0.1$, $\\beta=0.8$, B&V's self-concordant bound on the number of Newton steps is $\\frac{f(x^{(0)})-p^\\star}{\\gamma}+\\log_2\\log_2(1/\\epsilon)$ with $\\gamma=\\frac{\\alpha\\beta(1-2\\alpha)^2}{20-8\\alpha}$. Evaluate it for $\\epsilon=10^{-10}$, and compare with what actually happens (the damped iteration from (b) reaches $\\lambda<0.04$ after two steps). What is the bound good for, if not prediction?",
          "hints": [
            "$\\gamma=0.08\\cdot0.64/19.2$."
          ],
          "solution": "<p>$\\gamma=\\frac{0.1\\cdot0.8\\cdot0.8^2}{19.2}=0.002667$. Bound: $0.7549/0.002667+\\log_2\\log_2(10^{10})\\approx283.1+5.05\\approx288$ steps. In practice: damped steps give $x=0.2929$ ($\\lambda=0.54$), then $0.1979$ ($\\lambda=0.037$), after which pure Newton converges quadratically; the gap is below $10^{-12}$ after 4 to 5 steps (backtracking Newton also takes 5). The bound is pessimistic by a factor of about 60. Its value is qualitative and structural: it contains no unknown constants (no $m$, $M$, Lipschitz constant), it is affine invariant, and it depends on the start only through $f(x^{(0)})-p^\\star$. That is what makes the polynomial complexity proof of the barrier method possible, while practical step counts come from experiments.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\gamma\\approx0.00267$ and bound $\\approx288$"
            },
            {
              "pts": 1,
              "item": "Actual count about 5 steps"
            },
            {
              "pts": 1,
              "item": "Role of the bound: constant-free, affine invariant, basis of complexity analysis"
            }
          ]
        }
      ],
      "takeaway": "For self-concordant functions, the step $1/(1+\\lambda)$ is always feasible and always decreases $f$, and $\\lambda$ is a unit-free progress measure. The resulting iteration bounds are about two orders of magnitude pessimistic but free of unknown constants."
    },
    {
      "id": "cvx-algorithms-x3",
      "title": "Minimum variance by KKT, then one barrier Newton step",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "B&V §10.1–10.2 (equality-constrained Newton, KKT systems)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Three uncorrelated assets with annual variances $\\Sigma=\\operatorname{diag}(0.04,\\ 0.09,\\ 0.01)$ (vols 20%, 30%, 10%). Budget constraint $\\mathbf 1^\\top w=1$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Solve $\\min_w\\ w^\\top\\Sigma w$ s.t. $\\mathbf 1^\\top w=1$ through its KKT system. Give $w^\\star$, the multiplier $\\nu^\\star$ and the minimum variance, and show that $\\nu^\\star=-\\,dp^\\star(b)/db$ at $b=1$, where $b$ is the budget.",
          "hints": [
            "KKT: $2\\Sigma w+\\nu\\mathbf 1=0$, $\\mathbf 1^\\top w=1$.",
            "For budget $b$, $p^\\star(b)=b^2/(\\mathbf 1^\\top\\Sigma^{-1}\\mathbf 1)$."
          ],
          "solution": "<p>KKT system $\\begin{pmatrix}2\\Sigma&\\mathbf 1\\\\\\mathbf 1^\\top&0\\end{pmatrix}\\begin{pmatrix}w\\\\\\nu\\end{pmatrix}=\\begin{pmatrix}0\\\\1\\end{pmatrix}$. From the first block $w=-\\frac\\nu2\\Sigma^{-1}\\mathbf 1$; the budget gives $\\nu^\\star=-2/(\\mathbf 1^\\top\\Sigma^{-1}\\mathbf 1)$. Here $\\Sigma^{-1}\\mathbf 1=(25,\\ 11.11,\\ 100)$, sum $136.11$:</p>$$w^\\star=(0.1837,\\ 0.0816,\\ 0.7347),\\qquad \\sigma^2_{mv}=1/136.11=0.007347\\ (\\text{vol }8.57\\%),\\qquad\\nu^\\star=-0.014694=-2\\sigma^2_{mv}.$$<p>With budget $b$, $w=b\\,w^\\star$ and $p^\\star(b)=b^2\\sigma^2_{mv}$, so $dp^\\star/db=2b\\sigma^2_{mv}=0.014694$ at $b=1$, which equals $-\\nu^\\star$: the multiplier is the marginal variance cost of one more unit of capital.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "KKT system and its solution in closed form"
            },
            {
              "pts": 1,
              "item": "Numbers: $w^\\star$, $\\sigma^2_{mv}=0.00735$, $\\nu^\\star=-0.0147$"
            },
            {
              "pts": 1,
              "item": "Sensitivity $dp^\\star/db=-\\nu^\\star$"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "To impose long-only, a barrier method centres $\\phi(w)=w^\\top\\Sigma w-\\frac1t\\sum_i\\log w_i$ subject to $\\mathbf 1^\\top w=1$. With $t=100$ and $w^{(0)}=(1/3,1/3,1/3)$, compute the equality-constrained Newton step $\\Delta w$ and the Newton decrement. Exploit the structure: what is the cost of the step for $n$ assets with diagonal $\\Sigma$?",
          "hints": [
            "$g_i=2\\Sigma_{ii}w_i-1/(tw_i)$, $H=\\operatorname{diag}(2\\Sigma_{ii}+1/(tw_i^2))$. Solve $\\begin{pmatrix}H&\\mathbf 1\\\\\\mathbf 1^\\top&0\\end{pmatrix}\\begin{pmatrix}\\Delta w\\\\\\nu\\end{pmatrix}=\\begin{pmatrix}-g\\\\0\\end{pmatrix}$.",
            "$\\Delta w_i=-(g_i+\\nu)/H_{ii}$ with $\\nu=-\\big(\\sum_ig_i/H_{ii}\\big)/\\big(\\sum_i1/H_{ii}\\big)$."
          ],
          "solution": "<p>At $w_i=1/3$: $1/(tw_i)=0.03$, $1/(tw_i^2)=0.09$. So</p>$$g=(0.02667-0.03,\\ 0.06-0.03,\\ 0.00667-0.03)=(-0.00333,\\ 0.03,\\ -0.02333),\\qquad H=\\operatorname{diag}(0.17,\\ 0.27,\\ 0.11).$$<p>Block elimination: $\\Delta w=-H^{-1}(g+\\nu\\mathbf 1)$ and $\\mathbf 1^\\top\\Delta w=0$ give $\\nu=-\\frac{\\sum g_i/H_{ii}}{\\sum1/H_{ii}}=-\\frac{-0.01961+0.11111-0.21212}{5.882+3.704+9.091}=\\frac{0.12062}{18.677}=0.006458$. Then</p>$$\\Delta w=-\\big((-0.00333+0.00646)/0.17,\\ (0.03+0.00646)/0.27,\\ (-0.02333+0.00646)/0.11\\big)=(-0.0184,\\ -0.1350,\\ 0.1534),$$<p>which sums to zero. Newton decrement $\\lambda^2=\\Delta w^\\top H\\Delta w=0.00757$, so $\\lambda^2/2\\approx0.0038$ estimates $\\phi(w^{(0)})-\\phi^\\star$. The new point $(0.315,0.198,0.487)$ is already close to the centre $(0.295,0.209,0.496)$. Cost: with diagonal $H$ the KKT solve is $O(n)$ (one Schur complement scalar), versus $O(n^3)$ for a dense factorisation.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Gradient and Hessian at $w^{(0)}$"
            },
            {
              "pts": 2,
              "item": "Block elimination for $\\nu$ and $\\Delta w=(-0.018,-0.135,0.153)$"
            },
            {
              "pts": 1,
              "item": "Decrement $\\lambda^2\\approx0.0076$ and its meaning"
            },
            {
              "pts": 1,
              "item": "$O(n)$ cost via Schur complement"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Explain why Newton's method solves (a) in one step from any feasible start, but needs several steps for (b). Then critique: a colleague computes the step in (b) by eliminating the budget ($w=w_0+Fz$ with $F$ a basis of $\\mathbf 1^\\perp$) and reports the same $\\Delta w$ but at $O(n^3)$ cost. What did they lose?",
          "hints": [
            "Newton minimises the local quadratic model exactly. When is that model exact?"
          ],
          "solution": "<p>Newton's step minimises the second-order model subject to the equality constraint. In (a) the objective is quadratic, the model is exact, and one full step from any feasible point gives $w^\\star$ (from an infeasible start, one step of infeasible-start Newton also suffices). In (b) the barrier term $-\\frac1t\\sum\\log w_i$ is not quadratic, the Hessian changes with $w$, and Newton needs a few damped/quadratically convergent steps.</p><p>Elimination gives the same step (it is the same Newton method in different coordinates; Newton is affine invariant), but $F^\\top HF$ is a dense $(n-1)\\times(n-1)$ matrix even though $H$ is diagonal: the structure is destroyed, so the solve costs $O(n^3)$ instead of $O(n)$. For a factor model $H=D+$ low rank, the KKT/block-elimination route keeps $O(nk^2)$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Quadratic: model exact, one step; barrier: non-quadratic, several steps"
            },
            {
              "pts": 1,
              "item": "Elimination gives the same step (affine invariance)"
            },
            {
              "pts": 1,
              "item": "But destroys diagonal/sparse structure: $O(n^3)$ vs $O(n)$"
            }
          ]
        }
      ],
      "takeaway": "Equality-constrained Newton is one structured linear solve. The multiplier on the budget is the marginal variance of capital, and keeping the KKT form, rather than eliminating, is what preserves diagonal or factor structure."
    },
    {
      "id": "cvx-algorithms-x4",
      "title": "The central path of the pick-the-best-asset LP",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "B&V §11.2–11.3 (central path, dual points, barrier method)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Allocate a unit budget between two assets with costs $c=(1,3)$ (think of $c$ as negative expected returns, shifted to be positive): $\\min c^\\top x$ s.t. $x\\ge0$, $x_1+x_2=1$. Clearly $x^\\star=(1,0)$, $p^\\star=1$. The barrier method centres $tc^\\top x-\\log x_1-\\log x_2$ subject to $x_1+x_2=1$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that the central path is $x_i^\\star(t)=1/(tc_i+\\nu)$, where $\\nu$ solves a quadratic. Derive the dual feasible point $\\lambda_i=1/(tx_i^\\star)$ and show that the duality gap is exactly $m/t=2/t$.",
          "hints": [
            "Optimality of the centering problem: $tc_i-1/x_i+\\nu=0$.",
            "Dual of the LP: $\\max\\ -\\mu$ s.t. $\\lambda=c+\\mu\\mathbf 1\\ge0$. Take $\\mu=\\nu/t$."
          ],
          "solution": "<p>Lagrange condition: $tc_i-1/x_i+\\nu=0$, so $x_i=1/(tc_i+\\nu)$ with $tc_i+\\nu>0$. The budget gives $\\frac1{t+\\nu}+\\frac1{3t+\\nu}=1$, i.e. $(3t+\\nu)+(t+\\nu)=(t+\\nu)(3t+\\nu)$, or</p>$$\\nu^2+(4t-2)\\nu+3t^2-4t=0,$$<p>taking the root with $t+\\nu>0$. Dual: the Lagrangian $c^\\top x-\\lambda^\\top x+\\mu(\\mathbf 1^\\top x-1)$ gives $g(\\lambda,\\mu)=-\\mu$ if $c-\\lambda+\\mu\\mathbf 1=0$. Set $\\lambda_i=1/(tx_i)=c_i+\\nu/t>0$ and $\\mu=\\nu/t$: dual feasible. Gap: $c^\\top x-g=c^\\top x+\\mu=\\sum_ix_i(c_i+\\mu)=\\sum_ix_i\\lambda_i=\\sum_i\\frac1t=\\frac2t$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Centering optimality and $x_i=1/(tc_i+\\nu)$"
            },
            {
              "pts": 1,
              "item": "Quadratic for $\\nu$"
            },
            {
              "pts": 1,
              "item": "Dual feasible point from $\\lambda_i=1/(tx_i)$"
            },
            {
              "pts": 1,
              "item": "Gap $=\\sum x_i\\lambda_i=2/t$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Compute $x^\\star(t)$, $c^\\top x^\\star(t)$, the certified gap and the true gap for $t=2$.",
          "hints": [
            "At $t=2$ the quadratic is $\\nu^2+6\\nu+4=0$."
          ],
          "solution": "<p>$\\nu=-3+\\sqrt5\\approx-0.7639$ (the other root makes $t+\\nu<0$). Then $x_1=1/(2-0.7639)=1/1.2361=0.8090$, $x_2=1/(6-0.7639)=1/5.2361=0.1910$ (exactly $x_1=(1+\\sqrt5)/4$, $x_2=(3-\\sqrt5)/4$). $c^\\top x=0.809+0.573=1.382$. Certified gap $2/t=1$ (dual value $-\\mu=-\\nu/t=0.382$); true gap $1.382-1=0.382$. Dual multipliers $\\lambda=(0.618,\\ 2.618)$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\nu=\\sqrt5-3$"
            },
            {
              "pts": 1,
              "item": "$x^\\star(2)=(0.809,0.191)$ and $c^\\top x=1.382$"
            },
            {
              "pts": 1,
              "item": "Certified gap 1 vs true gap 0.382"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "With $t^{(0)}=2$, $\\mu=10$ and target gap $\\epsilon=10^{-6}$, how many centering steps (outer iterations) does the barrier method need? Explain the trade-off in choosing $\\mu$.",
          "hints": [
            "After $k$ outer iterations the gap is $m/(\\mu^kt^{(0)})$."
          ],
          "solution": "<p>Stop when $m/t\\le\\epsilon$, with $t=\\mu^kt^{(0)}$: $k=\\lceil\\log(m/(t^{(0)}\\epsilon))/\\log\\mu\\rceil=\\lceil\\log_{10}(2/(2\\cdot10^{-6}))\\rceil=6$. Large $\\mu$ means few outer iterations but each centering starts far from the new centre and needs more Newton steps; small $\\mu$ means cheap centerings but many of them. Total Newton steps are nearly flat over a wide range ($\\mu\\approx10$ to $100$ in B&V's experiments); theory prefers $\\mu=1+1/\\sqrt m$ for the $O(\\sqrt m)$ bound, practice uses much larger $\\mu$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$6$ outer iterations from the formula"
            },
            {
              "pts": 1,
              "item": "Trade-off between outer iterations and Newton steps per centering"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Interpret and critique: the central path never puts zero weight on asset 2 for finite $t$. What does $x_2^\\star(t)$ behave like for large $t$, and why is it a mistake to read off a \"portfolio\" from a loosely solved interior-point iterate?",
          "hints": [
            "For large $t$, $\\nu\\approx-t$ and $x_2\\approx1/(2t)$."
          ],
          "solution": "<p>For large $t$, $x_1\\to1$ so $t+\\nu\\to1$, i.e. $\\nu\\approx1-t$, and $x_2=1/(3t+\\nu)\\approx1/(2t)$: the weight on the dominated asset decays only like $1/t$ ($t=10$: $x_2=0.0475$). The barrier keeps every coordinate strictly positive: interior-point iterates are dense until $t$ is huge. If a back-test uses a solver at a loose tolerance (gap $10^{-3}$), it trades many tiny positions that the exact optimum does not hold. This adds costs and noise. Fixes: tighter tolerances, a crossover/polishing step to the active set (as OSQP's polishing or simplex crossover do), or thresholding with re-solve on the support.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$x_2\\approx1/(2t)$, decays like $1/t$"
            },
            {
              "pts": 1,
              "item": "Loose IPM solutions are dense; need polishing/crossover/tight tolerance"
            }
          ]
        }
      ],
      "takeaway": "On the central path every dual multiplier is $\\lambda_i=1/(tx_i)$ and the gap is exactly $m/t$. The same barrier that gives this certificate keeps all weights strictly positive, so loosely solved iterates are dense."
    },
    {
      "id": "cvx-algorithms-x5",
      "title": "Backtracking line search: how small can the step get?",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "B&V exercise 9.5 (adapted)",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "adapted from"
      },
      "stem": "<p>$f$ is strongly convex with $mI\\preceq\\nabla^2f(x)\\preceq MI$. Gradient descent uses backtracking: start at $t=1$ and replace $t\\leftarrow\\beta t$ until $f(x-t\\nabla f(x))\\le f(x)-\\alpha t\\|\\nabla f(x)\\|_2^2$, with $0<\\alpha<1/2$, $0<\\beta<1$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Show that the exit condition holds for all $0<t\\le1/M$, so backtracking ends with $t\\ge\\min(1,\\beta/M)$. Deduce $f(x^+)-p^\\star\\le c\\,(f(x)-p^\\star)$ with $c=1-\\min(2m\\alpha,\\ 2\\beta\\alpha m/M)$.",
          "hints": [
            "Use $f(x-tg)\\le f(x)-t\\|g\\|^2+\\frac{Mt^2}2\\|g\\|^2$ and $t\\le1/M$.",
            "Strong convexity gives $\\|\\nabla f(x)\\|^2\\ge2m(f(x)-p^\\star)$."
          ],
          "solution": "<p>With $g=\\nabla f(x)$, the upper quadratic bound gives $f(x-tg)\\le f(x)-t(1-\\tfrac{Mt}2)\\|g\\|^2$. For $t\\le1/M$, $1-Mt/2\\ge1/2>\\alpha$, so $f(x-tg)\\le f(x)-\\alpha t\\|g\\|^2$: the exit condition holds. Backtracking therefore stops either at $t=1$ or at the first $\\beta^k\\le1/M$, which is $\\ge\\beta/M$; so $t\\ge\\min(1,\\beta/M)$ and</p>$$f(x^+)\\le f(x)-\\alpha\\min(1,\\beta/M)\\|g\\|^2.$$<p>Subtract $p^\\star$ and use $\\|g\\|^2\\ge2m(f(x)-p^\\star)$:</p>$$f(x^+)-p^\\star\\le\\big(1-\\min(2m\\alpha,\\ 2\\beta\\alpha m/M)\\big)(f(x)-p^\\star).$$",
          "rubric": [
            {
              "pts": 1,
              "item": "Quadratic upper bound and exit for $t\\le1/M$"
            },
            {
              "pts": 1,
              "item": "Lower bound $t\\ge\\min(1,\\beta/M)$"
            },
            {
              "pts": 1,
              "item": "Uses the PL/strong convexity inequality to get the rate $c$"
            }
          ]
        },
        {
          "label": "b",
          "points": 2,
          "prompt": "For $m=1$, $M=100$, $\\alpha=0.3$, $\\beta=0.5$, compute $c$ and the number of iterations guaranteed to reduce $f-p^\\star$ by $10^6$. Compare with the exact-line-search bound $c=1-m/M$.",
          "hints": [
            "$\\min(0.6,\\ 0.003)$."
          ],
          "solution": "<p>$c=1-\\min(0.6,\\ 2\\cdot0.5\\cdot0.3/100)=1-0.003=0.997$. Iterations: $k\\ge\\ln10^6/(-\\ln0.997)=13.82/0.0030045=4598.3$, so $4599$. Exact line search: $c=0.99$, $k\\ge13.82/0.01005=1374.6$, so $1375$. The backtracking bound is $1/(2\\alpha\\beta)=3.3$ times worse, purely through the constants $\\alpha,\\beta$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$c=0.997$"
            },
            {
              "pts": 1,
              "item": "$4599$ vs $1375$ iterations"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Take $f(x)=\\tfrac12(x_1^2+100x_2^2)$ at $x=(1,1)$ with the same $\\alpha,\\beta$. For a quadratic, show that the Armijo condition holds iff $t\\le2(1-\\alpha)\\frac{g^\\top g}{g^\\top Hg}$, and find how many halvings occur, the accepted $t$ and $x^+$.",
          "hints": [
            "$f(x-tg)=f(x)-t\\,g^\\top g+\\tfrac{t^2}2g^\\top Hg$ exactly.",
            "$g=(1,100)$, $g^\\top g=10001$, $g^\\top Hg=1000001$."
          ],
          "solution": "<p>For a quadratic, $f(x-tg)=f(x)-tg^\\top g+\\tfrac{t^2}2g^\\top Hg$, so the condition $\\le f(x)-\\alpha tg^\\top g$ is $\\tfrac t2g^\\top Hg\\le(1-\\alpha)g^\\top g$, i.e. $t\\le2(1-\\alpha)\\frac{g^\\top g}{g^\\top Hg}$. Here $g=(1,100)$, threshold $=1.4\\cdot10001/1000001=0.014001$. Halvings: $0.5^6=0.0156>0.0140$, $0.5^7=0.0078125\\le0.0140$, so 7 halvings, $t=0.0078125$, and</p>$$x^+=(1-0.0078,\\ 1-0.78125)=(0.9922,\\ 0.21875),$$<p>with $f$ falling from $50.5$ to $2.885$. (The exact step would be $g^\\top g/g^\\top Hg=0.0100$.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Exact Armijo threshold for a quadratic"
            },
            {
              "pts": 1,
              "item": "Threshold $0.0140$"
            },
            {
              "pts": 1,
              "item": "7 halvings, $t=1/128$, $x^+=(0.992,0.219)$"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Explain why $\\alpha$ must be below $1/2$ (hint: what happens to Newton's method near the optimum if $\\alpha>1/2$?), and why practitioners rarely use exact line search despite its better constant.",
          "hints": [
            "On a quadratic, is the exact minimiser along the ray accepted when $\\alpha>1/2$?"
          ],
          "solution": "<p>On a quadratic the exact minimiser along the direction is $t^\\star=g^\\top g/g^\\top Hg$. From (c), Armijo accepts $t$ iff $t\\le2(1-\\alpha)t^\\star$, so $t^\\star$ is accepted iff $2(1-\\alpha)\\ge1$, i.e. $\\alpha\\le1/2$. Near the optimum Newton's method sees an almost quadratic function and its natural step $t=1$ is (nearly) the exact minimiser; with $\\alpha>1/2$ backtracking would reject it and destroy quadratic convergence. Exact line search costs many function evaluations per iteration and improves the constant only by a modest factor (part (b)); backtracking with $\\alpha\\in[0.01,0.3]$, $\\beta\\in[0.1,0.8]$ gets most of the benefit for one or two evaluations.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Exact step accepted iff $\\alpha\\le1/2$, so unit Newton steps are kept and quadratic convergence survives"
            },
            {
              "pts": 1,
              "item": "Cost/benefit argument against exact line search"
            }
          ]
        }
      ],
      "takeaway": "Backtracking always accepts steps up to $1/M$, which gives a linear rate with constant $1-2\\alpha\\beta m/M$; keep $\\alpha<1/2$ so that exact or Newton unit steps are never rejected."
    },
    {
      "id": "cvx-algorithms-x6",
      "title": "One constraint, two barriers: degree and the duality-gap certificate",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "B&V §11.6 (generalized logarithms) and exercise 11.5",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Maximise expected active return under a tracking-error budget:</p>$$p^\\star=\\max_w\\ \\alpha^\\top w\\quad\\text{s.t.}\\quad w^\\top\\Sigma w\\le\\sigma^2,$$<p>with $\\Sigma\\succ0$. Let $s=\\sqrt{\\alpha^\\top\\Sigma^{-1}\\alpha}$ (the best attainable information ratio). Numbers for (c): $\\Sigma=\\operatorname{diag}(0.04,0.01)$, $\\alpha=(0.02,0.01)$, $\\sigma=0.05$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Find $p^\\star$ and $w^\\star$. Then, using the scalar barrier $-\\log(\\sigma^2-w^\\top\\Sigma w)$, show that the central path ($\\min -t\\alpha^\\top w-\\log(\\sigma^2-w^\\top\\Sigma w)$) is $w(t)=\\kappa(t)\\Sigma^{-1}\\alpha$ with $\\kappa(t)=\\dfrac{-1+\\sqrt{1+t^2\\sigma^2s^2}}{ts^2}$.",
          "hints": [
            "Cauchy–Schwarz in the $\\Sigma$ inner product: $\\alpha^\\top w\\le\\|\\Sigma^{-1/2}\\alpha\\|\\,\\|\\Sigma^{1/2}w\\|$.",
            "Stationarity: $t\\alpha=2\\Sigma w/(\\sigma^2-w^\\top\\Sigma w)$, so $w\\propto\\Sigma^{-1}\\alpha$; substitute and solve a quadratic in $\\kappa$."
          ],
          "solution": "<p>$\\alpha^\\top w=(\\Sigma^{-1/2}\\alpha)^\\top(\\Sigma^{1/2}w)\\le s\\,\\sqrt{w^\\top\\Sigma w}\\le s\\sigma$, with equality for $w^\\star=\\sigma\\Sigma^{-1}\\alpha/s$. So $p^\\star=\\sigma s$.</p><p>Centering: gradient $-t\\alpha+\\frac{2\\Sigma w}{\\sigma^2-w^\\top\\Sigma w}=0$, so $w=\\kappa\\Sigma^{-1}\\alpha$ with $\\kappa=\\frac t2(\\sigma^2-\\kappa^2s^2)$, i.e. $ts^2\\kappa^2+2\\kappa-t\\sigma^2=0$. The positive root is</p>$$\\kappa(t)=\\frac{-1+\\sqrt{1+t^2\\sigma^2s^2}}{ts^2},$$<p>and $\\kappa(t)\\to\\sigma/s$ as $t\\to\\infty$, recovering $w^\\star$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$p^\\star=\\sigma s$, $w^\\star=\\sigma\\Sigma^{-1}\\alpha/s$"
            },
            {
              "pts": 1,
              "item": "Stationarity shows $w\\propto\\Sigma^{-1}\\alpha$"
            },
            {
              "pts": 1,
              "item": "Quadratic in $\\kappa$ and correct root"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "(i) For the scalar barrier, the dual point $\\lambda=1/(t(\\sigma^2-w^\\top\\Sigma w))$ certifies a gap of $1/t$. Show that the true gap is $p^\\star-\\alpha^\\top w(t)=\\frac{1+D-\\sqrt{1+D^2}}{t}$ with $D=t\\sigma s$, so it is below $1/t$ and tends to $1/t$. (ii) Now write the constraint as a second-order cone constraint $(\\Sigma^{1/2}w,\\ \\sigma)\\in\\mathcal K$ and use the generalized logarithm $\\psi(y,u)=\\log(u^2-\\|y\\|^2)$ (degree $\\theta=2$). Show that the central path is the same, but the conic dual point certifies only $2/t$. Resolve the apparent paradox.",
          "hints": [
            "$\\alpha^\\top w(t)=\\kappa s^2$.",
            "For the cone, $\\lambda=\\frac1t\\nabla\\psi(y,u)=\\frac{2}{t(u^2-\\|y\\|^2)}(-y,u)$ and the gap is $\\lambda^\\top(y,u)$, which equals $\\theta/t$ for any generalized logarithm."
          ],
          "solution": "<p>(i) $\\alpha^\\top w(t)=\\kappa s^2=\\frac{-1+\\sqrt{1+D^2}}{t}$, so the true gap is $\\sigma s-\\alpha^\\top w=\\frac{D+1-\\sqrt{1+D^2}}{t}$. Since $\\sqrt{1+D^2}>D$, this is $<1/t$; since $\\sqrt{1+D^2}-D\\to0$, $t\\cdot\\text{gap}\\to1$. The scalar dual certificate $1/t$ is asymptotically tight.</p><p>(ii) With $u=\\sigma$ fixed, $\\psi(\\Sigma^{1/2}w,\\sigma)=\\log(\\sigma^2-w^\\top\\Sigma w)$: the barrier is literally the same function, so the central path is identical. But the conic dual has a multiplier for both cone components: $\\lambda=(\\lambda_y,\\lambda_u)=\\frac{2}{t(\\sigma^2-\\|y\\|^2)}(-y,\\sigma)$ with $y=\\Sigma^{1/2}w$. Dual feasibility $\\alpha=-\\Sigma^{1/2}\\lambda_y$ holds by the centering condition, and the gap is $\\lambda_y^\\top y+\\lambda_u\\sigma=\\frac{2(\\sigma^2-\\|y\\|^2)}{t(\\sigma^2-\\|y\\|^2)}=\\frac2t$. No paradox: both are valid upper bounds on the same true gap ($<1/t$). The certified gap is a property of the barrier's degree and the dual construction, not of the feasible set. The cone barrier \"spends\" degree on the component $u$, which is a constant here.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "True gap formula $(1+D-\\sqrt{1+D^2})/t$"
            },
            {
              "pts": 1,
              "item": "Shows it is below $1/t$ and tends to $1/t$"
            },
            {
              "pts": 1,
              "item": "Same barrier function, so same central path"
            },
            {
              "pts": 1,
              "item": "Conic dual point and gap $2/t$ from $\\nabla\\psi^\\top y=\\theta$"
            },
            {
              "pts": 1,
              "item": "Resolution: both bounds valid; degree is a barrier property, not a set property"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "With the numbers in the stem, compute $s$, $p^\\star$, $w^\\star$, and $\\alpha^\\top w(t)$ and the true gap at $t=1000$. With $t^{(0)}=1$ and $\\mu=10$, how many outer iterations does each certificate need to guarantee a gap of at most $10^{-4}$?",
          "hints": [
            "$\\Sigma^{-1}\\alpha=(0.5,1)$, $s^2=0.02$."
          ],
          "solution": "<p>$\\Sigma^{-1}\\alpha=(0.5,1)$, $s^2=0.01+0.01=0.02$, $s=0.1414$ (an information ratio of 0.14 per period). $p^\\star=\\sigma s=0.007071$, $w^\\star=\\sigma\\Sigma^{-1}\\alpha/s=(0.1768,0.3536)$. At $t=1000$: $D=1000\\cdot0.05\\cdot0.1414=7.071$, $\\kappa=(-1+\\sqrt{51})/20=0.3071$, $\\alpha^\\top w=\\kappa s^2=0.006141$, true gap $0.000930$, below $1/t=0.001$ (and $(1+7.071-7.141)/1000=0.00093$ checks). Outer iterations: scalar certificate needs $1/t\\le10^{-4}$, $t=10^4$, i.e. $\\lceil\\log_{10}10^4\\rceil=4$; the cone certificate needs $2/t\\le10^{-4}$, $t\\ge2\\cdot10^4$, i.e. $\\lceil4.30\\rceil=5$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$s$, $p^\\star$, $w^\\star$"
            },
            {
              "pts": 1,
              "item": "$\\alpha^\\top w(1000)=0.00614$ and gap $0.00093$"
            },
            {
              "pts": 1,
              "item": "4 vs 5 outer iterations"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Interpret for a solver user: does the factor of 2 matter, and where does barrier degree genuinely drive cost?",
          "hints": [
            "The worst-case bound on Newton steps scales with $\\sqrt{\\sum_i\\theta_i}$."
          ],
          "solution": "<p>A factor of 2 in the certificate costs at most one extra outer iteration ($\\log_\\mu2$) and does not change the true accuracy of the iterate, so it is irrelevant in practice. Degree matters in aggregate: the gap is $\\sum_i\\theta_i/t$ and the worst-case Newton-step bound grows like $\\sqrt{\\sum_i\\theta_i}$. An SDP constraint on $\\mathbf S^p_+$ has $\\theta=p$, an SOC constraint $\\theta=2$, a scalar inequality $\\theta=1$. When modelling, prefer formulations with fewer and smaller cones (e.g. one SOC for tracking error via a factor model rather than many auxiliary cones). Primal-dual solvers use the surrogate gap and stop on actual residuals, so the true gap, not the worst-case certificate, determines when they stop.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Factor 2 = at most one extra outer iteration; true accuracy unchanged"
            },
            {
              "pts": 1,
              "item": "Degree drives the gap $\\sum\\theta_i/t$ and the $\\sqrt{\\sum\\theta_i}$ complexity, with examples ($p$ for SDP, 2 for SOC)"
            }
          ]
        }
      ],
      "takeaway": "The duality gap $\\theta/t$ certified on the central path depends on the barrier and the dual you build from it, not on the feasible set: the same tracking-error constraint certifies $1/t$ as a scalar inequality and $2/t$ as a cone, while the true gap is below both."
    }
  ]
}
);
