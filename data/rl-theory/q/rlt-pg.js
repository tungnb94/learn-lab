LAB.extend("rlt-pg", {
  "questions": [
    {
      "id": "rlt-pg-q1",
      "type": "derive",
      "difficulty": 2,
      "prompt": "<p>The unbiased gradient estimate of AJKS §11.2.2 needs an infinite trajectory; the source only says that it “can be truncated appropriately”. Make that precise for the tabular softmax, rewards in $[0,1]$.</p><ol><li>Stop every trajectory at time $H$ and use $\\sum_{t\\lt H}\\gamma^t\\big(\\sum_{t'=t}^{H-1}\\gamma^{t'-t}r_{t'}\\big)\\nabla\\log\\pi_\\theta(a_t\\mid s_t)$. Bound the norm of its bias.</li><li>How large must $H$ be, in units of the effective horizon $1/(1-\\gamma)$? Which of the two error sources dominates?</li><li>Construct an estimator that uses a finite (random) trajectory and has no bias at all.</li><li>Bound the second moment of your estimator in powers of $1/(1-\\gamma)$. What does going from $\\gamma=0.9$ to $0.99$ cost in samples?</li></ol>",
      "whyItMatters": "Every implementation truncates. The derivation shows that the bias is cheap to remove and that the variance is the part of the horizon you really pay for.",
      "hints": [
        "For a tabular softmax $\\|\\nabla\\log\\pi_\\theta(a\\mid s)\\|_2^2=1-2\\pi(a\\mid s)+\\sum_b\\pi(b\\mid s)^2\\le2$.",
        "Two parts are missing: rewards after $H$ for actions taken before $H$, and actions taken after $H$. The first costs $\\gamma^t\\cdot\\gamma^{H-t}/(1-\\gamma)$ for each $t\\lt H$.",
        "If $N$ is geometric with $\\Pr(N\\gt k)=\\gamma^k$, then $\\mathbb E\\sum_{k\\lt N}x_k=\\sum_k\\gamma^kx_k$. Use one geometric time to pick $(s,a)\\sim d^{\\pi_\\theta}\\times\\pi_\\theta$ and another to estimate $Q$."
      ],
      "keyPoints": [
        "Bias at most $\\sqrt2\\,\\frac{\\gamma^H}{1-\\gamma}\\Big(H+\\frac1{1-\\gamma}\\Big)$: the term with $H$ comes from the lost tails of early actions, the other from the lost actions.",
        "$H=O\\big(\\frac1{1-\\gamma}\\log\\frac{1}{(1-\\gamma)\\epsilon}\\big)$. For $\\epsilon=0.01$ the bound gives $H=115$ at $\\gamma=0.9$ and $H=1697$ at $\\gamma=0.99$, that is about 11.5 and 17 effective horizons. For these $H$ the lost tails dominate.",
        "Run the policy to a geometric time $T_1$ to get $(s,a)\\sim d^{\\pi_\\theta}_\\mu\\times\\pi_\\theta$, continue for a geometric number $N$ of steps and set $\\widehat Q$ to the <em>undiscounted</em> sum of these rewards. Return $\\frac1{1-\\gamma}\\widehat Q\\,\\nabla\\log\\pi_\\theta(a\\mid s)$. Unbiased by the action-value form of Theorem 11.4.",
        "$\\mathbb E N^2=\\frac{1+\\gamma}{(1-\\gamma)^2}\\le\\frac2{(1-\\gamma)^2}$, so the second moment is at most $\\frac{2}{(1-\\gamma)^2}\\cdot\\frac{2}{(1-\\gamma)^2}=\\frac{4}{(1-\\gamma)^4}$. Ten times the effective horizon can cost up to $10^4$ times the number of samples at the same absolute error (this is an upper bound; the gradient itself also grows)."
      ],
      "followUps": [
        "Subtract $V^{\\pi_\\theta}(s)$ as a baseline. Which power of $1/(1-\\gamma)$ can improve, and under what condition on the advantages?",
        "Where did you use that rewards are bounded? What changes for a P&amp;L reward with fat tails?"
      ],
      "source": {
        "label": "AJKS §11.2.2 (unbiased estimate and the remark on truncation); §1.4 for sampling from the visitation distribution",
        "url": "https://rltheorybook.github.io/rltheorybook_AJKS_V3.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "rlt-pg-q2",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>Theorem 11.4 weights the term at time $t$ by $\\gamma^t$. Almost every deep-RL implementation drops this outer factor but keeps $\\gamma$ inside the advantage estimates, and papers still call the result “the policy gradient”.</p><ol><li>Take one shared parameter, $p=\\sigma(\\theta)$ the probability of action $a$ in every state. The states follow a fixed path whatever is done. At time 0 action $a$ pays 1, at time $k$ it pays $-c$, all other rewards are 0. Compute the true gradient and the gradient without the outer factor. For $\\gamma=0.9$, $k=10$, $c=1.5$, compare the signs.</li><li>In this example, which objective does the second direction climb? Why does that answer not generalise?</li><li>Critique the common defence: “$\\gamma$ is only a variance-reduction device, we really care about undiscounted reward.” What would the estimator have to look like for this defence to hold?</li><li>When does dropping the factor do little harm? Consider separate parameters for each state.</li></ol>",
      "whyItMatters": "It is the most common gap between the theorem people cite and the update they run, and it changes which part of an episode the policy is optimised for.",
      "hints": [
        "Only the actions at times $0$ and $k$ matter, and their contributions add up.",
        "Because actions do not move the state here, $Q$ at time $t$ is the immediate reward plus terms that the score integrates to zero.",
        "In general the inner advantage still discounts at rate $\\gamma$ while the outer sum does not. Ask whether the resulting vector field has a symmetric Jacobian."
      ],
      "keyPoints": [
        "$J(\\theta)=p-\\gamma^kcp$, so the true gradient is $p(1-p)(1-\\gamma^kc)=0.477\\,p(1-p)$. Without the factor: $p(1-p)(1-c)=-0.5\\,p(1-p)$. The signs are opposite.",
        "Here it climbs the undiscounted return $p-cp$, because actions have no delayed effect and the inner discount is idle. With delayed effects the inner discount still truncates credit, so the update is the gradient of neither objective. Nota and Thomas (2019) prove that it need not be the gradient of any function and give an example in which it drives the policy to the worst outcome under both objectives.",
        "The defence fits an estimator with a bias–variance trade-off for a stated undiscounted (or average-reward) objective, whose bias is then measured. It does not justify quoting the discounted theorem or its convergence results.",
        "With separate parameters per state (tabular) the factor only rescales the visitation weight of each state by a positive number, so each coordinate keeps its sign and the stationary points with full visitation agree. The damage comes from shared parameters, that is, from function approximation."
      ],
      "followUps": [
        "Implement both updates for a shared-parameter policy with the $\\gamma^t$ factor kept. How quickly do late states stop contributing, and why do practitioners dislike that?",
        "State a trading objective in which early and late periods deserve equal weight. Is a discounted MDP the right model for it at all?"
      ],
      "source": {
        "label": "Nota & Thomas (2019) — Is the Policy Gradient a Gradient?",
        "url": "https://arxiv.org/abs/1906.07073",
        "relation": "motivated by"
      }
    },
    {
      "id": "rlt-pg-q3",
      "type": "predict",
      "difficulty": 3,
      "prompt": "<p>A two-armed bandit pays 1 for arm 1 and 0 for arm 2, without noise. The policy is $p=\\sigma(\\theta)$ for arm 1. You run <em>stochastic</em> natural gradient: draw one arm, form the unbiased estimate with baseline $b$, divide by the Fisher information $p(1-p)$, step size $\\alpha$. Before computing anything, predict:</p><ol><li>With the minimum-variance baseline $b^\\star=1-p$, what does the update look like for each arm?</li><li>With $b=b^\\star+\\varepsilon$ and $b=b^\\star-\\varepsilon$ the variance is the same. Do the two learners behave the same?</li><li>For $\\varepsilon=-2$, start at $\\theta=0$ with $\\alpha=0.1$: in what fraction of runs does the learner end on the wrong arm?</li><li>What does this say about the sentence “baselines help because they reduce variance”?</li></ol><p>Then derive the update, explain your errors and simulate.</p>",
      "whyItMatters": "The variance story is what every course teaches. This example shows that with on-policy sampling the direction of the push after each draw matters as well, because it changes what is sampled next.",
      "hints": [
        "The score is $1-p$ for arm 1 and $-p$ for arm 2.",
        "The update of $\\theta$ is $\\alpha(1-b)/p$ after arm 1 and $\\alpha b/(1-p)$ after arm 2. Insert $b=1-p+\\varepsilon$.",
        "Ask of each arm: does drawing it make it more likely? If drawing the bad arm does, a run of bad draws can feed itself."
      ],
      "keyPoints": [
        "With $b^\\star$ both arms give the same update $+\\alpha$: zero variance and steady progress.",
        "With $b^\\star+\\varepsilon$ the updates are $\\alpha(1-\\varepsilon/p)$ and $\\alpha(1+\\varepsilon/(1-p))$; mean $\\alpha$ and variance $\\alpha^2\\varepsilon^2/(p(1-p))$, symmetric in $\\varepsilon$. For $\\varepsilon\\lt-1$ the update after the bad arm is always negative: each bad draw makes the next bad draw more likely (“committal” behaviour). For large positive $\\varepsilon$ a drawn arm tends to be pushed down (arm 1 whenever $\\varepsilon\\gt p$), which keeps both arms alive.",
        "A simulation (20,000 runs, 5,000 steps) ends on the wrong arm in about 14% of runs for $\\varepsilon=-2$. For $\\varepsilon=\\pm0.5$ at least 99.8% of runs end on the good arm (the paper proves convergence in probability for $|\\varepsilon|\\lt1$). For $\\varepsilon=+2$ practically none settles on the wrong arm, but about 30% of runs are still moving (for $\\varepsilon\\ge1$ the paper proves only that the largest iterate tends to $+\\infty$).",
        "Variance is not sufficient to describe the effect: equal variance, different limits. Chung et al. also give a three-armed bandit where the minimum-variance baseline can converge to the wrong arm and a baseline with higher variance does not.",
        "The mechanism needs on-policy sampling. With a fixed sampling distribution the estimates do not feed back into what is observed."
      ],
      "followUps": [
        "Repeat with plain stochastic gradient instead of natural gradient. Why does multiplying by $p(1-p)$ protect the learner?",
        "A capital allocator raises the weight of any strategy that made money last month and only observes strategies it funds. Which baseline is it using, and in which market is it committal?"
      ],
      "source": {
        "label": "Chung, Thomas, Machado & Le Roux (2021) — Beyond variance reduction, Propositions 1–2 and Theorem 1",
        "url": "https://arxiv.org/abs/2008.13773",
        "relation": "adapted from"
      }
    },
    {
      "id": "rlt-pg-q4",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>A baseline $b(s)$ removes variance caused by the state. Several papers went further and used baselines that depend on the action too, $\\phi(s,a)$, with a correction term that keeps the estimate unbiased. Wu et al. (2018) and Liu et al. (2018) report large variance reductions and faster learning. Tucker et al. (2018) re-ran and re-read this line of work and called the gains a mirage.</p><ol><li>Show that $\\widehat g=(\\widehat Q-\\phi(s,a))\\nabla\\log\\pi+\\nabla\\,\\mathbb E_{a\\sim\\pi}[\\phi(s,a)]$ is unbiased. Which part of the variance can $\\phi$ remove that $b(s)$ cannot?</li><li>Split the variance of the estimate into a part from the state, a part from the action given the state, and a part from the rest of the trajectory. Make the case for action-dependent baselines and then the case against.</li><li>What evidence would settle the question for a given problem, before training anything?</li></ol>",
      "whyItMatters": "It is a model case of how a correct variance argument can fail to explain an empirical gain, and of how to audit such a claim.",
      "hints": [
        "$\\mathbb E_a[\\phi(s,a)\\nabla\\log\\pi(a\\mid s)]=\\nabla_\\theta\\mathbb E_{a\\sim\\pi_\\theta}[\\phi(s,a)]$ with $\\phi$ held fixed.",
        "Use the law of total variance twice: condition on $s$, then on $(s,a)$.",
        "The attainable gain is bounded by the size of the action part. Estimate the three parts first."
      ],
      "keyPoints": [
        "Unbiasedness: the subtracted term has mean $\\nabla\\mathbb E_a\\phi$, which is added back. The best $\\phi=Q^\\pi$ removes the whole action part of the variance, while a state baseline removes only some of it.",
        "Case for: with high-dimensional or factorised actions the noise that one action component puts into the gradient of another is large, and it can be removed without bias. Wu et al. report their largest gains on tasks with high-dimensional actions.",
        "Case against: Tucker et al. measure the parts and find that on the standard benchmarks the trajectory part and the error in the learned value function dominate, so even a good $\\phi$ changes little. They trace the reported improvements to implementation choices: in Q-Prop (Gu et al.) a normalisation applied to only part of the estimator, which introduces bias; in Liu et al. a poorly fitted value function with no state baseline to compare against. The code of Wu et al. was not available to them.",
        "Settling evidence: estimate the three variance parts for the problem at hand with fresh rollouts, compare a learned $\\phi$ with an oracle one, check unbiasedness against a long-run Monte Carlo gradient, and only then compare learning curves over many seeds.",
        "The two positions are compatible: the possible gain depends on the task, the reported gain on the code."
      ],
      "followUps": [
        "In language-model training with one “action” per completion, which of the three parts remains? What does that predict for action-dependent baselines there?",
        "Transfer the audit to a paper that claims a better alpha “because of” a variance reduction step. What are the three parts in that setting?"
      ],
      "source": {
        "label": "Tucker et al. (2018) — The Mirage of Action-Dependent Baselines in Reinforcement Learning",
        "url": "https://arxiv.org/abs/1802.10031",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Action-dependent baselines are unbiased, remove variance that state baselines cannot reach, and speed up learning, above all with high-dimensional actions.",
          "refs": [
            {
              "label": "Wu et al. (2018) — Variance Reduction for Policy Gradient with Action-Dependent Factorized Baselines",
              "url": "https://arxiv.org/abs/1803.07246"
            },
            {
              "label": "Liu et al. (2018) — Action-dependent Control Variates for Policy Optimization via Stein's Identity",
              "url": "https://arxiv.org/abs/1710.11198"
            }
          ]
        },
        {
          "position": "On the benchmarks used, learned action-dependent baselines do not reduce variance beyond a state baseline. The reported gains come from implementation details: bias in some codes, a poorly fitted state value function in others.",
          "refs": [
            {
              "label": "Tucker et al. (2018) — The Mirage of Action-Dependent Baselines in Reinforcement Learning",
              "url": "https://arxiv.org/abs/1802.10031"
            }
          ]
        }
      ]
    },
    {
      "id": "rlt-pg-q5",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>Theorem 12.3 says that exact softmax policy gradient reaches the global optimum. Break the conclusion by removing one hypothesis at a time.</p><ol><li><strong>Coverage.</strong> Find an MDP and a start distribution $\\mu$ with $\\mu(s)=0$ for some state such that gradient ascent on $V^{\\pi_\\theta}(\\mu)$ has a limit that is not optimal for all start states.</li><li><strong>Tabular parametrisation.</strong> The agent cannot tell two states apart, so one parameter $\\theta$ controls both. It acts twice: choosing $a$ twice pays 1, choosing $b$ twice pays 0.6, mixed choices pay 0 (no discounting). Show that there are two attractors and find the boundary between them.</li><li>Is the bad limit in (2) a local maximum of the value at a finite $\\theta$? What do the gradient and the curvature look like there?</li><li>For each failure: would more iterations help? Random restarts? A log barrier? The natural gradient?</li></ol>",
      "whyItMatters": "Theorem 12.3 is often quoted as “policy gradient finds the global optimum”. Knowing which hypothesis does what tells you which practical setting is not covered, and nearly all of them break the second one.",
      "hints": [
        "For (1), let each state be its own bandit that never leaves the state.",
        "For (2), $V=p^2+0.6(1-p)^2$ with $p=\\sigma(\\theta)$. This is <em>convex</em> in $p$.",
        "A log barrier changes where the attractors are, and it can remove one if $\\lambda$ is large enough. It does not add information about the hidden state."
      ],
      "keyPoints": [
        "(1) Disconnected bandits: the coordinates of an unvisited state have gradient exactly zero, so $\\theta_{s,\\cdot}$ never moves. The limit is optimal for $V(\\mu)$ but not for $V(\\rho)$ with $\\rho(s)\\gt0$ (the example of Mei et al., Proposition 3). Whether coverage is needed when all states communicate is a separate question.",
        "(2) $dV/dp=2p-1.2(1-p)$ vanishes at $p=0.375$, a minimum. Starting below it leads to $p\\to0$ and value 0.6, starting above it to value 1. A uniform start ($p=0.5$) ends in the right place only by luck of the payoffs.",
        "The bad limit sits at $\\theta\\to-\\infty$: the gradient $p(1-p)\\,dV/dp$ tends to zero and so does the curvature. It is an attractor at infinity, not a finite stationary point, so tests for saddle points or local maxima do not see it.",
        "More iterations help in neither case. Restarts help in (2) but not in (1), where the start <em>state</em> has to change. NPG does not fix (2), because in one parameter it only rescales the step. The theorem's proof needs a separate parameter for every state so that improving one state cannot hurt another.",
        "Memory (a policy that remembers its first action) makes the states distinguishable and restores the hypothesis."
      ],
      "followUps": [
        "Add a log barrier to (2) and find the value of $\\lambda$ at which the bad attractor disappears. What is the bias at the good one by then?",
        "A neural policy shares parameters between all states. Which part of the argument would over-parametrisation have to replace?"
      ],
      "source": {
        "label": "Mei et al. (2020), Proposition 3; AJKS Theorem 12.3 and the remarks after it",
        "url": "https://arxiv.org/abs/2005.06392",
        "relation": "motivated by"
      }
    },
    {
      "id": "rlt-pg-q6",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>The softmax NPG step in one state is $\\pi_{t+1}(a)\\propto\\pi_t(a)\\,e^{\\eta A_t(a)}$. The same formula appears in online learning, in portfolio theory and in Bayesian statistics.</p><ol><li>Show that the step solves $\\max_p\\ \\eta\\langle p,A_t\\rangle-\\mathrm{KL}(p\\|\\pi_t)$ and read it as a Bayes update. What plays the role of the log-likelihood, and what does $\\eta$ do?</li><li>Compare with the exponentiated-gradient portfolio of Helmbold et al., $w_{t+1,i}\\propto w_{t,i}\\exp\\big(\\eta\\,x_{t,i}/(w_t^\\top x_t)\\big)$ with price relatives $x_t$. Which objective's gradient replaces $A_t$?</li><li>Compare with entropy pooling (Meucci), which finds the distribution closest in KL to a prior that satisfies given views. When do the two problems have the same solution?</li><li>Regret bounds for multiplicative weights against an adversary are of order $1/\\sqrt T$ per round, while Theorem 12.7 gives $1/T$. Which feature of the MDP problem buys the faster rate, and would you expect it with real return data?</li></ol>",
      "whyItMatters": "You already know this update under other names. The comparison shows which guarantee belongs to which setting, and which one a trading application is entitled to.",
      "hints": [
        "Write the Lagrangian of the KL-regularised problem with the constraint $\\sum_ap(a)=1$.",
        "$\\partial\\log(w^\\top x)/\\partial w_i=x_i/(w^\\top x)$.",
        "In the proof of Theorem 12.7, look for the step in which each iterate is at least as good as the one before. An adversary does not allow it."
      ],
      "keyPoints": [
        "First-order condition: $\\eta A_t(a)-\\log\\frac{p(a)}{\\pi_t(a)}=\\text{const}$, so $p\\propto\\pi_te^{\\eta A_t}$. Prior $\\pi_t$, log-likelihood $\\eta A_t$; $\\eta$ tempers how much one batch of evidence counts.",
        "EG portfolio: the gradient of the one-period log return $\\log(w^\\top x_t)$. It is an online method: a new, possibly hostile $x_t$ every round.",
        "Entropy pooling with the view $\\mathbb E_p[A]\\ge v$ has solution $p\\propto\\pi\\,e^{\\eta A}$, where $\\eta$ is the multiplier of the view. The constrained and the penalised form match for the right pair $(v,\\eta)$; so “step size” and “strength of view” are the same quantity.",
        "In the MDP proof the iterates improve monotonically ($\\log Z_t\\ge0$ and Lemma 12.8), so the second-order term telescopes into a bounded value gain and need not be paid with a small $\\eta$. This uses a <em>fixed</em> MDP and exact advantages. Against an adversary the term is of order $\\eta$ per round and $\\eta\\sim1/\\sqrt T$ is needed.",
        "Real returns are a noisy, changing environment, so the adversarial or stochastic guarantee is the relevant one, not $1/T$."
      ],
      "followUps": [
        "Transaction costs penalise $|w_{t+1}-w_t|$. Which distance would you put in place of the KL, and what happens to the closed form?",
        "Write a TRPO-style constraint $\\mathrm{KL}(\\pi_t\\|p)\\le\\delta$ for a portfolio. Is it closer to a tracking-error limit or to a turnover limit?"
      ],
      "source": {
        "label": "AJKS §12.4–12.5 (link to multiplicative weights); Helmbold, Schapire, Singer & Warmuth (1998) — On-Line Portfolio Selection Using Multiplicative Updates",
        "url": "https://doi.org/10.1111/1467-9965.00058",
        "relation": "original"
      }
    },
    {
      "id": "rlt-pg-q7",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>A colleague proposes to learn an execution policy for mid-cap stocks by policy gradient. State: remaining shares, time left, spread, short-term signal. Action: how much to send now. Reward: negative slippage. There are 40,000 past parent orders, all executed by one existing algorithm.</p><ol><li>Which parts of this environment can you differentiate or replay, and which parts need the score function? Argue from what the action changes.</li><li>Propose a training and evaluation plan: simulator or data, start distribution $\\mu$, baseline, parametrisation, regulariser, and a limit on the policy change.</li><li>Write down, before training, a signal-to-noise budget: which quantities must be estimated to know whether 40,000 orders suffice to see an improvement of 0.5 bp?</li><li>State three results of this module that the project could wrongly rely on, and the hypothesis that fails for each.</li><li>What result would make you stop and use an Almgren–Chriss schedule with a signal overlay?</li></ol>",
      "whyItMatters": "Execution is the desk problem in which actions do change the environment, so it is the fairest test of whether policy gradient earns its complexity.",
      "hints": [
        "The signal and the market return do not depend on your order. Impact, fills and queue position do.",
        "The standard error of a mean difference is $\\sigma/\\sqrt n$, and per-order slippage is much noisier than 0.5 bp. Use paired comparisons to remove common noise.",
        "The logged orders come from one behaviour policy. Which $\\mu$ and which $d^\\pi$ do they cover?"
      ],
      "keyPoints": [
        "Exogenous parts (returns, volume, signal) can be replayed and differentiated through; only the response to the order (impact, fill probability) is unknown. Decompose: learn or assume an impact model, use pathwise gradients for the rest, and keep the score function for the discrete or unknown parts.",
        "On-policy sampling from the live market is not available, so the gradient is estimated in a simulator (then simulator error is a bias that no number of samples removes) or off-policy from logs (then the coverage of the old algorithm is the binding constraint).",
        "Budget: $n\\approx(z\\,\\sigma/\\delta)^2$ with $\\sigma$ the standard deviation of slippage per order after a baseline (arrival price, matched order, or a paired replay). With $\\sigma=30$ bp, $\\delta=0.5$ bp and $z=2$, one needs 14,400 independent orders for a simple mean, and twice that in <em>each</em> group for a difference of two independent groups. Clustering by day and by stock lowers the effective number.",
        "Wrong reliance: Theorem 12.3 (needs exact gradients, tabular softmax and full coverage), Theorem 12.7 (needs exact advantages), Lemma 11.9 (needs a baseline fitted on other orders).",
        "Start states: train with extra weight on rare states (large remaining quantity near the end, wide spreads), because visitation from normal starts is tiny there. Limit the KL to the existing policy so that evaluation from logs stays possible.",
        "Stop rule fixed in advance: for example, no significant paired improvement over a tuned Almgren–Chriss schedule across plausible impact parameters, or gains that vanish when the simulator's impact is moved within its confidence interval."
      ],
      "followUps": [
        "How would you test whether the learned policy exploits an error of the simulator?",
        "Design the smallest live experiment that could falsify the claimed improvement. How long must it run?"
      ],
      "source": {
        "label": "Original design task; background: Rao & Jelvis, ch. 10 (order execution) and §14.5–14.6",
        "url": "https://stanford.edu/~ashlearn/RLForFinanceBook/book.pdf",
        "relation": "original"
      }
    },
    {
      "id": "rlt-pg-q8",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>GRPO draws $G$ answers to a prompt, scores them $R_1,\\dots,R_G\\in\\{0,1\\}$ and weights the gradient of answer $i$ by $(R_i-\\bar R)/\\mathrm{std}(R)$; the common implementation also divides by the answer's length $|o_i|$. A paper states: “Normalising by the group mean and standard deviation is a baseline, and baselines leave the gradient unbiased.”</p><ol><li>Which of the three operations (mean, standard deviation, length) is covered by Lemma 11.9, exactly or up to a harmless factor?</li><li>Let $p=p(\\theta)$ be the pass rate of one prompt and $G$ large. Show that dividing by the standard deviation is gradient ascent on $2\\arcsin\\sqrt p$ for that prompt. Which prompts gain weight compared with the pass rate $p$?</li><li>Treat the baseline as fixed. Of which reward is the length-normalised update the gradient? Predict its effect on the length of right and of wrong answers.</li><li>Is a changed objective a mistake? Give one argument on each side for the standard deviation.</li></ol>",
      "whyItMatters": "The baseline lemma is short, but it decides what a whole family of training recipes optimises. The same check applies to every normalisation in your own signal pipeline.",
      "hints": [
        "The lemma allows subtracting something independent of the sampled action. Division is a different operation.",
        "For $R\\in\\{0,1\\}$ the standard deviation is $\\sqrt{p(1-p)}$ and the exact gradient is $\\nabla p$. Find $h$ with $h'(p)=1/\\sqrt{p(1-p)}$.",
        "For any fixed $f$, $\\mathbb E[f(o)\\nabla\\log\\pi(o)]=\\nabla\\mathbb E[f(o)]$. Here $f(o)=(R(o)-b)/|o|$."
      ],
      "keyPoints": [
        "Mean: the group mean contains the sample itself, which only shrinks the expected gradient by the factor $1-1/G$ (see the problem on baselines). Harmless. The other two are not baselines.",
        "$\\nabla p/\\sqrt{p(1-p)}=\\nabla\\,(2\\arcsin\\sqrt p)$. The derivative is large near $p=0$ and $p=1$, so very hard and very easy prompts gain weight against prompts with $p$ near one half. For finite $G$, groups with all answers equal contribute nothing.",
        "Length: the update climbs $\\mathbb E[(R-b)/|o|]$. A right answer ($R\\gt b$) earns more if it is short, a wrong one ($R\\lt b$) loses less if it is long. So wrong answers are pushed to grow. This matches the bias described by Liu et al. (2025), who remove both normalisations in “Dr. GRPO”.",
        "For: equalising the scale of prompts can act as a step-size control or as a deliberate curriculum. Against: the objective is no longer the average pass rate that the paper reports, and the weight falls on prompts whose standard deviation is worst estimated.",
        "The honest statement is “we optimise a different objective, and here it is”, not “the estimate is unbiased”."
      ],
      "followUps": [
        "Suppose the standard deviation is computed over the whole batch of prompts instead of one group. What is left of the problem?",
        "In a cross-sectional alpha pipeline you divide each day's signal by its cross-sectional standard deviation. Which days gain weight, and is that the objective you report?"
      ],
      "source": {
        "label": "Liu et al. (2025) — Understanding R1-Zero-Like Training: A Critical Perspective, section on biased optimisation in GRPO",
        "url": "https://arxiv.org/abs/2503.20783",
        "relation": "adapted from"
      }
    }
  ],
  "projects": [
    {
      "id": "rlt-pg-r1",
      "title": "Replicate Mei et al. (2020): the 1/t rate, the bad corner and the effect of entropy",
      "level": "replication",
      "hours": "5–8",
      "paper": {
        "label": "Mei, Xiao, Szepesvári & Schuurmans (2020) — On the Global Convergence Rates of Softmax Policy Gradient Methods (ICML)",
        "url": "https://arxiv.org/abs/2005.06392"
      },
      "goal": "Reproduce the one-state experiments of the paper with exact gradients: the “good” and “bad” starts of its Figure 1, the 1/t decay of the suboptimality, and the linear convergence of entropy-regularised policy gradient. Check the numbers against the paper's upper and lower bounds. The whole study runs on a laptop in minutes, so the effort goes into predicting and explaining.",
      "data": "None (synthetic bandits). Rewards r = (1.0, 0.9, 0.1) with step size 2/5 for the first part. For the second part K = 20 with random rewards in [0, 1], run once from the uniform start and from about 20 random starts; the paper does not give its random draws, so compare slopes, not curves.",
      "steps": [
        "Implement the exact update θ ← θ + (2/5)·π·(r − πᵀr) and verify the gradient by finite differences.",
        "Good start π₁ = (0.05, 0.01, 0.94) and bad start π₁ = (0.01, 0.05, 0.94): plot both paths in the probability simplex, and π(a*) against the iteration. Predict which start wins before you run.",
        "Mark the region of the paper's Lemma 6, π(1)/π(3) ≥ (r₂ − r₃)/(2(r₁ − r₂)), and check when each path enters it.",
        "K = 20: run 3·10⁵ iterations from each start and estimate the slope of log(suboptimality) against log(t) on late windows. Count the random starts that are still on a plateau at the end. Compare the suboptimality with 5/(c²t), with c the smallest π(a*) on the path, and with Δ²/(6t).",
        "Add entropy with temperature 0.2 and plot the logarithm of the <em>soft</em> suboptimality against t.",
        "Repeat the bad start with the natural gradient at the same step size and explain the difference with the formula for d log π(a*)/dt.",
        "Beyond the paper: replace the exact gradient by a sampled one, with and without a value baseline, and report how often and how fast the learner leaves the bad corner."
      ],
      "deliverables": [
        "Code with a test for the gradient.",
        "Three figures: simplex paths, log-log decay with both bounds, entropy-regularised decay.",
        "A one-page note: what matched, what did not, and what the bounds add to the pictures."
      ],
      "acceptance": [
        "From the good start the distance to the optimal policy is small after 100 iterations (π(a*) ≈ 0.967, suboptimality ≈ 0.022) and π(a*) increases at every step.",
        "From the bad start more than 7,000 iterations are needed to escape, as the paper states (π(a*) first exceeds 0.5 near iteration 7,500). π(a*) rises for about 40 steps, then falls below its starting value, to about 0.004 near iteration 1,950.",
        "For K = 20 from the uniform start the late log-log slope lies between −1.1 and −0.9. From random starts this holds only for the runs that have left their plateau: in a check run about half of 20 random starts were still near a suboptimal arm after 3·10⁵ iterations. For those, the write-up shows the plateau and the smallest π(a*) reached.",
        "From the uniform start with r = (1.0, 0.9, 0.1) the suboptimality stays below 5K²/t at every iteration, and for large t it stays above Δ²/(6t).",
        "With entropy, the logarithm of the soft suboptimality becomes a straight line in t in the late phase (R² above 0.99, fitted only where the soft suboptimality is above about 1e-12, the rounding floor), while the unregularised curve does not."
      ],
      "extensions": [
        "Reproduce the K = 5 bad start of the appendix (millions of iterations without entropy) and find a start distribution over θ for which the slow case is typical.",
        "Decay the temperature as in the paper's Theorem 8 and measure the true, not the soft, suboptimality."
      ]
    }
  ],
  "problems": [
    {
      "id": "rlt-pg-x1",
      "title": "Two arms by hand: how long does softmax policy gradient take?",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Mei et al. (2020), one-state analysis; AJKS §12.2 (Lemma 12.2)",
        "url": "https://arxiv.org/abs/2005.06392",
        "relation": "motivated by"
      },
      "stem": "<p>One state, two actions with rewards $r_1\\gt r_2$, gap $\\Delta=r_1-r_2$, softmax policy with parameters $\\theta_1,\\theta_2$ and $p=\\pi_\\theta(1)$. Follow the gradient flow $\\dot\\theta=\\nabla V^{\\pi_\\theta}$ (gradient ascent with a very small step; time $t$ = step size × iterations).</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Derive $\\dot p=2\\Delta\\,p^2(1-p)^2$.",
          "hints": [
            "$V=pr_1+(1-p)r_2$. Compute $\\nabla V$ first, then the speed of $x=\\theta_1-\\theta_2$."
          ],
          "solution": "<p>The advantages are $A(1)=r_1-V=(1-p)\\Delta$ and $A(2)=r_2-V=-p\\Delta$. By the softmax gradient formula with one state and $\\gamma=0$, $\\dot\\theta_1=pA(1)=p(1-p)\\Delta$ and $\\dot\\theta_2=(1-p)A(2)=-p(1-p)\\Delta$.</p><p>So $x=\\theta_1-\\theta_2$ moves at speed $\\dot x=2p(1-p)\\Delta$. Since $p=\\sigma(x)$, $\\dot p=p(1-p)\\dot x=2\\Delta\\,p^2(1-p)^2$. One factor $p(1-p)$ comes from the gradient, the other from the map from parameters to probabilities.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Advantages $(1-p)\\Delta$ and $-p\\Delta$, gradient $\\pm p(1-p)\\Delta$"
            },
            {
              "pts": 1,
              "item": "$\\dot x=2p(1-p)\\Delta$"
            },
            {
              "pts": 1,
              "item": "Chain rule to $\\dot p$"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Integrate the equation. Show that the suboptimality satisfies $V^\\star-V(t)\\sim\\frac1{2t}$ as $t\\to\\infty$, whatever the gap.",
          "hints": [
            "$\\frac1{p^2(1-p)^2}=\\frac1{p^2}+\\frac1{(1-p)^2}+\\frac2{p(1-p)}$."
          ],
          "solution": "<p>Squaring $\\frac1{p(1-p)}=\\frac1p+\\frac1{1-p}$ gives $\\frac1{p^2(1-p)^2}=\\frac1{p^2}+\\frac1{(1-p)^2}+\\frac2{p(1-p)}$. Integrating:</p>$$F(p):=\\frac1{1-p}-\\frac1p+2\\log\\frac p{1-p},\\qquad F(p(t))=F(p(0))+2\\Delta t.$$<p>The right side of the ODE is positive, so $p$ increases to 1. Then $\\frac1p\\to1$ and $\\log\\frac p{1-p}$ is of smaller order than $\\frac1{1-p}$, so $\\frac1{1-p(t)}\\sim2\\Delta t$. Hence $V^\\star-V(t)=\\Delta(1-p(t))\\sim\\Delta\\cdot\\frac1{2\\Delta t}=\\frac1{2t}$. The gap cancels: a larger gap speeds up learning by the same factor by which it makes each remaining mistake more expensive. (Check: at $t=1000$ from $p(0)=1/2$ the exact values are $0.000525$ for $\\Delta=0.1$ and $0.000506$ for $\\Delta=0.5$, against $1/(2t)=0.0005$.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Partial fractions"
            },
            {
              "pts": 1,
              "item": "Correct $F$ and $F(p(t))=F(p(0))+2\\Delta t$"
            },
            {
              "pts": 1,
              "item": "$\\frac1{1-p}\\sim2\\Delta t$ with the other terms shown to be lower order"
            },
            {
              "pts": 1,
              "item": "Rate $1/(2t)$ and the cancellation of $\\Delta$"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Start at $p(0)=\\varepsilon$. Give the exact time to reach $p=\\tfrac12$ and its leading term for small $\\varepsilon$. Evaluate for $\\varepsilon=0.01$, $\\Delta=0.1$, and compare with the natural gradient flow, for which $\\dot x=\\Delta$.",
          "hints": [
            "$F(1/2)=0$."
          ],
          "solution": "<p>$F(\\tfrac12)=2-2+0=0$, so</p>$$t_{1/2}=\\frac{-F(\\varepsilon)}{2\\Delta}=\\frac1{2\\Delta}\\Big(\\frac1\\varepsilon-\\frac1{1-\\varepsilon}+2\\log\\frac{1-\\varepsilon}\\varepsilon\\Big)\\approx\\frac1{2\\Delta\\varepsilon}.$$<p>For $\\varepsilon=0.01$, $\\Delta=0.1$: $(100-1.0101+9.1902)/0.2=540.9$. The natural gradient needs $x$ to rise from $-\\log\\frac{1-\\varepsilon}\\varepsilon$ to 0 at speed $\\Delta$: $t=\\frac1\\Delta\\log\\frac{1-\\varepsilon}\\varepsilon=4.595/0.1=45.95$. For $\\varepsilon=0.001$ the two numbers are about 5064 and 69: linear against logarithmic in $1/\\varepsilon$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Exact formula from $F$"
            },
            {
              "pts": 1,
              "item": "Leading term $\\frac1{2\\Delta\\varepsilon}$ and 540.9"
            },
            {
              "pts": 1,
              "item": "Natural gradient $\\frac1\\Delta\\log\\frac{1-\\varepsilon}\\varepsilon=45.95$"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "The flow is equally slow at $p=0.01$ and at $p=0.99$. Why is one of the two harmless? What does this say about using the gradient norm as a stopping rule?",
          "hints": [
            "Compare $V^\\star-V$ at the two points."
          ],
          "solution": "<p>The gradient norm is $\\sqrt2\\,p(1-p)\\Delta$, the same at $p$ and $1-p$. At $p=0.99$ the remaining loss is $0.01\\Delta$, at $p=0.01$ it is $0.99\\Delta$. The slow phase near the optimum costs almost nothing; near the bad corner it costs almost the whole gap for the whole time.</p><p>So a rule “stop when the gradient norm is small” accepts both points. The norm is evidence of near-optimality only together with a lower bound on $\\pi(a^\\star)$, because $\\|\\nabla V\\|=\\sqrt2\\,p\\cdot(V^\\star-V)$ here: divide by $p$ and the information is back.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Equal norms, very different losses"
            },
            {
              "pts": 1,
              "item": "Stopping rule needs a floor on $\\pi(a^\\star)$"
            }
          ]
        }
      ],
      "takeaway": "The softmax gradient carries a factor $\\pi(a^\\star)$. Near the optimum it gives a harmless $1/(2t)$ tail; near a bad corner it gives a waiting time of order $1/(\\Delta\\,\\pi(a^\\star))$."
    },
    {
      "id": "rlt-pg-x2",
      "title": "The best action loses probability",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Mei et al. (2020), Lemma 5, Proposition 2 and Figure 1",
        "url": "https://arxiv.org/abs/2005.06392",
        "relation": "adapted from"
      },
      "stem": "<p>One state, three actions, rewards $r=(1,\\ 0.9,\\ 0.1)$, exact softmax gradient ascent $\\theta\\leftarrow\\theta+\\eta\\nabla V^{\\pi_\\theta}$ with $\\eta\\gt0$. Write $g_a=\\partial V/\\partial\\theta_a$ and $A(a)=r(a)-V$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Let $\\pi=(0.05,\\ 0.70,\\ 0.25)$. Compute $V$, the advantages and $g$. Then compute the initial rate of change of $\\log\\pi(a)$ along the gradient flow, $g_a-\\sum_b\\pi(b)g_b$, for action 1. What happens to the best action?",
          "hints": [
            "$g_a=\\pi(a)A(a)$.",
            "$\\frac{d}{dt}\\log\\pi(a)=\\dot\\theta_a-\\sum_b\\pi(b)\\dot\\theta_b$."
          ],
          "solution": "<p>$V=0.05+0.63+0.025=0.705$. $A=(0.295,\\ 0.195,\\ -0.605)$. $g=\\pi\\cdot A=(0.01475,\\ 0.1365,\\ -0.15125)$; the sum is 0, as it must be.</p><p>$\\sum_b\\pi(b)g_b=0.0007375+0.09555-0.0378125=0.058475$. So $\\frac{d}{dt}\\log\\pi(1)=0.01475-0.058475=-0.0437\\lt0$.</p><p>The best action has the largest advantage and a positive gradient, and still <em>loses</em> probability: action 2 has more probability, so its parameter grows about nine times faster, and the softmax normalises.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$V$ and $A$"
            },
            {
              "pts": 1,
              "item": "$g$ with zero sum"
            },
            {
              "pts": 1,
              "item": "$-0.0437$"
            },
            {
              "pts": 1,
              "item": "Explanation: relative speed of the parameters decides, not the sign of the gradient"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Do the same for the natural gradient flow, $\\dot\\theta_a=A(a)$. Show in general that the probability of the best action never decreases under it, and give the rate of $\\log\\pi(a^\\star)$ in terms of the suboptimality.",
          "hints": [
            "$\\sum_b\\pi(b)A(b)=0$."
          ],
          "solution": "<p>$\\frac{d}{dt}\\log\\pi(a)=A(a)-\\sum_b\\pi(b)A(b)=A(a)$, since advantages average to zero under $\\pi$. For the best action, $A(a^\\star)=r(a^\\star)-V=V^\\star-V\\ge0$. So $\\frac d{dt}\\log\\pi(a^\\star)=V^\\star-V$: the best action grows at a relative rate equal to the current suboptimality, whatever its probability. Here the rate is $+0.295$, against $-0.0437$ for the plain gradient.</p><p>In this example action 2 also grows ($A(2)=0.195$), but more slowly than action 1, so the ratio $\\pi(1)/\\pi(2)$ rises at the constant rate $r_1-r_2=0.1$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\frac{d}{dt}\\log\\pi(a)=A(a)$"
            },
            {
              "pts": 1,
              "item": "$A(a^\\star)=V^\\star-V\\ge0$"
            },
            {
              "pts": 1,
              "item": "Number 0.295 and the comparison"
            },
            {
              "pts": 1,
              "item": "Ratio of actions 1 and 2 grows at rate $r_1-r_2$ (or an equivalent remark on independence of $\\pi(a^\\star)$)"
            }
          ]
        },
        {
          "label": "c",
          "points": 5,
          "prompt": "Prove: if the optimal action is unique, all probabilities are positive, and $\\pi(a^\\star)\\ge\\pi(b)$ for all $b$, then one step of plain gradient ascent with <em>any</em> $\\eta\\gt0$ strictly increases $\\pi(a^\\star)$ and keeps the condition true. Conclude for the uniform start. Why does the argument not cover part (a)?",
          "hints": [
            "Show $g_{a^\\star}\\gt g_b$ for every $b\\ne a^\\star$, treating $A(b)\\le0$ and $A(b)\\gt0$ separately.",
            "$\\pi(a^\\star)=1/(1+\\sum_{b\\ne a^\\star}e^{\\theta_b-\\theta_{a^\\star}})$."
          ],
          "solution": "<p>All probabilities are positive and the optimal action is unique, so $V\\lt r(a^\\star)$ and $A(a^\\star)\\gt0$, hence $g_{a^\\star}=\\pi(a^\\star)A(a^\\star)\\gt0$. Take $b\\ne a^\\star$.</p><ul><li>If $A(b)\\le0$, then $g_b\\le0\\lt g_{a^\\star}$.</li><li>If $A(b)\\gt0$, then $A(b)\\lt A(a^\\star)$ because $r(b)\\lt r(a^\\star)$, and $\\pi(b)\\le\\pi(a^\\star)$ by assumption, so $g_b=\\pi(b)A(b)\\lt\\pi(a^\\star)A(a^\\star)=g_{a^\\star}$.</li></ul><p>After the step, $\\theta_{a^\\star}-\\theta_b$ has grown by $\\eta(g_{a^\\star}-g_b)\\gt0$ for every $b$. Since $\\pi(a^\\star)=1/(1+\\sum_{b\\ne a^\\star}e^{\\theta_b-\\theta_{a^\\star}})$, it has strictly increased. The differences $\\theta_{a^\\star}-\\theta_b$ were non-negative and are now positive, so the condition still holds and the step can be repeated. $\\blacksquare$</p><p>The uniform policy satisfies the condition, so from a uniform start $\\pi_t(a^\\star)$ increases at every step and stays above $1/K$. This is what turns the problem-dependent constant $c=\\inf_t\\pi_t(a^\\star)$ into $1/K$.</p><p>In (a) the second case fails: $\\pi(2)=0.70\\gt\\pi(1)=0.05$, and $g_2\\gt g_1$ although $A(2)\\lt A(1)$. The iteration recovers later, but slowly: with $\\eta=0.4$, $\\pi(1)$ falls to about 0.0136 (near step 540) and the value first exceeds 0.99 after about 2,350 steps; the natural gradient with the same $\\eta$ needs 121.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$A(a^\\star)\\gt0$ from uniqueness and positivity"
            },
            {
              "pts": 2,
              "item": "$g_{a^\\star}\\gt g_b$ in both cases"
            },
            {
              "pts": 1,
              "item": "Monotone $\\pi(a^\\star)$ and preserved condition"
            },
            {
              "pts": 1,
              "item": "Uniform start; which step fails in (a)"
            }
          ]
        }
      ],
      "takeaway": "With softmax gradients the most <em>probable</em> good action wins first, not the best one. A uniform start removes the problem in one state; the natural gradient removes it everywhere."
    },
    {
      "id": "rlt-pg-x3",
      "title": "Baselines: the right constant, and the price of using your own sample",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Greensmith, Bartlett & Baxter (2004) — Variance Reduction Techniques for Gradient Estimates in Reinforcement Learning (optimal baseline); AJKS Lemma 11.9",
        "url": "https://jmlr.org/papers/v5/greensmith04a.html",
        "relation": "motivated by"
      },
      "stem": "<p>One state. An action $a\\sim\\pi_\\theta$ gives a reward $R$ (possibly noisy). The gradient estimate with constant baseline $b$ is $\\widehat g_b=(R-b)\\,\\psi(a)$ with score $\\psi(a)=\\nabla\\log\\pi_\\theta(a)$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "The lesson shows that the total variance $\\mathbb E\\|\\widehat g_b-\\nabla V\\|^2$ is smallest at $b^\\star=\\mathbb E[R\\,\\|\\psi\\|^2]/\\mathbb E\\|\\psi\\|^2$. (i) Show that any other constant costs exactly $\\mathbb E\\|\\psi\\|^2\\,(b-b^\\star)^2$ of extra variance. (ii) For a softmax policy over $K$ actions, compute $\\|\\psi(a)\\|^2$ and write $b^\\star$ as a weighted mean of the mean rewards $r(a)$. (iii) For $\\pi=(0.7,\\ 0.2,\\ 0.1)$ and deterministic rewards $r=(1,\\ 0.5,\\ 0)$ evaluate $b^\\star$, $V$ and the variance for $b=0$, $b=V$ and $b=b^\\star$. When is $b^\\star=V$?",
          "hints": [
            "The mean does not depend on $b$, so the variance is a quadratic in $b$ with leading coefficient $\\mathbb E\\|\\psi\\|^2$.",
            "$\\psi(a)=e_a-\\pi$, with $e_a$ the unit vector of action $a$."
          ],
          "solution": "<p>(i) $\\mathbb E\\,\\widehat g_b=\\nabla V-b\\,\\mathbb E\\psi=\\nabla V$ for every $b$, so the total variance is $\\mathbb E[(R-b)^2\\|\\psi\\|^2]-\\|\\nabla V\\|^2$. This is a quadratic in $b$ with leading coefficient $\\mathbb E\\|\\psi\\|^2$ and minimum at $b^\\star$. A quadratic exceeds its minimum by the leading coefficient times the squared distance from the minimiser: $\\operatorname{Var}(b)=\\operatorname{Var}(b^\\star)+\\mathbb E\\|\\psi\\|^2\\,(b-b^\\star)^2$.</p><p>(ii) $\\psi(a)=e_a-\\pi$, so $\\|\\psi(a)\\|^2=(1-\\pi(a))^2+\\sum_{c\\ne a}\\pi(c)^2=1-2\\pi(a)+\\|\\pi\\|^2$. Hence</p>$$b^\\star=\\frac{\\sum_aw_a\\,r(a)}{\\sum_aw_a},\\qquad w_a=\\pi(a)\\big(1-2\\pi(a)+\\|\\pi\\|^2\\big).$$<p>Compared with $V=\\sum_a\\pi(a)r(a)$, likely actions lose weight and rare ones gain.</p><p>(iii) $\\|\\pi\\|^2=0.54$, so $\\|\\psi\\|^2=(0.14,\\ 1.14,\\ 1.34)$ and $w=(0.098,\\ 0.228,\\ 0.134)$, with sum $\\mathbb E\\|\\psi\\|^2=0.46$. Then $b^\\star=(0.098+0.114)/0.46=0.461$, while $V=0.8$. The gradient has components $\\pi(a)(r(a)-V)=(0.14,\\ -0.06,\\ -0.08)$ and squared norm $0.0296$, and $\\mathbb E[R^2\\|\\psi\\|^2]=0.098+0.057=0.155$.</p><ul><li>$b=0$: $0.155-0.0296=0.1254$.</li><li>$b=b^\\star$: $0.1254-0.46\\cdot0.461^2=0.0277$.</li><li>$b=V$: $0.0277+0.46\\cdot(0.8-0.461)^2=0.0806$, almost three times the minimum.</li></ul><p>$b^\\star=V$ exactly when $R$ and $\\|\\psi(a)\\|^2$ are uncorrelated under $\\pi$, for example when $\\|\\psi(a)\\|$ is the same for all actions (uniform policy). Here the best action is also the most likely one and has the smallest score, so the weighted mean lies far below $V$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Variance is a quadratic in $b$; extra variance $\\mathbb E\\|\\psi\\|^2(b-b^\\star)^2$"
            },
            {
              "pts": 1,
              "item": "$\\|\\psi(a)\\|^2=1-2\\pi(a)+\\|\\pi\\|^2$ and the weights $w_a$"
            },
            {
              "pts": 1,
              "item": "$b^\\star=0.461$ against $V=0.8$; variances 0.1254, 0.0806, 0.0277"
            },
            {
              "pts": 1,
              "item": "Condition: $R$ uncorrelated with $\\|\\psi\\|^2$, with an example"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Two actions with one parameter, $p=\\sigma(\\theta)$ for action 1, so $\\psi=1-p$ or $-p$. Rewards are deterministic, $r_1=1$, $r_0=0.9$, and $p=0.2$. Compute $b^\\star$ and the variance of $\\widehat g_b$ for $b=0$, $b=V$ and $b=b^\\star$.",
          "hints": [
            "Show that for $b=b^\\star$ both actions give the same estimate."
          ],
          "solution": "<p>$\\mathbb E\\psi^2=p(1-p)^2+(1-p)p^2=p(1-p)$ and $\\mathbb E[R\\psi^2]=p(1-p)[(1-p)r_1+p\\,r_0]$, so $b^\\star=(1-p)r_1+p\\,r_0=0.8+0.18=0.98$. Compare $V=p\\,r_1+(1-p)r_0=0.92$: the weights are swapped.</p><p>The gradient is $p(1-p)(r_1-r_0)=0.016$.</p><ul><li>$b=0$: estimates $0.8$ (prob. 0.2) and $-0.18$ (prob. 0.8). The variance of a two-point variable is $p(1-p)(\\text{difference})^2=0.16\\cdot0.98^2=0.1537$. The standard deviation, 0.392, is about 25 times the signal.</li><li>$b=V=0.92$: estimates $0.08\\cdot0.8=0.064$ and $(-0.02)(-0.2)=0.004$; variance $0.16\\cdot0.06^2=0.000576$, standard deviation 0.024.</li><li>$b=b^\\star=0.98$: estimates $0.02\\cdot0.8=0.016$ and $(-0.08)(-0.2)=0.016$; variance 0.</li></ul><p>Almost all of the original noise came from the common reward level, which has nothing to do with the choice between the actions.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$b^\\star=0.98$ against $V=0.92$"
            },
            {
              "pts": 1,
              "item": "Variance 0.1537 at $b=0$"
            },
            {
              "pts": 1,
              "item": "Variance 0.000576 at $b=V$"
            },
            {
              "pts": 1,
              "item": "Zero variance at $b^\\star$, with the reason"
            }
          ]
        },
        {
          "label": "c",
          "points": 5,
          "prompt": "Now draw $k\\ge2$ independent samples $(a_i,R_i)$ from the same policy. Compute the expectation of $\\frac1k\\sum_i(R_i-\\bar R)\\psi(a_i)$ with the group mean $\\bar R=\\frac1k\\sum_jR_j$, and of the leave-one-out version with $\\bar R_{-i}=\\frac1{k-1}\\sum_{j\\ne i}R_j$. Why does Lemma 11.9 cover only one of them? For the example of part (b) and $k=2$, compute the variance of the leave-one-out estimate and compare it with the average of two independent estimates that use $b=V$, and that use $b=0$.",
          "hints": [
            "$\\mathbb E[R_j\\psi(a_i)]=\\mathbb E[R_j]\\,\\mathbb E[\\psi(a_i)]=0$ for $j\\ne i$."
          ],
          "solution": "<p>For $j\\ne i$ independence gives $\\mathbb E[R_j\\psi(a_i)]=0$, and $\\mathbb E[R_i\\psi(a_i)]=\\nabla V$. Group mean: $\\mathbb E[\\bar R\\,\\psi(a_i)]=\\frac1k\\nabla V$, so</p>$$\\mathbb E\\Big[\\frac1k\\sum_i(R_i-\\bar R)\\psi(a_i)\\Big]=\\Big(1-\\frac1k\\Big)\\nabla V.$$<p>Leave-one-out: $\\bar R_{-i}$ contains only $R_j$ with $j\\ne i$, so $\\mathbb E[\\bar R_{-i}\\psi(a_i)]=0$ and the estimate is unbiased. In fact $R_i-\\bar R_{-i}=\\frac{k}{k-1}(R_i-\\bar R)$, so the two estimates differ only by the constant factor $\\frac k{k-1}$.</p><p>Lemma 11.9 requires the baseline to be independent of the trajectory it is applied to. $\\bar R_{-i}$ is, $\\bar R$ is not. Here the violation is harmless: the direction is right, and the factor can be absorbed in the step size.</p><p>Numbers for $k=2$ in the example of (b): the leave-one-out estimate is $\\tfrac12(R_1-R_2)(\\psi(a_1)-\\psi(a_2))$. It is 0 when both draws are the same action. When they differ, which has probability $2p(1-p)=0.32$, it is $\\tfrac12(r_1-r_0)\\cdot1=0.05$. The mean is $0.32\\cdot0.05=0.016$, as it must be, and the variance is $0.32\\cdot0.05^2-0.016^2=0.000544$. The average of two independent estimates has variance $0.000576/2=0.000288$ with $b=V$ and $0.1537/2=0.0768$ with $b=0$. One other sample is a noisy stand-in for $V$: its variance is about twice that with the true $V$, and still 140 times smaller than with no baseline.</p><p>The harmless factor is special to the plain mean. A flexible model fitted to the same samples shrinks the gradient by an amount that differs between states and actions; in the extreme case of the lesson, a baseline equal to the sample's own return, nothing is left.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Cross terms vanish"
            },
            {
              "pts": 1,
              "item": "Factor $1-\\frac1k$"
            },
            {
              "pts": 1,
              "item": "Leave-one-out is unbiased; exact proportionality"
            },
            {
              "pts": 1,
              "item": "Independence condition named"
            },
            {
              "pts": 1,
              "item": "$k=2$: variance 0.000544, against 0.000288 with $b=V$ and 0.0768 with $b=0$"
            }
          ]
        }
      ],
      "takeaway": "The best constant baseline is a score-weighted mean, not the value; and a baseline is free only if it does not contain the sample it corrects."
    },
    {
      "id": "rlt-pg-x4",
      "title": "Signal and noise in the policy gradient of a trading rule",
      "points": 14,
      "difficulty": 3,
      "source": {
        "label": "AJKS §11.2.2 (Monte Carlo estimation); Rao & Jelvis §14.3 (Gaussian policy score)",
        "url": "https://stanford.edu/~ashlearn/RLForFinanceBook/book.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>A price-taker holds position $a\\sim\\mathcal N(\\theta,s^2)$ for one day and earns $aR$. The return $R$ has mean $m$ and variance $v^2$ and does not depend on $a$. The objective is $V(\\theta)=\\mathbb E[aR]=\\theta m$, so the true gradient is $m$. Write $a=\\theta+s\\varepsilon$ with $\\varepsilon\\sim\\mathcal N(0,1)$ independent of $R$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Write the score-function (REINFORCE) estimate from one day, check that it is unbiased and compute its variance.",
          "hints": [
            "The score of a Gaussian mean is $(a-\\theta)/s^2=\\varepsilon/s$.",
            "$\\mathbb E\\varepsilon^2=1$, $\\mathbb E\\varepsilon^3=0$, $\\mathbb E\\varepsilon^4=3$."
          ],
          "solution": "<p>$\\widehat g=aR\\,\\varepsilon/s=\\frac{R}{s}(\\theta\\varepsilon+s\\varepsilon^2)$. Mean: $\\frac ms(0+s)=m$. Second moment, using independence:</p>$$\\mathbb E\\widehat g^2=\\frac{v^2+m^2}{s^2}\\,\\mathbb E(\\theta\\varepsilon+s\\varepsilon^2)^2=(v^2+m^2)\\Big(\\frac{\\theta^2}{s^2}+3\\Big),$$<p>since the cross term $2\\theta s\\,\\mathbb E\\varepsilon^3$ is zero. Hence $\\operatorname{Var}\\widehat g=(v^2+m^2)\\big(3+\\frac{\\theta^2}{s^2}\\big)-m^2$. It explodes as the exploration noise $s$ goes to zero.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Score and estimate"
            },
            {
              "pts": 1,
              "item": "Unbiased"
            },
            {
              "pts": 2,
              "item": "Variance $(v^2+m^2)(3+\\theta^2/s^2)-m^2$"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "(i) Show that $\\theta R$ is a valid baseline here, although it uses the realised return, and compute the new variance. (ii) Average the estimate over $\\varepsilon$ for a given $R$. Which estimator do you get, and what is its variance?",
          "hints": [
            "The baseline lemma needs independence from the <em>action</em>.",
            "Condition on $R$."
          ],
          "solution": "<p>(i) $R$ is independent of $\\varepsilon$, so $\\mathbb E[\\theta R\\,\\varepsilon/s]=\\theta m\\cdot0=0$: no bias. The estimate becomes $(aR-\\theta R)\\varepsilon/s=R\\varepsilon^2$, with variance $3(v^2+m^2)-m^2$. The term $\\theta^2/s^2$ is gone.</p><p>(ii) $\\mathbb E[\\widehat g\\mid R]=R\\,\\mathbb E\\varepsilon^2=R$. This is the pathwise gradient $\\frac{\\partial}{\\partial\\theta}(aR)=R$, with variance $v^2$. By the law of total variance everything above $v^2$ was noise that we added ourselves by randomising the position. The remaining $v^2$ comes from the market, and no estimator that uses one return per day removes it.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Unbiased because $R\\perp\\varepsilon$"
            },
            {
              "pts": 1,
              "item": "$R\\varepsilon^2$ with variance $3(v^2+m^2)-m^2$"
            },
            {
              "pts": 1,
              "item": "Conditional mean is $R$, variance $v^2$"
            },
            {
              "pts": 1,
              "item": "Own noise against market noise"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Let $v=1$, $m=0.05$ (about 0.8 annualised Sharpe), $\\theta=1$, $s=0.5$. How many days are needed for the average estimate to be two standard errors from zero, for the plain estimate, the estimate with baseline $\\theta R$, and the pathwise estimate? Express the answers in years of 252 days.",
          "hints": [
            "$n=4\\operatorname{Var}/m^2$."
          ],
          "solution": "<p>$|{\\rm mean}|/{\\rm s.e.}=m\\sqrt n/\\sqrt{\\operatorname{Var}}=2$ gives $n=4\\operatorname{Var}/m^2=1600\\operatorname{Var}$.</p><ul><li>Pathwise: $\\operatorname{Var}=1$, $n=1600$ days, 6.3 years.</li><li>Baseline $\\theta R$: $\\operatorname{Var}=3(1.0025)-0.0025=3.005$, $n=4808$, 19.1 years.</li><li>Plain: $\\operatorname{Var}=7(1.0025)-0.0025=7.015$, $n=11{,}224$, 44.5 years.</li></ul><p>And this is only for the <em>sign</em> of one gradient component at one parameter value, with a constant Sharpe ratio.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$n=4\\operatorname{Var}/m^2$"
            },
            {
              "pts": 1,
              "item": "Pathwise: 1600 days, 6.3 years"
            },
            {
              "pts": 1,
              "item": "Baseline: 4808 days, 19.1 years"
            },
            {
              "pts": 1,
              "item": "Plain: 11,224 days, 44.5 years"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "When is the score-function estimator nevertheless the right tool in trading? What does redrawing $\\varepsilon$ many times on the same return history achieve, and what does it not?",
          "hints": [
            "What does the pathwise derivative need to know?"
          ],
          "solution": "<p>The pathwise derivative needs the reward as a known, differentiable function of the action. This fails when the action changes the environment in an unknown way or the action is discrete: market impact, fill probability, queue position. Then the score function is the price of not knowing the response.</p><p>Redrawing $\\varepsilon$ on the same history averages out the self-made noise and moves the plain estimate towards the pathwise one. It does not create new returns: the variance $v^2/n$ from the market path stays, and with it the 6.3 years.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Unknown response to the action: impact, fills, discrete choices"
            },
            {
              "pts": 1,
              "item": "Removes exploration noise only, not market noise"
            }
          ]
        }
      ],
      "takeaway": "In a price-taking problem the score-function gradient adds noise that you created yourself. Even without it, the sign of a gradient at a Sharpe ratio of 0.8 needs years of data."
    },
    {
      "id": "rlt-pg-x5",
      "title": "Why the start distribution must explore",
      "points": 15,
      "difficulty": 3,
      "source": {
        "label": "AJKS §12.1–12.3 (vanishing gradients, role of μ, mismatch coefficient)",
        "url": "https://rltheorybook.github.io/rltheorybook_AJKS_V3.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>In state $s_1$ the agent can <em>stop</em> (reward $c$, episode over) or <em>go</em> (reward 0, next state $s_2$). In $s_2$ the good action pays 1 and the bad action pays 0, then the episode is over. Discount $\\gamma$, with $0\\lt c\\lt\\gamma$. Each state has one logit: $p=\\sigma(x)$ is the probability of <em>go</em> in $s_1$, $q=\\sigma(y)$ the probability of the good action in $s_2$. Run the exact gradient flow on $V(\\mu)=\\mu_1V(s_1)+\\mu_2V(s_2)$ with $\\mu_1+\\mu_2=1$.</p><p>Numbers: $\\gamma=0.9$, $c=0.45$, $p(0)=0.1$, $q(0)=0.02$. A policy that is bad at the second step makes the first step look bad too.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Write $V(\\mu)$, find the optimal policy, and derive the equations for $\\dot x$ and $\\dot y$. In which direction does $p$ move at the start?",
          "hints": [
            "$V(s_1)=(1-p)c+p\\gamma q$ and $V(s_2)=q$."
          ],
          "solution": "<p>$V(\\mu)=\\mu_1\\big[(1-p)c+\\gamma pq\\big]+\\mu_2q$. The optimum is $q=1$ and then $p=1$, because $\\gamma\\gt c$ (for $\\mu_1=0$ any $p$ is optimal for $V(\\mu)$, but only $p=1$ is optimal from $s_1$). With $dp/dx=p(1-p)$ and $dq/dy=q(1-q)$:</p>$$\\dot x=\\mu_1\\,p(1-p)(\\gamma q-c),\\qquad\\dot y=(\\mu_2+\\mu_1\\gamma p)\\,q(1-q).$$<p>At the start $\\gamma q-c=0.018-0.45\\lt0$: the probability of going to $s_2$ falls. It falls until $q$ exceeds $c/\\gamma=0.5$. But if $\\mu_2=0$, $q$ learns at a speed proportional to $p$, that is, to how often $s_2$ is visited.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$V(\\mu)$ and the optimum"
            },
            {
              "pts": 1,
              "item": "$\\dot x$"
            },
            {
              "pts": 1,
              "item": "$\\dot y$ with the visitation factor $\\mu_2+\\mu_1\\gamma p$"
            },
            {
              "pts": 1,
              "item": "$p$ falls while $q\\lt c/\\gamma$"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Let $\\mu=(1,0)$. Prove that as long as $q\\le c/(2\\gamma)$, $p(t)\\le\\dfrac1{1/p(0)+kt}$ with $k=\\frac c2(1-p(0))^2$, and deduce the lower bound $$t\\ \\ge\\ \\frac1{k\\,p(0)}\\left[\\exp\\!\\Big(\\frac k\\gamma\\Big(\\frac1{q(0)}-\\frac{2\\gamma}c\\Big)\\Big)-1\\right]$$ for the time at which $q$ first reaches $c/(2\\gamma)$. Evaluate it.",
          "hints": [
            "Use $\\dot p=p(1-p)\\dot x$ and look at $\\frac d{dt}\\frac1p$.",
            "Then bound $-\\frac d{dt}\\frac1q$ from above by $\\gamma p$."
          ],
          "solution": "<p>While $q\\le c/(2\\gamma)$ we have $\\gamma q-c\\le-\\frac c2$, so $p$ decreases and $1-p\\ge1-p(0)$. Then</p>$$\\frac d{dt}\\frac1p=-\\frac{\\dot p}{p^2}=(1-p)^2(c-\\gamma q)\\ge\\frac c2(1-p(0))^2=k,$$<p>so $1/p(t)\\ge1/p(0)+kt$, the first claim. For $q$: $\\dot q=q(1-q)\\dot y=\\gamma p\\,q^2(1-q)^2\\le\\gamma p\\,q^2$, hence $-\\frac d{dt}\\frac1q\\le\\gamma p(t)$ and</p>$$\\frac1{q(0)}-\\frac1{q(t)}\\le\\gamma\\int_0^t\\frac{du}{1/p(0)+ku}=\\frac\\gamma k\\log\\big(1+k\\,p(0)\\,t\\big).$$<p>At the hitting time $1/q(t)=2\\gamma/c$; solving for $t$ gives the bound. $\\blacksquare$</p><p>Numbers: $k=0.225\\cdot0.81=0.18225$; exponent $\\frac{0.18225}{0.9}(50-4)=9.315$; $e^{9.315}\\approx11{,}103$; divided by $k\\,p(0)=0.018225$: $t\\ge6.1\\times10^5$. This is a lower bound with crude constants; integrating the equations numerically gives about $2.4\\times10^{11}$. The time is exponential in $1/q(0)$, with exact gradients.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Differential inequality for $1/p$ and the bound"
            },
            {
              "pts": 1,
              "item": "Inequality for $1/q$"
            },
            {
              "pts": 1,
              "item": "Integration and the lower bound"
            },
            {
              "pts": 1,
              "item": "Value $6.1\\times10^5$, exponential in $1/q(0)$"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Now let $\\mu=(\\tfrac12,\\tfrac12)$. Prove that $q$ reaches $\\tfrac14$ before time $\\frac{1}{\\mu_2}\\big(G(\\tfrac14)-G(q(0))\\big)$ with $G(q)=\\frac1{1-q}-\\frac1q+2\\log\\frac q{1-q}$. Evaluate it and compare with (b).",
          "hints": [
            "$\\dot y\\ge\\mu_2q(1-q)$. The antiderivative of $\\frac1{q^2(1-q)^2}$ is $G$."
          ],
          "solution": "<p>Since $\\mu_1\\gamma p\\ge0$, $\\dot y\\ge\\mu_2q(1-q)$ and $\\dot q=q(1-q)\\dot y\\ge\\mu_2q^2(1-q)^2$. As $G'(q)=\\frac1{q^2(1-q)^2}$, $\\frac d{dt}G(q)\\ge\\mu_2$, so $G(q(t))\\ge G(q(0))+\\mu_2t$ and $q$ reaches $\\frac14$ by the stated time.</p><p>$G(\\frac14)=1.3333-4-2.1972=-4.864$ and $G(0.02)=1.0204-50-7.7836=-56.763$. The bound is $51.90/0.5=103.8$ (the numerical solution gives 98.7). The dependence on the bad start is now $1/(\\mu_2q(0))$, polynomial, and it does not depend on $p$ at all. Note that $\\frac14=c/(2\\gamma)$, so this is the same target as in (b): about $10^2$ against at least $6\\times10^5$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\dot y\\ge\\mu_2q(1-q)$"
            },
            {
              "pts": 1,
              "item": "$\\frac d{dt}G(q)\\ge\\mu_2$ and the bound"
            },
            {
              "pts": 1,
              "item": "Value 103.8"
            },
            {
              "pts": 1,
              "item": "Comparison: polynomial against exponential in $1/q(0)$"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Compute the mismatch coefficient $\\max_s d^{\\pi^\\star}_\\rho(s)/\\mu(s)$ over $s\\in\\{s_1,s_2\\}$ for $\\rho=\\delta_{s_1}$ and both choices of $\\mu$. What does this suggest for training a policy on historical market episodes?",
          "hints": [
            "$d^{\\pi^\\star}_\\rho(s_1)=1-\\gamma$ and $d^{\\pi^\\star}_\\rho(s_2)=\\gamma(1-\\gamma)$; the rest is the terminal state, where all advantages are zero."
          ],
          "solution": "<p>The optimal policy goes and then acts well, so $d^{\\pi^\\star}_\\rho(s_1)=0.1$ and $d^{\\pi^\\star}_\\rho(s_2)=0.09$. With $\\mu=(1,0)$ the ratio at $s_2$ is infinite, and bounds of the type of Theorem 12.4 say nothing. With $\\mu=(\\frac12,\\frac12)$ the coefficient is $\\max(0.2,\\,0.18)=0.2$.</p><p>Suggestion: begin training episodes in the states that a better policy would visit (large positions to unwind, stressed markets, wide spreads), not only in the states that the current policy reaches from the open. Optimise under $\\mu$, evaluate under $\\rho$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Infinite against 0.2"
            },
            {
              "pts": 1,
              "item": "Restart in states the better policy would reach; $\\mu$ for training, $\\rho$ for evaluation"
            }
          ]
        }
      ],
      "takeaway": "On-policy learning in two steps can lock itself out: a poor second step makes the first step unattractive, which starves the second step of data. A start distribution that covers the second state changes the waiting time from exponential to polynomial."
    },
    {
      "id": "rlt-pg-x6",
      "title": "Log barrier against entropy: bias and the smallest probability",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "AJKS §12.3 and its remark “Entropy vs. log barrier regularization”",
        "url": "https://rltheorybook.github.io/rltheorybook_AJKS_V3.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>One state, $K=|\\mathcal A|$ actions, rewards $r(a)\\in[0,1]$, softmax policy. Compare the maximiser of the log barrier objective $L_\\lambda=\\langle\\pi,r\\rangle+\\frac\\lambda K\\sum_a\\log\\pi(a)$ with that of the entropy objective $J_\\tau=\\langle\\pi,r\\rangle+\\tau H(\\pi)$, $H(\\pi)=-\\sum_a\\pi(a)\\log\\pi(a)$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that at a stationary point of $L_\\lambda$ every action satisfies $\\pi(a)A(a)=\\lambda\\big(\\pi(a)-\\tfrac1K\\big)$, and that the suboptimality is <em>exactly</em> $$V^\\star-V=\\lambda\\Big(1-\\frac1{K\\,\\pi(a^\\star)}\\Big).$$ Compare with the general bound of Theorem 12.4.",
          "hints": [
            "$\\frac{\\partial}{\\partial\\theta_a}\\sum_b\\log\\pi(b)=1-K\\pi(a)$.",
            "$A(a^\\star)=r(a^\\star)-V=V^\\star-V$."
          ],
          "solution": "<p>$\\frac{\\partial}{\\partial\\theta_a}\\langle\\pi,r\\rangle=\\pi(a)A(a)$ and $\\frac{\\partial}{\\partial\\theta_a}\\frac\\lambda K\\sum_b\\log\\pi(b)=\\frac\\lambda K\\sum_b(\\mathbf 1[a=b]-\\pi(a))=\\frac\\lambda K(1-K\\pi(a))$. Setting the sum to zero gives $\\pi(a)A(a)=\\lambda(\\pi(a)-\\frac1K)$.</p><p>For $a=a^\\star$, $A(a^\\star)=r(a^\\star)-V=V^\\star-V$. Divide by $\\pi(a^\\star)$: $V^\\star-V=\\lambda\\big(1-\\frac1{K\\pi(a^\\star)}\\big)\\le\\lambda\\big(1-\\frac1K\\big)$, using $\\pi(a^\\star)\\le1$.</p><p>Theorem 12.4 with one state, $\\gamma=0$ and mismatch 1 gives $2\\lambda$, and it holds for approximate stationary points too. At an exact one the loss is at most half of that.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Gradient of the barrier"
            },
            {
              "pts": 1,
              "item": "Stationarity condition"
            },
            {
              "pts": 1,
              "item": "Identity from $a=a^\\star$"
            },
            {
              "pts": 1,
              "item": "Comparison with $2\\lambda$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Show that at this point $\\pi(a)=\\dfrac{\\lambda}{K(\\lambda-A(a))}$ and hence $\\pi(a)\\ge\\dfrac{\\lambda}{K(1+\\lambda)}$ for every action.",
          "hints": [
            "Solve the stationarity condition for $\\pi(a)$ and check the sign of $\\lambda-A(a)$."
          ],
          "solution": "<p>Rearranging, $\\pi(a)(\\lambda-A(a))=\\frac\\lambda K\\gt0$. As $\\pi(a)\\gt0$, $\\lambda-A(a)\\gt0$, and $\\pi(a)=\\frac{\\lambda}{K(\\lambda-A(a))}$. Rewards lie in $[0,1]$, so $A(a)\\ge-1$ and $\\pi(a)\\ge\\frac\\lambda{K(1+\\lambda)}$. (Check with $r=(1,0.7,0.2,0)$, $\\lambda=0.1$: the smallest probability is 0.0243 and the bound is 0.0227.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Formula for $\\pi(a)$"
            },
            {
              "pts": 1,
              "item": "$\\lambda-A(a)\\gt0$"
            },
            {
              "pts": 1,
              "item": "Lower bound from $A(a)\\ge-1$"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "The maximiser of $J_\\tau$ is $\\pi(a)\\propto e^{r(a)/\\tau}$. For two actions with gap $\\Delta$, give its suboptimality and compare both regularisers at $\\lambda=\\tau=0.05$ for $\\Delta=0.1$ and $\\Delta=1$: suboptimality and probability of the worse action.",
          "hints": [
            "For the barrier with $K=2$ solve $p(1-p)\\Delta=\\lambda(p-\\tfrac12)$."
          ],
          "solution": "<p>Entropy: $\\pi(\\text{worse})=\\frac1{1+e^{\\Delta/\\tau}}$, suboptimality $\\frac{\\Delta}{1+e^{\\Delta/\\tau}}$.</p><p>Barrier, $\\Delta=0.1$: $0.1p(1-p)=0.05(p-0.5)$, i.e. $p^2-\\frac12p-\\frac14=0$, $p=\\frac{1+\\sqrt5}4=0.8090$. Barrier, $\\Delta=1$: $p(1-p)=0.05p-0.025$, i.e. $p^2-0.95p-0.025=0$, $p=0.9756$.</p><table><thead><tr><th>gap</th><th>regulariser</th><th>prob. of worse action</th><th>suboptimality</th></tr></thead><tbody><tr><td>0.1</td><td>barrier</td><td>0.1910</td><td>0.0191</td></tr><tr><td>0.1</td><td>entropy</td><td>0.1192</td><td>0.0119</td></tr><tr><td>1</td><td>barrier</td><td>0.0244</td><td>0.0244</td></tr><tr><td>1</td><td>entropy</td><td>$2.1\\times10^{-9}$</td><td>$2.1\\times10^{-9}$</td></tr></tbody></table><p>The identity of part (a) agrees: $0.05(1-\\frac1{2\\cdot0.8090})=0.0191$ and $0.05(1-\\frac1{2\\cdot0.9756})=0.0244$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Entropy formula"
            },
            {
              "pts": 1,
              "item": "Barrier: $p=0.8090$ and $0.9756$"
            },
            {
              "pts": 1,
              "item": "Entropy numbers"
            },
            {
              "pts": 1,
              "item": "Suboptimalities compared (and consistent with (a))"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Entropy has the smaller bias in both rows. Why does the clean polynomial rate of §12.3 nevertheless use the barrier?",
          "hints": [
            "What does a softmax gradient coordinate look like at an action with probability $10^{-9}$?"
          ],
          "solution": "<p>The rate does not depend on the bias alone but on whether a small gradient implies a small loss. Each gradient coordinate carries the factor $\\pi(a)$. The barrier keeps $\\pi(a)$ of order $\\lambda/K$ at stationary points, and the proof of Theorem 12.4 uses such a floor (at least $\\frac1{2K}$ for actions with non-negative advantage), so constants are polynomial in $1/\\lambda$ and $K$. With entropy the floor is of order $e^{-1/\\tau}$, so the constant in a gradient domination inequality can be exponentially small in $1/\\tau$.</p><p>In short: entropy is the better <em>objective</em> to have solved, the barrier the easier one to guarantee that you have solved.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Gradient coordinates scale with $\\pi(a)$; floor polynomial against exponential"
            },
            {
              "pts": 1,
              "item": "Separates bias of the solution from the guarantee of reaching it"
            }
          ]
        }
      ],
      "takeaway": "At a stationary point the log barrier costs exactly $\\lambda(1-1/(K\\pi(a^\\star)))$ and keeps every probability of order $\\lambda/K$. Entropy costs less but lets probabilities become exponentially small."
    },
    {
      "id": "rlt-pg-x7",
      "title": "Natural gradient: invariance, four steps by hand, and how tight the rate is",
      "points": 14,
      "difficulty": 2,
      "source": {
        "label": "Kakade (2001) — A Natural Policy Gradient; AJKS Lemma 12.6 and Theorem 12.7",
        "url": "https://papers.nips.cc/paper/2001/hash/4b86abe48d358ecf194c56c69108433e-Abstract.html",
        "relation": "motivated by"
      },
      "stem": "<p>One state, $\\gamma=0$, two actions with gap $\\Delta=r_1-r_2\\gt0$. $p$ is the probability of action 1 and $x=\\log\\frac p{1-p}$ its log-odds.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Parametrise with one number $\\varphi$ and a scale $c\\gt0$: $p=\\sigma(c\\varphi)$. Compute one infinitesimal step of the plain gradient and of the natural gradient, both expressed as the change of $x$. For $p=0.2$, $\\Delta=0.5$ evaluate the speeds for $c=1$ and $c=3$.",
          "hints": [
            "$\\frac{d}{d\\varphi}\\log\\pi=c(1-p)$ or $-cp$."
          ],
          "solution": "<p>$V'(\\varphi)=c\\,p(1-p)\\Delta$. Scores are $c(1-p)$ and $-cp$, so the Fisher information is $F=p\\,c^2(1-p)^2+(1-p)c^2p^2=c^2p(1-p)$.</p><p>Plain: $\\dot\\varphi=c\\,p(1-p)\\Delta$, so $\\dot x=c\\dot\\varphi=c^2p(1-p)\\Delta$. Natural: $\\dot\\varphi=F^{-1}V'=\\Delta/c$, so $\\dot x=\\Delta$.</p><p>Numbers: plain $0.16\\cdot0.5\\,c^2=0.08$ for $c=1$ and $0.72$ for $c=3$; natural $0.5$ in both cases. The plain gradient depends on the units of the parameter, the natural gradient does not.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$V'$ and $F=c^2p(1-p)$"
            },
            {
              "pts": 1,
              "item": "Plain: $\\dot x=c^2p(1-p)\\Delta$"
            },
            {
              "pts": 1,
              "item": "Natural: $\\dot x=\\Delta$"
            },
            {
              "pts": 1,
              "item": "Numbers 0.08, 0.72, 0.5"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Generalise: let $\\theta=h(\\varphi)$ with an invertible Jacobian $J$, and let $F_\\theta$ be invertible. Show that the natural gradient steps in $\\varphi$ and in $\\theta$ move the policy in the same way to first order. Why only to first order?",
          "hints": [
            "$\\nabla_\\varphi V=J^\\top\\nabla_\\theta V$. How does the score transform?"
          ],
          "solution": "<p>By the chain rule $\\nabla_\\varphi V=J^\\top\\nabla_\\theta V$ and $\\nabla_\\varphi\\log\\pi=J^\\top\\nabla_\\theta\\log\\pi$, so $F_\\varphi=J^\\top F_\\theta J$. Then</p>$$\\delta\\varphi=\\eta F_\\varphi^{-1}\\nabla_\\varphi V=\\eta J^{-1}F_\\theta^{-1}J^{-\\top}J^\\top\\nabla_\\theta V=\\eta J^{-1}F_\\theta^{-1}\\nabla_\\theta V,$$<p>and the induced change of $\\theta$ is $J\\,\\delta\\varphi+O(\\eta^2)=\\eta F_\\theta^{-1}\\nabla_\\theta V+O(\\eta^2)$: the natural gradient step in $\\theta$. For a finite step the curvature of $h$ matters, so exact invariance holds for the flow (or for linear $h$, as in part (a)), not for large steps.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$F_\\varphi=J^\\top F_\\theta J$"
            },
            {
              "pts": 1,
              "item": "Cancellation"
            },
            {
              "pts": 1,
              "item": "$O(\\eta^2)$ from the curvature of $h$"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Start at $p=\\tfrac12$ and take $T$ NPG steps $\\pi_{t+1}(a)\\propto\\pi_t(a)e^{\\eta A_t(a)}$. Find $p_T$ and the suboptimality in closed form. Evaluate for $\\eta=1$, $\\Delta=0.5$, $T=4$ and compare with Theorem 12.7. Then show that for fixed $\\eta T$ the worst gap $\\Delta$ gives a suboptimality of about $\\dfrac{0.278}{\\eta T}$. (Ignore the constraint $\\Delta\\le1$.)",
          "hints": [
            "What does one step do to the log-odds?",
            "Maximise $u/(1+e^u)$ over $u=\\eta T\\Delta$."
          ],
          "solution": "<p>One step adds $\\eta(A_t(1)-A_t(2))=\\eta\\Delta$ to the log-odds. So $x_T=\\eta\\Delta T$, $p_T=\\frac1{1+e^{-\\eta\\Delta T}}$ and $V^\\star-V_T=\\Delta(1-p_T)=\\dfrac\\Delta{1+e^{\\eta\\Delta T}}$.</p><p>Numbers: $x_4=2$, $p_4=0.8808$, suboptimality $0.5\\cdot0.1192=0.0596$. Theorem 12.7 gives $\\frac{\\log2}{4}+\\frac14=0.4233$.</p><p>With $u=\\eta T\\Delta$ the suboptimality is $\\frac1{\\eta T}\\cdot\\frac u{1+e^u}$. The derivative vanishes when $1+e^u=ue^u$, i.e. $u\\approx1.2785$, where the value is $0.2785$. So for each fixed gap convergence is exponential in $T$, but over all gaps the worst case at horizon $T$ is still of order $\\frac1{\\eta T}$ (attained at $\\Delta\\approx1.28/(\\eta T)$): the first term of the theorem has the right order when no gap is assumed.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Log-odds grow by $\\eta\\Delta$; closed form"
            },
            {
              "pts": 1,
              "item": "0.0596 against 0.4233"
            },
            {
              "pts": 1,
              "item": "Maximisation: $u\\approx1.2785$, value 0.2785"
            },
            {
              "pts": 1,
              "item": "Exponential for a fixed gap, $1/(\\eta T)$ uniformly over gaps"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "By this formula a huge $\\eta$ solves the problem in one step. Suppose instead that the gap is estimated, $\\widehat\\Delta\\sim\\mathcal N(\\Delta,\\varsigma^2)$ with $\\Delta/\\varsigma=0.5$. What happens for $\\eta\\to\\infty$ and for small $\\eta$ with a fresh estimate at each step? Which assumption of Theorem 12.7 failed?",
          "hints": [
            "$\\Phi(-0.5)=0.3085$."
          ],
          "solution": "<p>For $\\eta\\to\\infty$ one step moves the policy to the action with the larger estimate: the wrong one with probability $\\Phi(-0.5)=30.9\\%$. The policy is then deterministic. (On-policy data would no longer even contain the other action, so the error may never be corrected.)</p><p>With small $\\eta$ and independent estimates the log-odds after $T$ steps are $\\mathcal N(\\eta\\Delta T,\\ \\eta^2\\varsigma^2T)$, so the probability of leaning the wrong way is $\\Phi(-0.5\\sqrt T)$: $15.9\\%$ after 4 steps and $2.3\\%$ after 16. A small step averages the evidence before it commits.</p><p>The failed assumption is <em>exact advantages</em>. The theorem is about optimisation error only, which is why it can allow any $\\eta\\gt0$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "30.9% wrong and deterministic"
            },
            {
              "pts": 1,
              "item": "$\\Phi(-0.5\\sqrt T)$ for small steps"
            },
            {
              "pts": 1,
              "item": "Exact advantages named"
            }
          ]
        }
      ],
      "takeaway": "The natural gradient measures steps by how much the policy changes, so it does not care about parametrisation and adds $\\eta\\Delta$ to the log-odds each step. The speed is safe only as far as the advantages are known."
    }
  ]
}
);
