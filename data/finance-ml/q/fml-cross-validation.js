LAB.extend("fml-cross-validation", {
  "questions": [
    {
      "id": "fml-cv-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>CPCV with $N=10$, $k=2$ gives $\\binom{10}{2}=45$ splits and $\\varphi=9$ paths. People often report the spread of path Sharpe ratios as \"the uncertainty of the strategy\". Build a model that shows what that spread actually measures.</p>\n<p>Assume one-period labels (so no purging is needed), per-period P&amp;L $\\pi_{p,t}=w_{p,t}\\,r_t$, and positions $w_{s,t}=m_t+\\eta_{s,t}$. Here $m_t$ is the position an infinitely-trained model would take, and $\\eta_{s,t}$ is the estimation noise of the model fitted in split $s$. Take $\\operatorname{Corr}(\\eta_{s,t},\\eta_{s',t})=\\rho_{ss'}$ to be roughly the fraction of training groups the two splits share.</p>\n<ol>\n<li>Two splits both test group $g$, with test sets $\\{g\\}\\cup A$ and $\\{g\\}\\cup B$, $|A|=|B|=k-1$, $|A\\cap B|=j$. Show that they share a training fraction $\\rho=\\frac{N-2k+1+j}{N-k}$. Evaluate the average $\\bar\\rho$ for $N=10,k=2$ and for $N=10,k=4$.</li>\n<li>Split the variance of one path's mean P&amp;L (and so, to first order, its Sharpe ratio) into a return-sampling term $V_r$ and a model-noise term $V_\\eta$. Derive (i) the expected cross-path sample variance and (ii) the correlation between two path Sharpe ratios, in terms of $V_r$, $V_\\eta$ and $\\bar\\rho$.</li>\n<li>Does the cross-path spread understate or overstate the true uncertainty of the strategy's Sharpe ratio? By roughly how much, for a weak signal traded daily for 10 years?</li>\n<li>Say exactly which inputs of the Deflated Sharpe Ratio the CPCV output may feed, and which it must not.</li>\n</ol>",
      "whyItMatters": "CPCV histograms are now shown as evidence of robustness. If their spread only measures model instability, a narrow histogram can sit on top of a Sharpe ratio that is statistically indistinguishable from zero.",
      "hints": [
        "At a fixed timestamp $t$, what differs between two paths: the return, the position, or both?",
        "Write the mean P&amp;L of path $p$ as a common part $\\frac1T\\sum_t m_t r_t$ plus a split-specific part $\\frac1T\\sum_t \\eta_{p,t} r_t$. Compute the variance and covariance, treating $r$ as random and the $\\eta$'s as correlated through training overlap.",
        "You should get $\\operatorname{Var}\\approx V_r+V_\\eta$ and $\\operatorname{Cov}(p,q)\\approx V_r+\\bar\\rho V_\\eta$, so the cross-path sample variance only estimates $(1-\\bar\\rho)V_\\eta$. For $N=10,k=2$, $j=0$ always and $\\bar\\rho=7/8$."
      ],
      "keyPoints": [
        "Every path re-uses the same realised returns. Paths differ only through model-estimation noise, so cross-path dispersion leaves out the dominant return-sampling term.",
        "Shared training fraction is $(N-2k+1+j)/(N-k)$: $7/8$ for $N=10,k=2$. For $N=10,k=4$ it is $(3+j)/6$ with $\\mathbb{E}[j]\\approx1$, so $\\bar\\rho\\approx2/3$.",
        "$\\operatorname{Corr}(SR_p,SR_q)\\approx (V_r+\\bar\\rho V_\\eta)/(V_r+V_\\eta)$ and $\\mathbb{E}[\\text{cross-path var}]=(1-\\bar\\rho)V_\\eta\\le(1-\\bar\\rho)\\,\\operatorname{Var}(SR_p)$. With $V_r\\approx(1+SR^2/2)/T$ per period (Lo 2002), this is a lower bound. A reference simulation (weak signal, 10y daily, $N=10,k=2$) gave a cross-path sd of about 0.12–0.14 against a true sd of the path-mean SR of about 0.36–0.44, annualised.",
        "Raising $k$ adds paths and lowers $\\bar\\rho$ only by shrinking the training sets. No number of paths adds information about return sampling, which is capped by $T$.",
        "DSR: use the mean (or pooled) path SR as $\\widehat{SR}$, and take the moments and $T$ from one path, not $\\varphi T$. The number of trials and $V[\\{SR_n\\}]$ must come from the configuration log, never from $\\varphi$ or the cross-path spread."
      ],
      "followUps": [
        "Tibshirani &amp; Tibshirani (2009) correct the optimism of the minimum CV error using fold-wise error curves. Build the analogous correction for the maximum, over configurations, of the mean CPCV path Sharpe, and relate it to the expected-maximum term in the DSR.",
        "Propose an estimator of $V_\\eta$ from CPCV output alone (e.g. refit the same split with different seeds versus fitting different splits), and use it to flag strategies whose edge is model-unstable."
      ],
      "source": {
        "label": "Motivated by López de Prado (2018), Advances in Financial Machine Learning, ch. 12 (CPCV) and Bailey & López de Prado (2014) — The Deflated Sharpe Ratio",
        "url": "https://papers.ssrn.com/abstract=2460551",
        "relation": "motivated by"
      }
    },
    {
      "id": "fml-cv-q2",
      "type": "derive",
      "difficulty": 2,
      "prompt": "<p>A strategy produces $T=100{,}000$ event-based forecasts. Labels last $h=50$ events on average, and the longest feature lookback is $L=200$ events, which you use as the embargo. You want about 1,000 CPCV paths, and you can afford about 5,000 model fits.</p>\n<ol>\n<li>Using $\\varphi=\\binom{N-1}{k-1}$ and $\\#\\text{fits}=\\binom{N}{k}=\\varphi N/k$, list every $(N,k)$ with $\\varphi$ within 5% of 1,000. Include the $k=2$ family and the \"mirror\" solutions that come from $\\binom{n}{m}=\\binom{n}{n-m}$.</li>\n<li>For each candidate, compute the group length $T/N$, the nominal training fraction $1-k/N$, and the expected share of data lost to purging and embargo per split. Treat each isolated test block as costing about $2h+L$ observations, and derive the expected number of adjacent test-group pairs.</li>\n<li>Pick one configuration and defend it. Then argue whether 1,000 paths are worth having at all, given what the previous question showed about path correlation.</li>\n</ol>",
      "whyItMatters": "Choosing $(N,k)$ is usually done by habit. Doing it by computation shows that purging is rarely the binding constraint, while compute, training fraction and the diminishing value of correlated paths are.",
      "hints": [
        "$\\varphi$ is symmetric in $k-1$ and $N-k$. Scan $m=k-1=1,2,3,\\dots$ for $n=N-1$ with $\\binom{n}{m}$ near 1,000.",
        "Count adjacent pairs among $k$ test groups chosen from $N$ in a line. Use linearity of expectation over the $N-1$ neighbouring pairs of groups.",
        "A given neighbouring pair is entirely in the test set with probability $\\frac{k(k-1)}{N(N-1)}$, so the expected number of adjacent pairs is $k(k-1)/N$."
      ],
      "keyPoints": [
        "Candidates: $k=2$ with $N\\in[951,1051]$ (and its mirror $k=N-1$); $(46,3)$ and $(47,3)$; $(20,4)$ with 969 paths; $(15,5)$ with 1,001; plus the mirrors $(46,44)$, $(20,17)$, $(15,11)$, which have tiny training fractions.",
        "Fits $=\\varphi N/k$. Only $(15,5)$ with 3,003 fits, $(20,4)$ with 4,845, and the low-training mirrors fit the budget. $k=2$ needs about 500k fits, and $(46,3)$ about 15k.",
        "Expected isolated blocks $\\approx k-k(k-1)/N$ (3.4 for $(20,4)$). Loss is about blocks $\\times(2h+L)\\approx1\\%$ of $T$, so purging is not the binding constraint here.",
        "$(20,4)$ is the best choice: training fraction 0.8, group length $5{,}000=100h$, within budget.",
        "At $(20,4)$, two splits that test the same group share $(13+j)/16\\approx84\\%$ of their training groups. So 969 paths add little over roughly 10–50 for estimating the mean; the extra paths mainly sharpen quantiles of the model-noise distribution."
      ],
      "followUps": [
        "Suppose labels were triple-barrier labels with a heavy right tail of durations, some lasting 2,000 events. Redo the loss calculation using the distribution of $t_1-t_0$ rather than its mean.",
        "Design a sequential rule: keep adding CPCV splits until the standard error of the mean path Sharpe, accounting for path correlation, falls below a threshold."
      ],
      "source": {
        "label": "López de Prado (2018), Advances in Financial Machine Learning, ch. 12 (CPCV path and split counting), motivated by",
        "url": "",
        "relation": "motivated by"
      }
    },
    {
      "id": "fml-cv-q3",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>To backtest a learned strategy, one camp prefers purged (combinatorial) cross-validation. It uses all the data for testing, every forecast comes from a model with a similar training size, and after purging and embargo, training on the future carries no label information. The other camp says only causal, rolling-origin evaluation simulates the real decision problem, and that under non-stationarity CV mixes regimes and gives systematically misleading estimates.</p>\n<p>Take a concrete case: a daily US equity cross-sectional reversal strategy, 1995–2024, which lived through decimalization (2001), Reg NMS (2005–07) and the rise of electronic market-making.</p>\n<ol>\n<li>State precisely the estimand of each camp: what does \"performance\" mean for each?</li>\n<li>Identify the empirical evidence each side relies on, and its scope conditions.</li>\n<li>Design a synthetic experiment whose outcome would change your mind. Specify which features of the data-generating process should favour each side.</li>\n<li>Give your recommendation for this strategy.</li>\n</ol>",
      "whyItMatters": "The choice of backtest scheme decides which number reaches the investment committee. The literature supports both sides only under conditions that are rarely checked for the strategy at hand.",
      "hints": [
        "Before arguing, write down the quantity each method estimates. Are they even the same quantity?",
        "Read the scope conditions. Bergmeir, Hyndman &amp; Koo assume a stationary autoregressive setting with uncorrelated errors. Cerqueira et al. separate their real series by stationarity.",
        "A decisive experiment measures each estimator's error against the true performance on data generated after the end of the sample. Run it under a coefficient path that is constant, breaks once, or drifts."
      ],
      "keyPoints": [
        "The estimands differ. CV/CPCV estimates the average performance of the learning procedure across scenarios drawn from the whole sample. Walk-forward estimates the performance of the procedure as it would have run in real time, which depends on the order of regimes.",
        "The evidence for CV (Bergmeir &amp; Benítez 2012; Bergmeir, Hyndman &amp; Koo 2018) comes from stationary series or models with uncorrelated errors. Arian et al. (2024) use synthetic Heston and jump-diffusion markets, which are stationary by construction.",
        "The evidence for out-of-sample evaluation (Cerqueira et al. 2020; Tashman 2000 on rolling origins) comes from real, often non-stationary series, where holding out later periods estimates future error better.",
        "A good synthetic test turns one dial (stationary, single break, slow drift in the signal coefficient) and scores every estimator against the realised performance after the sample end.",
        "For a microstructure-dependent edge: use purged CV/CPCV for model selection, treat break dates as group boundaries, and report walk-forward (or CV restricted to post-break data) as the deployable estimate."
      ],
      "followUps": [
        "Arian et al. (2024) propose bagged and adaptive CPCV variants. Which of the non-stationarity objections do these address, and which do they leave open?",
        "Does post-publication decay of anomalies favour one camp? Model it as a drifting coefficient and predict the sign of each estimator's bias."
      ],
      "source": {
        "label": "Published debate: Bergmeir & Benítez (2012) and Bergmeir, Hyndman & Koo (2018) versus Cerqueira, Torgo & Mozetič (2020)",
        "url": "https://doi.org/10.1007/s10994-020-05910-7",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Purged K-fold / CPCV is the better estimator once leakage is removed: it uses the data more efficiently and gives a distribution instead of a single path.",
          "refs": [
            {
              "label": "López de Prado (2018), Advances in Financial Machine Learning, ch. 12 (Backtesting through Cross-Validation)",
              "url": ""
            },
            {
              "label": "Arian, Norouzi Mobarekeh & Seco (2024) — Backtest overfitting in the machine learning era: A comparison of out-of-sample testing methods in a synthetic controlled environment",
              "url": "https://doi.org/10.1016/j.knosys.2024.112477"
            },
            {
              "label": "Bergmeir & Benítez (2012) — On the use of cross-validation for time series predictor evaluation (Information Sciences 191)",
              "url": "https://research.monash.edu/en/publications/on-the-use-of-cross-validation-for-time-series-predictor-evaluati/"
            },
            {
              "label": "Bergmeir, Hyndman & Koo (2018) — A note on the validity of cross-validation for evaluating autoregressive time series prediction",
              "url": "https://doi.org/10.1016/j.csda.2017.11.003"
            }
          ]
        },
        {
          "position": "Causal out-of-sample (rolling-origin / walk-forward) evaluation is needed: non-stationarity breaks CV's exchangeability, and the single causal path matches the deployment problem.",
          "refs": [
            {
              "label": "Cerqueira, Torgo & Mozetič (2020) — Evaluating time series forecasting models: an empirical study on performance estimation methods",
              "url": "https://doi.org/10.1007/s10994-020-05910-7"
            },
            {
              "label": "Tashman (2000) — Out-of-sample tests of forecasting accuracy: an analysis and review (IJF 16(4))",
              "url": "https://ideas.repec.org/a/eee/intfor/v16y2000i4p437-450.html"
            }
          ]
        }
      ]
    },
    {
      "id": "fml-cv-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>Simulate $T=5{,}000$ days of IID Gaussian returns. Label $y_t=\\operatorname{sign}(r_{t+1}+\\dots+r_{t+h})$, and use five AR(1) features with $\\phi=0.95$ that are independent of returns, so there is no signal at all. Before running anything, predict the mean accuracy minus 0.5, averaged over seeds, under shuffled, contiguous and purged 5-fold CV for each of these models:</p>\n<ol><li>a majority-class dummy classifier,</li><li>logistic regression,</li><li>a random forest with <code>min_samples_leaf=200</code>,</li><li>a random forest with <code>min_samples_leaf=1</code>.</li></ol>\n<p>Use $h=20$. Say how each number scales with $h$ and with $\\phi$ (try $\\phi=0$). In particular: can a model that ignores the features entirely be \"leaky\"? Derive an approximate formula for the dummy's inflation under shuffled CV.</p>",
      "whyItMatters": "Leakage is usually blamed on flexible models memorising neighbours. Separating the channels shows that label overlap alone already biases shuffled CV, and that feature persistence and model capacity add further, separate terms.",
      "hints": [
        "Start with the dummy. When train and test are interleaved samples of the same 5,000 days, what does the training-fold majority class tell you about the test-fold majority class?",
        "Compute $\\operatorname{Var}(\\bar y)$ for overlapping sign labels using the arcsine law, $\\operatorname{Corr}(\\operatorname{sign}X,\\operatorname{sign}Y)=\\tfrac{2}{\\pi}\\arcsin\\rho$, with $\\rho_\\ell=1-\\ell/h$.",
        "For logistic regression, recall Granger and Newbold: two independent persistent series have sample correlations spread much wider than $1/\\sqrt{T}$."
      ],
      "keyPoints": [
        "Contiguous and purged CV: all four models show about zero inflation, but the seed-to-seed dispersion is roughly twice that of shuffled CV, because blocked folds have fewer effective test observations.",
        "Shuffled CV inflates even the dummy, by about +2 to +2.5 pp at $h=20$ and about +4.5 pp at $h=60$. The sample mean of overlapping labels is far from 0.5, and train and test share it: $\\operatorname{Var}(\\bar y)\\approx(2-4/\\pi)h/T$, so the inflation is about $\\mathbb{E}|\\bar y|/2\\approx0.34\\sqrt{h/T}$.",
        "Logistic regression adds a spurious-regression term only when features are persistent: about +2 pp extra at $\\phi=0.95$ (about +4.3 pp in total), and close to zero extra at $\\phi=0$.",
        "Forests: inflation grows with capacity, to about +7 pp at leaf 200 and about +17 pp at leaf 1, because near-duplicate neighbours get memorised. (Reference values come from a 12–40-seed simulation.)",
        "Leakage is an interaction of label overlap, feature persistence and model capacity. Setting any one of them to zero removes most of it, except the intercept channel, which needs only overlap."
      ],
      "followUps": [
        "Repeat with sample weights equal to average uniqueness. Which of the three leakage channels do the weights reduce, and which remain?",
        "Score with log-loss instead of accuracy. Does the dummy still look leaky, and is log-loss more or less sensitive to the intercept channel?"
      ],
      "source": {
        "label": "López de Prado (2018), Advances in Financial Machine Learning, ch. 7, exercise 7.2 (10-fold CV of an RF with and without shuffling), adapted and extended; Granger & Newbold (1974) — Spurious regressions in econometrics",
        "url": "https://doi.org/10.1016/0304-4076(74)90034-7",
        "relation": "adapted from"
      }
    },
    {
      "id": "fml-cv-q5",
      "type": "counterexample",
      "difficulty": 3,
      "prompt": "<p>You have $n=60$ monthly observations of the sign of the market's excess return, and a library of $p$ binary timing rules generated independently of the label (pure noise). A colleague argues:</p>\n<blockquote>\"If $p$ is large enough, some rule matches all 60 months. Select it. Now do 5-fold CV <em>correctly</em>, re-running the selection inside each fold. The same rule is still perfect on each 48-month training set, so it gets selected again, and it is perfect on the 12 test months. CV error is zero on pure noise even with in-fold selection, so CV is broken.\"</blockquote>\n<p>Is this a counterexample to the validity of CV? Find the precise flaw, or show there is none. Compute the expected CV error of the in-fold procedure. Then explain which realistic research practices in quant finance <em>do</em> turn this into a genuine failure.</p>",
      "whyItMatters": "The puzzle isolates the one condition CV really needs: the selection step must be blind to the held-out data. It also shows how routine research habits quietly break that condition.",
      "hints": [
        "Count: how many noise rules are perfect on 48 given months, compared with on all 60?",
        "Among the rules tied at zero training error, which one does the in-fold procedure select? What information would it need to pick the globally perfect one?",
        "The expected number of training-perfect rules is about $p\\,2^{-48}$. If the tie-break ignores the test months, the chance of landing on a globally perfect rule is about $2^{-12}$."
      ],
      "keyPoints": [
        "A globally perfect rule needs $p$ of order $2^{60}$. Then about $p\\,2^{-48}$ rules are perfect on each 48-month training set, so the globally perfect rule is one of about $2^{12}$ tied candidates.",
        "An in-fold selection that never looks at the test months breaks the tie without reference to them. The selected rule then matches each test month with probability 1/2, so the expected CV error is about 50%, which is the correct answer.",
        "The colleague's argument silently uses a tie-breaker that prefers the globally perfect rule. That uses the validation data: it is the \"wrong way\" to cross-validate (ESL §7.10).",
        "Genuine failures appear when the tie-breaker is informed by the full history: a rule library curated after seeing the whole sample, economic \"priors\" formed after the fact, or features selected on all the data before CV.",
        "The realistic version is the expected-maximum problem behind the DSR: the best of $p$ noise rules has in-sample hit rate around $\\tfrac12+\\sqrt{\\ln p/(2n)}$ and no out-of-sample value."
      ],
      "followUps": [
        "Now let the rules be correlated (moving-average crossovers with neighbouring parameters). How does the effective number of trials change, and how would you estimate it, for example by clustering trial returns as in López de Prado &amp; Lewis (2019)?",
        "If you stack several in-fold choices (feature set, label horizon, model class), when does nested CV stop being affordable, and what is the cheapest honest alternative?"
      ],
      "source": {
        "label": "Hastie, Tibshirani & Friedman (2009), The Elements of Statistical Learning, 2nd ed., §7.10 (the wrong and right way to do cross-validation), motivated by",
        "url": "https://doi.org/10.1007/978-0-387-84858-7",
        "relation": "motivated by"
      }
    },
    {
      "id": "fml-cv-q6",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>AFML exercise 7.4 asks for a \"second reason\" why K-fold CV fails in finance, beyond leakage. Go further. A colleague claims: \"Once labels are purged and a post-test embargo covers the longest feature lookback, purged CV is an unbiased estimator of out-of-sample performance.\"</p>\n<p>Critique this claim. For each case below, construct a minimal data-generating process or pipeline in which purged and embargoed CV is biased. Give the sign of the bias, a diagnostic that would reveal it from the CV output alone, and a fix:</p>\n<ol>\n<li>selection over many configurations (the book's second reason);</li>\n<li>a pipeline step that sees the whole sample but never sees the labels;</li>\n<li>a cross-sectional panel split by asset rather than by date;</li>\n<li>a structural break in the relation between features and labels.</li>\n</ol>\n<p>Finally, give one setting where purged CV is <em>pessimistic</em>.</p>",
      "whyItMatters": "Purging and embargo have become a box people tick. Knowing the biases they leave in place is what separates a defensible research process from a ritual.",
      "hints": [
        "Purging and embargo block information flowing from test labels into training rows. List every other route by which the test period can affect the number you report.",
        "For the panel, write the label of stock $i$ at date $t$ as $\\beta_i f_t+\\varepsilon_{i,t}$. What happens when the same $f_t$ appears in both training and test rows?",
        "For the pessimistic case, think about learning curves. What if the model sees far fewer effective observations in CV than it will have when deployed?"
      ],
      "keyPoints": [
        "Selection: the reported score is a maximum over trials, optimistic by roughly $\\sigma_{CV}\\sqrt{2\\ln M_{\\text{eff}}}$. Diagnose it from the dispersion of trial scores, using CSCV/PBO or a Tibshirani–Tibshirani style correction. Fix it with nested evaluation or deflation.",
        "Label-free leakage: full-sample standardisation, PCA, CUSUM thresholds, or barrier widths from full-sample volatility all carry future distributional information. The bias is optimistic when the future regime differs. Diagnose by refitting the step in-fold and comparing; fix with in-fold pipelines.",
        "Panels split by asset: training and test stocks share the same dates, and so the same market and industry shocks in their labels. Purging in time does nothing about this. The bias is optimistic for any feature correlated with common-shock exposure. Fix with date-blocked folds.",
        "Structural break: models trained after the break and tested before it (and the reverse) mix regimes. The sign depends on whether the deployable regime is the stronger or the weaker one. Diagnose by plotting fold scores and fold-specific coefficients against time.",
        "Pessimistic case: long label horizons or large $k$, where purging removes a big share of training data from a data-hungry learner whose learning curve is still rising. CV then underestimates the full-sample model."
      ],
      "followUps": [
        "Write a unit test that would catch case 2 automatically. For example, perturb only the test-fold feature distribution and assert that the fitted training transforms do not change."
      ],
      "source": {
        "label": "López de Prado (2018), Advances in Financial Machine Learning, ch. 7, exercise 7.4 (a second reason for CV's failure) and exercise 7.5 (selection bias), adapted and extended",
        "url": "",
        "relation": "adapted from"
      }
    },
    {
      "id": "fml-cv-q7",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Design a purged cross-validation protocol for a monthly US equity panel. About 3,000 stocks, 1990–2024. Labels are next-1-month and next-12-month residual returns, each used separately. Features include 12-1 momentum (months $t-12$ to $t-2$), 60-month market beta, 1-month reversal and industry-adjusted value.</p>\n<p>Constraints: at most 50 model fits for the outer evaluation; every fold must also be usable for feature importance; and you must report how much data purging and embargo cost.</p>\n<p>Specify:</p>\n<ol>\n<li>the unit of splitting, and why;</li>\n<li>purge rules for both label horizons;</li>\n<li>an embargo rule derived from how the features are built. Decide whether a 60-month embargo for beta is really needed, and propose an empirical test of how long the embargo must be;</li>\n<li>how industry-level cross-sectional dependence enters;</li>\n<li>the assertions your splitter must pass.</li>\n</ol>",
      "whyItMatters": "Most purged-CV material assumes a single time series. Cross-sectional equity research needs the panel version, and the embargo there is a real trade-off rather than a 1% rule of thumb.",
      "hints": [
        "First decide what an \"observation\" is in time. In a panel, every stock at date $t$ shares the same label window.",
        "Momentum at month $t$ uses returns from $t-12$ to $t-2$. Which training months after a test block have momentum computed partly from test-block returns? Is that a leak of test labels, or only of test features?",
        "Make the embargo length an experiment rather than a guess: the curve of CV score against embargo length flattens once the leakage is gone."
      ],
      "keyPoints": [
        "Split by calendar-date blocks shared by all stocks, never by stock, because labels on the same date share market and industry shocks.",
        "Purge by label interval in calendar time. 12-month labels require dropping 12 months of training dates before each test block (and any labels that envelop it); 1-month labels need one month.",
        "Embargo targets feature windows that contain test-period returns. It matters only insofar as those features, paired with later labels, encode test outcomes. Test it empirically: plot the CV score against embargo lengths of 0, 1, 3, 12 and 60 months, and pick the length after which the score stops falling.",
        "Industry dependence: date-blocking already removes contemporaneous common shocks. Standard errors should be clustered by date block, not computed as if stocks were independent.",
        "Budget, for example: 10 date blocks for one purged K-fold per horizon (20 fits), or CPCV(10,2) with 45 fits for one horizon. Report the rows lost per split, about $(2h+\\text{embargo})$ divided by the block length.",
        "Assertions: no training date inside any test label interval; no training start inside the embargo after each block; every stock-date tested exactly once per path."
      ],
      "followUps": [
        "How would this change for a 1-day label with intraday features, a cross-section of 500 stocks, and weekly folds?",
        "With 12-month labels there are only about 35 non-overlapping label windows in 1990–2024. What does that imply for the standard error of any CV score, however many stocks there are?"
      ],
      "source": {
        "label": "Roberts et al. (2017) — Cross-validation strategies for data with temporal, spatial, hierarchical, or phylogenetic structure (motivated by; the panel application is original)",
        "url": "https://doi.org/10.1111/ecog.02881",
        "relation": "motivated by"
      }
    },
    {
      "id": "fml-cv-q8",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>You want to backtest a signal built by asking a large language model to score earnings-call transcripts from 2012–2023 for \"management confidence\". The model's pretraining corpus ends in 2024.</p>\n<ol>\n<li>Map the problem onto purged CV. What is the LLM's \"training set\", what are the label intervals, and why can no amount of purging on your side remove the overlap?</li>\n<li>Glasserman &amp; Lin (2023) anonymise company identifiers. Sarkar &amp; Vafa (2024) test for look-ahead using events that should be unpredictable from a prespecified information set. Explain what each test can and cannot detect, using the distinction between look-ahead (knowing the outcomes) and distraction (general knowledge about the firm).</li>\n<li>Design an evaluation protocol that is the LLM analogue of walk-forward with an embargo. What should the \"embargo\" length be in this setting?</li>\n<li>Draw one lesson that runs the other way: what can quants learn from how the LLM community audits benchmark contamination?</li>\n</ol>",
      "whyItMatters": "LLM-derived signals are spreading through equity research. Their main validation risk is the same train/test overlap that purging addresses, but at a scale no splitter can fix.",
      "hints": [
        "Treat the LLM's weights as a model fitted on a training set. What time span does that training set cover, relative to your test labels?",
        "Separate two effects: the model knows what happened (look-ahead), or its general knowledge biases how it reads the text (distraction). Which test isolates which?",
        "Walk-forward needs a model trained only on data from before each test window. What would that mean for a foundation model?"
      ],
      "keyPoints": [
        "The pretraining corpus is a training set covering every test label interval. It is equivalent to shuffled CV in which the model has already seen the outcomes of the test observations (post-call price moves, later news).",
        "Anonymisation removes identifiers and so weakens both look-ahead and distraction. Glasserman &amp; Lin find anonymised headlines do better in-sample, which implies distraction dominates in their setting. But anonymisation cannot remove look-ahead carried by non-identifying context such as dates, numbers and events.",
        "Sarkar &amp; Vafa test predictive power on outcomes that should be unpredictable from the information available at the time. Passing is evidence against look-ahead for that class of outcome, not a general guarantee.",
        "Clean protocol: point-in-time models whose pretraining cutoff precedes each test window (a walk-forward over foundation models), or evaluation only after the cutoff. The \"embargo\" is the time it takes for retrospective text about pre-cutoff events to stop entering the corpus.",
        "Reverse lesson: contamination audits (overlap checks, canary strings, post-cutoff held-out sets) are a template for checking whether a quant pipeline's inputs were revised or curated after the fact."
      ],
      "followUps": [
        "Fine-tuning a small model on pre-2015 text gives a clean cutoff but a weaker reader. How would you quantify the trade-off between leakage and capability, in the spirit of bias versus variance?"
      ],
      "source": {
        "label": "Glasserman & Lin (2023) — Assessing Look-Ahead Bias in Stock Return Predictions Generated By GPT Sentiment Analysis; Sarkar & Vafa (2024) — Lookahead Bias in Pretrained Language Models (SSRN 4754678)",
        "url": "https://arxiv.org/abs/2309.17322",
        "relation": "motivated by"
      }
    }
  ],
  "projects": [
    {
      "id": "fml-cross-validation-r1",
      "title": "Replicate Bergmeir, Hyndman & Koo (2018) Table 1 (AR(3) experiment), then break it with overlapping labels",
      "level": "replication",
      "hours": "8–14",
      "paper": {
        "label": "Bergmeir, Hyndman & Koo (2018) — A note on the validity of cross-validation for evaluating autoregressive time series prediction",
        "url": "https://doi.org/10.1016/j.csda.2017.11.003"
      },
      "goal": "Reproduce the top panel of Table 1 (Experiment 1, stationary AR(3) processes), which compares 5-fold CV, LOOCV, non-dependent CV and out-of-sample (OOS) evaluation by how well each estimates the true out-set error. Then extend the setup to direct multi-step aggregated targets (overlapping labels with MA(h−1) errors), where the paper's uncorrelated-error assumption fails, and show that purging restores CV's advantage for a high-capacity learner.",
      "data": "Fully synthetic, following the paper: 1,000 Monte Carlo series of length 200 (in-set 140, out-set 60), new random stationary AR(3) coefficients per trial, and AR(1)–AR(5) fitted models. A free preprint is on Rob Hyndman's website. No market data needed. Public or personal resources only, never employer data or code.",
      "steps": [
        "Read Sections 4–5 and record every design choice: the coefficient-sampling scheme (taken from Bergmeir et al. 2014), the shift that makes series positive (subtract the minimum, add 1), the RMSE and MAE error measures, and the MAPAE and MPAE aggregates. Where a detail is unspecified, record your assumption.",
        "Build the embedded design matrix with lags 1–5 and the four estimators: 5-fold CV with random row assignment; LOOCV; non-dependent CV, which drops training rows within lag distance 5 of any test row; and OOS on the last block of the in-set.",
        "For each trial and each AR(p), compute the estimated in-set RMSE and the true RMSE of the model refit on the full in-set and scored on the out-set. Aggregate MAPAE and MPAE as the paper defines them.",
        "Produce your version of the Table 1 top panel (RMSE and MAE columns) and compare it with the paper cell by cell.",
        "Extension: replace the one-step target with the sum of the next h = 5 values (overlapping labels). Add purged K-fold, which drops training rows whose target window overlaps any test target window. Run it for AR models and for a random forest with min_samples_leaf=1 on the same lags."
      ],
      "deliverables": [
        "Script or notebook that reproduces the table with fixed seeds and a config file of assumptions.",
        "Side-by-side table: paper versus replication for every cell of the top panel, with Monte Carlo standard errors.",
        "Discrepancy write-up (1–2 pages): which cells differ, by how much, and which undocumented choices (coefficient sampling, positivity shift, fold assignment) plausibly explain each difference, backed by at least one sensitivity run.",
        "Extension table for h = 5 comparing 5-fold CV, purged CV, non-dependent CV and OOS, for both the AR models and the random forest."
      ],
      "acceptance": [
        "The qualitative ranking is reproduced: for RMSE, 5-fold CV and LOOCV have lower MAPAE than OOS for every AR(1)–AR(5) (the paper reports about 0.09 against 0.16), and non-dependent CV is worst.",
        "Replicated MAPAE for 5-fold CV and OOS is within ±25% of the paper's values for AR(2)–AR(5), or the discrepancy write-up names a specific cause and demonstrates it with a sensitivity run.",
        "Monte Carlo standard errors are reported for every replicated cell (1,000 trials).",
        "In the h = 5 extension with the random forest, unpurged 5-fold CV is significantly optimistic (MPAE below zero, beyond two standard errors), and purged CV at least halves the absolute MPAE. The AR-model result is reported whatever its sign."
      ],
      "extensions": [
        "Reproduce Experiment 3 (the seasonal AR counterexample) to see CV break down under misspecification.",
        "Test the paper's remark that results would not change much with other learners, by swapping the MLP for gradient-boosted trees."
      ]
    }
  ],
  "problems": [
    {
      "id": "fml-cross-validation-x1",
      "title": "Purging and embargo by hand with irregular label ends",
      "points": 8,
      "difficulty": 1,
      "source": {
        "label": "López de Prado (2018), AFML ch. 7 (purged K-fold, embargo)",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>Twelve events are sampled at irregular trading days. Each label is attached to the interval $[t_{i,0},t_{i,1}]$ (closed at both ends):</p>\n<table><thead><tr><th>event</th><th>e1</th><th>e2</th><th>e3</th><th>e4</th><th>e5</th><th>e6</th><th>e7</th><th>e8</th><th>e9</th><th>e10</th><th>e11</th><th>e12</th></tr></thead>\n<tbody><tr><td>$t_0$</td><td>1</td><td>2</td><td>4</td><td>5</td><td>7</td><td>8</td><td>10</td><td>11</td><td>13</td><td>14</td><td>16</td><td>18</td></tr>\n<tr><td>$t_1$</td><td>3</td><td>8</td><td>5</td><td>9</td><td>8</td><td>12</td><td>11</td><td>15</td><td>14</td><td>17</td><td>19</td><td>20</td></tr></tbody></table>\n<p>The test fold is the contiguous block $\\{e5,e6,e7\\}$. After the test block, an embargo of $h_e=2$ trading days is applied: drop training events with $t_{i,0}\\in(b,\\,b+h_e]$, where $b$ is the last test label end.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Find $a$ (first test start) and $b$ (last test end). List the training events removed by purging, saying how each overlaps, then the events removed by the embargo, and the final training set. A colleague's splitter \"purges one row on each side of the test block\". What does it get wrong here?",
          "hints": [
            "$b$ is the maximum of $t_1$ over the test events, which need not be the $t_1$ of the last test row.",
            "For a contiguous block the rule is: drop $i$ if $t_{i,0}\\le b$ and $t_{i,1}\\ge a$."
          ],
          "solution": "<p>$a=t_{5,0}=7$. $b=\\max(8,12,11)=12$. It comes from e6, not from the last test row e7 (whose label ends at 11).</p>\n<p><b>Purge</b> ($t_{i,0}\\le 12$ and $t_{i,1}\\ge 7$):</p>\n<ul><li>e2 $[2,8]$ ends inside the test labels: it overlaps e5 $[7,8]$ and e6 $[8,12]$.</li>\n<li>e4 $[5,9]$ ends inside the test labels.</li>\n<li>e8 $[11,15]$ starts inside e6's interval, since $11\\le 12$.</li></ul>\n<p>e1 and e3 end at 3 and 5, before $a=7$, so they are kept. e9 starts at $13\\gt 12$, so it is not purged.</p>\n<p><b>Embargo</b>, $t_{i,0}\\in(12,14]$: e9 ($t_0=13$) and e10 ($t_0=14$).</p>\n<p><b>Training set</b>: $\\{e1,e3,e11,e12\\}$, 4 of the 9 non-test events.</p>\n<p>The row-based splitter drops only e4 and e8 (the rows adjacent to the block). It keeps e2, whose label covers days 2–8 and so shares returns with the test labels of e5 and e6. A long label two rows away is invisible to a row count. With irregular events you need the $t_1$ series, not row positions. The splitter also applies no embargo, so it keeps e9 and e10.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$a=7$ and $b=12$, with $b$ taken as the max of test $t_1$ (from e6)"
            },
            {
              "pts": 1,
              "item": "Purged set $\\{e2,e4,e8\\}$ with the correct overlap reasons"
            },
            {
              "pts": 1,
              "item": "Embargoed $\\{e9,e10\\}$; final training set $\\{e1,e3,e11,e12\\}$"
            },
            {
              "pts": 1,
              "item": "Row-based purge misses e2, the long label two rows away, and does no embargo"
            }
          ]
        },
        {
          "label": "b",
          "points": 2,
          "prompt": "Now take regular daily sampling with $h=5$-day labels and shuffled 4-fold CV. Find the probability that a test row has no overlapping label in the training set, and interpret it.",
          "hints": [
            "A label overlaps with how many neighbours? Each lands in the test fold with probability about $1/K$."
          ],
          "solution": "<p>Each label overlaps the $h-1=4$ labels before it and the 4 after it: $2(h-1)=8$ neighbours. Each neighbour is in the same (test) fold with probability about $1/K$, roughly independently. So</p>$$\\Pr(\\text{clean})\\approx K^{-2(h-1)}=4^{-8}\\approx1.5\\times10^{-5}.$$<p>Practically every test row has a near-duplicate label in training. A flexible learner can score well by lookup, so shuffled K-fold measures memorisation, not generalisation.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Counts $2(h-1)=8$ overlapping neighbours, each in the test fold with probability $1/K$"
            },
            {
              "pts": 1,
              "item": "$4^{-8}\\approx1.5\\times10^{-5}$, interpreted as near-certain leakage"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Why does the embargo apply only after the test block? Why does e1 need no embargo, and how should $h_e$ be sized?",
          "hints": [
            "Look at which data each training row's <em>features</em> are computed from."
          ],
          "solution": "<p>A training event that ends before the test block has features computed from data before its own $t_0\\lt a$, so they contain nothing from the test period. If its label reached into the test period, purging has already removed it. A training event that starts just after $b$ has backward-looking features (rolling volatility, EWMA of returns, momentum) computed over windows that contain the test period's returns. Those returns are exactly what the test labels are built from, so the model can link those feature values to outcomes it should not have seen. The embargo removes these events. It should cover the longest feature lookback (AFML's $h_e\\approx0.01T$ is a default, not a derivation), and it is one-sided.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Events before the block: features predate the test period, and their labels are handled by purging"
            },
            {
              "pts": 1,
              "item": "Events after the block: lookback features contain test-period data, so the embargo should be sized by the longest lookback"
            }
          ]
        }
      ],
      "takeaway": "Purging needs the label-end series $t_1$, not row positions. Take $b$ as the maximum test $t_1$, and embargo only after the block, by at least the longest feature lookback."
    },
    {
      "id": "fml-cross-validation-x2",
      "title": "Overlapping labels: how many independent observations?",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "López de Prado (2018), AFML ch. 4 (sample uniqueness) and ch. 7",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>Daily log returns $r_t$ are IID with mean 0 and variance $\\sigma^2$. Labels are sampled every day: $y_t=r_{t+1}+\\dots+r_{t+h}$, for $t=1,\\dots,T$ with $T\\gg h$. The researcher treats the $T$ rows as independent.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Derive $\\operatorname{Corr}(y_t,y_{t+\\ell})$ and $\\operatorname{Var}(\\bar y)$ to leading order in $h/T$. Define the effective sample size $T_{\\text{eff}}$ by $\\operatorname{Var}(\\bar y)=\\operatorname{Var}(y_t)/T_{\\text{eff}}$ and find it. Show it equals $\\bar u\\,T$, where $\\bar u$ is the average label uniqueness.",
          "hints": [
            "Two labels $\\ell\\lt h$ apart share $h-\\ell$ daily returns.",
            "$\\sum_{\\ell=-(h-1)}^{h-1}(h-|\\ell|)=h^2$."
          ],
          "solution": "<p>For $0\\le\\ell\\lt h$ the two windows share $h-\\ell$ returns, so $\\operatorname{Cov}(y_t,y_{t+\\ell})=(h-\\ell)\\sigma^2$ and, with $\\operatorname{Var}(y_t)=h\\sigma^2$,</p>$$\\rho_\\ell=\\max\\left(0,1-\\ell/h\\right).$$<p>Then, ignoring $O(h/T)$ edge terms,</p>$$\\operatorname{Var}(\\bar y)=\\frac{1}{T^2}\\sum_{s,t}\\operatorname{Cov}(y_s,y_t)\\approx\\frac1T\\sum_{\\ell=-(h-1)}^{h-1}(h-|\\ell|)\\sigma^2=\\frac{h^2\\sigma^2}{T}=\\frac{\\operatorname{Var}(y_t)}{T/h}.$$<p>So $T_{\\text{eff}}=T/h$. Uniqueness: away from the edges every day is covered by $c_t=h$ labels, so each label's uniqueness (the average of $1/c_t$ over its span) is $1/h$, and $\\bar u\\,T=T/h$. The two notions agree.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Covariance $(h-\\ell)\\sigma^2$, so $\\rho_\\ell=1-\\ell/h$"
            },
            {
              "pts": 1,
              "item": "Sums the autocovariances, using $\\sum(h-|\\ell|)=h^2$"
            },
            {
              "pts": 1,
              "item": "$T_{\\text{eff}}=T/h$"
            },
            {
              "pts": 1,
              "item": "Shows uniqueness is $1/h$, so $\\bar uT=T/h$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Now the label is the sign $s_t=\\operatorname{sign}(y_t)$. For a centred bivariate normal pair with correlation $\\rho$, $\\Pr(\\text{same sign})=\\tfrac12+\\tfrac1\\pi\\arcsin\\rho$ (Sheppard). Find $\\operatorname{Corr}(s_t,s_{t+\\ell})$ and an approximation $T_{\\text{eff}}\\approx T/(\\kappa h)$, with $\\kappa$ a constant. Evaluate for $h=20$ and $T=2520$ (ten years).",
          "hints": [
            "$E[s_ts_{t+\\ell}]=2\\Pr(\\text{same})-1$.",
            "Replace the sum over $\\ell$ by $h\\int_{-1}^{1}(\\cdot)\\,du$, and use $\\int_0^1\\arcsin v\\,dv=\\pi/2-1$."
          ],
          "solution": "<p>$\\operatorname{Corr}(s_t,s_{t+\\ell})=E[s_ts_{t+\\ell}]=2\\Pr(\\text{same})-1=\\tfrac2\\pi\\arcsin\\rho_\\ell$. Signs are less correlated than the sums: at $\\rho=0.5$ the sign correlation is $1/3$. Then</p>$$T\\operatorname{Var}(\\bar s)\\approx\\sum_{|\\ell|\\lt h}\\tfrac2\\pi\\arcsin\\left(1-\\tfrac{|\\ell|}{h}\\right)\\approx h\\cdot\\tfrac4\\pi\\int_0^1\\arcsin v\\,dv=h\\cdot\\tfrac4\\pi\\left(\\tfrac\\pi2-1\\right)\\approx0.727\\,h.$$<p>So $\\kappa\\approx0.727$. For $h=20$ the exact sum is $14.61$ (the integral gives $14.54$), so $T_{\\text{eff}}\\approx2520/14.61\\approx172$. Compare 126 for the summed returns and 2,520 naive. A simulation of $T\\operatorname{Var}(\\bar s)$ gives $14.7$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Sign correlation $\\tfrac2\\pi\\arcsin\\rho_\\ell$"
            },
            {
              "pts": 1,
              "item": "Sum or integral giving $\\approx0.727h$ (14.6 for $h=20$)"
            },
            {
              "pts": 1,
              "item": "$T_{\\text{eff}}\\approx172$"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "A slow-moving signal (its sign changes rarely compared with $h$) hits 52.5% of these 2,520 overlapping 20-day sign labels. Compute the naive $z$-statistic against 50%, and the corrected one. State the assumption you need.",
          "hints": [
            "If the prediction is nearly constant over $h$ days, the hit indicators inherit the labels' autocorrelation."
          ],
          "solution": "<p>Naive: $z=(0.525-0.5)/(0.5/\\sqrt{2520})=2.51$. If predictions persist over the label horizon, the hit indicator $\\mathbb 1\\{\\hat s_t=s_t\\}$ is an affine function of $s_t$ over each stretch of constant prediction, so it has the same autocorrelation. Its variance of the mean is inflated by $14.61$, so</p>$$z_{\\text{corr}}=2.51/\\sqrt{14.61}\\approx0.66.$$<p>Nothing is significant. (A rapidly switching signal would decorrelate the hits and need a direct HAC estimate instead.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Naive $z\\approx2.51$"
            },
            {
              "pts": 1,
              "item": "Corrected $z\\approx0.66$, with the persistence assumption stated"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Critique: give three distinct reasons why the $T/h$ (or $T/(0.73h)$) correction can still be wrong for a real equity signal. Give the direction of each error.",
          "hints": [
            "Think about cross-sectional panels, return dependence beyond $h$, and irregular label horizons."
          ],
          "solution": "<ul><li><b>Cross-sectional dependence.</b> In a panel of $N$ stocks, same-date labels share the market and industry components, so the panel has far fewer than $N\\,T/h$ independent labels. The correction is too optimistic. Cluster by date, or use Fama–MacBeth / HAC standard errors.</li>\n<li><b>Return dependence beyond $h$</b> (momentum or reversal autocorrelation, slow regimes) extends the label correlation beyond lag $h$. The correction is too optimistic for positive autocorrelation and too conservative for negative.</li>\n<li><b>Irregular horizons.</b> With triple-barrier labels the realised horizons vary and events are irregularly spaced. Uniqueness must come from the actual $t_1$ series, and a fixed $h$ can err either way.</li>\n<li><b>Non-Gaussian, heteroskedastic returns.</b> Sheppard's formula assumes joint normality. Under volatility clustering the sums are scale mixtures, so the sign correlation (and $\\kappa$) shifts.</li></ul>",
          "rubric": [
            {
              "pts": 1,
              "item": "First valid caveat with its direction (e.g. cross-sectional dependence, too optimistic)"
            },
            {
              "pts": 1,
              "item": "Second valid caveat with its direction"
            },
            {
              "pts": 1,
              "item": "Third valid caveat with its direction"
            }
          ]
        }
      ],
      "takeaway": "Daily-sampled $h$-day labels carry about $T/h$ independent observations ($\\bar u T$). Sign labels carry a bit more, about $T/(0.73h)$, because $\\tfrac2\\pi\\arcsin\\rho\\lt \\rho$. Every $t$-statistic computed on overlapping rows must be deflated by roughly $\\sqrt{h}$."
    },
    {
      "id": "fml-cross-validation-x3",
      "title": "CPCV by hand: splits, paths and what their dispersion means",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "López de Prado (2018), AFML ch. 12 (combinatorial purged CV)",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>Partition a sample into $N=4$ equal contiguous groups $G_1,\\dots,G_4$ and run CPCV with $k=2$ test groups per split. The splits are numbered in lexicographic order: $s_1=\\{1,2\\}$, $s_2=\\{1,3\\}$, $s_3=\\{1,4\\}$, $s_4=\\{2,3\\}$, $s_5=\\{2,4\\}$, $s_6=\\{3,4\\}$. For every split and every group it tests, the table gives the mean daily P&amp;L (bp) of that group's out-of-sample forecasts:</p>\n<table><thead><tr><th></th><th>$s_1$</th><th>$s_2$</th><th>$s_3$</th><th>$s_4$</th><th>$s_5$</th><th>$s_6$</th></tr></thead>\n<tbody><tr><td>$G_1$</td><td>4</td><td>2</td><td>3</td><td></td><td></td><td></td></tr>\n<tr><td>$G_2$</td><td>1</td><td></td><td></td><td>5</td><td>0</td><td></td></tr>\n<tr><td>$G_3$</td><td></td><td>6</td><td></td><td>2</td><td></td><td>4</td></tr>\n<tr><td>$G_4$</td><td></td><td></td><td>$-1$</td><td></td><td>3</td><td>1</td></tr></tbody></table>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "How many paths $\\varphi$ are there? Assemble them with the rule \"path $p$ takes, for each group, the forecast from the $p$-th split (in numbering order) that tested that group\". Give each path's mean daily P&amp;L and the average across paths.",
          "hints": [
            "$\\varphi=\\binom{N-1}{k-1}$. List, for each group, the splits that test it."
          ],
          "solution": "<p>$\\varphi=\\binom{3}{1}=3$. Splits testing each group: $G_1:(s_1,s_2,s_3)$, $G_2:(s_1,s_4,s_5)$, $G_3:(s_2,s_4,s_6)$, $G_4:(s_3,s_5,s_6)$.</p>\n<ul><li>Path 1: $G_1{:}s_1=4$, $G_2{:}s_1=1$, $G_3{:}s_2=6$, $G_4{:}s_3=-1$. Mean $2.5$.</li>\n<li>Path 2: $2,\\ 5,\\ 2,\\ 3$. Mean $3.0$.</li>\n<li>Path 3: $3,\\ 0,\\ 4,\\ 1$. Mean $2.0$.</li></ul>\n<p>Average across paths: $2.5$ bp/day. Sample standard deviation of the path means: $0.5$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\varphi=3$"
            },
            {
              "pts": 1,
              "item": "Correct list of testing splits per group"
            },
            {
              "pts": 1,
              "item": "Correct three paths"
            },
            {
              "pts": 1,
              "item": "Path means 2.5, 3.0, 2.0 and average 2.5"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "For general $N,k$, prove that every group is tested in exactly $\\binom{N-1}{k-1}$ splits, and that this equals $\\frac kN\\binom Nk$. What is the nominal training fraction, and what is it here?",
          "hints": [
            "Fix a group, then count the ways to choose the other $k-1$ test groups."
          ],
          "solution": "<p>Fix group $g$. A split tests $g$ exactly when its test set is $\\{g\\}$ plus $k-1$ of the other $N-1$ groups, so there are $\\binom{N-1}{k-1}$ such splits. Double counting: the $\\binom Nk$ splits produce $k\\binom Nk$ (group, split) test pairs, spread equally over $N$ groups, so each group is tested $\\frac kN\\binom Nk$ times. Hence $\\binom{N-1}{k-1}=\\frac kN\\binom Nk$. Each complete path needs one forecast per group, so there are $\\varphi=\\binom{N-1}{k-1}$ paths. The training fraction before purging is $1-k/N$, which is $0.5$ here, so every model is trained on half the data. That biases performance down for data-hungry learners.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Counting argument $\\binom{N-1}{k-1}$"
            },
            {
              "pts": 1,
              "item": "Double-counting identity with $\\frac kN\\binom Nk$"
            },
            {
              "pts": 1,
              "item": "Training fraction $1-k/N=0.5$, noting the pessimistic bias"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Reassemble the paths with $G_3$'s splits listed in the order $(s_4,s_2,s_6)$ and everything else unchanged. Recompute the path means and their dispersion. What is invariant, what is not, and what does the dispersion of path Sharpe ratios therefore measure?",
          "hints": [
            "Every path covers every date exactly once. Which returns differ between paths?"
          ],
          "solution": "<p>New paths: $(4,1,2,-1)\\to1.5$, $(2,5,6,3)\\to4.0$, $(3,0,4,1)\\to2.0$. The mean is still $2.5$, but the sample standard deviation rises from $0.5$ to $1.32$.</p>\n<p><b>Invariant:</b> the average of the path means equals the average over all $k\\binom Nk$ group-forecasts, however you assemble them. <b>Not invariant:</b> the dispersion, which depends on an arbitrary labelling. More fundamentally, every path covers the same dates and the same market returns. Paths differ only in which model produced the position, so their spread reflects estimation variability across training sets, not the sampling variability of history. Treat $\\operatorname{sd}(\\widehat{SR}_p)$ as a lower bound on the uncertainty, not as a confidence band.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Recomputed means 1.5, 4.0, 2.0 and the larger dispersion"
            },
            {
              "pts": 1,
              "item": "Average invariant to assembly, with the reason"
            },
            {
              "pts": 1,
              "item": "Dispersion reflects model variation on the same history, not sampling uncertainty (a lower bound)"
            }
          ]
        }
      ],
      "takeaway": "CPCV gives $\\binom{N-1}{k-1}$ paths that all replay the same history. Their mean is well defined, but their spread is partly a bookkeeping artefact and never a full measure of the uncertainty."
    },
    {
      "id": "fml-cross-validation-x4",
      "title": "Scoring a signal: accuracy, log-loss and P&L disagree",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "López de Prado (2018), AFML ch. 9 (scoring and hyper-parameter tuning) and ch. 10 (bet sizing)",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>Two classifiers forecast the direction of six events. $y=1$ means the realised return $r$ (in %) was positive. Positions are sized from the probability, $m=2p-1$, so the P&amp;L is $\\sum_i m_ir_i$.</p>\n<table><thead><tr><th>event</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th></tr></thead>\n<tbody><tr><td>$y$</td><td>1</td><td>1</td><td>0</td><td>1</td><td>0</td><td>0</td></tr>\n<tr><td>$r$</td><td>+1</td><td>+2</td><td>$-1$</td><td>+3</td><td>$-2$</td><td>$-1$</td></tr>\n<tr><td>$p_A$</td><td>0.55</td><td>0.55</td><td>0.45</td><td>0.55</td><td>0.95</td><td>0.45</td></tr>\n<tr><td>$p_B$</td><td>0.80</td><td>0.75</td><td>0.55</td><td>0.85</td><td>0.40</td><td>0.60</td></tr></tbody></table>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "For each model compute the accuracy (threshold 0.5), the mean negative log-loss, and the P&amp;L. Which model does each criterion pick?",
          "hints": [
            "$-\\log0.55=0.598$, $-\\log0.05=2.996$, $-\\log0.8=0.223$, $-\\log0.75=0.288$."
          ],
          "solution": "<p><b>A:</b> correct on 1, 2, 3, 4, 6 and wrong on 5, so accuracy is $5/6$. Log-losses: five of $0.598$ and one of $-\\log0.05=2.996$, mean $0.998$. Positions $m=(0.1,0.1,-0.1,0.1,0.9,-0.1)$, P&amp;L $=0.1+0.2+0.1+0.3-1.8+0.1=-1.0$.</p>\n<p><b>B:</b> wrong on 3 and 6, so accuracy is $4/6$. Log-losses: $0.223,0.288,0.799,0.163,0.511,0.916$, mean $0.483$. Positions $m=(0.6,0.5,0.1,0.7,-0.2,0.2)$, P&amp;L $=0.6+1.0-0.1+2.1+0.4-0.2=+3.8$.</p>\n<p>Accuracy picks A. Log-loss and P&amp;L both pick B, because A's single confident mistake (0.95 on a $-2\\%$ event) dominates. Weighting the log-loss by $|r|$ widens the gap: A 1.077, B 0.402.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Accuracies 5/6 and 4/6"
            },
            {
              "pts": 1,
              "item": "Mean log-losses $\\approx0.998$ and $0.483$"
            },
            {
              "pts": 1,
              "item": "P&amp;L $-1.0$ and $+3.8$"
            },
            {
              "pts": 1,
              "item": "States that accuracy disagrees with log-loss and P&amp;L, and why (confidence on the error)"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Show that log-loss is a strictly proper scoring rule for a binary outcome with true probability $q$, and that accuracy is proper but not strictly proper. Why does that matter for hyper-parameter search?",
          "hints": [
            "Minimise $-q\\log p-(1-q)\\log(1-p)$ over $p$."
          ],
          "solution": "<p>The expected log-loss is $\\ell(p)=-q\\log p-(1-q)\\log(1-p)$, with $\\ell'(p)=-q/p+(1-q)/(1-p)=0\\iff p=q$ and $\\ell''(p)=q/p^2+(1-q)/(1-p)^2\\gt 0$. So $p=q$ is the unique minimiser: a strictly proper rule. Expected accuracy is $q\\,\\mathbb 1\\{p\\gt \\tfrac12\\}+(1-q)\\mathbb 1\\{p\\lt \\tfrac12\\}$. It is maximised by any $p$ on the correct side of $\\tfrac12$, so it is proper but not strictly proper: it cannot tell $0.51$ from $0.95$. In a search, accuracy is flat around the optimum and blind to calibration. Bet sizes come from $p$, so log-loss ranks models closer to their P&amp;L.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "First-order condition giving $p=q$, with second-order check"
            },
            {
              "pts": 1,
              "item": "Accuracy is maximised by any $p$ on the correct side of $\\tfrac12$"
            },
            {
              "pts": 1,
              "item": "Consequence for tuning: flatness and calibration matter for bet sizing"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Critique: give three situations where negative log-loss is the wrong tuning score, or must be modified, in a trading pipeline.",
          "hints": [
            "Think meta-labeling, unbounded penalties, and labels that ignore magnitudes."
          ],
          "solution": "<ul><li><b>Meta-labeling with imbalance.</b> The secondary model decides whether to act on a side already chosen. What matters is precision and recall on the \"act\" class, so F1 or precision at fixed recall fits better. Log-loss can be dominated by the easy majority class.</li>\n<li><b>Unbounded penalty.</b> One $p\\approx0.999$ error can dominate a fold, so clip probabilities. If positions are capped (so the 0.95 bet is not really 0.9 of capital), the log-loss overstates the economic damage.</li>\n<li><b>Labels ignore magnitude.</b> Unweighted log-loss treats a $+0.1\\%$ and a $+5\\%$ event equally. Weight by $|r|$ or return attribution, as in the weighted log-loss, or score the P&amp;L of the sized bets directly. If bets are side-only with fixed size, return-weighted accuracy is a defensible proxy.</li></ul>",
          "rubric": [
            {
              "pts": 1,
              "item": "Meta-labeling / imbalance: F1 or precision is more relevant"
            },
            {
              "pts": 1,
              "item": "Unbounded penalty: clipping, or mismatch with capped positions"
            },
            {
              "pts": 1,
              "item": "Magnitude: weight by $|r|$, or use return-weighted accuracy for fixed-size bets"
            }
          ]
        }
      ],
      "takeaway": "Bet size comes from the probability, so tune on a calibrated, strictly proper score (weighted log-loss). Accuracy can prefer a model that loses money."
    },
    {
      "id": "fml-cross-validation-x5",
      "title": "Tuning honestly: search priors and the winner's optimism",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "López de Prado (2018), AFML ch. 9 (hyper-parameter tuning with cross-validation)",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>You tune an SVM's $C$ (and later 50 configurations of a booster) with purged 5-fold CV on a daily equity signal. The score is the negative log-loss.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "$C$ is believed to lie in $[10^{-2},10^{2}]$, and you draw 20 random configurations. Under a uniform prior and under a log-uniform prior, compute (i) the probability that a draw exceeds 1 and (ii) the probability that at least one of the 20 draws falls in $[10^{-2},10^{-1}]$.",
          "hints": [
            "Log-uniform: $\\log_{10}C\\sim U(-2,2)$."
          ],
          "solution": "<p><b>Uniform:</b> (i) $\\Pr(C\\gt 1)=99/99.99=0.990$. (ii) $\\Pr(C\\in[0.01,0.1])=0.09/99.99=9.0\\times10^{-4}$ per draw, so $1-(1-9\\times10^{-4})^{20}=0.018$.</p>\n<p><b>Log-uniform:</b> (i) $0.5$. (ii) $1/4$ per draw, so $1-0.75^{20}=0.997$.</p>\n<p>A uniform search on a scale parameter almost never explores the small decades.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Uniform: 0.990 and 0.018"
            },
            {
              "pts": 1,
              "item": "Log-uniform: 0.5 and 0.997"
            },
            {
              "pts": 1,
              "item": "Conclusion: search scale parameters on a log scale"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Fifty booster configurations have identical true score. Their CV scores are $S_i=\\mu+e_i$ with $e_i=s(\\sqrt\\rho Z_0+\\sqrt{1-\\rho}Z_i)$, where the $Z$'s are IID $N(0,1)$, $s=0.004$ and $\\rho=0.75$ (shared folds make the errors correlated). Derive the expected optimism $E[\\max_iS_i]-\\mu$, using $E[\\max_{i\\le50}Z_i]\\approx2.249$. Then suppose one configuration is truly better by $0.003$. Write the probability that it is selected as a one-dimensional integral, and interpret the value $0.25$.",
          "hints": [
            "The common factor $Z_0$ moves all scores together. Does it change which one is the max?"
          ],
          "solution": "<p>$\\max_ie_i=s\\sqrt\\rho Z_0+s\\sqrt{1-\\rho}\\max_iZ_i$ and $E[Z_0]=0$, so</p>$$E[\\max_iS_i]-\\mu=s\\sqrt{1-\\rho}\\,E[\\max_{i\\le50}Z_i]=0.004\\times0.5\\times2.249\\approx0.0045.$$<p>The idiosyncratic noise has standard deviation $s\\sqrt{1-\\rho}=0.002$, so the better configuration is ahead by $0.003/0.002=1.5$ noise units. It wins with probability</p>$$\\Pr(\\text{select})=\\int\\phi(z)\\,\\Phi(z+1.5)^{49}\\,dz\\approx0.25.$$<p>That is well above $1/50$ but far from certain. The optimism of the reported best score ($0.0045$) is larger than the genuine improvement ($0.003$). Both numbers were checked by simulation.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Common factor drops out of the selection"
            },
            {
              "pts": 1,
              "item": "Optimism $s\\sqrt{1-\\rho}E[\\max Z]\\approx0.0045$"
            },
            {
              "pts": 1,
              "item": "Integral $\\int\\phi(z)\\Phi(z+1.5)^{49}dz$"
            },
            {
              "pts": 1,
              "item": "Interpretation: the winner's score is inflated by more than the true edge, and the best configuration is chosen only about a quarter of the time"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Describe a nested evaluation that removes this optimism. What exactly is reported, and what must the inner splitter receive?",
          "hints": [
            "The inner search must never see the outer test fold."
          ],
          "solution": "<p>Outer purged CV (or CPCV): for each outer fold, run the entire search (all 50 configurations) with an inner purged, embargoed CV on the outer training data only. Refit the winner on that training data and score it once on the outer test fold. Report the average of these outer scores, which estimates the performance of the <em>procedure</em> \"search then fit\". The inner splitter must receive the $t_1$ series restricted to (and aligned with) the outer training subset, plus the sample weights, so that inner purging is correct.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Search runs inside each outer training set; report the outer test scores of the refitted winners"
            },
            {
              "pts": 1,
              "item": "Inner splitter gets the $t_1$ (and weights) aligned to the training subset"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Critique: give three ways the nested estimate is still optimistic in practice.",
          "hints": [
            "What happens when the researcher looks at the outer score and changes something?"
          ],
          "solution": "<ul><li><b>Outer reuse.</b> Iterating \"change the feature set or label horizon, rerun, check the outer score\" turns the outer folds into another inner loop. Every rerun is a trial.</li>\n<li><b>Untracked trials.</b> Label definitions, universes and feature sets tried before the logged search are selection too. Log every trial and deflate the final statistic (DSR, or PBO via CSCV).</li>\n<li><b>Leaky inner folds.</b> If the inner splitter does not purge against outer-training labels and embargo after inner test blocks, the inner search rewards memorisation and picks overly flexible models. The outer score then reveals only part of the damage.</li></ul>",
          "rubric": [
            {
              "pts": 1,
              "item": "Adaptive reuse of the outer score"
            },
            {
              "pts": 1,
              "item": "Unlogged trials, needing DSR/PBO"
            },
            {
              "pts": 1,
              "item": "Inner leakage when inner folds are not purged and embargoed"
            }
          ]
        }
      ],
      "takeaway": "The best of many noisy CV scores overstates the winner by about $s\\sqrt{1-\\rho}\\sqrt{2\\ln n}$. Only an evaluation the search never touched, plus an honest trial count, removes that bias."
    },
    {
      "id": "fml-cross-validation-x6",
      "title": "How much does a memoriser gain from leaky folds?",
      "points": 14,
      "difficulty": 3,
      "source": {
        "label": "López de Prado (2018), AFML ch. 7 (why K-fold CV fails in finance)",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>Daily returns are IID Gaussian. The label is $y_t=\\operatorname{sign}(r_{t+1}+\\dots+r_{t+h})$ for $t=1,\\dots,T$, with $h=10$, $T=2500$ and $K=5$ folds. The features are smooth functions of time (think of very persistent indicators), and the learner is a pure memoriser. For a test row $t$ it predicts the label of the training row closest to $t$ in time; if two are equally close, either one. There is no signal: $y_t$ is unpredictable from the past. Use Sheppard's formula: for a centred bivariate normal pair with correlation $\\rho$, $\\Pr(\\text{same sign})=\\tfrac12+\\tfrac1\\pi\\arcsin\\rho$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Let $A(\\ell)$ be the expected accuracy when the nearest training row is $\\ell$ days away. Derive $A(\\ell)$ and evaluate $A(1)$, $A(2)$ and $A(3)$.",
          "hints": [
            "The underlying $h$-day sums $\\ell$ days apart have correlation $\\max(0,1-\\ell/h)$."
          ],
          "solution": "<p>The two $h$-day sums share $h-\\ell$ returns, so they are bivariate normal with $\\rho_\\ell=\\max(0,1-\\ell/h)$. The prediction is correct exactly when the signs agree:</p>$$A(\\ell)=\\tfrac12+\\tfrac1\\pi\\arcsin\\left(\\max(0,1-\\ell/h)\\right).$$<p>For $h=10$: $A(1)=\\tfrac12+\\arcsin(0.9)/\\pi=0.856$, $A(2)=0.795$, $A(3)=0.747$, and $A(\\ell)=\\tfrac12$ for $\\ell\\ge h$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Correlation $1-\\ell/h$ of the underlying sums"
            },
            {
              "pts": 1,
              "item": "Formula for $A(\\ell)$"
            },
            {
              "pts": 1,
              "item": "Values 0.856, 0.795, 0.747"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Shuffled 5-fold CV: each other row is in training independently with probability $1-1/K$. Derive the distribution of the lag $L$ to the nearest training row and the expected CV accuracy.",
          "hints": [
            "$L\\gt \\ell$ means all $2\\ell$ rows within $\\ell$ days are in the test fold."
          ],
          "solution": "<p>$\\Pr(L\\gt \\ell)=K^{-2\\ell}$ (both neighbours at every lag up to $\\ell$ are test rows). So $\\Pr(L=\\ell)=K^{-2(\\ell-1)}-K^{-2\\ell}$, and</p>$$E[\\text{acc}]=\\sum_{\\ell\\ge1}\\left(K^{-2(\\ell-1)}-K^{-2\\ell}\\right)A(\\ell)=0.96(0.856)+0.0384(0.795)+0.0015(0.747)+\\dots\\approx0.854.$$<p>On a signal-free problem, shuffled CV reports 85% accuracy. A simulation of this exact setup gives $0.855\\pm0.001$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\Pr(L\\gt \\ell)=K^{-2\\ell}$"
            },
            {
              "pts": 1,
              "item": "Probability mass function of $L$"
            },
            {
              "pts": 1,
              "item": "Weighted sum set up correctly"
            },
            {
              "pts": 1,
              "item": "Numerical value $\\approx0.854$"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Contiguous, unpurged 5-fold CV: derive the accuracy inflation $E[\\text{acc}]-\\tfrac12$ in terms of $K,T,h$ and evaluate it. Then show that purging plus embargo (drop every training row within $h$ days of the test block) gives exactly $\\tfrac12$.",
          "hints": [
            "Only test rows within $h-1$ days of a fold boundary are affected. How many boundary sides are there?"
          ],
          "solution": "<p>A test row at distance $d$ from the nearest fold boundary has its nearest training row at lag $d$ (blocks of 500 rows are far longer than $h$). Only $d\\le h-1$ contributes. There are $K-1$ internal boundaries, and over the $K$ folds each is crossed twice: once when the fold on its left is the test fold, once when the fold on its right is. That gives $2(K-1)$ boundary sides, each with $h-1$ affected test rows. Averaging over all $T$ predictions:</p>$$E[\\text{acc}]-\\tfrac12=\\frac{2(K-1)}{T}\\sum_{d=1}^{h-1}\\frac{\\arcsin(1-d/h)}{\\pi}=\\frac{8}{2500}\\times1.594\\approx0.0051.$$<p>So the reported accuracy is about $0.505$ (simulation: $0.506\\pm0.002$). With purging and embargo, the nearest training row is more than $h$ days away, so $\\rho=0$ and $A=\\tfrac12$ exactly (simulation: $0.499\\pm0.002$).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Only boundary rows with $d\\lt h$ leak"
            },
            {
              "pts": 1,
              "item": "Counts $2(K-1)$ boundary sides"
            },
            {
              "pts": 1,
              "item": "Inflation formula and value $\\approx0.005$"
            },
            {
              "pts": 1,
              "item": "Purged plus embargo gives $\\rho=0$, so accuracy $\\tfrac12$"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Critique: is a 0.5-percentage-point inflation negligible for an equity signal? Then name two realistic mechanisms that leak even after time purging and embargo in a stock panel.",
          "hints": [
            "Compare with the size of genuine edges. Think about same-date rows of other stocks, and about features."
          ],
          "solution": "<p><b>Not negligible.</b> Genuine daily-signal hit rates are often 50.5–52%, so a 0.5 pp leak can be a large fraction of the apparent edge. It also grows with $h$ and $K$ and shrinks with $T$. The shuffled result is not a small bias; it is a different estimand.</p>\n<p><b>Residual leaks:</b></p>\n<ul><li><b>Cross-sectional leakage.</b> If a panel is split by asset rather than by date, training rows of other stocks on the same dates share market and industry returns with the test labels.</li>\n<li><b>Feature-side leakage.</b> Features built with full-sample normalisation, or lookbacks longer than the embargo, carry test-period information. Also, label horizons that vary (triple barrier) make a fixed $h$ purge too short for some rows.</li></ul>",
          "rubric": [
            {
              "pts": 1,
              "item": "Compares 0.5 pp with realistic edges and concludes it is material"
            },
            {
              "pts": 1,
              "item": "Cross-sectional (same-date) leakage in panels"
            },
            {
              "pts": 1,
              "item": "Feature-side leakage (normalisation or lookback beyond the embargo) or varying horizons"
            }
          ]
        }
      ],
      "takeaway": "A memoriser on overlapping labels turns zero signal into 85% shuffled-CV accuracy and about 50.5% contiguous-CV accuracy. Purging and embargo restore exactly 50%, but only along the time dimension."
    }
  ]
}
);
