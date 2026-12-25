LAB.extend("hds-sparse", {
  "questions": [
    {
      "id": "hds-sparse-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Signals share factors. Let the rows of $X$ be independent $N(0,\\Sigma)$ with $\\Sigma=BB^T+\\Psi$, where $B$ is $p\\times K$ and $\\Psi$ is diagonal with entries in $[\\psi_{\\min},\\psi_{\\max}]$.</p><ol><li>Bound the restricted eigenvalue of $\\Sigma$ from below. Does it depend on $B$?</li><li>Use the theorem of Raskutti, Wainwright &amp; Yu to say how many observations $X$ itself needs. Where do strong factors enter now?</li><li>Compare with removing the factors first, so that the design is $U$ with covariance $\\Psi$ and $Y=U\\theta^*+\\text{noise}$. What is gained in the bound, what in the irrepresentable condition?</li><li>Incoherence requires all correlations below $\\frac1{32k}$. What does it say about any library of equity signals?</li></ol>",
      "whyItMatters": "It separates two complaints about correlated signals that are often mixed up: loss of prediction accuracy, and loss of the right to interpret the selection.",
      "hints": [
        "$BB^T$ is positive semidefinite.",
        "The sample size condition contains $\\varrho^2=\\max_j\\Sigma_{jj}$ and the population constant $\\kappa$. What happens to their ratio after columns are standardised?",
        "Regress an irrelevant variable on the relevant ones when all of them load on the same factor."
      ],
      "keyPoints": [
        "$v^T\\Sigma v\\ge v^T\\Psi v\\ge\\psi_{\\min}\\|v\\|_2^2$ for all $v$, so $\\kappa\\ge\\psi_{\\min}$ for every $k$, whatever $B$ is.",
        "$n\\ge C\\frac{\\varrho^2}{\\psi_{\\min}}k\\log p$ with $\\varrho^2=\\max_j(\\|b_j\\|_2^2+\\psi_j)$. The ratio is the largest total variance over the smallest specific variance. A signal with $90\\%$ of its variance from factors makes it $10$. After standardising columns the same ratio appears in $\\kappa$.",
        "After removal $\\varrho^2/\\kappa=\\psi_{\\max}/\\psi_{\\min}$, and the design is uncorrelated, so the irrepresentable sum is $0$ in the population. With factors it is $\\|\\Sigma_{S^cS}\\Sigma_{SS}^{-1}\\operatorname{sign}(\\theta_S^*)\\|_\\infty$, which can exceed one when loadings differ. The gain in prediction is a constant, the gain in selection can be everything. The factors' own effect on $Y$ must be handled separately.",
        "Even for $k=1$ it asks for correlations below $0.031$, below the sampling noise of a few hundred observations. It is a proof device, not a property of real signal libraries."
      ],
      "followUps": [
        "With exactly equal loadings the irrepresentable condition holds for equal signs. Compute the sum $\\frac{\\rho k}{1-\\rho+\\rho k}$ and explain why different loadings change the picture.",
        "What if a factor itself predicts returns? Which $\\ell_1$ norm does the lasso need to represent it through $p$ characteristics?"
      ],
      "source": {
        "label": "Raskutti, Wainwright & Yu (2010), Theorem 1 and Corollary 1",
        "url": "https://www.jmlr.org/papers/volume11/raskutti10a/raskutti10a.pdf",
        "relation": "adapted from"
      }
    },
    {
      "id": "hds-sparse-q2",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>“The design has restricted eigenvalues bounded away from zero, so the lasso finds the right variables when $n$ is large.” Refute this.</p><ol><li>Take $k$ independent standard normal signals and one more variable $x_{k+1}=\\frac c{\\sqrt k}\\sum_{j\\le k}x_j+\\sqrt{1-c^2}\\,e$ with $c\\in(0,1)$. Show that the smallest eigenvalue of $\\Sigma$ is $1-c$, for every $k$.</li><li>Compute the irrepresentable sum for $\\theta^*=(b,\\dots,b,0)$. When does selection fail for every $n$?</li><li>Which conclusions of this module remain true for this design?</li><li>Now let the signs of the $k$ coefficients be random. How often does the condition fail for large $k$?</li></ol>",
      "whyItMatters": "Many papers verify an eigenvalue condition and then interpret the selected variables. The two statements need different conditions.",
      "hints": [
        "On the space spanned by $(1,\\dots,1,0)/\\sqrt k$ and $e_{k+1}$, $\\Sigma$ is a $2\\times2$ matrix.",
        "The regression coefficients of $x_{k+1}$ on the signals are all $\\frac c{\\sqrt k}$.",
        "A sum of $k$ random signs divided by $\\sqrt k$ is approximately normal."
      ],
      "keyPoints": [
        "With $u=(1,\\dots,1)/\\sqrt k$, $\\Sigma$ acts on $\\operatorname{span}(u,e_{k+1})$ as $\\begin{pmatrix}1&c\\\\c&1\\end{pmatrix}$ with eigenvalues $1\\pm c$, and as the identity on the rest.",
        "The sum is $k\\cdot\\frac c{\\sqrt k}=c\\sqrt k$. It exceeds one for $k\\gt1/c^2$. For $c=\\frac12$: the smallest eigenvalue is $\\frac12$ for all $k$, and selection fails for $k\\ge5$ at any sample size.",
        "Prediction, $\\ell_2$ and $\\ell_1$ bounds all hold with $\\kappa$ close to $1-c$. The false coefficient is small in the $\\ell_2$ sense, but it is not zero.",
        "The sum is $|c\\,k^{-1/2}\\sum_js_j|\\approx c|g|$, $g\\sim N(0,1)$. For $c=\\frac12$ it exceeds one with probability about $\\Pr(|g|\\gt2)=4.6\\%$. Equal signs are the bad case, and composites are built with equal signs on purpose."
      ],
      "followUps": [
        "Find the noise-free lasso solution for equal signs and a small $\\tau$. How large is the false coefficient?",
        "Would best subset selection with known $k$ find the right set for large $n$?"
      ],
      "source": {
        "label": "Zhao & Yu (2006), §2 and §3.1",
        "url": "https://www.jmlr.org/papers/volume7/zhao06a/zhao06a.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-sparse-q3",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>One hundred predictors come in $20$ groups of five. Correlation is $0.9$ within a group and zero between groups. One variable in each of three groups has coefficient $0.183$, noise variance is one, population $R^2$ is $9\\%$. For each sample size the lasso penalty is the one with the lowest average risk.</p><p>Predict, before you compute, for $n=250$, $1{,}000$, $4{,}000$ and $16{,}000$:</p><ol><li>the frequency with which a true variable is selected, and with which another member of its group is selected;</li><li>the overlap of the selected sets of two independent samples (intersection over union);</li><li>the average size of the selected set. Does it approach three?</li><li>Then explain what subsampling (stability selection) could and could not repair.</li></ol>",
      "whyItMatters": "A penalty tuned for prediction is the default in every package. Its selected set is often presented as a finding.",
      "hints": [
        "Prediction-optimal penalties shrink at the rate of the noise. What happens to noise variables whose correlation with the residual is also at the noise level?",
        "Is the irrepresentable condition satisfied here? Regress a group member on the true variable of its group.",
        "Think of the overlap as a ratio: which variables are in both sets for sure when $n$ is large?"
      ],
      "keyPoints": [
        "Simulated values ($300$ samples each): true variable $0.57$, $0.93$, $1.0$, $1.0$; other members of the group $0.22$, $0.27$, $0.27$, $0.28$. The true one is found, but its neighbours keep entering.",
        "Overlap $0.11$, $0.18$, $0.20$, $0.21$. It stops far below one.",
        "Size about $10$ at $n=250$ and $13$ to $14$ from $n=1{,}000$ on, against three true variables. $6$ to $9\\%$ of the variables of irrelevant groups are selected at every sample size. The condition holds here (the sum is $0.9$), so a larger penalty would select correctly for large $n$. The prediction-optimal penalty is too small for that.",
        "Subsampling measures the frequencies and sets a cut-off, which removes the unstable noise variables. It cannot decide between neighbours when $n$ is small: at $n=250$ the group is hit in $95\\%$ of the samples, the right member in $57\\%$. Report groups."
      ],
      "followUps": [
        "At $n=250$ which decision, if any, would change if you knew the right member of the group?",
        "Repeat with an elastic net. What happens to group coverage and to the size?"
      ],
      "source": {
        "label": "Meinshausen & Bühlmann (2010) — Stability Selection",
        "url": "https://arxiv.org/abs/0809.2932",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-sparse-q4",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Best subset selection attains the fast rate for every design. The lasso needs restricted eigenvalues. Solvers now handle best subset for moderate problems. Should a researcher who predicts monthly stock returns with $50$ characteristics replace the lasso by best subset selection?</p><p>Take a side. Your argument must use the bounds of this module, the signal-to-noise ratio of returns, and the correlation of characteristics.</p>",
      "whyItMatters": "The theory seems to favour the harder method. Whether it does at a predictive $R^2$ of one per cent is a different question.",
      "hints": [
        "Compare the exact risks of hard and soft thresholding for coefficients of half the threshold and of three times the threshold.",
        "What is the variance of the selected set when several supports fit almost equally well?",
        "Which statement in the upper bound for best subset is about a search and which about shrinkage?"
      ],
      "keyPoints": [
        "Both bounds are of order $\\sigma^2k\\log(p)/n$ for good designs. The advantage of subset selection in the theory is for ill-conditioned designs, and in the bias of strong coefficients.",
        "At low signal-to-noise most coefficients lie below the threshold. There the bias of the lasso is cheap, and the variance of a hard decision is expensive.",
        "Bertsimas, King &amp; Mazumder show that the computation is feasible and report gains in sparsity and prediction in their experiments. Hastie, Tibshirani &amp; Tibshirani extend the comparison: subset selection does better at high and the lasso at low signal-to-noise ratios, and the relaxed lasso does well overall.",
        "With correlated characteristics many subsets are nearly equal in fit. Then neither selection should be interpreted, and shrinkage of groups or components competes with both.",
        "A good answer ends with a test: same data, rolling evaluation, tuning inside the training window, turnover as a second criterion."
      ],
      "followUps": [
        "What would your answer be for intraday prediction with thousands of candidates and a million rows?",
        "How does the answer change if a regulator or a client requires a model with five variables?"
      ],
      "source": {
        "label": "Bertsimas, King & Mazumder (2016) — Best Subset Selection via a Modern Optimization Lens",
        "url": "https://arxiv.org/abs/1507.03133",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Yes: use best subset selection. It needs no condition on the design, characteristics are strongly correlated, and the solver is available. It leaves strong coefficients unshrunk and gives a truly small model. The lasso pays for collinearity through $1/\\kappa$ and keeps false variables for shrinkage reasons. Bertsimas, King &amp; Mazumder report better models in their experiments.",
          "refs": [
            {
              "label": "Bertsimas, King & Mazumder (2016)",
              "url": "https://arxiv.org/abs/1507.03133"
            }
          ]
        },
        {
          "position": "No: keep the lasso, or a relaxed version. Monthly returns have a very low signal-to-noise ratio. There shrinkage matters more than unbiased coefficients, and a hard search over supports adds variance. Hastie, Tibshirani &amp; Tibshirani find the lasso better in this regime, and the relaxed lasso good across regimes.",
          "refs": [
            {
              "label": "Hastie, Tibshirani & Tibshirani (2017)",
              "url": "https://arxiv.org/abs/1707.08692"
            }
          ]
        }
      ]
    },
    {
      "id": "hds-sparse-q5",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>A paper applies the lasso to $100$ characteristics, finds that $12$ are selected, and concludes: “The cross-section of expected returns is sparse.”</p><ol><li>Give two data-generating processes with dense $\\theta^*$ for which the lasso returns a small set.</li><li>Is sparsity invariant under a change of coordinates? What does this mean for characteristics against their principal components?</li><li>Compare the abstracts of Giannone, Lenza &amp; Primiceri, of Kozak, Nagel &amp; Santosh, and of Chinco, Clark-Joseph &amp; Ye. Do they contradict each other?</li><li>Design an analysis that could reject sparsity.</li></ol>",
      "whyItMatters": "Sparsity is an assumption of the method. Reading it off the output is circular.",
      "hints": [
        "The lasso always returns at most about $\\min(n,p)$ variables, and with a large penalty far fewer.",
        "Let $y$ depend on the average of $50$ correlated characteristics.",
        "An analysis can reject sparsity only if a dense model is allowed to win."
      ],
      "keyPoints": [
        "First: many coefficients below the penalty level; the lasso keeps those that noise lifts above it. Second: one dense factor, $\\theta^*$ proportional to its loadings; a dozen correlated proxies represent it nearly as well as all $100$.",
        "No. $\\theta$ sparse in characteristics is dense in components in general, and vice versa. The $\\ell_1$ norm, and with it every bound of the module, depends on the coordinates.",
        "Different objects: Giannone and co-authors place a prior on the share of included predictors and on shrinkage, and find that the posterior typically spreads over many models. Kozak and co-authors study the coefficients of a stochastic discount factor and find that few characteristics are not enough while few principal components do well. Chinco and co-authors forecast one-minute returns and find predictors that are short-lived and sparse. Horizon, coordinates and object differ, so there is no direct contradiction.",
        "Give dense and sparse models a fair contest: spike-and-slab with a free inclusion rate and a free slab variance, or lasso against ridge against components, all tuned in the same way and judged out of sample. Report the whole posterior or the loss curve against model size. Add a simulation with a known dense truth to show that the method would detect it."
      ],
      "followUps": [
        "If two characteristics-based models of size $12$ share only two variables and predict equally well, what exactly has been learned?",
        "Which of the bounds in this module needs no exact sparsity? Could it replace the claim?"
      ],
      "source": {
        "label": "Giannone, Lenza & Primiceri (2021) — Economic predictions with big data: the illusion of sparsity",
        "url": "https://econpapers.repec.org/paper/ecbecbwps/20212542.htm",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-sparse-q6",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>You run a pooled lasso of next-month returns of $N=500$ stocks over $T=250$ months on $p=50$ standardised characteristics. Rows are not independent: residuals of the same month share a component. Design the penalty.</p><ol><li>Write the condition that $\\tau$ must satisfy for the slow and the fast rate. Which quantity do you have to estimate?</li><li>Let the residual vector of one month have covariance $(1-\\rho)I+\\rho\\,bb^T$ with $\\|b\\|_2^2=N$, and let characteristic $j$ have cross-sectional correlation $c$ with $b$. Compute the variance of $X_{j,t}^T\\varepsilon_t$ and the inflation of the noise level against independent rows. Evaluate for $\\rho=0.2$, $c=0.3$.</li><li>Propose two ways to set $\\tau$ in practice, one analytic and one by resampling. What must be resampled?</li><li>What changes if the target is an overlapping 12-month return? If volatility differs across stocks?</li></ol>",
      "whyItMatters": "Almost every proof in this module is deterministic after one line: the penalty exceeds the maximum of the noise correlations. In a panel that line is the whole difficulty.",
      "hints": [
        "$\\frac1n\\|X^T\\varepsilon\\|_\\infty$ is a maximum over characteristics of an average over months.",
        "$\\operatorname{Var}(x^T\\varepsilon)=x^T\\Sigma_\\varepsilon x$.",
        "A multiplier bootstrap needs independent units. Which units are independent here?"
      ],
      "keyPoints": [
        "$\\tau\\ge\\frac1n\\|X^T\\varepsilon\\|_\\infty$ for the slow and twice this for the fast rate, with $n=NT$. One needs a high quantile of the maximum, not $\\sigma$ alone.",
        "$\\operatorname{Var}=N(1-\\rho)+\\rho(x^Tb)^2=N(1-\\rho)+\\rho N^2c^2$. With the numbers: $400+4500=4900$ against $500$. The standard deviation grows by $3.13$. For $\\delta=5\\%$ and unit variance, $\\tau$ for independent rows is $0.0110$; the correct level for a characteristic with this alignment is $0.0345$. With $c$ of order $N^{-1/2}$ nothing changes.",
        "Analytic: for each $j$ use the time series of monthly sums $X_{j,t}^T\\hat\\varepsilon_t$, take its standard error $\\hat s_j$, and penalise coefficient $j$ by $\\hat s_j\\sqrt{2\\log(2p/\\delta)}$ in the right units. Resampling: multiply whole months of residuals by independent signs or normals and take the $95\\%$ quantile of the maximum. Months, not rows, are the units. The bootstrap also uses the correlation of the characteristics, so the penalty is smaller.",
        "Overlap: consecutive monthly sums are correlated up to lag $11$; use blocks of at least $12$ months or Newey-West type errors. Different volatilities: weight rows by inverse volatility, otherwise a few volatile stocks set the maximum. Residuals must come from a first-stage fit; iterate once.",
        "Removing the common component (time-demeaned returns, factor-neutral returns) lowers $\\rho$ and is usually worth more than a better quantile."
      ],
      "followUps": [
        "Cross-validation with random folds of rows would choose a penalty that is too small. Explain with part 2.",
        "With $T=250$ independent months and heavy tails, is the normal quantile for the maximum over $50$ characteristics credible?"
      ],
      "source": {
        "label": "Original; uses RH Theorem 2.15",
        "url": "https://arxiv.org/abs/2310.19244",
        "relation": "original"
      }
    },
    {
      "id": "hds-sparse-q7",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>Three results on this site contain the same expression. An earlier module: the maximum of $N$ independent standard normal variables is about $\\sqrt{2\\log N}$. The false strategy theorem: the best of $N$ useless strategies has an expected Sharpe ratio of that size. This module: the minimax rate for one non-zero coefficient among $p$ is $\\frac{\\sigma^2}n\\log(ep)$.</p><ol><li>Derive the upper and the lower bound for $k=1$ from the results of this module and point to the place where the maximum of noise appears in each.</li><li>Which of the three statements is about a null hypothesis, which about an estimator, which about all estimators?</li><li>Correlated trials lower the expected maximum. Do they also lower the minimax risk?</li><li>What does the lower bound add to the message of the deflated Sharpe ratio?</li></ol>",
      "whyItMatters": "It shows that a hurdle that grows with the number of trials is not a convention. It is a limit for every procedure.",
      "hints": [
        "Upper bound: thresholding with $k=1$. Lower bound: which $p$ vectors, and at what distance?",
        "In the sparse packing for $k=1$ take the $p$ multiples of the unit vectors.",
        "For the last part ask what a better statistic could achieve."
      ],
      "keyPoints": [
        "Upper: threshold $\\sim\\sigma\\sqrt{2\\log(p)/n}$ because this is the size of the largest noise; the loss is a constant times $\\frac{\\sigma^2\\log p}n$. Lower: the vectors $a\\,e_j$ have mutual squared distance $2a^2$ and KL $\\frac{na^2}{\\sigma^2}$; Fano keeps the error away from zero as long as $\\frac{na^2}{\\sigma^2}\\le\\alpha\\log p$. In words: a true effect of size $a$ hides among the $p-1$ largest noise values.",
        "False strategy theorem: the null, for the maximum statistic. Thresholding: one estimator, worst case. Minimax: every estimator, worst case.",
        "The union bound becomes loose, and a hurdle from the true law of the maximum is lower. For the lower bound KL is $\\frac n2d^T\\Sigma^{-1}d$, with $d$ the difference of two hypotheses. Correlation $\\rho$ between trials means common noise that can be subtracted, so the hypotheses are easier to separate: for equal correlation the KL between $ae_i$ and $ae_j$ grows by the factor $\\frac1{1-\\rho}$. The logarithm remains.",
        "The deflated Sharpe ratio corrects one statistic. The lower bound says that no other statistic of the same data avoids the correction. Only fewer candidates, more data or outside information help."
      ],
      "followUps": [
        "With $p=1000$ signals and $10$ true ones, how does the price per true signal change?",
        "Is there a version of the false strategy theorem for estimation error instead of the Sharpe ratio?"
      ],
      "source": {
        "label": "Original; connects RH Corollary 4.15 with the module on backtest overfitting",
        "url": "https://arxiv.org/abs/2310.19244",
        "relation": "original"
      }
    },
    {
      "id": "hds-sparse-q8",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A report runs a lasso with cross-validation on $100$ predictors and $250$ observations, then fits least squares on the selected variables and prints the usual $t$-statistics. “All survivors have $|t|\\gt1.96$, which confirms the selection.”</p><ol><li>Predict what the procedure prints when no predictor has any effect.</li><li>Which step of the usual theory of $t$-statistics fails?</li><li>The report adds: “the lasso is consistent for variable selection, so inference after selection is valid asymptotically.” List the conditions behind this sentence and judge them.</li><li>Give two valid alternatives and their price.</li></ol>",
      "whyItMatters": "Post-selection $t$-statistics are among the most common errors in empirical work with many predictors, because the second step looks like textbook regression.",
      "hints": [
        "The selected variables are those with the largest correlation with $Y$ in the same sample.",
        "How large is the second-largest of $100$ absolute normal variables, typically?",
        "One alternative splits the data. Another adds a correction to the lasso estimate."
      ],
      "keyPoints": [
        "Pure noise, simulation with $400$ samples and five-fold cross-validation: at least one variable is selected in about $55\\%$ of the samples, and among the selected about nine in ten have $|t|\\gt1.96$. Even a plain choice of the five largest correlations gives a median $|t|$ of $2.2$ and an in-sample $R^2$ of $10\\%$.",
        "The $t$-distribution holds for a set of regressors fixed in advance. Given that a variable was selected, its noise is conditioned to be large.",
        "Irrepresentable condition, all coefficients well above the noise level, a penalty larger than the one from cross-validation, correct linear model. For returns the second fails first: coefficients below the detection level are the normal case, and then the selection step is random and the limit theory is not uniform.",
        "Sample splitting: select on one half, test on the other; costs half the data and depends on the split; in a time series the second half should be later. Debiased lasso: confidence intervals for a chosen coefficient under sparsity conditions; costs assumptions and wider intervals. If the goal is a forecast, skip the $t$-statistics and report out-of-sample loss."
      ],
      "followUps": [
        "The authors reply that all variables were pre-selected by economic theory. Which part of the critique remains?",
        "Would a hurdle of $|t|\\gt\\sqrt{2\\log100}=3.03$ repair the report?"
      ],
      "source": {
        "label": "Su, Bogdan & Candès (2015) — False Discoveries Occur Early on the Lasso Path",
        "url": "https://arxiv.org/abs/1511.01957",
        "relation": "motivated by"
      }
    }
  ],
  "problems": [
    {
      "id": "hds-sparse-x1",
      "title": "What a thresholding rule tells you about the model",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "RH Problem 2.3 (extended)",
        "url": "https://arxiv.org/abs/2310.19244",
        "relation": "adapted from"
      },
      "stem": "<p>Sequence model $y=\\theta^*+\\xi$ with $\\xi\\in\\mathrm{subG}_p(\\sigma^2/n)$, $k=\\|\\theta^*\\|_0$, $\\tau=\\sigma\\sqrt{2\\log(2p/\\delta)/n}$, and $\\hat\\theta$ the hard rule with threshold $2\\tau$. Work on the event $\\mathcal A=\\{\\max_j|\\xi_j|\\le\\tau\\}$, which has probability at least $1-\\delta$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Prove for <em>every</em> estimator with $|\\hat\\theta_j|\\gt2\\tau$ or $\\hat\\theta_j=0$, without using $\\mathcal A$: $\\|\\hat\\theta\\|_0\\le\\|\\theta^*\\|_0+\\frac{\\|\\hat\\theta-\\theta^*\\|_2^2}{4\\tau^2}$. Combine it with the bound $9k\\tau^2$.",
          "hints": [
            "Split the selected indices into true and false ones."
          ],
          "solution": "<p>Selected indices with $\\theta_j^*\\ne0$ number at most $k$. If $j$ is selected and $\\theta_j^*=0$, then $(\\hat\\theta_j-\\theta_j^*)^2=\\hat\\theta_j^2\\gt4\\tau^2$. So there are at most $\\|\\hat\\theta-\\theta^*\\|_2^2/(4\\tau^2)$ of them. On $\\mathcal A$ the loss is at most $9k\\tau^2$, hence $\\|\\hat\\theta\\|_0\\le k+\\frac94k=3.25\\,k$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Split into true and false selections"
            },
            {
              "pts": 1,
              "item": "Each false one costs more than 4τ²"
            },
            {
              "pts": 1,
              "item": "3.25 k"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "On $\\mathcal A$ much more is true. Show that every selected $j$ has $|\\theta_j^*|\\gt\\tau$ with the correct sign, that $\\|\\hat\\theta\\|_0\\le\\frac1{\\tau^2}\\sum_j\\min(\\theta_j^{*2},\\tau^2)$, and that the coefficients that are missed satisfy $|\\theta_j^*|\\le3\\tau$.",
          "hints": [
            "Compare $y_j$ and $\\theta_j^*$, which differ by at most $\\tau$."
          ],
          "solution": "<p>If $|y_j|\\gt2\\tau$, then $|\\theta_j^*|\\ge|y_j|-\\tau\\gt\\tau$. Since $|y_j-\\theta_j^*|\\le\\tau\\lt|y_j|$, both have the same sign. So each selected $j$ contributes exactly $\\tau^2$ to $\\sum_j\\min(\\theta_j^{*2},\\tau^2)$, which gives the count. If $j$ is not selected, $|\\theta_j^*|\\le|y_j|+\\tau\\le3\\tau$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Size and sign of selected coefficients"
            },
            {
              "pts": 1,
              "item": "Count by the middle sum"
            },
            {
              "pts": 1,
              "item": "Missed ones are at most 3τ"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Hand calculation: $p=8$, $\\sigma=1$, $n=400$, $\\delta=0.05$ ($\\log320=5.77$) and $$y=(0.52,\\,-0.36,\\,0.30,\\,0.09,\\,-0.05,\\,0.02,\\,0.18,\\,-0.04).$$ Compute $\\tau$, the hard estimate, the soft estimate with threshold $\\tau$, and simultaneous $95\\%$ intervals for the eight coefficients. Which coefficients are certainly non-zero?",
          "hints": [
            "$\\tau=\\frac1{20}\\sqrt{2\\cdot5.77}$."
          ],
          "solution": "<p>$\\tau=0.05\\cdot3.397=0.170$ and $2\\tau=0.340$. Hard: $(0.52,-0.36,0,0,0,0,0,0)$. Soft: $(0.35,-0.19,0.13,0,0,0,0.01,0)$. The intervals are $y_j\\pm0.170$: $[0.35,0.69]$, $[-0.53,-0.19]$, $[0.13,0.47]$, $[-0.08,0.26]$, $[-0.22,0.12]$, $[-0.15,0.19]$, $[0.01,0.35]$, $[-0.21,0.13]$.</p><p>Coefficients $1,2,3,7$ are non-zero with simultaneous confidence $95\\%$, because $|y_j|\\gt\\tau$. The hard rule at $2\\tau$ keeps two of them only.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "τ = 0.170"
            },
            {
              "pts": 1,
              "item": "Hard and soft estimates"
            },
            {
              "pts": 1,
              "item": "Intervals and the four certain coefficients"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "The rule at $2\\tau$ drops coefficients that are certainly non-zero. Is that a mistake?",
          "hints": [
            "Compare the possible losses of keeping and of dropping when $\\tau\\lt|y_j|\\le2\\tau$."
          ],
          "solution": "<p>Not for squared error loss. Being non-zero is not the criterion; what counts is whether noise is smaller than the coefficient. For $\\tau\\lt|y_j|\\le2\\tau$ the worst case of keeping is $\\tau^2$ and of dropping $9\\tau^2$, so the threshold $\\tau$ is better in the worst case for these coordinates. The threshold $2\\tau$ is a choice that makes the proof simple and the selected set safe: it contains only coefficients above $\\tau$. If the goal is a list of non-zero effects, use $\\tau$; the simultaneous intervals justify it.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Different goals: loss against detection"
            },
            {
              "pts": 1,
              "item": "Worst-case comparison or an equivalent argument"
            }
          ]
        }
      ],
      "takeaway": "One event for the maximum noise gives estimates, a bound on the model size and simultaneous intervals at the same time."
    },
    {
      "id": "hds-sparse-x2",
      "title": "Approximately sparse vectors",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "RH Problem 2.5 (part d with explicit constants)",
        "url": "https://arxiv.org/abs/2310.19244",
        "relation": "adapted from"
      },
      "stem": "<p>Exact zeros are an idealisation. Let $|\\theta^*|_{(1)}\\ge|\\theta^*|_{(2)}\\ge\\dots$ be the sorted absolute coefficients and suppose $|\\theta^*|_{(j)}\\le R\\,j^{-1/q}$ for some $q\\in(0,2)$ and $R\\gt0$ (a weak $\\ell_q$ ball). A small $q$ means fast decay.</p>",
      "parts": [
        {
          "label": "a",
          "points": 2,
          "prompt": "Show that $\\|\\theta\\|_q^q=\\sum_j|\\theta_j|^q\\le R^q$ implies the condition. For $p$ large, give a vector that satisfies the condition while $\\sum_j|\\theta_j|^q$ exceeds $R^q$ by an arbitrary factor.",
          "hints": [
            "How many entries can be at least as large as the $j$-th one?"
          ],
          "solution": "<p>$j\\,|\\theta|_{(j)}^q\\le\\sum_{i\\le j}|\\theta|_{(i)}^q\\le R^q$, so $|\\theta|_{(j)}\\le Rj^{-1/q}$. The vector $\\theta_j=Rj^{-1/q}$ satisfies the condition with equality, and $\\sum_{j\\le p}|\\theta_j|^q=R^q\\sum_{j\\le p}\\frac1j$ grows like $R^q\\log p$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Implication"
            },
            {
              "pts": 1,
              "item": "Harmonic example"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Prove for every $\\tau\\gt0$ and every $p$: $\\displaystyle\\sum_{j=1}^p\\min(\\theta_j^{*2},\\tau^2)\\le\\frac2{2-q}\\,R^q\\tau^{2-q}$.",
          "hints": [
            "Bound the sum of a decreasing function by an integral from $0$.",
            "The two regimes meet at $x_0=(R/\\tau)^q$."
          ],
          "solution": "<p>The function $f(x)=\\min(R^2x^{-2/q},\\tau^2)$ is non-increasing on $(0,\\infty)$, so $\\sum_{j\\ge1}f(j)\\le\\int_0^\\infty f(x)\\,dx$. The two terms are equal at $x_0=(R/\\tau)^q$. Hence</p>$$\\int_0^\\infty f=\\tau^2x_0+R^2\\int_{x_0}^\\infty x^{-2/q}dx=\\tau^2x_0+\\frac{R^2x_0^{1-2/q}}{2/q-1}.$$<p>Here $\\tau^2x_0=R^q\\tau^{2-q}$ and $R^2x_0^{1-2/q}=R^2\\big(\\tfrac R\\tau\\big)^{q-2}=R^q\\tau^{2-q}$. The sum is $R^q\\tau^{2-q}\\big(1+\\frac q{2-q}\\big)=\\frac2{2-q}R^q\\tau^{2-q}$. The integral converges because $q\\lt2$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Sum bounded by integral"
            },
            {
              "pts": 1,
              "item": "Crossover point"
            },
            {
              "pts": 2,
              "item": "Both pieces and the constant"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Deduce the loss of the hard rule for $q=1$, and express the rate in $n$ and $p$. Interpret $x_0$.",
          "hints": [
            "Loss at most $9\\sum_j\\min(\\theta_j^{*2},\\tau^2)$."
          ],
          "solution": "<p>For $q=1$: loss at most $18R\\tau=18R\\sigma\\sqrt{2\\log(2p/\\delta)/n}$. In general the order is $R^q\\big(\\frac{\\sigma^2\\log p}n\\big)^{1-q/2}$, between the fast rate ($q\\to0$) and no convergence ($q\\to2$). $x_0=(R/\\tau)^q$ is the effective number of non-zero coefficients: those above $\\tau$. With it the bound reads: constant times $x_0\\tau^2$, as if $\\theta^*$ were $x_0$-sparse. As $n$ grows, $\\tau$ falls and the effective model grows.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Rate for q = 1 and in general"
            },
            {
              "pts": 1,
              "item": "Effective sparsity"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Numbers: $q=1$, $R=0.5$, $\\sigma=1$, $n=2520$, $p=1000$, $\\delta=0.05$, so $\\tau=0.0917$. The extreme vector is $\\theta_j=0.5/j$. Compare the bound of (c) with predicting zero and with least squares. What do you conclude about the bound and about the method?",
          "hints": [
            "$\\sum_jj^{-2}=\\pi^2/6$ approximately."
          ],
          "solution": "<p>Bound: $18\\cdot0.5\\cdot0.0917=0.83$. Predicting zero: $\\|\\theta\\|_2^2\\approx0.25\\cdot1.645=0.41$. Least squares: $\\frac pn=0.40$. So the bound is worse than doing nothing. That is due to the factor $9$: the sum $\\sum\\min(\\theta_j^2,\\tau^2)$ itself is at most $2R\\tau=0.092$, far below both alternatives. The bound shows the rate, and at this sample size it is no basis for a choice between methods. Compute the risk exactly or simulate.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Three numbers"
            },
            {
              "pts": 1,
              "item": "The constant, not the method, is to blame"
            }
          ]
        }
      ],
      "takeaway": "Sparsity bounds only need the sum of min(θ², τ²) to be small. For decaying coefficients the effective sparsity is the number of coefficients above the noise level."
    },
    {
      "id": "hds-sparse-x3",
      "title": "How long and how large is the lasso solution?",
      "points": 12,
      "difficulty": 3,
      "source": {
        "label": "RH Problem 2.8 (part a); parts b–d are extensions",
        "url": "https://arxiv.org/abs/2310.19244",
        "relation": "adapted from"
      },
      "stem": "<p>$Y=X\\theta^*+\\varepsilon$, objective $\\frac1n\\|Y-X\\theta\\|_2^2+2\\tau\\|\\theta\\|_1$. Work on the event $\\frac1n\\|X^T\\varepsilon\\|_\\infty\\le\\frac\\tau2$. Let $\\hat S$ be the support of $\\hat\\theta$, $\\hat s=|\\hat S|$, and let $\\hat\\varphi$ be the largest eigenvalue of $\\frac1nX_{\\hat S}^TX_{\\hat S}$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Show $\\|\\hat\\theta\\|_1\\le3\\|\\theta^*\\|_1$ without any condition on the design. Which penalty guarantees the event with probability $1-\\frac1{2p}$ if $\\varepsilon\\in\\mathrm{subG}_n(\\sigma^2)$ and $\\|X_j\\|_2\\le\\sqrt n$?",
          "hints": [
            "Basic inequality; drop the loss."
          ],
          "solution": "<p>The basic inequality, a non-negative left side and Hölder give $0\\le\\tau\\|\\hat\\theta-\\theta^*\\|_1+2\\tau(\\|\\theta^*\\|_1-\\|\\hat\\theta\\|_1)\\le\\tau(3\\|\\theta^*\\|_1-\\|\\hat\\theta\\|_1)$. Divide by $\\tau$.</p><p>The noise lemma with $\\delta=\\frac1{2p}$ gives $\\frac1n\\|X^T\\varepsilon\\|_\\infty\\le\\sigma\\sqrt{2\\log(4p^2)/n}=2\\sigma\\sqrt{\\log(2p)/n}$. So $\\tau=4\\sigma\\sqrt{\\log(2p)/n}$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "The inequality"
            },
            {
              "pts": 1,
              "item": "τ = 4σ√(log(2p)/n)"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Show that $|\\frac1nX_j^TX\\Delta|\\ge\\frac\\tau2$ for every $j\\in\\hat S$. Deduce $\\hat s\\le\\frac{4\\hat\\varphi}{\\tau^2}\\cdot\\frac1n\\|X\\Delta\\|_2^2$.",
          "hints": [
            "KKT: $\\frac1nX_j^T(\\varepsilon-X\\Delta)=\\pm\\tau$.",
            "$\\|A^Tv\\|_2^2\\le\\lambda_{\\max}(A^TA)\\|v\\|_2^2$."
          ],
          "solution": "<p>For $j\\in\\hat S$ the KKT conditions give $\\frac1nX_j^T\\varepsilon-\\frac1nX_j^TX\\Delta=\\tau\\operatorname{sign}(\\hat\\theta_j)$. The first term is at most $\\frac\\tau2$ in absolute value, so the second is at least $\\frac\\tau2$. Square and add over $\\hat S$:</p>$$\\hat s\\,\\frac{\\tau^2}4\\le\\frac1{n^2}\\|X_{\\hat S}^TX\\Delta\\|_2^2\\le\\frac{\\hat\\varphi}n\\|X\\Delta\\|_2^2.$$<p>For the last step, $\\|X_{\\hat S}^Tv\\|_2^2\\le\\lambda_{\\max}(X_{\\hat S}^TX_{\\hat S})\\|v\\|_2^2=n\\hat\\varphi\\|v\\|_2^2$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "KKT step"
            },
            {
              "pts": 2,
              "item": "Sum and eigenvalue bound"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Assume $\\mathrm{RE}(k,\\kappa)$ as well and insert the fast rate. What do you get for a design with $\\hat\\varphi=\\kappa=1$?",
          "hints": [
            "Loss at most $9k\\tau^2/\\kappa$."
          ],
          "solution": "<p>$\\hat s\\le\\frac{36\\,\\hat\\varphi}\\kappa\\,k$. For orthogonal columns this is $36k$: the lasso selects at most a multiple of the true number of variables, for every $p$. The truth is much better: for orthogonal columns on this event $\\hat s\\le k$, since a false variable has $|y_j|\\le\\frac\\tau2\\lt\\tau$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "36 φ̂k/κ"
            },
            {
              "pts": 1,
              "item": "Comment on looseness or the orthogonal case"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Let all pairs have correlation $\\rho\\gt0$: $\\frac{X^TX}n=(1-\\rho)I+\\rho\\mathbf 1\\mathbf 1^T$. Compute $\\hat\\varphi$ as a function of $\\hat s$, insert it in (c), and find when the bound still limits $\\hat s$. What does this say about signals with a common factor?",
          "hints": [
            "The largest eigenvalue belongs to the constant vector.",
            "The bound becomes $\\hat s\\le A+B\\hat s$."
          ],
          "solution": "<p>$\\hat\\varphi=1-\\rho+\\rho\\hat s$ and $\\kappa\\ge1-\\rho$. So $\\hat s\\le36k\\big(1+\\frac\\rho{1-\\rho}\\hat s\\big)$. If $36k\\frac\\rho{1-\\rho}\\lt1$, then $\\hat s\\le\\frac{36k}{1-36k\\rho/(1-\\rho)}$. Otherwise the inequality says nothing. For $k=5$ this requires $\\rho\\lt\\frac1{181}=0.0055$.</p><p>The prediction bound is not affected in the same way, since $\\kappa\\ge1-\\rho$. With a common factor the theory guarantees a good forecast but gives no control of the size of the model. Removing the factor restores $\\hat\\varphi\\approx1$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "φ̂ = 1 − ρ + ρŝ"
            },
            {
              "pts": 1,
              "item": "Condition on ρ"
            },
            {
              "pts": 1,
              "item": "Interpretation"
            }
          ]
        }
      ],
      "takeaway": "The basic inequality limits the length of the lasso solution for every design. Its size is limited only if the selected columns have no large common component."
    },
    {
      "id": "hds-sparse-x4",
      "title": "A lasso path by hand",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "Zhao & Yu (2006), §3.1 (three-variable design, equal weights and the full path)",
        "url": "https://www.jmlr.org/papers/volume7/zhao06a/zhao06a.pdf",
        "relation": "adapted from"
      },
      "stem": "<p>Noise-free population problem: minimise $(\\theta-\\theta^*)^TG(\\theta-\\theta^*)+2\\tau\\|\\theta\\|_1$ with $\\theta^*=(1,1,0)$ and</p>$$G=\\begin{pmatrix}1&0&w\\\\0&1&w\\\\w&w&1\\end{pmatrix},\\qquad0\\lt w\\lt\\tfrac1{\\sqrt2}.$$<p>Variable 3 is a composite of the two true signals with correlation $w$ to each.</p>",
      "parts": [
        {
          "label": "a",
          "points": 2,
          "prompt": "Write the optimality conditions in terms of $G\\Delta$, $\\Delta=\\theta-\\theta^*$. Compute the irrepresentable sum. For which $w$ is $(1-\\tau,1-\\tau,0)$ the solution for small $\\tau$?",
          "hints": [
            "The gradient of the smooth part is $2G\\Delta$."
          ],
          "solution": "<p>$(G\\Delta)_j=-\\tau\\operatorname{sign}\\theta_j$ if $\\theta_j\\ne0$, and $|(G\\Delta)_j|\\le\\tau$ otherwise. The regression of $x_3$ on $(x_1,x_2)$ has coefficients $(w,w)$, so the sum is $2w$. For $\\Delta=(-\\tau,-\\tau,0)$: $G\\Delta=(-\\tau,-\\tau,-2w\\tau)$, which satisfies the conditions for $\\tau\\lt1$ if and only if $2w\\le1$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Conditions"
            },
            {
              "pts": 1,
              "item": "2w ≤ 1"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Let $w\\gt\\frac12$. Find the solution for small $\\tau$ and evaluate it for $w=0.6$, $\\tau=0.1$.",
          "hints": [
            "Assume all three are positive and solve $G\\Delta=-\\tau\\mathbf 1$ with $\\Delta=(a,a,c)$."
          ],
          "solution": "<p>$a+wc=-\\tau$ and $2wa+c=-\\tau$. Insert $a=-\\tau-wc$: $c(1-2w^2)=\\tau(2w-1)$, so</p>$$\\hat\\theta_3=\\frac{\\tau(2w-1)}{1-2w^2},\\qquad\\hat\\theta_1=\\hat\\theta_2=1-\\tau-w\\hat\\theta_3.$$<p>For $w=0.6$, $\\tau=0.1$: $\\hat\\theta_3=\\frac{0.02}{0.28}=0.0714$ and $\\hat\\theta_1=\\hat\\theta_2=0.857$. The signs are all positive, as assumed. $\\hat\\theta_3\\gt0$ for every small $\\tau$: the false variable leaves only in the limit $\\tau=0$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Formula"
            },
            {
              "pts": 1,
              "item": "Numbers"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "For $w=0.6$ describe the whole path: which variable enters first and at which $\\tau$, and when do the others enter?",
          "hints": [
            "At $\\theta=0$ the correlations are $G\\theta^*$.",
            "With variable 3 alone, $\\theta_3=2w-\\tau$. When does the condition for variable 1 become tight?"
          ],
          "solution": "<p>$G\\theta^*=(1,1,2w)=(1,1,1.2)$. For $\\tau\\ge1.2$ the solution is zero, and variable $3$ enters first, at $\\tau=1.2$. While it is alone, $\\theta_3=1.2-\\tau$. The residual correlation of variable $1$ is $1-w\\theta_3=1-0.6(1.2-\\tau)=0.28+0.6\\tau$. It reaches $\\tau$ at $\\tau=0.7$. Below $0.7$ the formula of (b) applies; at $\\tau=0.7$ it gives $\\theta_1=0$ and $\\theta_3=0.5$, which joins the two pieces.</p><p>So the false variable is in the model for all $\\tau\\in(0,1.2)$, and it is the first and for a long time the only one. When $\\tau$ falls further, its coefficient decreases while the true ones grow.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Order of entry and τ = 1.2"
            },
            {
              "pts": 1,
              "item": "Second entry at τ = 0.7"
            },
            {
              "pts": 1,
              "item": "Consistent picture of the path"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Give two modifications that remove the composite for small $\\tau$: one through the penalty weights, one through the coordinates. State the condition for the first.",
          "hints": [
            "Let the penalty on $|\\theta_3|$ be $v\\tau$."
          ],
          "solution": "<p>Weights: with penalty $v\\tau$ on variable $3$, the condition for $(1-\\tau,1-\\tau,0)$ becomes $2w\\tau\\le v\\tau$, that is $v\\ge2w=1.2$. Penalise composites by the sum of the weights of their parts. An adaptive lasso gets such weights from a first estimate, $v=1/|\\tilde\\theta_3|$, which is large if the first estimate is consistent.</p><p>Coordinates: replace $x_3$ by its residual $x_3-w(x_1+x_2)$. It is uncorrelated with the true signals, the sum becomes $0$, and it is never selected without noise.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Weight at least 2w"
            },
            {
              "pts": 1,
              "item": "Residualised composite"
            }
          ]
        }
      ],
      "takeaway": "A composite saves ℓ₁ norm. If the sum of its regression weights on its parts exceeds one, the lasso buys the composite first and never sells it completely."
    },
    {
      "id": "hds-sparse-x5",
      "title": "Sharper tools for two hypotheses, and the length of a track record",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "RH Problem 4.2; Lemma 4.8 with the sharp constant",
        "url": "https://arxiv.org/abs/2310.19244",
        "relation": "adapted from"
      },
      "stem": "<p>$P,Q$ have densities $p,q$, $\\mathrm{KL}=\\mathrm{KL}(P,Q)$ is finite, and $e^*$ is the smallest possible maximum error of a test between $P$ and $Q$. The lesson gives $e^*\\ge\\frac12(1-\\mathrm{TV})$ and $\\mathrm{TV}\\le\\sqrt{\\mathrm{KL}}$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Prove $\\mathrm{TV}\\le\\sqrt{\\mathrm{KL}/2}$. You may use the data processing inequality $\\mathrm{kl}(P(A),Q(A))\\le\\mathrm{KL}(P,Q)$ with $\\mathrm{kl}(a,b)=a\\log\\frac ab+(1-a)\\log\\frac{1-a}{1-b}$.",
          "hints": [
            "Which event $A$ has $P(A)-Q(A)=\\mathrm{TV}$?",
            "Show $\\mathrm{kl}(a,b)\\ge2(a-b)^2$ by differentiating in $b$."
          ],
          "solution": "<p>Take $A=\\{p\\gt q\\}$, so $P(A)-Q(A)=\\mathrm{TV}$. It remains to show $\\mathrm{kl}(a,b)\\ge2(a-b)^2$. Fix $a$ and let $h(b)=\\mathrm{kl}(a,b)-2(a-b)^2$. Then $h(a)=0$ and</p>$$h'(b)=-\\frac ab+\\frac{1-a}{1-b}+4(a-b)=(b-a)\\Big[\\frac1{b(1-b)}-4\\Big].$$<p>The bracket is not negative because $b(1-b)\\le\\frac14$. So $h$ decreases for $b\\lt a$, increases for $b\\gt a$, and $h\\ge0$. Hence $2\\,\\mathrm{TV}^2\\le\\mathrm{KL}$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Event {p > q}"
            },
            {
              "pts": 2,
              "item": "Derivative and its sign"
            },
            {
              "pts": 1,
              "item": "Conclusion"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Prove $1-\\mathrm{TV}\\ge\\frac12e^{-\\mathrm{KL}}$, so that $e^*\\ge\\frac14e^{-\\mathrm{KL}}$.",
          "hints": [
            "Affinity: $\\int\\sqrt{pq}\\ge e^{-\\mathrm{KL}/2}$ by Jensen.",
            "$\\big(\\int\\sqrt{pq}\\big)^2\\le\\int\\max(p,q)\\int\\min(p,q)$."
          ],
          "solution": "<p>Jensen for the concave logarithm: $\\log\\int\\sqrt{pq}=\\log\\mathbb E_P\\sqrt{q/p}\\ge\\mathbb E_P\\log\\sqrt{q/p}=-\\frac12\\mathrm{KL}$. By Cauchy-Schwarz and $\\int\\max(p,q)\\le2$,</p>$$e^{-\\mathrm{KL}}\\le\\Big(\\int\\sqrt{pq}\\Big)^2\\le2\\int\\min(p,q)=2(1-\\mathrm{TV}).$$<p>Then $e^*\\ge\\frac12(1-\\mathrm{TV})\\ge\\frac14e^{-\\mathrm{KL}}$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Affinity bound"
            },
            {
              "pts": 2,
              "item": "Cauchy-Schwarz and conclusion"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "A manager has annual Sharpe ratio $0$ or $s=0.5$. Returns are independent normal with known volatility, $Y$ years are observed. How many years are necessary for $e^*\\le5\\%$ according to (a), to (b), and exactly ($z_{0.95}=1.645$)?",
          "hints": [
            "$\\mathrm{KL}=\\frac{s^2Y}2$, and exactly $e^*=\\Phi(-\\frac{s\\sqrt Y}2)$."
          ],
          "solution": "<p>(a): $\\frac12(1-\\sqrt{\\mathrm{KL}/2})\\le0.05$ needs $\\mathrm{KL}\\ge2\\cdot0.81=1.62$, so $Y\\ge\\frac{2\\cdot1.62}{0.25}=13.0$. (b): $\\frac14e^{-\\mathrm{KL}}\\le0.05$ needs $\\mathrm{KL}\\ge\\log5=1.609$, so $Y\\ge12.9$. Exact: $\\frac{s\\sqrt Y}2=1.645$, $Y=\\big(\\frac{3.29}{0.5}\\big)^2=43.3$. The bounds are correct and too small by a factor of more than three. (The simple form $\\mathrm{TV}\\le\\sqrt{\\mathrm{KL}}$ gives $6.5$ years.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Pinsker: 13.0"
            },
            {
              "pts": 1,
              "item": "Exponential bound: 12.9"
            },
            {
              "pts": 1,
              "item": "Exact: 43.3"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Which of the two bounds would you use to show that error probabilities cannot fall faster than exponentially in $Y$? Which one to prove a minimax rate? Why?",
          "hints": [
            "Evaluate both for $\\mathrm{KL}=3$."
          ],
          "solution": "<p>The exponential bound (b) is positive for every $\\mathrm{KL}$, so $e^*\\ge\\frac14e^{-s^2Y/2}$ for all $Y$. Pinsker's bound is empty for $\\mathrm{KL}\\ge2$. (The exact exponent is $\\frac{s^2Y}8$, so (b) has the right form and not the right constant.) For a minimax rate one chooses hypotheses with $\\mathrm{KL}$ of order one, and any bound that is positive there does the job; Pinsker is simple and extends to small $\\mathrm{KL}$, where it shows that the error is close to $\\frac12$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Large KL: the exponential bound"
            },
            {
              "pts": 1,
              "item": "KL of order one: either; small KL: Pinsker"
            }
          ]
        }
      ],
      "takeaway": "Two cheap inequalities cover the two regimes: Pinsker for KL below one, the exponential bound for large KL. For Gaussians the exact answer is available and much larger."
    },
    {
      "id": "hds-sparse-x6",
      "title": "The lower bound for ℓ₁ balls",
      "points": 12,
      "difficulty": 3,
      "source": {
        "label": "RH Corollary 4.16 (own derivation, corrected rate)",
        "url": "https://arxiv.org/abs/2310.19244",
        "relation": "adapted from"
      },
      "stem": "<p>Sequence model $Y\\sim N(\\theta,\\frac{\\sigma^2}nI_p)$ with $p\\ge64$ and $\\|\\theta\\|_1\\le R$. An earlier lesson shows that least squares under the constraint has loss of order $\\sigma R\\sqrt{\\log(p)/n}$. You will show that this cannot be improved. Use: for $1\\le k\\le\\frac p8$ there are $M\\ge4$ binary vectors with exactly $k$ ones, mutual Hamming distance at least $\\frac k2$, and $\\log M\\ge\\frac k8\\log(1+\\frac p{2k})$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 2,
          "prompt": "RH (version 1 on arXiv, Corollary 4.16) print the rate as $\\min(R^2,R\\sigma\\frac{\\log p}n)$, although the derivation before the corollary has a square root. Show by a scaling argument, without any proof of a bound, that the printed form cannot be right.",
          "hints": [
            "In which combination can $\\sigma$ and $n$ enter the model?"
          ],
          "solution": "<p>The law of $Y$ depends on $(\\sigma,n)$ only through $\\frac{\\sigma^2}n$, so any minimax risk is a function of $\\frac{\\sigma^2}n$, $R$ and $p$. $\\frac{R\\sigma\\log p}n$ is not: $(\\sigma^2,n)=(1,1)$ and $(100,100)$ define the same model, but the formula gives $R\\log p$ and $\\frac{R\\log p}{10}$. Dimensions agree: $Y$ and $R$ have the same unit as $\\frac\\sigma{\\sqrt n}$, so a squared error must be of the form $R\\frac\\sigma{\\sqrt n}f(p)$ if it is linear in $R$. With $\\sqrt{\\log(p)/n}$ the formula passes the test.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Only σ²/n enters"
            },
            {
              "pts": 1,
              "item": "Contradiction shown"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Take $\\theta_j=\\frac Rk\\omega_j$. Bound the mutual distances from both sides and find the condition on $k$ under which the packing theorem applies with $\\alpha=\\frac14$. Which $\\phi$ do you get?",
          "hints": [
            "$\\|\\theta_i-\\theta_j\\|_2^2=\\frac{R^2}{k^2}\\rho(\\omega_i,\\omega_j)$, with $\\rho$ between $\\frac k2$ and $2k$.",
            "Upper condition: at most $\\frac{2\\alpha\\sigma^2}n\\log M$."
          ],
          "solution": "<p>$\\|\\theta_j\\|_1=R$. The distances satisfy $\\frac{R^2}{2k}\\le\\|\\theta_i-\\theta_j\\|_2^2\\le\\frac{2R^2}k$. The first gives $4\\phi=\\frac{R^2}{2k}$, $\\phi=\\frac{R^2}{8k}$. The second must be at most $\\frac{\\sigma^2}{2n}\\log M$, for which $\\frac{2R^2}k\\le\\frac{\\sigma^2k}{16n}\\log(1+\\frac p{2k})$ suffices, that is</p>$$k^2\\log\\Big(1+\\frac p{2k}\\Big)\\ge\\frac{32R^2n}{\\sigma^2}.$$",
          "rubric": [
            {
              "pts": 1,
              "item": "Distances"
            },
            {
              "pts": 1,
              "item": "φ = R²/(8k)"
            },
            {
              "pts": 1,
              "item": "Condition on k"
            }
          ]
        },
        {
          "label": "c",
          "points": 5,
          "prompt": "Show $\\log(1+\\frac p{2k})\\ge\\frac13\\log p$ for $k\\le\\sqrt p$. Let $K=\\frac R\\sigma\\sqrt{\\frac{96\\,n}{\\log p}}$ and $k=\\lceil K\\rceil$, and assume $k\\le\\sqrt p$. Prove that with probability at least $\\frac14$, for the worst $\\theta$ in the ball, every estimator has $$\\|\\hat\\theta-\\theta\\|_2^2\\ge\\min\\Big(\\frac{R^2}8,\\ \\frac{R\\sigma}{157}\\sqrt{\\frac{\\log p}n}\\Big).$$",
          "hints": [
            "$\\log(1+\\frac{\\sqrt p}2)\\ge\\log\\frac{\\sqrt p}2$; use $p\\ge64$.",
            "$\\lceil K\\rceil\\le2K$ if $K\\ge1$, and $k=1$ if $K\\le1$."
          ],
          "solution": "<p>For $k\\le\\sqrt p$: $\\log(1+\\frac p{2k})\\ge\\log\\frac{\\sqrt p}2=\\frac12\\log p-\\log2\\ge\\frac13\\log p$, because $\\frac16\\log p\\ge\\frac16\\log64=\\log2$. Also $k\\le\\sqrt p\\le\\frac p8$ for $p\\ge64$, so the packing exists.</p><p>Then $k^2\\log(1+\\frac p{2k})\\ge K^2\\frac{\\log p}3=\\frac{32R^2n}{\\sigma^2}$, and the condition of (b) holds. The packing theorem gives an error of at least $\\phi=\\frac{R^2}{8k}$ with probability at least $\\frac12-\\frac14$.</p><p>If $K\\le1$, then $k=1$ and $\\phi=\\frac{R^2}8$. If $K\\gt1$, then $k\\le2K$ and $\\phi\\ge\\frac{R^2}{16K}=\\frac{R\\sigma}{16\\sqrt{96}}\\sqrt{\\frac{\\log p}n}$, with $16\\sqrt{96}=156.8$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Logarithm bound"
            },
            {
              "pts": 2,
              "item": "Condition of (b) verified, theorem applied"
            },
            {
              "pts": 2,
              "item": "Two cases and the constant"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "What do the hardest vectors look like for large $K$? Relate the size of their entries to the noise level, and explain why the lasso's slow rate for general designs is also the best rate for orthogonal ones when only $\\|\\theta\\|_1$ is bounded.",
          "hints": [
            "Entry size $\\frac Rk$."
          ],
          "solution": "<p>They have about $K$ entries of size $\\frac RK=\\sigma\\sqrt{\\frac{\\log p}{96n}}$: a fixed fraction of $\\sigma\\sqrt{\\log(p)/n}$, just below what can be detected. The whole $\\ell_1$ budget is spent on coefficients that hide in the noise, and each costs its own square. The number of such coefficients is allowed to grow with $n$. So a class with bounded $\\ell_1$ norm contains vectors with ever more small entries, and even an orthogonal design cannot give a rate faster than $\\sqrt{\\log(p)/n}$ uniformly over it. The fast rate needs a fixed $k$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Entries just below the detection level"
            },
            {
              "pts": 1,
              "item": "Why no fast rate over the ball"
            }
          ]
        }
      ],
      "takeaway": "Over an ℓ₁ ball the rate √(log p / n) is optimal. The worst case spreads the budget over coefficients just below the noise maximum. A scaling check finds a wrong rate in one line."
    },
    {
      "id": "hds-sparse-x7",
      "title": "BIC with log n or with log p",
      "points": 9,
      "difficulty": 1,
      "source": {
        "label": "RH §2.4, Definition 2.12 and Theorem 2.14 (penalty size)",
        "url": "https://arxiv.org/abs/2310.19244",
        "relation": "motivated by"
      },
      "stem": "<p>Sequence model with independent normal noise and known $\\sigma$: $t_j=\\frac{\\sqrt n\\,y_j}\\sigma\\sim N(\\mu_j,1)$, $j=1,\\dots,p$. A criterion of the form $\\frac{\\mathrm{RSS}}{\\sigma^2}+\\lambda\\|\\theta\\|_0$ keeps variable $j$ if and only if $t_j^2\\gt\\lambda$. AIC has $\\lambda=2$, BIC has $\\lambda=\\log n$, the risk inflation choice is $\\lambda=2\\log p$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 2,
          "prompt": "All $\\mu_j=0$. Give the expected number $F$ of selected variables, and evaluate it for the three criteria with $n=250$, $p=1000$. ($2\\bar\\Phi(1.414)=0.1573$, $2\\bar\\Phi(2.350)=0.01878$, $2\\bar\\Phi(3.717)=0.000202$.)",
          "hints": [
            "Linearity of expectation."
          ],
          "solution": "<p>$F=2p\\,\\bar\\Phi(\\sqrt\\lambda)$. AIC: $157$. BIC with $\\sqrt{\\log250}=2.350$: $18.8$. $2\\log p$ with $\\sqrt{2\\log1000}=3.717$: $0.20$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Formula"
            },
            {
              "pts": 1,
              "item": "157, 18.8, 0.20"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Use $\\bar\\Phi(t)\\le\\frac{e^{-t^2/2}}{t\\sqrt{2\\pi}}$ to show that BIC satisfies $F\\le\\frac{2p}{\\sqrt{2\\pi n\\log n}}$ and that the choice $2\\log p$ satisfies $F\\le\\frac1{\\sqrt{\\pi\\log p}}$. For which growth of $p$ with $n$ does BIC avoid false selections?",
          "hints": [
            "$e^{-\\lambda/2}$ is $n^{-1/2}$ for BIC and $p^{-1}$ for the other."
          ],
          "solution": "<p>BIC: $e^{-\\log(n)/2}=n^{-1/2}$, so $F\\le\\frac{2p}{\\sqrt n\\sqrt{\\log n}\\sqrt{2\\pi}}$. It tends to zero if $p=o(\\sqrt{n\\log n})$, in particular for fixed $p$, the case for which BIC was derived. For $p$ proportional to $n$ it diverges.</p><p>Second: $e^{-\\log p}=\\frac1p$, so $F\\le\\frac2{\\sqrt{2\\pi}\\sqrt{2\\log p}}=\\frac1{\\sqrt{\\pi\\log p}}$. For $p=1000$ it is $0.215$ (exact value $0.20$). It tends to zero for every growth of $p$, but slowly.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "BIC bound"
            },
            {
              "pts": 1,
              "item": "Bound for 2 log p"
            },
            {
              "pts": 1,
              "item": "p = o(√(n log n))"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "A true variable has mean $\\mu$. Which $\\mu$ gives a $50\\%$ chance of being kept under each criterion for $n=250$, $p=1000$? Express it as an annual Sharpe ratio for a strategy with ten years of data ($\\mu=s\\sqrt{10}$).",
          "hints": [
            "The noise is symmetric; ignore the other tail."
          ],
          "solution": "<p>$\\mu=\\sqrt\\lambda$: $1.41$, $2.35$, $3.72$. As Sharpe ratios over ten years: $0.45$, $0.74$, $1.18$. (For the last conversion the cut-offs are taken as given; with daily data $n$ and thus the BIC cut-off would be larger.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "μ = √λ"
            },
            {
              "pts": 1,
              "item": "Sharpe ratios"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "With $1000$ candidates, ten of them true with $\\mu=3$, compare BIC ($\\lambda=\\log250$) and $2\\log p$ by expected true and false selections. When would you prefer BIC? ($\\Phi(0.65)=0.742$, $\\Phi(-0.717)=0.237$.)",
          "hints": [
            "$\\Pr(t\\gt2.35)$ for $t\\sim N(3,1)$."
          ],
          "solution": "<p>BIC: true $10\\cdot0.742=7.4$, false $990\\cdot0.01878=18.6$; about $72\\%$ of the selected variables are false. $2\\log p$: true $2.4$, false $0.2$; about $8\\%$ false. BIC is preferable when false variables are cheap: as a first screen before new data, or when the selected variables are shrunk afterwards. For capital allocation to single strategies the second rule is better. A rule that controls the share of false selections lies between them; a later module treats it.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Counts for both"
            },
            {
              "pts": 1,
              "item": "Reasoned choice"
            }
          ]
        }
      ],
      "takeaway": "A penalty that does not grow with the number of candidates lets false variables in at a rate proportional to p. The price of the larger penalty is power."
    }
  ],
  "projects": [
    {
      "id": "hds-sparse-p3",
      "title": "Replication: Wainwright's sharp threshold for signed support recovery",
      "level": "replication",
      "hours": "6–10",
      "goal": "Reproduce the experiment behind the first figure of Wainwright's paper: for independent Gaussian designs the probability that the lasso finds exactly the right signed support jumps from zero to one, and curves for different p collapse when n is measured in units of 2k log(p − k). Then test how far the picture survives correlated designs, where your own work lives.",
      "data": "None (simulation). Design entries independent N(0, 1), noise N(0, σ²), coefficients ±b on a random support. The part of the preprint used here does not state b and σ for the figure; use b = 1 and σ = 0.5.",
      "paper": {
        "label": "Wainwright (2006) — Sharp thresholds for high-dimensional and noisy recovery of sparsity",
        "url": "https://arxiv.org/abs/math/0605740"
      },
      "steps": [
        "Read the statement of Theorem 1 and the experimental section. Write down the three sparsity regimes: linear k = 0.4p, sublinear k = 0.4p / log p, fractional power k = 0.4p^0.75.",
        "For p = 128, 256, 512 and control parameter θ from 0.25 to 2.5 set n = 2θk log(p − k) + k + 1 and τ = √(log(p − k) log(k) / n), in the scaling (1/2n)‖Y − Xθ‖² + τ‖θ‖₁.",
        "Run 200 trials per point (50 for the linear regime). A trial succeeds if the signs of all p coefficients agree. State your tolerance for zero.",
        "Plot success probability against n and against θ. Before looking, predict which plot collapses and where the curves cross one half.",
        "Explain from the proof idea why the transition is at θ = 1 only asymptotically and what sets its width.",
        "Change the design: equal correlation 0.3 with equal signs, then with random signs, then the block design with correlation 0.9 inside groups. Predict from the irrepresentable sum which curves still reach one.",
        "Change the coefficients: let b shrink towards τ and find where recovery breaks although θ is above one."
      ],
      "deliverables": [
        "Two-panel figure for each sparsity regime.",
        "Table of success rates at θ = 0.5, 0.75, 1, 1.25, 1.5, 2.",
        "Figure for the correlated designs with the irrepresentable sum in the legend.",
        "A short note on the difference between recovering a support and predicting well."
      ],
      "acceptance": [
        "Success is at most about 5% at θ = 0.5 and at least about 95% at θ = 2 in all nine cases (allow 3 points of Monte Carlo error; the check run had 0 to 7% and 95 to 100%).",
        "Fractional power regime, θ = 0.5, 0.75, 1, 1.25, 1.5, 2: about 0.04, 0.32, 0.61, 0.81, 0.90, 0.98 for p = 128 and 0.00, 0.19, 0.67, 0.89, 0.96, 1.00 for p = 512 (check run with 400 trials; allow ±0.08 with 200 trials).",
        "At θ = 1 all nine success rates lie between 0.5 and 0.8. Plotted against n the curves for the three p are far apart; plotted against θ they nearly coincide.",
        "The transition becomes steeper with p: the difference between θ = 1.25 and θ = 0.75 grows from about 0.5 at p = 128 to about 0.7 at p = 512 in the fractional power regime."
      ],
      "extensions": [
        "Replace the lasso by best subset selection or by orthogonal matching pursuit for small p and compare the thresholds.",
        "Replace Gaussian by random sign entries, then by standardised daily returns of real stocks as columns, and look for the point where the collapse is lost."
      ]
    }
  ]
});
