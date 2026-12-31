LAB.extend("tail-var", {
  "questions": [
    {
      "id": "tail-var-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>The lesson states that the plug-in estimator $\\widehat{\\mathrm{ES}}=\\min_z\\hat\\varphi_n(z)$, with $\\hat\\varphi_n(z)=z+\\frac1{np}\\sum_i(L_i-z)^+$, has standard error $\\sqrt{\\operatorname{Var}((L-q)^+)/n}\\,/p$. Prove it.</p><ol><li>Let $\\hat q$ minimise $\\hat\\varphi_n$. Show $0\\le\\hat\\varphi_n(q)-\\hat\\varphi_n(\\hat q)$ and bound this difference from above by something of smaller order than $n^{-1/2}$.</li><li>Conclude the central limit theorem for $\\widehat{\\mathrm{ES}}$. Which moment is needed?</li><li>Is the estimator biased, and in which direction?</li><li>What replaces the variance if the days are dependent?</li></ol>",
      "whyItMatters": "The argument (error of the minimiser does not matter to first order) is the reason why optimised quantities are often estimated better than their optimisers, and also why in-sample CVaR of an optimised portfolio is too low.",
      "hints": [
        "$\\hat\\varphi_n$ is convex. A subgradient at $q$ is $1-\\frac1{np}\\#\\{L_i\\gt q\\}$, which is $O_P(n^{-1/2})$.",
        "$\\hat\\varphi_n(q)-\\hat\\varphi_n(\\hat q)\\le|g|\\,|q-\\hat q|$ for a subgradient $g$ at $q$.",
        "For the bias take expectations of $\\min_z\\hat\\varphi_n(z)\\le\\hat\\varphi_n(q)$."
      ],
      "keyPoints": [
        "Convexity: $\\hat\\varphi_n(\\hat q)\\ge\\hat\\varphi_n(q)+g(\\hat q-q)$ with $g=1-\\frac{\\#\\{L_i\\gt q\\}}{np}$. Both $g$ and $\\hat q-q$ are $O_P(n^{-1/2})$ (the second if $F$ has positive density at $q$), so the difference is $O_P(1/n)$.",
        "$\\sqrt n(\\hat\\varphi_n(q)-\\varphi(q))$ is a normalised mean of i.i.d. terms $(L_i-q)^+/p$, so the limit is normal if $\\mathbb E((L^+)^2)\\lt\\infty$. For a tail index below $2$ the limit is a stable law and the rate is slower.",
        "$\\mathbb E\\min_z\\hat\\varphi_n(z)\\le\\min_z\\varphi(z)$: ES is underestimated on average. The bias is of order $1/n$ under the density condition.",
        "With dependence the variance becomes the long-run variance $\\sum_k\\operatorname{Cov}((L_0-q)^+,(L_k-q)^+)$, larger when large losses cluster; a block bootstrap estimates it."
      ],
      "followUps": [
        "If you also minimise over portfolio weights, the downward bias grows with the number of assets. Which lesson of the high-dimensional module describes the same effect for variance?"
      ],
      "source": {
        "label": "Rockafellar & Uryasev (2000), Theorem 1 and the sample approximation in §2",
        "url": "https://sites.math.washington.edu/~rtr/papers/rtr179-CVaR1.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "tail-var-q2",
      "type": "counterexample",
      "difficulty": 3,
      "prompt": "<p>A forecaster publishes a $99\\%$ VaR every evening. All exceptions over ten years are independent with frequency exactly $1\\%$. The Kupiec and Christoffersen tests cannot reject.</p><ol><li>Construct a forecaster who achieves this without looking at the market at all. (He may use a random number generator and may publish absurd numbers.)</li><li>Which hypothesis do the tests really test, and why is it weaker than 'the forecast is the conditional quantile'?</li><li>Give a less absurd version: two forecasts with the correct unconditional frequency and independent exceptions, one of which uses strictly less information.</li><li>Which tools of the lesson expose the first forecaster, and which expose the second?</li></ol>",
      "whyItMatters": "A backtest that can be passed without information is not evidence of information. This is the difference between calibration and usefulness.",
      "hints": [
        "The exception indicator only has to be a Bernoulli variable independent of the past.",
        "Publish $+\\infty$ with probability $99\\%$ and $-\\infty$ otherwise.",
        "For part 3 think of i.i.d. volatility that one forecaster can see and the other cannot."
      ],
      "keyPoints": [
        "VaR $=+\\infty$ with probability $0.99$ and $-\\infty$ with probability $0.01$, drawn independently each day: the exceptions are exactly i.i.d. Bernoulli$(0.01)$.",
        "The tests check the law of the sequence $I_t$ given its own past. A correct conditional quantile must satisfy $\\Pr(I_t=1\\mid\\mathcal F_{t-1})=p$ for the full information, which includes the forecast itself. Here the probability given the forecast is $0$ or $1$.",
        "$L_t=s_tZ_t$ with i.i.d. $s_t$ known the evening before: the unconditional quantile gives i.i.d. exceptions with the right frequency, and so does $s_tz_a$.",
        "The score separates both: it is infinite for the first and larger on average for the second (more information gives a lower expected consistent score). Regressing $I_t-p$ on the forecast or on $s_t$ also works. Counting does not."
      ],
      "followUps": [
        "Score differences need a benchmark. What would you use as the benchmark for a risk model that is the only one in the firm?"
      ],
      "source": {
        "label": "Lopez (1998), on tests of unconditional and conditional coverage",
        "url": "https://www.newyorkfed.org/medialibrary/media/research/epr/98v04n3/9810lope.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "tail-var-q3",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A memo proposes: <em>'We replace the $99\\%$ VaR by the $97.5\\%$ ES. Under normality the numbers are equal, so limits need not change. ES sees the whole tail, so we are now protected against fat tails. It is subadditive, so desk limits add up. And as it uses 2.5% of the days in place of 1%, it is estimated more precisely.'</em></p><p>Take the four claims one at a time. Say what is true, what is true only under a condition, and what a number from the lesson says about it.</p>",
      "whyItMatters": "This is close to an argument that you will hear in a risk committee. Each sentence contains something correct.",
      "hints": [
        "Which claims compare risk measures and which compare estimators?",
        "Use the table of Student multipliers and the table of standard errors.",
        "How does ES know about losses larger than any in the sample?"
      ],
      "keyPoints": [
        "Equal limits: true for normal losses ($2.338$ against $2.326$). For $t_3$ the ES is $11\\%$ higher, so unchanged limits tighten exactly for the books with the heaviest tails. That may be intended, but it is a change.",
        "'Sees the whole tail': as a functional of the true law, yes. An empirical ES sees only the $12.5$ largest losses of $500$. A crash that is not in the sample is not in the ES. The protection comes from a tail model or from scenarios.",
        "Subadditive: true for any dependence, so the sum of desk ES figures bounds the ES of the firm, if all use the same scenarios and dates. It is an upper bound, not the firm's ES.",
        "Precision: the relative standard error is $6\\%$ against $7\\%$ for normal losses, equal ($14\\%$) for $t_4$, and worse for $t_3$ ($20\\%$ against $17\\%$). It depends on the tail index, and clustering widens both.",
        "Missing from the memo: horizon, volatility weighting and backtest. A change of the shock law matters less than a change from equal weights to filtered volatility."
      ],
      "followUps": [
        "Suppose the committee wants equal limits for a $t_4$ book. Which ES level matches the $99\\%$ VaR?"
      ],
      "source": {
        "label": "Acerbi & Tasche (2002), introduction and §3",
        "url": "https://arxiv.org/abs/cond-mat/0104295",
        "relation": "motivated by"
      }
    },
    {
      "id": "tail-var-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>Before running anything, predict the direction and rough size of each change in the lab on one-day forecasts of the US market since 2000. Write the reason in one sentence each. Then change the code and check.</p><ol><li>The window of historical simulation goes from $500$ to $2{,}000$ days. (Exceptions in total? In a row?)</li><li>The GARCH recursion gets a term that raises variance more after losses than after gains. (Exceptions of the normal version? Skewness of the residuals?)</li><li>The GARCH parameters are fixed at $\\alpha=0.08,\\beta=0.91$ and never re-estimated. (Exceptions of FHS?)</li><li>The VaR level goes from $99\\%$ to $99.9\\%$. (Which of FHS and EVT suffers, and why?)</li></ol>",
      "whyItMatters": "Prediction before computation shows which part of the model you believe in. Most people overrate re-estimation and underrate the volatility response.",
      "hints": [
        "A longer window changes slowly in both directions.",
        "Residual skewness in a symmetric GARCH has two sources: the shocks, and the misspecified volatility.",
        "How many of 2,000 residuals lie beyond the 99.9% quantile?"
      ],
      "keyPoints": [
        "A longer window reacts later still; expect stronger clustering of exceptions and long quiet stretches after a crisis has left the memory. The total can go either way depending on whether the window contains a crisis. Our run since 2000: $95$ exceptions with $2{,}000$ days against $105$ with $500$ ($67$ expected), and $9$ consecutive pairs against $8$. So the total fell a little and the clustering did not get worse in this sample; the prediction of stronger clustering was not confirmed.",
        "An asymmetric term attributes part of the left skew to volatility. Expect fewer exceptions of the normal version and less, but not zero, skewness in the residuals. Our run since 2000 with a GJR term: $120$ exceptions of the normal version against $130$. Days beyond $2.5$ forecast standard deviations fell from $99$ to $84$ on the loss side and from $34$ to $25$ on the gain side. The sample skewness of the residuals did not fall ($0.57$ against $0.56$, in units where losses are positive): it is set by a few very large days, and most of the asymmetry stays in the shocks.",
        "The empirical quantile of the residuals adapts to a wrong scale, so FHS should be robust to moderately wrong parameters: this is a main reason to prefer it. Our run since 2000 with the fixed parameters: $80$ exceptions of FHS against $81$ with re-estimation, and $127$ against $130$ for the normal version.",
        "At $99.9\\%$ about two residuals lie beyond the quantile. The empirical quantile is erratic and bounded by the largest residual; the Pareto fit uses $200$ residuals and extrapolates. Its error then comes from $\\hat\\xi$. Our run: over 1933 to 2026, with $24$ exceptions expected, FHS has $42$ and EVT $37$; since 2000, with $7$ expected, $12$ and $11$. Both suffer, EVT a little less, and the sample cannot separate them. The expected clear advantage of the Pareto fit did not appear.",
        "A strong answer records the prediction, the result, and the revised belief for each item."
      ],
      "followUps": [
        "Which of the four changes would you be able to detect with a statistical test on 25 years of data?"
      ],
      "source": {
        "label": "McNeil & Frey (1999 version), §2.3 and §3",
        "url": "https://www.wu.ac.at/fileadmin/wu/d/i/statmath/Publications/Publications_Frey/Journal_Papers/evt-garch.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "tail-var-q5",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>Adaptive conformal inference (see the lesson on <a href='#/m/hds-conf/learn/3'>adaptive levels</a>) moves the level of a prediction interval after each miss, so that the long-run coverage is correct without any model. Apply it to a one-sided interval for tomorrow's loss.</p><ol><li>Write the update rule for the level of a VaR forecast. What is guaranteed about the number of exceptions, and for which data?</li><li>Compare it with FHS: what information does each use after a bad day?</li><li>Which of the tests of this module can it fail in spite of its guarantee?</li><li>Would you use it on top of a GARCH forecast, or in place of it?</li></ol>",
      "whyItMatters": "Both literatures ask for the right frequency of misses. They differ in what is assumed and in what is promised.",
      "hints": [
        "The guarantee is about an average over time, for any sequence.",
        "After an exception the adaptive method raises the level by a step that does not depend on the size of the loss.",
        "Think of the exceptions as a controlled process: are they independent?"
      ],
      "keyPoints": [
        "With step $\\gamma$ and miss indicator $I_t$: $p_{t+1}=p_t+\\gamma(p-I_t)$, forecast the $(1-p_{t+1})$-quantile. The average of $I_t$ differs from $p$ by at most a constant over $\\gamma n$, for every sequence of losses, with no probability model.",
        "FHS uses the size of the loss through $\\sigma_t$; the adaptive rule uses only whether the limit was exceeded. It learns after misses, so it needs misses to learn.",
        "It can pass Kupiec by construction and still fail independence, regime-wise frequency, and the score. Good average coverage by alternating very wide and very narrow limits is possible: the same defect as in the random forecaster.",
        "On top: the volatility model supplies conditional information, the adaptive level corrects slow drift in the shock law. In place of it: the reaction is too slow for a volatility regime change."
      ],
      "followUps": [
        "What would an adaptive rule that targets the joint score, and not the coverage, look like?"
      ],
      "source": {
        "label": "Combines the lesson on adaptive conformal levels with the coverage tests of this module",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "tail-var-q6",
      "type": "design",
      "difficulty": 2,
      "prompt": "<p>You run a long-only book of $80$ stocks hedged with index futures. Design the one-page daily tail-risk report. Fix: the return series on which risk is computed, the volatility filter, level and horizon, the measure (VaR, ES or both), the interval, the backtest that is updated every month, and the rule that turns the number into an action. For each choice name the alternative you rejected and why.</p>",
      "whyItMatters": "Most of the damage in risk reporting comes from undocumented choices, not from the wrong formula.",
      "hints": [
        "Which series: the realised P&L, or today's weights applied to past returns?",
        "The hedge changes the shape of the loss: residual risk is a sum of many small bets plus occasional basis moves.",
        "Who acts on the number, and how quickly?"
      ],
      "keyPoints": [
        "Historical returns of today's weights and today's hedge ratio, not the realised P&L of past weights.",
        "Volatility filter on that series, loss-side empirical quantile; state the window and the date of the last crisis in it.",
        "ES at 97.5% or 95% with an interval; the number of days behind it is printed next to it.",
        "Backtest with number, order and size of exceptions, pooled over several books or a longer history because one year cannot decide; a pre-registered rule for replacing the model.",
        "A link to action: scaling, not a yes/no alarm. A list of what the number does not contain (gap in the hedge, limit-down days, crowded exits) and one stress scenario for each."
      ],
      "followUps": [
        "Your report is right and is ignored for a year because nothing happens. Which part of it should show that it is alive?"
      ],
      "source": {
        "label": "Original design task",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "tail-var-q7",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Expected shortfall has no scoring function of its own. Does this disqualify it as a basis for regulation and for choosing between models? State the strongest form of both positions. Then decide which of these tasks needs elicitability: (i) accept or reject one internal model, (ii) choose between two models, (iii) fit a model by minimising a loss, (iv) set a capital charge.</p>",
      "whyItMatters": "The answer decides whether a risk system reports VaR, ES or both. The two camps often talk about different tasks.",
      "hints": [
        "Separate testing from ranking.",
        "What does the joint score of VaR and ES solve, and what does it leave open?",
        "A test of ES rejects a hypothesis about more than ES. Which one?"
      ],
      "keyPoints": [
        "A test needs a statistic with known behaviour under the null; elicitability is not needed. Z-statistics, exceedance residuals and e-values all test ES forecasts together with VaR.",
        "Ranking and fitting need a consistent score. For ES alone none exists; for the pair (VaR, ES) a whole family does, and the ranking of imperfect models can depend on the member.",
        "An ES comparison is therefore always a comparison of pairs: a model can lose on ES because its VaR is bad.",
        "Setting a capital charge needs neither; it needs that the number reflects the size of losses, where VaR is weak.",
        "A strong answer names the null hypothesis of an ES test and says what a rejection does and does not show."
      ],
      "followUps": [
        "Expectiles are elicitable and coherent (for the upper half of levels). Why are they hardly used in risk management?"
      ],
      "source": {
        "label": "Gneiting (2011), §3.4 against the later literature on ES backtests",
        "url": "https://arxiv.org/abs/0912.0902",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "If no score is minimised by the true ES, there is no principled way to say which of two ES forecasts was better, and a risk measure whose forecasts cannot be compared is a poor target for forecasting.",
          "refs": [
            {
              "label": "Gneiting (2011) — Making and Evaluating Point Forecasts, §3.4",
              "url": "https://arxiv.org/abs/0912.0902"
            }
          ]
        },
        {
          "position": "ES can be tested, sequentially and without a model, and comparative tests are possible because the pair (VaR, ES) is elicitable. Lack of elicitability of ES alone is not an obstacle in practice.",
          "refs": [
            {
              "label": "Fissler & Ziegel (2016) — Higher order elicitability and Osband's principle",
              "url": "https://arxiv.org/abs/1503.08123"
            },
            {
              "label": "Nolde & Ziegel (2017) — Elicitability and backtesting: Perspectives for banking regulation",
              "url": "https://arxiv.org/abs/1608.05498"
            },
            {
              "label": "Wang, Wang & Ziegel — E-backtesting",
              "url": "https://arxiv.org/abs/2209.00991"
            }
          ]
        },
        {
          "position": "A simple count for ES, in the style of the traffic light, is enough for supervision; whether that counts as 'backtesting ES' is a question of definition.",
          "refs": [
            {
              "label": "Moldenhauer & Pitera (2018) — Backtesting Expected Shortfall: a simple recipe?",
              "url": "https://arxiv.org/abs/1709.01337"
            }
          ]
        }
      ]
    }
  ],
  "problems": [
    {
      "id": "tail-var-x1",
      "title": "ES from 250 scenarios, with half a day left over",
      "points": 12,
      "difficulty": 1,
      "source": {
        "label": "Rockafellar & Uryasev (2000), sample version of the minimum formula",
        "url": "https://sites.math.washington.edu/~rtr/papers/rtr179-CVaR1.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>A historical simulation gives $250$ equally likely losses. The five largest, in percent, are $7.1,\\ 5.2,\\ 4.4,\\ 3.9,\\ 3.6$; all others are smaller. VaR and ES refer to this discrete law.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute $\\mathrm{VaR}_{0.99}$ and $\\mathrm{ES}_{0.99}$.",
          "hints": [
            "$250\\times1\\%=2.5$ scenarios."
          ],
          "solution": "<p>$F(x)\\ge0.99$ means that at most $2.5$, hence at most $2$, scenarios exceed $x$. The smallest such $x$ is the third-largest loss: $\\mathrm{VaR}=4.4$. By the minimum formula</p>$$\\mathrm{ES}=4.4+\\frac{(7.1-4.4)+(5.2-4.4)}{250\\cdot0.01}=4.4+\\frac{3.5}{2.5}=5.8.$$<p>Equivalently $(7.1+5.2+\\frac12\\cdot4.4)/2.5=5.8$: the third scenario counts for half.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "VaR = 4.4 with the reason"
            },
            {
              "pts": 2,
              "item": "ES = 5.8"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Two colleagues average 'the losses at or beyond VaR' and 'the losses beyond VaR'. What do they get, and in which direction is each wrong?",
          "hints": [
            "One uses three scenarios, the other two."
          ],
          "solution": "<p>At or beyond: $(7.1+5.2+4.4)/3=5.57\\lt5.8$. The event has probability $1.2\\%\\gt1\\%$, so the average includes too much of the ordinary side. Strictly beyond: $(7.1+5.2)/2=6.15\\gt5.8$. The event has probability $0.8\\%$, so it describes a more extreme level than $99\\%$. In general $\\mathbb E[L\\mid L\\ge q]\\le\\mathrm{ES}\\le\\mathbb E[L\\mid L\\gt q]$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "5.57"
            },
            {
              "pts": 1,
              "item": "6.15"
            },
            {
              "pts": 1,
              "item": "Directions explained by the probabilities 1.2% and 0.8%"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Now take $a=98.4\\%$. Find all minimisers of $\\varphi(z)=z+\\mathbb E(L-z)^+/(1-a)$, the VaR and the ES.",
          "hints": [
            "$250\\times1.6\\%=4$ exactly."
          ],
          "solution": "<p>The minimisers satisfy $F(z-)\\le0.984\\le F(z)$, that is, at least four scenarios at or above $z$ and at most four strictly above. These are all $z\\in[3.6,3.9]$. The VaR is the smallest one, $3.6$. ES $=(7.1+5.2+4.4+3.9)/4=5.15$. Check at $z=3.6$: $3.6+(3.5+1.6+0.8+0.3)/4=3.6+1.55=5.15$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Interval [3.6, 3.9]"
            },
            {
              "pts": 1,
              "item": "VaR 3.6 and ES 5.15"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "The largest loss turns out to be a data error, or it doubles: replace $7.1$ by $17.1$. How do the numbers of (a) change? What does this say about the two estimators?",
          "hints": [
            "One of them does not see the change."
          ],
          "solution": "<p>VaR stays at $4.4$. ES rises by $10/2.5=4$ to $9.8$. The derivative of the empirical ES with respect to one tail loss is $1/(np)=0.4$. ES reports the size of the largest losses, and therefore it inherits their errors: check the largest scenarios by hand before you publish it.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "4.4 and 9.8"
            },
            {
              "pts": 1,
              "item": "Sensitivity 1/(np) and its interpretation"
            }
          ]
        }
      ],
      "takeaway": "Compute ES from the minimum formula. Averaging 'the days beyond VaR' depends on how ties and fractions fall."
    },
    {
      "id": "tail-var-x2",
      "title": "How many years for a 5% error?",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Standard error of an empirical quantile, applied to a Pareto tail; McNeil & Frey, §2.3",
        "url": "https://www.wu.ac.at/fileadmin/wu/d/i/statmath/Publications/Publications_Frey/Journal_Papers/evt-garch.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Daily losses are independent with an exact Pareto tail beyond a level $u$: $\\Pr(L\\gt x)=c\\,x^{-\\alpha}$ for $x\\ge u$. The VaR at level $a=1-p$ lies beyond $u$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that the empirical VaR from $n$ days has relative standard error $\\frac1\\alpha\\sqrt{\\frac{1-p}{np}}$. Evaluate it for $\\alpha=3$, $n=500$, $p=1\\%$.",
          "hints": [
            "Compute $q f(q)$."
          ],
          "solution": "<p>$f(x)=\\alpha c\\,x^{-\\alpha-1}$, so $qf(q)=\\alpha\\,cq^{-\\alpha}=\\alpha p$. The standard error is $\\sqrt{p(1-p)/n}/f(q)$. Dividing by $q$:</p>$$\\frac{\\mathrm{se}}q=\\frac{\\sqrt{p(1-p)/n}}{\\alpha p}=\\frac1\\alpha\\sqrt{\\frac{1-p}{np}}.$$<p>For the numbers: $\\frac13\\sqrt{0.99/5}=\\frac13\\times0.445=14.8\\%$. Up to the factor $\\sqrt{1-p}$ it depends only on the expected number of tail days $np$ and on $\\alpha$. (In a simulation the empirical quantile, which is the sixth-largest of $500$ losses, has standard deviation $14.4\\%$ of $q$. The fifth-largest has $17\\%$: with five tail days the choice of the order statistic matters as much as the formula.)</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "q f(q) = αp"
            },
            {
              "pts": 1,
              "item": "Formula"
            },
            {
              "pts": 1,
              "item": "14.8%"
            }
          ]
        },
        {
          "label": "b",
          "points": 2,
          "prompt": "How many years of $252$ days give a relative standard error of $5\\%$?",
          "hints": [
            "Solve for n."
          ],
          "solution": "<p>$n=\\frac{1-p}{p\\,\\alpha^2\\,0.05^2}=\\frac{0.99}{0.01\\cdot9\\cdot0.0025}=4400$ days, or $17.5$ years.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Formula solved for n"
            },
            {
              "pts": 1,
              "item": "4,400 days, 17.5 years"
            }
          ]
        },
        {
          "label": "c",
          "points": 5,
          "prompt": "Alternatively use the $k=50$ largest losses: $\\hat q=L_{(k+1)}\\big(\\frac k{np}\\big)^{\\hat\\xi}$ with the Hill estimate $\\hat\\xi$. Assume that the $51$ largest losses lie beyond $u$; then $\\hat\\xi$ is independent of $L_{(k+1)}$ and has variance $\\xi^2/k$, $\\xi=1/\\alpha$. Take $\\operatorname{Var}(\\log L_{(k+1)})\\approx\\xi^2/k$. Compute the standard error of $\\log\\hat q$ and compare with (a).",
          "hints": [
            "$\\log\\hat q=\\log L_{(k+1)}+\\hat\\xi\\log\\frac k{np}$."
          ],
          "solution": "<p>By independence</p>$$\\operatorname{Var}(\\log\\hat q)\\approx\\frac{\\xi^2}k\\Big(1+\\log^2\\frac k{np}\\Big).$$<p>With $\\frac k{np}=10$: $\\frac{0.3333}{\\sqrt{50}}\\sqrt{1+5.302}=0.0471\\times2.510=11.8\\%$, against $14.8\\%$ from (a). (Simulation of the exact Pareto case: $11.8\\%$ on the log scale, against $14.2\\%$ for the logarithm of the sixth-largest loss and $15.7\\%$ for the fifth-largest.)</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Variance of the sum by independence"
            },
            {
              "pts": 2,
              "item": "0.0471 × 2.510 = 11.8%"
            },
            {
              "pts": 1,
              "item": "Comparison"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "The gain in (c) is smaller than most people expect. Where does it come from, what does it cost, and when is it much larger?",
          "hints": [
            "What if p = 0.1%?"
          ],
          "solution": "<p>It comes from using $50$ days and not $5$. It is paid for by the assumption that the same power law holds from the $50$th largest loss outward; if not, there is a bias that no standard error shows. Extrapolation also amplifies the error of $\\hat\\xi$ by $\\log\\frac k{np}$. The gain is large when $np$ is small: at $p=0.1\\%$ half a day is expected beyond the quantile, the empirical estimator is meaningless, and the parametric one has error $0.0471\\sqrt{1+\\log^2100}=22\\%$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Source and cost: bias from the power-law assumption"
            },
            {
              "pts": 1,
              "item": "Large gain when np is small"
            }
          ]
        }
      ],
      "takeaway": "The precision of an empirical tail quantile is set by the number of tail days and the tail index. A tail model buys moderate precision at 99% and everything at 99.9%."
    },
    {
      "id": "tail-var-x3",
      "title": "A rare crash and the square root of ten",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Danielsson & Zigrand, §2: diffusion with rare crashes",
        "url": "https://www.riskresearch.org/files/DanielssonZigrand2006.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Daily losses are independent: a normal part $N(0,1)$, plus a crash of size $15$ that occurs with probability $\\lambda=0.5\\%$ per day. (Units: daily standard deviations of a normal day.)</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Find the one-day $99\\%$ VaR approximately by hand.",
          "hints": [
            "Near the quantile, days with a crash are all exceptions."
          ],
          "solution": "<p>For $x$ between about $4$ and $11$, and also near $2.5$, a crash day exceeds $x$ almost surely. So $\\Pr(L\\gt x)\\approx0.995\\,\\bar\\Phi(x)+0.005=0.01$, hence $\\bar\\Phi(x)=0.005/0.995=0.005025$ and $x=2.574$. (Exact: $2.574$.) The crash moved the VaR only from $2.33$ to $2.57$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Equation with crash days as certain exceptions"
            },
            {
              "pts": 1,
              "item": "2.57"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Find the ten-day $99\\%$ VaR, neglecting two crashes in ten days. Compare with $\\sqrt{10}$ times the one-day value.",
          "hints": [
            "What is the probability of at least one crash in ten days? Is it above or below $1\\%$?"
          ],
          "solution": "<p>At least one crash: $1-0.995^{10}=4.89\\%\\gt1\\%$. So the quantile lies in the crash region. Without a crash the sum is $N(0,10)$ and practically never above $14$. So $0.0489\\cdot\\Pr(15+\\sqrt{10}\\,Z\\gt x)=0.01$, $\\bar\\Phi\\big(\\frac{x-15}{3.162}\\big)=0.2045$, $\\frac{x-15}{3.162}=0.825$, $x=17.6$. (Exact, with two crashes: $17.8$.) The rule gives $\\sqrt{10}\\times2.574=8.1$, less than half.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "4.89% and the crash region"
            },
            {
              "pts": 2,
              "item": "Quantile about 17.6"
            },
            {
              "pts": 1,
              "item": "Comparison with 8.1"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "For which crash probabilities $\\lambda$ does this failure occur at the $99\\%$ level with $h=10$? What happens at the $99.9\\%$ level for $\\lambda=0.5\\%$? (Exact values there: $15.8$ for one day and $25.9$ for ten.)",
          "hints": [
            "The crash must be hidden in one day and visible in ten."
          ],
          "solution": "<p>Hidden in one day: $\\lambda\\lt1\\%$. Visible in ten: $1-(1-\\lambda)^{10}\\gt1\\%$, that is $\\lambda\\gt1-0.99^{0.1}=0.1005\\%$. So $\\lambda$ between $0.1\\%$ and $1\\%$. At $99.9\\%$ the crash is visible already on one day, $\\lambda=0.5\\%\\gt0.1\\%$. The ratio is $25.9/15.8=1.64$, and the rule ($50.1$) is now almost a factor of two too <em>high</em>.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Range 0.1% to 1%"
            },
            {
              "pts": 1,
              "item": "At 99.9% the rule overstates"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "The variance of the ten-day loss is exactly ten times that of one day. Why does the rule fail all the same, and does this contradict the theorem $\\mathrm{VaR}(h)/\\mathrm{VaR}(1)\\to h^{1/\\alpha}$?",
          "hints": [
            "Which property of the normal law does the rule use?"
          ],
          "solution": "<p>The rule needs the <em>shape</em> of the law to be the same for one and ten days, not only the variance to scale. Here one day is mostly normal and ten days are a mixture. There is no contradiction: the theorem is about regularly varying tails and the limit $a\\to1$. This law has no power tail, and $99\\%$ is not the limit.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Shape must be preserved"
            },
            {
              "pts": 1,
              "item": "Assumptions of the theorem"
            }
          ]
        }
      ],
      "takeaway": "Scaling a quantile needs the same shape at both horizons. A crash that is too rare for the one-day VaR can decide the ten-day VaR."
    },
    {
      "id": "tail-var-x4",
      "title": "Pooling twenty books",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Kupiec (1995), on the need for long samples",
        "url": "https://fraser.stlouisfed.org/docs/publications/bog_feds/feds_1995-024.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>To avoid waiting for years, a risk group pools the exceptions of $m=20$ books over $n=250$ days: $5{,}000$ book-days at $99\\%$. Under the null each indicator $I_{b,t}$ has mean $p=1\\%$. Days are independent, but on one day the indicators of any two books have correlation $\\rho$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that $\\operatorname{Var}(N)=nmp(1-p)\\,[1+(m-1)\\rho]$ for the total number $N$ of exceptions.",
          "hints": [
            "Compute the variance of one day's count first."
          ],
          "solution": "<p>One day: $\\operatorname{Var}(\\sum_bI_b)=mp(1-p)+m(m-1)\\rho\\,p(1-p)=mp(1-p)[1+(m-1)\\rho]$. Days are independent, so multiply by $n$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "One day with covariance terms"
            },
            {
              "pts": 2,
              "item": "Sum over days"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "The pooled sample has $85$ exceptions. Compute the $z$-statistic with $\\rho=0$ and with $\\rho=0.3$. What are the one-sided p-values?",
          "hints": [
            "$nmp=50$."
          ],
          "solution": "<p>$nmp(1-p)=49.5$. With $\\rho=0$: $z=35/7.036=4.97$, p-value $3\\times10^{-7}$. With $\\rho=0.3$: the factor is $1+19\\cdot0.3=6.7$, standard deviation $\\sqrt{49.5\\cdot6.7}=18.2$, $z=1.92$, p-value $2.7\\%$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Independent case 4.97"
            },
            {
              "pts": 2,
              "item": "Factor 6.7 and z = 1.92"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "How many independent book-days is the pooled sample worth at $\\rho=0.3$? Relate this to the number of days needed to detect a true rate of $2\\%$.",
          "hints": [
            "Divide by the factor."
          ],
          "solution": "<p>$5000/6.7=746$, about three years of one book. Detecting $2\\%$ against $1\\%$ with $80\\%$ power takes about $790$ by the normal formula ($900$ to $1{,}000$ exactly). So one pooled year is nearly, but not quite, enough. With $\\rho=0$ it would have been far more than enough.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "746"
            },
            {
              "pts": 1,
              "item": "Comparison with the required sample"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "The effective sample is the same as $746$ days only as far as the variance goes. Name one way in which the pooled count is still not like a binomial with $746$ trials, and suggest a procedure that needs no value of $\\rho$.",
          "hints": [
            "What does the count of one day look like in a crash?"
          ],
          "solution": "<p>The daily count is very skewed: most days have none, and one market fall can give $15$ at once. The normal approximation for $N$ is then poor, and the upper tail is heavier than that of a binomial. A procedure without $\\rho$: treat the daily totals $D_t=\\sum_bI_{b,t}$ as the data, $n=250$ independent observations under the null, and compute a $t$-statistic or a bootstrap over <em>days</em> for $\\mathbb ED_t=mp$. The bootstrap has little to work with when a few days carry the total, and that is a true statement about the evidence.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Skewed clumps of exceptions"
            },
            {
              "pts": 2,
              "item": "Resampling or t-statistic over days"
            }
          ]
        }
      ],
      "takeaway": "Pooling across books adds data only to the extent that books do not lose on the same day. The unit of independence is the day."
    },
    {
      "id": "tail-var-x5",
      "title": "What an unconditional VaR hides",
      "points": 14,
      "difficulty": 2,
      "source": {
        "label": "McNeil & Frey, §3, on the behaviour of unconditional estimates; own computation",
        "url": "https://www.wu.ac.at/fileadmin/wu/d/i/statmath/Publications/Publications_Frey/Journal_Papers/evt-garch.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>The market is calm ($L\\sim N(0,1)$) on $80\\%$ of days and stressed ($L\\sim N(0,9)$) on $20\\%$. A stressed day is followed by a stressed one with probability $0.98$, a calm day by a calm one with probability $0.995$. Given the states, losses are independent. A forecaster uses the unconditional $99\\%$ VaR $q$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Check that the states are in equilibrium at $80/20$. Then find $q$ by hand.",
          "hints": [
            "In the calm state a loss of $5$ is practically impossible."
          ],
          "solution": "<p>Flow out of calm: $0.8\\cdot0.005=0.004$; out of stress: $0.2\\cdot0.02=0.004$. Equal, so $80/20$ is stationary. For $q$: $0.8\\,\\bar\\Phi(q)+0.2\\,\\bar\\Phi(q/3)=0.01$. If the first term is negligible, $\\bar\\Phi(q/3)=0.05$, $q=3\\times1.645=4.93$. Indeed $\\bar\\Phi(4.93)=4\\times10^{-7}$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Balance 0.004 = 0.004"
            },
            {
              "pts": 3,
              "item": "q = 4.93 with the check"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Give the exception rate in each state and the probability of an exception on the day after an exception.",
          "hints": [
            "After an exception the state is stress, almost surely."
          ],
          "solution": "<p>Calm: $4\\times10^{-7}$, practically zero. Stress: $5\\%$. After an exception the state was stress; tomorrow it is stress with probability $0.98$, so the probability is $0.98\\times5\\%=4.9\\%$, five times the nominal rate.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "0 and 5%"
            },
            {
              "pts": 2,
              "item": "4.9%"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "How likely is it that Christoffersen's test has anything to see in $1{,}000$ days? Estimate the expected number of consecutive pairs of exceptions and the probability of none, treating pairs as Poisson. What would you look at instead?",
          "hints": [
            "Expected exceptions times the conditional probability."
          ],
          "solution": "<p>Expected exceptions: $10$. Expected pairs: $10\\times0.049=0.49$. Probability of none: about $e^{-0.49}=61\\%$. (Clustering of stress makes the true probability somewhat higher.) So the test is blind in most samples, although the forecast is grossly wrong. Better: exception rates by volatility estimate or by month, the time between exceptions, or a score against a filtered forecast. These use the persistence of the state over about $50$ days and not only one day.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "0.49 pairs"
            },
            {
              "pts": 1,
              "item": "About 61%"
            },
            {
              "pts": 1,
              "item": "A sensible alternative"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Compare the unconditional $99\\%$ ES with the average of the two conditional $99\\%$ ES values ($2.665\\,\\sigma$ each). Which is larger and why?",
          "hints": [
            "Beyond $q$ only stress days count: use the $95\\%$ ES of $N(0,9)$, multiplier $2.063$."
          ],
          "solution": "<p>Unconditional: $3\\times2.063=6.19$. Average of the conditional ones: $0.8\\times2.665+0.2\\times7.995=3.73$. ES is concave in the law, a minimum of linear functions, so the ES of a mixture is at least the average ES. The unconditional number is the price of not knowing the state: $6.19$ every day, when $2.67$ would do on calm days and $8.0$ is needed on the others.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "6.19"
            },
            {
              "pts": 1,
              "item": "3.73"
            },
            {
              "pts": 1,
              "item": "Concavity, or the value of knowing the state"
            }
          ]
        }
      ],
      "takeaway": "The right long-run frequency can be 0% most of the time and 5% when it matters."
    },
    {
      "id": "tail-var-x6",
      "title": "A backtest with an e-value",
      "points": 15,
      "difficulty": 3,
      "source": {
        "label": "Wang, Wang & Ziegel, E-backtesting, eq. (3) and the construction of e-processes",
        "url": "https://arxiv.org/abs/2209.00991",
        "relation": "adapted from"
      },
      "stem": "<p>Let $p=1-a$. A risk system forecasts $v_t$ for the VaR and $r_t\\gt v_t$ for the ES of day $t$, from information $\\mathcal F_{t-1}$. Define</p>$$e_t=\\frac{(L_t-v_t)^+}{p\\,(r_t-v_t)},\\qquad M_n=\\prod_{t=1}^n(1-\\lambda+\\lambda e_t),\\quad\\lambda\\in(0,1).$$<p>All laws below are conditional on $\\mathcal F_{t-1}$, with finite mean.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Show with the function $\\varphi_t(z)=z+\\mathbb E[(L_t-z)^+\\mid\\mathcal F_{t-1}]/p$ that $\\mathbb E[e_t\\mid\\mathcal F_{t-1}]=\\frac{\\varphi_t(v_t)-v_t}{r_t-v_t}$. Deduce the value for a correct forecast, and the direction when $v_t$ is the true VaR and $r_t$ is above or below the true ES.",
          "hints": [
            "$\\mathbb E(L-v)^+=p(\\varphi(v)-v)$."
          ],
          "solution": "<p>By definition of $\\varphi_t$, $\\mathbb E[(L_t-v_t)^+\\mid\\mathcal F_{t-1}]=p(\\varphi_t(v_t)-v_t)$. Divide by $p(r_t-v_t)$. If $v_t$ is the true VaR, $\\varphi_t(v_t)=\\mathrm{ES}_t$, so the mean is $\\frac{\\mathrm{ES}_t-v_t}{r_t-v_t}$: equal to $1$ if $r_t=\\mathrm{ES}_t$, below $1$ if $r_t\\gt\\mathrm{ES}_t$ (prudent), above $1$ if $r_t\\lt\\mathrm{ES}_t$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Identity"
            },
            {
              "pts": 1,
              "item": "Mean one when correct"
            },
            {
              "pts": 2,
              "item": "Both directions"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Suppose $r_t$ is the true ES but $v_t$ is wrong. Is the mean above or below $1$? What does the test therefore detect?",
          "hints": [
            "$\\varphi_t(v)\\ge\\min\\varphi_t$."
          ],
          "solution": "<p>$\\varphi_t(v_t)\\ge\\mathrm{ES}_t=r_t$ with equality only at a quantile. So the mean is $\\ge1$, and $\\gt1$ if $v_t$ is not an $a$-quantile, in either direction. The test finds understated ES and also a wrong VaR, even one that is too high. It is a test of the pair.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Inequality and direction"
            },
            {
              "pts": 1,
              "item": "Test of the pair"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Under the null $\\mathbb E[e_t\\mid\\mathcal F_{t-1}]\\le1$. Show that $M_n$ is a non-negative supermartingale and that $\\Pr(\\sup_nM_n\\ge20)\\le5\\%$. Why may one look every day?",
          "hints": [
            "Ville's inequality: Markov's inequality at a stopping time."
          ],
          "solution": "<p>$1-\\lambda+\\lambda e_t\\ge0$ and $\\mathbb E[M_n\\mid\\mathcal F_{n-1}]=M_{n-1}(1-\\lambda+\\lambda\\mathbb E[e_n\\mid\\mathcal F_{n-1}])\\le M_{n-1}$. Let $T$ be the first $n$ with $M_n\\ge20$. For the stopped process $1=M_0\\ge\\mathbb EM_{T\\wedge n}\\ge20\\Pr(T\\le n)$, so $\\Pr(T\\le n)\\le\\frac1{20}$ for every $n$; let $n\\to\\infty$. The bound covers all days at once, so the rule 'reject on the first day with $M_n\\ge20$' has error at most $5\\%$, whenever one stops. A $\\chi^2$ test repeated every day has no such guarantee.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Supermartingale"
            },
            {
              "pts": 1,
              "item": "Bound by stopping"
            },
            {
              "pts": 1,
              "item": "Why continuous monitoring is allowed"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "For small $\\lambda$, $\\mathbb E\\log(1+\\lambda(e-1))\\approx\\lambda\\mu-\\frac{\\lambda^2}2s$ with $\\mu=\\mathbb E e-1$, $s=\\mathbb E(e-1)^2$. Find the best $\\lambda$ and the growth rate. For historical simulation on the US market since 2000 the sample values are $\\mu=0.676$ and $s=210$: roughly how many days until $M\\approx20$ on average? What does the size of $s$ tell you?",
          "hints": [
            "Maximise a parabola."
          ],
          "solution": "<p>$\\lambda^*=\\mu/s=0.0032$, growth $\\frac{\\mu^2}{2s}=\\frac{0.457}{420}=0.00109$ per day. $\\log20=3.0$, so about $2{,}750$ days, eleven years. $e_t$ is zero on about $97.5\\%$ of days and very large on a few, so its variance is huge and the bet must be tiny. With $\\lambda=0.05$ the quadratic term dominates and the wealth falls even under a wrong forecast. The approximation needs $\\lambda e$ small, which the largest days violate; treat the result as an order of magnitude.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "λ* = μ/s"
            },
            {
              "pts": 1,
              "item": "About 2,750 days"
            },
            {
              "pts": 1,
              "item": "Large variance forces small bets"
            }
          ]
        }
      ],
      "takeaway": "The minimum formula for ES gives a daily statistic with mean one. Multiplying small bets on it gives a test that may be read every day, at the price of patience."
    }
  ]
});
