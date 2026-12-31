LAB.extend("mt-ol", {
  "questions": [
    {
      "id": "mt-ol-q1",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>From a memo to an investment committee: <em>“We allocate between our 50 strategies with the Hedge algorithm. Over the last ten years the best and the worst strategy were on average 1% apart on a day. We set the learning rate to the value that is optimal for this spread and $T=2520$. The theorem holds for every sequence of returns, without any assumption. Our allocator therefore cannot fall behind the best strategy by more than 7% a year, and the committee can regard this as the maximum loss of the approach.”</em></p><p>The theorem is correct. Find the errors in its use, and write the sentence that could be defended.</p>",
      "whyItMatters": "A guarantee without assumptions sounds like the strongest statement in finance. It is easy to attach it to the wrong quantity.",
      "hints": [
        "Which function of the daily spreads enters the bound? Is it the average?",
        "What is a regret of zero worth if the best strategy loses money?",
        "Compare with the regret of doing nothing."
      ],
      "keyPoints": [
        "The bound contains $\\sum_ts_t^2$ of the <em>future</em> spreads. The average of past spreads is not a bound. Even in the past the root mean square is larger than the mean, and one crisis can double the sum.",
        "Regret is relative. If all strategies lose 20%, the regret may be zero. It is no limit on losses.",
        "The comparator is the best of 50 in hindsight. Being 7% behind a lucky number is not bad, and being close to it is no sign of skill. On coin tosses the whole regret is luck.",
        "Costs: the theorem covers the weighted average of the strategies' returns. The trades that change the weights are not in it.",
        "The number is not small. Equal weights often have a smaller realised regret; in the industry example of the lesson it was 15% a year for equal weights against bounds of 47% and more. So the guarantee is no reason to prefer the allocator.",
        "Defensible: “If on each future day the strategies are at most 1% apart, then before the costs of reallocation, the ten-year sum of our returns is at most 70% below that of the strategy that turns out best.”"
      ],
      "followUps": [
        "Which sequence of returns of your own strategies would make the allocator reach half of its bound? Would you still be in business by then?"
      ],
      "source": {
        "label": "de Rooij et al., Follow the Leader If You Can, Hedge If You Must, §2 and 4",
        "url": "https://arxiv.org/abs/1301.0534",
        "relation": "motivated by"
      }
    },
    {
      "id": "mt-ol-q2",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Your system has three exponential averages: the mean return of a strategy, the beta of a stock, and the log variance of a stock. Someone set all three to a half-life of 63 days, “for consistency”.</p><p>Propose a half-life for each. Work in units of the noise of one daily observation. State for each target how it moves (jumps, drift, random walk), which formula of the lesson you use, what you had to assume, and how you would check it. Use for a first pass:</p><ul><li>mean: in ten years its annual Sharpe ratio jumps twice, by $1$ each time;</li><li>beta: one day's estimate has noise $2$ (stock-specific over market volatility), and the true beta walks by $0.01$ a day;</li><li>log variance: the log of one squared normal return has a standard deviation of $2.22$, and the true value walks by $0.1$ a day.</li></ul>",
      "whyItMatters": "The half-life is the most used and least justified parameter in a quant library.",
      "hints": [
        "An annual Sharpe ratio of $1$ is $1/\\sqrt{252}=0.063$ of a daily standard deviation.",
        "Jumps: $K=\\frac J\\sigma\\sqrt{m/T}$. Random walk: $K=s/\\sigma$.",
        "Also compute the noise that remains in the average, $\\sigma\\sqrt{K/2}$."
      ],
      "keyPoints": [
        "Mean: $K=0.063\\sqrt{2/2520}=0.0018$, a half-life of about 390 days. The remaining noise is $0.030\\sigma$ a day, an annual Sharpe ratio of $0.47$. The estimate is poor at any half-life; a prior is needed more than a tuned average.",
        "Beta: $K=0.01/2=0.005$, about 140 days.",
        "Log variance: $K=0.1/2.22=0.045$, about 15 days.",
        "One half-life for all is therefore wrong by factors of 6, 2 and 4, in different directions. The right scale is set by movement over noise, not by the calendar.",
        "What the formulas ignore: noise that is not constant or independent (then a Kalman gain per day), fat tails of the log of a squared return, mean reversion of volatility, and the end use. Forecasting risk over 21 days needs a different average from tracking today.",
        "Check: score one-step forecasts out of sample on a grid of half-lives by a loss that fits the target, log loss for variances. The curve is flat near its minimum, so choose from a coarse grid and do not re-optimise often."
      ],
      "followUps": [
        "You may keep three half-lives per target and combine them with the method of the third lesson. What does it cost in nats, and what does it gain if you do not know the kind of movement?"
      ],
      "source": {
        "label": "Own question, on the lessons on online gradient descent and the local level model",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "mt-ol-q3",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>You have twelve return forecasts for the same universe. Should the desk standard be equal weights?</p><p>One position: for decades simple averages have done better than estimated weights in empirical work. Weights must be estimated, the gain from optimal weights is small, and the estimation error is larger. The other: Qian, Rolling, Cheng and Yang warn against recommending the simple average for broad use. They distinguish combining for <em>adaptation</em> (do as well as the best candidate) from combining for <em>improvement</em> (do better than all), and say that the puzzle arises in part when a method for one purpose is judged by the other.</p><p>Take a side. Use the price list of the lesson, and say which facts about your twelve forecasts would change your mind.</p>",
      "whyItMatters": "The choice is made in every multi-signal model, mostly by habit.",
      "hints": [
        "Which of the two aims does a regret bound address?",
        "What can twelve forecasts cost in the worst case, in nats? What is the difference between them worth per day?",
        "In the experiment of the lesson, what changed when one forecaster was removed?"
      ],
      "keyPoints": [
        "For equal weights: with forecasts of similar strength the differences are a fraction of $\\rho^2/2$ per bet, and estimated weights mostly follow noise. In the market experiment no combiner was outside the interval of equal weights once the harmful expert had gone.",
        "Against: equal weights never remove anything. With the harmful expert in the list, equal weights lost 9 to 10 nats in a century against slow Hedge at a one-day horizon.",
        "A regret bound addresses adaptation: never much worse than the best single forecast. It does not promise improvement over all. Weights that exploit correlations aim at improvement, and cost the estimation of a covariance matrix.",
        "Price: $\\ln12=2.5$ nats. With 100 effective bets a day at $\\rho=0.03$ the best forecast earns $0.045$ nats a day over zero. Differences of a fifth of that take more than a year to matter. With one asset a day they take a century.",
        "Middle way, close to the proposal of Qian et al.: treat the simple average as one more candidate. With prior $\\frac12$ on it the worst-case price against equal weights is $\\ln2$ nats.",
        "Facts that decide: breadth, spread of quality among the forecasts, whether a forecast can be harmful, and their correlations."
      ],
      "followUps": [
        "Put prior one half on equal weights and share the rest among the twelve. Write the bound against the average and against each forecast."
      ],
      "source": {
        "label": "Qian, Rolling, Cheng & Yang (2015), On the Forecast Combination Puzzle",
        "url": "https://arxiv.org/abs/1505.00475",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Simple averages are the sensible default; estimated weights rarely repay their estimation error",
          "refs": [
            {
              "label": "Wang, Hyndman, Li & Kang (2022), Forecast combinations: an over 50-year review, §2.6, which surveys this evidence and its explanations",
              "url": "https://arxiv.org/abs/2205.04216"
            }
          ]
        },
        {
          "position": "Recommending the simple average for general use is dangerous; the method must fit the purpose",
          "refs": [
            {
              "label": "Qian, Rolling, Cheng & Yang (2015), On the Forecast Combination Puzzle, introduction",
              "url": "https://arxiv.org/abs/1505.00475"
            }
          ]
        }
      ]
    },
    {
      "id": "mt-ol-q4",
      "type": "derive",
      "difficulty": 2,
      "prompt": "<p>A research library holds 200 signals in four families: 2 carry signals, 8 value signals, 40 momentum variants and 150 found by a machine search. You combine density forecasts with the Bayesian mixture.</p><ol><li>Give the worst-case price of each signal under equal priors, and under a prior that is equal across families first and equal within a family second.</li><li>Convert the prices to bets at $\\rho=0.03$.</li><li>The search returns 1,000 further variants. Whose price rises under each prior?</li><li>Suppose all 150 searched signals are practically identical. Which weight does the flat prior give to this one idea on day one?</li><li>Construct a prior for a list that never ends, so that no price ever has to be changed.</li></ol>",
      "whyItMatters": "The prior is where research discipline enters the combination. It is a budget, and the theorem states its currency.",
      "hints": [
        "The price of signal $i$ is $\\ln\\frac1{\\pi_i}$, whatever the other signals are.",
        "$\\sum_{i\\ge1}\\frac1{i(i+1)}=1$."
      ],
      "keyPoints": [
        "Flat: $\\ln200=5.30$ nats for every signal, 11,800 bets.",
        "By family, $\\ln4+\\ln n_f$: carry $2.08$, value $3.47$, momentum $5.08$, search $6.40$ nats; that is 4,600, 7,700, 11,300 and 14,200 bets.",
        "With 1,000 more variants the flat price rises to $\\ln1200=7.09$ for everybody. Under the family prior only the searched signals become more expensive, $\\ln4+\\ln1150=8.43$. The cost of a wide search stays with the search.",
        "Flat prior: 75% of the initial weight is on one idea counted 150 times. Under the family prior it is 25%. The bound against the idea itself is then $\\ln\\frac1{0.75}$ and $\\ln4$: copies share a price.",
        "$\\pi_i=\\frac1{i(i+1)}$ in order of arrival: price $\\ln i+\\ln(i+1)$. New signals never touch old prices. The order must be fixed before the results are seen.",
        "What the prior cannot do: correct a likelihood that was already used in the search. The price counts from the first day after the signal was fixed."
      ],
      "followUps": [
        "A colleague wants to set the priors in proportion to the backtest Sharpe ratios. What does the theorem still guarantee, and what has been lost?"
      ],
      "source": {
        "label": "Orabona, Online Learning, §11.2 (weighted average algorithm with a prior)",
        "url": "https://arxiv.org/abs/1912.13213",
        "relation": "motivated by"
      }
    },
    {
      "id": "mt-ol-q5",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>From a research note: <em>“We combine 50 forecasts of the index return with fixed share. The rate is $\\alpha=\\frac1{21}$, so the weights react within a month. The method has a theoretical guarantee against the best sequence of forecasts with any number of switches. Over ten years of days it beat equal weights by 6 nats of log loss. We chose $\\alpha$ among six values on the same ten years.”</em></p><p>Compute the guarantee for one switch, judge the claim, and say what you would ask for.</p>",
      "whyItMatters": "“Has a guarantee” and “has a useful guarantee” are different statements, and the first is easy to print.",
      "hints": [
        "Insert $N=50$, $T=2520$, $m=1$ in the tracking bound. Which term is large?",
        "What does an annual information ratio of 1 earn in nats in ten years?",
        "What would the bound be with $\\alpha=\\frac1{2520}$?"
      ],
      "keyPoints": [
        "$\\ln50+\\ln(49\\cdot21)+2518\\ln\\frac{21}{20}=3.9+6.9+122.9=133.7$ nats. Nearly all of it is the price of allowing a switch on every day.",
        "An information ratio of 1 earns about $\\frac12$ nat a year, 5 in ten years. The guarantee allows a loss more than twenty times as large. It supports nothing. With $\\alpha=\\frac1{2520}$ the bound is $16.6$.",
        "“Any number of switches” is true and empty: with more switches the comparator is better and the bound larger.",
        "6 nats in 2,520 daily bets is $0.0024$ a day, an information coefficient near $0.07$. That is a large claim for an index. It needs an interval from a block bootstrap and a check of the variance forecasts: with densities, most nats are often won by the variance and not by the mean.",
        "Choosing among six rates in the sample costs at most $\\ln6=1.8$ nats if done honestly: run a mixture over the six and report that. Compare with equal weights and with the best single $\\alpha$ in hindsight.",
        "With this $\\alpha$ the weights forget in weeks. If the gain is real it is a statement about monthly momentum of forecast quality, and this can be tested directly."
      ],
      "followUps": [
        "Put a prior on $\\alpha$ over a grid of ten values. What does the mixture guarantee against the best $\\alpha$ of the grid, and why is this cheaper than any argument about the right one?"
      ],
      "source": {
        "label": "Herbster & Warmuth (1998), Tracking the Best Expert, Corollary 1",
        "url": "https://mwarmuth.bitbucket.io/pubs/J39.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "mt-ol-q6",
      "type": "counterexample",
      "difficulty": 3,
      "prompt": "<p>Three statements about a combiner of strategies. For each give a proof or a counterexample with numbers.</p><ol><li>If its regret against the best single strategy is zero over ten years, it was never much worse than the best strategy over any of the years.</li><li>If its regret is at most $A$ on every interval, its regret against any path with $m$ switches is at most $(m+1)A$.</li><li>If its regret against every path of single strategies is small, it is at least about as good as equal weights.</li></ol>",
      "whyItMatters": "Each regret notion protects against one kind of failure, and reports tend to quote the one that was easy to prove.",
      "hints": [
        "For 1 let the combiner win first and lose later.",
        "For 2 cut the period at the switches.",
        "For 3 use a loss that is convex but not linear, and two strategies that hedge each other."
      ],
      "keyPoints": [
        "1 is false. On each day one of two strategies loses 1 and the other 0, each in half of the days of every year. A combiner that holds the winner every day of the first five years and the loser every day of the last five loses half of the days, as each strategy does. Its regret is zero, and over the last five years it is worse than either by $0.5$ a day. Only the total is controlled.",
        "2 is true. The path is constant on $m+1$ intervals. On each the regret is at most $A$. Add them. This is why interval bounds are the stronger notion.",
        "3 is false for log wealth. Let A gain 20% and B lose 10% on odd days and the reverse on even days. Each single strategy earns $\\frac12\\ln(1.2\\cdot0.9)=0.038$ a day, equal weights earn $\\ln1.05=0.049$. A combiner that always holds only A has zero regret against both single strategies and loses $0.010$ a day against equal weights.",
        "A path with a switch every day may earn $\\ln1.2$ in this market. So small regret against <em>all</em> paths would be enough, and no bound gives it: the price per switch exceeds the gain.",
        "To compete with mixes, the mixes must be among the experts. This is the step from Hedge to the universal portfolio, and its price is the logarithm of a volume in place of $\\ln N$."
      ],
      "followUps": [
        "Add equal weights as one more expert. What does this cost, and which of the three statements does it repair?"
      ],
      "source": {
        "label": "Hazan, Introduction to Online Convex Optimization, §10.2",
        "url": "https://arxiv.org/abs/1909.05207",
        "relation": "motivated by"
      }
    },
    {
      "id": "mt-ol-q7",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>Two assets, 20 years, universal portfolio with the uniform prior. Case A: two share classes of one company, whose return difference has an annual volatility of 1%. Case B: cash and a stock with 40% volatility. Suppose that in each case the best constant mix in hindsight is 100% of one asset, with log wealth flat at that point.</p><p>Write down before calculating: the guaranteed cost with daily and with monthly data; the realised regret in A and B; and the final weight of the better asset.</p>",
      "whyItMatters": "The guarantee depends on the number of periods. The realised cost depends on the variance between the assets, and that does not change with the frequency.",
      "hints": [
        "Guarantee: $\\ln(T+1)$.",
        "Sum the squared return differences: $v=\\sigma_{\\text{diff}}^2\\times$ years.",
        "The wealth-weighted density of the mix $b$ is proportional to $e^{-v(b-b^*)^2/2}$ on $[0,1]$."
      ],
      "keyPoints": [
        "Guarantee: $\\ln5041=8.5$ nats daily, $\\ln241=5.5$ monthly. Finer data make it worse and add nothing.",
        "$v=0.0001\\cdot20=0.002$ in A and $0.16\\cdot20=3.2$ in B, at any frequency.",
        "Regret by the average-mix bound with $b^*=1$: $\\frac v2(\\frac14+\\frac1{12})=\\frac v6$, that is $0.0003$ in A and $0.53$ in B. The exact integral of the parabola gives $0.0003$ and $0.43$.",
        "Mean weight: $0.5001$ in A and $0.62$ in B. After 20 years with a 40% stock the rule has moved from 50% to 62%.",
        "So the rule learns only what $v$ allows. In A nothing is learned and nothing is lost. Where learning would matter, 20 years are short."
      ],
      "followUps": [
        "Which value of $v$ is needed before the final weight exceeds 90%? How many years is that at a tracking volatility of 20%?"
      ],
      "source": {
        "label": "Blum & Kalai (1999), Universal Portfolios With and Without Transaction Costs",
        "url": "https://www.cs.cmu.edu/~avrim/Papers/portfolio.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "mt-ol-q8",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Your desk routes about 40 child orders a day to one of five execution algorithms. Slippage against arrival has a standard deviation of 5 basis points per order and lies within a range of 20 for almost all orders. The head of trading suggests EXP3, “because it needs no assumptions”. Design what you would do in the first year (10,000 orders). Decide between EXP3, a fixed randomised experiment and a rule for stochastic bandits, state what is logged, and say when you would stop.</p>",
      "whyItMatters": "The choice between worst-case and statistical methods is made with one calculation that is seldom done.",
      "hints": [
        "Convert $\\sqrt{2TK\\ln K}$ to basis points per order.",
        "What is the standard error of the difference between two algorithms after 2,000 orders each?",
        "Which assumptions break: independence, equal order mix, no influence of one order on the next?"
      ],
      "keyPoints": [
        "Guarantee of EXP3: $\\sqrt{2\\cdot10^4\\cdot5\\cdot\\ln5}=401$ units of 20 basis points over 10,000 orders, or $0.80$ basis points per order. Differences between good algorithms may be smaller than this.",
        "Fixed experiment, 2,000 orders each: standard error of a difference $5\\sqrt{2/2000}=0.16$ basis points. A difference of $0.4$ is seen at $2.5$ standard errors, before correcting for ten pairs. This rests on stable means and independent orders.",
        "Orders of one parent and one day are dependent. Randomise by parent order and cluster the errors, which can enlarge them considerably. Stratify by size, spread and volatility, or adjust by regression.",
        "Log for every order: the probability of each algorithm at the moment of choice, all features known then, the outcome, and overrides by traders. With positive probabilities a new routing rule can be scored later on the same log.",
        "Plan: randomise with a floor for each algorithm, move weight to the better ones by a pre-stated rule, keep the floor for ever so that a change can be seen. Write down the difference that would matter and stop the test for an algorithm when a sequential test decides.",
        "EXP3 would be right if someone could choose the losses against you. Its other assumption, that your past orders do not change the present losses, is the doubtful one for large orders, and it is also needed by the experiment."
      ],
      "followUps": [
        "One algorithm is excellent in calm markets and poor on days with news. Which of the designs finds this, and what must be in the log?"
      ],
      "source": {
        "label": "Own question, on the bound for EXP3 in Orabona, Theorem 9.1",
        "url": "https://arxiv.org/abs/1912.13213",
        "relation": "original"
      }
    }
  ],
  "problems": [
    {
      "id": "mt-ol-x1",
      "title": "Holding the past winner when the world is stationary",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Own problem, on follow the leader with independent returns",
        "url": "",
        "relation": "original"
      },
      "stem": "<p>Two strategies. The daily difference of their returns (better minus worse) is independent from day to day and normal with mean $\\Delta\\gt0$ and standard deviation $\\sigma$. You hold the strategy with the higher cumulated return so far; on day one you hold half of each. The expected regret is measured against the truly better strategy. $\\Phi$ is the normal distribution function.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "<p>Show that the expected regret over an infinite horizon is approximately $\\frac{\\sigma^2}{2\\Delta}$, and bound the error of the approximation.</p>",
          "hints": [
            "On day $t$ you hold the worse strategy if a sum of $t-1$ normal differences is negative.",
            "$\\int_0^\\infty\\Pr(Z\\gt a\\sqrt t)\\,dt=\\mathbb E\\int_0^\\infty\\mathbf 1(Z\\gt a\\sqrt t)\\,dt$."
          ],
          "solution": "<p>The sum of $k=t-1$ differences is $N(k\\Delta,k\\sigma^2)$ and is negative with probability $\\Phi(-a\\sqrt k)$, $a=\\Delta/\\sigma$. For $k=0$ this formula gives $\\frac12$, which is the half position. Holding the worse one costs $\\Delta$ on average, independently of the choice. So $\\mathbb ER_\\infty=\\Delta\\sum_{k\\ge0}\\Phi(-a\\sqrt k)$.</p><p>The terms decrease in $k$, so the sum lies between the integral and the integral plus its first term $\\frac12$. And $\\int_0^\\infty\\Pr(Z\\gt a\\sqrt t)\\,dt=\\mathbb E\\big[(Z^+)^2\\big]/a^2=\\frac1{2a^2}$. Hence $\\frac{\\sigma^2}{2\\Delta}\\le\\mathbb ER_\\infty\\le\\frac{\\sigma^2}{2\\Delta}+\\frac\\Delta2$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Probability of holding the worse one, and the sum"
            },
            {
              "pts": 1,
              "item": "Integral $\\frac1{2a^2}$"
            },
            {
              "pts": 1,
              "item": "Error at most $\\frac\\Delta2$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "<p>$\\sigma=1\\%$ a day. Evaluate $\\frac{\\sigma^2}{2\\Delta}$ for a gap of 2%, 5% and 10% a year (252 days). Why is the smaller gap more expensive? After how many years is $\\Delta\\sqrt t=\\sigma$ for the 2% gap?</p>",
          "hints": [
            "$\\Delta=0.02/252$ and so on."
          ],
          "solution": "<p>$\\frac{0.0001\\cdot252}{2\\cdot0.02}=0.63$; for 5% it is $0.252$, for 10% $0.126$. A small gap costs less per day but the wrong strategy is held much longer: the time to tell them apart grows with $\\sigma^2/\\Delta^2$, the daily cost only with $\\Delta$.</p><p>$t=\\sigma^2/\\Delta^2=15{,}876$ days, 63 years. The 63% is the total over a time that nobody will see.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Three values"
            },
            {
              "pts": 1,
              "item": "Time against cost per day"
            },
            {
              "pts": 1,
              "item": "63 years"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "<p>Over a finite horizon write $\\mathbb ER_T\\approx\\sigma\\sqrt T\\,g(a\\sqrt T)$ and give $g$ as an integral. Numerically $g$ has its maximum $0.265$ at $1.25$. What are the worst gap and the worst expected regret for $T=2520$ and $\\sigma=1\\%$?</p>",
          "hints": [
            "Substitute $k=Tu$ in the sum."
          ],
          "solution": "<p>$\\mathbb ER_T\\approx\\Delta T\\int_0^1\\Phi(-a\\sqrt{Tu})\\,du$. With $b=a\\sqrt T$, $\\Delta T=\\sigma\\sqrt T\\,b$, so $g(b)=b\\int_0^1\\Phi(-b\\sqrt u)\\,du$.</p><p>Worst gap: $\\Delta=1.25\\cdot0.01/\\sqrt{2520}=0.000249$ a day, 6.3% a year. Worst regret: $0.265\\cdot0.01\\cdot50.2=0.133$, that is 13.3% in ten years or 1.3% a year.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$g$"
            },
            {
              "pts": 1,
              "item": "6.3% a year"
            },
            {
              "pts": 1,
              "item": "13.3% in ten years"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "<p>In the lesson follow the leader had a regret of half a spread a day. With a spread of 1% that is 1,260% in ten years. Here it is at most 13%. Which assumption makes the difference, and is it reasonable for investment styles?</p>",
          "hints": [
            "What does the past winner tell you about tomorrow in each case?"
          ],
          "solution": "<p>Independence with a constant mean. Then the past difference is evidence for the future one, and mistakes become rare. In the lesson's sequence the past winner loses next, always. A real pair of styles may be somewhere between: if their relative return reverses at the horizon at which you rank them, following the leader is systematically wrong. Test for that before you trust the 13%.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Independent differences with a constant mean"
            },
            {
              "pts": 1,
              "item": "Reversal as the danger, with a sensible comment"
            }
          ]
        }
      ],
      "takeaway": "Chasing the winner is harmless when the ranking is stable and ruinous when it alternates. With stable means the worst expected regret grows like $0.27\\,\\sigma\\sqrt T$."
    },
    {
      "id": "mt-ol-x2",
      "title": "One predictor, fitted online",
      "points": 14,
      "difficulty": 3,
      "source": {
        "label": "Orabona, Online Learning, §7.11, specialised to one predictor",
        "url": "https://arxiv.org/abs/1912.13213",
        "relation": "adapted from"
      },
      "stem": "<p>One predictor $z_t$, known before the outcome $y_t$. Let $\\lambda\\gt0$, $S_0=\\lambda$, $S_t=S_{t-1}+z_t^2$ and $b_0=0$, $b_t=b_{t-1}+y_tz_t$. The forecast is $\\hat y_t=\\frac{z_tb_{t-1}}{S_t}$. The loss is $(\\hat y_t-y_t)^2$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "<p>Prove the identity $$\\sum_{t\\le T}(\\hat y_t-y_t)^2-\\min_u\\Big\\{\\sum_{t\\le T}(uz_t-y_t)^2+\\lambda u^2\\Big\\}=\\sum_{t\\le T}\\frac{y_t^2z_t^2}{S_t}-\\sum_{t\\le T}\\frac{\\hat y_t^2z_t^2}{S_{t-1}}.$$</p>",
          "hints": [
            "The minimum is $\\sum_ty_t^2-\\frac{b_T^2}{S_T}$.",
            "Write $\\frac{b_T^2}{S_T}$ as a telescoping sum and express $b_{t-1}$ by $\\hat y_t$."
          ],
          "solution": "<p>The bracket is $u^2S_T-2ub_T+\\sum y_t^2$, with minimum $\\sum y_t^2-\\frac{b_T^2}{S_T}$. So the left side is $\\sum_t(\\hat y_t^2-2y_t\\hat y_t)+\\frac{b_T^2}{S_T}$.</p><p>One step of the telescope: $$\\frac{b_t^2}{S_t}-\\frac{b_{t-1}^2}{S_{t-1}}=\\frac{2b_{t-1}y_tz_t+y_t^2z_t^2}{S_t}-b_{t-1}^2\\,\\frac{z_t^2}{S_tS_{t-1}}.$$ Here $\\frac{b_{t-1}z_t}{S_t}=\\hat y_t$, so the first term is $2y_t\\hat y_t+\\frac{y_t^2z_t^2}{S_t}$ and the last is $\\hat y_t^2\\frac{S_t}{S_{t-1}}$.</p><p>Adding, $-2y_t\\hat y_t$ cancels and $\\hat y_t^2-\\hat y_t^2\\frac{S_t}{S_{t-1}}=-\\frac{\\hat y_t^2z_t^2}{S_{t-1}}$. This is the claim.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "The minimum"
            },
            {
              "pts": 2,
              "item": "The telescoping step"
            },
            {
              "pts": 2,
              "item": "Cancellation and result"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "<p>Let $|y_t|\\le Y$. Deduce that for every $u$ the loss is at most that of $u$ plus $\\lambda u^2+Y^2\\ln\\frac{S_T}\\lambda$.</p>",
          "hints": [
            "$1-x\\le-\\ln x$ with $x=\\frac{S_{t-1}}{S_t}$."
          ],
          "solution": "<p>The second sum of (a) is non-negative and can be dropped. $\\frac{z_t^2}{S_t}=1-\\frac{S_{t-1}}{S_t}\\le\\ln\\frac{S_t}{S_{t-1}}$. The sum over $t$ telescopes to $\\ln\\frac{S_T}{S_0}$. With $y_t^2\\le Y^2$ and the definition of the minimum the claim follows for every $u$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Drop the non-positive part"
            },
            {
              "pts": 2,
              "item": "Logarithm and telescoping"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "<p>The predictor has $\\sum z_t^2=2520$ in ten years of days, $\\lambda=100$, and outcomes lie within $5\\sigma$. The best coefficient is $u=0.03\\,\\sigma$. Compare the worst-case price, the price when the $y_t$ are nearly independent with variance $\\sigma^2$, and the gain of $u$ over the forecast zero.</p>",
          "hints": [
            "In the independent case replace $y_t^2$ by $\\sigma^2$ in $\\sum y_t^2z_t^2/S_t$.",
            "The gain of $u$ over zero is about $u^2\\sum z_t^2$."
          ],
          "solution": "<p>$\\ln\\frac{2620}{100}=3.27$. Worst case: $25\\cdot3.27+100\\cdot0.0009=81.7\\,\\sigma^2$. Independent outcomes: about $3.27\\,\\sigma^2$ (at most), plus $0.09\\,\\sigma^2$. Gain: $0.0009\\cdot2520=2.27\\,\\sigma^2$.</p><p>The worst case is 36 times the gain. Even in the ordinary case ten years do not pay for estimating one coefficient with this $\\lambda$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$81.7\\sigma^2$"
            },
            {
              "pts": 1,
              "item": "About $3.4\\sigma^2$"
            },
            {
              "pts": 1,
              "item": "Gain $2.27\\sigma^2$ and conclusion"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "<p>Which $\\lambda$ would a Bayesian choose who believes that $u$ is about $0.03\\,\\sigma$ in size? Recompute the ordinary price. How does the forecast differ from the usual ridge forecast $\\frac{z_tb_{t-1}}{S_{t-1}}$?</p>",
          "hints": [
            "Ridge with noise variance $\\sigma^2$ and prior $u\\sim N(0,v)$ has $\\lambda=\\sigma^2/v$."
          ],
          "solution": "<p>$\\lambda=\\frac{\\sigma^2}{0.0009\\,\\sigma^2}=1111$. Then $\\ln\\frac{3631}{1111}=1.18$ and $\\lambda u^2=1.0\\,\\sigma^2$, together $2.18\\,\\sigma^2$, just below the gain of $2.27$. Strong shrinkage makes it break even after ten years, and not more.</p><p>$\\hat y_t=\\frac{S_{t-1}}{S_t}\\times$ ridge forecast. It is shrunk further on days with an extreme predictor. For $z_t=3$ and $S_{t-1}=1111$ the factor is $0.992$, so the difference matters only at the start or with many predictors.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\lambda=1111$"
            },
            {
              "pts": 1,
              "item": "$2.18\\sigma^2$ against $2.27\\sigma^2$"
            },
            {
              "pts": 1,
              "item": "Shrinkage factor"
            }
          ]
        }
      ],
      "takeaway": "The cost of learning a coefficient online is the logarithm of how much the data sharpen it, times the squared outcome. A prior of the right size is worth years of data."
    },
    {
      "id": "mt-ol-x3",
      "title": "Which horizon can afford twenty signals?",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Joulani, György & Szepesvári, Online Learning under Delayed Feedback, §3.1 (interleaving)",
        "url": "https://arxiv.org/abs/1306.0686",
        "relation": "motivated by"
      },
      "stem": "<p>Twenty signals, combined as density forecasts by the Bayesian mixture with equal priors. The best one has an information coefficient of $0.03$ per forecast, against a zero forecast. Count $\\rho^2/2$ nats per independent forecast. “Repaid” means that the expected nats of the best signal equal the worst-case regret.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "<p>Forecasts are for one day. How many independent forecasts are needed? How many days with a breadth of 50 independent stocks?</p>",
          "hints": [
            "The price is $\\ln20$."
          ],
          "solution": "<p>$\\ln20=3.00$ nats. $3.00/0.00045=6{,}657$ forecasts. With 50 a day the joint density of a day has 50 times the nats, and the price is paid once: 133 days.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\ln20$"
            },
            {
              "pts": 1,
              "item": "6,657 forecasts"
            },
            {
              "pts": 1,
              "item": "133 days"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "<p>Now the forecasts are for 21 days, made every day for the same 50 stocks, with $\\rho=0.03$ per 21-day forecast. Give the total worst-case regret and the time until it is repaid.</p>",
          "hints": [
            "How many rounds does each interleaved copy play in a year?"
          ],
          "solution": "<p>21 copies: $21\\ln20=62.9$ nats in the sum of overlapping scores. Each copy needs 133 of its own rounds, which are 21 days apart: $2{,}796$ days, 11.1 years. All copies are repaid at the same time.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "62.9 nats"
            },
            {
              "pts": 2,
              "item": "133 rounds of 21 days, 11.1 years"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "<p>The signal is constant over the month, so its expected return is the same each day. Which daily information coefficient corresponds to $0.03$ over 21 days? Score the same signal on one-day returns without interleaving. How long until it is repaid?</p>",
          "hints": [
            "Mean over 21 days in units of $\\sigma\\sqrt{21}$ is $0.03$. Divide the mean by 21."
          ],
          "solution": "<p>The 21-day mean is $0.03\\,\\sigma\\sqrt{21}$, so the daily mean is $\\frac{0.03}{\\sqrt{21}}\\sigma=0.0065\\,\\sigma$, and $\\rho_1=0.0065$. Per day and stock this is $\\frac{0.0009}{2\\cdot21}=0.0000214$ nats. With 50 stocks: $3.00/(50\\cdot0.0000214)=2{,}796$ days. The same 11.1 years.</p><p>Information per unit of time is what counts. The interleaving loses nothing, and daily scoring gains nothing, except that it needs no copies and reacts within a day. The horizon is slow because $\\rho=0.03$ over a month is a much weaker signal than $0.03$ over a day.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\rho_1=0.0065$"
            },
            {
              "pts": 1,
              "item": "11.1 years again"
            },
            {
              "pts": 1,
              "item": "Explanation by information per unit of time"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "<p>The 50 stocks have an effective breadth of 10 because their residuals are correlated. What happens to (a) and (b)? A colleague scores each stock separately as if they were independent. Which part of the theorem still holds for him and which conclusion is wrong?</p>",
          "hints": [
            "Is the product of the 50 densities still a legitimate forecast density?"
          ],
          "solution": "<p>The nats per day fall to a fifth: 666 days and 55 years.</p><p>The product of 50 densities is a density for the vector of returns, though a wrong one. So the regret bound $\\ln20$ holds for his score, for every sequence. But the scores no longer measure independent evidence. The likelihood ratio between signals is overstated by up to a factor of five in the exponent, so the weights move too fast and follow common shocks. The guarantee is relative to a badly specified best expert. Repair: neutralise first, or use a covariance matrix in the density, or a rate of about $\\frac15$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "666 days and 55 years"
            },
            {
              "pts": 1,
              "item": "The bound still holds, as the product is a density"
            },
            {
              "pts": 1,
              "item": "Evidence is overstated; a repair"
            }
          ]
        }
      ],
      "takeaway": "The price $\\ln N$ is the same at every horizon. What differs is how many nats a year a signal earns, and overlapping or correlated forecasts do not add any."
    },
    {
      "id": "mt-ol-x4",
      "title": "Hit rates instead of returns",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Orabona, Online Learning, §7.10.1 and 11.2–11.3, applied to binary outcomes",
        "url": "https://arxiv.org/abs/1912.13213",
        "relation": "motivated by"
      },
      "stem": "<p>Fifty models give a probability $p\\in[0,1]$ that a stock beats its industry. The outcome $y$ is $1$ or $0$. The Brier loss is $(p-y)^2$, the log loss $-\\ln p$ if $y=1$ and $-\\ln(1-p)$ if $y=0$. One model is right with $p=0.53$ always, and the outcomes are independent.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "<p>For which $\\eta$ is the Brier loss exp-concave on $[0,1]$? Give the regret bound for the weighted mean, and, using the result on mixability of the lesson, for the substitution function.</p>",
          "hints": [
            "Condition: $\\eta f'^2\\le f''$.",
            "$[0,1]$ is an interval of half-length $B=\\frac12$."
          ],
          "solution": "<p>$f''=2$, $f'^2=4(p-y)^2\\le4$. So $\\eta\\le\\frac12$, and the bound is $2\\ln N$. This is $8B^2\\ln N$ with $B=\\frac12$, as shifting the interval changes nothing. Mixability: $\\eta\\le\\frac1{2B^2}=2$, and the bound is $\\frac12\\ln N$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "$\\eta\\le\\frac12$ and $2\\ln N$"
            },
            {
              "pts": 2,
              "item": "$\\eta=2$ and $\\frac12\\ln N$"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "<p>Compute the expected gain per bet of the good model over the constant forecast $0.5$, in both losses. How many bets repay the worst-case price for $N=50$ under Brier with the mean, Brier with substitution, and log loss?</p>",
          "hints": [
            "Brier: $\\mathbb E[(0.5-y)^2-(0.53-y)^2]=0.03^2$.",
            "Log loss: $0.53\\ln\\frac{0.53}{0.5}+0.47\\ln\\frac{0.47}{0.5}$."
          ],
          "solution": "<p>Brier gain $0.0009$; log gain $0.001801$. Prices: $2\\ln50=7.82$, $\\frac12\\ln50=1.96$, $\\ln50=3.91$. Bets: $8{,}690$; $2{,}170$; $2{,}170$.</p><p>Substitution makes the Brier score as cheap as the log loss here. Near $p=\\frac12$ the log loss is about $2(p-q)^2$ in expectation, twice the Brier gain, and its price is twice as high.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Both gains"
            },
            {
              "pts": 2,
              "item": "The three numbers of bets"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "<p>With returns inside $5\\sigma$, squared loss needed 25 times as long as log loss. Why not here?</p>",
          "hints": [
            "Compare $B^2$ with the variance of the outcome."
          ],
          "solution": "<p>The price is a multiple of $B^2$, the gain a multiple of the outcome's variance. For a coin the variance is $\\frac14=B^2$. For returns $B^2=25\\sigma^2$. The factor 25 is the ratio of the largest possible to the typical squared outcome. A binary outcome has no tails.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Ratio of $B^2$ to the variance: $1$ against $25$"
            },
            {
              "pts": 1,
              "item": "Price follows the largest outcome, gain the typical one"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "<p>A normal signal and return have correlation $\\rho=0.03$. Using only the signs, the hit rate is $\\frac12+\\frac{\\arcsin\\rho}\\pi$. How many bets does log loss on signs need now, and what was thrown away?</p>",
          "hints": [
            "Nats per bet: about $2(\\text{hit rate}-\\frac12)^2$."
          ],
          "solution": "<p>Hit rate $0.50955$, nats $2\\cdot0.00955^2=0.000182$, bets $3.912/0.000182\\approx21{,}400$ against $8{,}700$ with the returns. Signs keep a share $\\frac4{\\pi^2}=0.41$ of the information. Lost are the size of the signal and the size of the return. In exchange no outlier can upset the score.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "About 21,400 bets"
            },
            {
              "pts": 1,
              "item": "What was lost and what was gained"
            }
          ]
        }
      ],
      "takeaway": "Bounded outcomes make squared loss affordable. Turning returns into signs buys that bound at the price of about 60% of the information."
    },
    {
      "id": "mt-ol-x5",
      "title": "A signal that can only die",
      "points": 12,
      "difficulty": 3,
      "source": {
        "label": "Own problem, on fixed share and the Shiryaev-Roberts statistic",
        "url": "",
        "relation": "original"
      },
      "stem": "<p>Fixed share lets experts come back. A dead signal does not. Take two experts, “alive” and “dead”, with densities $p_t$ and $q_t$ for the day's outcome, and the prior: on day 1 the signal is alive; after each day it dies with probability $a$; it stays dead. Let $u_t$ be the weight of “alive” before day $t$, so $u_1=1$, and $R_t=\\frac{p_t(y_t)}{q_t(y_t)}$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "<p>Write the update of $u_t$. With $a=0.1$ and $R_1=1.2$, $R_2=R_3=0.5$ compute $u_2,u_3,u_4$.</p>",
          "hints": [
            "Bayes' rule first, then the share step, which now goes one way."
          ],
          "solution": "<p>Bayes: $v_t=\\frac{u_tR_t}{u_tR_t+1-u_t}$. Then $u_{t+1}=(1-a)v_t$, since nothing flows back.</p><p>Day 1: $u_1=1$, so $v_1=1$ whatever $R_1$ is, and $u_2=0.9$. Day 2: $v_2=\\frac{0.45}{0.45+0.1}=0.8182$, $u_3=0.7364$. Day 3: $v_3=\\frac{0.3682}{0.3682+0.2636}=0.5827$, $u_4=0.5245$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Update with the one-way share step"
            },
            {
              "pts": 2,
              "item": "$0.9$, $0.7364$, $0.5245$"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "<p>Bound the regret under log loss against the path “alive on days $1,\\dots,d$, dead afterwards” ($d\\lt T$) and against “never dies”. Evaluate for $a=\\frac1{2520}$, $T=2520$, $d=1260$. Compare with symmetric fixed share for $N=2$, whose bounds at the same rate are $9.5$ and $1.7$ nats. Where does the saving come from?</p>",
          "hints": [
            "The proof is the same: minus the logarithm of the prior probability of the path."
          ],
          "solution": "<p>The forecast is the mixture over paths, so the regret is at most $\\ln\\frac1{\\text{prior}}$. The path that dies after day $d$ has prior $(1-a)^{d-1}a$, hence regret $\\le\\ln\\frac1a+(d-1)\\ln\\frac1{1-a}$. Never dying has prior $(1-a)^{T-1}$, hence $(T-1)\\ln\\frac1{1-a}$.</p><p>Numbers: $\\ln2520=7.83$ and $1259\\ln\\frac{2520}{2519}=0.50$, together $8.33$. Never: $1.00$.</p><p>The saving is $\\ln2=0.69$ in both cases, because the start in “alive” is known, and in the first case also about $0.5$, because after the death there are no further tosses of the coin to pay for.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Prior of the path that dies after day $d$"
            },
            {
              "pts": 1,
              "item": "Bound for the signal that never dies"
            },
            {
              "pts": 1,
              "item": "$8.33$ and $1.00$"
            },
            {
              "pts": 1,
              "item": "Known start, and no coin after death"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "<p>Let $D_t$ be the odds “dead to alive” after the data of day $t$, divided by $a$. Show that $D_t=\\frac{1+D_{t-1}}{1-a}\\Lambda_t$ with $\\Lambda_t=\\frac1{R_t}$ for $t\\ge2$ and $D_1=0$. Which detector appears as $a\\to0$? You drop the signal when $v_t\\le\\frac12$. What does this say about false alarms? A simulation for $a=\\frac1{1000}$ and normal data gives a mean time to a false alarm of $890\\pm20$ days for a shift of $0.1$ standard deviations and $1{,}310\\pm40$ for $0.5$. What is guaranteed, and why are both numbers above it?</p>",
          "hints": [
            "Odds after the share step: $\\frac{1-u}{u}$ with $u=(1-a)v$."
          ],
          "solution": "<p>Let $O_t=\\frac{1-u_t}{u_t}$ be the odds before day $t$. Data multiply them by $\\Lambda_t$: $\\frac{1-v_t}{v_t}=O_t\\Lambda_t=aD_t$. The share step gives $O_{t+1}=\\frac{1-(1-a)v_t}{(1-a)v_t}=\\frac1{1-a}\\Big(\\frac{1-v_t}{v_t}+a\\Big)=\\frac{a(D_t+1)}{1-a}$. So $aD_{t+1}=O_{t+1}\\Lambda_{t+1}$ gives the claim, and $v_1=1$ gives $D_1=0$.</p><p>For $a\\to0$ it is the Shiryaev-Roberts recursion $D_t=(1+D_{t-1})\\Lambda_t$. The rule $v_t\\le\\frac12$ is $D_t\\ge\\frac1a$. For Shiryaev-Roberts, $D_t-t$ is a martingale while the signal lives, because $\\mathbb E\\Lambda_t=1$ then. Stopping it shows that a threshold $A$ gives a mean time to a false alarm of at least $A$.</p><p>Here the factor $\\frac1{1-a}$ makes $D$ grow faster, and the guarantee is smaller. While the signal lives, $\\mathbb E[(1-a)^tD_t\\mid\\text{past}]=(1-a)^{t-1}(1+D_{t-1})$, so $(1-a)^tD_t-\\sum_{s\\lt t}(1-a)^s$ is a martingale that starts at $-1$. Stop it on the first day $\\tau$ with $D_\\tau\\ge\\frac1a$ (optional stopping at $\\min(\\tau,n)$, then Fatou's lemma as $n\\to\\infty$): $\\frac1a\\,\\mathbb E(1-a)^\\tau\\le\\mathbb E\\big[(1-a)^\\tau D_\\tau\\big]\\le\\frac{1-\\mathbb E(1-a)^\\tau}a$. Hence $\\mathbb E(1-a)^\\tau\\le\\frac12$, and by Jensen's inequality $\\mathbb E\\,\\tau\\ge\\frac{\\ln2}{\\ln\\frac1{1-a}}\\approx\\frac{0.69}a$: 693 days for $a=\\frac1{1000}$.</p><p>So the guarantee is $0.69$ lifetimes of the prior, not one. Both simulated values are above it because $D$ overshoots the threshold when it stops, and it overshoots more when single days carry more evidence, as at $0.5$. The rate $a$ is at the same time the prior rate of death and, up to this factor, the false-alarm rate.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Odds before and after the share step"
            },
            {
              "pts": 1,
              "item": "Recursion and start"
            },
            {
              "pts": 1,
              "item": "Shiryaev-Roberts, threshold $1/a$"
            },
            {
              "pts": 1,
              "item": "Guarantee $0.69/a$ with the factor $\\frac1{1-a}$ (or: $D$ grows faster, so less than $1/a$ is guaranteed), and overshoot"
            }
          ]
        }
      ],
      "takeaway": "Put what you know about the switches into the prior. A one-way chain is cheaper than fixed share and turns the weight into a change detector: at half weight its mean time to a false alarm is at least $0.69$ of the assumed mean life."
    },
    {
      "id": "mt-ol-x6",
      "title": "A universal portfolio in a coin market",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Own problem, on Blum & Kalai, Theorem 1",
        "url": "https://www.cs.cmu.edu/~avrim/Papers/portfolio.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Each day a fair-odds market pays $x_t=(2,0)$ or $x_t=(0,2)$. In $T$ days the first case occurs $n_1$ times and the second $n_2=T-n_1$. Let $b$ be the share put on the first asset, $f=\\frac{n_1}T$ and $H(f)$ the entropy in nats. The universal portfolio uses the uniform prior on $b\\in[0,1]$. Recall $\\int_0^1b^{n_1}(1-b)^{n_2}db=\\frac{n_1!\\,n_2!}{(T+1)!}$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "<p>Find the best constant mix in hindsight and its log wealth, and the wealth of the universal portfolio. Show that its share of the first asset on day $T+1$ is $\\frac{n_1+1}{T+2}$.</p>",
          "hints": [
            "$S(b)=2^Tb^{n_1}(1-b)^{n_2}$."
          ],
          "solution": "<p>$\\ln S(b)=T\\ln2+n_1\\ln b+n_2\\ln(1-b)$ is maximal at $b^*=f$, with $\\ln S^*=T(\\ln2-H(f))$. The universal wealth is the average, $\\hat S=2^T\\frac{n_1!\\,n_2!}{(T+1)!}$.</p><p>The next share is $\\frac{\\int b\\,S(b)\\,db}{\\int S(b)\\,db}=\\frac{(n_1+1)!\\,n_2!}{(T+2)!}\\cdot\\frac{(T+1)!}{n_1!\\,n_2!}=\\frac{n_1+1}{T+2}$. It is the estimate of a probability with one imaginary observation of each kind.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$b^*=f$"
            },
            {
              "pts": 1,
              "item": "$\\ln S^*=T(\\ln2-H(f))$"
            },
            {
              "pts": 1,
              "item": "Universal wealth"
            },
            {
              "pts": 1,
              "item": "Next share"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "<p>$T=100$, $n_1=60$. Compute the log wealth of both, the regret, and the guarantee. ($H(0.6)=0.6730$; $\\ln\\frac{101!}{60!\\,40!}=69.406$.) Would you have won money?</p>",
          "hints": [
            "$100\\ln2=69.315$."
          ],
          "solution": "<p>Best mix: $100(0.6931-0.6730)=2.01$ nats. Universal: $69.315-69.406=-0.09$. Regret $2.10$, guarantee $\\ln101=4.62$.</p><p>No. The universal portfolio ends 9% below its start although 60 of 100 days went one way. The best mix gained a factor $7.5$ in hindsight. Learning the probability cost all of it.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$2.01$"
            },
            {
              "pts": 1,
              "item": "$-0.09$"
            },
            {
              "pts": 1,
              "item": "Regret $2.10$ and guarantee $4.62$"
            },
            {
              "pts": 1,
              "item": "The gain was eaten by the cost of learning"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "<p>For $f$ inside $(0,1)$ and large $T$, approximate the integral around $b^*$ and show that the regret is about $\\frac12\\ln\\frac T{2\\pi f(1-f)}$. Check it for part b. The second derivative of log wealth here is about $-417$; for two US industries over 100 years it is $-2.3$. Why is the formula right here and wrong there?</p>",
          "hints": [
            "$\\ln S(b)\\approx\\ln S^*-\\frac v2(b-f)^2$ with $v=\\frac T{f(1-f)}$."
          ],
          "solution": "<p>$-\\frac{d^2}{db^2}\\ln S=\\frac{n_1}{b^2}+\\frac{n_2}{(1-b)^2}=\\frac T{f(1-f)}=v$ at $b=f$. The integral of $S^*e^{-v(b-f)^2/2}$ over the real line is $S^*\\sqrt{2\\pi/v}$, so the regret is $\\frac12\\ln\\frac v{2\\pi}=\\frac12\\ln\\frac T{2\\pi f(1-f)}$. For part b: $v=100/0.24=417$ and $\\frac12\\ln\\frac{417}{6.283}=2.10$, as computed.</p><p>The approximation needs the peak to be narrow against the interval: its width $v^{-1/2}$ is $0.05$ here. For the industries it is $0.66$, wider than half the interval. There the integral runs over a nearly flat function, and the regret is of the order $\\frac v{24}$ to $\\frac v6$ and not logarithmic. The $\\frac12\\ln T$ per parameter is the price in markets in which one can tell the mixes apart.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Second derivative"
            },
            {
              "pts": 1,
              "item": "Gaussian integral and formula"
            },
            {
              "pts": 1,
              "item": "Check: $2.10$"
            },
            {
              "pts": 1,
              "item": "Width of the peak against the interval"
            }
          ]
        }
      ],
      "takeaway": "The universal portfolio is Laplace's rule of succession turned into bets. The logarithmic price is paid when data can tell mixes apart. With daily returns they cannot, and price and learning are both close to zero."
    },
    {
      "id": "mt-ol-x7",
      "title": "Free looks at the other arms",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Own problem, on Orabona, Theorem 9.1",
        "url": "https://arxiv.org/abs/1912.13213",
        "relation": "motivated by"
      },
      "stem": "<p>You route orders to one of $K$ algorithms with probabilities $p_t$. In addition a simulator reveals, for each other algorithm independently with probability $q$, what the order would have cost there. Losses lie in $[0,1]$ and are fixed in advance, and the simulator is exact. Let $P_{t,i}$ be the probability that the loss of arm $i$ is seen in round $t$, and use Hedge with the estimate $\\hat\\ell_{t,i}=\\frac{\\ell_{t,i}}{P_{t,i}}\\mathbf 1\\{i\\text{ seen}\\}$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "<p>Find $P_{t,i}$ and show that the estimate is unbiased. For $K=3$, $p=(0.7,0.2,0.1)$, $q=0.25$: arm 1 is played and arm 2 is revealed with loss $0.5$. What is $\\hat\\ell_{t,2}$? Compare with the EXP3 estimate if arm 2 had been played without the simulator.</p>",
          "hints": [
            "Seen if played, or not played and revealed."
          ],
          "solution": "<p>$P_{t,i}=p_{t,i}+(1-p_{t,i})q$. Given the past, $\\mathbb E\\hat\\ell_{t,i}=P_{t,i}\\frac{\\ell_{t,i}}{P_{t,i}}=\\ell_{t,i}$.</p><p>$P_{t,2}=0.2+0.8\\cdot0.25=0.4$ and $\\hat\\ell_{t,2}=\\frac{0.5}{0.4}=1.25$. EXP3 would record $\\frac{0.5}{0.2}=2.5$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$P_{t,i}$"
            },
            {
              "pts": 1,
              "item": "Unbiased"
            },
            {
              "pts": 1,
              "item": "$1.25$ against $2.5$"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "<p>Show that for a suitable $\\eta$ the expected regret is at most $\\sqrt{2T\\min(K,\\frac1q)\\ln K}$.</p>",
          "hints": [
            "Use the second-order Hedge bound of the lesson.",
            "Bound $\\frac{p_{t,i}}{P_{t,i}}$ in two ways."
          ],
          "solution": "<p>The estimates are non-negative, so the second-order bound applies to them: $\\sum_tp_t\\cdot\\hat\\ell_t-\\sum_t\\hat\\ell_{t,i}\\le\\frac{\\ln K}\\eta+\\frac\\eta2\\sum_t\\sum_jp_{t,j}\\hat\\ell_{t,j}^2$. Take expectations. The left side becomes the expected regret, since $\\mathbb E[p_t\\cdot\\hat\\ell_t]=\\mathbb E[p_t\\cdot\\ell_t]=\\mathbb E\\,\\ell_{t,A_t}$. On the right, given the past, $\\mathbb E\\,p_{t,j}\\hat\\ell_{t,j}^2=p_{t,j}\\frac{\\ell_{t,j}^2}{P_{t,j}}\\le\\frac{p_{t,j}}{P_{t,j}}$.</p><p>First, $P_{t,j}\\ge p_{t,j}$, so the sum over $j$ is at most $K$. Second, $P_{t,j}=q+(1-q)p_{t,j}\\ge q$, so the sum is at most $\\frac1q\\sum_jp_{t,j}=\\frac1q$. With $M=\\min(K,\\frac1q)$ the regret is at most $\\frac{\\ln K}\\eta+\\frac{\\eta TM}2=\\sqrt{2TM\\ln K}$ at $\\eta=\\sqrt{\\frac{2\\ln K}{TM}}$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Second-order bound applied to the estimates"
            },
            {
              "pts": 1,
              "item": "Expectation of the left side"
            },
            {
              "pts": 1,
              "item": "Expected square $\\ell^2/P$"
            },
            {
              "pts": 1,
              "item": "The two bounds on the sum"
            },
            {
              "pts": 1,
              "item": "Choice of $\\eta$"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "<p>$K=10$, $T=2520$. Evaluate the bound for $q=0,\\,0.2,\\,0.5,\\,1$. For $q=1$ the bound of the first lesson is $54$. Why is this one larger? In practice the simulator uses historical fills. Name two ways in which this breaks the proof.</p>",
          "hints": [
            "$\\ln10=2.303$."
          ],
          "solution": "<p>$M=10,5,2,1$ and the bounds are $341,\\ 241,\\ 152,\\ 108$. A look at one algorithm in five for free is worth as much as halving the number of arms.</p><p>For $q=1$ everything is seen. The first lesson uses the variance of a variable in $[0,1]$, at most $\\frac14$, where this proof uses the second moment, at most $1$. That is a factor of four under the root and two in the bound.</p><p>The proof needs unbiased estimates. (i) The simulator is not exact: it ignores the impact your order would have had there, so its error does not average out and enters the regret in proportion to $T$. (ii) What is revealed is not random: simulated fills exist mainly for easy orders, so the chance of being seen depends on the loss, and dividing by $q$ no longer corrects for it. (iii) Fills change later prices, so the losses are not fixed in advance.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "The four values"
            },
            {
              "pts": 1,
              "item": "Second moment against variance"
            },
            {
              "pts": 1,
              "item": "Biased simulator"
            },
            {
              "pts": 1,
              "item": "Selection of what is revealed, or impact"
            }
          ]
        }
      ],
      "takeaway": "The price of missing information is governed by the smallest probability of seeing an arm. A little random observation of every alternative is worth more than a clever rule, provided the observation is honest."
    }
  ]
});
