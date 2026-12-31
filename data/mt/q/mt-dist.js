LAB.extend("mt-dist", {
  "questions": [
    {
      "id": "mt-dist-q1",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A monitoring note says: “We compared the last 500 days of the strategy's 12 inputs and its own daily returns with the 1,500 days used for fitting. MMD with the median bandwidth and 10,000 permutations rejects for returns and for 9 of 12 inputs, all $p\\lt0.001$. The distribution has shifted. We retrain on the last 500 days.”</p><ol><li>Which assumption of the permutation test is violated, and in which direction does the error go?</li><li>Do 10,000 permutations make the result more reliable?</li><li>Suppose the inputs did move. Does it follow that the model is worse now? That retraining on 500 days helps?</li><li>Rewrite the monitoring procedure in five lines.</li></ol>",
      "whyItMatters": "Automatic retraining after a drift alarm trades a possible bias for a certain loss of sample size. The alarm must mean something before it triggers that.",
      "hints": [
        "What happens to the test on a GARCH path without any change?",
        "Separate the law of the inputs $x$ from the law of returns given $x$.",
        "A small $p$-value answers “is there any difference?”. Which question decides about retraining?"
      ],
      "keyPoints": [
        "Exchangeability fails: volatility clustering in returns, and for slow inputs (value, size, carry) strong autocorrelation. The effective number of observations is far below 500. The error is towards false alarms; in the lesson's simulation 49% instead of 5%, for a slow input it would be worse.",
        "More permutations reduce only the Monte Carlo error of $p$ and make a wrong reference law more precise.",
        "Three different things: the law of $x$ moved (covariate shift), the relation between $x$ and returns moved, performance fell. If the model is well specified, a shift of $x$ alone does not make it wrong; it matters where the model is extrapolating or misspecified. Retraining on a third of the data triples the variance of the estimates.",
        "A workable procedure: scale returns by past volatility; for slow inputs test cross-sectional ranks or monthly changes; use blocks longer than the memory and calibrate the false-alarm rate by simulation; report $W_1$ in natural units and the witness function; correct for the 13 tests; decide on retraining by out-of-sample loss of the old against the new fit.",
        "The 1,500 fitting days were also used to choose the model, so the strategy's <em>returns</em> in that period are flattered by selection. A difference in their mean is expected without any shift."
      ],
      "followUps": [
        "How many independent observations does a value signal with a half-life of one year contain in 500 days?",
        "Design the test for the relation between inputs and returns. What does it need that a test on inputs does not?"
      ],
      "source": {
        "label": "Chwialkowski, Sejdinovic & Gretton (2014), §1 (failure of permutation for time series)",
        "url": "https://arxiv.org/abs/1408.5404",
        "relation": "motivated by"
      }
    },
    {
      "id": "mt-dist-q2",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>MMD needs a kernel, $W_1$ needs a distance. The <strong>energy distance</strong> uses the distance as if it were a kernel. For independent $X,X'\\sim P$ and $Y,Y'\\sim Q$ on the line with finite means let $$\\mathcal E(P,Q)=2\\,\\mathbb E|X-Y|-\\mathbb E|X-X'|-\\mathbb E|Y-Y'|.$$</p><ol><li>Show that $\\mathcal E(P,Q)=2\\int(F-G)^2\\,dt$. Conclude that it is zero only if $P=Q$.</li><li>Show that $k(x,y)=|x|+|y|-|x-y|$ is a positive definite kernel and that $\\mathcal E$ is its $\\mathrm{MMD}^2$.</li><li>You now have three functionals of $F-G$: the maximum (KS), the area ($W_1$) and the integral of the square. Compare them when one observation is moved very far out, and when the whole axis is multiplied by $c$.</li></ol>",
      "whyItMatters": "It connects the two lessons on distances in one line and gives a kernel test without a bandwidth.",
      "hints": [
        "Write $|x-y|=\\int(\\mathbf 1[x\\le t]-\\mathbf 1[y\\le t])^2dt$.",
        "In part 2, for $x,y\\ge0$ the function is $2\\min(x,y)$. Find an inner product of two indicator functions that gives it.",
        "In part 2 the terms $|x|$ and $|y|$ cancel in $\\mathrm{MMD}^2$. Why?"
      ],
      "keyPoints": [
        "$\\mathbb E|X-Y|=\\int(F(1-G)+G(1-F))dt$, $\\mathbb E|X-X'|=\\int2F(1-F)dt$, and the same for $Y$. The integrand of $\\mathcal E$ is $2F+2G-4FG-2F+2F^2-2G+2G^2=2(F-G)^2$. Each integral is finite because the means are. If it vanishes, $F=G$ almost everywhere, hence everywhere by right-continuity.",
        "$k(x,y)=2\\int\\psi_x\\psi_y\\,dt$ with $\\psi_x=\\mathbf 1_{(0,x]}$ for $x\\ge0$ and $-\\mathbf 1_{(x,0]}$ for $x\\lt0$. For equal signs this is $2\\min(|x|,|y|)$, for opposite signs $0$, which is $|x|+|y|-|x-y|$ in both cases. An inner product of features is positive definite.",
        "In (2) of the lesson the terms $\\mathbb E|X|$ and $\\mathbb E|Y|$ appear with total weight $2+2-4=0$, which leaves $-\\mathbb E|X-X'|-\\mathbb E|Y-Y'|+2\\,\\mathbb E|X-Y|$. The kernel is unbounded; the embedding exists since $\\mathbb E\\sqrt{|X|}\\lt\\infty$.",
        "One of $n$ points moved by a distance $R$: KS changes by at most $\\frac1n$, $W_1$ by $\\frac Rn$, the squared integral by about $\\frac R{n^2}$. Scaling the axis by $c\\gt0$: KS unchanged, the other two multiplied by $c$.",
        "A check: values $0,1,3$ with $P=(0.5,0.2,0.3)$, $Q=(0.1,0.6,0.3)$: $\\mathcal E=0.32$ both ways."
      ],
      "followUps": [
        "Which characteristic functions weight corresponds to this kernel, and why does it have no bandwidth?",
        "Would you prefer this test to the Gaussian MMD on raw returns with fat tails? On scaled returns?"
      ],
      "source": {
        "label": "Peyré & Cuturi, Example 8.12 (energy distance)",
        "url": "https://arxiv.org/abs/1803.00567",
        "relation": "adapted from"
      }
    },
    {
      "id": "mt-dist-q3",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>“The distributions are close, so the risk is close.” Take $P=\\delta_0$ and $Q_n=(1-\\frac1n)\\delta_0+\\frac1n\\delta_n$: a payoff that is almost always zero and loses $n$ with probability $\\frac1n$.</p><ol><li>Compute total variation, $\\mathrm{MMD}$ with the Gaussian kernel ($h=1$), $W_1$ and the difference of variances as $n\\to\\infty$.</li><li>Which of the four would have warned you about the expected loss? About the variance?</li><li>Find a sequence with $W_1(P,Q_n)\\to0$ whose variances do not converge to the variance of $P$. State which functions of the outcome are safe under each distance.</li><li>Expected shortfall at level $\\alpha$: is it safe under $W_1$?</li></ol>",
      "whyItMatters": "A drift monitor inherits the blind spots of its distance. For short-volatility payoffs the blind spot is exactly where the money is lost.",
      "hints": [
        "All computations need only two points.",
        "Convergence of a distance that is a supremum over test functions protects exactly those test functions, up to a constant.",
        "For part 4 use $\\mathrm{ES}_\\alpha=\\min_c\\{c+\\frac1\\alpha\\mathbb E(L-c)_+\\}$."
      ],
      "keyPoints": [
        "Total variation $\\frac1n\\to0$. $\\mathrm{MMD}^2=\\frac1{n^2}(2-2e^{-n^2/2})\\to0$. $W_1=\\frac1n\\cdot n=1$ for every $n$. Variance of $Q_n$ is $n-1\\to\\infty$.",
        "The mean loss is $1$ under $Q_n$ and $0$ under $P$. Only $W_1$ sees it. None of the first three controls the variance.",
        "$(1-\\frac1{n^2})\\delta_0+\\frac1{n^2}\\delta_n$: $W_1=\\frac1n\\to0$, second moment $1$ for all $n$. Safe: bounded functions under total variation, functions in $H$ under MMD (norm times MMD), Lipschitz functions under $W_1$, quadratic functions need $W_2$.",
        "Yes. $c+\\frac1\\alpha(L-c)_+$ is Lipschitz in $L$ with constant $\\frac1\\alpha$ for every $c$, so the minima differ by at most $\\frac1\\alpha W_1$. The constant $\\frac1\\alpha$ is the price: at 1% the bound is a hundred times $W_1$.",
        "In a sample the event of probability $1/n$ may be missing altogether. No distance computed from the sample can report it."
      ],
      "followUps": [
        "Which distance would you monitor for a book that sells options?",
        "Is a bounded kernel on returns a safety feature (robust to outliers) or a danger? When which?"
      ],
      "source": {
        "label": "Kuhn et al. (2019), §1, consequence of Theorem 2 for Lipschitz losses",
        "url": "https://arxiv.org/abs/1908.08729",
        "relation": "motivated by"
      }
    },
    {
      "id": "mt-dist-q4",
      "type": "predict",
      "difficulty": 3,
      "prompt": "<p>Two independent samples of $n$ points come from the <em>same</em> law on $\\mathbf R^{49}$ with unit variances, and you compute their Euclidean $W_1$. Predict before computing.</p><ol><li>Independent normal coordinates: the distance at $n=125$ is about $8.0$. What is it at $n=1{,}000$?</li><li>Coordinates driven by one factor that explains 90% of each variance, the rest independent: larger or smaller than in part 1 at $n=125$? How fast does it fall?</li><li>A pure factor, all 49 coordinates equal: by which factor does it fall when $n$ doubles?</li><li>The lab found $8.5\\%$ and $7.5\\%$ a day for 49 industries at the same two sample sizes. Which case does it look like, and why, although industries share a strong market factor?</li></ol>",
      "whyItMatters": "The curse of dimension is about the dimension in which the data vary at the scale you look at. Returns have one large direction and many small ones.",
      "hints": [
        "The rate is $n^{-1/d}$ with $d$ the dimension on which the law lives. $8^{-1/49}=0.96$.",
        "The distance has two parts: the factor, which is matched well, and the independent rest, which is not.",
        "In 48 dimensions two independent vectors with variance $s^2$ in each coordinate are about $s\\sqrt{2\\cdot48}$ apart. Nearest-neighbour matching barely improves on that."
      ],
      "keyPoints": [
        "About $7.5$ (our simulation: $8.01,7.85,7.65,7.46$ for $n=125,250,500,1000$). Three doublings gain 7%.",
        "Smaller at once: about $3.1$, since the independent rest has variance $0.1$ and its contribution is about $\\sqrt{0.1}\\times$ that of part 1. It falls slowly as well: $3.14,2.86,2.78,2.65$. What remains after the factor is matched is high-dimensional.",
        "The law lives on a line, so the rate is $n^{-1/2}$, a factor of $\\sqrt2=1.41$ per doubling. The value is $7$ times the one-dimensional distance: $1.10,0.79,0.57,0.40$ (4,000 repetitions).",
        "The slow decay is that of parts 1 and 2: the industry-specific part has 48 dimensions. The level is governed by the size of the specific returns, not by the market factor.",
        "Consequence: reducing the dimension (work with factor returns, or project on the portfolios you can hold) shrinks the covering radius far more than additional years of data."
      ],
      "followUps": [
        "For a book that trades only two portfolios, which Wasserstein ball should you use?",
        "Weed and Bach study laws that look low-dimensional at coarse scales. At which $n$ does the 90% factor law stop looking one-dimensional?"
      ],
      "source": {
        "label": "Weed & Bach (2017), §1 and §5 (dimension at different scales)",
        "url": "https://arxiv.org/abs/1707.00087",
        "relation": "motivated by"
      }
    },
    {
      "id": "mt-dist-q5",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>A machine-learning model scores 1,000 stocks a day from 40 characteristics. Design the drift monitor for its inputs. It must have a stated number of false alarms per year.</p><ol><li>What is one observation: a stock-day, a day, a month?</li><li>Which transformation comes before any test? Consider characteristics that are ranked across stocks each day.</li><li>Choose statistics for (a) each characteristic alone, (b) their joint law, and say what each cannot see.</li><li>Calibrate thresholds. How do you get the false-alarm rate when the data are dependent across stocks and time?</li><li>What happens after an alarm?</li></ol>",
      "whyItMatters": "Textbook two-sample tests on a million dependent rows reject every day. A monitor that always rings is switched off within a month.",
      "hints": [
        "After ranking, what does the marginal law of a characteristic look like on every day?",
        "Missing values and changes of the universe are part of the input law.",
        "Calibrate on history: run the monitor over past years and count."
      ],
      "keyPoints": [
        "Stocks on one day share shocks, and characteristics persist. The day, or for slow characteristics the month, is the unit. Permute or resample whole blocks of days, never stock-days.",
        "Daily cross-sectional ranks have a fixed uniform marginal law, so a marginal test on ranks can never alarm. It tests nothing. What can move: the share of missing values, the joint law of ranks (correlations), the persistence of ranks, and the raw values that feed the ranks.",
        "(a) $W_1$ on raw or robustly scaled values, in units of the cross-sectional spread, plus missing share; blind to joint changes. (b) A low-dimensional summary: average cross-sectional correlation matrix per month and its largest change, or MMD on a few principal components of the characteristics; power is lost quickly if all 40 enter at once.",
        "Replay the monitor on several past years, take thresholds that ring as often as budgeted (for example twice a year over all statistics together), and accept that the past contained real changes, so the threshold is conservative. Block permutation is a cross-check.",
        "An alarm triggers a diagnosis: data fault, universe change, or market change. Then compare model loss in the regions of input space where the new data have moved. Retrain only on that evidence.",
        "State what the monitor does not cover: a changed relation between inputs and returns. That needs realised returns and is slow."
      ],
      "followUps": [
        "Which of your 40 characteristics will ring first when a data vendor changes a definition, and with which statistic?",
        "How would you use the witness function or the transport plan to tell the desk what moved?"
      ],
      "source": {
        "label": "Original; uses the permutation theorem and the lesson on failing deployments on this site",
        "url": "#/m/asd-deploy-monitor/learn/3",
        "relation": "original"
      }
    },
    {
      "id": "mt-dist-q6",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>“Wasserstein distributionally robust portfolios are a principled answer to estimation error.” Against: “They are a norm penalty with an expensive name, and on long-only books a rule for breadth.”</p><p>Argue both sides with the formulas of this module and the papers below. Then settle a concrete case: a long-only fund with 100 stocks, monthly forecasts of low accuracy, a risk model and a 3% position cap. Would you add a Wasserstein term? What evidence would change your mind?</p>",
      "whyItMatters": "The reformulation theorems make robustness cheap to compute, so it is easy to add. Whether it adds anything beyond existing constraints is an empirical and an algebraic question.",
      "hints": [
        "Start from the exact form of the penalty for each transport cost.",
        "Which guarantees need the ball to contain the true law? At which radius do the good results occur?",
        "What would you hold fixed in a fair comparison?"
      ],
      "keyPoints": [
        "For: one parameter with a clear unit, exact and convex reformulations, a statement of which errors are feared, out-of-sample improvement in simulated markets up to a critical radius, and consistent ways to select the radius (holdout, bootstrap, profile inference).",
        "Against: for a linear loss it equals robust optimisation over the mean. With a risk term it is $\\varepsilon\\|w\\|_*$ added to the standard deviation. On long-only fully invested books the Euclidean version prices $1/\\sqrt{N_{\\text{eff}}}$ and the maximum-norm version nothing.",
        "The finite-sample guarantee needs radii that are far too large for a cross-section of stocks; the results come from tuned radii, for which that guarantee does not apply. Tuning needs data as any penalty does.",
        "Fair test: compare at equal effective breadth and equal turnover, with the cap and risk model already in place, breadth fixed before the test window. Chen reports that a breadth cap set from history recovers about five sixths of the gain on his panels, and a residual remains.",
        "In the concrete case the 3% cap and the risk model already force at least 34 names. The marginal effect of the new term is likely small; one parameter sweep shows it. A transport cost built from the forecast errors (large where the forecast is poor) would be the version that adds information."
      ],
      "followUps": [
        "Which transport cost would turn the robust problem into the uncertainty set you would choose by hand from forecast errors?",
        "Does the case for robustness become stronger for long-short books? Use the maximum norm."
      ],
      "source": {
        "label": "Mohajerin Esfahani & Kuhn (2015); Chen (2026)",
        "url": "https://arxiv.org/abs/1505.05116",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Robust formulations with a data-driven radius improve out-of-sample performance and come with guarantees.",
          "refs": [
            {
              "label": "Mohajerin Esfahani & Kuhn (2015) — Data-driven Distributionally Robust Optimization Using the Wasserstein Metric",
              "url": "https://arxiv.org/abs/1505.05116"
            },
            {
              "label": "Blanchet, Chen & Zhou (2018) — Distributionally Robust Mean-Variance Portfolio Selection with Wasserstein Distances",
              "url": "https://arxiv.org/abs/1802.04885"
            }
          ]
        },
        {
          "position": "On long-only books the radius is a choice of breadth; matched on breadth, the in-sample advantage disappears.",
          "refs": [
            {
              "label": "Chen (2026) — Wasserstein penalisation as an endogenous breadth constraint in penalised mean–variance portfolio selection",
              "url": "https://arxiv.org/abs/2611.30046"
            }
          ]
        }
      ]
    },
    {
      "id": "mt-dist-q7",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>Four models are fitted to the same panel of returns: (A) kernel ridge with a Gaussian kernel, (B) ridge on 10,000 random Fourier features, (C) a very wide one-layer network trained by gradient descent and stopped early, (D) the posterior mean of a Gaussian process.</p><ol><li>Write each as $\\hat f(x)=f_0(x)+k(x)^TS(K)(y-f_0)$, with its kernel and its function $S$ of the kernel matrix. Which are identical, and under which conditions?</li><li>Which hyperparameter plays the role of $\\lambda$ in each?</li><li>The signal explains 1% of the variance. What do all four do, and how will their forecasts compare?</li><li>What would be needed for a model to leave this family?</li></ol>",
      "whyItMatters": "Papers present these as competing methods. At a low signal-to-noise ratio they are close relatives, and the choice of inputs and shrinkage matters far more than the label.",
      "hints": [
        "Early stopping: compare $1-(1-\\eta\\mu)^t$ with $\\frac\\mu{\\mu+\\lambda}$ along an eigenvector.",
        "Which kernel does each use? Which of them are chosen by you and which by an architecture?",
        "Count effective degrees of freedom."
      ],
      "keyPoints": [
        "(A) Gaussian $K$, $S=(K+\\lambda I)^{-1}$. (B) $\\hat K=ZZ^T\\to K$ as features are added, same $S$. (D) equals (A) when $\\lambda$ is the noise variance divided by the signal variance of the prior. (C) tangent kernel $\\Theta$, $S=\\Theta^{-1}(I-(I-\\eta\\Theta)^t)$, valid in the lazy regime only.",
        "$\\lambda$ in (A) and (B), the noise-to-signal ratio in (D), the number of steps in (C), roughly $\\lambda\\sim\\frac1{\\eta t}$: for small $\\eta\\mu t$ the fitted share is $\\eta\\mu t$, against $\\mu/\\lambda$.",
        "All shrink to a few effective degrees of freedom: the leading eigenvectors of the kernel matrix. For smooth kernels these are slow functions of the main directions of the inputs, so forecasts are close to each other and close to a regularised low-order model. Differences come from the kernel (scaling of inputs, bandwidth, architecture), hardly from the algorithm.",
        "Leaving the family means that the features depend on the returns: a network outside the lazy regime, boosted trees, any selection of characteristics. This adds flexibility and adds selection bias.",
        "A test: fit (A) with the tangent kernel of the trained network and compare the forecasts. If they agree, no features were learned."
      ],
      "followUps": [
        "Where do trees and boosting stand? Is a random forest a kernel method?",
        "Which of the four gives an honest error bar on returns, and what is assumed for it?"
      ],
      "source": {
        "label": "Original; uses the lessons on random features and wide networks and the lesson on Gaussian processes of this subject",
        "url": "#/m/mt-hilb/learn/3",
        "relation": "original"
      }
    }
  ],
  "problems": [
    {
      "id": "mt-dist-x1",
      "title": "A kernel that sees two moments",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Gretton et al. (2012), §2.2, remark on a degree-two polynomial kernel",
        "url": "https://jmlr.org/papers/v13/gretton12a.html",
        "relation": "motivated by"
      },
      "stem": "<p>On the real line let $k(x,y)=(1+xy)^2$, and let all laws have finite fourth moments.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Show that $k$ is positive definite and that $\\mathrm{MMD}^2(P,Q)=2(\\mathbb EX-\\mathbb EY)^2+(\\mathbb EX^2-\\mathbb EY^2)^2$.",
          "hints": [
            "Expand the square and read off three features."
          ],
          "solution": "<p>$(1+xy)^2=1+2xy+x^2y^2=\\phi(x)^T\\phi(y)$ with $\\phi(x)=(1,\\sqrt2x,x^2)$. An inner product of features is positive definite. By formula (2) of the lesson, $\\mathrm{MMD}^2=\\|\\mathbb E\\phi(X)-\\mathbb E\\phi(Y)\\|^2$, because each double expectation factorises, for example $\\mathbb Ek(X,Y)=\\mathbb E\\phi(X)^T\\mathbb E\\phi(Y)$ by independence. The first coordinate cancels, the others give $2(\\mathbb EX-\\mathbb EY)^2+(\\mathbb EX^2-\\mathbb EY^2)^2$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "feature map and positive definiteness"
            },
            {
              "pts": 2,
              "item": "MMD² as a squared distance of mean features"
            },
            {
              "pts": 1,
              "item": "final formula"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Let $P$ put mass $\\frac12$ on $-1$ and $1$. Find a law $Q\\ne P$ on $\\{-2,0,2\\}$ with $\\mathrm{MMD}(P,Q)=0$, and compute the fourth moments.",
          "hints": [
            "Two moment equations and total mass one."
          ],
          "solution": "<p>Mean zero requires equal masses $q$ on $\\pm2$. The second moment is $8q=1$, so $q=\\frac18$ and the mass at $0$ is $\\frac34$. Then both means are $0$, both second moments are $1$, and $\\mathrm{MMD}=0$. Fourth moments: $1$ for $P$ and $2\\cdot\\frac18\\cdot16=4$ for $Q$. With the Gaussian kernel of width one the value of $\\mathrm{MMD}^2$ is $0.148$, so that kernel sees the difference.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "correct masses 1/8, 3/4, 1/8"
            },
            {
              "pts": 1,
              "item": "check of both moments"
            },
            {
              "pts": 1,
              "item": "fourth moments 1 and 4"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "A colleague proposes this kernel for a drift monitor on returns, “because it is fast and tests what a mean-variance investor needs”. Give one argument for and two against.",
          "hints": [
            "Think of the unit and size of the two terms.",
            "Which moments does the sampling error of the second term need?"
          ],
          "solution": "<p>For: it is cheap (three averages), and a mean-variance investor with unchanged preferences indeed cares only about these moments. Against: (1) it cannot see tails or asymmetry, as part b shows, and tails are what hurts between two mean-variance decisions. (2) The value depends on the unit: with returns in percent the variance term dominates, in decimals the mean term does, so the relative weight of the two moments is an accident. Also acceptable: the sampling error of the second term needs fourth moments, which are large for returns, so a single day can decide the test.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "valid argument for"
            },
            {
              "pts": 1,
              "item": "blind to higher moments"
            },
            {
              "pts": 1,
              "item": "dependence on units, or fragility to outliers"
            }
          ]
        }
      ],
      "takeaway": "A kernel is a list of features. A non-characteristic kernel tests the features on its list and nothing else."
    },
    {
      "id": "mt-dist-x2",
      "title": "How small can a permutation p-value be?",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Gretton et al. (2012), §2.2, and the permutation theorem of the lesson",
        "url": "https://jmlr.org/papers/v13/gretton12a.html",
        "relation": "motivated by"
      },
      "stem": "<p>A permutation test uses $B$ random permutations. Assume the pooled data are exchangeable under the null and that ties have probability zero, so that the $B+1$ values $T_0,\\dots,T_B$ are exchangeable and distinct.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Someone reports $\\tilde p=\\frac1B\\#\\{b:T_b\\ge T_0\\}$, without the added one. Find $\\Pr(\\tilde p=0)$ under the null. For which levels $\\alpha$ is the test “reject if $\\tilde p\\le\\alpha$” certainly invalid?",
          "hints": [
            "When is the count zero?"
          ],
          "solution": "<p>The count is zero if and only if $T_0$ is the largest of $B+1$ exchangeable distinct values, which has probability $\\frac1{B+1}$. As $\\tilde p=0\\le\\alpha$ for every $\\alpha\\ge0$, the test rejects with probability at least $\\frac1{B+1}$. So it is invalid for every $\\alpha\\lt\\frac1{B+1}$. In general it rejects if the rank of $T_0$ from the top is at most $\\lfloor\\alpha B\\rfloor+1$, with probability $\\frac{\\lfloor\\alpha B\\rfloor+1}{B+1}$. For $B=20$, $\\alpha=0.05$ that is $\\frac2{21}=9.5\\%$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "probability 1/(B+1)"
            },
            {
              "pts": 2,
              "item": "invalid for α below 1/(B+1), or the general formula"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "With the correct $p=\\frac{1+\\#}{B+1}$, compute the exact size of the 5% test for $B=99$ and for $B=50$. Why do people use $B=99$, $199$ or $999$?",
          "hints": [
            "$p\\le\\alpha$ if and only if $R_0\\le\\alpha(B+1)$, where $R_0$ is uniform on $1,\\dots,B+1$."
          ],
          "solution": "<p>$R_0=1+\\#\\{b:T_b\\ge T_0\\}$ is uniform on $\\{1,\\dots,B+1\\}$. So the size is $\\frac{\\lfloor\\alpha(B+1)\\rfloor}{B+1}$. $B=99$: $\\frac5{100}=5\\%$ exactly. $B=50$: $\\lfloor2.55\\rfloor=2$, $\\frac2{51}=3.9\\%$. If $\\alpha(B+1)$ is an integer no level is wasted, and this holds for $B=99,199,999$ at the usual levels of 5% and 1%.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "uniform rank"
            },
            {
              "pts": 2,
              "item": "5% and 3.9%"
            },
            {
              "pts": 1,
              "item": "reason for B + 1 round"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "To respect dependence you permute whole blocks. The sample has 6 blocks, 3 in each period, and the statistic does not change when the two periods are exchanged. What is the smallest $p$-value possible with all rearrangements? With 8 blocks? What follows for the choice of block length?",
          "hints": [
            "Count the ways to choose the blocks of the first period. Each split comes with its mirror image."
          ],
          "solution": "<p>Six blocks: $\\binom63=20$ assignments. A split and its mirror image give the same value, so at least 2 of the 20 are as large as the observed one: the smallest $p$ is $\\frac2{20}=10\\%$. At the 5% level the test can never reject. Eight blocks: $\\binom84=70$, smallest $p=\\frac2{70}=2.9\\%$. Long blocks protect the size and destroy the power: 1,000 days with blocks of 100 leave ten blocks, $\\binom{10}5=252$ and a smallest $p$ of $0.8\\%$. For a level of 1% there are hardly any arrangements left. The remedy is more data or a transformation that removes the dependence.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "6 blocks: 10%"
            },
            {
              "pts": 1,
              "item": "8 blocks: 2.9%"
            },
            {
              "pts": 1,
              "item": "trade-off between size and power"
            }
          ]
        }
      ],
      "takeaway": "A permutation test buys exactness with a discrete p-value. With few blocks the discreteness is the whole story."
    },
    {
      "id": "mt-dist-x3",
      "title": "Worst case of mean and risk together",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "Kuhn et al. (2019), Theorem 4 and §2.3 (mean-covariance ball); solution by the method of the lesson",
        "url": "https://arxiv.org/abs/1908.08729",
        "relation": "motivated by"
      },
      "stem": "<p>A fund minimises $\\mathcal R_Q(w)=-\\mathbb E_Q[w^T\\xi]+\\kappa\\,\\mathrm{sd}_Q(w^T\\xi)$ with $\\kappa\\ge0$ under the worst law $Q$ with $W_2(Q,\\hat P)\\le\\varepsilon$, on the whole space. The lesson gives the worst case of each term alone: each gains $\\varepsilon\\|w\\|_*$. Assume $\\mathrm{sd}_{\\hat P}(w^T\\xi)\\gt0$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Show that $\\sup_Q\\mathcal R_Q(w)\\le\\mathcal R_{\\hat P}(w)+\\varepsilon\\sqrt{1+\\kappa^2}\\,\\|w\\|_*$.",
          "hints": [
            "Let $\\Delta=w^T(\\xi-\\hat\\xi)$ for a coupling. Bound $-\\mathbb E\\Delta+\\kappa\\,\\mathrm{sd}(\\Delta)$.",
            "$(\\mathbb E\\Delta)^2+\\mathrm{sd}(\\Delta)^2=\\mathbb E\\Delta^2$."
          ],
          "solution": "<p>For any coupling put $u=w^T\\xi$, $\\hat u=w^T\\hat\\xi$, $\\Delta=u-\\hat u$. As the standard deviation is a seminorm, $\\mathrm{sd}(u)\\le\\mathrm{sd}(\\hat u)+\\mathrm{sd}(\\Delta)$. So $\\mathcal R_Q-\\mathcal R_{\\hat P}\\le-\\mathbb E\\Delta+\\kappa\\,\\mathrm{sd}(\\Delta)$. By Cauchy-Schwarz in $\\mathbf R^2$ this is at most $\\sqrt{1+\\kappa^2}\\sqrt{(\\mathbb E\\Delta)^2+\\mathrm{sd}(\\Delta)^2}=\\sqrt{1+\\kappa^2}\\,(\\mathbb E\\Delta^2)^{1/2}$. Finally $|\\Delta|\\le\\|w\\|_*\\|\\xi-\\hat\\xi\\|$, so $(\\mathbb E\\Delta^2)^{1/2}\\le\\|w\\|_*(\\mathbb E\\|\\xi-\\hat\\xi\\|^2)^{1/2}$. Take the infimum over couplings.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "reduction to Δ with the seminorm property"
            },
            {
              "pts": 2,
              "item": "Cauchy-Schwarz with (1, κ)"
            },
            {
              "pts": 1,
              "item": "dual norm and infimum over couplings"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Show that the bound is attained and describe the worst law in words.",
          "hints": [
            "Shift every scenario by a constant and stretch along the standardised portfolio return. Split the budget."
          ],
          "solution": "<p>Let $z=(\\hat u-\\mathbb E\\hat u)/\\mathrm{sd}(\\hat u)$, so $\\mathbb Ez=0$, $\\mathbb Ez^2=1$, and let $v$ with $\\|v\\|\\le1$ satisfy $w^Tv=\\|w\\|_*$. Put $\\xi=\\hat\\xi+\\frac{\\varepsilon}{\\sqrt{1+\\kappa^2}}(\\kappa z-1)v$. The cost is at most $\\frac{\\varepsilon}{\\sqrt{1+\\kappa^2}}(\\mathbb E(\\kappa z-1)^2)^{1/2}=\\varepsilon$. And $u=\\hat u+\\frac{\\varepsilon\\|w\\|_*}{\\sqrt{1+\\kappa^2}}(\\kappa z-1)$ has a mean lower by $\\frac{\\varepsilon\\|w\\|_*}{\\sqrt{1+\\kappa^2}}$ and a standard deviation higher by $\\frac{\\kappa\\varepsilon\\|w\\|_*}{\\sqrt{1+\\kappa^2}}$. The objective rises by $\\varepsilon\\|w\\|_*\\frac{1+\\kappa^2}{\\sqrt{1+\\kappa^2}}$. In words: all scenarios move against the portfolio, and good and bad scenarios move further apart, with the budget split in the ratio $1:\\kappa$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "feasible construction with cost ε"
            },
            {
              "pts": 2,
              "item": "value equals the bound"
            },
            {
              "pts": 1,
              "item": "description of the worst law"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Annual numbers: $w^T\\hat\\mu=8\\%$, $\\mathrm{sd}=16\\%$, $\\kappa=1$, $\\|w\\|_2=0.2$, Euclidean cost, $\\varepsilon=10\\%$. Compute the worst case. A colleague adds the two separate worst cases of the lesson. What does he get, and why is it too large?",
          "hints": [
            "Plug in, then compare 1 + κ with the square root."
          ],
          "solution": "<p>At $\\hat P$: $-8+16=8\\%$. The worst case adds $10\\cdot\\sqrt2\\cdot0.2=2.83\\%$: $10.83\\%$. Adding the two separate worst cases gives $8+10\\cdot0.2+10\\cdot0.2=12\\%$. That is an upper bound but no law in the ball reaches it: the full budget would have to be spent twice, once on the shift and once on the stretch. $1+\\kappa\\ge\\sqrt{1+\\kappa^2}$, with equality only for $\\kappa=0$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "10.83%"
            },
            {
              "pts": 1,
              "item": "12%"
            },
            {
              "pts": 1,
              "item": "budget cannot be spent twice"
            }
          ]
        }
      ],
      "takeaway": "In a W₂ ball the attacks on mean and risk share one budget, so their penalties combine like the sides of a right angle."
    },
    {
      "id": "mt-dist-x4",
      "title": "The transport cost that builds a position cap",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Mohajerin Esfahani & Kuhn (2015), §7.1 (1-norm transport, equally weighted portfolio)",
        "url": "https://arxiv.org/abs/1505.05116",
        "relation": "motivated by"
      },
      "stem": "<p>Use the <em>sum</em> norm as transport cost, so that the dual norm is $\\|w\\|_\\infty=\\max_i|w_i|$. A long-only, fully invested book without a risk term minimises $-\\hat\\mu^Tw+\\varepsilon\\max_iw_i$. Let $\\hat\\mu_1\\gt\\hat\\mu_2\\gt\\dots\\gt\\hat\\mu_N$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Show that some equal-weighted portfolio of the top $k$ stocks is optimal, for some $k\\in\\{1,\\dots,N\\}$.",
          "hints": [
            "Fix the largest weight $t$ first. Which portfolio maximises $\\hat\\mu^Tw$ subject to $w_i\\le t$?",
            "As a function of $t$ the objective is piecewise linear. Where are the kinks?"
          ],
          "solution": "<p>Fix $t\\in[\\frac1N,1]$ and maximise $\\hat\\mu^Tw$ subject to $0\\le w_i\\le t$, $\\sum w_i=1$. The solution fills the best stocks with $t$ each until the budget is spent: with $k=\\lfloor1/t\\rfloor$, weight $t$ in the first $k$ and the rest $1-kt$ in stock $k+1$. Its value is $M(t)=t\\sum_{i\\le k}\\hat\\mu_i+(1-kt)\\hat\\mu_{k+1}$, linear in $t$ on $[\\frac1{k+1},\\frac1k]$, and continuous. So $-M(t)+\\varepsilon t$ is continuous and piecewise linear with kinks only at $t=\\frac1k$. Such a function has a minimum at a kink or an end point, and these are $t=1,\\frac12,\\dots,\\frac1N$. (Minimising over $w$ and then $t$ with $\\max w_i\\le t$ gives the original problem, because the penalty pushes $t$ down to $\\max w_i$.) At $t=\\frac1k$ the portfolio is $\\frac1k$ in each of the top $k$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "greedy solution for a fixed cap"
            },
            {
              "pts": 2,
              "item": "piecewise linear in t with kinks at 1/k"
            },
            {
              "pts": 1,
              "item": "conclusion"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Show that going from $k$ to $k+1$ stocks is an improvement if and only if $\\varepsilon\\gt\\sum_{i\\le k}(\\hat\\mu_i-\\hat\\mu_{k+1})$.",
          "hints": [
            "Compare $\\frac{\\varepsilon-S_k}k$ with $\\frac{\\varepsilon-S_k-\\hat\\mu_{k+1}}{k+1}$."
          ],
          "solution": "<p>With $S_k=\\sum_{i\\le k}\\hat\\mu_i$ the objective at $k$ is $\\frac{\\varepsilon-S_k}k$. The step helps if $\\frac{\\varepsilon-S_k-\\hat\\mu_{k+1}}{k+1}\\lt\\frac{\\varepsilon-S_k}k$. Multiply by $k(k+1)$: $k(\\varepsilon-S_k)-k\\hat\\mu_{k+1}\\lt(k+1)(\\varepsilon-S_k)$, so $-k\\hat\\mu_{k+1}\\lt\\varepsilon-S_k$, which is $\\varepsilon\\gt S_k-k\\hat\\mu_{k+1}=\\sum_{i\\le k}(\\hat\\mu_i-\\hat\\mu_{k+1})$. The thresholds increase in $k$, since each term grows and a non-negative one is added, so one can add stocks until the condition fails.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "objective at k"
            },
            {
              "pts": 2,
              "item": "algebra to the threshold"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "$\\hat\\mu=(10,8,7,3)\\%$. Find the portfolio for $\\varepsilon=1,3,6,20\\%$. How does it differ in kind from the Euclidean solution of the lesson, and what does it ignore?",
          "hints": [
            "Compute the three thresholds."
          ],
          "solution": "<p>Thresholds: $10-8=2$; $(10-7)+(8-7)=4$; $(10-3)+(8-3)+(7-3)=16$. So $\\varepsilon=1$: only stock 1. $\\varepsilon=3$: $\\frac12,\\frac12$. $\\varepsilon=6$: $\\frac13$ each in stocks 1 to 3. $\\varepsilon=20$: $\\frac14$ each. (Checked with a linear-programming solver.) The Euclidean penalty gives weights that decrease with the forecast, $(\\hat\\mu_i-\\nu)_+$. The maximum penalty gives a top-$k$ equal-weighted basket: once a stock is in, the size of its forecast no longer matters. Neither uses volatilities or correlations, because a linear loss sees only the mean.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "thresholds 2, 4, 16"
            },
            {
              "pts": 2,
              "item": "four portfolios"
            },
            {
              "pts": 1,
              "item": "comparison and what is ignored"
            }
          ]
        }
      ],
      "takeaway": "The familiar top-k equal-weighted basket is the exact robust solution for one particular fear: the total of all forecast errors is bounded."
    },
    {
      "id": "mt-dist-x5",
      "title": "Calls as ReLUs: the cost of a smooth payoff",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Prince, Understanding Deep Learning, §3.2; approximation theorem of the lesson",
        "url": "https://udlbook.github.io/udlbook/",
        "relation": "motivated by"
      },
      "stem": "<p>A call with strike $K$ pays $(S-K)_+$, a ReLU. Replicate payoffs on $S\\in[0,1]$ with cash, and calls with strikes in $[0,1)$. Strikes are the knots of a piecewise linear interpolant.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "For $f(S)=S^2$ and strikes $0,\\frac1n,\\dots,\\frac{n-1}n$, find the largest replication error of the interpolant. How many calls give an error of at most $0.001$?",
          "hints": [
            "On a cell $[a,b]$ the chord of $S^2$ minus $S^2$ is $(S-a)(b-S)$."
          ],
          "solution": "<p>On $[a,b]$ the chord is $(a+b)S-ab$, and the error is $(a+b)S-ab-S^2=(S-a)(b-S)$. Its maximum is $\\frac{(b-a)^2}4=\\frac1{4n^2}$, the same in every cell. $\\frac1{4n^2}\\le0.001$ requires $n\\ge\\sqrt{250}=15.8$, so $n=16$ calls (error $0.00098$).</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "error (S−a)(b−S) and its maximum"
            },
            {
              "pts": 1,
              "item": "n = 16"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "The interpolant always lies above the payoff. Use the cash position to do better, and find the number of calls needed now.",
          "hints": [
            "Shift the whole replica down by half of the largest error."
          ],
          "solution": "<p>The error runs over $[0,\\frac1{4n^2}]$. Subtracting $\\frac1{8n^2}$ in cash makes it lie in $[-\\frac1{8n^2},\\frac1{8n^2}]$. Now $n\\ge\\sqrt{125}=11.2$, so $n=12$ calls. This is a network that does not interpolate and is better in the worst case.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "shift by half, error 1/(8n²)"
            },
            {
              "pts": 1,
              "item": "n = 12"
            }
          ]
        },
        {
          "label": "c",
          "points": 5,
          "prompt": "Now $f(S)=\\sqrt S$, which has infinite slope at $0$. Compare equally spaced strikes with strikes at $(j/n)^2$. How many calls does each need for an error of $0.001$? What does this say about learned against fixed features?",
          "hints": [
            "With $a=\\alpha^2$, $b=\\beta^2$ the largest gap between $\\sqrt S$ and its chord is $\\frac{(\\beta-\\alpha)^2}{4(\\alpha+\\beta)}$."
          ],
          "solution": "<p>The chord on $[\\alpha^2,\\beta^2]$ is $\\frac{S+\\alpha\\beta}{\\alpha+\\beta}$. With $s=\\sqrt S$ the gap is $s-\\frac{s^2+\\alpha\\beta}{\\alpha+\\beta}$, largest at $s=\\frac{\\alpha+\\beta}2$, where it equals $\\frac{\\alpha+\\beta}4-\\frac{\\alpha\\beta}{\\alpha+\\beta}=\\frac{(\\beta-\\alpha)^2}{4(\\alpha+\\beta)}$. Equal spacing: the first cell has $\\alpha=0$, $\\beta=n^{-1/2}$ and gap $\\frac1{4\\sqrt n}$, the largest one. Error $0.001$ needs $\\sqrt n=250$, $n=62{,}500$. Strikes $(j/n)^2$: $\\beta-\\alpha=\\frac1n$ and $\\alpha+\\beta\\ge\\frac1n$, so the gap is at most $\\frac1{4n}$, and $n=250$ calls are enough. Placing the knots where the function bends saves a factor of 250. Fixed features (equal spacing, or random draws that ignore the target) cannot do this; a network that moves its knots can. That is the advantage that the kernel limit of wide networks gives up.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "gap formula"
            },
            {
              "pts": 1,
              "item": "62,500 calls"
            },
            {
              "pts": 1,
              "item": "250 calls"
            },
            {
              "pts": 1,
              "item": "interpretation: adaptive against fixed knots"
            }
          ]
        }
      ],
      "takeaway": "How well a sum of ReLUs approximates depends on where the kinks are. Choosing them from the target is what feature learning means."
    },
    {
      "id": "mt-dist-x6",
      "title": "Early stopping is not quite ridge",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Lee et al. (2019), §2.2 (closed-form training dynamics of the linearised network)",
        "url": "https://arxiv.org/abs/1902.06720",
        "relation": "motivated by"
      },
      "stem": "<p>The linearised network of the short lesson has a tangent-kernel matrix with two eigenvalues, $\\mu_1=4$ and $\\mu_2=0.1$. Training starts at output zero, with step $\\eta=0.2$. Let $q_1,q_2$ be the unit eigenvectors.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that after $t$ steps the fitted values are $\\sum_ig_t(\\mu_i)\\,(q_i^Ty)\\,q_i$ with $g_t(\\mu)=1-(1-\\eta\\mu)^t$, and that for kernel ridge the factor is $\\frac\\mu{\\mu+\\lambda}$. Compare the two for $\\eta\\mu t\\ll1$.",
          "hints": [
            "Put $x$ equal to the training points in the theorem."
          ],
          "solution": "<p>With $f_0=0$ and $x$ running over the training points, $\\Theta(X,X)\\Theta^{-1}=I$, so $f_t(X)=(I-(I-\\eta\\Theta)^t)y$. In the eigenbasis this is $g_t(\\mu_i)$ in direction $q_i$. For ridge $\\Theta(\\Theta+\\lambda I)^{-1}$ has the eigenvalues $\\frac{\\mu}{\\mu+\\lambda}$. For small $\\eta\\mu t$, $g_t\\approx\\eta\\mu t$, and ridge gives about $\\frac\\mu\\lambda$ when $\\mu\\ll\\lambda$. So for weak directions stopping at $t$ acts like $\\lambda=\\frac1{\\eta t}$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "training fit in the eigenbasis"
            },
            {
              "pts": 1,
              "item": "ridge factor"
            },
            {
              "pts": 1,
              "item": "λ ≈ 1/(ηt)"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Compute both factors after $t=10$ and $t=50$ steps. Choose $\\lambda$ so that ridge has the same factor as $t=10$ in the weak direction. What is its factor in the strong direction?",
          "hints": [
            "$0.98^{10}=0.817$, $0.98^{50}=0.364$."
          ],
          "solution": "<p>Strong direction: $1-0.2^{10}\\approx1.000$ at $t=10$ and also at $t=50$. Weak: $1-0.98^{10}=0.183$ and $1-0.98^{50}=0.636$. Ridge with $\\frac{0.1}{0.1+\\lambda}=0.183$: $\\lambda=\\frac{0.1}{0.1829}-0.1=0.447$. Then in the strong direction $\\frac4{4.447}=0.900$. Early stopping leaves the strong direction unshrunk, ridge shrinks it by 10%. The rule $\\frac1{\\eta t}=0.5$ is close to $0.447$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "1.000, 0.183, 0.636"
            },
            {
              "pts": 2,
              "item": "λ = 0.447 and 0.900"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "The data are returns, with a signal share of about 1%. Would you rather have the profile of early stopping or that of ridge? What does the step size bound $\\eta\\lt2/\\mu_1$ imply for the weak direction if $\\mu_1/\\mu_2=10^5$?",
          "hints": [
            "In which directions is there noise?"
          ],
          "solution": "<p>Noise enters every direction with the same variance, also the strong one. At a signal share of 1% even the strongest direction should be shrunk, so ridge, or both together, is preferable; early stopping fits the leading directions, typically the common level and the main factor, completely. With $\\mu_1/\\mu_2=10^5$ the bound gives $\\eta\\mu_2\\lt2\\cdot10^{-5}$ per step, so after 1,000 steps at most about 2% of the weak direction is fitted. Training looks converged and has in effect chosen a very strong penalty on weak directions, one that depends on the scaling of the inputs.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "noise in the strong direction needs shrinkage too"
            },
            {
              "pts": 2,
              "item": "at most 2% after 1,000 steps, implicit penalty"
            }
          ]
        }
      ],
      "takeaway": "The number of steps is a penalty parameter with its own shape: nothing for strong directions, 1/(ηt) for weak ones."
    },
    {
      "id": "mt-dist-x7",
      "title": "What a unit of Wasserstein distance costs",
      "points": 11,
      "difficulty": 1,
      "source": {
        "label": "Peyré & Cuturi, Remark 2.30; Kuhn et al. (2019), Theorem 2",
        "url": "https://arxiv.org/abs/1803.00567",
        "relation": "motivated by"
      },
      "stem": "<p>Let $Z$ have mean zero and finite mean absolute value, and let $m,\\delta\\in\\mathbf R$, $s_1,s_2\\gt0$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute $W_1$ between the laws of $m+s_1Z$ and $m+\\delta+s_1Z$, and between those of $m+s_1Z$ and $m+s_2Z$.",
          "hints": [
            "The quantile functions are explicit.",
            "For the second pair the difference of the quantiles changes sign once."
          ],
          "solution": "<p>On the line $W_1=\\int_0^1|F^{-1}(u)-G^{-1}(u)|du$. Shift: the quantile functions differ by the constant $\\delta$, so $W_1=|\\delta|$. Scale: they differ by $(s_1-s_2)F_Z^{-1}(u)$, so $W_1=|s_1-s_2|\\,\\mathbb E|Z|$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "shift: |δ|"
            },
            {
              "pts": 2,
              "item": "scale: |s₁ − s₂| E|Z|"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Daily returns are normal with mean zero, and volatility rises from $1.0\\%$ to $1.5\\%$. Compute $W_1$, and the change in the expected payoff $\\mathbb E|r|$ of a one-day straddle struck at today's price. What does the Kantorovich-Rubinstein inequality say here?",
          "hints": [
            "$\\mathbb E|Z|=\\sqrt{2/\\pi}=0.798$."
          ],
          "solution": "<p>$W_1=0.5\\times0.798=0.399\\%$. The straddle pays $|r|$, with expected value $0.798s$, so the change is also $0.399\\%$. The function $|r|$ is 1-Lipschitz, so the change can be at most $W_1$, and here it is equal: the straddle is the optimal test function for a pure change of scale.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "W₁ = 0.399%"
            },
            {
              "pts": 1,
              "item": "same change of the payoff"
            },
            {
              "pts": 1,
              "item": "equality in the duality"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "The desk holds an unlevered index position and a monitor alarms at $W_1\\gt0.3\\%$. What does the alarm of part b say about its expected profit? For which positions is this $W_1$ alarm informative?",
          "hints": [
            "Which test function is the position?"
          ],
          "solution": "<p>The position is the test function $r$ itself; its expected value did not change at all. The inequality only promises that the change is <em>at most</em> $0.399\\%$. The alarm is informative for positions whose payoff is close to the optimal test function: long or short volatility, stop-loss rules, leverage with financing limits, and for risk numbers such as expected shortfall. For the expected profit of a linear position the monitor should track the mean, whose sampling error is far larger than any change one hopes to see.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "linear payoff: no change"
            },
            {
              "pts": 1,
              "item": "upper bound only"
            },
            {
              "pts": 1,
              "item": "positions for which it matters"
            }
          ]
        }
      ],
      "takeaway": "W₁ is the most that a payoff with slope at most one can change. How much your payoff changes is another question."
    }
  ]
});
