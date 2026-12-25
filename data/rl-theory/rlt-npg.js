LAB.module("rl-theory", {
  "id": "rlt-npg",
  "order": 4,
  "title": "From NPG to TRPO and PPO",
  "summary": "AJKS chapters 13–14 with the TRPO, PPO and GAE papers: natural policy gradient as a regression on the policy's own scores, a regret bound that separates estimation from approximation error, conservative policy iteration, and the step from its guarantee to the algorithms people run. The equity-QR thread: a policy change is judged on the old policy's states, so every method here limits how far one batch of data may move the book.",
  "sources": [
    {
      "label": "Agarwal, Jiang, Kakade & Sun (draft of 31 January 2022) — Reinforcement Learning: Theory and Algorithms, ch. 13–14",
      "url": "https://rltheorybook.github.io/rltheorybook_AJKS_V3.pdf"
    },
    {
      "label": "Agarwal, Brantley, Jiang, Kakade & Sun (draft of 27 June 2026) — Reinforcement Learning: Theory and Algorithms, ch. 11–12",
      "url": "https://rltheorybook.github.io/rltheorybook_ABJKS.pdf"
    },
    {
      "label": "Kakade & Langford (2002) — Approximately optimal approximate reinforcement learning",
      "url": "https://mlanthology.org/icml/2002/kakade2002icml-approximately/"
    },
    {
      "label": "Schulman, Levine, Moritz, Jordan & Abbeel (2015) — Trust region policy optimization",
      "url": "https://arxiv.org/abs/1502.05477"
    },
    {
      "label": "Schulman, Moritz, Levine, Jordan & Abbeel (2016) — High-dimensional continuous control using generalized advantage estimation",
      "url": "https://arxiv.org/abs/1506.02438"
    },
    {
      "label": "Schulman, Wolski, Dhariwal, Radford & Klimov (2017) — Proximal policy optimization algorithms",
      "url": "https://arxiv.org/abs/1707.06347"
    },
    {
      "label": "Stanford CS234 (Winter 2026), lectures 6–7: advanced policy gradients, PPO, GAE, monotonic improvement",
      "url": "https://web.stanford.edu/class/cs234/modules.html"
    },
    {
      "label": "Rao & Jelvis — Foundations of Reinforcement Learning with Applications in Finance (Stanford CME 241), §14.7–14.8",
      "url": "https://stanford.edu/~ashlearn/RLForFinanceBook/book.pdf"
    }
  ],
  "lessons": [
    {
      "id": "rlt-npg-1",
      "title": "Compatible function approximation and policy classes",
      "minutes": 70,
      "links": [
        {
          "label": "AJKS §13.1–13.2 (2022 draft)",
          "url": "https://rltheorybook.github.io/rltheorybook_AJKS_V3.pdf"
        },
        {
          "label": "The same material in the 2026 draft, §11.1–11.2",
          "url": "https://rltheorybook.github.io/rltheorybook_ABJKS.pdf"
        },
        {
          "label": "CME 241 book §14.7 and §14.8.1 (compatible function approximation, natural policy gradient)",
          "url": "https://stanford.edu/~ashlearn/RLForFinanceBook/book.pdf"
        },
        {
          "label": "Sutton, McAllester, Singh & Mansour (1999) — Policy gradient methods for reinforcement learning with function approximation",
          "url": "https://papers.nips.cc/paper/1999/hash/464d828b85b0bed98e80ade0a5c43b0f-Abstract.html"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The features of the regression are the scores $\\nabla_\\theta\\log\\pi_\\theta(a\\mid s)$. You do not choose them: the policy class does.</li><li>Lemma 13.2 in the 2022 draft speaks of \"a minimiser\". If the Fisher matrix is singular, only the minimiser of smallest norm equals $(1-\\gamma)F^\\dagger\\nabla V$. See why the other minimisers still give the same policy change.</li><li>Zero compatible error does <em>not</em> make NPG and Q-NPG the same algorithm. Find the condition that does, and what a state-dependent intercept has to do with it.</li></ul><h3>Predict before you read</h3><ol><li>A policy class has one parameter and two states whose advantages call for opposite moves. What does the gradient look like when the two cancel?</li><li>A critic is wrong by an amount that depends on the state only. Is the gradient biased? And if it is wrong by an amount that depends on the action?</li><li>For which policy class is the multiplicative update $\\pi\\,e^{\\eta w\\cdot\\phi}/Z$ exact, and for which is it only first order?</li></ol><h3>Leave with</h3><p>The natural gradient is a least-squares fit of the advantage on the directions in which the policy can move. The part that does not fit is opportunity the class cannot express.</p><h3>Equity-QR angle</h3><p>Read it as a cross-sectional regression with date effects: states are dates, actions are assets, scores are the exposures you are allowed to change. A gradient near zero can mean \"nothing to gain\" or \"your one knob is asked to turn both ways\". Look at average advantages by regime to tell the two apart.</p>"
    },
    {
      "id": "rlt-npg-2",
      "title": "The NPG regret lemma and Q-NPG",
      "minutes": 90,
      "links": [
        {
          "label": "AJKS §13.3–13.5 (2022 draft; §13.5 is empty there)",
          "url": "https://rltheorybook.github.io/rltheorybook_AJKS_V3.pdf"
        },
        {
          "label": "2026 draft, §11.3–11.4",
          "url": "https://rltheorybook.github.io/rltheorybook_ABJKS.pdf"
        },
        {
          "label": "Agarwal, Kakade, Lee & Mahajan (2021) — On the theory of policy gradient methods: optimality, approximation, and distribution shift",
          "url": "https://jmlr.org/papers/v22/19-736.html"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The value is not concave in $\\theta$, yet the proof looks like online convex optimisation. The performance difference lemma does the work of concavity.</li><li>$\\text{err}_t$ is a signed average over the <em>comparator's</em> states and actions. It is not a mean squared error, and it can be negative.</li><li>Two errors, two amplifiers: estimation error is multiplied by the relative condition number $\\kappa$, approximation error by a density ratio. Find the line where they part ways.</li></ul><h3>Predict before you read</h3><ol><li>You run ten times as many iterations. Which terms of Theorem 13.6 shrink?</li><li>Why can a coefficient error be carried to unseen states safely, and a model error not?</li><li>The lemma bounds the best iterate. What could the last iterate do?</li></ol><h3>Leave with</h3><p>Any sequence of update directions competes with any fixed policy, up to a $1/\\sqrt T$ term and the average error with which it predicts the advantages of that policy's actions.</p><h3>Equity-QR angle</h3><p>When a trained policy disappoints, ask three separate questions: did it stop too early, was the value regression noisy, or can the features not represent value <em>where a better policy would trade</em>? The third looks exactly like convergence: flat loss and a good fit on your own book.</p>"
    },
    {
      "id": "rlt-npg-3",
      "title": "Conservative policy iteration",
      "minutes": 70,
      "links": [
        {
          "label": "AJKS §14.1 (2022 draft)",
          "url": "https://rltheorybook.github.io/rltheorybook_AJKS_V3.pdf"
        },
        {
          "label": "2026 draft, §12.1 (Theorem 12.3 has the corrected iteration count)",
          "url": "https://rltheorybook.github.io/rltheorybook_ABJKS.pdf"
        },
        {
          "label": "Kakade & Langford (2002)",
          "url": "https://mlanthology.org/icml/2002/kakade2002icml-approximately/"
        },
        {
          "label": "CS234 lecture 6, slides 33–38 (from the performance identity to a surrogate)",
          "url": "https://web.stanford.edu/class/cs234/slides/lecture6post.pdf"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The gain of a mixture step is linear in $\\alpha$, the error quadratic. Locate the two factors $\\alpha$ in the error: one from the actions, one from the states.</li><li>Theorem 14.3: the 2022 draft prints $8\\gamma/\\varepsilon^2$ steps. Its own proof gives $8\\gamma/(\\varepsilon^2(1-\\gamma)^2)$, and the 2026 draft states that.</li><li>Local optimality is measured on the states that the current policy visits. The global theorem needs the restart distribution to cover the states of an <em>optimal</em> policy.</li></ul><h3>Predict before you read</h3><ol><li>Policy iteration with exact values improves in every state. Why can the same greedy step fail once the policy class is restricted?</li><li>With $\\gamma=0.99$ and an average advantage of $0.1$, guess the order of magnitude of the step that the theorem allows.</li><li>Is \"play the new policy with probability $\\alpha$ at each step\" the same as \"give a share $\\alpha$ of capital to the new policy\"?</li></ol><h3>Leave with</h3><p>If two policies are close in every state, the states they visit are close too. So an advantage measured on old states is still valid for a small step, and only for a small step.</p><h3>Equity-QR angle</h3><p>Blending 10% of a new rule into every decision is a CPI step. Running the new rule in a separate sleeve is a different experiment: the sleeve lives in its own states and tests the new rule directly.</p>"
    },
    {
      "id": "rlt-npg-4",
      "title": "TRPO, PPO and generalised advantage estimation",
      "minutes": 120,
      "links": [
        {
          "label": "AJKS §14.2 (2022 draft)",
          "url": "https://rltheorybook.github.io/rltheorybook_AJKS_V3.pdf"
        },
        {
          "label": "2026 draft, §12.2, including the new §12.2.2 on the limits of average trust regions",
          "url": "https://rltheorybook.github.io/rltheorybook_ABJKS.pdf"
        },
        {
          "label": "TRPO: §2–6 and Appendices A and C",
          "url": "https://arxiv.org/abs/1502.05477"
        },
        {
          "label": "GAE: §2–4",
          "url": "https://arxiv.org/abs/1506.02438"
        },
        {
          "label": "PPO: §2–6.1",
          "url": "https://arxiv.org/abs/1707.06347"
        },
        {
          "label": "CS234 lecture 6, slides 33–48 (performance bounds, PPO)",
          "url": "https://web.stanford.edu/class/cs234/slides/lecture6post.pdf"
        },
        {
          "label": "CS234 lecture 7, slides 8–23 (PPO, GAE, monotonic improvement)",
          "url": "https://web.stanford.edu/class/cs234/slides/lecture7post.pdf"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>Each replacement that turns the theorem into a program: penalty by constraint, maximum KL by average KL, exact advantages by estimates. Note what is lost at each one.</li><li>The clipped objective is a lower bound of the <em>surrogate</em>, not of the true improvement. And a sample whose ratio has moved the wrong way keeps its gradient, although both drafts of the book say that every ratio outside the interval has gradient zero.</li><li>In GAE only errors of $V$ that depend on the <em>action</em> through the next states bias the gradient. The exact formula in the lesson shows how $\\lambda$ weights them.</li></ul><h3>Predict before you read</h3><ol><li>Can a policy change have an arbitrarily small average KL, a positive surrogate and a negative true gain?</li><li>After one large optimiser step all ratios are outside the clip range. What does the clipped objective do in the next step?</li><li>A value function is off by the same constant everywhere. Which $\\lambda$ do you need?</li></ol><h3>Leave with</h3><p>TRPO is a natural gradient step whose length is set by a KL budget. PPO replaces the budget by a gradient that switches off. Neither, as run, has the monotone improvement guarantee that motivated it.</p><h3>Equity-QR angle</h3><p>A KL budget for a Gaussian position rule is a limit on the RMS change of the target position, in units of the exploration noise. It limits how much the <em>rule</em> changes per update. It does not limit the turnover that the rule produces. Keep a separate cost term for that.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Compatible regression",
      "formula": "w^\\star\\in\\arg\\min_w\\mathbb E_{s\\sim d^{\\pi_\\theta}_\\rho,a\\sim\\pi_\\theta}\\big[(A^{\\pi_\\theta}(s,a)-w\\cdot\\nabla\\log\\pi_\\theta(a\\mid s))^2\\big]",
      "note": "Replacing A by its fitted value leaves the policy gradient unchanged (Lemma 13.1)."
    },
    {
      "term": "NPG direction",
      "formula": "F_\\rho(\\theta)^\\dagger\\nabla V^{\\pi_\\theta}(\\rho)=\\frac1{1-\\gamma}w^\\star_{\\min}",
      "note": "w*_min is the minimiser of smallest norm. All minimisers change visited action probabilities equally to first order."
    },
    {
      "term": "Variance split",
      "formula": "\\mathbb E[A^2]=\\mathbb E[\\widehat A^2]+\\mathbb E[(A-\\widehat A)^2]",
      "note": "First term: rate of improvement times (1−γ)². Second: compatible error, what the class cannot express."
    },
    {
      "term": "Soft policy iteration",
      "formula": "\\pi(a\\mid s)\\leftarrow\\pi(a\\mid s)\\,e^{\\eta w\\cdot\\phi_{s,a}}/Z_s",
      "note": "Exact for log-linear policies, first order for networks. NPG fits A on centred features, Q-NPG fits Q on raw ones."
    },
    {
      "term": "NPG = Q-NPG?",
      "formula": "Q^\\pi(s,a)=w\\cdot\\phi_{s,a}\\ \\text{on visited pairs}\\ \\Rightarrow\\ \\text{same update}",
      "note": "Zero error in the advantage regression is not enough. A free intercept b(s) in the Q-regression makes them equal."
    },
    {
      "term": "NPG regret lemma",
      "formula": "\\min_{t\\lt T}\\{V^{\\widetilde\\pi}(\\rho)-V^{(t)}(\\rho)\\}\\le\\frac1{1-\\gamma}\\Big(W\\sqrt{\\tfrac{2\\beta\\log|\\mathcal A|}{T}}+\\tfrac1T\\sum_t\\text{err}_t\\Big)",
      "note": "Any directions with norm at most W. log π is β-smooth, the start is uniform. Best iterate only."
    },
    {
      "term": "Regret-lemma error",
      "formula": "\\text{err}_t=\\mathbb E_{s\\sim d^{\\widetilde\\pi}_\\rho,\\,a\\sim\\widetilde\\pi}\\big[A^{(t)}(s,a)-w^{(t)}\\cdot\\nabla\\log\\pi^{(t)}(a\\mid s)\\big]",
      "note": "Signed, under the comparator. Negative values help."
    },
    {
      "term": "Q-NPG error amplification",
      "formula": "\\sqrt{\\tfrac{4|\\mathcal A|}{(1-\\gamma)^3}\\big(\\kappa\\,\\epsilon_{\\text{stat}}+\\|d^\\star/\\nu\\|_\\infty\\epsilon_{\\text{approx}}\\big)}",
      "note": "κ ≤ ‖d*/ν‖∞ always, and κ ≤ d for a well-chosen ν (Lemma 13.7)."
    },
    {
      "term": "CPI step",
      "formula": "\\pi^{t+1}=(1-\\alpha)\\pi^t+\\alpha\\pi',\\qquad\\Delta V\\ge\\frac{\\alpha}{1-\\gamma}\\Big(\\mathbb A-\\frac{2\\alpha\\gamma}{(1-\\gamma)^2}\\Big)",
      "note": "Best α = 𝔸(1−γ)²/(4γ), if at most 1, guarantees 𝔸²(1−γ)/(8γ)."
    },
    {
      "term": "CPI termination",
      "formula": "\\#\\text{updates}\\le\\frac{8\\gamma}{\\varepsilon^2(1-\\gamma)^2}",
      "note": "Corrected count. The 2022 draft lacks (1−γ)⁻². Output: no policy in Π has average advantage above 2ε."
    },
    {
      "term": "State shift",
      "formula": "\\|d^{\\widetilde\\pi}_\\mu-d^\\pi_\\mu\\|_1\\le\\frac{\\gamma}{1-\\gamma}\\mathbb E_{s\\sim d^\\pi_\\mu}\\|\\widetilde\\pi(\\cdot\\mid s)-\\pi(\\cdot\\mid s)\\|_1",
      "note": "Any two stationary policies. Needs closeness only on average over the old states."
    },
    {
      "term": "Surrogate",
      "formula": "\\mathcal L_t(\\pi)=\\frac1{1-\\gamma}\\mathbb E_{s\\sim d_t}\\mathbb E_{a\\sim\\pi_t}\\Big[\\frac{\\pi(a\\mid s)}{\\pi_t(a\\mid s)}A_t(s,a)\\Big]",
      "note": "Same value and gradient as the true improvement at π_t. The states are the old ones."
    },
    {
      "term": "TRPO bound",
      "formula": "V^\\pi(\\mu)-V^{\\pi_t}(\\mu)\\ge\\mathcal L_t(\\pi)-\\frac{4\\epsilon\\gamma}{(1-\\gamma)^2}\\max_s\\mathrm{KL}(\\pi_t\\|\\pi)(s)",
      "note": "ε = max|A_t|. The paper uses TV² ≤ KL; Pinsker (TV² ≤ KL/2) halves the constant."
    },
    {
      "term": "Trust region step",
      "formula": "\\Delta^\\star=\\sqrt{\\frac{2\\delta}{g^\\top F^\\dagger g}}\\,F^\\dagger g",
      "note": "Solves max gᵀΔ subject to ½ΔᵀFΔ ≤ δ. Both drafts of the book print δ instead of 2δ."
    },
    {
      "term": "KL-penalised step, two orders",
      "formula": "\\mathrm{KL}(p\\|\\pi_t):\\ p\\propto\\pi_te^{A_t/\\beta};\\qquad\\mathrm{KL}(\\pi_t\\|p):\\ p=\\frac{\\beta\\,\\pi_t}{\\nu-A_t}",
      "note": "Per state, ν normalises. Equal to first order in 1/β. The second (TRPO's order) keeps heavier tails."
    },
    {
      "term": "PPO clip",
      "formula": "\\min\\{\\varrho A,\\operatorname{clip}(\\varrho)A\\}=\\begin{cases}A\\min\\{\\varrho,1+\\varepsilon\\}&A\\gt0\\\\A\\max\\{\\varrho,1-\\varepsilon\\}&A\\lt0\\end{cases}",
      "note": "Gradient zero only after the ratio has moved more than ε in the desired direction. Not a constraint."
    },
    {
      "term": "GAE",
      "formula": "\\widehat A_t=\\sum_{l\\ge0}(\\gamma\\lambda)^l\\delta_{t+l},\\qquad\\delta_t=r_t+\\gamma V(s_{t+1})-V(s_t)",
      "note": "Backward recursion: Â_t = δ_t + γλ Â_{t+1}."
    },
    {
      "term": "Bias of GAE",
      "formula": "-e(s)+\\gamma(1-\\lambda)\\sum_{l\\ge0}(\\gamma\\lambda)^l\\,\\mathbb E[e(s_{t+l+1})\\mid s,a],\\qquad e=V-V^\\pi",
      "note": "The first term is a baseline and harmless. The second vanishes for λ = 1 and for constant e."
    }
  ],
  "flashcards": [
    {
      "q": "Why can the policy gradient not see the residual of the compatible regression?",
      "a": "The normal equations say that $A-\\widehat A$ is orthogonal to every score. The gradient is the inner product of $A$ with the scores, so only $\\widehat A$ contributes."
    },
    {
      "q": "What does $\\nabla V^{\\pi_\\theta}=0$ say about the advantages?",
      "a": "Only that $\\widehat A=0$ on visited pairs: no direction <em>of the class</em> helps to first order. The advantages themselves can be large."
    },
    {
      "q": "A critic has a large mean squared error. Can the policy gradient still be exact?",
      "a": "Yes, if its error is orthogonal to the scores. An error that depends only on the state is an example."
    },
    {
      "q": "When do NPG and Q-NPG make the same update?",
      "a": "When $Q^\\pi$ is exactly linear in the features on visited pairs, or when the Q-regression has a free intercept per state. A zero error in the <em>advantage</em> regression does not suffice."
    },
    {
      "q": "What plays the role of concavity in the NPG regret lemma?",
      "a": "The performance difference lemma. It writes $V^{\\widetilde\\pi}-V^{(t)}$ exactly as an average advantage, linear in $\\widetilde\\pi$. The potential is $\\mathbb E_{s\\sim\\widetilde d}\\,\\mathrm{KL}(\\widetilde\\pi_s\\|\\pi^{(t)}_s)$."
    },
    {
      "q": "Which error in Q-NPG does more data not remove, and what multiplies it?",
      "a": "The approximation error. It is multiplied by the density ratio $\\|d^\\star/\\nu\\|_\\infty$, because a model error in an unseen state can be anything."
    },
    {
      "q": "Where do the two factors α in the CPI error term come from?",
      "a": "One because the policies differ in an $\\alpha$ part of the actions. One because the state distributions then differ by at most $2\\alpha\\gamma/(1-\\gamma)$."
    },
    {
      "q": "How many updates can CPI make, and which draft is wrong?",
      "a": "At most $\\frac{8\\gamma}{\\varepsilon^2(1-\\gamma)^2}$. The 2022 draft prints $8\\gamma/\\varepsilon^2$; the 2026 draft is right."
    },
    {
      "q": "CPI stops at once at a poor policy. What happened?",
      "a": "No available policy has a positive average advantage on the states the current one visits. The restart distribution $\\mu$ does not cover the states of a better policy, so the mismatch coefficient is infinite."
    },
    {
      "q": "To which order does the surrogate agree with the true improvement?",
      "a": "First order: same value (zero) and same gradient at $\\pi_t$. If the policies are close in every state, the error is quadratic in the distance."
    },
    {
      "q": "Why is a small average KL not enough for monotone improvement?",
      "a": "The new policy may change completely in states the old one never visits. The average gives them weight zero, but the new policy can reach them."
    },
    {
      "q": "Step length of TRPO for KL radius $\\delta$?",
      "a": "$\\eta=\\sqrt{2\\delta/(g^\\top F^\\dagger g)}$ in the direction $F^\\dagger g$. It is NPG with a self-normalised step. The line search then checks the surrogate and the KL, not the value."
    },
    {
      "q": "In a KL-penalised step with average KL, why does the state weight $d_t(s)$ disappear?",
      "a": "Objective and penalty carry the same weight, so each visited state solves the same problem with the same multiplier $\\beta$. Rare states move as far as their advantages say."
    },
    {
      "q": "When is the gradient of a clipped PPO sample zero?",
      "a": "When $A\\gt0$ and $\\varrho\\gt1+\\varepsilon$, or $A\\lt0$ and $\\varrho\\lt1-\\varepsilon$. In the other two outer cells it stays on and pulls the ratio back."
    },
    {
      "q": "Is the PPO objective a lower bound on performance?",
      "a": "No. It is a lower bound on the surrogate, which uses the old policy's states. The true change can be negative while the clipped objective is positive."
    },
    {
      "q": "Which value-function errors bias GAE for $\\lambda\\lt1$?",
      "a": "Errors whose expected future value depends on the action. A constant error, or one that depends only on $s_t$, is a baseline. Persistent errors are the worst: with persistence $\\rho$ the bias is proportional to $\\frac{\\gamma(1-\\lambda)}{1-\\gamma\\lambda\\rho}$, which falls slowly until $\\lambda$ is close to 1."
    },
    {
      "q": "KL budget for a Gaussian position rule with fixed standard deviation $s$?",
      "a": "$\\mathrm{KL}=\\frac{(\\text{change of mean})^2}{2s^2}$, so a budget $\\delta$ allows an RMS change of $s\\sqrt{2\\delta}$. With $\\delta=0.01$ that is $0.14s$."
    }
  ],
  "projects": [
    {
      "id": "rlt-npg-p1",
      "title": "Certificates against reality: CPI, trust regions and the clip with exact evaluation",
      "level": "core",
      "hours": "8–12",
      "goal": "Implement every update rule of this module on small MDPs where values, advantages and visitation can be computed exactly. For each step record four numbers: what the surrogate promised, what the theorem guaranteed, what really happened, and how far the states moved. The aim is to see with your own eyes which inequality is loose and which failure is real. An AI assistant may write the code. You predict each figure before you plot it and explain every column.",
      "data": "Simulation only. The running example (states w and h, γ = 0.9) and random MDPs with 5 states and 3 actions (Dirichlet transitions, uniform rewards). No market data are needed.",
      "steps": [
        "Write exact evaluation: V, Q, A and the visitation d from linear solves. Test the performance difference lemma on 1,000 random pairs of policies.",
        "CPI on the running example with Π = {(a,a), (b,b)}, start (b,b), ε = 0.05, once with the step of Theorem 14.2 and once with the observed maximum advantage in place of 1/(1−γ). Compare the counts with the lesson.",
        "Exact trust region step for a tabular policy: solve the per-state problem p = βπ/(ν − A) with a common β chosen so that the average KL equals δ. Compare with the linearised step for δ from 1e-4 to 1.",
        "Repeat with the maximum KL over states instead of the average. In which states do the two versions differ, and why?",
        "Clipped objective: run gradient ascent from π_t with a small and a large step size and record the largest ratio and the KL after each inner step.",
        "On 1,000 random MDPs compute the ratio of true improvement to surrogate against the KL, and the share of steps with positive surrogate and negative true change.",
        "Build the worst example you can: positive surrogate, average KL below 0.01, and as large a loss as possible relative to the promised gain."
      ],
      "deliverables": [
        "Tested code with fixed seeds.",
        "Table for the running example: δ, new policy, surrogate, true change, certified change, shift of the state distribution.",
        "Figure: true change against surrogate over random MDPs, coloured by KL.",
        "One page: which of the guarantees would you give up first in practice, and what would you monitor instead?"
      ],
      "acceptance": [
        "The performance difference lemma holds to 1e-10 and no theorem (state shift, CPI bound, TRPO bound) is violated in any run.",
        "CPI needs 1,588 updates with the theoretical step and 33 with the observed maximum advantage (ε = 0.05), as in the lesson.",
        "From the uniform policy with start state h and δ = 0.01, the exact average-KL step has π(b|w) = 0.629 and π(b|h) = 0.460, surrogate gain 0.150 and true gain 0.143.",
        "For δ ≤ 1e-3 the surrogate gain of the exact step agrees with √(2δ·E[A²])/(1−γ) within 1% in the running example.",
        "Your worst example has a true loss while the surrogate is positive, and the report names the state responsible."
      ],
      "extensions": [
        "Replace exact advantages by estimates from N trajectories and find the δ that maximises the average true gain for each N.",
        "Add the orthogonalised update of §12.3 of the 2026 draft for a softmax-linear policy and compare the largest change over all states at the same average KL."
      ]
    },
    {
      "id": "rlt-npg-p2",
      "title": "PPO on a trading problem with a known optimum: which component earns its place?",
      "level": "stretch",
      "hours": "16–24",
      "goal": "Write PPO from scratch for a small trading MDP that dynamic programming solves exactly, and switch its components on and off: clipping, KL early stopping, GAE λ, number of epochs, advantage normalisation. Because the optimum is known, you can report the share of the attainable value instead of a learning curve without a reference. The aim is an honest attribution of performance, not a trading strategy.",
      "data": "Simulation. A discretised AR(1) signal with persistence 0.9 and unit stationary variance on 7 equally spaced grid points from −2 to 2 (transition probabilities from the normal distribution of the next value, cut at the midpoints between grid points), positions −1, 0, 1, reward α·signal·position − κ·|change of position| with α = 2 and κ = 5, γ = 0.95, plus price noise of standard deviation 5 per unit of position. Episodes start flat with the signal uniform on the grid, and all values are measured from this start. Optional: calibrate persistence and noise to a public factor series from the Ken French Data Library (https://mba.tuck.dartmouth.edu/pages/faculty/ken.french/data_library.html). Use public or personal data only, never employer data or code.",
      "steps": [
        "Solve the MDP by value iteration. Record the values of the optimal, the myopic and the flat policy. Explain why the myopic policy never trades here.",
        "PPO with a tabular softmax policy and a tabular critic: 32 parallel paths of 64 steps per iteration, 10 epochs, 8 minibatches, Adam (a learning rate near 0.02 and about 100 iterations are enough). Log for every iteration the exact value of the policy, the average KL, the largest ratio and the clip fraction.",
        "Before running, write down your ranking of the components by importance.",
        "Ablate one component at a time with at least 20 seeds each: no clipping; no clipping but stop when the KL exceeds 0.01; λ in {0, 0.5, 0.95, 1}; epochs in {1, 10, 40}; no advantage normalisation.",
        "Vary the price noise by a factor of 4 up and down and repeat the λ experiment. Relate the best λ to the bias and variance formulas of the module.",
        "Replace the critic by one that does not see the signal. Which λ is now best, and why?",
        "Repeat the two most interesting comparisons with a small neural network for policy and critic."
      ],
      "deliverables": [
        "Code with tests and fixed seeds.",
        "Table: component × (final share of the optimal value, standard error, average KL, largest ratio).",
        "Figure: value against iteration for the clipped, unclipped and KL-stopped versions.",
        "A page that separates what the clip does, what the KL stop does and what the critic does."
      ],
      "acceptance": [
        "The DP solution satisfies the Bellman equation to 1e-8 and no learned policy has a higher exact value.",
        "The baseline PPO reaches at least 90% of the optimal value on average over 20 seeds.",
        "Every comparison is reported with a confidence interval over seeds, and hyperparameters are not tuned separately for the version you prefer.",
        "The largest ratio exceeds 1 + ε in the clipped version, and the report explains why this does not contradict the objective.",
        "With the critic that does not see the signal, the report compares the best λ with the prediction made before the run."
      ],
      "extensions": [
        "Give the simulator's signal a slightly different persistence from the one used in training and measure which version loses least.",
        "Add a proportional penalty on the change of the policy between updates and compare it with the KL budget at equal average change of position."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "Three lines of work grew out of this material. The first extends convergence theory from tables to general policy classes and now obtains fast rates for NPG with function approximation under explicit error assumptions. The second asks why TRPO and PPO work, with an uncomfortable answer: on standard benchmarks much of the performance comes from implementation choices, and the clip does not enforce what it was introduced for. The third moves the same tools to language models, where the step unit (token or sequence), the baseline and the role of the critic are being redesigned. Closeness of policies in every state, which the original theorem needs, is again an active topic.",
    "threads": [
      {
        "title": "NPG with function approximation: rates and error terms",
        "why": "Agarwal et al. split the error into estimation, approximation and distribution shift. Later work keeps that split and improves the optimisation term: Cayci et al. get linear convergence with entropy regularisation and linear features, Yuan et al. without regularisation by letting the step size grow geometrically, and Alfano et al. for general parametrisations through mirror descent. The approximation and coverage terms remain, so the open part is statistical.",
        "refs": [
          {
            "label": "Agarwal, Kakade, Lee & Mahajan (2021) — On the theory of policy gradient methods: optimality, approximation, and distribution shift",
            "url": "https://jmlr.org/papers/v22/19-736.html"
          },
          {
            "label": "Cayci, He & Srikant (2021) — Linear convergence of entropy-regularized natural policy gradient with linear function approximation",
            "url": "https://arxiv.org/abs/2106.04096"
          },
          {
            "label": "Yuan, Du, Gower, Lazaric & Xiao (2022) — Linear convergence of natural policy gradient methods with log-linear policies",
            "url": "https://arxiv.org/abs/2210.01400"
          },
          {
            "label": "Alfano, Yuan & Rebeschini (2023) — A novel framework for policy mirror descent with general parameterization and linear convergence",
            "url": "https://arxiv.org/abs/2301.13139"
          }
        ]
      },
      {
        "title": "What can be proved about TRPO and PPO",
        "why": "Shani et al. show that the adaptive scaling in TRPO is the RL form of the trust region (mirror descent) methods of convex optimisation, and prove rates for it. Liu et al. treat variants of PPO and TRPO with overparametrised networks. Huang et al. give convergence results for a variant of the clipped objective. Kuba et al. describe a family of updates that contains TRPO and PPO and shares guarantees. Read each paper for the difference between the variant analysed and the code people run.",
        "refs": [
          {
            "label": "Shani, Efroni & Mannor (2019) — Adaptive trust region policy optimization: global convergence and faster rates for regularized MDPs",
            "url": "https://arxiv.org/abs/1909.02769"
          },
          {
            "label": "Liu, Cai, Yang & Wang (2019) — Neural proximal/trust region policy optimization attains globally optimal policy",
            "url": "https://arxiv.org/abs/1906.10306"
          },
          {
            "label": "Huang, Hsieh, Ho & Wu (2023) — PPO-Clip attains global optimality: towards deeper understandings of clipping",
            "url": "https://arxiv.org/abs/2312.12065"
          },
          {
            "label": "Kuba, Schroeder de Witt & Foerster (2022) — Mirror learning: a unifying framework of policy optimisation",
            "url": "https://arxiv.org/abs/2201.02373"
          }
        ]
      },
      {
        "title": "Implementation details that matter",
        "why": "Engstrom et al. attribute most of PPO's advantage over TRPO to code-level choices such as normalisation and learning-rate schedules. Andrychowicz et al. trained over 250,000 agents to measure more than 50 design choices, and still recommend the PPO loss. Ilyas et al. show that measured gradients, value estimates and surrogates differ from what the theory describes. For reading any RL paper this means: ask for ablations with equal tuning effort.",
        "refs": [
          {
            "label": "Engstrom et al. (2020) — Implementation matters in deep policy gradients: a case study on PPO and TRPO",
            "url": "https://arxiv.org/abs/2005.12729"
          },
          {
            "label": "Andrychowicz et al. (2020) — What matters in on-policy reinforcement learning? A large-scale empirical study",
            "url": "https://arxiv.org/abs/2006.05990"
          },
          {
            "label": "Ilyas et al. (2018) — A closer look at deep policy gradients",
            "url": "https://arxiv.org/abs/1811.02553"
          },
          {
            "label": "Huang, Dossa, Raffin, Kanervisto & Wang (2022) — The 37 implementation details of proximal policy optimization (ICLR blog track)",
            "url": "https://iclr-blog-track.github.io/2022/03/25/ppo-implementation-details/"
          }
        ]
      },
      {
        "title": "Keeping the policy close: ratios, KL, or every state",
        "why": "Wang et al. prove that clipping bounds neither the ratio nor the KL. Hsu et al. construct small problems on which the clipped objective fails and a KL penalty does not. Sun et al. replace the clip by early stopping. Moalla et al. connect the loss of the trust region to collapsing representations in long training. The 2026 draft of the book returns to the original requirement, closeness in every state, and gets it from normalised matrix updates.",
        "refs": [
          {
            "label": "Wang, He, Wen & Tan (2019) — Truly proximal policy optimization",
            "url": "https://arxiv.org/abs/1903.07940"
          },
          {
            "label": "Hsu, Mendler-Dünner & Hardt (2020) — Revisiting design choices in proximal policy optimization",
            "url": "https://arxiv.org/abs/2009.10897"
          },
          {
            "label": "Sun et al. (2022) — You may not need ratio clipping in PPO",
            "url": "https://arxiv.org/abs/2202.00079"
          },
          {
            "label": "Moalla et al. (2024) — No representation, no trust: connecting representation, collapse, and trust issues in PPO",
            "url": "https://arxiv.org/abs/2405.00662"
          },
          {
            "label": "Agarwal, Brantley, Jiang, Kakade & Sun (2026 draft) — Reinforcement Learning: Theory and Algorithms, §12.2.2–12.3",
            "url": "https://rltheorybook.github.io/rltheorybook_ABJKS.pdf"
          }
        ]
      },
      {
        "title": "Reinforcement learning for language models",
        "why": "InstructGPT made PPO the standard tool for preference training. GRPO drops the critic and uses a group of answers as the baseline. DAPO changes the clip range and the sampling. GSPO argues that the ratio should belong to the whole sequence, because the reward does. VinePPO goes the other way and improves the credit given to single steps by extra rollouts. These papers can be read with the tools of this module: which advantage estimate, which ratio, which states.",
        "refs": [
          {
            "label": "Ouyang et al. (2022) — Training language models to follow instructions with human feedback",
            "url": "https://arxiv.org/abs/2203.02155"
          },
          {
            "label": "Shao et al. (2024) — DeepSeekMath: pushing the limits of mathematical reasoning in open language models",
            "url": "https://arxiv.org/abs/2402.03300"
          },
          {
            "label": "Yu et al. (2025) — DAPO: an open-source LLM reinforcement learning system at scale",
            "url": "https://arxiv.org/abs/2503.14476"
          },
          {
            "label": "Zheng et al. (2025) — Group sequence policy optimization",
            "url": "https://arxiv.org/abs/2507.18071"
          },
          {
            "label": "Kazemnejad et al. (2024) — VinePPO: refining credit assignment in RL training of LLMs",
            "url": "https://arxiv.org/abs/2410.01679"
          }
        ]
      }
    ],
    "openQuestions": [
      "Can the size of a policy step be set from the data (noise of the advantages, measured drift of the states) instead of a fixed KL radius or clip range?",
      "Which observable quantity warns that a policy has changed in states the data do not contain?",
      "How much of the benefit of a trust region is protection against state shift, and how much is protection against noise in the advantages? The two call for different step rules.",
      "For long outputs with one reward, what is the right unit for the ratio: token, step of reasoning or sequence?",
      "In a price-taking trading problem the market part of the state does not depend on the policy. How much larger may policy steps be when only the inventory distribution can shift?"
    ],
    "brainstorm": [
      "Pick a model update you know from public literature or your own hobby projects. Write it as a policy step: what are the old states, the advantage estimate and the size of the change?",
      "Which of your rules has one knob for several regimes? Estimate the average advantage of turning it up in each regime separately.",
      "Design a dashboard with three numbers that would have stopped a bad policy update. Which of them can be computed before the new policy trades?",
      "Take one claim of the form \"our method guarantees improvement\" from a recent RL paper. List the replacements between the theorem and the experiment.",
      "If advantage estimates were pure noise, how fast would your update rule still move the policy?"
    ]
  }
}
);
