LAB.extend("hds-cov", {
  "questions": [
    {
      "id": "hds-cov-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>The net proof gives $\\sqrt{p/n}$. With a market factor the truth is governed by the effective rank $r=\\operatorname{tr}\\Sigma/\\|\\Sigma\\|$. Derive the upper edge for Gaussian data without any net. Use the Sudakov–Fernique inequality (HDP Theorem 7.2.8): if two centred Gaussian processes satisfy $\\mathbb E(X_a-X_b)^2\\le\\mathbb E(Y_a-Y_b)^2$ for all $a,b$, then $\\mathbb E\\sup X\\le\\mathbb E\\sup Y$.</p><ol><li>Let $G$ be $n\\times p$ with independent $N(0,1)$ entries. Show $\\mathbb E\\|G\\Sigma^{1/2}\\|\\le\\sqrt n\\,\\|\\Sigma\\|^{1/2}+\\sqrt{\\operatorname{tr}\\Sigma}$.</li><li>Deduce $\\mathbb E\\sqrt{\\lambda_{\\max}(\\hat\\Sigma)}\\le\\|\\Sigma\\|^{1/2}(1+\\sqrt{r/n})$.</li><li>Where exactly does the net argument lose the effective rank? Could a cleverer net, with a resolution that depends on the direction, recover it?</li><li>What does your bound say about $\\lambda_{\\min}(\\hat\\Sigma)$? Explain why $r$ is the wrong quantity there.</li></ol>",
      "whyItMatters": "It separates two questions that are often confused: how accurate is the estimate of the big directions, and how accurate is the estimate of all directions relative to their own size.",
      "hints": [
        "Compare $X_{u,v}=\\langle G\\Sigma^{1/2}u,v\\rangle$ with $Y_{u,v}=\\langle g,\\Sigma^{1/2}u\\rangle+\\|\\Sigma\\|^{1/2}\\langle h,v\\rangle$ over unit $u,v$.",
        "With $a=\\Sigma^{1/2}u$, $b=\\Sigma^{1/2}u'$, $s^2=\\|\\Sigma\\|$: the increment of $Y$ minus that of $X$ equals $2(1-\\langle v,v'\\rangle)(s^2-\\langle a,b\\rangle)$.",
        "A uniform net spends $9^p$ points on directions in which $\\Sigma^{1/2}u$ hardly moves. Think of the ellipsoid $\\Sigma^{1/2}S^{p-1}$ and its covering numbers at several scales."
      ],
      "keyPoints": [
        "The increment comparison: $\\|av^T-bv'^T\\|_F^2=\\|a\\|^2+\\|b\\|^2-2\\langle a,b\\rangle\\langle v,v'\\rangle$ against $\\|a-b\\|^2+s^2\\|v-v'\\|^2$, difference $2(1-\\langle v,v'\\rangle)(s^2-\\langle a,b\\rangle)\\ge0$ since $\\|a\\|,\\|b\\|\\le s$.",
        "$\\mathbb E\\sup Y=\\mathbb E\\|\\Sigma^{1/2}g\\|+s\\,\\mathbb E\\|h\\|\\le\\sqrt{\\operatorname{tr}\\Sigma}+s\\sqrt n$, by Jensen. Divide by $\\sqrt n$ for part 2.",
        "The loss is in the union bound: every direction is charged $\\log9$ per dimension, although directions with small eigenvalues contribute little variance. Multi-scale nets (chaining) recover $r$; HDP Theorem 9.2.2 does it through a deviation inequality on general sets.",
        "The bound says nothing useful about $\\lambda_{\\min}$. After whitening the smallest relative eigenvalue depends on $p/n$, since all $p$ directions then have equal size. A small $r$ does not help an optimiser."
      ],
      "followUps": [
        "Check numerically: $\\Sigma=\\operatorname{diag}(50,1,\\dots,1)$, $p=100$, $n=250$ has $r=2.98$; the bound is $1.11\\|\\Sigma\\|^{1/2}$ and the simulated mean is $1.00\\|\\Sigma\\|^{1/2}$. Why is the bound loose here, and for which $\\Sigma$ is it tight?",
        "For your own universe, compute r with and without the market removed. Which of the two matters for a dollar- and beta-neutral book?"
      ],
      "source": {
        "label": "HDP Theorems 7.3.1 and 9.2.2; Koltchinskii & Lounici (2014)",
        "url": "https://arxiv.org/abs/1405.2468",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-cov-q2",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>“Each stock's return is sub-Gaussian with a small norm and the stocks are uncorrelated, so the bound $C(\\sqrt{p/n}+p/n)$ applies.” Build a counterexample with bounded volatility.</p><ol><li>Let $X_i=\\sqrt{W_i}\\,Z_i$ with $Z_i\\sim N(0,I_p)$ and $W_i=10$ with probability $0.05$, otherwise $W_i=\\frac{0.5}{0.95}$, independent. Check that the coordinates are uncorrelated with unit variance and sub-Gaussian.</li><li>Take $p/n=0.5$. Using only the high-volatility days, derive a lower bound for $\\lambda_{\\max}(\\hat\\Sigma)$ in the large-$p$ limit. Compare with the Marchenko–Pastur edge $2.91$.</li><li>Condition (4) of the covariance theorem holds here with a finite $K$. So is the theorem wrong? Say precisely where the example is hidden in the bound.</li><li>Which statistic of the data reveals the problem although every marginal looks harmless?</li></ol>",
      "whyItMatters": "It is the simplest model of a volatility regime, and it shows that eigenvalues far above the random-matrix edge need not be factors.",
      "hints": [
        "$\\mathbb E\\exp(X_{ij}^2/K^2)$ is a mixture of two Gaussian terms, finite when $K^2\\gt20$.",
        "$\\hat\\Sigma\\succeq\\frac1n\\sum_{i:W_i=10}X_iX_i^T$. Among $n_h=0.05n$ high-volatility days the ratio $p/n_h$ is $10$.",
        "The upper edge for a Wishart matrix with $n_h$ observations holds also when $p\\gt n_h$."
      ],
      "keyPoints": [
        "$\\mathbb EW=0.5+0.5=1$; coordinates are uncorrelated given $W$ and hence unconditionally, but not independent: their squares are correlated.",
        "$\\lambda_{\\max}(\\hat\\Sigma)\\ge\\frac{n_h}n\\cdot10\\cdot\\big(1+\\sqrt{p/n_h}\\big)^2=0.5\\,(1+\\sqrt{10})^2=8.66$, three times the edge $2.91$. Simulation with $p=800$, $n=1600$ gives about $9.2$ in total, and $\\lambda_{\\min}\\approx0.05$ against $0.086$.",
        "The theorem is right: the constant is $CK^2$ with $K^2$ of the order of the ratio of high to average variance. What fails is the reading “sub-Gaussian, so the constant is harmless”. With $n,p\\to\\infty$ the limit is not $2\\sqrt\\gamma+\\gamma$.",
        "The distribution of $\\|X_i\\|^2/p$ over days: it clusters at $0.53$ and $10$ and does not concentrate at $1$. Cross-sectional length, not single-name kurtosis, is the diagnostic."
      ],
      "followUps": [
        "Divide each day by its own $\\|X_i\\|/\\sqrt p$. What is the limit spectrum now, and what happens to this trick when there is a strong market factor?",
        "Replace the two states by your estimate of the market volatility distribution. How far above the usual edge does pure noise reach?"
      ],
      "source": {
        "label": "HDP Theorem 4.7.1; El Karoui (2009)",
        "url": "https://arxiv.org/abs/0912.1950",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-cov-q3",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A vendor writes: “We validated our 500-stock covariance matrix. The error $\\|\\hat\\Sigma-\\Sigma\\|/\\|\\Sigma\\|$ is below 10%. By Theorem 4.7.1 this means that all portfolio variances are accurate to 10%.”</p><ol><li>What does the 10% statement imply for a portfolio $w$? Write the correct inequality.</li><li>Use a one-factor example with market variance dominating to show how large the relative error of a market-neutral portfolio can be while the vendor's number is small.</li><li>Rewrite the validation statement so that it would mean what the vendor wants. Which quantity must be measured, and why can it not be measured with $\\hat\\Sigma$ alone?</li><li>Propose a test that uses only realised returns.</li></ol>",
      "whyItMatters": "The operator norm error is dominated by the market. Most of what an equity quant holds is hedged against exactly that direction.",
      "hints": [
        "$|w^T(\\hat\\Sigma-\\Sigma)w|\\le\\|\\hat\\Sigma-\\Sigma\\|\\,\\|w\\|^2$. Divide by $w^T\\Sigma w$ and not by $\\|\\Sigma\\|\\|w\\|^2$.",
        "Use the lesson's numbers: $p=100$, $n=250$, $\\|\\Sigma\\|=0.0104$, residual variance $4\\cdot10^{-4}$.",
        "For any fixed list of portfolios chosen in advance the ratio of realised to predicted variance can be tested. The worst case over all portfolios is a different object."
      ],
      "keyPoints": [
        "Correct: relative error of $w$ is at most $0.1\\,\\|\\Sigma\\|\\,\\|w\\|^2/w^T\\Sigma w$. The factor $\\|\\Sigma\\|\\|w\\|^2/w^T\\Sigma w$ is 1 only for the top eigenvector.",
        "In the example the factor is $0.0104/0.0004=26$ for neutral portfolios, so “17%” allows errors of $440\\%$; the actual worst relative error over neutral portfolios is about $160\\%$ (simulated $1.59$).",
        "The right quantity is $\\|\\Sigma^{-1/2}\\hat\\Sigma\\Sigma^{-1/2}-I\\|$. It needs $\\Sigma$. Estimating $\\Sigma$ from the same data makes it zero by construction.",
        "Out-of-sample: predicted against realised variance for (a) pre-specified neutral portfolios, (b) optimised portfolios built from $\\hat\\Sigma$. Gap between (a) and (b) measures the selection effect; both suffer from $\\Sigma$ changing over time."
      ],
      "followUps": [
        "Which portfolios would you put into the pre-specified list so that the test has power against errors in the small eigenvalues?",
        "How would the vendor's number change if returns were first divided by market volatility?"
      ],
      "source": {
        "label": "HDP Theorem 4.7.1 and Exercise 4.48",
        "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-cov-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>Three panels, $n=1000$ days, $p=100$ stocks, all with unit variances and zero correlations: (G) Gaussian, (I) independent $t_3$ entries, (E) multivariate $t_3$, i.e. Gaussian days multiplied by a common random volatility.</p><ol><li>Before computing, rank the three by $\\lambda_{\\max}(\\hat\\Sigma)$ and by $\\lambda_{\\min}(\\hat\\Sigma)$ and guess the values. For G you know them.</li><li>Explain why the lower edge moves much less than the upper edge. Which inequality of the module says this?</li><li>How does each error behave as $n$ grows to $4000$ with $p$ fixed? Which powers of $n$ do you expect?</li><li>You invert $\\hat\\Sigma$ for a minimum-variance portfolio. Is E still a problem for you?</li></ol>",
      "whyItMatters": "Fat tails are usually discussed as one phenomenon. For covariance matrices they are at least two, and the two edges react differently.",
      "hints": [
        "$\\lambda_{\\max}(\\hat\\Sigma)\\ge\\max_i\\|X_i\\|^2/n$ and $\\lambda_{\\max}\\ge\\max_{i,j}X_{ij}^2/n$.",
        "$\\Sigma-X_iX_i^T$ has largest eigenvalue at most $\\|\\Sigma\\|$ for every value of $X_i$.",
        "For tails $x^{-\\nu}$ the largest of $n$ squares is of order $n^{2/\\nu}$."
      ],
      "keyPoints": [
        "Medians over several hundred simulated samples: error $\\|\\hat\\Sigma-I\\|$ about $0.70$ (G), $1.7$ (I), $5.3$ (E); $\\lambda_{\\min}$ about $0.48$, $0.43$, $0.27$. For I and E the error varies by a factor of two or more between samples.",
        "The one-sided matrix Bernstein inequality: $\\lambda_{\\max}\\big(\\sum(\\Sigma-X_iX_i^T)\\big)$ needs no bound on $\\|X\\|$. (With $t_3$ even the matrix variance is infinite, so one truncates first; truncation only lowers $\\hat\\Sigma$, which is harmless for a lower bound.)",
        "G falls like $n^{-1/2}$. For I and E the largest squares are of order $n^{2/3}$, so their share of $\\hat\\Sigma$ falls only like $n^{-1/3}$.",
        "Yes. $\\lambda_{\\min}$ falls from $0.48$ to $0.27$: a few high-volatility days carry most of the weight, so the effective number of days is smaller. And the inflated top eigenvalues are not factors."
      ],
      "followUps": [
        "Repeat with t₅. Which of the panels now looks Gaussian, and which exponent explains it?",
        "Construct a panel in which λ_min is badly affected but λ_max is not."
      ],
      "source": {
        "label": "Koltchinskii & Mendelson (2013) — Bounding the smallest singular value of a random matrix without concentration",
        "url": "https://arxiv.org/abs/1312.3580",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-cov-q5",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Design a covariance estimator for 300 stocks from three years of daily returns that limits the influence of days with a huge cross-sectional move.</p><ol><li>Choose what is truncated or down-weighted: single returns, whole days, or the volatility level. Justify the choice with the two parameters $r$ and $K$ of the general covariance theorem.</li><li>Choose the threshold from data. State the bias it creates and its sign, and say what you do about it.</li><li>Design an evaluation that does not know $\\Sigma$. Which loss, which target period, which portfolios?</li><li>What result would convince you that the simple sample covariance (or your current shrinkage estimator) is better after all?</li></ol>",
      "whyItMatters": "The theory gives a clear recommendation under i.i.d. days. Real days are not i.i.d., and the discarded days are the ones that hurt.",
      "hints": [
        "Per-stock winsorising changes correlations. Rescaling a whole day does not change that day's cross-sectional pattern.",
        "Truncating at level $b\\operatorname{tr}\\Sigma$ removes $\\mathbb EXX^T\\mathbf 1\\{\\|X\\|^2\\gt b\\operatorname{tr}\\Sigma\\}\\succeq0$. The bias has one sign.",
        "Volatility scaling with lagged information uses the predictable part of the day's size; truncation uses the day itself. The first is a model of time variation, the second is not."
      ],
      "keyPoints": [
        "A clear argument from $K_n^2$: common volatility makes $\\|X\\|$ heavy-tailed, so the unit to treat is the day (scaling or truncation of $\\|X\\|$); single-name winsorising treats independent tails, which diversify.",
        "Threshold rule tied to $n$, $p$ and $r$ (larger with more data) and fixed without looking at the evaluation period; a bias correction for the level, for example by rescaling the trace, with the remark that this does not restore the shape.",
        "Evaluation by realised variance of portfolios formed out of sample, including minimum-variance ones, with a paired test over time that respects autocorrelation. Separate evaluation of the level of risk and of the ranking of portfolios.",
        "A falsification rule stated in advance, and at least one baseline of the same complexity: volatility scaling plus linear shrinkage.",
        "Awareness that shrinkage and truncation address different errors: many directions against few days."
      ],
      "followUps": [
        "How does the answer change for a stress-test matrix, whose users care about the discarded days?",
        "Your truncation level depends on tr Σ̂, which large days inflate. Build a version that does not feed back."
      ],
      "source": {
        "label": "Ke, Minsker, Ren, Sun & Zhou (2018) — User-Friendly Covariance Estimation for Heavy-Tailed Distributions",
        "url": "https://arxiv.org/abs/1811.01520",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-cov-q6",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>The lesson on <a href=\"#/m/fml-backtest-overfitting/learn/1\">the False Strategy Theorem</a> shows that the best of $N$ useless strategies has an in-sample Sharpe ratio of about $\\sqrt{2\\log N/n}$ per period. Now let an optimiser combine $p$ useless signals freely.</p><ol><li>For $p$ independent strategies with Gaussian returns, true mean zero and known covariance, find the distribution of the squared in-sample Sharpe ratio of the best <em>portfolio</em>.</li><li>Match the two results: how many separate strategies $N$ correspond to an optimisation over $p$ signals?</li><li>Compare with the number of points of a net on $S^{p-1}$. Why do the exponents agree in order but not in the constant?</li><li>A colleague reports 20 signals, 10 years of daily data and an optimised in-sample Sharpe ratio of 1.4 per year. What do you say?</li></ol>",
      "whyItMatters": "It turns “the optimiser overfits” into a count of effective trials, with the same mathematics as multiple testing.",
      "hints": [
        "$\\max_w(w^T\\hat\\mu)^2/(w^T\\Sigma w)=\\hat\\mu^T\\Sigma^{-1}\\hat\\mu$.",
        "$n\\,\\hat\\mu^T\\Sigma^{-1}\\hat\\mu\\sim\\chi_p^2$, with mean $p$.",
        "Solve $2\\log N=p$ and compare with $9^p$."
      ],
      "keyPoints": [
        "The best squared Sharpe ratio is $\\chi_p^2/n$, so its root is about $\\sqrt{p/n}$.",
        "$\\sqrt{2\\log N}=\\sqrt p$ gives $N=e^{p/2}$. For $p=20$, $N\\approx22{,}000$.",
        "The net has at most $9^p=e^{2.2p}$ points. The net is an upper bound with overlapping, highly correlated directions, and the union bound counts them as if they were separate. The order $e^{cp}$ is the same.",
        "$p=20$, $n=2520$: $\\sqrt{p/n}\\sqrt{252}=1.41$ per year is what pure noise gives (simulated mean with estimated covariance: about $1.40$). The result contains no evidence."
      ],
      "followUps": [
        "Restrict the optimiser to portfolios of at most k of the p signals. What replaces p?",
        "How does shrinking the weights change the effective number of trials?"
      ],
      "source": {
        "label": "Connects the net argument (HDP §4.4) with the maximum of N Sharpe ratios",
        "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf",
        "relation": "original"
      }
    },
    {
      "id": "hds-cov-q7",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Laloux et al. compared the eigenvalue density of an S&amp;P 500 correlation matrix with the prediction for a purely random matrix, found remarkable agreement, and warned against using empirical correlation matrices blindly. Frahm and Jaekel, and El Karoui, point out that this density is derived for vectors whose length concentrates, and that it fails for elliptical, heavy-tailed data.</p><p>Is the Marchenko–Pastur edge an acceptable benchmark for “noise” in daily stock returns? Argue one side, then the other. Then say what evidence would decide it for your data, and which use of the edge (counting factors, clipping eigenvalues, reporting estimation error) depends on the answer most.</p>",
      "whyItMatters": "Many cleaning recipes start with this edge. If a common volatility moves it, they keep noise as signal or, after re-fitting the edge, throw signal away.",
      "hints": [
        "The covariance theorem's constant $K$ is where the assumption about the length of $X$ sits. Which side of the debate is a statement about $K$?",
        "Standardising each day by its cross-sectional volatility changes the question. Does it destroy information about factors?",
        "In fits, the variance parameter of the Marchenko–Pastur density is often adjusted. A free parameter can hide a wrong shape."
      ],
      "keyPoints": [
        "States both claims precisely: agreement of the bulk after fitting one parameter, against a different limit law when the length of the return vector fluctuates.",
        "Quantifies: with a common volatility the noise edge can be several times higher (two-state example: about $9$ against $2.9$ at $\\gamma=0.5$), while independent fat tails with more than four moments leave it unchanged.",
        "Proposes a test on the data: compare the spectrum before and after dividing each day by a volatility estimate, or simulate noise with the observed sequence of $\\|X_i\\|$ and read off the edge.",
        "Separates uses: counting factors just above the edge is the most sensitive; reporting the order of the estimation error the least."
      ],
      "followUps": [
        "Simulate elliptical noise with the daily volatility path of an index and find the 99th percentile of the top eigenvalue for your n and p.",
        "A robust scatter estimator restores the law but discards the length of each day. Which risk question can it no longer answer?"
      ],
      "source": {
        "label": "Laloux, Cizeau, Bouchaud & Potters (1998) — Noise Dressing of Financial Correlation Matrices",
        "url": "https://arxiv.org/abs/cond-mat/9810255",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "The random-matrix density describes the bulk of the empirical spectrum well; eigenvalues inside it should be treated as noise.",
          "refs": [
            {
              "label": "Laloux, Cizeau, Bouchaud & Potters (1998) — Noise Dressing of Financial Correlation Matrices",
              "url": "https://arxiv.org/abs/cond-mat/9810255"
            }
          ]
        },
        {
          "position": "The law fails for elliptical and heavy-tailed returns, so the edge is not a valid benchmark unless the estimator or the null model is changed.",
          "refs": [
            {
              "label": "Frahm & Jaekel (2005) — Random matrix theory and robust covariance matrix estimation for financial data",
              "url": "https://arxiv.org/abs/physics/0503007"
            },
            {
              "label": "El Karoui (2009) — Concentration of measure and spectra of random matrices: Applications to correlation matrices, elliptical distributions and beyond",
              "url": "https://arxiv.org/abs/0912.1950"
            }
          ]
        }
      ]
    },
    {
      "id": "hds-cov-q8",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>All theorems of the module assume independent days with one covariance matrix. Let $X_i=\\sqrt{v_i}\\,Z_i$ with $Z_i\\sim N(0,\\Sigma)$ independent and a persistent positive volatility process $v_i$ that is independent of the $Z_i$ and has mean one.</p><ol><li>Go through the proof of matrix Bernstein and mark the exact place where independence is used. What does the argument still give if $X_iX_i^T-\\mathbb E[X_iX_i^T\\mid\\mathcal F_{i-1}]$ is a martingale difference?</li><li>Split $\\hat\\Sigma-\\Sigma$ into a part that averages out quickly and a part that does not. Around which matrix does $\\hat\\Sigma$ concentrate?</li><li>Somebody corrects for persistence by replacing $n$ by a smaller “effective $n$” in $\\sqrt{p/n}$. For which of the two parts is this right?</li><li>Random days of 49 industry portfolios give a worst relative error of about $2.1$ at $n=250$, consecutive days $3.5$, Gaussian data $1.0$. Interpret the two gaps.</li></ol>",
      "whyItMatters": "Two different failures, fat-tailed days and a moving target, need two different remedies, and a longer window helps against only one of them.",
      "hints": [
        "The step from $\\mathbb E\\operatorname{tr}\\exp(H+\\lambda Y_N)$ to $\\operatorname{tr}\\exp(H+\\log\\mathbb Ee^{\\lambda Y_N})$ conditions on the past.",
        "$\\hat\\Sigma-\\Sigma=\\frac1n\\sum v_i(Z_iZ_i^T-\\Sigma)+(\\bar v-1)\\Sigma$.",
        "The second part has rank-one structure in the space of matrices: it moves all variances together."
      ],
      "keyPoints": [
        "With conditional moment generating functions one gets the matrix Freedman inequality: the bound involves the predictable quadratic variation $\\sum\\mathbb E[Y_i^2\\mid\\mathcal F_{i-1}]$ and a uniform norm bound (Tropp 2011).",
        "$\\hat\\Sigma$ concentrates around $\\bar v\\,\\Sigma$, the average conditional covariance of the sample. The error $(\\bar v-1)\\Sigma$ falls slowly, at a rate set by the persistence of $v$, and does not depend on $p$.",
        "For the first part the relevant count is $(\\sum v_i)^2/\\sum v_i^2$, which depends on the dispersion of $v$ and not on its autocorrelation. Autocorrelation matters only for the second part.",
        "Gaussian to random days: dispersion of daily volatility (fat-tailed length). Random to consecutive days: $\\bar v$ of the window differs from the full-sample mean, and correlations change as well. Volatility scaling should reduce the first gap and the level part of the second."
      ],
      "followUps": [
        "If Σ itself drifts, how would you choose the window length? Write the trade-off as p/n against drift × n.",
        "Which portfolios have a variance ratio that is unaffected by the level term?"
      ],
      "source": {
        "label": "Tropp (2011) — Freedman's inequality for matrix martingales",
        "url": "https://arxiv.org/abs/1101.3039",
        "relation": "motivated by"
      }
    }
  ],
  "projects": [
    {
      "id": "hds-cov-r1",
      "title": "Replicate Ke et al. (2019): truncated covariance estimators, and how to read a relative error",
      "level": "replication",
      "hours": "6–10",
      "paper": {
        "label": "Ke, Minsker, Ren, Sun & Zhou (2018) — User-Friendly Covariance Estimation for Heavy-Tailed Distributions",
        "url": "https://arxiv.org/abs/1811.01520"
      },
      "goal": "Reproduce the spectral-norm columns of the paper's Table 1 (diagonal $\\Sigma$) for the spectrum-wise truncated estimator, for normal and $t_3$ data. The paper reports relative mean errors (RME, mean error divided by that of the sample covariance) near 1 for normal data and near 1/3 for $t_3$. Then use the theory of this module to put these numbers on an absolute scale: with $p=2n$ or $4n$ the sample covariance is off by several times $\\|\\Sigma\\|$ in operator norm, so an error reduced to a third is still larger than $\\|\\Sigma\\|$. This is not an error in the paper, whose tables compare robust estimators with the sample covariance and with each other; it is a limit on what a relative measure can show in these settings.",
      "data": "None (simulation). Settings (n, p) = (50, 100), (50, 200), (100, 200), as in the paper. The estimator is (3.6): average over all pairs i < j of min(q, τ)·uuᵀ with q = ‖X_i − X_j‖²/2 and u the unit vector along X_i − X_j. The paper chooses τ by five-fold cross-validation but, in the version read for this project (arXiv v3, March 2019), does not state the loss or the grid.",
      "steps": [
        "Implement the estimator without a loop over pairs: with weights $w_{ij}=\\min(1,\\tau/q_{ij})$ the sum over $i\\lt j$ of $w_{ij}(X_i-X_j)(X_i-X_j)^T$ equals $X^T(\\operatorname{diag}(W\\mathbf 1)-W)X$, where $W$ has zero diagonal. Check that $\\tau=\\infty$ returns the unbiased sample covariance.",
        "Check the four models as printed against the stated aim (mean 0, covariance $I$). Compute the mean and variance of the Pareto model $Y=4Z/3$ (shape 3, scale 1) and of the log-normal model $Y=\\exp(0.5+Z)/(e^3-e^2)$ as written. The paper does not say whether the simulations used exactly these formulas, so draw no conclusion about its tables from this; the project uses only the normal and $t_3$ models, whose scalings are right.",
        "Predict the error of the sample covariance for normal data from $2\\sqrt\\gamma+\\gamma$ at $\\gamma=2$ and $4$.",
        "Compute the RME for $\\tau$ equal to the minimum and to the 5, 25, 50, 75, 95 and 100% quantiles of the pairwise $q_{ij}$. Find the quantile that matches the paper's entries.",
        "Run five-fold cross-validation with (i) the operator norm and (ii) the Frobenius norm of the difference to the validation sample covariance. Compare the thresholds they choose.",
        "Add the trivial estimator $\\hat\\Sigma=0$ to the table and explain its RME.",
        "Repeat with $n=500$, $p=100$, where the theorem has content, and with a multivariate $t_5$ (common volatility)."
      ],
      "deliverables": [
        "Code with a unit test against the plain double loop.",
        "Table: setting × distribution × threshold, next to the paper's numbers.",
        "One page: which conclusions of the table carry over to p < n, and which absolute benchmark you would report next to the RME."
      ],
      "acceptance": [
        "The mean spectral error of the sample covariance for normal data is within 6% of $2\\sqrt\\gamma+\\gamma$: about 4.6 at (50, 100), 7.8 at (50, 200), 4.7 at (100, 200).",
        "With the threshold at the median of the q values and 200 replications, the RME at (50, 100) is about 0.90 for normal and 0.37 for t₃ data (paper: 0.96 and 0.34); at (50, 200) about 0.93 and 0.42 (paper: 0.95 and 0.31); at (100, 200) about 0.93 and 0.35 (paper: 0.94 and 0.33). Differences of this size are expected: the paper's tuning is not known, and t₃ errors have infinite variance, so their means move by a few hundredths between runs. A threshold at the lower quartile gives about 0.30, 0.37 and 0.30 for t₃.",
        "The zero matrix has spectral error exactly $\\|\\Sigma\\|=1$, so its RME is one over the mean error of the sample covariance: about 0.22, 0.13 and 0.21 for normal and about 0.10, 0.06 and 0.09 for t₃ data. These are below every normal and t₃ entry of the spectral-norm columns of Table 1 (the smallest are 0.94 and 0.31). The write-up says what this means and what it does not: in these settings every estimator in the table has a spectral error above $\\|\\Sigma\\|$, while the ranking of the estimators is not affected.",
        "Frobenius cross-validation picks (almost) the smallest threshold offered, operator-norm cross-validation one near the largest. The write-up reports the grid used.",
        "As written, the Pareto model has mean 2 and variance $4/3$, the log-normal model mean $e/(e^3-e^2)\\approx0.21$ and variance $1/(e^3-e^2)\\approx0.079$: the printed factors are the reciprocals of the variances, not of the standard deviations."
      ],
      "extensions": [
        "Compare with linear shrinkage to the identity (Ledoit–Wolf) in the same settings.",
        "Derive the threshold (3.8) of the paper from matrix Bernstein, following the problem on truncating long days."
      ]
    }
  ],
  "problems": [
    {
      "id": "hds-cov-x1",
      "title": "Portfolios with few names: a net for sparse directions",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "HDP §4.2 and Theorem 4.6.1 (net argument restricted to sparse vectors)",
        "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>$X_1,\\dots,X_n\\in\\mathbf R^p$ are independent copies of an isotropic sub-Gaussian vector, $E=\\hat\\Sigma-I_p$. You may use: for every fixed unit vector $w$ and $u\\ge0$, $\\Pr(|w^TEw|\\ge u)\\le2\\exp(-c\\,n\\min(u^2,u))$, where $c\\gt0$ depends only on the sub-Gaussian norm of $X$. A vector is $k$-sparse if at most $k$ of its entries are non-zero. Also $\\binom pk\\le(ep/k)^k$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Construct a finite set $\\mathcal N$ of $k$-sparse unit vectors with $|\\mathcal N|\\le(9ep/k)^k$ such that $\\sup_w|w^TEw|\\le2\\max_{w\\in\\mathcal N}|w^TEw|$, the supremum running over all $k$-sparse unit vectors.",
          "hints": [
            "Fix the support first. On a support $J$ with $|J|=k$, $w^TEw=w_J^TE_{JJ}w_J$."
          ],
          "solution": "<p>For each $J\\subset\\{1,\\dots,p\\}$ with $|J|=k$ take a $\\frac14$-net of the unit sphere of $\\mathbf R^J$ with at most $9^k$ points, extended by zeros. $E_{JJ}$ is symmetric, so by the lemma on quadratic forms, $\\|E_{JJ}\\|\\le2\\max|w^TE_{JJ}w|$ over that net. Every $k$-sparse unit vector has its support inside some $J$, and then $|w^TEw|\\le\\|E_{JJ}\\|$. Let $\\mathcal N$ be the union over all $J$: $|\\mathcal N|\\le\\binom pk9^k\\le(ep/k)^k9^k=(9ep/k)^k$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "One net per support"
            },
            {
              "pts": 2,
              "item": "Symmetric net lemma applied to each block $E_{JJ}$, factor 2"
            },
            {
              "pts": 1,
              "item": "Count with the binomial bound"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Show that for every $s\\ge0$, with probability at least $1-2e^{-s}$, $\\sup_w|w^TEw|\\le2\\max(\\delta,\\delta^2)$ over $k$-sparse unit $w$, where $\\delta^2=\\dfrac{k\\log(9ep/k)+s}{cn}$.",
          "hints": [
            "Put $u=\\max(\\delta,\\delta^2)$ and check $\\min(u^2,u)=\\delta^2$."
          ],
          "solution": "<p>If $\\delta\\le1$, $u=\\delta$ and $\\min(u^2,u)=\\delta^2$. If $\\delta\\gt1$, $u=\\delta^2\\gt1$ and $\\min(u^2,u)=u=\\delta^2$. So for one $w$ the probability of $|w^TEw|\\ge u$ is at most $2\\exp(-cn\\delta^2)=2\\exp(-k\\log(9ep/k)-s)$. Union bound over $|\\mathcal N|\\le\\exp(k\\log(9ep/k))$ points: at most $2e^{-s}$. On the complement, part (a) gives the claim.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Choice of $u$ and the identity for the minimum"
            },
            {
              "pts": 1,
              "item": "Union bound with the count from (a)"
            },
            {
              "pts": 1,
              "item": "Conclusion with the factor 2"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Take $p=500$, $k=10$. Compare $k\\log(9ep/k)$ with $p\\log9$, the cost of all portfolios. If $n_0$ days suffice for a given accuracy over portfolios of 10 names, how many are needed over all portfolios (same method, $s$ negligible)?",
          "hints": [
            "$9e\\cdot50=1223$."
          ],
          "solution": "<p>$10\\log(1223)=71.1$, and $500\\log9=1098.6$. The error depends on the ratio of this number to $n$, so the full problem needs $1098.6/71.1\\approx15.5$ times as many days. What four years of data give for ten-name portfolios would take about 62 years for unrestricted ones.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "71.1 and 1098.6"
            },
            {
              "pts": 1,
              "item": "Ratio 15.5 and its reading as a multiple of $n$"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Real returns are not isotropic. Whitening $w\\mapsto\\Sigma^{1/2}w$ destroys sparsity. Show that the result of (b) nevertheless holds for the <em>relative</em> error $w^T\\hat\\Sigma w/w^T\\Sigma w-1$ over $k$-sparse $w$, when $\\Sigma$ is invertible and $\\|\\langle X,x\\rangle\\|_{\\psi_2}\\le K(x^T\\Sigma x)^{1/2}$ for all $x$.",
          "hints": [
            "Whiten inside each block: $\\Sigma_{JJ}^{-1/2}X_J$."
          ],
          "solution": "<p>Fix $J$. The vector $Z_J=\\Sigma_{JJ}^{-1/2}X_J\\in\\mathbf R^k$ is isotropic, and for a unit $y$, $\\langle Z_J,y\\rangle=\\langle X,x\\rangle$ with $x$ supported on $J$ and $x_J=\\Sigma_{JJ}^{-1/2}y$, so $x^T\\Sigma x=1$ and $\\|\\langle Z_J,y\\rangle\\|_{\\psi_2}\\le K$. For $w$ supported on $J$ put $y=\\Sigma_{JJ}^{1/2}w_J$; then $w^T\\hat\\Sigma w/w^T\\Sigma w-1=y^TR_Jy/\\|y\\|^2$ with $R_J=\\frac1n\\sum_iZ_{J,i}Z_{J,i}^T-I_k$. The supremum over $w$ is $\\|R_J\\|\\le2\\max_{y\\in\\mathcal N_J}|y^TR_Jy|$ with a $\\frac14$-net $\\mathcal N_J$ of $S^{k-1}$, and the tail bound for fixed $y$ applies to each $R_J$. The union over $\\binom pk9^k$ pairs $(J,y)$ is as before.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Block-wise whitening"
            },
            {
              "pts": 1,
              "item": "Checks isotropy and the constant $K$ for the block"
            },
            {
              "pts": 1,
              "item": "Same union bound over supports and net points"
            }
          ]
        }
      ],
      "takeaway": "The price of a search is the logarithm of the number of distinct portfolios. Limiting the number of names is a statistical constraint as well as an operational one."
    },
    {
      "id": "hds-cov-x2",
      "title": "Overlapping returns do not create observations",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "HDP Theorem 4.7.1 applied to dependent rows",
        "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Daily returns $\\rho_1,\\rho_2,\\dots$ are independent $N(0,\\Sigma)$ in $\\mathbf R^p$. To estimate $h\\Sigma$, the covariance of $h$-day returns, an analyst uses all overlapping sums $X_t=\\rho_t+\\dots+\\rho_{t+h-1}$, $t=1,\\dots,n$, and $\\hat\\Sigma_{ov}=\\frac1n\\sum_{t=1}^nX_tX_t^T$. Let $n=hm$ with an integer $m$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "The $X_t$ are dependent, so Theorem 4.7.1 does not apply directly. Prove $\\mathbb E\\|\\hat\\Sigma_{ov}-h\\Sigma\\|\\le C\\Big(\\sqrt{\\frac{hp}n}+\\frac{hp}n\\Big)h\\|\\Sigma\\|$ with an absolute constant $C$.",
          "hints": [
            "Split the index set into $h$ classes modulo $h$.",
            "The operator norm is convex."
          ],
          "solution": "<p>For $a=0,\\dots,h-1$ let $S_a=\\{t\\le n:t\\equiv a\\bmod h\\}$, a set of $m$ indices. Two distinct $t,t'\\in S_a$ differ by at least $h$, so $X_t$ and $X_{t'}$ are sums over disjoint blocks of days and are independent. Within $S_a$ we therefore have $m$ independent $N(0,h\\Sigma)$ vectors. Let $\\hat\\Sigma^{(a)}$ be their sample covariance. The Gaussian vector satisfies the theorem's condition with the absolute constant $K=\\sqrt{8/3}$, so $\\mathbb E\\|\\hat\\Sigma^{(a)}-h\\Sigma\\|\\le C(\\sqrt{p/m}+p/m)\\,h\\|\\Sigma\\|$.</p><p>Since $\\hat\\Sigma_{ov}=\\frac1h\\sum_a\\hat\\Sigma^{(a)}$, the triangle inequality gives $\\mathbb E\\|\\hat\\Sigma_{ov}-h\\Sigma\\|\\le\\frac1h\\sum_a\\mathbb E\\|\\hat\\Sigma^{(a)}-h\\Sigma\\|$, which is at most the same bound. Insert $m=n/h$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Interleaved subsamples are independent within a class"
            },
            {
              "pts": 1,
              "item": "Theorem applied with $m=n/h$ and covariance $h\\Sigma$"
            },
            {
              "pts": 2,
              "item": "Average of the $h$ estimators and triangle inequality"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Now $p=1$, $\\Sigma=\\sigma^2$. Show that the relative variance of $\\hat\\Sigma_{ov}$ is at most $\\dfrac2n\\cdot\\dfrac{2h^2+1}{3h}$, and define the effective number of observations $n_{\\rm eff}$ by setting this equal to $2/n_{\\rm eff}$.",
          "hints": [
            "For jointly Gaussian mean-zero variables $\\operatorname{Cov}(U^2,V^2)=2\\operatorname{Cov}(U,V)^2$.",
            "$\\operatorname{Cov}(X_s,X_t)=(h-|s-t|)\\sigma^2$ for $|s-t|\\lt h$."
          ],
          "solution": "<p>The correlation of $X_s$ and $X_t$ is $1-|k|/h$ with $k=s-t$, $|k|\\lt h$, and zero otherwise. So</p>$$\\frac{\\operatorname{Var}(\\hat\\Sigma_{ov})}{(h\\sigma^2)^2}=\\frac1{n^2}\\sum_{s,t}2\\Big(1-\\frac{|s-t|}h\\Big)_+^2\\le\\frac2n\\sum_{|k|\\lt h}\\Big(1-\\frac{|k|}h\\Big)^2 .$$<p>The sum is $1+\\frac2{h^2}\\sum_{j=1}^{h-1}j^2=1+\\frac{(h-1)(2h-1)}{3h}=\\frac{2h^2+1}{3h}$. Hence $n_{\\rm eff}=\\dfrac{3hn}{2h^2+1}\\approx1.5\\,\\dfrac nh$ for large $h$. Overlapping improves on the $n/h$ non-overlapping windows by at most $50\\%$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Covariance of squares and the triangular correlation"
            },
            {
              "pts": 2,
              "item": "The sum $\\frac{2h^2+1}{3h}$"
            },
            {
              "pts": 1,
              "item": "$n_{\\rm eff}$ and the limit $1.5\\,n/h$"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Five years of data, $n=1260$, monthly horizon $h=21$, $p=100$ stocks. Compute $n_{\\rm eff}$. Compare the error $2\\sqrt\\gamma+\\gamma$ (for $\\Sigma=I$) at $\\gamma=p/n$ and, as a heuristic, at $\\gamma=p/n_{\\rm eff}$. What should the analyst do, and when would long-horizon returns still be justified?",
          "hints": [
            "$2h^2+1=883$."
          ],
          "solution": "<p>$n_{\\rm eff}=3\\cdot21\\cdot1260/883=89.9$. At $\\gamma=100/1260=0.079$ the error is $0.64$. At $\\gamma=100/89.9=1.11$ it is $3.22$. (Simulation with overlapping sums: about $3.4$. Daily returns: $0.61$.) The number of rows, 1260, suggests a comfortable ratio that does not exist.</p><p>With independent days the analyst should estimate $\\Sigma$ from daily returns and multiply by $h$: same target, five times smaller error. Long-horizon returns are justified when daily returns are not independent across time, for instance with asynchronous prices or lead-lag effects, because then the $h$-day covariance is not $h\\Sigma$. That is a bias argument, and its price is the loss of $n_{\\rm eff}$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$n_{\\rm eff}\\approx90$, $\\gamma\\approx1.11$"
            },
            {
              "pts": 1,
              "item": "Errors 0.64 against about 3.2"
            },
            {
              "pts": 1,
              "item": "Recommendation, and serial dependence as the only reason for long horizons"
            }
          ]
        }
      ],
      "takeaway": "Rows are not observations. Dependence between rows enters through the number of independent blocks."
    },
    {
      "id": "hds-cov-x3",
      "title": "What a uniform error bound does to a minimum-variance portfolio",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "HDP Exercise 4.48 (relative error of all marginal variances), extended",
        "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf",
        "relation": "adapted from"
      },
      "stem": "<p>$\\Sigma$ is invertible, $\\hat\\Sigma$ is an estimate, and for some $\\epsilon\\in(0,1)$, $\\Big|\\dfrac{w^T\\hat\\Sigma w}{w^T\\Sigma w}-1\\Big|\\le\\epsilon$ for all $w\\ne0$. Let $w^\\star$ minimise $w^T\\Sigma w$ subject to $\\mathbf 1^Tw=1$, with minimum $\\sigma_\\star^2$, and let $\\hat w$ minimise $w^T\\hat\\Sigma w$ under the same constraint.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Show that $\\hat\\Sigma$ is invertible and that the true variance of $\\hat w$ satisfies $\\sigma_\\star^2\\le\\hat w^T\\Sigma\\hat w\\le\\dfrac{1+\\epsilon}{1-\\epsilon}\\,\\sigma_\\star^2$. Show that the <em>predicted</em> variance $\\hat w^T\\hat\\Sigma\\hat w$ lies in $[(1-\\epsilon)\\sigma_\\star^2,(1+\\epsilon)\\sigma_\\star^2]$.",
          "hints": [
            "Go from true to predicted variance at $\\hat w$, use optimality, go back at $w^\\star$."
          ],
          "solution": "<p>$w^T\\hat\\Sigma w\\ge(1-\\epsilon)w^T\\Sigma w\\gt0$ for $w\\ne0$, so $\\hat\\Sigma$ is positive definite. The left inequality is the definition of $\\sigma_\\star^2$. For the right one,</p>$$\\hat w^T\\Sigma\\hat w\\le\\frac{\\hat w^T\\hat\\Sigma\\hat w}{1-\\epsilon}\\le\\frac{w^{\\star T}\\hat\\Sigma w^\\star}{1-\\epsilon}\\le\\frac{1+\\epsilon}{1-\\epsilon}\\,\\sigma_\\star^2,$$<p>using the hypothesis at $\\hat w$, optimality of $\\hat w$ for $\\hat\\Sigma$, and the hypothesis at $w^\\star$. The middle steps also give $\\hat w^T\\hat\\Sigma\\hat w\\le(1+\\epsilon)\\sigma_\\star^2$, and $\\hat w^T\\hat\\Sigma\\hat w\\ge(1-\\epsilon)\\hat w^T\\Sigma\\hat w\\ge(1-\\epsilon)\\sigma_\\star^2$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Invertibility"
            },
            {
              "pts": 3,
              "item": "Chain true → predicted → optimality → true"
            },
            {
              "pts": 1,
              "item": "Interval for the predicted variance"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "For Gaussian data with $p/n\\to\\gamma\\lt1$ the relative variances fill the interval $[(1-\\sqrt\\gamma)^2,(1+\\sqrt\\gamma)^2]$. Redo (a) with these two different constants and evaluate the bound for $\\gamma=0.1$ and $\\gamma=0.5$.",
          "hints": [
            "Replace $1-\\epsilon$ and $1+\\epsilon$ by the two edges."
          ],
          "solution": "<p>If $a\\,w^T\\Sigma w\\le w^T\\hat\\Sigma w\\le b\\,w^T\\Sigma w$ for all $w$, the same chain gives $\\hat w^T\\Sigma\\hat w\\le\\frac ba\\sigma_\\star^2$. Here $\\frac ba=\\Big(\\frac{1+\\sqrt\\gamma}{1-\\sqrt\\gamma}\\Big)^2$. For $\\gamma=0.1$: $(1.3162/0.6838)^2=3.71$. For $\\gamma=0.5$: $(1.7071/0.2929)^2=33.97$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "General ratio $b/a$"
            },
            {
              "pts": 2,
              "item": "3.71 and 33.97"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "A simulation ($n=1000$, Gaussian, a generic $\\Sigma$) gives for $\\gamma=0.1$: true variance of $\\hat w$ equal to $1.11\\,\\sigma_\\star^2$, predicted variance $0.90\\,\\sigma_\\star^2$. For $\\gamma=0.5$: $2.0\\,\\sigma_\\star^2$ and $0.50\\,\\sigma_\\star^2$. Why is the bound so much larger than the loss? By what factor does the risk model understate the variance of the portfolio it has built, and why is a fixed portfolio not affected?",
          "hints": [
            "Which two events would have to happen together for the bound to be attained?"
          ],
          "solution": "<p>The bound would be attained only if $w^\\star$ were the direction whose variance is most <em>over</em>estimated and $\\hat w$ the one most <em>under</em>estimated. But $w^\\star$ is fixed before the data are drawn. Its error is of order $\\sqrt{2/n}$ and not of order $\\sqrt\\gamma$. And $\\hat w$ trades off true and estimated variance over $p$ directions, so it is a mixture and not the extreme eigenvector. A uniform bound covers every choice of portfolio, including one made by an adversary who knows $\\Sigma$.</p><p>The understatement is $1.11/0.90=1.23$ for $\\gamma=0.1$ and $2.0/0.50=4.0$ for $\\gamma=0.5$ in variance, that is about $11\\%$ and a factor of $2$ in volatility. (The simulated values agree with $1/(1-\\gamma)$ and $1-\\gamma$, which a later module derives.) It is a selection effect: $\\hat w$ was chosen because $w^T\\hat\\Sigma w$ is small. For a portfolio fixed in advance $w^T\\hat\\Sigma w$ is unbiased.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Explains that the bound needs two worst cases at once and that $w^\\star$ is a fixed direction"
            },
            {
              "pts": 1,
              "item": "Factors 1.23 and 4.0"
            },
            {
              "pts": 1,
              "item": "Selection effect against unbiasedness for fixed portfolios"
            }
          ]
        }
      ],
      "takeaway": "A uniform error bound protects every optimiser but is pessimistic for each single one. The bias of the predicted risk comes from choosing the portfolio with the same matrix."
    },
    {
      "id": "hds-cov-x4",
      "title": "Estimating a covariance from a subsample of rows",
      "points": 14,
      "difficulty": 3,
      "source": {
        "label": "HDP Exercise 5.32 (matrix sketching), extended to weighted sampling",
        "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf",
        "relation": "adapted from"
      },
      "stem": "<p>$A$ is a fixed $N\\times p$ matrix with rows $a_1^T,\\dots,a_N^T$, all non-zero. Draw indices $J_1,\\dots,J_m$ independently with probabilities $\\pi_1,\\dots,\\pi_N\\gt0$, and let $G=\\dfrac1m\\sum_{l=1}^m\\dfrac1{\\pi_{J_l}}a_{J_l}a_{J_l}^T$. Write $\\|A\\|_F^2=\\sum_i\\|a_i\\|^2$ and $s=\\|A\\|_F^2/\\|A\\|^2$ (the stable rank). You may use Theorem 5.6.1 in the lesson's form: if $\\|Y\\|^2\\le K^2\\operatorname{tr}\\mathbb EYY^T$, the mean relative error of the sample second-moment matrix is at most $\\sqrt{2K^2rL/m}+K^2rL/(3m)$, $L=\\log(2p)$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show $\\mathbb EG=A^TA$. For uniform sampling write $G$ in terms of the $m\\times p$ matrix $B$ of sampled rows. HDP's exercise (2nd ed.) compares $s_i(A)^2$ with $\\frac Np\\,s_i(B)^2$ in our notation. Which factor is correct? Illustrate with $N=2500$, $p=20$, $m=500$, where a draw gave $s_1(A)^2=2925$ and $s_1(B)^2=720.4$.",
          "hints": [
            "$\\mathbb E\\big[\\pi_J^{-1}a_Ja_J^T\\big]=\\sum_i\\pi_i\\pi_i^{-1}a_ia_i^T$."
          ],
          "solution": "<p>Each summand has expectation $\\sum_i\\pi_i\\frac1{\\pi_i}a_ia_i^T=A^TA$. For $\\pi_i=\\frac1N$, $G=\\frac Nm\\sum_la_{J_l}a_{J_l}^T=\\frac NmB^TB$. So $s_i(A)^2$ must be compared with $\\frac Nm\\,s_i(B)^2$: divide by the number of sampled rows, not by the number of columns. Numbers: $\\frac{2500}{500}\\cdot720.4=3602$, near $2925$, whereas $\\frac{2500}{20}\\cdot720.4=90{,}050$ is off by a factor of thirty.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Unbiasedness"
            },
            {
              "pts": 2,
              "item": "$G=\\frac NmB^TB$, so the factor is $N/m$"
            },
            {
              "pts": 1,
              "item": "Numerical illustration"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Choose $\\pi_i=\\|a_i\\|^2/\\|A\\|_F^2$. Show that the condition holds with $K=1$ and bound $\\mathbb E\\|G-A^TA\\|/\\|A\\|^2$. Evaluate for $s=10$, $p=20$, $m=500$. How does the necessary $m$ depend on $N$?",
          "hints": [
            "$Y=\\pi_J^{-1/2}a_J$. Compute $\\|Y\\|^2$."
          ],
          "solution": "<p>Let $Y=\\pi_J^{-1/2}a_J$. Then $\\mathbb EYY^T=A^TA$ with trace $\\|A\\|_F^2$ and norm $\\|A\\|^2$, so its effective rank is $s$. And $\\|Y\\|^2=\\|a_J\\|^2/\\pi_J=\\|A\\|_F^2$ for <em>every</em> outcome: $K=1$. The theorem gives</p>$$\\frac{\\mathbb E\\|G-A^TA\\|}{\\|A\\|^2}\\le\\sqrt{\\frac{2sL}m}+\\frac{sL}{3m} .$$<p>With $L=\\log40=3.689$: $\\sqrt{73.8/500}+36.9/1500=0.384+0.025=0.41$. (Simulated mean error for such a matrix: $0.19$.) The necessary $m\\asymp sL/\\epsilon^2$ does not depend on $N$ at all.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "$\\|Y\\|^2$ is constant, $K=1$"
            },
            {
              "pts": 1,
              "item": "Effective rank equals the stable rank"
            },
            {
              "pts": 1,
              "item": "Bound and the value 0.41"
            },
            {
              "pts": 1,
              "item": "Independence of $N$"
            }
          ]
        },
        {
          "label": "c",
          "points": 5,
          "prompt": "Uniform sampling, $N=2500$ days, $m=500$. One crash day $a_1$ is orthogonal to all other rows, carries $10\\%$ of $\\|A\\|_F^2$ and is the top direction, so $s=10$. Compute $K^2$. Find the probability that the crash day is never drawn, and the relative error in that case. What does this say about the usual practice of drawing random days in a bootstrap, and what is the drawback of norm-weighted sampling if the goal is a covariance matrix for ordinary days?",
          "hints": [
            "$K^2=N\\max_i\\|a_i\\|^2/\\|A\\|_F^2$.",
            "If row 1 is missing, $Ga_1=0$."
          ],
          "solution": "<p>With $\\pi_i=1/N$, $\\|Y\\|^2=N\\|a_J\\|^2$ and $K^2=N\\cdot0.1=250$. The bound needs $250$ times as many draws as in (b).</p><p>This is not an artefact. The crash day is missed with probability $(1-\\frac1{2500})^{500}=0.819$. Then $G$ vanishes on the direction $v=a_1/\\|a_1\\|$, while $v^TA^TAv=\\|a_1\\|^2=\\|A\\|^2$ (top direction, since $s=10$ and the share is $10\\%$). So the relative error is at least $1$ with probability $0.82$. (Simulated median error: $1.0$.) When the day is drawn, it enters with weight $N/m=5$ and is overstated instead.</p><p>A bootstrap over days inherits this: its variability in the crash direction is governed by how often one day is drawn. Norm-weighted sampling with the weights $1/\\pi_i$ is unbiased for the <em>full-sample</em> second moment, and it makes sure that the crash is always present. If the crash day is not part of the regime one wants to describe, a precise estimate of the full-sample matrix is a precise answer to the wrong question.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$K^2=250$"
            },
            {
              "pts": 2,
              "item": "Missing probability 0.82 and relative error at least 1"
            },
            {
              "pts": 1,
              "item": "Consequence for a bootstrap over days"
            },
            {
              "pts": 1,
              "item": "Unbiased for the full sample, not for ordinary days"
            }
          ]
        }
      ],
      "takeaway": "The constant K measures how unequal the rows are. Sampling in proportion to squared length makes it one."
    },
    {
      "id": "hds-cov-x5",
      "title": "Truncating long days: from four moments to the bounded-norm rate",
      "points": 15,
      "difficulty": 3,
      "source": {
        "label": "HDP §5.6 (Remark 5.6.6 on the boundedness assumption); Ke, Minsker, Ren, Sun & Zhou (2018) for the general theory",
        "url": "https://arxiv.org/abs/1811.01520",
        "relation": "motivated by"
      },
      "stem": "<p>$X\\in\\mathbf R^p$ has mean zero and covariance $\\Sigma\\ne0$, and all its projections have bounded kurtosis: $\\mathbb E\\langle X,v\\rangle^4\\le\\kappa\\,(v^T\\Sigma v)^2$ for all $v$. The length $\\|X\\|$ may be unbounded. For $B\\gt0$ let $\\tilde X=X\\,\\mathbf 1\\{\\|X\\|\\le B\\}$ and $\\hat\\Sigma_B=\\frac1n\\sum_i\\tilde X_i\\tilde X_i^T$. Put $r=\\operatorname{tr}\\Sigma/\\|\\Sigma\\|$, $L=\\log(2p)$, $b=B^2/\\|\\Sigma\\|$. You may use matrix Bernstein in expectation: $\\mathbb E\\|\\sum Y_i\\|\\le\\sigma\\sqrt{2L}+\\frac{K'}3L$ if $\\|Y_i\\|\\le K'$ and $\\sigma^2=\\|\\sum\\mathbb EY_i^2\\|$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show $\\mathbb E\\,\\|X\\|^2\\langle X,v\\rangle^2\\le\\kappa\\operatorname{tr}(\\Sigma)\\,v^T\\Sigma v$ for every $v$, and deduce the bias bound $\\|\\mathbb E\\hat\\Sigma_B-\\Sigma\\|\\le\\dfrac{\\kappa r}b\\,\\|\\Sigma\\|$. What is the sign of the bias?",
          "hints": [
            "$\\|X\\|^2=\\sum_j\\langle X,e_j\\rangle^2$ and Cauchy–Schwarz.",
            "On $\\{\\|X\\|\\gt B\\}$ we have $1\\le\\|X\\|^2/B^2$."
          ],
          "solution": "<p>By Cauchy–Schwarz, $\\mathbb E\\langle X,e_j\\rangle^2\\langle X,v\\rangle^2\\le\\sqrt{\\kappa\\Sigma_{jj}^2}\\sqrt{\\kappa(v^T\\Sigma v)^2}=\\kappa\\,\\Sigma_{jj}\\,v^T\\Sigma v$. Sum over $j$.</p><p>$\\Sigma-\\mathbb E\\hat\\Sigma_B=\\mathbb E\\,XX^T\\mathbf 1\\{\\|X\\|\\gt B\\}\\succeq0$: the truncated estimator is biased <em>downwards</em>. For a unit $v$,</p>$$\\mathbb E\\langle X,v\\rangle^2\\mathbf 1\\{\\|X\\|\\gt B\\}\\le\\frac1{B^2}\\mathbb E\\|X\\|^2\\langle X,v\\rangle^2\\le\\frac{\\kappa\\operatorname{tr}(\\Sigma)\\|\\Sigma\\|}{B^2}=\\frac{\\kappa r}b\\|\\Sigma\\| .$$",
          "rubric": [
            {
              "pts": 2,
              "item": "Coordinate-wise Cauchy–Schwarz and the sum over $j$"
            },
            {
              "pts": 1,
              "item": "Bias as an expectation over the discarded event, bounded by $\\|X\\|^2/B^2$"
            },
            {
              "pts": 1,
              "item": "Sign: downwards"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Show that $\\mathbb E\\|\\hat\\Sigma_B-\\mathbb E\\hat\\Sigma_B\\|\\le\\Big(\\sqrt{\\dfrac{2\\kappa rL}n}+\\dfrac{bL}{3n}\\Big)\\|\\Sigma\\|$. Why is it important that the first term does not contain $b$?",
          "hints": [
            "Bound the matrix variance with part (a) and the norm with $B^2$."
          ],
          "solution": "<p>Let $\\Sigma_B=\\mathbb E\\tilde X\\tilde X^T$ and $Y_i=\\frac1n(\\tilde X_i\\tilde X_i^T-\\Sigma_B)$. Norm: $-\\Sigma_B\\preceq\\tilde X\\tilde X^T-\\Sigma_B\\preceq\\tilde X\\tilde X^T$, and both $\\|\\Sigma_B\\|$ and $\\|\\tilde X\\tilde X^T\\|$ are at most $B^2$. So $K'=B^2/n=b\\|\\Sigma\\|/n$. Variance: $\\mathbb E(\\tilde X\\tilde X^T-\\Sigma_B)^2\\preceq\\mathbb E\\|\\tilde X\\|^2\\tilde X\\tilde X^T\\preceq\\mathbb E\\|X\\|^2XX^T$, whose norm is at most $\\kappa\\operatorname{tr}(\\Sigma)\\|\\Sigma\\|=\\kappa r\\|\\Sigma\\|^2$ by (a). So $\\sigma^2\\le\\kappa r\\|\\Sigma\\|^2/n$. Insert both.</p><p>The leading term is fixed by fourth moments. The truncation level appears only in the second term, which is divided by $n$. So $b$ may be taken large, which keeps the bias small. If the variance were bounded by $B^2\\operatorname{tr}\\Sigma$ instead, the leading term would grow with $b$ and the rate would be worse.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Norm bound $B^2/n$"
            },
            {
              "pts": 2,
              "item": "Variance bound through part (a)"
            },
            {
              "pts": 1,
              "item": "Remark on why $b$ is absent from the leading term"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Choose $b$ to balance the bias with the last term and show that the total relative error is at most $\\Big(\\sqrt2+\\dfrac2{\\sqrt3}\\Big)\\sqrt{\\dfrac{\\kappa rL}n}$. Compare with the bound for vectors of bounded length.",
          "hints": [
            "Minimise $\\frac{\\kappa r}b+\\frac{bL}{3n}$ over $b$."
          ],
          "solution": "<p>The minimum of $\\frac{\\kappa r}b+\\frac{bL}{3n}$ is at $b=\\sqrt{3\\kappa rn/L}$ and equals $2\\sqrt{\\frac{\\kappa rL}{3n}}$. Add $\\sqrt{2\\kappa rL/n}$: total $\\big(\\sqrt2+\\frac2{\\sqrt3}\\big)\\sqrt{\\kappa rL/n}\\approx2.57\\sqrt{\\kappa rL/n}$. This is the rate of Theorem 5.6.1 with the kurtosis $\\kappa$ in the place of $K^2$, although $\\|X\\|$ is unbounded. The estimator depends on $n$: more data, higher threshold.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Optimal $b$ and the minimum"
            },
            {
              "pts": 1,
              "item": "Total and the comparison $\\kappa\\leftrightarrow K^2$"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "For the multivariate $t_\\nu$ the kurtosis of every projection is $\\kappa=3\\frac{\\nu-2}{\\nu-4}$. Take $\\nu=5$, $\\Sigma=I$, $p=100$, $n=1000$. Compute $\\kappa$ and the threshold for $\\|X\\|^2$ as a multiple of its mean. In a simulation this discarded about $0.5\\%$ of the days and lowered the median error from $1.9$ to $1.0$. Name two reasons why the gain on real returns may be smaller.",
          "hints": [
            "$r=p=100$, $L=\\log200=5.298$, $\\operatorname{tr}\\Sigma=100$."
          ],
          "solution": "<p>$\\kappa=3\\cdot\\frac31=9$. $b=\\sqrt{3\\cdot9\\cdot100\\cdot1000/5.298}=714$, so $B^2=714$ against a mean of $\\|X\\|^2$ of $100$: days with more than $7.1$ times the average squared length are dropped.</p><p>Reasons, any two: (i) $\\kappa$, $r$ and $\\|\\Sigma\\|$ are unknown and must be estimated from the same fat-tailed data; for $\\nu\\le4$ the kurtosis does not exist. (ii) With a dominant market $r$ is small, so there is less to gain relative to $\\|\\Sigma\\|$. (iii) Large days come in clusters and with different correlations, so the independent, identically distributed setting fails, and the discarded days are part of the risk one wants to forecast.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\kappa=9$ and $b\\approx714$"
            },
            {
              "pts": 1,
              "item": "Threshold about 7 times the mean"
            },
            {
              "pts": 1,
              "item": "Two valid reasons"
            }
          ]
        }
      ],
      "takeaway": "Truncation exchanges a small, known-sign bias for control of the largest day. With the right level, bounded kurtosis is as good as a bounded norm, up to constants."
    },
    {
      "id": "hds-cov-x6",
      "title": "How many days does a risk model need?",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "HDP Remark 4.7.2 (sample complexity), with the asymptotic constant",
        "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Gaussian daily returns, 252 days a year, $p=500$ stocks. For the sample covariance matrix use the limit $\\sup_w\\big|\\frac{w^T\\hat\\Sigma w}{w^T\\Sigma w}-1\\big|\\approx2\\sqrt\\gamma+\\gamma$ with $\\gamma=p/n$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Solve for the number of days as a function of the tolerated relative variance error $\\epsilon$. Evaluate for $\\epsilon=0.5,0.2,0.1$, in years. Check that your formula agrees with the order $p/\\epsilon^2$ of the theorem for small $\\epsilon$ and find the constant.",
          "hints": [
            "$2\\sqrt\\gamma+\\gamma=(1+\\sqrt\\gamma)^2-1$."
          ],
          "solution": "<p>$(1+\\sqrt\\gamma)^2=1+\\epsilon$ gives $\\sqrt\\gamma=\\sqrt{1+\\epsilon}-1$ and $n=\\dfrac p{(\\sqrt{1+\\epsilon}-1)^2}$.</p><table><thead><tr><th>$\\epsilon$</th><th>$n/p$</th><th>$n$</th><th>years</th></tr></thead><tbody><tr><td>0.5</td><td>19.8</td><td>9,899</td><td>39</td></tr><tr><td>0.2</td><td>109.8</td><td>54,886</td><td>218</td></tr><tr><td>0.1</td><td>419.8</td><td>209,881</td><td>833</td></tr></tbody></table><p>For small $\\epsilon$, $\\sqrt{1+\\epsilon}-1\\approx\\epsilon/2$, so $n\\approx4p/\\epsilon^2$: the theorem's order with constant $4$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Formula for $n$"
            },
            {
              "pts": 1,
              "item": "The three values"
            },
            {
              "pts": 1,
              "item": "Limit $4p/\\epsilon^2$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "For one portfolio fixed in advance, how many days give a relative standard error of $10\\%$ for its variance? Explain in two sentences the gap to part (a).",
          "hints": [
            "$w^T\\hat\\Sigma w/w^T\\Sigma w\\sim\\chi_n^2/n$."
          ],
          "solution": "<p>$\\operatorname{Var}(\\chi_n^2/n)=2/n$, so $\\sqrt{2/n}=0.1$ gives $n=200$ days, whatever $p$ is. Part (a) asks for accuracy in all directions simultaneously, which behaves like testing of the order of $e^{cp}$ portfolios. The factor between the two answers is about $2p$ (from $4p/\\epsilon^2$ against $2/\\epsilon^2$).</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "$n=200$ from the chi-square variance"
            },
            {
              "pts": 1,
              "item": "One direction against exponentially many; factor about $2p$"
            }
          ]
        },
        {
          "label": "c",
          "points": 5,
          "prompt": "Now assume $\\Sigma=\\mathcal BF\\mathcal B^T+D$ with <em>known</em> exposures $\\mathcal B$ to $k=5$ factors and diagonal $D$. The factor returns and the residuals are observed and independent, and $F$ and the 500 entries of $D$ are estimated by sample moments. Show that the relative error of every portfolio variance is at most the larger of the relative error of $\\hat F$ (as in (a) with $p=5$) and the largest relative error among the 500 residual variances. How many days does $\\epsilon=0.1$ need for $\\hat F$? Estimate the residual part at that $n$ with $\\mathbb E\\max_{j\\le N}|Z_j|\\le\\sqrt{2\\log(2N)}$ for standard normals. What has been paid for the improvement?",
          "hints": [
            "Split $w^T(\\hat\\Sigma-\\Sigma)w$ into two parts and bound each by its own true variance."
          ],
          "solution": "<p>Let $x=\\mathcal B^Tw$. If $|x^T\\hat Fx-x^TFx|\\le\\epsilon_F\\,x^TFx$ for all $x$ and $|\\hat D_{jj}-D_{jj}|\\le\\epsilon_DD_{jj}$ for all $j$, then $|w^T(\\hat\\Sigma-\\Sigma)w|\\le\\epsilon_Fx^TFx+\\epsilon_Dw^TDw\\le\\max(\\epsilon_F,\\epsilon_D)\\,w^T\\Sigma w$.</p><p>Factor part: $n=5\\cdot419.8=2{,}099$ days, about $8.3$ years, against $833$. (The limit formula is slightly pessimistic for so few factors: the simulated mean error is $0.085$.) Residual part: each $\\hat D_{jj}/D_{jj}-1$ is approximately normal with standard deviation $\\sqrt{2/2099}=0.0309$. The maximum over $500$ is at most about $0.0309\\sqrt{2\\log1000}=0.0309\\cdot3.717=0.115$. (Simulated mean: $0.101$.) So about eight years give roughly $10\\%$ for all portfolios.</p><p>Price: the bound is relative to the model's $\\Sigma$. If exposures are wrong or residuals are correlated, a bias remains that no amount of data removes, and it is largest for portfolios hedged against the five factors.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Decomposition and the maximum bound"
            },
            {
              "pts": 1,
              "item": "2,099 days or 8.3 years"
            },
            {
              "pts": 1,
              "item": "Residual part about 0.115"
            },
            {
              "pts": 1,
              "item": "Model bias as the price"
            }
          ]
        }
      ],
      "takeaway": "Uniform accuracy costs about 4p/ε² observations. Structure replaces p by the number of factors plus a logarithm, and turns variance into model risk."
    }
  ]
}
);
