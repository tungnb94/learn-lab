LAB.module("rl-theory", {
  "id": "rlt-sample",
  "order": 2,
  "title": "Sample complexity with a generative model",
  "summary": "AJKS chapter 2: how many simulated transitions are needed to plan well when the transition model is unknown. Concentration, the simulation lemma, why estimating $V^\\star$ is cheaper than learning the model, and where the $1/(1-\\gamma)^3$ rate comes from. The equity-QR thread: what a few months of regime data can and cannot support, and why a good value estimate and a good policy are different claims.",
  "sources": [
    {
      "label": "Agarwal, Jiang, Kakade & Sun — Reinforcement Learning: Theory and Algorithms, ch. 2 and Appendix A",
      "url": "https://rltheorybook.github.io/"
    },
    {
      "label": "Gheshlaghi Azar, Munos & Kappen (2013) — Minimax PAC bounds on the sample complexity of reinforcement learning with a generative model",
      "url": "https://doi.org/10.1007/s10994-013-5368-1"
    },
    {
      "label": "Agarwal, Kakade & Yang (2020) — Model-based reinforcement learning with a generative model is minimax optimal",
      "url": "https://arxiv.org/abs/1906.03804"
    },
    {
      "label": "Lobel & Parr (2024) — An optimal tightness bound for the simulation lemma",
      "url": "https://arxiv.org/abs/2406.16249"
    },
    {
      "label": "Stanford CS234 (Winter 2026), lecture 3: model-free policy evaluation and certainty equivalence",
      "url": "https://web.stanford.edu/class/cs234/slides/lecture3post.pdf"
    }
  ],
  "lessons": [
    {
      "id": "rlt-sample-1",
      "title": "Concentration, the simulation lemma and the naive model-based bound",
      "minutes": 90,
      "links": [
        {
          "label": "AJKS Appendix A (Lemmas A.1, A.6, Proposition A.8) and §2.1",
          "url": "https://rltheorybook.github.io/"
        },
        {
          "label": "CS234 lecture 3, slides \"Certainty Equivalence V^π MLE MDP Model Estimates\" and the worked example",
          "url": "https://web.stanford.edu/class/cs234/slides/lecture3post.pdf"
        },
        {
          "label": "CS234 lecture 12, slides 15–16: the simulation lemma by recursion",
          "url": "https://web.stanford.edu/class/cs234/slides/lecture12post.pdf"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>Hoeffding uses only the range of the variable. Bernstein replaces the range by the variance and pays a $1/n$ term. That trade is the whole difference between this lesson and the minimax rate.</li><li>The simulation lemma is an exact identity: $Q^\\pi-\\widehat Q^\\pi=\\gamma(I-\\gamma\\widehat P^\\pi)^{-1}(P-\\widehat P)V^\\pi$. The resolvent belongs to one model and the value to the other. Swapping the roles gives a second, equally valid identity.</li><li>Count the factors of $1/(1-\\gamma)$: one from the resolvent, one from $\\|V^\\pi\\|_\\infty$. Squared, they give $1/(1-\\gamma)^4$ in the sample size.</li><li>Proposition 2.1 has a factor $\\gamma$ in its sample count. It cannot serve the first bullet (model accuracy): as $\\gamma\\to0$ the count goes to zero while the claim still asks for $\\|P-\\widehat P\\|_1\\le(1-\\gamma)^2\\epsilon$. Drop the factor for that bullet.</li></ul><h3>Predict before you read</h3><ol><li>The $\\ell_1$ error of an empirical distribution on $|\\mathcal S|$ points grows like $\\sqrt{|\\mathcal S|/N}$. Which step of the proof brings $|\\mathcal S|^2|\\mathcal A|$ into the total sample size?</li><li>The model is wrong only in a state the policy never visits. What does the identity say about the value error at the start state?</li><li>The bound holds for all policies at once. Where was that used, and where was it wasted?</li></ol><h3>Leave with</h3><p>Value error = (discounted visits under one model) × (one-step prediction error of the other model's value function). Everything in the chapter is a better bound on one of these two factors.</p><h3>Equity-QR angle</h3><p>Any backtest on a fitted simulator (fill model, impact model, regime model) is a $\\widehat Q^\\pi$. The identity says which model errors matter: those in states the policy visits, in directions the value function cares about.</p>"
    },
    {
      "id": "rlt-sample-2",
      "title": "Sublinear sample complexity: why you need not learn the model",
      "minutes": 75,
      "links": [
        {
          "label": "AJKS §2.2 (Proposition 2.4, Lemma 2.5)",
          "url": "https://rltheorybook.github.io/"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>$V^\\star$ is one fixed vector, chosen before the data. So $(P-\\widehat P)V^\\star$ is an average of bounded scalars for each $(s,a)$, and Hoeffding plus a union bound over $|\\mathcal S||\\mathcal A|$ pairs is enough. No $\\ell_1$ norm appears.</li><li>The component-wise bounds (Lemma 2.5) sandwich $Q^\\star-\\widehat Q^\\star$ between two resolvents applied to the <em>same</em> vector $(P-\\widehat P)V^\\star$. This removes the data-dependent $\\widehat V^\\star$ from the concentration step.</li><li>In the printed proof of the second claim the resolvent should be that of $\\widehat\\pi^\\star$ throughout, and a factor $(1-\\gamma)$ on one line does not belong there. Redo that proof by hand.</li><li>The remark on executing $\\widehat\\pi^\\star$ should be about $Q^{\\widehat\\pi^\\star}$ in the true MDP, and the Q-error amplification lemma gives $\\|Q^\\star-Q^{\\widehat\\pi^\\star}\\|_\\infty\\le2\\gamma\\Delta_{\\delta,N}/(1-\\gamma)$, with the factor 2.</li></ul><h3>Predict before you read</h3><ol><li>With 1,000 states and 50 samples per pair, $\\widehat P$ is mostly zeros. How can $\\widehat Q^\\star$ still be accurate?</li><li>Why may Hoeffding not be applied directly to $(P-\\widehat P)\\widehat V^\\star$?</li><li>The total sample size falls from $|\\mathcal S|^2|\\mathcal A|$ to $|\\mathcal S||\\mathcal A|$. What claim of the previous lesson did we give up?</li></ol><h3>Leave with</h3><p>To plan you need $\\widehat P$ to be right against one function, not against all functions. A bad model can give a good plan.</p><h3>Equity-QR angle</h3><p>The same gap separates estimating the variance of one given portfolio from estimating $\\Sigma$. The first is easy with few observations, the second is not, and trouble starts when the portfolio is chosen with the same data.</p>"
    },
    {
      "id": "rlt-sample-3",
      "title": "Minimax rates, variance lemmas and the effective horizon",
      "minutes": 110,
      "links": [
        {
          "label": "AJKS §2.3–2.6 (Theorems 2.6, 2.8, 2.9, Lemmas 2.10–2.13)",
          "url": "https://rltheorybook.github.io/"
        },
        {
          "label": "Azar, Munos & Kappen (2013): the original upper and lower bound",
          "url": "https://doi.org/10.1007/s10994-013-5368-1"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The variance of the return satisfies its own Bellman equation, with discount $\\gamma^2$ and \"reward\" $\\gamma^2\\mathrm{Var}_P(V^\\pi)$ (Lemma 2.11). Check where a deterministic policy is used: for a stochastic policy the randomness of the action adds a term.</li><li>One-step standard deviations can each be of size $1/(1-\\gamma)$, but not at every step: their discounted sum is at most $\\sqrt{2/(1-\\gamma)^3}$, not of order $1/(1-\\gamma)^2$ (Lemma 2.12). This saves one power of the horizon in $N$.</li><li>Theorem 2.6 has two claims. The value estimate is proved in the text. The policy claim, without the extra $1/(1-\\gamma)$, is only cited (Agarwal, Kakade and Yang).</li><li>Theorem 2.9 (finite horizon) is printed with an error of order $H/\\sqrt N$. For time-dependent transitions the correct order is $H^{3/2}/\\sqrt N$: taking a maximum at every stage makes the stage errors add up instead of averaging out.</li><li>In §2.5 the displayed $N$ already contains $|\\mathcal S||\\mathcal A|$, so read it as the total number of samples.</li></ul><h3>Predict before you read</h3><ol><li>Before computing: is the variance of the discounted return of order $1/(1-\\gamma)$ or $1/(1-\\gamma)^2$ in the worst case?</li><li>What must a hard instance look like for the horizon to enter with power 3: short or long stays, probabilities near $1/2$ or near 1?</li><li>Measured in relative accuracy $\\epsilon/(1-\\gamma)$, which power of the horizon is left?</li></ol><h3>Leave with</h3><p>The rate $|\\mathcal S||\\mathcal A|/((1-\\gamma)^3\\epsilon^2)$ is tight in the worst case, and the third power comes from the variance of the return, not from its range.</p><h3>Equity-QR angle</h3><p>Longer horizons cost data faster than intuition suggests. A policy with a one-year effective horizon needs far more history than one with a one-month horizon for the same absolute accuracy, and financial data comes from one path, not from a simulator that restarts at will.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Generative model",
      "formula": "s'\\sim P(\\cdot\\mid s,a)\\ \\text{for any chosen }(s,a),\\qquad \\widehat P(s'\\mid s,a)=\\frac{\\mathrm{count}(s',s,a)}{N}",
      "note": "N calls per pair, |S||A|N in total. Stronger than episodes or logged data."
    },
    {
      "term": "Hoeffding (two-sided, range b)",
      "formula": "\\Pr\\left(|\\bar X_n-\\mu|\\ge b\\sqrt{\\tfrac{\\log(2/\\delta)}{2n}}\\right)\\le\\delta",
      "note": "i.i.d., bounded in an interval of length b (AJKS Lemma A.1)."
    },
    {
      "term": "Bernstein",
      "formula": "\\bar X_n-\\mu\\le\\sqrt{\\frac{2\\mathrm{Var}(X)\\log(1/\\delta)}{n}}+\\frac{2b\\log(1/\\delta)}{3n}\\quad\\text{w.p. }\\ge1-\\delta",
      "note": "X − E X ≤ b (AJKS Lemma A.6). Better than Hoeffding when the variance is far below the squared range."
    },
    {
      "term": "Union bound",
      "formula": "\\Pr\\Big(\\bigcup_{i=1}^mE_i\\Big)\\le\\sum_{i=1}^m\\Pr(E_i)\\ \\Rightarrow\\ \\delta\\to\\delta/m",
      "note": "Costs only log m. No independence needed."
    },
    {
      "term": "Simulation lemma",
      "formula": "Q^\\pi-\\widehat Q^\\pi=\\gamma(I-\\gamma\\widehat P^\\pi)^{-1}(P-\\widehat P)V^\\pi",
      "note": "Exact, for every policy. With reward error add (I − γP̂^π)⁻¹(r − r̂)."
    },
    {
      "term": "Resolvent bound",
      "formula": "\\|(I-\\gamma P^\\pi)^{-1}v\\|_\\infty\\le\\frac{\\|v\\|_\\infty}{1-\\gamma}",
      "note": "(1−γ)(I − γP^π)⁻¹ has nonnegative rows that sum to 1."
    },
    {
      "term": "Simulation bound, sup-norm form",
      "formula": "\\|V^\\pi-\\widehat V^\\pi\\|_\\infty\\le\\frac{\\epsilon_r}{1-\\gamma}+\\frac{\\gamma\\,\\epsilon_P}{2(1-\\gamma)^2}",
      "note": "ε_r = max|r − r̂|, ε_P = max‖P − P̂‖₁, true rewards in [0,1]. The ½ comes from centring V."
    },
    {
      "term": "Tight simulation bound (Lobel & Parr 2024, Thm 1)",
      "formula": "|V^\\pi-\\widehat V^\\pi|\\le\\frac1{1-\\gamma}-\\frac{1-\\epsilon_r}{1-\\gamma(1-\\epsilon_P/2)}",
      "note": "Never exceeds the range 1/(1−γ). Linearising in ε_P gives the classical bound."
    },
    {
      "term": "Naive rate (model accuracy)",
      "formula": "|\\mathcal S||\\mathcal A|N\\gtrsim\\frac{|\\mathcal S|^2|\\mathcal A|}{(1-\\gamma)^4\\epsilon^2}",
      "note": "Up to logs. Value accuracy for all policies at once."
    },
    {
      "term": "Component-wise bounds (Lemma 2.5)",
      "formula": "\\gamma(I-\\gamma\\widehat P^{\\widehat\\pi^\\star})^{-1}(P-\\widehat P)V^\\star\\le Q^\\star-\\widehat Q^\\star\\le\\gamma(I-\\gamma\\widehat P^{\\pi^\\star})^{-1}(P-\\widehat P)V^\\star",
      "note": "The fixed vector V* on both sides is what makes Hoeffding legal."
    },
    {
      "term": "Crude sublinear bound",
      "formula": "\\|Q^\\star-\\widehat Q^\\star\\|_\\infty\\le\\frac{\\gamma}{(1-\\gamma)^2}\\sqrt{\\frac{\\log(2|\\mathcal S||\\mathcal A|/\\delta)}{2N}}",
      "note": "Half of the AJKS constant: the range of V* is 1/(1−γ), not 2/(1−γ)."
    },
    {
      "term": "From value error to policy loss",
      "formula": "\\|\\widehat Q^\\star-Q^\\star\\|_\\infty\\le e\\ \\Rightarrow\\ V^\\star-V^{\\widehat\\pi^\\star}\\le\\frac{2e}{1-\\gamma}",
      "note": "Worst case. If every action gap exceeds 2e the loss is exactly 0."
    },
    {
      "term": "Variance of the return",
      "formula": "\\Sigma^\\pi=\\gamma^2\\mathrm{Var}_P(V^\\pi)+\\gamma^2P^\\pi\\Sigma^\\pi",
      "note": "Deterministic π, deterministic rewards. For stochastic π replace the first term by the variance of Q^π(s′,a′)."
    },
    {
      "term": "Weighted sum of deviations (Lemma 2.12)",
      "formula": "\\left\\|(I-\\gamma P^\\pi)^{-1}\\sqrt{\\mathrm{Var}_P(V^\\pi)}\\right\\|_\\infty\\le\\sqrt{\\frac{1+\\gamma}{4(1-\\gamma)^3}}\\le\\sqrt{\\frac{2}{(1-\\gamma)^3}}",
      "note": "Naive bound: 1/(2(1−γ)²). Jensen plus the variance Bellman equation."
    },
    {
      "term": "Minimax rate",
      "formula": "|\\mathcal S||\\mathcal A|N=\\tilde\\Theta\\left(\\frac{|\\mathcal S||\\mathcal A|}{(1-\\gamma)^3\\epsilon^2}\\right)",
      "note": "Theorems 2.6 and 2.8. In relative accuracy ε/(1−γ): one power of the horizon."
    },
    {
      "term": "Finite horizon, time-dependent transitions",
      "formula": "N=\\tilde\\Theta\\left(\\frac{H^3}{\\epsilon^2}\\right)\\text{ per }(s,a,h),\\qquad\\text{total }\\tilde\\Theta\\left(\\frac{H^4|\\mathcal S||\\mathcal A|}{\\epsilon^2}\\right)",
      "note": "Corrects AJKS Theorem 2.9, which prints H² per triple."
    }
  ],
  "flashcards": [
    {
      "q": "State the simulation lemma.",
      "a": "$Q^\\pi-\\widehat Q^\\pi=\\gamma(I-\\gamma\\widehat P^\\pi)^{-1}(P-\\widehat P)V^\\pi$, for every policy, when both MDPs share $r$ and $\\gamma$. It is an equality."
    },
    {
      "q": "One-line proof of the simulation lemma?",
      "a": "$(I-\\gamma\\widehat P^\\pi)(Q^\\pi-\\widehat Q^\\pi)=(I-\\gamma\\widehat P^\\pi)Q^\\pi-r=\\gamma(P^\\pi-\\widehat P^\\pi)Q^\\pi=\\gamma(P-\\widehat P)V^\\pi$. Then invert."
    },
    {
      "q": "Why does the naive approach need of order $|\\mathcal S|^2|\\mathcal A|$ samples?",
      "a": "It asks for small $\\|P-\\widehat P\\|_1$ in every row. The $\\ell_1$ error of an empirical law on $|\\mathcal S|$ points is of order $\\sqrt{|\\mathcal S|/N}$, so $N\\sim|\\mathcal S|$ per pair."
    },
    {
      "q": "Why is one factor $|\\mathcal S|$ removed when we only want $Q^\\star$?",
      "a": "We need only $(P-\\widehat P)V^\\star$ to be small, and $V^\\star$ is a fixed vector. Hoeffding per pair and a union bound over $|\\mathcal S||\\mathcal A|$ pairs cost only a logarithm."
    },
    {
      "q": "Why is Hoeffding not directly valid for $(P-\\widehat P)\\widehat V^\\star$?",
      "a": "$\\widehat V^\\star$ depends on the same samples as $\\widehat P$, so the summands $\\widehat V^\\star(s'_i)$ are not i.i.d. given the function. You need a fixed function, a uniform bound over a class, or fresh samples."
    },
    {
      "q": "Name three ways to deal with the dependence between $\\widehat P$ and $\\widehat V^\\star$.",
      "a": "(1) A union bound over all policy values, at the cost of a factor $|\\mathcal S|$. (2) Rearrange so that only the fixed $V^\\star$ appears (Lemma 2.5). (3) Make one state absorbing: the resulting value function does not use that state's samples, and a one-dimensional net recovers $\\widehat V^\\star$. The third also covers the policy loss."
    },
    {
      "q": "Hoeffding or Bernstein: when does the second win?",
      "a": "When $\\mathrm{Var}(X)\\ll b^2$ and $n$ is large enough that the $b\\log(1/\\delta)/n$ term is small. For $V^\\star$ this turns $1/(1-\\gamma)^4$ into $1/(1-\\gamma)^3$ after the variance lemma."
    },
    {
      "q": "Bellman equation for the variance of the discounted return?",
      "a": "For deterministic $\\pi$ and rewards: $\\Sigma^\\pi=\\gamma^2\\mathrm{Var}_P(V^\\pi)+\\gamma^2P^\\pi\\Sigma^\\pi$. It is the law of total variance after one step. For stochastic $\\pi$ add $\\gamma^2$ times the expected variance of $Q^\\pi(s',\\cdot)$ over the next action."
    },
    {
      "q": "Why is $\\|\\Sigma^\\pi\\|_\\infty\\le\\gamma^2/(1-\\gamma)^2$, and what is the sharper constant?",
      "a": "Given $(s_0,a_0)$ the first reward is known, so the random part lies in $[0,\\gamma/(1-\\gamma)]$. A variable on an interval of length $L$ has variance at most $L^2/4$, so $\\gamma^2/(4(1-\\gamma)^2)$ also holds."
    },
    {
      "q": "Upper and lower bound on the number of samples for $\\|Q^\\star-\\widehat Q^\\star\\|_\\infty\\le\\epsilon$?",
      "a": "Both are of order $\\frac{|\\mathcal S||\\mathcal A|\\log(|\\mathcal S||\\mathcal A|/\\delta)}{(1-\\gamma)^3\\epsilon^2}$ (AJKS Corollary 2.7 for $\\epsilon\\le1$, Theorem 2.8 for small $\\epsilon$)."
    },
    {
      "q": "What does the hard instance for the $1/(1-\\gamma)^3$ rate look like?",
      "a": "A state with reward 1 that loops with probability $p$, $1-p\\sim1-\\gamma$, and otherwise falls to a zero-reward absorbing state. Then $dV/dp\\sim1/(1-\\gamma)^2$ and $p(1-p)\\sim1-\\gamma$, so $\\mathrm{Var}(\\widehat V)\\sim1/((1-\\gamma)^3N)$."
    },
    {
      "q": "Which power of the horizon remains for relative accuracy?",
      "a": "With target $\\epsilon/(1-\\gamma)$ the total is of order $|\\mathcal S||\\mathcal A|/((1-\\gamma)\\epsilon^2)$: linear in the effective horizon."
    },
    {
      "q": "Can the learned policy be exactly optimal while the value estimate is bad?",
      "a": "Yes. The policy changes only when an action ranking flips. If all action gaps exceed $2\\|Q^\\star-\\widehat Q^\\star\\|_\\infty$, then $\\widehat\\pi^\\star=\\pi^\\star$ and the loss is zero."
    },
    {
      "q": "Is $\\widehat V^{\\widehat\\pi^\\star}$ a fair estimate of the value you will earn?",
      "a": "Usually not. $\\widehat V^{\\widehat\\pi^\\star}\\ge\\widehat V^{\\pi^\\star}$ and $V^{\\widehat\\pi^\\star}\\le V^\\star$ always hold, so choosing the policy on the same data adds a nonnegative optimism term."
    },
    {
      "q": "What does a generative model assume that logged market data does not give?",
      "a": "Independent draws of $s'$ for any $(s,a)$ you choose. Logged data has one path, uneven coverage, actions chosen by an old policy, and possibly a changing $P$."
    }
  ],
  "projects": [
    {
      "id": "rlt-sample-p1",
      "title": "Measure the rates: horizon exponent, sublinearity and the gap between value and policy",
      "level": "core",
      "hours": "8–12",
      "goal": "Turn the three statements of the chapter into measurements on simulated tabular MDPs: (1) the error of the plug-in value grows like the 3/2 power of the effective horizon on the hard instance; (2) with a fixed number of samples per state-action pair the value error stays flat as the number of states grows while the transition model itself becomes useless; (3) the loss of the learned policy is far below the worst-case bound 2e/(1−γ).",
      "data": "Fully simulated. Hard instance: one state with reward 1 and self-loop probability p = (4γ−1)/(3γ), otherwise absorbed at reward 0. Generic instances: |S| ∈ {10, 40, 160}, |A| = 4, γ = 0.9, rows of P drawn from a flat Dirichlet, rewards uniform on [0,1].",
      "steps": [
        "Write exact solvers: policy evaluation by a linear solve, policy iteration for the optimum, and an empirical-model builder that draws N multinomial samples per state-action pair. Test them on a two-state MDP solved by hand.",
        "Hard instance: for γ ∈ {0.9, 0.95, 0.98, 0.99} draw p̂ with N = 2000/(1−γ) samples, repeat at least 100,000 times, and regress log(RMSE·√N) on log(1/(1−γ)). Derive the predicted value of RMSE·√N by the delta method first.",
        "Repeat with p fixed at 0.5 for every γ. Predict the slope before running and explain why the exponent disappears.",
        "Generic instances: N = 50 samples per pair, at least 50 MDPs per size. Record max ‖P − P̂‖₁, ‖Q* − Q̂*‖∞ and max(V* − V^π̂).",
        "Compare every measured error with the Hoeffding bound of the chapter and with the version in which the range 1/(1−γ) is replaced by the true span of V*. Report the ratios.",
        "Compute the optimism V̂^π̂ − V^π̂ and split it into the policy-selection part and the estimation error of a fixed policy."
      ],
      "deliverables": [
        "Tested Python module with exact solvers and the sampling experiment.",
        "Log-log figure of the scaled error against the effective horizon for both self-loop choices.",
        "Table by |S|: ℓ1 model error, value error, policy loss, optimism, bound.",
        "One page: which theorem each figure illustrates and which assumption would break it."
      ],
      "acceptance": [
        "On the hard instance the fitted slope of log(RMSE·√N) on log(1/(1−γ)) over γ from 0.9 to 0.99 is between 1.4 and 1.6, and each point is within 2% of the delta-method value √(9(4γ−1)/(256(1−γ)³)).",
        "Over the same range of γ the scaled error grows by a factor of more than 30 on the hard instance and by a factor below 1.5 when p is fixed at 0.5.",
        "From |S| = 10 to |S| = 160 the average ℓ1 error at least doubles while the average ‖Q* − Q̂*‖∞ changes by less than 25%.",
        "The identity of the simulation lemma holds to 1e-10 on every simulated pair of models."
      ],
      "extensions": [
        "Replace the flat Dirichlet by sparse rows and near-deterministic dynamics and see when the value error starts to depend on |S|.",
        "Replace independent samples by one long trajectory under a uniform policy and measure the loss from uneven coverage."
      ]
    },
    {
      "id": "rlt-sample-p2",
      "title": "What a regime model can support: recession timing on public data",
      "level": "stretch",
      "hours": "12–18",
      "goal": "Estimate a two-state regime model from public monthly data, attach honest uncertainty to its transition probabilities, push that uncertainty through a small hedging MDP, and state which decisions the data supports. The point is not a good hedge but a correct statement of what is known.",
      "data": "FRED series USREC (monthly NBER recession indicator, 0/1) and the monthly market factor and risk-free rate from the Ken French Data Library. Caveats: NBER dates are announced with long delays and set with hindsight, so the state is not observable in real time; there are few recessions. Use public data only, never employer data or code.",
      "steps": [
        "Align USREC with the French factors. Count months, entries and exits. Estimate the exit probability from recession with a Hoeffding interval, a Clopper–Pearson interval and a Beta posterior.",
        "Test the geometric duration assumption implied by a Markov chain: compare the empirical distribution of recession lengths with the fitted geometric one.",
        "Define a two-action MDP (hold, or reduce with a one-off cost) with reward equal to the regime's mean excess return minus cost, rescaled to [0,1], and a monthly discount factor you justify.",
        "Draw 5,000 transition models and mean returns from the posterior. For each, compute the optimal policy and the value of the policy that is optimal at the point estimate. Report the distribution of policy loss and the probability that each action is optimal.",
        "Verify the simulation lemma on 100 random pairs of draws, then use it to split the value uncertainty into a part from transitions and a part from mean returns.",
        "Repeat with only the last 10, 20 and 40 years. Plot interval width and policy loss against sample length, and compare with the 1/√n prediction using the number of recession months rather than calendar months.",
        "Repeat with a state known only with a delay (lag the indicator by 12 months) and report how much of the value of the policy survives."
      ],
      "deliverables": [
        "Reproducible notebook with the downloaded data and its date stamp.",
        "Table: transition estimates with three intervals for each sample window.",
        "Figure: posterior distribution of the value of each action and of the policy loss.",
        "A one-page memo that states which decision, if any, the data supports, and how many more years would be needed."
      ],
      "acceptance": [
        "The number of exits used in the likelihood equals the number of 1-to-0 changes in the series, checked by an independent count.",
        "The simulation-lemma identity holds to 1e-10 for all tested pairs.",
        "The Clopper–Pearson interval lies inside the Hoeffding interval clipped to [0,1] for the full sample.",
        "The memo reports effective sample size in recession months and in number of exits, not in calendar months.",
        "Results with the 12-month lag are shown next to the hindsight results."
      ],
      "extensions": [
        "Fit a Hamilton (1989) hidden-state model to returns instead of using NBER dates and compare the posterior over transition probabilities.",
        "Use a Dirichlet prior centred on the full-sample estimate for the short windows and report how much of the conclusion comes from the prior."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "For finite MDPs with a generative model the worst-case question is settled up to logarithms: the plug-in model-based method reaches $|\\mathcal S||\\mathcal A|/((1-\\gamma)^3\\epsilon^2)$, and later work widened the range of $\\epsilon$ in which this holds. Work has moved to three places: rates that adapt to the instance (span instead of horizon), learning from logged data where coverage replaces the free choice of $(s,a)$, and model-based deep RL, where the simulation lemma is the template but models are misspecified. For finance the third and second matter most: there is no generative model, and the data is one path.",
    "threads": [
      {
        "title": "Closing the generative-model question",
        "why": "Azar, Munos and Kappen matched upper and lower bounds for estimating Q*. Sidford et al. gave an algorithm with the right rate for the policy, Agarwal, Kakade and Yang showed that the plain plug-in policy is also optimal, and Li et al. removed the remaining sample-size barrier with perturbed or conservative variants. For the synchronous Q-learning setting Li et al. (2021) give a tight analysis that separates TD learning from Q-learning.",
        "refs": [
          {
            "label": "Azar, Munos & Kappen (2013) — Minimax PAC bounds on the sample complexity of reinforcement learning with a generative model",
            "url": "https://doi.org/10.1007/s10994-013-5368-1"
          },
          {
            "label": "Sidford, Wang, Wu, Yang & Ye (2018) — Near-optimal time and sample complexities for solving discounted Markov decision process with a generative model",
            "url": "https://arxiv.org/abs/1806.01492"
          },
          {
            "label": "Agarwal, Kakade & Yang (2020) — Model-based reinforcement learning with a generative model is minimax optimal",
            "url": "https://arxiv.org/abs/1906.03804"
          },
          {
            "label": "Li, Wei, Chi & Chen (2020) — Breaking the sample size barrier in model-based reinforcement learning with a generative model",
            "url": "https://arxiv.org/abs/2005.12900"
          },
          {
            "label": "Wainwright (2019) — Variance-reduced Q-learning is minimax optimal",
            "url": "https://arxiv.org/abs/1906.04697"
          },
          {
            "label": "Li, Cai, Chen, Wei & Chi (2021) — Is Q-learning minimax optimal? A tight sample complexity analysis",
            "url": "https://arxiv.org/abs/2102.06548"
          }
        ]
      },
      {
        "title": "From horizon to span: rates that adapt to the problem",
        "why": "The factor 1/(1−γ) is a worst-case stand-in for how much the value function varies. If the span H of the bias (or value) is much smaller, fewer samples suffice, and the average-reward problem can be reduced to a discounted one. This is the formal version of noting that a value function with a small spread is easy to estimate.",
        "refs": [
          {
            "label": "Zurek & Chen (2023) — Span-based optimal sample complexity for average reward MDPs",
            "url": "https://arxiv.org/abs/2311.13469"
          }
        ]
      },
      {
        "title": "Offline RL: coverage replaces the simulator",
        "why": "With logged data you cannot choose (s,a). Pessimism (subtracting an uncertainty penalty) makes the rate depend on how well the data covers one good policy rather than all policies. With function approximation, coverage plus realisability is not enough in general, a negative result worth knowing before trusting any offline method on market data.",
        "refs": [
          {
            "label": "Jin, Yang & Wang (2021) — Is pessimism provably efficient for offline RL?",
            "url": "https://arxiv.org/abs/2012.15085"
          },
          {
            "label": "Rashidinejad, Zhu, Ma, Jiao & Russell (2021) — Bridging offline reinforcement learning and imitation learning: a tale of pessimism",
            "url": "https://arxiv.org/abs/2103.12021"
          },
          {
            "label": "Li, Shi, Chen, Chi & Wei (2022) — Settling the sample complexity of model-based offline reinforcement learning",
            "url": "https://arxiv.org/abs/2204.05275"
          },
          {
            "label": "Foster, Krishnamurthy, Simchi-Levi & Xu (2021) — Offline reinforcement learning: fundamental barriers for value function approximation",
            "url": "https://arxiv.org/abs/2111.10919"
          }
        ]
      },
      {
        "title": "Model error bounds in model-based RL",
        "why": "The simulation lemma is the base of most monotone-improvement and pessimism arguments. MBPO uses short model rollouts because long ones compound error; MOPO and MOReL penalise uncertain transitions. Lobel and Parr show that the classical bound is loose for long horizons and give the tight one.",
        "refs": [
          {
            "label": "Kearns & Singh (2002) — Near-optimal reinforcement learning in polynomial time",
            "url": "https://doi.org/10.1023/A:1017984413808"
          },
          {
            "label": "Janner, Fu, Zhang & Levine (2019) — When to trust your model: model-based policy optimization",
            "url": "https://arxiv.org/abs/1906.08253"
          },
          {
            "label": "Yu et al. (2020) — MOPO: model-based offline policy optimization",
            "url": "https://arxiv.org/abs/2005.13239"
          },
          {
            "label": "Kidambi, Rajeswaran, Netrapalli & Joachims (2020) — MOReL: model-based offline reinforcement learning",
            "url": "https://arxiv.org/abs/2005.05951"
          },
          {
            "label": "Lobel & Parr (2024) — An optimal tightness bound for the simulation lemma",
            "url": "https://arxiv.org/abs/2406.16249"
          }
        ]
      },
      {
        "title": "Which model is good enough for planning?",
        "why": "Sublinear rates say that planning needs P only against a few functions. The value-equivalence principle builds this into model learning: fit the model to give the right Bellman updates, not the right next state. The planning horizon itself can also act as a regulariser when the model is estimated from little data.",
        "refs": [
          {
            "label": "Grimm, Barreto, Singh & Silver (2020) — The value equivalence principle for model-based reinforcement learning",
            "url": "https://arxiv.org/abs/2011.03506"
          },
          {
            "label": "Jiang, Kulesza, Singh & Lewis (2015) — The dependence of effective planning horizon on model accuracy",
            "url": "https://nanjiang.cs.illinois.edu/files/gamma-AAMAS-final.pdf"
          },
          {
            "label": "Mannor, Simester, Sun & Tsitsiklis (2007) — Bias and variance approximation in value function estimates",
            "url": "https://doi.org/10.1287/mnsc.1060.0614"
          }
        ]
      }
    ],
    "openQuestions": [
      "How should sample complexity be stated when the data is a single non-stationary path, so that neither independent draws nor a fixed P is available?",
      "Can instance-dependent bounds (span, action gaps, variance along the optimal path) be estimated from data and reported as honest confidence statements, rather than used only in proofs?",
      "What is the right pessimism penalty when the model class itself is wrong, as every parametric market-impact or regime model is?",
      "When does value-aware model fitting beat maximum likelihood with small samples, given that the value function used for fitting is itself estimated?",
      "How much of the gain from a shorter planning horizon is variance reduction, and can that gain be obtained in a more targeted way than by discounting?"
    ],
    "brainstorm": [
      "Take a policy you use (rebalancing rule, execution schedule). Write its effective horizon and the number of independent episodes in your history. Which of the bounds in this module is not vacuous?",
      "List the transitions of your simulator that carry most of the discounted visits times the spread of the value function. Are those the ones you calibrate most carefully?",
      "Pick a fitted simulator from a paper on RL for execution. Which one-step prediction error would flip its headline result?",
      "Compare the optimism of a policy chosen on a fitted model with the deflation of a backtest chosen among many trials. Is it the same phenomenon?"
    ]
  }
}
);
