LAB.module("rl-theory", {
  "id": "rlt-bandit",
  "order": 5,
  "title": "Bandits: UCB and LinUCB",
  "summary": "AJKS chapter 6: regret, the UCB algorithm with a correct treatment of the random number of pulls, then linear bandits, the elliptical potential lemma and the self-normalised confidence bound, all proved. The equity-QR thread: what the constants say about allocating capital among strategies, and when that is not a bandit at all.",
  "sources": [
    {
      "label": "Agarwal, Jiang, Kakade & Sun — Reinforcement Learning: Theory and Algorithms, 2022 draft, ch. 6 and Appendix A (ch. 5 in the 2026 draft)",
      "url": "https://rltheorybook.github.io/"
    },
    {
      "label": "Lattimore & Szepesvári (2020) — Bandit Algorithms, ch. 6, 7, 15, 19, 20, 24",
      "url": "https://tor-lattimore.com/downloads/book/book.pdf"
    },
    {
      "label": "Stanford CS234 (Winter 2026), lecture 10: UCB regret bound",
      "url": "https://web.stanford.edu/class/cs234/slides/lecture10post.pdf"
    },
    {
      "label": "Stanford CS234 (Winter 2026), lecture 12: contextual and linear bandits",
      "url": "https://web.stanford.edu/class/cs234/slides/lecture12post.pdf"
    },
    {
      "label": "Rao & Jelvis — Foundations of Reinforcement Learning with Applications in Finance, ch. 15 (Stanford CME 241)",
      "url": "https://stanford.edu/~ashlearn/RLForFinanceBook/book.pdf"
    },
    {
      "label": "Abbasi-Yadkori, Pál & Szepesvári (2011) — Improved algorithms for linear stochastic bandits",
      "url": "https://papers.nips.cc/paper_files/paper/2011/file/e1d5be1c7f2f456670de3d53c7b54f4a-Paper.pdf"
    },
    {
      "label": "Dani, Hayes & Kakade (2008) — Stochastic linear optimization under bandit feedback",
      "url": "http://colt2008.cs.helsinki.fi/papers/80-Dani.pdf"
    }
  ],
  "lessons": [
    {
      "id": "rlt-bandit-1",
      "title": "Regret and the UCB algorithm",
      "minutes": 90,
      "links": [
        {
          "label": "AJKS §6.1, 2022 draft (book page; PDF pages 71–73); §5.1 in the 2026 draft",
          "url": "https://rltheorybook.github.io/"
        },
        {
          "label": "CS234 lecture 10 slides 8–16: UCB regret bound",
          "url": "https://web.stanford.edu/class/cs234/slides/lecture10post.pdf"
        },
        {
          "label": "CS234 lecture 11 slides 9–38: Bayesian bandits and Thompson sampling (optional)",
          "url": "https://web.stanford.edu/class/cs234/slides/lecture11post.pdf"
        },
        {
          "label": "CME 241 book §15.1–15.4: regret, greedy rules, the Lai–Robbins lower bound, UCB1",
          "url": "https://stanford.edu/~ashlearn/RLForFinanceBook/book.pdf"
        },
        {
          "label": "Bandit Algorithms ch. 6–7 and §15.2",
          "url": "https://tor-lattimore.com/downloads/book/book.pdf"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The number of pulls $N_a^t$ is random and depends on the rewards. Where exactly does a proof that ignores this break, and what does the repair cost?</li><li>Optimism: the regret of a round is bounded by the interval width of the arm that was <em>played</em>. Nothing is needed about the arms that were not.</li><li>One inequality, $\\Delta_{I_t}\\le4\\sqrt{L/N}$, gives both forms of the bound. Solve it for $N$, or sum it over rounds.</li></ul><h3>Predict before you read</h3><ol><li>A safe arm pays 0 and a risky arm pays $\\pm1$ with mean $0.2$. With what probability does the greedy rule end in the safe arm for ever?</li><li>For a fixed horizon, is the regret of UCB largest for a tiny gap, a middle gap or a large gap?</li><li>Halving the confidence bonus lowers average regret in most simulations. What happens in the worst one percent of runs?</li></ol><h3>Leave with</h3><p>Prove the confidence bound for every number of pulls first, then substitute the random one. After that, regret is counting.</p><h3>Equity-QR angle</h3><p>Two uncorrelated strategies with Sharpe ratios $1.0$ and $0.5$ need about fifty years of joint daily data for a standard test, and the UCB guarantee asks for centuries. Correlation between the strategies, not a cleverer algorithm, is what shortens this. And if both paper track records are observed, there is nothing to explore.</p>"
    },
    {
      "id": "rlt-bandit-2",
      "title": "Linear bandits and LinUCB",
      "minutes": 120,
      "links": [
        {
          "label": "AJKS §6.2–6.3 and Lemma A.9, 2022 draft (book page; PDF pages 73–79 and 202); §5.2–5.3 in the 2026 draft",
          "url": "https://rltheorybook.github.io/"
        },
        {
          "label": "CS234 lecture 12 slides 30–34: contextual and linear bandits",
          "url": "https://web.stanford.edu/class/cs234/slides/lecture12post.pdf"
        },
        {
          "label": "Bandit Algorithms ch. 19–20 and §24.1",
          "url": "https://tor-lattimore.com/downloads/book/book.pdf"
        },
        {
          "label": "Abbasi-Yadkori, Pál & Szepesvári (2011): the self-normalised bound",
          "url": "https://papers.nips.cc/paper_files/paper/2011/file/e1d5be1c7f2f456670de3d53c7b54f4a-Paper.pdf"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The two halves of the proof are independent. The potential lemma is a deterministic fact about any sequence of vectors. The confidence bound is a probabilistic fact about any adaptive choice.</li><li>Why a maximum over directions $z$ is not allowed in the exponential supermartingale, and how a Gaussian average replaces it.</li><li>Where the ridge penalty $\\lambda=\\sigma^2/W^2$ enters: it balances the bias term $\\sqrt\\lambda\\,W$ against the noise scale $\\sigma$.</li></ul><h3>Predict before you read</h3><ol><li>Can LinUCB prefer a new arm both to the arm with the best estimate and to an arm about which nothing is known? Try two dimensions.</li><li>With zero noise, does the regret go to zero?</li><li>If you copy every feature, so that $d$ becomes $2d$, does the algorithm behave differently? Does the bound?</li></ol><h3>Leave with</h3><p>Regret of a round is at most $2\\sqrt{\\beta_t}\\,\\|x_t\\|_{\\Sigma_t^{-1}}$, and the squared widths of any sequence add up to at most $2d\\ln(1+TB^2/(d\\lambda))$. Cauchy–Schwarz gives $d\\sqrt T$.</p><h3>Equity-QR angle</h3><p>With daily returns in units of volatility and a best attainable Sharpe ratio of $2$, the theorem's own ridge penalty is $63$ days of zero-alpha prior data. The regret guarantee is empty at that noise level; the shrinkage and the uncertainty measure $\\|x\\|_{\\Sigma_t^{-1}}$ are what you keep.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Regret",
      "formula": "R_T=\\sum_{t\\lt T}\\Delta_{I_t}=\\sum_aN_a\\Delta_a,\\qquad \\Delta_a=\\mu_{a^\\star}-\\mu_a",
      "note": "Uses means, not realised rewards; still random through the choices I_t."
    },
    {
      "term": "Explore-then-commit (K = 2)",
      "formula": "\\mathbb E[R_T]\\le m\\Delta+(T-2m)\\Delta e^{-m\\Delta^2/4}",
      "note": "1-sub-Gaussian rewards. Unknown gap: m ≈ T^(2/3) and regret of order T^(2/3)."
    },
    {
      "term": "UCB index",
      "formula": "\\hat\\mu_a^t+2\\sqrt{L/N_a^t},\\qquad L=\\ln(TK/\\delta)",
      "note": "Rewards in [−1, 1]. The smaller bonus √(2 ln(2TK/δ)/N) is also valid."
    },
    {
      "term": "Uniform confidence (Lemma 6.2)",
      "formula": "\\Pr\\big(\\exists a,\\ n\\le T:\\ |\\bar Y_{a,n}-\\mu_a|\\gt2\\sqrt{L/n}\\big)\\le\\delta",
      "note": "Union bound over all fixed n; then substitute n = N_a^t."
    },
    {
      "term": "One-round bound (optimism)",
      "formula": "\\Delta_{I_t}\\le4\\sqrt{L/N_{I_t}^t}",
      "note": "Good event only. Width of the arm played."
    },
    {
      "term": "UCB, gap-dependent",
      "formula": "R_T\\le\\sum_{a:\\Delta_a\\gt0}\\Big(\\frac{16L}{\\Delta_a}+\\Delta_a\\Big)",
      "note": "With probability ≥ 1 − δ. The 2022 draft has 4 in place of 16. The 2026 draft corrects this: N ≤ 8 ln(2TK/δ)/Δ² + 1 for its smaller bonus."
    },
    {
      "term": "UCB, gap-free",
      "formula": "R_T\\le8\\sqrt{KTL}+2(K-1)",
      "note": "Minimax lower bound: √((K−1)T)/27 for Gaussian arms."
    },
    {
      "term": "Ridge estimate and precision",
      "formula": "\\hat\\mu_t=\\Sigma_t^{-1}\\sum_{\\tau\\lt t}r_\\tau x_\\tau,\\qquad\\Sigma_t=\\lambda I+\\sum_{\\tau\\lt t}x_\\tau x_\\tau^\\top",
      "note": "λ = σ²/W² in the theorem."
    },
    {
      "term": "LinUCB index",
      "formula": "\\max_{\\mu\\in\\mathrm{BALL}_t}\\mu\\cdot x=\\hat\\mu_t\\cdot x+\\sqrt{\\beta_t}\\,\\|x\\|_{\\Sigma_t^{-1}}",
      "note": "Convex in x: maximising over a polytope is NP-hard in general."
    },
    {
      "term": "Determinant identity",
      "formula": "\\det\\Sigma_T=\\det\\Sigma_0\\prod_{t\\lt T}(1+w_t^2),\\qquad w_t=\\|x_t\\|_{\\Sigma_t^{-1}}",
      "note": "Rank-one update."
    },
    {
      "term": "Elliptical potential",
      "formula": "\\sum_{t\\lt T}\\min\\{w_t^2,1\\}\\le2\\Lambda_T,\\qquad\\Lambda_T=d\\ln\\Big(1+\\frac{TB^2}{d\\lambda}\\Big)",
      "note": "Deterministic; holds for every sequence with ‖x_t‖ ≤ B."
    },
    {
      "term": "Self-normalised bound",
      "formula": "\\|S_t\\|_{\\Sigma_t^{-1}}^2\\le\\sigma^2\\ln\\frac{\\det\\Sigma_t}{\\det\\Sigma_0}+2\\sigma^2\\ln\\frac1\\delta\\quad\\forall t",
      "note": "S_t = Σ η_τ x_τ, x_τ known before η_τ. Probability ≥ 1 − δ for all t at once."
    },
    {
      "term": "LinUCB radius",
      "formula": "\\sqrt{\\beta_t}=\\sqrt\\lambda\\,W+\\sigma\\sqrt{\\ln\\tfrac{\\det\\Sigma_t}{\\det\\Sigma_0}+2\\ln\\tfrac1\\delta}",
      "note": "The version to put in code."
    },
    {
      "term": "LinUCB regret",
      "formula": "R_T\\le\\sqrt{8T\\max\\{1,\\beta_T\\}\\Lambda_T}=\\tilde O(d\\sqrt T)",
      "note": "Or √(8Tβ_TΛ_T) + 2.9Λ_T for any σ. Lower bound of order d√T."
    }
  ],
  "flashcards": [
    {
      "q": "Why can Hoeffding's inequality not be applied with $n=N_a^t$?",
      "a": "$N_a^t$ is random and depends on the rewards of arm $a$. Prove the bound for every fixed $n\\le T$ with a union bound, then insert $n=N_a^t$. The price is a factor $T$ inside the logarithm."
    },
    {
      "q": "What goes wrong if Azuma–Hoeffding is used with the variance proxy $N_a^t$?",
      "a": "The proxies must be fixed numbers. A rule that samples until $|S_n|\\ge2\\sqrt{\\ln(1/\\delta)n}$ violates the claimed bound with probability tending to $1$ (law of the iterated logarithm)."
    },
    {
      "q": "State the optimism argument for UCB in one line.",
      "a": "On the good event $\\mu_{a^\\star}\\le\\text{index}(a^\\star)\\le\\text{index}(I_t)\\le\\mu_{I_t}+2\\times\\text{bonus}$, so the regret of the round is at most twice the bonus of the arm played."
    },
    {
      "q": "How do the gap-dependent and gap-free bounds follow from $\\Delta_{I_t}\\le4\\sqrt{L/N^t_{I_t}}$?",
      "a": "Solve it at the last play of arm $a$: $N_a\\le16L/\\Delta_a^2+1$. Or sum it: $\\sum_n n^{-1/2}\\le2\\sqrt{N}$ and Cauchy–Schwarz over arms give $8\\sqrt{KTL}$."
    },
    {
      "q": "Why does explore-then-commit pay $T^{2/3}$ when the gap is unknown?",
      "a": "A fixed $m$ costs $m\\Delta$ for a large gap, and about $T/\\sqrt m$ for the gap $\\Delta\\approx1/\\sqrt m$ that $m$ samples cannot resolve. The two balance at $m\\approx T^{2/3}$."
    },
    {
      "q": "At which gap is the regret of UCB largest for a fixed $T$?",
      "a": "Near $\\Delta\\approx\\sqrt{K\\ln T/T}$ up to constants: large enough to cost, too small to detect quickly."
    },
    {
      "q": "Greedy, safe arm 0, risky arm $\\pm1$ with $\\Pr(+1)=0.6$: probability of abandoning the better arm?",
      "a": "Random walk from $0$ hits $-1$ with probability $q/p=0.4/0.6=2/3$. Expected regret grows like $0.133\\,T$."
    },
    {
      "q": "What is the bonus of LinUCB and what is it for unit-vector arms?",
      "a": "$\\sqrt{\\beta_t}\\,\\|x\\|_{\\Sigma_t^{-1}}$. For $x=e_a$ it is $\\sqrt{\\beta_t/(\\lambda+N_a^t)}$."
    },
    {
      "q": "State the elliptical potential lemma. What does it assume about how the $x_t$ are chosen?",
      "a": "$\\sum_{t\\lt T}\\min\\{\\|x_t\\|^2_{\\Sigma_t^{-1}},1\\}\\le2d\\ln(1+\\frac{TB^2}{d\\lambda})$. Nothing: only $\\|x_t\\|\\le B$."
    },
    {
      "q": "What are the three ingredients of the self-normalised bound?",
      "a": "For each fixed $z$, $\\exp(z\\cdot S_t/\\sigma-\\frac12z^\\top V_tz)$ is a supermartingale. Average over $z\\sim N(0,\\Sigma_0^{-1})$, which gives a closed form with $\\det$. Then Ville's inequality for all $t$ at once."
    },
    {
      "q": "Why is $\\lambda=\\sigma^2/W^2$ a natural ridge penalty?",
      "a": "The bias term is at most $\\sqrt\\lambda\\,\\|\\mu^\\star\\|\\le\\sqrt\\lambda\\,W$. This choice makes it equal to the noise scale $\\sigma$. With daily unit-volatility returns and annual Sharpe bound $S$, it is $252/S^2$ days."
    },
    {
      "q": "What is wrong with the regret bound $c\\,\\sigma\\sqrt T(\\Lambda_T+\\ln\\frac4\\delta)$ when $\\sigma\\to0$?",
      "a": "It tends to $0$, but the first decision is made blind and can cost $2$. Use $\\max\\{1,\\beta_T\\}$ or add a term of order $\\Lambda_T$. Both drafts state the bound for every $\\sigma$ (Theorem 6.3 in 2022, Theorem 5.4 in 2026)."
    },
    {
      "q": "Why is $\\Omega(d\\sqrt T)$ compatible with rates of order $\\sqrt{dT\\ln K}$ for $K$ arms?",
      "a": "The hard decision set, the corners of a cube, has $K=2^d$ elements, and then $\\sqrt{dT\\ln K}\\approx d\\sqrt T$."
    }
  ],
  "projects": [
    {
      "id": "rlt-bandit-p1",
      "title": "A regret laboratory: check every inequality of the UCB and LinUCB proofs",
      "level": "core",
      "hours": "8–12",
      "goal": "Build a small simulator in which each step of the two regret proofs is a testable statement: coverage of the confidence bounds, the one-round bound, the count bound, the potential lemma and the scaling of regret. Then break one assumption at a time and record which step fails first. AI may write the code; you should be able to say what each check tests.",
      "data": "Simulated only. Rewards: two-point, Gaussian and Student-t; decision sets: random unit vectors, unit-vector arms and the corners of a cube.",
      "steps": [
        "Implement greedy, explore-then-commit, UCB (both bonuses of the lesson) and LinUCB with the determinant radius. Reproduce the safe/risky example first.",
        "Test Lemma 6.2: the share of runs in which any arm leaves its interval at any time. Compare with δ. Repeat for the invalid rule of the lesson that samples until the bound is crossed.",
        "Test the one-round bound and the count bound N_a ≤ 16L/Δ² + 1 on every run of the good event. They are deterministic there, so a single violation is a bug.",
        "Test the potential lemma on random, greedy and adversarial sequences (always play the direction with the largest width). How close to 2Λ_T can you get?",
        "Fit the exponent of regret in T for each algorithm at a fixed gap and at the gap √(K ln T / T).",
        "Break one assumption at a time: unbounded heavy-tailed rewards, an AR(1) reward with ϕ = 0.1, a mean that jumps at T/2, a linear model with a small misspecification. For each, say which line of the proof fails and what the simulation shows."
      ],
      "deliverables": [
        "Code with one test per inequality.",
        "Table: algorithm × assumption broken, with mean regret, 95th and 99.5th percentile, and coverage.",
        "One page: which assumption matters most for a trading application and why."
      ],
      "acceptance": [
        "Greedy ends in the safe arm in 2/3 of runs within two Monte Carlo standard errors (at least 2000 runs, T ≥ 2000).",
        "No violation of the one-round and count bounds on the good event.",
        "Measured failure frequency of the UCB and LinUCB confidence sets is below δ in every setting that satisfies the assumptions.",
        "Regret distributions are reported with tail percentiles, not only means, and the under-sized bonus shows its rare large losses in at least 10,000 runs."
      ],
      "extensions": [
        "Add Thompson sampling with a Gaussian prior and compare the tails of its regret with those of UCB.",
        "Replace the union bound over n by the one-dimensional self-normalised bound and compare interval widths over time."
      ]
    },
    {
      "id": "rlt-bandit-p2",
      "title": "Is strategy allocation a bandit? A simulation with honest benchmarks",
      "level": "stretch",
      "hours": "12–18",
      "goal": "Decide, for a stated number of strategies, Sharpe ratios, correlations and speed of change, whether any adaptive allocation rule beats equal weight after costs, and whether a bandit bonus adds anything when paper returns of all strategies are observed. The output is a map of when to adapt, not a backtest.",
      "data": "Simulated returns calibrated to public factor returns (Ken French Data Library, daily): use their volatilities, correlations and fat tails, and set the true Sharpe ratios yourself. Use public or personal data only, never employer data or code.",
      "steps": [
        "Simulate K = 2, 5 and 20 strategies with daily returns, block-bootstrapped residuals and known mean paths: constant, slowly drifting, and switching at random dates.",
        "Implement allocation rules under two feedback regimes. Full information: equal weight, follow the leader, shrunk means with a covariance estimate. Bandit feedback: UCB, sliding-window UCB, LinUCB on strategy characteristics, Thompson sampling with an informative prior on Sharpe ratios.",
        "Write down the power calculation of the lesson for each configuration and predict, before running, which rules can beat equal weight in ten years.",
        "Report regret against the best fixed strategy, regret against the moving best, Sharpe ratio after a linear cost on turnover, and the probability of finishing below equal weight.",
        "Vary the correlation between strategies and the speed of change. Draw the region in which adapting beats equal weight.",
        "Add one setting where feedback really is partial: each strategy has an unknown cost per unit traded that is seen only when it is traded."
      ],
      "deliverables": [
        "Reproducible simulator with a configuration file.",
        "The map of when adapting pays, with confidence bands.",
        "A two-page memo: which feedback is partial in a real multi-strategy book, and what rule you would use there."
      ],
      "acceptance": [
        "Predictions from the power calculation are written before the simulations and compared with them.",
        "Every comparison uses at least 1000 simulated paths and common random numbers across rules.",
        "The window or discount parameters are chosen on separate simulated paths, not on the evaluation paths.",
        "The memo names at least one configuration in which the bandit rule loses to equal weight and explains it with a line of the theory."
      ],
      "extensions": [
        "Replace the regret objective by mean–variance and check whether the ranking of rules changes.",
        "Repeat with the real factor returns as a single path and state how little that path can prove."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The basic theory of stochastic bandits is settled: UCB-type rules are optimal up to logarithms for K arms and for linear rewards, with matching lower bounds. Current work moves in three directions: what happens to the tails of regret and to robustness when the average is optimised, how to do valid inference on data that a bandit collected, and how to reduce contextual problems with rich function classes to ordinary regression. For trading, the relevant results are the negative ones: non-stationary means, heavy tails and small gaps.",
    "threads": [
      {
        "title": "Tails and fragility of optimised algorithms",
        "why": "Tuning a UCB bonus to minimise expected regret makes the regret distribution heavy-tailed: Fan and Glynn show a truncated Cauchy tail for designs that are optimal in the Lai–Robbins sense, and fast growth of regret under slight misspecification. This is the theory behind the rare large losses in the lesson's simulation.",
        "refs": [
          {
            "label": "Fan & Glynn (2021) — The fragility of optimized bandit algorithms",
            "url": "https://arxiv.org/abs/2109.13595"
          },
          {
            "label": "Lai & Robbins (1985) — Asymptotically efficient adaptive allocation rules",
            "url": "https://doi.org/10.1016/0196-8858(85)90002-8"
          },
          {
            "label": "Bubeck, Cesa-Bianchi & Lugosi (2012) — Bandits with heavy tail",
            "url": "https://arxiv.org/abs/1209.1727"
          }
        ]
      },
      {
        "title": "Non-stationary rewards",
        "why": "Forgetting old data (discounted or sliding-window UCB) helps when means change, but the change budget must be guessed. A policy with very low regret on stationary problems must have high regret on some problem with changes, because it stops checking the arms it has dismissed.",
        "refs": [
          {
            "label": "Garivier & Moulines (2008) — On upper-confidence bound policies for non-stationary bandit problems",
            "url": "https://arxiv.org/abs/0805.3415"
          },
          {
            "label": "Besbes, Gur & Zeevi (2014) — Optimal exploration-exploitation in a multi-armed-bandit problem with non-stationary rewards",
            "url": "https://arxiv.org/abs/1405.3316"
          },
          {
            "label": "Lattimore & Szepesvári — Bandit Algorithms, ch. 31",
            "url": "https://tor-lattimore.com/downloads/book/book.pdf"
          }
        ]
      },
      {
        "title": "Inference on adaptively collected data",
        "why": "Sample means after adaptive sampling are biased, typically downwards, and usual confidence intervals fail. Reweighted estimators and time-uniform confidence sequences repair this. The self-normalised bound of this module is an early example of the second kind. The same question arises when live strategies are monitored daily and stopped when they look bad.",
        "refs": [
          {
            "label": "Nie, Tian, Taylor & Zou (2017) — Why adaptively collected data have negative bias and how to correct for it",
            "url": "https://arxiv.org/abs/1708.01977"
          },
          {
            "label": "Hadad, Hirshberg, Zhan, Wager & Athey (2019) — Confidence intervals for policy evaluation in adaptive experiments",
            "url": "https://arxiv.org/abs/1911.02768"
          },
          {
            "label": "Howard, Ramdas, McAuliffe & Sekhon (2018) — Time-uniform, nonparametric, nonasymptotic confidence sequences",
            "url": "https://arxiv.org/abs/1810.08240"
          }
        ]
      },
      {
        "title": "Contextual bandits with regression oracles",
        "why": "LinUCB needs a linear model and an ellipsoid. Foster and Rakhlin reduce contextual bandits with a general function class to online regression, with optimal rates and no confidence set. Lattimore, Szepesvári and Weisz quantify what a small misspecification of linear features costs.",
        "refs": [
          {
            "label": "Li, Chu, Langford & Schapire (2010) — A contextual-bandit approach to personalized news article recommendation",
            "url": "https://arxiv.org/abs/1003.0146"
          },
          {
            "label": "Foster & Rakhlin (2020) — Beyond UCB: optimal and efficient contextual bandits with regression oracles",
            "url": "https://arxiv.org/abs/2002.04926"
          },
          {
            "label": "Lattimore, Szepesvári & Weisz (2019) — Learning with good feature representations in bandits and in RL with a generative model",
            "url": "https://arxiv.org/abs/1911.07676"
          }
        ]
      },
      {
        "title": "Bandits for portfolios and for risk",
        "why": "Published portfolio bandits usually observe every asset's return, so their exploration bonus does not do the job it has in the theory. Risk criteria such as mean–variance or the Sharpe ratio change the definition of regret and make the problem harder. A careful application needs both points settled first.",
        "refs": [
          {
            "label": "Shen, Wang, Jiang & Zha (2015) — Portfolio choices with orthogonal bandit learning",
            "url": "https://www.ijcai.org/Proceedings/15/Papers/142.pdf"
          },
          {
            "label": "Sani, Lazaric & Munos (2012) — Risk-aversion in multi-armed bandits",
            "url": "https://arxiv.org/abs/1301.1936"
          },
          {
            "label": "Cassel, Mannor & Zeevi (2018) — A general framework for bandit problems beyond cumulative objectives",
            "url": "https://arxiv.org/abs/1806.01380"
          }
        ]
      },
      {
        "title": "Do language-model agents explore?",
        "why": "In tests on simple bandits, language models did not explore reliably without help: the authors report satisfactory exploration in only one of their configurations. An agent that proposes and tests research ideas can then fail as the greedy rule does in the safe/risky example.",
        "refs": [
          {
            "label": "Krishnamurthy, Harris, Foster, Zhang & Slivkins (2024) — Can large language models explore in-context?",
            "url": "https://arxiv.org/abs/2403.15371"
          }
        ]
      }
    ],
    "openQuestions": [
      "In a multi-strategy book, which quantities are revealed only by deploying capital, and are they large enough to justify paying for exploration?",
      "How should an allocation rule trade off mean regret against the probability of a very large regret, when the decision maker sees one path only?",
      "Is there a useful regret notion for means that drift at a rate comparable to the learning rate, where every algorithm has linear regret?"
    ],
    "brainstorm": [
      "Take a monitoring rule you know (\"cut a strategy after a drawdown of x\"). Write it as a bandit algorithm. What is its bonus, and in which case does it lock into the wrong decision?",
      "Compute the ridge penalty 252/S² for your own signals. Is your current shrinkage weaker or stronger than what a Sharpe bound of S implies?",
      "List five decisions in the research process with feedback only for the option chosen: data vendors, brokers, execution algorithms, research directions, hires. For which is the gap large enough to be learned within a year?"
    ]
  }
});
