LAB.module("hds", {
  "id": "hds-conf",
  "order": 11,
  "title": "Conformal prediction",
  "summary": "Prediction sets with a finite-sample guarantee, for any model. The whole theory grows from one remark: if the new case is not special, its rank among the old ones is uniform. The module proves what follows from it, what cannot follow, and what is left when the world changes. The thread to follow: every guarantee is an average, and the question is always over what.",
  "sources": [
    {
      "label": "Angelopoulos, Barber & Bates — Theoretical Foundations of Conformal Prediction (pre-publication version)",
      "url": "https://arxiv.org/abs/2411.11824"
    },
    {
      "label": "Angelopoulos & Bates — A Gentle Introduction to Conformal Prediction",
      "url": "https://arxiv.org/abs/2107.07511"
    },
    {
      "label": "Koenker & Hallock (2001) — Quantile Regression",
      "url": "http://www.econ.uiuc.edu/~roger/research/rq/QRJEP.pdf"
    },
    {
      "label": "Romano, Patterson & Candès (2019) — Conformalized Quantile Regression",
      "url": "https://arxiv.org/abs/1905.03222"
    },
    {
      "label": "Barber, Candès, Ramdas & Tibshirani — Predictive inference with the jackknife+",
      "url": "https://arxiv.org/abs/1905.02928"
    },
    {
      "label": "Tibshirani, Barber, Candès & Ramdas (2019) — Conformal Prediction Under Covariate Shift",
      "url": "https://arxiv.org/abs/1904.06019"
    },
    {
      "label": "Gibbs & Candès (2021) — Adaptive Conformal Inference Under Distribution Shift",
      "url": "https://arxiv.org/abs/2106.00170"
    }
  ],
  "lessons": [
    {
      "id": "hds-conf-1",
      "title": "Exchangeability, split and full conformal prediction",
      "minutes": 100,
      "links": [
        {
          "label": "Angelopoulos, Barber & Bates, chapters 2–3 and §9.1",
          "url": "https://arxiv.org/abs/2411.11824"
        },
        {
          "label": "Angelopoulos & Bates, §1 and Appendix D",
          "url": "https://arxiv.org/abs/2107.07511"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The one place in the quantile lemma where exchangeability is used.</li><li>Why the rank index is $\\lceil(1-\\alpha)(n+1)\\rceil$ and not $\\lceil(1-\\alpha)n\\rceil$.</li><li>What full conformal needs and split conformal does not: a symmetric fitting algorithm.</li></ul><h3>Predict before you read</h3><ol><li>A model is useless. What is the coverage of its conformal intervals?</li><li>With eight calibration points, how wide is a $90\\%$ interval?</li><li>All scores are $0$ or $1$. Can coverage be close to $90\\%$?</li></ol><h3>Leave with</h3><p>The rank of a new exchangeable score is uniform. Everything else is bookkeeping about ties and about who counts as exchangeable.</p><h3>Equity-QR angle</h3><p>Before you calibrate, decide what one case is. Stocks on the same day are not separate draws from the bag.</p>"
    },
    {
      "id": "hds-conf-2",
      "title": "Conditional coverage and its limits",
      "minutes": 95,
      "links": [
        {
          "label": "Angelopoulos, Barber & Bates, chapter 4",
          "url": "https://arxiv.org/abs/2411.11824"
        },
        {
          "label": "Barber, Candès, Ramdas & Tibshirani — The limits of distribution-free conditional predictive inference",
          "url": "https://arxiv.org/abs/1903.04684"
        },
        {
          "label": "On this site: Hoeffding's inequality",
          "url": "#/m/rlt-sample/learn/0"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>Four different meanings of “conditional”.</li><li>The step from exchangeable to i.i.d. in the Beta law, and an urn that shows why it is needed.</li><li>The invisible atom in the impossibility proof: a change of the distribution that $n$ observations cannot detect.</li></ul><h3>Predict before you read</h3><ol><li>You calibrate a $90\\%$ interval on 100 cases. How often is its real coverage below $88\\%$?</li><li>Is a rule with exact $90\\%$ coverage at every $x$ possible for every distribution?</li><li>Defaults are $1\\%$ of cases. What does marginal coverage of $99\\%$ say about them?</li></ol><h3>Leave with</h3><p>You can have coverage given the data (roughly), given a group fixed in advance (exactly), but not given an exact continuous $x$ without assumptions.</p><h3>Equity-QR angle</h3><p>Put coverage by volatility quintile, sector and year next to the headline number.</p>"
    },
    {
      "id": "hds-conf-3",
      "title": "Adaptive widths: pinball loss, CQR and the jackknife+",
      "minutes": 105,
      "links": [
        {
          "label": "Koenker & Hallock (2001), first sections",
          "url": "http://www.econ.uiuc.edu/~roger/research/rq/QRJEP.pdf"
        },
        {
          "label": "Romano, Patterson & Candès (2019)",
          "url": "https://arxiv.org/abs/1905.03222"
        },
        {
          "label": "Barber, Candès, Ramdas & Tibshirani, jackknife+",
          "url": "https://arxiv.org/abs/1905.02928"
        },
        {
          "label": "Angelopoulos, Barber & Bates, chapter 6",
          "url": "https://arxiv.org/abs/2411.11824"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The integral formula for the pinball loss. It gives the minimiser and the size of the error in one line.</li><li>The sign of the CQR correction.</li><li>In the tournament, who judges each game.</li></ul><h3>Predict before you read</h3><ol><li>What constant minimises the expected loss if being too low costs nine times as much as being too high?</li><li>A fitted quantile band contains $85\\%$ of its training points. Guess the share of new points.</li><li>Leave-one-out residuals are honest. Can the jackknife interval still have zero coverage?</li></ol><h3>Leave with</h3><p>Calibration sets the level, the model sets the shape. The jackknife+ uses all data at the price of a guarantee of $1-2\\alpha$.</p><h3>Equity-QR angle</h3><p>Sizing by the inverse width of a volatility-scaled band is volatility targeting. New information comes only from a richer quantile model.</p>"
    },
    {
      "id": "hds-conf-4",
      "title": "When the distribution moves: weights and adaptive levels",
      "minutes": 105,
      "links": [
        {
          "label": "Tibshirani, Barber, Candès & Ramdas (2019)",
          "url": "https://arxiv.org/abs/1904.06019"
        },
        {
          "label": "Gibbs & Candès (2021), §2 and §4.1",
          "url": "https://arxiv.org/abs/2106.00170"
        },
        {
          "label": "Angelopoulos, Barber & Bates, §7.1–7.4 and §8.3",
          "url": "https://arxiv.org/abs/2411.11824"
        },
        {
          "label": "Barber, Candès, Ramdas & Tibshirani — Conformal prediction beyond exchangeability",
          "url": "https://arxiv.org/abs/2202.13415"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The last point is still a draw from the bag, with new probabilities.</li><li>The mass at $+\\infty$ in the weighted quantile, and when it makes the set infinite.</li><li>The convention for $\\alpha_t\\le0$ in ACI. The proof depends on it.</li></ul><h3>Predict before you read</h3><ol><li>Half of the calibration points get weight zero. What happens to the spread of coverage?</li><li>ACI is run for one year with $\\gamma=0.005$. How strong is its guarantee?</li><li>Name a silly rule with a long-run miss rate of exactly $10\\%$.</li></ol><h3>Leave with</h3><p>Known shift: reweight. Slow unknown drift: fade the past and accept a loss. Anything else: feedback, with a promise about the long-run average only.</p><h3>Equity-QR angle</h3><p>In a crisis the choice of the score, scaled or not by volatility, mattered more than the online correction. Report coverage by period.</p>"
    },
    {
      "id": "hds-conf-5",
      "title": "Conformal p-values with BH, and risk control (optional)",
      "minutes": 70,
      "links": [
        {
          "label": "Angelopoulos, Barber & Bates, §10.1, §10.3 and §10.4",
          "url": "https://arxiv.org/abs/2411.11824"
        },
        {
          "label": "Bates, Candès, Lei, Romano & Sesia — Testing for Outliers with Conformal p-values",
          "url": "https://arxiv.org/abs/2104.08279"
        },
        {
          "label": "Angelopoulos, Bates, Fisch, Lei & Schuster — Conformal Risk Control",
          "url": "https://arxiv.org/abs/2208.02814"
        },
        {
          "label": "On this site: FWER, FDR and Benjamini–Hochberg",
          "url": "#/m/hds-mult/learn/1"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>All p-values share one reference set. Follow the direction of the dependence.</li><li>The smallest possible p-value, and what it does to BH.</li><li>Where monotonicity of the loss enters the risk-control proof.</li></ul><h3>Predict before you read</h3><ol><li>You test $200$ new records against $100$ clean ones with BH at $10\\%$. How often is anything rejected?</li><li>Your $90\\%$ intervals are valid. Are they valid for the ten names with the highest forecasts?</li></ol><h3>Leave with</h3><p>Conformal p-values are positively dependent, so BH works. The same argument controls the mean of any bounded monotone loss.</p><h3>Equity-QR angle</h3><p>A clean history must be long before a nightly check can single out one bad price: about $m/q$ records for one flag.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Conformal threshold",
      "formula": "\\hat q=S_{(k)},\\quad k=\\lceil(1-\\alpha)(n+1)\\rceil",
      "note": "Infinite if k exceeds n, that is, if n is below 1/α − 1."
    },
    {
      "term": "Quantile lemma",
      "formula": "\\Pr(S_{n+1}\\le\\hat q)\\ge\\frac{k}{n+1}\\ge1-\\alpha",
      "note": "Exchangeable scores. Equality on the left without ties."
    },
    {
      "term": "Conformal p-value",
      "formula": "p^y=\\frac{1+\\#\\{i\\le n:S_i\\ge s(X_{n+1},y)\\}}{n+1},\\quad C=\\{y:p^y\\gt\\alpha\\}",
      "note": "Smallest possible value 1/(n+1)."
    },
    {
      "term": "Smoothed p-value",
      "formula": "\\frac{\\#\\{S_i\\gt S_{n+1}\\}+U\\,\\#\\{S_i=S_{n+1}\\}}{n+1}\\sim\\mathrm{Unif}[0,1]",
      "note": "Counts run over all n+1 scores. Exact, but the set is random."
    },
    {
      "term": "Coverage given the calibration set",
      "formula": "F(\\hat q)\\sim\\mathrm{Beta}(k,\\,n+1-k)",
      "note": "i.i.d. and continuous scores. Standard deviation about √(α(1−α)/(n+2))."
    },
    {
      "term": "Tail of that coverage",
      "formula": "\\Pr(F(\\hat q)\\le1-\\alpha-\\Delta)\\le e^{-2n\\Delta^2}",
      "note": "i.i.d. scores, any distribution."
    },
    {
      "term": "Impossibility",
      "formula": "\\Pr(y\\in C(x))\\ge1-\\alpha\\ \\text{for all }(x,y)",
      "note": "Consequence of test-conditional coverage for every distribution, when X has no atoms. Real Y: infinite length with probability at least 1 − α."
    },
    {
      "term": "Mondrian set",
      "formula": "C(x)=\\{y:s(x,y)\\le\\hat q_{g(x,y)}\\}",
      "note": "One threshold per group, computed from that group. Coverage holds given the group."
    },
    {
      "term": "Pinball loss",
      "formula": "E[\\rho_\\tau(Y-d)-\\rho_\\tau(Y-c)]=\\int_c^d(F(t)-\\tau)\\,dt",
      "note": "Minimised at the τ-quantiles. No moments needed."
    },
    {
      "term": "CQR",
      "formula": "C(x)=[\\hat q_{lo}(x)-Q,\\ \\hat q_{hi}(x)+Q],\\quad E_i=\\max\\{\\hat q_{lo}(X_i)-Y_i,\\,Y_i-\\hat q_{hi}(X_i)\\}",
      "note": "Q is the conformal threshold of the E's. It may be negative."
    },
    {
      "term": "Jackknife+",
      "formula": "\\big[-q^+\\{R_i-\\hat f_{-i}(x)\\},\\ q^+\\{\\hat f_{-i}(x)+R_i\\}\\big]",
      "note": "Coverage at least 1 − 2α. Needs exchangeable data and a symmetric algorithm."
    },
    {
      "term": "Weighted draw",
      "formula": "\\Pr(Z_{n+1}=z_i\\mid\\text{bag})=\\frac{w(z_i)}{\\sum_{j\\le n+1}w(z_j)},\\quad w=\\frac{dQ}{dP}",
      "note": "Covariate shift: w depends on x only."
    },
    {
      "term": "Effective sample size",
      "formula": "n_{\\text{eff}}=\\frac{(\\sum_iw_i)^2}{\\sum_iw_i^2}",
      "note": "Governs the spread of coverage, not its mean."
    },
    {
      "term": "Loss with fixed weights",
      "formula": "1-\\alpha-\\sum_{i\\le n}w_i\\,d_{TV}(Z,Z^{(i)})",
      "note": "Weights chosen without the data. Zero loss if exchangeable."
    },
    {
      "term": "ACI",
      "formula": "\\alpha_{t+1}=\\alpha_t+\\gamma(\\alpha-\\mathrm{err}_t),\\quad\\Big|\\tfrac1T\\textstyle\\sum_t\\mathrm{err}_t-\\alpha\\Big|\\le\\frac{\\max\\{\\alpha_1,1-\\alpha_1\\}+\\gamma}{\\gamma T}",
      "note": "Every sequence. Long-run average only, with infinite and empty sets allowed."
    },
    {
      "term": "Conformal risk control",
      "formula": "\\hat\\lambda=\\inf\\{\\lambda:\\hat R(\\lambda)\\le\\alpha-\\tfrac{1-\\alpha}{n}\\}\\ \\Rightarrow\\ E\\,L_{n+1}(\\hat\\lambda)\\le\\alpha",
      "note": "Losses in [0,1], nonincreasing in λ, exchangeable cases."
    }
  ],
  "flashcards": [
    {
      "q": "What does exchangeability say about the last point, given the unordered bag of values?",
      "a": "It is a uniform draw from the bag. So its rank is uniform when there are no ties."
    },
    {
      "q": "Why is the threshold index computed with $n+1$?",
      "a": "The new score takes a place in the ranking too. With the plain empirical quantile and $n=20$, $\\alpha=0.05$, coverage is $19/21=90.5\\%$ instead of $95\\%$."
    },
    {
      "q": "What must be exchangeable for split conformal, and what for full conformal?",
      "a": "Split: calibration and test points, given the training part. Full: all points, and the fitting algorithm must be symmetric."
    },
    {
      "q": "Name three things that marginal coverage does not promise.",
      "a": "Coverage given your calibration set, coverage given $X=x$ (or a group), and independence of the misses of several new cases."
    },
    {
      "q": "How many calibration points give a finite set at level $1-\\alpha$?",
      "a": "At least $1/\\alpha-1$: 9 for 90%, 19 for 95%, 99 for 99%."
    },
    {
      "q": "What happens to the coverage of a conformal set when scores have many ties?",
      "a": "It stays at least $1-\\alpha$ and can be far above it. The bound $1-\\alpha+1/(n+1)$ needs almost surely distinct scores. Randomised tie-breaking makes it exact."
    },
    {
      "q": "What is the law of coverage given the calibration data?",
      "a": "For i.i.d. continuous scores $\\mathrm{Beta}(k,n+1-k)$. For $n=100$ at 90% the 5–95% range is 0.848 to 0.945."
    },
    {
      "q": "Give an exchangeable example in which coverage given the data is 0 with probability about $\\alpha$.",
      "a": "A random ordering of $1,\\dots,n+1$. After $n$ draws the last value is known, and it is covered or not."
    },
    {
      "q": "Sketch the proof that distribution-free coverage at every $x$ is impossible.",
      "a": "Mix $P$ with a tiny atom at $(x,y)$. Under the mixture $Y=y$ given $X=x$, so $C(x)$ must contain $y$ with probability $1-\\alpha$. The data cannot see the change. This holds for every $y$, so the sets are infinite."
    },
    {
      "q": "When is label-conditional calibration needed?",
      "a": "When a rare label matters. A set that never contains the rare label can have high marginal coverage."
    },
    {
      "q": "Why does the pinball loss find quantiles?",
      "a": "Moving the constant from $c$ to $d$ changes the expected loss by $\\int_c^d(F(t)-\\tau)dt$, which is negative below the quantile and positive above."
    },
    {
      "q": "What does the CQR correction do, and what can it not do?",
      "a": "It shifts both ends by one constant so that the level is right on average. It cannot repair a wrong shape across $x$."
    },
    {
      "q": "Why can the plain jackknife fail, and how does the jackknife+ avoid it?",
      "a": "Its residuals come from models on $n-1$ points and its centre from a model on $n$ points. The jackknife+ pairs each residual with the prediction of the same leave-one-out model."
    },
    {
      "q": "Where does the factor 2 in the jackknife+ bound come from?",
      "a": "Pairwise comparisons with changing models may be cyclic. At most $2\\alpha(n+1)-1$ of $n+1$ players can each win $(1-\\alpha)(n+1)$ games."
    },
    {
      "q": "What does weighted conformal prediction assume under covariate shift?",
      "a": "A known likelihood ratio of the features up to a constant, and an unchanged law of $Y$ given $X$."
    },
    {
      "q": "State what ACI guarantees, precisely.",
      "a": "For every sequence, the share of misses over $T$ steps is within $(\\max\\{\\alpha_1,1-\\alpha_1\\}+\\gamma)/(\\gamma T)$ of $\\alpha$. Nothing about a single day, a regime, or the size of the sets."
    },
    {
      "q": "Why is BH valid with conformal p-values that share a reference set?",
      "a": "They are PRDS: if one null looks less strange, the reference set has relatively larger values, and all other p-values rise. This needs independent cases and no ties."
    }
  ],
  "projects": [
    {
      "id": "hds-conf-p1",
      "title": "Ninety per cent of what? Conformal bands through sixty years of the US market",
      "level": "core",
      "hours": "8–12",
      "goal": "Build conformal bands for the daily market return and find out where their coverage comes from: the score, the calibration window or the online correction. The deliverable is a coverage report that you would trust as a risk manager. An assistant may write the code. You predict each table before you see it, and you must be able to say for each method which theorem applies and which of its assumptions is broken.",
      "data": "Kenneth French data library (mba.tuck.dartmouth.edu/pages/faculty/ken.french/data_library.html): daily three-factor file, market return = Mkt-RF + RF, from July 1926. Evaluate from 1 July 1963.",
      "steps": [
        "Write the split-conformal threshold by sorting (do not rely on a library quantile call: rounding of the level can move it by one rank). Test it on simulated data against k/(n+1) and against the Beta law for coverage given the calibration set.",
        "Rolling window of 1,000 days, level 90%. Score A: absolute return. Score B: absolute return divided by yesterday's exponentially weighted volatility (decay 0.94, zero mean, returns squared). Use only information up to the day before.",
        "Before running, write down your guess of the coverage of A and B overall, in the calmest and the most volatile fifth of days, and in September–December 2008.",
        "Add ACI with γ = 0.005 to both scores, with an infinite band when the working level is at or below 0 and when the conformal index exceeds the window. Repeat with γ = 0.05.",
        "Report coverage by volatility fifth, by calendar year and for four crises, plus the share of infinite bands and the median width. Add the probability of a miss after a miss.",
        "Add CQR: linear quantile regression of the return on yesterday's volatility, refitted once a year on data before the calibration window. Does it add anything to score B?",
        "Size a position by the inverse width of each band and by inverse volatility. Explain the relation between the two before you compare results.",
        "Write one page: which method you would use, what you would tell a client the 90% means, and which number would make you switch it off."
      ],
      "deliverables": [
        "Tested code for the four bands and CQR.",
        "Coverage report by fifth, year and crisis, with infinite bands counted.",
        "Your predictions next to the results.",
        "The one-page note."
      ],
      "acceptance": [
        "Unit test: with 99 i.i.d. scores the threshold is the 90th smallest, and the coverage given the calibration set has mean 0.900 and standard deviation 0.030 over many draws.",
        "July 1963 to October 2026, all days, within 0.01: score A 0.891, A with ACI 0.901, B 0.900, B with ACI 0.900.",
        "Most volatile fifth by yesterday's volatility, within 0.02: A 0.75, B 0.92. Calmest fifth: A 0.96, B 0.88.",
        "September–December 2008 (85 days), within 0.03: A 0.36, A with ACI 0.85, B 0.85, B with ACI 0.87. The report says that about 9% of the bands of A with ACI in this period are infinite.",
        "The correlation between inverse width of B and inverse volatility is above 0.99, and the note explains why.",
        "The note names, for each method, what is averaged over in its guarantee."
      ],
      "extensions": [
        "Fixed exponential weights in the calibration window. Plot coverage in 2020 against the decay.",
        "One-sided 99% bands: compare with a normal VaR and count exceedances by year."
      ]
    },
    {
      "id": "hds-conf-p2",
      "title": "Replicate conformal prediction under covariate shift",
      "level": "replication",
      "hours": "5–8",
      "paper": {
        "label": "Tibshirani, Barber, Candès & Ramdas (2019) — Conformal Prediction Under Covariate Shift",
        "url": "https://arxiv.org/abs/1904.06019"
      },
      "goal": "Reproduce the airfoil experiment of the paper (its §2.3): ordinary split conformal loses coverage when the test features are tilted, weighting by the likelihood ratio restores the average, and the spread of the coverage grows. Then break it by letting the law of the outcome given the features change.",
      "data": "UCI Machine Learning Repository, Airfoil Self-Noise (archive.ics.uci.edu): 1,503 rows, five features. Take logarithms of the frequency and of the displacement thickness, as in the paper.",
      "steps": [
        "Split at random into 25% training, 25% calibration, 50% test. Fit a linear model on the training part.",
        "Draw a shifted test set: a quarter as many points as the test set, with replacement, with probabilities proportional to exp(−x₁ + x₅).",
        "Compute unweighted intervals and weighted intervals with the true weight. Remember the mass of the new point at infinity.",
        "Estimate the weights by logistic regression between calibration features and shifted features. Use the odds.",
        "Repeat over at least 500 splits. Record mean and standard deviation of coverage, median width and effective sample size.",
        "Compare the spread with unweighted conformal on a calibration set reduced to the effective size.",
        "Break an assumption: add noise to the outcomes of the shifted set only, with a standard deviation of 5. Show that correct weights no longer help."
      ],
      "deliverables": [
        "Code and a table with paper and replication side by side.",
        "Histogram of coverage for the four cases.",
        "A paragraph on what failed in the last step and why no weighting of features can repair it."
      ],
      "acceptance": [
        "Coverage within 0.015 of the paper: unweighted without shift 0.902, unweighted with shift 0.822, oracle weights 0.908, logistic weights 0.910.",
        "Standard deviation across splits: about 0.02 without shift and between 0.035 and 0.05 in the shifted cases.",
        "Mean effective sample size between 65 and 80 out of 376 calibration points (rounding of the split aside).",
        "After the added noise the coverage with oracle weights is below 0.85.",
        "With constant weights the code returns exactly the ordinary split interval."
      ],
      "extensions": [
        "Weights from a random forest, with clipped probabilities as in the paper.",
        "Label shift: simulate a two-class problem in which the class frequencies change."
      ]
    },
    {
      "id": "hds-conf-p3",
      "title": "Use every observation: jackknife, jackknife+ and full conformal near interpolation",
      "level": "stretch",
      "hours": "6–9",
      "goal": "See with your own data when leave-one-out intervals can be trusted. You compare five intervals for least squares as the number of features passes the number of observations, and explain each number by stability. This connects conformal prediction with the leave-one-out formulas and the interpolation peak of an earlier module.",
      "data": "None. Simulate n = 100 cases with d standard normal features, coefficients of squared norm 10 in a random direction, and unit noise.",
      "steps": [
        "Implement full conformal for least squares exactly, through the affine residuals. Test it first on the mean of 0, 1, 2, 5.",
        "Implement leave-one-out fits with the shortcut formula for d below n and by refitting otherwise, with minimum-norm solutions.",
        "Predict the coverage of training residuals, jackknife, jackknife+ and jackknife-minmax at d = 20, 80, 95 and 100. Then simulate.",
        "Plot the disagreement of the leave-one-out predictions at a new point against d. Relate it to the gap between jackknife and jackknife+.",
        "Repeat d = 100 with a small ridge penalty. Which intervals are repaired, and what does this say about stability?",
        "Build the parity algorithm and show zero coverage of the jackknife."
      ],
      "deliverables": [
        "Code with tests.",
        "Coverage and width against d for the five methods.",
        "A half-page explanation in terms of stability."
      ],
      "acceptance": [
        "Full conformal for the mean of 0, 1, 2, 5 at α = 0.2 returns [−3, 16/3].",
        "With at least 300 repetitions and 20 test points each: jackknife coverage at d = 100 between 0.48 and 0.60, jackknife+ between 0.87 and 0.95.",
        "At d = 80: training residuals 0.26, jackknife 0.90, jackknife+ 0.90, minmax 0.98, each within 0.03.",
        "The parity algorithm gives jackknife coverage 0 and jackknife+ coverage 1 for odd n.",
        "The explanation states the guarantee that holds for each method without assumptions (none, none, 1 − 2α, 1 − α, 1 − α)."
      ],
      "extensions": [
        "CV+ with 5 and 10 folds: coverage, width and computing time.",
        "Coverage given the training set: plot its distribution for split conformal and for jackknife+."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The marginal theory is settled. Work now goes in three directions. The first is the space between marginal and conditional coverage: guarantees over chosen families of shifts or groups. The second is data in time, where online methods have clean long-run statements and the question is how to get local ones. The third is what the sets are used for: selection, risk limits and decisions. In finance several recent preprints report that average coverage can look right while the bad year is badly covered.",
    "threads": [
      {
        "title": "Between marginal and conditional",
        "why": "Coverage at every point is impossible and coverage on average is weak. Gibbs, Cherian and Candès rewrite conditional coverage as coverage under a class of covariate shifts and obtain exact finite-sample results for finite-dimensional classes, for example a list of overlapping groups. The open practical question is which class to choose.",
        "refs": [
          {
            "label": "Gibbs, Cherian & Candès — Conformal Prediction With Conditional Guarantees",
            "url": "https://arxiv.org/abs/2305.12616"
          },
          {
            "label": "Barber, Candès, Ramdas & Tibshirani — The limits of distribution-free conditional predictive inference",
            "url": "https://arxiv.org/abs/1903.04684"
          }
        ]
      },
      {
        "title": "Online methods beyond the long-run average",
        "why": "After ACI, methods tune the step size online with regret bounds on local intervals, use decaying steps that also converge for i.i.d. data, or add integral and forecasting terms from control theory. Each repairs one weakness of the long-run average.",
        "refs": [
          {
            "label": "Gibbs & Candès — Conformal Inference for Online Prediction with Arbitrary Distribution Shifts",
            "url": "https://arxiv.org/abs/2208.08401"
          },
          {
            "label": "Angelopoulos, Barber & Bates — Online conformal prediction with decaying step sizes",
            "url": "https://arxiv.org/abs/2402.01139"
          },
          {
            "label": "Angelopoulos, Candès & Tibshirani — Conformal PID Control for Time Series Prediction",
            "url": "https://arxiv.org/abs/2307.16895"
          },
          {
            "label": "Zaffran et al. — Adaptive Conformal Predictions for Time Series",
            "url": "https://arxiv.org/abs/2202.07282"
          }
        ]
      },
      {
        "title": "Conformal methods in markets",
        "why": "Schmitt calibrates value-at-risk with weights on time and regime similarity and tests it on US equity portfolios. Ryan sizes positions by interval width under a pre-registered protocol: coverage transfers out of sample on average (0.745 against a target of 0.750 over 2022–2024), the economics do not, and a split by year made after the fact shows 59% in 2022. The author warns that this split does not prove that the bad coverage caused the loss. Both are recent preprints and deserve a careful reading rather than trust.",
        "refs": [
          {
            "label": "Schmitt (2026) — Taming Tail Risk in Financial Markets",
            "url": "https://arxiv.org/abs/2602.03903"
          },
          {
            "label": "Ryan (2026) — Conformal Kelly",
            "url": "https://arxiv.org/abs/2608.01494"
          }
        ]
      },
      {
        "title": "Selection, outliers and language models",
        "why": "Conformal p-values with FDR control select cases, not intervals. The same calibration idea is applied to language models: calibrating a stopping rule for sampled answers, or removing claims until the rest is correct with a stated probability.",
        "refs": [
          {
            "label": "Jin & Candès — Selection by Prediction with Conformal p-values",
            "url": "https://arxiv.org/abs/2210.01408"
          },
          {
            "label": "Quach et al. — Conformal Language Modeling",
            "url": "https://arxiv.org/abs/2306.10193"
          },
          {
            "label": "Mohri & Hashimoto — Language Models with Conformal Factuality Guarantees",
            "url": "https://arxiv.org/abs/2402.10978"
          }
        ]
      },
      {
        "title": "What marginal validity costs",
        "why": "Cotton argues that pooling residuals, the most common form of conformal prediction, carries a permanent loss in log score that no amount of data removes. This makes the trade between a guaranteed average and a sharp conditional forecast explicit.",
        "refs": [
          {
            "label": "Cotton (2026) — Marginally Useful: An Information-Gap Identity in Conformal Prediction",
            "url": "https://arxiv.org/abs/2608.07479"
          }
        ]
      }
    ],
    "openQuestions": [
      "Which statement about local coverage in time is both provable without strong assumptions and useful for a horizon of one or two years?",
      "How should calibration cases be counted when 500 stocks share a few common shocks each day?",
      "Can a useful class of algorithms be certified as stable from data, so that cheap jackknife intervals get their nominal level?",
      "How should intervals be compared economically, when the log score, the width and the coverage in crises rank them differently?"
    ],
    "brainstorm": [
      "Calibrate forecasts of trading volume in volatility groups and measure the cost of an execution schedule built on the lower end of the band.",
      "Use one conformal p-value per night for the whole input vector of a model as a drift alarm, and compare its delay with simple z-score limits.",
      "Take one published volatility model and ask how much conformal calibration changes its bands in each decade.",
      "Compare inverse-width sizing from CQR with volatility targeting around scheduled events only, where the shapes should differ most."
    ]
  }
});
