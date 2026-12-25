LAB.extend("rlt-lqr", {
  "questions": [
    {
      "id": "rlt-lqr-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Gârleanu and Pedersen get one trading speed for all assets by assuming that trading costs are proportional to risk, $\\Lambda=\\lambda\\Sigma$. Drop that assumption. Take the undiscounted model without signals: positions $x_t\\in\\mathbb R^n$, risk penalty $\\frac12\\gamma x^\\top\\Sigma x$, cost $\\frac12\\Delta x^\\top\\Lambda\\Delta x$, with $\\Sigma,\\Lambda\\succ0$.</p><ol><li>Write the Riccati equation for the curvature $A_{xx}$ of the cost-to-go in the pre-trade position, and the rate matrix $\\Lambda^{-1}A_{xx}$.</li><li>Find a change of variables that turns the problem into $n$ independent scalar problems. Give the trading rate of each and describe the portfolios that are traded at one common speed.</li><li>Two assets with equal volatility, $\\gamma\\Sigma=\\begin{bmatrix}1&\\frac12\\\\\\frac12&1\\end{bmatrix}$, $\\Lambda=2I$. Compute the two rates and the rate matrix. If only asset 2 is away from its aim, do you trade asset 1?</li><li>When do you recover a single speed for every asset?</li></ol>",
      "whyItMatters": "Real costs are close to diagonal and real risk is not. Trading each name at its own speed ignores that a position in one name hedges another.",
      "hints": [
        "Bellman step: minimise $\\frac12\\gamma x^\\top\\Sigma x+\\frac12(x-z)^\\top\\Lambda(x-z)+\\frac12x^\\top A_{xx}x$ over $x$, then differentiate the minimum in $z$.",
        "Let $y=\\Lambda^{1/2}x$. The cost becomes $\\frac12\\|\\Delta y\\|^2$ and only one matrix is left. Diagonalise it.",
        "Each scalar problem has $\\kappa=1$ and $g=g_i$, an eigenvalue of $\\gamma\\Lambda^{-1/2}\\Sigma\\Lambda^{-1/2}$."
      ],
      "keyPoints": [
        "$A_{xx}=\\Lambda-\\Lambda(\\gamma\\Sigma+A_{xx}+\\Lambda)^{-1}\\Lambda$, and the optimal position without signals is $x=(I-\\Lambda^{-1}A_{xx})z$.",
        "With $\\gamma\\Lambda^{-1/2}\\Sigma\\Lambda^{-1/2}=U\\operatorname{diag}(g_i)U^\\top$ the problem splits. The rates solve $\\tau_i^2/(1-\\tau_i)=g_i$, and $\\Lambda^{-1}A_{xx}=\\Lambda^{-1/2}U\\operatorname{diag}(\\tau_i)U^\\top\\Lambda^{1/2}$. The portfolios $v_i=\\Lambda^{-1/2}Ue_i$ satisfy $\\gamma\\Sigma v_i=g_i\\Lambda v_i$: they are ranked by risk per unit of trading cost.",
        "Numbers: $g=0.75$ for the equal-weight direction and $0.25$ for the spread, so $\\tau=0.569$ and $0.390$. The rate matrix has $0.480$ on the diagonal and $0.089$ off it. A gap in asset 2 alone leads to a small trade in asset 1, in the same direction as the trade in asset 2 (a hedge), because the common exposure is closed faster than the spread.",
        "One speed for all assets if and only if all $g_i$ are equal, that is $\\Lambda\\propto\\Sigma$. Under that assumption expensive risk directions are exactly the risky ones."
      ],
      "followUps": [
        "Add a signal vector with a common decay $\\varphi$. What is the aim portfolio in the new coordinates?",
        "In a large equity book, which principal portfolios have the highest risk per unit of cost? What does the result say about how fast to close a market or industry exposure compared with a single-name exposure?"
      ],
      "source": {
        "label": "Gârleanu & Pedersen (2013), Propositions 1–2 and Assumption 1",
        "url": "https://doi.org/10.1111/jofi.12080",
        "relation": "motivated by"
      }
    },
    {
      "id": "rlt-lqr-q2",
      "type": "counterexample",
      "difficulty": 3,
      "prompt": "<p>The infinite-horizon theorem and the gradient domination lemma have four hypotheses: stabilisability, detectability, $R\\succ0$ and $\\mu=\\sigma_{\\min}(\\mathbb E x_0x_0^\\top)\\gt0$. Test each.</p><ol><li>Give a scalar system that is not stabilisable and show what happens to the Riccati equation.</li><li>Take $A=B=R=1$, $Q=0$. Solve the Riccati equation, describe the closed loop with noise, and translate it into a portfolio with a risk model that assigns zero variance to some combination of positions.</li><li>Let $R=0$, $A=1$, $Q=1$ and $B=[1\\ \\ 1]$ (two instruments with the same effect). What survives and what is lost?</li><li>Let $\\mu=0$. Suppose $K$ has finite cost with a stable closed loop and $\\nabla C(K)=0$. Fazel et al. conclude that $K$ is optimal or $\\Sigma_K$ is rank deficient. Show that more is true: $C(K)=C(K^\\star)$ in both cases. Then say precisely what $\\mu\\gt0$ adds.</li></ol>",
      "whyItMatters": "In a trading simulator with flat starts, zero-variance directions and duplicated instruments, all four hypotheses can fail quietly. You should know which failure is harmless.",
      "hints": [
        "For (1) take $B=0$. Look for a nonnegative root.",
        "For (4), a fixed $x_0$ gives a convex problem over the sequences $(x_t,u_t)$, so the first-order (co-state) conditions are sufficient. Try $P_Kx_t$ as co-state.",
        "Show $Ru_t+B^\\top P_Kx_{t+1}=-E_Kx_t$ and $P_Kx_t=Qx_t+A^\\top P_Kx_{t+1}+K^\\top E_Kx_t$."
      ],
      "keyPoints": [
        "(1) $A=2$, $B=0$, $Q=1$: $P=4P+1$ has only the root $-\\frac13$. No PSD solution, and every policy has infinite cost.",
        "(2) $P=P-\\frac{P^2}{P+1}$ gives $P=0$, $K=0$. The closed loop is $x_{t+1}=x_t+w_t$: the position is a random walk with zero measured cost. In a portfolio this is a drift along a combination that the risk model calls riskless. The cost is not wrong; it does not see the direction.",
        "(3) $P=1$ and the state is reset to zero each period. Any $u$ with $u_1+u_2=-x$ is optimal, so the value is unique and the policy is not. In practice small differences between the two instruments produce large offsetting trades.",
        "(4) $\\nabla C(K)=2E_K\\Sigma_K=0$ means $E_Kx_t=0$ along every trajectory that occurs. By the two identities $P_Kx_t$ is a co-state, and convexity in the sequences makes each trajectory optimal for its $x_0$. So $C(K)=C(K^\\star)$.",
        "What $\\mu\\gt0$ adds: optimality from <em>every</em> start, uniqueness of $K^\\star$ as a minimiser of $C$, and a rate. Without it the gradient may be tiny while the gap is not, and the policy is arbitrary in states that never occurred."
      ],
      "followUps": [
        "Take $A=\\operatorname{diag}(0.5,0.9)$, $B=(1,1)^\\top$, $R=1$, $Q=\\begin{bmatrix}1&q\\\\q&1\\end{bmatrix}$ with $q=-\\frac{11}{15}$, and $x_0=(1,0)$. Check that $K=0$ is a stationary point and optimal from this start, but not from $(0,1)$.",
        "Which of the four failures would you detect from a plot of simulated costs, and which not?"
      ],
      "source": {
        "label": "Fazel, Ge, Kakade & Mesbahi (2018), Corollary 4; EE363 lecture 17, slides 3 and 11",
        "url": "https://arxiv.org/abs/1801.05039",
        "relation": "adapted from"
      }
    },
    {
      "id": "rlt-lqr-q3",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A research note on a new execution and rebalancing engine contains these statements. For each, say what is right, what is wrong, and what you would write instead. Use the one-asset model with rate $\\tau^2/(1-\\tau)=g/\\kappa$.</p><ol><li>\"By certainty equivalence we can plug in our estimates of alpha decay, volatility and trading cost and ignore their uncertainty.\"</li><li>\"We currently have $\\kappa/g=20$. To trade ten times faster we raised the risk aversion by a factor of ten.\"</li><li>\"Our signal has a 60-day half-life, so the aim is the Markowitz portfolio for all practical purposes.\"</li><li>\"We stopped the semidefinite solver early at a feasible $P$. Its value was within 1% of the optimum, so the gain computed from it is safe to use.\"</li><li>\"The policy gradient run ended with a gradient of zero. Our episodes start with an empty book, so the policy is optimal.\"</li></ol>",
      "whyItMatters": "Each statement uses a correct theorem outside its hypotheses. This is the usual way in which control theory goes wrong on a trading desk.",
      "hints": [
        "Certainty equivalence concerns the noise $w_t$. Where do estimation errors in $A$, $B$, $Q$, $R$ enter?",
        "For (2), solve $\\tau^2/(1-\\tau)=0.5$.",
        "For (4), a feasible $P$ is a lower bound on the cost. What does it say about its own gain? Which program gives a controller?"
      ],
      "keyPoints": [
        "(1) Certainty equivalence is about additive, zero-mean noise in a <em>known</em> model. Errors in decay, volatility or cost change the gain and create a loss. Plugging in may still be good, because the loss is second order in the estimation error, but this is a different theorem (Mania, Tu and Recht 2019) with its own conditions.",
        "(2) The rate goes from $0.20$ to $0.50$, a factor of $2.5$. For large costs $\\tau\\approx\\sqrt{g/\\kappa}$, so ten times more aversion gives at most about $3.2$ times the speed. It also shrinks the Markowitz position by ten.",
        "(3) It depends on costs. At $\\kappa/g=20$ the aim is $0.956$ of Markowitz, at $380$ it is $0.821$. The relevant comparison is the half-life of the signal against the half-life of the position gap.",
        "(4) Every feasible $P$ satisfies $P\\preceq P^\\star$: a certificate for the cost, not a policy. $P=0$ is feasible and its gain is zero. Check that $A-BK$ is stable and compute the cost of $K$. The gap between that cost and $\\sigma^2\\operatorname{Trace}(P)$ is a valid certificate. Every feasible point of the dual does give a stabilising gain.",
        "(5) With exact gradients the policy is optimal from an empty book. It is unconstrained in states that never occurred, for example after a manual override or a corporate action. With estimated gradients \"zero\" also has a standard error."
      ],
      "followUps": [
        "Write the one-page model card for the engine: which quantities are estimated, which are chosen, and which assumption each formula needs."
      ],
      "source": {
        "label": "AJKS §16.2–16.4 (2022 draft); Gârleanu & Pedersen (2013), Propositions 2–4",
        "url": "https://doi.org/10.1111/jofi.12080",
        "relation": "motivated by"
      }
    },
    {
      "id": "rlt-lqr-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>Take the tracking problem of the lessons: $A=\\operatorname{diag}(1,0.8)$, $B=(1,0)^\\top$, unit noise in both states. Replace the trading cost by a budget: minimise the average of $(x-m)^2$ subject to $\\mathbb E[u^2]\\le b$. Predict first, then solve the dual semidefinite program with the extra linear constraint.</p><ol><li>For which $b$ is the problem feasible? Remember that the position is hit by noise every period.</li><li>What is the shape of the optimal tracking error as a function of $b$, and from which $b$ on is the constraint slack?</li><li>What is the multiplier of the constraint in terms of an unconstrained LQR?</li><li>Does the constrained optimum need randomised trades? What is the rank of $\\Sigma$?</li><li>All noise variances double and $b$ stays the same. Does the gain change?</li></ol>",
      "whyItMatters": "Desks set turnover budgets, while models use turnover penalties. The dual program translates one into the other and gives the price of the budget.",
      "hints": [
        "With $u=-kx$ and small $k$, the position variance is about $1/(2k)$. What is $\\mathbb E[u^2]$?",
        "The objective is linear and the feasible set convex in $(\\Sigma,b)$.",
        "Form the Lagrangian with a multiplier $\\lambda$ on $\\Sigma_{uu}\\le b$ and compare with the LQR cost."
      ],
      "keyPoints": [
        "Feasible for every $b\\gt0$: with a small gain $k$ the squared trade is about $k/2$, while the variance grows like $1/(2k)$. For $b=0$ the position is a random walk and there is no stationary law.",
        "The optimal tracking error is convex and decreasing in $b$. The constraint is slack from $b=1.711$, the squared trade of the cost-free policy, whose tracking error is $2$ (one unit of noise in each state).",
        "The multiplier is the trading cost $R$ for which the unconstrained LQR trades exactly $b$. For $b=0.5$: error $2.546$, multiplier $1.786$. For $b=0.2$: $3.738$ and $8.883$. It rises quickly as $b$ falls.",
        "No randomisation. For the optimal multiplier the solution minimises an ordinary LQR Lagrangian with $R=\\lambda\\gt0$, whose solution is unique, deterministic and of rank $d=2$. In a finite MDP a constraint can force randomisation; here the set of second moments is curved.",
        "Yes. $\\Sigma$ scales with the noise, so a fixed $b$ is now half as large in relative terms. The multiplier goes up and the gain goes down. In the penalised form the gain would not change."
      ],
      "followUps": [
        "Add a second budget on the variance of the position. Interpret the two multipliers as a trading cost and a risk aversion.",
        "Would a cap on the absolute size of each trade also be a linear constraint in Σ? What changes in the policy?"
      ],
      "source": {
        "label": "AJKS §16.3 (2022 draft); Cohen, Koren & Mansour (2019), §2.2",
        "url": "https://arxiv.org/abs/1902.06223",
        "relation": "motivated by"
      }
    },
    {
      "id": "rlt-lqr-q5",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>You must decide whether to use a model-free policy gradient method or an estimated model with a Riccati solution for liquidating a position over one day in ten-minute steps. Design a simulation study that could change your mind in either direction.</p><ol><li>Define state, action, cost and horizon, and show that the baseline is an LQR with a terminal constraint.</li><li>Choose three departures from the baseline that matter in practice, and say for each whether the optimal policy stays linear in the state.</li><li>Specify the two competitors so that they see the same data and have the same tuning budget.</li><li>Name the metric, the sample sizes and the plot that would settle the question. Which theoretical quantities do you report next to the results?</li></ol>",
      "whyItMatters": "Claims that RL beats Almgren–Chriss often compare a tuned policy with a badly calibrated model, or use different amounts of data.",
      "hints": [
        "Baseline: remaining shares as state, $q=\\lambda\\sigma^2\\Delta$, $r=\\tilde\\eta/\\Delta$. Handle the terminal constraint by selling whatever is left in the last step.",
        "Candidates for departures: intraday seasonality in volatility and liquidity, transient impact, impact with power 3/2, random fills.",
        "A time-dependent linear policy has one gain per step. Count parameters before you choose sample sizes."
      ],
      "keyPoints": [
        "Baseline: scalar state, $A=1$, $B=-1$, $H=39$ steps in a 6.5-hour day, forced completion. The optimal plan is the $\\sinh$ schedule, so the regret of each method is known exactly.",
        "Known seasonality keeps the problem LQR with time-varying $q_t,r_t$ and a linear policy. Transient impact keeps it LQR if the decaying impact is added to the state. Random fills give multiplicative noise: still linear, but with a different gain. Impact with power $3/2$ breaks linearity.",
        "Fair comparison: the same episodes for estimation and training, the same number of simulator calls or both reported separately, the same policy class in one arm, and a random search of equal size for all tuning parameters. Include a deliberately misspecified model arm.",
        "Metric: excess cost over the optimum (or over the best policy in the class if the optimum is not available), as a function of the number of episodes, on log axes, with intervals over seeds. A crossing point is the answer, not a single table.",
        "Report $\\|\\Sigma_{K^\\star}\\|/\\mu$ for the start distribution, the truncation length and the variance of the gradient estimate. Expected result under a correct model: plug-in wins by a factor that grows with dimension (Tu and Recht). Under misspecification either can win. Hambly, Xu and Yang report an example in favour of policy gradient."
      ],
      "followUps": [
        "How would you repeat the study with historical data, where each parent order is executed only once?",
        "What would you change if the action were constrained to be nonnegative?"
      ],
      "source": {
        "label": "Hambly, Xu & Yang (2021) — policy gradient for the noisy finite-horizon LQR, with optimal liquidation",
        "url": "https://arxiv.org/abs/2011.10300",
        "relation": "motivated by"
      }
    },
    {
      "id": "rlt-lqr-q6",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>For a system you do not know, should you estimate the model and solve it, or improve the policy directly? LQR is the case in which both sides have theorems. Tu and Recht (2018) give a family of instances on which the plug-in controller needs fewer samples than policy gradient, by a factor that is polynomial in the state and input dimensions. Fazel et al. (2018) show that model-free policy gradient does reach the global optimum with polynomially many samples. Hambly, Xu and Yang (2021) report that policy gradient is more robust when the model is misspecified.</p><ol><li>State what each result assumes about the data, the model class and the policy class. Do they contradict each other?</li><li>Argue for the model-based side in a trading problem, then for the model-free side.</li><li>What evidence would settle it for your own problem?</li></ol>",
      "whyItMatters": "The choice decides what a team builds first: a calibrated simulator with a solver, or a training loop. In low signal-to-noise data the sample count is the main constraint.",
      "hints": [
        "In LQR the linear model is exactly right in the first two papers. What does the plug-in method then exploit that policy gradient ignores?",
        "Policy gradient reduces a trajectory to a noisy cost number. The regression uses every transition as an equation.",
        "If the truth is not in the model class, what does each method converge to?"
      ],
      "keyPoints": [
        "No contradiction. Polynomial sample complexity is an upper bound, and it allows large factors of dimension. The lower-bound side is about specific instances with a correct linear model.",
        "Model-based: each transition gives $d$ equations for $(A,B)$, dynamics can be reused for a new cost, and the loss from estimation error is second order in the gain error. In trading, parts of the model are known exactly: the position changes by the trade.",
        "Model-free: it optimises the quantity you care about, so it converges to the best policy in the class even when the model class is wrong. The plug-in controller inherits the bias of the fitted model.",
        "In trading data the return signal is weak in both approaches. The large gain comes from not learning what is known: position accounting, the cost formula, the calendar. A hybrid that fixes these parts and learns the rest is a natural position.",
        "Settling evidence: learning curves of excess cost against the number of episodes, under a correct and a misspecified simulator, with the same data. Look for the crossing point and compare it with the data you have."
      ],
      "followUps": [
        "Where does an MDP with a learned value function (Q-learning, LSTD) stand between the two sides?",
        "Read the abstract of Mania, Tu and Recht (2019). Which part of the argument for plug-in control depends on LQR structure and would not carry over to constraints?"
      ],
      "source": {
        "label": "Tu & Recht (2018) — The Gap Between Model-Based and Model-Free Methods on the Linear Quadratic Regulator",
        "url": "https://arxiv.org/abs/1812.03565",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Estimate the model and act as if it were true: it uses the data far more efficiently.",
          "refs": [
            {
              "label": "Tu & Recht (2018) — The Gap Between Model-Based and Model-Free Methods on the LQR",
              "url": "https://arxiv.org/abs/1812.03565"
            },
            {
              "label": "Mania, Tu & Recht (2019) — Certainty Equivalence is Efficient for Linear Quadratic Control",
              "url": "https://arxiv.org/abs/1902.07826"
            }
          ]
        },
        {
          "position": "Improve the policy directly: it reaches the optimum without a model and is more robust when the model is wrong.",
          "refs": [
            {
              "label": "Fazel, Ge, Kakade & Mesbahi (2018) — Global Convergence of Policy Gradient Methods for the LQR",
              "url": "https://arxiv.org/abs/1801.05039"
            },
            {
              "label": "Hambly, Xu & Yang (2021) — Policy Gradient Methods for the Noisy LQR over a Finite Horizon",
              "url": "https://arxiv.org/abs/2011.10300"
            }
          ]
        }
      ]
    }
  ],
  "problems": [
    {
      "id": "rlt-lqr-x1",
      "title": "Three trades to flat, and random fills",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Almgren & Chriss (2001), §2.2",
        "url": "https://ideas.repec.org/a/rsk/journ4/2161150.html",
        "relation": "motivated by"
      },
      "stem": "<p>You hold $x_0=133$ units and must be flat after three trades. You sell $n_j=x_{j-1}-x_j$ at times $j=1,2,3$, with $x_3=0$. The cost is $\\sum_{j=1}^3\\big(x_j^2+6n_j^2\\big)$: risk on the position kept after each trade, plus a quadratic trading cost.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Let $a_kz^2$ be the minimum cost when $z$ units are held and $k$ trades remain, so $a_1=6$. Derive $a_{k+1}$ from $a_k$ and the fraction of the holding sold with $k+1$ trades left. Compute the optimal plan from 133.",
          "hints": [
            "With $k+1$ trades left you minimise $6n^2+(1+a_k)(z-n)^2$ over $n$."
          ],
          "solution": "<p>Let $S=1+a_k$. Minimising $6n^2+S(z-n)^2$ gives $12n=2S(z-n)$, so $n=\\frac{S}{6+S}z$. The minimum is $6\\frac{S^2}{(6+S)^2}z^2+S\\frac{36}{(6+S)^2}z^2=\\frac{6S}{6+S}z^2$. So $a_{k+1}=\\frac{6(1+a_k)}{7+a_k}$, and the fraction sold is $\\frac{1+a_k}{7+a_k}$.</p><p>Two trades left: $S=7$, fraction $\\frac7{13}$, $a_2=\\frac{42}{13}$. Three trades left: $S=\\frac{55}{13}$, fraction $\\frac{55/13}{133/13}=\\frac{55}{133}$.</p><p>From 133: sell $55$, keep $78$. Sell $\\frac7{13}\\cdot78=42$, keep $36$. Sell $36$. Check with the difference equation $x_{j-1}-2x_j+x_{j+1}=\\frac16x_j$: $133-156+36=13=\\frac{78}6$ and $78-72+0=6=\\frac{36}6$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Minimiser $n=\\frac{S}{6+S}z$ with $S=1+a_k$"
            },
            {
              "pts": 1,
              "item": "Recursion $a_{k+1}=6S/(6+S)$"
            },
            {
              "pts": 1,
              "item": "Fractions $\\frac{55}{133}$, $\\frac7{13}$, $1$"
            },
            {
              "pts": 1,
              "item": "Plan $133\\to78\\to36\\to0$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "With many trades left, to which fraction does the rule converge? Compare it with the first fraction in (a) and explain the direction of the difference.",
          "hints": [
            "Solve $a=\\frac{6(1+a)}{7+a}$."
          ],
          "solution": "<p>$a(7+a)=6+6a$, so $a^2+a-6=0$ and $a=2$ (the other root, $-3$, is negative). The fraction is $\\frac{3}{9}=\\frac13$.</p><p>With three trades left the fraction is $\\frac{55}{133}=0.414$, which is larger. The deadline forces the whole position out, so later trades are large and expensive unless some of the selling is moved forward. With a distant deadline only the balance of risk and cost counts.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "$a=2$ and fraction $\\frac13$, with the negative root rejected"
            },
            {
              "pts": 1,
              "item": "Larger fraction near the deadline, with a correct reason"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Two trades are left and the last one is always filled. The first is filled at random: an order for $n$ removes $\\xi n$ units, with $\\mathbb E\\xi=1$ and $\\operatorname{Var}\\xi=\\frac12$, and costs $6n^2$. Find the optimal order as a fraction of the holding. A colleague says: \"By certainty equivalence the answer is still $\\frac7{13}$.\" What is wrong?",
          "hints": [
            "Minimise $6n^2+7\\,\\mathbb E(z-\\xi n)^2$ and expand the square."
          ],
          "solution": "<p>$\\mathbb E(z-\\xi n)^2=z^2-2zn+(1+\\frac12)n^2$. Minimise $6n^2+7(z^2-2zn+\\frac32n^2)$: $(12+21)n=14z$, so $n=\\frac{14}{33}z\\approx0.424z$, compared with $\\frac7{13}\\approx0.538$.</p><p>Certainty equivalence needs noise that is <em>added</em> to the state with a law that does not depend on the action. Here the noise is proportional to the order: a larger order creates more uncertainty. The variance term $7\\cdot\\frac12n^2$ acts as an extra trading cost ($6\\to9.5$), so the order is smaller. The rule is still linear in the holding, but the gain changes.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\mathbb E(z-\\xi n)^2=z^2-2zn+\\frac32n^2$"
            },
            {
              "pts": 1,
              "item": "$n=\\frac{14}{33}z$"
            },
            {
              "pts": 2,
              "item": "Noise multiplies the control, so it adds a term in n²; certainty equivalence covers additive noise only"
            }
          ]
        }
      ],
      "takeaway": "A deadline raises the trading rate above its steady value. Additive noise leaves the rule alone. Noise proportional to the trade works like an extra trading cost."
    },
    {
      "id": "rlt-lqr-x2",
      "title": "Mixing a fast and a slow signal",
      "points": 12,
      "difficulty": 3,
      "source": {
        "label": "Gârleanu & Pedersen (2013), Propositions 2–4 and the impulse-response discussion",
        "url": "https://doi.org/10.1111/jofi.12080",
        "relation": "motivated by"
      },
      "stem": "<p>One asset, quadratic costs, no discounting. The optimal rule is $x_t=(1-\\tau)x_{t-1}+\\tau\\,\\mathrm{aim}_t$ with $\\frac{\\tau^2}{1-\\tau}=\\frac g\\kappa$. The expected price change is $f_t=f_t^{F}+f_t^{S}$, where the two components decay independently: $\\mathbb E_tf^F_{t+s}=0.5^sf^F_t$ and $\\mathbb E_tf^S_{t+s}=0.95^sf^S_t$. The Markowitz position is $f_t/g$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Let $\\kappa/g=6$. Compute $\\tau$ and write $\\mathrm{aim}_t$ as a combination of $f_t^F/g$ and $f_t^S/g$. Which property of the aim formula lets you treat the two signals separately?",
          "hints": [
            "$\\mathrm{aim}_t=\\sum_{s\\ge0}\\tau(1-\\tau)^s\\,\\mathbb E_t[f_{t+s}]/g$."
          ],
          "solution": "<p>$6\\tau^2+\\tau-1=0$ gives $\\tau=\\frac{-1+5}{12}=\\frac13$. The aim is linear in the forecasts, so each component contributes its own series: $\\sum_s\\tau(1-\\tau)^s\\varphi^s=\\frac{\\tau}{1-(1-\\tau)\\varphi}$.</p><p>Fast: $\\frac{1/3}{1-1/3}=\\frac12$. Slow: $\\frac{1/3}{1-0.6333}=\\frac{0.3333}{0.3667}=\\frac{10}{11}$. So $\\mathrm{aim}_t=\\frac1g\\big(\\frac12f_t^F+\\frac{10}{11}f_t^S\\big)$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\tau=\\frac13$"
            },
            {
              "pts": 1,
              "item": "Linearity of the aim in expected future signals"
            },
            {
              "pts": 2,
              "item": "Weights $\\frac12$ and $\\frac{10}{11}$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Costs rise to $\\kappa/g=20$. Recompute the two weights and the relative weight slow/fast. State the general principle in one sentence, and say what goes wrong if you first combine the signals into one forecast of the next-day return.",
          "hints": [
            "$\\tau=\\frac15$."
          ],
          "solution": "<p>$\\tau=\\frac{-1+9}{40}=\\frac15$. Fast: $\\frac{0.2}{1-0.4}=\\frac13$. Slow: $\\frac{0.2}{1-0.76}=\\frac56$. The ratio slow/fast rises from $\\frac{20}{11}\\approx1.82$ to $2.5$.</p><p>Higher costs move weight from fast to slow signals, and the total aim shrinks. A single combined next-day forecast has thrown away the information needed for this: two days with the same $f_t$ but a different mix have different aims.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Weights $\\frac13$ and $\\frac56$"
            },
            {
              "pts": 1,
              "item": "Ratio from $1.82$ to $2.5$, and the principle"
            },
            {
              "pts": 1,
              "item": "The combined forecast loses the decay information"
            }
          ]
        },
        {
          "label": "c",
          "points": 5,
          "prompt": "Start from $x_{-1}=0$. At $t=0$ a single signal with decay $\\varphi\\in(0,1)$ jumps to $f_0\\gt0$ and then follows $f_t=\\varphi^tf_0$ without further shocks. Show that for every $\\varphi$ and every $\\tau\\in(0,1)$ the position eventually exceeds the current Markowitz position $M_t=\\varphi^tM_0$. (Take $\\varphi\\ne1-\\tau$.) Explain why this is not over-trading.",
          "hints": [
            "Write $m=1-\\tau$ and solve $x_t=mx_{t-1}+\\tau c\\varphi^tM_0$ with $c=\\frac{\\tau}{1-m\\varphi}$.",
            "For $\\varphi\\gt m$ compare the limit of $x_t/M_t$ with 1. The inequality reduces to a perfect square."
          ],
          "solution": "<p>With $m=1-\\tau$ and $c=\\frac{\\tau}{1-m\\varphi}$: $x_t=\\tau cM_0\\sum_{j=0}^tm^{t-j}\\varphi^j=\\tau cM_0\\frac{\\varphi^{t+1}-m^{t+1}}{\\varphi-m}$. So</p>$$\\frac{x_t}{M_t}=\\frac{\\tau^2\\varphi}{(1-m\\varphi)(\\varphi-m)}\\Big(1-\\big(\\tfrac m\\varphi\\big)^{t+1}\\Big).$$<p><em>Case $\\varphi\\lt m$.</em> The ratio behaves like a positive constant times $(m/\\varphi)^{t}$, which tends to infinity.</p><p><em>Case $\\varphi\\gt m$.</em> The ratio tends to $\\frac{(1-m)^2\\varphi}{(1-m\\varphi)(\\varphi-m)}$. This exceeds 1 if and only if $(1-m)^2\\varphi\\gt(1-m\\varphi)(\\varphi-m)$. Expanding, the left side minus the right side is $\\varphi-2m\\varphi+m^2\\varphi-\\varphi+m+m\\varphi^2-m^2\\varphi=m(1-\\varphi)^2\\gt0$. So the ratio passes 1 after finitely many steps.</p><p>For $\\tau=\\frac13$ this happens at $t=3$ for $\\varphi=0.5$ and at $t=11$ for $\\varphi=0.95$.</p><p>It is not over-trading. The position lags the signal on the way up and on the way down. Selling down to $M_t$ at once would cost more than the extra risk of holding a little too much.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Closed form of the position path"
            },
            {
              "pts": 2,
              "item": "Both cases, with the identity $m(1-\\varphi)^2\\gt0$"
            },
            {
              "pts": 1,
              "item": "Economic reading: slow exit saves costs"
            }
          ]
        }
      ],
      "takeaway": "The aim weights each signal by its decay, so signals must be kept apart until costs are taken into account. The optimal position lags both ways and always ends above the fading Markowitz position."
    },
    {
      "id": "rlt-lqr-x3",
      "title": "Certificates from the two semidefinite programs",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "AJKS §16.3, 2022 draft (§14.3 in the 2026 draft)",
        "url": "https://rltheorybook.github.io/rltheorybook_AJKS_V3.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Take the scalar LQR $x_{t+1}=2x_t+u_t+w_t$ with $Q=R=1$ and $\\sigma=1$ (average cost). The open loop is unstable.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Write the primal matrix inequality for a number $P\\ge0$, find the feasible interval, and give $P^\\star$, $K^\\star$ and the optimal average cost.",
          "hints": [
            "The matrix is $\\begin{bmatrix}3P+1&2P\\\\2P&P+1\\end{bmatrix}$. Use the determinant."
          ],
          "solution": "<p>$A^2P+Q-P=3P+1$, $ABP=2P$, $B^2P+R=P+1$. For $P\\ge0$ the diagonal is positive, so the matrix is PSD if and only if $(3P+1)(P+1)\\ge4P^2$, that is $P^2-4P-1\\le0$. The feasible set is $0\\le P\\le2+\\sqrt5$.</p><p>$P^\\star=2+\\sqrt5\\approx4.236$, which is also the optimal average cost. $K^\\star=\\frac{2P^\\star}{P^\\star+1}=\\frac{4+2\\sqrt5}{3+\\sqrt5}=\\frac{1+\\sqrt5}2\\approx1.618$, and the closed loop is $2-K^\\star=0.382$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Correct matrix"
            },
            {
              "pts": 2,
              "item": "Interval $[0,\\,2+\\sqrt5]$ and $P^\\star$"
            },
            {
              "pts": 1,
              "item": "$K^\\star=\\frac{1+\\sqrt5}2$ and the cost"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Parametrise the dual by a stabilising gain $K$. Give $\\Sigma_{xx}$, $\\Sigma_{ux}$, $\\Sigma_{uu}$ and the objective as a function of $K$. Evaluate at $K=2$ and at $K=\\frac85$. Which gains give a feasible point?",
          "hints": [
            "$\\Sigma_{xx}=(2-K)^2\\Sigma_{xx}+1$."
          ],
          "solution": "<p>With $u=-Kx$: $\\Sigma_{xx}=\\frac1{1-(2-K)^2}$, $\\Sigma_{ux}=-K\\Sigma_{xx}$, $\\Sigma_{uu}=K^2\\Sigma_{xx}$. The equation has a positive solution if and only if $|2-K|\\lt1$, that is $1\\lt K\\lt3$. The objective is $\\frac{1+K^2}{1-(2-K)^2}$.</p><p>$K=2$: $\\Sigma_{xx}=1$, objective $5$. $K=\\frac85$: $\\frac{1+2.56}{1-0.16}=\\frac{3.56}{0.84}=\\frac{89}{21}\\approx4.238$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Three entries and the objective"
            },
            {
              "pts": 1,
              "item": "Feasible exactly for $1\\lt K\\lt3$"
            },
            {
              "pts": 1,
              "item": "Values $5$ and $\\frac{89}{21}$"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "A solver is stopped at the feasible primal point $P=4$. (i) What do you know about the optimal cost? (ii) Its gain is $\\frac{2P}{P+1}=\\frac85$. Combine the two parts above into a certificate for this gain. (iii) Repeat with $P=1$ and draw the lesson.",
          "hints": [
            "Weak duality: any feasible $P$ is a lower bound, any feasible $\\Sigma$ an upper bound."
          ],
          "solution": "<p>(i) $P=4$ is feasible since $16-16-1\\lt0$. So the optimal cost is at least $4$.</p><p>(ii) The gain $\\frac85$ is stabilising and costs $4.238$. So the optimal cost lies in $[4,\\,4.238]$, and this gain is at most $0.238$ (about 6%) above it. Its true excess is $4.2381-4.2361=0.0020$. The certificate is valid and pessimistic, because the lower bound is the weak part.</p><p>(iii) $P=1$ is feasible ($1-4-1\\lt0$) and gives the lower bound $1$. Its gain is $1$, so $2-K=1$: not stable, infinite cost. Primal feasibility says nothing about the gain. Always compute the closed loop, or work with the dual, where feasibility implies stability.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Lower bound $4$"
            },
            {
              "pts": 2,
              "item": "Interval $[4,4.238]$ and its meaning"
            },
            {
              "pts": 1,
              "item": "$P=1$ gives $K=1$, not stabilising"
            }
          ]
        }
      ],
      "takeaway": "A feasible P bounds the cost from below. A feasible Σ is a stabilising controller and bounds it from above. Together they certify any gain without solving the problem exactly."
    },
    {
      "id": "rlt-lqr-x4",
      "title": "Policy iteration is Newton's method on the Riccati equation",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "Hewer (1971) — steady state gains for the discrete optimal regulator",
        "url": "https://doi.org/10.1109/TAC.1971.1099755",
        "relation": "motivated by"
      },
      "stem": "<p>Let $\\mathcal R(P)=Q+A^\\top PA-A^\\top PB(R+B^\\top PB)^{-1}B^\\top PA$ and $K_P=(R+B^\\top PB)^{-1}B^\\top PA$, with $R\\succ0$, $Q\\succeq0$. The Riccati equation is $F(P)=\\mathcal R(P)-P=0$. You may use $\\mathcal R(P)=\\min_K\\big[Q+K^\\top RK+(A-BK)^\\top P(A-BK)\\big]$ in the matrix order for $P\\succeq0$, with minimiser $K_P$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Show that the derivative of $\\mathcal R$ at $P$ in direction $\\Delta$ is $M^\\top\\Delta M$ with $M=A-BK_P$. Then show that one Newton step on $F$ from $P$ gives exactly $P_{K}$, the cost matrix of the policy $K=K_P$ (assume $M$ stable).",
          "hints": [
            "Write $\\mathcal R(P)=\\Phi(P,K_P)$ with $\\Phi(P,K)=Q+K^\\top RK+(A-BK)^\\top P(A-BK)$. The derivative through $K_P$ vanishes.",
            "Newton: $F(P)+F'(P)[P^+-P]=0$."
          ],
          "solution": "<p>$\\Phi(P,K)$ is quadratic in $K$, and $K_P$ is its stationary point, so the derivative of $\\Phi$ in $K$ at $K_P$ is zero. By the chain rule only the direct dependence on $P$ remains: $\\mathcal R'(P)[\\Delta]=M^\\top\\Delta M$.</p><p>The Newton step solves $\\mathcal R(P)-P+M^\\top(P^+-P)M-(P^+-P)=0$, that is $P^+=M^\\top P^+M+\\big(\\mathcal R(P)-M^\\top PM\\big)$. Since $\\mathcal R(P)=Q+K^\\top RK+M^\\top PM$ with $K=K_P$, the bracket is $Q+K^\\top RK$. So $P^+=Q+K^\\top RK+M^\\top P^+M$. This is the Lyapunov equation for $P_K$, which has one solution because $M$ is stable. Improvement ($K_P$) followed by evaluation ($P_K$) is one Newton step.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Derivative with the envelope argument"
            },
            {
              "pts": 1,
              "item": "Correct Newton equation"
            },
            {
              "pts": 2,
              "item": "Reduction to the Lyapunov equation of $K_P$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Newton's method usually converges only from a good start. Explain, using the formula for $\\mathcal R$ as a minimum, why here every iterate after the first evaluation satisfies $P^\\star\\preceq P_{K'}\\preceq P_K$. What role does the shape of $\\mathcal R$ play?",
          "hints": [
            "A minimum of functions that are affine in $P$ is concave."
          ],
          "solution": "<p>Lower bound: $P_{K'}$ is the cost matrix of an actual stabilising policy, so $x^\\top P_{K'}x\\ge x^\\top P^\\star x$. Upper bound: $\\mathcal R(P_K)\\preceq\\Phi(P_K,K)=P_K$. The new policy is therefore no worse in a one-step deviation, and policy improvement gives $P_{K'}\\preceq P_K$.</p><p>Shape: $\\mathcal R$ is a minimum of maps that are affine in $P$, so it is concave in the matrix order. The Newton linearisation lies above it, so its fixed point lies above the fixed point $P^\\star$ of $\\mathcal R$. For a concave, monotone fixed-point map Newton's method approaches from one side and cannot jump past the solution. This is why a stabilising start is enough and no step-size rule is needed.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Both inequalities, each with a reason"
            },
            {
              "pts": 1,
              "item": "Concavity: the linearisation lies above, so iterates stay on one side"
            }
          ]
        },
        {
          "label": "c",
          "points": 5,
          "prompt": "Take $A=2$, $B=Q=R=1$ with $P^\\star=2+\\sqrt5=4.236068$. (i) Run two steps of policy iteration from $K=2$ and give the errors $P_K-P^\\star$. (ii) A colleague starts from $K=\\frac12$, solves $P=1+K^2+(2-K)^2P$ and continues. What does he get, and why is it meaningless?",
          "hints": [
            "$P_K=\\frac{1+K^2}{1-(2-K)^2}$ and $K'=\\frac{2P}{P+1}$."
          ],
          "solution": "<p>(i) $K=2$: $P=5$, error $0.764$. $K'=\\frac{10}6=\\frac53$: $P=\\frac{1+25/9}{1-1/9}=\\frac{34}8=4.25$, error $0.0139$. $K''=\\frac{8.5}{5.25}=\\frac{34}{21}$: $P=\\frac{21^2+34^2}{21^2-8^2}=\\frac{1597}{377}=4.236074$, error $6.3\\cdot10^{-6}$. The number of correct digits roughly doubles each time.</p><p>(ii) The closed loop is $2-\\frac12=1.5$, which is unstable. The equation has the solution $P=\\frac{1.25}{1-2.25}=-1$. A cost matrix cannot be negative: the true cost is $+\\infty$, and the linear equation has a solution that is not the cost. The next gain $\\frac{2P}{P+1}$ is not even defined at $P=-1$. Check stability before solving the Lyapunov equation.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$P=5$ and $K'=\\frac53$"
            },
            {
              "pts": 2,
              "item": "$4.25$ and $\\frac{1597}{377}$ with errors"
            },
            {
              "pts": 2,
              "item": "P = −1 is not a cost because the closed loop is unstable; stability must be checked first"
            }
          ]
        }
      ],
      "takeaway": "Greedy improvement plus exact evaluation is Newton's method. Concavity of the Bellman operator makes it converge from every stabilising start, and the quadratic rate is Newton's."
    },
    {
      "id": "rlt-lqr-x5",
      "title": "What does it cost to trade at the wrong speed?",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "AJKS Lemma 16.6 (cost difference) and Corollary 16.7, 2022 draft (14.6 and 14.7 in the 2026 draft)",
        "url": "https://rltheorybook.github.io/rltheorybook_AJKS_V3.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>A position error follows $x_{t+1}=x_t+u_t+w_t$ with $\\operatorname{Var}w_t=\\sigma^2$. The cost per period is $x_t^2+R\\,u_t^2$ with true $R=2$. The rule is $u_t=-Kx_t$, and $J(K)$ is its average cost. The optimum is $K^\\star=\\frac12$ with $J(K^\\star)=2\\sigma^2$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute $J(K)$ and show that $J(K)-J(K^\\star)=\\dfrac{4(K-\\frac12)^2}{K(2-K)}\\sigma^2$. Identify the factor 4 and the factor $\\frac1{K(2-K)}$ in the cost difference formula.",
          "hints": [
            "The stationary variance is $\\frac{\\sigma^2}{1-(1-K)^2}$."
          ],
          "solution": "<p>$1-(1-K)^2=K(2-K)$, so $\\Sigma_K=\\frac{\\sigma^2}{K(2-K)}$ for $0\\lt K\\lt2$ and $J(K)=(1+2K^2)\\Sigma_K$. Then $J(K)-2\\sigma^2=\\frac{1+2K^2-4K+2K^2}{K(2-K)}\\sigma^2=\\frac{(1-2K)^2}{K(2-K)}\\sigma^2=\\frac{4(K-\\frac12)^2}{K(2-K)}\\sigma^2$.</p><p>This is $\\Sigma_K\\,(K-K^\\star)^2\\,(R+B^2P^\\star)$: the factor $4=2+2$ is the curvature of the optimal Q-function in $u$, and $\\frac{\\sigma^2}{K(2-K)}$ is the second moment of the states visited by the policy that is actually used. The first-order term is absent because $E_{K^\\star}=0$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Stationary variance and J(K)"
            },
            {
              "pts": 1,
              "item": "Algebra to the stated form"
            },
            {
              "pts": 2,
              "item": "$4=R+P^\\star$ and $\\Sigma_K$ of the policy used"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Compute the relative loss $\\frac{J(K)-J(K^\\star)}{J(K^\\star)}$ for $K=\\frac14$ (half speed), $K=0.4$ and $K=1$ (double speed).",
          "hints": [
            "Divide the excess in (a) by $2\\sigma^2$."
          ],
          "solution": "<p>Relative loss $=\\frac{2(K-\\frac12)^2}{K(2-K)}$.</p><ul><li>$K=\\frac14$: $\\frac{2/16}{0.4375}=0.286$.</li><li>$K=0.4$: $\\frac{0.02}{0.64}=0.031$.</li><li>$K=1$: $\\frac{0.5}{1}=0.5$.</li></ul><p>A 20% error in speed costs 3%. An error by a factor of two costs 29% to 50%.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$0.286$"
            },
            {
              "pts": 1,
              "item": "$0.031$"
            },
            {
              "pts": 1,
              "item": "$0.5$"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "You do not know the trading cost exactly. You solve the problem with $\\hat R=1$ or $\\hat R=4$ although $R=2$. Compute the two gains and the relative losses. What do you conclude about the precision needed for cost estimates? Name one situation in which this conclusion fails.",
          "hints": [
            "$\\hat P=\\frac{1+\\sqrt{1+4\\hat R}}2$, $\\hat K=\\frac{\\hat P}{\\hat P+\\hat R}$."
          ],
          "solution": "<p>$\\hat R=1$: $\\hat P=1.618$, $\\hat K=0.618$, relative loss $\\frac{2(0.118)^2}{0.618\\cdot1.382}=0.033$. $\\hat R=4$: $\\hat P=2.562$, $\\hat K=0.390$, relative loss $\\frac{2(0.1096)^2}{0.390\\cdot1.610}=0.038$.</p><p>A factor of two in the cost estimate moves the gain by only 22% to 24%, because the gain varies slowly with $\\hat R$ (roughly like $\\hat R^{-1/2}$ when costs are large). The loss is quadratic in the gain error, so it is below 4% here. With large costs the same factor of two costs about 6%. Cost estimates correct to a factor of two are good enough <em>for the speed</em>.</p><p>It fails when the cost enters another decision to first order. Examples: whether a signal is traded at all, capacity, or the expected net return reported to investors. It also fails if the cost is not quadratic, or if the gain is close to the edge of stability, where $\\Sigma_K$ is large.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Gains $0.618$ and $0.390$ with losses $3.3\\%$ and $3.8\\%$"
            },
            {
              "pts": 1,
              "item": "Loss is second order in the gain error, and the gain is insensitive to R"
            },
            {
              "pts": 1,
              "item": "A valid failure case"
            }
          ]
        }
      ],
      "takeaway": "The loss from a wrong gain is quadratic in the error, weighted by the states your own policy visits. The trading speed tolerates rough cost estimates; the decision to trade does not."
    }
  ]
}
);
