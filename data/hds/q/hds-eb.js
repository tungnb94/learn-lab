LAB.extend("hds-eb", {
  "questions": [
    {
      "id": "hds-eb-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>The haircut of the best signal depends on what you believe about the best signals that could exist. Let $z\\mid\\mu\\sim N(\\mu,1)$ and let $z$ be large.</p><ol><li>Find the correction $\\mathbb E[\\mu\\mid z]-z$ for large $z$ if the prior is (i) $N(0,A)$, (ii) exponential with mean $\\theta$, (iii) has a density with tail $\\mu^{-(\\nu+1)}$, such as Student $t_\\nu$.</li><li>Three analysts agree on the bulk of the library and disagree on the tail. What do they say about a signal with $z=5$, and about one with $z=12$?</li><li>Can the library's data settle the dispute?</li><li>Which tail would you defend for true ICs, and with what argument?</li></ol>",
      "whyItMatters": "Every rule for discounting backtests contains an opinion about the tail of true skill. It is better to know yours.",
      "hints": [
        "Tweedie: you need the slope of log f, and far out f inherits its shape from the prior.",
        "If the prior density g varies slowly compared with the noise, then f(z) ≈ g(z) up to a shift.",
        "For the exponential prior the density f can be computed exactly."
      ],
      "keyPoints": [
        "(i) $-z/(A+1)$: proportional to $z$, without bound. (ii) $-1/\\theta$ in the limit: a constant haircut. (iii) about $-(\\nu+1)/z$: it goes to zero, and extreme signals are believed.",
        "Numbers for $A=1$, $\\theta=1$ and $t_3$: at $z=5$ the corrections are $-2.5$, $-1.0$, $-0.83$; at $z=12$ they are $-6$, $-1.0$, $-0.34$. The analysts differ little at $5$ (outside the normal case) and enormously at $12$.",
        "Hardly. The slope of log f at the edge is estimated from the few largest observations. The regret there is the largest of all, and a fitted spline or polynomial decides by its form.",
        "An economic ceiling: a very high true IC in a liquid market is competed away, or signals a data error. This argues for a light or bounded tail. Outside capacity limits (small, fast strategies) the case is weaker. A z of 12 is also evidence against the noise model."
      ],
      "followUps": [
        "Add to the prior a small probability that the backtest has a bug. How does the correction behave for very large z?",
        "Which of the three priors makes “choose the best backtest” a good policy?"
      ],
      "source": {
        "label": "Efron (2011), §2–4",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3325056/",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-eb-q2",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A research note says: “We now apply James–Stein shrinkage to all 1000 signal ICs before combining them. The estimation error of the IC vector falls by 58%. We expect a corresponding improvement in the information ratio of the combined signal.” Weights are proportional to the estimated ICs and the signals are treated as independent with equal risk.</p><ol><li>Is the number 58% plausible for the library of this module?</li><li>What happens to the information ratio?</li><li>Which decision does the shrinkage improve?</li><li>Propose the smallest change to the method that does improve the information ratio, and say why it works.</li></ol>",
      "whyItMatters": "A loss function can fall by half while the portfolio does not change at all.",
      "hints": [
        "Compare the weight vectors before and after.",
        "Which functions of the estimate enter the information ratio?",
        "Think of estimators that change proportions."
      ],
      "keyPoints": [
        "Yes. $\\frac{A}{1+A}=0.42$ with $A=\\mathbb E\\mu_i^2=0.725$.",
        "Nothing. All weights are multiplied by the same number, and the information ratio does not depend on scale. The squared-error loss counts the length of the vector, the information ratio only its direction.",
        "The size of the bet. With raw ICs the expected return is overstated, and a mean–variance or Kelly investor takes too much leverage, here by a factor of about 2.4.",
        "Any non-proportional rule that fits the prior. Tweedie's estimate raises the alignment with the truth from $0.65$ to $0.81$ of the maximum in simulation. Shrinking towards the overall mean gives $0.67$. Shrinking by family helps if families differ."
      ],
      "followUps": [
        "With correlated signals the weights use an inverse covariance matrix. Does the argument in part 2 change?",
        "Which loss function would you use to judge IC estimates, if the only use is combination?"
      ],
      "source": {
        "label": "STATS 300C notes, lecture 17",
        "url": "https://web.stanford.edu/~lindrew/stats300C.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-eb-q3",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>“Bayes estimates need no correction for selection.” A colleague applies $\\mathbb E[\\mu_i\\mid z_i]$ with the correct prior to each signal and then picks signals by looking at the <em>whole</em> table of results.</p><ol><li>Construct an example with two cases in which the estimates of the selected case are biased, although the prior is right.</li><li>Find the step in the immunity proof that fails.</li><li>Compute the estimate that is immune in your example.</li><li>What does this mean for picking the top 20 out of a library with a common factor?</li></ol>",
      "whyItMatters": "The immunity theorem is quoted often. Its condition, the full data that drove the selection, is quoted rarely.",
      "hints": [
        "Let the second case have a known mean, so that its z shows pure noise.",
        "Correlate the two noises and select case 1 depending on z₂.",
        "Condition on both z's: a joint normal regression."
      ],
      "keyPoints": [
        "Example: $\\mu_1\\sim N(0,1)$, $\\mu_2=0$ known, noises standard normal with correlation $r=0.5$. Report case 1 only if $z_2\\gt0$. Then $\\mathbb E[\\tfrac12z_1-\\mu_1\\mid z_2\\gt0]=\\frac r2\\sqrt{2/\\pi}=0.20$, and the raw estimate is biased by $0.40$.",
        "The proof needs $m_i=\\mathbb E[\\mu_i\\mid\\text{all data used by }S]$. Here $S$ depends on $z_2$ and the estimate only on $z_1$.",
        "$\\mathbb E[\\mu_1\\mid z_1,z_2]=\\frac{z_1-rz_2}{2-r^2}$: first subtract the noise that $z_2$ reveals, then shrink with the smaller noise variance $1-r^2$. Its bias in the selected cases is zero.",
        "The other signals reveal the common shock. In the module's simulation at $\\rho=0.3$ the correct one-signal rule has a bias of about $-0.2$ in the top 20. Estimating and removing the shock is the practical version of conditioning on everything."
      ],
      "followUps": [
        "Selection by a threshold on z₁ alone: is the one-signal estimate safe, whatever the correlation?",
        "A committee also uses information that is not in z at all, such as the name of the researcher. What then?"
      ],
      "source": {
        "label": "Efron (2011), §1 (immunity of Bayes rules to selection bias)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3325056/",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-eb-q4",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>You receive a database of signals with $z\\gt2$. The others were deleted, and nobody knows how many there were. Let the full population have density $f$.</p><ol><li>Show that Tweedie's correction can still be computed for the surviving signals, exactly, from the density of what is left.</li><li>Which quantities of this module can <em>not</em> be recovered: the James–Stein factor, $\\pi_0$, $\\mathrm{fdr}(z)$?</li><li>Now suppose that the deletion was soft: a signal with statistic $z$ survived with probability $s(z)$, increasing in $z$. What does the formula return, and what is the sign of its error?</li><li>Published factors are such a database. What does that say about two debates: how much to shrink published returns, and which t-hurdle to demand from new ones?</li></ol>",
      "whyItMatters": "Most real libraries are truncated. Some corrections survive this and some do not.",
      "hints": [
        "Write the density of the survivors in terms of f.",
        "A constant disappears under the logarithmic derivative.",
        "In part 3 the survivors have density proportional to $s(z)f(z)$."
      ],
      "keyPoints": [
        "Survivors have density $f(z)/\\bar F(2)$ on $z\\gt2$. Its log derivative is $l'(z)$, so (3) is unchanged. In a simulation with 20,000 signals of which 8% survive, a four-parameter spline on the survivors gives corrections $-0.58$ at $z=3$ and $-0.82$ at $z=4$ (true: $-0.61$, $-0.77$), and the bias of the 50 best falls from $1.65$ to $0.14$.",
        "James–Stein needs the variance of all $z_i$. $\\pi_0$ and $\\mathrm{fdr}=\\pi_0f_0/f$ need the height of $f$ and not only its slope, so the number of deleted signals. Only ratios $\\mathrm{fdr}(z)/\\mathrm{fdr}(z')$ are recoverable.",
        "The slope becomes $l'(z)+s'(z)/s(z)$. With $s'\\gt0$ the correction is too weak and the estimates remain too high. Where $s$ is flat, far above the hurdle, the error vanishes.",
        "Shrinkage of published findings is identified by published data. A hurdle for new tests depends on the unpublished part, which must be extrapolated through a model. This is Chen's argument."
      ],
      "followUps": [
        "The selection was on |z|, or on the best of five variants. Does the argument survive?",
        "How would you test for soft deletion near a hurdle, using the histogram alone?"
      ],
      "source": {
        "label": "Chen (2022), Do t-Statistic Hurdles Need to Be Raised?",
        "url": "https://arxiv.org/abs/2204.10275",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-eb-q5",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>The library has common noise correlation $\\rho=0.1$. In this year's sample the common factor was unusually favourable, $W=2$. The team does not know this. Before calculating, write down for each number whether it goes up or down against a normal year ($W=0$) and by roughly how much:</p><ol><li>the centre and the width of the bell of dead signals,</li><li>the number of BH discoveries at 10% and the share of dead ones among them,</li><li>the reported and the true local false discovery rate at $z=3$,</li><li>the bias of plain Tweedie estimates among the 20 best signals.</li></ol><p>Then answer: which plot would have warned the team, and what would a second year of data show?</p>",
      "whyItMatters": "One draw of one factor decides whether a list of discoveries is good. The histogram records the draw.",
      "hints": [
        "Given $W$ the noise is $N(\\sqrt\\rho\\,W,1-\\rho)$.",
        "The reported fdr uses the N(0,1) null in the numerator and the observed density in the denominator. How does each change?",
        "For part 2 a simulation of ten lines is quicker than algebra."
      ],
      "keyPoints": [
        "Centre $+0.63$, width $0.95$ instead of $1$.",
        "Discoveries: about $110$ on average instead of about $51$. Dead share: about $33\\%$ instead of $6\\%$ (with $W=0$ the noise variance is $0.9$, so a normal year at this $\\rho$ is a little cleaner than the independent library with its $53$ and $9\\%$). For $W=-2$: about $25$ discoveries and almost none dead.",
        "Reported $0.09$, true $0.37$. The report goes <em>down</em> from $0.13$, because there are more signals at $3$, while the truth goes up.",
        "About $+0.8$ on average, against $+0.1$ to $+0.2$ in a normal year. The raw estimates are biased by $+1.5$.",
        "The histogram with $N(0,1)$ on top: the median of a mostly dead library should be near $0.13$ and sits near $0.75$. In a new year $W$ is drawn again: the whole list disappoints together, which looks like decay and is not."
      ],
      "followUps": [
        "Suppose the team removes the market return from all signal returns and the shift remains. Name three other candidates for the factor.",
        "How large must the library be for the shift of the median to be visible, if the signals were independent?"
      ],
      "source": {
        "label": "Efron (2008), §5 (correlation across cases)",
        "url": "https://arxiv.org/abs/0808.0572",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-eb-q6",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>Three estimators look alike: James–Stein, $(1-\\hat B)z$; Ledoit–Wolf, $(1-\\hat\\delta)S+\\hat\\delta mI$; ridge regression with orthogonal columns, $\\hat\\beta_j=\\frac{1}{1+\\lambda}y_j$.</p><ol><li>For each, name the unbiased estimate, the target, the noise level, the dispersion of the truth, and how the intensity is obtained from the data.</li><li>Write all three intensities as the same ratio.</li><li>Each is the Bayes rule for some prior. Which priors, and in which case is the implied prior least believable for asset returns?</li><li>In which of the three can one count on many parallel problems, and what plays the role of $p$?</li></ol>",
      "whyItMatters": "Shrinkage is one idea. Seeing it once saves learning it three times, and shows where the analogy ends.",
      "hints": [
        "Noise divided by noise plus dispersion.",
        "For ridge with $X^TX/n=I$ the coefficient noise is $\\sigma^2/n$.",
        "Think of eigenvalues as the parallel problems of a covariance matrix."
      ],
      "keyPoints": [
        "Unbiased part: z, S, least squares. Target: 0 (or the mean), mI, 0. Noise: σ², β² = E‖S − Σ‖², σ²/n. Dispersion: A, α² = ‖Σ − μI‖², the prior variance of coefficients.",
        "Intensity $=\\frac{\\text{noise}}{\\text{noise}+\\text{dispersion}}$: $B=\\frac{\\sigma^2}{A+\\sigma^2}$, $\\frac{\\beta^2}{\\alpha^2+\\beta^2}$, $\\frac{\\lambda}{1+\\lambda}$ with $\\lambda=\\frac{\\sigma^2/n}{A}$. In the first two the denominator is estimated by the observed dispersion around the target.",
        "Normal means around the target; for ridge normal coefficients. For the covariance, linear shrinkage treats all eigenvalues alike and implies one cloud around m. Equity spectra have one or a few very large eigenvalues, so the implied prior is wrong in the same way as a normal prior for a library with few live signals. Nonlinear shrinkage is to Ledoit–Wolf what Tweedie is to James–Stein.",
        "James–Stein has $p$ means. The covariance has $N$ eigenvalues, or $N(N+1)/2$ dependent entries. Ridge has as many problems as coefficients, if the design is close to orthogonal. Correlation reduces the count in all three."
      ],
      "followUps": [
        "Where does cross-validation of the ridge penalty fit in this scheme?",
        "The elastic net adds a threshold. Which prior does it imitate?"
      ],
      "source": {
        "label": "Ledoit–Wolf and James–Stein lessons on this site",
        "url": "#/m/fml-portfolio-ml/learn/1",
        "relation": "original"
      }
    },
    {
      "id": "hds-eb-q7",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Your library has 800 signals with between 2 and 25 years of history. You want shrunken ICs for all of them. A colleague proposes: compute t-statistics, apply Tweedie, multiply by the standard error.</p><ol><li>State the assumption about the prior under which this is correct. Argue that it is implausible if signals differ in length of history.</li><li>Give a small example in which the proposal treats a short and a long history wrongly, and say in which direction.</li><li>Design a better procedure. Specify the model, how the prior is estimated, and how you would check it with the data at hand.</li><li>Researchers extend the history of promising signals and drop others early. How does this break your design?</li></ol>",
      "whyItMatters": "Unequal and informative standard errors are the normal case in a signal library, and the standard formulas assume them away.",
      "hints": [
        "On which scale is the true effect a property of the signal: IC or t?",
        "With a prior on the IC scale, z has a different marginal density for every standard error.",
        "Look at the average of z-values, and their spread, by buckets of history length."
      ],
      "keyPoints": [
        "Correct if μ in t-units has the same distribution for all lengths. But μ = IC / se, and se falls with the length. If true ICs have one distribution, long histories have larger μ.",
        "Example: 90% dead, live true ICs $N(0.025,0.01^2)$, monthly IC volatility $0.10$, histories of 24 and 300 months in equal numbers, both signals with $z=3$. Correct estimates are $1.12$ (short) and $2.67$ (long) in t-units, that is ICs of $0.023$ and $0.015$. The pooled formula gives $2.03$ to both, that is $0.041$ and $0.012$. The short history is overrated by almost a factor of two and the long one underrated.",
        "Model: IC_i given se_i ~ N(θ_i, se_i²), θ_i ~ g, common g on the IC scale. Estimate g by maximum likelihood on a grid (heteroscedastic NPMLE) and compute posterior means. Alternative: stratify by length and apply Tweedie within strata, with enough signals per stratum. Check by splitting time: estimate on the first part, predict the second, compare errors by bucket of se.",
        "Then length carries information about θ, and prior and standard error are dependent. One can let location and scale of g depend on se. The stopping rule also makes z non-normal given θ. The clean remedy is a fixed evaluation window, or data collected after the decision."
      ],
      "followUps": [
        "Add turnover as a covariate. Is it better used as a stratum, as a relevance weight or in the mean of the prior?",
        "How many signals per stratum does Tweedie need? Use the regret table of Efron's paper."
      ],
      "source": {
        "label": "Chen, J. (2022), Empirical Bayes When Estimation Precision Predicts Parameters",
        "url": "https://arxiv.org/abs/2212.14444",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-eb-q8",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Should a researcher who proposes a new return predictor face a higher t-hurdle than 2, because hundreds have been tried?</p><ol><li>State the strongest case for a hurdle near 3, in terms of this and the previous module.</li><li>State the strongest case against it: that shrinkage and false discovery rates should be reported and that a revised hurdle cannot be learned from published data.</li><li>Translate both into the two-groups model. Which numbers do the parties disagree about: $\\pi_0$, the distribution of live effects, or the costs $C_F$ and $C_M$?</li><li>Decide for two cases: an academic journal, and a desk that adds signals to a combined model.</li></ol>",
      "whyItMatters": "The two sides often agree on the data and differ in the question. The two-groups model makes the difference visible.",
      "hints": [
        "A hurdle is a decision rule, and optimal decision rules need costs.",
        "Published t-statistics say much about the shape of f above the hurdle and little below it.",
        "For a desk, what does a weak but live signal cost if it gets a small weight?"
      ],
      "keyPoints": [
        "For: the family-wise or false discovery rate of many tests requires it, the trials are many and partly unreported, and marginal discoveries have a high local rate. In the module's library fdr is 0.65 at z = 2 and 0.13 at z = 3.",
        "Against: published findings have t-statistics far above 2, so FDR among them is estimated to be small, and their average shrinkage modest. The hurdle depends on unobserved failures and is weakly identified.",
        "Disagreement on π₀ for the relevant population (all ideas or published ideas) and on costs. Little disagreement on Bayes' rule.",
        "Journal: a false claim costs many readers, and an accepted paper is binary, so a high hurdle or a reported local rate makes sense. Desk: no hurdle is needed for signals without fixed cost, use the shrunken estimate as weight. A hurdle remains sensible for data purchases and for turnover."
      ],
      "followUps": [
        "Estimate your own π₀: of the last 50 ideas your team tested, how many worked out of sample?",
        "Would pre-registration within the team remove the problem or only move it?"
      ],
      "source": {
        "label": "Chen (2022), Do t-Statistic Hurdles Need to Be Raised?",
        "url": "https://arxiv.org/abs/2204.10275",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Raise the hurdle: with hundreds of factors tried, a t-statistic of 2 no longer supports a claim, and new factors should clear about 3.",
          "refs": [
            {
              "label": "Harvey, Liu & Zhu (2016) — …and the Cross-Section of Expected Returns",
              "url": "https://doi.org/10.1093/rfs/hhv059"
            },
            {
              "label": "On this site: multiple-testing hurdles",
              "url": "#/m/fml-backtest-overfitting/learn/3"
            }
          ]
        },
        {
          "position": "Report shrinkage and FDR instead: these are well identified from published data and turn out small, while a new hurdle must be extrapolated from results nobody sees.",
          "refs": [
            {
              "label": "Chen (2022) — Do t-Statistic Hurdles Need to Be Raised?",
              "url": "https://arxiv.org/abs/2204.10275"
            },
            {
              "label": "Chen & Zimmermann (2022) — Publication Bias in Asset Pricing Research",
              "url": "https://arxiv.org/abs/2209.13623"
            }
          ]
        }
      ]
    }
  ],
  "problems": [
    {
      "id": "hds-eb-x1",
      "title": "Five numbers and an estimate of your own error",
      "points": 15,
      "difficulty": 2,
      "source": {
        "label": "Wasserman, All of Nonparametric Statistics, §7.4–7.6",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>$z=(4,\\,-0.5,\\,1,\\,0.5,\\,-2.5)$ is one observation of $N(\\mu,I_5)$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Compute the James–Stein estimate towards $0$ and its SURE. Compare with the risk of $z$.",
          "hints": [
            "$\\|z\\|^2=23.75$."
          ],
          "solution": "<p>$\\|z\\|^2=16+0.25+1+0.25+6.25=23.75$. The factor is $1-\\frac{3}{23.75}=0.874$, so $\\hat\\mu=(3.49,-0.44,0.87,0.44,-2.18)$.</p><p>$\\mathrm{SURE}=p-\\frac{(p-2)^2}{\\|z\\|^2}=5-\\frac9{23.75}=4.62$, against $5$ for $z$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Squared length"
            },
            {
              "pts": 1,
              "item": "Factor and estimate"
            },
            {
              "pts": 1,
              "item": "SURE 4.62 against 5"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "For the soft threshold at $\\lambda$, $\\mathrm{SURE}(\\lambda)=\\sum_i\\big(1-2\\cdot\\mathbf 1[|z_i|\\le\\lambda]+\\min(z_i^2,\\lambda^2)\\big)$. Show that its minimum over $\\lambda\\ge0$ is attained at $0$ or at one of the $|z_i|$. Find the minimiser and the estimate.",
          "hints": [
            "What does the function do between two neighbouring values of |z_i|?",
            "Evaluate at 0, 0.5, 1, 2.5, 4."
          ],
          "solution": "<p>Between neighbouring values of $|z_i|$ the indicators are constant and $\\min(z_i^2,\\lambda^2)$ is non-decreasing in $\\lambda$. So on each interval $[|z|_{(k)},|z|_{(k+1)})$ the smallest value is at the left end. (Beyond the largest $|z_i|$ the function is constant.)</p><p>Values: $\\lambda=0$: $5$. $\\lambda=0.5$: $5-4+5\\cdot0.25=2.25$. $\\lambda=1$: $5-6+(1+0.25+1+0.25+1)=2.5$. $\\lambda=2.5$: $5-8+(6.25+0.25+1+0.25+6.25)=11$. $\\lambda=4$: $5-10+23.75=18.75$. The minimum is at $\\lambda=0.5$, and the estimate is $(3.5,\\,0,\\,0.5,\\,0,\\,-2)$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Monotone between data points"
            },
            {
              "pts": 2,
              "item": "Values at the candidates"
            },
            {
              "pts": 1,
              "item": "Minimiser and estimate"
            }
          ]
        },
        {
          "label": "c",
          "points": 5,
          "prompt": "Now tune the linear rule $bz$: minimise its SURE over $b$. Show that the minimum value is $p-\\frac{p^2}{\\|z\\|^2}$ and that it is too optimistic as an estimate of the risk of the tuned rule, on average by $4p\\,\\mathbb E[1/\\|z\\|^2]$ (for $p\\ge3$).",
          "hints": [
            "$\\mathrm{SURE}(b)=p+(b-1)^2\\|z\\|^2+2p(b-1)$.",
            "The tuned rule is $\\hat\\mu_c$ with $c=p$, whose risk you know."
          ],
          "solution": "<p>With $g=(b-1)z$: $\\mathrm{SURE}(b)=p+(b-1)^2\\|z\\|^2+2p(b-1)$, smallest at $b-1=-p/\\|z\\|^2$ with value $p-p^2/\\|z\\|^2$.</p><p>The tuned rule is $\\big(1-\\frac p{\\|z\\|^2}\\big)z=\\hat\\mu_c$ with $c=p$. By the James–Stein risk formula its risk is $p-c(2(p-2)-c)\\,\\mathbb E[1/\\|z\\|^2]=p-p(p-4)\\,\\mathbb E[1/\\|z\\|^2]$. The minimised SURE has mean $p-p^2\\,\\mathbb E[1/\\|z\\|^2]$. The difference is $(p^2-p(p-4))\\,\\mathbb E[1/\\|z\\|^2]=4p\\,\\mathbb E[1/\\|z\\|^2]$. For the data above: $3.95$ reported, $4.79$ for the unbiased version. The rule with $c=5$ still beats $z$ here, as $5\\lt2(p-2)=6$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Minimiser and value"
            },
            {
              "pts": 2,
              "item": "Risk of the tuned rule from c = p"
            },
            {
              "pts": 1,
              "item": "Difference"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Part (c) in words: why is a minimised unbiased estimate biased, and when can one ignore this?",
          "hints": [
            "What happens to the minimum of several noisy numbers?"
          ],
          "solution": "<p>SURE is unbiased for each fixed rule. Choosing the rule with the smallest value also chooses a favourable error, which is the winner's curse for tuning parameters. One can ignore it when one parameter is tuned on many coordinates. The bias here is about $\\frac{4p}{\\|\\mu\\|^2+p}\\le4$ in total for large $p$, against a risk of order $p$. It is serious for small $p$, or if many parameters are tuned.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Selection of a favourable error"
            },
            {
              "pts": 1,
              "item": "Negligible for one parameter and large p"
            }
          ]
        }
      ],
      "takeaway": "An unbiased estimate of risk loses its unbiasedness at the moment you use it to choose."
    },
    {
      "id": "hds-eb-x2",
      "title": "Why the positive part is better",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Wasserman, All of Nonparametric Statistics, Remark 7.45; STATS 300C notes, lecture 17",
        "url": "https://web.stanford.edu/~lindrew/stats300C.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>$z\\sim N(\\mu,I_p)$, $p\\ge3$. Let $B=1-\\frac{p-2}{\\|z\\|^2}$, $\\hat\\mu^{JS}=Bz$ and $\\hat\\mu^{+}=B_+z$ with $B_+=\\max(B,0)$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that $\\mathbb E[z^T\\mu\\mid\\|z\\|=r]\\ge0$ for every $r\\gt0$.",
          "hints": [
            "On the sphere of radius $r$ the density of $z$ is proportional to $e^{z^T\\mu}$.",
            "Pair $z$ with $-z$."
          ],
          "solution": "<p>The density of $z$ is proportional to $e^{-\\|z\\|^2/2-\\|\\mu\\|^2/2+z^T\\mu}$. Given $\\|z\\|=r$, $z$ has density proportional to $e^{z^T\\mu}$ with respect to the uniform law on the sphere. With $s=z^T\\mu$, the conditional mean is $\\frac{\\int s\\,e^s}{\\int e^s}$, integrals over the uniform law. This law is symmetric under $z\\to-z$, so $\\int s\\,e^s=\\frac12\\int s(e^s-e^{-s})=\\int s\\sinh s\\ge0$, since $s\\sinh s\\ge0$ for all $s$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Conditional density on the sphere"
            },
            {
              "pts": 2,
              "item": "Symmetrisation and sign"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Deduce $R(\\hat\\mu^+,\\mu)\\lt R(\\hat\\mu^{JS},\\mu)$ for every $\\mu$.",
          "hints": [
            "The two estimates differ only when B < 0. Compare the losses there.",
            "B depends on z only through its length."
          ],
          "solution": "<p>If $B\\ge0$ the estimates agree. If $B\\lt0$ then $\\hat\\mu^+=0$ and the difference of the losses is $\\|Bz-\\mu\\|^2-\\|\\mu\\|^2=B^2\\|z\\|^2-2B\\,z^T\\mu$. So</p><p>$R(\\hat\\mu^{JS},\\mu)-R(\\hat\\mu^+,\\mu)=\\mathbb E\\big[\\mathbf 1[B\\lt0]\\,(B^2\\|z\\|^2-2B\\,\\mathbb E[z^T\\mu\\mid\\|z\\|])\\big]$.</p><p>The first term is positive where $B\\lt0$, and this event has positive probability. The second is $\\ge0$, as $-2B\\gt0$ and by part (a).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Difference only for B < 0"
            },
            {
              "pts": 2,
              "item": "Loss difference and conditioning on the length"
            },
            {
              "pts": 1,
              "item": "Strict inequality"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "For $p=10$ and $\\mu=0$ the positive part is active with probability $\\Pr(\\chi^2_{10}\\lt8)=0.37$, and simulation gives risks $2.00$ and $1.26$. For $p=1000$ and $\\mu=0$ the probability is $0.49$. A colleague concludes: “If $\\hat\\mu^+=0$, the data say that no signal is alive; it is a test of the global null.” Assess this.",
          "hints": [
            "What is the size of this test?",
            "What does the rule do if a few means are large and the rest zero?"
          ],
          "solution": "<p>As a test it is poor. Under the global null it “rejects” ($\\hat\\mu^+\\ne0$) with probability $0.63$ for $p=10$ and $0.51$ for $p=1000$, so its size is above one half. In the other direction, $\\hat\\mu^+=0$ means only $\\|z\\|^2\\le p-2$: the average square is no larger than noise. One mean of size $5$ among $1000$ raises $\\mathbb E\\|z\\|^2$ by $25$, less than one standard deviation $\\sqrt{2000}\\approx45$, so the estimate is still exactly zero in 28% of samples (simulation) although a signal with $z\\approx5$ is plainly visible. The rule answers whether shrinking everything to zero minimises total squared error, and not whether all means are zero.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Size of the implied test"
            },
            {
              "pts": 2,
              "item": "Sparse alternative with small effect on the length"
            }
          ]
        }
      ],
      "takeaway": "If a formula can point in the wrong direction, stopping it at zero always helps. But an estimate of zero is not a test."
    },
    {
      "id": "hds-eb-x3",
      "title": "Counting errors: Robbins' formula",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Efron (2011), eq. 2.16 and Remark A",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3325056/",
        "relation": "adapted from"
      },
      "stem": "<p>For each of $1000$ trading desks you know the number $z$ of booking errors last year. Assume $z\\mid\\mu\\sim\\mathrm{Poisson}(\\mu)$ with a desk-specific rate $\\mu$ drawn from an unknown prior $g$.</p><table><thead><tr><th>$z$</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th></tr></thead><tbody><tr><td>desks</td><td>600</td><td>250</td><td>100</td><td>40</td><td>10</td></tr></tbody></table>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Prove $\\mathbb E[\\mu\\mid z]=\\frac{(z+1)f(z+1)}{f(z)}$, where $f$ is the marginal probability of $z$.",
          "hints": [
            "Write $\\mu\\,e^{-\\mu}\\mu^z/z!$ as a multiple of a Poisson probability at $z+1$."
          ],
          "solution": "<p>$f(z)=\\int e^{-\\mu}\\frac{\\mu^z}{z!}dg(\\mu)$. The posterior mean is $\\frac1{f(z)}\\int\\mu\\,e^{-\\mu}\\frac{\\mu^z}{z!}dg(\\mu)$. Since $\\mu\\frac{\\mu^z}{z!}=(z+1)\\frac{\\mu^{z+1}}{(z+1)!}$, the integral is $(z+1)f(z+1)$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Posterior mean as a ratio of integrals"
            },
            {
              "pts": 1,
              "item": "Shift identity"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Estimate $\\mathbb E[\\mu\\mid z]$ for $z=0,1,2,3$ from the table. A desk without errors asks why its estimate is not zero.",
          "hints": [
            "Replace f by the relative frequencies."
          ],
          "solution": "<p>$z=0$: $1\\cdot250/600=0.42$. $z=1$: $2\\cdot100/250=0.80$. $z=2$: $3\\cdot40/100=1.20$. $z=3$: $4\\cdot10/40=1.00$.</p><p>The desk belongs to a population in which zero errors in a year are common even among desks with positive rates. $0.42$ is the average rate of all desks that had no error. It is the best forecast for next year if rates persist.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Four values"
            },
            {
              "pts": 1,
              "item": "Interpretation for z = 0"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Show that $\\mathbb E[\\mu\\mid z]$ is non-decreasing in $z$ for every prior. What does this say about your value at $z=3$?",
          "hints": [
            "Let $a_z=\\int e^{-\\mu}\\mu^zdg$. Show $a_{z+1}^2\\le a_za_{z+2}$."
          ],
          "solution": "<p>With $a_z=\\int e^{-\\mu}\\mu^zdg(\\mu)=z!\\,f(z)$ we have $\\mathbb E[\\mu\\mid z]=a_{z+1}/a_z$. By Cauchy–Schwarz with the measure $e^{-\\mu}\\mu^zdg$, $a_{z+1}^2=\\big(\\int\\mu\\cdot1\\big)^2\\le\\int\\mu^2\\int1=a_{z+2}\\,a_z$, so $\\frac{a_{z+1}}{a_z}\\le\\frac{a_{z+2}}{a_{z+1}}$.</p><p>The estimate falls from $1.20$ to $1.00$, which no prior allows. It is sampling noise: the value at $3$ rests on 10 desks. The raw frequencies must be smoothed.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Cauchy–Schwarz"
            },
            {
              "pts": 1,
              "item": "The drop is noise"
            }
          ]
        },
        {
          "label": "d",
          "points": 4,
          "prompt": "Smooth with a Gamma prior with shape $a$ and rate $b$. Show $\\mathbb E[\\mu\\mid z]=\\frac{z+a}{b+1}$, fit $a,b$ by the mean and variance of $z$, and give the four values again.",
          "hints": [
            "$\\mathbb Ez=\\frac ab$ and $\\operatorname{Var}z=\\frac ab+\\frac a{b^2}$."
          ],
          "solution": "<p>The posterior is proportional to $\\mu^{z+a-1}e^{-(b+1)\\mu}$, a Gamma with mean $\\frac{z+a}{b+1}$. From the table: mean $0.61$, second moment $1.17$, variance $1.17-0.372=0.798$. So $\\frac a{b^2}=0.798-0.61=0.188$, $b=0.61/0.188=3.25$, $a=0.61\\,b=1.98$.</p><p>Values: $0.47,\\ 0.70,\\ 0.94,\\ 1.17$ for $z=0,1,2,3$. Linear shrinkage towards the mean $0.61$ with factor $\\frac1{b+1}=0.24$, the James–Stein idea for counts.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Posterior mean"
            },
            {
              "pts": 2,
              "item": "Moment fit"
            },
            {
              "pts": 1,
              "item": "Values"
            }
          ]
        }
      ],
      "takeaway": "The frequencies of the counts contain the posterior mean. Raw frequencies are noisy, and a known shape such as monotonicity reveals it."
    },
    {
      "id": "hds-eb-x4",
      "title": "Dead or alive: a two-point prior",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Efron (2011), §2 and §6",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3325056/",
        "relation": "motivated by"
      },
      "stem": "<p>A signal has $\\mu=0$ with probability $0.9$ and $\\mu=3$ with probability $0.1$. We see $z\\sim N(\\mu,1)$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Derive $\\mathbb E[\\mu\\mid z]$ by Tweedie's formula and check it by Bayes' rule.",
          "hints": [
            "$f(z)=0.9\\varphi(z)+0.1\\varphi(z-3)$.",
            "$\\varphi(z-3)/\\varphi(z)=e^{3z-4.5}$."
          ],
          "solution": "<p>$f'(z)=-0.9z\\varphi(z)-0.1(z-3)\\varphi(z-3)=-zf(z)+0.3\\varphi(z-3)$. So $z+l'(z)=\\frac{0.3\\,\\varphi(z-3)}{f(z)}=3\\,\\pi(z)$ with $\\pi(z)=\\frac{0.1\\varphi(z-3)}{f(z)}=\\frac1{1+9e^{4.5-3z}}$.</p><p>Bayes' rule gives the same: the posterior mean is $3$ times the probability $\\pi(z)=1-\\mathrm{fdr}(z)$ of being alive.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Derivative and Tweedie"
            },
            {
              "pts": 1,
              "item": "Closed form"
            },
            {
              "pts": 1,
              "item": "Bayes check"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "At which $z$ is the signal alive with probability one half? Compute the estimate at $z=3$ and compare with ideal James–Stein towards $0$.",
          "hints": [
            "Set $3z-4.5=\\log9$."
          ],
          "solution": "<p>$z=1.5+\\frac{\\log9}3=2.23$. At $z=3$: $9e^{-4.5}=0.1000$, $\\pi=0.909$, estimate $2.73$. James–Stein: $\\mathbb E\\mu^2=0.9$, factor $\\frac{0.9}{1.9}=0.474$, estimate $1.42$. The linear rule halves a signal that is alive with probability $0.91$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Threshold 2.23"
            },
            {
              "pts": 1,
              "item": "2.73"
            },
            {
              "pts": 1,
              "item": "1.42"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Compute the posterior variance as a function of $\\pi(z)$. Where is it largest, and what does this mean for $l''$?",
          "hints": [
            "A two-point distribution."
          ],
          "solution": "<p>The posterior sits on $0$ and $3$, with variance $9\\pi(1-\\pi)$. It is largest at $\\pi=\\frac12$, that is at $z=2.23$, with value $2.25$. Since $\\operatorname{Var}(\\mu\\mid z)=1+l''(z)$, there $l''=1.25\\gt0$: $\\log f$ is convex between the two bumps. Seeing $z$ here leaves more uncertainty about $\\mu$ than the noise variance $1$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "9π(1−π)"
            },
            {
              "pts": 1,
              "item": "Maximum at 2.23"
            },
            {
              "pts": 1,
              "item": "l'' = 1.25 and meaning"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "A colleague fits $\\log f$ by a parabola because “the fit looks fine in the middle”. Which prior does he assume, and for which $z$ is the damage largest?",
          "hints": [
            "What does a parabola give in Tweedie's formula?"
          ],
          "solution": "<p>A parabola makes $f$ normal and the rule linear. The prior is then normal: he is back at linear shrinkage (James–Stein, with a mean if the parabola is not centred). In the middle, where 90% of the data are, all fits agree. The damage is at $z$ of $3$ and beyond, where the true rule keeps nearly $3$ and the linear one takes away a fixed share. The region that matters for selection contributes few points to the fit.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Normal prior"
            },
            {
              "pts": 1,
              "item": "Damage in the right tail"
            }
          ]
        }
      ],
      "takeaway": "With a few strong effects the right haircut is a switch and not a percentage."
    },
    {
      "id": "hds-eb-x5",
      "title": "The average member and the last member",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Efron (2008), eqs. 2.9–2.15",
        "url": "https://arxiv.org/abs/0808.0572",
        "relation": "adapted from"
      },
      "stem": "<p>Work with one-sided p-values $t=\\bar F_0(z)$. In the two-groups model let the live signals satisfy $\\Pr(\\text{p-value}\\le t\\mid\\text{live})=t^{1/2}$, and $\\pi_0=0.9$. The library has $2000$ independent signals.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "For $\\Pr(\\text{p-value}\\le t\\mid\\text{live})=t^\\gamma$, $0\\lt\\gamma\\lt1$, prove $\\frac{\\mathrm{fdr}}{1-\\mathrm{fdr}}=\\frac1\\gamma\\cdot\\frac{\\mathrm{Fdr}}{1-\\mathrm{Fdr}}$ at the same $t$.",
          "hints": [
            "Null p-values are uniform: density 1. Live ones have density γt^(γ−1).",
            "Odds are ratios of null part to live part."
          ],
          "solution": "<p>Odds of the tail rate: $\\frac{\\pi_0t}{\\pi_1t^\\gamma}=\\frac{\\pi_0}{\\pi_1}t^{1-\\gamma}$. Odds of the local rate: $\\frac{\\pi_0\\cdot1}{\\pi_1\\gamma t^{\\gamma-1}}=\\frac1\\gamma\\cdot\\frac{\\pi_0}{\\pi_1}t^{1-\\gamma}$. (The local rate is the same on the scale of $t$ and of $z$, as the Jacobian cancels.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Tail odds"
            },
            {
              "pts": 2,
              "item": "Local odds and comparison"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "BH at $q=0.10$ on a large library cuts at the $t$ with $\\frac t{\\pi_0t+\\pi_1t^{1/2}}=q$. Find $t$, the expected number of discoveries, the tail rate and the local rate at the cut.",
          "hints": [
            "Divide by $t^{1/2}$.",
            "$\\mathrm{Fdr}=\\pi_0q$ at the cut."
          ],
          "solution": "<p>$t=0.1(0.9t+0.1\\sqrt t)$ gives $0.91\\sqrt t=0.01$, $\\sqrt t=0.010989$, $t=1.21\\times10^{-4}$ ($z=3.67$).</p><p>Expected discoveries: $2000\\cdot\\frac tq=2.4$. Tail rate: $0.9\\cdot0.1=0.09$. Its odds are $\\frac{0.09}{0.91}=0.0989$, doubled $0.1978$, so the local rate is $\\frac{0.1978}{1.1978}=0.165$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Threshold"
            },
            {
              "pts": 1,
              "item": "Expected number 2.4"
            },
            {
              "pts": 2,
              "item": "Rates 0.09 and 0.165"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "One of the signals exactly at the cut has a strong economic reason: before the data you gave it a chance of $\\frac12$ to be alive, against $\\frac1{10}$ for the average signal. What is its local rate? What changes if you invented the reason after seeing the result?",
          "hints": [
            "Only the prior odds change."
          ],
          "solution": "<p>Prior odds of being dead: $1$ instead of $9$. Posterior odds $0.1978/9=0.0220$, local rate $0.0215$.</p><p>If the reason was found afterwards, it is not a prior. Stories can be found for most results that look good, so having one says little about being alive, and the correct factor $r_i$ is close to $1$: the rate stays near $0.165$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "0.0215"
            },
            {
              "pts": 1,
              "item": "Invented reasons carry no prior odds"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Accepting a dead signal costs 40,000 in research time and data. Missing a live one costs 10,000 per year on average, and you count four years. Accept the signal at the cut (without the special reason)?",
          "hints": [
            "Compare the local rate with a ratio of costs."
          ],
          "solution": "<p>$C_F=C_M=40{,}000$. Accept if $\\mathrm{fdr}\\le\\frac{C_M}{C_F+C_M}=\\frac12$. With $0.165$: accept. At these costs BH at 10% is much too strict. The cut at $\\mathrm{fdr}=\\frac12$ has odds $1=2\\cdot9\\sqrt t$, $\\sqrt t=0.0556$, $t=0.0031$ ($z=2.74$).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Cost ratio one half"
            },
            {
              "pts": 1,
              "item": "Accept; BH too strict here"
            }
          ]
        }
      ],
      "takeaway": "A tail rate describes the list. The last member is worse, by the factor $1/\\gamma$ in the odds, and costs decide where to stop."
    },
    {
      "id": "hds-eb-x6",
      "title": "James–Stein for a mean–variance investor",
      "points": 15,
      "difficulty": 3,
      "source": {
        "label": "Wasserman, All of Nonparametric Statistics, Theorem 7.17 (Stein's risk formula with a covariance matrix); Brandwein & Strawderman (2012), §1",
        "url": "https://arxiv.org/abs/1203.4724",
        "relation": "motivated by"
      },
      "stem": "<p>Monthly excess returns of $p$ assets are normal with mean $m$ and known nonsingular covariance $\\Sigma$. The sample mean over $T$ months is $\\bar r\\sim N(m,\\Sigma/T)$. An investor maximises $U(w)=w^Tm-\\frac12w^T\\Sigma w$ but must replace $m$ by an estimate $\\hat m$, so $w=\\Sigma^{-1}\\hat m$. Let $\\theta^2=m^T\\Sigma^{-1}m$ (the squared maximal Sharpe ratio, monthly) and $\\hat\\theta^2=\\bar r^T\\Sigma^{-1}\\bar r$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that the utility lost by using $\\hat m$ is $\\frac12(\\hat m-m)^T\\Sigma^{-1}(\\hat m-m)$, and that its expectation for $\\hat m=\\bar r$ is $\\frac p{2T}$, whatever $m$ is.",
          "hints": [
            "Complete the square in U.",
            "Whiten: $\\sqrt T\\,\\Sigma^{-1/2}(\\bar r-m)$ is standard normal."
          ],
          "solution": "<p>With $w^*=\\Sigma^{-1}m$: $U(w^*)-U(w)=\\frac12(w-w^*)^T\\Sigma(w-w^*)=\\frac12(\\hat m-m)^T\\Sigma^{-1}(\\hat m-m)$. For $\\hat m=\\bar r$, $\\sqrt T\\,\\Sigma^{-1/2}(\\bar r-m)\\sim N(0,I_p)$, so the expectation is $\\frac1{2T}\\mathbb E\\chi^2_p=\\frac p{2T}$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Quadratic loss"
            },
            {
              "pts": 2,
              "item": "Expected value p/(2T)"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Prove that for $p\\ge3$ the estimate $\\hat m^{JS}=\\Big(1-\\frac{p-2}{T\\hat\\theta^2}\\Big)\\bar r$ loses less expected utility than $\\bar r$ for every $m$ and every $\\Sigma$. Why does the correlation of the assets not matter here, although it matters for plain James–Stein?",
          "hints": [
            "Set $y=\\sqrt T\\,\\Sigma^{-1/2}\\bar r$ and find its law and length.",
            "Apply the James–Stein theorem to y and translate back."
          ],
          "solution": "<p>$y=\\sqrt T\\,\\Sigma^{-1/2}\\bar r\\sim N(\\nu,I_p)$ with $\\nu=\\sqrt T\\,\\Sigma^{-1/2}m$, and $\\|y\\|^2=T\\hat\\theta^2$. For any estimate $\\hat m$ with $\\hat\\nu=\\sqrt T\\,\\Sigma^{-1/2}\\hat m$ the loss of part (a) is $\\frac1{2T}\\|\\hat\\nu-\\nu\\|^2$. The James–Stein estimate of $\\nu$ is $\\big(1-\\frac{p-2}{\\|y\\|^2}\\big)y$, which corresponds to $\\hat m^{JS}$. The theorem gives expected loss $\\frac1{2T}\\Big(p-(p-2)^2\\,\\mathbb E\\frac1{T\\hat\\theta^2}\\Big)\\lt\\frac p{2T}$.</p><p>The investor's loss measures errors in units of $\\Sigma$. In whitened coordinates the noise is spherical and all $p$ directions count equally, so the effective dimension is $p$. Plain James–Stein measures errors in the original units, where common directions dominate.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Whitening and length"
            },
            {
              "pts": 2,
              "item": "Transfer of theorem and loss"
            },
            {
              "pts": 1,
              "item": "Role of the loss"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "$p=50$, $T=600$, $\\hat\\theta^2=0.15$. Compute the annualised in-sample maximal Sharpe ratio, an unbiased estimate of $\\theta^2$ with its annualised Sharpe ratio, the shrinkage factor, and the unbiased estimate of the expected loss with and without shrinkage.",
          "hints": [
            "$\\mathbb E[T\\hat\\theta^2]=p+T\\theta^2$."
          ],
          "solution": "<p>In-sample: $\\sqrt{12\\cdot0.15}=1.34$. $\\mathbb E\\hat\\theta^2=\\theta^2+\\frac pT$, so $\\theta^2$ is estimated by $0.15-0.0833=0.0667$, annualised $\\sqrt{0.8}=0.89$.</p><p>Factor: $1-\\frac{48}{90}=0.467$. Loss: $\\frac p{2T}=0.0417$ without shrinkage, $\\frac1{1200}\\big(50-\\frac{48^2}{90}\\big)=0.0203$ with it, per month. The estimated maximal utility is $\\frac{\\theta^2}2=0.033$, so without shrinkage the expected loss exceeds everything there is to gain.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "1.34 and 0.89"
            },
            {
              "pts": 1,
              "item": "Factor 0.467"
            },
            {
              "pts": 2,
              "item": "Losses 0.0417 and 0.0203"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "What does this shrinkage do to the portfolio? Name two things it does not fix.",
          "hints": [
            "Compare the weight vectors."
          ],
          "solution": "<p>The weights are $0.467\\,\\Sigma^{-1}\\bar r$: the same portfolio with less than half the leverage, a fractional Kelly rule. It does not improve the Sharpe ratio, since proportions are unchanged. A better target (equal means, factor-implied means) would change them. And it does not cover the error of $\\Sigma$, which was assumed known; with $p/T$ not small the inverse of a sample covariance adds an error of its own.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Leverage only"
            },
            {
              "pts": 1,
              "item": "Two limits: proportions, error of Σ"
            }
          ]
        }
      ],
      "takeaway": "In the investor's own loss James–Stein needs no assumption on correlation, and what it delivers is a fractional Kelly rule."
    },
    {
      "id": "hds-eb-x7",
      "title": "How an empirical null swallows alpha",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Efron (2008), §6 (Table 4 and the lemma)",
        "url": "https://arxiv.org/abs/0808.0572",
        "relation": "adapted from"
      },
      "stem": "<p>Let $\\mu\\sim g$, $z\\mid\\mu\\sim N(\\mu,1)$, $l=\\log f$, and let $E_0,V_0$ be the mean and variance of $\\mu$ given $z=0$. The geometric method matches $\\pi_0f_0(z)$, with $f_0=N(\\delta_0,\\sigma_0^2)$, to $f(z)$ in value, slope and curvature of the logarithm at $z=0$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Derive $\\sigma_0^2=\\frac1{1-V_0}$, $\\delta_0=\\frac{E_0}{1-V_0}$ and $\\pi_0=f(0)\\sqrt{2\\pi\\sigma_0^2}\\;e^{\\delta_0^2/(2\\sigma_0^2)}$ (for $V_0\\lt1$).",
          "hints": [
            "Tweedie's formula and its variance version at z = 0.",
            "$\\log(\\pi_0f_0)$ has slope $\\delta_0/\\sigma_0^2$ and curvature $-1/\\sigma_0^2$ at $0$."
          ],
          "solution": "<p>Tweedie at $z=0$: $l'(0)=E_0$, $l''(0)=V_0-1$. The normal has $\\frac d{dz}\\log f_0=-\\frac{z-\\delta_0}{\\sigma_0^2}$, at $0$ equal to $\\frac{\\delta_0}{\\sigma_0^2}$, and second derivative $-\\frac1{\\sigma_0^2}$. So $\\frac1{\\sigma_0^2}=1-V_0$ and $\\delta_0=\\sigma_0^2E_0$. The value: $\\pi_0\\frac1{\\sqrt{2\\pi\\sigma_0^2}}e^{-\\delta_0^2/(2\\sigma_0^2)}=f(0)$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Slope and curvature from Tweedie"
            },
            {
              "pts": 2,
              "item": "Solve for the three parameters"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "All signals are alive but small: $\\mu\\sim N(0,\\tau^2)$. Compute the empirical null, $\\pi_0$ and the resulting fdr. How many discoveries are possible?",
          "hints": [
            "$V_0=\\frac{\\tau^2}{1+\\tau^2}$."
          ],
          "solution": "<p>The posterior at $z=0$ is $N\\big(0,\\frac{\\tau^2}{1+\\tau^2}\\big)$, so $E_0=0$, $1-V_0=\\frac1{1+\\tau^2}$, $\\sigma_0^2=1+\\tau^2$, $\\delta_0=0$. Here $f=N(0,1+\\tau^2)$, so $\\pi_0f_0=f$ and $\\pi_0=1$. The fdr is $1$ for every $z$. No discovery is possible, although no signal is null.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Null N(0, 1+τ²), π₀ = 1"
            },
            {
              "pts": 1,
              "item": "fdr identically 1"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Same prior with $\\tau=\\frac12$. The theoretical null matches only the value at $0$: $\\pi_0\\varphi(0)=f(0)$. Compute $\\pi_0$ and $\\mathrm{fdr}(3)$. What is the best estimate of $\\mu$ at $z=3$?",
          "hints": [
            "$f(z)=\\varphi_{\\sigma}(z)$ with $\\sigma^2=1.25$."
          ],
          "solution": "<p>$\\pi_0=\\frac{f(0)}{\\varphi(0)}=\\frac1{\\sqrt{1.25}}=0.894$. $\\mathrm{fdr}(3)=\\frac{\\pi_0\\varphi(3)}{f(3)}=e^{-\\frac92(1-\\frac1{1.25})}=e^{-0.9}=0.41$. The best estimate is $\\frac{0.25}{1.25}\\cdot3=0.6$. Its value does not depend on calling anything null.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "0.894"
            },
            {
              "pts": 1,
              "item": "0.41"
            },
            {
              "pts": 1,
              "item": "0.6"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Both analyses are correct calculations. Which question does each answer, and which output would you use to weight signals in a combined model?",
          "hints": [
            "Is “null” a statement about zero, or about not being unusual?"
          ],
          "solution": "<p>Theoretical null: is the true mean zero? Empirical null: is this signal unusual compared with the bulk of the library? If the bulk has small real effects, the second question has the answer no for all, and this is not a statement about zero. For weighting, neither. The posterior mean $z+l'(z)$, here $0.2z$, uses only $f$ and needs no null, provided that the width of the bell is due to real effects and not to understated standard errors.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "The two questions"
            },
            {
              "pts": 1,
              "item": "Use the posterior mean, with the proviso"
            }
          ]
        }
      ],
      "takeaway": "The empirical null redefines “null” as “ordinary for this library”. If ordinary signals are worth a little, the method hides it."
    }
  ],
  "projects": [
    {
      "id": "hds-eb-p3",
      "title": "Efron's two simulations: curing selection bias, and one bad year",
      "level": "replication",
      "hours": "8–12",
      "paper": {
        "label": "Efron (2011) — Tweedie's Formula and Selection Bias",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3325056/"
      },
      "goal": "Reproduce the evidence that an estimated prior can cure selection bias, and find out where it stops working. Then reproduce the warning from Efron's 2008 paper: with correlated cases, the width of the central bell tells you whether this particular list can be trusted.",
      "data": "None. Exponential example: μ from an exponential distribution with mean 1, z ~ N(μ, 1). Correlated example (2008, eq. 5.4): 2700 null z-values, N(0, 1) with root mean square correlation about 0.15, and 300 independent non-null ones, written N(2.5, 1.5) in the paper. The acceptance numbers do not depend on whether 1.5 is read as a variance or a standard deviation, nor on replacing it by 1.",
      "steps": [
        "Derive the marginal density of the exponential example, f(z) = exp(−(z − ½))Φ(z − 1), and from it the true correction and the posterior standard deviation.",
        "Fit log f by Lindsey's method: natural spline with 5 degrees of freedom, bins of width 0.2 on a fixed range from −3.5 to 9.1, equally spaced knots.",
        "Reproduce Figure 4: errors before and after correction for the 20 largest and 20 smallest of 1000 cases, over at least 100 data sets.",
        "Compute the theoretical root mean square regret from formula (7.12) for 1000 cases at the eight points of Table 1, and compare with a simulation. Where do theory and simulation part?",
        "Change the bin range or the knots and repeat for the extreme points. How much of Table 1 is about the method and how much about the basis?",
        "For the correlated example build 10 blocks of 270 nulls with correlation 0.5 within a block and random signs. Run one-sided BH at 10% 1000 times. Record the false discovery proportion and half the distance between the 16% and 84% points of all z.",
        "Plot one against the other and compare the lowest and the highest 5% of widths."
      ],
      "deliverables": [
        "Code for the spline fit and both simulations.",
        "Table: theoretical and simulated regret next to Efron's.",
        "Figure: false discovery proportion against the width of the bell.",
        "Half a page: when would you overrule a BH list because of the bell?"
      ],
      "acceptance": [
        "Posterior standard deviations 0.24, 0.28, 0.33, 0.37 at the four left points and 0.92, 0.98, 1.00, 1.00 at the four right points. (Table 1 of the PubMed Central manuscript has 1.01 for the last. The exact value cannot exceed 1, because the density is log-concave. Explain why.)",
        "Average error of the 20 largest: about +1.00 before and within 0.1 of 0 after correction. Of the 20 smallest: about −2.2 before and closer to 0 than −0.4 after.",
        "Theoretical regret for 1000 cases within 0.06 of the paper's 0.21, 0.18, 0.12, 0.08, 0.08, 0.07, 0.20, 0.58.",
        "Simulated regret at the 99.9% point far above the theoretical value, and unstable when the bin range changes.",
        "Correlated example: average false discovery proportion about 0.09. In the 5% of runs with the narrowest bell it is about 0.01, in the 5% with the widest about 0.27. (The paper has 0.091, 0.03 and 0.29 with its own correlation structure.)"
      ],
      "extensions": [
        "Replace the block correlation by one common factor. Is the width still the right warning sign, or the centre?",
        "Apply BH with the empirical null and redraw the figure."
      ]
    }
  ]
});
