LAB.extend("hds-conf", {
  "questions": [
    {
      "id": "hds-conf-q1",
      "type": "derive",
      "difficulty": 2,
      "prompt": "<p>A volatility band was calibrated by split conformal prediction at $90\\%$ on $n=250$ cases. Over the next $m=250$ days it covered only $86\\%$ of the outcomes. A colleague calls this a proof that the method is broken. Assume first that all $n+m$ scores are i.i.d. and continuous.</p><ol><li>Find the law of the number $N$ of covered cases among the $m$ new ones, and its variance.</li><li>What is the chance of $86\\%$ or less? What would someone get who treats the days as independent hits with probability $0.9$?</li><li>What happens to the spread as $m\\to\\infty$ with $n$ fixed? What does that say about testing a calibrated model with a long history of new cases?</li><li>Which assumption is the most doubtful here, and does dropping it make $86\\%$ more or less surprising?</li></ol>",
      "whyItMatters": "Every backtest of a forecast band is read against a wrong ruler if the calibration noise is ignored. People then discard good models or, just as badly, keep bad ones.",
      "hints": [
        "Condition on the coverage $U$ of the threshold. What is the law of $N$ given $U$?",
        "Use $\\mathrm{Var}(N)=E[mU(1-U)]+m^2\\mathrm{Var}(U)$ with a Beta variable.",
        "For a $\\mathrm{Beta}(a,b)$ variable with mean $p$, the variance is $p(1-p)/(a+b+1)$."
      ],
      "keyPoints": [
        "Given the threshold, the new cases are independent hits with probability $U\\sim\\mathrm{Beta}(k,n+1-k)$, $k=226$. So $N$ is beta-binomial with parameters $m,k,n+1-k$.",
        "With $p=k/(n+1)$: $\\mathrm{Var}(N/m)=\\frac{p(1-p)}{m}\\cdot\\frac{n+m+1}{n+2}$. For $n=m=250$ the standard deviation is $2.7\\%$, against $1.9\\%$ for the binomial.",
        "$\\Pr(N/m\\le0.86)=8\\%$, against $2.7\\%$ from the binomial law. Unusual, not a proof.",
        "As $m\\to\\infty$ the variance tends to $p(1-p)/(n+2)$, not to zero. A long test period measures the coverage of <em>this</em> threshold. It does not test the method, whose promise is an average over thresholds.",
        "Independence over time is doubtful: volatility clusters, so there are fewer effective cases in both samples. The spread is wider and $86\\%$ even less surprising. A changed regime is a different matter: then the model of the scores is wrong, and no width of the null law helps."
      ],
      "followUps": [
        "Design a test of “the scores of the new period come from the calibration law” that does not need a fixed level $90\\%$.",
        "How large must $n$ be so that calibration noise adds less than $10\\%$ to the binomial standard deviation for $m=250$?"
      ],
      "source": {
        "label": "Angelopoulos & Bates, Appendix C (distribution of the empirical coverage)",
        "url": "https://arxiv.org/abs/2107.07511",
        "relation": "adapted from"
      }
    },
    {
      "id": "hds-conf-q2",
      "type": "counterexample",
      "difficulty": 3,
      "prompt": "<p>“Conformal prediction works with any algorithm.” For full conformal prediction the theorem adds one word: <em>symmetric</em>.</p><ol><li>Build a score that depends on the order of the data and for which full conformal prediction has coverage exactly $0$, although the data are i.i.d.</li><li>Which step of the proof breaks?</li><li>Your model is a regression with exponentially decaying weights. Name three ways to get a valid statement, and say what each costs.</li><li>Does the same problem affect split conformal prediction?</li></ol>",
      "whyItMatters": "Almost every forecasting model in finance weights recent data more. It is exactly the case that the clean theorem excludes.",
      "hints": [
        "The augmented data set is a list, and the test point is always at its end.",
        "Let the score reward or punish a position in the list.",
        "For the repairs, think of what may be random, what may be trained elsewhere, and what may enter as a loss term."
      ],
      "keyPoints": [
        "Take $X$ continuous, $s((x,y);D)=1$ if $(x,y)$ is the last element of $D$ and $0$ otherwise. The test point always scores $1$, all others $0$. For $k\\le n$ the threshold is $0$, the set is empty and the coverage is $0$.",
        "The data are exchangeable, but the scores are not: reordering the points does not just reorder the scores. The rank of the last score is not uniform.",
        "Repairs: (a) shuffle the list at random before it goes to the algorithm. This makes the procedure symmetric in law and valid for exchangeable data, but destroys the recency weighting. (b) Train the weighted model on a separate part and use split conformal. This costs data. (c) Use the method of Barber and co-authors, which swaps the roles of the test point and a random training point. It allows nonsymmetric algorithms, with fixed weights and a coverage loss measured by total variation.",
        "Split conformal has no such problem with the <em>model</em>: it is fixed before calibration, however it was trained. The scores of the calibration cases must still be exchangeable with that of the new case, and recency weights are used exactly when one doubts this."
      ],
      "followUps": [
        "Is the opposite failure possible, a nonsymmetric score with coverage $1$ and useless sets?",
        "Stochastic gradient descent with a random order of the data: symmetric or not?"
      ],
      "source": {
        "label": "Barber, Candès, Ramdas & Tibshirani — Conformal prediction beyond exchangeability",
        "url": "https://arxiv.org/abs/2202.13415",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-conf-q3",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A vendor's report says: “We let a search over many client attributes find the ten segments in which our bands behave most unusually. Then we recalibrated inside each segment by Mondrian conformal prediction, on the same calibration data, about 50 cases per segment. By the theorem, coverage is at least $90\\%$ in every segment, so each client can rely on his segment's $90\\%$.”</p><ol><li>Which condition of the theorem is violated? Describe the direction of the error for a segment that was picked because its scores looked small.</li><li>Suppose the ten segments had been fixed in advance. Is the last half-sentence then correct?</li><li>Propose a procedure that keeps the search.</li></ol>",
      "whyItMatters": "Segments found in the data are the normal case in applied work. The theorem is quoted far more often than its condition.",
      "hints": [
        "In the proof, what must the grouping function be allowed to depend on?",
        "For the second part, use the Beta law for each segment and think about the smallest of ten.",
        "Split once more."
      ],
      "keyPoints": [
        "The grouping must be a fixed function, chosen without the calibration scores. After a search, the event “this case belongs to the segment” depends on the scores themselves, and the scores inside are no longer exchangeable with a new one.",
        "A segment picked for small scores has a threshold that is too small for new cases: it undercovers. In a simulation with pure noise, 500 calibration cases and 200 random candidate segments of about 50 cases, the segment with the smallest threshold had a true coverage of about $77\\%$ on average instead of $90\\%$.",
        "With fixed segments, coverage is at least $90\\%$ in each segment <em>on average over calibration sets</em>. The realised coverage of a segment with 50 cases is $\\mathrm{Beta}(46,5)$, standard deviation about $4\\%$. The worst of ten independent segments has an expected coverage of about $83\\%$.",
        "So “each client can rely on $90\\%$” is false even then. A high-probability version needs a larger index in each segment and a union bound over segments.",
        "Repair: search on one part of the data, calibrate on another. Or fix a family of overlapping groups and use a method with guarantees over the whole family, such as that of Gibbs, Cherian and Candès."
      ],
      "followUps": [
        "How large must a segment be for a promise of at least $88\\%$ with $95\\%$ confidence?",
        "How would you show a regulator that the segments were not chosen on the calibration data?"
      ],
      "source": {
        "label": "Angelopoulos, Barber & Bates, §4.4–4.6",
        "url": "https://arxiv.org/abs/2411.11824",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-conf-q4",
      "type": "predict",
      "difficulty": 3,
      "prompt": "<p>Take minimum-norm least squares with more features than observations, $d\\gt n+1$, in general position. Before calculating, predict the behaviour of the following $80\\%$ intervals. Then prove your answer.</p><ol><li>Full conformal with absolute residuals.</li><li>Full conformal with ridge regression, as the penalty $\\lambda$ tends to $0$ from above.</li><li>Split conformal and the jackknife+.</li></ol><p>Explain why the answers to 1 and 2 differ although the fitted functions converge to each other.</p>",
      "whyItMatters": "Interpolating models are now ordinary. The example shows that a conformal set depends only on the ranking of the scores, and rankings can jump where the fit is continuous.",
      "hints": [
        "What are the training residuals of an interpolating fit, for every candidate y?",
        "For ridge with $K=XX^\\top$ the residual vector is $\\lambda(K+\\lambda I)^{-1}Y$, up to the convention for $\\lambda$.",
        "Multiplying all scores by a positive constant does not change the set."
      ],
      "keyPoints": [
        "The fit interpolates the $n+1$ points for every candidate $y$. All residuals are $0$, all scores tie, and every $y$ is accepted. The set is the whole line: valid, with coverage $1$, and useless.",
        "For ridge the residual vector is $\\lambda(K+\\lambda I)^{-1}Y$, where $K$ is the $(n+1)\\times(n+1)$ Gram matrix of all points. The factor $\\lambda$ is common to all scores and cancels in the ranking. As $\\lambda\\to0$ the set tends to the one with scores $|(K^{-1}Y)_i|$.",
        "This limit has distinct scores and exact coverage $k/(n+1)$. It is bounded whenever the last diagonal entry of $K^{-1}$ exceeds in absolute value enough of the other entries of its last column. In our simulation ($n=40$, $d=80$, 4,000 runs) this always held and coverage was $81\\%$, with theory $33/41=80.5\\%$.",
        "Split conformal uses residuals on fresh points, and the jackknife+ uses leave-one-out residuals. Neither is zero, so both give finite intervals. The leave-one-out residual is $(K^{-1}Y)_i/(K^{-1})_{ii}$ with the matrices of the $n$ training points: the same numbers, rescaled point by point.",
        "The fitted functions converge, the scores converge to zero, and the <em>ranking</em> of the scores does not converge to a tie. The map from scores to sets is discontinuous at ties."
      ],
      "followUps": [
        "What does the smoothed p-value do in case 1?",
        "Would dividing each residual by its own leverage factor change the limit in case 2?"
      ],
      "source": {
        "label": "Barber, Candès, Ramdas & Tibshirani, jackknife+, §7.1",
        "url": "https://arxiv.org/abs/1905.02928",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-conf-q5",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Is marginal coverage a property worth paying for in financial forecasting? One camp values a guarantee that needs no model. Another says that it certifies the wrong thing. Peter Cotton's 2026 note argues that pooling residuals gives away log score for ever. A pre-registered study by Robert Ryan reports bands whose coverage came out right on average over 2022–2024 ($0.745$ against $0.750$) but, in a split by year made after the fact, was $0.592$ in 2022. Take a position, using theorems and not only the examples.</p>",
      "whyItMatters": "This decides whether a desk spends its time on calibration or on a better conditional model. The honest answer depends on what the band is used for.",
      "hints": [
        "Write down exactly what is averaged in the marginal guarantee and in the online one.",
        "Can both sides be right if calibration and sharpness are different properties?",
        "Which uses of a band depend on coverage in every state, and which only on the long-run rate?"
      ],
      "keyPoints": [
        "The marginal guarantee is true and cheap. A constant-width band around any forecast has it. So it cannot rank models, and a report that shows only average coverage contains almost no information about quality.",
        "The impossibility theorem says that conditional coverage must come from assumptions. A better volatility model is such an assumption, and conformal calibration does not replace it.",
        "Pooling residuals discards what $x$ says about the spread. Under a log score this costs information permanently. The score can be made adaptive, by scaling or by quantile regression, and calibration is then applied on top. The criticism hits the choice of the score more than the conformal step.",
        "Position sizing uses the width as a state variable, so failures concentrated in one year matter even if the average is right. A capital buffer that is reviewed over many years uses the long-run rate.",
        "A defensible position separates the two jobs: the model is judged by a proper score and by coverage per regime, and conformal calibration corrects the level. It also says what evidence would change it."
      ],
      "followUps": [
        "Which acceptance test would you register before a live trial of a band-based sizing rule?",
        "Does online recalibration improve or worsen the log score of a well-specified model?"
      ],
      "source": {
        "label": "Cotton (2026) — Marginally Useful: An Information-Gap Identity in Conformal Prediction",
        "url": "https://arxiv.org/abs/2608.07479",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "For: a guarantee without a model is rare. It catches overfitted and misspecified bands, fixes the level at almost no cost and gives an auditable number. Local failures are a reason for better scores, not against calibration.",
          "refs": [
            {
              "label": "Angelopoulos & Bates — A Gentle Introduction to Conformal Prediction",
              "url": "https://arxiv.org/abs/2107.07511"
            },
            {
              "label": "Schmitt (2026) — Taming Tail Risk in Financial Markets",
              "url": "https://arxiv.org/abs/2602.03903"
            }
          ]
        },
        {
          "position": "Against: the number that is guaranteed is an average that hides the bad year. It can be reached by uninformative bands, it invites complacency, and with drifting data even the average has no proof. Effort belongs in the conditional model and in proper scoring rules.",
          "refs": [
            {
              "label": "Cotton (2026) — Marginally Useful",
              "url": "https://arxiv.org/abs/2608.07479"
            },
            {
              "label": "Ryan (2026) — Conformal Kelly",
              "url": "https://arxiv.org/abs/2608.01494"
            }
          ]
        }
      ]
    },
    {
      "id": "hds-conf-q6",
      "type": "design",
      "difficulty": 2,
      "prompt": "<p>Every night a model receives $m=3{,}000$ input records, one per stock. Design a monitor that lists records which do not look like the past, with a stated false discovery rate of $10\\%$. Your design must fix the score, the reference set and its size, the multiple-testing step, the treatment of common shocks, and the reaction on a night when 400 records are flagged.</p>",
      "whyItMatters": "Input checks fail silently. A design that names its assumptions tells you which alarms to believe.",
      "hints": [
        "The smallest conformal p-value is 1/(n+1). What does this imply for the size of the reference set?",
        "Which independence does the PRDS theorem need?",
        "A large list has two explanations: many bad records, or one bad assumption."
      ],
      "keyPoints": [
        "Score: a number trained on separate data, for example the size of the residual of a record after removing market and sector moves, scaled by its usual spread. Raw values mix common shocks with errors.",
        "Size: one lonely bad record can be flagged only if $n+1\\ge m/q=30{,}000$. If about ten bad records are typical, about $3{,}000$ are enough. Take the reference from many dates, so that it has an upper tail that represents ordinary nights.",
        "Procedure: conformal p-values and BH at $10\\%$. The guarantee needs reference and new records to be independent, with clean new records distributed like the reference. Independence across stocks on the same night fails, and removing factors only reduces the problem.",
        "The guarantee is an average over reference sets. A fixed reference is reused each night, so its luck is shared by all nights. Refresh it, or use calibration-conditional p-values.",
        "On a night with 400 flags, first test the assumption: are the flags concentrated in one sector or in one field, is the median score shifted? If so, treat it as one event, stop the per-record list, and look at the source."
      ],
      "followUps": [
        "Which part of the guarantee survives if clean records differ in law between small and large companies?",
        "How would you use labels from the humans who check the flags?"
      ],
      "source": {
        "label": "Bates, Candès, Lei, Romano & Sesia — Testing for Outliers with Conformal p-values",
        "url": "https://arxiv.org/abs/2104.08279",
        "relation": "original"
      }
    },
    {
      "id": "hds-conf-q7",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>The online rule $q_{t+1}=q_t+\\eta(\\mathrm{err}_t-\\alpha)$ appears in three literatures.</p><ol><li>Show that it is a subgradient step on a pinball loss. Which one?</li><li>Read it as a controller: which signal is fed back, and what kind of control is it?</li><li>Online gradient descent has a regret bound, and quantile tracking has a coverage bound. Show by two examples that small regret and correct long-run coverage do not imply each other.</li><li>What does each view suggest as an improvement?</li></ol>",
      "whyItMatters": "It is one line of code that sits under online calibration, inventory control and learning-rate schedules. Knowing which guarantee comes from which view prevents wrong claims.",
      "hints": [
        "Differentiate the pinball loss at level $1-\\alpha$ with respect to the threshold.",
        "Sum the update over time. What does the threshold remember?",
        "For the third part, try a constant sequence of scores, and a rule that alternates between extremes."
      ],
      "keyPoints": [
        "For $\\ell_t(q)=\\rho_{1-\\alpha}(S_t-q)$ the subgradient in $q$ is $1\\{S_t\\le q\\}-(1-\\alpha)=\\alpha-\\mathrm{err}_t$, with the convention $\\mathrm{err}_t=1\\{S_t\\gt q\\}$. The rule is a step of size $\\eta$ against it.",
        "$q_{t+1}=q_1+\\eta\\sum_{s\\le t}(\\mathrm{err}_s-\\alpha)$. The control input is the accumulated error: integral control. This is why the long-run error must vanish if the input stays bounded, for any disturbance.",
        "Coverage without small regret: predict the whole line on nine days of ten and the empty set on the tenth, or with bounded scores the thresholds $B$ and a value below $0$. The miss rate is $10\\%$ and the pinball loss is large compared with the best constant.",
        "Small regret without coverage: let all scores equal $c$ and predict $q_t=c-\\varepsilon_t$ with $\\varepsilon_t\\downarrow0$ quickly. The loss tends to that of the best constant, and every day is a miss. With atoms or near-atoms, a tiny error in $q$ changes the coverage completely.",
        "The optimisation view suggests adaptive step sizes and expert aggregation. The control view suggests adding a proportional and a derivative term, or a forecast of the next score. The combination is the idea of conformal PID control."
      ],
      "followUps": [
        "If the scores are i.i.d. with a density bounded away from zero, does small regret imply coverage?",
        "Why is a constant step size good for tracking and bad for estimation?"
      ],
      "source": {
        "label": "Angelopoulos, Candès & Tibshirani — Conformal PID Control for Time Series Prediction",
        "url": "https://arxiv.org/abs/2307.16895",
        "relation": "original"
      }
    }
  ],
  "problems": [
    {
      "id": "hds-conf-x1",
      "title": "One calibration set, many new cases",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Angelopoulos & Bates, Appendix C",
        "url": "https://arxiv.org/abs/2107.07511",
        "relation": "motivated by"
      },
      "stem": "<p>The scores $S_1,\\dots,S_n$ of the calibration cases and $T_1,T_2,\\dots$ of new cases are exchangeable and almost surely distinct. As usual $k=\\lceil(1-\\alpha)(n+1)\\rceil\\le n$ and $\\hat q=S_{(k)}$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "For $\\alpha=0.05$ compute $k$ and the exact marginal coverage for $n=37,38,39,40$. Why does coverage not improve steadily with $n$?",
          "hints": [
            "Coverage is $k/(n+1)$."
          ],
          "solution": "<p>$0.95(n+1)$ is $36.1,\\ 37.05,\\ 38,\\ 38.95$. So $k=37,38,38,39$ and the coverage is $37/38=0.974$, $38/39=0.974$, $38/40=0.950$, $39/41=0.951$. Coverage lies on the grid of multiples of $\\frac1{n+1}$, and $k$ rounds up. The excess over $0.95$ depends on how close $0.95(n+1)$ is to the next integer, and it is always below $\\frac1{n+1}$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Four values of k and of the coverage"
            },
            {
              "pts": 1,
              "item": "Rounding up on a grid of width 1/(n+1)"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Show that two new cases are both covered with probability $\\frac{k(k+1)}{(n+1)(n+2)}$.",
          "hints": [
            "Rank all $n+2$ values.",
            "Both are covered exactly when at least $k$ … of the pooled values? Look at which places in the pooled ranking the two new cases may take."
          ],
          "solution": "<p>Sort all $n+2$ values. By exchangeability the unordered pair of places taken by $T_1,T_2$ is uniform among the $\\binom{n+2}2$ pairs. Both are covered when both lie below $S_{(k)}$. Then $S_{(k)}$ has $k-1$ calibration scores and two new ones below it, so it is at place $k+2$, and the two new cases are among the first $k+1$ places. Conversely, if both are among the first $k+1$ places, these places contain only $k-1$ calibration scores, so $S_{(k)}$ is above both. The number of favourable pairs is $\\binom{k+1}2$, and the ratio is $\\frac{(k+1)k}{(n+2)(n+1)}$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Uniform pair of places"
            },
            {
              "pts": 2,
              "item": "Equivalence with the first k+1 places, both directions"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Deduce that the coverage indicators of two new cases have correlation exactly $\\frac1{n+2}$. Use it to find the limit of the variance of the covered share as the number of new cases grows, and compare it with the Beta law.",
          "hints": [
            "Write $p=k/(n+1)$ and factor the covariance.",
            "For exchangeable indicators, the variance of the mean tends to the covariance."
          ],
          "solution": "<p>With $p=\\frac k{n+1}$ the covariance is $p\\left(\\frac{k+1}{n+2}-\\frac k{n+1}\\right)=p\\,\\frac{n+1-k}{(n+1)(n+2)}=\\frac{p(1-p)}{n+2}$. Dividing by the variance $p(1-p)$ gives $\\frac1{n+2}$. For $m$ new cases the variance of the mean is $\\frac{p(1-p)}m+\\frac{m-1}m\\cdot\\frac{p(1-p)}{n+2}\\to\\frac{p(1-p)}{n+2}$. For i.i.d. scores the covered share tends to the coverage given the calibration set, and this is the variance of $\\mathrm{Beta}(k,n+1-k)$. A correlation of $1/(n+2)$ looks harmless, but averaging over new cases does not remove it.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Covariance and correlation"
            },
            {
              "pts": 1,
              "item": "Limit of the variance"
            },
            {
              "pts": 1,
              "item": "Identification with the Beta variance"
            }
          ]
        }
      ],
      "takeaway": "The misses share one threshold. More test cases measure that threshold better, and only more calibration cases make it better."
    },
    {
      "id": "hds-conf-x2",
      "title": "Buying confidence with the largest score",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Angelopoulos, Barber & Bates, §4.1",
        "url": "https://arxiv.org/abs/2411.11824",
        "relation": "motivated by"
      },
      "stem": "<p>The scores are i.i.d. with a continuous law. You want the statement “with probability at least $1-\\delta$ over the calibration set, the coverage of my set is at least $1-\\alpha$”.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Use $\\hat q=S_{(n)}$, the largest calibration score. Show that the statement holds if and only if $(1-\\alpha)^n\\le\\delta$. Find the smallest $n$ for $\\alpha=\\delta=0.1$ and for $\\alpha=\\delta=0.05$.",
          "hints": [
            "What is the chance that all uniforms are below $1-\\alpha$?"
          ],
          "solution": "<p>The coverage is $F(S_{(n)})=\\max_iU_i$ with uniform $U_i$. It is below $1-\\alpha$ exactly when all $U_i$ are, which has probability $(1-\\alpha)^n$. So $n\\ge\\log\\delta/\\log(1-\\alpha)$. For $0.1$: $n\\ge21.85$, so $22$. For $0.05$: $n\\ge58.4$, so $59$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Coverage as a maximum of uniforms"
            },
            {
              "pts": 1,
              "item": "n = 22 and n = 59"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Marginal coverage of $90\\%$ is available from $n=9$ with the same rule. How often is the coverage below $90\\%$ for $n=9$? Reconcile the two facts.",
          "hints": [
            "Use part a with $n=9$."
          ],
          "solution": "<p>$0.9^9=0.387$. In almost four cases out of ten the coverage given the calibration set is below $90\\%$. The mean of $\\mathrm{Beta}(9,1)$ is $0.9$, but its law is skewed: values close to $1$ balance a long tail below. The marginal theorem speaks about the mean, and the new statement about a quantile of the same law.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "0.387"
            },
            {
              "pts": 2,
              "item": "Mean against quantile of the Beta law, with the skewness"
            }
          ]
        },
        {
          "label": "c",
          "points": 5,
          "prompt": "For an outcome with a continuous law and no model, someone proposes the band $[Y_{(1)},Y_{(n)}]$ from the smallest to the largest observation. Show that its coverage given the data falls below $1-\\alpha$ with probability $n(1-\\alpha)^{n-1}-(n-1)(1-\\alpha)^n$. Check that $n=38$ is the smallest $n$ for $\\alpha=\\delta=0.1$.",
          "hints": [
            "The coverage is the range of $n$ uniforms.",
            "Given the smallest value $u$, all others must lie in $(u,u+1-\\alpha)$. Treat $u\\gt\\alpha$ separately."
          ],
          "solution": "<p>The coverage is $W=U_{(n)}-U_{(1)}$. Condition on which of the $n$ points is the smallest and on its value $u$. With $a=1-\\alpha$, for $u\\le1-a$ the other $n-1$ points must lie in $(u,u+a)$, with probability $a^{n-1}$. For $u\\gt1-a$ they must lie in $(u,1)$, with probability $(1-u)^{n-1}$. Hence</p>$$\\Pr(W\\le a)=n\\Big[(1-a)a^{n-1}+\\int_{1-a}^1(1-u)^{n-1}du\\Big]=n(1-a)a^{n-1}+a^n=na^{n-1}-(n-1)a^n.$$<p>For $a=0.9$ this is $0.1036$ at $n=37$ and $0.0953$ at $n=38$. It decreases in $n$, because more points only widen the range.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Coverage as the range of uniforms"
            },
            {
              "pts": 3,
              "item": "Integral with the two cases"
            },
            {
              "pts": 1,
              "item": "Numerical check at 37 and 38, with monotonicity"
            }
          ]
        }
      ],
      "takeaway": "A promise with a confidence level costs about two to four times as much data at this scale as a promise on average. The number needed follows from the Beta law alone."
    },
    {
      "id": "hds-conf-x3",
      "title": "Impossibility with a finite number of cells",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "Angelopoulos, Barber & Bates, §4.3",
        "url": "https://arxiv.org/abs/2411.11824",
        "relation": "motivated by"
      },
      "stem": "<p>The impossibility theorem of the lesson assumes that $X$ has no atoms. Real features are discrete: ticker, sector, date. Let $\\Pr(X=x)=p\\gt0$ under $P$, and let $C$ be a set-valued rule built from $n$ i.i.d. observations with $\\Pr(Y\\in C(X)\\mid X)\\ge1-\\alpha$ almost surely for every distribution.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that for every $y$, $\\Pr_{P^n}(y\\in C(x))\\ge(1-p)^n-\\alpha$.",
          "hints": [
            "Change the conditional law of $Y$ at $X=x$ only.",
            "When do samples from the old and the new distribution coincide?"
          ],
          "solution": "<p>Let $P'$ have the same law of $X$ and the same law of $Y$ given $X$ outside $x$, but $Y=y$ for certain given $X=x$. Under $P'$ the assumption at the atom $x$ gives $\\Pr_{P'^n}(y\\in C(x))\\ge1-\\alpha$. Couple the two samples: draw the same $X_i$, and the same $Y_i$ whenever $X_i\\ne x$. The samples coincide if no $X_i$ equals $x$, which has probability $(1-p)^n$. So the two probabilities differ by at most $1-(1-p)^n$, and $\\Pr_{P^n}(y\\in C(x))\\ge1-\\alpha-1+(1-p)^n$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Modified distribution and coverage under it"
            },
            {
              "pts": 2,
              "item": "Coupling and the bound"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Let $Y$ be real. Conclude that $C(x)$ has infinite length with probability at least $(1-p)^n-\\alpha$.",
          "hints": [
            "Integrate part a over $y\\in[0,M]$."
          ],
          "solution": "<p>Write $a=(1-p)^n-\\alpha$ and assume $a\\gt0$. Part a gives $E\\,\\mathrm{Leb}([0,M]\\setminus C(x))\\le(1-a)M$. If $\\mathrm{Leb}(C(x))\\le B$, the uncovered part is at least $M-B$. So $\\Pr(\\mathrm{Leb}(C(x))\\le B)\\le\\frac{(1-a)M}{M-B}$, and $M\\to\\infty$ gives at most $1-a$. Let $B\\to\\infty$: the length is finite with probability at most $1-a$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Integrated bound and Markov-type step"
            },
            {
              "pts": 1,
              "item": "Order of the limits"
            }
          ]
        },
        {
          "label": "c",
          "points": 6,
          "prompt": "Evaluate the bound for $n=1000$, $\\alpha=0.1$ and $p=1/5000$, $1/500$, $1/50$. For the last two compare with the rule that calibrates separately in each cell, which returns an infinite set when the cell has fewer than $9$ points. (You may use: a binomial variable with $n=1000$ is at most $8$ with probability $0.9998$ for $p=1/500$ and $0.002$ for $p=1/50$.) What does the gap at $p=1/500$ mean?",
          "hints": [
            "$(1-p)^n\\approx e^{-np}$."
          ],
          "solution": "<p>The bound is $0.819-0.1=0.72$, then $0.135-0.1=0.035$, and for $p=1/50$ it is negative and says nothing. The cell-by-cell rule is infinite with probability $0.9998$ at $p=1/500$ and $0.002$ at $p=1/50$. At $p=1/500$ a cell has about two observations. The bound does not prove that infinite sets are needed there almost always. It only uses samples in which the cell is empty. One or two observations also say little at the $90\\%$ level, and a finer argument would be needed to show it, or a cleverer rule to exploit them. Both statements agree on the message: what counts is $np$, the number of cases in the cell, and not $n$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Three values of the bound"
            },
            {
              "pts": 2,
              "item": "Comparison with the cell-by-cell rule"
            },
            {
              "pts": 2,
              "item": "Interpretation: lower bound not tight, np is the relevant size"
            }
          ]
        }
      ],
      "takeaway": "Conditional coverage is a matter of how many cases you have at the point where you want it. Continuity is the limit in which this number is zero."
    },
    {
      "id": "hds-conf-x4",
      "title": "What is the minimal pinball loss?",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Koenker & Hallock (2001)",
        "url": "http://www.econ.uiuc.edu/~roger/research/rq/QRJEP.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Let $Y$ have a continuous law with a finite mean, and let $q$ be its $\\tau$-quantile. The pinball loss is $\\rho_\\tau(u)=u(\\tau-1\\{u\\lt0\\})$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Show that $E\\,\\rho_\\tau(Y-q)=\\tau\\big(E\\,Y-E[Y\\mid Y\\le q]\\big)$. What does this say about the lower-tail expected shortfall?",
          "hints": [
            "Write $\\rho_\\tau(u)=\\tau u-u1\\{u\\lt0\\}$."
          ],
          "solution": "<p>$E\\rho_\\tau(Y-q)=\\tau(EY-q)-E[(Y-q)1\\{Y\\lt q\\}]=\\tau EY-\\tau q-E[Y1\\{Y\\lt q\\}]+q\\Pr(Y\\lt q)$. By continuity $\\Pr(Y\\lt q)=\\tau$, so the $q$ terms cancel, and $E[Y1\\{Y\\le q\\}]=\\tau E[Y\\mid Y\\le q]$. The minimal loss is $\\tau$ times the distance between the mean and the average of the worst $\\tau$ outcomes. Minimising the pinball loss gives the quantile as the minimiser and, through the minimum, the expected shortfall.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Derivation with the cancellation"
            },
            {
              "pts": 1,
              "item": "Link to expected shortfall"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Evaluate for $Y\\sim N(0,\\sigma^2)$ and $\\tau=0.05$.",
          "hints": [
            "$\\int_{-\\infty}^zt\\varphi(t)dt=-\\varphi(z)$."
          ],
          "solution": "<p>$E[Y1\\{Y\\le q\\}]=-\\sigma\\varphi(z_\\tau)$, so the minimal loss is $\\sigma\\varphi(z_\\tau)=\\sigma\\varphi(1.645)=0.103\\,\\sigma$. The expected shortfall is $-0.1031\\sigma/0.05=-2.06\\,\\sigma$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "σφ(z) = 0.103σ"
            },
            {
              "pts": 1,
              "item": "Shortfall −2.06σ"
            }
          ]
        },
        {
          "label": "c",
          "points": 5,
          "prompt": "A model reports the quantile $-1.5\\sigma$ instead of $-1.645\\sigma$. Find its true miss rate and, by the integral formula of the lesson, its excess loss relative to the minimum. Is the average pinball loss a sensitive test of coverage?",
          "hints": [
            "The excess is $\\int(F(t)-\\tau)dt$ between the two values. A quadratic approximation uses the density at the quantile."
          ],
          "solution": "<p>The miss rate is $\\Phi(-1.5)=6.7\\%$ instead of $5\\%$. The excess loss is $\\sigma\\int_{-1.645}^{-1.5}(\\Phi(t)-0.05)\\,dt\\approx\\sigma\\varphi(1.645)\\frac{0.145^2}2=0.0011\\,\\sigma$ (numerically $0.0012\\,\\sigma$). Relative to $0.103\\,\\sigma$ this is about $1\\%$. A third more misses than promised changes the loss by about one per cent: near the minimum the loss is quadratic in the error of the quantile. So the loss is good for fitting and for comparing models that differ in sharpness, and coverage has to be checked separately.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Miss rate 6.7%"
            },
            {
              "pts": 2,
              "item": "Excess about 0.0012σ, or 1% of the minimum"
            },
            {
              "pts": 2,
              "item": "Quadratic behaviour and the conclusion about testing"
            }
          ]
        }
      ],
      "takeaway": "The minimiser is the quantile, the minimum is the shortfall, and the curvature is the density. A flat loss near the optimum hides coverage errors."
    },
    {
      "id": "hds-conf-x5",
      "title": "When the factor two disappears",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "Barber, Candès, Ramdas & Tibshirani, jackknife+",
        "url": "https://arxiv.org/abs/1905.02928",
        "relation": "motivated by"
      },
      "stem": "<p>There are no features. The model is the sample mean, so $\\hat f_{-i}=\\mu_i:=\\frac1{n-1}\\sum_{j\\ne i}Y_j$ and $R_i=|Y_i-\\mu_i|$. Let $n\\ge2$ and $k=\\lceil(1-\\alpha)(n+1)\\rceil\\le n$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "For the data $0,1,2,5$ and $\\alpha=0.2$ compute the jackknife interval and the jackknife+ interval. Compare them with the full conformal interval $[-3,\\frac{16}3]$ of the lesson.",
          "hints": [
            "The leave-one-out means are $8/3,7/3,2,1$."
          ],
          "solution": "<p>$R=(\\frac83,\\frac43,0,4)$ and $k=4$. The jackknife is $2\\pm4=[-2,6]$. The numbers $\\mu_i+R_i$ are $\\frac{16}3,\\frac{11}3,2,5$, with maximum $\\frac{16}3$. The numbers $\\mu_i-R_i$ are $0,1,2,-3$, with minimum $-3$. So the jackknife+ interval is $[-3,\\frac{16}3]$, the same as full conformal.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Leave-one-out means and residuals"
            },
            {
              "pts": 2,
              "item": "Both intervals"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Let $y$ be a candidate value and $m$ the mean of all $n+1$ values $Y_1,\\dots,Y_n,y$. Show that $|y-m|\\gt|Y_i-m|$ if and only if $|y-\\mu_i|\\gt R_i$.",
          "hints": [
            "Set $a=y-\\mu_i$ and $b=Y_i-\\mu_i$ and express $m$ through them.",
            "Compare squares."
          ],
          "solution": "<p>Since $(n+1)m=(n-1)\\mu_i+Y_i+y$, we have $m=\\mu_i+\\frac{a+b}{n+1}$. Then</p>$$(y-m)^2-(Y_i-m)^2=(a-b)\\Big(a+b-\\frac{2(a+b)}{n+1}\\Big)=\\frac{n-1}{n+1}\\,(a^2-b^2).$$<p>For $n\\ge2$ the factor is positive, so the signs agree, and $|b|=R_i$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Mean expressed through a and b"
            },
            {
              "pts": 3,
              "item": "Difference of squares and sign"
            }
          ]
        },
        {
          "label": "c",
          "points": 5,
          "prompt": "Conclude that the jackknife+ interval contains the full conformal set, and that its coverage for exchangeable data is at least $1-\\alpha$, not only $1-2\\alpha$. Which step of the general proof loses the factor two, and why is nothing lost here?",
          "hints": [
            "If $y$ is outside the jackknife+ interval, how many $i$ satisfy $|y-\\mu_i|\\gt R_i$?"
          ],
          "solution": "<p>If $y$ is above the upper end, then $y\\gt\\mu_i+R_i$ for at least $k$ indices, and if it is below the lower end, $y\\lt\\mu_i-R_i$ for at least $k$ indices. In both cases $|y-\\mu_i|\\gt R_i$ for at least $k$ indices. By part b the residual $|y-m|$ exceeds at least $k$ of the $|Y_i-m|$, so $y$ is not in the full conformal set. Hence $C_{\\text{full}}\\subseteq C^{J+}$, and the coverage is at least $\\frac k{n+1}\\ge1-\\alpha$.</p><p>In the general proof the counting of strange players allows cyclic results, since each game is judged by its own model. For the mean, part b shows that every game has the same result as a comparison of the residuals around the common mean $m$. The results come from one ranking, and only $\\alpha(n+1)$ players can be near the top of a ranking.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "A miss implies k beaten residuals"
            },
            {
              "pts": 1,
              "item": "Inclusion and coverage"
            },
            {
              "pts": 2,
              "item": "Transitivity removes the factor two"
            }
          ]
        }
      ],
      "takeaway": "The factor two pays for cycles. When all games follow one ranking, the leave-one-out method inherits the full conformal guarantee."
    },
    {
      "id": "hds-conf-x6",
      "title": "How long can ACI fail?",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "Gibbs & Candès (2021), §2 and §4.1",
        "url": "https://arxiv.org/abs/2106.00170",
        "relation": "adapted from"
      },
      "stem": "<p>ACI updates $\\alpha_{t+1}=\\alpha_t+\\gamma(\\alpha-\\mathrm{err}_t)$, with an infinite set when $\\alpha_t\\le0$ and an empty set when $\\alpha_t\\ge1$. Let $\\alpha=0.1$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Show that over <em>any</em> window of $W$ consecutive steps the miss rate differs from $\\alpha$ by at most $\\frac{1+2\\gamma}{\\gamma W}$. How long must a window be for the bound to be $5\\%$ if $\\gamma=0.005$, and if $\\gamma=0.05$?",
          "hints": [
            "Both ends of the window have $\\alpha_t\\in[-\\gamma,1+\\gamma]$."
          ],
          "solution": "<p>Summing the updates from $s+1$ to $s+W$ gives $\\gamma\\sum(\\alpha-\\mathrm{err}_t)=\\alpha_{s+W+1}-\\alpha_{s+1}$. Both levels lie in $[-\\gamma,1+\\gamma]$, so the difference is at most $1+2\\gamma$ in absolute value. Divide by $\\gamma W$. For $5\\%$: $W\\ge\\frac{1.01}{0.005\\cdot0.05}=4{,}040$ days, about sixteen years, and $W\\ge\\frac{1.1}{0.05\\cdot0.05}=440$ days.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Telescoping over a window"
            },
            {
              "pts": 1,
              "item": "4,040 and 440 days"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "The level stands at $\\alpha_t=0.1$ when a crisis starts, and every finite band is missed. After how many misses is the band infinite, for each $\\gamma$? How many hits in a row bring the level from $0$ back to $0.1$?",
          "hints": [
            "A miss lowers the level by $\\gamma(1-\\alpha)$, a hit raises it by $\\gamma\\alpha$."
          ],
          "solution": "<p>Each miss costs $0.9\\gamma$. For $\\gamma=0.005$ this is $0.0045$, and $\\frac{0.1}{0.0045}=22.2$: after $23$ misses in a row the level is at or below $0$. For $\\gamma=0.05$ it takes $3$. A hit gains $0.1\\gamma$, so the way back takes $\\frac{0.1}{0.1\\gamma}$ hits: $200$ days for $\\gamma=0.005$ and $20$ for $\\gamma=0.05$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "23 and 3 misses"
            },
            {
              "pts": 1,
              "item": "200 and 20 hits"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "A report shows an average miss rate of $10\\%$ over many years. Stressed days are a share $\\pi=10\\%$ of all days, and calm days have a miss rate of $5\\%$. What is the miss rate in stress? What is the largest value that is compatible with the average alone? Formulate the sentence that belongs in the report.",
          "hints": [
            "Split the average by regime."
          ],
          "solution": "<p>$0.9\\cdot0.05+0.1\\,x=0.10$ gives $x=55\\%$. In general $x\\le\\min\\{1,\\alpha/\\pi\\}$, here $1$: every stressed day may be a miss while the average is perfect, if calm days have none. A fair sentence: “The band missed about $10\\%$ of days over the whole period. The method controls this average only. In stressed periods it missed $55\\%$, and on a share … of days the band was infinite.” The infinite share must be reported, since such days count as hits.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "55%"
            },
            {
              "pts": 1,
              "item": "Bound min(1, α/π) = 1"
            },
            {
              "pts": 2,
              "item": "A sentence with average, stress rate and infinite bands"
            }
          ]
        }
      ],
      "takeaway": "The step size sets a clock. A slow ACI needs weeks to notice a crisis and most of a year to forget it, and the long-run theorem is silent about both."
    },
    {
      "id": "hds-conf-x7",
      "title": "Two regimes with new frequencies",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Tibshirani, Barber, Candès & Ramdas (2019), §2",
        "url": "https://arxiv.org/abs/1904.06019",
        "relation": "motivated by"
      },
      "stem": "<p>The feature is a regime known at forecast time. Calibration cases are calm with probability $0.8$ and stressed with $0.2$. The new case is calm or stressed with probability $\\frac12$ each. In either regime the forecast is $0$ and the outcome is normal with standard deviation $1$ (calm) or $3$ (stressed). The score is $|y|$ and $\\alpha=0.1$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Give the likelihood ratio $w$ in both regimes and the effective sample size as a share of $n$ for large $n$.",
          "hints": [
            "$n_{\\text{eff}}/n\\to(E\\,w)^2/E\\,w^2$."
          ],
          "solution": "<p>$w(\\text{calm})=\\frac{0.5}{0.8}=0.625$ and $w(\\text{stressed})=\\frac{0.5}{0.2}=2.5$. Then $E\\,w=1$ and $E\\,w^2=0.8\\cdot0.3906+0.2\\cdot6.25=1.5625$, so $n_{\\text{eff}}/n\\to0.64$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Both weights"
            },
            {
              "pts": 2,
              "item": "0.64"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "For very large $n$ the unweighted threshold is $2.37$ and the weighted one $3.85$. Write down the equations that they solve. Compute the coverage of both for the new case, in total and by regime. Has weighting produced conditional coverage?",
          "hints": [
            "Use $\\Pr(|Y|\\le q)=2\\Phi(q/\\sigma)-1$.",
            "$\\Phi(2.37)=0.9911$, $\\Phi(0.79)=0.7854$, $\\Phi(1.28)=0.900$."
          ],
          "solution": "<p>With $G_\\sigma(q)=2\\Phi(q/\\sigma)-1$ the unweighted threshold solves $0.8G_1+0.2G_3=0.9$ and the weighted one $0.5G_1+0.5G_3=0.9$. At $2.37$: $G_1=0.982$, $G_3=0.571$, so the new case is covered with probability $0.777$. At $3.85$: $G_1=0.9999$, $G_3=0.800$, in total $0.900$. Weighting repaired the average under the new frequencies. Within regimes the coverage is $100\\%$ and $80\\%$: it is still marginal. A threshold per regime would give $90\\%$ in each and would need no knowledge of the new frequencies.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Two equations"
            },
            {
              "pts": 2,
              "item": "Coverages 0.777 and 0.900"
            },
            {
              "pts": 2,
              "item": "Marginal, not conditional; per-regime rule needs no weights"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "The analyst guesses that $35\\%$ of the new cases are stressed and gets the threshold $3.22$. What is the true coverage? And how large must a calibration set be, roughly, before a stressed new case gets a finite set with the correct weights?",
          "hints": [
            "$\\Phi(3.22)=0.9994$, $\\Phi(1.073)=0.858$.",
            "The set is infinite if $p_{n+1}(x)\\gt\\alpha$."
          ],
          "solution": "<p>$G_1(3.22)=0.999$ and $G_3(3.22)=2\\cdot0.858-1=0.717$, so the coverage is $\\frac12(0.999+0.717)=0.858$. The error in the weights turns directly into lost coverage. For a stressed new case $p_{n+1}=\\frac{2.5}{\\sum_iw(X_i)+2.5}$, which is at most $0.1$ when $\\sum_iw(X_i)\\ge22.5$. As $E\\,w=1$, this needs about $23$ calibration points, against $9$ without weights.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Coverage 0.858"
            },
            {
              "pts": 2,
              "item": "Condition on the total weight, n about 23"
            }
          ]
        }
      ],
      "takeaway": "Weights move the average to the population you care about. They do not make the threshold depend on risk. For that you need groups or a better score."
    }
  ]
});
