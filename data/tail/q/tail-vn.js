LAB.extend("tail-vn", {
  "questions": [
    {
      "id": "tail-vn-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>The theorem on the long-run variance shows that $\\mathbb EG_n^2$ grows more slowly than $n$. Is it bounded? The lesson says yes for a tail index $\\alpha\\gt3$. Show that it is unbounded for $2\\lt\\alpha\\le3$, although the true moves then have a finite variance.</p><ol><li>Let $\\Pr(X\\gt x)\\sim Kx^{-\\alpha}$. Show that $G_t\\ge G_{t-1}+X_t-u$ always.</li><li>Use it to bound $\\Pr(G_n\\gt x)$ from below by a sum over the day of one large shock.</li><li>Conclude for $\\mathbb EG_n^2$ as $n\\to\\infty$. How fast can it grow at most, and what remains true about the sum of observed returns?</li></ol>",
      "whyItMatters": "Limits do not make a risk finite. They turn one very bad day into a hidden position whose size has a heavier tail than the day itself.",
      "hints": [
        "$\\operatorname{clip}(w)\\le u$.",
        "If $X_{n-j}$ is larger than $x+c(j+1)$ for a suitable $c$ and the later sum is not too negative, the gap is still above $x$ at $n$.",
        "$\\sum_jK(x+cj)^{-\\alpha}$ behaves like $x^{1-\\alpha}$."
      ],
      "keyPoints": [
        "$G_t=w-\\operatorname{clip}(w)\\ge w-u$ with $w=G_{t-1}+X_t$. Iterating from day $n-j$: $G_n\\ge G_{n-j-1}+X_{n-j}+(X_{n-j+1}+\\dots+X_n)-(j+1)u$.",
        "By the law of large numbers, for any $\\delta\\gt\\max(0,-\\mu)$ there is a constant $C$ with $\\Pr(\\sum_{i\\le j}X_i\\ge-C-\\delta j\\ \\text{for all }j)\\ge\\frac12$, and $G_{n-j-1}\\ge-C$ has probability at least $\\frac12$ by tightness. Both are independent of $X_{n-j}$ and of each other. So the shock $X_{n-j}\\gt x+2C+(u+\\delta)(j+1)$ gives $G_n\\gt x$ with probability at least $\\frac14$.",
        "The events for different $j$ overlap with probability of smaller order (at most the square of the sum, by independence of the shocks). For $n$ at least of order $x$ the sum over $j\\le n$ is at least $c'x^{1-\\alpha}$.",
        "$\\mathbb E[G_n^2;G_n\\gt0]=\\int_0^\\infty2x\\Pr(G_n\\gt x)dx$ is then at least of order $\\int^n x\\cdot x^{1-\\alpha}dx$, which grows without bound for $\\alpha\\le3$ (logarithmically at $3$).",
        "In the other direction $\\Pr(G_n\\gt x)$ is at most of order $x^{1-\\alpha}$ (the maximum of the walk) and at most of order $nx^{-\\alpha}$ for $x$ beyond $n$ (one of $n$ shocks), so $\\mathbb EG_n^2$ is of order $n^{3-\\alpha}$ ($\\log n$ at $\\alpha=3$). This is unbounded and still $o(n)$, in line with the theorem: the limit law (3) and $\\operatorname{Var}(\\sum R)/n\\to\\sigma^2$ both hold.",
        "Numerical check ($t$ moves with $2.5$ degrees of freedom, volatility $3\\%$, 20 million simulated days): $\\Pr(G\\gt x)$ is about $0.8$ times $Kx^{1-\\alpha}/(u(\\alpha-1))$ at $x=20$ and $x=50$, where $\\Pr(X\\gt x)\\sim Kx^{-\\alpha}$; the second moment of the gap cut off at $c$ grows by a factor of about $1.5$ for each doubling of $c$ ($\\sqrt2$ in theory); and $\\operatorname{Var}(\\sum R)/\\operatorname{Var}(\\sum X)$ is $0.98$, $1.00$, $1.00$ for $n=250$, $1{,}000$, $4{,}000$."
      ],
      "followUps": [
        "Where does the proof of the theorem use that the variance is finite? What happens to (3) for $1\\lt\\alpha\\lt2$?",
        "What changes if a fraction of the gap is lost each night?"
      ],
      "source": {
        "label": "Nair, Wierman & Zwart — The Fundamentals of Heavy Tails, Theorem 7.4 (maximum of a random walk with negative drift)",
        "url": "https://adamwierman.com/wp-content/uploads/2021/05/book-05-11.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "tail-vn-q2",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A widely used recommendation for data with price limits: drop the limit days before you estimate betas and volatilities, because the remaining days are clean observations. The chapter on price limits recommends it for betas and calls the result less biased.</p><p>Judge the recommendation for (a) volatility, (b) beta. Which days would you keep, and what would you do with them?</p>",
      "whyItMatters": "Dropping observations because of their outcome is one of the most common silent errors in return data. The lesson contains a rule that also drops days and is safe. The difference is worth stating exactly.",
      "hints": [
        "Selection by what is known the evening before, or by today's outcome?",
        "Is the day after a limit day a clean observation?",
        "For beta: which stock-specific moves make a limit day likely when the market is up?"
      ],
      "keyPoints": [
        "Free days are selected by their own outcome. Conditional on being free, the true move is cut off in both tails, so volatility is too small whatever the sample size.",
        "A free day after a limit run is not clean at all: its return contains the last part of the hidden gap.",
        "For beta, truncation by the dependent variable biases the slope towards zero in the usual linear model with symmetric noise: on days with a high market return, large positive residuals are removed. “Less biased” than all days depends on the case and was not shown by executed code in the chapter.",
        "Safe rule: select restart days, keep the limit days among them, and treat them as censored, for beta by a Tobit regression on the market return.",
        "A simple alternative uses totals: replace a run and its closing free day by one observation, with the market return over the same days."
      ],
      "followUps": [
        "The totals of runs have different lengths. What does this do to the errors of the regression?",
        "Would dropping the day after a limit day as well repair the volatility estimate?"
      ],
      "source": {
        "label": "Nguyen — Applying Tidy Finance with Python to Vietnam, ch. 39, practical recommendations",
        "url": "https://mikenguyen13.github.io/tidy_finance_vn/55_price_limits_and_volatility.html",
        "relation": "motivated by"
      }
    },
    {
      "id": "tail-vn-q3",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>“A price limit can only make measured one-day risk smaller. Every return is cut, none is made larger.” Construct a market in which the observed one-day $95\\%$ VaR is larger than the true one, with all of the gap carried over. Give the numbers. Then say for which risk measures and horizons the claim is true.</p>",
      "whyItMatters": "People expect the bias of a limit to have one sign. For a quantile inside the limit it has the other one.",
      "hints": [
        "Use one rare shock, larger than the limit, and nothing else.",
        "On how many days does one shock show up?"
      ],
      "keyPoints": [
        "Limit $7$. True loss $15$ with probability $4\\%$ a day, otherwise $0$. The true $95\\%$ VaR is $0$.",
        "Each shock shows up as losses of $7$, $7$ and $1$. Neglecting overlaps, about $8\\%$ of days have an observed loss of $7$: the observed $95\\%$ VaR is $7$.",
        "The largest observed loss is $7$ against $15$: at $99\\%$ the true VaR is $15$, the observed one $7$.",
        "True in general: the one-day variance around $\\mu$ of a clipped move without carry-over is smaller, and no observed quantile exceeds the limit. Quantiles inside the limit can move either way.",
        "For long horizons the totals agree up to the last gap, so the bias disappears in relative size."
      ],
      "followUps": [
        "What happens to the observed one-day ES at 95% in this example?",
        "Does volatility clustering in the true moves make the effect larger or smaller?"
      ],
      "source": {
        "label": "Das (August 2026) — Retained hidden excess generates memory in price-limited markets",
        "url": "https://arxiv.org/abs/2608.08625",
        "relation": "motivated by"
      }
    },
    {
      "id": "tail-vn-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>According to press reports, on 28 December 2026 the 299 listed stocks of HNX moved to HOSE, and their daily limit went from ±10% to ±7%. Suppose the limit only delays prices: true moves keep their law, with tail index about $3$, and every gap is carried over.</p><p>Write down, before any data come in, what should happen to (a) the number of new limit-down runs, (b) daily volatility, (c) the first autocorrelation, (d) the volatility of 20-day returns. Then name an outcome that would refute the assumption.</p>",
      "whyItMatters": "A rule change with a known date is as close to an experiment as a market gives you. It is only useful if the prediction is written down first.",
      "hints": [
        "Runs start with a move beyond the limit from a free day. How does $\\bar F$ scale?",
        "Which quantities of the lesson depend on the limit and which do not?",
        "What else changes on the same day?"
      ],
      "keyPoints": [
        "In logs the limits are $10.54\\%$ and $7.26\\%$. For $\\bar F(x)\\propto x^{-3}$ the frequency of a first limit-down day rises by $(10.54/7.26)^3\\approx3.1$.",
        "Daily volatility falls, by more for volatile stocks. The first autocorrelation rises.",
        "The volatility of 20-day returns changes little, because the totals do not depend on the limit.",
        "Refuting outcomes: 20-day volatility falls clearly (moves disappear, less is carried over), or limit days rise by much more than the factor 3 (the limit attracts prices or changes trading).",
        "Confounders: a new trading venue, other investors, index membership, and the season. A control group is needed: stocks that were on HOSE before.",
        "The factor uses a pure power tail down to the limit. For a quiet stock the limit lies further out in the tail, for a volatile one the approximation is rough."
      ],
      "followUps": [
        "How many stock-days are needed to tell a factor of 3 from a factor of 5, if limit days cluster across stocks?",
        "Which of the four predictions would you trust most as a test, and why?"
      ],
      "source": {
        "label": "VietNamNet, 28 December 2026 (in Vietnamese), report on the move of 299 stocks",
        "url": "https://vietnamnet.vn/hose-don-712-ma-quy-mo-moi-co-phieu-nao-hut-tien-phien-28-12-2589166.html",
        "relation": "motivated by"
      }
    },
    {
      "id": "tail-vn-q5",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>After limit-down runs a stock in your sample tends to rise in the following week. A colleague proposes to buy at the first free close after a run of at least two limit-down days. Design the study that decides whether this is (i) an overreaction caused by the limit, (ii) a reward for bearing risk, or (iii) an artefact of the data. State the return you would measure, the comparison group, the trading assumption and the reason that would make you stop.</p>",
      "whyItMatters": "Limits create patterns in returns by pure arithmetic. A study that does not remove these first will find a strategy in any simulated market.",
      "hints": [
        "In the model of the lesson, what is the expected return after the first free close?",
        "Compare with stocks that fell as much without a limit, for instance over several free days.",
        "Could you have bought? Which prices are not trades?"
      ],
      "keyPoints": [
        "Null model: with full carry-over the price at the first free close is the true price, and later returns have mean μ. Continuation belongs inside the run, none after it. So the return must start at the first free close, or better at the next open.",
        "The rule “at least two” is known in time. A rule such as “the last day of the run” is not known until the run is over; the first free close must be identified at the close itself, so trading at that close needs an order before the price is known.",
        "Comparison group: stocks with the same total fall and the same volatility before, without a limit day. This separates a reversal after large falls in general from an effect of the limit.",
        "Risk: volatility after a run is high, and losses on these trades come together in market falls. Cluster by date and report the worst weeks.",
        "Artefacts: stale floor prices, ex-dividend days, wide limits after a halt, stocks that later disappear from the data.",
        "Stopping rule fixed in advance: for instance no trade if the effect in the comparison group is as large, or if it rests on fewer than a stated number of separate market episodes."
      ],
      "followUps": [
        "How would you use a change of the limit from 10% to 7% in this study?",
        "What is the capacity of the trade, given the volume at the first free close?"
      ],
      "source": {
        "label": "Own design question, using the model of the first lesson",
        "url": "https://arxiv.org/abs/2608.08625",
        "relation": "original"
      }
    },
    {
      "id": "tail-vn-q6",
      "type": "debate",
      "difficulty": 2,
      "prompt": "<p>Should a stock exchange keep a tight daily price limit for single stocks, such as ±7%? Defend one side with evidence, then say what observation would change your mind. Keep apart a daily limit, a pause of some minutes, and a halt of the whole market.</p>",
      "whyItMatters": "A risk manager in such a market has to form a view on whether a limit calms a crash or only postpones it, because it decides how a locked stock is marked and how fast one sells near the limit.",
      "hints": [
        "Who gains if a price stops at the upper limit and everybody expects it to go on tomorrow?",
        "Evidence on pauses is not evidence on daily limits.",
        "What does a limit do to somebody with a margin call?"
      ],
      "keyPoints": [
        "Mechanically, a daily limit with full carry-over changes no total move. Any benefit must come from a change in behaviour or from protecting intermediaries for a day.",
        "Against: large investors in Shenzhen buy at the upper limit and sell the next day; the limit creates a predictable pattern that they use against others.",
        "For: a pause gives time for orders on the other side to arrive; in Tokyo volatility falls and spreads narrow after single-stock pauses. The benefit is smaller for volatile stocks with recent losses in a market downturn, the case one cares about most.",
        "The two sides study different tools. A pause ends on the same day; a daily limit can lock a stock for several days.",
        "Observation that would decide more: a change of the band by rule, with a control group, looking at multi-day volatility and at volume, not at one-day volatility, which falls by construction."
      ],
      "sides": [
        {
          "position": "A daily limit does harm: it delays the price, gives large traders a predictable next day, and takes away the exit when it is needed.",
          "refs": [
            {
              "label": "Chen, Gao, He, Jiang & Xiong (NBER 24014) — Daily Price Limits and Destructive Market Behavior (abstract)",
              "url": "https://www.nber.org/papers/w24014"
            }
          ]
        },
        {
          "position": "An interruption helps: it stops trading while the book is empty, lets orders arrive on the other side, and lowers volatility afterwards.",
          "refs": [
            {
              "label": "Kasahara & Yamada (April 2026) — Effectiveness of Trading Pauses: Evidence from the Tokyo Stock Exchange",
              "url": "https://www.jpx.co.jp/english/corporate/research-study/working-paper/JPXWP_Vol52e.pdf"
            }
          ]
        }
      ],
      "followUps": [
        "If a limit is kept, should it widen after a locked day, as in Tokyo? What does the table of run probabilities say?",
        "Which investors would pay most to have the limit removed?"
      ],
      "source": {
        "label": "Chen, Gao, He, Jiang & Xiong — Daily Price Limits and Destructive Market Behavior",
        "url": "https://www.nber.org/papers/w24014",
        "relation": "motivated by"
      }
    },
    {
      "id": "tail-vn-q7",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>Three situations in which a reported return is not the return of the day: a stock at its price limit; a small stock that did not trade, marked at its last price; a private fund whose value is appraised and moves slowly. Which of them is the model of the first lesson, with which change? For each, say what happens to daily variance, autocorrelation, long-run variance and beta, and what the counterpart of a restart day is.</p>",
      "whyItMatters": "Once you see “the total is right, the day is wrong” in one place you find it in many. The same remedies carry over, and so do the same traps.",
      "hints": [
        "In all three the reported price is the true price minus a gap.",
        "For which of them do you see when the gap is zero?",
        "Is the size of the gap a function of the size of the move?"
      ],
      "keyPoints": [
        "Common form: observed price = true price − gap. If the gap stays bounded in law, long-run variance is right and daily variance is moved into autocovariances.",
        "Limit: nonlinear, only large moves are delayed. The gap is zero on free days, and these are visible.",
        "No trading: the gap collects all moves since the last trade, small and large. A day with a trade near the close resets it. Beta on same-day market returns is too low, and lagged market returns pick up the rest.",
        "Appraisal: the observed return is a weighted average of present and past true returns. It never resets, so there is no restart day, and the weights must be estimated.",
        "Limits also clip the measured beta on days of large market moves, and lagged betas appear for the same reason."
      ],
      "followUps": [
        "What is the effect of each on the Sharpe ratio computed from daily or monthly data?",
        "Which of the three distorts tail dependence with the market most?"
      ],
      "source": {
        "label": "Own question connecting the first lesson with stale and smoothed prices",
        "url": "https://arxiv.org/abs/2608.08625",
        "relation": "original"
      }
    }
  ],
  "problems": [
    {
      "id": "tail-vn-x1",
      "title": "The variance a limit hides, for exponential tails",
      "points": 10,
      "difficulty": 1,
      "source": {
        "label": "Nguyen — ch. 39, §39.4 Variance bias from censoring (there by simulation, normal case)",
        "url": "https://mikenguyen13.github.io/tidy_finance_vn/55_price_limits_and_volatility.html",
        "relation": "motivated by"
      },
      "stem": "<p>True daily moves have a symmetric exponential law: $\\Pr(|X|\\gt x)=e^{-x/b}$. The daily volatility is $\\sigma=3.5\\%$. The limit is $c=7\\%$ on both sides. (Simple symmetric limits, no logs.)</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Find $\\sigma$ in terms of $b$, and $\\mathbb E\\min(X^2,c^2)$ in closed form.",
          "hints": [
            "$\\mathbb E\\min(X^2,c^2)=\\int_0^c2x\\Pr(|X|\\gt x)dx$."
          ],
          "solution": "<p>$\\sigma^2=\\int_0^\\infty2xe^{-x/b}dx=2b^2$. Integrating by parts up to $c$,</p>$$\\int_0^c2xe^{-x/b}dx=2b^2\\Big(1-\\big(1+\\tfrac cb\\big)e^{-c/b}\\Big).$$",
          "rubric": [
            {
              "pts": 1,
              "item": "σ² = 2b²"
            },
            {
              "pts": 3,
              "item": "Closed form with derivation"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Compute the ratio of clipped to true variance and compare it with the normal case at the same volatility, 0.92.",
          "hints": [
            "$c/b=2\\sqrt2$."
          ],
          "solution": "<p>$b=3.5/\\sqrt2=2.475$ and $c/b=2.828$. $(1+2.828)e^{-2.828}=3.828\\times0.0591=0.226$. The ratio is $0.774$. The clipped volatility is $\\sqrt{0.774}=0.880$ of the true one: $12\\%$ too low instead of $4\\%$. More of the variance lies beyond two standard deviations.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "0.774"
            },
            {
              "pts": 1,
              "item": "Comparison and reason"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "For another stock you measure a daily variance of $9.0$ (in %²) and autocorrelations $0.10$, $0.04$, $0.02$, then nothing. Estimate the volatility of the true moves. Name the assumption that carries the answer.",
          "hints": [
            "$\\sigma^2=\\gamma_0(1+2\\sum\\rho_k)$."
          ],
          "solution": "<p>$9.0\\,(1+2\\times0.16)=11.88$, so $\\sigma=3.45\\%$ instead of $3.0\\%$. The assumption is that all of the hidden gap is carried over and that the true moves are uncorrelated. If the autocorrelation has another source, for instance slow news or stale prices, the figure still estimates long-run volatility, but not the volatility of a daily shock.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "11.88 and 3.45%"
            },
            {
              "pts": 1,
              "item": "Full carry-over and uncorrelated true moves"
            }
          ]
        }
      ],
      "takeaway": "The heavier the tail, the more a limit hides. The autocovariances give it back."
    },
    {
      "id": "tail-vn-x2",
      "title": "Reading a locked week",
      "points": 12,
      "difficulty": 1,
      "source": {
        "label": "Vietnam Exchange, Decision 17/QĐ-HĐTV (2022), Article 31: rounding of ceiling and floor",
        "url": "https://mbs.com.vn/files/uploads/2025/04/17_qd-hdtv_quy-che-niem-yet-va-giao-dich-ck-niem-yet.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>A HOSE stock with a tick of $50$ dong closes at $20{,}000$ on Monday, a free day. The next closes are $18{,}600$, $17{,}300$, $16{,}100$ and $15{,}900$. The daily limit is $7\\%$. The floor is rounded up to the tick, and each floor is computed from the last close.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the floor price of each of the four days and mark the limit-down days. What are the simple returns?",
          "hints": [
            "0.93 times the last close, rounded up to a multiple of 50."
          ],
          "solution": "<p>Floors: $18{,}600$; $17{,}298\\to17{,}300$; $16{,}089\\to16{,}100$; $14{,}973\\to15{,}000$. The first three closes are at the floor, the last one is free. Returns: $-7.00\\%$, $-6.99\\%$, $-6.94\\%$, $-1.24\\%$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Four floors with rounding"
            },
            {
              "pts": 1,
              "item": "Three limit days"
            },
            {
              "pts": 1,
              "item": "Returns"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Your code flags a limit-down day if the return is at most −6.99%. Which days does it miss? What happens to a Tobit fit on restart days if a limit day is missed in this way?",
          "hints": [
            "Look at the unrounded returns: −6.9892% and −6.9364%."
          ],
          "solution": "<p>It flags only the first day; $-6.989\\%$ and $-6.936\\%$ are above the bound. Two errors follow. The missed days enter as ordinary observed returns near $-7\\%$, so the tail looks as if it ended there. And the day after a missed limit day is taken for a restart day, although it still contains a gap. Compare the close with the computed floor instead.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Both later days are missed"
            },
            {
              "pts": 2,
              "item": "Both consequences: wrong density term and wrong restart days"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "What do the data say about the true move on Tuesday? Give what is certain in the model with full carry-over, and the value if no other news came during the week.",
          "hints": [
            "Total log return from Monday to Friday; the conditions $S_j\\le$ sum of the limit returns."
          ],
          "solution": "<p>Certain: the true move on Tuesday was at least as large as the limit, that is at most $\\log0.93=-7.26\\%$ in logs, and the true total over the four days is $\\log(15{,}900/20{,}000)=-22.9\\%$ (simple: $-20.5\\%$). Nothing more is certain: Tuesday's shock could have been smaller than the total, with further bad news on the next days. Without other news Tuesday's move was the whole $-22.9\\%$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "At most −7.26% in logs"
            },
            {
              "pts": 1,
              "item": "Total −22.9% or −20.5% simple"
            },
            {
              "pts": 1,
              "item": "One-shock case, and that it is an assumption"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "An event study measures the reaction to news published on Tuesday morning over one day. What does it report, and what should it report?",
          "hints": [
            "Window until the first free close."
          ],
          "solution": "<p>It reports $-7.0\\%$. The window must run to the first free close, Friday: $-20.5\\%$, compared with the market over the same four days. The end of the window depends on the outcome, so the same rule must be applied to all events, and events with longer windows carry more noise.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "−7% against −20.5%"
            },
            {
              "pts": 1,
              "item": "Same rule for all events, or noise of longer windows"
            }
          ]
        }
      ],
      "takeaway": "Find limit days from floor prices, not from returns, and measure from free day to free day."
    },
    {
      "id": "tail-vn-x3",
      "title": "Half of the gap is gone by morning",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Das (August 2026), §II and §IV–V",
        "url": "https://arxiv.org/abs/2608.08625",
        "relation": "adapted from"
      },
      "stem": "<p>Only a fraction $\\lambda$ of the gap survives the night: $R_t=\\operatorname{clip}(\\lambda G_{t-1}+X_t)$, $G_t=\\lambda G_{t-1}+X_t-R_t$, limit $7$ on both sides (in %, no logs). Shocks are rare, so look at one shock $-y$ with no other moves.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "$y=30$, $\\lambda=\\frac12$. Write down the observed returns and their sum. Compare with $\\lambda=1$.",
          "hints": [
            "Halve the gap each night before you clip."
          ],
          "solution": "<p>Day 1: $-7$, gap $-23$. Day 2: wanted $-11.5$, observed $-7$, gap $-4.5$. Day 3: $-2.25$, gap $0$. Sum $-16.25$. With $\\lambda=1$: $-7,-7,-7,-7,-2$, sum $-30$. With $\\lambda=\\frac12$ nearly half of the fall never appears in the prices.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Path −7, −7, −2.25"
            },
            {
              "pts": 1,
              "item": "Sum −16.25 against −30"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Show that the shock gives at least $k$ limit-down days if and only if $y\\ge7B_{k-1}$ with $B_j=\\sum_{m=0}^j\\lambda^{-m}$. Compute the thresholds for $k=1,2,3$ at $\\lambda=\\frac12$.",
          "hints": [
            "Go backwards: which gap is needed tonight for a limit close tomorrow?"
          ],
          "solution": "<p>Let $y_k$ be the smallest move wanted on a day that leads to $k$ limit days from this day on. $y_1=7$. For $k$ days the gap $y-7$ of tonight must satisfy $\\lambda(y-7)\\ge y_{k-1}$, so $y_k=7+y_{k-1}/\\lambda$. By induction $y_k=7\\sum_{m=0}^{k-1}\\lambda^{-m}$. For $\\lambda=\\frac12$: $7,\\ 21,\\ 49$.</p>",
          "rubric": [
            {
              "pts": 3,
              "item": "Recursion and induction"
            },
            {
              "pts": 1,
              "item": "7, 21, 49"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "With a Pareto tail of index $3$ above $7$, compute the probability of a second limit day after the first, and of a third after the second. What is the limit for long runs, and what is it for $\\lambda=1$?",
          "hints": [
            "Ratios of thresholds to the power 3."
          ],
          "solution": "<p>$(7/21)^3=0.037$ and $(21/49)^3=0.079$. In general $(B_{k-1}/B_k)^3\\to\\lambda^3=0.125$. For $\\lambda=1$ the ratios are $(\\frac k{k+1})^3=0.125,\\ 0.296,\\dots$ and tend to $1$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "0.037 and 0.079"
            },
            {
              "pts": 1,
              "item": "Limits λ³ and 1"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "In your data the probability of one more limit day is 0.17 after one, 0.30 after two and 0.42 after three days. What do you conclude about λ, and what else could produce the pattern?",
          "hints": [
            "Compare with both columns."
          ],
          "solution": "<p>With one shock and index $3$ this is the pattern of $\\lambda$ near $1$; $\\lambda=\\frac12$ would give values below $0.125$. Volatility clustering or news that arrives in several parts also raise these probabilities, so the numbers do not prove full carry-over. A heavier tail (smaller index) would do the same for a smaller $\\lambda$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "λ near 1"
            },
            {
              "pts": 1,
              "item": "An alternative explanation"
            }
          ]
        }
      ],
      "takeaway": "The continuation of runs measures the product of two things: how heavy the tail is and how much of the gap survives."
    },
    {
      "id": "tail-vn-x4",
      "title": "What two shortcuts cost: a market that is a queue",
      "points": 15,
      "difficulty": 3,
      "source": {
        "label": "Nair, Wierman & Zwart — The Fundamentals of Heavy Tails, ch. 7 (random walks with negative drift)",
        "url": "https://adamwierman.com/wp-content/uploads/2021/05/book-05-11.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Daily losses $X_t$ are exponential with mean $b$; there are no gains. The daily loss limit is $\\ell\\gt b$ and the whole gap is carried over: $G_t=(G_{t-1}+X_t-\\ell)^+$, where $G$ is now the hidden loss. You estimate $b$. As in the lesson, the exact likelihood gives $\\hat b=$ total loss / all days.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Show that the stationary gap has $\\Pr(G\\gt g)=\\rho e^{-(1-\\rho)g/b}$ for $g\\ge0$, where $\\rho\\in(0,1)$ solves $\\rho=e^{-(1-\\rho)\\ell/b}$. Which share of days is limit days?",
          "hints": [
            "Condition on $G_{t-1}$ and use the exponential tail of $X_t$ when $G_{t-1}\\le g+\\ell$.",
            "Write $\\theta=(1-\\rho)/b$ and check the equation for $\\Pr(G_t\\gt g)$."
          ],
          "solution": "<p>Let $G_{t-1}$ have the stated law: an atom $1-\\rho$ at zero and density $\\rho\\theta e^{-\\theta h}$, with $\\theta=(1-\\rho)/b$. Put $z=g+\\ell$. Then</p>$$\\Pr(G_t\\gt g)=\\Pr(G_{t-1}+X_t\\gt z)=(1-\\rho)e^{-z/b}+\\int_0^z\\rho\\theta e^{-\\theta h}e^{-(z-h)/b}dh+\\rho e^{-\\theta z}.$$<p>As $\\frac1b-\\theta=\\frac\\rho b$, the integral is $\\rho\\theta\\frac b\\rho(e^{-\\theta z}-e^{-z/b})=(1-\\rho)(e^{-\\theta z}-e^{-z/b})$. The sum is $e^{-\\theta z}=e^{-\\theta\\ell}e^{-\\theta g}=\\rho e^{-\\theta g}$. So the law is stationary. A root in $(0,1)$ exists because $\\rho\\mapsto e^{-(1-\\rho)\\ell/b}$ is convex, positive at $0$, equal to $1$ at $1$ and has slope $\\ell/b\\gt1$ there. A day is a limit day exactly if it leaves a positive gap: the share is $\\rho$.</p>",
          "rubric": [
            {
              "pts": 3,
              "item": "Stationarity computation"
            },
            {
              "pts": 1,
              "item": "Root in (0,1) because ℓ > b"
            },
            {
              "pts": 1,
              "item": "Share of limit days is ρ"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Tobit on all days gives $\\hat b_T=$ total loss / free days. To what does it converge? Give the number for $\\ell/b=2$.",
          "hints": [
            "The mean observed loss per day in the stationary state is $b$."
          ],
          "solution": "<p>Observed and true totals differ only by the last gap, so total loss per day tends to $b$. Free days have the share $1-\\rho$. Hence $\\hat b_T\\to b/(1-\\rho)$. For $\\ell/b=2$: $\\rho=e^{-2(1-\\rho)}$ has the root $\\rho=0.203$, and the factor is $1.255$. More data do not help. For $b=3.5$ and $\\ell=7$ the limit is $4.39$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "b/(1−ρ) with reason"
            },
            {
              "pts": 1,
              "item": "ρ = 0.203, factor 1.255"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Tobit on restart days is consistent. Compare its asymptotic variance with that of the exact estimator, for $\\ell/b=2$. (Fisher information about $b$ in one observation $\\min(X,\\ell)$ is $(1-e^{-\\ell/b})/b^2$.)",
          "hints": [
            "What share of days are restart days?",
            "Exact: information 1/b² per day."
          ],
          "solution": "<p>The exact estimator is, up to the last gap, the mean of the $X_t$: variance $b^2/n$. Restart days follow free days, so their share is $1-\\rho=0.797$. Each has information $(1-e^{-2})/b^2=0.865/b^2$. Together $0.689\\,n/b^2$. The variance is larger by $1/0.689=1.45$ and the standard error by $20\\%$. That is the price for not trusting the carry-over.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Exact: b²/n"
            },
            {
              "pts": 1,
              "item": "Share 1−ρ"
            },
            {
              "pts": 2,
              "item": "0.689 and 20%"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Find $\\Pr(\\text{limit day}\\mid\\text{limit day yesterday})$ for $\\ell/b=2$ without an integral, and compare with $\\Pr(X\\ge\\ell)$. Does it depend on how long the run already is?",
          "hints": [
            "Balance: $\\rho=(1-\\rho)p+\\rho\\pi$ with $p=e^{-\\ell/b}$.",
            "What is the law of the gap, given a limit day after any history?"
          ],
          "solution": "<p>In the stationary state $\\rho=(1-\\rho)p+\\rho\\pi$, so $\\pi=(0.2032-0.7968\\times0.1353)/0.2032=0.469$, against $p=0.135$. After a first limit day the gap is exponential with mean $b$ (no memory), and the probability of a second one is $\\Pr(G+X\\ge\\ell)=(1+2)e^{-2}=0.406$. After longer runs it is higher: the first shocks have left more. So it depends on the length, but mildly: with an exponential tail runs come from several moderate losses, not from one huge one.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "π = 0.469 from the balance equation"
            },
            {
              "pts": 1,
              "item": "Depends on the length, with a reason"
            }
          ]
        }
      ],
      "takeaway": "Counting one shock several times gives a bias that no sample removes. Selecting restart days costs only precision, here 20% in the standard error."
    },
    {
      "id": "tail-vn-x5",
      "title": "Three stocks, one exit",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Brigo & Nordio (2010) — Liquidity-adjusted Market Risk Measures with Stochastic Holding Period",
        "url": "https://arxiv.org/abs/1009.3760",
        "relation": "motivated by"
      },
      "stem": "<p>You hold $10$ billion dong in each of three stocks with average daily turnover $25$, $5$ and $2$ billion. You take at most $20\\%$ of the volume and sell each stock in equal daily pieces at the close. The daily losses are independent across stocks and days, with the same tail $\\bar F(x)\\sim Kx^{-3}$. Use the one-jump rule.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Days to exit for each stock, and the share of the book that is sold after five days.",
          "hints": [
            "Capacity per day is 5, 1 and 0.4 billion."
          ],
          "solution": "<p>$10/5=2$, $10/1=10$ and $10/0.4=25$ days. After five days: stock A is gone ($10$), B sold $5$, C sold $2$. Together $17$ of $30$ billion, $57\\%$. The average over the stocks, $12.3$ days, describes none of them.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "2, 10, 25 days"
            },
            {
              "pts": 1,
              "item": "57%"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Show $\\sum_{i=1}^n(i/n)^3=\\frac{(n+1)^2}{4n}$ and evaluate it for the three stocks. Which feature of the formula matters for long exits?",
          "hints": [
            "$\\sum i^3=(n(n+1)/2)^2$."
          ],
          "solution": "<p>$\\frac1{n^3}\\cdot\\frac{n^2(n+1)^2}4=\\frac{(n+1)^2}{4n}$. Values: $1.125$, $3.025$, $6.76$. For large $n$ it is about $n/4$: the chance of a large loss during the exit grows in proportion to the number of days, with a quarter of the weight of a full position.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Proof"
            },
            {
              "pts": 1,
              "item": "Three values"
            },
            {
              "pts": 1,
              "item": "Growth like n/4"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "By which factor does a far-out loss quantile of the book exceed that of holding all three for one day? Which share of the tail probability belongs to stock C? By how much does the exit capacity of C understate its importance?",
          "hints": [
            "Weights enter as amounts to the power 3; the amounts are equal here."
          ],
          "solution": "<p>Sum $1.125+3.025+6.76=10.91$ against $3$ for one day. The quantile factor is $(10.91/3)^{1/3}=1.54$. Stock C has the share $6.76/10.91=62\\%$ of the tail probability with one third of the money. Its share of the daily selling capacity is $0.4/6.4=6\\%$. The least liquid stock is most of the risk of the exit.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "1.54"
            },
            {
              "pts": 1,
              "item": "62%"
            },
            {
              "pts": 1,
              "item": "Comparison with money or capacity"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "The position in C is cut to 5 billion before the crisis. What happens to the exit tail of the book?",
          "hints": [
            "13 days; amounts to the power 3."
          ],
          "solution": "<p>$5/0.4=12.5$, so $13$ days. In units of $10$ billion the weight is $(\\frac12)^3\\times\\frac{14^2}{52}=\\frac{3.77}8=0.47$ (thirteen equal pieces). The sum falls from $10.91$ to $4.62$ and the quantile by a factor $(4.62/10.91)^{1/3}=0.75$. Cutting one sixth of the book removes one quarter of its exit loss.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "0.47 and 4.62"
            },
            {
              "pts": 1,
              "item": "Factor 0.75"
            }
          ]
        }
      ],
      "takeaway": "In an exit the tail belongs to the position that leaves last. Cubes make it more extreme than its money."
    },
    {
      "id": "tail-vn-x6",
      "title": "Cash behind a short future",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "PHS — margin parameters for derivatives (undated, read 31 December 2026; check the current ones)",
        "url": "https://phs.vn/en/products/management-parameters-12",
        "relation": "motivated by"
      },
      "stem": "<p>You are short index futures with a value of $100$ (billion dong) against a stock book of the same size. The initial margin is $17\\%$ of the current contract value. Your futures account holds cash $A$. Gains and losses are paid in cash every day. Define usage after that payment: $U=$ initial margin on the new contract value / cash left in the account. Assume that the broker asks for money at $85\\%$ and closes contracts at $90\\%$. (Levels of this size are published by one broker; another one shows $80\\%$, $90\\%$ and $100\\%$. Brokers compute usage during the day as (initial margin + loss not yet paid) / collateral, which gives nearly the same numbers here: $4.7\\%$ instead of $5.1\\%$ in part a. Collateral may include discounted securities. All of this is as read on 31 December 2026 on undated pages: read your own contract.)</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "The index rises by a fraction $x$. Find the $x$ at which $U=90\\%$, for $A=25$.",
          "hints": [
            "Required $17(1+x)$, cash $A-100x$."
          ],
          "solution": "<p>$17(1+x)=0.9(A-100x)$ gives $x=\\frac{0.9A-17}{107}$. For $A=25$: $x=5.5/107=5.1\\%$. Usage starts at $17/25=68\\%$, which looks comfortable, and one strong day, still inside the daily limit of $7\\%$, ends it.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Formula"
            },
            {
              "pts": 1,
              "item": "5.1%"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "How much cash keeps usage below 90% after two limit-up days of 7%?",
          "hints": [
            "$x=1.07^2-1$."
          ],
          "solution": "<p>$x=14.49\\%$: $0.9A=17+107\\times0.1449=32.5$, so $A=36.1$. More than a third of the hedged amount lies idle. The lesson's $34$ was the bare need without the broker's threshold.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "14.49%"
            },
            {
              "pts": 2,
              "item": "36.1"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "One limit-up day with A = 25. What is usage at the close? Compare the cash needed to return to 85% with the share of contracts that must be closed instead.",
          "hints": [
            "Cash 18, required 18.19."
          ],
          "solution": "<p>Cash $25-7=18$. Required $17\\times1.07=18.19$. Usage $101\\%$. To reach $85\\%$ by cash: $18.19/0.85-18=3.4$. By closing contracts: a fraction $f$ with $18.19(1-f)=0.85\\times18=15.3$, $f=15.9\\%$. After that the book is long by about $17$ at the moment when the market has just moved by a full limit.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "101%"
            },
            {
              "pts": 1,
              "item": "3.4"
            },
            {
              "pts": 1,
              "item": "15.9%"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "You decide to sell shares for 3.4 in order to pay. The stocks are not locked. Does it work? What if they are limit-down, as in the lesson? Give a rule for the cash that does not depend on either.",
          "hints": [
            "When does the money arrive?"
          ],
          "solution": "<p>Not in time: the proceeds arrive on T+2, and the call is due before the next session or during it. You need a credit line for two days. If the stocks are limit-down there is not even a sale. Rule: the account and committed credit lines together must cover a move of the index over the whole time that it takes to turn shares into cash: the days until the first free close plus two settlement days. With two limit moves as the scenario this is the amount in part b.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "T+2 is too late"
            },
            {
              "pts": 1,
              "item": "No sale if locked"
            },
            {
              "pts": 1,
              "item": "Rule: horizon = exit plus settlement"
            }
          ]
        }
      ],
      "takeaway": "A hedge is a promise to pay cash. Size the cash for the time it takes to sell the stocks, not for one day."
    }
  ]
});
