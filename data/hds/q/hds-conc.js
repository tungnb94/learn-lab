LAB.extend("hds-conc", {
  "questions": [
    {
      "id": "hds-conc-q1",
      "type": "derive",
      "difficulty": 2,
      "prompt": "<p>Hoeffding says that a normalised sum is rarely large. This question asks for the opposite: a sum of independent variables cannot be suspiciously <em>small</em> either. Let $X_1,\\dots,X_n$ be independent, mean zero, variance one, $\\mathbb EX_i^4\\le\\kappa$, and $S=\\sum_ia_iX_i$.</p><ol><li>Show $\\mathbb ES^4\\le\\max(3,\\kappa)\\,\\|a\\|_2^4$.</li><li>Deduce $\\Pr(|S|\\ge\\frac12\\|a\\|_2)\\ge\\frac{9}{16\\max(3,\\kappa)}$.</li><li>Deduce $\\mathbb E|S|\\ge\\|a\\|_2/\\sqrt{\\max(3,\\kappa)}$, and connect it to Khintchine's inequality for $r\\lt2$.</li><li>Express $\\kappa$ through $K=\\max_i\\|X_i\\|_{\\psi_2}$. Did you need sub-Gaussian tails anywhere?</li></ol>",
      "whyItMatters": "Lower bounds on noise are what make a hurdle honest: under the null a t-statistic is of order one with a fixed probability, whatever you do with the weights.",
      "hints": [
        "Expand the fourth power. Which index patterns survive when all means are zero?",
        "For part 2 use the Paley-Zygmund inequality: $\\Pr(Z\\ge\\theta\\,\\mathbb EZ)\\ge(1-\\theta)^2(\\mathbb EZ)^2/\\mathbb EZ^2$ for $Z\\ge0$.",
        "For part 3 apply Hölder's inequality to $S^2=|S|^{2/3}|S|^{4/3}$."
      ],
      "keyPoints": [
        "Only $i=j=k=l$ and the three pairings survive: $\\mathbb ES^4=\\sum_ia_i^4\\,\\mathbb EX_i^4+3\\sum_{i\\ne j}a_i^2a_j^2\\le\\max(3,\\kappa)(\\sum_ia_i^2)^2$. Independence is used for pairs of squares, zero means for the odd terms.",
        "Take $Z=S^2$, $\\theta=\\frac14$: $\\Pr(S^2\\ge\\frac14\\|a\\|_2^2)\\ge\\frac9{16}\\cdot\\frac{\\|a\\|_2^4}{\\mathbb ES^4}$.",
        "Hölder with exponents $\\frac32$ and $3$: $\\mathbb ES^2\\le(\\mathbb E|S|)^{2/3}(\\mathbb ES^4)^{1/3}$, so $\\mathbb E|S|\\ge(\\mathbb ES^2)^{3/2}/(\\mathbb ES^4)^{1/2}$. This is a lower Khintchine bound at $r=1$, hence for all $r\\in[1,2]$.",
        "From $e^y\\ge1+y+\\frac{y^2}2$ with $y=X^2/K^2$: $\\mathbb EX^4\\le2K^4$. But only four moments were used, so the result holds for many heavy-tailed returns. Lower bounds are cheaper than upper bounds."
      ],
      "followUps": [
        "Uncorrelated variables are not enough. Find uncorrelated signs for which $S$ is tiny with probability close to one.",
        "For which weights is the bound nearly attained, and for which is $|S|$ as spread out as a normal variable?"
      ],
      "source": {
        "label": "HDP Exercises 2.30 and 2.36 (adapted, with fourth moments in place of ψ₂ norms)",
        "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf",
        "relation": "adapted from"
      }
    },
    {
      "id": "hds-conc-q2",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>A strategy report says: “Daily returns were winsorised at five standard deviations, so they are bounded. By Hoeffding's inequality the true mean is positive with confidence 95% after $n$ days, without any distributional assumption.” The strategy sells insurance-like payoffs and its backtest has 2,520 days.</p><ol><li>List every assumption that Hoeffding's inequality still makes and say which ones this data set violates.</li><li>What does the inequality say about, once the data are winsorised? Construct a zero-mean strategy for which the statement “the mean is positive” passes.</li><li>Suppose all assumptions held. Is the interval any use at this sample size?</li><li>Propose a defensible alternative analysis.</li></ol>",
      "whyItMatters": "“Distribution-free” is the most misused phrase about this inequality. The bound is free of a density, not of independence, of a fixed estimand or of a scale.",
      "hints": [
        "Compute the mean of a winsorised variable that earns a little almost always and loses a lot very rarely.",
        "Compare the half-width for range 10 standard deviations with a daily mean that corresponds to a Sharpe ratio of one.",
        "Think about how the winsorising level and the strategy itself were chosen."
      ],
      "keyPoints": [
        "Remaining assumptions: independent observations (volatility clustering alone does not break the martingale version, autocorrelation and overlapping holding periods do), a range fixed in advance and not estimated from the same data, one pre-specified strategy and one pre-specified $n$.",
        "The estimand changes to the winsorised mean. Example: gain $1$ with probability $0.996$, lose $249$ with probability $0.004$. Mean zero, standard deviation $15.8$. Winsorised at five standard deviations, the mean is $0.043$ standard deviations a day and the annual Sharpe ratio of the winsorised series is $2.1$. The bias has the sign that flatters short-volatility payoffs.",
        "Width: range $10$, $n=2520$ gives a one-sided half-width $10\\sqrt{\\log20/(2\\cdot2520)}=0.24$ daily standard deviations. A Sharpe ratio of one is $0.063$. The interval cannot confirm any realistic strategy.",
        "Alternatives: volatility-scale first; use the variance (Bernstein, or a studentised bootstrap with blocks); report the tail loss separately, with a stress scenario for the unobserved crash; use robust estimators only with a statement about skewness bias."
      ],
      "followUps": [
        "How long would the backtest have to be before the crash of part 2 has occurred at least once with probability 95%?",
        "Would a one-sided truncation of gains only be a conservative procedure? For which claim?"
      ],
      "source": {
        "label": "RH Theorem 1.9 (Hoeffding's inequality) and the remark that follows it",
        "url": "https://arxiv.org/abs/2310.19244",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-conc-q3",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>The general Hoeffding inequality assumes mutual independence. Many papers check only that variables are uncorrelated, or at best pairwise independent.</p><ol><li>Let $\\varepsilon_1,\\dots,\\varepsilon_k$ be independent random signs. For each nonempty $A\\subseteq\\{1,\\dots,k\\}$ let $X_A=\\prod_{j\\in A}\\varepsilon_j$. Show that these $n=2^k-1$ signs are pairwise independent.</li><li>Find the exact law of $S=\\sum_AX_A$. Compare its variance and its tail with those of a sum of $n$ independent signs.</li><li>Give a lower bound for the variance proxy of $S$.</li><li>Which step of the proof fails, and what weaker inequality survives?</li></ol>",
      "whyItMatters": "A family of signals built from products and interactions of a few base series looks like many tests. Pairwise checks do not reveal that it holds very little independent information.",
      "hints": [
        "$X_AX_B=X_{A\\triangle B}$ for the symmetric difference.",
        "Add the empty product and factorise: $1+S=\\prod_j(1+\\varepsilon_j)$.",
        "For any $\\lambda$, $\\mathbb Ee^{\\lambda S}\\ge e^{\\lambda n}\\Pr(S=n)$."
      ],
      "keyPoints": [
        "$\\mathbb EX_A=0$ and $\\mathbb EX_AX_B=\\mathbb EX_{A\\triangle B}=0$ for $A\\ne B$. Two signs with zero means and zero covariance are independent.",
        "$1+S=\\prod_j(1+\\varepsilon_j)$ equals $2^k$ with probability $2^{-k}$ and $0$ otherwise. So $S=n$ with probability $\\frac1{n+1}$ and $S=-1$ otherwise. The variance is $n$, as for independent signs, but $\\Pr(S=n)$ is $\\frac1{n+1}$ and not $2^{-n}$.",
        "$\\sigma^2\\ge\\frac2{\\lambda^2}(\\lambda n-\\log(n+1))$ for every $\\lambda\\gt0$; the best choice $\\lambda=\\frac{2\\log(n+1)}n$ gives $\\sigma^2\\ge\\frac{n^2}{2\\log(n+1)}$. For $n=1023$ this is about $75{,}500$ against $1023$.",
        "The product formula for the MGF needs mutual independence. Chebyshev's inequality needs only zero correlations and survives: $\\Pr(|S|\\ge t)\\le n/t^2$. Here it is sharp up to a constant at $t=n$."
      ],
      "followUps": [
        "How many of the $X_A$ can be chosen so that they are mutually independent?",
        "What does this say about multiple-testing thresholds for interaction features built from ten base signals?"
      ],
      "source": {
        "label": "HDP Proposition 2.7.1 and Theorem 2.7.3 (independence assumption)",
        "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-conc-q4",
      "type": "predict",
      "difficulty": 3,
      "prompt": "<p>One thousand independent strategies have daily returns that are independent $t_3$ variables with mean zero and variance one. For each strategy you have $250$ days. Write down your predictions before you compute anything.</p><ol><li>Expected largest <em>single-day</em> return across the thousand strategies on one given day.</li><li>Expected largest value of $\\sqrt{250}\\,\\bar X_i$ (the true volatility is known to be one).</li><li>Expected largest $t$-statistic (the volatility is estimated from the same 250 days).</li><li>Rank the three against the normal value $3.24$ and against $\\sqrt{2\\log1000}=3.72$. Explain the order with the results of this module.</li></ol>",
      "whyItMatters": "The same selection step is harmless or misleading depending on what is maximised. The difference decides whether a normal hurdle can be used for ranking signals.",
      "hints": [
        "For part 1 the maximum of $N$ variables with tail exponent 3 grows like $N^{1/3}$.",
        "For part 2 look at the far tail of a sum of 250 terms with $t_3$ tails at about four standard deviations, and at the level $1/1000$.",
        "For part 3: what does one huge observation do to numerator and denominator?"
      ],
      "keyPoints": [
        "Single day: about 8.0. The central limit theorem has no role, and the maximum follows the polynomial tail.",
        "Known volatility: about 4.1 on average, with a median of 3.6 and a 95% quantile of 6.7 (exact values from the characteristic function of the sum; a simulation of 1,000 samples is noisy in the mean and in the upper quantile). The centre is nearly normal; the mean is pulled up by rare samples with one enormous day.",
        "t-statistic: about 3.20, slightly below the normal 3.24. One huge day enters the standard deviation as well as the mean, so a self-normalised sum of symmetric variables is sub-Gaussian whatever the tail (a problem of this module proves it).",
        "Order: t-statistic, normal, known volatility, single day. Only the last two exceed the normal value, and only those violate the sub-Gaussian assumption."
      ],
      "followUps": [
        "Replace $t_3$ by a skewed distribution with rare large losses. Which of the answers changes most, and in which direction?",
        "Add a common volatility factor across strategies. Does the expected largest t-statistic go up or down?"
      ],
      "source": {
        "label": "RH Theorem 1.14 and HDP §2.7.3 (maximal inequalities)",
        "url": "https://arxiv.org/abs/2310.19244",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-conc-q5",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>You screen all pairs among $p=3000$ stocks for unusually high residual correlation, with $n=250$ daily residuals after a factor model. Design the procedure.</p><ol><li>Derive a threshold that keeps the probability of any false pair below 5% if residuals are independent and normal. Compare the exact law, the bound $2k(1-t^2)^{(n-2)/2}$ and the simpler exponential bound.</li><li>What true correlation can you find with 80% power?</li><li>List the ways in which real residuals break the calculation and add one concrete safeguard for each.</li><li>What do you gain by restricting the search in advance?</li></ol>",
      "whyItMatters": "This is the standard first step of pairs trading and of residual clustering. The geometry of random directions gives the null distribution without any simulation.",
      "hints": [
        "For normal data the squared sample correlation has a Beta$(\\frac12,\\frac{n-2}2)$ law under the null.",
        "For power, use that $\\operatorname{artanh}\\hat\\rho$ is roughly normal with variance $\\frac1{n-3}$.",
        "A remaining common factor of small loading creates correlation in thousands of pairs at once. How would the largest eigenvalues show it?"
      ],
      "keyPoints": [
        "$k=4{,}498{,}500$ pairs. Threshold at 5%: exact $0.351$, sharp bound $0.377$, simple bound $\\sqrt{2\\log(2k/0.05)/(n-2)}=0.392$. The union bound over pairs is nearly exact here, since sample correlations of different pairs are pairwise independent under the null.",
        "Power at the exact threshold: about $18\\%$ for a true correlation of $0.3$, $81\\%$ for $0.4$, $99.8\\%$ for $0.5$. Economically interesting correlations between $0.1$ and $0.3$ are out of reach with one year of data.",
        "Breaks: a missed factor (check eigenvalues of the residual matrix, add industry factors), common volatility (volatility-scale each day by the cross-section, or use rank correlation), one shared event day (recompute without the ten largest days), estimated loadings (they remove degrees of freedom), overlapping or stale prices (use weekly data or lags).",
        "A search within industries cuts $k$ from millions to tens of thousands. The threshold falls only from 0.35 to about 0.31, since it depends on $\\sqrt{\\log k}$; the larger gain is a higher prior probability of a real link.",
        "Validation on a separate period replaces the union bound for the pairs that survive."
      ],
      "followUps": [
        "Replace family-wise control by control of the false discovery rate. When does the threshold drop substantially?",
        "Would shrinkage of the correlation matrix change the ranking of the pairs?"
      ],
      "source": {
        "label": "Original; uses HDP Theorem 3.4.5",
        "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf",
        "relation": "original"
      }
    },
    {
      "id": "hds-conc-q6",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Concentration bounds could be applied to returns if heavy tails came only from changing volatility: conditionally on volatility the returns would be sub-Gaussian. Is that so? One line of work reports that returns become almost normal once they are measured in the right clock or divided by realised volatility. Another finds that heavy tails and clustered volatility remain when volume or the number of trades is held constant.</p><ol><li>State the claim “heavy tails are a volatility mixture” as a condition on $r_t=\\sigma_t\\varepsilon_t$. Which of our inequalities would then hold, conditionally on what?</li><li>Make the best case for each side.</li><li>Dividing by a volatility measured over the <em>same</em> interval limits the ratio. How does this affect the evidence of the first camp? (Relate it to self-normalised sums.)</li><li>What test on daily stock returns would change your mind?</li></ol>",
      "whyItMatters": "If the mixture view holds, volatility scaling rescues most of this module for returns. If not, one needs robust estimators even after scaling.",
      "hints": [
        "For a sum of $m$ intraday returns, $|r|/\\sqrt{RV}\\le\\sqrt m$ always. What does this do to the tails of the ratio?",
        "Distinguish an <em>ex ante</em> forecast of volatility from an ex post measurement.",
        "Look at what each study holds constant: volume, number of trades, or realised variance."
      ],
      "keyPoints": [
        "Condition: $\\varepsilon_t$ independent of the volatility path and in $\\mathrm{subG}(1)$. Then Hoeffding holds given the path, with proxy $\\sum\\sigma_t^2$. Unconditionally the tail of the sum is that of the volatility.",
        "For: Ané and Geman recover near-perfect normality with a clock based on the number of trades; Andersen and co-authors find exchange rate returns divided by realised volatility nearly Gaussian.",
        "Against: Gillemot, Farmer and Lillo hold volume or the number of transactions constant and still find clustered volatility and a similar distribution of returns. Murphy and Izzeldin show that the moments of the clock cannot be recovered reliably by the procedure of Ané and Geman, and in their data returns conditioned on the number of trades are not Gaussian.",
        "A ratio to volatility from the same interval is self-normalised. A large jump raises numerator and denominator together, so the ratio is light-tailed even if the shocks are not. Near-normality of the ratio is weaker evidence than it looks, and it does not help a trader who only has a forecast.",
        "A decisive test uses ex ante volatility: fit $\\varepsilon_t=r_t/\\hat\\sigma_{t|t-1}$ out of sample and examine its tail, with earnings days separated. The positions partly answer different questions (which clock, which asset, ex post or ex ante)."
      ],
      "followUps": [
        "Suppose $\\varepsilon_t$ still has a tail exponent of five after scaling. Which results of this module survive for means, and which for variances?"
      ],
      "source": {
        "label": "Gillemot, Farmer & Lillo (2005) — There's more to volatility than volume",
        "url": "https://arxiv.org/abs/physics/0510007",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Heavy tails are mainly a mixture over volatility or trading activity. In the right clock, or after division by realised volatility, returns are close to normal.",
          "refs": [
            {
              "label": "Ané & Geman (2000) — Order Flow, Transaction Clock, and Normality of Asset Returns",
              "url": "https://doi.org/10.1111/0022-1082.00286"
            },
            {
              "label": "Andersen, Bollerslev, Diebold & Labys (2000) — Exchange Rate Returns Standardized by Realized Volatility are (Nearly) Gaussian",
              "url": "https://www.nber.org/papers/w7488"
            }
          ]
        },
        {
          "position": "Activity explains only a small part. Tails and clustering persist at constant volume or constant number of trades.",
          "refs": [
            {
              "label": "Gillemot, Farmer & Lillo (2005) — There's more to volatility than volume",
              "url": "https://arxiv.org/abs/physics/0510007"
            },
            {
              "label": "Murphy & Izzeldin (2005) — Order Flow, Transaction Clock, and Normality of Asset Returns: A Comment on Ané and Geman (2000)",
              "url": "https://ideas.repec.org/p/wpa/wuwpfi/0512005.html"
            }
          ]
        }
      ]
    },
    {
      "id": "hds-conc-q7",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>In an earlier lesson, averaging an MGF bound over a Gaussian $\\lambda$ gave the sharp constant $\\sqrt{8/3}$. The same trick produces bounds that hold at <em>all</em> sample sizes at once. Let $X_1,X_2,\\dots$ be independent in $\\mathrm{subG}(1)$ and $S_n=\\sum_{i\\le n}X_i$.</p><ol><li>Show that $L_n(\\lambda)=e^{\\lambda S_n-n\\lambda^2/2}$ is a nonnegative supermartingale with $L_0=1$.</li><li>Average over $\\lambda\\sim N(0,\\frac1\\rho)$ and compute $\\bar L_n$.</li><li>Use Ville's inequality $\\Pr(\\exists n:\\bar L_n\\ge\\frac1\\alpha)\\le\\alpha$ to get a boundary for $|S_n|$ valid for all $n$.</li><li>Compare it with Hoeffding at a fixed $n$. Where have you met this expression in the linear bandit lesson?</li></ol>",
      "whyItMatters": "A live strategy is looked at every day. A fixed-n interval that is checked daily is wrong with a much higher probability than stated; this version is not.",
      "hints": [
        "Condition on the past and use the definition of subG(1). You need only that each increment is sub-Gaussian given the past.",
        "Complete the square, as in the proof of the sharp conversion.",
        "Set $\\rho=n_0$, the sample size at which you want the boundary to be tight."
      ],
      "keyPoints": [
        "$\\mathbb E[L_n\\mid\\mathcal F_{n-1}]=L_{n-1}\\,\\mathbb E[e^{\\lambda X_n-\\lambda^2/2}\\mid\\mathcal F_{n-1}]\\le L_{n-1}$. An average over $\\lambda$ of supermartingales is a supermartingale (positive terms, Tonelli).",
        "$\\bar L_n=\\sqrt{\\frac\\rho{n+\\rho}}\\exp\\Big(\\frac{S_n^2}{2(n+\\rho)}\\Big)$.",
        "With probability at least $1-\\alpha$, for all $n$: $|S_n|\\le\\sqrt{(n+\\rho)\\log\\frac{n+\\rho}{\\rho\\alpha^2}}$.",
        "At $n=\\rho$, $\\alpha=5\\%$ the boundary is $3.66\\sqrt n$, against $2.72\\sqrt n$ for Hoeffding and $1.96\\sqrt n$ for the normal quantile. The price for unlimited looking is a factor of about $1.35$ in width at the design point, and slow logarithmic growth elsewhere.",
        "The self-normalised bound behind LinUCB is the same calculation with a vector $\\lambda$: $n+\\rho$ becomes the regularised design matrix and the logarithm a log-determinant."
      ],
      "followUps": [
        "The process $\\bar L_n$ is a likelihood ratio of a mixture against the null. What is its reciprocal at a data-dependent stopping time?",
        "How do you choose $\\rho$ if you plan to review a strategy after one, three and five years?"
      ],
      "source": {
        "label": "Original; combines RH §1.2 with the self-normalised bound for linear bandits",
        "url": "https://arxiv.org/abs/2310.19244",
        "relation": "original"
      }
    },
    {
      "id": "hds-conc-q8",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>A colleague proposes: “By Johnson-Lindenstrauss, a random Gaussian map from $p=2000$ stocks to $m=200$ random portfolios preserves the geometry of the return vectors. So we can estimate the $200\\times200$ covariance of these portfolios, which is easy, and compute the minimum-variance portfolio there.”</p><ol><li>What exactly does the lemma preserve, and for which vectors?</li><li>Take $\\Sigma=I$ and assume it is known. Compute the variance of the best portfolio (weights adding to one) inside the span of the $m$ random portfolios, and compare it with the true optimum.</li><li>Explain why distances survive while the optimum gets ten times worse.</li><li>For which tasks on return data is a random projection a sensible tool?</li></ol>",
      "whyItMatters": "“Preserves geometry” is a statement about a finite list of vectors fixed in advance. Optimisation looks for a new vector, and usually in the directions that a projection removes.",
      "hints": [
        "Portfolios available after compression have weights $w=A^Tv$. This is an $m$-dimensional subspace of $\\mathbf R^p$.",
        "Minimise $\\|w\\|_2^2$ subject to $\\mathbf 1^Tw=1$ and $w$ in the subspace. The answer involves the projection of $\\mathbf 1$ on it.",
        "For a random $m$-dimensional subspace, $\\mathbb E\\|P\\mathbf 1\\|_2^2=\\frac mp\\|\\mathbf 1\\|_2^2$."
      ],
      "keyPoints": [
        "It preserves the pairwise distances of the $n$ daily return vectors, up to $1\\pm\\varepsilon$, with $m\\ge8\\varepsilon^{-2}\\log(n^2/\\delta)$. With $m=200$ and a few hundred days the guaranteed $\\varepsilon$ is not even below one half. It says nothing about weights chosen afterwards.",
        "Full problem: $w=\\mathbf 1/p$, variance $\\frac1p=0.0005$. Restricted: the minimum is $1/\\|P\\mathbf 1\\|_2^2\\approx\\frac1m=0.005$ (the exact mean is $\\frac{p-2}{p(m-2)}=0.00505$, because $\\|P\\mathbf 1\\|_2^2/p$ has a Beta$(\\frac m2,\\frac{p-m}2)$ law). Ten times the variance, before any estimation error.",
        "Diversification needs all $p$ directions; the subspace contains only $m$ of them. Low-variance combinations are the hard part of the problem, and the map keeps lengths on average over directions, not the smallest eigenvalues of what it leaves out.",
        "Suitable: nearest-neighbour search over days or stocks with very large feature vectors, clustering, approximate regression with many more rows than columns. For covariance matrices use shrinkage or factors, which keep all assets."
      ],
      "followUps": [
        "Suppose returns have three strong factors and small residual variance. Does the comparison get better or worse?",
        "Averaging the solution over many random projections is a known form of regularisation. Which matrix does this average invert, roughly?"
      ],
      "source": {
        "label": "HDP Theorem 5.3.1 (Johnson-Lindenstrauss lemma)",
        "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf",
        "relation": "motivated by"
      }
    }
  ],
  "projects": [
    {
      "id": "hds-conc-r1",
      "title": "Replicate the spurious correlation figure of Fan, Han & Liu (2014)",
      "level": "replication",
      "hours": "4–6",
      "paper": {
        "label": "Fan, Han & Liu (2014) — Challenges of Big Data Analysis, National Science Review 1, 293–314",
        "url": "https://arxiv.org/abs/1308.1479"
      },
      "goal": "Reproduce Figure 2 of the paper: the largest absolute sample correlation between one variable and d − 1 independent others for n = 60 and d = 800 or 6400 (panel a), and the largest multiple correlation with four of them (panel b). Panel a follows from the law of a random direction, so predict it with a formula first. Panel b hides a surprise about what was actually maximised.",
      "data": "None. Independent standard normal data, n = 60, d ∈ {800, 6400}, 1,000 repetitions (300 are enough for d = 6400).",
      "steps": [
        "Derive the law of one sample correlation: r² follows a Beta(1/2, (n−2)/2) distribution. Deduce the exact quantiles of the maximum over d − 1 variables, which are conditionally independent given the first.",
        "Compare three predictions of the median: the exact one, the sphere bound of this module, and √(2 log(2(d−1)))/√n.",
        "Simulate panel a and overlay your formula. Compare the location of the histograms with the published figure.",
        "Panel b: equation (5) of the paper defines a maximum over all subsets of four variables. Explain why an exhaustive search is impossible, and implement greedy forward selection, which gives a lower bound for that maximum.",
        "Also compute the multiple correlation with the four variables that have the largest marginal correlations. Compare both versions with the published panel b and decide which one it shows.",
        "Translate: a researcher regresses 60 monthly returns on the best four of 800 candidate signals. What R² does pure noise give?"
      ],
      "deliverables": [
        "Code with a test of the Beta law.",
        "Two figures in the layout of the paper, with your formula for panel a.",
        "Half a page on panel b: definition, computation and what the published histogram shows."
      ],
      "acceptance": [
        "Panel a: medians 0.419 (d = 800) and 0.479 (d = 6400) from the formula, simulated medians within 0.005 of them. The published histograms peak near 0.41 and 0.47.",
        "Panel b with greedy selection: mean multiple correlation about 0.72 (d = 800) and 0.81 (d = 6400).",
        "Panel b with the four largest marginal correlations: about 0.65 and 0.72, which is where the published histograms are centred.",
        "The write-up states that the maximum in equation (5) is at least the greedy value, so the published panel b understates it, and that this strengthens the paper's message.",
        "The noise R² for the last step is reported as about 0.52 (greedy, d = 800)."
      ],
      "extensions": [
        "Replace normal data by t₃ data with a common volatility factor and measure how far panel a moves to the right.",
        "Repeat for n = 252 and d = 500 with all pairs, and compare with the bound of the lesson on random vectors (0.35 at 5%)."
      ]
    }
  ],
  "problems": [
    {
      "id": "hds-conc-x1",
      "title": "Is 25 breaches out of 1,000 bad luck? Three bounds for a rare event",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "RH Theorem 1.9 and the remark on its missing variance; HDP Theorem 2.9.5 and Exercise 2.24",
        "url": "https://arxiv.org/abs/2310.19244",
        "relation": "motivated by"
      },
      "stem": "<p>A value-at-risk model promises a breach on $1\\%$ of days. If it is right and days are independent, the number of breaches in $n=1000$ days is $S\\sim\\mathrm{Bin}(1000,0.01)$, with mean $10$. You observe $25$. All parts concern $\\Pr(S\\ge25)$, a deviation of $t=15$. Bernstein's inequality for independent centred $Y_i\\le b$ with total variance $v$ reads $\\Pr(\\sum_iY_i\\ge t)\\le\\exp\\big(-\\frac{t^2/2}{v+bt/3}\\big)$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the bounds of Hoeffding (range $1$) and Bernstein. The exact value is $4.2\\times10^{-5}$.",
          "hints": [
            "$Y_i=X_i-0.01\\le0.99$ and $v=1000\\cdot0.01\\cdot0.99$."
          ],
          "solution": "<p><em>Hoeffding.</em> Each centred indicator is in $\\mathrm{subG}(\\frac14)$, so $\\Pr\\le e^{-2t^2/n}=e^{-0.45}=0.638$.</p><p><em>Bernstein.</em> $v=9.9$ and $b=0.99$, so $bt/3=4.95$. The exponent is $\\frac{112.5}{14.85}=7.576$, and the bound is $e^{-7.576}=5.1\\times10^{-4}$.</p><p>Hoeffding does not reject the model at all; Bernstein rejects it at any usual level.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Hoeffding: exponent 0.45, value 0.638"
            },
            {
              "pts": 1,
              "item": "Variance 9.9 and b = 0.99"
            },
            {
              "pts": 1,
              "item": "Bernstein value about 5.1e-4"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "For a general breach probability $\\pi$ and deviation $t=n\\varepsilon$, when is the Bernstein exponent larger than the Hoeffding exponent? Evaluate the condition for $\\pi=0.01$ and for $\\pi=\\frac12$.",
          "hints": [
            "Divide both exponents by $n\\varepsilon^2$."
          ],
          "solution": "<p>Hoeffding: $2n\\varepsilon^2$. Bernstein: $\\frac{n\\varepsilon^2}{2(\\pi(1-\\pi)+(1-\\pi)\\varepsilon/3)}$. The second is larger exactly when</p>$$\\pi(1-\\pi)+\\frac{(1-\\pi)\\varepsilon}3\\lt\\frac14.$$<p>For $\\pi=0.01$: $0.0099+0.33\\,\\varepsilon\\lt0.25$, that is $\\varepsilon\\lt0.728$. This covers every deviation of practical interest. For $\\pi=\\frac12$ the variance is already $\\frac14$, so the condition fails for every $\\varepsilon\\gt0$ and Hoeffding is better.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Both exponents per nε²"
            },
            {
              "pts": 1,
              "item": "Condition stated"
            },
            {
              "pts": 1,
              "item": "0.728 for π = 0.01 and never for π = 1/2"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Use the $\\psi_2$ form instead: $\\Pr(|\\sum_iY_i|\\ge t)\\le2\\exp\\big(-t^2/(6\\sum_i\\|Y_i\\|_{\\psi_2}^2)\\big)$ with $\\|X_i\\|_{\\psi_2}=1/\\sqrt{\\log(1+1/\\pi)}$ and the centring lemma. What do you get, and why is it so poor although $\\|X_i\\|_{\\psi_2}$ does depend on $\\pi$?",
          "hints": [
            "$\\|Y_i\\|_{\\psi_2}\\le2\\|X_i\\|_{\\psi_2}$."
          ],
          "solution": "<p>$\\|X_i\\|_{\\psi_2}^2=\\frac1{\\log101}=0.2167$, so $\\|Y_i\\|_{\\psi_2}^2\\le4\\cdot0.2167=0.867$ and $6\\cdot1000\\cdot0.867=5201$. The exponent is $\\frac{225}{5201}=0.043$, and the bound $2e^{-0.043}=1.92$ is empty.</p><p>Two reasons. The absolute constants cost a large factor. More important, $\\|X_i\\|_{\\psi_2}^2$ decreases only like $1/\\log(1/\\pi)$ as $\\pi\\to0$, while the variance decreases like $\\pi$. A sub-Gaussian bound must cover the event $X_i=1$ with one Gaussian curve, so it cannot use the fact that the event is rare.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "ψ₂ norm after centring, at most 0.867 squared"
            },
            {
              "pts": 1,
              "item": "Bound 1.92, no information"
            },
            {
              "pts": 1,
              "item": "1/log(1/π) against π"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "The normal approximation $\\bar\\Phi(15/\\sqrt{9.9})$ gives $9.3\\times10^{-7}$. Compare it with the exact value. Then name the assumption of the whole calculation that is most doubtful for VaR breaches and say in which direction it biases the conclusion.",
          "hints": [
            "When do breaches occur?"
          ],
          "solution": "<p>The normal value is about $45$ times too small. The binomial with mean $10$ is skewed to the right, and $4.8$ standard deviations is far in the tail. A bound errs on the safe side; the approximation does not.</p><p>The doubtful assumption is independence. Breaches cluster when volatility rises faster than the model adapts. Clustering makes $25$ breaches more likely than the binomial says for the same average rate, so all p-values here overstate the evidence against the <em>average</em> level. The cluster is itself evidence against the model, but of a different fault.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Factor about 45 and the reason (skewed tail)"
            },
            {
              "pts": 1,
              "item": "Clustering, with the direction"
            }
          ]
        }
      ],
      "takeaway": "Hoeffding pays for the range, Bernstein for the variance. For rare events the variance is the whole story."
    },
    {
      "id": "hds-conc-x2",
      "title": "The t-statistic tames heavy tails, but not skewness",
      "points": 14,
      "difficulty": 3,
      "source": {
        "label": "RH Theorem 1.6 (sub-Gaussian weighted sums), applied to self-normalised sums",
        "url": "https://arxiv.org/abs/2310.19244",
        "relation": "motivated by"
      },
      "stem": "<p>Let $X_1,\\dots,X_n$ be independent and <em>symmetric</em> ($X_i$ and $-X_i$ have the same law), with $\\Pr(X_i=0)=0$. No moment is assumed to exist. Let</p>$$W=\\frac{\\sum_iX_i}{\\sqrt{\\sum_iX_i^2}},\\qquad t=\\frac{\\sqrt n\\,\\bar X}s,\\qquad s^2=\\frac1{n-1}\\sum_i(X_i-\\bar X)^2.$$",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Prove $\\Pr(W\\ge w)\\le e^{-w^2/2}$ for all $w\\ge0$.",
          "hints": [
            "$(X_1,\\dots,X_n)$ has the same law as $(\\varepsilon_1|X_1|,\\dots,\\varepsilon_n|X_n|)$ with independent signs.",
            "Condition on the absolute values."
          ],
          "solution": "<p>By symmetry and independence, $(X_i)_i$ has the same law as $(\\varepsilon_i|X_i|)_i$, where the $\\varepsilon_i$ are independent random signs, independent of the $|X_i|$. The denominator does not change with the signs.</p><p>Condition on $|X_1|,\\dots,|X_n|$. Then $W=\\sum_ia_i\\varepsilon_i$ with <em>fixed</em> weights $a_i=|X_i|/\\sqrt{\\sum_kX_k^2}$ and $\\sum_ia_i^2=1$. Random signs are in $\\mathrm{subG}(1)$, so by the general Hoeffding inequality $\\Pr(W\\ge w\\mid|X_1|,\\dots,|X_n|)\\le e^{-w^2/2}$. The bound does not depend on the condition, so it holds unconditionally.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Symmetrisation: signs independent of absolute values"
            },
            {
              "pts": 2,
              "item": "Conditional weights with unit norm and Hoeffding"
            },
            {
              "pts": 1,
              "item": "Removing the conditioning"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Show that $W^2=\\frac{nt^2}{n-1+t^2}$ and deduce $\\Pr(t\\ge\\tau)\\le\\exp\\Big(-\\frac{n\\tau^2}{2(n-1+\\tau^2)}\\Big)$ for $\\tau\\gt0$. Evaluate it for $n=60$, $\\tau=3$.",
          "hints": [
            "Write $\\sum_iX_i^2=(n-1)s^2+n\\bar X^2$."
          ],
          "solution": "<p>$\\sum_iX_i=n\\bar X=\\sqrt n\\,s\\,t$, and $\\sum_iX_i^2=(n-1)s^2+n\\bar X^2=s^2(n-1+t^2)$. Hence $W=\\sqrt n\\,t/\\sqrt{n-1+t^2}$, which gives the identity. If $s=0$, all $X_i$ are equal, $t=\\pm\\infty$ and $W=\\pm\\sqrt n$, the limit of the formula.</p><p>The map $t\\mapsto W$ is increasing, so $\\{t\\ge\\tau\\}=\\{W\\ge w\\}$ with $w^2=\\frac{n\\tau^2}{n-1+\\tau^2}$, and (a) gives the claim. For $n=60$, $\\tau=3$: $w^2=\\frac{540}{68}=7.94$ and the bound is $e^{-3.97}=0.0189$. (For normal data the exact value is $0.00198$. For Cauchy data, which have no mean, a simulation gives about $0.0002$.)</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Sum of squares decomposition and identity"
            },
            {
              "pts": 2,
              "item": "Monotone map and the bound"
            },
            {
              "pts": 1,
              "item": "0.0189"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Now let $X_i=1$ with probability $0.99$ and $X_i=-99$ with probability $0.01$. Compute the mean, the probability of $t=+\\infty$ for $n=60$, and compare with (b). Which assumption failed? What does this say about $t$-statistics of short-volatility strategies?",
          "hints": [
            "When is the sample standard deviation zero?"
          ],
          "solution": "<p>The mean is $0.99-0.99=0$. If no crash occurs, all observations equal $1$, so $s=0$ and $t=+\\infty$. This has probability $0.99^{60}=0.547$, against a bound of $0.0189$ for $t\\ge3$. So the inequality fails, and by a wide margin.</p><p>Symmetry failed. Independence holds, all moments are finite, and the variable is even bounded. Heavy but symmetric tails make the $t$-statistic conservative, because one big observation inflates the denominator too. Negative skewness does the opposite: a sample without the rare loss has a high mean and a low volatility at the same time. For a strategy that sells insurance, a high $t$-statistic in a calm sample is the typical outcome under zero expected return.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Mean zero"
            },
            {
              "pts": 1,
              "item": "0.547"
            },
            {
              "pts": 1,
              "item": "Symmetry is the failing assumption, not tails"
            },
            {
              "pts": 1,
              "item": "Interpretation: high mean and low volatility together"
            }
          ]
        }
      ],
      "takeaway": "For symmetric data the t-statistic is sub-Gaussian with no moment assumption at all. Skewness, not kurtosis, is what makes it lie."
    },
    {
      "id": "hds-conc-x3",
      "title": "The thin shell with four moments, and how many stocks a cross-section contains",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "HDP Exercises 3.1 and 3.2 (adapted, with a factor model added)",
        "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf",
        "relation": "adapted from"
      },
      "stem": "<p>$X\\in\\mathbf R^p$ has $\\mathbb E\\|X\\|_2^2=p$. Write $D=\\|X\\|_2-\\sqrt p$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Prove $\\mathbb ED^2\\le\\frac1p\\operatorname{Var}(\\|X\\|_2^2)$. No independence is needed. Then evaluate the right side for independent coordinates with $\\mathbb EX_j=0$, $\\mathbb EX_j^2=1$, $\\mathbb EX_j^4=\\kappa$.",
          "hints": [
            "$\\|X\\|_2^2-p=(\\|X\\|_2-\\sqrt p)(\\|X\\|_2+\\sqrt p)$."
          ],
          "solution": "<p>Since $\\|X\\|_2+\\sqrt p\\ge\\sqrt p$, $|D|\\le\\frac{|\\,\\|X\\|_2^2-p\\,|}{\\sqrt p}$. Square and take expectations: $\\mathbb ED^2\\le\\frac1p\\mathbb E(\\|X\\|_2^2-p)^2=\\frac1p\\operatorname{Var}(\\|X\\|_2^2)$, because $\\mathbb E\\|X\\|_2^2=p$.</p><p>For independent coordinates $\\operatorname{Var}(\\sum_jX_j^2)=\\sum_j(\\mathbb EX_j^4-1)=p(\\kappa-1)$. So $\\mathbb ED^2\\le\\kappa-1$, for every $p$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Factorisation and the inequality"
            },
            {
              "pts": 2,
              "item": "Bound κ − 1"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "In the independent case deduce $\\sqrt p-\\frac{\\kappa-1}{2\\sqrt p}\\le\\mathbb E\\|X\\|_2\\le\\sqrt p$. Which result of the lesson does this extend, and what is lost?",
          "hints": [
            "Expand $\\mathbb ED^2$."
          ],
          "solution": "<p>$\\mathbb ED^2=\\mathbb E\\|X\\|_2^2-2\\sqrt p\\,\\mathbb E\\|X\\|_2+p=2p-2\\sqrt p\\,\\mathbb E\\|X\\|_2$. This is at least $0$, which is the upper bound, and at most $\\kappa-1$, which is the lower bound.</p><p>It extends the concentration of the norm to coordinates with four finite moments, for example $t_5$. What is lost is the tail: Chebyshev gives $\\Pr(|D|\\ge u)\\le\\frac{\\kappa-1}{u^2}$ in place of $2e^{-u^2/(36K^4)}$. For a union bound over many vectors that is a serious loss.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Both inequalities"
            },
            {
              "pts": 1,
              "item": "Polynomial instead of Gaussian tail"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Now $X\\sim N(0,\\Sigma)$ with $\\Sigma_{jj}=1$ and all correlations $\\rho=0.2$, $p=1000$: a residual cross-section with one factor left in. Show $\\operatorname{Var}(\\|X\\|_2^2)=2\\operatorname{tr}\\Sigma^2$ and compute the standard deviation of the mean square $\\frac1p\\|X\\|_2^2$. Compare it with $\\rho=0$.",
          "hints": [
            "Rotate to the eigenbasis of $\\Sigma$."
          ],
          "solution": "<p>By rotation invariance $\\|X\\|_2^2$ has the law of $\\sum_j\\lambda_jg_j^2$ with $\\lambda_j$ the eigenvalues of $\\Sigma$. As $\\operatorname{Var}(g^2)=2$, the variance is $2\\sum_j\\lambda_j^2=2\\operatorname{tr}\\Sigma^2=2\\sum_{j,k}\\Sigma_{jk}^2$.</p><p>Here $\\operatorname{tr}\\Sigma^2=p\\,(1+(p-1)\\rho^2)=1000\\,(1+39.96)=40{,}960$. So $\\operatorname{Var}(\\frac1p\\|X\\|_2^2)=\\frac{81{,}920}{10^6}=0.0819$, standard deviation $0.286$. For $\\rho=0$ it is $\\sqrt{2/1000}=0.0447$, more than six times smaller.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Eigenbasis argument, 2 tr Σ²"
            },
            {
              "pts": 1,
              "item": "tr Σ² = 40,960"
            },
            {
              "pts": 1,
              "item": "0.286 against 0.0447"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Define the effective dimension $p_{\\mathrm{eff}}$ as the number of independent coordinates that would give the same standard deviation. Compute it, and its limit as $p\\to\\infty$ with $\\rho$ fixed. Which assumption of the norm theorem has failed?",
          "hints": [
            "Solve $\\frac2{p_{\\mathrm{eff}}}=\\frac{2\\operatorname{tr}\\Sigma^2}{p^2}$."
          ],
          "solution": "<p>$p_{\\mathrm{eff}}=\\frac{p^2}{\\operatorname{tr}\\Sigma^2}=\\frac{10^6}{40{,}960}=24.4$. In general it is $\\frac p{1+(p-1)\\rho^2}\\to\\frac1{\\rho^2}=25$. A cross-section of a thousand stocks with residual correlation $0.2$ measures its own dispersion no better than $25$ independent stocks, and adding stocks does not help.</p><p>The failing assumption is independence of the coordinates. The one-dimensional tails are perfectly Gaussian.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "24.4 and limit 25"
            },
            {
              "pts": 1,
              "item": "Independence, not tails"
            }
          ]
        }
      ],
      "takeaway": "Length concentrates because many independent terms are added. With a common factor the effective number of terms is 1/ρ², however many names you hold."
    },
    {
      "id": "hds-conc-x4",
      "title": "Median of means: Gaussian-size errors from two moments",
      "points": 14,
      "difficulty": 2,
      "source": {
        "label": "RH Problem 1.8 (adapted); HDP §2.4",
        "url": "https://arxiv.org/abs/2310.19244",
        "relation": "adapted from"
      },
      "stem": "<p>$X_1,\\dots,X_n$ are independent with mean $\\mu$ and variance $\\sigma^2$; nothing else is known. Split the data into $G$ groups of $k$ observations, $n=Gk$, let $\\bar X_g$ be the group means, and let $\\hat\\mu$ be their median. All statements are one-sided (upper deviations).</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that one group mean exceeds $\\mu+\\frac{2\\sigma}{\\sqrt k}$ with probability at most $\\frac14$. Deduce $\\Pr\\big(\\hat\\mu\\ge\\mu+\\frac{2\\sigma}{\\sqrt k}\\big)\\le e^{-G/8}$.",
          "hints": [
            "If the median is too high, how many groups are too high?",
            "Count bad groups and apply Hoeffding's inequality to indicators with range 1."
          ],
          "solution": "<p>Chebyshev: $\\Pr(\\bar X_g-\\mu\\ge\\frac{2\\sigma}{\\sqrt k})\\le\\frac{\\sigma^2/k}{4\\sigma^2/k}=\\frac14$. If the median is at least $\\mu+\\frac{2\\sigma}{\\sqrt k}$, at least half of the groups are. Let $B$ be the number of such groups. It is a sum of $G$ independent indicators with probabilities at most $\\frac14$, so $\\mathbb EB\\le\\frac G4$ and Hoeffding's inequality for range $1$ gives</p>$$\\Pr\\big(B\\ge\\tfrac G2\\big)\\le\\Pr\\big(B-\\mathbb EB\\ge\\tfrac G4\\big)\\le e^{-2(G/4)^2/G}=e^{-G/8}.$$",
          "rubric": [
            {
              "pts": 1,
              "item": "Chebyshev for one group"
            },
            {
              "pts": 1,
              "item": "Median bad implies half of the groups bad"
            },
            {
              "pts": 2,
              "item": "Hoeffding for the count"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Choose $G=8\\log(1/\\delta)$ (assume it is an integer that divides $n$). Show $\\hat\\mu\\le\\mu+4\\sigma\\sqrt{\\frac{2\\log(1/\\delta)}n}$ with probability at least $1-\\delta$. For $n=1024$ and $\\delta=e^{-8}=3.4\\times10^{-4}$ compare the guarantees of (i) median of means, (ii) the sample mean by the one-sided Chebyshev (Cantelli) inequality $\\Pr(\\bar X-\\mu\\ge u)\\le\\frac{\\sigma^2/n}{\\sigma^2/n+u^2}$, (iii) the sample mean if the data were normal (upper quantile $3.40$).",
          "hints": [
            "$k=n/G$."
          ],
          "solution": "<p>$\\frac{2\\sigma}{\\sqrt k}=2\\sigma\\sqrt{\\frac Gn}=2\\sigma\\sqrt{\\frac{8\\log(1/\\delta)}n}=4\\sigma\\sqrt{\\frac{2\\log(1/\\delta)}n}$.</p><p>(i) $G=64$, $k=16$: error $\\frac{2\\sigma}4=0.5\\,\\sigma$. (ii) Setting Cantelli's bound equal to $\\delta$ gives $u=\\sigma\\sqrt{\\frac{1/\\delta-1}n}=\\sigma\\sqrt{\\frac{2980}{1024}}=1.71\\,\\sigma$. (iii) $\\frac{3.40\\,\\sigma}{32}=0.106\\,\\sigma$.</p><p>Median of means has the $\\sqrt{\\log(1/\\delta)}$ rate of Gaussian data with two moments only, but a constant about five times worse than the normal case.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Formula from k = n/G"
            },
            {
              "pts": 1,
              "item": "0.5σ and 1.71σ"
            },
            {
              "pts": 1,
              "item": "0.106σ and the comparison"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Is the bad guarantee (ii) real? Take $X=\\pm a\\sigma$ with probability $\\frac1{2a^2}$ each and $X=0$ otherwise, $a=1.2\\,n$. Check the variance and show that $\\Pr(\\bar X\\ge1.2\\,\\sigma)$ is about $\\frac n{2a^2}$ and exceeds $\\delta$. What does the median of means return?",
          "hints": [
            "One positive jump and no negative one is enough."
          ],
          "solution": "<p>$\\operatorname{Var}X=a^2\\sigma^2\\cdot\\frac1{a^2}=\\sigma^2$. With $a=1.2n$ a single positive jump gives $\\bar X=\\frac{a\\sigma}n=1.2\\,\\sigma$. The expected number of positive jumps is $\\frac n{2a^2}=\\frac{1024}{2\\cdot1228.8^2}=3.39\\times10^{-4}$; as this is tiny, the probability of exactly one positive jump and no negative one is $3.39\\times10^{-4}$ to three digits. It is larger than $\\delta=3.35\\times10^{-4}$.</p><p>So at this confidence level the sample mean really can be off by $1.2\\,\\sigma$. The jump spoils one group of $64$. The median of the group means is $0=\\mu$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Variance σ²"
            },
            {
              "pts": 2,
              "item": "Probability 3.39e-4 > δ from one jump"
            },
            {
              "pts": 1,
              "item": "Median of means unaffected"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "For which confidence levels is the guarantee of (i) better than that of (ii)? Give one reason not to use the median of means for a strategy with skewed returns.",
          "hints": [
            "Compare $32\\log x$ with $x-1$ for $x=1/\\delta$."
          ],
          "solution": "<p>Squared errors in units of $\\frac{\\sigma^2}n$: $32\\log\\frac1\\delta$ against $\\frac1\\delta-1$. They are equal at $\\frac1\\delta\\approx164$, so median of means has the better guarantee only for $\\delta\\lt0.6\\%$. At $5\\%$ the plain mean wins even in the worst case. The gain appears when many estimates are combined by a union bound.</p><p>With skewed returns each group mean of small $k$ has a skewed law, whose median differs from its mean. For a payoff with rare losses the median of means is biased upwards, the wrong direction for risk. (Another valid answer: the estimator depends on $\\delta$, so there is no single estimate with a sub-Gaussian law.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Crossing near δ = 0.6%"
            },
            {
              "pts": 1,
              "item": "Skewness bias or dependence on δ"
            }
          ]
        }
      ],
      "takeaway": "Heavy tails hurt the mean only at high confidence. That is exactly where one works when thousands of signals are estimated at once."
    },
    {
      "id": "hds-conc-x5",
      "title": "A hurdle for a search that never ends",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "RH Problem 1.3 and HDP Exercise 2.37 (adapted)",
        "url": "https://arxiv.org/abs/2310.19244",
        "relation": "adapted from"
      },
      "stem": "<p>You test signals one after another and do not know in advance how many there will be. Under the null the $i$-th test statistic satisfies $X_i\\in\\mathrm{subG}(1)$. The statistics may depend on each other.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Let $h_i=\\sqrt{2\\log\\frac{\\pi^2i^2}{6\\delta}}$. Show that $\\Pr(\\exists i\\ge1:\\ X_i\\ge h_i)\\le\\delta$. Which fact about $\\sum\\frac1{i^2}$ is used, and which other sequences would do?",
          "hints": [
            "Union bound with unequal shares of the error probability."
          ],
          "solution": "<p>$\\Pr(X_i\\ge h_i)\\le e^{-h_i^2/2}=\\frac{6\\delta}{\\pi^2i^2}$. The union bound holds for countably many events, so the probability is at most $\\frac{6\\delta}{\\pi^2}\\sum_{i\\ge1}\\frac1{i^2}=\\delta$, because the sum is $\\frac{\\pi^2}6$. Dependence plays no role.</p><p>Any positive $\\delta_i$ with $\\sum_i\\delta_i\\le\\delta$ works, with $h_i=\\sqrt{2\\log(1/\\delta_i)}$. A finite plan of $N$ tests with $\\delta_i=\\frac\\delta N$ is Bonferroni.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Tail of each test"
            },
            {
              "pts": 1,
              "item": "Summation to δ"
            },
            {
              "pts": 1,
              "item": "General δᵢ, Bonferroni as a case"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Compute $h_i$ for $i=1,10,100,1000$ at $\\delta=5\\%$. Compare with $\\sqrt{2\\log(i/\\delta)}$, the hurdle of someone who knew from the start that exactly $i$ tests would be run.",
          "hints": [
            "$\\frac{\\pi^2}{6\\cdot0.05}=32.9$."
          ],
          "solution": "<table><thead><tr><th>$i$</th><th>$h_i$</th><th>$\\sqrt{2\\log(i/0.05)}$</th></tr></thead><tbody><tr><td>1</td><td>2.64</td><td>2.45</td></tr><tr><td>10</td><td>4.02</td><td>3.26</td></tr><tr><td>100</td><td>5.04</td><td>3.90</td></tr><tr><td>1000</td><td>5.88</td><td>4.45</td></tr></tbody></table><p>Not knowing $N$ costs about $29\\%$ at the hundredth test. Asymptotically the ratio tends to $\\sqrt2$, since $\\log i^2=2\\log i$. A slower sequence $\\delta_i\\propto\\frac1{i\\log^2(i+1)}$ removes this factor in the limit.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Values of hᵢ"
            },
            {
              "pts": 1,
              "item": "Comparison, limit √2"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Show that $\\mathbb E\\sup_{i\\ge1}\\frac{X_i}{\\sqrt{\\log(2i)}}\\le2+\\frac{\\pi^2}6\\int_2^\\infty2^{-u^2/2}du$ (about $2.24$), although $\\mathbb E\\sup_iX_i=\\infty$ for independent normal variables.",
          "hints": [
            "$\\mathbb EZ\\le2+\\int_2^\\infty\\Pr(Z\\gt u)\\,du$.",
            "$(2i)^{-u^2/2}\\le2^{-u^2/2}i^{-2}$ for $u\\ge2$."
          ],
          "solution": "<p>Let $Z$ be the supremum. For $u\\ge2$ the union bound gives $\\Pr(Z\\gt u)\\le\\sum_i\\Pr(X_i\\gt u\\sqrt{\\log(2i)})\\le\\sum_i(2i)^{-u^2/2}\\le2^{-u^2/2}\\sum_ii^{-2}=\\frac{\\pi^2}62^{-u^2/2}$, because $\\frac{u^2}2\\ge2$. As $\\mathbb EZ\\le2+\\int_2^\\infty\\Pr(Z\\gt u)du$, the claim follows. The integral is $\\sqrt{\\frac{2\\pi}{\\log2}}\\,\\bar\\Phi(2\\sqrt{\\log2})=0.144$, and $2+1.645\\cdot0.144=2.24$.</p><p>Without the weights, independent normals satisfy $\\Pr(\\max_{i\\le N}X_i\\lt t)\\to0$ for every $t$, so the supremum is infinite almost surely. The factor $\\sqrt{\\log i}$ is exactly the growth that has to be removed.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Union bound and tail for u ≥ 2"
            },
            {
              "pts": 1,
              "item": "Integration and the contrast with no weights"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Your next signal idea usually comes from looking at the results of the previous ones on the same data. Is the guarantee of (a) still valid?",
          "hints": [
            "What exactly must hold for $X_i$ when the $i$-th test was chosen after seeing the data?"
          ],
          "solution": "<p>Not in general. (a) needs $X_i\\in\\mathrm{subG}(1)$ for the statistic that is actually computed at step $i$. If the $i$-th signal is chosen after seeing the same returns, its statistic is a maximum over the alternatives that were considered implicitly, and it is no longer centred and sub-Gaussian under the null.</p><p>It remains valid if test $i$ uses data that are independent of the choice (new data, a new market), or if the idea list was fixed beforehand and only the order or the stopping point depends on results.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "No: selection on the same data destroys the marginal law"
            },
            {
              "pts": 1,
              "item": "When it stays valid"
            }
          ]
        }
      ],
      "takeaway": "An unknown number of tests costs a constant factor in the hurdle, provided the budget is spread out in advance and each test is honest."
    },
    {
      "id": "hds-conc-x6",
      "title": "Johnson-Lindenstrauss with coin flips",
      "points": 14,
      "difficulty": 3,
      "source": {
        "label": "RH Theorem 1.28 and Problem 1.9 (adapted: sign matrix in place of a random projection)",
        "url": "https://arxiv.org/abs/2310.19244",
        "relation": "adapted from"
      },
      "stem": "<p>Let $A=\\frac1{\\sqrt m}E$, where $E$ is $m\\times p$ with independent random signs. Fix a unit vector $z\\in\\mathbf R^p$ and let $Z=\\sum_k\\varepsilon_kz_k$ be one entry of $Ez$. The rows of $E$ are independent, so $\\|Az\\|_2^2=\\frac1m\\sum_{j\\le m}Z_j^2$ with independent copies $Z_j$ of $Z$. The goal is to replace Gaussian entries by coin flips at no cost.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Prove $\\mathbb Ee^{sZ^2}\\le(1-2s)^{-1/2}$ for $0\\le s\\lt\\frac12$. Deduce $\\Pr(\\|Az\\|_2^2\\ge1+\\varepsilon)\\le e^{-m\\varepsilon^2/8}$ for $0\\lt\\varepsilon\\le1$.",
          "hints": [
            "$Z\\in\\mathrm{subG}(1)$. Average its MGF bound over $\\lambda\\sim N(0,2s)$.",
            "$-s-\\frac12\\log(1-2s)\\le2s^2$ for $0\\le s\\le\\frac14$; try $s=\\frac\\varepsilon4$."
          ],
          "solution": "<p>$Z$ is a weighted sum of signs with $\\sum_kz_k^2=1$, so $Z\\in\\mathrm{subG}(1)$. Let $\\lambda\\sim N(0,2s)$ be independent of $Z$. Then $\\mathbb E[e^{\\lambda Z}\\mid Z]=e^{sZ^2}$ and $\\mathbb E[e^{\\lambda Z}\\mid\\lambda]\\le e^{\\lambda^2/2}$. Exchange the order: $\\mathbb Ee^{sZ^2}\\le\\mathbb Ee^{\\lambda^2/2}=(1-2s)^{-1/2}$.</p><p>So the MGF of $Z^2-1$ is at most that of $g^2-1$, and for $s\\le\\frac14$ at most $e^{2s^2}$. By Markov and independence of the rows, $\\Pr(\\sum_j(Z_j^2-1)\\ge m\\varepsilon)\\le e^{-sm\\varepsilon+2ms^2}$. With $s=\\frac\\varepsilon4\\le\\frac14$ the exponent is $-\\frac{m\\varepsilon^2}4+\\frac{m\\varepsilon^2}8=-\\frac{m\\varepsilon^2}8$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Z in subG(1)"
            },
            {
              "pts": 2,
              "item": "Gaussian averaging"
            },
            {
              "pts": 2,
              "item": "Chernoff step with s = ε/4"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Show $\\mathbb EZ^4=3-2\\sum_kz_k^4$. Use $e^{-y}\\le1-y+\\frac{y^2}2$ for $y\\ge0$ to prove $\\Pr(\\|Az\\|_2^2\\le1-\\varepsilon)\\le e^{-m\\varepsilon^2/6}$.",
          "hints": [
            "In the fourth power only paired indices survive.",
            "$\\mathbb EZ^2=1$ and $\\mathbb EZ^4\\le3$; then optimise a quadratic in $s$."
          ],
          "solution": "<p>Expanding, $\\mathbb EZ^4=\\sum_kz_k^4+3\\sum_{k\\ne l}z_k^2z_l^2=\\sum_kz_k^4+3\\big(1-\\sum_kz_k^4\\big)=3-2\\sum_kz_k^4\\le3$.</p><p>For $s\\ge0$, $\\mathbb Ee^{-sZ^2}\\le1-s\\,\\mathbb EZ^2+\\frac{s^2}2\\mathbb EZ^4\\le1-s+\\frac32s^2\\le e^{-s+3s^2/2}$. Then by Markov</p>$$\\Pr\\Big(\\sum_jZ_j^2\\le m(1-\\varepsilon)\\Big)\\le e^{sm(1-\\varepsilon)}\\big(e^{-s+3s^2/2}\\big)^m=e^{m(-s\\varepsilon+3s^2/2)}.$$<p>At $s=\\frac\\varepsilon3$ the exponent is $-\\frac{m\\varepsilon^2}3+\\frac{m\\varepsilon^2}6=-\\frac{m\\varepsilon^2}6$. The lower tail needs only the fourth moment, because $Z^2\\ge0$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Fourth moment"
            },
            {
              "pts": 1,
              "item": "MGF bound for −Z²"
            },
            {
              "pts": 2,
              "item": "Chernoff step with s = ε/3"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Conclude: how many rows suffice to keep all squared distances of $N=2000$ fixed points within $20\\%$ with probability $95\\%$?",
          "hints": [
            "Union bound over pairs, as in the Gaussian case."
          ],
          "solution": "<p>For each difference the failure probability is at most $e^{-m\\varepsilon^2/8}+e^{-m\\varepsilon^2/6}\\le2e^{-m\\varepsilon^2/8}$, the same as for Gaussian entries. The union bound over fewer than $\\frac{N^2}2$ pairs gives $m\\ge\\frac8{\\varepsilon^2}\\log\\frac{N^2}\\delta=200\\,(2\\log2000+\\log20)=200\\,(15.20+3.00)$, that is $m=3640$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Same per-vector bound as Gaussian"
            },
            {
              "pts": 1,
              "item": "m = 3640"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Compute $\\operatorname{Var}(\\|Az\\|_2^2)$ for sign entries and compare it with Gaussian entries. What happens for $z=e_1$, and for $z$ with equal entries?",
          "hints": [
            "$\\operatorname{Var}(Z^2)=\\mathbb EZ^4-1$."
          ],
          "solution": "<p>$\\operatorname{Var}(\\|Az\\|_2^2)=\\frac1m(\\mathbb EZ^4-1)=\\frac2m\\big(1-\\sum_kz_k^4\\big)$, never more than the Gaussian value $\\frac2m$. For $z=e_1$ it is zero: every column of $A$ has length exactly one. For equal entries $\\sum_kz_k^4=\\frac1p$ and the two maps are practically the same. Coin flips are never worse in variance, and they are cheaper to store and to multiply.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Variance (2/m)(1 − Σz⁴)"
            },
            {
              "pts": 1,
              "item": "The two extreme cases"
            }
          ]
        }
      ],
      "takeaway": "Only two facts about the entries matter: each projection is sub-Gaussian with proxy equal to its variance (upper tail), and its fourth moment is at most 3 (lower tail)."
    }
  ]
});
