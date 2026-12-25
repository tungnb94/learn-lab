LAB.extend("hds-boot", {
  "questions": [
    {
      "id": "hds-boot-q1",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A strategy report says: “Daily P&amp;L has no significant autocorrelation, and the automatic block-length rule applied to P&amp;L returns a value near 1. We therefore resampled single days, 10,000 times, and give 95% intervals for (i) the mean, (ii) the volatility, (iii) the Sharpe ratio, (iv) the beta to the market and (v) the maximum drawdown.”</p><ol><li>For each of the five, decide whether resampling single days is acceptable. Write down the influence value wherever there is one.</li><li>For the daily Sharpe ratio $S=0.05$ and squared standardised returns whose long-run variance is $11.5$ times their variance, estimate how much the clustering changes the standard error. Kurtosis is $3.4$.</li><li>Rewrite the paragraph so that it is correct.</li></ol>",
      "whyItMatters": "One block length for a whole report is common practice. The same data need different blocks for different statistics, and the diagnosis takes one line per statistic.",
      "hints": [
        "Mean: $r_t-\\mu$. Variance: $(r_t-\\mu)^2-\\sigma^2$. Sharpe ratio: $\\psi_t=z_t-\\frac S2(z_t^2-1)$. Beta: $(m_t-\\mu_m)e_t/\\sigma_m^2$.",
        "The part of $\\psi_t$ that clusters is multiplied by $S/2$. Square it.",
        "Is the maximum drawdown close to a mean of anything? What does shuffling days do to the sequence of bad days?"
      ],
      "keyPoints": [
        "Mean: acceptable. Only the autocorrelations of returns matter, and they are near zero.",
        "Volatility: not acceptable. The influence values are squared returns, which are strongly autocorrelated. The standard error is too small by about $\\sqrt{11.5}\\approx3.4$ in this example.",
        "Sharpe ratio: nearly acceptable at daily frequency. $V\\approx1+\\frac{S^2}4(\\kappa-1)\\cdot11.5=1+0.000625\\cdot2.4\\cdot11.5\\approx1.02$, against $1.0015$ without clustering. The correction is about 1% of the standard error. It grows with $S^2$, so check it again for high Sharpe ratios and long horizons.",
        "Beta: the influence value is a product of market return and residual. It is uncorrelated over time if the regression is well specified, but its variance clusters together with the volatility of the market. The block length must be chosen from this product, and its autocorrelations must be looked at.",
        "Maximum drawdown: not a smooth function of means. It depends on the order of the days, and shuffling destroys volatility clustering, so the resampled drawdowns are too mild. Even blocks shorter than a drawdown episode understate it. A simulated model of the P&L is the better tool, with its assumptions stated.",
        "A correct paragraph names a block length for each statistic, the series from which it was chosen, and the result at half and twice the length."
      ],
      "followUps": [
        "The strategy holds positions for 20 days and P&L is smooth because of slow price updates. Which of your five answers change?",
        "Would 100,000 resamples have helped any of the five?"
      ],
      "source": {
        "label": "Politis & White (2004), §3-4; Ledoit & Wolf (2008), §3",
        "url": "https://mathweb.ucsd.edu/~politis/SBblock-revER.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-boot-q2",
      "type": "counterexample",
      "difficulty": 3,
      "prompt": "<p>A researcher signs every spread after seeing its mean and reports: “the size of the spread is $|\\bar X_n|$, and here is its bootstrap interval”. Let $X_t$ be independent with mean $\\mu$ and variance $1$, and $T_n=|\\bar X_n|$.</p><ol><li>Show that for $\\mu\\ne0$ the bootstrap for $\\sqrt n(T_n-|\\mu|)$ is consistent.</li><li>For $\\mu=0$ find the limit law of $\\sqrt n\\,T_n$, and the limit of the bootstrap law of $\\sqrt n(T_n^*-T_n)$ given $\\sqrt n\\bar X_n\\to Z$ (in law). Why is the second one random?</li><li>The lower confidence bound is $T_n-q^*/\\sqrt n$ with $q^*$ the bootstrap 95% quantile. With what probability does it exclude the true value $0$?</li><li>Repair the procedure in two different ways.</li></ol>",
      "whyItMatters": "The failure appears whenever a parameter sits at a kink: absolute values, maxima of strategies that tie, constraints such as non-negative weights. It is also the reason for the recentring step in the test for superior predictive ability.",
      "hints": [
        "Away from zero the absolute value is a linear function with slope ±1.",
        "$\\sqrt n\\bar X_n^*=\\sqrt n\\bar X_n+\\sqrt n(\\bar X_n^*-\\bar X_n)$, and the second term is approximately an independent $N(0,1)$ variable $W$.",
        "You need the 95% quantile of $|z+W|-|z|$ for fixed $z$. It is $1.96$ for $z=0$ and already $1.65$ for $z=1$."
      ],
      "keyPoints": [
        "$\\mu\\ne0$: with probability tending to one $\\bar X_n$ and $\\bar X_n^*$ have the sign of $\\mu$, so $T_n-|\\mu|=\\pm(\\bar X_n-\\mu)$ and the result for means applies.",
        "$\\mu=0$: truth $|Z|$, with 95% quantile $1.96$. Bootstrap: the law of $|z+W|-|z|$ with $z$ the realised value of $\\sqrt n\\bar X_n$. It depends on $z$, which does not settle down as $n$ grows, so the bootstrap law stays random.",
        "The bound excludes $0$ when $|Z|\\gt q^*(Z)$. For $|z|\\ge1$, $q^*(z)\\approx1.645$. So this happens when $|Z|\\gt1.645$, with probability $10\\%$, twice the nominal rate, at every sample size.",
        "Repair 1: resample $m$ observations with $m\\to\\infty$, $m/n\\to0$, or use subsampling. Then $\\sqrt m\\,\\bar X_n\\to0$ and the centre is right to the needed order.",
        "Repair 2: do inference for $\\mu$ itself, where the statistic is linear, and transform the interval at the end. For a test of $\\mu=0$, impose the null: use the quantiles of $\\sqrt n|\\bar X_n^*-\\bar X_n|$, which gives $1.96$.",
        "A third idea, choosing the sign from the data and treating it as known, is exactly what fails near zero."
      ],
      "followUps": [
        "What happens for $\\mu=c/\\sqrt n$? Can any procedure learn $c$ from the data?",
        "Two strategies tie for the best mean. Write the bootstrap of the maximum as the same problem."
      ],
      "source": {
        "label": "Romano & Wolf (2003 working paper), Scenario 3.2 and the remarks on subsampling",
        "url": "https://econ-papers.upf.edu/papers/712.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-boot-q3",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>The rule $b\\propto n^{1/3}$ minimises the mean square error of the variance estimate. Suppose you care about the coverage of $\\bar X_n\\pm z\\hat\\sigma_b/\\sqrt n$, $z=1.96$. Treat $\\bar X_n$ as normal and independent of $\\hat\\sigma_b^2=\\sigma_\\infty^2(1+e)$, with $e$ small.</p><ol><li>Expand the coverage to second order in $e$ and express the loss through $\\mathbb E e$ and $\\mathbb E e^2$.</li><li>Insert, for circular blocks, the bias $-\\frac{G}{b\\sigma_\\infty^2}-\\frac bn$ and the variance $\\frac43\\frac bn$. Which powers of $b$ appear? Find the best $b$ and the size of the loss at the best $b$.</li><li>Evaluate for an AR(1) with $\\rho=0.5$ and $n=250,1000,4000$. Compare with the block length that minimises the mean square error.</li><li>What happens to your result when $G\\lt0$?</li></ol>",
      "whyItMatters": "It explains why modern recommendations for robust standard errors use far wider windows than the classical rule, and why the best block length depends on what you will do with the variance.",
      "hints": [
        "Coverage given $e$ is $f(e)=2\\Phi(z\\sqrt{1+e})-1$. Compute $f'(0)$ and $f''(0)$.",
        "The bias enters linearly here, but squared in the mean square error. That changes the balance.",
        "For AR(1), $\\frac G{\\sigma_\\infty^2}=\\frac{2\\rho}{1-\\rho^2}$."
      ],
      "keyPoints": [
        "$f'(0)=z\\varphi(z)$ and $f''(0)=-\\frac12z\\varphi(z)(1+z^2)$. So the loss is $z\\varphi(z)\\big[-\\mathbb Ee+\\frac{1+z^2}4\\mathbb Ee^2\\big]$ with $z\\varphi(z)=0.115$.",
        "Both the noise and the estimated mean cost a term of order $\\frac bn$: loss $\\approx0.115\\big[\\frac{G}{\\sigma_\\infty^2b}+\\big(1+\\frac43\\cdot1.21\\big)\\frac bn\\big]=0.115\\big[\\frac{G}{\\sigma^2_\\infty b}+2.61\\,\\frac bn\\big]$, dropping squares of the bias.",
        "Best $b=\\sqrt{\\frac{G}{\\sigma_\\infty^2}\\cdot\\frac{n}{2.61}}$, of order $n^{1/2}$ and not $n^{1/3}$. The loss at this point is of order $n^{-1/2}$.",
        "$\\rho=0.5$, $G/\\sigma_\\infty^2=\\frac43$: $b=11,\\,23,\\,45$ and predicted coverage $92.3\\%,\\,93.6\\%,\\,94.3\\%$. The mean-square rule gives $8.7,\\,13.9,\\,22$. Simulated coverage at the predicted $b$ was $91.6\\%$, $93.6\\%$ and $94.4\\%$ (20,000, 20,000 and 10,000 series): the expansion is close, and a little optimistic at $n=250$. At the mean-square block lengths $9$, $14$ and $22$ the simulated coverage was $91.5\\%$, $93.5\\%$ and $94.0\\%$, so the gain from the longer blocks is real but small: the loss is flat near its minimum.",
        "For $G\\lt0$ the bias is upwards and offsets the noise. The linear terms can cancel at $\\frac{|G|}{\\sigma^2_\\infty b}=2.61\\frac bn$, so a block length with almost exact coverage exists. This is luck of the sign, not a property of the method.",
        "Lazarus et al. (2018) recommend a Newey-West truncation of $1.3\\sqrt n$, together with critical values that already account for the noise. The order $n^{1/2}$ is the same. The expansion here is a heuristic, since the theorems behind the bias and variance formulas ask for $b=o(n^{1/2})$."
      ],
      "followUps": [
        "Repeat the calculation for an interval whose critical value already corrects for the noise. Which term survives, and what does it say about the best window?",
        "The studentised block bootstrap became conservative for b = 40 and n = 250. Which assumption of this calculation does it violate?"
      ],
      "source": {
        "label": "Lazarus, Lewis, Stock & Watson (2018), HAR Inference: Recommendations for Practice",
        "url": "https://ideas.repec.org/a/taf/jnlbes/v36y2018i4p541-559.html",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-boot-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>The daily P&amp;L of a short-term reversal strategy behaves like an AR(1) with $\\rho=-0.4$. You have $n=250$ days and build nominal 95% intervals $\\bar X_n\\pm1.96\\,\\hat\\sigma_b/\\sqrt n$ with circular blocks.</p><ol><li>Before computing: is the ordinary bootstrap interval too short or too long? By what factor?</li><li>Predict the direction in which coverage moves as $b$ goes through $1,2,5,10,25,50$. Does it cross 95%?</li><li>Then compute the limits you can and compare with the simulated values in the key points.</li><li>The strategy looks insignificant with ordinary standard errors and significant with blocks of 5. Which one do you believe, and what else would you check?</li></ol>",
      "whyItMatters": "Everyone remembers that dependence makes standard errors too small. With negative autocorrelation it is the reverse, and a real effect can be thrown away.",
      "hints": [
        "$R(0)/\\sigma_\\infty^2=\\frac{1-\\rho}{1+\\rho}$.",
        "$G$ has the sign of $\\rho$ here. The estimated mean always pushes the variance down.",
        "Two forces: the upward bias fades like 1/b, the downward bias and the noise grow like b/n."
      ],
      "keyPoints": [
        "Too long: $\\frac{1-\\rho}{1+\\rho}=\\frac{1.4}{0.6}=2.33$ in variance, $1.53$ in length. Coverage tends to $2\\Phi(1.96\\cdot1.53)-1=99.7\\%$.",
        "Coverage falls through the nominal level. Simulation, 40,000 series: $99.7\\%$, $97.7\\%$, $96.3\\%$, $94.9\\%$, $92.4\\%$, $88.5\\%$ for $b=1,2,5,10,25,50$. The exact mean of $\\hat\\sigma_b^2/\\sigma_\\infty^2$ goes $2.33,\\,1.40,\\,1.18,\\,1.06,\\,0.94,\\,0.82$.",
        "With negative autocorrelation short blocks are the safe side for size and the bad side for power. With positive autocorrelation it is the other way round. A sensitivity table over b therefore moves in a direction that tells you the sign.",
        "The best block length for the mean square error is about $7$, and the error at $b=5$ is on the conservative side, so the result with blocks is credible as a statement about this series.",
        "Check why the P&L reverses. Bid-ask bounce in marks and stale prices create negative autocorrelation that no one can trade, and the mean must be computed after costs. The standard error answers only the question about the mean of the recorded series."
      ],
      "followUps": [
        "Is the Sharpe ratio per day affected in the same way? And the annualised one, with the square-root-of-252 rule?",
        "How would you present this to someone who says that you searched for a standard error that gives significance?"
      ],
      "source": {
        "label": "Politis & White (2004), Theorem 3.1 and the simulations with ρ = −0.4; corrected in 2009",
        "url": "https://mathweb.ucsd.edu/~politis/PAPER/SBblockCORRECTION.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-boot-q5",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Which blocks: fixed length on a circle, or geometric lengths (stationary bootstrap)? After the 2009 correction the circular bootstrap has a mean square error of $(2/3)^{2/3}\\approx0.76$ times that of the stationary one, each at its own best block length. Yet the stationary bootstrap is the default in the data-snooping literature.</p><ol><li>Make the strongest case for each side.</li><li>Translate the factor $0.76$ into something a user feels: the error of a standard error, the length and the coverage of an interval.</li><li>One argument says that random lengths make the result less sensitive to a wrong $b$. How would you test it? Check it against this table of root mean square errors for an AR(1), $\\rho=0.5$, $n=500$ (truth $4$): circular $1.15,\\,0.87,\\,0.99,\\,1.43$ and stationary $1.09,\\,0.98,\\,1.16,\\,1.59$ for $b=5,10,20,50$.</li><li>When would the choice change your conclusion?</li></ol>",
      "whyItMatters": "The choice is often defended with a theorem that turned out to have a wrong constant, or with stationarity as if it were an end in itself. The exercise is to find the size of the difference before taking a side.",
      "hints": [
        "The root of 0.76 is what matters for a standard deviation, and a standard error is again a square root of the variance.",
        "Compare the two rows column by column, and then compare how fast each row rises away from its minimum.",
        "Think about studentising: in which scheme do you know the block boundaries and have blocks of equal length?"
      ],
      "keyPoints": [
        "For circular blocks: smaller variance constant (4/3 against 2). Blocks of equal length give the natural standard error of a resample from its block sums, which the studentised Sharpe test needs. Every date has the same chance, as in the stationary scheme.",
        "For the stationary bootstrap: the resample is a stationary series given the data, so theorems for stationary mixing series can be applied to it, and statistics that depend on neighbouring dates see no seams at fixed positions. Hansen prefers it for snooping tests because the advantage of fixed blocks presupposes a good block length, which is hard to choose for very many candidates at once.",
        "Size: a root mean square error ratio of $\\sqrt{0.763}=0.87$ for the variance, and about half of the relative error for the standard error. If the variance has a relative error of 22–25%, the standard error has 11–12%. For the interval the difference is small against the undercoverage that both share.",
        "The table does not support the sensitivity argument. The stationary scheme is better only for blocks that are too short; for b = 10, 20 and 50 it is worse, and it does not rise more slowly. In a single design this settles nothing, but it shows that the argument needs evidence.",
        "The first published comparison was much less favourable to the stationary bootstrap because of an error in its variance constant. Decisions made on that number should be revisited.",
        "The choice rarely changes a conclusion. The block length, studentising and the list of candidates matter more. If the two schemes disagree, the number of effective blocks is too small for either."
      ],
      "followUps": [
        "Construct a statistic for which the seams of fixed blocks matter visibly.",
        "The tapered block bootstrap down-weights the ends of each block. Which of the two terms in the mean square error does this attack?"
      ],
      "sides": [
        {
          "position": "Use circular blocks of fixed length: smaller error at the best block length, and a natural standard error for studentising.",
          "refs": [
            {
              "label": "Patton, Politis & White (2009), Correction to Automatic Block-Length Selection",
              "url": "https://mathweb.ucsd.edu/~politis/PAPER/SBblockCORRECTION.pdf"
            },
            {
              "label": "Ledoit & Wolf (2008), §3.2",
              "url": "http://www.ledoit.net/jef_2008pdf.pdf"
            }
          ]
        },
        {
          "position": "Use the stationary bootstrap: the resample is stationary, and its efficiency loss is far smaller than once believed and depends on a block length nobody knows.",
          "refs": [
            {
              "label": "Politis & Romano, technical report 92-49, §5",
              "url": "https://mathweb.ucsd.edu/~politis/PAPER/tr92-49purdue.pdf"
            },
            {
              "label": "Hansen (2005), §3",
              "url": "https://reinhardhansen.github.io/papers/2005Hansen-SPA-JBES.pdf"
            },
            {
              "label": "Nordman (2009)",
              "url": "https://arxiv.org/abs/0903.0474"
            }
          ]
        }
      ],
      "source": {
        "label": "Patton, Politis & White (2009), Correction",
        "url": "https://mathweb.ucsd.edu/~politis/PAPER/SBblockCORRECTION.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-boot-q6",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Your team tried 200 variants of a signal over two years of research. Each variant is a long-short portfolio with a 20-day holding period, formed daily, so positions overlap. Histories start between 2005 and 2015. Many variants are near copies of each other, a few are erratic. The best has an annual Sharpe ratio of $1.1$ net of costs. Design the test that decides whether it deserves capital.</p><ol><li>State the null hypothesis and the benchmark. What exactly is resampled?</li><li>Choose the statistic, the centring and the block length, with reasons.</li><li>Deal with the unequal histories. Give two options and their costs.</li><li>Say what the test cannot see, and what evidence you would add.</li></ol>",
      "whyItMatters": "All the ingredients of the module are needed at once, and most of the damage is done by decisions made before the first resample is drawn.",
      "hints": [
        "Resample dates, never variants or stock-days. Daily returns of the overlapping book already contain the 20-day structure.",
        "Erratic variants argue for a studentised maximum. Hopeless ones argue for recentring.",
        "A variant that starts in 2015 has no value on resampled dates from 2008. What do you do with a mean over missing dates?"
      ],
      "keyPoints": [
        "Null: no variant has a positive mean of net daily return relative to the benchmark (cash, or the current production book if the question is an addition). The benchmark must be fixed before looking.",
        "Resample rows of the matrix dates × variants, the same dates for all, including every abandoned variant. The correlation of near copies is then used automatically and costs nothing.",
        "Use daily returns of the actual overlapping portfolio, not overlapping 20-day returns. Their autocorrelation is usually modest. Choose b from the influence series of the leading variants, take the larger ones, and report half and twice the value.",
        "Statistic: the maximum of studentised means, or of studentised Sharpe ratios if leverage differs between variants. Recentre only clearly bad variants with the log-log threshold. Continue with StepM if a list of winners is wanted.",
        "Unequal histories. Common window from 2015: valid and simple, but it loses ten years. Full window with means over the available dates and standard errors to match: keeps the data, but each resample has a random number of dates per variant, so standard errors must be recomputed in each, and early dates carry few variants. The test then also assumes that the mean is stable over both periods.",
        "Blind spots: variants that were tried and not stored, choices taken from published papers that used the same data, the sequence of trials in which each step looked at earlier results, costs and capacity, and a change of regime. Add a genuine holdout or live paper trading, a cost stress, and an economic reason for the best variant."
      ],
      "followUps": [
        "The test does not reject. The head of research says that proves the signal is worthless. Answer in three sentences, with a power calculation.",
        "How does the answer change if the 200 variants came from an automated search that proposed 50,000 formulas and kept 200?"
      ],
      "source": {
        "label": "Hansen (2005) and Romano & Wolf (2003) as tools; the case is our own",
        "url": "https://reinhardhansen.github.io/papers/2005Hansen-SPA-JBES.pdf",
        "relation": "original"
      }
    },
    {
      "id": "hds-boot-q7",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>Four objects from different courses: the circular block bootstrap variance of a mean, the Newey-West estimator, the method of batch means for simulation output, and the variance ratio of $b$-day to one-day returns.</p><ol><li>Show that the first is exactly $\\frac1b$ times the variance of overlapping (circular) $b$-day sums.</li><li>Derive from this the relation to the other three. Which are identical up to edge effects, and which differs, and in what constant?</li><li>So what does a variance ratio test tell you about your ordinary standard error of the mean?</li><li>Use it on the rule “annual volatility = daily volatility × √252”. What does the rule assume, and which of the four objects checks it?</li></ol>",
      "whyItMatters": "Seeing one quantity behind four names lets you carry results across: a bias formula from one, a rate from another, an intuition from the third.",
      "hints": [
        "One block sum, centred, has mean square $\\frac1n\\sum_i(\\sum_{j\\lt b}(X_{i+j}-\\bar X))^2$.",
        "Batch means cuts the series into n/b blocks that do not overlap.",
        "Divide $\\hat\\sigma_b^2$ by $\\hat R(0)$."
      ],
      "keyPoints": [
        "Given the data, a random block sum takes $n$ equally likely values, the overlapping $b$-day sums. The bootstrap total is a sum of $n/b$ independent ones, so $\\hat\\sigma_b^2=\\frac1b\\cdot\\frac1n\\sum_i(\\text{centred }b\\text{-day sum})_i^2$.",
        "Expanding the square gives triangular weights $1-\\frac{|k|}b$: Newey-West with $b-1$ lags, up to wrap-around terms.",
        "Batch means uses only every $b$-th of these sums. Same expectation, but fewer and nearly independent terms: about $n/b$ squared normals give a variance of $2\\frac bn\\sigma_\\infty^4$, against $\\frac43\\frac bn\\sigma_\\infty^4$ with overlap. By Nordman's result this is also the constant of the stationary bootstrap.",
        "The variance ratio is $\\hat\\sigma_b^2/\\hat R(0)$. It equals the squared ratio of the block standard error to the ordinary one. A variance ratio of $1.5$ says that the ordinary standard error of the mean is too small by $\\sqrt{1.5}=1.22$.",
        "The √252 rule assumes a variance ratio of one at one year. With 250 overlapping days per year of data and few independent years, the estimate of that ratio is very noisy: the number of independent blocks is the number of years.",
        "Results travel: the bias $-G/b$ and the best $b\\propto n^{1/3}$ hold for all of them. So does the limitation: none can see dependence beyond $b$ lags."
      ],
      "followUps": [
        "Which positive quantity can the plain truncated sum of autocovariances fail to be, and why can the block version not fail in this way?",
        "Replace the mean by a Sharpe ratio. Which series enters the variance ratio now?"
      ],
      "source": {
        "label": "Our own synthesis; block variance as in Politis & White (2004), §3, constants from Nordman (2009)",
        "url": "https://arxiv.org/abs/0903.0474",
        "relation": "original"
      }
    },
    {
      "id": "hds-boot-q8",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>Two groups test the same trading rule against buy-and-hold with the same ten years of data. Group A tests a family of 40 related rules and reports a Reality Check p-value of 0.02. Group B adds 160 “robustness” variants, among them leveraged and contrarian versions, and reports 0.61 for the same best rule. Group B concludes: “After proper control for data snooping the effect disappears.”</p><ol><li>Give two mechanisms that raise the p-value: one legitimate and one an artefact. How do you tell them apart from the resampled output?</li><li>What would the studentised statistic and the recentring do to each mechanism?</li><li>Criticise the sentence “the effect disappears”. What does a p-value of 0.61 mean here?</li><li>Group A may be wrong too. What must you know about its 40 rules?</li></ol>",
      "whyItMatters": "The same data and the same method give opposite conclusions because of a list that nobody inspects. You need to be able to audit such a list from either side.",
      "hints": [
        "More chances to be lucky is one reason. A few very volatile candidates that set the critical value is another.",
        "For each resample record which candidate attains the maximum.",
        "Think of power, and of who chose the list, when, and after seeing what."
      ],
      "keyPoints": [
        "Legitimate: 200 rules offer more chances of a lucky maximum than 40. For equally volatile candidates the critical value rises slowly, roughly like the square root of the logarithm of the effective number of rules. That alone does not turn 0.02 into 0.61.",
        "Artefact: leveraged variants have a large volatility, and contrarian ones have clearly negative means. The Reality Check gives all of them mean zero, and the leveraged ones dominate the maximum. Diagnosis: the frequency with which each candidate attains the maximum over the resamples. If a handful of leveraged rules account for most of them, it is the artefact.",
        "Studentising puts leveraged copies on the scale of their original: measured against cash, a leveraged copy of a rule has the same t statistic and costs nothing (against buy-and-hold this holds only roughly, since the benchmark is not leveraged with it). Recentring removes the contrarian rules that are clearly bad. Neither removes the legitimate cost of real extra trials.",
        "A p-value of 0.61 means no evidence against the null by this test. It is not evidence for the null. With a statistic whose power can be driven to zero by the added rules, it says almost nothing. In Hansen's inflation example the two tests gave about 0.96 and 0.10 on the same forecasts.",
        "Group A: was the family fixed before the data were seen, or are these the 40 survivors of a larger search? A p-value over survivors is invalid, and no recentring can repair it. Ask for the research log, and for the rules tested in the literature on the same data.",
        "A fair comparison: all rules ever tried by either group, studentised and recentred, with the lower, consistent and upper p-values reported side by side. A large gap between the outer two signals many bad candidates."
      ],
      "followUps": [
        "Could a dishonest researcher exploit the recentring step by adding candidates? Look for an attack on the studentised, recentred test.",
        "How would you prove that a list of 200 rules is complete?"
      ],
      "source": {
        "label": "Hansen (2005), §2.3 and §5",
        "url": "https://reinhardhansen.github.io/papers/2005Hansen-SPA-JBES.pdf",
        "relation": "motivated by"
      }
    }
  ],
  "projects": [
    {
      "id": "hds-boot-p3",
      "title": "Replicating Ledoit and Wolf: which Sharpe test keeps its promise?",
      "level": "replication",
      "hours": "8–14",
      "paper": {
        "label": "Ledoit & Wolf (2008) — Robust performance hypothesis testing with the Sharpe ratio",
        "url": "http://www.ledoit.net/jef_2008pdf.pdf"
      },
      "goal": "Reproduce the size study of the paper for the normal formula, HAC and the studentised block bootstrap, and explain each entry of the table by the asymptotic variance of the influence series. You should finish able to say, for a pair of return series in front of you, which of the three standard errors you would trust.",
      "data": "None for the main part. Pairs of returns with 120 dates, mean 1, variance 1 and correlation 0.5: normal or t with 6 degrees of freedom (elliptical, and with independent components), independent over time or AR(1) with coefficient 0.2. The paper also has GARCH designs.",
      "steps": [
        "Compute by hand the asymptotic variance of the Sharpe difference in the designs you can do in closed form, and from it the limiting size of the normal-formula test. Write the numbers down before simulating.",
        "Simulate the normal-formula test at n = 120 with at least 10,000 repetitions and at n = 2,000 with a few thousand. Compare with your limits.",
        "Implement a HAC standard error, applied to the scalar influence series, with a quadratic-spectral kernel, automatic bandwidth and AR(1) prewhitening. Check on one long series that it agrees with the closed form.",
        "Implement the studentised circular block bootstrap with a natural standard error for each resample. Vectorise over resamples. Use 499 resamples and block lengths 1, 2, 4 and 8.",
        "Break it on purpose: use one common standard error for all resamples, and separately resample the two strategies independently. Measure what each error does to size.",
        "Implement the calibration of the block length for a handful of samples and look at how variable the chosen block is.",
        "Optional: apply the three tests to two fund or factor return series from a public library, and explain any disagreement by the autocorrelations of the influence series."
      ],
      "deliverables": [
        "A table in the format of the paper's Table 1, with Monte Carlo errors",
        "A derivation page for the limiting sizes",
        "Half a page on the two deliberate errors"
      ],
      "acceptance": [
        "Hand calculation: $V=1.75$ (normal, independent), $2.5$ (elliptical $t_6$, independent), $2.875$ (independent $t_6$ components), $2.3125$ (normal, AR). Limiting size of the normal formula: 5%, 10.1%, 12.6% and 8.8%.",
        "Normal formula at n = 120, with 200,000 repetitions: 5.3% (normal, independent) and 9.1% (normal, AR); the paper has 5.0 and 9.5 from 5,000 repetitions. For $t_6$ the result depends on how the pair is built. Elliptical pairs (one common chi-square): 9.0% independent and 12.8% AR. Two independent $t_6$ variables mixed with the symmetric square root of the correlation matrix: 11.0% and 14.6%. The paper has 10.7 and 14.5 and does not describe its construction; report which one you used. At n = 2,000 the elliptical design gives about 9.7%, on its way to 10.1%.",
        "Prewhitened HAC: between 5% and 8% in all designs.",
        "Studentised bootstrap with block length 4: between 3.5% and 6% in all designs (ours: 3.8% to 5.2% with 3,000 repetitions). With block length 1 the AR designs stay near 8–9%. With one common standard error for all resamples the block-4 rates rise to about 5–8%. Resampling the two strategies separately changes them by less than one point, because each resample is still divided by its own standard error: explain why this does not make separate resampling acceptable.",
        "Every table entry carries its Monte Carlo standard error, and no conclusion rests on a difference smaller than two of them."
      ],
      "extensions": [
        "Add the GARCH designs of the paper and check whether they matter at these sample sizes.",
        "Replace the Sharpe ratio by the variance ratio of two strategies. Which entries of the table get worse, and why?",
        "Power: plot rejection rates against the true difference for ρ = 0.5 and ρ = 0.95."
      ]
    }
  ],
  "problems": [
    {
      "id": "hds-boot-x1",
      "title": "How many resamples, and what they cannot buy",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "Wasserman, All of Nonparametric Statistics, exercises 3.9 and 3.13",
        "url": "",
        "relation": "adapted from"
      },
      "stem": "<p>$X_1,\\dots,X_n$ are independent with mean $\\mu$, variance $\\sigma^2$ and kurtosis $\\kappa=\\mathbb E(X-\\mu)^4/\\sigma^4$. A resample $X_1^*,\\dots,X_n^*$ is drawn with replacement.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Now average over the data as well. Show that $\\operatorname{Cov}(X_1^*,X_2^*)=\\frac{\\sigma^2}n$ and $\\operatorname{Var}(\\bar X_n^*)=\\big(2-\\frac1n\\big)\\frac{\\sigma^2}n$. Explain the factor $2$ in one sentence.",
          "hints": [
            "Use the laws of total covariance and total variance, conditioning on the data."
          ],
          "solution": "<p>Given the data, $X_1^*$ and $X_2^*$ are independent with mean $\\bar X_n$. So $\\operatorname{Cov}(X_1^*,X_2^*)=0+\\operatorname{Var}(\\bar X_n)=\\frac{\\sigma^2}n$: they are independent given the data, and dependent without them.</p><p>$\\operatorname{Var}(\\bar X_n^*)=\\mathbb E\\operatorname{Var}^*(\\bar X_n^*)+\\operatorname{Var}(\\mathbb E^*\\bar X_n^*)=\\frac{\\mathbb E\\hat\\sigma^2}n+\\frac{\\sigma^2}n=\\frac{(n-1)\\sigma^2}{n^2}+\\frac{\\sigma^2}n=\\big(2-\\frac1n\\big)\\frac{\\sigma^2}n$.</p><p>The resample mean carries two errors of equal size: that of the sample around $\\mu$ and that of the resample around $\\bar X_n$. The bootstrap uses only the second one, as a picture of the first.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Covariance through the conditional mean"
            },
            {
              "pts": 1,
              "item": "Total variance with $\\mathbb E\\hat\\sigma^2=\\frac{n-1}n\\sigma^2$"
            },
            {
              "pts": 1,
              "item": "Two errors of equal size, only one is used"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "The bootstrap standard error is the sample standard deviation of $B$ values $T^*_1,\\dots,T_B^*$, whose conditional law is close to normal. Show that its relative Monte Carlo error is about $\\frac1{\\sqrt{2B}}$. Evaluate for $B=200$ and $B=5000$.",
          "hints": [
            "The variance of a sample variance of $B$ normal values is about $2s^4/B$. Then apply the delta method to the square root."
          ],
          "solution": "<p>Let $s^2=\\operatorname{Var}^*(T^*)$ and $\\hat s^2$ the sample variance of the $B$ values. For normal values $\\operatorname{Var}(\\hat s^2)\\approx\\frac{2s^4}B$. With $g(x)=\\sqrt x$, $g'(s^2)=\\frac1{2s}$, so $\\operatorname{sd}(\\hat s)\\approx\\frac1{2s}\\cdot s^2\\sqrt{\\frac2B}=\\frac s{\\sqrt{2B}}$.</p><p>$B=200$: $5\\%$. $B=5000$: $1\\%$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\operatorname{Var}(\\hat s^2)\\approx2s^4/B$"
            },
            {
              "pts": 1,
              "item": "Delta method to the standard deviation"
            },
            {
              "pts": 1,
              "item": "5% and 1%"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "For an interval you need the $2.5\\%$ quantile. The sd of a simulated $\\beta$ quantile is $\\sqrt{\\beta(1-\\beta)/B}\\,/f(q_\\beta)$. Evaluate it in units of $s$ for $B=1000$ and normal $T^*$. Which $B$ brings it down to $0.02s$?",
          "hints": [
            "$\\varphi(1.96)=0.0584$."
          ],
          "solution": "<p>$\\sqrt{0.025\\cdot0.975/1000}=0.00494$, divided by $\\varphi(1.96)/s=0.0584/s$: about $0.085\\,s$. The error falls like $B^{-1/2}$, so $B=1000\\cdot(0.0845/0.02)^2\\approx1.8\\cdot10^4$.</p><p>A quantile in the tail needs far more resamples than a standard error, because few resamples fall near it.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$0.085\\,s$"
            },
            {
              "pts": 1,
              "item": "About $18{,}000$ resamples"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "For the mean, the error from the data is that of $\\hat\\sigma$ around $\\sigma$. Its relative size is $\\sqrt{\\frac{\\kappa-1}{4n}}$. Evaluate for $n=250$ and $\\kappa=3$, then $\\kappa=10$. What follows for the choice of $B$?",
          "hints": [
            "Compare with the numbers in part b."
          ],
          "solution": "<p>$\\kappa=3$: $\\sqrt{\\frac2{1000}}=4.5\\%$. $\\kappa=10$: $\\sqrt{\\frac9{1000}}=9.5\\%$.</p><p>With one year of daily data the standard error itself is uncertain by $5$ to $10\\%$. A few hundred resamples already bring the Monte Carlo error to that size, and beyond a few thousand the extra precision is not visible in a standard error. Quantiles deserve more, as in part c. No $B$ reduces the $4.5$ or $9.5\\%$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "4.5% and 9.5%"
            },
            {
              "pts": 1,
              "item": "Data error is a floor that B cannot lower"
            }
          ]
        }
      ],
      "takeaway": "Take a few hundred to a few thousand resamples for a standard error and tens of thousands for a tail quantile. After that, the error that remains comes from the data."
    },
    {
      "id": "hds-boot-x2",
      "title": "The square of a mean: exact bootstrap variance, and its failure at zero",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Wasserman, All of Nonparametric Statistics, exercise 3.3",
        "url": "",
        "relation": "adapted from"
      },
      "stem": "<p>$T_n=\\bar X_n^2$, $n$ independent observations. Let $\\hat\\alpha_k=\\frac1n\\sum_i(X_i-\\bar X_n)^k$ and $D=\\bar X_n^*-\\bar X_n$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Derive the exact bootstrap variance $$\\operatorname{Var}^*(T_n^*)=\\frac{4\\bar X_n^2\\hat\\alpha_2}n+\\frac{4\\bar X_n\\hat\\alpha_3}{n^2}+\\frac{\\hat\\alpha_4}{n^3}+\\frac{(2n-3)\\hat\\alpha_2^2}{n^3}.$$",
          "hints": [
            "$T_n^*=\\bar X_n^2+2\\bar X_nD+D^2$.",
            "For a sum of $n$ independent centred variables the fourth moment is $n\\alpha_4+3n(n-1)\\alpha_2^2$."
          ],
          "solution": "<p>Given the data, $nD$ is a sum of $n$ independent centred variables with moments $\\hat\\alpha_k$. So $\\mathbb E^*D=0$, $\\mathbb E^*D^2=\\frac{\\hat\\alpha_2}n$, $\\mathbb E^*D^3=\\frac{\\hat\\alpha_3}{n^2}$ and $\\mathbb E^*D^4=\\frac{\\hat\\alpha_4}{n^3}+\\frac{3(n-1)\\hat\\alpha_2^2}{n^3}$.</p><p>From $T_n^*=\\bar X_n^2+2\\bar X_nD+D^2$: $\\operatorname{Var}^*(T_n^*)=4\\bar X_n^2\\,\\mathbb E^*D^2+4\\bar X_n\\,\\mathbb E^*D^3+\\mathbb E^*D^4-(\\mathbb E^*D^2)^2$.</p><p>The last two terms give $\\frac{\\hat\\alpha_4}{n^3}+\\frac{(3n-3)\\hat\\alpha_2^2}{n^3}-\\frac{n\\hat\\alpha_2^2}{n^3}=\\frac{\\hat\\alpha_4}{n^3}+\\frac{(2n-3)\\hat\\alpha_2^2}{n^3}$.</p><p>A note on the source. In our copy (Springer, 2006) the exercise lists only the first three terms and defines $\\hat\\alpha_k$ with absolute values $|X_i-\\bar X_n|^k$. The exact variance needs the signed third moment and the fourth term, which is of order $n^{-2}$ like the second. The enumeration in part b confirms the four-term formula. We do not know whether later printings differ.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Expansion in D"
            },
            {
              "pts": 2,
              "item": "Second, third and fourth moments of D"
            },
            {
              "pts": 1,
              "item": "Subtraction and collection of terms"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Evaluate for the data $1,2,4,8$, and give the share of the last term. ($4^4=256$ resamples can be enumerated by computer as a check.)",
          "hints": [
            "$\\bar X=3.75$, $\\hat\\alpha_2=7.1875$, $\\hat\\alpha_3=12.656$, $\\hat\\alpha_4=98.21$."
          ],
          "solution": "<p>$\\frac{4\\cdot14.0625\\cdot7.1875}4=101.07$; $\\ \\frac{4\\cdot3.75\\cdot12.656}{16}=11.87$; $\\ \\frac{98.21}{64}=1.53$; $\\ \\frac{5\\cdot51.66}{64}=4.04$. The sum is $118.51$, which is what enumeration of all 256 resamples gives. Without the last term one has $114.47$, or $3.4\\%$ less. (With absolute third moments, $\\frac14\\sum_i|X_i-\\bar X|^3=25.73$, the three terms would give $126.73$.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Sample moments"
            },
            {
              "pts": 1,
              "item": "Total $118.51$"
            },
            {
              "pts": 1,
              "item": "Share of the last term about 3.4%"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Let $\\mu\\ne0$. Show that $n\\operatorname{Var}^*(T_n^*)$ tends to the delta-method variance.",
          "hints": [
            "$g(x)=x^2$."
          ],
          "solution": "<p>By the law of large numbers (with four moments) $\\bar X_n\\to\\mu$, $\\hat\\alpha_2\\to\\sigma^2$, and $\\hat\\alpha_3,\\hat\\alpha_4$ stay bounded. So $n\\operatorname{Var}^*(T_n^*)\\to4\\mu^2\\sigma^2=g'(\\mu)^2\\sigma^2$. All other terms are $O(1/n)$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Limits of the sample moments"
            },
            {
              "pts": 1,
              "item": "$4\\mu^2\\sigma^2$, equal to $g'(\\mu)^2\\sigma^2$"
            }
          ]
        },
        {
          "label": "d",
          "points": 4,
          "prompt": "Let $\\mu=0$ and $\\mathbb EX^4\\lt\\infty$. Show that $n^2\\operatorname{Var}(T_n)\\to2\\sigma^4$, while $n^2\\operatorname{Var}^*(T_n^*)\\to\\sigma^4(4Z^2+2)$ in law, with $Z\\sim N(0,1)$. By what factor is the bootstrap variance too large on average? Can it be too small?",
          "hints": [
            "$\\sqrt n\\bar X_n/\\sigma\\to Z$.",
            "Which hypothesis of the theorem for smooth functions of a mean fails?"
          ],
          "solution": "<p>Truth: $\\operatorname{Var}(\\bar X_n^2)=\\mathbb E\\bar X_n^4-(\\mathbb E\\bar X_n^2)^2=\\frac{\\alpha_4}{n^3}+\\frac{(2n-3)\\sigma^4}{n^3}$, by the calculation of part a with true moments. Times $n^2$ this tends to $2\\sigma^4$.</p><p>Bootstrap: $n^2\\cdot\\frac{4\\bar X_n^2\\hat\\alpha_2}n=4(\\sqrt n\\bar X_n)^2\\hat\\alpha_2\\to4\\sigma^4Z^2$. The second term times $n^2$ is $4\\bar X_n\\hat\\alpha_3\\to0$, the third is $O(1/n)$, the fourth tends to $2\\sigma^4$.</p><p>The mean of $4Z^2+2$ is $6$: three times too large on average, with median $3.8$. In the limit it is never smaller than the truth. The reason is that $g'(\\mu)=0$: the first-order term vanishes in the real world, but in the bootstrap world the parameter is $\\bar X_n\\ne0$ and its slope $2\\bar X_n$ has exactly the order that matters. For normal data with $\\sigma=1$ and $n=200$ the formulas give $n^2\\operatorname{Var}(T_n)=2.00$ and an average of $n^2\\operatorname{Var}^*(T_n^*)$ of $5.98$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "True limit $2\\sigma^4$"
            },
            {
              "pts": 1,
              "item": "First term tends to $4\\sigma^4Z^2$"
            },
            {
              "pts": 1,
              "item": "Factor 3 on average, never too small in the limit"
            },
            {
              "pts": 1,
              "item": "Cause: $g'(\\mu)=0$"
            }
          ]
        }
      ],
      "takeaway": "A smooth function is not enough. If its derivative vanishes at the true parameter, the bootstrap keeps a random first-order term that reality does not have."
    },
    {
      "id": "hds-boot-x3",
      "title": "Repairing the maximum: resample fewer",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "Wasserman, All of Nonparametric Statistics, exercise 3.11 (the failure); the repair and its exact coverage are our own",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>$X_1,\\dots,X_n$ are independent and uniform on $(0,\\theta)$, with order statistics $X_{(1)}\\lt\\dots\\lt X_{(n)}$. Resample only $m\\le n$ values with replacement and let $M^*$ be their maximum. The idea: the law of $m(X_{(n)}-M^*)$ given the data should imitate the law of $n(\\theta-X_{(n)})$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that $\\Pr^*(M^*\\le X_{(n-k)})=\\big(1-\\frac kn\\big)^m$. Let $m\\to\\infty$ with $m/n\\to0$ and $k\\approx xn/m$. Show that the bootstrap law of $m(X_{(n)}-M^*)$ tends to an exponential law with mean $\\theta$, which is the correct limit. What goes wrong for $m=n$?",
          "hints": [
            "$X_{(n)}-X_{(n-k)}$ is approximately $\\frac{k\\theta}n$ when $k$ is large.",
            "The atom at zero has mass $1-(1-\\frac1n)^m$."
          ],
          "solution": "<p>$M^*\\le X_{(n-k)}$ means that all $m$ draws avoid the $k$ largest observations: probability $(1-\\frac kn)^m$.</p><p>With $k\\approx xn/m\\to\\infty$ this tends to $e^{-x}$. For uniform data the $k$ largest spacings have mean $\\frac\\theta{n+1}$ each, so by the law of large numbers $X_{(n)}-X_{(n-k)}=\\frac{k\\theta}n(1+o_P(1))$, hence $m(X_{(n)}-X_{(n-k)})\\to x\\theta$. So $\\Pr^*(m(X_{(n)}-M^*)\\ge x\\theta)\\to e^{-x}$, an exponential law with mean $\\theta$. The truth is $\\Pr(n(\\theta-X_{(n)})\\gt x\\theta)=(1-\\frac xn)^n\\to e^{-x}$, the same.</p><p>For $m=n$ the relevant $k$ stay bounded. No law of large numbers applies to a few spacings, so the bootstrap law stays random, and it has an atom of mass $1-e^{-1}$ at zero.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Avoiding the k largest observations"
            },
            {
              "pts": 1,
              "item": "Limit $e^{-x}$ of the probability"
            },
            {
              "pts": 1,
              "item": "Spacings by the law of large numbers, correct limit"
            },
            {
              "pts": 1,
              "item": "Failure for m = n: bounded k, atom"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Let $k$ be the largest integer with $(1-\\frac kn)^m\\ge0.05$. Show that the upper 95% bound for $\\theta$ is $U=X_{(n)}+\\frac mn(X_{(n)}-X_{(n-k)})$ and that its coverage is exactly $1-\\big(1+\\frac mn\\big)^{-k}$.",
          "hints": [
            "The $95\\%$ quantile of $m(X_{(n)}-M^*)$ corresponds to the $5\\%$ quantile of $M^*$.",
            "Given $X_{(n-k)}$, the $k$ larger observations are independent and uniform on $(X_{(n-k)},\\theta)$."
          ],
          "solution": "<p>The $5\\%$ quantile of $M^*$ is the smallest data point $X_{(n-j)}$ with $\\Pr^*(M^*\\le X_{(n-j)})\\ge0.05$, that is $j=k$. So the $95\\%$ quantile of $m(X_{(n)}-M^*)$ is $q=m(X_{(n)}-X_{(n-k)})$. Treating it as the quantile of $n(\\theta-X_{(n)})$ gives $\\theta\\le X_{(n)}+\\frac qn=U$.</p><p>Coverage: condition on $X_{(n-k)}=a$. The $k$ larger values are independent and uniform on $(a,\\theta)$. Let $V=\\frac{X_{(n)}-a}{\\theta-a}$, the maximum of $k$ uniform variables on $(0,1)$. Then $\\theta\\le U$ means $1-V\\le\\frac mnV$, that is $V\\ge\\frac1{1+m/n}$. Its probability is $1-(1+\\frac mn)^{-k}$, whatever $a$ is.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "5% quantile of the resampled maximum"
            },
            {
              "pts": 1,
              "item": "Form of the bound"
            },
            {
              "pts": 1,
              "item": "Conditioning: maximum of k uniforms"
            },
            {
              "pts": 1,
              "item": "Exact coverage"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Evaluate $k$ and the coverage for $n=1000$ and $m=1000,\\,100,\\,30$, and for $n=10{,}000$ and $m=100$.",
          "hints": [
            "You may use a computer for k. For small m/n check that the coverage is near 1 − 0.05."
          ],
          "solution": "<table><thead><tr><th>$n$</th><th>$m$</th><th>$k$</th><th>Coverage</th></tr></thead><tbody><tr><td>1000</td><td>1000</td><td>2</td><td>75.0%</td></tr><tr><td>1000</td><td>100</td><td>29</td><td>93.7%</td></tr><tr><td>1000</td><td>30</td><td>95</td><td>94.0%</td></tr><tr><td>10,000</td><td>100</td><td>295</td><td>94.7%</td></tr></tbody></table><p>For $m/n\\to0$ and $k\\approx\\frac nm\\log20$, $(1+\\frac mn)^{-k}\\to e^{-\\log20}=0.05$. For $m=n$ the coverage stays at $1-2^{-2}=75\\%$ for all large $n$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$k=2$ and $75\\%$ for $m=n$"
            },
            {
              "pts": 1,
              "item": "The other three rows"
            },
            {
              "pts": 1,
              "item": "Limit as $m/n\\to0$"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "The bound used the factor $\\frac mn$. Which piece of knowledge does this factor contain, and when would you not have it?",
          "hints": [
            "Compare with a mean, and with a mean when the variance is infinite."
          ],
          "solution": "<p>It contains the rate of convergence: errors of the maximum shrink like $1/n$, so those of a sample of size $m$ are $n/m$ times larger. For a mean with finite variance the factor would be $\\sqrt{m/n}$. For a mean with tail index $a\\in(1,2)$ it would be $(m/n)^{1-1/a}$, with $a$ unknown. Resampling fewer repairs the shape of the law, not our ignorance of the scale. The rate must be known, or estimated by comparing several values of $m$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "The rate of convergence, here n"
            },
            {
              "pts": 1,
              "item": "An example with an unknown rate"
            }
          ]
        }
      ],
      "takeaway": "Resampling m out of n values with m much smaller than n repairs many failures of the bootstrap, since the sample is then a good stand-in for the population. The price is a known rate and fewer effective data."
    },
    {
      "id": "hds-boot-x4",
      "title": "Block variances by hand, and the sign of the bias",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Politis & White (2004), §3, with the constants of the 2009 correction; data and MA(1) case are our own",
        "url": "https://mathweb.ucsd.edu/~politis/SBblock-revER.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Six observations: $2,\\,1,\\,0,\\,-2,\\,-2,\\,1$. Their mean is $0$. All block estimates are of $\\operatorname{Var}(\\sqrt n\\bar X_n)$. $\\hat R_c(k)$ is the circular autocovariance with divisor $n$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute $6\\hat R_c(k)$ for $k=0,\\dots,3$. Then compute the circular block estimate for $b=2$ and $b=3$ in two ways: from the weights $1-\\frac{|k|}b$ and from the six circular block sums.",
          "hints": [
            "The block sums must be squared, averaged over the six starting points and divided by b."
          ],
          "solution": "<p>$6\\hat R_c(0)=4+1+0+4+4+1=14$. $6\\hat R_c(1)=2+0+0+4-2+2=6$. $6\\hat R_c(2)=0-2+0-2-4+1=-7$. $6\\hat R_c(3)=2(-4-2+0)=-12$.</p><p>Weights: $b=2$: $\\frac{14+2\\cdot\\frac12\\cdot6}6=\\frac{20}6=3.33$. $b=3$: $\\frac{14+2(\\frac23\\cdot6-\\frac13\\cdot7)}6=\\frac{14+\\frac{10}3}6=2.89$.</p><p>Block sums: $b=2$: $3,1,-2,-4,-1,3$, squares sum to $40$, and $\\frac{40}{6\\cdot2}=3.33$. $b=3$: $3,-1,-4,-3,1,4$, squares sum to $52$, and $\\frac{52}{6\\cdot3}=2.89$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Autocovariances 14, 6, −7, −12"
            },
            {
              "pts": 2,
              "item": "Both estimates from the weights"
            },
            {
              "pts": 1,
              "item": "Same values from the block sums"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Give the values for $b=1$ and $b=6$ and explain both without calculation. Compute the stationary bootstrap value for mean block length $2$.",
          "hints": [
            "Weights $(1-\\frac k6)(\\frac12)^k$, and $\\hat R_c(6-k)=\\hat R_c(k)$."
          ],
          "solution": "<p>$b=1$: $\\hat R(0)=\\frac{14}6=2.33$, the ordinary bootstrap. $b=6$: every block is a rotation of the full sample and has sum $0$, so the variance is $0$.</p><p>Stationary: $\\frac16\\Big[14+2\\Big(\\frac56\\cdot\\frac12\\cdot6-\\frac46\\cdot\\frac14\\cdot7-\\frac36\\cdot\\frac18\\cdot12-\\frac26\\cdot\\frac1{16}\\cdot7+\\frac16\\cdot\\frac1{32}\\cdot6\\Big)\\Big]=\\frac{14+2\\cdot0.469}6=2.49$.</p><p>It lies nearer to the ordinary value than the circular one with $b=2$, because its weight at lag $1$ is $\\frac5{12}$ and not $\\frac12$, and because it also counts negative terms at higher lags.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$2.33$ and $0$ with reasons"
            },
            {
              "pts": 2,
              "item": "$2.49$ with the correct weights"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Now the population. MA(1): $X_t=\\varepsilon_t+\\theta\\varepsilon_{t-1}$, $\\operatorname{Var}\\varepsilon_t=1$. Show that $\\sigma_\\infty^2=(1+\\theta)^2$ and $G=2\\theta$, and give the best circular block length for $\\theta=0.5$ and $\\theta=-0.5$ at $n=1000$.",
          "hints": [
            "$b_{\\mathrm{opt}}=\\big(\\frac32\\big)^{1/3}\\big(|G|/\\sigma_\\infty^2\\big)^{2/3}n^{1/3}$."
          ],
          "solution": "<p>$R(0)=1+\\theta^2$, $R(\\pm1)=\\theta$, zero beyond. So $\\sigma_\\infty^2=1+\\theta^2+2\\theta$ and $G=2\\theta$.</p><p>$\\theta=0.5$: $\\frac G{\\sigma_\\infty^2}=\\frac1{2.25}=0.444$, $b=1.145\\cdot0.582\\cdot10=6.7$. $\\theta=-0.5$: $\\frac{|G|}{\\sigma^2_\\infty}=\\frac1{0.25}=4$, $b=1.145\\cdot2.52\\cdot10=28.8$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\sigma_\\infty^2$ and $G$"
            },
            {
              "pts": 1,
              "item": "$6.7$"
            },
            {
              "pts": 1,
              "item": "$28.8$"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Both series have the same memory, one lag. Why does the second need blocks four times as long? For $\\theta=-0.5$, by what factor is the ordinary bootstrap standard error wrong, and in which direction does a block of moderate length err?",
          "hints": [
            "Look at the size of what is to be estimated, not only at the bias."
          ],
          "solution": "<p>The bias is $\\mp\\frac1b$ in both cases, since $|G|=1$. But the target is $2.25$ in one case and $0.25$ in the other: a bias of the same absolute size is nine times larger in relative terms. With negative autocorrelation the terms nearly cancel, and a small error in the weights spoils the cancellation. The range of dependence alone does not determine the block length.</p><p>The ordinary bootstrap estimates $R(0)=1.25$, five times $0.25$. The standard error is too large by $\\sqrt5=2.24$. With blocks of length $b$ the expected value is about $0.25+\\frac1b$: still too large, so the interval is too wide. For $b=10$ it is $0.35$, a standard error $18\\%$ too large.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Relative bias: same G, target nine times smaller"
            },
            {
              "pts": 1,
              "item": "Factor $\\sqrt5$, too large"
            },
            {
              "pts": 1,
              "item": "Blocks still err upwards, with a number"
            }
          ]
        }
      ],
      "takeaway": "The block length is ruled by G relative to the long-run variance, not by how many lags are correlated. Negative autocorrelation makes the target small and the job harder."
    },
    {
      "id": "hds-boot-x5",
      "title": "Sharpe differences: tails, waiting time and smoothed returns",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Ledoit & Wolf (2008), §2-3",
        "url": "http://www.ledoit.net/jef_2008pdf.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Two strategies have the same Sharpe ratio $S$ per period and correlation $\\rho$. Use $V=\\sum_k\\operatorname{Cov}(d_t,d_{t+k})$ with $d_t=\\psi_{1t}-\\psi_{2t}$, $\\psi_{it}=z_{it}-\\frac S2(z_{it}^2-1)$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Returns are independent over time and jointly elliptical with kurtosis $\\kappa$ ($\\kappa=3$ is normal). Then $\\mathbb E[z_1^2z_2^2]=\\frac\\kappa3(1+2\\rho^2)$ and all odd moments vanish. Show that $V=2(1-\\rho)+\\frac{\\kappa S^2}3(1-\\rho^2)$.",
          "hints": [
            "$d_t=(z_1-z_2)-\\frac S2(z_1^2-z_2^2)$, and the two parts are uncorrelated."
          ],
          "solution": "<p>The cross terms between $z_1-z_2$ and $z_1^2-z_2^2$ are odd moments, hence zero. $\\operatorname{Var}(z_1-z_2)=2(1-\\rho)$. And $\\mathbb E(z_1^2-z_2^2)^2=2\\kappa-\\frac{2\\kappa}3(1+2\\rho^2)=\\frac{4\\kappa}3(1-\\rho^2)$. Times $\\frac{S^2}4$: $\\frac{\\kappa S^2}3(1-\\rho^2)$.</p><p>For $\\kappa=3$ this is $2-2\\rho+S^2(1-\\rho^2)$, the normal formula with equal Sharpe ratios.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Odd moments vanish"
            },
            {
              "pts": 1,
              "item": "$2(1-\\rho)$"
            },
            {
              "pts": 2,
              "item": "$\\frac{4\\kappa}3(1-\\rho^2)$ and the factor $\\frac{S^2}4$"
            }
          ]
        },
        {
          "label": "b",
          "points": 2,
          "prompt": "Monthly data: $S=0.3$, $\\rho=0.8$, $\\kappa=6$. Compare $V$ with the normal value. What is the true size of a nominal 5% test that uses the normal formula?",
          "hints": [
            "Size $2\\big(1-\\Phi(1.96\\sqrt{V_{\\mathrm{normal}}/V})\\big)$."
          ],
          "solution": "<p>Normal: $0.4+0.09\\cdot0.36=0.4324$. $\\kappa=6$: $0.4+2\\cdot0.0324=0.4648$. Size: $2(1-\\Phi(1.96\\cdot0.9645))=2(1-\\Phi(1.890))=5.9\\%$.</p><p>At realistic Sharpe ratios fat tails alone do little harm. Large distortions need large $S$ or autocorrelation.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$0.4324$ and $0.4648$"
            },
            {
              "pts": 1,
              "item": "$5.9\\%$"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Work in annual units and drop the terms in $S^2$. How many years are needed to detect a difference of $0.3$ in annual Sharpe ratio with 80% power at the two-sided 5% level, for $\\rho=0.7$ and for $\\rho=0.95$?",
          "hints": [
            "The drift must be $1.96+0.84=2.80$ standard errors."
          ],
          "solution": "<p>The standard error after $Y$ years is $\\sqrt{2(1-\\rho)/Y}$. From $0.3=2.80\\sqrt{2(1-\\rho)/Y}$: $Y=2(1-\\rho)\\big(\\frac{2.80}{0.3}\\big)^2=174.4\\,(1-\\rho)$.</p><p>$\\rho=0.7$: $52$ years. $\\rho=0.95$: $8.7$ years. A comparison of different strategies by their Sharpe ratios is hopeless on normal histories. A comparison of two versions of one strategy is possible.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Drift of 2.80 standard errors"
            },
            {
              "pts": 1,
              "item": "$Y=174(1-\\rho)$"
            },
            {
              "pts": 1,
              "item": "52 and 8.7 years"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "A fund reports smoothed returns $r_t^s=\\frac12(r_t+r_{t-1})$, where $r_t$ is independent over time with Sharpe ratio $S$. Find the Sharpe ratio of $r^s$ and, dropping $S^2$, the long-run variance of its $z_t$. Compare the $t$ statistic of the mean with and without a correction for autocorrelation. Does a correct test of “equal Sharpe ratios” protect an investor?",
          "hints": [
            "The variance halves, the mean does not change, and the first autocorrelation is one half."
          ],
          "solution": "<p>Same mean, half the variance: $S^s=\\sqrt2\\,S$. The first autocorrelation of $r^s$ is $\\frac{1/4}{1/2}=\\frac12$ and the others vanish, so the long-run variance of $z$ is $1+2\\cdot\\frac12=2$.</p><p>Without correction $t=\\sqrt n\\,\\sqrt2S$, inflated by $41\\%$. With it $t=\\frac{\\sqrt n\\sqrt2S}{\\sqrt2}=\\sqrt nS$, exactly the $t$ statistic of the true returns.</p><p>The test compares population Sharpe ratios of <em>reported</em> returns, and those really differ by the factor $\\sqrt2$. With enough data a correct test will reject equality with the unsmoothed twin. It does not know that the difference comes from accounting. One has to undo the smoothing, or compare long-horizon Sharpe ratios.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\sqrt2\\,S$ and long-run variance $2$"
            },
            {
              "pts": 1,
              "item": "Naive $t$ inflated by $\\sqrt2$, corrected $t$ exact"
            },
            {
              "pts": 1,
              "item": "The test answers a question about reported returns"
            }
          ]
        }
      ],
      "takeaway": "Correlation decides how long a comparison takes. Autocorrelation decides whether the standard error is right. Neither tells you whether the reported returns are real."
    },
    {
      "id": "hds-boot-x6",
      "title": "What two hopeless candidates cost",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "Hansen (2005), §2.2 (example with two alternatives) and §2.3",
        "url": "https://reinhardhansen.github.io/papers/2005Hansen-SPA-JBES.pdf",
        "relation": "adapted from"
      },
      "stem": "<p>Three candidates. $Y_k=\\sqrt n\\,\\bar d_k$ are independent and normal with means $\\delta_k=\\sqrt n\\mu_k$ and standard deviations $1,\\,2,\\,2$, all known. Candidates 2 and 3 are hopeless: $\\delta_2=\\delta_3=-\\infty$ in effect. One-sided tests at $5\\%$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Find the critical value $c$ of the Reality Check ($\\max_kY_k$, null means zero) and $d$ of the studentised maximum. Compare with the critical value that would be correct if one knew that 2 and 3 are hopeless.",
          "hints": [
            "$\\Phi(c)\\,\\Phi(c/2)^2=0.95$. Since $\\Phi(c)$ is nearly $1$ there, start from $\\Phi(c/2)=\\sqrt{0.95}$."
          ],
          "solution": "<p>Reality Check: $\\Phi(c)\\Phi(c/2)^2=0.95$. With $\\Phi(c)\\approx1$, $\\Phi(c/2)=0.9747$, $c/2=1.955$, $c=3.91$, and $\\Phi(3.91)=0.99995$ confirms the approximation. Studentised: $\\Phi(d)^3=0.95$, $\\Phi(d)=0.98305$, $d=2.12$. Known irrelevance: $1.645$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "$c=3.91$ with justification"
            },
            {
              "pts": 1,
              "item": "$d=2.12$"
            },
            {
              "pts": 1,
              "item": "$1.645$"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Candidate 1 is good, with $\\delta_1=3$. Compute the power of the three tests. Then compute their rejection probability for $\\delta_1=0$ and explain why it is not $5\\%$.",
          "hints": [
            "Only candidate 1 can reject."
          ],
          "solution": "<p>Power $1-\\Phi(\\text{critical value}-3)$: Reality Check $1-\\Phi(0.91)=18\\%$, studentised $1-\\Phi(-0.88)=81\\%$, single test $1-\\Phi(-1.355)=91\\%$.</p><p>For $\\delta_1=0$: $1-\\Phi(3.91)\\approx0.005\\%$, $1-\\Phi(2.12)=1.7\\%$, and $5\\%$. The critical values are built for $\\delta_1=\\delta_2=\\delta_3=0$. At $(0,-\\infty,-\\infty)$, also on the boundary of the null, only one candidate competes. The test is far below its level there and, by continuity, also for small positive $\\delta_1$: it is biased, since it rejects some alternatives less often than $5\\%$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Powers 18%, 81%, 91%"
            },
            {
              "pts": 1,
              "item": "Null rejection rates 0.005% and 1.7%"
            },
            {
              "pts": 1,
              "item": "Least favourable point differs from the true null point; bias"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "What drift $\\delta_1$ gives 80% power in each case? Translate the ratio of the Reality Check to the single test into sample size.",
          "hints": [
            "$\\delta=\\text{critical value}+0.84$, and $\\delta=\\sqrt n\\mu$."
          ],
          "solution": "<p>$4.75$, $2.96$ and $2.49$. Since $\\delta\\propto\\sqrt n$, the Reality Check needs $(4.75/2.49)^2=3.65$ times the data of the single test. The studentised test needs $(2.96/2.49)^2=1.42$ times.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "The three drifts"
            },
            {
              "pts": 1,
              "item": "Factors 3.65 and 1.42 in sample size"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Now $K$ studentised candidates, all with mean zero. Give the 5% critical value of the maximum for $K=100$ independent candidates and for $K=100$ identical ones, and compare with Bonferroni. What does the bootstrap of rows do in each case?",
          "hints": [
            "$\\Phi(c)^{100}=0.95$."
          ],
          "solution": "<p>Independent: $\\Phi(c)=0.95^{1/100}=0.999487$, $c=3.28$. Bonferroni: $\\Phi(c)=0.9995$, $c=3.29$, almost the same. Identical: the maximum is one normal variable, $c=1.645$.</p><p>Resampling whole rows keeps the correlation between candidates, so the resampled maximum has the right law in both cases, without anyone having to estimate an “effective number of trials”. Bonferroni cannot tell the two cases apart and would demand $3.29$ from one idea copied a hundred times.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$3.28$ and $1.645$"
            },
            {
              "pts": 1,
              "item": "Bonferroni $3.29$"
            },
            {
              "pts": 1,
              "item": "Rows preserve dependence"
            }
          ]
        }
      ],
      "takeaway": "The least favourable null protects against a situation in which all losers are as good as the benchmark. Studentising removes the damage done by their volatility, recentring the damage done by their number."
    }
  ]
});
