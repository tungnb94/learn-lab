LAB.extend("rlt-sample", {
  "questions": [
    {
      "id": "rlt-sample-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>The classical simulation bound says that a one-step model error $\\max_{s}\\|P^\\pi(\\cdot\\mid s)-\\widehat P^\\pi(\\cdot\\mid s)\\|_1\\le2\\eta$ costs at most $\\gamma\\eta/(1-\\gamma)^2$ in value, for rewards in $[0,1]$. For $\\gamma=0.99$ and $\\eta=0.1$ this is $990$, although no value exceeds $100$.</p><ol><li>Couple the two chains so that they stay together as long as possible. Show that they still agree at time $t$ with probability at least $(1-\\eta)^t$.</li><li>Deduce $$|V^\\pi-\\widehat V^\\pi|\\le\\frac1{1-\\gamma}-\\frac1{1-\\gamma(1-\\eta)}=\\frac{\\gamma\\eta}{(1-\\gamma)(1-\\gamma(1-\\eta))}.$$</li><li>Find a two-state pair of models that attains equality.</li><li>For which $\\eta$ is the classical bound a good approximation? Which step of the classical proof loses the rest?</li></ol>",
      "whyItMatters": "Papers on model-based RL quote the quadratic-horizon bound constantly. Knowing when it is tight tells you whether a stated guarantee says anything about a long-horizon problem.",
      "hints": [
        "Two distributions at total variation distance at most $\\eta$ can be coupled so that the draws are equal with probability at least $1-\\eta$.",
        "Before the first separation the rewards collected are identical. After it, the per-step difference is at most 1.",
        "For equality, separation should happen at the full rate $\\eta$ and be permanent, with reward 1 on one side and 0 on the other."
      ],
      "keyPoints": [
        "Total variation is half the $\\ell_1$ distance. While the chains are together they can be coupled to stay together with probability at least $1-\\eta$, so $\\Pr(\\text{together at }t)\\ge(1-\\eta)^t$ by the Markov property and induction.",
        "The expected reward difference at time $t$ is at most $1-(1-\\eta)^t$. Summing $\\gamma^t(1-(1-\\eta)^t)$ gives the closed form.",
        "Equality: the true model stays for ever in a state with reward 1, the fitted model leaves it with probability $\\eta$ for an absorbing state with reward 0.",
        "The classical bound is accurate when $\\gamma\\eta\\ll1-\\gamma$, that is when $\\eta$ times the effective horizon is small. Values for $\\gamma=0.99$: $\\eta=0.01$ gives $49.7$ against $99$; $\\eta=0.1$ gives $90.8$ against $990$.",
        "The recursion charges a fresh error $\\gamma\\eta/(1-\\gamma)$ at every step, as if the fitted chain could go wrong again after it has already gone wrong."
      ],
      "followUps": [
        "Add a reward error $\\epsilon_r$ and recover Theorem 1 of Lobel and Parr.",
        "With only $N$ samples per pair, $\\eta$ scales like $\\sqrt{|\\mathcal S|/N}$. For $\\gamma=0.99$, how large must $N/|\\mathcal S|$ be before the two bounds agree within a factor of 2?"
      ],
      "source": {
        "label": "Lobel & Parr (2024) — An optimal tightness bound for the simulation lemma, Theorem 1; AJKS Lemma 2.2",
        "url": "https://arxiv.org/abs/2406.16249",
        "relation": "adapted from"
      }
    },
    {
      "id": "rlt-sample-q2",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>\"A better model gives a better policy\" is the working assumption of most simulator projects. Break it in both directions.</p><ol><li><strong>Bad model, perfect plan.</strong> Construct an MDP and a fitted $\\widehat P$ with $\\|P(\\cdot\\mid s,a)-\\widehat P(\\cdot\\mid s,a)\\|_1=2$ (the maximum) for at least one pair, but $\\widehat Q^\\star=Q^\\star$.</li><li><strong>Good model, bad plan.</strong> For a given small $\\eta$, construct an MDP and a $\\widehat P$ with $\\ell_1$ error at most $2\\eta$ in every row for which $\\widehat\\pi^\\star$ loses at least a constant fraction of $1/(1-\\gamma)$. How must $\\eta$ relate to $1-\\gamma$?</li><li><strong>Same value error, worse plan.</strong> We drew random dense MDPs with $|\\mathcal A|=4$, $\\gamma=0.9$ and 50 samples per pair. From 10 to 160 states the average $\\|Q^\\star-\\widehat Q^\\star\\|_\\infty$ stayed between about $0.08$ and $0.09$, but the average worst-state loss of $\\widehat\\pi^\\star$ rose from about $0.01$ to $0.05$. Propose a mechanism and a test for it.</li></ol>",
      "whyItMatters": "Simulators are usually judged by next-step fit. The right yardstick is the error against the value function, and even that does not settle how good the resulting policy is.",
      "hints": [
        "For (1): two states with the same value are interchangeable for planning.",
        "For (2): make a small leak probability decide between a safe action and a slightly better-looking one.",
        "For (3): the loss is a maximum over states of something that is zero unless an action ranking flips. How many chances to flip are there?"
      ],
      "keyPoints": [
        "(1) Let states $x,y$ have the same optimal value (for example identical rewards and transitions). If $P$ sends $(s,a)$ to $x$ and $\\widehat P$ sends it to $y$, the row error is 2 but $(P-\\widehat P)V^\\star=0$. The component-wise bounds then give $\\widehat Q^\\star=Q^\\star$.",
        "(2) One state with a risky action (reward 1, leaks to a zero-reward absorbing state with probability $\\eta$) and a safe action worth $c/(1-\\gamma)$. If $\\widehat P$ misses the leak, $\\widehat\\pi^\\star$ takes the risky action for every $c\\lt1$ and earns only $1/(1-\\gamma(1-\\eta))$.",
        "The loss is a constant fraction of $1/(1-\\gamma)$ once $\\eta$ is of order $1-\\gamma$ or larger and $c$ is close to 1. \"Small\" model error must be measured against $1-\\gamma$.",
        "(3) A state contributes only if its best action is overtaken, which needs an action gap of the size of the error. With more states the smallest gaps over the state space shrink and there are more chances for a flip, so the maximum loss and the number of wrong states rise, even if the share of wrong states does not. The bound $2e/(1-\\gamma)=1.6$ is respected throughout.",
        "Test: record gaps and flips. Conditional on the gap, the flip rate should not depend on $|\\mathcal S|$; rewards drawn so that gaps are bounded below should remove the effect. In our runs (40 MDPs per size) the share of states with a wrong action stayed near 4–5% and the loss averaged over states near $0.007$–$0.008$, while the smallest gap fell from about $0.023$ to $0.002$. The growth is an effect of taking the maximum."
      ],
      "followUps": [
        "Can value equivalence be used as a training loss when $V^\\star$ is unknown? What goes wrong if you plug in $\\widehat V^\\star$?",
        "How would the picture in (3) change if you reported loss from a fixed start distribution instead of the worst state?"
      ],
      "source": {
        "label": "AJKS §2.1–2.2; Grimm, Barreto, Singh & Silver (2020) — The value equivalence principle for model-based RL",
        "url": "https://arxiv.org/abs/2011.03506",
        "relation": "motivated by"
      }
    },
    {
      "id": "rlt-sample-q3",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>A team fits a tabular fill-and-impact model to one year of its own orders, computes the optimal execution policy $\\widehat\\pi^\\star$ in the fitted MDP $\\widehat M$, and reports:</p><ol><li>\"The policy saves $\\widehat V^{\\widehat\\pi^\\star}-\\widehat V^{\\text{old}}$ per order. This is computed exactly by dynamic programming, so there is no simulation noise.\"</li><li>\"With $N$ observations per state-action pair on average, the crude value bound (Proposition 2.4) gives a 95% guarantee on $\\|Q^\\star-\\widehat Q^\\star\\|_\\infty$.\"</li><li>\"The guarantee also covers the policy, since $\\widehat\\pi^\\star$ is greedy for $\\widehat Q^\\star$.\"</li></ol><p>Criticise each claim. For the first, decompose $\\widehat V^{\\widehat\\pi^\\star}-V^{\\widehat\\pi^\\star}$ into three terms and say which ones have a sign.</p>",
      "whyItMatters": "Optimising on a fitted model and scoring on the same model is the RL version of an in-sample backtest. The structure of the bias is known, and so is the correct way to report.",
      "hints": [
        "Insert $\\widehat V^{\\pi^\\star}$ and $V^{\\pi^\\star}=V^\\star$ between the two ends.",
        "What sampling scheme does the proposition assume, and who chose the actions in the order data?",
        "Compare a bound on $\\|Q^\\star-\\widehat Q^\\star\\|_\\infty$ with one on $V^\\star-V^{\\widehat\\pi^\\star}$."
      ],
      "keyPoints": [
        "$\\widehat V^{\\widehat\\pi^\\star}-V^{\\widehat\\pi^\\star}=[\\widehat V^{\\widehat\\pi^\\star}-\\widehat V^{\\pi^\\star}]+[\\widehat V^{\\pi^\\star}-V^{\\pi^\\star}]+[V^{\\star}-V^{\\widehat\\pi^\\star}]$. The first and third are nonnegative by optimality in $\\widehat M$ and in $M$. The middle one is the estimation error of a fixed policy and has no fixed sign.",
        "Exact dynamic programming removes Monte Carlo noise but not estimation error. Even a fixed policy is biased, because $V^\\pi$ is a nonlinear function of $P$: in the running example with 10 draws for $(w,b)$ and the rest known, $\\mathbb E\\widehat V^{\\pi^\\star}(w)\\approx6.00$ against the true $6.16$.",
        "The proposition needs $N$ independent draws for every pair, not on average, chosen without looking at outcomes. Order data has uneven counts, actions chosen by the old policy (often on information not in the state), serial dependence, and a $P$ that reacts to the desk's own trading.",
        "The value guarantee does not transfer for free: the general conversion is $V^\\star-V^{\\widehat\\pi^\\star}\\le2\\|Q^\\star-\\widehat Q^\\star\\|_\\infty/(1-\\gamma)$. The extra factor can be removed, but by a separate argument that needs samples independent across states, which one path of orders does not give.",
        "Better report: split the data, plan on one part, evaluate the policy on a model fitted to the other part or with off-policy evaluation, give intervals, and use a pessimistic model where counts are small."
      ],
      "followUps": [
        "Does planning on one half and evaluating on the other remove the bias entirely? Consider the nonlinearity of $V^\\pi$ in $P$ and model misspecification.",
        "Relate the first bracket to the deflated Sharpe ratio: what plays the role of the number of trials?"
      ],
      "source": {
        "label": "Mannor, Simester, Sun & Tsitsiklis (2007) — Bias and variance approximation in value function estimates; AJKS §2.2",
        "url": "https://doi.org/10.1287/mnsc.1060.0614",
        "relation": "motivated by"
      }
    },
    {
      "id": "rlt-sample-q4",
      "type": "predict",
      "difficulty": 3,
      "prompt": "<p>You are judged with discount $\\gamma_e$ (horizon $H=1/(1-\\gamma_e)$), but the model is estimated from $n$ samples per pair, and you may <em>plan</em> with a smaller $\\gamma$. Jiang, Kulesza, Singh and Lewis (2015) show that the loss is at most</p>$$\\underbrace{\\frac{\\gamma_e-\\gamma}{(1-\\gamma_e)(1-\\gamma)}}_{\\text{short-sightedness}}+\\underbrace{\\frac{2}{(1-\\gamma)^2}\\sqrt{\\frac{L}{2n}}}_{\\text{model error}},\\qquad R_{\\max}=1,$$<p>with high probability, where $L$ is a log term that grows with the number of policies that can be optimal at $\\gamma$.</p><ol><li>Predict the shape of the loss as a function of $\\gamma$ for small and for large $n$, and which way the best $\\gamma$ moves.</li><li>Prove the first term. Then set $x=1/(1-\\gamma)$, treat $L$ as constant, and minimise the bound: what is the best planning horizon $x^\\star$ as a function of $n$?</li><li>Put in $|\\mathcal S|=10$, $|\\mathcal A|=2$, all $2^{10}$ policies, $\\delta=0.05$ and $n=20$, with $L=\\log(2|\\mathcal S||\\mathcal A|\\cdot2^{10}/\\delta)$. What does the number say about using the bound to choose $\\gamma$?</li><li>What is lost when you compare this with a shorter holding period for a signal with a decaying forecast?</li></ol>",
      "whyItMatters": "It turns the discount factor into a regularisation parameter, and gives a reason other than computing cost for planning with a short horizon when history is short.",
      "hints": [
        "For the first term compare $V^\\pi$ at the two discounts for the same policy: rewards are in $[0,1]$ and $\\sum_t(\\gamma_e^t-\\gamma^t)$ is explicit.",
        "The first term equals $H-x$.",
        "Minimise $H-x+2sx^2$ with $s=\\sqrt{L/(2n)}$."
      ],
      "keyPoints": [
        "For a fixed policy $0\\le V^\\pi_{\\gamma_e}-V^\\pi_\\gamma\\le\\sum_t(\\gamma_e^t-\\gamma^t)=H-x$. Hence $V^{\\star}_{\\gamma_e}\\le V^\\star_\\gamma+H-x$, and the policy $\\pi_\\gamma$ optimal at $\\gamma$ satisfies $V^\\star_\\gamma\\le V^{\\pi_\\gamma}_{\\gamma_e}$, so it loses at most $H-x$ at $\\gamma_e$.",
        "The loss is U-shaped for small $n$; as $n$ grows the second term shrinks and the minimum moves to larger $\\gamma$, up to $\\gamma_e$.",
        "$x^\\star=\\frac1{4s}=\\frac14\\sqrt{2n/L}$, capped to $[1,H]$. The best horizon grows like $\\sqrt n$.",
        "$L\\approx13.6$ and $n=20$ give $x^\\star\\approx0.43\\lt1$, so the bound would choose $\\gamma=0$. A planning horizon of 10 would need $n\\approx10{,}900$. Use the bound for the direction of the effect and choose $\\gamma$ by validation.",
        "Analogy: both shorten the horizon because long-horizon inputs are noisy. Difference: shrinking $\\gamma$ changes all decisions uniformly, while alpha decay is a property of the signal, and the error could instead be reduced where it occurs by shrinking the transition estimates."
      ],
      "followUps": [
        "$L$ itself falls as $\\gamma$ falls, because fewer policies can be optimal. Does that strengthen or weaken the effect?",
        "Design a cross-validation scheme for the planning discount when the data is a single path."
      ],
      "source": {
        "label": "Jiang, Kulesza, Singh & Lewis (2015) — The dependence of effective planning horizon on model accuracy, Theorem 2",
        "url": "https://nanjiang.cs.illinois.edu/files/gamma-AAMAS-final.pdf",
        "relation": "adapted from"
      }
    },
    {
      "id": "rlt-sample-q5",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>A market simulator costs real money per call. You want $V^{\\pi^\\star}(s_0)$ and the policy, not $\\widehat P$, and you may spread $n$ calls over the pairs $(s,a)$ as you like.</p><ol><li>Linearise the simulation lemma around the truth and show that for a fixed deterministic policy $$\\mathrm{Var}\\big(\\widehat V^\\pi(s_0)\\big)\\approx\\gamma^2\\sum_{s}g(s)^2\\,\\frac{\\mathrm{Var}_{P(\\cdot\\mid s,\\pi(s))}(V^\\pi)}{N(s,\\pi(s))},$$ where $g(s)=\\sum_t\\gamma^t\\Pr(s_t=s\\mid s_0)$.</li><li>Find the allocation that minimises this for a fixed total $n$.</li><li>Apply it to the running example of the subject (states $w,h$; $\\gamma=0.9$; $\\pi^\\star=(b,a)$; $s_0=w$), where $g(w)=3.836$ and $g(h)=6.164$. How does it compare with equal calls on all four pairs?</li><li>The optimal allocation gives zero calls to actions $\\pi^\\star$ does not take. Why is that wrong for planning? Design a two-stage scheme that fixes it, and say what it assumes.</li></ol>",
      "whyItMatters": "Uniform sampling is a proof device. In practice calls, experiments and trades are expensive, and the simulation lemma tells you where they pay.",
      "hints": [
        "To first order replace the fitted resolvent by the true one: $\\widehat V^\\pi-V^\\pi\\approx\\gamma(I-\\gamma P^\\pi)^{-1}(\\widehat P^\\pi-P^\\pi)V^\\pi$. Rows are sampled independently.",
        "Minimise $\\sum_ic_i^2/N_i$ subject to $\\sum_iN_i=n$: Lagrange multiplier, or Cauchy–Schwarz.",
        "In the example the one-step variance is $0.25\\,D^2$ at $(w,b)$ and $0.16\\,D^2$ at $(h,a)$, with $D=V^\\star(h)-V^\\star(w)=100/73$."
      ],
      "keyPoints": [
        "The rows are independent and unbiased, so variances add with weights $g(s)^2$. The neglected term is the product of two errors, of order $1/N$.",
        "Optimal: $N(s)\\propto g(s)\\sigma(s)$ with $\\sigma^2=\\mathrm{Var}_P(V^\\pi)$ (Neyman allocation), and minimum variance $\\frac{\\gamma^2}{n}\\big(\\sum_sg(s)\\sigma(s)\\big)^2$.",
        "Example: shares $0.4375$ for $(w,b)$ and $0.5625$ for $(h,a)$. Variance times $n$: $29.2$ at the optimum, $29.7$ with equal calls on these two pairs, $59.3$ with equal calls on all four. Not sampling irrelevant pairs matters far more than fine-tuning the split.",
        "To know that an action is not optimal you must sample it. The sample need is governed by its gap: enough calls to separate $Q(s,a)$ from $V(s)$, roughly variance over squared gap. Two stages: a uniform pilot to estimate gaps, visits and variances, then calls to reduce policy uncertainty first and value uncertainty second.",
        "Assumptions to state: the pilot finds the relevant states, the model is stationary between stages, and confidence statements account for the reuse of the pilot data."
      ],
      "followUps": [
        "Relate the second stage to best-arm identification and to the upper-confidence idea of a later module.",
        "Which of these ideas survive if you cannot choose (s,a), only a policy to run?"
      ],
      "source": {
        "label": "Original, built on AJKS Lemma 2.2 and classical Neyman allocation",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "rlt-sample-q6",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>The step from §2.1 to §2.2 has a twin in portfolio construction. Let returns be i.i.d. $N(0,\\Sigma)$ with known mean zero, $n$ assets, $T$ observations, $S$ the sample second-moment matrix.</p><ol><li>For a <em>fixed</em> portfolio $w$, find the relative standard error of $w^TSw$ and show that it does not depend on $n$. Which statement of the chapter is this?</li><li>For the estimated minimum-variance portfolio $\\widehat w$, the in-sample variance is on average $(T-n+1)/T$ times the true minimum, and the true variance of $\\widehat w$ is on average $(T-1)/(T-n)$ times the true minimum. Evaluate at $n=50$, $T=100$ and match the two ratios with terms in the decomposition of $\\widehat V^{\\widehat\\pi^\\star}-V^{\\widehat\\pi^\\star}$ into optimism, estimation error and policy loss.</li><li>AJKS avoid the collapse by comparing with the fixed vector $V^\\star$. Why does the same trick not rescue the portfolio when $n$ is close to $T$?</li><li>Merton (1980) shows that the precision of a mean return estimate depends on the calendar length of the sample and not on the sampling frequency, unlike the variance. What does this imply for learning $r$ and $P$ of a trading MDP from high-frequency data?</li></ol>",
      "whyItMatters": "It links a theorem about RL to facts you already use, and shows exactly where the analogy stops.",
      "hints": [
        "$T\\,w^TSw/(w^T\\Sigma w)\\sim\\chi^2_T$.",
        "The in-sample shortfall is optimism; the out-of-sample excess is policy loss.",
        "How large is the class over which each problem optimises, and does the objective separate state by state?"
      ],
      "keyPoints": [
        "Relative standard error $\\sqrt{2/T}$ ($0.14$ for $T=100$), free of $n$: one fixed direction, as $(P-\\widehat P)V^\\star$ is one fixed function. Learning all of $\\Sigma$ in operator norm needs $T\\gg n$, as learning all of $P$ needs $N\\gg|\\mathcal S|$.",
        "At $n=50,T=100$: in-sample $0.51$, out-of-sample $1.98$. The first is the optimism from optimising on the estimate, the second the loss of the chosen policy; both have a definite sign, as in RL.",
        "In a tabular MDP the optimisation is over a finite set of actions in each state, the greedy step is monotone, and the errors enter through a sup norm of bounded averages, so the cost is logarithmic. In the portfolio the decision is a continuous $n$-dimensional vector acting on an inverse, and the number of free directions grows with $n$.",
        "Moreover $\\widehat w$ moves in exactly the directions where $S$ is too small. Constraints or shrinkage reduce the class, the counterpart of planning with a smaller $\\gamma$.",
        "High-frequency data can pin down variances and short-horizon transition probabilities, but not mean rewards or slow regime transitions: these need calendar time or many independent episodes."
      ],
      "followUps": [
        "Add a gross-leverage bound. Which quantity in the MDP bound does it resemble: the range of V, the size of the action set or the discount?",
        "Write the minimum-variance problem as a one-state MDP with a continuous action. Which step in the proof of the crude value bound fails first?"
      ],
      "source": {
        "label": "Original, using Merton (1980) — On estimating the expected return on the market, and AJKS §2.2",
        "url": "https://doi.org/10.1016/0304-405X(80)90007-0",
        "relation": "original"
      }
    },
    {
      "id": "rlt-sample-q7",
      "type": "debate",
      "difficulty": 2,
      "prompt": "<p>In 2019 Kaiser and co-authors reported that SimPLe, which learns a video model of Atari games and trains the policy inside it, beats state-of-the-art model-free methods in most games when only 100,000 real interactions are allowed. Van Hasselt, Hessel and Aslanides replied that experience replay shares important traits with a model, that replay-based agents should be competitive or better when the parametric model is only used to generate transitions from observed states, and that such an agent attained better data efficiency on Atari than prior results with parametric models.</p><ol><li>In the tabular setting, compare the plug-in model $\\widehat P$ with replaying the stored transitions uniformly until convergence. What is the difference?</li><li>What can a parametric model do that replay cannot, and what new error does it bring? Use the simulation lemma.</li><li>For a trading problem with one path of data, which side do you take for (i) an execution policy with thousands of similar episodes, (ii) a monthly allocation policy with 30 years of data?</li></ol>",
      "whyItMatters": "The choice between a fitted simulator and direct learning from stored data is the first design decision of any RL project in finance.",
      "hints": [
        "Fitted Q-iteration on the stored transitions solves a Bellman equation. For which MDP?",
        "Generalisation to unseen (s,a) is where the two approaches part.",
        "Ask which one gives you counterfactuals, and how you would check them."
      ],
      "keyPoints": [
        "Tabular case: replaying all stored transitions to convergence solves the Bellman optimality equation of the empirical MDP, so it returns the same $\\widehat Q^\\star$ as planning in $\\widehat P$ (if every pair has been visited). The debate only starts with function approximation, limited computation or planning from unvisited states.",
        "A parametric model can plan forward from the current state, answer counterfactuals and use structure (symmetries, known accounting of inventory and cash). Its bias does not vanish with more computation, and by the simulation lemma it accumulates along the rollout, which is why short rollouts are common.",
        "The reply's empirical point is about fair comparison: hold real interactions fixed and give both methods similar computation and tuning.",
        "Execution: many episodes and known mechanics favour a semi-parametric model (exact accounting, estimated impact) checked by replay. Monthly allocation: about 360 observations support neither a rich model nor deep replay; use a small structured model with priors and report parameter uncertainty."
      ],
      "followUps": [
        "Design an experiment on a simulated market in which the parametric model must lose, and one in which it must win.",
        "MBPO branches short model rollouts from real states. Which side of the debate does that support?"
      ],
      "source": {
        "label": "van Hasselt, Hessel & Aslanides (2019) — When to use parametric models in reinforcement learning?",
        "url": "https://arxiv.org/abs/1906.05243",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Learning a parametric model and training inside it is the way to data efficiency: SimPLe outperforms model-free methods in most Atari games at 100,000 interactions.",
          "refs": [
            {
              "label": "Kaiser et al. (2019) — Model-based reinforcement learning for Atari",
              "url": "https://arxiv.org/abs/1903.00374"
            }
          ]
        },
        {
          "position": "If the model only generates fictional transitions from observed states, replay-based learning should be competitive or better, and a replay-based agent was more data-efficient than prior parametric-model results on Atari.",
          "refs": [
            {
              "label": "van Hasselt, Hessel & Aslanides (2019) — When to use parametric models in reinforcement learning?",
              "url": "https://arxiv.org/abs/1906.05243"
            }
          ]
        }
      ]
    }
  ],
  "projects": [
    {
      "id": "rlt-sample-r1",
      "title": "Replicate Jiang et al. (2015): the best planning horizon grows with the amount of data",
      "level": "replication",
      "hours": "6–10",
      "paper": {
        "label": "Jiang, Kulesza, Singh & Lewis (2015) — The dependence of effective planning horizon on model accuracy (AAMAS)",
        "url": "https://nanjiang.cs.illinois.edu/files/gamma-AAMAS-final.pdf"
      },
      "goal": "Reproduce Figures 3 and 4 of the paper: the planning loss of the certainty-equivalent policy is U-shaped in the discount factor used for planning, and the best discount factor rises with the number of trajectories. Then connect the shape to the two terms of Theorem 2.",
      "data": "Fully simulated, as in the paper: random MDPs with 10 states and 2 actions; for each (s,a) 5 random successor states with uniform weights normalised to 1; mean rewards uniform on [0,1]; reward noise with standard deviation 0.1; evaluation discount 0.99.",
      "steps": [
        "Generate the MDPs and, for each, datasets of n ∈ {5, 10, 20, 50} trajectories of length 10 with uniform random initial states and actions.",
        "Fit the maximum-likelihood model. For pairs never visited use reward 0.5 and uniform transitions, as the paper does.",
        "For each planning discount in {0, 0.1, …, 0.9, 0.99} compute the optimal policy of the fitted model and its exact loss in the true MDP at discount 0.99, averaged over states.",
        "Compute the best discount in two ways: per dataset with random tie-breaking and then averaged, and per MDP from the loss curve averaged over datasets. In our pilot the first definition reproduced the levels of the paper's Figure 4 and the second gave lower values at small n.",
        "Repeat with the state-action counts balanced (n draws per pair) and compare with the trajectory data.",
        "Overlay the two terms of Theorem 2 and comment on their size relative to the measured loss."
      ],
      "deliverables": [
        "Seeded code with an exact solver.",
        "Figure: loss against planning discount for the four dataset sizes, with confidence intervals.",
        "Figure: average best discount against the number of trajectories for both definitions, next to values read from the paper's Figure 4.",
        "Half a page on why the bound has the right shape but the wrong size."
      ],
      "acceptance": [
        "With at least 100 MDPs and 50 datasets each, the average loss at n = 5 is lower at a planning discount of 0.3 than at 0 and at 0.99.",
        "The average best discount increases strictly from n = 5 to n = 50 under both definitions.",
        "Under the per-dataset definition the four averages are within 0.05 of the values read from Figure 4 (about 0.44, 0.49, 0.55 and 0.61).",
        "All policy losses are nonnegative up to 1e-9, an automatic check on the solver."
      ],
      "extensions": [
        "Replace the smaller discount by a Dirichlet prior on the transitions and compare the best achievable loss.",
        "Repeat with slowly drifting transition probabilities, closer to market data, and see whether the best horizon still grows with n."
      ]
    }
  ],
  "problems": [
    {
      "id": "rlt-sample-x1",
      "title": "A finite-horizon simulation lemma, in both directions",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "AJKS Lemma 2.2, transferred to the finite-horizon setting of §1.2 and §2.3.2",
        "url": "https://rltheorybook.github.io/",
        "relation": "motivated by"
      },
      "stem": "<p>Two finite-horizon MDPs $M$ and $\\widehat M$ share states, actions and the horizon $H$, but have transitions $P_h,\\widehat P_h$ and rewards $r_h,\\widehat r_h$, $h=0,\\dots,H-1$. There is no discount, $V_H=\\widehat V_H=0$, and rewards of $M$ lie in $[0,1]$. For a deterministic policy $\\pi=(\\pi_h)$ write $V_h,\\widehat V_h$ for its values in the two models and $P_h^\\pi(\\cdot\\mid s)=P_h(\\cdot\\mid s,\\pi_h(s))$, $r^\\pi_h(s)=r_h(s,\\pi_h(s))$, and the same with hats.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Prove $V_0(s_0)-\\widehat V_0(s_0)=\\sum_{h=0}^{H-1}\\widehat{\\mathbb E}\\big[(r^\\pi_h-\\widehat r^\\pi_h)(s_h)+\\big((P^\\pi_h-\\widehat P^\\pi_h)V_{h+1}\\big)(s_h)\\big]$, where $\\widehat{\\mathbb E}$ is over trajectories of $\\pi$ in $\\widehat M$. Deduce $|V_0-\\widehat V_0|\\le H\\epsilon_r+\\frac{H(H-1)}{4}\\epsilon_P$, with $\\epsilon_r$ and $\\epsilon_P$ bounds on the reward error and on the $\\ell_1$ row error at every stage.",
          "hints": [
            "Subtract the two backward recursions and add and subtract $\\widehat P^\\pi_hV_{h+1}$.",
            "$V_{h+1}$ takes values in $[0,H-h-1]$, and rows of $P-\\widehat P$ sum to zero."
          ],
          "solution": "<p>Backward recursions: $V_h=r^\\pi_h+P^\\pi_hV_{h+1}$ and $\\widehat V_h=\\widehat r^\\pi_h+\\widehat P^\\pi_h\\widehat V_{h+1}$. Subtract, inserting $\\widehat P^\\pi_hV_{h+1}$:</p>$$V_h-\\widehat V_h=\\underbrace{(r^\\pi_h-\\widehat r^\\pi_h)+(P^\\pi_h-\\widehat P^\\pi_h)V_{h+1}}_{e_h}+\\widehat P^\\pi_h(V_{h+1}-\\widehat V_{h+1}).$$<p>Unroll from $h=0$. Since $V_H-\\widehat V_H=0$, $V_0-\\widehat V_0=\\sum_{h}\\widehat P^\\pi_0\\cdots\\widehat P^\\pi_{h-1}e_h$. The row of $\\widehat P^\\pi_0\\cdots\\widehat P^\\pi_{h-1}$ at $s_0$ is the law of $s_h$ under $\\pi$ in $\\widehat M$, so the $h$-th term is $\\widehat{\\mathbb E}[e_h(s_h)]$. No contraction or discount is needed: the sum is finite.</p><p>Bound: $|r^\\pi_h-\\widehat r^\\pi_h|\\le\\epsilon_r$. As $0\\le V_{h+1}\\le H-h-1$, subtract the midpoint $c_h=(H-h-1)/2$; rows of $P-\\widehat P$ sum to zero, so by Hölder $|(P^\\pi_h-\\widehat P^\\pi_h)V_{h+1}|\\le\\epsilon_P\\cdot\\frac{H-h-1}2$. Summing over $h$, $\\sum_{h=0}^{H-1}\\frac{H-h-1}2=\\frac{H(H-1)}4$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "One-step recursion with $\\widehat P^\\pi_hV_{h+1}$ inserted"
            },
            {
              "pts": 1,
              "item": "Unrolls to an expectation under $\\pi$ in $\\widehat M$, using $V_H=\\widehat V_H$"
            },
            {
              "pts": 2,
              "item": "Stage bound $\\epsilon_P(H-h-1)/2$ by centring, and the sum $H(H-1)/4$"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Take the two-state example of the subject without discount and with $H=3$: in $w$ the policy plays $b$ (reward 0, moves to $h$ with probability $0.5$, else stays), in $h$ it plays $a$ (reward 1, stays with probability $0.8$, else falls to $w$). The fitted model is exact except that $\\widehat P(h\\mid w,b)=0.4$. Compute $V_0(w)-\\widehat V_0(w)$ from the identity, check it directly, and compare with the bound.",
          "hints": [
            "You need $V_1$ and $V_2$ in the true model and the probability of being in $w$ in the fitted model.",
            "The only non-zero error is at $w$: $0.1\\,(V_{h+1}(h)-V_{h+1}(w))$."
          ],
          "solution": "<p>True values, as $(w,h)$: $V_3=(0,0)$, $V_2=(0,1)$, $V_1=(0.5\\cdot1,\\ 1+0.8\\cdot1)=(0.5,\\,1.8)$.</p><p>Errors at $w$: stage 0: $0.1\\,(1.8-0.5)=0.13$. Stage 1: $0.1\\,(1-0)=0.1$. Stage 2: $0$, because $V_3=0$. Probability of being in $w$ in $\\widehat M$: 1 at stage 0 and $0.6$ at stage 1. Sum: $0.13+0.6\\cdot0.1=0.19$.</p><p>Direct: $V_0(w)=0.5\\cdot1.8+0.5\\cdot0.5=1.15$. In $\\widehat M$: $\\widehat V_2=(0,1)$, $\\widehat V_1=(0.4,\\,1.8)$, $\\widehat V_0(w)=0.4\\cdot1.8+0.6\\cdot0.4=0.96$. Difference $0.19$.</p><p>Bound: $\\epsilon_r=0$, $\\epsilon_P=0.2$, $\\frac{3\\cdot2}4\\cdot0.2=0.3$. It is not far off here because the horizon is short and the policy starts in the state with the error.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$V_1$ and $V_2$"
            },
            {
              "pts": 2,
              "item": "Stage errors and $\\widehat M$ probabilities, sum $0.19$"
            },
            {
              "pts": 1,
              "item": "Direct check and bound $0.3$"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Exchange the roles of the models to get an identity with expectation under the <em>true</em> dynamics and $\\widehat V_{h+1}$ inside. Use it to show that for a real trajectory of $\\pi$, $\\widehat V_0(s_0)+\\sum_{h=0}^{H-1}\\big[r_h+\\widehat V_{h+1}(s_{h+1})-\\widehat V_h(s_h)\\big]$ is an unbiased estimate of $V_0(s_0)$ for <em>any</em> model $\\widehat M$. Then simplify the sum. What does the exercise teach about correcting a simulator with real data?",
          "hints": [
            "$\\widehat V_h(s)=\\widehat r^\\pi_h(s)+(\\widehat P^\\pi_h\\widehat V_{h+1})(s)$.",
            "The sum telescopes."
          ],
          "solution": "<p>By symmetry (apply (a) with the models exchanged and change the sign), $V_0-\\widehat V_0=\\sum_h\\mathbb E\\big[(r^\\pi_h-\\widehat r^\\pi_h)(s_h)+((P^\\pi_h-\\widehat P^\\pi_h)\\widehat V_{h+1})(s_h)\\big]$, now with trajectories in $M$. Since $\\widehat r^\\pi_h+\\widehat P^\\pi_h\\widehat V_{h+1}=\\widehat V_h$, the bracket is $\\mathbb E[r_h+\\widehat V_{h+1}(s_{h+1})-\\widehat V_h(s_h)\\mid s_h]$. So the sum of these residuals along a real trajectory has mean $V_0-\\widehat V_0$, and adding $\\widehat V_0(s_0)$ gives an unbiased estimate of $V_0(s_0)$. This stage-by-stage argument needs $\\widehat V$ to be fixed before the trajectory is drawn: if it was fitted on the same trajectory, the single residuals no longer have these means.</p><p>Telescoping: $\\sum_h[\\widehat V_{h+1}(s_{h+1})-\\widehat V_h(s_h)]=-\\widehat V_0(s_0)$, so the estimate is simply $\\sum_hr_h$, the plain return, whatever $\\widehat V$ is. Complete correction with trajectories of the same policy throws the model away: no bias, but also no variance reduction.</p><p>What is gained is the decomposition. The average residual at each stage and state shows <em>where</em> the simulator is wrong, measured in value. And variance falls if only part of the residuals is used, or if they come from other policies with weights; both bring back assumptions or bias.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Mirrored identity rewritten as temporal-difference residuals under the true model"
            },
            {
              "pts": 1,
              "item": "Telescopes to the plain return"
            },
            {
              "pts": 1,
              "item": "Reading: localises model error; full on-policy correction equals Monte Carlo; the stage residuals need a model fixed before the data"
            }
          ]
        }
      ],
      "takeaway": "Model error enters as a sum over stages of one-step errors in the value function. Written with the model's own value function, these errors are residuals you can measure on real trajectories."
    },
    {
      "id": "rlt-sample-x2",
      "title": "How many simulator calls, and for how many candidate policies?",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "AJKS §2.1–2.2 (with the sharp Hoeffding constant)",
        "url": "https://rltheorybook.github.io/",
        "relation": "motivated by"
      },
      "stem": "<p>A generative model gives $N$ independent draws $s'\\sim P(\\cdot\\mid s,a)$ for each of the $|\\mathcal S||\\mathcal A|$ pairs. Rewards are known and lie in $[0,1]$. From the lessons you may use, with probability at least $1-\\delta$ for one fixed function $f:\\mathcal S\\to[0,B]$: $\\|(P-\\widehat P)f\\|_\\infty\\le B\\sqrt{\\log(2|\\mathcal S||\\mathcal A|/\\delta)/(2N)}$, and the resulting value bound $\\|Q^\\star-\\widehat Q^\\star\\|_\\infty\\le\\frac{\\gamma}{(1-\\gamma)^2}\\sqrt{\\log(2|\\mathcal S||\\mathcal A|/\\delta)/(2N)}$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Take $|\\mathcal S|=|\\mathcal A|=2$, $\\gamma=0.9$, $\\delta=0.05$, $\\epsilon=0.5$. (i) How large must $N$ be to guarantee $\\|Q^\\star-\\widehat Q^\\star\\|_\\infty\\le\\epsilon$? (ii) And to guarantee $V^\\star-V^{\\widehat\\pi^\\star}\\le\\epsilon$ through the conversion $2e/(1-\\gamma)$? (iii) If you know that $V^\\star$ has span $100/73\\approx1.37$, what is the answer to (i)? Comment.",
          "hints": [
            "$\\log160=5.075$.",
            "In (ii) replace $\\epsilon$ by $\\epsilon(1-\\gamma)/2$.",
            "In (iii) the range $B=1/(1-\\gamma)$ becomes the span, because subtracting a constant from $V^\\star$ changes nothing."
          ],
          "solution": "<p>(i) $N\\ge\\dfrac{\\gamma^2\\log(2|\\mathcal S||\\mathcal A|/\\delta)}{2(1-\\gamma)^4\\epsilon^2}=\\dfrac{0.81\\cdot5.0752}{2\\cdot10^{-4}\\cdot0.25}\\approx82{,}218$ per pair.</p><p>(ii) The required value accuracy is $e=0.5\\cdot0.1/2=0.025$, a factor 20 smaller, so $N$ is 400 times larger: about $3.29\\times10^7$ per pair.</p><p>(iii) With $B=100/73$: $N\\ge\\dfrac{\\gamma^2B^2\\log160}{2(1-\\gamma)^2\\epsilon^2}=\\dfrac{0.81\\cdot1.8765\\cdot5.0752}{2\\cdot0.01\\cdot0.25}\\approx1{,}543$.</p><p>Comment: the range $1/(1-\\gamma)=10$ is a worst case. The actual spread is seven times smaller and the requirement falls by a factor of 53. All these numbers are sufficient, not necessary: for the running example of the subject, which has exactly this span, a simulation at $N=1{,}543$ gives a 95% quantile of the error near $0.20$, well below $0.5$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "(i) $N\\approx82{,}000$"
            },
            {
              "pts": 1,
              "item": "(ii) factor 400, $N\\approx3.3\\times10^7$"
            },
            {
              "pts": 1,
              "item": "(iii) $N\\approx1{,}540$ with the span"
            },
            {
              "pts": 1,
              "item": "Comment: worst-case range versus actual spread; sufficient, not necessary"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Now you only want the best of $K$ candidate policies $\\pi_1,\\dots,\\pi_K$ (deterministic, written down before any data is seen). You compute $\\widehat V^{\\pi_k}(s_0)$ for all of them from the same $\\widehat P$ and pick the best, $\\pi_{\\hat k}$. Prove that with probability at least $1-\\delta$, $$\\max_kV^{\\pi_k}(s_0)-V^{\\pi_{\\hat k}}(s_0)\\le\\frac{2\\gamma}{(1-\\gamma)^2}\\sqrt{\\frac{\\log(2K|\\mathcal S||\\mathcal A|/\\delta)}{2N}}.$$ Why is there no third factor $1/(1-\\gamma)$?",
          "hints": [
            "Simulation lemma for each $\\pi_k$: which function multiplies $P-\\widehat P$, and is it fixed?",
            "Then a three-term comparison at $s_0$."
          ],
          "solution": "<p>For each $k$, the simulation lemma and the resolvent bound give $\\|V^{\\pi_k}-\\widehat V^{\\pi_k}\\|_\\infty\\le\\frac{\\gamma}{1-\\gamma}\\|(P-\\widehat P)V^{\\pi_k}\\|_\\infty$. The function $V^{\\pi_k}$ is a value in the true MDP of a policy fixed before the data, so it is not random and lies in $[0,1/(1-\\gamma)]$. Apply the fixed-function bound to each of the $K$ functions with failure probability $\\delta/K$. The union bound gives, with probability at least $1-\\delta$, simultaneously for all $k$,</p>$$\\|V^{\\pi_k}-\\widehat V^{\\pi_k}\\|_\\infty\\le e:=\\frac{\\gamma}{(1-\\gamma)^2}\\sqrt{\\frac{\\log(2K|\\mathcal S||\\mathcal A|/\\delta)}{2N}}.$$<p>That all candidates share the same $\\widehat P$ does not matter, since the union bound needs no independence. Let $k^\\star$ be the truly best candidate at $s_0$. Then</p>$$V^{\\pi_{k^\\star}}(s_0)\\le\\widehat V^{\\pi_{k^\\star}}(s_0)+e\\le\\widehat V^{\\pi_{\\hat k}}(s_0)+e\\le V^{\\pi_{\\hat k}}(s_0)+2e.$$<p>No third factor: we control the whole return of every policy that can be chosen, so the selection costs $2e$ once. The conversion $2e/(1-\\gamma)$ is for the case where only $\\widehat Q^\\star\\approx Q^\\star$ is known and an error can be made afresh at every step.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Simulation lemma for each $\\pi_k$ with $V^{\\pi_k}$ fixed"
            },
            {
              "pts": 1,
              "item": "Union bound with $\\delta/K$; shared data harmless"
            },
            {
              "pts": 1,
              "item": "Three-term selection argument"
            },
            {
              "pts": 1,
              "item": "Explains the missing $1/(1-\\gamma)$"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Let $|\\mathcal S|=1000$, $|\\mathcal A|=2$, $\\delta=0.05$, $K=1000$. Compare the logarithm in (b) with the case of one policy and with the case of all $|\\mathcal A|^{|\\mathcal S|}$ deterministic policies. A colleague adds the plug-in optimum $\\widehat\\pi^\\star$ to the list as candidate 1001 and keeps the bound with $K=1001$. What is wrong, and what are two valid repairs?",
          "hints": [
            "$\\log|\\mathcal A|^{|\\mathcal S|}=|\\mathcal S|\\log|\\mathcal A|$.",
            "Was candidate 1001 written down before the data?"
          ],
          "solution": "<p>$2|\\mathcal S||\\mathcal A|/\\delta=80{,}000$. One policy: $\\log80{,}000=11.3$. $K=1000$: $\\log(8\\times10^7)=18.2$, so 61% more samples. All policies: $11.3+1000\\log2=704.4$, about 39 times the logarithm for $K=1000$.</p><p>The policy $\\widehat\\pi^\\star$ is a function of the samples, so $V^{\\widehat\\pi^\\star}$ is not a fixed function and Hoeffding does not apply to $(P-\\widehat P)V^{\\widehat\\pi^\\star}$. The effective number of candidates is the number of policies that <em>could</em> have come out of the optimisation, not one.</p><p>Repairs: (1) pay for the whole class, $K=|\\mathcal A|^{|\\mathcal S|}$, which brings back the factor $|\\mathcal S|$ of the naive approach. (2) Compute $\\widehat\\pi^\\star$ on one half of the samples and evaluate the 1001 candidates on the other half; given the first half, candidate 1001 is fixed. (3) Also valid: the decoupling argument with an absorbing state, if samples are independent across states. In research terms: a list of pre-registered strategies is cheap to test, a strategy optimised on the same data is not one more trial.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$11.3$, $18.2$, $704$"
            },
            {
              "pts": 1,
              "item": "Data-dependent candidate breaks Hoeffding; effective class size"
            },
            {
              "pts": 1,
              "item": "Two valid repairs"
            }
          ]
        }
      ],
      "takeaway": "Hoeffding for fixed functions costs a logarithm of how many you fix in advance. A policy optimised on the same data is not one more candidate: it counts as the whole class it was chosen from."
    },
    {
      "id": "rlt-sample-x3",
      "title": "The variance of a return, and of its estimate",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "AJKS Lemmas 2.11 and 2.12; Sobel (1982) — The variance of discounted Markov decision processes",
        "url": "https://doi.org/10.2307/3213832",
        "relation": "motivated by"
      },
      "stem": "<p>For a deterministic policy $\\pi$ let $\\Sigma(s)$ be the variance of the discounted return from $s$, and $\\sigma^2(s)$ the variance of $V^\\pi(s')$ under $s'\\sim P(\\cdot\\mid s,\\pi(s))$. From the lesson: $\\Sigma=\\gamma^2\\sigma^2+\\gamma^2P^\\pi\\Sigma$ and $\\Sigma\\le\\frac{\\gamma^2}{4(1-\\gamma)^2}$, for rewards in $[0,1]$. With $N$ draws per state, the plug-in value has, to first order in $1/N$, $$\\mathrm{Var}\\big(\\widehat V^\\pi(s_0)\\big)\\approx\\frac{\\gamma^2}N\\sum_sg(s)^2\\sigma^2(s),\\qquad g(s)=\\sum_t\\gamma^t\\Pr(s_t=s\\mid s_0).$$</p><p>Running example: states $w$ (weak) and $h$ (strong), $\\gamma=0.9$. In $w$: action $a$ pays $0.3$ and stays in $w$; action $b$ pays $0$ and moves to $h$ with probability $0.5$. In $h$: action $a$ pays $1$ and falls to $w$ with probability $0.2$; action $b$ pays $0.6$ and stays in $h$. The optimal policy is $\\pi^\\star=(b,a)$ with $V^\\star=(450/73,\\,550/73)\\approx(6.164,\\,7.534)$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "In the running example take $\\pi=(a,a)$, with $V^\\pi=(3,\\,5.5)$. Compute $\\Sigma(w)$ and $\\Sigma(h)$ from the variance equation. Then check $\\Sigma(h)$ by writing the return from $h$ as a function of the exit time from $h$.",
          "hints": [
            "$\\sigma^2(h)=0.8\\cdot0.2\\cdot(2.5)^2$.",
            "If the first step in $w$ is at time $T$, the return is $\\sum_{t\\lt T}0.9^t+3\\cdot0.9^T=10-7\\cdot0.9^T$."
          ],
          "solution": "<p>From $w$ everything is deterministic: $\\Sigma(w)=0$. At $h$: $\\sigma^2(h)=0.16\\cdot6.25=1$, so $\\Sigma(h)=0.81\\cdot1+0.81\\cdot0.8\\,\\Sigma(h)$, which gives $\\Sigma(h)=0.81/0.352\\approx2.301$, a standard deviation of about $1.52$ on a mean of $5.5$.</p><p>Check: the exit time $T$ is geometric with parameter $0.2$ on $\\{1,2,\\dots\\}$ and the return is $10-7\\cdot0.9^T$. $\\mathbb E\\,0.9^T=\\frac{0.18}{1-0.72}=0.642857$ and $\\mathbb E\\,0.81^T=\\frac{0.162}{1-0.648}=0.460227$. Mean: $10-4.5=5.5$. Variance: $49\\,(0.460227-0.413265)=2.301$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\Sigma(w)=0$ and $\\sigma^2(h)=1$"
            },
            {
              "pts": 1,
              "item": "$\\Sigma(h)=0.81/0.352\\approx2.30$"
            },
            {
              "pts": 2,
              "item": "Return as a function of the geometric exit time, mean and variance confirmed"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Prove that the first-order variance of the plug-in value satisfies $N\\,\\mathrm{Var}(\\widehat V^\\pi(s_0))\\le\\dfrac{\\gamma^2(1+\\gamma)}{4(1-\\gamma)^3}$. You may use $\\|(I-\\gamma P^\\pi)^{-1}v\\|_\\infty\\le(1+\\gamma)\\|(I-\\gamma^2P^\\pi)^{-1}v\\|_\\infty$ for $v\\ge0$. Which bound do you get if you use only $\\sigma^2\\le\\frac1{4(1-\\gamma)^2}$, and where was the horizon factor saved?",
          "hints": [
            "$g(s)\\le\\sum_sg(s)=1/(1-\\gamma)$.",
            "$\\sum_sg(s)\\sigma^2(s)$ is an entry of $(I-\\gamma P^\\pi)^{-1}\\sigma^2$.",
            "$(I-\\gamma^2P^\\pi)^{-1}\\sigma^2=\\Sigma/\\gamma^2$."
          ],
          "solution": "<p>$g$ is the row of $(I-\\gamma P^\\pi)^{-1}$ at $s_0$: nonnegative with sum $1/(1-\\gamma)$, so each $g(s)\\le1/(1-\\gamma)$. Therefore</p>$$\\sum_sg(s)^2\\sigma^2(s)\\le\\frac1{1-\\gamma}\\sum_sg(s)\\sigma^2(s)=\\frac{\\big((I-\\gamma P^\\pi)^{-1}\\sigma^2\\big)(s_0)}{1-\\gamma}\\le\\frac{1+\\gamma}{1-\\gamma}\\big\\|(I-\\gamma^2P^\\pi)^{-1}\\sigma^2\\big\\|_\\infty.$$<p>The variance equation reads $(I-\\gamma^2P^\\pi)\\Sigma=\\gamma^2\\sigma^2$, so the last norm is $\\|\\Sigma\\|_\\infty/\\gamma^2\\le\\frac1{4(1-\\gamma)^2}$. Multiplying by $\\gamma^2$ gives the claim.</p><p>With only $\\sigma^2\\le\\frac1{4(1-\\gamma)^2}$ for every state, $\\sum_sg^2\\sigma^2\\le\\frac1{(1-\\gamma)^2}\\cdot\\frac1{4(1-\\gamma)^2}$, that is $\\frac{\\gamma^2}{4(1-\\gamma)^4}$. The saved factor: $\\sum_sg(s)\\sigma^2(s)$ is a discounted sum of one-step variances along the path. It is of order $1/(1-\\gamma)^2$, the size of the variance of one return, and not $1/(1-\\gamma)$ times the largest one-step variance. This is the cubic rate for a fixed policy in three lines.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$g(s)\\le1/(1-\\gamma)$ and one factor taken out"
            },
            {
              "pts": 2,
              "item": "Turns $\\sum g\\sigma^2$ into $\\Sigma/\\gamma^2$ through the $\\gamma^2$ resolvent and bounds it"
            },
            {
              "pts": 1,
              "item": "Fourth power without the variance equation, and where the factor is saved"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "For $\\pi=(a,a)$ and $s_0=h$ in the example, only the row $(h,a)$ is random. Compute $N\\,\\mathrm{Var}(\\widehat V^\\pi(h))$ and compare with (b). Then compare two ways to spend a budget of $n$ transitions out of $h$: the plug-in estimate, and averaging the returns of independent real trajectories that start in $h$ (known value 3 on reaching $w$). Which is better per transition, and does the plug-in keep its advantage if the model class is wrong?",
          "hints": [
            "$g(h)=1/(1-0.9\\cdot0.8)$.",
            "A trajectory uses $\\mathbb E[T]=5$ transitions out of $h$ on average."
          ],
          "solution": "<p>$g(h)=1/0.28=3.571$, $\\sigma^2(h)=1$: $N\\,\\mathrm{Var}=0.81\\cdot12.755\\approx10.33$. (Simulation with $N=20{,}000$: $10.36$.) The bound in (b) is $\\frac{0.81\\cdot1.9}{4\\cdot0.001}\\approx385$, 37 times larger: here $V^\\pi$ varies by $2.5$, not by $10$, and the return is far from the extreme two-point case.</p><p>Budget $n$: plug-in variance $10.33/n$. Monte Carlo: $n$ transitions give about $n/5$ trajectories, each with variance $\\Sigma(h)=2.301$, so the variance is about $2.301\\cdot5/n=11.5/n$. The plug-in is better by about 11%. It pools all transitions into one estimate of the exit probability and then uses the known structure, while Monte Carlo averages a nonlinear function of the exit times.</p><p>The gain relies on the Markov property and a constant exit probability. If exits depend on how long the state has lasted, the plug-in converges to the wrong value however many transitions it sees, while the average of real returns stays unbiased. A variance advantage of 11% is a small prize for that risk; it is much larger when trajectories from many start states share the same rows.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$10.33$"
            },
            {
              "pts": 1,
              "item": "Comparison with the bound $385$ and reason"
            },
            {
              "pts": 1,
              "item": "Monte Carlo cost $11.5/n$ through $\\mathbb E[T]=5$"
            },
            {
              "pts": 1,
              "item": "Misspecification: plug-in biased, Monte Carlo unbiased"
            }
          ]
        }
      ],
      "takeaway": "The variances along a path add up to the variance of one return. That single fact gives the cubic horizon rate for a fixed policy, and it also lets you compare a fitted model with plain averaging of returns."
    },
    {
      "id": "rlt-sample-x4",
      "title": "A lower bound for choosing the policy, not the value",
      "points": 12,
      "difficulty": 3,
      "source": {
        "label": "Azar, Munos & Kappen (2013), hard instance; here for policy choice instead of value estimation",
        "url": "https://doi.org/10.1007/s10994-013-5368-1",
        "relation": "motivated by"
      },
      "stem": "<p>The lower bound in the lesson is for estimating $Q^\\star$. Does the horizon to the third power remain if we only want a good <em>policy</em>? In state $x$ every action pays 1; an action with loop probability $q$ keeps the process in $x$ with probability $q$ and otherwise sends it to an absorbing state with reward 0, so always playing it is worth $V(q)=\\frac1{1-\\gamma q}$. Action 1 has the <em>known</em> loop probability $p=\\frac{4\\gamma-1}{3\\gamma}$. Action 2 has an unknown one, either $p+\\alpha$ (model $M_+$) or $p-\\alpha$ (model $M_-$). Let $\\gamma\\ge\\frac12$. From the lesson: $1-\\gamma p=\\frac43(1-\\gamma)$, $1-p=\\frac{1-\\gamma}{3\\gamma}$, $V'(p)=\\frac{9\\gamma}{16(1-\\gamma)^2}$. An algorithm sees $N$ independent draws of action 2 and outputs action 1 or 2.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Let $\\alpha=\\dfrac{2\\epsilon(1-\\gamma)^2}{\\gamma}$ with $\\epsilon\\le\\dfrac1{12(1-\\gamma)}$. Show that in each model the wrong action costs at least $\\epsilon$ at $x$.",
          "hints": [
            "$\\alpha=\\frac98\\cdot\\frac{\\epsilon}{V'(p)}$, and the condition on $\\epsilon$ says $\\alpha\\le\\frac12(1-p)$.",
            "$V(p)-V(p-\\alpha)=\\gamma\\alpha\\,V(p)V(p-\\alpha)$."
          ],
          "solution": "<p>$\\frac98\\cdot\\frac{\\epsilon}{V'(p)}=\\frac98\\cdot\\frac{16\\epsilon(1-\\gamma)^2}{9\\gamma}=\\frac{2\\epsilon(1-\\gamma)^2}\\gamma=\\alpha$. The condition gives $\\alpha\\le\\frac{1-\\gamma}{6\\gamma}=\\frac12(1-p)$, so $p+\\alpha\\lt1$.</p><p><strong>Model $M_+$</strong> (action 2 is best, wrong is 1): $V$ is convex, so $V(p+\\alpha)-V(p)\\ge V'(p)\\alpha=\\frac98\\epsilon\\ge\\epsilon$.</p><p><strong>Model $M_-$</strong> (action 1 is best, wrong is 2): $V(p)-V(p-\\alpha)=\\gamma\\alpha V(p)V(p-\\alpha)=V'(p)\\alpha\\cdot\\frac{V(p-\\alpha)}{V(p)}$, using $V'(p)=\\gamma V(p)^2$. Here convexity works against us, so bound the ratio:</p>$$\\frac{V(p-\\alpha)}{V(p)}=\\frac{1-\\gamma p}{1-\\gamma p+\\gamma\\alpha}\\ge\\frac{\\frac43(1-\\gamma)}{\\frac43(1-\\gamma)+\\frac16(1-\\gamma)}=\\frac89.$$<p>So the loss is at least $\\frac98\\epsilon\\cdot\\frac89=\\epsilon$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\alpha\\le\\frac12(1-p)$ from the condition on $\\epsilon$"
            },
            {
              "pts": 1,
              "item": "$M_+$ by convexity"
            },
            {
              "pts": 2,
              "item": "$M_-$ with the ratio $8/9$"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Suppose the algorithm outputs an action with loss smaller than $\\epsilon$ with probability at least $1-\\delta$ in both models, $\\delta\\lt\\frac14$. Show $$N\\ge\\frac{\\gamma\\,\\log(1/(4\\delta))}{144\\,(1-\\gamma)^3\\,\\epsilon^2}.$$ Use $P_-(E)+P_+(E^c)\\ge\\frac12e^{-\\mathrm{KL}(P_-,P_+)}$ for any event $E$ (Bretagnolle–Huber), and $\\mathrm{KL}(\\mathrm{Ber}(q),\\mathrm{Ber}(q'))\\le\\frac{(q-q')^2}{q'(1-q')}$.",
          "hints": [
            "Take $E=\\{\\text{output is action 2}\\}$.",
            "$p\\ge\\frac23$ for $\\gamma\\ge\\frac12$, and $1-p-\\alpha\\ge\\frac12(1-p)$."
          ],
          "solution": "<p><strong>Test.</strong> Let $E$ be the event that the output is action 2. By (a) the output has loss below $\\epsilon$ only if it is the right action, so $P_-(E)\\le\\delta$ and $P_+(E^c)\\le\\delta$. With $N$ independent draws the divergence is $N\\,\\mathrm{kl}$ with $\\mathrm{kl}=\\mathrm{KL}(\\mathrm{Ber}(p-\\alpha),\\mathrm{Ber}(p+\\alpha))$. Bretagnolle–Huber gives $2\\delta\\ge\\frac12e^{-N\\mathrm{kl}}$, hence $N\\ge\\log(1/(4\\delta))/\\mathrm{kl}$.</p><p><strong>Divergence.</strong> $\\mathrm{kl}\\le\\frac{4\\alpha^2}{(p+\\alpha)(1-p-\\alpha)}$. Now $p+\\alpha\\ge p\\ge\\frac23$, because $\\frac{4\\gamma-1}{3\\gamma}=\\frac43-\\frac1{3\\gamma}$ is increasing in $\\gamma$ and equals $\\frac23$ at $\\gamma=\\frac12$. And $1-p-\\alpha\\ge\\frac12(1-p)=\\frac{1-\\gamma}{6\\gamma}$. So</p>$$\\mathrm{kl}\\le4\\alpha^2\\cdot\\frac32\\cdot\\frac{6\\gamma}{1-\\gamma}=\\frac{36\\gamma\\alpha^2}{1-\\gamma}=\\frac{36\\gamma}{1-\\gamma}\\cdot\\frac{4\\epsilon^2(1-\\gamma)^4}{\\gamma^2}=\\frac{144\\,\\epsilon^2(1-\\gamma)^3}\\gamma.$$<p>Insert this into the bound on $N$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Turns the algorithm into a test with both error probabilities at most $\\delta$, using (a)"
            },
            {
              "pts": 1,
              "item": "Bretagnolle–Huber with $N\\,\\mathrm{kl}$"
            },
            {
              "pts": 2,
              "item": "Bound on kl from $p\\ge\\frac23$ and $1-p-\\alpha\\ge\\frac12(1-p)$, and the final algebra"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Evaluate the bound for $\\delta=0.05$ at $\\gamma=0.9$, $\\epsilon=0.5$; at $\\gamma=0.99$, $\\epsilon=0.5$; and at $\\gamma=0.99$, $\\epsilon=5$. Read the three numbers together. Then explain what makes the instance hard: what would happen to the sensitivity $V'$ if the loop probability were $\\frac12$ for every $\\gamma$?",
          "hints": [
            "$\\log5=1.609$.",
            "$\\epsilon=5$ at $\\gamma=0.99$ is the same fraction of the horizon as $\\epsilon=0.5$ at $\\gamma=0.9$."
          ],
          "solution": "<p>$\\gamma=0.9,\\epsilon=0.5$: $\\frac{0.9\\cdot1.609}{144\\cdot10^{-3}\\cdot0.25}\\approx40$. $\\gamma=0.99,\\epsilon=0.5$: $\\frac{0.99\\cdot1.609}{144\\cdot10^{-6}\\cdot0.25}\\approx44{,}260$. $\\gamma=0.99,\\epsilon=5$: about $443$.</p><p>For a fixed absolute loss, a ten times longer horizon costs $1{,}100$ times more draws; for a loss fixed as a share of the horizon it costs $11$ times more, that is linear in the horizon. (The constant 144 is not optimised. The numbers show scaling, not actual requirements.)</p><p>With loop probability $\\frac12$, $V'=\\gamma/(1-\\gamma/2)^2\\lt4$ for all $\\gamma$: a small error in the probability changes the value by a bounded amount, and nothing blows up as $\\gamma\\to1$. A long discount horizon alone is harmless. The instance is hard because the process itself stays in $x$ for about $1/(1-\\gamma)$ steps, so the value depends on a rare exit whose probability has to be learned from few events. In a regime model this is the exit from the regime.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$40$, $44{,}260$, $443$"
            },
            {
              "pts": 1,
              "item": "Cubic for absolute, linear for relative loss"
            },
            {
              "pts": 1,
              "item": "Bounded sensitivity at 1/2; hardness comes from long stays with rare exits"
            }
          ]
        }
      ],
      "takeaway": "Asking only for a good policy does not remove the third power of the horizon in the worst case: the hard part is to learn the probability of a rare exit well enough to know which of two long-lived choices lasts longer."
    },
    {
      "id": "rlt-sample-x5",
      "title": "A regime model from a few dozen months",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "AJKS Lemma 2.2 applied to a two-state chain; regime model in the spirit of Hamilton (1989)",
        "url": "https://doi.org/10.2307/1912559",
        "relation": "motivated by"
      },
      "stem": "<p>Illustrative numbers. A market is \"calm\" or \"turbulent\", and the state is observed each month. While it is turbulent, an unhedged book loses $\\ell$ per month relative to a hedged one, and nothing in calm months. Buying a hedge at the first turbulent month costs $5\\ell$ once and removes the loss until the state turns calm. The monthly discount factor is $\\gamma=0.95$. Let $q$ be the probability that a turbulent month is followed by a turbulent month. In the sample, 8 turbulent months were followed by a known next month, and 6 of these were turbulent again.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that the expected discounted loss of one turbulent spell without hedge is $\\ell D(q)$ with $D(q)=\\frac1{1-\\gamma q}$, and that $D(q_1)-D(q_2)=\\gamma(q_1-q_2)D(q_1)D(q_2)$. Which lemma is this? What does the point estimate say about hedging, and at which $q^\\star$ does the decision flip?",
          "hints": [
            "$D=1+\\gamma qD$.",
            "Put $q_1,q_2$ in the simulation lemma, with $V=D$ in the turbulent state and $0$ after the spell."
          ],
          "solution": "<p>The first turbulent month costs $\\ell$; with probability $q$ the spell goes on, discounted by $\\gamma$: $D=1+\\gamma qD$, so $D=1/(1-\\gamma q)$.</p><p>$D(q_1)-D(q_2)=\\frac{(1-\\gamma q_2)-(1-\\gamma q_1)}{(1-\\gamma q_1)(1-\\gamma q_2)}=\\gamma(q_1-q_2)D(q_1)D(q_2)$. This is the simulation lemma for one transient state: $D(q_2)$ is the resolvent of the second model, $D(q_1)$ the value in the first, and $q_1-q_2$ the transition error.</p><p>Point estimate $\\hat q=6/8=0.75$: $D=1/(1-0.7125)=3.48$. The expected loss $3.48\\ell$ is below the cost $5\\ell$: do not hedge. The decision flips when $D(q^\\star)=5$: $1-0.95q^\\star=0.2$, so $q^\\star=0.8421$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$D(q)=1/(1-\\gamma q)$ by one-step analysis"
            },
            {
              "pts": 1,
              "item": "Difference identity and its reading as the simulation lemma"
            },
            {
              "pts": 1,
              "item": "$D(0.75)=3.48$: do not hedge"
            },
            {
              "pts": 1,
              "item": "$q^\\star=0.842$"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "(i) The exact 95% Clopper–Pearson interval for $q$ is $(0.349,\\,0.968)$. Translate it into an interval for $D$. (ii) If the truth is $q=0.85$, what is the probability that a sample of 8 leads to the wrong decision? (iii) How many turbulent months would you need for a two-sided 95% Hoeffding interval around $\\hat q=0.75$ to exclude $q^\\star$? With turbulence $2/7$ of the time, how many years is that?",
          "hints": [
            "$D$ is increasing in $q$.",
            "You decide not to hedge when $\\hat q\\lt0.842$, that is for at most 6 stays in 8.",
            "$n\\ge\\log(2/\\delta)/(2t^2)$ with $t=q^\\star-0.75$."
          ],
          "solution": "<p>(i) $D(0.349)=1.50$ and $D(0.968)=12.5$. The interval for the loss, $[1.5\\ell,\\,12.5\\ell]$, contains the cost $5\\ell$ well inside: the data does not support either decision.</p><p>(ii) At $q=0.85$, $D=5.19\\gt5$, so hedging is right. You fail to hedge if at most 6 of 8 are stays: $1-0.85^8-8\\cdot0.85^7\\cdot0.15=1-0.2725-0.3847=0.343$. A wrong decision about one time in three. (The cost of the error is small here, $0.19\\ell$ per spell; it grows with $q$.)</p><p>(iii) $t=0.0921$: $n\\ge\\log(40)/(2\\cdot0.0921^2)\\approx218$ turbulent months. They are $2/7$ of all months, so about $761$ calendar months, or 63 years. The normal approximation needs $1.96^2\\cdot0.1875/0.0921^2\\approx85$ turbulent months, about 25 years. Either way \"a few months\" is far from enough.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$D\\in[1.5,\\,12.5]$ and conclusion"
            },
            {
              "pts": 1,
              "item": "Probability $0.343$"
            },
            {
              "pts": 2,
              "item": "About 218 turbulent months and about 63 years (or 85 and 25 with the normal approximation, stated as such)"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Critique the use of the chapter's theorems here. Name three assumptions of the generative-model analysis that fail or need an argument, and say which of them matters most in practice.",
          "hints": [
            "Are successive transitions out of the turbulent state independent? Can you choose how many you see? Is the state observed?"
          ],
          "solution": "<p>1. <strong>Independent draws.</strong> This one can be saved: by the strong Markov property the successors of successive visits to the turbulent state are i.i.d. $\\mathrm{Ber}(q)$. But the number of visits is random and depends on the path, so $N$ is not fixed in advance, and an interval that treats it as fixed needs a justification (for example a bound uniform over $n$).</p><p>2. <strong>Free choice of the state.</strong> You cannot ask for more turbulent months. Calm data adds nothing about $q$, so calendar length overstates the sample size: the relevant counts are turbulent months and, above all, exits (2 here).</p><p>3. <strong>A fixed, correct model with an observed state.</strong> Regimes are inferred, often in hindsight; labels carry error; $q$ may differ from spell to spell; and the length of a spell need not be geometric. More data does not remove these errors.</p><p>The third matters most: the first two widen an interval, while the third makes the interval refer to a quantity that may not exist. A sound report uses a prior, shows the decision for the whole range of $q$, and prefers actions whose loss is small over that range.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Independence: strong Markov argument and the random number of visits"
            },
            {
              "pts": 1,
              "item": "No control over which state is sampled; effective sample size is visits and exits"
            },
            {
              "pts": 1,
              "item": "Misspecification or unobserved state named as the most important, with a reason"
            }
          ]
        }
      ],
      "takeaway": "In a regime model the sample size is the number of visits and exits, not of months. Propagating the interval for one transition probability to the value often shows that the decision is not identified."
    },
    {
      "id": "rlt-sample-x6",
      "title": "Model error versus policy error",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "AJKS §2.2 (value estimate versus executed policy) and the Q-error amplification lemma",
        "url": "https://rltheorybook.github.io/",
        "relation": "motivated by"
      },
      "stem": "<p>Running example: states $w$ (weak) and $h$ (strong), $\\gamma=0.9$. In $w$: action $a$ pays $0.3$ and stays in $w$; action $b$ pays $0$ and moves to $h$ with probability $0.5$. In $h$: action $a$ pays $1$ and falls to $w$ with probability $0.2$; action $b$ pays $0.6$ and stays in $h$. The optimal policy is $\\pi^\\star=(b,a)$ with $V^\\star=(450/73,\\,550/73)\\approx(6.164,\\,7.534)$.</p><p>Its optimal action values are $Q^\\star(w,\\cdot)=(5.848,\\,6.164)$ and $Q^\\star(h,\\cdot)=(7.534,\\,7.381)$ for actions $(a,b)$. Everything is known except $x=P(h\\mid w,b)$, whose true value is $0.5$. You plan in the model with an estimate $\\hat x$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Suppose $\\pi^\\star$ is the unique optimal policy, and for every $s$ and $a\\ne\\pi^\\star(s)$ the gap $V^\\star(s)-Q^\\star(s,a)$ is larger than $2e$, where $\\|Q^\\star-\\widehat Q^\\star\\|_\\infty\\le e$. Prove $\\widehat\\pi^\\star=\\pi^\\star$. What guarantee on $e$ does this give in the example, and what does it say about the loss as a function of the model error?",
          "hints": [
            "Compare $\\widehat Q^\\star(s,\\pi^\\star(s))$ with $\\widehat Q^\\star(s,a)$."
          ],
          "solution": "<p>For $a\\ne\\pi^\\star(s)$,</p>$$\\widehat Q^\\star(s,\\pi^\\star(s))\\ge Q^\\star(s,\\pi^\\star(s))-e=V^\\star(s)-e\\gt Q^\\star(s,a)+2e-e\\ge\\widehat Q^\\star(s,a).$$<p>So $\\pi^\\star(s)$ is the unique maximiser of $\\widehat Q^\\star(s,\\cdot)$ in every state, and $\\widehat\\pi^\\star$, which is greedy for $\\widehat Q^\\star$, equals $\\pi^\\star$.</p><p>Gaps in the example: $6.164-5.848=0.316$ in $w$ and $7.534-7.381=0.153$ in $h$. So any $e\\lt0.0767$ guarantees the optimal policy.</p><p>The value error moves continuously with the model, while the policy is piecewise constant, so the loss is a step function: exactly zero in a neighbourhood of the truth, then a jump. The bound $2e/(1-\\gamma)$ covers the worst case over all MDPs and does not see this.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Chain of inequalities with the strict gap"
            },
            {
              "pts": 1,
              "item": "Gaps $0.316$ and $0.153$, so $e\\lt0.077$"
            },
            {
              "pts": 1,
              "item": "Loss is a step function, zero near the truth"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Show that in the model with parameter $\\hat x$ the policy $(b,a)$ has value $\\widehat V(w)=\\dfrac{450\\hat x}{14+45\\hat x}$, and that it is optimal there exactly when $\\hat x\\ge17/90\\approx0.189$. For $\\hat x=0.2$ give the error of the value estimate at $w$ and the true loss of the learned policy. Do the same at $\\hat x=0.15$, where the learned policy is $(b,b)$ (its true value is $(54/11,\\,6)$ and its value at $w$ in the model is $3.447$).",
          "hints": [
            "From $V(h)=1+0.9(0.8V(h)+0.2V(w))$: $V(h)=\\frac{1+0.18V(w)}{0.28}$.",
            "Check the two one-step deviations: action $b$ in $h$ and action $a$ in $w$. Express both as thresholds for $\\widehat V(w)$."
          ],
          "solution": "<p>Under $(b,a)$: $V(h)=\\frac{1+0.18V(w)}{0.28}$ and $V(w)=0.9(\\hat xV(h)+(1-\\hat x)V(w))$. Hence $V(w)(0.1+0.9\\hat x)=0.9\\hat x\\,\\frac{1+0.18V(w)}{0.28}$. Multiply by $0.28$: $V(w)(0.028+0.252\\hat x-0.162\\hat x)=0.9\\hat x$, so $V(w)=\\frac{0.9\\hat x}{0.028+0.09\\hat x}=\\frac{450\\hat x}{14+45\\hat x}$. At $\\hat x=0.5$ this is $225/36.5=6.164$.</p><p>A policy is optimal iff no one-step deviation improves it.</p><ul><li>In $h$, action $b$: $0.6+0.9V(h)\\le V(h)$ iff $V(h)\\ge6$ iff $V(w)\\ge\\frac{0.68}{0.18}=\\frac{34}9$. This is $450\\hat x\\ge\\frac{34}9(14+45\\hat x)$, i.e. $280\\hat x\\ge\\frac{476}9$, i.e. $\\hat x\\ge\\frac{17}{90}$.</li><li>In $w$, action $a$: $0.3+0.9V(w)\\le V(w)$ iff $V(w)\\ge3$, which is weaker.</li></ul><p>So $(b,a)$ is optimal in the model iff $\\hat x\\ge17/90$ (with a tie at equality).</p><p>$\\hat x=0.2$: $\\widehat V(w)=90/23=3.913$, an error of $2.25$ (37% of the true $6.164$), but the learned policy is $(b,a)$ and the loss is $0$.</p><p>$\\hat x=0.15$: $\\widehat V(w)=3.447$, an error of $2.72$. The learned policy $(b,b)$ has true value $(4.909,\\,6)$, so the loss is $6.164-4.909=1.255$ at $w$ and $7.534-6=1.534$ at $h$. A small further change in the model moved the loss from zero to about 20% of the value.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Formula for $\\widehat V(w)$"
            },
            {
              "pts": 2,
              "item": "One-step deviations and threshold $17/90$"
            },
            {
              "pts": 1,
              "item": "$\\hat x=0.2$: error $2.25$, loss 0"
            },
            {
              "pts": 1,
              "item": "$\\hat x=0.15$: error $2.72$, loss $(1.255,\\,1.534)$"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "You estimate $\\hat x$ from 10 draws. Find the probability that the learned policy is optimal, and the approximate standard deviation of $\\widehat V^{(b,a)}(w)$. A report says: \"The value estimate has a standard error of 12%, so the policy is unreliable.\" Reply, and give the opposite warning too.",
          "hints": [
            "$10\\hat x$ is binomial; the policy is right iff $\\hat x\\ge0.2$.",
            "$\\frac{d}{dx}\\frac{450x}{14+45x}=\\frac{6300}{(14+45x)^2}$."
          ],
          "solution": "<p>$\\Pr(\\hat x\\ge0.2)=1-\\frac{1+10}{1024}=0.989$. Delta method: slope at $0.5$ is $6300/36.5^2=4.73$ and $\\mathrm{sd}(\\hat x)=\\sqrt{0.25/10}=0.158$, so the standard deviation is about $0.75$, which is 12% of $6.164$. (The exact value over the binomial is $0.89$, because the function is curved.)</p><p>Reply: value error and policy error are different quantities. Ten draws leave the value poorly known but pick the right policy 99% of the time, because the truth is far from the switching point $0.189$. What matters for the decision is the probability that an action ranking flips.</p><p>The opposite warning: a small standard error does not certify the policy. If the truth lies close to a switching point, even a precise estimate leaves the ranking open. And if the model is wrong in a way the standard error does not measure, the estimate can be precise and on the wrong side, as at $\\hat x=0.15$. So report both: an interval for the value and the set of policies that are optimal over the plausible range of $\\hat x$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Probability $0.989$"
            },
            {
              "pts": 1,
              "item": "Standard deviation about $0.75$, i.e. 12%"
            },
            {
              "pts": 1,
              "item": "Separates value error from policy error, with the opposite warning"
            }
          ]
        }
      ],
      "takeaway": "Value error is continuous in the model, policy loss jumps. A crude model can give the optimal policy, and an accurate value does not guarantee one; report the switching points."
    }
  ]
}
);
