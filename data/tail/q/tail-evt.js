LAB.extend("tail-evt", {
  "questions": [
    {
      "id": "tail-evt-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>The lognormal law has all moments, yet its log-log plot looks straight over wide ranges. Let $\\log X\\sim N(0,\\sigma^2)$ and let $u$ have tail probability $p$.</p><ol><li>Show that the expected Hill estimate at threshold $u$, $\\mathbb E(\\log X-\\log u\\mid X\\gt u)$, equals $\\sigma\\big(\\frac{\\varphi(z)}{p}-z\\big)$ with $z=\\log u/\\sigma$ and $\\varphi$ the normal density.</li><li>Use the expansion $\\bar\\Phi(z)=\\frac{\\varphi(z)}z(1-z^{-2}+3z^{-4}-\\dots)$ to find how the implied index grows with $z$, and hence with $n$ when $p=k/n$ and $k$ is fixed.</li><li>For $\\sigma=1$, how much does the implied index change from $p=1\\%$ to $p=0.1\\%$? How many observations would you need to see that change at two standard errors?</li><li>What does this say about the sentence “the data have a tail index of 3”?</li></ol>",
      "whyItMatters": "Volatility is often modelled as lognormal. You should know what a power-law estimator returns when there is no power law.",
      "hints": [
        "Write $\\log X=\\sigma Z$ and use $\\mathbb E(Z\\mid Z\\gt z)=\\varphi(z)/\\bar\\Phi(z)$.",
        "The first two terms cancel: $\\varphi/\\bar\\Phi-z\\approx1/z$. Keep the next order to see how good this is.",
        "For part 3 the standard error of an index estimate is about $\\alpha/\\sqrt k$ with $k=pn$. Compare the errors at the two levels: which one decides?"
      ],
      "keyPoints": [
        "$\\mathbb E(\\sigma Z-\\sigma z\\mid Z\\gt z)=\\sigma(\\varphi(z)/p-z)$, by $\\int_z^\\infty t\\varphi(t)dt=\\varphi(z)$.",
        "$\\varphi/\\bar\\Phi=z+1/z+O(z^{-3})$, so the implied index is about $z/\\sigma$ and grows like $\\sqrt{2\\log(n/k)}/\\sigma$: without limit, but very slowly. Ten times more data adds a fraction of a unit.",
        "$\\sigma=1$: $2.95$ at 1% and $3.61$ at 0.1%, a difference of $0.66$. At the 0.1% level the standard error is about $3.6/\\sqrt{0.001n}$. The error at the 1% level is nearly four times smaller and the two estimates share their largest observations, so it can be left out. Two standard errors equal $0.66$ when $0.001n\\approx120$, that is $n\\approx120{,}000$ independent days: close to five centuries, and more with clustering.",
        "The sentence should read: at this level, the slope is near 3. A power law, a lognormal and a $t$ law with other parameters are all compatible with it."
      ],
      "followUps": [
        "Redo part 3 for $\\sigma=0.5$. Is it easier or harder to recognise?",
        "Which statistic other than the slope could separate the two laws, for example the change of the generalized Pareto shape with the threshold?"
      ],
      "source": {
        "label": "Motivated by Clauset, Shalizi & Newman §5, on alternatives to the power law",
        "url": "https://arxiv.org/abs/0706.1062",
        "relation": "motivated by"
      }
    },
    {
      "id": "tail-evt-q2",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A risk note says: “We calibrated a Student law to each stock by matching the sample kurtosis over ten years, $\\hat\\nu=4+6/(\\hat K-3)$. All stocks have $\\hat\\nu\\gt4$. So fourth moments exist and our variance estimates have finite standard errors.”</p><ol><li>Find the circular step.</li><li>Suppose the truth is $\\nu=3$ for every stock. Describe the values of $\\hat K$ and $\\hat\\nu$ that the team will see, and how they change with the length of the sample.</li><li>The team then sorts stocks by $\\hat\\nu$. What does the sort measure?</li><li>Propose a replacement that uses the same data.</li></ol>",
      "whyItMatters": "Method-of-moments fits hide their existence assumption. The output looks like evidence for it.",
      "hints": [
        "Which values can $4+6/(\\hat K-3)$ take when $\\hat K\\gt3$?",
        "Under $\\nu=3$ the fourth-power sum of $n$ terms grows like $n^{4/3}$. Divide by $n$.",
        "Look at which days make up $\\sum(x-\\bar x)^4$."
      ],
      "keyPoints": [
        "The formula is above 4 for every $\\hat K\\gt3$. It assumes $\\nu\\gt4$, so it cannot give evidence for it.",
        "$\\hat K$ is of order $n^{1/3}$ and random at that scale. In simulations of $26{,}360$ values the median was about $47$, which gives $\\hat\\nu\\approx4.14$; at $1{,}000$ values about $15$, giving $4.5$. Longer samples push $\\hat\\nu$ towards $4$ from above.",
        "It ranks the size of the largest one or two days relative to volatility: earnings gaps and takeover news, partly luck.",
        "Fit the tail by likelihood or by Hill with a block-bootstrap interval; report loss levels inside the sample; pool stocks. For variance errors use a method that does not need a fourth moment, or a robust variance."
      ],
      "followUps": [
        "What does the same criticism say about GARCH parameters fitted by matching kurtosis?",
        "A colleague winsorises at five standard deviations first. Which question is he then answering?"
      ],
      "source": {
        "label": "Motivated by NWZ §2.3 and exercise on moments of regularly varying laws",
        "url": "https://adamwierman.com/wp-content/uploads/2021/05/book-05-11.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "tail-evt-q3",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>One big jump says $\\Pr(X_1+X_2\\gt x)\\sim2\\bar F(x)$ for independent terms with a power tail of index $\\alpha$. Keep the marginal laws and change only the dependence.</p><ol><li>Give a coupling for which the ratio $\\Pr(X_1+X_2\\gt x)/\\bar F(x)$ tends to $2^\\alpha$, and one for which it is zero.</li><li>Construct uncorrelated $X_1,X_2$ for which the ratio is not $2$.</li><li>Let $X_i=\\beta_iY+\\varepsilon_i$ with independent $Y,\\varepsilon_1,\\varepsilon_2$, all with tails proportional to $\\bar F$ and $\\beta_i\\gt0$. Compute the constant for the sum and compare with the case of independent terms with the same marginals.</li><li>Find a dependent pair for which the ratio is still $2$.</li></ol>",
      "whyItMatters": "The theorem is quoted for portfolios. The portfolio constant depends on the joint tail, and correlation does not determine it.",
      "hints": [
        "For the extremes take $X_2=X_1$ and $X_2=-X_1$ with a symmetric law.",
        "Multiply independent signs or normals by a common positive factor with a power tail.",
        "In part 3 the sum is $(\\beta_1+\\beta_2)Y+\\varepsilon_1+\\varepsilon_2$, a weighted sum of independent variables."
      ],
      "keyPoints": [
        "$X_2=X_1$: $\\Pr(2X_1\\gt x)\\sim2^\\alpha\\bar F(x)$. $X_2=-X_1$ (symmetric law): the sum is zero.",
        "$X_i=R\\,\\epsilon_i$ with independent random signs $\\epsilon_i$ and a common $R\\ge0$ with index $\\alpha\\gt2$: covariance zero, $\\bar F(x)=\\frac12\\Pr(R\\gt x)$ and $\\Pr(X_1+X_2\\gt x)=\\frac14\\Pr(2R\\gt x)$. The ratio is $2^{\\alpha-1}$, which is $4$ for $\\alpha=3$.",
        "With unit tail constants for all three: marginal constants $\\beta_i^\\alpha+1$; sum $(\\beta_1+\\beta_2)^\\alpha+2$ against $\\beta_1^\\alpha+\\beta_2^\\alpha+2$ for independent terms. For $\\beta_i=1$, $\\alpha=3$: $10$ against $4$.",
        "Any dependence under which both are rarely large together, $\\Pr(|X_1|\\gt\\delta x,|X_2|\\gt\\delta x)=o(\\bar F(x))$ for every $\\delta\\gt0$. The proof goes through. Example: a normal copula with correlation strictly between $-1$ and $1$."
      ],
      "followUps": [
        "In part 2 the diversification factor for equal weights becomes $2^{\\alpha-1}2^{-\\alpha}=\\frac12$. Does it improve with $\\alpha$?",
        "For which $\\beta$ does the common factor account for half of the constant in part 3, with $\\alpha=3$?"
      ],
      "source": {
        "label": "Motivated by NWZ §3.1 and Lemma 2.4",
        "url": "https://adamwierman.com/wp-content/uploads/2021/05/book-05-11.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "tail-evt-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>Take the daily losses of the US market from 1926 to 2026 and divide each by a volatility forecast made the day before (exponentially weighted variance, decay $0.94$). Before computing anything, predict the direction and rough size of the change in each of these, and give the reason.</p><ol><li>The Hill estimate of the tail index at 1% of the days.</li><li>The runs estimate of the extremal index with a 21-day gap.</li><li>The ratio of the block-bootstrap standard error of $H$ to its independent-days value.</li><li>The rank of 19 October 1987 among the worst days.</li></ol><p>Then compute them, and say which of the two series you would use for tomorrow's risk and which for long-run capital.</p>",
      "whyItMatters": "Filtering separates two causes of large losses: a high volatility level and a large surprise. They have different tails and need different data.",
      "hints": [
        "A mixture of volatilities has a heavier tail than its shocks. What does the GARCH moment equation say about index of returns against index of shocks?",
        "If the forecast were perfect, what would be left of the clusters?",
        "Which market shocks came from a very calm market?"
      ],
      "keyPoints": [
        "The index rises: we found $3.0$ for raw and $3.9$ for filtered losses at 1% of the days. Shocks are still far from normal.",
        "The runs estimate rises from $0.36$ to $0.76$; the value for shuffled data is about $0.8$. Most clustering is volatility.",
        "Close to one for the filtered series (we found $0.0151$ against $0.0158$), about $1.2$ to $1.4$ for raw losses, depending on the block length.",
        "In our run it falls to third place, about $10$ forecast standard deviations. 26 September 1955 (a loss of $6.5\\%$ out of a very calm market) comes first with about $16$.",
        "Tomorrow: filtered tail times today's forecast. Long-run capital: raw losses, since the volatility path is part of the risk. A forecast error is in the filtered tail too, so part of its heaviness is model error."
      ],
      "followUps": [
        "How would the four answers change with a slower decay of $0.99$?",
        "Can the filtered index be compared with the $t$ parameter of a fitted GARCH-$t$ model? What differs?"
      ],
      "source": {
        "label": "Motivated by Li & Peng (2026), who compare raw and volatility-filtered S&P 500 tails",
        "url": "https://arxiv.org/abs/2611.06005",
        "relation": "motivated by"
      }
    },
    {
      "id": "tail-evt-q5",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Do daily index returns have a power tail? One group reports an exponent close to 3 over many markets and time scales. Another argues that a stretched exponential, $\\bar F(x)=\\exp(-(x/d)^c)$ above a threshold with small $c$, describes the same data, and that the apparent exponent keeps growing as the threshold rises.</p><p>Take a side, using at least one computation of your own. State what observation would change your mind. Then answer the practical question: for which decisions does the difference matter?</p>",
      "whyItMatters": "With a power law of index 3 the fourth moment is infinite and a 1-in-10,000-day loss is far away. With a stretched exponential all moments exist. The data inside the sample hardly tell.",
      "hints": [
        "Compute the local index of a stretched exponential: $\\alpha(x)=c(x/d)^c$. For which $c$ does it look constant over a factor of five in $x$?",
        "Compare fitted levels at once in 1,000 and once in 10,000 days, and then at ten times the length of the sample.",
        "Ask what each side would predict for the generalized Pareto shape as the threshold rises."
      ],
      "keyPoints": [
        "The stretched exponential has local index $c(x/d)^c$, which grows without limit. For small $c$ it grows slowly: with $c=0.2$ by a factor $5^{0.2}=1.38$ over a factor of five in $x$.",
        "The power-law side has regularity across assets and periods, and a mechanism (random volatility feedback gives power tails even for normal shocks).",
        "The other side has nested tests in which the two families cannot be told apart at high thresholds, and estimates of the exponent that increase with the level. Dependence makes all standard errors larger than reported, which weakens both cases.",
        "Inside the sample both give the same loss levels. Beyond it the power law is the more cautious extrapolation. Decisions about moments (standard error of a variance, finite kurtosis) should not depend on the answer."
      ],
      "followUps": [
        "Use the opposite finite-sample errors of the Hill and the generalized Pareto shape. Does the US market look more like $t_3$ or like a lognormal?",
        "What sample size would settle the matter for a stretched exponential with $c=0.2$?"
      ],
      "source": {
        "label": "Motivated by the two papers cited on each side",
        "url": "https://arxiv.org/abs/physics/0305089",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "The tail is a power law with an exponent near 3. The same exponent appears across return horizons and markets, over a wide range of sizes, by regression and by the Hill estimator.",
          "refs": [
            {
              "label": "Gopikrishnan et al. (1999) — Scaling of the distribution of fluctuations of financial market indices",
              "url": "https://arxiv.org/abs/cond-mat/9905305"
            }
          ]
        },
        {
          "position": "The evidence does not establish a power law. A stretched exponential fits as well, and the estimated Pareto exponent keeps growing with the quantile, which a true power law would not show.",
          "refs": [
            {
              "label": "Malevergne, Pisarenko & Sornette (2003) — Empirical distributions of log-returns: between the stretched exponential and the power law?",
              "url": "https://arxiv.org/abs/physics/0305089"
            }
          ]
        }
      ]
    },
    {
      "id": "tail-evt-q6",
      "type": "design",
      "difficulty": 2,
      "prompt": "<p>Design one page of a monthly risk report for a long-only equity fund that answers: “How bad can one day be?” The fund has 12 years of its own daily returns, and the stocks it holds have histories of 3 to 30 years.</p><p>Specify: the quantity reported and its probability level; the return series used (realised fund returns, or today's holdings applied to past returns); the estimator and the choice of $k$; the interval; how clustering is shown; and what makes the number change from one month to the next. Name the three objections a sceptical board member should raise, with your answers.</p>",
      "whyItMatters": "Most tail reports fail by precision that is not there. The design decides which uncertainty the reader sees.",
      "hints": [
        "Which losses can 3,000 days support without a model? How many exceedances is that?",
        "If the number jumps from one month to the next, was it the portfolio, the window or a new observation?",
        "A long proxy history adds tail days but changes the asset. Say how you would bridge."
      ],
      "keyPoints": [
        "A level inside the sample, for example the loss exceeded once in 250 or 500 days, with $k$ and the threshold printed. Beyond one tenth of the sample length: scenario or proxy history, labelled as extrapolation.",
        "Current holdings applied to history for the question about today. Realised returns for the question about the process. Say which, and handle missing histories by a factor proxy and not by dropping names.",
        "Block bootstrap with blocks of months, or a range from two estimators. In a GARCH test an interval of this type covered 88% and not 95%, so say so.",
        "Clustering: number of separate episodes behind the exceedances, and the loss over the worst fortnight next to the worst day.",
        "Objections: the past is not the future (show sub-periods); the number moves (attribute the change to holdings, volatility, new data); the worst case is worse (it is not a maximum: show the average loss beyond the level)."
      ],
      "followUps": [
        "Which part of the page would you remove if you had to halve it?",
        "How would you check after three years whether the page had been honest?"
      ],
      "source": {
        "label": "Original design question for this module",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "tail-evt-q7",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>A research team tests $N$ signals and keeps the best backtest. Lessons on this site treat the maximum of $N$ light-tailed statistics and the deflated Sharpe ratio. This module treats maxima of heavy-tailed variables. Connect them.</p><ol><li>If the $N$ statistics were independent with a Gumbel-type tail, how does the best one grow with $N$? How would it grow for a power tail with index 3?</li><li>The mean return over $n$ days inherits the power tail of daily returns by one big jump. Does the $t$-statistic? Compute it for a backtest whose profit is one single huge day.</li><li>For independent unit-variance $t_3$ days and $n=252$, the jump regime of the mean starts near $z=3.4$. Roughly how many trials are needed before the best <em>mean</em> return is likely to be a jump?</li><li>Which quantity would you rank signals by, and what would you look at in the winner?</li></ol>",
      "whyItMatters": "Selection searches the far tail of the statistic. The far tail is where central limit approximations fail first.",
      "hints": [
        "Compare $\\log N$, $\\sqrt{2\\log N}$ and $N^{1/3}$.",
        "One day with return $J$ and zeros otherwise: mean $J/n$, standard deviation about $J/\\sqrt n$.",
        "The expected number of trials beyond $z$ is $N\\bar\\Phi(z)$."
      ],
      "keyPoints": [
        "Normal statistics: about $\\sqrt{2\\log N}$. Exponential tail: $\\log N$. Power tail: $N^{1/3}$, and the winner stays random at that scale.",
        "The $t$-statistic of a single jump is about $1$, whatever its size, because the jump also enters the standard deviation. Self-normalising removes the power tail on the winning side. A mean return, a hit on profit or a drawdown-based score has no such protection.",
        "$1/\\bar\\Phi(3.4)\\approx3{,}000$ trials for the normal part to reach that level, so a few thousand variants ranked by mean return are enough for one jump to win.",
        "Rank by a $t$-type statistic with a correction for the number of trials. In the winner, remove its best one to five days and look again; check that profit is spread over time and names."
      ],
      "followUps": [
        "The danger on the other side: a strategy that sells insurance has a great $t$-statistic until the jump arrives. Which result of this module describes its true loss?",
        "With dependent trials, is there an analogue of the extremal index for signals? What would a cluster be?"
      ],
      "source": {
        "label": "Original question connecting two modules; background on this site",
        "url": "#/m/hds-conc/learn/2",
        "relation": "original"
      }
    },
    {
      "id": "tail-evt-q8",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>On 19 October 1987 the US market lost $17.4\\%$. Three statements: (a) “Under a normal law this has probability $10^{-58}$, so it proves that something outside the system happened.” (b) “It is an outlier. We drop it before fitting the tail.” (c) “With a fitted power tail it is a 75-year event, so it was to be expected.”</p><p>Assess each one. Use these fits to 26,360 days at the 1% threshold: with the day, the return period is $224$ years by the generalized Pareto and $74$ years by the Hill fit; without it, $430$ and $82$ years (252 days to a year).</p>",
      "whyItMatters": "One observation supports opposite stories. The task is to say what it can support.",
      "hints": [
        "In (a), what exactly has been rejected?",
        "Compare the change in the fits with their standard errors. Is the point influential, and for which method?",
        "For (c) translate a return period into the probability of at least one such day within the 101 years."
      ],
      "keyPoints": [
        "(a) rejects the model of independent normal days with constant volatility. A tiny probability under a wrong model says nothing about causes.",
        "(b) Dropping the largest loss biases a tail fit towards safety by construction. The Hill fit hardly moves ($74$ to $82$ years), the generalized Pareto one much more ($224$ to $430$). A sensitivity check with and without the day is legitimate; deleting it is not.",
        "(c) Probability of at least one such day in the sample under independence: $1-e^{-101/74}\\approx75\\%$ for Hill and $1-e^{-101/224}\\approx36\\%$ for the generalized Pareto fit. Neither model is contradicted. The range of return periods, 74 to 430 years, is the honest summary.",
        "The level was also chosen after seeing the day. A return period computed for the observed maximum is a description and not a test."
      ],
      "followUps": [
        "Under the fits without the day, what is the probability that a century contains such a loss?",
        "A volatility forecast from the Friday before gives about $1.7\\%$. Does that make the day more or less surprising than the full-sample volatility of $1.08\\%$?"
      ],
      "source": {
        "label": "Motivated by qrm_05, §5.2.2–5.2.4, and computed for this module",
        "url": "https://github.com/qrmtutorial/qrm/tree/master/slides",
        "relation": "motivated by"
      }
    }
  ],
  "problems": [
    {
      "id": "tail-evt-x1",
      "title": "Weights that minimise a far loss",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Motivated by NWZ Lemma 2.4 (closure under sums)",
        "url": "https://adamwierman.com/wp-content/uploads/2021/05/book-05-11.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>$X_1,\\dots,X_n$ are independent losses with $\\Pr(X_i\\gt x)\\sim c_i\\bar F(x)$, where $\\bar F\\in RV(-\\alpha)$ and $c_i\\gt0$. A portfolio has weights $w_i\\ge0$ with $\\sum_iw_i=1$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "<p>Write the tail constant of the portfolio loss and find the weights that minimise it for $\\alpha\\gt1$.</p>",
          "hints": [
            "$\\Pr(w_iX_i\\gt x)\\sim c_iw_i^\\alpha\\bar F(x)$.",
            "Use a Lagrange multiplier and check convexity."
          ],
          "solution": "<p>By one big jump with weights, $\\Pr(\\sum_iw_iX_i\\gt x)\\sim\\big(\\sum_ic_iw_i^\\alpha\\big)\\bar F(x)$. For $\\alpha\\gt1$ the function $\\sum_ic_iw_i^\\alpha$ is strictly convex on $w\\ge0$. Stationarity: $\\alpha c_iw_i^{\\alpha-1}=\\lambda$, so $w_i\\propto c_i^{-1/(\\alpha-1)}$. All these weights are positive, so the constraint $w\\ge0$ is not active and the point is the unique minimum.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "tail constant $\\sum c_iw_i^\\alpha$"
            },
            {
              "pts": 2,
              "item": "first-order condition and weights"
            },
            {
              "pts": 1,
              "item": "convexity, hence global minimum"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "<p>$n=2$, $\\alpha=3$, $c=(1,8)$: asset 2 has the same tail shape and twice the scale. Compute the weights and the constant. Compare with the inverse-variance weights $(0.8,0.2)$ and with equal weights.</p>",
          "hints": [
            "$c_2^{-1/2}=0.3536$."
          ],
          "solution": "<p>$w\\propto(1,\\,8^{-1/2})=(1,0.3536)$, so $w=(0.739,0.261)$. Constant: $0.739^3+8\\times0.261^3=0.4033+0.1426=0.546$. Inverse variance: $0.512+8\\times0.008=0.576$. Equal weights: $\\frac{1+8}8=1.125$, worse than holding asset 1 alone (constant $1$). In terms of scales $s_i=c_i^{1/\\alpha}$ the rule is $w_i\\propto s_i^{-\\alpha/(\\alpha-1)}=s_i^{-1.5}$, against $s_i^{-2}$ for minimum variance.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "weights"
            },
            {
              "pts": 1,
              "item": "constants for the three portfolios"
            },
            {
              "pts": 1,
              "item": "a correct comparison"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "<p>What is the best portfolio when $\\alpha\\lt1$? Explain in one sentence.</p>",
          "hints": [
            "Is $w^\\alpha$ convex or concave?"
          ],
          "solution": "<p>For $\\alpha\\lt1$ the function is strictly concave on the simplex, so its minimum is at a corner: put everything in the asset with the smallest $c_i$. With such tails, each added name adds more jump probability than it removes by shrinking the others.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "concavity and corner solution"
            },
            {
              "pts": 1,
              "item": "interpretation"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "<p>A colleague applies the weights of part b to two stocks of the same sector. Which assumption fails, and in which direction is the computed constant wrong?</p>",
          "hints": [
            "Take $X_i=\\beta_iY+\\varepsilon_i$ with $\\beta_i\\gt0$ and expand the constant of the sum."
          ],
          "solution": "<p>Independence fails. With a common factor of positive loading and a power tail, the sum contains the term $(\\sum_iw_i\\beta_i)^\\alpha c_Y$. For $\\alpha\\gt1$ this exceeds $\\sum_i(w_i\\beta_i)^\\alpha c_Y$, which is what the formula for independent terms counts. So the true constant is larger than computed, and the benefit of spreading is overstated.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "names independence and the common jump"
            },
            {
              "pts": 1,
              "item": "direction, with the inequality for $\\alpha\\gt1$"
            }
          ]
        }
      ],
      "takeaway": "With power tails, diversification minimises $\\sum c_iw_i^\\alpha$. The rule resembles inverse variance, but its justification is independence of jumps."
    },
    {
      "id": "tail-evt-x2",
      "title": "Reading a tail index off a volatility model",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Adapted from the moment condition in Laurini, Fearnhead & Tawn (2019) and Mikosch & Wintenberger (2015)",
        "url": "https://arxiv.org/abs/1509.00253",
        "relation": "adapted from"
      },
      "stem": "<p>For GARCH(1,1) returns with shocks of variance one, the tail index $\\kappa$ solves $\\mathbb E(\\alpha Z^2+\\beta)^{\\kappa/2}=1$. For $Z\\sim N(0,1)$: $\\mathbb EZ^4=3$, $\\mathbb EZ^6=15$. For a Student law with $\\nu$ degrees of freedom scaled to variance one, $\\mathbb EZ^4=3\\frac{\\nu-2}{\\nu-4}$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "<p>ARCH(1), $\\beta=0$. Find $\\alpha$ such that $\\kappa=6$ with normal shocks, and such that $\\kappa=4$ with $t_6$ shocks. Compare the two values.</p>",
          "hints": [
            "$\\kappa/2$ is an integer in both cases."
          ],
          "solution": "<p>Normal, $\\kappa=6$: $\\alpha^3\\,\\mathbb EZ^6=15\\alpha^3=1$, $\\alpha=15^{-1/3}=0.405$. Student $t_6$, $\\kappa=4$: $\\mathbb EZ^4=3\\cdot\\frac42=6$, $6\\alpha^2=1$, $\\alpha=0.408$. Nearly the same coefficient gives index 6 with normal shocks and index 4 with $t_6$ shocks.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\alpha=0.405$"
            },
            {
              "pts": 1,
              "item": "$\\alpha=0.408$"
            },
            {
              "pts": 1,
              "item": "comparison: the shock law matters as much as the coefficient"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "<p>GARCH(1,1) with normal shocks and $\\beta=0.9$. Find $\\alpha$ with $\\kappa=4$. What is the persistence $\\alpha+\\beta$?</p>",
          "hints": [
            "Expand $\\mathbb E(\\alpha Z^2+\\beta)^2$."
          ],
          "solution": "<p>$\\mathbb E(\\alpha Z^2+\\beta)^2=3\\alpha^2+2\\alpha\\beta+\\beta^2=1$, so $3\\alpha^2+1.8\\alpha-0.19=0$ and $\\alpha=\\frac{-1.8+\\sqrt{3.24+2.28}}6=0.0916$. Persistence $0.992$. An estimate of $\\alpha$ wrong by $0.01$ moves the model from finite to infinite kurtosis.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "quadratic equation and root"
            },
            {
              "pts": 1,
              "item": "persistence and a comment on sensitivity"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "<p>Let $\\alpha+\\beta=1$, $\\alpha\\gt0$, and let $Z$ be non-degenerate in the sense that $Z^2$ is not constant. Show that $\\mathbb E\\log(\\alpha Z^2+\\beta)\\lt0$ and that $\\kappa=2$ is the only positive solution, for every such shock law.</p>",
          "hints": [
            "Jensen, strict because the variable is not constant.",
            "$h(s)=\\mathbb EA^s$ is convex with $h(0)=1$."
          ],
          "solution": "<p>Let $A=\\alpha Z^2+\\beta$. $\\mathbb EA=\\alpha+\\beta=1$. The logarithm is strictly concave and $A$ is not constant, so $\\mathbb E\\log A\\lt\\log\\mathbb EA=0$ and a strictly stationary solution exists. $h(s)=\\mathbb EA^s$ satisfies $h(0)=h(1)=1$ and is strictly convex, since $s\\mapsto A^s$ is strictly convex wherever $A\\ne1$ (and $A\\neq0$). A strictly convex function takes the value $1$ at most twice, so $s=1$ is the only positive solution and $\\kappa=2$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\mathbb EA=1$ gives $\\kappa=2$ as a solution"
            },
            {
              "pts": 1,
              "item": "Jensen and stationarity"
            },
            {
              "pts": 2,
              "item": "uniqueness by strict convexity"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "<p>A fitted GARCH(1,1) with normal shocks has $\\alpha+\\beta=0.98$ and implies $\\kappa=7.3$. The Hill estimate from the same returns is $3.0$ with a standard error of $0.4$. Name two explanations that do not blame the Hill estimator.</p>",
          "hints": [
            "What did the model assume about $Z$?",
            "What did it assume about the parameters over a century?"
          ],
          "solution": "<p>Two of: the shocks are not normal (standardised residuals of daily equity returns have heavy tails themselves, and with $t_6$ shocks and similar coefficients the index falls to about $4.3$); the parameters or the variance level changed over time, so one stationary model does not describe the sample; the coefficients are uncertain and the index is very sensitive to them; the likelihood is dominated by ordinary days, so the fit says little about the tail.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "first explanation with a mechanism"
            },
            {
              "pts": 1,
              "item": "second explanation with a mechanism"
            }
          ]
        }
      ],
      "takeaway": "The tail index of a GARCH model is a fragile function of its parameters and shocks. Estimate tails from tail data."
    },
    {
      "id": "tail-evt-x3",
      "title": "Losses with a ceiling",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Motivated by NWZ §7.2–7.3 (Weibull case)",
        "url": "https://adamwierman.com/wp-content/uploads/2021/05/book-05-11.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Some positions have a largest possible loss $c$: a bought option, a put spread, a stop that always executes. Suppose $\\bar F(x)=K(c-x)^\\gamma$ for $x$ in some interval $[c-\\delta,c]$, with $K,\\gamma\\gt0$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "<p>Show that for $u\\in[c-\\delta,c)$ the excess over $u$ is exactly generalized Pareto. Give $\\xi$ and $\\beta$.</p>",
          "hints": [
            "Divide $\\bar F(u+y)$ by $\\bar F(u)$ and factor out $c-u$."
          ],
          "solution": "<p>$\\frac{\\bar F(u+y)}{\\bar F(u)}=\\Big(\\frac{c-u-y}{c-u}\\Big)^\\gamma=\\Big(1-\\frac y{c-u}\\Big)^\\gamma$. Comparing with $(1+\\xi y/\\beta)^{-1/\\xi}$: $\\xi=-\\frac1\\gamma$ and $\\beta=\\frac{c-u}\\gamma$. Check: $\\xi/\\beta=-\\frac1{c-u}$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "ratio"
            },
            {
              "pts": 1,
              "item": "$\\xi=-1/\\gamma$"
            },
            {
              "pts": 1,
              "item": "$\\beta=(c-u)/\\gamma$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "<p>Let $M_n$ be the maximum of $n$ independent losses. Find $a_n$ such that $(c-M_n)/a_n$ has a limit law, and give it.</p>",
          "hints": [
            "Use $n\\bar F(u_n)\\to\\tau$ with $u_n=c-a_nx$."
          ],
          "solution": "<p>With $u_n=c-a_nx$, $n\\bar F(u_n)=nKa_n^\\gamma x^\\gamma$. Take $a_n=(nK)^{-1/\\gamma}$. Then $n\\bar F(u_n)=x^\\gamma$ and $\\Pr(c-M_n\\ge a_nx)=\\Pr(M_n\\le u_n)\\to e^{-x^\\gamma}$, a Weibull law.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "level $u_n$ and the Poisson approximation"
            },
            {
              "pts": 1,
              "item": "$a_n=(nK)^{-1/\\gamma}$"
            },
            {
              "pts": 1,
              "item": "limit law"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "<p>$\\gamma=2$, $K=1$, $\\delta=1$ (so $\\bar F(x)=(c-x)^2$ on $[c-1,c]$), and $n=252$. Give the approximate median of the distance $c-M_n$. How does it shrink when $n$ grows fourfold?</p>",
          "hints": [
            "Solve $e^{-x^2}=\\frac12$."
          ],
          "solution": "<p>$a_n=252^{-1/2}=0.0630$, median $x=\\sqrt{\\log2}=0.8326$, so the distance is about $0.0525$. Four times the data halve it. The maximum approaches a known ceiling, so extremes of the sample say little that is new.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "median 0.052 to 0.053"
            },
            {
              "pts": 1,
              "item": "halving"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "<p>A fund has a stop-loss at 6%. A threshold fit to its daily losses above $u=2\\%$ gives $\\hat\\xi=-0.25$, $\\hat\\beta=1\\%$. Compute the fitted end point. Give one reason why the agreement with the stop should not be used as a bound on the loss.</p>",
          "hints": [
            "The end point solves $1+\\xi y/\\beta=0$."
          ],
          "solution": "<p>End point $u-\\beta/\\xi=2+\\frac1{0.25}=6\\%$. The fit reflects days on which the stop could be executed. On a day when the market opens below the stop, or trading halts, the ceiling does not exist. No such day need be in the sample, so the fitted shape describes the rule and not the risk. (Also acceptable: the end point has a very wide interval, because a small change in $\\hat\\xi$ near zero moves it a long way.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "end point 6%"
            },
            {
              "pts": 2,
              "item": "a reason based on gaps, halts or the uncertainty of $\\hat\\xi$"
            }
          ]
        }
      ],
      "takeaway": "A negative shape means a finite end point. Ask whether the ceiling is a contract or a habit."
    },
    {
      "id": "tail-evt-x4",
      "title": "Clusters you can compute",
      "points": 12,
      "difficulty": 3,
      "source": {
        "label": "Motivated by Li & Peng (2026) §4 and the extremal index in Laurini, Fearnhead & Tawn (2019)",
        "url": "https://arxiv.org/abs/2611.06005",
        "relation": "motivated by"
      },
      "stem": "<p>Let $Z_t$ be independent with $\\Pr(Z_t\\le x)=e^{-x^{-\\alpha}}$, $x\\gt0$, let $0\\lt\\varphi\\lt1$ and</p>$$X_t=\\max\\big(\\varphi X_{t-1},\\,(1-\\varphi^\\alpha)^{1/\\alpha}Z_t\\big).$$<p>This is a simple model of a shock that decays: each day's loss is a fraction of yesterday's, unless something worse happens. $Z_t$ is independent of $X_{t-1}$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 2,
          "prompt": "<p>Show that $\\Pr(X_t\\le x)=e^{-x^{-\\alpha}}$ is a stationary law of the process.</p>",
          "hints": [
            "Multiply two distribution functions."
          ],
          "solution": "<p>If $X_{t-1}$ has this law, $\\Pr(X_t\\le x)=\\Pr(X_{t-1}\\le x/\\varphi)\\,\\Pr\\big(Z_t\\le x(1-\\varphi^\\alpha)^{-1/\\alpha}\\big)=e^{-\\varphi^\\alpha x^{-\\alpha}}e^{-(1-\\varphi^\\alpha)x^{-\\alpha}}=e^{-x^{-\\alpha}}$, using independence.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "product by independence"
            },
            {
              "pts": 1,
              "item": "exponents add to one"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "<p>Compute $\\Pr(M_n\\le x)$ exactly and deduce the extremal index.</p>",
          "hints": [
            "If $X_1\\le x$, when can a later $X_t$ exceed $x$?"
          ],
          "solution": "<p>Since $\\varphi\\lt1$, $X_{t-1}\\le x$ implies $\\varphi X_{t-1}\\le x$. So $M_n\\le x$ exactly when $X_1\\le x$ and $(1-\\varphi^\\alpha)^{1/\\alpha}Z_t\\le x$ for $t=2,\\dots,n$. Hence $\\Pr(M_n\\le x)=\\exp\\big(-x^{-\\alpha}[1+(n-1)(1-\\varphi^\\alpha)]\\big)$. If $n\\bar F(u_n)\\to\\tau$, then $nu_n^{-\\alpha}\\to\\tau$ and $\\Pr(M_n\\le u_n)\\to e^{-(1-\\varphi^\\alpha)\\tau}$. So $\\theta=1-\\varphi^\\alpha$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "exact law of the maximum"
            },
            {
              "pts": 1,
              "item": "limit and $\\theta=1-\\varphi^\\alpha$"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "<p>Show that $s_j=\\lim_u\\Pr(X_{t+j}\\gt u\\mid X_t\\gt u)=\\varphi^{\\alpha j}$, and compute $S=1+2\\sum_{j\\ge1}s_j$. Compare $S$ with $1/\\theta$.</p>",
          "hints": [
            "$X_{t+j}=\\max(\\varphi^jX_t,\\,W)$ with $W$ independent of $X_t$."
          ],
          "solution": "<p>Iterating, $X_{t+j}=\\max(\\varphi^jX_t,W)$ with $W$ independent of $X_t$. Given $X_t\\gt u$, $\\Pr(W\\gt u)\\to0$, and $\\Pr(\\varphi^jX_t\\gt u\\mid X_t\\gt u)=\\bar F(u\\varphi^{-j})/\\bar F(u)\\to\\varphi^{\\alpha j}$. With $q=\\varphi^\\alpha$, $S=1+\\frac{2q}{1-q}=\\frac{1+q}{1-q}$, while $\\frac1\\theta=\\frac1{1-q}$. So $S=(1+q)/\\theta\\gt1/\\theta$. The cluster size is geometric, and unequal cluster sizes cost information.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "independence of $W$ and the ratio of tails"
            },
            {
              "pts": 1,
              "item": "$s_j=\\varphi^{\\alpha j}$"
            },
            {
              "pts": 1,
              "item": "$S=(1+q)/(1-q)$"
            },
            {
              "pts": 1,
              "item": "comparison with $1/\\theta$"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "<p>$\\alpha=3$, $\\varphi=0.8$, $k=250$ exceedances. Compute $\\theta$, $S$, the effective number of tail days, and the standard error of the Hill estimate of $\\xi$ with and without the correction. What standard error would you get if you used $k\\theta$ instead?</p>",
          "hints": [
            "$0.8^3=0.512$."
          ],
          "solution": "<p>$q=0.512$, $\\theta=0.488$, $S=\\frac{1.512}{0.488}=3.10$. Effective number $250/3.10=81$. Without correction $\\frac{0.3333}{\\sqrt{250}}=0.0211$; with it $0.0211\\times\\sqrt{3.10}=0.0371$. With $k\\theta=122$: $0.0302$, still about 19% too small.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\theta$ and $S$"
            },
            {
              "pts": 1,
              "item": "effective number 81 and both standard errors"
            },
            {
              "pts": 1,
              "item": "$0.030$ from $k\\theta$, too small"
            }
          ]
        }
      ],
      "takeaway": "Counting clusters is not enough. The variance factor is the size-weighted mean cluster size, $\\mathbb EN^2/\\mathbb EN$."
    },
    {
      "id": "tail-evt-x5",
      "title": "Is the fourth moment finite?",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Motivated by NWZ §9.2–9.3 and Clauset, Shalizi & Newman §3.1",
        "url": "https://arxiv.org/abs/0706.1062",
        "relation": "motivated by"
      },
      "stem": "<p>For one stock you have $k=100$ tail days and $H_k=0.30$, so $\\hat\\alpha=3.33$. You want to know whether the data contradict $\\alpha\\ge4$. Useful values: $\\Pr(\\chi^2_{200}\\gt240)=0.028$, $\\Pr(\\chi^2_{100}\\gt120)=0.084$; the 2.5% and 97.5% points of $\\chi^2_{200}$ are $162.7$ and $241.1$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "<p>Assume independent days and an exact Pareto tail. Test $\\xi\\le\\frac14$ against $\\xi\\gt\\frac14$: state the statistic, its law on the boundary and the $p$-value.</p>",
          "hints": [
            "$2kH_k/\\xi\\sim\\chi^2_{2k}$."
          ],
          "solution": "<p>On the boundary $\\xi=\\frac14$, $\\frac{2kH_k}{\\xi}=\\frac{200\\times0.30}{0.25}=240$, to be compared with $\\chi^2_{200}$: $p=0.028$. For smaller $\\xi$ the $p$-value is smaller, so the boundary is the worst case. At the 5% level the one-sided test rejects a finite fourth moment.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "pivot"
            },
            {
              "pts": 1,
              "item": "value 240 and $p=0.028$"
            },
            {
              "pts": 1,
              "item": "why the boundary is the worst case"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "<p>Give the exact 95% interval for $\\xi$ and for $\\alpha$. Why does it seem to say something different from part a?</p>",
          "hints": [
            "Divide $60$ by the two quantiles."
          ],
          "solution": "<p>$\\xi\\in\\big[\\frac{60}{241.1},\\frac{60}{162.7}\\big]=[0.249,0.369]$, $\\alpha\\in[2.71,4.02]$. The value $4$ is just inside. The interval corresponds to a two-sided test with 2.5% on each side, and the one-sided $p$-value of $0.028$ is just above $0.025$. No contradiction, and no strong evidence either.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "interval for $\\xi$"
            },
            {
              "pts": 1,
              "item": "interval for $\\alpha$"
            },
            {
              "pts": 1,
              "item": "one-sided against two-sided"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "<p>The clustering factor is $S=2$. Approximate the effect by using $k/S$ in place of $k$. New $p$-value?</p>",
          "hints": [
            "The mean $H$ stays, the degrees of freedom change."
          ],
          "solution": "<p>Effective $k=50$: $\\frac{100\\times0.30}{0.25}=120$ against $\\chi^2_{100}$, $p=0.084$. The rejection disappears. The estimate has not changed, only the amount of information behind it.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "statistic 120 with 100 degrees of freedom"
            },
            {
              "pts": 1,
              "item": "$p=0.084$ and the conclusion"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "<p>A screen runs the test of part a on 200 stocks and reports every stock with $p\\lt0.03$ as having “no fourth moment”. Suppose all have exact Pareto tails with $\\alpha=4$ and independent days. How many are reported on average? For real stocks with $t_4$ returns, would the number be larger or smaller, and why?</p>",
          "hints": [
            "The $p$-value is uniform at the boundary.",
            "What is the sign of the Hill bias for Student laws?"
          ],
          "solution": "<p>At the boundary the $p$-value is uniform, so $200\\times0.03=6$ stocks on average, all false. For Student laws the Hill estimate is biased towards heavier tails ($d\\lt0$, so $B\\gt0$), so $H_k$ is centred above $\\frac14$ and more stocks are reported. Clustering adds further false reports.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "six stocks"
            },
            {
              "pts": 1,
              "item": "bias upwards in $\\xi$ and its direction"
            },
            {
              "pts": 1,
              "item": "clustering, or an equivalent second reason"
            }
          ]
        }
      ],
      "takeaway": "The exact chi-square interval is exact for a model that daily returns do not follow. Count effective days and tests before you announce an infinite moment."
    },
    {
      "id": "tail-evt-x6",
      "title": "Removing the bias of the Hill estimator",
      "points": 12,
      "difficulty": 3,
      "source": {
        "label": "Motivated by the bias discussion in NWZ §9.3",
        "url": "https://adamwierman.com/wp-content/uploads/2021/05/book-05-11.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>In the Hall class $\\mathbb EH_k-\\xi\\approx B(k/n)^\\rho$. Suppose $\\rho$ is known. The generalised jackknife combines two values of $k$:</p>$$G_k=\\frac{2^\\rho H_k-H_{2k}}{2^\\rho-1}.$$",
      "parts": [
        {
          "label": "a",
          "points": 2,
          "prompt": "<p>Show that the leading bias of $G_k$ is zero.</p>",
          "hints": [
            "The bias of $H_{2k}$ is $2^\\rho$ times that of $H_k$."
          ],
          "solution": "<p>$\\mathbb EG_k-\\xi\\approx\\frac{2^\\rho B(k/n)^\\rho-B(2k/n)^\\rho}{2^\\rho-1}=0$, and the coefficients $\\frac{2^\\rho}{2^\\rho-1}$ and $-\\frac1{2^\\rho-1}$ add to one, so $\\xi$ is kept.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "bias terms cancel"
            },
            {
              "pts": 1,
              "item": "weights add to one"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "<p>Compute the variance of $G_k$ for an exact Pareto tail.</p>",
          "hints": [
            "Write both estimates as averages of the scaled gaps $D_j$.",
            "$H_{2k}=\\frac12(H_k+H')$ with $H'=\\frac1k\\sum_{j=k+1}^{2k}D_j$."
          ],
          "solution": "<p>By the representation with independent gaps $D_j$ of mean $\\xi$, $H_{2k}=\\frac12(H_k+H')$ where $H'$ is the average of $D_{k+1},\\dots,D_{2k}$, independent of $H_k$ with the same variance $\\xi^2/k$. So $G_k=\\frac{(2^\\rho-\\frac12)H_k-\\frac12H'}{2^\\rho-1}$ and</p>$$\\mathrm{Var}(G_k)=\\frac{\\xi^2}k\\cdot\\frac{(2^\\rho-\\frac12)^2+\\frac14}{(2^\\rho-1)^2}.$$",
          "rubric": [
            {
              "pts": 1,
              "item": "representation of $H_{2k}$"
            },
            {
              "pts": 1,
              "item": "independence of $H'$"
            },
            {
              "pts": 2,
              "item": "variance formula"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "<p>Evaluate the factor for $\\rho=\\frac23$. For $t_3$ and $n=2520$ the first-order values for $H_{60}$ are bias $0.037$ and standard deviation $0.043$. Compare the root mean square errors of $H_{60}$ and $G_{60}$.</p>",
          "hints": [
            "$2^{2/3}=1.587$."
          ],
          "solution": "<p>$\\frac{1.0874^2+0.25}{0.5874^2}=\\frac{1.4324}{0.3450}=4.15$, so the standard deviation is multiplied by $2.04$. $H_{60}$: $\\sqrt{0.037^2+0.043^2}=0.057$. $G_{60}$: about $0.088$ with zero leading bias. The correction loses. (Simulation of 20,000 samples: $0.063$ against $0.100$, with bias $-0.008$ left in $G_{60}$.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "factor 4.15"
            },
            {
              "pts": 1,
              "item": "error of $H_{60}$"
            },
            {
              "pts": 1,
              "item": "error of $G_{60}$ and the conclusion"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "<p>“With the bias gone, simply take a larger $k$.” In the same simulation the root mean square errors were</p><table><thead><tr><th>$k$</th><th>60</th><th>120</th><th>240</th></tr></thead><tbody><tr><td>$H_k$</td><td>0.063</td><td>0.080</td><td>0.133</td></tr><tr><td>$G_k$</td><td>0.100</td><td>0.082</td><td>0.122</td></tr></tbody></table><p>and the bias of $G_{240}$ was $-0.10$. Explain the pattern and say when such a correction can pay.</p>",
          "hints": [
            "$G_{240}$ uses 480 of 2,520 days. Is the first-order formula still good there?"
          ],
          "solution": "<p>The correction removes only the leading term. $G_k$ uses the $2k$ largest values. With $480$ of $2520$ days the level is far from the tail, and the next terms of the expansion dominate and are amplified by the weights. So the best $G_k$ ($0.082$) is still worse than the best $H_k$ ($0.063$). It can pay when $n$ is much larger, so that $k$ can grow while $2k/n$ stays small, and $\\rho$ is known or well estimated. With $\\rho$ estimated from the same tail days, more variance is added.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "higher-order terms at large $2k/n$"
            },
            {
              "pts": 1,
              "item": "best $G$ against best $H$"
            },
            {
              "pts": 1,
              "item": "conditions: large $n$, reliable $\\rho$"
            }
          ]
        }
      ],
      "takeaway": "Bias correction trades bias for variance. With a decade of daily data the plain estimator at a small $k$ is hard to beat."
    },
    {
      "id": "tail-evt-x7",
      "title": "From the worst day of a year to a daily level",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Motivated by the return-level sections of qrm_05 §5.1.4",
        "url": "https://github.com/qrmtutorial/qrm/tree/master/slides",
        "relation": "motivated by"
      },
      "stem": "<p>A risk limit says: “The worst day of a year of 252 days should exceed the limit $x$ in only one year out of 20.” Losses are stationary with extremal index $\\theta$, and $\\Pr(M_n\\le x)\\approx F(x)^{n\\theta}$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "<p>Find the daily exceedance probability of $x$ for $\\theta=1$ and for $\\theta=0.4$, and express each as once in $m$ days.</p>",
          "hints": [
            "Solve $F(x)^{252\\theta}=0.95$ and use $-\\log F\\approx\\bar F$."
          ],
          "solution": "<p>$\\bar F(x)\\approx\\frac{-\\log0.95}{252\\,\\theta}=\\frac{0.05129}{252\\,\\theta}$. For $\\theta=1$: $2.04\\times10^{-4}$, once in $4{,}910$ days. For $\\theta=0.4$: $5.09\\times10^{-4}$, once in $1{,}965$ days.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "equation"
            },
            {
              "pts": 1,
              "item": "both probabilities"
            },
            {
              "pts": 1,
              "item": "both return periods"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "<p>The losses above $u=3\\%$ ($\\zeta=0.01$) are generalized Pareto with $\\xi=0.2$ and $\\beta=1.2\\%$. Compute the limit $x$ in both cases.</p>",
          "hints": [
            "$x=u+\\frac\\beta\\xi((\\zeta/\\bar F(x))^\\xi-1)$."
          ],
          "solution": "<p>$\\theta=1$: $\\zeta/\\bar F=49.1$, $49.1^{0.2}=2.179$, $x=3+6\\times1.179=10.1\\%$. $\\theta=0.4$: $19.65^{0.2}=1.814$, $x=3+6\\times0.814=7.9\\%$. Clustering lowers the limit that meets the rule, because bad days share years.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "10.1%"
            },
            {
              "pts": 1,
              "item": "7.9%"
            },
            {
              "pts": 1,
              "item": "direction explained"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "<p>Someone computes $x=7.9\\%$ and reports: “Clustering makes our tail lighter.” Correct the statement. What happens in the years in which the limit is broken?</p>",
          "hints": [
            "Compare the expected number of exceedances per year with the probability of at least one."
          ],
          "solution": "<p>The marginal tail is unchanged. At the same level $x=7.9\\%$ the expected number of exceedances per year is $252\\times5.09\\times10^{-4}=0.128$, but they are concentrated in 5% of the years. In such a year there are on average about $0.128/0.05=2.6$, close to $1/\\theta=2.5$. The rule counts years and is blind to the second and third day.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "marginal law unchanged"
            },
            {
              "pts": 2,
              "item": "about 2.5 exceedances in a bad year"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "<p>The 1-in-1,000-day level of a model has not been exceeded in the last four years (1,008 days). How surprising is that for $\\theta=1$ and for $\\theta=0.4$? What follows for a backtest that counts exceedances?</p>",
          "hints": [
            "$\\Pr(\\text{none in }n\\text{ days})\\approx e^{-\\theta n/m}$."
          ],
          "solution": "<p>$e^{-1.008}=0.365$ and $e^{-0.4032}=0.668$. Neither is surprising. With clustering, no exceedance is the normal outcome and says almost nothing in favour of the model; when exceedances do come, there will be several, and a test that assumes independence rejects a correct model too often.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "both probabilities"
            },
            {
              "pts": 1,
              "item": "consequence for the backtest"
            }
          ]
        }
      ],
      "takeaway": "Return periods for days and for years differ by the extremal index. Always say which clock is used."
    }
  ]
});
