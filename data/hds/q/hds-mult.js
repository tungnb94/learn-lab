LAB.extend("hds-mult", {
  "questions": [
    {
      "id": "hds-mult-q1",
      "type": "derive",
      "difficulty": 2,
      "prompt": "<p>BH at 10% has returned a list. A colleague points at the last signal on it and says: “This one has at most a 10% chance of being false.” Test the claim in a two-group model: each p-value is, independently, null with probability $\\pi_0$ (uniform) and otherwise has a decreasing density $f_1$. Let $G$ and $g$ be the distribution function and density of the mixture.</p><ol><li>For many tests BH rejects $p\\le t^*$. Which equation determines $t^*$, and what share of the list is false?</li><li>Compute the probability that a hypothesis with p-value exactly $t$ is null. Express its ratio to the share in part 1 at $t=t^*$ through the slope of $\\log G$ against $\\log t$.</li><li>Evaluate for one-sided z-tests with $\\pi_0=0.9$, signal mean $3$ and level 10%.</li><li>What should the colleague have said?</li></ol>",
      "whyItMatters": "Capital is allocated to signals, not to lists. The marginal discovery is the one you argue about in the meeting.",
      "hints": [
        "Replace the count R(t)/n by its limit G(t) in the BH condition.",
        "Bayes' rule with densities, not with tail areas.",
        "For normal tests, write g/f₀ through the likelihood ratio exp(μz − μ²/2)."
      ],
      "keyPoints": [
        "$t^*$ is the largest solution of $G(t)=t/\\alpha$. The false share is $\\pi_0t^*/G(t^*)=\\pi_0\\alpha$, here $9\\%$.",
        "The local rate is $\\pi_0/g(t)$. Its ratio to $\\pi_0t/G(t)$ is $G(t)/(t\\,g(t))=1/\\frac{d\\log G}{d\\log t}$. For a decreasing density $G(t)\\ge t\\,g(t)$, so the ratio is at least $1$: the marginal discovery is never better than the average one.",
        "Numerically the threshold is $z^*=2.41$ ($t^*=0.0079$), and the local rate there is $0.37$. The last discovery is false more than one time in three, while the list as a whole is $91\\%$ correct.",
        "“About 9% of this list is noise, and it is concentrated at the bottom.” A statement about one signal needs the local rate, which requires an estimate of the mixture density and not only of tail areas."
      ],
      "followUps": [
        "At which z-score is the local rate 10%? How much shorter is the list if you cut there?",
        "Does the ratio get better or worse when the signals are weaker but more numerous?"
      ],
      "source": {
        "label": "Storey, Taylor & Siegmund (2004), §1–2: FDR at a fixed threshold",
        "url": "http://genomics.princeton.edu/storeylab/papers/623.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-mult-q2",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A signal committee applies BH at 10% to 200 hypotheses. One hundred are old, well-known effects with t-statistics above 8, “included for completeness”. The other hundred are new ideas from this quarter. BH accepts 105. The report says: “Five new signals found, false discovery rate controlled at 10%.”</p><ol><li>Is the statement about FDR control correct?</li><li>Suppose all new ideas are worthless and independent. How many of them pass on average? What is the FDR of the full list, and of the new part?</li><li>Find the general principle that was violated, and name two other ways in which it is violated in research reports.</li><li>Repair the procedure without throwing the old signals away.</li></ol>",
      "whyItMatters": "Padding a list with certain winners is the easiest way to relax a hurdle without breaking any formula.",
      "hints": [
        "What is the BH threshold when at least 100 p-values are essentially zero?",
        "The number of new rejections solves a small fixed-point problem. Simulate it if you like.",
        "FDR control is a statement about one set, chosen before the data."
      ],
      "keyPoints": [
        "Correct for the full list of 105 and for nothing else.",
        "With $k$ new acceptances the threshold is $0.1(100+k)/200\\ge0.05$, so at least five of a hundred nulls are expected below it. A simulation gives $5.3$ on average, at least one in more than $99\\%$ of quarters. The FDR of the full list is $5\\%=\\frac{n_0}n\\alpha$, exactly as the theorem says. The FDP of the new part is $100\\%$ whenever it is non-empty.",
        "FDR control does not pass to subsets. Other cases: reporting only the long-only-tradable discoveries after BH on everything; pooling regions with many signals and regions with few, and then quoting the level for each region.",
        "Test the new family on its own, or give families their own budgets. Known effects belong in the model as controls: test whether the new signal adds to them."
      ],
      "followUps": [
        "Can padding with hopeless hypotheses hurt a good signal in the same way?",
        "Weighted BH gives each hypothesis a weight. Which condition on the weights keeps the proof alive?"
      ],
      "source": {
        "label": "Benjamini & Hochberg (1995), §2: definition of the error rate for one family",
        "url": "http://www.math.tau.ac.il/~ybenja/MyPapers/benjamini_hochberg1995.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-mult-q3",
      "type": "counterexample",
      "difficulty": 3,
      "prompt": "<p>Two shortcuts are common once people have heard of e-values.</p><ul><li><strong>Shortcut A.</strong> “I have checked that $\\mathbb E_0[E_t]\\le1$ for every $t$, so I may stop when I like.”</li><li><strong>Shortcut B.</strong> “Each strategy's wealth process is a martingale in its own history, so I may stop all of them on a common review date.”</li></ul><ol><li>Refute A with a sequence of independent variables and a stopping rule for which the stopped value has mean $2$.</li><li>Refute B with two fair coin-tossing strategies, where the past of one contains information about the future of the other.</li><li>State the exact condition that repairs each shortcut.</li><li>Give a realistic pair of equity strategies for which B fails.</li></ol>",
      "whyItMatters": "Optional stopping is the selling point of e-values, and it rests entirely on the conditional expectation. Dashboards violate it silently.",
      "hints": [
        "For A: let E_t be 0 or 2, and wait.",
        "For B: let strategy 1's result today equal strategy 2's result tomorrow.",
        "Which information was used to choose the stopping time, and is the bet fair given that information?"
      ],
      "keyPoints": [
        "A: let $E_t\\in\\{0,2\\}$ with probability $\\frac12$ each, independent. Every $E_t$ is an e-variable. Stopping at the first $t$ with $E_t=2$ is a finite stopping time and $\\mathbb E[E_\\tau]=2$. The sequence is not a process of wealth: money appears from nowhere between $t$ and $t+1$.",
        "B: fair signs $\\xi_1,\\xi_2$. Strategy 1 earns $\\xi_1$ on day 1. Strategy 2 bets everything on day 2, and its sign is again $\\xi_1$. Its wealth is $M_1=1$, $M_2=1+\\xi_1$, a martingale in its own history. Stop at day 1 if $\\xi_1=-1$ and at day 2 otherwise: the mean is $\\frac12\\cdot1+\\frac12\\cdot2=1.5$.",
        "A needs $\\mathbb E_0[E_t/E_{t-1}\\mid\\mathcal F_{t-1}]\\le1$ (or domination by such a process), not a bound at each fixed time. B needs fairness with respect to the filtration that contains everything used to choose the review date.",
        "Lead–lag pairs: a large-cap industry strategy whose results predict the small-cap version next week, or the same signal traded in two time zones."
      ],
      "followUps": [
        "Suppose the review date is a fixed calendar date. Is shortcut B harmless then?",
        "How would you test on data whether strategy 1's past predicts strategy 2's returns, and what error rate would that test need?"
      ],
      "source": {
        "label": "Ramdas & Wang, §7.2–7.3 (stopping, test supermartingales and e-processes)",
        "url": "https://arxiv.org/abs/2410.23614",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-mult-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>You have 100 real signals, each with an expected z-score of $3$. A new data vendor lets you add useless candidates. All tests are independent and one-sided. Before computing anything, predict what happens to the power (share of the 100 found) of three procedures when the total number of tests grows from $200$ to $1{,}000$, $10{,}000$ and $100{,}000$: BH at 10%, BY at 10%, Bonferroni at 5%.</p><ol><li>Which falls fastest? Do any two curves cross?</li><li>Write the equation for the BH threshold and explain why BH also decays, although the FDR is only a proportion.</li><li>Compare the z-threshold of BH at $100{,}000$ tests with $\\sqrt{2\\log n}$.</li><li>What does this say about buying more data fields?</li></ol>",
      "whyItMatters": "“FDR scales, FWER does not” is a half-truth. FDR scales with the number of real signals, not with the number of tests.",
      "hints": [
        "In the limit BH's threshold t solves a balance of false and true rejections.",
        "With a fixed number of signals the fraction of signals goes to zero.",
        "Remember the factor S(n) in BY."
      ],
      "keyPoints": [
        "Simulated power (BH / BY / Bonferroni): $n=200$: $0.91/0.69/0.32$. $n=1{,}000$: $0.72/0.39/0.19$. $n=10{,}000$: $0.37/0.11/0.08$. $n=100{,}000$: $0.12/0.02/0.03$. BY starts above Bonferroni and ends below it.",
        "BH needs $n_0t\\approx\\alpha\\,(n_0t+100\\,\\bar\\Phi(z_t-3))$, so the expected number of false rejections it allows is tied to the number of true ones found. As $n_0$ grows, $t$ must shrink almost like $1/n_0$, just as for Bonferroni.",
        "At $n=100{,}000$ the BH threshold is about $z=4.2$, against $\\sqrt{2\\log n}=4.8$ and Bonferroni's $4.9$. The gap in z is small, but at a signal of $3$ it is worth a factor of four in power.",
        "Fields bought without a prior reduce the power for the signals you already had. New data should enter as its own family, or with a prior weight."
      ],
      "followUps": [
        "Repeat with 1% real signals at every n. Which curves are now flat?",
        "How would the answer change if the useless candidates were near copies of each other?"
      ],
      "source": {
        "label": "Unofficial STATS 300C student notes, lectures 4–6 (comparison of FWER and FDR procedures)",
        "url": "https://web.stanford.edu/~lindrew/stats300C.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-mult-q5",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Design the error-control policy of a signal library. Facts: twelve theme families of very different size (5 to 400 candidates), about ten new candidates a month, strong correlation inside families, weak across them, twenty years of monthly data, and a combination model downstream that shrinks weights towards zero. Management wants one number for “how much of the library is noise”.</p><p>Decide and defend: (i) the unit of testing, (ii) the null hypothesis and the test statistic, (iii) the error rate and level, (iv) the procedure under dependence, (v) how new candidates enter over time without re-testing everything, (vi) the number for management and its uncertainty, (vii) what evidence would make you change the policy.</p>",
      "whyItMatters": "No theorem covers the whole pipeline. The skill is to know which part is guaranteed, which is simulated and which is judgement.",
      "hints": [
        "Start from the use: what does a false signal cost when weights are shrunk?",
        "Two levels: is there anything in the family, and which members?",
        "A monthly decision is a sequential problem. Which of the four lessons speaks about that?"
      ],
      "keyPoints": [
        "Unit and null: near-duplicates are merged into groups first. The null is conditional on known factors and accepted signals (\"adds nothing\"), tested on dates, not on stock-months.",
        "Error rate: since weights are shrunk and diversified, FDR at 10–20% within families is defensible. FWER, or a high-confidence bound on the FDP, for anything that gets its own capital. Family-level global tests decide the budget first.",
        "Dependence: no theorem gives BH's level for signed and mixed correlations. Report BH together with BY and with a simulated FDP distribution that resamples whole blocks of dates. Avoid estimated $\\pi_0$.",
        "Time: each candidate carries an e-process from the date it was registered, started after the research sample. Decisions at any review date by e-BH, with fairness defined on the common filtration. The cost in power is stated.",
        "The number for management is an estimated share with an interval or a quantile of the FDP, and it counts abandoned candidates. Triggers for revision: live hit rate of accepted signals below the simulated band, or a change in the correlation structure."
      ],
      "followUps": [
        "What do you do with a signal that was accepted in 2020 and would not be accepted today?",
        "How large would the live sample have to be before the policy itself can be judged?"
      ],
      "source": {
        "label": "Synthesis of the four lessons of this module",
        "url": "https://web.stanford.edu/~lindrew/stats300C.pdf",
        "relation": "original"
      }
    },
    {
      "id": "hds-mult-q6",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>A mysterious $+1$ appears in four places: the randomisation p-value $\\frac{1+\\#\\{T_k\\ge T_0\\}}{K+1}$, Storey's $\\hat\\pi_0=\\frac{1+\\#\\{p_i\\gt\\lambda\\}}{(1-\\lambda)n}$, the knockoff+ ratio $\\frac{1+\\#\\{W_j\\le-t\\}}{\\#\\{W_j\\ge t\\}}$, and the e-values built from knockoffs.</p><ol><li>Describe the control group in each case, and the symmetry that makes it a fair comparison for the nulls.</li><li>Show what goes wrong in each without the $+1$. Is the damage a small bias or a complete failure?</li><li>Which of the four needs independence, which only exchangeability?</li><li>Build a fifth member of the family: a placebo test for a trading signal with $K$ fake signals. What must the fakes preserve?</li></ol>",
      "whyItMatters": "One idea, comparison with fakes that are exchangeable with nulls, covers permutation tests, conformal prediction, knockoffs and most sensible placebo backtests.",
      "hints": [
        "In each case ask: what is counted, and is the real object itself one of the things that could have been counted?",
        "For the last two, look at E[B/(m − B)] and E[B/(1 + m − B)] for a binomial B.",
        "Think of what a shuffled signal loses: autocorrelation, sector tilts, turnover."
      ],
      "keyPoints": [
        "Control groups: resampled columns; null p-values above $\\lambda$; negative signs; the same. Symmetries: exchangeability of the real and fake columns; independence and uniformity; fair coin flips.",
        "Without it: a randomisation p-value can be exactly $0$ with probability $1/(K+1)$ under the null, which no valid p-value allows. For Storey and knockoffs, $\\mathbb E\\frac B{m-B}$ is infinite because the denominator can be $0$. With the $+1$ it is at most $\\frac\\lambda{1-\\lambda}$, or $1$ for the fair coin. For all-null knockoffs the plain filter selects something with probability at least $\\frac12$.",
        "The randomisation test needs only exchangeability given the rest. Storey's proof needs independence. The sign-flip property is a form of conditional independence that is <em>produced</em> by the construction and not assumed about the data.",
        "Placebo signals: $p=\\frac{1+\\#\\{\\text{fakes at least as good}\\}}{K+1}$. The fakes must preserve everything that affects the performance statistic under the null (autocorrelation, cross-sectional exposure, turnover, coverage) and break only the link to future returns. Block-shifting the signal in time keeps more of this than shuffling stocks."
      ],
      "followUps": [
        "Where does the same count appear in split conformal prediction?",
        "If the fakes keep the sector tilts of the real signal, which hypothesis is tested?"
      ],
      "source": {
        "label": "Synthesis: Candès et al. (2018) §3–4, Storey et al. (2004) §2, Barber & Candès (2015) §1",
        "url": "https://arxiv.org/abs/1610.02351",
        "relation": "original"
      }
    },
    {
      "id": "hds-mult-q7",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Barras, Scaillet and Wermers (2010) apply a Storey-type estimate of the null share to U.S. mutual funds and conclude that about 75% have zero alpha net of expenses. Andrikogiannopoulou and Papakonstantinou (2019) object that the method cannot see skill in data this noisy. The original authors reply. The same argument is held in every firm about its own signals.</p><p>Take a position on this question: <em>is an estimated $\\pi_0$ of 75% evidence that most managers (or signals) have no skill?</em> Use the formula for $\\hat\\pi_0(\\lambda)$, a power calculation for a fund with a true alpha of 2% per year, and the dependence between funds. Say what evidence would change your mind.</p>",
      "whyItMatters": "The estimate counts effects that are too small to see as zeros. Whether that is a bias or a definition is the core of the dispute.",
      "hints": [
        "Write the expectation of π̂₀(λ) as π₀ plus a term with the p-value law of the non-null funds.",
        "Take a residual volatility of, say, 6% a year and compute the t-statistic of a 2% alpha over ten years.",
        "Is a fund with alpha 0.1% per year a true null? Is the question well posed?"
      ],
      "keyPoints": [
        "$\\mathbb E\\hat\\pi_0(\\lambda)\\approx\\pi_0+(1-\\pi_0)\\frac{\\Pr(p\\gt\\lambda\\mid\\text{non-null})}{1-\\lambda}$. The second term is positive and large when power is low. $\\hat\\pi_0$ is an upper estimate, conservative by construction, which is good for FDR control and bad for measuring skill.",
        "With 6% residual volatility a 2% alpha has a t-statistic near $1.05$ after ten years. Its two-sided p-value is above $0.5$ quite often. The critique reports that 65% of funds with alphas of $\\pm2\\%$ are classed as zero. The reply finds 32% for the longer sample to 2018 and argues that parameter choices matter.",
        "Both can be right: as a method for <em>selecting</em> funds with few false discoveries, conservatism is harmless. As a statement about the <em>share</em> of skill it is not identified without assumptions on the size of small alphas.",
        "Dependence: funds share factor bets, so $\\hat\\pi_0$ is itself noisy (in the simulation behind the lesson's table its 5% and 95% quantiles were about $0.25$ and $1.55$ for a true value of $0.9$ at correlation $0.3$). Evidence that would settle more: longer histories, persistence out of sample, or a model for the whole distribution of alphas."
      ],
      "followUps": [
        "Replace “alpha is exactly zero” by “alpha is below costs”. Which side gains?",
        "Which of the two errors is more expensive for an allocator, and does the answer depend on the fee?"
      ],
      "source": {
        "label": "Barras, Scaillet & Wermers (2010) — False Discoveries in Mutual Fund Performance",
        "url": "https://doi.org/10.1111/j.1540-6261.2009.01527.x",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "The estimate is informative. Controlling for luck shows that most funds have zero alpha net of expenses, and with reasonable parameters and a longer sample the misclassification is moderate.",
          "refs": [
            {
              "label": "Barras, Scaillet & Wermers (2010) — False Discoveries in Mutual Fund Performance: Measuring Luck in Estimated Alphas",
              "url": "https://doi.org/10.1111/j.1540-6261.2009.01527.x"
            },
            {
              "label": "Barras, Scaillet & Wermers (2019) — Reassessing False Discoveries in Mutual Fund Performance: Skill, Luck, or Lack of Power? A Reply",
              "url": "https://doi.org/10.2139/ssrn.3439231"
            }
          ]
        },
        {
          "position": "The method lacks power. At the signal-to-noise ratio of fund returns, economically large alphas are routinely classified as zero, so the share of skilled and unskilled funds is underestimated.",
          "refs": [
            {
              "label": "Andrikogiannopoulou & Papakonstantinou (2019) — Reassessing False Discoveries in Mutual Fund Performance: Skill, Luck, or Lack of Power?",
              "url": "https://doi.org/10.1111/jofi.12784"
            }
          ]
        }
      ]
    },
    {
      "id": "hds-mult-q8",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>For about twenty years it was believed that BH controls the FDR for two-sided Gaussian tests with any correlation matrix. The belief rested on partial proofs and many simulations. In 2026 a preprint (not yet peer reviewed when this was written) gave a one-factor model with a proved FDR above $0.0104$ at level $0.01$.</p><ol><li>In a one-factor model, condition on the factor $Z$. What does BH look like for large $n$, and which two quantities must move together, as functions of $Z$, for the average FDP to exceed the level?</li><li>In the counterexample the nulls load positively on the factor and the signals negatively. Show that for two-sided tests the sign of the null loading makes no difference. What does matter about the loadings?</li><li>Why did simulations miss it? Compute how many independent repetitions are needed to distinguish $0.0104$ from $0.01$, if the FDP has a standard deviation of about $0.03$.</li><li>Is the finding relevant for a long–short signal library? Say what you would check.</li></ol>",
      "whyItMatters": "“Simulations support it” is the standard of proof for most quantitative rules. This case shows what such support is worth, and also how small the damage was.",
      "hints": [
        "Given Z, the tests are independent within blocks, so the empirical distribution of the p-values converges.",
        "BH's FDP at threshold τ is απ₀ times the realised inflation of the null tail at τ.",
        "Two-sided nulls have heavier tails when |Z| is large, whatever the sign."
      ],
      "keyPoints": [
        "Given $Z=z$ the p-value distribution converges to a deterministic $G_z$, and BH's threshold to the last crossing with $t/\\alpha$. The conditional FDP is $\\pi_0\\alpha\\,G_{0,z}(\\tau_z)/\\tau_z$: the inflation of the null tail at the chosen threshold. Its mean at a <em>fixed</em> $t$ is $1$. An excess needs large inflation in states in which the threshold favours it.",
        "The null errors are symmetric, so $|aZ+\\sqrt{1-a^2}\\,\\varepsilon|$ and $|-aZ+\\sqrt{1-a^2}\\,\\varepsilon|$ have the same law given $Z$. The null tail depends on $|Z|$ only, and flipping the null loading (or all signal loadings together, by $Z\\to-Z$) changes nothing. What matters is that the signals move <em>coherently</em>: in one of the two states with large $|Z|$, false rejections are plentiful and the signals are pulled towards zero at the same time, so fewer true discoveries dilute them. With the signal loadings set to zero our evaluation of the limiting FDR gives $0.0096$, which is $\\pi_0\\alpha$ to this precision and below the level. Flipping only one of the two signal loadings gives $0.0099$.",
        "The standard error must be well below $0.0004$, say a quarter of it: $n_{\\text{rep}}\\approx(0.03/0.0001)^2=90{,}000$ runs of a large problem, for one cleverly chosen design. A search over random designs with a few thousand runs would call the result \"about 0.01\". Failures in rare states of a factor are invisible in averages.",
        "An excess of 4%, as in the paper's theorem and in its simulation with 20,000 tests, is irrelevant for practice. Lei's preprint has larger constructions (36% at level $0.01$, two-sided), still not a disaster. For a library: estimate the loadings of null-like and signal-like strategies on common factors, simulate the FDP conditional on factor states, and care more about its spread than about its mean."
      ],
      "followUps": [
        "Design a search that would have found the counterexample: which parameters, which objective, which variance reduction?",
        "What standard should a desk demand before it calls a numerical regularity “known”?"
      ],
      "source": {
        "label": "Dobriban (2026, preprint), Theorem 1 and §2; Lei (2026, preprint)",
        "url": "https://arxiv.org/abs/2607.12208",
        "relation": "motivated by"
      }
    }
  ],
  "problems": [
    {
      "id": "hds-mult-x1",
      "title": "Two p-values, two ways to combine them",
      "points": 10,
      "difficulty": 1,
      "source": {
        "label": "Unofficial STATS 300C student notes, lecture 1 (Fisher and Bonferroni)",
        "url": "https://web.stanford.edu/~lindrew/stats300C.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Two tests of the same idea, on two markets, give $p_1$ and $p_2$. Under the global null they are uniform. Let $C=p_1p_2$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "For independent $p_1,p_2$ show that Fisher's combined p-value is $C(1-\\log C)$. Do it directly from the product, without the chi-square law.",
          "hints": [
            "Condition on $p_1=u$ and split at $u=c$."
          ],
          "solution": "<p>For $0\\lt c\\lt1$: if $u\\le c$ then $u\\,p_2\\le c$ for certain; if $u\\gt c$ the probability is $c/u$. So</p>$$\\Pr(p_1p_2\\le c)=c+\\int_c^1\\frac cu\\,du=c-c\\log c=c(1-\\log c).$$<p>Fisher's test rejects for small $C$, and $c\\mapsto c(1-\\log c)$ is increasing on $(0,1)$ (derivative $-\\log c$). So the p-value of the observed product is $C(1-\\log C)$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Conditioning and the split at u = c"
            },
            {
              "pts": 1,
              "item": "Integral"
            },
            {
              "pts": 1,
              "item": "Identifies the distribution function at C as the p-value"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Evaluate for $p=(0.04,0.06)$. Compare with the exact p-value of the minimum, $1-(1-p_{(1)})^2$.",
          "hints": [
            "$C=0.0024$."
          ],
          "solution": "<p>$\\log0.0024=-6.032$, so Fisher gives $0.0024\\cdot7.032=0.0169$. The minimum gives $1-0.96^2=0.0784$. Two moderate results agree, and only the product notices.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Fisher 0.0169"
            },
            {
              "pts": 1,
              "item": "Minimum 0.078"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Now suppose that both tests use the same data and $p_1=p_2$ always. What is the true size of Fisher's test at nominal 5%, and of the minimum rule? You may use that $x^2(1-2\\log x)=0.05$ at $x=0.0933$.",
          "hints": [
            "Write both rejection rules as a condition on the single uniform variable $p_1$."
          ],
          "solution": "<p>With $C=p_1^2$, Fisher rejects when $p_1^2(1-2\\log p_1)\\le0.05$. The left side increases in $p_1$, so this is $p_1\\le0.0933$, and the size is $9.3\\%$, almost twice the nominal level. The minimum rule rejects when $1-(1-p_1)^2\\le0.05$, that is $p_1\\le1-\\sqrt{0.95}=0.0253$. Its size is $2.5\\%$. Counting the same evidence twice makes Fisher too generous and the minimum too strict.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Fisher: size 9.3% with the monotonicity argument"
            },
            {
              "pts": 1,
              "item": "Minimum: 2.5%"
            }
          ]
        }
      ],
      "takeaway": "Sum-type combinations exploit agreement and are fooled by dependence. Extreme-type combinations are safe under dependence and blind to agreement."
    },
    {
      "id": "hds-mult-x2",
      "title": "Priors in testing: weights and a fixed order",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Unofficial STATS 300C student notes, lecture 4 (closure and FWER procedures)",
        "url": "https://web.stanford.edu/~lindrew/stats300C.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>You believe in some hypotheses more than in others. Both parts turn such beliefs into power without losing strong FWER control. The p-values are valid, with any dependence.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Fix weights $w_i\\ge0$ with $\\sum_iw_i=1$ before seeing the data, and reject $H_i$ if $p_i\\le w_i\\alpha$. Prove $\\mathrm{FWER}\\le\\alpha$.",
          "hints": [
            "Union bound over true nulls."
          ],
          "solution": "<p>$\\Pr(V\\ge1)\\le\\sum_{i\\in\\mathcal H_0}\\Pr(p_i\\le w_i\\alpha)\\le\\alpha\\sum_{i\\in\\mathcal H_0}w_i\\le\\alpha$. Validity is used in the second step, and that the $w_i$ are constants.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Union bound and validity"
            },
            {
              "pts": 1,
              "item": "States that weights must not depend on the data"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Fix an order $H_1,H_2,\\dots,H_n$ before seeing the data. Test $H_1$ at the <em>full</em> level $\\alpha$. If it is rejected test $H_2$ at level $\\alpha$, and so on. Stop at the first non-rejection. Prove $\\mathrm{FWER}\\le\\alpha$.",
          "hints": [
            "Which true null must be rejected first, if any true null is rejected?"
          ],
          "solution": "<p>Let $i_0$ be the smallest index in $\\mathcal H_0$. It is a fixed number, not random. If any true null is rejected, the procedure has passed all indices before it, in particular it has rejected $H_{i_0}$, so $p_{i_0}\\le\\alpha$. This has probability at most $\\alpha$. No union bound is needed, since only one true null can cause the first error.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "First true null in the order must have been rejected"
            },
            {
              "pts": 1,
              "item": "Its index is non-random"
            },
            {
              "pts": 1,
              "item": "Conclusion by validity"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Five p-values in the order of your prior belief: $0.03,\\ 0.002,\\ 0.04,\\ 0.20,\\ 0.004$, with $\\alpha=0.05$. Which hypotheses are rejected by the fixed order, by Holm, and by weighted Bonferroni with weights $(0.6,0.1,0.1,0.1,0.1)$?",
          "hints": [
            "Sorted for Holm: $0.002, 0.004, 0.03, 0.04, 0.20$."
          ],
          "solution": "<p>Fixed order: $0.03$, $0.002$ and $0.04$ pass, $0.20$ fails. Rejected: 1, 2, 3. Hypothesis 5 is never tested.</p><p>Holm: $0.002\\le0.01$, $0.004\\le0.0125$, $0.03\\gt0.0167$. Rejected: 2 and 5.</p><p>Weighted: thresholds $0.03$ and $0.005$ four times. $0.03\\le0.03$, $0.002\\le0.005$, $0.004\\le0.005$. Rejected: 1, 2, 5.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Fixed order"
            },
            {
              "pts": 1,
              "item": "Holm"
            },
            {
              "pts": 1,
              "item": "Weighted Bonferroni"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "A colleague sorts the hypotheses by p-value and then applies the rule of part b. Where does the proof break, and what is the FWER for $n$ independent true nulls?",
          "hints": [
            "Is $i_0$ still fixed?"
          ],
          "solution": "<p>The order now depends on the data, so the first true null in the order is the one with the <em>smallest</em> p-value, and its probability to be below $\\alpha$ is not $\\alpha$. For $n$ independent uniform nulls the FWER is $1-(1-\\alpha)^n$, the value for uncorrected testing. An order from an independent source (theory, another market, an earlier sample) is fine.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Random index"
            },
            {
              "pts": 1,
              "item": "FWER 1 − (1 − α)^n"
            }
          ]
        }
      ],
      "takeaway": "Prior knowledge is worth real power, provided it is written down before the data are seen."
    },
    {
      "id": "hds-mult-x3",
      "title": "BH: a hand calculation and two structural facts",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Benjamini & Hochberg (1995), §3",
        "url": "http://www.math.tau.ac.il/~ybenja/MyPapers/benjamini_hochberg1995.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>BH rejects the $R=\\max\\{k:p_{(k)}\\le\\alpha k/n\\}$ smallest p-values. The <em>adjusted p-value</em> of a hypothesis is the smallest level $\\alpha$ at which BH rejects it.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that the adjusted p-value of rank $k$ is $\\min_{l\\ge k}\\frac{n\\,p_{(l)}}l$ (capped at $1$). Compute all of them for $n=8$ and $p=0.0005,\\ 0.013,\\ 0.017,\\ 0.018,\\ 0.027,\\ 0.030,\\ 0.048,\\ 0.35$, and read off the list at $\\alpha=0.05$.",
          "hints": [
            "Rank $k$ is rejected if and only if some rank $l\\ge k$ is below its line."
          ],
          "solution": "<p>Rank $k$ is rejected at level $\\alpha$ if and only if $R\\ge k$, that is if some $l\\ge k$ has $p_{(l)}\\le\\alpha l/n$, or $\\alpha\\ge np_{(l)}/l$. The smallest such $\\alpha$ is the minimum over $l\\ge k$.</p><p>The values $8p_{(l)}/l$ are $0.0040,\\ 0.0520,\\ 0.0453,\\ 0.0360,\\ 0.0432,\\ 0.0400,\\ 0.0549,\\ 0.35$. Minima from the right: $0.0040,\\ 0.0360,\\ 0.0360,\\ 0.0360,\\ 0.0400,\\ 0.0400,\\ 0.0549,\\ 0.35$. At $5\\%$ the first six are rejected, including rank 2, whose own ratio is $0.052$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Characterisation through some l ≥ k"
            },
            {
              "pts": 1,
              "item": "Ratios"
            },
            {
              "pts": 1,
              "item": "Running minimum and six rejections"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Prove that BH is monotone: if every p-value is lowered or kept, no rejected hypothesis is lost.",
          "hints": [
            "Use the counts $N(k)=\\#\\{j:p_j\\le\\alpha k/n\\}$."
          ],
          "solution": "<p>Let $p'\\le p$ coordinatewise. Then $N'(k)\\ge N(k)$ for all $k$, so $R'=\\max\\{k:N'(k)\\ge k\\}\\ge R$. If $H_i$ was rejected, $p'_i\\le p_i\\le\\alpha R/n\\le\\alpha R'/n$, so it is still rejected. This is the monotonicity that the PRDS argument needs: the set $\\{R\\le k\\}$ is increasing in the p-values.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "R′ ≥ R through counts"
            },
            {
              "pts": 1,
              "item": "Rejected set is kept"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "You run BH at level $\\alpha$ separately on two families and publish the union. Prove that the FDR of the union is at most $2\\alpha$ whenever each family's FDR is at most $\\alpha$.",
          "hints": [
            "$V=V_1+V_2$ and $R=R_1+R_2$. Compare each piece with its own denominator."
          ],
          "solution": "<p>$\\frac{V_1+V_2}{(R_1+R_2)\\vee1}\\le\\frac{V_1}{R_1\\vee1}+\\frac{V_2}{R_2\\vee1}$, since enlarging a denominator lowers a ratio (and $V_i=0$ if $R_i=0$). Take expectations.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Pointwise inequality"
            },
            {
              "pts": 1,
              "item": "Expectation"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Show that the bound is nearly reached: compute the FDR of the union when both families consist of independent true nulls with uniform p-values. Then explain why it is <em>much</em> smaller than $2\\alpha$ when both families have many true discoveries.",
          "hints": [
            "Under the global null the FDP is an indicator."
          ],
          "solution": "<p>For a family of true nulls the FDR is the probability of any rejection, $\\alpha$. The union makes an error if either family does: $1-(1-\\alpha)^2=2\\alpha-\\alpha^2$, for independent families. With many rejections in both, $\\frac{V_1+V_2}{R_1+R_2}$ is a weighted mean of the two proportions, so if each is close to its mean the union is close to at most $\\alpha$. The factor $2$ is the price of rare lucky lists, not of large ones.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "1 − (1 − α)²"
            },
            {
              "pts": 1,
              "item": "Weighted-mean argument"
            }
          ]
        }
      ],
      "takeaway": "The FDR of a union can double only when the lists are nearly empty. That is the normal case for small, weak families."
    },
    {
      "id": "hds-mult-x4",
      "title": "One common shock: FDR control with an ugly distribution",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Benjamini & Yekutieli (2001), §2; Storey, Taylor & Siegmund (2004), §2",
        "url": "http://www.math.tau.ac.il/~ybenja/MyPapers/benjamini_yekutieli_ANNSTAT2001.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>An extreme model of correlated signals. There are $n$ hypotheses. The $n_1\\ge1$ false nulls have p-value $0$. The $n_0=n-n_1$ true nulls all have the <em>same</em> p-value $P$, uniform on $[0,1]$. Think of one common factor that drives every worthless signal. BH runs at level $\\alpha\\lt1$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Find the number of rejections as a function of $P$, the distribution of the FDP and the FDR.",
          "hints": [
            "For $P\\gt\\alpha$, can any rank above $n_1$ be below its line?"
          ],
          "solution": "<p>If $P\\le\\alpha$, then $p_{(n)}=P\\le\\alpha n/n$, so $R=n$ and $\\mathrm{FDP}=n_0/n$. If $P\\gt\\alpha$, every rank $k\\gt n_1$ has $p_{(k)}=P\\gt\\alpha\\ge\\alpha k/n$, so $R=n_1$ and $\\mathrm{FDP}=0$. Hence the FDP is $n_0/n$ with probability $\\alpha$ and $0$ otherwise, and $\\mathrm{FDR}=\\frac{n_0}n\\alpha$, the same value as under independence.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Two cases for R"
            },
            {
              "pts": 1,
              "item": "Two-point law of the FDP"
            },
            {
              "pts": 1,
              "item": "FDR"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Let $n=500$, $n_0=450$, $\\alpha=0.1$. What does the user see in a bad draw, how often, and what does Markov's inequality say about $\\Pr(\\mathrm{FDP}\\ge0.5)$?",
          "hints": [
            "Markov: $\\Pr(\\mathrm{FDP}\\ge c)\\le\\mathrm{FDR}/c$."
          ],
          "solution": "<p>In one study out of ten, all $500$ signals are \"discovered\" and $90\\%$ of them are false. In the other nine the list is perfect. The FDR is $9\\%$. Markov gives $\\Pr(\\mathrm{FDP}\\ge0.5)\\le0.09/0.5=0.18$, and the truth is $0.10$. FDR control implies a tail bound, but a weak one, and here nearly the worst case happens.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Bad draw: 500 rejections, 90% false, probability 0.1"
            },
            {
              "pts": 1,
              "item": "Markov 0.18 against 0.10"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Now use Storey's adaptive rule: $\\hat\\pi_0=\\frac{1+\\#\\{p_i\\gt1/2\\}}{n/2}$, and reject $p_i\\le t^*$, with $t^*$ the largest $t\\le\\frac12$ such that $\\hat\\pi_0\\,nt/(R(t)\\vee1)\\le\\alpha$. Show that for $n\\ge1/\\alpha$ the FDR is $\\frac{n_0}{2n}$.",
          "hints": [
            "Distinguish $P\\le\\frac12$ and $P\\gt\\frac12$. In the first case no p-value exceeds $\\frac12$."
          ],
          "solution": "<p>If $P\\le\\frac12$, then $\\hat\\pi_0=\\frac2n$. At $t=\\frac12$ everything is rejected, $R(t)=n$, and the estimate is $\\frac2n\\cdot n\\cdot\\frac12/n=\\frac1n\\le\\alpha$. So $t^*=\\frac12$, all $n$ are rejected, and $\\mathrm{FDP}=n_0/n$. If $P\\gt\\frac12$, no null can be rejected, since $t^*\\le\\frac12$, and $\\mathrm{FDP}=0$. So $\\mathrm{FDR}=\\frac12\\cdot\\frac{n_0}n$. For $n_0=0.9n$ this is $45\\%$ at a nominal level of 10%.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Case P ≤ 1/2: π̂₀ = 2/n and everything rejected"
            },
            {
              "pts": 1,
              "item": "Case P > 1/2"
            },
            {
              "pts": 1,
              "item": "FDR n₀/(2n)"
            }
          ]
        }
      ],
      "takeaway": "The same dependence leaves BH's mean untouched, ruins its spread, and destroys any rule that estimates the null share from the same p-values."
    },
    {
      "id": "hds-mult-x5",
      "title": "The knockoff filter on twelve variables",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Barber & Candès (2015), §1 (knockoff and knockoff+ thresholds)",
        "url": "https://arxiv.org/abs/1404.5609",
        "relation": "motivated by"
      },
      "stem": "<p>Twelve variables have statistics</p>$$W=(4.1,\\ 3.7,\\ -0.3,\\ 2.9,\\ 2.2,\\ -1.6,\\ 1.4,\\ 5.0,\\ 0.9,\\ -0.2,\\ 1.1,\\ 2.5).$$<p>Knockoff+ uses the smallest $t$ among the $|W_j|$ with $\\frac{1+\\#\\{W_j\\le-t\\}}{\\#\\{W_j\\ge t\\}\\vee1}\\le q$. The plain filter omits the $1$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Tabulate positives and negatives for each threshold. Which variables are selected by knockoff+ at $q=0.2$ and at $q=0.25$, and by the plain filter at $q=0.2$?",
          "hints": [
            "Sort by $|W|$ and note the signs: $+,+,+,+,+,+,-,+,+,+,-,-$."
          ],
          "solution": "<table><thead><tr><th>$t$</th><th>positives</th><th>negatives</th><th>with $+1$</th><th>plain</th></tr></thead><tbody><tr><td>2.9</td><td>4</td><td>0</td><td>0.250</td><td>0</td></tr><tr><td>2.5</td><td>5</td><td>0</td><td>0.200</td><td>0</td></tr><tr><td>2.2</td><td>6</td><td>0</td><td>0.167</td><td>0</td></tr><tr><td>1.6</td><td>6</td><td>1</td><td>0.333</td><td>0.167</td></tr><tr><td>1.4</td><td>7</td><td>1</td><td>0.286</td><td>0.143</td></tr><tr><td>1.1</td><td>8</td><td>1</td><td>0.250</td><td>0.125</td></tr><tr><td>0.9</td><td>9</td><td>1</td><td>0.222</td><td>0.111</td></tr><tr><td>0.3</td><td>9</td><td>2</td><td>0.333</td><td>0.222</td></tr><tr><td>0.2</td><td>9</td><td>3</td><td>0.444</td><td>0.333</td></tr></tbody></table><p>Knockoff+ at $q=0.2$: the smallest admissible $t$ is $2.2$, six variables (1, 2, 4, 5, 8, 12). At $q=0.25$: $t=0.9$, nine variables. Plain at $q=0.2$: $t=0.9$, nine variables. The search takes the smallest admissible threshold, so it passes over the bad values at $1.6$ and $1.4$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Table of counts"
            },
            {
              "pts": 1,
              "item": "q = 0.2: T = 2.2, six"
            },
            {
              "pts": 1,
              "item": "q = 0.25: T = 0.9, nine"
            },
            {
              "pts": 1,
              "item": "Plain filter: nine"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "All $p$ variables are nulls with $W_j\\ne0$ and distinct $|W_j|$. Show that the plain filter selects something with probability at least $\\frac12$, for every $q\\in(0,1)$. What is its FDR then?",
          "hints": [
            "Look at the largest $|W_j|$."
          ],
          "solution": "<p>The variable with the largest $|W_j|$ has a positive sign with probability $\\frac12$. In that case at $t=\\max|W_j|$ the ratio is $0/1\\le q$, an admissible threshold exists, and at the final threshold there is at least one positive (with no positives the ratio is the number of negatives, which is at least $1\\gt q$). Since every selection is false, $\\mathrm{FDR}\\ge\\frac12$. (A simulation with $200$ nulls and 20,000 repetitions gives $0.51$ at $q=0.2$.)</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Sign of the largest statistic"
            },
            {
              "pts": 1,
              "item": "FDR at least 1/2"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "In the same situation, show that knockoff+ selects something with probability at least $2^{-\\lceil1/q\\rceil}$ (for $p\\ge\\lceil1/q\\rceil$) and at most $q$. Evaluate both for $q=0.2$.",
          "hints": [
            "Lower bound: the first $\\lceil1/q\\rceil$ signs. Upper bound: the FDR theorem."
          ],
          "solution": "<p>Let $m=\\lceil1/q\\rceil$. If the $m$ largest $|W_j|$ all have positive signs (probability $2^{-m}$), the ratio at the $m$-th is $\\frac1m\\le q$, so something is selected. For the upper bound, all selections are false, so the probability of selecting is the FDR, which is at most $q$. For $q=0.2$: between $\\frac1{32}=0.031$ and $0.2$. (Simulation with $200$ nulls, 20,000 repetitions: $0.033$.) Under the global null knockoff+ is far more conservative than its level.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Lower bound by a run of positive signs"
            },
            {
              "pts": 1,
              "item": "Upper bound by the theorem"
            },
            {
              "pts": 1,
              "item": "Values 0.031 and 0.2"
            }
          ]
        }
      ],
      "takeaway": "The +1 separates a procedure that reports something in half of all empty studies from one that almost never does."
    },
    {
      "id": "hds-mult-x6",
      "title": "A live strategy under a sequential test",
      "points": 15,
      "difficulty": 3,
      "source": {
        "label": "Ramdas & Wang, §3 (Gaussian example) and §7 (sequential testing)",
        "url": "https://arxiv.org/abs/2410.23614",
        "relation": "motivated by"
      },
      "stem": "<p>Volatility-scaled daily returns are $X_1,X_2,\\dots$, independent $N(\\theta,1)$, with annual Sharpe ratio $\\mathrm{SR}=\\theta\\sqrt{252}$. $S_t=\\sum_{s\\le t}X_s$. You may use the mixture process $\\bar M_t=\\sqrt{\\frac c{t+c}}\\,\\exp\\big(\\frac{S_t^2}{2(t+c)}\\big)$, a non-negative martingale with mean $1$ when $\\theta=0$, and Ville's inequality.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "<strong>Is it dead?</strong> The backtest promised $\\mathrm{SR}_0$. Take the promise $\\theta_0$ as the null and bet on $\\theta=0$. Write the likelihood-ratio e-process. If the strategy is in fact dead, how fast does log-wealth grow per year, and how long does it take to reach $20$ on average for $\\mathrm{SR}_0=1$ and for $\\mathrm{SR}_0=2$?",
          "hints": [
            "Swap the roles of null and alternative in $\\exp(\\mu S_t-t\\mu^2/2)$."
          ],
          "solution": "<p>$L_t=\\prod_s\\frac{\\varphi(X_s)}{\\varphi(X_s-\\theta_0)}=\\exp\\big(-\\theta_0S_t+\\frac{t\\theta_0^2}2\\big)$. For $\\theta=0$, $\\mathbb E\\log L_t=t\\theta_0^2/2$, which is $\\mathrm{SR}_0^2/2$ per year. The mean time to $\\log20=2.996$ is about $2\\log20/\\mathrm{SR}_0^2$ years: $6.0$ years for $\\mathrm{SR}_0=1$ and $1.5$ years for $\\mathrm{SR}_0=2$. The bolder the promise, the sooner a dead strategy is exposed.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "E-process with the roles swapped"
            },
            {
              "pts": 1,
              "item": "Growth SR₀²/2 per year"
            },
            {
              "pts": 1,
              "item": "6.0 and 1.5 years"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "<strong>A confidence sequence.</strong> Show that with probability at least $1-\\alpha$, simultaneously for all $t\\ge1$,$$\\Big|\\theta-\\frac{S_t}t\\Big|\\lt\\frac1t\\sqrt{(t+c)\\Big(2\\log\\frac1\\alpha+\\log\\frac{t+c}c\\Big)}.$$Evaluate the half-width in Sharpe units after five years ($t=1260$, $c=252$, $\\alpha=0.05$), and compare it with the fixed-time interval.",
          "hints": [
            "Apply the mixture process to $X_s-\\theta$.",
            "Ville: with probability at least $1-\\alpha$ the process never reaches $1/\\alpha$."
          ],
          "solution": "<p>If the true mean is $\\theta$, the variables $X_s-\\theta$ are independent $N(0,1)$, so $\\bar M_t$ computed from $S_t-t\\theta$ is a non-negative martingale with mean $1$. By Ville's inequality, with probability at least $1-\\alpha$, $\\bar M_t\\lt1/\\alpha$ for all $t$. Taking logarithms,</p>$$\\frac{(S_t-t\\theta)^2}{2(t+c)}\\lt\\log\\frac1\\alpha+\\frac12\\log\\frac{t+c}c.$$<p>Multiply by $2(t+c)$, take roots and divide by $t$.</p><p>Numbers: $t+c=1512$, $2\\log20=5.991$, $\\log6=1.792$. The root is $\\sqrt{1512\\cdot7.783}=108.5$. Divided by $1260$ and multiplied by $\\sqrt{252}$: $\\pm1.37$. The fixed-time interval is $\\pm1.96/\\sqrt5=\\pm0.88$. The right to look every day costs a factor of $1.56$ in width. (In 10,000 simulated twenty-year histories, the sequence missed the truth at some time in $2.7\\%$, and the fixed-time interval, checked daily from day 21, in $53\\%$.)</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Martingale for the centred data and Ville"
            },
            {
              "pts": 1,
              "item": "Algebra"
            },
            {
              "pts": 1,
              "item": "Half-width 1.37"
            },
            {
              "pts": 1,
              "item": "Comparison with 0.88"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "<strong>Two reports.</strong> Research and risk each compute an e-value for $\\theta=0$ from the <em>same</em> live year, with bets on $\\mathrm{SR}=0.5$ and $\\mathrm{SR}=1.5$. They obtain $1.78$ and $2.65$. May you report the product, $4.7$? What may you report? Next year a new e-value of $3$ comes from fresh data. What now?",
          "hints": [
            "Same data: which combination is always valid?"
          ],
          "solution": "<p>Not $4.7$: the two are functions of the same data, and the product of dependent e-variables can have a null mean above $1$. (Here $\\mathbb E_0[L(\\mu_1)L(\\mu_2)]=e^{n\\mu_1\\mu_2}$, which is $e^{0.75}=2.1$ for one year.) The average $2.2$ is valid, or any weighted average with weights fixed in advance. The new year is fair given the past, so it may be multiplied: $2.215\\cdot3=6.6$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Product rejected with the reason"
            },
            {
              "pts": 1,
              "item": "Average 2.2"
            },
            {
              "pts": 1,
              "item": "Product with new data 6.6"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "<strong>Wrong size of bet.</strong> The truth is $\\mathrm{SR}=0.6$. Compute the expected log-wealth after ten years for bets on $\\mathrm{SR}=0.6$, $1.2$ and $1.5$. State the rule.",
          "hints": [
            "In annual units the growth rate is $\\mu\\theta-\\mu^2/2$ with Sharpe ratios in place of $\\mu$, $\\theta$."
          ],
          "solution": "<p>Growth per year: $0.6\\cdot0.6-0.18=0.18$; $1.2\\cdot0.6-0.72=0$; $1.5\\cdot0.6-1.125=-0.225$. After ten years: $1.8$, $0$ and $-2.25$. The rate is positive only for bets below twice the truth. Shade the backtest Sharpe ratio before you use it as the bet, or use the mixture.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Three values"
            },
            {
              "pts": 1,
              "item": "Rule: bet below twice the truth"
            }
          ]
        }
      ],
      "takeaway": "Sequential inference is a question of honest accounting. The evidence in a few live years is small, and no method makes it larger."
    }
  ],
  "projects": [
    {
      "id": "hds-mult-p3",
      "title": "Breaking Benjamini–Hochberg with one common factor",
      "level": "replication",
      "hours": "8–12",
      "paper": {
        "label": "Dobriban (2026, arXiv preprint) — The Benjamini–Hochberg Procedure Can Fail to Control the FDR for Correlated Two-Sided Gaussian Tests",
        "url": "https://arxiv.org/abs/2607.12208"
      },
      "goal": "Reproduce the counterexample of a 2026 preprint against a twenty-year-old conjecture, understand its mechanism, and then compute how bad the worst case is according to Lei's preprint. Neither paper was peer reviewed when this was written, so part of the exercise is to check them. You should finish able to look at a factor model of signal returns and say in which factor states a BH list would be bad.",
      "data": "None. The model is given in the paper: a standard normal factor Z, 96% nulls with loading 0.3, 1% signals with mean 2.4 and loading −0.3, 3% signals with mean 4.4 and loading −0.72, all with unit variance.",
      "steps": [
        "Simulate the model with 10,000 tests and α = 0.01. Estimate the FDR with a standard error and decide what this proves.",
        "Replace simulation by calculation. Given Z = z, the p-value distribution converges to a mixture of three known curves. Find the last crossing with t/α numerically, compute the limiting FDP, and integrate over z.",
        "Plot the limiting FDP against z. Explain the asymmetry between z = −2 and z = 2 and the steep rise beyond z = 2.",
        "Check sensitivity to the search range. Recompute the limit when crossings are sought only up to z-thresholds of 6, 8 and 20. Which factor states make the difference, what p-value thresholds do they have, and how many tests would you need to see them?",
        "Compute Lei's lower bounds for q = 0.01, 0.05, 0.1, 0.2, two-sided and one-sided, from the formulas in the paper.",
        "Change the design: flip the sign of the null loading (predict the result first), flip only one of the two signal loadings, set the signal loadings to zero, vary the null loading. Which changes remove the excess, and why?",
        "Fit a one-factor model to a set of public anomaly or industry portfolio returns and repeat the calculation with its loadings. Report mean and spread of the FDP."
      ],
      "deliverables": [
        "Code for simulation and limit calculation.",
        "Figure: limiting FDP against the factor value.",
        "Table: Lei's bounds against the paper's tables.",
        "Half a page: what a desk should change in its procedure, and what not."
      ],
      "acceptance": [
        "Limiting FDR 0.0116 at α = 0.01 with an unrestricted search for the crossing, above the paper's certified lower bound 0.0104. With z-thresholds limited to 8 the value is 0.0104, with 6 it is 0.0089.",
        "Limiting FDP near 0.025 at z = −2, 0.005 at z = 0, 0.034 at z = 2 and 0.41 at z = 3.",
        "Simulation with 10,000 tests gives a value between 0.009 and 0.012, and the write-up explains why it need not equal the limit and says that 4,000 repetitions (standard error about 0.0005) cannot distinguish 0.0104 from 0.01.",
        "Two-sided bounds divided by q: 1.355, 1.257, 1.209, 1.157 for q = 0.01, 0.05, 0.1, 0.2. One-sided: 1.831, 1.620, 1.515, 1.398.",
        "The write-up explains the coupling between threshold and null tail without formulas."
      ],
      "extensions": [
        "Search for a worse three-block design with an optimiser on top of the limit calculation. How close to Lei's bound do you get?",
        "Apply conditional calibration (Fithian & Lei) to the same model and measure the power that is lost."
      ]
    }
  ]
});
