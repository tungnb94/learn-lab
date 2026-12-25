LAB.module("rl-theory", {
  "id": "rlt-mdp",
  "order": 1,
  "title": "Markov decision processes and dynamic programming",
  "summary": "AJKS chapter 1: discounted and finite-horizon MDPs, the Bellman equations, value iteration, policy iteration, the linear-programming view with occupancy measures, and the performance difference lemma. The equity-QR thread: a trading problem with costs is an MDP only if today's position is part of the state, and the horizon 1/(1−γ) sets both the value of patience and the size of every error bound.",
  "sources": [
    {
      "label": "Agarwal, Jiang, Kakade & Sun (draft of 31 January 2022) — Reinforcement Learning: Theory and Algorithms, ch. 1",
      "url": "https://rltheorybook.github.io/"
    },
    {
      "label": "Sutton & Barto (2018) — Reinforcement Learning: An Introduction, 2nd ed., ch. 3–4",
      "url": "http://incompleteideas.net/book/the-book-2nd.html"
    },
    {
      "label": "Stanford CS234 (Winter 2026), lecture 2: Making sequences of good decisions given a model of the world",
      "url": "https://web.stanford.edu/class/cs234/slides/lecture2post.pdf"
    },
    {
      "label": "Rao & Jelvis — Foundations of Reinforcement Learning with Applications in Finance (Stanford CME 241), ch. 4–5",
      "url": "https://stanford.edu/~ashlearn/RLForFinanceBook/book.pdf"
    },
    {
      "label": "Stanford EE365 lectures: Markov decision processes; dynamic programming; dynamic programming proof",
      "url": "https://web.stanford.edu/class/ee365/lectures.html"
    },
    {
      "label": "Puterman (1994) — Markov Decision Processes: Discrete Stochastic Dynamic Programming",
      "url": "https://doi.org/10.1002/9780470316887"
    }
  ],
  "lessons": [
    {
      "id": "rlt-mdp-1",
      "title": "MDPs, policies, values and the Bellman consistency equations",
      "minutes": 70,
      "links": [
        {
          "label": "AJKS §1.1.1–1.1.2 (book page)",
          "url": "https://rltheorybook.github.io/"
        },
        {
          "label": "S&B §3.1–3.5",
          "url": "http://incompleteideas.net/book/the-book-2nd.html"
        },
        {
          "label": "CS234 lecture 2, slides 8–13 (MDP, policy, policy evaluation) and 55–58 (values and matrix form)",
          "url": "https://web.stanford.edu/class/cs234/slides/lecture2post.pdf"
        },
        {
          "label": "CME 241 book §4.3–4.5 and §4.9 (MDP, policy, value for a fixed policy)",
          "url": "https://stanford.edu/~ashlearn/RLForFinanceBook/book.pdf"
        },
        {
          "label": "EE365: Markov decision processes (slides 18–19: a trading MDP with holdings and price as the state)",
          "url": "https://web.stanford.edu/class/ee365/lectures/mdp.pdf"
        },
        {
          "label": "EE365: Value (v = Pg: the value now of a reward at the next step)",
          "url": "https://web.stanford.edu/class/ee365/lectures/value.pdf"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The definition allows policies that depend on the whole history and are randomised. \"Stationary\" is a restriction, and the Bellman consistency equations are stated only for stationary policies.</li><li>$P^\\pi$ is a matrix on state–action <em>pairs</em>, not on states. Then $Q^\\pi=(I-\\gamma P^\\pi)^{-1}r$, and invertibility comes from one inequality: $\\|(I-\\gamma P^\\pi)x\\|_\\infty\\ge(1-\\gamma)\\|x\\|_\\infty$.</li><li>Lemma 1.6: each row of $(1-\\gamma)(I-\\gamma P^\\pi)^{-1}$ is a probability distribution. The source later calls the entries \"positive\". In general they are only nonnegative, and that is all the proofs need.</li></ul><h3>Predict before you read</h3><ol><li>The rewards lie in $[0,1]$ and $\\gamma=0.99$. What is the largest possible value, and how would you read $1/(1-\\gamma)$ as a number of steps?</li><li>Why can you write a linear equation for $Q^\\pi$ when $\\pi$ is stationary, but not (in the same form) when $\\pi$ depends on the history?</li><li>Which entries of $(I-\\gamma P^\\pi)^{-1}$ are zero, in terms of what the policy can reach?</li></ol><h3>Leave with</h3><p>For a fixed stationary policy, the value is the solution of a linear system, and the inverse matrix in it counts discounted visits.</p><h3>Equity-QR angle</h3><p>The state must contain everything that today's reward and tomorrow's distribution depend on. With trading costs, that includes the current position. Leaving it out does not give a simpler MDP. It gives a process that is not an MDP, and the theorems of this module do not apply to it.</p>"
    },
    {
      "id": "rlt-mdp-2",
      "title": "Bellman optimality: why a stationary deterministic policy is enough",
      "minutes": 75,
      "links": [
        {
          "label": "AJKS §1.1.3 (book page)",
          "url": "https://rltheorybook.github.io/"
        },
        {
          "label": "S&B §3.6",
          "url": "http://incompleteideas.net/book/the-book-2nd.html"
        },
        {
          "label": "CS234 lecture 2, slides 16–18 (MDP control)",
          "url": "https://web.stanford.edu/class/cs234/slides/lecture2post.pdf"
        },
        {
          "label": "CME 241 book §4.10 (optimal value function and optimal policies)",
          "url": "https://stanford.edu/~ashlearn/RLForFinanceBook/book.pdf"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>Theorem 1.7 compares against <em>all</em> policies, including non-stationary and randomised ones. The \"offset policy\" is the device that turns \"what is left after one step\" into another policy of the same class.</li><li>The candidate policy is an argmax over actions (the source prints \"sup\" where it must mean argmax). It exists because $\\mathcal A$ is finite.</li><li>In Theorem 1.8, one direction says $Q^\\star$ solves $Q=\\mathcal TQ$. The other says that <em>any</em> solution is $Q^\\star$, and its proof uses that $(I-\\gamma P^{\\pi'})^{-1}$ has nonnegative entries.</li></ul><h3>Predict before you read</h3><ol><li>Two policies are each best from a different starting state. Can you always build one policy that is best from both? Which property of the class of policies do you use?</li><li>Where would the unrolling $V^\\star(s_0)\\le\\mathbb E[r_0+\\gamma V^\\star(s_1)]\\le\\dots$ fail if $\\gamma=1$?</li><li>Give an objective, or a restriction on information, for which randomising is strictly better.</li></ol><h3>Leave with</h3><p>The future depends on the past only through the state. So optimising one step against $V^\\star$ is enough, and one deterministic map from states to actions is optimal from every start.</p><h3>Equity-QR angle</h3><p>A deterministic function of (signal, position) is the right shape for a trading rule when the reward is additive and the state is fully observed. With a turnover budget shared across states, a Sharpe-ratio objective or a hidden regime, the theorem no longer covers you.</p>"
    },
    {
      "id": "rlt-mdp-3",
      "title": "The Bellman operator is a contraction: value iteration and Q-error amplification",
      "minutes": 75,
      "links": [
        {
          "label": "AJKS §1.3 (introduction) and §1.3.1 (book page)",
          "url": "https://rltheorybook.github.io/"
        },
        {
          "label": "S&B §4.4",
          "url": "http://incompleteideas.net/book/the-book-2nd.html"
        },
        {
          "label": "CS234 lecture 2, slides 33–42 (Bellman backups, value iteration, contraction proof)",
          "url": "https://web.stanford.edu/class/cs234/slides/lecture2post.pdf"
        },
        {
          "label": "CME 241 book §5.3 and §5.8–5.9 (fixed-point theory, value iteration)",
          "url": "https://stanford.edu/~ashlearn/RLForFinanceBook/book.pdf"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>Two separate facts: $|\\max_aQ(s,a)-\\max_aQ'(s,a)|\\le\\max_a|Q(s,a)-Q'(s,a)|$, and averaging with $P$ cannot increase the sup norm. The factor $\\gamma$ comes only from discounting.</li><li>The contraction is in $\\|\\cdot\\|_\\infty$. Training a neural network controls a weighted squared error, which is a different norm.</li><li>Lemma 1.11: an error $\\epsilon$ in $Q$ can cost $2\\epsilon/(1-\\gamma)$ in value. The 2 comes from misjudging two actions, and $1/(1-\\gamma)$ from repeating the mistake at every step.</li></ul><h3>Predict before you read</h3><ol><li>With $\\gamma=0.99$, about how many iterations does value iteration need to cut the error by a factor 100?</li><li>Can the greedy policy be exactly optimal while $Q^{(k)}$ is still far from $Q^\\star$?</li><li>Value iteration is not strongly polynomial. Is that because it never finds the optimal policy, or because the number of iterations cannot be bounded by $|\\mathcal S|,|\\mathcal A|,\\gamma$ alone?</li></ol><h3>Leave with</h3><p>$\\mathcal T$ shrinks sup-norm distances by $\\gamma$. That gives existence, uniqueness and a rate. The price is a factor $1/(1-\\gamma)$ each time an error is turned into a loss.</p><h3>Equity-QR angle</h3><p>The effective horizon depends on the time unit: a daily $\\gamma=0.99$ is about 100 days. Uniform bounds with such a horizon are usually too large to certify a trading rule. Look at action gaps, and at where the policy actually goes.</p>"
    },
    {
      "id": "rlt-mdp-4",
      "title": "Policy iteration: monotone improvement and convergence",
      "minutes": 60,
      "links": [
        {
          "label": "AJKS §1.3.2 (book page)",
          "url": "https://rltheorybook.github.io/"
        },
        {
          "label": "S&B §4.2–4.3 and §4.6",
          "url": "http://incompleteideas.net/book/the-book-2nd.html"
        },
        {
          "label": "CS234 lecture 2, slides 19–32 (policy iteration and monotone improvement)",
          "url": "https://web.stanford.edu/class/cs234/slides/lecture2post.pdf"
        },
        {
          "label": "CME 241 book §5.5–5.7 (greedy policy, improvement, policy iteration)",
          "url": "https://stanford.edu/~ashlearn/RLForFinanceBook/book.pdf"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The chain $Q^{\\pi_{k+1}}\\ge\\mathcal TQ^{\\pi_k}\\ge Q^{\\pi_k}$. The word \"recursion\" in the source's proof hides a comparison principle that rests on $P^\\pi\\ge0$ and $\\gamma\\lt1$.</li><li>In the bounds, policy iteration needs no more iterations than value iteration, but each iteration solves a linear system.</li><li>Values improve monotonically. <em>Actions</em> need not: a switch in one state can be reversed later, because it was judged against the old continuation policy.</li></ul><h3>Predict before you read</h3><ol><li>If the greedy step leaves the policy unchanged, why is it optimal, and not merely a local optimum?</li><li>Can policy iteration cycle? What if ties are broken carelessly?</li><li>If $V^{\\pi_{k+1}}(s)=V^{\\pi_k}(s)$ for some states but not all, has the algorithm stalled?</li></ol><h3>Leave with</h3><p>Being greedy with respect to your own value function never hurts in any state, and the process can only settle at an optimal policy.</p><h3>Equity-QR angle</h3><p>Most changes to a strategy are tested by improving one part and leaving the rest as it was. The theorem says such a change is safe when its advantage is nonnegative in every state. It also says that the verdict on a rejected change can flip after other parts of the strategy have changed.</p>"
    },
    {
      "id": "rlt-mdp-5",
      "title": "Finite-horizon MDPs and backward induction",
      "minutes": 60,
      "links": [
        {
          "label": "AJKS §1.2 and §1.3.3 (book page)",
          "url": "https://rltheorybook.github.io/"
        },
        {
          "label": "CS234 lecture 2, slides 43–49 (finite-horizon value iteration and policies)",
          "url": "https://web.stanford.edu/class/cs234/slides/lecture2post.pdf"
        },
        {
          "label": "EE365: Dynamic programming",
          "url": "https://web.stanford.edu/class/ee365/lectures/dp.pdf"
        },
        {
          "label": "EE365: Dynamic programming proof",
          "url": "https://web.stanford.edu/class/ee365/lectures/dpproof.pdf"
        },
        {
          "label": "CME 241 book §5.13–5.14 (backward induction; a pricing example)",
          "url": "https://stanford.edu/~ashlearn/RLForFinanceBook/book.pdf"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>Values carry a time index $h$, and optimal policies depend on time as well as state, even if $P$ and $r$ do not change with time.</li><li>No discount and no contraction are needed: uniqueness comes from $Q_H=0$ and $H$ exact steps. The $\\gamma$ printed in the source's §1.3.3 algorithm is a slip, since its finite-horizon model has no discount.</li><li>In the running example the letter $h$ is the strong state. So the reading counts steps to go $k$ and writes $q_k(s,a)$ and $u_k(s)=\\max_aq_k(s,a)$.</li></ul><h3>Predict before you read</h3><ol><li>At the last step, what is the optimal policy? What does that imply for investments that pay off slowly?</li><li>If $P$ and $r$ do not depend on time, how can the optimal action in the same state differ between the first step and the last?</li><li>EE365 proves the same theorem for costs by composing monotone operators backwards. Which step of the induction in the reading does monotonicity replace?</li></ol><h3>Leave with</h3><p>Backward induction is exact after $H$ sweeps, and the policy it returns becomes myopic near the end.</p><h3>Equity-QR angle</h3><p>Execution to a deadline, a position that must be closed before an earnings date, and a book judged at year end are finite-horizon problems. A stationary rule loses money near the deadline. A hard horizon in a problem that really continues creates artificial liquidation.</p>"
    },
    {
      "id": "rlt-mdp-6",
      "title": "The linear programming approach, duality and occupancy measures",
      "minutes": 75,
      "links": [
        {
          "label": "AJKS §1.3.4 (book page)",
          "url": "https://rltheorybook.github.io/"
        },
        {
          "label": "B&V §5.2 and §5.5 (LP duality, complementary slackness)",
          "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf"
        },
        {
          "label": "Manne (1960) — Linear programming and sequential decisions",
          "url": "https://doi.org/10.1287/mnsc.6.3.259"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The primal is a <em>minimisation</em> over $V$ although the MDP is a maximisation: every feasible $V$ satisfies $V\\ge V^\\star$, so the smallest one is wanted.</li><li>$\\mathcal K_\\mu$ is a polytope in $d$. The value is nonlinear in the policy but linear in $d$. That change of variable turns control into a linear programme.</li><li>Where full support of $\\mu$ is used: for uniqueness of the primal solution, and to define $\\pi(a|s)=d(s,a)/\\sum_{a'}d(s,a')$ in every state.</li></ul><h3>Predict before you read</h3><ol><li>What does the multiplier of the constraint for $(s,a)$ count?</li><li>Is the average of two occupancy measures the occupancy measure of the average policy?</li><li>Add one linear constraint, such as a limit on average turnover. Must a deterministic policy still be optimal?</li></ol><h3>Leave with</h3><p>In the space of discounted visit frequencies, control is a linear programme. Its dual variables are values, and complementary slackness is the Bellman optimality equation.</p><h3>Equity-QR angle</h3><p>A turnover budget is linear in the occupancy measure, so it fits into the LP directly. Its multiplier is the shadow price of turnover in value units: the same object as the dual of a turnover limit in a portfolio optimiser, but over time.</p>"
    },
    {
      "id": "rlt-mdp-7",
      "title": "Sampling models, advantages and the performance difference lemma",
      "minutes": 60,
      "links": [
        {
          "label": "AJKS §1.4–1.5 (book page)",
          "url": "https://rltheorybook.github.io/"
        },
        {
          "label": "CS234 lecture 3, slides 5–11 and 41–43 (evaluation from experience, Monte Carlo, certainty equivalence)",
          "url": "https://web.stanford.edu/class/cs234/slides/lecture3post.pdf"
        },
        {
          "label": "CS234 lecture 6, slides 33–38 (relative policy performance identity)",
          "url": "https://web.stanford.edu/class/cs234/slides/lecture6post.pdf"
        },
        {
          "label": "Kakade & Langford (2002) — Approximately optimal approximate reinforcement learning",
          "url": "https://mlanthology.org/icml/2002/kakade2002icml-approximately/"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>Which policy is where: in $V^\\pi(\\mu)-V^{\\pi'}(\\mu)$, the states are drawn from the <em>new</em> policy $\\pi$, and the advantage is that of the <em>old</em> policy $\\pi'$.</li><li>The baseline $\\pi'$ must be stationary (the source says \"for all policies\"): the proof uses one function $V^{\\pi'}$ at every step. The new policy $\\pi$ may depend on history.</li><li>It is an identity, not a bound. The approximations in conservative policy iteration, TRPO and PPO come from replacing $d^\\pi_\\mu$ by $d^{\\pi'}_\\mu$.</li></ul><h3>Predict before you read</h3><ol><li>If you swap $\\pi$ and $\\pi'$ in the lemma, do you get the same terms with the opposite sign?</li><li>Stopping an episode with probability $1-\\gamma$ after each step and adding undiscounted rewards gives an unbiased estimate of what?</li><li>Which sampling model describes historical market data when your trades are small? And when they move prices?</li></ol><h3>Leave with</h3><p>The gain from a policy change is the old policy's advantage, averaged over the states that the new policy visits.</p><h3>Equity-QR angle</h3><p>Read it as attribution. The gain of a new trading rule is a sum over states of (how often the new rule gets there) × (how much better its action is there, if you then went back to the old rule). A test that weights by the old rule's states answers a different question.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Discounted value",
      "formula": "V^\\pi(s)=\\mathbb E\\Big[\\sum_{t\\ge0}\\gamma^tr(s_t,a_t)\\,\\Big|\\,\\pi,s_0=s\\Big],\\qquad 0\\le V^\\pi\\le\\tfrac1{1-\\gamma}",
      "note": "r in [0,1]. Defined for any policy, history-dependent or not."
    },
    {
      "term": "Bellman consistency (stationary π)",
      "formula": "Q^\\pi=r+\\gamma PV^\\pi=r+\\gamma P^\\pi Q^\\pi,\\qquad V^\\pi(s)=\\mathbb E_{a\\sim\\pi(\\cdot|s)}Q^\\pi(s,a)",
      "note": "For randomised π average Q over actions; the source writes the deterministic form."
    },
    {
      "term": "Resolvent",
      "formula": "Q^\\pi=(I-\\gamma P^\\pi)^{-1}r,\\qquad(I-\\gamma P^\\pi)^{-1}=\\sum_{t\\ge0}\\gamma^t(P^\\pi)^t\\ge0",
      "note": "Entries nonnegative. (1−γ) times each row is a probability distribution."
    },
    {
      "term": "Bellman optimality",
      "formula": "Q^\\star=\\mathcal TQ^\\star,\\quad \\mathcal TQ=r+\\gamma PV_Q,\\quad V_Q(s)=\\max_aQ(s,a)",
      "note": "Unique solution. Any greedy policy of Q* is optimal from every state."
    },
    {
      "term": "Contraction",
      "formula": "\\|\\mathcal TQ-\\mathcal TQ'\\|_\\infty\\le\\gamma\\|Q-Q'\\|_\\infty",
      "note": "Sup norm only. Follows from monotonicity and T(Q+c1)=TQ+γc1."
    },
    {
      "term": "Residual bound",
      "formula": "\\|Q-Q^\\star\\|_\\infty\\le\\frac{\\|\\mathcal TQ-Q\\|_\\infty}{1-\\gamma}",
      "note": "Computable without knowing Q*."
    },
    {
      "term": "Two-sided bounds",
      "formula": "\\mathcal TQ+\\tfrac{\\gamma}{1-\\gamma}\\min(\\mathcal TQ-Q)\\mathbf 1\\le Q^\\star\\le\\mathcal TQ+\\tfrac{\\gamma}{1-\\gamma}\\max(\\mathcal TQ-Q)\\mathbf 1",
      "note": "Much tighter than the residual bound when the residual is nearly constant."
    },
    {
      "term": "Q-error amplification",
      "formula": "V^{\\pi_Q}\\ge V^\\star-\\frac{2\\|Q-Q^\\star\\|_\\infty}{1-\\gamma}\\mathbf 1",
      "note": "Singh & Yee (1994). The constant is attained. If π is greedy for r+γPV̂ with ‖V̂−V*‖≤ε, the loss is at most 2γε/(1−γ)."
    },
    {
      "term": "Value iteration",
      "formula": "k\\ge\\frac{1}{1-\\gamma}\\log\\frac{2}{(1-\\gamma)^2\\epsilon}\\ \\Rightarrow\\ V^{\\pi^{(k)}}\\ge V^\\star-\\epsilon\\mathbf 1",
      "note": "Start at Q=0. Cost |S|²|A| per sweep."
    },
    {
      "term": "Policy iteration",
      "formula": "Q^{\\pi_{k+1}}\\ge\\mathcal TQ^{\\pi_k}\\ge Q^{\\pi_k},\\qquad\\|Q^{\\pi_{k+1}}-Q^\\star\\|_\\infty\\le\\gamma\\|Q^{\\pi_k}-Q^\\star\\|_\\infty",
      "note": "Values are monotone. Actions are not."
    },
    {
      "term": "Finite horizon",
      "formula": "Q_{H}=0,\\quad Q_h(s,a)=r_h(s,a)+\\mathbb E_{s'\\sim P_h(\\cdot|s,a)}\\max_{a'}Q_{h+1}(s',a')",
      "note": "No discount. Exact after H steps. The optimal policy depends on h."
    },
    {
      "term": "Primal LP",
      "formula": "\\min_V\\ \\mu^TV\\quad\\text{s.t.}\\quad V(s)\\ge r(s,a)+\\gamma\\sum_{s'}P(s'|s,a)V(s')\\ \\ \\forall s,a",
      "note": "V* is the unique solution if μ has full support."
    },
    {
      "term": "Dual LP",
      "formula": "\\max_{d\\ge0}\\ \\tfrac1{1-\\gamma}\\sum_{s,a}d(s,a)r(s,a)\\ \\ \\text{s.t.}\\ \\ \\sum_ad(s,a)=(1-\\gamma)\\mu(s)+\\gamma\\sum_{s',a'}P(s|s',a')d(s',a')",
      "note": "The feasible set is exactly the set of occupancy measures of stationary policies."
    },
    {
      "term": "Occupancy measure",
      "formula": "d^\\pi_\\mu(s,a)=(1-\\gamma)\\sum_{t\\ge0}\\gamma^t\\Pr{}^\\pi(s_t=s,a_t=a),\\quad V^\\pi(\\mu)=\\tfrac1{1-\\gamma}\\langle d^\\pi_\\mu,r\\rangle",
      "note": "Recover the policy by π(a|s)=d(s,a)/Σd(s,a') where the state has mass."
    },
    {
      "term": "Performance difference",
      "formula": "V^\\pi(\\mu)-V^{\\pi'}(\\mu)=\\frac1{1-\\gamma}\\mathbb E_{s\\sim d^\\pi_\\mu}\\mathbb E_{a\\sim\\pi(\\cdot|s)}\\big[A^{\\pi'}(s,a)\\big]",
      "note": "States from the new policy π, advantage of the old policy π'. Exact, for a stationary baseline π' (the source's 'for all policies' is too general)."
    },
    {
      "term": "Potential-based shaping",
      "formula": "r'(s,a)=r(s,a)+\\gamma\\,\\mathbb E_{s'}\\Phi(s')-\\Phi(s)\\ \\Rightarrow\\ Q'^\\pi=Q^\\pi-\\Phi,\\ \\ A'^\\pi=A^\\pi",
      "note": "Ng, Harada & Russell (1999). Changes values, not the ranking of actions."
    },
    {
      "term": "Effective horizon",
      "formula": "\\sum_{t\\ge H}\\gamma^t=\\frac{\\gamma^H}{1-\\gamma},\\qquad H_{\\text{eff}}=\\frac1{1-\\gamma}",
      "note": "γ is per step: a daily γ becomes γ⁵ per trading week."
    }
  ],
  "flashcards": [
    {
      "q": "Why must the current position be part of the state in a trading problem with costs?",
      "a": "The cost $\\kappa|n'-n|$ depends on the old position $n$, and $r$ must be a function of (state, action). Without $n$ the process is not an MDP."
    },
    {
      "q": "Why is $I-\\gamma P^\\pi$ invertible?",
      "a": "$\\|(I-\\gamma P^\\pi)x\\|_\\infty\\ge\\|x\\|_\\infty-\\gamma\\|P^\\pi x\\|_\\infty\\ge(1-\\gamma)\\|x\\|_\\infty$, because each entry of $P^\\pi x$ is an average of $x$. So only $x=0$ is mapped to 0."
    },
    {
      "q": "What does a row of $(1-\\gamma)(I-\\gamma P^\\pi)^{-1}$ mean?",
      "a": "The discounted distribution of the state–action pairs visited when starting from that pair and then following $\\pi$."
    },
    {
      "q": "How do you get from \"best over all history-dependent policies\" to a one-step equation?",
      "a": "By the Markov property and the offset policy: after the first step, what remains of any policy is again a policy in the class, so the best continuation from $s'$ is worth $V^\\star(s')$ whatever the past."
    },
    {
      "q": "Prove $|\\max_af(a)-\\max_ag(a)|\\le\\max_a|f(a)-g(a)|$.",
      "a": "Let $a$ maximise $f$ and suppose $\\max f\\ge\\max g$. Then $\\max f-\\max g\\le f(a)-g(a)\\le\\max_{a'}|f(a')-g(a')|$. The other case is symmetric."
    },
    {
      "q": "Where does each factor in $2\\epsilon/(1-\\gamma)$ come from?",
      "a": "2: the greedy action may be overestimated by $\\epsilon$ while the optimal one is underestimated by $\\epsilon$. $1/(1-\\gamma)$: the mistake can be repeated at every step."
    },
    {
      "q": "When does an approximate $Q$ give an exactly optimal greedy policy?",
      "a": "It is enough that $\\|Q-Q^\\star\\|_\\infty$ is less than half of the smallest gap $V^\\star(s)-Q^\\star(s,a)$ over non-optimal actions. The condition is sufficient, not necessary: an error common to all actions of a state changes nothing."
    },
    {
      "q": "Does value iteration find an optimal policy in finitely many sweeps?",
      "a": "For any given finite MDP, yes: once the error is below half the smallest action gap. But the number of sweeps cannot be bounded in terms of $|\\mathcal S|,|\\mathcal A|,\\gamma$ alone (Feinberg &amp; Huang 2014), so it is not strongly polynomial."
    },
    {
      "q": "Why does policy iteration settle only at an optimal policy?",
      "a": "If $\\pi$ is greedy for $Q^\\pi$, then $Q^\\pi=r+\\gamma P^\\pi Q^\\pi=\\mathcal TQ^\\pi$. The fixed point of $\\mathcal T$ is unique, so $Q^\\pi=Q^\\star$."
    },
    {
      "q": "Policy iteration rejects action $b$ in state $s$. Is $b$ eliminated for good?",
      "a": "No. The rejection was relative to the current continuation policy. It is permanent only with a certificate, for example $A^\\pi(s,b)\\lt-\\frac{\\gamma}{1-\\gamma}\\max A^\\pi$."
    },
    {
      "q": "Why does an optimal finite-horizon policy depend on time even with constant $P$ and $r$?",
      "a": "The value of a state depends on the steps to go. An action that pays now and one that pays later are ranked differently when little time is left. At the last step only the immediate reward counts."
    },
    {
      "q": "Why is the primal LP for an MDP a minimisation?",
      "a": "Every feasible $V$ satisfies $V\\ge V^\\star$, and $V^\\star$ is feasible. So $V^\\star$ is the smallest feasible $V$."
    },
    {
      "q": "What are the dual variables of the MDP linear programme?",
      "a": "Up to the factor $1-\\gamma$, the discounted visit frequencies $d(s,a)$. Complementary slackness: only actions that attain the Bellman maximum are used."
    },
    {
      "q": "State the performance difference lemma in words.",
      "a": "New value minus old value equals $1/(1-\\gamma)$ times the average, over states visited by the <em>new</em> policy and its actions, of the <em>old</em> policy's advantage. The old policy must be stationary."
    },
    {
      "q": "Name the three sampling models of AJKS §1.4.",
      "a": "Episodic (reset to $s_0\\sim\\mu$, the agent must explore), generative model (ask for a sample at any $(s,a)$), offline (a fixed dataset of $(s,a,s',r)$)."
    },
    {
      "q": "Adding a constant $c$ to all rewards: when does it matter?",
      "a": "In a continuing discounted MDP every value moves by $c/(1-\\gamma)$ and no ranking changes. If the agent can end the episode, the constant pays for staying alive and can change the optimal policy."
    },
    {
      "q": "How is $\\gamma$ related to a random horizon?",
      "a": "If the process stops after each step with probability $1-\\gamma$, independently of everything else, the expected undiscounted total reward equals the discounted value."
    }
  ],
  "projects": [
    {
      "id": "rlt-mdp-p1",
      "title": "One trading MDP, three exact solvers and a certificate",
      "level": "core",
      "hours": "8–12",
      "goal": "Build a finite MDP for one asset with an autocorrelated signal and proportional trading costs, solve it by value iteration, policy iteration and linear programming, and prove numerically that the three answers agree. Then read the solution as a trader: the no-trade band, how it moves with cost and persistence, and the shadow price of a turnover budget. You may let an AI assistant write the code. You must be able to explain every array and every check.",
      "data": "Simulation is enough: an AR(1) signal discretised on a grid. Optional: calibrate the persistence and the signal size from a public series, e.g. daily factor returns in the Ken French Data Library (https://mba.tuck.dartmouth.edu/pages/faculty/ken.french/data_library.html). Use public or personal data only, never employer data or code.",
      "steps": [
        "Model: signal z on a grid of 21 points in [−3, 3] with AR(1) persistence ρ = 0.9 and unit variance (transition probabilities from normal cell probabilities), position n in {−1, −0.75, …, 1}, action = next position n', reward α z n' − κ|n' − n| with α = 2 bp, γ = 0.98. The state is (z, n): 189 states, 9 actions. Write down why the reward may leave [0, 1] without changing any optimal policy.",
        "Value iteration: stop with the two-sided bounds (cheatsheet), not after a fixed number of sweeps. Record the number of sweeps at a tolerance of 1e-8 and compare it with the number that AJKS Theorem 1.12 would ask for after rescaling the reward to [0, 1].",
        "Policy iteration: exact evaluation by a linear solve, improvement only when an action is better by more than 1e-9 (otherwise ties can make it cycle). Log every action that is switched and later switched back.",
        "Linear programme: solve the primal with a generic LP solver, read the dual variables, and turn them into an occupancy measure and a policy.",
        "For κ in {0, 2, 5, 10, 20} bp plot the optimal next position against the signal for three current positions, and mark the signals for which it is optimal not to trade.",
        "Add the constraint E_d|n' − n| ≤ C to the dual LP for a grid of C. Plot value against C and compare its slope with the multiplier. Find the states in which the constrained policy randomises.",
        "Compare with the myopic rule (γ = 0) and explain the difference in one sentence that contains the words 'persistence' and 'cost'."
      ],
      "deliverables": [
        "Solver code with tests.",
        "Table: κ × (sweeps, policy iterations, value agreement, average turnover).",
        "Figure: next position against signal, one panel per cost level.",
        "Figure: value against turnover budget, with multipliers.",
        "One page: what the no-trade band is and why it needs the position in the state."
      ],
      "acceptance": [
        "Policy iteration and value iteration values agree to 1e-7 in sup norm, and the LP solution agrees with them to 1e-5, for every κ.",
        "The occupancy measure is nonnegative, sums to 1 within 1e-6, and ⟨d, r⟩/(1−γ) equals μᵀV* to 1e-5.",
        "At every sweep of value iteration, the two-sided bounds contain the policy-iteration value in every state.",
        "With κ = 0 the policy does not depend on the current position. For κ > 0 the number of signal grid points at which a flat position stays flat never decreases as κ increases.",
        "Away from kinks, the slope of value against the turnover budget matches the multiplier within 2%, and an optimal vertex solution randomises in at most one visited state."
      ],
      "extensions": [
        "Replace the proportional cost by a quadratic one and compare the shape of the policy: a band against partial adjustment, as in Gârleanu & Pedersen (2013).",
        "Make the signal's persistence uncertain (two possible ρ values) and compare the policy for the average ρ with the policy that is best in the worse case."
      ]
    },
    {
      "id": "rlt-mdp-p2",
      "title": "How much does a wrong Q cost? Auditing the error-amplification bound with small data",
      "level": "stretch",
      "hours": "12–18",
      "goal": "Estimate the transition probabilities of a small regime MDP from N days of data, plan as if the estimate were true, and measure three things against the known truth: the error of Q, the loss of the greedy policy, and the bound 2‖Q̂−Q*‖/(1−γ). Explain the distance between bound and loss with action gaps and with the performance difference lemma.",
      "data": "Fit the 'true' model once on a long public series (for example daily market or momentum factor returns from the Ken French Data Library, cut into 5 signal regimes), then treat the fitted chain as the truth and simulate from it. Without a known truth the loss cannot be measured. Use public or personal data only, never employer data or code.",
      "steps": [
        "Fit a 5-state chain for the regime and a mean reward per regime. Combine it with positions {−1, 0, 1} and a proportional cost into an MDP with 15 states and 3 actions. Solve it exactly.",
        "For N in {125, 500, 2000, 8000, 32000} simulated days and at least 200 repetitions, estimate the chain by counting, solve the estimated MDP and take its greedy policy. State how you handle a regime that was never visited.",
        "For each repetition compute ‖Q̂−Q*‖∞, the true loss V*−V^π̂ in the worst state, and the bound. Plot all three against N on log axes.",
        "Compute the action gap of each state under Q* and predict which states can be decided wrongly at each N. Compare the prediction with what happened.",
        "Decompose the loss of some wrong policies with the performance difference lemma, with π* as the baseline: for each state, visit frequency under the estimated policy times the advantage lost there.",
        "Choose costs at which two actions are nearly tied in some state and repeat. Then plan with a discount smaller than the true one and look for sample sizes at which the shorter horizon gives a smaller loss."
      ],
      "deliverables": [
        "Simulation code with fixed seeds.",
        "Figure: Q-error, loss and bound against N.",
        "Table: loss by state (visit frequency × advantage) for some wrong policies.",
        "One page: when would you act on the policy although the bound is useless?"
      ],
      "acceptance": [
        "The bound is never violated in any repetition (tolerance 1e-8).",
        "In every repetition in which ‖Q̂−Q*‖∞ is below half the smallest action gap, the loss is zero.",
        "The performance-difference decomposition reproduces V*(μ)−V^π̂(μ) to 1e-8.",
        "For N ≥ 2000 the average Q-error falls with N with a log–log slope between −0.35 and −0.7 (square-root convergence predicts −0.5).",
        "The report states, for each N, the share of repetitions with zero loss and the median ratio of bound to loss among the others."
      ],
      "extensions": [
        "Replace the plug-in estimate by one that shrinks the transition matrix towards its stationary distribution, and check whether the loss or only the Q-error improves.",
        "Let the true chain change half-way through the sample and measure how the best planning discount moves."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The planning theory of finite MDPs is old and mostly complete. Current work uses it in several ways: to explain why shorter horizons help with little data, to understand how errors in a learned value function become losses (and why the Bellman error is a poor proxy for them), to build off-policy methods on the dual linear programme and occupancy measures, and to settle how many samples planning needs. The first modelling step, that one scalar Markov reward describes the goal, is itself under debate. In finance, the classical models of trading with costs are the benchmark that learned policies must beat.",
    "threads": [
      {
        "title": "The discount factor as a regulariser",
        "why": "With an estimated model, planning with a smaller discount than the true one limits how many policies can look optimal, and so limits overfitting. Jiang et al. prove a bound with this trade-off and show it in random MDPs. Amit et al. show for several temporal-difference methods that a lower discount is equivalent to an explicit regularisation term. The open point is how to choose the planning horizon from data.",
        "refs": [
          {
            "label": "Jiang, Kulesza, Singh & Lewis (2015) — The dependence of effective planning horizon on model accuracy",
            "url": "https://web.eecs.umich.edu/~baveja/Papers/gamma-AAMAS-final.pdf"
          },
          {
            "label": "Amit, Meir & Ciosek (2020) — Discount factor as a regularizer in reinforcement learning",
            "url": "https://arxiv.org/abs/2007.02040"
          }
        ]
      },
      {
        "title": "From value error to policy loss",
        "why": "The factor in the Q-error bound is attained in the worst case. With an error at every iteration it grows to 2γ/(1−γ)², which is also tight for stationary policies; Scherrer and Lesner show that non-stationary policies reduce it. Fujimoto et al. show that the Bellman error is only weakly related to the value error. Bellemare et al. change the operator to enlarge the gap between the best and the other actions.",
        "refs": [
          {
            "label": "Scherrer & Lesner (2012) — On the use of non-stationary policies for stationary infinite-horizon Markov decision processes",
            "url": "https://arxiv.org/abs/1211.6898"
          },
          {
            "label": "Fujimoto, Meger, Precup, Nachum & Gu (2022) — Why should I trust you, Bellman? The Bellman error is a poor replacement for value error",
            "url": "https://arxiv.org/abs/2201.12417"
          },
          {
            "label": "Bellemare, Ostrovski, Guez, Thomas & Munos (2015) — Increasing the action gap: new operators for reinforcement learning",
            "url": "https://arxiv.org/abs/1512.04860"
          }
        ]
      },
      {
        "title": "How many iterations does policy iteration need?",
        "why": "For a fixed discount, Ye proved that policy iteration is strongly polynomial, and Hansen, Miltersen and Zwick removed a factor of the number of states from his bound. Value iteration is not strongly polynomial (Feinberg and Huang give a three-state example). Without discounting, under the total-reward and average-reward criteria, Fearnley proves exponential lower bounds for policy iteration. So the discount does real work in the positive results.",
        "refs": [
          {
            "label": "Ye (2011) — The simplex and policy-iteration methods are strongly polynomial for the Markov decision problem with a fixed discount rate",
            "url": "https://doi.org/10.1287/moor.1110.0516"
          },
          {
            "label": "Hansen, Miltersen & Zwick (2010) — Strategy iteration is strongly polynomial for 2-player turn-based stochastic games with a constant discount factor",
            "url": "https://arxiv.org/abs/1008.0530"
          },
          {
            "label": "Feinberg & Huang (2014) — The value iteration algorithm is not strongly polynomial for discounted dynamic programming",
            "url": "https://arxiv.org/abs/1312.6832"
          },
          {
            "label": "Fearnley (2010) — Exponential lower bounds for policy iteration",
            "url": "https://arxiv.org/abs/1003.3418"
          }
        ]
      },
      {
        "title": "Occupancy measures and the dual LP in off-policy learning",
        "why": "In the dual variables a policy's value is linear, so off-policy evaluation reduces to estimating the ratio between the target occupancy and the data distribution. DualDICE estimates that ratio from logged data without knowing the policy that produced them. Nachum and Dai present the wider family of methods through convex duality.",
        "refs": [
          {
            "label": "Nachum, Chow, Dai & Li (2019) — DualDICE: behavior-agnostic estimation of discounted stationary distribution corrections",
            "url": "https://arxiv.org/abs/1906.04733"
          },
          {
            "label": "Nachum & Dai (2020) — Reinforcement learning via Fenchel–Rockafellar duality",
            "url": "https://arxiv.org/abs/2001.01866"
          }
        ]
      },
      {
        "title": "Samples needed to plan with an estimated model",
        "why": "With a generative model, the plain plug-in approach (estimate P by counting, then plan) is minimax optimal. The proofs refine the crude chain of this chapter, from model error to value error to policy loss. A later module proves the first versions.",
        "refs": [
          {
            "label": "Agarwal, Kakade & Yang (2019) — Model-based reinforcement learning with a generative model is minimax optimal",
            "url": "https://arxiv.org/abs/1906.03804"
          },
          {
            "label": "Li, Wei, Chi & Chen (2020) — Breaking the sample size barrier in model-based reinforcement learning with a generative model",
            "url": "https://arxiv.org/abs/2005.12900"
          }
        ]
      },
      {
        "title": "Dynamic trading as a control problem",
        "why": "With quadratic costs and mean-reverting signals the optimal policy has a closed form, and signals that decay fast get less weight. That solution is a natural benchmark for learned trading policies. The survey by Hambly, Xu and Yang maps where reinforcement learning has been applied in finance.",
        "refs": [
          {
            "label": "Gârleanu & Pedersen (2013) — Dynamic trading with predictable returns and transaction costs",
            "url": "https://doi.org/10.1111/jofi.12080"
          },
          {
            "label": "Hambly, Xu & Yang (2023) — Recent advances in reinforcement learning in finance",
            "url": "https://doi.org/10.1111/mafi.12382"
          }
        ]
      }
    ],
    "openQuestions": [
      "How should the planning discount be chosen from one short, non-stationary history, where cross-validation over time blocks has very few independent folds?",
      "Which computable quantity predicts the loss of a greedy policy better than the sup-norm error of Q or the Bellman error, without knowing Q*?",
      "How large are action gaps in realistic trading MDPs with costs, and do they shrink faster than estimation error when the state is made richer?",
      "Which risk objectives of a portfolio manager (Sharpe ratio, drawdown limit) can be written as a Markov reward on a slightly larger state, and what does the larger state cost in data?",
      "When your own trades move prices, which parts of a logged dataset still describe the MDP in which the new policy will run?"
    ],
    "brainstorm": [
      "Write the state, action, reward and discount of a strategy you know well. Which component would you defend least confidently in front of a referee?",
      "Take a rule change that was once tested alone and rejected. Which other change could reverse the verdict, in the sense of policy iteration switching an action back?",
      "Convert the decay of a public signal into an effective horizon and compare it with the 1/(1−γ) implied by how you would penalise turnover.",
      "Express a turnover or capacity limit as a linear constraint on the occupancy measure. What does its multiplier say about the marginal value of capacity?",
      "Which of your tests measure the advantage in the old rule's states, and which measure the true performance difference?"
    ]
  }
}
);
