LAB.extend("rlt-mdp", {
  "questions": [
    {
      "id": "rlt-mdp-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>The performance difference lemma needs the states of the <em>new</em> policy $\\pi$, but your data come from the old stationary policy $\\pi'$. Papers replace $d^\\pi_\\mu$ by $d^{\\pi'}_\\mu$ and bound the error. Build that bound yourself for stationary $\\pi,\\pi'$. Here $d^\\pi_\\mu$ is the distribution over states, and $\\bar P^\\pi(s,s')=\\sum_a\\pi(a|s)P(s'|s,a)$.</p><ol><li>Write $d^\\pi_\\mu$ as the solution of a linear equation. Subtract the two equations and show $$(d^\\pi_\\mu-d^{\\pi'}_\\mu)^T=\\gamma\\,(d^{\\pi'}_\\mu)^T(\\bar P^\\pi-\\bar P^{\\pi'})(I-\\gamma\\bar P^\\pi)^{-1}.$$</li><li>Deduce $\\|d^\\pi_\\mu-d^{\\pi'}_\\mu\\|_1\\le\\frac{\\gamma}{1-\\gamma}\\,\\mathbb E_{s\\sim d^{\\pi'}_\\mu}\\|\\pi(\\cdot|s)-\\pi'(\\cdot|s)\\|_1$.</li><li>Bound the error of the surrogate $\\frac1{1-\\gamma}\\mathbb E_{s\\sim d^{\\pi'}_\\mu}\\mathbb E_{a\\sim\\pi}[A^{\\pi'}(s,a)]$ as an estimate of $V^\\pi(\\mu)-V^{\\pi'}(\\mu)$. Which quantity in the bound can be estimated from old data, and which cannot?</li><li>Both the surrogate gain and the error bound vanish as $\\pi\\to\\pi'$. Compare their orders. What does that say about how large a policy change can be justified?</li></ol>",
      "whyItMatters": "This short argument is the reason why CPI, TRPO and PPO limit the size of a policy step. It also explains why a backtest on the old book's states is reliable for a small rule change and not for a large one.",
      "hints": [
        "Start from $(d^\\pi_\\mu)^T(I-\\gamma\\bar P^\\pi)=(1-\\gamma)\\mu^T$.",
        "For a row vector $x$ and a stochastic matrix $M$, $\\|x^TM\\|_1\\le\\|x\\|_1$. What does this give for $(I-\\gamma\\bar P^\\pi)^{-1}$?",
        "$\\sum_a\\pi'(a|s)A^{\\pi'}(s,a)=0$, so $\\mathbb E_{a\\sim\\pi}A^{\\pi'}(s,a)$ is itself small when $\\pi$ is close to $\\pi'$."
      ],
      "keyPoints": [
        "Subtracting the two balance equations gives $(d^\\pi-d^{\\pi'})^T(I-\\gamma\\bar P^\\pi)=\\gamma(d^{\\pi'})^T(\\bar P^\\pi-\\bar P^{\\pi'})$, and $I-\\gamma\\bar P^\\pi$ is invertible because $\\gamma\\lt1$.",
        "$\\|x^T(I-\\gamma\\bar P^\\pi)^{-1}\\|_1\\le\\|x\\|_1/(1-\\gamma)$ from the geometric series, and $\\|(d^{\\pi'})^T(\\bar P^\\pi-\\bar P^{\\pi'})\\|_1\\le\\mathbb E_{d^{\\pi'}}\\|\\pi-\\pi'\\|_1$.",
        "The surrogate error is at most $\\frac{\\gamma}{(1-\\gamma)^2}\\,\\max_s|\\mathbb E_{a\\sim\\pi}A^{\\pi'}(s,a)|\\;\\mathbb E_{s\\sim d^{\\pi'}}\\|\\pi(\\cdot|s)-\\pi'(\\cdot|s)\\|_1$. With total variation $=\\frac12\\|\\cdot\\|_1$ this is the form in Achiam et al. (2017), with constant $2\\gamma/(1-\\gamma)^2$.",
        "The average policy change can be estimated on old states. The maximum over all states cannot, if some states were never visited.",
        "The surrogate gain is first order in the policy change. The error is second order, because both of its factors are first order. So small steps with a positive surrogate gain are safe, and the admissible step shrinks with the horizon like $(1-\\gamma)$ relative to the gain."
      ],
      "followUps": [
        "Find a two-state example in which the surrogate is positive and the true change is negative. How large must the policy change be?",
        "In a trading MDP where trades do not move prices, which part of the state distribution depends on the policy at all? Does the bound use this structure?"
      ],
      "source": {
        "label": "Achiam, Held, Tamar & Abbeel (2017) — Constrained policy optimization, Lemma 3 and Corollary 1",
        "url": "https://arxiv.org/abs/1705.10528",
        "relation": "adapted from"
      }
    },
    {
      "id": "rlt-mdp-q2",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A paper trains a value network for a daily equity execution-and-holding policy with $\\gamma=0.99$ and rewards scaled to $[0,1]$. It makes five claims. For each, say what the theory of this module supports, what it does not, and what you would ask for instead.</p><ol><li>\"Our mean squared Bellman error fell to $10^{-4}$ (about 0.01 per step), so the learned policy is within about 1% of optimal.\"</li><li>\"We report the loss on the training distribution, which is the behaviour policy's state distribution.\"</li><li>\"The Bellman operator is a contraction, so our fitted iteration must converge.\"</li><li>\"The value function of our policy is still far from converged, so the policy cannot be trusted yet.\"</li><li>\"The state contains twenty signals but not the current holdings, because the network can infer them.\"</li></ol>",
      "whyItMatters": "These are typical sentences in applied RL papers. Each one uses a theorem of this module outside its assumptions.",
      "hints": [
        "Which norm does the residual bound use? Compute $\\|Q-Q^\\star\\|_\\infty$ and then the policy-loss bound for a residual of 0.01.",
        "The composition of a contraction with a projection or a regression step: is it still a contraction, and in which norm?",
        "Which quantity decides whether the greedy policy is right: the level of $Q$ or the differences between actions?"
      ],
      "keyPoints": [
        "(1) Even if the residual were 0.01 in <em>sup</em> norm, the bounds give $\\|Q-Q^\\star\\|_\\infty\\le0.01/(1-\\gamma)=1$ and a policy loss of at most $2/(1-\\gamma)=200$, on a scale where values are at most 100. The bound is empty, and a mean squared residual does not even control the sup norm.",
        "(2) The loss of the greedy policy is an average over <em>its own</em> visited states. Small error on the behaviour distribution says nothing about states that the new policy reaches and the old one did not.",
        "(3) $\\mathcal T$ contracts in the sup norm. A regression step is a projection in a weighted $L^2$ norm and need not be non-expansive in the sup norm. Function approximation, bootstrapping and off-policy data together can diverge (S&amp;B's deadly triad).",
        "(4) The greedy policy depends only on differences between actions in the same state. A constant error does no harm, and the policy can be exactly optimal long before the values converge. Ask for action gaps against estimation error.",
        "(5) If the cost depends on holdings, the reward is not a function of (state, action), so the process is not an MDP and Theorems 1.7–1.8 do not apply. A network cannot infer a past action from current signals. Put holdings into the state."
      ],
      "followUps": [
        "Rewrite claim (1) as a statement that the authors could actually support with an out-of-sample simulation.",
        "Fujimoto et al. (2022) show that Bellman error and value error are only weakly related. Build the smallest example you can in which a value function has a small Bellman error and a large value error."
      ],
      "source": {
        "label": "Fujimoto, Meger, Precup, Nachum & Gu (2022) — Why should I trust you, Bellman?; S&B §11.3 (the deadly triad)",
        "url": "https://arxiv.org/abs/2201.12417",
        "relation": "motivated by"
      }
    },
    {
      "id": "rlt-mdp-q3",
      "type": "counterexample",
      "difficulty": 3,
      "prompt": "<p>Theorem 1.7 says that one stationary deterministic policy is optimal from every start, among all policies. Break it in each of the following ways, with the smallest example you can find. For each, name the step of the proof that fails.</p><ol><li><strong>Hidden state.</strong> The agent sees only an observation. Find two states with the same observation such that a randomised policy based on the observation beats every deterministic one, and a time-dependent policy beats both.</li><li><strong>A constraint.</strong> Add one linear constraint on discounted expected costs, so that every deterministic policy is either infeasible or strictly worse than a randomised one.</li><li><strong>An objective that is not additive.</strong> Find a concave function of the occupancy measure whose maximiser must randomise.</li><li><strong>Infinitely many actions.</strong> Find a bounded MDP with one state in which no policy is optimal.</li></ol><p>Then say which of the four you meet in a systematic equity strategy, and what the usual repair is.</p>",
      "whyItMatters": "Almost every RL paper starts from \"there is a deterministic stationary optimal policy\". Knowing which assumption carries that sentence tells you when to distrust it.",
      "hints": [
        "For (1), take two states in which the right action is the opposite one, and let the right action always move you to the other state.",
        "For (2), the feasible set in $d$ is a polytope cut by one hyperplane. Where are its new vertices?",
        "For (4), rewards $1-1/n$."
      ],
      "keyPoints": [
        "(1) States $x_1,x_2$ look the same. In $x_1$ action $B$ pays $R$ and moves to $x_2$, and $A$ pays $-R$ and stays; in $x_2$ the roles are swapped. A deterministic memoryless policy gets at most $R$ once and then $-R$ forever: $R-\\gamma R/(1-\\gamma)$. Randomising 50/50 gets 0, which is better when $\\gamma\\gt\\frac12$. Alternating $A,B$ gets $R$ forever after at most one mistake (Singh, Jaakkola &amp; Jordan 1994).",
        "In (1) the failing step is the maximisation separately in each state: the action may depend only on the observation, so the choice cannot be tailored to $V^\\star(s')$ of the true state. Repair: put the belief, or enough history, into the state.",
        "(2) With one extra linear constraint a vertex can have $|\\mathcal S|+1$ positive entries, so one state may need two actions. The one-step argument fails because the budget links the decisions in different states.",
        "(3) Example: one state, two actions, maximise the entropy of $d$. The optimum is 50/50. The proof fails because value is no longer linear in $d$, so there is no reward to be greedy about.",
        "(4) One state, actions $n=1,2,\\dots$, reward $1-1/n$: the supremum $1/(1-\\gamma)$ is not attained. Finite $\\mathcal A$ was used for the existence of the argmax.",
        "In equities: hidden regimes (1) and budgets on turnover or risk across states (2) are the normal case, and Sharpe-type objectives are (3). Repairs: a filtered state, a multiplier that prices the constraint, or an augmented state."
      ],
      "followUps": [
        "In (1), how much does one step of memory buy? Which finite memory is enough to be optimal here?",
        "For a Sharpe-ratio objective, is there a larger state space in which the problem becomes an ordinary MDP? What would the reward be?"
      ],
      "source": {
        "label": "Singh, Jaakkola & Jordan (1994) — Learning without state-estimation in partially observable Markovian decision processes, Facts 1–4",
        "url": "https://web.eecs.umich.edu/~baveja/Papers/ML94.pdf",
        "relation": "adapted from"
      }
    },
    {
      "id": "rlt-mdp-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>Take the running example of the lessons (states $w,h$; actions $a,b$; $\\gamma=0.9$). Write your predictions down before you compute.</p><ol><li>Let $\\gamma$ take the values $0.9,\\,0.99,\\,0.999$. How does the number of value-iteration sweeps needed for $\\|Q^{(k)}-Q^\\star\\|_\\infty\\le0.01$ (from $Q^{(0)}=0$) grow? And the number of sweeps after which the greedy policy stays optimal?</li><li>How does the number of policies evaluated by policy iteration, started at the myopic policy, change over the same values?</li><li>Below which $\\gamma$ is the myopic policy optimal? Derive the threshold.</li><li>Explain the gap between the two counts in (1) with the eigenvalues of the transition matrix of the optimal policy.</li></ol>",
      "whyItMatters": "Convergence of values and convergence of decisions are different things. The difference explains why planning with a long horizon is often much cheaper than the bound suggests.",
      "hints": [
        "Split the error $Q^{(k)}-Q^\\star$ into a constant part and a part that differs between entries.",
        "For (3): under the myopic policy, $b$ in $w$ has zero advantage at the threshold. You need only $V(h)-V(w)$.",
        "A stochastic $2\\times2$ matrix has eigenvalues 1 and trace − 1."
      ],
      "keyPoints": [
        "Values: 63, 883 and 11,171 sweeps, roughly like $\\frac1{1-\\gamma}\\log\\frac1{(1-\\gamma)\\epsilon}$. Policy: the greedy policy is optimal from sweep 2 on, in all three cases.",
        "Policy iteration evaluates three policies in all three cases, the last evaluation only confirming optimality.",
        "Threshold: with $D=V(h)-V(w)$ under $(a,a)$, $D=0.7+0.8\\gamma D$, and $b$ is better in $w$ when $0.5\\gamma D\\gt0.3$. Solving gives $\\gamma=30/59\\approx0.508$.",
        "Under $(b,a)$ the state transition matrix has rows $(0.5,0.5)$ and $(0.2,0.8)$ and eigenvalues $1$ and $0.3$. The constant part of the error shrinks like $\\gamma^k$. Once the greedy policy has settled, the part that differs between states shrinks like $(0.3\\gamma)^k$. Only the second part can change a decision.",
        "Lesson for bounds: sup-norm error measures the harmless constant part. The spread (span) of the error is what matters for the policy."
      ],
      "followUps": [
        "Construct a two-state MDP whose optimal chain has a second eigenvalue near 1. How do the two counts compare now?",
        "What is the analogue of the second eigenvalue for a trading MDP with a slowly decaying signal?"
      ],
      "source": {
        "label": "AJKS §1.3.1–1.3.2 (Theorems 1.12 and 1.14)",
        "url": "https://rltheorybook.github.io/",
        "relation": "motivated by"
      }
    },
    {
      "id": "rlt-mdp-q5",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>Connect the linear-programming view of an MDP with what you know from convex optimisation and portfolio construction.</p><ol><li>Match each object of the MDP linear programmes with its role in LP duality: $V$, $d$, the constraint $V(s)\\ge r(s,a)+\\gamma\\sum P V$, and the statement \"optimal policies use only greedy actions\".</li><li>A single-period portfolio optimiser with a turnover limit gives a shadow price of turnover for one day. The occupancy LP with a constraint on discounted average turnover gives one price for the whole policy. When would you expect the two prices to agree, and when to differ a lot?</li><li>In asset pricing, state prices are the dual variables of a no-arbitrage LP. In which sense is $d^\\pi_\\mu/(1-\\gamma)$ a vector of state–action prices for rewards?</li><li>The value is a nonlinear, non-concave function of $\\pi$ but a linear function of $d$. What is lost when you optimise over $d$ in a problem with a million states?</li></ol>",
      "whyItMatters": "The dual LP is the bridge from this module to constrained RL, offline RL and imitation learning, and it reuses the B&V chapter 5 you already know.",
      "hints": [
        "Complementary slackness: multiplier × slack = 0.",
        "If tomorrow's position enters tomorrow's cost, what does a one-day optimiser leave out?",
        "Write $V^\\pi(\\mu)$ as an inner product with $r$ and differentiate with respect to $r(s,a)$."
      ],
      "keyPoints": [
        "$V$ is the primal variable (one price per state). $d/(1-\\gamma)$ is the multiplier of the Bellman inequality. Complementary slackness says $d(s,a)\\gt0$ only where the inequality is tight, that is, where $a$ is greedy.",
        "One-day and multi-period prices agree when trades have no lasting effect (cost of today's trade is independent of later trades and the signal is memoryless). They differ when signals persist or positions are costly to unwind, because today's trade then also changes tomorrow's need to trade.",
        "$V^\\pi(\\mu)=\\langle d^\\pi_\\mu,r\\rangle/(1-\\gamma)$: $d^\\pi_\\mu(s,a)/(1-\\gamma)$ is the value today of one unit of reward paid whenever $(s,a)$ occurs. It is a discounted expected number of visits, under the actual probabilities and with $\\gamma$ as the discount.",
        "For fixed $d$ from the optimal policy, this is also the gradient of the optimal value with respect to $r$ (envelope theorem, when the solution is unique).",
        "With large $\\mathcal S$ the balance equations are as many as the states and must be sampled or relaxed. Policy parametrisations satisfy them automatically but give up linearity. Saddle-point and DICE-type methods sit between the two."
      ],
      "followUps": [
        "Write the Lagrangian of the turnover-constrained problem and interpret the inner problem as an ordinary MDP with a transaction cost.",
        "What happens to the bijection between policies and occupancy measures in states that are never visited?"
      ],
      "source": {
        "label": "Link between AJKS §1.3.4 and B&V ch. 5",
        "url": "https://rltheorybook.github.io/",
        "relation": "original"
      }
    },
    {
      "id": "rlt-mdp-q6",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>You have three years of logged decisions of a rule-based execution and position-management policy $\\pi'$ in 300 stocks: market features, holdings, orders, fills. A colleague proposes a new policy $\\pi$ and wants to know whether it is better <em>before</em> it trades. Design the study in the language of this module. (Use a public or simulated dataset if you carry it out.)</p><ol><li>Define state, action, reward, discount and step length. Defend the Markov property of your state and list what you leave out.</li><li>Which sampling model is this (episodic, generative, offline)? Which part of the transition can you replay for any action, and which part only for actions close to those taken?</li><li>Write the difference $V^\\pi-V^{\\pi'}$ with the performance difference lemma. Which terms can you estimate from the log, and with what coverage? What would you do about states that only $\\pi$ visits?</li><li>State in advance a result that would make you reject $\\pi$, and one that would make you say \"the log cannot decide\".</li></ol>",
      "whyItMatters": "It forces a decision about what the data can and cannot identify, which matters more than the choice of algorithm.",
      "hints": [
        "Split the state into an exogenous part (market) and an endogenous part (your holdings and your impact).",
        "A small participation rate makes the exogenous part replayable. What breaks as size grows?",
        "Compare the lemma with $\\pi'$ as the baseline and with $\\pi$ as the baseline. Which advantage function can you estimate, and on whose states?"
      ],
      "keyPoints": [
        "State: market features with enough history to be close to Markov, current holdings, time to any deadline. Reward: P&amp;L change minus costs minus a per-step risk charge. $\\gamma$ tied to the step length (a daily $\\gamma$ becomes $\\gamma^{1/k}$ with $k$ steps per day).",
        "Offline setting. If trades are small, the market part evolves independently of the action and can be replayed for any action, like a generative model. Holdings follow by accounting. Fills and impact are known only near logged actions.",
        "With $\\pi'$ as the baseline, $A^{\\pi'}$ can be estimated from the log, but the weights are $d^\\pi$. Simulate the holdings of $\\pi$ on the historical market path to get $d^\\pi$ for the exogenous model, and check the overlap of (state, action) with the log for everything that depends on fills.",
        "No estimator repairs missing coverage: two worlds with the same log can rank the policies differently. Options: restrict π to covered actions, run a small live experiment there, or report an interval instead of a number.",
        "Decision rules fixed beforehand: a minimum difference in units of its standard error with dependence across stocks and days taken into account, plus a coverage threshold below which the answer is 'undecided'."
      ],
      "followUps": [
        "Which part of the design changes if the policy trades 10% of daily volume instead of 0.5%?",
        "How would you detect in the log that your state is not Markov?"
      ],
      "source": {
        "label": "Link between AJKS §1.4–1.5 and trading practice",
        "url": "https://rltheorybook.github.io/",
        "relation": "original"
      }
    },
    {
      "id": "rlt-mdp-q7",
      "type": "debate",
      "difficulty": 2,
      "prompt": "<p>An MDP assumes that the goal is the expected sum of one scalar reward. Silver, Singh, Precup and Sutton (2021) hypothesise that maximising reward is enough to drive behaviour that shows the abilities studied in natural and artificial intelligence. Vamplew et al. (2022) contest the assumption that such a reward can be scalar and argue for explicitly multi-objective models. Abel et al. (2021) prove that there are tasks which no Markov reward function can express, and Bowling et al. (2022) work out the exact requirements under which the reward hypothesis holds.</p><ol><li>State precisely what a stationary Markov reward on the given state space can express, using the fact that the value is linear in the occupancy measure.</li><li>Argue for \"scalar reward is enough\" for a trading agent. Then argue against it, using a Sharpe-ratio target or a hard drawdown limit.</li><li>Does enlarging the state settle the matter? What does it cost with limited data?</li><li>Which evidence would move you from one side to the other?</li></ol>",
      "whyItMatters": "Choosing the reward is the first modelling decision of any RL project in finance, and most disagreements about results are really disagreements about it.",
      "hints": [
        "For fixed $r$, the set of optimal occupancy measures is a face of the polytope $\\mathcal K_\\mu$. Can an arbitrary set of acceptable policies be such a face?",
        "With several objectives, compare a fixed weighted sum with choosing the trade-off after seeing the attainable set. What changes when that set is convex?",
        "For a drawdown limit, which extra state variable makes the breach a function of the state?"
      ],
      "keyPoints": [
        "A Markov reward ranks stationary policies by a linear function of $d$. The set of optimal $d$ is a face of $\\mathcal K_\\mu$, so \"exactly these policies are acceptable\" cannot always be expressed (the kind of result proved by Abel et al.).",
        "For: with a rich enough state (wealth, high-water mark, running moments) many path-dependent goals become a terminal or per-step reward, and one scalar gives clear trade-offs and a single optimisation problem.",
        "Against: a ratio such as the Sharpe ratio is not an expected sum, the weights between return, risk and capacity are set by people and change over time, and a single number hides which constraint was given up.",
        "Because $\\mathcal K_\\mu$ is convex, every Pareto-optimal occupancy measure of finitely many linear objectives maximises some fixed weighted sum. So the case for vector rewards has to rest on unknown or changing preferences, on nonlinear utilities or on per-episode requirements, not on the frontier alone.",
        "Enlarging the state restores the theorems but multiplies the number of states and thins out the data, so 'expressible' and 'learnable' are different questions.",
        "A strong answer separates three claims: expressibility (a theorem), sufficiency for intelligence (a hypothesis), and usefulness as a design tool (an engineering judgement)."
      ],
      "followUps": [
        "Write a drawdown-limited objective as an MDP with one extra state variable. Is the optimal policy still a function of signal and position only?",
        "Is a transaction-cost term in the reward a statement about the world, or about preferences?"
      ],
      "source": {
        "label": "Silver et al. (2021) and the response by Vamplew et al. (2022); Abel et al. (2021); Bowling et al. (2022)",
        "url": "https://doi.org/10.1016/j.artint.2021.103535",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Maximising a scalar reward is enough: abilities such as knowledge, learning, perception and generalisation can be understood as serving that maximisation.",
          "refs": [
            {
              "label": "Silver, Singh, Precup & Sutton (2021) — Reward is enough",
              "url": "https://doi.org/10.1016/j.artint.2021.103535"
            }
          ]
        },
        {
          "position": "A scalar reward is not enough: some aspects of intelligence and of safe design need explicitly multi-objective rewards, and Markov rewards cannot express every task.",
          "refs": [
            {
              "label": "Vamplew et al. (2022) — Scalar reward is not enough: a response to Silver, Singh, Precup and Sutton (2021)",
              "url": "https://doi.org/10.1007/s10458-022-09575-5"
            },
            {
              "label": "Abel et al. (2021) — On the expressivity of Markov reward",
              "url": "https://arxiv.org/abs/2111.00876"
            }
          ]
        },
        {
          "position": "The question has a precise answer: the hypothesis holds under explicit requirements on goals, which can be written down and checked.",
          "refs": [
            {
              "label": "Bowling, Martin, Abel & Dabney (2022) — Settling the reward hypothesis",
              "url": "https://arxiv.org/abs/2212.10420"
            }
          ]
        }
      ]
    },
    {
      "id": "rlt-mdp-q8",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Many algorithms replace the maximum in $\\mathcal T$ by a \"soft\" version. For a temperature $\\tau\\gt0$ define</p>$$\\mathcal T_\\tau Q=r+\\gamma P\\,V^\\tau_Q,\\qquad V^\\tau_Q(s)=\\tau\\log\\sum_ae^{Q(s,a)/\\tau}.$$<ol><li>Prove that $\\mathcal T_\\tau$ is monotone, satisfies $\\mathcal T_\\tau(Q+c\\mathbf 1)=\\mathcal T_\\tau Q+\\gamma c\\mathbf 1$, and is therefore a $\\gamma$-contraction in the sup norm.</li><li>Let $Q_\\tau$ be its fixed point. Prove $Q^\\star\\le Q_\\tau\\le Q^\\star+\\frac{\\gamma\\tau\\log|\\mathcal A|}{1-\\gamma}\\mathbf 1$.</li><li>Show that $V^\\tau_Q(s)=\\max_{p\\in\\Delta(\\mathcal A)}\\{\\sum_ap(a)Q(s,a)+\\tau H(p)\\}$ with $H$ the entropy, and find the maximiser. Deduce that the policy $\\pi_\\tau(a|s)\\propto e^{Q_\\tau(s,a)/\\tau}$ loses at most $\\tau\\log|\\mathcal A|/(1-\\gamma)$ in the original MDP.</li><li>A tempting alternative averages $Q$ with the softmax weights: $\\sum_aQ(s,a)e^{Q(s,a)/\\tau}/\\sum_ae^{Q(s,a)/\\tau}$. Show with two actions that this map is <em>not</em> non-expansive, so the contraction proof fails.</li></ol>",
      "whyItMatters": "Entropy-regularised RL rests on part 1. Part 4 is a warning: two operators that look equally natural have different theory.",
      "hints": [
        "For the shift property, pull $e^{c/\\tau}$ out of the sum. Monotone plus shift gives a contraction in one line.",
        "$\\max_ax_a\\le\\tau\\log\\sum_ae^{x_a/\\tau}\\le\\max_ax_a+\\tau\\log|\\mathcal A|$.",
        "For part 4 take values $x$ and $0$ and look at the derivative with respect to $x$ of $x/(1+e^{-x/\\tau})$."
      ],
      "keyPoints": [
        "From $Q\\le Q'+\\|Q-Q'\\|_\\infty\\mathbf 1$, monotonicity and the shift property give $\\mathcal T_\\tau Q\\le\\mathcal T_\\tau Q'+\\gamma\\|Q-Q'\\|_\\infty\\mathbf 1$. Exchange the roles for the other side.",
        "Since $\\mathcal TQ\\le\\mathcal T_\\tau Q\\le\\mathcal TQ+\\gamma\\tau\\log|\\mathcal A|\\mathbf 1$ for every $Q$, iterate both operators from the same start and use monotonicity and shift. The geometric series gives the factor $1/(1-\\gamma)$.",
        "The Gibbs variational formula gives the softmax as maximiser. So $\\pi_\\tau$ is optimal for the reward $r+\\tau H(\\pi(\\cdot|s))$, and the entropy bonus is worth between 0 and $\\tau\\log|\\mathcal A|/(1-\\gamma)$. Comparing with $\\pi^\\star$ gives the loss bound.",
        "With $u=x/\\tau$ and $\\sigma(u)=1/(1+e^{-u})$, the derivative is $\\sigma(u)+u\\,\\sigma(u)(1-\\sigma(u))$. It exceeds 1, with maximum about $1.0998$ at $u\\approx2.40$. So for $\\gamma\\gt0.91$ the bound $\\gamma\\times$ slope no longer gives a contraction.",
        "Failure of the proof is not yet a proof of failure: Asadi and Littman (2017) discuss the misbehaviour of the Boltzmann operator and propose an operator that is a non-expansion."
      ],
      "followUps": [
        "What does the entropy term do to turnover if the actions are positions? Is that desirable in a trading policy?",
        "Replace the entropy by the KL divergence to the previous policy. Which algorithm family does this lead to?"
      ],
      "source": {
        "label": "Geist, Scherrer & Pietquin (2019) — A theory of regularized Markov decision processes (Propositions 2–3, Theorem 2); Asadi & Littman (2017), arXiv 1612.05628",
        "url": "https://arxiv.org/abs/1901.11275",
        "relation": "adapted from"
      }
    }
  ],
  "problems": [
    {
      "id": "rlt-mdp-x1",
      "title": "Two-sided bounds: a better certificate for value iteration",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "MacQueen (1967) — A test for suboptimal actions in Markovian decision problems; AJKS §1.3.1",
        "url": "https://doi.org/10.1287/opre.15.3.559",
        "relation": "motivated by"
      },
      "stem": "<p>Write $\\mathbf 1$ for the vector of ones. For a stationary policy $\\pi$ let $\\mathcal T^\\pi Q=r+\\gamma P^\\pi Q$, whose fixed point is $Q^\\pi$. For a vector $x$ let $\\operatorname{sp}(x)=\\max x-\\min x$. For a given $Q$ write $\\Delta=\\mathcal TQ-Q$ and let $\\pi=\\pi_Q$ be greedy for $Q$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Show that $\\mathcal T$ is monotone ($Q\\le Q'\\Rightarrow\\mathcal TQ\\le\\mathcal TQ'$) and satisfies $\\mathcal T(Q+c\\mathbf 1)=\\mathcal TQ+\\gamma c\\mathbf 1$. Deduce from these two properties <em>alone</em> that $\\mathcal T$ is a $\\gamma$-contraction in $\\|\\cdot\\|_\\infty$.",
          "hints": [
            "Start from $Q\\le Q'+\\|Q-Q'\\|_\\infty\\mathbf 1$."
          ],
          "solution": "<p>Monotone: if $Q\\le Q'$ then $\\max_aQ(s,a)\\le\\max_aQ'(s,a)$ for each $s$. Multiplying by $P\\ge0$ and $\\gamma\\ge0$ and adding $r$ keeps the inequality.</p><p>Shift: $V_{Q+c\\mathbf 1}=V_Q+c$ and each row of $P$ sums to 1, so $\\mathcal T(Q+c\\mathbf 1)=r+\\gamma P(V_Q+c)=\\mathcal TQ+\\gamma c\\mathbf 1$.</p><p>Contraction: put $\\delta=\\|Q-Q'\\|_\\infty$. Then $Q\\le Q'+\\delta\\mathbf 1$, so $\\mathcal TQ\\le\\mathcal T(Q'+\\delta\\mathbf 1)=\\mathcal TQ'+\\gamma\\delta\\mathbf 1$. Exchanging $Q$ and $Q'$ gives $\\mathcal TQ'\\le\\mathcal TQ+\\gamma\\delta\\mathbf 1$. Together $\\|\\mathcal TQ-\\mathcal TQ'\\|_\\infty\\le\\gamma\\delta$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Monotonicity, using $P\\ge0$"
            },
            {
              "pts": 1,
              "item": "Shift property, using that rows of $P$ sum to 1"
            },
            {
              "pts": 1,
              "item": "Contraction from the two properties, both directions"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Prove $$\\mathcal TQ+\\frac{\\gamma}{1-\\gamma}(\\min\\Delta)\\mathbf 1\\ \\le\\ Q^{\\pi}\\ \\le\\ Q^\\star\\ \\le\\ \\mathcal TQ+\\frac{\\gamma}{1-\\gamma}(\\max\\Delta)\\mathbf 1,$$ and conclude that the greedy policy $\\pi=\\pi_Q$ satisfies $\\max(Q^\\star-Q^{\\pi})\\le\\frac{\\gamma}{1-\\gamma}\\operatorname{sp}(\\Delta)$.",
          "hints": [
            "With $m=\\max\\Delta$ you have $\\mathcal TQ\\le Q+m\\mathbf 1$. Apply $\\mathcal T$ to both sides, and repeat.",
            "$\\mathcal T^{\\pi}$ is also monotone with the shift property, and $\\mathcal T^{\\pi_Q}Q=\\mathcal TQ$."
          ],
          "solution": "<p><em>Upper bound.</em> Let $m=\\max\\Delta$, so $\\mathcal TQ\\le Q+m\\mathbf 1$. Apply $\\mathcal T$ and use (a): $\\mathcal T^2Q\\le\\mathcal TQ+\\gamma m\\mathbf 1$. By induction $\\mathcal T^{n+1}Q\\le\\mathcal T^nQ+\\gamma^nm\\mathbf 1$. Summing from $1$ to $n-1$: $\\mathcal T^nQ\\le\\mathcal TQ+(\\gamma+\\dots+\\gamma^{n-1})m\\mathbf 1$. Let $n\\to\\infty$. The left side tends to $Q^\\star$ by the contraction property, and the sum to $\\gamma/(1-\\gamma)$.</p><p><em>Lower bound.</em> Let $l=\\min\\Delta$. Since $\\pi$ is greedy for $Q$, $\\mathcal T^\\pi Q=\\mathcal TQ\\ge Q+l\\mathbf 1$. The operator $\\mathcal T^\\pi$ is monotone and has the shift property for the same reasons as in (a), so the same induction gives $(\\mathcal T^\\pi)^nQ\\ge\\mathcal T^\\pi Q+(\\gamma+\\dots+\\gamma^{n-1})l\\mathbf 1$. Let $n\\to\\infty$: $Q^\\pi\\ge\\mathcal TQ+\\frac{\\gamma}{1-\\gamma}l\\mathbf 1$.</p><p><em>Middle.</em> $Q^\\pi\\le Q^\\star$ by the definition of $Q^\\star$. Subtracting the outer bounds gives $Q^\\star-Q^\\pi\\le\\frac{\\gamma}{1-\\gamma}(\\max\\Delta-\\min\\Delta)\\mathbf 1$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Upper bound by iterating with monotonicity and shift, and the limit"
            },
            {
              "pts": 2,
              "item": "Lower bound for $Q^\\pi$ using $\\mathcal T^{\\pi_Q}Q=\\mathcal TQ$"
            },
            {
              "pts": 1,
              "item": "$Q^\\pi\\le Q^\\star$ and the span bound"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "In the running example ($\\gamma=0.9$), take $Q=r$, the first iterate of value iteration from 0. In the order $(w,a),(w,b),(h,a),(h,b)$: $Q=(0.3,0,1,0.6)$ and $\\mathcal TQ=(0.57,0.585,1.774,1.5)$. Compute $\\Delta$, the interval for $Q^\\star(h,a)$, and the span bound on the loss of the greedy policy. Compare with the bound you get by combining $\\|Q-Q^\\star\\|_\\infty\\le\\|\\Delta\\|_\\infty/(1-\\gamma)$ with Lemma 1.11. (The true value is $Q^\\star(h,a)=7.534$, and the true loss is $\\max(Q^\\star-Q^\\pi)=2.848$.)",
          "hints": [
            "$\\gamma/(1-\\gamma)=9$."
          ],
          "solution": "<p>$\\Delta=(0.27,\\,0.585,\\,0.774,\\,0.9)$, so $\\min\\Delta=0.27$, $\\max\\Delta=0.9$ and $\\operatorname{sp}(\\Delta)=0.63$.</p><p>Interval: $1.774+9(0.27)=4.204\\le Q^\\star(h,a)\\le1.774+9(0.9)=9.874$. It contains $7.534$.</p><p>Span bound on the loss: $9(0.63)=5.67$, against the true $2.848$.</p><p>Standard route: $\\|Q-Q^\\star\\|_\\infty\\le0.9/0.1=9$, and then Lemma 1.11 gives a loss of at most $2\\cdot9/0.1=180$. That is useless here, since no value can exceed $1/(1-\\gamma)=10$. The span bound is about 32 times smaller because it ignores the part of the residual that is common to all entries.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\Delta$, its min, max and span"
            },
            {
              "pts": 1,
              "item": "Interval $[4.204,9.874]$ and span bound 5.67"
            },
            {
              "pts": 1,
              "item": "Standard bound 180 and why it is worse"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "A colleague says: \"The same contraction argument works in the norm $\\|x\\|_{2,\\mu}=(\\sum_s\\mu(s)x(s)^2)^{1/2}$, which is what our regression controls.\" Refute this with a two-state Markov chain with one action, and state the condition on $\\mu$ under which the claim holds for policy evaluation.",
          "hints": [
            "Let both states move to state 2 and give state 2 little weight."
          ],
          "solution": "<p>Let both states move to state 2 with probability 1. For $x=(0,1)$, $\\bar Px=(1,1)$. So $\\|\\bar Px\\|_{2,\\mu}=1$ while $\\|x\\|_{2,\\mu}=\\sqrt{\\mu(2)}$. The factor $\\gamma\\|\\bar Px\\|/\\|x\\|=\\gamma/\\sqrt{\\mu(2)}$ exceeds 1 as soon as $\\mu(2)\\lt\\gamma^2$. The evaluation operator $V\\mapsto r+\\gamma\\bar PV$ then expands some distances.</p><p>It works when $\\mu$ is a stationary distribution of the chain, $\\mu^T\\bar P=\\mu^T$. By Jensen, $\\|\\bar Px\\|_{2,\\mu}^2\\le\\sum_s\\mu(s)\\sum_{s'}\\bar P(s,s')x(s')^2=\\|x\\|_{2,\\mu}^2$. That is the on-policy case. With data from another policy it can fail, which is one root of the instability of off-policy learning with function approximation.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Explicit example with factor $\\gamma/\\sqrt{\\mu(2)}\\gt1$"
            },
            {
              "pts": 1,
              "item": "Stationary $\\mu$ (on-policy) suffices, by Jensen"
            }
          ]
        }
      ],
      "takeaway": "Monotonicity plus the shift property is the whole content of discounting. It gives the contraction and also a two-sided certificate that ignores errors common to all entries."
    },
    {
      "id": "rlt-mdp-x2",
      "title": "When is a small value error a large policy loss?",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "Singh & Yee (1994) — An upper bound on the loss from approximate optimal-value functions",
        "url": "https://doi.org/10.1007/BF00993308",
        "relation": "adapted from"
      },
      "stem": "<p>The lessons prove $V^{\\pi_Q}\\ge V^\\star-\\frac{2\\epsilon}{1-\\gamma}\\mathbf 1$ when $\\|Q-Q^\\star\\|_\\infty\\le\\epsilon$. Here you treat the version for state values and then a refinement. Let $\\hat V$ satisfy $\\|\\hat V-V^\\star\\|_\\infty\\le\\epsilon$, and let $\\pi$ be greedy for $\\hat V$: $\\pi(s)\\in\\operatorname{argmax}_a\\{r(s,a)+\\gamma\\sum_{s'}P(s'|s,a)\\hat V(s')\\}$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Prove $V^\\pi\\ge V^\\star-\\frac{2\\gamma\\epsilon}{1-\\gamma}\\mathbf 1$, using the lemma quoted above. Where does the extra $\\gamma$ come from?",
          "hints": [
            "Define $\\hat Q=r+\\gamma P\\hat V$ and bound $\\|\\hat Q-Q^\\star\\|_\\infty$."
          ],
          "solution": "<p>Let $\\hat Q=r+\\gamma P\\hat V$. Since $Q^\\star=r+\\gamma PV^\\star$, $\\|\\hat Q-Q^\\star\\|_\\infty=\\gamma\\|P(\\hat V-V^\\star)\\|_\\infty\\le\\gamma\\epsilon$, because each entry of $P(\\hat V-V^\\star)$ is an average. The policy $\\pi$ is greedy for $\\hat Q$. Apply the lemma with error $\\gamma\\epsilon$: $V^\\pi\\ge V^\\star-\\frac{2\\gamma\\epsilon}{1-\\gamma}\\mathbf 1$.</p><p>The extra $\\gamma$ is there because the immediate reward is known exactly. The error enters only from the next step on, discounted once.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\hat Q=r+\\gamma P\\hat V$ and $\\|\\hat Q-Q^\\star\\|_\\infty\\le\\gamma\\epsilon$"
            },
            {
              "pts": 1,
              "item": "Application of the lemma"
            },
            {
              "pts": 1,
              "item": "Meaning of the extra factor"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Show that the constant cannot be improved. Use two states: $y$ is absorbing with reward 0. In $x$, action \"go\" pays 0 and moves to $y$; action \"stay\" pays $-2\\gamma\\epsilon$ and stays in $x$. Find $V^\\star$ and a $\\hat V$ with $\\|\\hat V-V^\\star\\|_\\infty=\\epsilon$ for which \"stay\" is greedy, and compute the loss. (Rewards outside $[0,1]$ do no harm: neither the claim in (a) nor its proof uses the range.)",
          "hints": [
            "Overvalue $x$ and undervalue $y$, each by $\\epsilon$."
          ],
          "solution": "<p>$V^\\star(y)=0$, and in $x$ going is best, so $V^\\star(x)=0$. Take $\\hat V(x)=\\epsilon$ and $\\hat V(y)=-\\epsilon$. Then in $x$:</p>$$\\text{go: }0+\\gamma(-\\epsilon)=-\\gamma\\epsilon,\\qquad\\text{stay: }-2\\gamma\\epsilon+\\gamma\\epsilon=-\\gamma\\epsilon.$$<p>The two are tied, so \"stay\" is a greedy choice. (To avoid relying on the tie, make the reward for staying $-2\\gamma\\epsilon+\\eta$ with small $\\eta\\gt0$.) The policy \"stay\" pays $-2\\gamma\\epsilon$ at every step: $V^\\pi(x)=-\\frac{2\\gamma\\epsilon}{1-\\gamma}$. The loss is $\\frac{2\\gamma\\epsilon}{1-\\gamma}$, exactly the bound.</p><p>Every inequality of the proof is an equality here: both errors have the worst sign, and the wrong action leads back to the same state, so the mistake is repeated for ever.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$V^\\star=(0,0)$"
            },
            {
              "pts": 1,
              "item": "$\\hat V=(\\epsilon,-\\epsilon)$ and the tie"
            },
            {
              "pts": 1,
              "item": "Loss $2\\gamma\\epsilon/(1-\\gamma)$"
            },
            {
              "pts": 1,
              "item": "Handles the tie, or explains why each inequality is tight"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Back to $Q$ with $\\|Q-Q^\\star\\|_\\infty\\le\\epsilon$ and $\\pi=\\pi_Q$. Let $\\Delta(s)$ be the gap in state $s$ between $V^\\star(s)$ and the best <em>non-optimal</em> action value ($\\Delta(s)=\\infty$ if all actions are optimal). Use the performance difference lemma to prove $$V^\\star(\\mu)-V^{\\pi}(\\mu)\\ \\le\\ \\frac{2\\epsilon}{1-\\gamma}\\ \\Pr_{s\\sim d^{\\pi}_\\mu}\\big(\\Delta(s)\\le2\\epsilon\\big).$$",
          "hints": [
            "Take the optimal policy as the baseline: $V^\\star(\\mu)-V^\\pi(\\mu)=\\frac1{1-\\gamma}\\mathbb E_{s\\sim d^\\pi_\\mu}[V^\\star(s)-Q^\\star(s,\\pi(s))]$.",
            "How large can $V^\\star(s)-Q^\\star(s,\\pi(s))$ be, and in which states can it be positive?"
          ],
          "solution": "<p>Take a stationary optimal policy $\\pi^\\star$ as the baseline of the lemma: $V^\\pi(\\mu)-V^\\star(\\mu)=\\frac1{1-\\gamma}\\mathbb E_{s\\sim d^\\pi_\\mu}[A^{\\pi^\\star}(s,\\pi(s))]$. With $g(s)=V^\\star(s)-Q^\\star(s,\\pi(s))\\ge0$ this reads $V^\\star(\\mu)-V^\\pi(\\mu)=\\frac1{1-\\gamma}\\mathbb E_{s\\sim d^\\pi_\\mu}[g(s)]$.</p><p>Bound on $g$: let $a^\\star$ be optimal in $s$. Then $g(s)=Q^\\star(s,a^\\star)-Q^\\star(s,\\pi(s))\\le Q(s,a^\\star)+\\epsilon-Q(s,\\pi(s))+\\epsilon\\le2\\epsilon$, since $\\pi(s)$ maximises $Q(s,\\cdot)$.</p><p>Where $g\\gt0$: then $\\pi(s)$ is not optimal, so $g(s)\\ge\\Delta(s)$. Together with $g(s)\\le2\\epsilon$ this forces $\\Delta(s)\\le2\\epsilon$. So $g(s)\\le2\\epsilon\\,\\mathbf 1\\{\\Delta(s)\\le2\\epsilon\\}$. Taking the expectation under $d^\\pi_\\mu$ gives the claim.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Lemma with $\\pi^\\star$ as the baseline and states from $d^\\pi_\\mu$"
            },
            {
              "pts": 1,
              "item": "$0\\le g(s)\\le2\\epsilon$"
            },
            {
              "pts": 1,
              "item": "$g(s)\\gt0$ implies $\\Delta(s)\\le2\\epsilon$"
            },
            {
              "pts": 1,
              "item": "Combination"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Take $\\gamma=0.99$, rewards in $[0,1]$ and $\\epsilon=0.5$. What does the uniform bound say, and is it informative? Suppose the policy spends 2% of its discounted time in states with $\\Delta(s)\\le1$. What does (c) give? Which of the inputs to (c) can you not observe in practice?",
          "hints": [
            "All values lie between 0 and 100."
          ],
          "solution": "<p>Uniform bound: $2(0.5)/0.01=100$. All values lie in $[0,100]$, so it says nothing, although the error is only 0.5% of the value range.</p><p>With (c): $100\\times0.02=2$, a loss of at most 2 on the scale 0 to 100. Most of the pessimism of the uniform bound comes from assuming a wrong decision in every state.</p><p>Not observable: $\\Delta(s)$ and $\\epsilon$ involve $Q^\\star$. The distribution $d^\\pi_\\mu$ belongs to the new policy, and is observable only by running or simulating it. One can plug in estimated gaps, but near-ties are exactly where estimated gaps are least reliable.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "100 (empty) against 2"
            },
            {
              "pts": 1,
              "item": "Names the unobservable inputs"
            }
          ]
        }
      ],
      "takeaway": "The factor 2/(1−γ) is attained only if the errors have the worst signs and the policy keeps returning to nearly tied states. The loss is an average over the states the new policy visits, and only small-gap states contribute."
    },
    {
      "id": "rlt-mdp-x3",
      "title": "One switch or many: when does a locally bad action pay?",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Kakade & Langford (2002) — Approximately optimal approximate reinforcement learning; AJKS Lemma 1.16",
        "url": "https://mlanthology.org/icml/2002/kakade2002icml-approximately/",
        "relation": "motivated by"
      },
      "stem": "<p>Let $\\pi'$ be a deterministic stationary policy with advantage $A=A^{\\pi'}$, and let $\\pi$ be a new deterministic stationary policy. Use the performance difference lemma $V^\\pi(s)-V^{\\pi'}(s)=\\frac1{1-\\gamma}\\sum_xd^\\pi_s(x)A(x,\\pi(x))$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "<em>One switch.</em> Let $\\pi$ differ from $\\pi'$ only in state $x$, where it plays $b$. Show that $V^\\pi(s)-V^{\\pi'}(s)$ has the sign of $A(x,b)$, or is zero, for <em>every</em> start $s$. Show also that at $s=x$ the change is $\\kappa A(x,b)$ with $1\\le\\kappa\\le\\frac1{1-\\gamma}$, and say what decides $\\kappa$.",
          "hints": [
            "$A(y,\\pi'(y))=0$ for all $y$.",
            "$d^\\pi_x(x)\\ge1-\\gamma$. Why?"
          ],
          "solution": "<p>In a state $y\\ne x$, $\\pi(y)=\\pi'(y)$ and $A(y,\\pi'(y))=Q^{\\pi'}(y,\\pi'(y))-V^{\\pi'}(y)=0$. Only $x$ contributes:</p>$$V^\\pi(s)-V^{\\pi'}(s)=\\frac{d^\\pi_s(x)}{1-\\gamma}\\,A(x,b).$$<p>The factor is nonnegative, so the sign is that of $A(x,b)$, and the change is zero if $\\pi$ never reaches $x$ from $s$. A single switch cannot help from one start and hurt from another.</p><p>At $s=x$: $\\kappa=\\frac{d^\\pi_x(x)}{1-\\gamma}=\\sum_t\\gamma^t\\Pr^\\pi(s_t=x|s_0=x)$. The term $t=0$ equals 1, so $\\kappa\\ge1$. All probabilities are at most 1, so $\\kappa\\le\\frac1{1-\\gamma}$. $\\kappa$ is the discounted number of visits to $x$ under the new policy: 1 if it never returns, $1/(1-\\gamma)$ if it never leaves.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Zero advantage where the policies agree"
            },
            {
              "pts": 1,
              "item": "Formula and common sign for all starts"
            },
            {
              "pts": 1,
              "item": "Bounds $1\\le\\kappa\\le1/(1-\\gamma)$"
            },
            {
              "pts": 1,
              "item": "$\\kappa$ as the discounted number of visits under the new policy"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "<em>Two switches.</em> States 1 and 2, $\\gamma=0.9$. In both states \"hold\" pays 0.2 and stays. In state 1 \"invest\" pays 0 and moves to state 2. In state 2 \"invest\" pays 1 and stays. Let $\\pi'$ hold everywhere. Compute $A(1,\\text{invest})$ and $A(2,\\text{invest})$. Then use the lemma to find the change from state 1 when both states switch, and check it by direct evaluation. What would you have concluded from testing the switch in state 1 alone?",
          "hints": [
            "Under the new policy started in 1, the process is in state 1 only at $t=0$."
          ],
          "solution": "<p>$V^{\\pi'}=0.2/0.1=2$ in both states. $A(1,\\text{invest})=0+0.9(2)-2=-0.2$ and $A(2,\\text{invest})=1+0.9(2)-2=0.8$.</p><p>New policy from 1: $d(1)=0.1$ and $d(2)=0.9$. Lemma: $10\\,[0.1(-0.2)+0.9(0.8)]=10(0.70)=7$. Directly: $V^\\pi(2)=1/0.1=10$ and $V^\\pi(1)=0+0.9(10)=9$, so the change is $9-2=7$.</p><p>Tested alone, the switch in state 1 has negative advantage, and by (a) it makes the policy worse from state 1 ($V=1.8$ instead of 2). Rejecting it for good would be a mistake: together with the switch in state 2 it is part of the optimal policy. A nonnegative advantage in every state is sufficient for improvement, not necessary.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Advantages $-0.2$ and $0.8$"
            },
            {
              "pts": 1,
              "item": "Occupancy $(0.1,0.9)$ and change 7"
            },
            {
              "pts": 1,
              "item": "Direct check $9-2$"
            },
            {
              "pts": 1,
              "item": "One-at-a-time testing rejects a component of the optimal policy"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "<em>Permanent elimination.</em> Let $M=\\max_{s,a}A(s,a)\\ge0$. Prove that $A(x,b)\\lt-\\frac{\\gamma M}{1-\\gamma}$ implies that $b$ is not optimal in $x$, whatever the rest of the policy becomes. Does the test remove \"invest\" in state 1 in part (b)?",
          "hints": [
            "Bound $V^\\star-V^{\\pi'}$ by the performance difference lemma with $\\pi=\\pi^\\star$.",
            "Then bound $Q^\\star(x,b)-Q^{\\pi'}(x,b)$."
          ],
          "solution": "<p>By the lemma with $\\pi=\\pi^\\star$, $V^\\star(s)-V^{\\pi'}(s)$ is $\\frac1{1-\\gamma}$ times an average of advantages, so it is at most $\\frac M{1-\\gamma}$. (And $M\\ge0$, because $A(s,\\pi'(s))=0$.) Then</p>$$Q^\\star(x,b)=Q^{\\pi'}(x,b)+\\gamma\\sum_{s'}P(s'|x,b)[V^\\star(s')-V^{\\pi'}(s')]\\le V^{\\pi'}(x)+A(x,b)+\\frac{\\gamma M}{1-\\gamma}.$$<p>If $A(x,b)\\lt-\\frac{\\gamma M}{1-\\gamma}$, the right side is strictly below $V^{\\pi'}(x)\\le V^\\star(x)$. So $Q^\\star(x,b)\\lt V^\\star(x)$, and $b$ is not optimal.</p><p>In (b), $M=0.8$ and the threshold is $-0.9(0.8)/0.1=-7.2$. Since $-0.2\\gt-7.2$, the test does not remove \"invest\" in state 1. That is right, because it is optimal there.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$V^\\star-V^{\\pi'}\\le M/(1-\\gamma)$"
            },
            {
              "pts": 1,
              "item": "Bound on $Q^\\star(x,b)$ and conclusion"
            },
            {
              "pts": 1,
              "item": "Threshold $-7.2$: not eliminated"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Translate (a) and (b) into advice for testing changes to a trading strategy one component at a time. Name one situation where one-at-a-time testing is enough.",
          "hints": [
            "What does $A^{\\pi'}$ assume about the rest of the strategy?"
          ],
          "solution": "<p>The advantage of a change assumes that the rest of the strategy stays as it is. A new entry rule tested with the old exit rule can look bad only because the exits waste what the entries create. So test natural pairs jointly, or re-test rejected components after the baseline has changed. For a single accepted change, (a) says that the direction of the effect is the same from every starting state, and that its size is the per-visit gain times how often the new policy meets the state.</p><p>One at a time is enough when changes do not interact through the state: for example, two sleeves with separate capital, no shared limits and no market impact, so that neither changes the states or the continuation values of the other. It is also enough to confirm optimality: if no single switch has a positive advantage, the policy is optimal.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Advantage is conditional on the old continuation; test jointly or re-test"
            },
            {
              "pts": 1,
              "item": "Valid case: no interaction through the state (or the optimality test)"
            }
          ]
        }
      ],
      "takeaway": "A single switch helps from everywhere or hurts from everywhere, with size equal to its advantage times the discounted visits. Several switches interact, so a rejected action is gone for good only with a certificate."
    },
    {
      "id": "rlt-mdp-x4",
      "title": "A budget on building: price, optimal randomisation, two ways to mix",
      "points": 14,
      "difficulty": 3,
      "source": {
        "label": "AJKS §1.3.4; Altman (1999) — Constrained Markov Decision Processes",
        "url": "https://doi.org/10.1201/9781315140223",
        "relation": "motivated by"
      },
      "stem": "<p>Running example with $\\gamma=0.9$, started in $w$. Action $b$ uses a scarce resource, and the discounted frequency of $b$ may not exceed $C$:</p>$$\\max_{d\\in\\mathcal K_w}\\ \\frac1{1-\\gamma}\\langle d,r\\rangle\\quad\\text{s.t.}\\quad d(w,b)+d(h,b)\\le C.$$<p>Here $\\mathcal K_w$ is the state–action polytope $\\mathcal K_\\mu$ of the lessons with $\\mu$ concentrated on $w$.</p><p>Recall $r(w,a)=0.3$ (stay in $w$), $r(w,b)=0$ (to $h$ with probability 0.5), $r(h,a)=1$ (to $w$ with probability 0.2), $r(h,b)=0.6$ (stay in $h$). Without the budget the optimal policy is $(b,a)$. It has $d(w,b)=\\frac{28}{73}\\approx0.3836$ and value $6.1644$ from $w$. For $(a,a)$: $V=(3,5.5)$, $A(w,b)=0.825$, $A(h,b)=0.05$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "General claim. Let $c(s,a)$ be a cost and let the constraint be $\\langle d,c\\rangle\\le C$. Show that for every $\\lambda\\ge0$ the constrained optimum is at most $$V^\\star_\\lambda(\\mu)+\\frac{\\lambda C}{1-\\gamma},$$ where $V^\\star_\\lambda$ is the optimal value of the <em>unconstrained</em> MDP with reward $r-\\lambda c$. When is the bound attained?",
          "hints": [
            "Add and subtract $\\lambda\\langle d,c\\rangle$ in the objective."
          ],
          "solution": "<p>Let $d\\in\\mathcal K_\\mu$ with $\\langle d,c\\rangle\\le C$ and $\\lambda\\ge0$. Then</p>$$\\frac{\\langle d,r\\rangle}{1-\\gamma}=\\frac{\\langle d,r-\\lambda c\\rangle}{1-\\gamma}+\\frac{\\lambda\\langle d,c\\rangle}{1-\\gamma}\\le V^\\star_\\lambda(\\mu)+\\frac{\\lambda C}{1-\\gamma},$$<p>since $d$ is the occupancy measure of some policy, whose value under the reward $r-\\lambda c$ is at most $V^\\star_\\lambda(\\mu)$. This is weak duality for the budget row.</p><p>Equality holds if and only if both inequalities are equalities: $d$ comes from a policy that is optimal for the reward $r-\\lambda c$, and $\\lambda(\\langle d,c\\rangle-C)=0$ (complementary slackness).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Decomposition of the objective"
            },
            {
              "pts": 1,
              "item": "Bound, using that $d$ is an occupancy measure"
            },
            {
              "pts": 1,
              "item": "Conditions for equality"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Consider policies that play $b$ in $w$ with probability $p$ and $a$ in $h$. Let $y=d(w,b)$ and let $m$ be the total mass at $w$. Show that $m=1-\\frac{45}{28}y$ and that the value from $w$ is $3+8.25\\,y$. For $C=0.2$ find $m$, $p$ and the value.",
          "hints": [
            "Balance at $w$: $m=0.1+0.9\\,[(m-y)+0.5y+0.2(1-m)]$."
          ],
          "solution": "<p>Mass at $w$: injection $0.1$; from $(w,a)$ all of $m-y$ returns; from $(w,b)$ half of $y$; from $h$ a fifth of $1-m$. So</p>$$m=0.1+0.9\\big[(m-y)+0.5y+0.2(1-m)\\big]=0.28+0.72m-0.45y,$$<p>hence $0.28m=0.28-0.45y$ and $m=1-\\frac{45}{28}y$.</p><p>Value: $10\\,[0.3(m-y)+1\\cdot(1-m)]=10\\,[1-0.7m-0.3y]$. Insert $m$: $0.7\\cdot\\frac{45}{28}=1.125$, so it equals $10\\,[0.3+0.825y]=3+8.25y$.</p><p>The value increases in $y$, so use the whole budget: $y=0.2$, $m=1-\\frac9{28}=\\frac{19}{28}\\approx0.6786$, $p=y/m=\\frac{5.6}{19}\\approx0.2947$, and the value is $4.65$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Balance equation and $m=1-\\frac{45}{28}y$"
            },
            {
              "pts": 1,
              "item": "Value $3+8.25y$"
            },
            {
              "pts": 1,
              "item": "$C=0.2$: $m\\approx0.679$, $p\\approx0.295$, value 4.65"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Prove that 4.65 is optimal among <em>all</em> policies that respect the budget, including those that use $b$ in $h$. Use (a) with $\\lambda=0.825$.",
          "hints": [
            "In the MDP with reward $r-\\lambda\\mathbf 1\\{b\\}$, the policy $(a,a)$ still has $V=(3,5.5)$. What are its advantages?"
          ],
          "solution": "<p>Take $\\lambda=0.825$ and $c=\\mathbf 1\\{\\text{action}=b\\}$. The policy $(a,a)$ never pays the charge, so its value is still $(3,5.5)$. Its advantages in the charged MDP are the old ones minus $\\lambda$ for $b$: $(w,b)$: $0.825-0.825=0$; $(h,b)$: $0.05-0.825\\lt0$; and $0$ for $a$. No action has a positive advantage, so $(a,a)$ is optimal there and $V^\\star_\\lambda(w)=3$.</p><p>By (a), every policy within the budget has value at most $3+\\frac{0.825\\cdot0.2}{0.1}=3+1.65=4.65$. The policy of (b) attains it, so it is optimal.</p><p>The conditions for equality hold: the policy uses only actions with zero advantage in the charged MDP ($a$ or $b$ in $w$, $a$ in $h$), and the budget is used up.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Value of $(a,a)$ unchanged in the charged MDP"
            },
            {
              "pts": 1,
              "item": "Advantages show it is optimal, $V^\\star_\\lambda(w)=3$"
            },
            {
              "pts": 1,
              "item": "Upper bound 4.65"
            },
            {
              "pts": 1,
              "item": "Attained, with complementary slackness"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "(i) What is the shadow price of the budget in value per unit of $C$, and for which $C$ does it drop to zero? (ii) A desk instead tosses one coin at the start: with probability $\\alpha$ it follows $(b,a)$ for ever, otherwise $(a,a)$ for ever. Find the $\\alpha$ that uses the budget exactly and the value. (iii) Both schemes have the same expected value and expected use. Why might a risk manager accept only one of them?",
          "hints": [
            "The occupancy measure of the coin scheme is the mixture of the two occupancy measures."
          ],
          "solution": "<p>(i) The value is $3+8.25C$ as long as the budget binds, so the price is $8.25=\\lambda/(1-\\gamma)$ per unit of $C$. At $C=\\frac{28}{73}\\approx0.3836$ the unconstrained optimum is feasible (value $3+8.25\\cdot\\frac{28}{73}=6.1644$), and the price is zero from there on.</p><p>(ii) The use is $\\alpha\\cdot\\frac{28}{73}=0.2$, so $\\alpha=\\frac{14.6}{28}\\approx0.5214$. The value is $(1-\\alpha)3+\\alpha(6.1644)=3+0.5214(3.1644)=4.65$: the same, because the value is linear in $d$ and both schemes have the same $d$. Note $\\alpha\\ne p$: mixing policies at the start is not mixing actions at each visit.</p><p>(iii) The constraint holds only in expectation. Under the coin scheme each run either uses nothing or uses $0.3836$ in expectation, almost twice the budget. The per-visit scheme has expected use $0.2$ in every run at the start, although its realised use also varies. If the limit is meant for each account or each year, an expected-value constraint is the wrong model, and the remaining budget has to be part of the state.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Price 8.25, zero from $C\\approx0.384$ on"
            },
            {
              "pts": 1,
              "item": "$\\alpha\\approx0.521$, same value 4.65"
            },
            {
              "pts": 1,
              "item": "Expectation constraint against a per-run limit"
            }
          ]
        }
      ],
      "takeaway": "One linear budget makes randomisation optimal and turns into a price per use: solve the unconstrained MDP with that charge. The guarantee holds only on average, and for a hard limit the remaining budget belongs in the state."
    },
    {
      "id": "rlt-mdp-x5",
      "title": "Reward shaping, constants and mark-to-market",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Ng, Harada & Russell (1999) — Policy invariance under reward transformations; S&B exercises 3.15 and 3.16",
        "url": "https://mlanthology.org/icml/1999/ng1999icml-policy/",
        "relation": "adapted from"
      },
      "stem": "<p>Let $\\Phi:\\mathcal S\\to\\mathbb R$ be any function, and define the shaped reward $r'(s,a)=r(s,a)+\\gamma\\sum_{s'}P(s'|s,a)\\Phi(s')-\\Phi(s)$ in a discounted MDP with $\\gamma\\lt1$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Prove that $Q'^\\pi=Q^\\pi-\\Phi$ for every stationary $\\pi$ (with $\\Phi$ read as a function of $(s,a)$ that ignores $a$). Deduce that advantages are unchanged and that $M$ and $M'$ have the same optimal policies.",
          "hints": [
            "Show that $Q^\\pi-\\Phi$ solves the consistency equation with reward $r'$, and use uniqueness."
          ],
          "solution": "<p>Let $X(s,a)=Q^\\pi(s,a)-\\Phi(s)$. Then</p>$$r'(s,a)+\\gamma\\sum_{s'}P(s'|s,a)\\sum_{a'}\\pi(a'|s')X(s',a')=r(s,a)+\\gamma\\sum_{s'}P(s'|s,a)\\Phi(s')-\\Phi(s)+\\gamma\\sum_{s'}P(s'|s,a)[V^\\pi(s')-\\Phi(s')].$$<p>The $\\Phi(s')$ terms cancel, and the right side is $r(s,a)+\\gamma\\sum_{s'}P(s'|s,a)V^\\pi(s')-\\Phi(s)=X(s,a)$. So $X$ solves the consistency equation of $\\pi$ in $M'$. Its solution is unique because $I-\\gamma P^\\pi$ is invertible ($\\gamma\\lt1$), so $X=Q'^\\pi$.</p><p>Averaging over $a\\sim\\pi$: $V'^\\pi=V^\\pi-\\Phi$, and so $A'^\\pi=Q'^\\pi-V'^\\pi=A^\\pi$. All values in a state move by the same amount $-\\Phi(s)$, whatever the policy. So a policy maximises $V'^\\pi(s)$ for all $s$ exactly when it maximises $V^\\pi(s)$ for all $s$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "$Q^\\pi-\\Phi$ satisfies the consistency equation for $r'$"
            },
            {
              "pts": 1,
              "item": "Uniqueness, with $\\gamma\\lt1$"
            },
            {
              "pts": 1,
              "item": "Advantages and optimal policies unchanged"
            }
          ]
        },
        {
          "label": "b",
          "points": 2,
          "prompt": "Which $\\Phi$ turns \"add a constant $c$ to every reward\" into a special case of shaping? State the resulting change of values.",
          "hints": [
            "Try a constant $\\Phi$."
          ],
          "solution": "<p>For $\\Phi\\equiv k$ the shaping term is $\\gamma k-k=-(1-\\gamma)k$. It equals $c$ for $k=-\\frac c{1-\\gamma}$. By (a), $Q'^\\pi=Q^\\pi-k=Q^\\pi+\\frac c{1-\\gamma}$ for every policy: all values move by the same constant and no ranking changes. This is why the normalisation $r\\in[0,1]$ costs nothing beyond a rescaling.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\Phi\\equiv-c/(1-\\gamma)$"
            },
            {
              "pts": 1,
              "item": "All values shift by $c/(1-\\gamma)$"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Now let the agent end the episode. In the only live state, \"stop\" pays 1 and ends the episode (value 0 afterwards), and \"wait\" pays 0 and continues; $\\gamma=0.9$. A designer adds a bonus $c\\gt0$ to every step on which the agent acts. For which $c$ does the optimal policy change? Check with $c=0.2$. Why is there no contradiction with (b), and what does (a) say about the value $\\Phi$ must take after termination?",
          "hints": [
            "Compare stopping now with never stopping. Mixtures (wait $n$ steps, then stop) lie in between."
          ],
          "solution": "<p>With the bonus, stopping now is worth $1+c$ and never stopping $\\frac c{1-\\gamma}$. Waiting $n$ steps and then stopping is worth $c\\frac{1-\\gamma^n}{1-\\gamma}+\\gamma^n(1+c)=\\gamma^n(1+c)+(1-\\gamma^n)\\frac c{1-\\gamma}$, a weighted average of the two, so one of the two extremes is optimal.</p><p>Waiting for ever wins if and only if $\\frac c{1-\\gamma}\\gt1+c$, that is $c\\gt\\frac{1-\\gamma}\\gamma=\\frac19\\approx0.111$. For $c=0.2$: $0.2/0.1=2\\gt1.2$, so the agent never stops, although without the bonus it stops at once (1 against 0).</p><p>No contradiction: as an MDP with an absorbing end state, the bonus was added in the live state but not in the end state, so it is not a constant added to <em>all</em> rewards. In terms of (a): the end state is absorbing with reward 0, and its shaped reward is $\\gamma\\Phi(\\text{end})-\\Phi(\\text{end})$, which is 0 only if $\\Phi(\\text{end})=0$. A constant potential $-c/(1-\\gamma)$ violates this. So potentials are safe in episodic problems if they are set to 0 at termination.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Values $1+c$ and $c/(1-\\gamma)$, and that the extremes suffice"
            },
            {
              "pts": 1,
              "item": "Threshold $c\\gt(1-\\gamma)/\\gamma=1/9$"
            },
            {
              "pts": 1,
              "item": "$c=0.2$: 2 against 1.2"
            },
            {
              "pts": 1,
              "item": "Bonus missing in the end state; $\\Phi=0$ there"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "A trading simulator can pay the agent in two ways. <em>Realised</em>: the P&amp;L of a position is paid only when it is closed. <em>Mark-to-market</em>: the change of P&amp;L is paid every day. Let $U_t$ be the unrealised P&amp;L before the decision at $t$ ($U=0$ when flat), so that $\\text{mtm}_t=\\text{realised}_t+U_{t+1}-U_t$. Write mark-to-market as a potential-based shaping of realised P&amp;L plus a remainder. For $\\gamma\\lt1$, which behaviour does the remainder reward?",
          "hints": [
            "Compare $U_{t+1}-U_t$ with $\\gamma U_{t+1}-U_t$."
          ],
          "solution": "<p>With $\\Phi=U$ (a function of the state, if the state contains the entry price or $U$ itself),</p>$$\\text{mtm}_t=\\text{realised}_t+\\underbrace{(\\gamma U_{t+1}-U_t)}_{\\text{shaping}}+(1-\\gamma)U_{t+1}.$$<p>The shaping part changes no decision, by (a). The remainder pays $(1-\\gamma)U_{t+1}$ per step for carrying an unrealised gain and charges the same for carrying an unrealised loss.</p><p>So with $\\gamma\\lt1$ the two rewards are not equivalent. Relative to mark-to-market, the realised reward favours closing winners early (to receive the gain before it is discounted) and postponing the closing of losers: a disposition effect created by discounting the payment date. Mark-to-market is the natural choice, because capital changes when prices change. If one wants the realised convention for sparse rewards but undistorted learning, use the shaping term with its factor $\\gamma$. As $\\gamma\\to1$ the per-step remainder vanishes.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Decomposition with remainder $(1-\\gamma)U_{t+1}$"
            },
            {
              "pts": 1,
              "item": "Shaping part is harmless by (a)"
            },
            {
              "pts": 1,
              "item": "Remainder favours carrying gains; the realised reward favours closing winners and keeping losers"
            }
          ]
        }
      ],
      "takeaway": "A term of the form γΦ(s')−Φ(s) shifts values and leaves decisions alone. Anything else, such as a bonus per step before termination or a missing γ, changes the problem."
    },
    {
      "id": "rlt-mdp-x6",
      "title": "How long must the horizon be before it pays to invest?",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "AJKS §1.2 and §1.3.1 (finite and discounted horizons)",
        "url": "https://rltheorybook.github.io/",
        "relation": "motivated by"
      },
      "stem": "<p>In state $p$ (\"poor\") the agent can <em>collect</em>, which pays $c$ and stays in $p$, or <em>invest</em>, which pays 0 and moves to state $q$ (\"rich\"). State $q$ pays $R$ at every step for ever. Let $0\\lt c\\lt R\\le1$. As in the finite-horizon lesson, $k$ counts the steps to go, the current step included.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Finite horizon, no discount. Show that with $k$ steps to go it is strictly optimal to invest now if and only if $k\\gt\\frac R{R-c}$. Describe the optimal policy for a long horizon in words.",
          "hints": [
            "List all plans: collect for $j$ steps, then invest; or never invest. For which $j$ is the first kind best?"
          ],
          "solution": "<p>Plans from $p$ with $k$ steps to go: collect $j$ times and then invest, $0\\le j\\le k-1$, worth $jc+(k-j-1)R$; or never invest, worth $kc$. The first expression has slope $c-R\\lt0$ in $j$, so among plans that invest, investing now is strictly best, with value $(k-1)R$. The comparison left is $(k-1)R\\gt kc$, that is $k(R-c)\\gt R$, or $k\\gt\\frac R{R-c}$.</p><p>So the optimal policy depends on time: in $p$ invest while more than $R/(R-c)$ steps remain, and collect afterwards. Starting in $p$ with a long horizon, the agent invests at the first step. An agent that finds itself in $p$ close to the end collects.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Enumeration of plans"
            },
            {
              "pts": 1,
              "item": "Investing now beats investing later"
            },
            {
              "pts": 1,
              "item": "Threshold $k\\gt R/(R-c)$"
            },
            {
              "pts": 1,
              "item": "Time-dependent policy described"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Discounted infinite horizon. Show that investing is optimal if and only if $\\gamma R\\ge c$, and rewrite the condition with the effective horizon $H_{\\text{eff}}=\\frac1{1-\\gamma}$. Compare with (a).",
          "hints": [
            "By Theorem 1.7 it is enough to compare two stationary policies."
          ],
          "solution": "<p>A stationary deterministic policy is optimal, so compare \"always collect\", $\\frac c{1-\\gamma}$, with \"invest\", $\\gamma\\frac R{1-\\gamma}$. Investing is optimal if and only if $\\gamma R\\ge c$.</p><p>In terms of the effective horizon: $\\gamma\\ge c/R\\iff1-\\gamma\\le\\frac{R-c}R\\iff H_{\\text{eff}}\\ge\\frac R{R-c}$. This is the same break-even number as in (a) (with a tie at equality in both). In this problem a discount factor $\\gamma$ makes the same decision as a deadline $1/(1-\\gamma)$ steps away.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Two stationary policies suffice"
            },
            {
              "pts": 1,
              "item": "$\\gamma R\\ge c$"
            },
            {
              "pts": 1,
              "item": "$H_{\\text{eff}}\\ge R/(R-c)$, the same break-even as (a)"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Receding horizon. At every step the agent solves the discounted problem with $H$ steps to go and terminal value 0, plays the first action and repeats. In a general MDP with $r\\in[0,1]$ prove that this stationary policy loses at most $\\frac{\\gamma^H}{(1-\\gamma)^2}$ against $V^\\star$. Then, for $\\gamma=0.9$, compute the $H$ that the bound needs for a loss of at most $0.1$, and the smallest $H$ that works in this problem with $c=0.3$ and $R=0.5$.",
          "hints": [
            "The policy is greedy for $\\hat V=$ the $(H-1)$-step optimal value, and $0\\le V^\\star-\\hat V\\le\\frac{\\gamma^{H-1}}{1-\\gamma}$.",
            "The error has one sign. Use it to save the factor 2."
          ],
          "solution": "<p>Let $\\hat V$ be the optimal value with $H-1$ steps and terminal value 0. Rewards are in $[0,1]$, so $0\\le V^\\star-\\hat V\\le\\epsilon:=\\sum_{t\\ge H-1}\\gamma^t=\\frac{\\gamma^{H-1}}{1-\\gamma}$. The policy $\\pi$ picks $\\pi(s)\\in\\operatorname{argmax}_a\\hat Q(s,a)$ with $\\hat Q=r+\\gamma P\\hat V$, so $0\\le Q^\\star-\\hat Q\\le\\gamma\\epsilon$. For an optimal action $a^\\star$ in $s$:</p>$$Q^\\star(s,a^\\star)-Q^\\star(s,\\pi(s))\\le\\hat Q(s,a^\\star)+\\gamma\\epsilon-\\hat Q(s,\\pi(s))\\le\\gamma\\epsilon.$$<p>So the loss per step is at most $\\gamma\\epsilon$. By the performance difference lemma (baseline $\\pi^\\star$) the total loss is at most $\\frac{\\gamma\\epsilon}{1-\\gamma}=\\frac{\\gamma^H}{(1-\\gamma)^2}$. The factor 2 is gone because $\\hat V$ errs only downwards.</p><p>Numbers: $0.9^H\\le0.1\\cdot0.01=0.001$ gives $H\\ge65.6$, so $H=66$.</p><p>In this problem: with $H=2$, investing gives $0.9(0.5)=0.45$ and collecting twice $0.3+0.27=0.57$, so the agent collects. With $H=3$, investing gives $0.5(0.9+0.81)=0.855$ and collecting $0.3(1+0.9+0.81)=0.813$, so it invests, which is optimal since $\\gamma R=0.45\\ge0.3$. (Collecting once and then investing gives $0.3+0.81(0.5)=0.705$.) The smallest $H$ is 3. With $H\\le2$ the agent collects for ever and gets $3$ instead of $4.5$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "One-sided error of $\\hat V$ and $\\hat Q$"
            },
            {
              "pts": 1,
              "item": "Per-step loss $\\gamma\\epsilon$ and total $\\gamma^H/(1-\\gamma)^2$"
            },
            {
              "pts": 1,
              "item": "$H=66$ from the bound"
            },
            {
              "pts": 1,
              "item": "$H=3$ suffices here; $H\\le2$ gives 3 instead of 4.5"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "A manager is judged each calendar year. Use (a) to say what happens to investments that pay off slowly as the year end approaches, and name one modelling change that removes the effect without lengthening the evaluation period.",
          "hints": [
            "What replaces $V_H=0$?"
          ],
          "solution": "<p>With $k$ periods left in the year and nothing credited afterwards, any investment with break-even $R/(R-c)\\ge k$ is rejected, even if it is worth making for ever. The set of accepted projects shrinks as the year end approaches: late in the year only fast pay-offs survive. In trading terms: slow signals are not entered, and entry costs are not spent, in the last weeks.</p><p>Remedy: a terminal value. Credit the state at the deadline with an estimate of its continuation value (in the example $V_H(q)-V_H(p)\\gt0$, for instance the expected remaining alpha of the book net of exit costs) instead of 0. The recursion is the same, and only the terminal condition changes. A rolling evaluation window is another possible answer.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Slow pay-offs are rejected near the deadline"
            },
            {
              "pts": 1,
              "item": "Terminal value (or rolling window)"
            }
          ]
        }
      ],
      "takeaway": "Investing needs a horizon longer than R/(R−c), whether the horizon is a deadline or 1/(1−γ). General bounds ask for far longer planning windows than a given problem needs, but too short a window can postpone a good investment for ever."
    },
    {
      "id": "rlt-mdp-x7",
      "title": "Trading a persistent signal with costs: the position is part of the state",
      "points": 14,
      "difficulty": 2,
      "source": {
        "label": "Stanford EE365, Markov decision processes (trading example, slides 18–19); Gârleanu & Pedersen (2013), doi 10.1111/jofi.12080",
        "url": "https://web.stanford.edu/class/ee365/lectures/mdp.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>A signal $z_t\\in\\{-1,+1\\}$ keeps its value the next day with probability $q\\in(\\frac12,1)$, independently of what you do. You hold $n_t\\in\\{-1,+1\\}$ units. Each day you see $z_t$ and the position $n$ you carry, choose the new position $n'$, earn $\\alpha zn'$ (with $\\alpha\\gt0$) and pay $\\kappa|n'-n|$. Put $\\beta=2q-1$ (the one-day autocorrelation of the signal) and let $\\gamma\\lt1$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Write the problem as an MDP and show that it reduces to a single state variable $x=zn\\in\\{+1,-1\\}$ (aligned or misaligned) with the actions \"keep\" and \"flip\". Give rewards and transitions. Why may the rewards lie outside $[0,1]$?",
          "hints": [
            "What happens to rewards and transitions if you change the sign of both $z$ and $n$?"
          ],
          "solution": "<p>State $(z,n)$, action $n'$, reward $\\alpha zn'-\\kappa|n'-n|$, next state $(z',n')$ with $z'=z$ with probability $q$. Changing the sign of $z$, $n$ and $n'$ together changes neither rewards nor transition probabilities, so only $x=zn$ matters.</p><p>Keep: reward $\\alpha x$, and the alignment after the trade is $x$. Flip: reward $-\\alpha x-2\\kappa$, and the alignment after the trade is $-x$. The next $x$ equals the alignment after the trade with probability $q$, and has the opposite sign with probability $1-q$. The expected next alignment is therefore $\\beta$ times the alignment after the trade.</p><p>Adding a constant to all rewards and multiplying them by a positive number changes all values by the same affine map, so the finite set of rewards can be scaled into $[0,1]$ without changing the optimal policy. (The problem has no terminating action.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "MDP with state $(z,n)$"
            },
            {
              "pts": 1,
              "item": "Reduction to $x$ with rewards and transitions"
            },
            {
              "pts": 1,
              "item": "Affine normalisation"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Consider \"follow\" (always end the day aligned) and \"never trade\". Compute both value functions. Prove that \"follow\" is optimal if and only if $$\\kappa\\le\\frac{\\alpha}{1-\\gamma\\beta},$$ and that otherwise \"never trade\" is optimal.",
          "hints": [
            "Under \"follow\", $V(-)=V(+)-2\\kappa$. Under \"never trade\", $V(x)=\\alpha x/(1-\\gamma\\beta)$.",
            "A stationary policy is optimal if and only if no action has a positive advantage. Compute the two advantages for each policy."
          ],
          "solution": "<p><em>Follow.</em> $V(+)=\\alpha+\\gamma[qV(+)+(1-q)V(-)]$ and $V(-)=V(+)-2\\kappa$ (flip, pay $2\\kappa$, then as in $+$). So $V(+)=\\frac{\\alpha-2\\gamma(1-q)\\kappa}{1-\\gamma}$.</p><p>Advantages of deviating. In $-$, keep instead of flip: the difference (keep − flip) is $-\\alpha-(\\alpha-2\\kappa)+\\gamma(1-2q)[V(+)-V(-)]=-2\\alpha+2\\kappa-2\\gamma\\beta\\kappa=2[\\kappa(1-\\gamma\\beta)-\\alpha]$. It is $\\le0$ if and only if $\\kappa\\le\\frac\\alpha{1-\\gamma\\beta}$. In $+$, flip instead of keep: $-2\\alpha-2\\kappa-\\gamma\\beta\\cdot2\\kappa\\lt0$ always. So \"follow\" is optimal exactly under the stated condition.</p><p><em>Never trade.</em> $V(x)=\\alpha x+\\gamma\\mathbb E[V(x')]$ with $\\mathbb E[x']=\\beta x$ gives $V(x)=\\frac{\\alpha x}{1-\\gamma\\beta}$. Deviating in $-$ (flip − keep): $2\\alpha-2\\kappa+\\gamma\\beta[V(+)-V(-)]=2\\alpha-2\\kappa+\\frac{2\\gamma\\beta\\alpha}{1-\\gamma\\beta}=2\\Big[\\frac\\alpha{1-\\gamma\\beta}-\\kappa\\Big]$, which is $\\le0$ if and only if $\\kappa\\ge\\frac\\alpha{1-\\gamma\\beta}$. In $+$ flipping loses $\\frac{2\\alpha}{1-\\gamma\\beta}+2\\kappa\\gt0$. So \"never trade\" is optimal exactly when $\\kappa\\ge\\frac\\alpha{1-\\gamma\\beta}$. At equality both are optimal.</p><p>Meaning: $\\frac\\alpha{1-\\gamma\\beta}=\\sum_t\\gamma^t\\beta^t\\alpha$ is the present value of the alpha of one aligned unit as the signal decays. Trade if and only if this exceeds the cost per unit traded.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Value of follow"
            },
            {
              "pts": 1,
              "item": "Value of never trade, $\\alpha x/(1-\\gamma\\beta)$"
            },
            {
              "pts": 1,
              "item": "Advantage of keeping under follow, with the threshold"
            },
            {
              "pts": 1,
              "item": "Advantage of flipping under never trade, with the threshold"
            },
            {
              "pts": 1,
              "item": "Checks the $+$ state and concludes by the optimality test"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Let $\\alpha=2$ bp per day, $q=0.9$, $\\gamma=0.99$. Compute the break-even cost. For $\\kappa=5$ bp compute the values of both policies in both states. What does a myopic trader ($\\gamma=0$) do at $\\kappa=5$, and what is the difference worth in the aligned state?",
          "hints": [
            "$\\beta=0.8$ and $1-\\gamma\\beta=0.208$."
          ],
          "solution": "<p>Break-even: $2/0.208=9.615$ bp per unit traded.</p><p>Follow at $\\kappa=5$: $V(+)=\\frac{2-2(0.99)(0.1)(5)}{0.01}=\\frac{2-0.99}{0.01}=101$ bp and $V(-)=101-10=91$ bp. Never trade: $V(\\pm)=\\pm9.615$ bp.</p><p>Myopic: with $\\gamma=0$ the condition is $\\kappa\\le\\alpha=2$ bp, so at $5$ bp the myopic trader never trades. In the aligned state he has $9.6$ bp instead of $101$ bp. The myopic rule compares the cost with one day of alpha. The right comparison is with the discounted sum over the life of the signal, here $4.8$ times larger.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Break-even 9.615 bp"
            },
            {
              "pts": 1,
              "item": "Values 101, 91 and ±9.615"
            },
            {
              "pts": 1,
              "item": "The myopic trader does not trade; the comparison"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "(i) A colleague drops $n$ from the state \"to save dimensions\". Which property of an MDP fails, and why can no policy of the form $n'=f(z)$ reproduce \"never trade\"? (ii) At $\\kappa=8$ you estimate $q=0.9$, but the truth is $q=0.85$. Which policy do you choose, which is right, and what does the mistake cost in the aligned state? What does this say about the effort to spend on estimating $\\alpha$ and on estimating persistence?",
          "hints": [
            "For (ii) recompute $1-\\gamma\\beta$ with $\\beta=0.7$."
          ],
          "solution": "<p>(i) The reward $\\alpha zn'-\\kappa|n'-n|$ is no longer a function of (state, action), so the Bellman equations on $z$ alone are not valid. \"Never trade\" means $n'=n$. With state $z$ alone, $n'=f(z)$ gives the same position whatever you hold, so it cannot tell a holder of $+1$ from a holder of $-1$ on the same day. (A constant position $f\\equiv+1$ never trades again, but it forces a trade on someone who starts at $-1$.)</p><p>(ii) With $q=0.9$ the threshold is $9.6\\gt8$: follow. With the true $q=0.85$, $\\beta=0.7$, $1-\\gamma\\beta=0.307$ and the threshold is $2/0.307=6.51\\lt8$: never trade is right. True values in the aligned state: follow $\\frac{2-2(0.99)(0.15)(8)}{0.01}=\\frac{2-2.376}{0.01}=-37.6$ bp, never trade $+6.5$ bp. The mistake costs about $44.1$ bp.</p><p>The threshold depends on $\\alpha$ and on $\\frac1{1-\\gamma\\beta}$ in the same multiplicative way: an error of $0.05$ in $q$ moved it by a third, as much as a 32% error in $\\alpha$. For slow signals the decay rate deserves the same care as the size of the alpha.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Reward not a function of (state, action); $f(z)$ cannot express 'keep what you have'"
            },
            {
              "pts": 1,
              "item": "Threshold 6.51, wrong choice, cost about 44 bp"
            },
            {
              "pts": 1,
              "item": "Sensitivity to persistence"
            }
          ]
        }
      ],
      "takeaway": "With linear costs, trade when the cost per unit is below the present value of the decaying alpha, α/(1−γβ). The rule needs the current position, and it is as sensitive to persistence as to the size of the alpha."
    }
  ]
}
);
