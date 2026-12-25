LAB.extend("rlt-npg", {
  "questions": [
    {
      "id": "rlt-npg-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>TRPO measures distance by $\\mathrm{KL}(\\pi_t\\|\\pi)$, with the old policy first. Mirror descent and most theory papers use $\\mathrm{KL}(\\pi\\|\\pi_t)$. Work out what the choice does to a tabular step. For one state let $p_0=\\pi_t(\\cdot\\mid s)\\gt0$, let $A$ be the advantages (so $\\sum_ap_0(a)A(a)=0$, $A\\ne0$) and $\\beta\\gt0$.</p><ol><li>Solve $\\max_{p\\in\\Delta(\\mathcal A)}\\langle p,A\\rangle-\\beta\\,\\mathrm{KL}(p\\|p_0)$ and $\\max_{p\\in\\Delta(\\mathcal A)}\\langle p,A\\rangle-\\beta\\,\\mathrm{KL}(p_0\\|p)$.</li><li>Expand both solutions to second order in $1/\\beta$. Where do they first differ?</li><li>Compare how fast the probability of a bad action can fall in one step, for small $\\beta$, under the two rules.</li><li>Now take the average of either KL over $s\\sim d_t$, with one constraint $\\le\\delta$. Show that the weight $d_t(s)$ drops out of each visited state's problem. What does the solution say about a state with $d_t(s)=0$?</li></ol>",
      "whyItMatters": "It connects the NPG and mirror descent of an earlier module with TRPO's constraint, and it shows exactly which states an average trust region protects.",
      "hints": [
        "For the first problem complete the KL, or use the Gibbs variational formula. For the second write the Lagrangian with a multiplier $\\nu$ for $\\sum_ap(a)=1$.",
        "In the second problem set $x=A/\\beta$ and find $\\nu/\\beta$ to second order from the normalisation.",
        "For part 4 write the Lagrangian of the whole problem as a sum over states and factor out $d_t(s)$."
      ],
      "keyPoints": [
        "First order of arguments: $p=p_0e^{A/\\beta}/Z$. Second: $p=\\frac{\\beta p_0}{\\nu-A}$ with $\\nu\\gt\\max_aA(a)$ fixed by $\\sum_ap(a)=1$. Existence and uniqueness of $\\nu$: the sum is decreasing in $\\nu$, from $+\\infty$ to $0$.",
        "With $x=A/\\beta$ and $\\overline{x^2}=\\sum_ap_0x^2$: exponential $p_0\\big(1+x+\\frac12(x^2-\\overline{x^2})\\big)$, reciprocal $p_0\\big(1+x+x^2-\\overline{x^2}\\big)$. They agree to first order, which is the NPG step, and differ by $\\frac12p_0(x^2-\\overline{x^2})$.",
        "For small $\\beta$ the exponential rule sends a bad action to a probability of order $e^{-(\\max A-A(a))/\\beta}$. The reciprocal rule keeps it at order $\\beta p_0(a)/(\\max A-A(a))$. TRPO's order pays an infinite price for a zero probability, the other does not.",
        "The Lagrangian is $\\sum_sd_t(s)\\{\\langle p_s,A_s\\rangle-\\beta\\,\\mathrm{KL}_s\\}$ plus a constant. Each visited state solves the same problem with the same $\\beta$. So a rarely visited state moves as far as its own advantages say, not less.",
        "A state with $d_t(s)=0$ does not appear at all. The problem leaves its policy undetermined, which is how the counterexample in §12.2.2 of the 2026 draft slips through. A maximum over states closes that gap."
      ],
      "followUps": [
        "Suppose the advantages are estimated from $n(s)$ samples in state $s$. Which weighting of the KL would you choose, and what would it protect against?",
        "Hsu et al. (2020) find that the order of the KL makes little difference to PPO in most of their experiments. Which of your formulas explains that, and when would you expect a difference?"
      ],
      "source": {
        "label": "Hsu, Mendler-Dünner & Hardt (2020) — Revisiting design choices in proximal policy optimization, §4.1 (direction of the KL)",
        "url": "https://arxiv.org/abs/2009.10897",
        "relation": "motivated by"
      }
    },
    {
      "id": "rlt-npg-q2",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A paper trains an execution policy with PPO ($\\varepsilon=0.2$, 20 epochs per batch, $\\gamma=0.99$, $\\lambda=0.95$, one network for all stocks). It makes five claims. Say what the theory supports, what it does not, and which measurement would settle the matter.</p><ol><li>\"The clipped objective is a lower bound on performance, so each update improves the policy.\"</li><li>\"Clipping keeps the probability ratios within 20% of one.\"</li><li>\"The average KL per update is 0.005. The state distribution is therefore practically unchanged.\"</li><li>\"The value loss is small, so our advantages are unbiased.\"</li><li>\"PPO beats TRPO by 15% in our tests, which shows the benefit of the clip.\" (The PPO code normalises advantages and observations and anneals the learning rate. The TRPO code does not.)</li></ol>",
      "whyItMatters": "Each sentence appears in some form in applied papers. Each one skips a step that this module makes explicit.",
      "hints": [
        "Lower bound of what? Write down which states the clipped objective uses.",
        "What stops a ratio from moving on when its own gradient is zero but the parameters are shared?",
        "Put $\\delta=0.005$ and $\\gamma=0.99$ into the bound on the state shift, with Pinsker and Jensen."
      ],
      "keyPoints": [
        "(1) It bounds the surrogate from below. The surrogate uses the old policy's states. The true improvement has the additional error $\\frac{2\\gamma\\|\\bar A\\|_\\infty}{(1-\\gamma)^2}\\mathbb E[\\mathrm{TV}]$. Evaluate the new policy in the simulator.",
        "(2) The clip removes a sample's own gradient after it has crossed the edge. One large step, shared parameters and momentum all carry ratios further. Report the maximum and the 99% quantile of the ratio, not only the clip fraction.",
        "(3) From Pinsker and Jensen, $\\mathbb E[\\mathrm{TV}]\\le\\sqrt{0.005/2}=0.05$, and the state-shift bound is $\\frac{2\\gamma}{1-\\gamma}(0.05)=9.9$, larger than the maximum of 2. The bound permits any shift. That does not prove a large shift. Measure it: compare inventory and time-left distributions before and after the update.",
        "(4) A small loss is an average on visited states. Bias comes from errors that differ between the states to which different actions lead, weighted by $\\gamma(1-\\lambda)(\\gamma\\lambda)^l$. Compare advantages at $\\lambda=0.95$ with $\\lambda=1$ on complete episodes, by action.",
        "(5) The comparison confounds the step rule with the code. Engstrom et al. (2020) found that such choices explain most of the gain of PPO over TRPO in their benchmarks. Give both methods the same extras and the same tuning budget."
      ],
      "followUps": [
        "Rewrite claim (1) as a sentence that is true and still useful to a reader.",
        "Which one plot would you ask for as a referee if the authors could add only one?"
      ],
      "source": {
        "label": "Engstrom et al. (2020) — Implementation matters in deep policy gradients",
        "url": "https://arxiv.org/abs/2005.12729",
        "relation": "motivated by"
      }
    },
    {
      "id": "rlt-npg-q3",
      "type": "counterexample",
      "difficulty": 3,
      "prompt": "<p>Three plausible beliefs about policy updates are false. Break each one with the smallest example you can, and say which quantity should have been looked at.</p><ol><li><strong>\"A cycle of greedy updates at least visits good policies.\"</strong> Find an MDP and a class $\\Pi$ of two deterministic policies such that approximate policy iteration alternates between them for ever, both are worth at most 1 from the start state, and a per-step mixture of the two is worth 5. Take $\\gamma=0.9$ and rewards in $[0,1]$. What does CPI do?</li><li><strong>\"A critic with smaller mean squared error gives a better policy gradient.\"</strong> Find two critics for one state with two actions: the first with a huge error and the exact gradient, the second with a small error and the wrong sign.</li><li><strong>\"If every update has a small KL, training is safe.\"</strong> Let the advantages be pure noise: in a one-state problem with two equivalent actions, each update has KL exactly $\\delta$ and a random direction. About how many updates does it take until the policy is nearly deterministic?</li></ol>",
      "whyItMatters": "The first explains why incremental methods exist, the second what a critic is for, and the third what a trust region does not do.",
      "hints": [
        "For (1) let the reward be paid only for changing position.",
        "For (2) split the critic's error into a part that depends on the state only and a part along $A$.",
        "For (3) write $p=\\sin^2\\varphi$. The Fisher metric is then flat: a step with $\\mathrm{KL}\\approx\\delta$ changes $\\varphi$ by about $\\sqrt{\\delta/2}$, wherever you are. How long does a random walk need to leave an interval?"
      ],
      "keyPoints": [
        "(1) States 1, 2. Action $L$ leads to 1, $R$ leads to 2. Reward 1 for $R$ in 1 and for $L$ in 2, otherwise 0. $\\Pi=\\{\\text{always }L,\\text{always }R\\}$, start in 1. Always $L$ is worth 0, always $R$ is worth 1. On each policy's own states the other one has positive advantage ($1.9$ and $1.7$), so API alternates for ever.",
        "Playing $R$ with probability $\\frac12$ at each step earns $\\frac12$ per step, worth $5$. CPI from always $L$ climbs towards mixtures of this kind. The optimal policy (always change) is worth 10 and is not in the class or reachable by constant mixtures.",
        "(2) $p=\\frac12$, $A=(0.1,-0.1)$. Critic $f_1=A+5$: squared error 25, exact gradient, since a constant is orthogonal to the scores. Critic $f_2=(-0.01,0.01)$: squared error $0.0121$, gradient reversed. What counts is the projection of the error on the scores.",
        "(3) The walk starts at $\\varphi=\\frac\\pi4$ and has step $\\sqrt{\\delta/2}$, so it reaches $p\\notin(0.01,0.99)$ after roughly $\\frac{(0.685)^2}{\\delta/2}$ steps: about 94 for $\\delta=0.01$. A simulation with exact KL steps gives a mean of about 120 and a median of about 95. After about a hundred updates on noise the policy has nearly stopped exploring.",
        "A trust region limits the damage of one update. It does not know whether the direction carries information. That needs the noise level of the advantages: larger batches, a smaller radius, or a significance test."
      ],
      "followUps": [
        "In (3), let the true advantage gap be small but positive. How must $\\delta$ and the batch size be chosen so that drift beats noise?",
        "Does an entropy bonus repair (3)? What does it cost when the actions really differ?"
      ],
      "source": {
        "label": "AJKS §14.1; Kakade & Langford (2002)",
        "url": "https://rltheorybook.github.io/rltheorybook_AJKS_V3.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "rlt-npg-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>Running example ($\\gamma=0.9$, start in $h$). The current policy is uniform in both states: $V^{\\pi_t}(h)=6.590$, visitation $d_t=(d(w),d(h))=(0.217,0.783)$, advantages of building $A_t(w,b)=0.2024$ and $A_t(h,b)=-0.0590$. You solve the <em>exact</em> problem: maximise the surrogate subject to average KL $\\mathbb E_{s\\sim d_t}\\mathrm{KL}(\\pi_t\\|\\pi)\\le\\delta$, for $\\delta=10^{-4},10^{-3},10^{-2},10^{-1},1$. Write your predictions down first.</p><ol><li>In which state does the policy move more, although it is visited less than a quarter of the time? Which state uses more of the KL budget?</li><li>How does the surrogate gain grow with $\\delta$ for small $\\delta$, and with which constant?</li><li>What happens to the ratio of true to surrogate gain as $\\delta\\to0$? Is it above or below 1? Can it cross 1?</li><li>For which $\\delta$ does the TRPO bound certify an improvement?</li></ol>",
      "whyItMatters": "It separates three things that are easy to mix up: where the budget goes, how good the surrogate is, and how little the theorem can certify.",
      "hints": [
        "The weights $d_t(s)$ cancel: both states use the same multiplier $\\beta$. To first order $\\pi-\\pi_t\\approx\\pi_tA_t/\\beta$.",
        "$\\mathbb E_{d_t,\\pi_t}[A_t^2]=0.217(0.2024)^2+0.783(0.0590)^2$.",
        "If the new policy leaves $w$ faster, which weight does the larger gain in $w$ lose?"
      ],
      "keyPoints": [
        "The policy moves more in $w$, by the ratio of the advantages (3.4 to 1). At $\\delta=0.01$: $\\pi(b\\mid w)=0.629$, $\\pi(b\\mid h)=0.460$. The KL is $0.0345$ in $w$ and $0.0032$ in $h$, so $w$ uses about 75% of the budget with 22% of the visits.",
        "Surrogate gain $\\approx\\sqrt{2\\delta\\,\\mathbb E[A_t^2]}/(1-\\gamma)=1.52\\sqrt\\delta$. Exact values: $0.0152,\\,0.0481,\\,0.150,\\,0.430,\\,0.847$. The square root law is good up to about $\\delta=0.01$ and fails at the end, when probabilities reach their limits.",
        "The ratio true/surrogate is $0.994,\\,0.983,\\,0.954,\\,0.952,\\,1.039$. It tends to 1, first from below: building more in $w$ means fewer visits to $w$, where the gain per visit is larger. At $\\delta=1$ the policy collects almost always in $h$, falls back to $w$ more often, and the true gain exceeds the promise.",
        "With $C=\\frac{4\\epsilon\\gamma}{(1-\\gamma)^2}=72.9$ and even with the sharper constant $36.4$ from Pinsker, only the step with $\\delta=10^{-4}$ has a positive certificate, and only with the sharper constant ($0.0024$ of a true $0.0152$). At $\\delta=10^{-3}$ the bound is already negative.",
        "In this example every state improves, so no step can lose value whatever its size: the performance difference lemma has only nonnegative terms. The bound does not use that information."
      ],
      "followUps": [
        "Replace the average KL by the maximum over states. How do the two probabilities change at the same δ?",
        "Change one number of the MDP so that the ratio falls below 0.5 at δ = 0.1."
      ],
      "source": {
        "label": "Schulman et al. (2015) — Trust region policy optimization, §3–4",
        "url": "https://arxiv.org/abs/1502.05477",
        "relation": "motivated by"
      }
    },
    {
      "id": "rlt-npg-q5",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>You already limit how fast a portfolio may change: turnover constraints, partial adjustment towards a target, shrinkage of a new model towards the old one. Compare these with the trust regions of this module.</p><ol><li>Find two <em>different</em> reasons why a policy update should be small. Which one does the CPI theorem address, and which one does shrinkage of an estimated signal address?</li><li>For each of these limits say what is kept close: a turnover penalty $\\kappa\\|n_t-n_{t-1}\\|_1$, a KL budget per update, a CPI mixture weight, early stopping of a regression.</li><li>In a price-taking strategy the market does not react to you. Which part of the state distribution can shift at all? What does that do to the factor $\\frac{\\gamma}{1-\\gamma}$?</li><li>When a strategy grows large enough to move prices, which of your answers change?</li></ol>",
      "whyItMatters": "The same phrase, \"do not move too fast\", hides a cost argument, an estimation argument and a state-shift argument. They lead to different step sizes.",
      "hints": [
        "Suppose the advantages were known exactly. Which reason survives? Suppose the state did not depend on your actions. Which reason survives?",
        "A turnover penalty compares two dates under one rule. A trust region compares two rules on one date.",
        "Split the state into an exogenous signal and the inventory. How quickly does the inventory forget the old policy?"
      ],
      "keyPoints": [
        "State shift: even with exact advantages, a large step is judged on the wrong states. Estimation: even without any state shift, a large step fits noise. CPI and the TRPO theorem treat only the first. Shrinkage, larger batches and ridge terms treat the second.",
        "The turnover penalty keeps positions close over time and is part of the reward. The KL budget keeps two rules close on the same states and is part of the algorithm. The CPI weight does the same in every state. Early stopping keeps the coefficients close to their start.",
        "Only inventory (and what derives from it, such as time to deadline and realised costs) can shift. If the new position does not depend on the old one, the shift in $\\ell_1$ is at most $2\\alpha\\gamma$, with no factor $\\frac1{1-\\gamma}$. With slow trading the inventory remembers for about one holding period, and this replaces the horizon.",
        "So for a fast, small, price-taking strategy the binding reason is noise in the advantages. For a slow or large strategy state shift matters again: inventory persists, and with impact the price process itself depends on the policy.",
        "A practical consequence: report the expected improvement with its standard error, and the change in the inventory distribution, separately."
      ],
      "followUps": [
        "Black–Litterman pulls a posterior towards a prior with a strength set by relative uncertainty. Write a policy update that does the same with advantages.",
        "Is it ever sensible to have a tight KL budget and no turnover penalty?"
      ],
      "source": {
        "label": "Link between AJKS §14.1–14.2 and portfolio construction",
        "url": "https://rltheorybook.github.io/rltheorybook_AJKS_V3.pdf",
        "relation": "original"
      }
    },
    {
      "id": "rlt-npg-q6",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>You may update an execution policy once a week from the last week's own orders (about 4,000 parent orders per week in a <em>simulated or public-data</em> setting). The reward is negative slippage. Design the update rule and its safety checks in the language of this module.</p><ol><li>Which class of policies, which advantage estimate and which $\\lambda$? Say what your critic cannot see.</li><li>How do you choose the size of the step from the data? Write a rule that contains the standard error of the surrogate and a measure of state shift.</li><li>Which three checks run <em>before</em> the new policy trades, and which two after its first day? Give thresholds.</li><li>State a result after which you would stop updating and keep the current policy.</li></ol>",
      "whyItMatters": "The theorems do not give usable step sizes. A protocol with an honest error bar does, and it is what you would defend in front of a risk committee.",
      "hints": [
        "Orders within a day share the market. What is the effective sample size?",
        "Maximising a noisy surrogate and then reporting its maximum is biased upwards. What do you do about it?",
        "Mixing with weight α, as in CPI, gives you data under both rules at once."
      ],
      "keyPoints": [
        "A small class (a few knobs per liquidity bucket) with the current rule inside it. Complete orders allow λ = 1, with a critic as baseline fitted on other weeks. Compare with λ below 1 only if the critic sees time left, remaining size and spread.",
        "Choose the direction on one part of the data and evaluate the surrogate on another part, with errors clustered by day (and stock). Among steps of growing KL take the largest one whose lower confidence bound is positive, capped by a maximum KL and by a maximum ratio.",
        "Before trading: maximum change of action over a fixed grid of states that includes rare ones (this replaces the maximum over states), distribution of inventory paths under the new rule on replayed market data, and largest importance weight or effective sample size.",
        "After the first day: realised average KL and state distribution against the forecast, and slippage against the predicted interval. Outside either range, return to the old rule.",
        "Roll out as a CPI mixture: each parent order uses the new rule with probability α. This gives a randomised comparison and limits the damage. Note that the unit of mixing (order, not child decision) differs from CPI.",
        "Stopping rule fixed beforehand, for example four weeks in a row in which no step has a positive lower bound."
      ],
      "followUps": [
        "How does the protocol change if the policy's own orders move the price?",
        "Which part of your design would you drop if the number of orders were 100 times larger?"
      ],
      "source": {
        "label": "Link between AJKS ch. 14, the TRPO line search and execution practice",
        "url": "https://rltheorybook.github.io/rltheorybook_AJKS_V3.pdf",
        "relation": "original"
      }
    },
    {
      "id": "rlt-npg-q7",
      "type": "debate",
      "difficulty": 2,
      "prompt": "<p>What makes PPO work? Schulman et al. (2017) introduced the clipped objective and reported that it did best among the surrogates they compared: an average normalised score of $0.82$ with $\\varepsilon=0.2$, against $-0.39$ without clip or penalty. Engstrom et al. (2020) argued that code-level choices explain most of the gain over TRPO and that a tuned version without clipping beats the clipped core algorithm without those choices and often matches full PPO. Others show that the clip does not bound the ratio (Wang et al. 2019), that it can fail on simple problems (Hsu et al. 2020), or that early stopping can replace it (Sun et al. 2022). Andrychowicz et al. (2020), after training more than 250,000 agents, still recommend the PPO loss.</p><ol><li>State precisely what each side claims and on which evidence. Which claims can be true at the same time?</li><li>What does the <em>theory</em> of this module say about the clip? Which of its predictions was tested?</li><li>Design one experiment whose outcome would move you. Name the arms, the tuning budget and the quantity you would report.</li><li>Take a position for a problem outside the benchmarks: noisy rewards, small data, a policy that trades.</li></ol>",
      "whyItMatters": "It is the best documented case of an algorithm whose explanation and whose performance came apart, and a model for judging any claim of the form \"component X gives the gain\".",
      "hints": [
        "Separate two questions: does the clip enforce a trust region, and does it help the final score?",
        "In Schulman et al. the arm without clip had the same number of epochs and optimiser settings. In Engstrom et al. the arm without clip was tuned with the code-level choices.",
        "What limits the size of an update if neither clip nor penalty is there?"
      ],
      "keyPoints": [
        "The claims are compatible. With fixed settings and many epochs, removing the clip is a disaster. With tuned step size, annealing and normalisation, other mechanisms already limit the update, and the clip adds little.",
        "Theory: the clipped objective is flat beyond its edge, contains no penalty for overshooting and has no guarantee. It predicts ratios outside the interval, which both Engstrom et al. and Wang et al. observe. It says nothing about final scores.",
        "A fair test tunes every arm with the same budget: clip, KL penalty, early stopping on KL, nothing. It reports the performance across the tuning distribution, not only at the best setting, because robustness to settings is the real claim for the clip.",
        "The evidence comes mostly from simulated locomotion with deterministic or mildly noisy rewards and a million or more steps. Transfer to noisy, small-data problems is open, and there the limit on step size should come from the noise of the advantages.",
        "A strong answer distinguishes the mechanism (is the policy kept close?), the outcome (is the score higher?) and the reason to use it (is it simple and forgiving?)."
      ],
      "followUps": [
        "Which of your own model components has never been tested against an equally tuned alternative?",
        "The same debate runs in language-model training about the critic. Which evidence would you need there?"
      ],
      "source": {
        "label": "Schulman et al. (2017), Table 1; Engstrom et al. (2020), §5; Andrychowicz et al. (2020)",
        "url": "https://arxiv.org/abs/2005.12729",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "The clipped surrogate is the key component: it allows several epochs per batch and does best in like-for-like comparisons.",
          "refs": [
            {
              "label": "Schulman et al. (2017) — Proximal policy optimization algorithms",
              "url": "https://arxiv.org/abs/1707.06347"
            },
            {
              "label": "Andrychowicz et al. (2020) — What matters in on-policy reinforcement learning? A large-scale empirical study",
              "url": "https://arxiv.org/abs/2006.05990"
            }
          ]
        },
        {
          "position": "Most of the gain comes from implementation choices, and with good ones the clip is not necessary.",
          "refs": [
            {
              "label": "Engstrom et al. (2020) — Implementation matters in deep policy gradients: a case study on PPO and TRPO",
              "url": "https://arxiv.org/abs/2005.12729"
            },
            {
              "label": "Sun et al. (2022) — You may not need ratio clipping in PPO",
              "url": "https://arxiv.org/abs/2202.00079"
            }
          ]
        },
        {
          "position": "The clip does not do what it was designed for, and outside standard benchmarks a KL penalty or a repaired clip is safer.",
          "refs": [
            {
              "label": "Wang, He, Wen & Tan (2019) — Truly proximal policy optimization",
              "url": "https://arxiv.org/abs/1903.07940"
            },
            {
              "label": "Hsu, Mendler-Dünner & Hardt (2020) — Revisiting design choices in proximal policy optimization",
              "url": "https://arxiv.org/abs/2009.10897"
            }
          ]
        }
      ]
    },
    {
      "id": "rlt-npg-q8",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>In the training of language models the state is the prompt plus the tokens so far, the action is the next token, transitions are deterministic, $\\gamma=1$, and one reward arrives after $H$ tokens. Rebuild the module for this setting.</p><ol><li>Write the performance difference lemma for this finite horizon. How does the bound on the shift of the state distribution at token $h$ depend on $h$? (Start from the recursion in the proof of Lemma 14.1.)</li><li>Show that the KL between two policies on whole answers is the sum over tokens of expected per-token KLs. If each token has KL $0.001$ and $H=1000$, what is the KL of the answer? What do ratios of $1.2$ on 20 tokens multiply to?</li><li>GRPO clips the ratio of each token. GSPO clips one ratio per answer, normalised for length. Which argument of this module speaks for each?</li><li>Every token of an answer gets the same advantage in GRPO. Read this with the GAE bias formula: what is $\\lambda$, which bias is avoided, and what is the price?</li></ol>",
      "whyItMatters": "It tells you which parts of the RL theory carry over to papers on reasoning models, and why the unit of the ratio became a research question.",
      "hints": [
        "In a tree of prefixes, two answers that differ at token 3 never meet again. What does this do to the shift?",
        "The log of a product of conditional probabilities is a sum. The prompt distribution and the (deterministic) transitions cancel.",
        "The reward belongs to the whole answer. Which importance weight makes $\\mathbb E_{\\text{old}}[\\text{weight}\\times R]=\\mathbb E_{\\text{new}}[R]$ exact?"
      ],
      "keyPoints": [
        "$V^\\pi-V^{\\pi'}=\\sum_{h\\lt H}\\mathbb E_{s_h\\sim\\pi}\\mathbb E_{a\\sim\\pi}[A^{\\pi'}_h(s_h,a)]$. If each step differs by at most $2\\alpha$ in $\\ell_1$, the states at token $h$ differ by at most $2\\alpha h$, and more exactly $2(1-(1-\\alpha)^h)$ for mixtures. Prefixes never merge, so nothing is forgotten: the horizon is the full length.",
        "$\\mathrm{KL}(\\Pr^{\\pi'}\\|\\Pr^{\\pi})=\\sum_h\\mathbb E_{s_h\\sim\\pi'}[\\mathrm{KL}(\\pi'(\\cdot\\mid s_h)\\|\\pi(\\cdot\\mid s_h))]$. A thousand tokens at $0.001$ give 1, a large distance between answer distributions. $1.2^{20}\\approx38$. Small per-token changes are no small change of the answer.",
        "For the sequence ratio: the reward is a function of the whole answer, so the exact importance weight is the product of the token ratios. That is the argument of the GSPO paper. For the token ratio: it is the surrogate of this module, with old prefixes and one-step ratios, right to first order and with much smaller variance than the product.",
        "Normalising the log-ratio by the length keeps the clip range usable for long answers, but the normalised ratio is no longer an exact importance weight. Both choices are heuristics with a first-order justification.",
        "GRPO corresponds to $\\lambda=1$ with a baseline that depends on the prompt only: no bias from a wrong value model, all variance of the final reward, and no information about which token mattered. VinePPO spends extra rollouts to estimate values at intermediate steps."
      ],
      "followUps": [
        "Which quantity would you log to notice that answers have drifted far although every token looks harmless?",
        "Does the counterexample with a state the old policy never visits occur in language models? What plays the role of the unvisited state?"
      ],
      "source": {
        "label": "Link between AJKS §14.2, GRPO (Shao et al. 2024) and GSPO (Zheng et al. 2025)",
        "url": "https://arxiv.org/abs/2507.18071",
        "relation": "original"
      }
    }
  ],
  "projects": [
    {
      "id": "rlt-npg-r1",
      "title": "Replicate Hsu et al. (2020): a one-dimensional bandit on which clipped PPO finds the reward and loses it again",
      "level": "replication",
      "hours": "6–10",
      "paper": {
        "label": "Hsu, Mendler-Dünner & Hardt (2020) — Revisiting design choices in proximal policy optimization",
        "url": "https://arxiv.org/abs/2009.10897"
      },
      "goal": "Reproduce failure mode 1 of the paper (its Figures 3 and 7): a Gaussian policy trained with the clipped objective moves to a narrow interval with reward, concentrates, and then drifts away, while a KL penalty prevents this. Then explain the difference with the gradient of the clipped objective: it is zero beyond the edge and never pulls back.",
      "data": "Simulation only. One state; action a real number; reward 1 on the interval (−1, −0.8) and 0 elsewhere, plus Gaussian noise with standard deviation 0.1. Start policy N(0, 1) with trainable mean and log standard deviation. Settings from the paper's Appendix C.1: 512 samples per iteration, 16 minibatches of 32, 10 epochs, learning rate 0.1. Clip range 0.2 and KL coefficient 3 are its values for the MuJoCo runs. The optimiser and the normalisation of advantages for this toy are not stated there, so report your choice.",
      "steps": [
        "Read §3.1, §4.1 and Appendix C.1 of the paper. Derive the gradient of log N(a; μ, σ²) in μ and log σ and note its size when σ is small.",
        "Implement three objectives with the same code: clip, KL(old‖new) penalty and KL(new‖old) penalty. Use Adam and normalised advantages as a first choice.",
        "Run at least 20 seeds for 50 iterations. Store for each iteration the share of actions inside the interval, the mean, the standard deviation, the largest ratio and the KL.",
        "Plot the mean share over iterations for the three objectives, and the paths of three single runs.",
        "Take one run that collapses. Find the inner step at which the ratios leave the clip range and show that the gradient of the objective is zero or nearly zero afterwards.",
        "Vary one thing at a time: learning rate 0.01, plain SGD, no advantage normalisation, early stopping when the KL exceeds 0.02."
      ],
      "deliverables": [
        "Code with fixed seeds and a configuration file.",
        "Figure: share of rewarded actions against iteration for the three objectives, mean and spread over seeds.",
        "Table: share of runs that found the interval and then lost it, by objective and optimiser setting.",
        "One page: what the clip did in the collapsed run, inner step by inner step."
      ],
      "acceptance": [
        "In at least 80% of the runs with Adam, learning rate 0.1 and normalised advantages the share of rewarded actions exceeds one half at some iteration, for all three objectives.",
        "With the clipped objective more than half of the runs end below a share of 0.1 after having exceeded 0.5. With the KL(new‖old) penalty fewer than 25% do.",
        "With learning rate 0.01 the collapse of the clipped version becomes clearly less frequent. Report the number.",
        "The analytic gradients agree with finite differences to 1e-6 at five random parameter values.",
        "The report states every setting that the paper does not give and shows one result that changes when it is varied."
      ],
      "extensions": [
        "Failure mode 2 of the paper: a discrete bandit with 100 actions, on which the authors report that clipped PPO gets stuck in about half of the runs. Try it with plain logits as parameters, with which it may not appear, then with a small network, and find out which ingredient causes the failure.",
        "Use a Beta policy on a bounded interval, the paper's second remedy, and compare."
      ]
    }
  ],
  "problems": [
    {
      "id": "rlt-npg-x1",
      "title": "A position rule with a linear knob: what the compatible critic misses, and when it costs nothing",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "AJKS §13.1–13.3 (Lemmas 13.1–13.3)",
        "url": "https://rltheorybook.github.io/rltheorybook_AJKS_V3.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>One period, no future ($\\gamma=0$). A signal $z$ with $\\mathbb E[z]=0$ and $\\mathbb E[z^2]=1$ is the state. The policy draws a position $a\\sim N(\\theta z,s^2)$ with fixed $s$. The expected reward is $\\alpha za-\\frac\\lambda2a^2$ (forecast return minus a risk charge, $\\alpha,\\lambda\\gt0$), and this is $Q(z,a)$. Write $\\varepsilon=a-\\theta z$. You may use $\\mathbb E[\\varepsilon^4]=3s^4$ and that odd moments of $\\varepsilon$ vanish.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Find the score $x(z,a)=\\frac{\\partial}{\\partial\\theta}\\log\\pi_\\theta(a\\mid z)$ and the advantage $A(z,a)$. Then solve the compatible regression $\\min_w\\mathbb E[(A-wx)^2]$.",
          "hints": [
            "Write $Q$ and $V$ in terms of $z$ and $\\varepsilon$.",
            "The regression has one regressor: $w=\\mathbb E[Ax]/\\mathbb E[x^2]$."
          ],
          "solution": "<p>$\\log\\pi_\\theta=-\\frac{(a-\\theta z)^2}{2s^2}+\\text{const}$, so $x=\\frac{\\varepsilon z}{s^2}$.</p><p>Insert $a=\\theta z+\\varepsilon$: $Q=\\alpha\\theta z^2+\\alpha z\\varepsilon-\\frac\\lambda2(\\theta^2z^2+2\\theta z\\varepsilon+\\varepsilon^2)$. Averaging over $\\varepsilon$: $V(z)=\\alpha\\theta z^2-\\frac\\lambda2(\\theta^2z^2+s^2)$. The difference is</p>$$A(z,a)=(\\alpha-\\lambda\\theta)\\,z\\varepsilon-\\frac\\lambda2(\\varepsilon^2-s^2).$$<p>$\\mathbb E[x^2]=\\frac{\\mathbb E[z^2]\\mathbb E[\\varepsilon^2]}{s^4}=\\frac1{s^2}$. In $\\mathbb E[Ax]$ the second part of $A$ gives $\\mathbb E[z]\\,\\mathbb E[(\\varepsilon^2-s^2)\\varepsilon]=0$, the first $(\\alpha-\\lambda\\theta)\\frac{\\mathbb E[z^2]\\mathbb E[\\varepsilon^2]}{s^2}=\\alpha-\\lambda\\theta$. So</p>$$w^\\star=s^2(\\alpha-\\lambda\\theta),\\qquad\\widehat A=w^\\star x=(\\alpha-\\lambda\\theta)z\\varepsilon.$$<p>(Check: $\\mathbb E[Ax]=\\alpha-\\lambda\\theta$ is the derivative of $J(\\theta)=\\alpha\\theta-\\frac\\lambda2(\\theta^2+s^2)$.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Score"
            },
            {
              "pts": 2,
              "item": "Advantage, with both parts"
            },
            {
              "pts": 1,
              "item": "$w^\\star=s^2(\\alpha-\\lambda\\theta)$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Compute the compatible error $\\mathbb E[(A-\\widehat A)^2]$. Evaluate the share of $\\mathbb E[A^2]$ that is explained for $\\alpha=0.8$, $\\lambda=2$, $\\theta=0.1$, $s=0.3$, and at the best $\\theta$ of the class. What does the second number tell you?",
          "hints": [
            "$\\mathbb E[(\\varepsilon^2-s^2)^2]=2s^4$."
          ],
          "solution": "<p>The residual is $-\\frac\\lambda2(\\varepsilon^2-s^2)$, so the error is $\\frac{\\lambda^2}4\\cdot2s^4=\\frac{\\lambda^2s^4}2$. It does not depend on $\\theta$. The explained part is $\\mathbb E[\\widehat A^2]=(\\alpha-\\lambda\\theta)^2s^2$.</p><p>Numbers: $\\alpha-\\lambda\\theta=0.6$, explained $0.36\\cdot0.09=0.0324$, error $\\frac{4\\cdot0.0081}2=0.0162$. Share explained: $\\frac{0.0324}{0.0486}=\\frac23$.</p><p>At the best $\\theta=\\alpha/\\lambda=0.4$ the explained part is zero and the share is 0, while the error is still $0.0162$. The policy is the best in the class and its advantages are not zero. They say \"take less noise\": positions close to the mean are better than positions far from it. The class cannot use this, because $s$ is fixed.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Error $\\lambda^2s^4/2$"
            },
            {
              "pts": 1,
              "item": "Shares 2/3 and 0"
            },
            {
              "pts": 1,
              "item": "Remaining advantage is the cost of exploration noise, outside the class"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "The regret lemma charges the error $\\text{err}=\\mathbb E_{z}\\mathbb E_{a\\sim\\widetilde\\pi}[A-w^\\star x]$ under a comparator $\\widetilde\\pi=N(\\widetilde\\theta z,\\widetilde s^2)$. Compute it. Evaluate it at $\\theta=0.1$, $s=0.3$ (same $\\alpha,\\lambda$) for $(\\widetilde\\theta,\\widetilde s)=(0.4,0.3)$, $(0.1,0.1)$ and $(0.4,0)$. For which comparators is the approximation error free of charge?",
          "hints": [
            "Under the comparator $a-\\theta z=(\\widetilde\\theta-\\theta)z+\\widetilde\\varepsilon$.",
            "Only the mean of $\\varepsilon^2$ under the comparator matters."
          ],
          "solution": "<p>$A-w^\\star x=-\\frac\\lambda2(\\varepsilon^2-s^2)$ with $\\varepsilon=a-\\theta z$. Under the comparator $\\mathbb E[\\varepsilon^2]=(\\widetilde\\theta-\\theta)^2+\\widetilde s^2$. Hence</p>$$\\text{err}=-\\frac\\lambda2\\big[(\\widetilde\\theta-\\theta)^2+\\widetilde s^2-s^2\\big].$$<p>With $\\lambda=2$: $(0.4,0.3)$ gives $-0.09$; $(0.1,0.1)$ gives $-(0.01-0.09)=+0.08$; $(0.4,0)$ gives $-(0.09-0.09)=0$.</p><p>The error is at most zero for every comparator with $\\widetilde s\\ge s$, in particular for all policies of the class. For them the lemma charges nothing, although the mean squared error is $0.0162$ (root $0.127$). The reason is concavity: $J$ is a concave quadratic in $\\theta$, its linearisation over-predicts the gain, and over-prediction has the harmless sign. Only comparators with less noise can have a positive error, at most $\\frac\\lambda2s^2=0.09$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Formula for err"
            },
            {
              "pts": 1,
              "item": "Values $-0.09,\\ 0.08,\\ 0$"
            },
            {
              "pts": 1,
              "item": "Free for $\\widetilde s\\ge s$, because the linear model over-predicts"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "A colleague reports \"compatible $R^2$ near zero, so the policy class is useless and training has failed\". Use (b) and (c) to correct the statement in two sentences.",
          "hints": [
            "What is the value of the share at the best policy of the class?"
          ],
          "solution": "<p>A share near zero means that no direction of the class improves the policy to first order. That is what the best policy of the class looks like, as well as a class with a badly chosen knob.</p><p>To tell the cases apart, look at what the remaining advantage depends on. Here it depends on $\\varepsilon^2$ only, the price of exploration, which vanishes when $s$ is reduced after training. If it depended on the signal or the regime, the class would be missing a knob.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Near zero is also the signature of the optimum in the class"
            },
            {
              "pts": 1,
              "item": "Inspect what the residual advantage depends on"
            }
          ]
        }
      ],
      "takeaway": "The compatible error measures what the class cannot express, not whether training has converged. It costs something only if a comparator can exploit it."
    },
    {
      "id": "rlt-npg-x2",
      "title": "How far do the states move? An exact version of the visitation bound",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Kakade & Langford (2002); AJKS Lemma 14.1",
        "url": "https://mlanthology.org/icml/2002/kakade2002icml-approximately/",
        "relation": "adapted from"
      },
      "stem": "<p>Let $\\pi_\\alpha=(1-\\alpha)\\pi+\\alpha\\pi'$ be a CPI mixture: at every step, independently, play $\\pi'$ with probability $\\alpha$. Lemma 14.1 gives $\\|d_\\mu^{\\pi_\\alpha}-d_\\mu^\\pi\\|_1\\le\\frac{2\\alpha\\gamma}{1-\\gamma}$. This exceeds 2, the largest possible distance, as soon as $\\alpha\\gt\\frac{1-\\gamma}\\gamma$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Prove the sharper bound $$\\big\\|d_\\mu^{\\pi_\\alpha}-d_\\mu^\\pi\\big\\|_1\\le\\frac{2\\alpha\\gamma}{1-\\gamma(1-\\alpha)}.$$ Show that it never exceeds 2 and that it implies Lemma 14.1.",
          "hints": [
            "Condition on the event that none of the first $h$ steps used $\\pi'$. What is its probability, and what is the distribution of $s_h$ given the event?",
            "$(1-\\gamma)\\sum_h\\gamma^h(1-\\alpha)^h=\\frac{1-\\gamma}{1-\\gamma(1-\\alpha)}$."
          ],
          "solution": "<p>The state $s_h$ depends on the actions at steps $0,\\dots,h-1$. With probability $(1-\\alpha)^h$ all of them came from $\\pi$. The coins are independent of the states, so given this event $s_h$ has the distribution $\\mathbb P_h^\\pi$. Therefore</p>$$\\mathbb P_h^{\\pi_\\alpha}=(1-\\alpha)^h\\,\\mathbb P_h^\\pi+\\big(1-(1-\\alpha)^h\\big)R_h$$<p>for some distribution $R_h$, and $\\|\\mathbb P_h^{\\pi_\\alpha}-\\mathbb P_h^\\pi\\|_1=(1-(1-\\alpha)^h)\\|R_h-\\mathbb P_h^\\pi\\|_1\\le2(1-(1-\\alpha)^h)$. Average with the weights $(1-\\gamma)\\gamma^h$:</p>$$\\big\\|d_\\mu^{\\pi_\\alpha}-d_\\mu^\\pi\\big\\|_1\\le2\\Big(1-\\frac{1-\\gamma}{1-\\gamma(1-\\alpha)}\\Big)=\\frac{2\\alpha\\gamma}{1-\\gamma(1-\\alpha)}.$$<p>The bracket is below 1, so the bound is below 2. The denominator is $1-\\gamma+\\alpha\\gamma\\ge1-\\gamma$, which gives Lemma 14.1.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Decomposition by the event of no deviation, with independence of the coins"
            },
            {
              "pts": 1,
              "item": "Summation"
            },
            {
              "pts": 1,
              "item": "Below 2, and implies the lemma"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Show that the bound is attained: find a two-state MDP, $\\pi$ and $\\pi'$ with equality for every $\\alpha$. For $\\gamma=0.99$ give the exact distance and the value of Lemma 14.1 at $\\alpha=0.01$ and $\\alpha=0.1$. For which $\\alpha$ is the lemma accurate?",
          "hints": [
            "After the first deviation the process should never meet the old states again."
          ],
          "solution": "<p>State 1 (start) and state 2 (absorbing). In state 1 the action of $\\pi$ stays and the action of $\\pi'$ moves to state 2. Under $\\pi$ the process stays in 1: $d^\\pi=(1,0)$. Under $\\pi_\\alpha$ it is still in 1 at time $h$ with probability $(1-\\alpha)^h$, so $d^{\\pi_\\alpha}(1)=\\frac{1-\\gamma}{1-\\gamma(1-\\alpha)}$ and the $\\ell_1$ distance is $2(1-d^{\\pi_\\alpha}(1))$: equality.</p><p>$\\alpha=0.01$: $\\frac{0.0198}{0.0199}=0.995$, while the lemma gives $1.98$. $\\alpha=0.1$: $\\frac{0.198}{0.109}=1.817$, and the lemma gives $19.8$.</p><p>The two agree to first order in $\\alpha$. The ratio is $1+\\frac{\\alpha\\gamma}{1-\\gamma}$, so the lemma is accurate only if $\\alpha\\ll\\frac{1-\\gamma}\\gamma$, about $0.01$ here: less than one expected deviation per effective horizon.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Example with equality"
            },
            {
              "pts": 1,
              "item": "Numbers 0.995 against 1.98 and 1.817 against 19.8"
            },
            {
              "pts": 1,
              "item": "Accurate for $\\alpha\\ll(1-\\gamma)/\\gamma$"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "A trading state is $(z,n)$. The signal $z$ is a Markov chain that does not depend on your actions. The action is the new position, so $n_{h+1}=a_h$. Suppose $\\pi$ and $\\pi'$ choose the position from $z$ alone (they ignore $n$). Prove $\\|d_\\mu^{\\pi_\\alpha}-d_\\mu^\\pi\\|_1\\le2\\alpha\\gamma$. Why has the horizon disappeared, and which real feature of trading brings it back?",
          "hints": [
            "Write the joint distribution of $(z_h,n_h)$ with the distribution of $z_{h-1}$, which no policy changes."
          ],
          "solution": "<p>For $h\\ge1$, $\\Pr(z_h=z,n_h=n)=\\sum_{y}\\Pr(z_{h-1}=y)\\,\\pi(n\\mid y)\\,P(z\\mid y)$. The distribution of $z_{h-1}$ is the same under every policy. So</p>$$\\|\\mathbb P_h^{\\pi_\\alpha}-\\mathbb P_h^\\pi\\|_1\\le\\sum_y\\Pr(z_{h-1}=y)\\,\\|\\pi_\\alpha(\\cdot\\mid y)-\\pi(\\cdot\\mid y)\\|_1\\le2\\alpha,$$<p>and the distance is 0 for $h=0$. Averaging: $(1-\\gamma)\\sum_{h\\ge1}\\gamma^h\\,2\\alpha=2\\alpha\\gamma$.</p><p>Deviations do not accumulate. The market part does not react, and the position forgets everything except the last action. A deviation is repaired at the next step.</p><p>Memory comes back when the new position depends on the old one, as every rule with trading costs does (no-trade bands, partial adjustment), or when trades have a lasting effect on prices. Then a deviation lives for about one holding period, or for the lifetime of the impact.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "One-step formula with policy-free signal distribution"
            },
            {
              "pts": 1,
              "item": "$2\\alpha\\gamma$"
            },
            {
              "pts": 1,
              "item": "Costs (dependence on $n$) or price impact restore the memory"
            }
          ]
        }
      ],
      "takeaway": "The factor 1/(1−γ) in the state shift is the cost of deviations that are never forgotten. How long your state remembers a deviation is the number to estimate, not γ."
    },
    {
      "id": "rlt-npg-x3",
      "title": "A better first move, a worse second one: when does the surrogate lie?",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Kakade & Langford (2002); AJKS §14.1",
        "url": "https://mlanthology.org/icml/2002/kakade2002icml-approximately/",
        "relation": "motivated by"
      },
      "stem": "<p>Two states: $N$ (normal, the start) and $D$ (drawdown), $\\gamma=0.9$. In $N$, action <em>safe</em> pays $0.5$ and stays in $N$. Action <em>lever</em> pays $0.7$ and moves to $D$ with probability $0.2$, otherwise stays. In $D$ every reward is 0: <em>cut</em> returns to $N$, <em>hold</em> stays in $D$. The old policy $\\pi$ is (safe, cut). A new policy $\\pi'$ is (lever, hold). Consider the mixtures $\\pi_\\alpha=(1-\\alpha)\\pi+\\alpha\\pi'$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute $V^\\pi$, the two advantages $A^\\pi(N,\\text{lever})$ and $A^\\pi(D,\\text{hold})$, and the surrogate gain of $\\pi_\\alpha$ from the start $N$. Why does the surrogate not see the bad action?",
          "hints": [
            "$V^\\pi(N)-V^\\pi(D)=0.5$."
          ],
          "solution": "<p>$V^\\pi(N)=\\frac{0.5}{0.1}=5$ and $V^\\pi(D)=0.9\\cdot5=4.5$.</p><p>$A^\\pi(N,\\text{lever})=0.7+0.9(0.8\\cdot5+0.2\\cdot4.5)-5=0.7+4.41-5=0.11$.</p><p>$A^\\pi(D,\\text{hold})=0+0.9\\cdot4.5-4.5=-0.45$.</p><p>Under $\\pi$ the process never leaves $N$: $d^\\pi(N)=1$. The surrogate gain is $\\frac1{0.1}\\cdot\\alpha\\cdot0.11=1.1\\,\\alpha$, largest at $\\alpha=1$. The action hold is taken only in $D$, and $D$ has weight zero in the old policy's states.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Values 5 and 4.5"
            },
            {
              "pts": 2,
              "item": "Advantages 0.11 and −0.45"
            },
            {
              "pts": 1,
              "item": "Surrogate $1.1\\alpha$; $D$ has weight zero"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Find the exact change $V^{\\pi_\\alpha}(N)-V^\\pi(N)$ with the performance difference lemma. Show that it is positive exactly for $0\\lt\\alpha\\lt\\alpha_0$ with $\\alpha_0=\\frac{11}{18}$. Check $\\alpha=1$ by direct evaluation. The gain is largest at $\\alpha\\approx0.35$: compute it there and compare it with the surrogate.",
          "hints": [
            "Balance in $D$: $d(D)=\\gamma[0.2\\alpha\\,d(N)+\\alpha\\,d(D)]$.",
            "You should get $\\frac{10\\,\\alpha(0.11-0.18\\alpha)}{1-0.72\\alpha}$."
          ],
          "solution": "<p>Under $\\pi_\\alpha$: $N\\to D$ with probability $0.2\\alpha$, and $D\\to D$ with probability $\\alpha$. Balance in $D$ (the start has no mass there): $d(D)=0.9[0.2\\alpha\\,d(N)+\\alpha\\,d(D)]$, so $d(D)=\\frac{0.18\\alpha}{1-0.9\\alpha}d(N)$. With $d(N)+d(D)=1$: $d(N)=\\frac{1-0.9\\alpha}{1-0.72\\alpha}$ and $d(D)=\\frac{0.18\\alpha}{1-0.72\\alpha}$.</p><p>Lemma:</p>$$V^{\\pi_\\alpha}(N)-V^\\pi(N)=10\\,\\alpha\\,[0.11\\,d(N)-0.45\\,d(D)]=\\frac{10\\,\\alpha\\,(0.11-0.099\\alpha-0.081\\alpha)}{1-0.72\\alpha}=\\frac{10\\,\\alpha\\,(0.11-0.18\\alpha)}{1-0.72\\alpha}.$$<p>The denominator is positive on $[0,1]$. So the change is positive if and only if $0\\lt\\alpha\\lt\\frac{0.11}{0.18}=\\frac{11}{18}\\approx0.611$.</p><p>$\\alpha=1$: $\\frac{10(-0.07)}{0.28}=-2.5$. Directly: $\\pi'$ earns $0.7$ in $N$ and nothing once in $D$, so $V(N)=0.7+0.9\\cdot0.8\\,V(N)=\\frac{0.7}{0.28}=2.5=5-2.5$.</p><p>$\\alpha=0.35$: $\\frac{3.5(0.11-0.063)}{0.748}=\\frac{0.1645}{0.748}=0.220$. The surrogate promises $0.385$. At $\\alpha=1$ it promises $+1.1$ against the true $-2.5$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Visitation of the mixture"
            },
            {
              "pts": 1,
              "item": "Exact change"
            },
            {
              "pts": 1,
              "item": "$\\alpha_0=11/18$ and check at $\\alpha=1$"
            },
            {
              "pts": 1,
              "item": "0.220 against 0.385"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Theorem 14.2 suggests $\\alpha=\\frac{\\mathbb A(1-\\gamma)^2}{4\\gamma}$. With the observed maximum $\\max_s|A^\\pi(s,\\pi'(s))|$ in place of $\\frac1{1-\\gamma}$ it becomes $\\alpha=\\frac{\\mathbb A(1-\\gamma)}{4\\gamma\\max_s|A^\\pi(s,\\pi'(s))|}$. Compute both and compare them with the best $\\alpha$. Which piece of information does the second rule need that data from $\\pi$ do not contain?",
          "hints": [
            "$\\mathbb A=0.11$."
          ],
          "solution": "<p>First rule: $\\frac{0.11\\cdot0.01}{3.6}=0.00031$. Second rule: $\\frac{0.11\\cdot0.1}{3.6\\cdot0.45}=0.0068$. The best $\\alpha$ is about $0.35$, some 1,100 and 50 times larger.</p><p>The second rule needs $|A^\\pi(D,\\text{hold})|=0.45$. The old policy never visits $D$, so its data say nothing about it. The maximum observed on old data would be $0.11$. A guarantee then needs outside knowledge: a model, a stress test or a deliberate visit to $D$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "0.00031 and 0.0068 against 0.35"
            },
            {
              "pts": 1,
              "item": "The advantage in the unvisited state"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "What is the best stationary deterministic policy here, and how would you have found it by testing components separately? State the lesson for a strategy change that bundles a new entry rule with a new drawdown rule.",
          "hints": [
            "Compare (lever, cut) with $\\pi$, using the sign of $A^\\pi(N,\\text{lever})$."
          ],
          "solution": "<p>(lever, cut). Changing only the action in $N$ has advantage $0.11\\gt0$ in the only state where the policies differ, so it improves the value from every start. Directly, $V(N)=0.7+0.9(0.8V(N)+0.2\\cdot0.9V(N))=\\frac{0.7}{0.118}=5.93$. Changing only the action in $D$ has negative advantage. Holding for ever in $D$ earns nothing, so cut is right.</p><p>The bundle looked good because the data priced only its good half. A drawdown rule cannot be judged on a sample without drawdowns. Test it where it acts (simulated or historical stress periods), and report separately how often the old and the new strategy reach those states.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "(lever, cut), value 5.93"
            },
            {
              "pts": 1,
              "item": "The rule for rare states must be tested in those states"
            }
          ]
        }
      ],
      "takeaway": "The surrogate prices every change at the old policy's visit frequencies. A bad action in a state you never visited is free on paper and expensive once the new policy goes there."
    },
    {
      "id": "rlt-npg-x4",
      "title": "Pinsker, and the KL budget that theory would allow",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "Schulman et al. (2015), Theorem 1 and §4",
        "url": "https://arxiv.org/abs/1502.05477",
        "relation": "motivated by"
      },
      "stem": "<p>Notation of the lessons: $\\mathcal L_t$ is the surrogate gain, $\\epsilon=\\max_{s,a}|A_t(s,a)|$, $\\mathrm{TV}(p,q)=\\frac12\\|p-q\\|_1$, natural logarithms. TRPO's Theorem 1: $V^\\pi(\\mu)-V^{\\pi_t}(\\mu)\\ge\\mathcal L_t(\\pi)-\\frac{4\\epsilon\\gamma}{(1-\\gamma)^2}\\max_s\\mathrm{TV}(s)^2$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Prove Pinsker's inequality $\\mathrm{TV}(p,q)^2\\le\\frac12\\mathrm{KL}(p\\|q)$ for distributions on a finite set with $q\\gt0$. First do two outcomes, then reduce the general case to it.",
          "hints": [
            "For $p=(x,1-x)$ and $q=(y,1-y)$ study $f(y)=\\mathrm{KL}-2(x-y)^2$ and the sign of $f'$. Recall $y(1-y)\\le\\frac14$.",
            "Group the outcomes into $B=\\{a:p(a)\\gt q(a)\\}$ and its complement. Grouping cannot increase the KL, by the log-sum inequality."
          ],
          "solution": "<p><em>Two outcomes.</em> Here $\\mathrm{TV}=|x-y|$. Let $0\\lt x\\lt1$ and $f(y)=x\\log\\frac xy+(1-x)\\log\\frac{1-x}{1-y}-2(x-y)^2$. Then $f(x)=0$ and</p>$$f'(y)=-\\frac xy+\\frac{1-x}{1-y}+4(x-y)=(y-x)\\Big[\\frac1{y(1-y)}-4\\Big].$$<p>The bracket is nonnegative because $y(1-y)\\le\\frac14$. So $f$ falls for $y\\lt x$ and rises for $y\\gt x$, and $f\\ge f(x)=0$. The cases $x=0,1$ follow by continuity.</p><p><em>General case.</em> Let $B=\\{a:p(a)\\gt q(a)\\}$, $x=p(B)$, $y=q(B)$. Since $\\sum_a(p-q)(a)=0$, $\\|p-q\\|_1=2(x-y)$, so $\\mathrm{TV}(p,q)=x-y$. The log-sum inequality (Jensen for the convex function $t\\log t$) gives $\\sum_{a\\in B}p(a)\\log\\frac{p(a)}{q(a)}\\ge x\\log\\frac xy$, and the same for the complement. So $\\mathrm{KL}(p\\|q)\\ge\\mathrm{KL}((x,1-x)\\|(y,1-y))\\ge2(x-y)^2=2\\,\\mathrm{TV}(p,q)^2$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Two-outcome case by the sign of the derivative"
            },
            {
              "pts": 1,
              "item": "$\\mathrm{TV}=p(B)-q(B)$"
            },
            {
              "pts": 1,
              "item": "Grouping by the log-sum inequality"
            },
            {
              "pts": 1,
              "item": "Conclusion"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Suppose the KL is the same in all states, equal to a small $\\delta$, and the surrogate gain of the best step is $\\mathcal L=\\frac{a\\sqrt{2\\delta}}{1-\\gamma}$ with $a=\\sqrt{\\mathbb E[A_t^2]}$ (the linearised trust region step for a tabular policy). Use (a) in Theorem 1 and find the $\\delta$ with the largest guaranteed gain. Evaluate it for $\\gamma=0.99$ in the most favourable case $a=\\epsilon$. What does the bound say at the usual $\\delta=0.01$?",
          "hints": [
            "The guarantee is $\\frac{a\\sqrt{2\\delta}}{1-\\gamma}-\\frac{2\\epsilon\\gamma\\delta}{(1-\\gamma)^2}$. Use $u=\\sqrt{2\\delta}$."
          ],
          "solution": "<p>With $\\mathrm{TV}^2\\le\\frac\\delta2$ the penalty is $\\frac{2\\epsilon\\gamma\\delta}{(1-\\gamma)^2}$. With $u=\\sqrt{2\\delta}$ the guarantee is $\\frac{au}{1-\\gamma}-\\frac{\\epsilon\\gamma u^2}{(1-\\gamma)^2}$, a concave quadratic with maximiser $u^\\star=\\frac{a(1-\\gamma)}{2\\epsilon\\gamma}$. So</p>$$\\delta^\\star=\\frac{(u^\\star)^2}2=\\frac{a^2(1-\\gamma)^2}{8\\epsilon^2\\gamma^2},\\qquad\\text{guaranteed gain }\\frac{a^2}{4\\epsilon\\gamma}.$$<p>For $a=\\epsilon$ and $\\gamma=0.99$: $\\delta^\\star=\\frac{10^{-4}}{8(0.9801)}=1.28\\times10^{-5}$, with a guaranteed gain of $0.25\\,\\epsilon$. The paper's setting $\\delta=0.01$ is 784 times larger.</p><p>At $\\delta=0.01$: $u=0.1414$, promised gain $14.1\\,\\epsilon$, penalty $\\frac{2(0.99)(0.01)}{10^{-4}}\\epsilon=198\\,\\epsilon$. The bound is $-184\\,\\epsilon$: it certifies nothing. With the paper's own constant ($\\mathrm{TV}^2\\le\\mathrm{KL}$) the best $\\delta$ would be a quarter as large and the guaranteed gain half as large. The practical radius is a tuned number, not a consequence of the theorem.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Penalty with Pinsker"
            },
            {
              "pts": 2,
              "item": "$\\delta^\\star$ and the guaranteed gain"
            },
            {
              "pts": 1,
              "item": "$1.28\\times10^{-5}$, factor 784"
            },
            {
              "pts": 1,
              "item": "Bound about $-184\\epsilon$ at $\\delta=0.01$, with the conclusion"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "A KL budget does not control probability ratios. An action has old probability $10^{-4}$ and new probability $0.01$; the other actions are scaled proportionally. Compute $\\mathrm{KL}(\\pi_t\\|\\pi)$, the TV and the ratio, and $\\mathbb E_{\\pi_t}[(\\varrho-1)^2]$. Does the step pass $\\delta=0.01$? What would the PPO clip do with it, and why does the difference matter for estimation?",
          "hints": [
            "With proportional scaling only two outcomes matter: the action and the rest.",
            "For two outcomes $\\mathbb E_{\\pi_t}[(\\varrho-1)^2]=\\frac{(x-y)^2}{y(1-y)}$ with old probability $y$ and new probability $x$."
          ],
          "solution": "<p>$\\mathrm{KL}(\\pi_t\\|\\pi)=0.9999\\log\\frac{0.9999}{0.99}+0.0001\\log\\frac{0.0001}{0.01}=0.00995-0.00046=0.0095$. $\\mathrm{TV}=0.0099$. Ratio $=100$. $\\mathbb E_{\\pi_t}[(\\varrho-1)^2]=\\frac{0.0099^2}{0.0001\\cdot0.9999}=0.98$.</p><p>The step passes the budget $0.01$. In the PPO objective, if the advantage of the action is positive, its gradient would have stopped at a ratio of $1.2$, that is at probability $0.00012$. (The clip only stops the pull of that sample; other samples can still push the ratio further.)</p><p>For estimation: the surrogate from old data multiplies an advantage estimate by 100 for an action seen once in 10,000 decisions. The variance of the ratio is about 1, and all of it comes from those rare samples. The policy change is safe in the sense of the theorem and almost impossible to evaluate from the data. KL protects against state shift, a limit on the ratio protects against estimation noise.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "KL 0.0095, TV 0.0099, ratio 100"
            },
            {
              "pts": 1,
              "item": "Passes the KL budget; the clip switches off at 0.00012"
            },
            {
              "pts": 1,
              "item": "Different protections: state shift against variance"
            }
          ]
        }
      ],
      "takeaway": "Pinsker turns a KL budget into a bound on the state shift, but the certified budget at γ = 0.99 is near 1e-5. In practice δ is tuned, and it does not limit the ratios on which the estimate rests."
    },
    {
      "id": "rlt-npg-x5",
      "title": "Clipping is not a trust region: one big step and one shared parameter",
      "points": 14,
      "difficulty": 2,
      "source": {
        "label": "Wang, He, Wen & Tan (2019) — Truly proximal policy optimization, Theorems 2–3; Hsu et al. (2020)",
        "url": "https://arxiv.org/abs/1903.07940",
        "relation": "motivated by"
      },
      "stem": "<p>Per-sample objective $\\min\\{\\varrho A,\\operatorname{clip}(\\varrho)A\\}$ with $\\varepsilon=0.2$. Recall that a sample's gradient is zero once $\\varrho\\gt1.2$ with $A\\gt0$, or $\\varrho\\lt0.8$ with $A\\lt0$. In (b) and (c) there are two actions with advantages $+1$ (good) and $-1$ (bad), and the old policy gives each probability $\\frac12$. All expectations are exact.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "<em>If the clip did hold.</em> Suppose $1-\\varepsilon\\le\\varrho(a)\\le1+\\varepsilon$ for <em>every</em> action in a state. Prove $\\mathrm{KL}(\\pi_t\\|\\pi)\\le-\\frac12\\log(1-\\varepsilon^2)$, find a case of equality, and evaluate the bound for $\\varepsilon=0.2$.",
          "hints": [
            "$\\mathrm{KL}(\\pi_t\\|\\pi)=\\mathbb E_{\\pi_t}[-\\log\\varrho]$ and $\\mathbb E_{\\pi_t}[\\varrho]=1$.",
            "A convex function on an interval lies below its chord."
          ],
          "solution": "<p>$-\\log\\varrho$ is convex, so on $[1-\\varepsilon,1+\\varepsilon]$ it lies below its chord:</p>$$-\\log\\varrho\\le-\\frac{1+\\varepsilon-\\varrho}{2\\varepsilon}\\log(1-\\varepsilon)-\\frac{\\varrho-1+\\varepsilon}{2\\varepsilon}\\log(1+\\varepsilon).$$<p>Take the expectation under $\\pi_t$ and use $\\mathbb E[\\varrho]=1$: both weights become $\\frac12$. So $\\mathrm{KL}(\\pi_t\\|\\pi)\\le-\\frac12[\\log(1-\\varepsilon)+\\log(1+\\varepsilon)]=-\\frac12\\log(1-\\varepsilon^2)$.</p><p>Equality if $\\varrho$ takes only the two end values, each with probability $\\frac12$: two actions with old probabilities $\\frac12,\\frac12$ and new ones $\\frac{1+\\varepsilon}2,\\frac{1-\\varepsilon}2$. For $\\varepsilon=0.2$: $-\\frac12\\log0.96=0.0204$. (Theorem 3 of Wang et al. finds an unbounded KL under a weaker condition: there only the ratio of the sampled action is kept in the interval, not the ratio of every action.)</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Chord bound"
            },
            {
              "pts": 1,
              "item": "Expectation with $\\mathbb E[\\varrho]=1$"
            },
            {
              "pts": 1,
              "item": "Equality case and 0.0204"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "<em>One large step.</em> One state, $p=\\sigma(\\theta)=\\frac1{1+e^{-\\theta}}$ is the probability of the good action, start $\\theta=0$. (i) Compute the gradient of the clipped objective at $\\theta=0$ and the policy after one gradient step of size $\\eta=10$. (ii) What is the gradient there, and what do all further epochs do? (iii) Replace the clip by the penalty $-\\beta\\,\\mathrm{KL}(\\pi_t\\|\\pi)$ with $\\beta=1$. Where does ascent settle?",
          "hints": [
            "Near $\\theta=0$ the objective is $p\\cdot1+(1-p)(-1)=2p-1$.",
            "$\\frac{\\partial}{\\partial\\theta}\\mathrm{KL}(\\pi_t\\|\\pi_\\theta)=p-\\frac12$."
          ],
          "solution": "<p>(i) With old probabilities $\\frac12$, the unclipped objective is $\\frac12(2p)-\\frac12\\cdot2(1-p)=2p-1$. Its derivative is $2p(1-p)=\\frac12$ at $\\theta=0$. After the step $\\theta=5$ and $p=0.9933$. The ratios are $1.987$ and $0.0134$, and the KL is $-\\frac12\\log(4p(1-p))=1.81$, about 90 times the value in (a).</p><p>(ii) Both samples are beyond their edge in the desired direction, so the gradient is exactly zero. All further epochs leave the policy there. The objective has no preference between $p=0.6$ and $p=0.9933$.</p><p>(iii) The gradient is $2p(1-p)-(p-\\frac12)$. At $p=0.9933$ it is $0.013-0.493\\lt0$: the penalty pulls back. It vanishes where $2p(1-p)=p-\\frac12$, that is $2p^2-p-\\frac12=0$, $p=\\frac{1+\\sqrt5}4\\approx0.809$. (Ascent with a step size of 10 may still jump around. With small steps it converges there from both sides.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Gradient $\\frac12$, $p=0.9933$"
            },
            {
              "pts": 1,
              "item": "Zero gradient: no way back"
            },
            {
              "pts": 2,
              "item": "Penalty restores the pull; fixed point $(1+\\sqrt5)/4$"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "<em>Small steps, shared parameter.</em> Two states, visited equally often, share $\\theta$: the good action has probability $\\sigma(\\theta)$ in state 1 and $\\sigma(5\\theta)$ in state 2. Start at $\\theta=0$ and follow the exact gradient of the clipped objective with infinitely small steps. Where does the flow stop? Give both probabilities, the ratio of the good action in state 2, and the KL in state 2. Compare with (a).",
          "hints": [
            "State 2 reaches its edge first. Does the flow stop there?",
            "$\\sigma(5\\log1.5)=\\frac{1.5^5}{1+1.5^5}$."
          ],
          "solution": "<p>In each state both samples are active while $p\\lt0.6$ and inactive afterwards (the ratios of the two actions reach $1.2$ and $0.8$ together). State 2 reaches $p=0.6$ at $\\theta=\\frac15\\log1.5=0.081$. State 1 is still active and its gradient $\\frac12\\cdot2p(1-p)$ is positive, so $\\theta$ keeps growing until $\\sigma(\\theta)=0.6$, that is $\\theta=\\log1.5=0.405$. Then the gradient is zero and the flow stops.</p><p>State 1: $p=0.6$, ratio $1.2$, KL $0.0204$. State 2: $p=\\frac{7.594}{8.594}=0.884$, ratio $1.767$, KL $-\\frac12\\log(4\\cdot0.884\\cdot0.116)=0.444$. That is 22 times the bound in (a).</p><p>The clip removes the pull of state 2's own samples but does not resist the pull of state 1. No large step and no noise are needed. In a network every parameter is shared, so this is the normal case.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "State 2 becomes inactive, the flow continues"
            },
            {
              "pts": 1,
              "item": "Stops at $\\theta=\\log1.5$"
            },
            {
              "pts": 1,
              "item": "0.6 and 0.884, ratio 1.767"
            },
            {
              "pts": 1,
              "item": "KL 0.444 and the comparison"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Name two things you would log per update to detect these two failures, and one change to the algorithm that addresses both.",
          "hints": [
            "The clip fraction alone does not tell how far beyond the edge a ratio is."
          ],
          "solution": "<p>Log the largest ratio (or a high quantile) and the average and maximum KL over a fixed set of states. The clip fraction says how many samples are beyond the edge, not how far.</p><p>Change: stop the epochs as soon as the measured KL exceeds a target, and undo or shorten the last step if it overshot. A KL penalty also works, because its gradient grows with the distance and acts on every sample, including states whose samples are satisfied.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Ratio quantiles or maximum, and KL"
            },
            {
              "pts": 1,
              "item": "KL-based early stopping with backtracking, or a KL penalty"
            }
          ]
        }
      ],
      "takeaway": "The clip switches a sample's pull off. It never pulls back, and it does not resist other samples. Closeness comes from small steps, few epochs and monitoring of the KL."
    },
    {
      "id": "rlt-npg-x6",
      "title": "Choosing λ when the value model misses a persistent signal",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "Schulman et al. (2016) — High-dimensional continuous control using generalized advantage estimation, §3",
        "url": "https://arxiv.org/abs/1506.02438",
        "relation": "motivated by"
      },
      "stem": "<p>The lesson gives the mean of the GAE estimate for a value function $V=V^\\pi+e$: $$\\mathbb E[\\widehat A_t\\mid s_t=s,a_t=a]=A^\\pi(s,a)-e(s)+\\gamma(1-\\lambda)\\sum_{l\\ge0}(\\gamma\\lambda)^l\\,\\mathbb E[e(s_{t+l+1})\\mid s_t=s,a_t=a].$$ You compare two actions, $a$ and $b$, in a state $s$. The value model does not know a slowly decaying effect of the action. After action $a$ the expected error is $\\mathbb E[e(s_{t+l+1})]=m_a\\rho^l$, after $b$ it is $m_b\\rho^l$, with $0\\le\\rho\\le1$. Put $\\Delta=m_b-m_a$ and let $\\gamma=0.99$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Show that the estimated difference between $b$ and $a$ has bias $B(\\lambda)=\\frac{\\gamma(1-\\lambda)\\Delta}{1-\\gamma\\lambda\\rho}$. For $\\Delta=0.5$ compute it at $\\lambda=0$ and $\\lambda=0.95$, for $\\rho=0.9$ and for $\\rho=1$. What do you conclude about persistent errors?",
          "hints": [
            "Geometric series."
          ],
          "solution": "<p>The terms $A^\\pi$ and $-e(s)$ aside, the difference of the sums is $\\gamma(1-\\lambda)\\sum_l(\\gamma\\lambda)^l\\Delta\\rho^l=\\frac{\\gamma(1-\\lambda)\\Delta}{1-\\gamma\\lambda\\rho}$. The term $-e(s)$ is the same for both actions and cancels.</p><p>$\\lambda=0$: $0.99\\cdot0.5=0.495$ for every $\\rho$. $\\lambda=0.95$: the numerator is $0.99\\cdot0.05\\cdot0.5=0.02475$. For $\\rho=0.9$ the denominator is $1-0.84645=0.15355$ and $B=0.161$. For $\\rho=1$ it is $1-0.9405=0.0595$ and $B=0.416$.</p><p>GAE looks about $\\frac1{1-\\gamma\\lambda}\\approx17$ steps ahead with real rewards. An error that decays within that window is mostly removed. An error that persists is still there when the bootstrap takes over, and $\\lambda=0.95$ removes only 16% of it.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Formula, with the state term cancelling"
            },
            {
              "pts": 1,
              "item": "0.495, 0.161, 0.416"
            },
            {
              "pts": 1,
              "item": "Persistence compared with the window 1/(1−γλ)"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "<em>Variance.</em> Take first $V=V^\\pi$. Show that the residuals $\\delta_t,\\delta_{t+1},\\dots$ are uncorrelated given $(s_t,a_t)$. If each has variance $\\sigma^2$, find $\\operatorname{Var}(\\widehat A_t\\mid s_t,a_t)$ and evaluate it for $\\lambda=0,\\,0.95,\\,1$. (For a small error $e$ we keep the same formula as an approximation.)",
          "hints": [
            "For $l\\ge1$, what is $\\mathbb E[\\delta_{t+l}\\mid\\text{history up to }s_{t+l}]$ when $a_{t+l}\\sim\\pi$?"
          ],
          "solution": "<p>With $V=V^\\pi$: given $s_{t+l}$ and the past, $\\mathbb E[\\delta_{t+l}]=\\mathbb E_{a\\sim\\pi}[Q^\\pi(s_{t+l},a)]-V^\\pi(s_{t+l})=0$ for $l\\ge1$. For $j\\lt l$ the residual $\\delta_{t+j}$ is a function of the history up to $s_{t+j+1}$, hence up to $s_{t+l}$. So $\\mathbb E[(\\delta_{t+j}-\\mathbb E\\delta_{t+j})\\,\\delta_{t+l}]=\\mathbb E\\big[(\\delta_{t+j}-\\mathbb E\\delta_{t+j})\\,\\mathbb E[\\delta_{t+l}\\mid\\text{history}]\\big]=0$. The residuals are martingale differences.</p><p>Therefore $\\operatorname{Var}(\\widehat A_t)=\\sum_l(\\gamma\\lambda)^{2l}\\sigma^2=\\frac{\\sigma^2}{1-(\\gamma\\lambda)^2}$.</p><p>$\\lambda=0$: $\\sigma^2$. $\\lambda=0.95$: $\\frac{\\sigma^2}{1-0.8845}=8.66\\,\\sigma^2$. $\\lambda=1$: $\\frac{\\sigma^2}{0.0199}=50.3\\,\\sigma^2$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Conditional mean zero and uncorrelatedness"
            },
            {
              "pts": 1,
              "item": "Variance formula"
            },
            {
              "pts": 1,
              "item": "1, 8.66 and 50.3"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "You have $n$ independent estimates for each action, with $\\sigma=1$, $\\rho=0.9$ and $\\Delta=0.5$. Write the mean squared error of the estimated difference and compute it for $\\lambda\\in\\{0,0.95,1\\}$ and $n\\in\\{100,10{,}000\\}$. Which $\\lambda$ wins in each case? How should the best $\\lambda$ change with the amount of data?",
          "hints": [
            "$\\text{MSE}=B(\\lambda)^2+\\frac{2\\operatorname{Var}}n$."
          ],
          "solution": "<p>$\\text{MSE}=B(\\lambda)^2+\\frac2{n(1-(\\gamma\\lambda)^2)}$.</p><table><thead><tr><th>$\\lambda$</th><th>$B^2$</th><th>$n=100$</th><th>$n=10{,}000$</th></tr></thead><tbody><tr><td>0</td><td>0.2450</td><td>0.265</td><td>0.245</td></tr><tr><td>0.95</td><td>0.0260</td><td>0.199</td><td>0.0277</td></tr><tr><td>1</td><td>0</td><td>1.005</td><td>0.0101</td></tr></tbody></table><p>With 100 samples $\\lambda=0.95$ wins among the three, and $\\lambda=1$ is worst by far. With 10,000 samples $\\lambda=1$ wins. Averaging removes variance and not bias, so the best $\\lambda$ moves towards 1 as data grow. (On a fine grid the minimum is at $\\lambda\\approx0.89$ for $n=100$ and $\\lambda\\approx0.991$ for $n=10{,}000$.)</p><p>A fixed \"standard\" $\\lambda=0.95$ is a statement about sample size and critic quality, not a constant of nature.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "MSE formula"
            },
            {
              "pts": 2,
              "item": "Table"
            },
            {
              "pts": 1,
              "item": "Best $\\lambda$ rises with $n$"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "The policy trades a signal that pays off over 60 days. The critic was fitted on a book that seldom held such positions. Which $\\lambda$ do the usual defaults ($\\gamma=0.99$, $\\lambda=0.95$) leave you with in terms of days, and what goes wrong? Give two remedies other than setting $\\lambda=1$.",
          "hints": [
            "$\\frac1{1-\\gamma\\lambda}$."
          ],
          "solution": "<p>The window is $\\frac1{1-0.9405}\\approx17$ days. Costs are paid at once and show up in full. Most of the gain lies beyond the window and must come from the critic, which has not learned it. The estimated advantage of entering is too low, consistently and with little variance, so the policy learns not to trade the slow signal. More data of the same kind do not help.</p><p>Remedies: give the critic the missing state variables (signal, age of the position) and data in which such positions are held, for instance by starting simulated episodes from them. Or put the expected remaining alpha into the reward as a potential $\\gamma\\Phi(s')-\\Phi(s)$, which leaves the advantages unchanged and shortens the delay. A coarser time step also lengthens the window in days.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "About 17 days; costs seen, gains missed"
            },
            {
              "pts": 1,
              "item": "Two valid remedies"
            }
          ]
        }
      ],
      "takeaway": "GAE replaces the critic by real rewards for about 1/(1−γλ) steps. If the critic's error outlives that window, λ = 0.95 gives a precise answer to the wrong question."
    },
    {
      "id": "rlt-npg-x7",
      "title": "A KL budget for a trading rule: what it limits and what it does not",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "AJKS §14.2; Schulman et al. (2015), §4 and Appendix C",
        "url": "https://arxiv.org/abs/1502.05477",
        "relation": "motivated by"
      },
      "stem": "<p>Signals $z\\in\\mathbf R^2$ have mean zero and covariance $\\Sigma$. The policy draws a position (in units of capital) $a\\sim N(\\theta^\\top z,s^2)$ with fixed $s$. The one-period objective is $J(\\theta)=\\mathbb E[(\\alpha^\\top z)a-\\frac\\lambda2a^2]$. Signals do not depend on the actions. Numbers: $$\\Sigma=\\begin{pmatrix}1&0.5\\\\0.5&1\\end{pmatrix},\\quad\\alpha=\\begin{pmatrix}0.04\\\\0.02\\end{pmatrix},\\quad\\lambda=2,\\quad s=0.01,\\quad\\delta=0.01,\\quad\\theta_0=0.$$</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Show that the average KL between the policies $\\theta$ and $\\theta+\\Delta$ is <em>exactly</em> $\\frac{\\Delta^\\top\\Sigma\\Delta}{2s^2}$, in either order. Express a budget $\\delta$ as a limit on the root-mean-square (RMS) change of the mean position, and evaluate it.",
          "hints": [
            "$\\mathrm{KL}(N(m_1,s^2)\\|N(m_2,s^2))=\\frac{(m_1-m_2)^2}{2s^2}$."
          ],
          "solution": "<p>At a given $z$ the means differ by $\\Delta^\\top z$, so the KL is $\\frac{(\\Delta^\\top z)^2}{2s^2}$, symmetric in the two policies. Averaging: $\\frac{\\Delta^\\top\\mathbb E[zz^\\top]\\Delta}{2s^2}=\\frac{\\Delta^\\top\\Sigma\\Delta}{2s^2}$. So the quadratic approximation of the lesson is exact here, with $F=\\Sigma/s^2$.</p><p>$\\sqrt{\\Delta^\\top\\Sigma\\Delta}$ is the RMS change of the mean position. The budget reads $\\text{RMS change}\\le s\\sqrt{2\\delta}=0.01\\cdot0.1414=0.00141$, that is $0.14\\%$ of capital per update. The unit is the exploration noise: halving $s$ halves the allowed change.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Exact KL, symmetric"
            },
            {
              "pts": 1,
              "item": "$s\\sqrt{2\\delta}=0.14\\%$ of capital"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Compute $g=\\nabla J(\\theta)$ and the natural direction $F^{-1}g$. Derive the trust region step and evaluate it at $\\theta_0$. Which matrix has cancelled, and what would the ordinary gradient have done?",
          "hints": [
            "$J(\\theta)=\\alpha^\\top\\Sigma\\theta-\\frac\\lambda2(\\theta^\\top\\Sigma\\theta+s^2)$.",
            "$\\Delta^\\star=\\sqrt{2\\delta/(g^\\top F^{-1}g)}\\,F^{-1}g$."
          ],
          "solution": "<p>$g=\\Sigma(\\alpha-\\lambda\\theta)=\\Sigma u$ with $u=\\alpha-\\lambda\\theta$. $F^{-1}g=s^2\\Sigma^{-1}\\Sigma u=s^2u$. And $g^\\top F^{-1}g=s^2u^\\top\\Sigma u$. So</p>$$\\Delta^\\star=\\sqrt{\\frac{2\\delta}{s^2u^\\top\\Sigma u}}\\;s^2u=s\\sqrt{2\\delta}\\,\\frac{u}{\\sqrt{u^\\top\\Sigma u}}.$$<p>At $\\theta_0=0$: $u=(0.04,0.02)$, $u^\\top\\Sigma u=0.0016+0.0004+2(0.5)(0.0008)=0.0028$, root $0.0529$. $\\Delta^\\star=0.001414\\,(0.756,0.378)=(0.00107,0.00053)$.</p><p>The covariance $\\Sigma$ has cancelled from the direction. Since $u=\\lambda(\\theta^\\star-\\theta)$ with $\\theta^\\star=\\alpha/\\lambda$, the step goes straight to the optimum. The ordinary gradient $\\Sigma u=(0.05,0.04)$ mixes the two signals because they are correlated, and would change with their scaling.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$g=\\Sigma u$"
            },
            {
              "pts": 1,
              "item": "$F^{-1}g=s^2u$"
            },
            {
              "pts": 1,
              "item": "Step $(0.00107,0.00053)$"
            },
            {
              "pts": 1,
              "item": "$\\Sigma$ cancels; the plain gradient is tilted by the correlation"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "How many updates does the rule need to reach $\\theta^\\star=\\alpha/\\lambda$ from $\\theta_0=0$? What does it do near $\\theta^\\star$, and how does TRPO's line search repair that?",
          "hints": [
            "The distance in the $\\Sigma$ norm falls by $s\\sqrt{2\\delta}$ per update."
          ],
          "solution": "<p>$\\theta^\\star=(0.02,0.01)$ and $\\sqrt{\\theta^{\\star\\top}\\Sigma\\theta^\\star}=0.02646$. Each step covers $0.001414$ in the same direction, so $0.02646/0.001414=18.7$: 19 updates to pass the optimum.</p><p>The step length does not shrink with the gradient. Near $\\theta^\\star$ the rule jumps from one side to the other, with errors of up to one step. The line search shortens a step whose surrogate gain is not positive. Here states do not depend on actions, so the surrogate is the true objective, and the search stops the overshooting.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "18.7, so 19 updates"
            },
            {
              "pts": 1,
              "item": "Oscillation with constant length; the line search shortens the step"
            }
          ]
        },
        {
          "label": "d",
          "points": 4,
          "prompt": "A risk manager says: \"The KL budget of $0.01$ is our turnover limit.\" Let $z$ be Gaussian and let each signal have autocorrelation $0.95$ per day, $\\Sigma_1=\\mathbb E[z_tz_{t-1}^\\top]=0.95\\,\\Sigma$. (i) Compute the expected one-off trade $\\mathbb E|\\Delta^\\top z|$ caused by one update. (ii) Compute the expected daily turnover $\\mathbb E|a_t-a_{t-1}|$ of the final rule $\\theta^\\star$ with and without the exploration noise. (iii) Correct the statement.",
          "hints": [
            "For $X\\sim N(0,v)$, $\\mathbb E|X|=\\sqrt{2v/\\pi}$.",
            "$\\operatorname{Var}(\\theta^\\top(z_t-z_{t-1}))=2(1-0.95)\\,\\theta^\\top\\Sigma\\theta$, and the noise adds $2s^2$."
          ],
          "solution": "<p>(i) RMS change $0.001414$, so $\\mathbb E|\\Delta^\\top z|=0.798\\cdot0.001414=0.00113$: $0.11\\%$ of capital, once per update.</p><p>(ii) $\\theta^{\\star\\top}\\Sigma\\theta^\\star=0.0007$. The signal part of the variance is $2\\cdot0.05\\cdot0.0007=0.00007$, the noise part $2\\cdot0.0001=0.0002$. Without noise: $0.798\\sqrt{0.00007}=0.0067$, or $0.67\\%$ per day. With noise: $0.798\\sqrt{0.00027}=0.0131$, or $1.31\\%$ per day.</p><p>(iii) The KL budget compares two <em>rules</em> on the same day. Turnover compares one rule on two days. The running turnover is six to twelve times the one-off trade of an update here, recurs daily, and does not depend on $\\delta$ at all. It depends on the size of $\\theta$, the persistence of the signals and the noise $s$. A turnover limit belongs in the objective as a cost, with the current position in the state. The exploration noise should be reduced or drawn once and held, since here it causes about half of the turnover.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$0.11\\%$"
            },
            {
              "pts": 2,
              "item": "$0.67\\%$ and $1.31\\%$"
            },
            {
              "pts": 1,
              "item": "Rule change against position change; costs belong in the reward"
            }
          ]
        }
      ],
      "takeaway": "For a Gaussian rule the KL budget is an RMS limit on the change of target positions, in units of the exploration noise. It limits how fast the rule learns, not how much it trades."
    }
  ]
}
);
