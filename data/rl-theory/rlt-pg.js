LAB.module("rl-theory", {
  "id": "rlt-pg",
  "order": 3,
  "title": "Policy gradient and natural policy gradient",
  "summary": "AJKS chapters 11–12: the policy gradient theorem, baselines and stochastic gradient ascent, why exact gradients can still be useless, why softmax policy gradient converges anyway, and how a log barrier and then the natural gradient turn “converges eventually” into explicit rates. The thread to follow: every guarantee needs the start distribution or the geometry to keep the good actions alive.",
  "sources": [
    {
      "label": "Agarwal, Jiang, Kakade & Sun (2022) — Reinforcement Learning: Theory and Algorithms, ch. 11–12",
      "url": "https://rltheorybook.github.io/rltheorybook_AJKS_V3.pdf"
    },
    {
      "label": "Agarwal, Kakade, Lee & Mahajan (2021) — On the Theory of Policy Gradient Methods: Optimality, Approximation, and Distribution Shift",
      "url": "https://jmlr.org/papers/v22/19-736.html"
    },
    {
      "label": "Mei, Xiao, Szepesvári & Schuurmans (2020) — On the Global Convergence Rates of Softmax Policy Gradient Methods",
      "url": "https://arxiv.org/abs/2005.06392"
    },
    {
      "label": "Stanford CS234 (Winter 2026) — Lectures 5–6: Policy Gradient I and II",
      "url": "https://web.stanford.edu/class/cs234/modules.html"
    },
    {
      "label": "Rao & Jelvis — Foundations of Reinforcement Learning with Applications in Finance, ch. 14",
      "url": "https://stanford.edu/~ashlearn/RLForFinanceBook/book.pdf"
    },
    {
      "label": "Sutton & Barto (2018) — Reinforcement Learning, 2nd ed., ch. 13",
      "url": "http://incompleteideas.net/book/the-book-2nd.html"
    }
  ],
  "lessons": [
    {
      "id": "rlt-pg-1",
      "title": "The policy gradient theorem and the likelihood ratio method",
      "minutes": 80,
      "links": [
        {
          "label": "AJKS ch. 11 introduction and §11.1",
          "url": "https://rltheorybook.github.io/rltheorybook_AJKS_V3.pdf"
        },
        {
          "label": "CS234 lecture 5, slides 30–50: likelihood ratio, score functions, policy gradient theorem",
          "url": "https://web.stanford.edu/class/cs234/slides/lecture5post.pdf"
        },
        {
          "label": "Rao & Jelvis §14.2–14.4: theorem, score functions, REINFORCE",
          "url": "https://stanford.edu/~ashlearn/RLForFinanceBook/book.pdf"
        },
        {
          "label": "Sutton & Barto §13.1–13.3",
          "url": "http://incompleteideas.net/book/the-book-2nd.html"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The three expressions in Theorem 11.4 (REINFORCE, action value, advantage) are the same vector. They differ only in what a sample of them looks like.</li><li>The transition kernel $P$ disappears because it does not depend on $\\theta$. Mark the line where that happens; it is the reason the method is model-free.</li><li>The factor $\\gamma^t$, the measure $d^{\\pi_\\theta}$ and the factor $1/(1-\\gamma)$: one piece of bookkeeping written in two ways. The gradient of $d^{\\pi_\\theta}$ never appears, although the value depends on it.</li><li>The interchange of $\\nabla$ with an infinite sum over trajectories. The source does it silently; bounded rewards and $\\gamma\\lt1$ are what pay for it.</li></ul><h3>Predict before you read</h3><ol><li>In a one-state problem with rewards $(1,0)$ and policy $(p,1-p)$, what is the gradient with respect to the two softmax parameters? Where is it largest?</li><li>If you add a constant to every reward, does the exact gradient change? Does the REINFORCE sample change?</li><li>Why does a reward received <em>before</em> time $t$ carry no information about $\\nabla\\log\\pi_\\theta(a_t\\mid s_t)$ on average?</li></ol><h3>Leave with</h3><p>The gradient of a value is an average of (how good was this action) times (how to make this action more likely), taken where the current policy goes. It says nothing about places the policy never visits.</p><h3>Equity-QR angle</h3><p>The likelihood ratio trick pays for not knowing how actions change the world. If you are a price-taker you do know: P&amp;L is position times return, and you can differentiate through it. Ask of any “RL for trading” paper whether the unknown part of the environment really depends on the action (impact, fills, queue position). If not, the score-function estimator is an expensive way to get a gradient you already have.</p>"
    },
    {
      "id": "rlt-pg-2",
      "title": "Non-convexity, stochastic gradient ascent and baselines",
      "minutes": 75,
      "links": [
        {
          "label": "AJKS §11.2 (11.2.1–11.2.2)",
          "url": "https://rltheorybook.github.io/rltheorybook_AJKS_V3.pdf"
        },
        {
          "label": "CS234 lecture 6, slides 11–18: baselines, unbiasedness, minimum-variance baseline",
          "url": "https://web.stanford.edu/class/cs234/slides/lecture6post.pdf"
        },
        {
          "label": "Rao & Jelvis §14.5–14.6: asset allocation revisited, actor-critic and variance reduction",
          "url": "https://stanford.edu/~ashlearn/RLForFinanceBook/book.pdf"
        },
        {
          "label": "Sutton & Barto §13.4: REINFORCE with baseline",
          "url": "http://incompleteideas.net/book/the-book-2nd.html"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The two-state counterexample of Lemma 11.5: the value is a product of two action probabilities, and a product is not concave.</li><li>The 2022 draft states Lemma 11.6 for a value “bounded below”. For gradient <em>ascent</em> the telescoping argument needs a bound from <em>above</em>, and the 2026 draft says so. Check which one the proof uses.</li><li>What stationary-point results promise: a small gradient norm at some iterate. They promise nothing about value.</li><li>The baseline lemma needs $f$ to be independent of the trajectory it is used on. See what goes wrong when the same sample does both jobs.</li><li>The units in Lemma 11.8 of the 2022 draft: a squared gradient norm should not be bounded by $\\sigma$ alone. Redo the ascent lemma with noise and see which factor is missing. (The 2026 draft states a corrected bound.)</li></ul><h3>Predict before you read</h3><ol><li>Two actions, one state: which constant baseline makes the gradient estimate have zero variance? Is it the value $V^\\pi$?</li><li>You average $N$ independent trajectories. By what factor does the variance fall, and what happens to it if you also move $\\gamma$ from 0.9 to 0.99?</li><li>Can a baseline that depends on the action be unbiased without a correction term?</li></ol><h3>Leave with</h3><p>Noise, not non-convexity, is usually the first obstacle. A baseline changes nothing in expectation and can change everything in one sample, but only if it was built from other data.</p><h3>Equity-QR angle</h3><p>A daily strategy with annual Sharpe 0.8 has signal-to-noise 0.05 per day. A gradient estimate needs thousands of independent days before its sign is reliable, and score-function noise multiplies that. Subtracting the market or a benchmark return is a baseline in this exact sense, and tuning it on the evaluation window breaks the independence condition of Lemma 11.9.</p>"
    },
    {
      "id": "rlt-pg-3",
      "title": "Vanishing gradients and global convergence of softmax policy gradient",
      "minutes": 80,
      "links": [
        {
          "label": "AJKS §12.1–12.2",
          "url": "https://rltheorybook.github.io/rltheorybook_AJKS_V3.pdf"
        },
        {
          "label": "Agarwal et al. (2021), sections on softmax policy gradient (full proof of the asymptotic result)",
          "url": "https://jmlr.org/papers/v22/19-736.html"
        },
        {
          "label": "Mei et al. (2020): one-state analysis, the 1/t rate and its lower bound",
          "url": "https://arxiv.org/abs/2005.06392"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>Two different reasons for a small gradient: the policy is nearly optimal, or it never reaches the states that matter. The gradient norm does not tell them apart.</li><li>Lemma 12.2: $\\partial V/\\partial\\theta_{s,a}$ is a product of three factors: visitation, action probability and advantage. Each one can be the factor that vanishes.</li><li>Theorem 12.3 has two hypotheses, $\\mu(s)\\gt0$ everywhere and $\\eta\\le(1-\\gamma)^3/8$, exact gradients, and no rate. Say what each hypothesis is for.</li><li>The optimum of a softmax class is at infinity, so convergence means that parameters diverge.</li></ul><h3>Predict before you read</h3><ol><li>In the chain MDP of §12.1, a policy that goes right with probability 0.2 must get through $H$ steps. How fast does the gradient at the start state shrink in $H$?</li><li>Start a softmax bandit at $\\pi(a^\\star)=0.01$. Does halving the reward gap double the time to escape, or do something worse?</li><li>Can the probability of the <em>best</em> action fall during exact gradient ascent, although its advantage is the largest?</li></ol><h3>Leave with</h3><p>Softmax policy gradient does reach the global optimum, but it can spend almost all its time near a bad deterministic policy, because the update to an action is scaled by the probability of that action.</p><h3>Equity-QR angle</h3><p>A rule that has nearly stopped trading a signal gets almost no gradient from that signal, however good it has become. This is a property of the parametrisation, not of the market. Before you conclude “the learner found no value in X”, check $\\pi(X)$ and the visitation of the states where X matters.</p>"
    },
    {
      "id": "rlt-pg-4",
      "title": "Log barrier regularisation and gradient domination",
      "minutes": 70,
      "links": [
        {
          "label": "AJKS §12.3",
          "url": "https://rltheorybook.github.io/rltheorybook_AJKS_V3.pdf"
        },
        {
          "label": "Agarwal et al. (2021), section on log barrier regularisation",
          "url": "https://jmlr.org/papers/v22/19-736.html"
        },
        {
          "label": "Mei et al. (2020), entropy-regularised policy gradient, for comparison",
          "url": "https://arxiv.org/abs/2005.06392"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The key step of Theorem 12.4: a small gradient of $L_\\lambda$ forces $\\pi_\\theta(a\\mid s)\\ge1/(2|\\mathcal A|)$ for every action with non-negative advantage. That is the gradient domination property.</li><li>Where $d^{\\pi_\\theta}_\\mu(s)\\ge(1-\\gamma)\\mu(s)$ is used, and where the mismatch coefficient $\\|d^{\\pi^\\star}_\\rho/\\mu\\|_\\infty$ enters. They are two different uses of $\\mu$.</li><li>The direction of the KL: $\\mathrm{KL}(\\mathrm{Unif},\\pi)$ is unbounded as a probability goes to zero, the entropy is not.</li><li>The iteration count of Corollary 12.5 is polynomial in everything, and very large. Put numbers into it once.</li></ul><h3>Predict before you read</h3><ol><li>In a bandit, how far from optimal is the exact maximiser of $L_\\lambda$? Guess the order in $\\lambda$.</li><li>With entropy at the same temperature, is the bias larger or smaller? And the smallest action probability?</li><li>Can you choose $\\mu$ so that the mismatch coefficient is at most $|\\mathcal S|$ without knowing $\\pi^\\star$?</li></ol><h3>Leave with</h3><p>Regularisation buys a floor under the action probabilities. The floor turns “small gradient” into “nearly optimal”; the price is a bias of order $\\lambda$ and a dependence on how well $\\mu$ covers the optimal policy's states.</p><h3>Equity-QR angle</h3><p>$\\|d^{\\pi^\\star}_\\rho/\\mu\\|_\\infty$ is the RL version of a question you already ask of a backtest: does my sample contain the regimes in which the better strategy would operate? If the optimal policy spends 5% of its time in crises and the training episodes start there 0.1% of the time, the coefficient is at least 50.</p>"
    },
    {
      "id": "rlt-pg-5",
      "title": "The natural policy gradient, Fisher information and mirror descent",
      "minutes": 100,
      "links": [
        {
          "label": "AJKS §12.4",
          "url": "https://rltheorybook.github.io/rltheorybook_AJKS_V3.pdf"
        },
        {
          "label": "Rao & Jelvis §14.8.1: natural policy gradient (overview)",
          "url": "https://stanford.edu/~ashlearn/RLForFinanceBook/book.pdf"
        },
        {
          "label": "CS234 lecture 6, slides 32–40: policy performance bounds and KL divergence between policies",
          "url": "https://web.stanford.edu/class/cs234/slides/lecture6post.pdf"
        },
        {
          "label": "Kakade (2001) — A Natural Policy Gradient",
          "url": "https://papers.nips.cc/paper/2001/hash/4b86abe48d358ecf194c56c69108433e-Abstract.html"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The Fisher matrix of a softmax is singular: adding a constant to all parameters of one state changes nothing. That is why a pseudo-inverse appears and why the state offset is harmless.</li><li>In $F^\\dagger\\nabla V$ the factors $d^\\pi(s)$ and $\\pi(a\\mid s)$ cancel. What is left is $A^\\pi/(1-\\gamma)$: exactly the factors that caused the slow phases of plain gradient ascent are gone.</li><li>The proof of Theorem 12.7: the performance difference lemma is an equality, the KL terms telescope, and the improvement lemma controls $\\log Z_t$. Note where each one enters.</li><li>The same update is a mirror ascent step with KL as the distance, state by state. AJKS only points at this link.</li></ul><h3>Predict before you read</h3><ol><li>One state, two actions with rewards 0.5 and 0, uniform start, $\\eta=1$. What is the policy after four steps?</li><li>The bound does not mention $|\\mathcal S|$ and only the logarithm of $|\\mathcal A|$. Which quantity still carries the horizon?</li><li>Let $\\eta\\to\\infty$. Which algorithm from an earlier module do you get?</li></ol><h3>Leave with</h3><p>Measured in KL instead of parameter distance, one policy step multiplies each action probability by the exponential of its advantage. With exact advantages, that alone gives a rate free of the size of the problem and of the mismatch coefficient.</p><h3>Equity-QR angle</h3><p>$\\pi_{t+1}\\propto\\pi_te^{\\eta A/(1-\\gamma)}$ is a Bayes-like tilt of a prior allocation: the update behind multiplicative-weights portfolios and entropy pooling. The catch is the phrase <em>exact advantages</em>. With estimated ones a large $\\eta$ commits the book to noise, which is why the practical descendants (a later module) limit the KL per step.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Softmax policy (tabular)",
      "formula": "\\pi_\\theta(a\\mid s)=\\frac{e^{\\theta_{s,a}}}{\\sum_{a'}e^{\\theta_{s,a'}}},\\qquad \\frac{\\partial\\log\\pi_\\theta(a\\mid s)}{\\partial\\theta_{s',a'}}=\\mathbf 1[s=s']\\,(\\mathbf 1[a=a']-\\pi_\\theta(a'\\mid s))",
      "note": "Adding a constant to θ(s,·) changes nothing. Deterministic policies are only reached at infinity."
    },
    {
      "term": "Policy gradient, REINFORCE form",
      "formula": "\\nabla V^{\\pi_\\theta}(\\mu)=\\mathbb E_{\\tau}\\Big[R(\\tau)\\sum_{t\\ge0}\\nabla\\log\\pi_\\theta(a_t\\mid s_t)\\Big]",
      "note": "The dynamics P drop out because they do not depend on θ."
    },
    {
      "term": "Policy gradient, action-value form",
      "formula": "\\nabla V^{\\pi_\\theta}(\\mu)=\\mathbb E_\\tau\\Big[\\sum_t\\gamma^tQ^{\\pi_\\theta}(s_t,a_t)\\nabla\\log\\pi_\\theta(a_t\\mid s_t)\\Big]=\\frac1{1-\\gamma}\\mathbb E_{s\\sim d^{\\pi_\\theta}_\\mu}\\mathbb E_{a\\sim\\pi_\\theta}[Q^{\\pi_\\theta}\\nabla\\log\\pi_\\theta]",
      "note": "Theorem 11.4. Replace Q by A at no cost: a state function integrates to zero against the score."
    },
    {
      "term": "Softmax gradient, coordinate form",
      "formula": "\\frac{\\partial V^{\\pi_\\theta}(\\mu)}{\\partial\\theta_{s,a}}=\\frac1{1-\\gamma}\\,d^{\\pi_\\theta}_\\mu(s)\\,\\pi_\\theta(a\\mid s)\\,A^{\\pi_\\theta}(s,a)",
      "note": "Lemma 12.2. Visitation × probability × advantage. Sums to zero over a in every state."
    },
    {
      "term": "Score identity",
      "formula": "\\mathbb E_{a\\sim\\pi_\\theta(\\cdot\\mid s)}[g(s)\\nabla\\log\\pi_\\theta(a\\mid s)]=0",
      "note": "Makes baselines unbiased. Needs g to be independent of the sampled action."
    },
    {
      "term": "Gradient estimate with a baseline",
      "formula": "\\widehat{\\nabla V}=\\sum_t\\gamma^t\\big(\\widehat Q(s_t,a_t)-f(s_t)\\big)\\nabla\\log\\pi_\\theta(a_t\\mid s_t)",
      "note": "Lemma 11.9: unbiased if f is built from data independent of this trajectory."
    },
    {
      "term": "Variance-minimising constant baseline",
      "formula": "b^\\star=\\frac{\\mathbb E[\\|\\nabla\\log\\pi\\|^2R]}{\\mathbb E[\\|\\nabla\\log\\pi\\|^2]}",
      "note": "Not equal to V in general. Two actions, deterministic rewards: b* = (1−p)r₁ + p r₀, with zero variance."
    },
    {
      "term": "Convergence to a stationary point",
      "formula": "\\eta=\\tfrac1\\beta:\\qquad\\min_{t\\lt T}\\|\\nabla V^{(t)}\\|^2\\le\\frac{2\\beta\\,(V^\\star-V^{(0)})}{T}",
      "note": "β-smooth and bounded above. Says nothing about value without gradient domination."
    },
    {
      "term": "Same with noisy gradients",
      "formula": "\\eta\\le\\tfrac1\\beta:\\qquad\\frac1T\\sum_{t\\lt T}\\mathbb E\\|\\nabla V^{(t)}\\|^2\\le\\frac{2(V^\\star-V^{(0)})}{\\eta T}+\\beta\\eta\\sigma^2",
      "note": "Best constant η gives 2σ√(2β(V*−V⁰)/T) once T is large. Lemma 11.8 of the 2022 draft lacks the factor β(V*−V⁰) under the root; the 2026 draft (its Lemma 9.9) states the bound above."
    },
    {
      "term": "Global convergence of softmax PG",
      "formula": "\\mu(s)\\gt0\\ \\forall s,\\ \\ \\eta\\le\\frac{(1-\\gamma)^3}{8}\\ \\Rightarrow\\ V^{(t)}(s)\\to V^\\star(s)",
      "note": "Theorem 12.3. Exact gradients, asymptotic only."
    },
    {
      "term": "One-state 1/t rate (Mei et al.)",
      "formula": "\\frac{\\Delta^2}{6t}\\le(\\pi^\\star-\\pi_{\\theta_t})^\\top r\\le\\frac{5}{c^2t},\\qquad c=\\inf_t\\pi_{\\theta_t}(a^\\star)",
      "note": "Rewards in [0,1], Δ = gap between the best and the second-best reward; upper bound with η = 2/5, lower bound for t large and steps in (0,1]. From a uniform start c ≥ 1/K."
    },
    {
      "term": "Log barrier objective",
      "formula": "L_\\lambda(\\theta)=V^{\\pi_\\theta}(\\mu)+\\frac{\\lambda}{|\\mathcal S||\\mathcal A|}\\sum_{s,a}\\log\\pi_\\theta(a\\mid s)+\\lambda\\log|\\mathcal A|",
      "note": "Penalises KL(Unif, π), which is infinite at the boundary of the simplex."
    },
    {
      "term": "Gradient domination with a log barrier",
      "formula": "\\|\\nabla L_\\lambda(\\theta)\\|_2\\le\\frac{\\lambda}{2|\\mathcal S||\\mathcal A|}\\ \\Rightarrow\\ V^\\star(\\rho)-V^{\\pi_\\theta}(\\rho)\\le\\frac{2\\lambda}{1-\\gamma}\\Big\\|\\frac{d^{\\pi^\\star}_\\rho}{\\mu}\\Big\\|_\\infty",
      "note": "Theorem 12.4."
    },
    {
      "term": "Distribution mismatch coefficient",
      "formula": "\\Big\\|\\frac{d^{\\pi^\\star}_\\rho}{\\mu}\\Big\\|_\\infty=\\max_s\\frac{d^{\\pi^\\star}_\\rho(s)}{\\mu(s)}",
      "note": "At most |S| for uniform μ. Infinite if μ misses a state the optimal policy visits."
    },
    {
      "term": "Fisher information and the NPG step",
      "formula": "F_\\rho(\\theta)=\\mathbb E_{s\\sim d^{\\pi_\\theta}_\\rho}\\mathbb E_{a\\sim\\pi_\\theta}[\\nabla\\log\\pi_\\theta\\nabla\\log\\pi_\\theta^\\top],\\qquad\\theta^{(t+1)}=\\theta^{(t)}+\\eta\\,F_\\rho(\\theta^{(t)})^\\dagger\\nabla V^{(t)}(\\rho)",
      "note": "One state: F = diag(π) − ππᵀ, with null vector 1."
    },
    {
      "term": "Softmax NPG = exponentiated gradient",
      "formula": "\\pi^{(t+1)}(a\\mid s)=\\pi^{(t)}(a\\mid s)\\,\\frac{\\exp(\\eta A^{(t)}(s,a)/(1-\\gamma))}{Z_t(s)}",
      "note": "Lemma 12.6. Neither ρ nor the visitation appears. η → ∞ gives policy iteration (when the greedy action is unique)."
    },
    {
      "term": "NPG rate",
      "formula": "V^{(T)}(\\rho)\\ge V^\\star(\\rho)-\\frac{\\log|\\mathcal A|}{\\eta T}-\\frac1{(1-\\gamma)^2T}",
      "note": "Theorem 12.7, uniform start, exact advantages, any η > 0. No |S|, no mismatch coefficient."
    },
    {
      "term": "NPG as mirror ascent",
      "formula": "\\pi^{(t+1)}(\\cdot\\mid s)=\\arg\\max_{p\\in\\Delta(\\mathcal A)}\\Big\\{\\tfrac{\\eta}{1-\\gamma}\\langle p,Q^{(t)}(s,\\cdot)\\rangle-\\mathrm{KL}(p\\,\\|\\,\\pi^{(t)}(\\cdot\\mid s))\\Big\\}",
      "note": "Euclidean distance instead of KL would give a projected gradient step."
    }
  ],
  "flashcards": [
    {
      "q": "Why does the transition kernel not appear in the policy gradient?",
      "a": "$\\log\\Pr(\\tau)$ is a sum of $\\log\\mu$, $\\log P$ and $\\log\\pi_\\theta$ terms, and only the last depend on $\\theta$. The dynamics still matter through the distribution of the samples."
    },
    {
      "q": "Softmax policy gradient in coordinates?",
      "a": "$\\frac{1}{1-\\gamma}d^{\\pi_\\theta}_\\mu(s)\\,\\pi_\\theta(a\\mid s)\\,A^{\\pi_\\theta}(s,a)$: visitation times probability times advantage."
    },
    {
      "q": "Why is a state-dependent baseline unbiased?",
      "a": "$\\sum_a\\pi(a\\mid s)\\nabla\\log\\pi(a\\mid s)=\\nabla\\sum_a\\pi(a\\mid s)=\\nabla1=0$, so any factor that is independent of the action drops out in expectation."
    },
    {
      "q": "Which condition on the baseline is easiest to break in code?",
      "a": "Independence from the sampled trajectory. A baseline fitted on the same samples (for example, the batch mean including the sample itself) is not covered by the lemma."
    },
    {
      "q": "Two actions, probabilities $p$ and $1-p$, deterministic rewards $r_1,r_0$. Variance-minimising baseline?",
      "a": "$b^\\star=(1-p)r_1+p\\,r_0$: the weights are swapped relative to $V=p\\,r_1+(1-p)r_0$. The variance is then exactly zero."
    },
    {
      "q": "Does a small policy gradient norm mean that the policy is nearly optimal?",
      "a": "No. It can also mean that $d^\\pi_\\mu(s)$ or $\\pi(a\\mid s)$ is tiny where the advantage is large. Gradient domination needs a floor on both."
    },
    {
      "q": "Hypotheses of Theorem 12.3 (softmax PG converges globally)?",
      "a": "Exact gradients, tabular softmax, $\\mu(s)\\gt0$ for all $s$, step size $\\eta\\le(1-\\gamma)^3/8$. The conclusion is asymptotic, with no rate."
    },
    {
      "q": "Time for the two-armed softmax gradient flow to climb from $\\pi(a^\\star)=\\varepsilon$ to $1/2$?",
      "a": "About $\\frac{1}{2\\Delta\\varepsilon}$ for gap $\\Delta$. The natural gradient needs only $\\frac1\\Delta\\log\\frac{1-\\varepsilon}{\\varepsilon}$."
    },
    {
      "q": "Late-time suboptimality of the two-armed softmax gradient flow?",
      "a": "$\\approx\\frac{1}{2t}$, whatever the gap: a larger gap speeds learning by exactly the factor by which it raises the cost of each remaining mistake."
    },
    {
      "q": "What does the log barrier add that makes stationary points nearly optimal?",
      "a": "At an approximate stationary point every action with non-negative advantage has $\\pi(a\\mid s)\\ge1/(2|\\mathcal A|)$. Its advantage must then be small, or its gradient coordinate would be large."
    },
    {
      "q": "Where does the mismatch coefficient come from in Theorem 12.4?",
      "a": "The performance difference lemma averages advantages under $d^{\\pi^\\star}_\\rho$, while the gradient only controls them up to $1/\\mu(s)$. The ratio $d^{\\pi^\\star}_\\rho(s)/\\mu(s)$ is the exchange rate."
    },
    {
      "q": "Entropy versus log barrier: which one keeps probabilities polynomially large?",
      "a": "The log barrier: in a bandit with rewards in $[0,1]$ its maximiser has $\\pi(a)\\ge\\frac{\\lambda}{|\\mathcal A|(1+\\lambda)}$. Entropy at temperature $\\tau$ allows probabilities of order $e^{-1/\\tau}$."
    },
    {
      "q": "Why is the pseudo-inverse needed in the softmax NPG?",
      "a": "For each state, $F$ has the constant vector in its null space: shifting all parameters of one state leaves the policy unchanged. The shift is also harmless to the update."
    },
    {
      "q": "$F^\\dagger\\nabla V$ for the tabular softmax?",
      "a": "$A^{\\pi}/(1-\\gamma)$ plus a state-dependent offset. The factors $d^\\pi(s)$ and $\\pi(a\\mid s)$ cancel (on states with $d^\\pi_\\rho(s)\\gt0$)."
    },
    {
      "q": "Why does $\\|\\delta\\|_F^2$ measure the size of a policy change?",
      "a": "$\\mathrm{KL}(\\pi_\\theta\\|\\pi_{\\theta+\\delta})=\\tfrac12\\delta^\\top F\\delta+O(\\|\\delta\\|^3)$, averaged over $d^{\\pi_\\theta}$. It does not depend on how the policy is parametrised."
    },
    {
      "q": "Three ingredients of the NPG convergence proof?",
      "a": "The performance difference lemma, the telescoping sum $\\mathrm{KL}(\\pi^\\star\\|\\pi^{(t)})-\\mathrm{KL}(\\pi^\\star\\|\\pi^{(t+1)})$, and the improvement lemma bounding $\\mathbb E\\log Z_t$ by the gain in value."
    },
    {
      "q": "Which assumption of the NPG theorem fails first in practice?",
      "a": "Exact advantages. The rate is an optimisation rate; estimation error, function approximation and unseen states come on top of it."
    }
  ],
  "projects": [
    {
      "id": "rlt-pg-p1",
      "title": "Exact gradients under the microscope: softmax PG, log barrier and NPG on small MDPs",
      "level": "core",
      "hours": "6–10",
      "goal": "Implement the three algorithms of AJKS chapter 12 with exact policy evaluation and hold every theorem against the numbers: check the gradient formula, watch plain policy gradient slow down for each of its three reasons, verify the log barrier bound and the NPG rate, and measure how loose the bounds are. The code can be written by an AI assistant; your job is to predict each plot before you see it and to explain every deviation.",
      "data": "None. Use (1) the two-state weak/strong MDP of an earlier module (γ = 0.9, V* = (450/73, 550/73)); (2) a chain with states 0..H+1, γ = H/(H+1), four actions (one moves right, three move left or stay at state 0), reward 1 per step only in the absorbing last state; (3) random MDPs with 20 states and 5 actions.",
      "steps": [
        "Write exact evaluation: V, Q, A and the discounted visitation d by solving linear systems. Check the softmax gradient formula of Lemma 12.2 against central finite differences on random MDPs.",
        "Two-state MDP, start distribution uniform, θ = 0: run plain gradient ascent with the theoretical step (1−γ)³/8 and with a step of 0.1. Predict how many iterations each needs for a gap of 0.01, then measure.",
        "Same MDP with the log barrier, λ ∈ {0.1, 0.01, 0.001}: run to a gradient norm below λ/(2|S||A|) and compare the gap with the bound 2λ/(1−γ) · max d*/μ. Compute the mismatch coefficient exactly.",
        "NPG through the closed form of Lemma 12.6 with η = (1−γ)² log|A| and with η ten and one hundred times larger. Plot the gap against the bound log|A|/(ηT) + 1/((1−γ)²T).",
        "Chain MDP, softmax policy that goes right with probability 0.2 in every state (the other three actions share the rest), H ∈ {5, 10, 20, 30}: plot log‖∇V(s0)‖ and V*(s0) − V(s0) against H. Double precision is not enough at H = 30, where the norm is near 1e-16: solve the linear systems in extended precision (for example with mpmath). Repeat with a uniform start distribution.",
        "Start plain PG from a bad corner (probability 0.01 on the optimal action in one state) and decompose each gradient coordinate into visitation × probability × advantage. Name the factor that is small in each phase.",
        "Two-state MDP, NPG with noisy advantages. Add independent Gaussian noise to every A(s,a), with standard deviation 1, 3 and 10 times the smaller optimal gap Q*(h,a) − Q*(h,b) ≈ 0.153, drawn afresh at every iteration, and record the gap after 200 iterations for η from 0.03 to 10. Then repeat with one noise draw reused at every iteration. Before you run, predict in which of the two cases the step size matters."
      ],
      "deliverables": [
        "Tested module with exact evaluation, three optimisers and the bounds.",
        "Four figures: gap against iteration for the three methods with their bounds; chain gradient against H; the three-factor decomposition; final gap against η under noisy advantages.",
        "A one-page note: for each theorem, the hypothesis that mattered most in your runs and how loose the bound was."
      ],
      "acceptance": [
        "Analytic and finite-difference gradients agree to a relative error below 1e-6 on at least 20 random MDPs, and the gradient sums to zero over actions in every state.",
        "On the two-state MDP the mismatch coefficient for uniform μ = ρ is 1.36986 (= 100/73). The log barrier gap V*(μ) − V(μ) is about 0.6λ at the first iterate whose gradient norm is below the threshold (0.061, 0.0062, 0.00063 with η = 1) and about λ/2 at the exact maximiser (0.049, 0.0050, 0.00050), far below the bounds 2.74, 0.274, 0.0274.",
        "The NPG value is monotone in every state and the gap stays below the bound of Theorem 12.7 at every T ≤ 200 for all three step sizes.",
        "On the chain with start state s0, log‖∇V(s0)‖ is close to linear in H (the norm is about 5e-11 at H = 20 and 1e-16 at H = 30) while the value gap V*(s0) − V(s0) grows with H (2.0, 3.9, 7.5, 11.2). With a uniform start distribution the gradient norm stays between 0.19 and 0.30.",
        "With fresh noise of standard deviation equal to the gap, NPG ends within 0.001 of the optimum on average for every η between 0.03 and 10. With one draw reused, a sizeable share of the runs (a fifth to a third in a check run) ends more than 0.1 away at every η.",
        "The write-up identifies at least one phase in which a small gradient coincides with a large gap, and names the factor responsible."
      ],
      "extensions": [
        "Replace the log barrier by an entropy bonus at the same coefficient. Compare the bias and the smallest action probability along the path.",
        "Let the NPG step grow geometrically and test the linear convergence shown by Xiao (2022) for policy mirror descent."
      ]
    },
    {
      "id": "rlt-pg-p2",
      "title": "How much gradient is in a return series? Score-function against pathwise gradients for position sizing",
      "level": "stretch",
      "hours": "10–16",
      "goal": "Train a small stochastic position-sizing policy on daily market returns in two ways: with REINFORCE-type estimators and by differentiating P&amp;L directly. Measure the noise of both, compare with the closed-form prediction, and turn the result into a statement about how many years of data each method needs. The aim is an honest signal-to-noise budget, not a profitable strategy.",
      "data": "Ken French Data Library, F-F Research Data Factors [Daily] (free; the market excess return starts in July 1926). Use 2000 onwards for the main results. Scale returns by a trailing volatility estimate that uses past data only. Also generate simulated Gaussian returns with a known Sharpe ratio, where the right answer is known.",
      "steps": [
        "Policy: position a_t = θᵀφ_t + s·ε_t with one or two lagged features φ_t (for example a constant and the volatility-scaled 12-month return), reward a_t R_{t+1}, and position limits handled by clipping the mean, not the sample.",
        "Before running anything, derive the per-day variance of (i) the plain score-function estimator, (ii) the same with the baseline θᵀφ_t R_{t+1}, (iii) the pathwise estimator φ_t R_{t+1}.",
        "Simulated returns: verify the three variances and the sample size at which each estimator gets the sign of the gradient right with a t-statistic of 2.",
        "Real returns: re-estimate the variances by redrawing the exploration noise ε many times on the fixed return path. Separate the noise that comes from ε (you can average it away) from the noise that comes from the return path (you cannot).",
        "Add quadratic trading costs κ(a_t − a_{t−1})². Now the previous position is part of the state and the reward depends on past actions. Extend both estimators and check them against each other in simulation.",
        "Train with each estimator on an expanding window, choose step size and s on the training window only, and report out-of-sample results with a block bootstrap confidence interval next to a constant-position benchmark."
      ],
      "deliverables": [
        "Estimator module with tests on simulated data.",
        "Table: estimator × (variance per day, predicted variance, years needed for t = 2).",
        "Figure: distribution of the gradient estimate over exploration noise, with the pathwise value marked.",
        "A one-page memo: when would the score-function estimator be the right choice on a trading desk?"
      ],
      "acceptance": [
        "On simulated returns with daily mean 0.05 and unit volatility, θ = 1 and s = 0.5, the three variances per day are within 5% of 7.015, 3.005 and 1 with at least 10⁶ draws.",
        "On the real series (unit-variance scaling, constant feature, θ = 1, s = 0.5) the ratio of score-function to pathwise variance is within 10% of 7.",
        "With costs, on simulated paths of about 20 days, the mean of the score-function gradient over at least 10⁵ paths agrees with the mean pathwise gradient within three standard errors of their difference.",
        "The out-of-sample table states the number of configurations tried, and every performance number has a confidence interval.",
        "The memo names the point at which the environment starts to depend on the action in a way you cannot differentiate."
      ],
      "extensions": [
        "Compare with direct reinforcement in the sense of Moody &amp; Saffell (2001), who optimise a differential Sharpe ratio through the P&amp;L recursion.",
        "Replace price-taking by a simulated impact model whose gradient you pretend not to know, and find how strong impact must be before the score-function estimator pays."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The exact-gradient, tabular theory of this module is close to complete. Plain softmax policy gradient converges at rate 1/t with constants that can be exponentially bad in the horizon. Natural policy gradient and its generalisation, policy mirror descent, have dimension-free rates, and linear ones with entropy regularisation or growing step sizes. Attention has moved to what exact-gradient theory hides: sampled gradients change which method is safe, baselines matter for more than variance, and the largest practical user of these ideas is now the post-training of language models, where simple REINFORCE-style estimators with multi-sample baselines have come back.",
    "threads": [
      {
        "title": "How fast is softmax policy gradient, really?",
        "why": "Agarwal et al. proved that softmax policy gradient converges, without a rate. Mei et al. gave a 1/t rate and a matching 1/t lower bound, with a constant that depends on how small the optimal action's probability gets on the way. Li et al. then built MDPs on which the method needs a number of iterations at least exponential in the effective horizon, even from a uniform initial policy and a uniform start distribution. Together they explain why the raw method is never used without a baseline, a preconditioner or regularisation.",
        "refs": [
          {
            "label": "Agarwal, Kakade, Lee & Mahajan (2021) — On the Theory of Policy Gradient Methods: Optimality, Approximation, and Distribution Shift",
            "url": "https://jmlr.org/papers/v22/19-736.html"
          },
          {
            "label": "Mei, Xiao, Szepesvári & Schuurmans (2020) — On the Global Convergence Rates of Softmax Policy Gradient Methods",
            "url": "https://arxiv.org/abs/2005.06392"
          },
          {
            "label": "Li, Wei, Chi & Chen (2021) — Softmax Policy Gradient Methods Can Take Exponential Time to Converge",
            "url": "https://arxiv.org/abs/2102.11270"
          }
        ]
      },
      {
        "title": "Natural policy gradient as mirror descent",
        "why": "Writing the NPG step as mirror descent in policy space opened the convex optimisation toolbox. Entropy-regularised NPG converges linearly, policy mirror descent handles general convex regularisers, and unregularised versions reach linear rates with increasing step sizes. Johnson et al. show that the rate γ of policy iteration is the best possible for this family and that an adaptive step size is necessary to reach it.",
        "refs": [
          {
            "label": "Geist, Scherrer & Pietquin (2019) — A Theory of Regularized Markov Decision Processes",
            "url": "https://arxiv.org/abs/1901.11275"
          },
          {
            "label": "Cen, Cheng, Chen, Wei & Chi (2022) — Fast Global Convergence of Natural Policy Gradient Methods with Entropy Regularization",
            "url": "https://doi.org/10.1287/opre.2021.2151"
          },
          {
            "label": "Lan (2022) — Policy mirror descent for reinforcement learning: linear convergence, new sampling complexity, and generalized problem classes",
            "url": "https://doi.org/10.1007/s10107-022-01816-5"
          },
          {
            "label": "Xiao (2022) — On the Convergence Rates of Policy Gradient Methods",
            "url": "https://arxiv.org/abs/2201.07443"
          },
          {
            "label": "Johnson, Pike-Burke & Rebeschini (2023) — Optimal Convergence Rate for Exact Policy Mirror Descent in Discounted Markov Decision Processes",
            "url": "https://arxiv.org/abs/2302.11381"
          }
        ]
      },
      {
        "title": "Sampled gradients: speed against safety, and what baselines do",
        "why": "With exact gradients the natural gradient dominates. With on-policy samples it can commit to a wrong action with positive probability, and there is a proven trade-off between converging faster than 1/t and converging to the right policy almost surely. In this setting a baseline helps by making updates less aggressive, not only by reducing variance. Plain stochastic gradient, by contrast, converges globally in bandits even with a constant step.",
        "refs": [
          {
            "label": "Chung, Thomas, Machado & Le Roux (2021) — Beyond variance reduction: Understanding the true impact of baselines on policy optimization",
            "url": "https://arxiv.org/abs/2008.13773"
          },
          {
            "label": "Mei, Dai, Xiao, Szepesvári & Schuurmans (2021) — Understanding the Effect of Stochasticity in Policy Optimization",
            "url": "https://arxiv.org/abs/2110.15572"
          },
          {
            "label": "Mei, Chung, Thomas, Dai, Szepesvári & Schuurmans (2022) — The Role of Baselines in Policy Gradient Optimization",
            "url": "https://arxiv.org/abs/2301.06276"
          },
          {
            "label": "Mei, Zhong, Dai, Agarwal, Szepesvári & Schuurmans (2023) — Stochastic Gradient Succeeds for Bandits",
            "url": "https://arxiv.org/abs/2402.17235"
          }
        ]
      },
      {
        "title": "Policy gradients in language-model training",
        "why": "A completion can be treated as one long action, so the simplest estimators of this module apply directly. Ahmadian et al. argue that REINFORCE with a leave-one-out baseline beats PPO for preference tuning. GRPO, introduced with DeepSeekMath and used for DeepSeek-R1, takes the group of sampled answers as its baseline. Liu et al. show that two of its normalisations change the objective. The baseline lemma is the right tool for reading these papers.",
        "refs": [
          {
            "label": "Ahmadian et al. (2024) — Back to Basics: Revisiting REINFORCE Style Optimization for Learning from Human Feedback in LLMs",
            "url": "https://arxiv.org/abs/2402.14740"
          },
          {
            "label": "Shao et al. (2024) — DeepSeekMath: Pushing the Limits of Mathematical Reasoning in Open Language Models",
            "url": "https://arxiv.org/abs/2402.03300"
          },
          {
            "label": "DeepSeek-AI (2025) — DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning",
            "url": "https://arxiv.org/abs/2501.12948"
          },
          {
            "label": "Liu et al. (2025) — Understanding R1-Zero-Like Training: A Critical Perspective",
            "url": "https://arxiv.org/abs/2503.20783"
          }
        ]
      }
    ],
    "openQuestions": [
      "Theorem 12.3 needs μ(s) > 0 everywhere. AJKS conjecture that convergence can fail otherwise, and Mei et al. give a disconnected example. What is the weakest coverage condition when all states can reach each other?",
      "Exact-gradient theory ranks natural gradient above plain gradient, sampled-gradient theory partly reverses the ranking. Is there a usable rule for the step size as a function of the noise in the advantage estimates?",
      "Do the exponential lower bounds for softmax policy gradient describe problems met in practice, or only adversarial chains? What measurable feature of an MDP predicts the slow regime?",
      "How much of the tabular theory survives when many states share parameters, as in a neural policy, so that an update in one state moves the policy in others?",
      "For financial data the number of independent samples is fixed. Which bounds in this module can be restated with the sample size, not the iteration count, as the scarce resource?"
    ],
    "brainstorm": [
      "Take a signal that your allocation process has almost switched off. If the process were a softmax policy, how long would it take to switch the signal back on after it recovers? Compare a gradient rule with a multiplicative one.",
      "Write the performance difference between two of your strategies as visitation times advantage. Which regimes carry most of the difference, and how often do they occur in your sample?",
      "List the places in your research pipeline where a quantity is centred by a mean computed on the same data. In which of them is the effect only a factor (1 − 1/k), and in which does it change the answer?",
      "Pick one RL-for-trading paper and replace its score-function gradient by the derivative of P&amp;L with respect to the position. What part of the paper's difficulty is left?",
      "Read the update of a GRPO-style algorithm line by line and mark each step as unbiased, harmless scaling, or change of objective."
    ]
  }
}
);
