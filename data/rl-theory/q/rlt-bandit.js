LAB.extend("rlt-bandit", {
  "questions": [
    {
      "id": "rlt-bandit-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>A safe arm pays exactly $0$ and this is known. A risky arm pays Gaussian rewards with mean $\\Delta\\gt0$ and unit variance. The rule: play the risky arm as long as $\\hat\\mu_n+\\sqrt{c\\ln T/n}\\ge0$, where $n\\ge1$ is the number of plays so far; once the index is negative, play the safe arm for the rest of the $T$ rounds.</p><ol><li>Bound the probability $p_c(T)$ that the rule ever abandons the risky arm, from above and from below, and show that it behaves like $T^{-c/2}$ up to factors smaller than any power of $T$.</li><li>Deduce how expected regret grows with $T$ for $c=\\frac12,1,2$. Which $c$ is the smallest that keeps the power of $T$ out of the expected regret?</li><li>Do the same for the second moment of the regret. What does a manager who sees a single path care about?</li><li>Now let the risky arm have mean $-\\Delta$. How does the regret depend on $c$, and how does this argue against a large $c$?</li></ol>",
      "whyItMatters": "Practitioners shrink confidence bonuses because it improves average results. This calculation shows what they buy: an unchanged typical path and a power-law probability of a disaster.",
      "hints": [
        "For the lower bound look only at $n=1$. For the upper bound use a union over $n$.",
        "$\\Pr(\\hat\\mu_n\\lt-b)\\le e^{-n(b+\\Delta)^2/2}$. Expand the square with $b=\\sqrt{c\\ln T/n}$ and drop the cross term.",
        "On the abandonment event the regret is about $\\Delta T$, so the $k$-th moment is about $\\Delta^kT^kp_c(T)$."
      ],
      "keyPoints": [
        "Upper bound: $n(b+\\Delta)^2\\ge c\\ln T+n\\Delta^2$, so $p_c(T)\\le T^{-c/2}\\sum_{n\\ge1}e^{-n\\Delta^2/2}\\le\\frac2{\\Delta^2}T^{-c/2}$. Lower bound: $n=1$ alone gives $\\Pr(Z\\le-\\sqrt{c\\ln T}-\\Delta)$, which is $T^{-c/2}$ times a factor $e^{-\\Delta\\sqrt{c\\ln T}}$ and a power of $\\ln T$, both smaller than any power of $T$.",
        "Expected regret of order $\\Delta T\\,p_c(T)$, exponent $1-\\frac c2$: $T^{3/4}$ for $c=\\frac12$, $\\sqrt T$ for $c=1$, no power for $c\\ge2$.",
        "The second moment is of order $\\Delta^2T^{2-c/2}$, so $c\\ge4$ is needed to keep powers of $T$ out of it. At $c=2$ the mean is fine and the standard deviation is still of order $\\sqrt T$ up to smaller factors.",
        "With a bad risky arm the rule stops after about $c\\ln T/\\Delta^2$ plays and pays about $c\\ln T/\\Delta$. The mean-optimal choice is near $c=2$, the constant of the Lai–Robbins bound for unit-variance Gaussian arms. Optimising the mean pushes $c$ down to the smallest value the mean tolerates, and that is the heaviest tail among rules with logarithmic expected regret.",
        "The simulation of the lesson shows the same pattern: a small bonus had the best 95th percentile and a mean spoiled by under one percent of the runs."
      ],
      "followUps": [
        "Replace Gaussian rewards by Student-t rewards with 3 degrees of freedom. Which bound in part 1 fails, and what is the new decay rate of the abandonment probability?",
        "If the volatility is underestimated by 30%, which effective c do you get when you intended c = 2?"
      ],
      "source": {
        "label": "Fan & Glynn (2021) — The fragility of optimized bandit algorithms",
        "url": "https://arxiv.org/abs/2109.13595",
        "relation": "motivated by"
      }
    },
    {
      "id": "rlt-bandit-q2",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>Shen, Wang, Jiang and Zha (2015) build portfolios with a UCB rule. Each period they estimate means and covariances from the last $\\tau=120$ observations of <em>all</em> assets, form principal-component portfolios (the \"arms\"), and pick arms by</p>$$\\text{Sharpe ratio estimate of arm }i+\\sqrt{\\frac{2\\ln(k+\\tau)}{\\tau+k_i}},$$<p>where $k$ is the period and $k_i$ the number of times arm $i$ was selected before.</p><ol><li>In the theory, what does the count under the square root measure? What does $k_i$ measure here?</li><li>With $\\tau=120$ and $k=378$ compare the bonus of an arm never chosen and one chosen $100$ times. Express the difference as an annual Sharpe ratio (monthly data) and compare it with the sampling error of a Sharpe ratio from $120$ months.</li><li>Check each assumption of the UCB theorem against this setting, including the identity of the arms over time.</li><li>What does the bonus do to the portfolio in practice, and which control experiment would show whether it adds anything?</li></ol>",
      "whyItMatters": "Many finance papers import a bandit index without bandit feedback. Seeing which quantity the bonus is supposed to measure lets you judge such papers in minutes.",
      "hints": [
        "Is the return of an arm that was not chosen observed?",
        "The standard error of a per-period Sharpe ratio from $n$ observations is about $1/\\sqrt n$ when the Sharpe ratio is small.",
        "Eigenvectors are re-estimated each period. What is arm 7 in March, and is it the same portfolio in April?"
      ],
      "keyPoints": [
        "The count should be the number of observations behind the estimate. Here every arm's return is observed in every period, and every estimate uses the same 120 observations. The number of times an arm was chosen has no effect on the precision of its estimate, so the bonus does not measure uncertainty.",
        "$\\sqrt{2\\ln498/120}=0.322$ against $\\sqrt{2\\ln498/220}=0.238$ per month: a difference of $0.084$, or $0.29$ in annual Sharpe ratio. The sampling error is about $1/\\sqrt{120}=0.091$ per month. The artificial bonus is as large as one standard error.",
        "The theorem needs i.i.d. bounded rewards with fixed means and a reward that is a mean. Returns are not i.i.d., the Sharpe ratio is a ratio of moments, the estimates come from a rolling window, and the arms are re-estimated eigenvectors whose order and sign can change. No regret guarantee applies.",
        "In effect the rule rotates among components: it penalises those held often. That is a diversification rule, which may help or not, but not exploration.",
        "Controls: the same strategy with the bonus set to zero, with a random bonus of the same size, and with a rotation rule. Add costs, since rotation creates turnover, and correct for the choice of the cutoff between the two groups of arms."
      ],
      "followUps": [
        "Design a version for which the feedback really is partial. What would have to be unobserved for arms that are not held?",
        "The paper reports p-values against equal weight on four datasets. How would you adjust them for the number of strategies and datasets compared?"
      ],
      "source": {
        "label": "Shen, Wang, Jiang & Zha (2015) — Portfolio choices with orthogonal bandit learning",
        "url": "https://www.ijcai.org/Proceedings/15/Papers/142.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "rlt-bandit-q3",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>A LinUCB allocator uses $d$ signals. A colleague adds an exact copy of every signal, so the feature vector becomes $x'=(x,x)\\in\\mathbf R^{2d}$. Another adds $d$ new signals that have correlation $0.95$ with the old ones. A third adds $d$ signals of pure noise.</p><ol><li>For the exact copies, predict before calculating: do the decisions change if $\\lambda=\\sigma^2/W^2$ is set by the theorem, with $W$ the smallest valid norm bound in each space, and the radius is the determinant form $\\sqrt\\lambda\\,W+\\sigma\\sqrt{\\ln\\frac{\\det\\Sigma_t}{\\det\\Sigma_0}+2\\ln\\frac1\\delta}$?</li><li>Prove it. Hint: everything the algorithm uses can be written with inner products of features.</li><li>What happens to $\\ln\\det(\\Sigma_T)/\\det(\\Sigma_0)$ and to its worst-case bound $\\Lambda_T$? Which of the two should be called the number of dimensions?</li><li>Extend the reasoning to the other two cases. Which one makes the allocator explore most, and does that exploration earn anything?</li></ol>",
      "whyItMatters": "Signal libraries are full of near-duplicates. The theory says that what costs regret is not the number of columns but the volume they span.",
      "hints": [
        "The mean reward function is unchanged. Which $\\mu'\\in\\mathbf R^{2d}$ with the smallest norm represents it?",
        "Push-through identity: $x^\\top(\\lambda I+X^\\top X)^{-1}X^\\top r=x^\\top X^\\top(\\lambda I+XX^\\top)^{-1}r$.",
        "$\\ln\\frac{\\det\\Sigma_T}{\\det\\Sigma_0}=\\sum_i\\ln(1+s_i/\\lambda)$ with $s_i$ the eigenvalues of $X^\\top X$. Directions with $s_i\\ll\\lambda$ do not count."
      ],
      "keyPoints": [
        "The smallest representation is $\\mu'=(\\mu^\\star/2,\\mu^\\star/2)$, with norm $\\|\\mu^\\star\\|/\\sqrt2$. So $W'=W/\\sqrt2$ and $\\lambda'=2\\lambda$.",
        "All inner products double and $\\lambda$ doubles. The prediction $x^\\top X^\\top(\\lambda I+XX^\\top)^{-1}r$, the width $\\|x\\|^2_{\\Sigma^{-1}}$ and $\\ln\\det(I+XX^\\top/\\lambda)$ depend only on inner products divided by $\\lambda$. All three are unchanged, and $\\sqrt{\\lambda'}\\,W'=\\sigma$ as before, so the determinant radius and the decisions are identical. If $\\lambda$ is not adjusted, copying is the same as halving the penalty.",
        "The realised log-determinant is unchanged, while $\\Lambda_T$ goes from $d\\ln(1+\\frac{TB^2}{d\\lambda})$ to $2d\\ln(1+\\frac{TB^2}{2d\\lambda})$ ($d'=2d$, $B'^2=2B^2$, $\\lambda'=2\\lambda$), which is larger and close to twice as large when $TB^2\\gg d\\lambda$. A radius built on $\\Lambda_t$ would therefore grow and change the decisions. The realised quantity is the honest dimension; $\\Lambda_T$ is its worst case over sequences.",
        "Correlation $0.95$: the difference directions have small eigenvalues, so they add little to the log-determinant until $T$ times their variance is comparable to $\\lambda$. Pure noise signals add $d$ full directions: the log-determinant grows as if they mattered, the widths grow and the allocator spends risk on testing them. With equal prior scale it cannot know they are noise.",
        "In practice: use the determinant form of the radius, and put prior knowledge in the penalty (a larger penalty on directions you do not believe in)."
      ],
      "followUps": [
        "How does this change if the reward is modelled with a kernel, and what replaces d in the regret bound?",
        "Suppose you orthogonalise the signals first. Does LinUCB change? Does it change if you also standardise the orthogonalised signals?"
      ],
      "source": {
        "label": "Lattimore & Szepesvári — Bandit Algorithms, §19.4 note 1 (kernels and effective dimension)",
        "url": "https://tor-lattimore.com/downloads/book/book.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "rlt-bandit-q4",
      "type": "design",
      "difficulty": 2,
      "prompt": "<p>Here is a case where feedback in trading really is partial: an order can be sent to one of five execution algorithms, and you observe the cost of the one you used, not of the others. Per-order cost has a standard deviation of about $30$ bp around its forecast, and you believe the best algorithm is about $2$ bp cheaper than the typical one. You send $200$ orders a day.</p><ol><li>Estimate how many orders a UCB-type rule needs to identify the best algorithm. Is a year enough?</li><li>Design the learning problem: what is the reward, what are the features, which decision set is offered per order?</li><li>Name three ways in which the assumptions of the module fail here, and one design change for each.</li><li>State the benchmark that your design must beat, and how you would measure regret in production.</li></ol>",
      "whyItMatters": "Execution routing has the features that make a bandit worthwhile: private feedback, many repetitions, small stakes per decision. It is the right first application, unlike strategy selection.",
      "hints": [
        "Work in units of the noise: the gap is $2/30$. The gap-dependent bound with unit variance needs of order $8\\ln(2TK/\\delta)/\\Delta^2$ plays per inferior arm; a plain two-sample test needs about $2z^2/\\Delta^2$ per arm.",
        "Order size relative to volume, spread, volatility and time of day explain most of the predictable part of the cost.",
        "Large orders are routed differently from small ones today. What does that do to the raw averages?"
      ],
      "keyPoints": [
        "With $\\Delta=0.067$: a two-sample test with $5\\%$ size and $80\\%$ power needs $2\\cdot6.18/0.067^2\\approx2800$ orders per arm, about $14{,}000$ for five arms, or some $70$ days. The UCB guarantee, with $\\ln(2TK/\\delta)\\approx16$ for a year of $50{,}000$ orders and $\\delta=0.05$, asks for about $29{,}000$ plays per inferior arm, more than twice a year's flow for four of them. So it is learnable in practice within a year, and the guarantee is still not informative.",
        "Reward: minus the cost against a pre-trade benchmark, net of a forecast from order features (a regression that lowers the noise). Contextual linear model with interactions between algorithm and order type, or a separate intercept per algorithm. The decision set contains only the algorithms permitted for that order.",
        "Failures and changes: heavy-tailed costs (truncate, or use a robust mean, or cap the order size in the experiment); costs drift with market regime and with changes by the vendor (sliding window or discounting, permanent small random share); delayed and dependent feedback, since orders of one day share the market move (compare algorithms within the same day and group, treat the day as the cluster).",
        "Benchmark: the current routing table and a fixed randomised split. Keep a random share of small orders as a permanent control: it gives unbiased estimates of regret and guards against the lock-in of a greedy rule."
      ],
      "followUps": [
        "How would you allow for the information that one large order leaks to the next one?",
        "Compute the daily cost of a 10% random share when the average algorithm is 2 bp worse than the best. When is it worth it?"
      ],
      "source": {
        "label": "Original design question on §6.1–6.2 of AJKS",
        "url": "https://rltheorybook.github.io/",
        "relation": "original"
      }
    },
    {
      "id": "rlt-bandit-q5",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>A risk team looks at the $t$-statistic of a live strategy every day and calls it \"significant\" when $|t|\\gt1.96$ for the first time, starting from day $20$. For a strategy with daily returns $\\pm1$ and mean zero, with $t=S_n/\\sqrt n$ (volatility known to be $1$), an exact calculation gives the probability that this has happened: $19\\%$ by day $60$, $32\\%$ after one year, $50\\%$ after ten years.</p><ol><li>Explain the link between this and the proof of the UCB confidence bound. Which two repairs did the lessons use?</li><li>Write the self-normalised bound for $d=1$, $x_t=1$, $\\sigma=1$ as a threshold for the $t$-statistic that is valid on all days at once. Evaluate it with $\\lambda=252$, $\\delta=0.05$ after one, five and ten years.</li><li>What does $\\lambda$ do to the shape of the threshold? How would you choose it?</li><li>The threshold protects against a false alarm under a zero mean. State precisely what it does not protect against in the life of a strategy.</li></ol>",
      "whyItMatters": "Monitoring live strategies is sequential testing. The confidence set of LinUCB, in one dimension, is a valid monitoring rule that can be looked at every day.",
      "hints": [
        "Both problems have a sample size that depends on the data. In one the algorithm chooses it, in the other the analyst does.",
        "$|S_n|\\le\\sqrt{(n+\\lambda)\\big(2\\ln\\frac1\\delta+\\ln(1+n/\\lambda)\\big)}$. Divide by $\\sqrt n$.",
        "The threshold for $|S_n|/\\sqrt n$ tends to infinity both for $n\\to0$ and, very slowly, for $n\\to\\infty$. Where is its minimum relative to $\\lambda$?"
      ],
      "keyPoints": [
        "Optional stopping. $N_a^t$ is a sample size chosen by a rule that sees the data; so is the day on which the team stops. Repair one: a union bound over all sample sizes. Repair two: a nonnegative supermartingale and Ville's inequality, which hold at any stopping time.",
        "Threshold for $|t|$: $\\sqrt{(1+\\frac\\lambda n)\\big(2\\ln\\frac1\\delta+\\ln(1+\\frac n\\lambda)\\big)}$. With $\\lambda=252$ and $\\delta=0.05$: $3.66$ after one year, $3.06$ after five, $3.04$ after ten. In annual Sharpe ratio that means an observed $3.66$, $1.37$ and $0.96$. An exact calculation gives a false-alarm probability of $2\\%$ over ten years for this rule, below the promised $5\\%$.",
        "$\\lambda$ sets the sample size at which the threshold is tightest: a small $\\lambda$ favours early decisions. It is the precision of the Gaussian weight over effect sizes, a prior in all but name. Choose it before looking, from the horizon at which a decision is wanted.",
        "It assumes a constant mean and known, conditionally sub-Gaussian noise. It gives no protection against selection before going live, against a mean that changes later, against underestimated volatility, and it says nothing about power: a good strategy stays below the threshold for years."
      ],
      "followUps": [
        "Turn the rule round: a boundary for stopping a strategy whose mean is below a promised Sharpe ratio of 1. How long does it take on average if the true Sharpe ratio is 0?",
        "How does the threshold change when the volatility is estimated from the same data?"
      ],
      "source": {
        "label": "Howard, Ramdas, McAuliffe & Sekhon (2018) — Time-uniform, nonparametric, nonasymptotic confidence sequences",
        "url": "https://arxiv.org/abs/1810.08240",
        "relation": "motivated by"
      }
    },
    {
      "id": "rlt-bandit-q6",
      "type": "debate",
      "difficulty": 2,
      "prompt": "<p>Does a learning system need to explore on purpose? Bastani, Bayati and Khosravi prove that the greedy rule is rate-optimal in a two-armed contextual linear bandit when the contexts are diverse enough. Bietti, Agarwal and Langford find in a large empirical comparison that a simple greedy baseline is a close second. Banihashem, Hajiaghayi, Shin and Slivkins prove strong failure results for greedy and near-greedy behaviour in multi-armed bandits.</p><ol><li>Reconcile the three results. Which feature of the problem decides?</li><li>Use $\\Sigma_t$ to say what \"diverse contexts\" does for the greedy rule. What is the smallest eigenvalue of $\\Sigma_t$ in each setting?</li><li>Argue both sides for this decision: a desk gives capital each month to those of its strategies that currently look best, with characteristics of strategies and market state as context.</li></ol>",
      "whyItMatters": "Deliberate exploration costs money and is hard to defend in front of an investment committee. You should know when natural variation does the work for free and when it does not.",
      "hints": [
        "In the safe/risky example, what new information arrives after greedy has left the risky arm?",
        "If $x_t$ varies by itself in all directions, $\\Sigma_t$ grows linearly in every direction, whatever the rule.",
        "Does the market state move the ranking of the strategies often enough for each of them to be held from time to time?"
      ],
      "keyPoints": [
        "The deciding feature is whether data about the arms not currently favoured keep arriving. With context variation strong enough to change the preferred arm often, greedy samples every arm in many directions. Without contexts there is no such variation and an unlucky start is permanent with constant probability.",
        "Under covariate diversity the smallest eigenvalue of each arm's $\\Sigma_t$ grows linearly in $t$, so the widths shrink like $1/\\sqrt t$ and no bonus is needed. In the non-contextual case the entry of an abandoned arm stays constant for ever.",
        "The empirical comparison uses supervised-learning datasets with rich features, which is the favourable case for greedy. It is evidence about such problems, not about small K-armed ones.",
        "For the desk: paper returns are observed without capital, which favours greedy with shrinkage. What only capital reveals (capacity, fills, the behaviour of a team with real money) gets no data after a strategy is dropped, which favours a small deliberate allocation. The number of months is too small for either theorem to apply."
      ],
      "followUps": [
        "Construct a two-armed contextual example with diverse contexts in which greedy still fails for a long time because one arm is never preferred.",
        "What is the cheapest form of deliberate exploration for the desk, and how would you budget it?"
      ],
      "source": {
        "label": "Bastani, Bayati & Khosravi (2017) — Mostly exploration-free algorithms for contextual bandits",
        "url": "https://arxiv.org/abs/1704.09011",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Natural variation in the contexts explores for free, so a greedy rule is as good as or better than deliberate exploration, which has costs of its own.",
          "refs": [
            {
              "label": "Bastani, Bayati & Khosravi (2017) — Mostly exploration-free algorithms for contextual bandits",
              "url": "https://arxiv.org/abs/1704.09011"
            },
            {
              "label": "Bietti, Agarwal & Langford (2018) — A contextual bandit bake-off",
              "url": "https://arxiv.org/abs/1802.04064"
            }
          ]
        },
        {
          "position": "Greedy and near-greedy behaviour fails with substantial probability on basic bandit problems, so algorithms must explore intentionally.",
          "refs": [
            {
              "label": "Banihashem, Hajiaghayi, Shin & Slivkins (2023) — Bandit social learning: exploration under myopic behavior",
              "url": "https://arxiv.org/abs/2302.07425"
            }
          ]
        }
      ]
    }
  ],
  "problems": [
    {
      "id": "rlt-bandit-x1",
      "title": "Paper trading, live trading and the price of partial feedback",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Lattimore & Szepesvári — Bandit Algorithms, ch. 6 (explore-then-commit); Lo (2002) for Sharpe ratios",
        "url": "https://tor-lattimore.com/downloads/book/book.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Two strategies are scaled to unit daily volatility. Their returns are jointly Gaussian and independent over days, with daily means $\\mu_1\\gt\\mu_2$ and correlation $\\rho$. The annual Sharpe ratios are $1.2$ and $0.8$, so the daily gap is $\\Delta=0.4/\\sqrt{252}$. You do not know which strategy is the better one. Use $z_{0.95}+z_{0.80}=2.4865$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Both return streams are observed for $n$ days. Derive the $n$ needed for a one-sided test of $\\mu_1=\\mu_2$ with size $5\\%$ and power $80\\%$. Evaluate it in years for $\\rho=0.6$.",
          "hints": [
            "Test the mean of the daily difference."
          ],
          "solution": "<p>The daily difference $D_t$ has mean $\\Delta$ and variance $1+1-2\\rho=2(1-\\rho)$. The mean of $n$ differences is $N\\big(\\Delta,\\frac{2(1-\\rho)}n\\big)$. The test rejects when it exceeds $z_{0.95}\\sqrt{2(1-\\rho)/n}$. The power is $80\\%$ when $\\Delta=(z_{0.95}+z_{0.80})\\sqrt{2(1-\\rho)/n}$, so</p>$$n=\\frac{2(1-\\rho)(z_{0.95}+z_{0.80})^2}{\\Delta^2}.$$<p>In years ($\\Delta^2=0.16/252$): $\\dfrac{n}{252}=\\dfrac{2\\cdot0.4\\cdot6.1826}{0.16}=30.9$ years.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Variance $2(1-\\rho)$ of the daily difference"
            },
            {
              "pts": 2,
              "item": "Size and power condition and the formula for $n$"
            },
            {
              "pts": 1,
              "item": "30.9 years"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Now only the strategy that is traded is observed, one per day, with $n/2$ days for each. Find the new requirement and its ratio to part (a). For which $\\rho$ is partial feedback no worse?",
          "hints": [
            "The two sample means are now independent. Why?"
          ],
          "solution": "<p>The two samples come from different days, so the sample means are independent, whatever $\\rho$ is. The variance of their difference is $\\frac1{n/2}+\\frac1{n/2}=\\frac4n$. This replaces $\\frac{2(1-\\rho)}n$, so</p>$$n_{\\text{live}}=\\frac{4(z_{0.95}+z_{0.80})^2}{\\Delta^2},\\qquad\\frac{n_{\\text{live}}}{n}=\\frac2{1-\\rho}.$$<p>For $\\rho=0.6$ the ratio is $5$: $154.6$ years. Partial feedback is no worse only if $\\frac2{1-\\rho}\\le1$, that is $\\rho=-1$. For every other correlation observing both streams is better: one gets twice the data, and the common part cancels.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Independence across days and variance $4/n$"
            },
            {
              "pts": 1,
              "item": "Ratio $2/(1-\\rho)=5$, 154.6 years"
            },
            {
              "pts": 1,
              "item": "Only $\\rho=-1$, with the reason"
            }
          ]
        },
        {
          "label": "c",
          "points": 5,
          "prompt": "You have a horizon of $10$ years. Plan: trade each strategy for half of the first $Y$ years (partial feedback), then commit to the one with the better sample mean. Show that the expected regret as a fraction of $\\Delta T$ is $\\frac Y{20}+\\big(1-\\frac Y{10}\\big)\\Phi\\big(-0.2\\sqrt Y\\big)$. Evaluate it at $Y=2$ and $Y=5$, compare with choosing at random on day one, and say what this implies.",
          "hints": [
            "The sample means differ by a Gaussian with mean $\\Delta$ and variance $4/n$, $n=252Y$.",
            "$\\Phi(-0.2828)=0.3886$, $\\Phi(-0.4472)=0.3274$."
          ],
          "solution": "<p>During exploration half of the days are spent in the worse strategy: regret $\\Delta\\cdot\\frac{252Y}2$, a fraction $\\frac Y{2\\cdot10}$ of $\\Delta T$ with $T=2520$. The wrong commitment has probability</p>$$\\Phi\\Big(-\\frac{\\Delta}{\\sqrt{4/n}}\\Big)=\\Phi\\Big(-\\frac{0.4}{\\sqrt{252}}\\cdot\\frac{\\sqrt{252Y}}2\\Big)=\\Phi(-0.2\\sqrt Y)$$<p>and costs $\\Delta$ on the remaining fraction $1-\\frac Y{10}$. The sum is the formula.</p><p>$Y=2$: $0.1+0.8\\cdot0.3886=0.411$. $Y=5$: $0.25+0.5\\cdot0.3274=0.414$. Choosing at random gives $0.5$. The best $Y$ (about $3.2$ years) gives $0.405$.</p><p>So the best experiment of this type removes only about a fifth of the regret of a coin flip, and the curve is flat: between two and five years the choice hardly matters. The total at stake is $\\Delta T=63.5$ units of daily volatility, and the experiment saves about $6$. At this gap neither learning nor the exact design matters much. Holding both strategies would diversify, which the bandit objective does not reward.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Error probability $\\Phi(-0.2\\sqrt Y)$"
            },
            {
              "pts": 1,
              "item": "Exploration and commitment terms combined"
            },
            {
              "pts": 1,
              "item": "0.411 and 0.414 against 0.5"
            },
            {
              "pts": 1,
              "item": "Conclusion: small gain, flat optimum, or the role of diversification"
            }
          ]
        }
      ],
      "takeaway": "Observing both strategies multiplies the information by $\\frac2{1-\\rho}$ compared with trading one at a time. For realistic gaps even the optimal experiment recovers little."
    },
    {
      "id": "rlt-bandit-x2",
      "title": "From gap-dependent to gap-free by a threshold",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Lattimore & Szepesvári — Bandit Algorithms, Theorem 7.2 (adapted to a high-probability bound)",
        "url": "https://tor-lattimore.com/downloads/book/book.pdf",
        "relation": "adapted from"
      },
      "stem": "<p>Rewards lie in $[-1,1]$ and $L=\\ln(TK/\\delta)$. On an event of probability at least $1-\\delta$, UCB plays every arm with $\\Delta_a\\gt0$ at most $N_a\\le\\frac{16L}{\\Delta_a^2}+1$ times. Use only this fact, not the sum over rounds.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Let $\\theta\\gt0$. Split the arms into those with $\\Delta_a\\lt\\theta$ and those with $\\Delta_a\\ge\\theta$, and show that $R_T\\le\\theta T+\\frac{16KL}\\theta+\\sum_a\\Delta_a$. Choose $\\theta$ and state the gap-free bound.",
          "hints": [
            "For the first group use $\\sum_aN_a\\le T$.",
            "The optimal arm has gap zero. In which group is it?"
          ],
          "solution": "<p>$R_T=\\sum_aN_a\\Delta_a$. Arms with $\\Delta_a\\lt\\theta$, including the best one, contribute at most $\\theta\\sum_aN_a\\le\\theta T$. Each arm with $\\Delta_a\\ge\\theta$ contributes at most</p>$$N_a\\Delta_a\\le\\frac{16L}{\\Delta_a}+\\Delta_a\\le\\frac{16L}\\theta+\\Delta_a,$$<p>and there are at most $K$ of them. This is the claim. The first two terms are smallest where they are equal, $\\theta=4\\sqrt{KL/T}$, and then add up to $8\\sqrt{KTL}$. So</p>$$R_T\\le8\\sqrt{KTL}+\\sum_a\\Delta_a\\le8\\sqrt{KTL}+2(K-1).$$<p>This is the same bound as the one obtained by summing the interval widths over rounds.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Small-gap group: at most $\\theta T$"
            },
            {
              "pts": 2,
              "item": "Large-gap group: at most $16L/\\theta+\\Delta_a$ per arm"
            },
            {
              "pts": 2,
              "item": "Optimal $\\theta$ and $8\\sqrt{KTL}+2(K-1)$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Let $K=10$, $T=100{,}000$, $\\delta=0.05$. Nine arms have the same gap $\\Delta$. Ignoring the additive $\\Delta_a$, the regret is at most $\\min\\{\\Delta T,\\ 9\\cdot16L/\\Delta\\}$. Find the gap that makes this largest and its value. Compare with $8\\sqrt{KTL}$.",
          "hints": [
            "The minimum of an increasing and a decreasing function is largest where they cross."
          ],
          "solution": "<p>$L=\\ln(10^6/0.05)=\\ln(2\\cdot10^7)=16.81$. The two expressions are equal at $\\Delta=\\sqrt{144L/T}=\\sqrt{144\\cdot16.81/10^5}=0.156$. The value is $\\Delta T=15{,}559$. The gap-free bound is $8\\sqrt{10^6\\cdot16.81}=32{,}801$, about twice as large. The factor comes from adding the two terms in part (a) instead of taking the smaller one (and from $K$ in place of $K-1$).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$L=16.81$ and the crossing condition"
            },
            {
              "pts": 1,
              "item": "$\\Delta=0.156$, value $15{,}559$"
            },
            {
              "pts": 1,
              "item": "Comparison with $32{,}801$ and the origin of the factor 2"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Now $K=3$ with gaps $0$, $0.5$ and $0.001$, $T=100{,}000$, $\\delta=0.05$. Compute the gap-dependent sum $\\sum_{\\Delta_a\\gt0}16L/\\Delta_a$, the value $8\\sqrt{KTL}$, and the bound obtained by using for each arm the smaller of its two estimates. What does this say about Theorem 6.1, which takes the minimum of two totals?",
          "hints": [
            "The arm with gap $0.001$ costs at most $0.001\\,T$."
          ],
          "solution": "<p>$L=\\ln(3\\cdot10^5/0.05)=\\ln(6\\cdot10^6)=15.61$. The gap-dependent sum is $\\frac{16\\cdot15.61}{0.5}+\\frac{16\\cdot15.61}{0.001}=499+249{,}716$, useless because regret is at most $2T=200{,}000$. The gap-free value is $8\\sqrt{3\\cdot10^5\\cdot15.61}=17{,}311$. Arm by arm: $499+0.001\\cdot10^5=599$ (plus the additive $0.5$).</p><p>One nearly optimal arm destroys the gap-dependent total, although that arm is harmless. The minimum of two totals treats all arms as easy or all as hard. The mixed bound $\\sum_a\\min\\{16L/\\Delta_a+\\Delta_a,\\ \\Delta_aT\\}$ follows from the same proof and is never worse than the gap-dependent form. In a set of strategies, near-duplicates of the best one should not count as a difficulty.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$499+249{,}716$ and $17{,}311$"
            },
            {
              "pts": 1,
              "item": "Arm-by-arm bound of about $600$"
            },
            {
              "pts": 1,
              "item": "Interpretation: small gaps are cheap; take the minimum per arm"
            }
          ]
        }
      ],
      "takeaway": "The two forms of the UCB bound are one bound. A threshold on the gap turns one into the other, and applying the minimum arm by arm is better than either."
    },
    {
      "id": "rlt-bandit-x3",
      "title": "The elliptical potential, computed",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Lattimore & Szepesvári — Bandit Algorithms, Exercise 19.3 (adapted) and §19.4 note 6",
        "url": "https://tor-lattimore.com/downloads/book/book.pdf",
        "relation": "adapted from"
      },
      "stem": "<p>Let $\\Sigma_t=\\lambda I+\\sum_{\\tau\\lt t}x_\\tau x_\\tau^\\top$, $w_t^2=x_t^\\top\\Sigma_t^{-1}x_t$ and $\\|x_t\\|\\le B$. You may use $\\det\\Sigma_T=\\det\\Sigma_0\\prod_t(1+w_t^2)$ and $\\ln\\frac{\\det\\Sigma_T}{\\det\\Sigma_0}\\le d\\ln\\big(1+\\frac{TB^2}{d\\lambda}\\big)$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "$d=1$, $x_t=1$ for all $t$. Compute $w_t^2$, verify the determinant identity, and for $\\lambda=1$, $T=100$ compare $\\sum_tw_t^2$ with $\\ln\\frac{\\det\\Sigma_T}{\\det\\Sigma_0}$ and with the bound $2\\ln\\big(1+\\frac T\\lambda\\big)$ of the potential lemma. Which side is the larger one, and why?",
          "hints": [
            "$\\sum_{k=1}^{100}\\frac1k=5.187$."
          ],
          "solution": "<p>$\\Sigma_t=\\lambda+t$, so $w_t^2=\\frac1{\\lambda+t}$. The product telescopes: $\\prod_{t=0}^{T-1}\\frac{\\lambda+t+1}{\\lambda+t}=\\frac{\\lambda+T}\\lambda=\\frac{\\det\\Sigma_T}{\\det\\Sigma_0}$. For $\\lambda=1$, $T=100$: $\\sum_tw_t^2=\\sum_{k=1}^{100}\\frac1k=5.187$, the log-determinant is $\\ln101=4.615$, and the bound is $9.230$.</p><p>The sum exceeds the log-determinant because $y\\ge\\ln(1+y)$. The factor $2$ covers this for $y\\le1$. For small $y$ the two nearly agree, so the factor is wasteful except in the first rounds.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$w_t^2=1/(\\lambda+t)$"
            },
            {
              "pts": 1,
              "item": "Telescoping product"
            },
            {
              "pts": 1,
              "item": "5.187, 4.615, 9.230"
            },
            {
              "pts": 1,
              "item": "Reason: $\\ln(1+y)\\le y\\le2\\ln(1+y)$ on $[0,1]$"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "$K$-armed case: $d=K$ and $x_t\\in\\{e_1,\\dots,e_K\\}$. Write the log-determinant with the counts $N_a$ and show directly that equal counts maximise it. Then compare the order in $K$ and $T$ of the LinUCB bound $\\sqrt{8T\\beta_T\\Lambda_T}$ with the UCB bound $\\sqrt{KTL}$, taking $\\sigma=1$. Where is the extra factor lost?",
          "hints": [
            "$\\Sigma_T$ is diagonal.",
            "What does the ellipsoid $\\|\\hat\\mu-\\mu^\\star\\|_{\\Sigma_t}^2\\le\\beta_t$ ask of the $K$ estimation errors, and what does UCB ask?"
          ],
          "solution": "<p>$\\Sigma_T=\\operatorname{diag}(\\lambda+N_a)$, so $\\ln\\frac{\\det\\Sigma_T}{\\det\\Sigma_0}=\\sum_a\\ln(1+N_a/\\lambda)$. The function $\\ln(1+n/\\lambda)$ is concave, so by Jensen the sum with $\\sum_aN_a=T$ is at most $K\\ln\\big(1+\\frac T{K\\lambda}\\big)$, with equality for equal counts. This is the general bound with $d=K$, $B=1$.</p><p>LinUCB: $\\Lambda_T\\approx K\\ln T$ and $\\beta_T$ is of order $\\Lambda_T+\\ln\\frac1\\delta$, so for fixed $\\delta$ the bound is of order $K\\sqrt T\\ln T$. UCB: $\\sqrt{KT\\ln T}$. The ratio is of order $\\sqrt{K\\ln T}$.</p><p>It is lost in $\\beta_T$. The ellipsoid controls the <em>sum</em> of the $K$ squared standardised errors, which is typically of order $K$. UCB needs only that each single error is bounded, and the maximum of $K$ squared standardised errors is of order $\\ln K$ (with the union over time, $\\ln(TK/\\delta)$). A confidence set that covers all directions of $\\mathbf R^K$ is too much when only $K$ directions are played. For finite decision sets better algorithms use this and reach order $\\sqrt{dT\\ln K}$ up to logarithms.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Log-determinant in the counts and the concavity argument"
            },
            {
              "pts": 1,
              "item": "Orders $K\\sqrt T\\ln T$ and $\\sqrt{KT\\ln T}$"
            },
            {
              "pts": 2,
              "item": "Loss is in $\\beta_T$: sum of $K$ squared errors against each error separately"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Show that the number $n$ of rounds with $w_t\\gt1$ satisfies $n\\ln2\\lt d\\ln\\big(1+\\frac{nB^2}{d\\lambda}\\big)$ when $n\\ge1$, a condition without $T$. For $d=5$ and $B^2/\\lambda=10$ find the largest $n$ that this condition allows and compare with the bound $\\Lambda_T/\\ln2$ for $T=5000$.",
          "hints": [
            "Keep only the rounds in question and build a smaller matrix from them. What happens to the widths?",
            "Check $n=29$ and $n=30$."
          ],
          "solution": "<p>Let $t_1\\lt\\dots\\lt t_n$ be the rounds with $w_t\\gt1$ and let $\\tilde\\Sigma_j=\\lambda I+\\sum_{i\\lt j}x_{t_i}x_{t_i}^\\top$. Terms have been dropped, so $\\tilde\\Sigma_j\\preceq\\Sigma_{t_j}$ and $x_{t_j}^\\top\\tilde\\Sigma_j^{-1}x_{t_j}\\ge w_{t_j}^2\\gt1$. The determinant identity for this shorter sequence gives a ratio of determinants larger than $2^n$, and the second fact, with $n$ rounds, gives</p>$$n\\ln2\\lt d\\ln\\Big(1+\\frac{nB^2}{d\\lambda}\\Big).$$<p>With $d=5$ and $B^2/\\lambda=10$ this is $n\\ln2\\lt5\\ln(1+2n)$. $n=29$: $20.10\\lt20.39$, true. $n=30$: $20.79\\lt20.55$, false, and it stays false because the left side grows faster. So at most $29$ rounds. The bound with $T=5000$ gives $5\\ln(10{,}001)/\\ln2=66.4$.</p><p>So the learner can be badly uncertain only in a number of rounds of order $d$ up to a logarithm of $B^2/\\lambda$, however long it plays. This is the additive term in the sharper form of the regret bound.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Subsequence argument with $\\tilde\\Sigma_j\\preceq\\Sigma_{t_j}$"
            },
            {
              "pts": 1,
              "item": "Inequality for $n$"
            },
            {
              "pts": 1,
              "item": "$n\\le29$ against $66.4$"
            }
          ]
        }
      ],
      "takeaway": "The potential lemma is nearly sharp and costs little. What makes LinUCB pay too much on K separate arms is the demand that one ellipsoid cover all directions at once."
    },
    {
      "id": "rlt-bandit-x4",
      "title": "A linear model that is slightly wrong",
      "points": 12,
      "difficulty": 3,
      "source": {
        "label": "Lattimore, Szepesvári & Weisz (2019) — Learning with good feature representations in bandits and in RL with a generative model",
        "url": "https://arxiv.org/abs/1911.07676",
        "relation": "motivated by"
      },
      "stem": "<p>The mean reward of decision $x$ is $f(x)=\\mu^\\star\\cdot x+\\zeta(x)$ with an unknown error $|\\zeta(x)|\\le\\varepsilon$, and $|f(x)|\\le1$. All other assumptions of the linear bandit hold. Let $x^\\star$ maximise $f$, and let $\\sqrt{\\beta_t}=\\sqrt\\lambda\\,W+\\sigma\\sqrt{\\Lambda_t+2\\ln\\frac1\\delta}$, $w_t=\\|x_t\\|_{\\Sigma_t^{-1}}$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Show that on the event of the self-normalised bound, for all $t$ and all $x$, $\\ |(\\hat\\mu_t-\\mu^\\star)\\cdot x|\\le\\big(\\sqrt{\\beta_t}+\\varepsilon\\sqrt t\\big)\\|x\\|_{\\Sigma_t^{-1}}$.",
          "hints": [
            "The rewards contain an extra term $\\zeta(x_\\tau)$. Which vector does it add to $\\hat\\mu_t-\\mu^\\star$?",
            "Cauchy–Schwarz over $\\tau$, then $\\sum_{\\tau\\lt t}x_\\tau x_\\tau^\\top\\preceq\\Sigma_t$."
          ],
          "solution": "<p>With $r_\\tau=\\mu^\\star\\cdot x_\\tau+\\zeta(x_\\tau)+\\eta_\\tau$ the ridge estimate satisfies</p>$$\\hat\\mu_t-\\mu^\\star=-\\lambda\\Sigma_t^{-1}\\mu^\\star+\\Sigma_t^{-1}\\sum_{\\tau\\lt t}\\eta_\\tau x_\\tau+\\Sigma_t^{-1}\\sum_{\\tau\\lt t}\\zeta(x_\\tau)x_\\tau.$$<p>The first two terms are as in the well-specified case; their inner product with $x$ is at most $\\sqrt{\\beta_t}\\,\\|x\\|_{\\Sigma_t^{-1}}$ on the event. For the third,</p>$$\\Big|\\sum_{\\tau\\lt t}\\zeta(x_\\tau)\\,x^\\top\\Sigma_t^{-1}x_\\tau\\Big|\\le\\varepsilon\\sum_{\\tau\\lt t}|x^\\top\\Sigma_t^{-1}x_\\tau|\\le\\varepsilon\\sqrt t\\,\\Big(x^\\top\\Sigma_t^{-1}\\Big[\\sum_{\\tau\\lt t}x_\\tau x_\\tau^\\top\\Big]\\Sigma_t^{-1}x\\Big)^{1/2}\\le\\varepsilon\\sqrt t\\,\\|x\\|_{\\Sigma_t^{-1}}.$$<p>The second step is Cauchy–Schwarz, the third uses $\\sum_{\\tau\\lt t}x_\\tau x_\\tau^\\top\\preceq\\Sigma_t$. Add the bounds.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Decomposition with the extra misspecification term"
            },
            {
              "pts": 2,
              "item": "Cauchy–Schwarz over $\\tau$ and the matrix inequality"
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
          "prompt": "Run LinUCB with the enlarged radius $\\sqrt{\\beta_t}+\\varepsilon\\sqrt t$. Show that the regret with respect to $f$ satisfies $R_T\\le\\sqrt{8T\\bar\\beta_T\\Lambda_T}+2\\varepsilon T\\big(1+\\sqrt{2\\Lambda_T}\\big)$, with $\\bar\\beta_T=\\max\\{1,\\beta_T\\}$.",
          "hints": [
            "Chain: $f(x^\\star)\\le\\mu^\\star\\cdot x^\\star+\\varepsilon\\le\\text{index}(x^\\star)+\\varepsilon\\le\\text{index}(x_t)+\\varepsilon$.",
            "The regret of a round is also at most $2$. Then $\\sum\\min\\{w_t,1\\}\\le\\sqrt{T\\cdot2\\Lambda_T}$."
          ],
          "solution": "<p>Let $c_t=\\sqrt{\\bar\\beta_t}+\\varepsilon\\sqrt t\\ge1$. By (a) the index is an upper bound for $\\mu^\\star\\cdot x$. So</p>$$f(x^\\star)\\le\\mu^\\star\\cdot x^\\star+\\varepsilon\\le\\text{index}(x_t)+\\varepsilon\\le\\mu^\\star\\cdot x_t+2c_tw_t+\\varepsilon\\le f(x_t)+2c_tw_t+2\\varepsilon.$$<p>The regret of the round is also at most $2$, so it is at most $2\\varepsilon+2\\min\\{c_tw_t,1\\}\\le2\\varepsilon+2c_T\\min\\{w_t,1\\}$. Sum over $t$; Cauchy–Schwarz and the potential lemma give $\\sum_{t\\lt T}\\min\\{w_t,1\\}\\le\\sqrt{T\\cdot2\\Lambda_T}$. Therefore</p>$$R_T\\le2\\varepsilon T+2\\big(\\sqrt{\\bar\\beta_T}+\\varepsilon\\sqrt T\\big)\\sqrt{2T\\Lambda_T}=\\sqrt{8T\\bar\\beta_T\\Lambda_T}+2\\varepsilon T\\big(1+\\sqrt{2\\Lambda_T}\\big).$$",
          "rubric": [
            {
              "pts": 2,
              "item": "Optimism chain with the two extra $\\varepsilon$"
            },
            {
              "pts": 2,
              "item": "Sum with the potential lemma and the final form"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Signals with $d=10$, $\\sigma=1$, ten years of daily data, and a best attainable annual Sharpe ratio of $2$ ($W=0.126$, $\\Lambda_T=16.09$). Suppose the linear model is wrong by at most $0.3$ in annual Sharpe ratio for each portfolio. Compute the extra regret per day in the bound and compare it with $W$, the daily regret of holding nothing. How does the extra term behave as $T$ grows, and what does it say about adding more data?",
          "hints": [
            "$\\varepsilon=0.3/\\sqrt{252}$."
          ],
          "solution": "<p>$\\varepsilon=0.0189$ and $2\\varepsilon(1+\\sqrt{2\\cdot16.09})=0.0378\\cdot6.67=0.252$ per day. This is twice $W=0.126$, so the misspecification term alone makes the bound worse than that of doing nothing. It would fall below $W$ only for an error of less than $0.15$ in annual Sharpe ratio.</p><p>The term is linear in $T$ (with a slowly growing logarithm), so regret per day does not go to zero: more data remove noise, not model error. The factor $\\sqrt{\\Lambda_T}$, of order $\\sqrt d$ up to logarithms, shows that a uniform error $\\varepsilon$ is amplified by the regression, because the errors at the points played can add up in the direction that matters. Fewer or better features then help more than a longer sample.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$0.252$ per day against $0.126$"
            },
            {
              "pts": 1,
              "item": "Linear in $T$: data do not cure bias"
            },
            {
              "pts": 1,
              "item": "Amplification by about $\\sqrt d$ and what follows from it"
            }
          ]
        }
      ],
      "takeaway": "Misspecification adds $\\varepsilon\\sqrt t$ to the radius and a term of order $\\varepsilon T\\sqrt d$ to the regret. In low signal-to-noise problems a small model error can matter more than all estimation noise."
    },
    {
      "id": "rlt-bandit-x5",
      "title": "How long a window when Sharpe ratios drift",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Garivier & Moulines (2008) — On upper-confidence bound policies for non-stationary bandit problems (sliding window)",
        "url": "https://arxiv.org/abs/0805.3415",
        "relation": "motivated by"
      },
      "stem": "<p>Daily returns $r_t=\\mu_t+\\eta_t$ have independent noise with unit variance and a mean that moves. Before day $t$ you estimate $\\mu_t$ by the average $\\hat\\mu$ of the last $n$ returns $r_{t-1},\\dots,r_{t-n}$. Annual Sharpe ratio means $\\sqrt{252}\\,\\mu_t$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Suppose $|\\mu_{s+1}-\\mu_s|\\le v$ for all $s$. Show that the bias plus $z\\gt0$ standard errors of the noise is at most $\\frac z{\\sqrt n}+\\frac{v(n+1)}2$, and find the $n$ that minimises this and the approximate minimum.",
          "hints": [
            "$|\\mu_t-\\mu_{t-i}|\\le iv$.",
            "Treat $n$ as a real number."
          ],
          "solution": "<p>The bias is $\\big|\\frac1n\\sum_{i=1}^n(\\mu_{t-i}-\\mu_t)\\big|\\le\\frac vn\\sum_{i=1}^ni=\\frac{v(n+1)}2$. The noise has standard deviation $\\frac1{\\sqrt n}$. Differentiate $\\frac z{\\sqrt n}+\\frac{v(n+1)}2$: $-\\frac z2n^{-3/2}+\\frac v2=0$, so</p>$$n^\\star=\\Big(\\frac zv\\Big)^{2/3},\\qquad\\text{minimum}=\\tfrac32\\,z^{2/3}v^{1/3}+\\tfrac v2.$$",
          "rubric": [
            {
              "pts": 2,
              "item": "Bias bound $v(n+1)/2$"
            },
            {
              "pts": 1,
              "item": "$n^\\star=(z/v)^{2/3}$"
            },
            {
              "pts": 1,
              "item": "Minimum value"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Let $z=1$ and let the annual Sharpe ratio be able to change by up to $s$ per year, evenly over the year. Express $v$, the best window in years and the error in annual Sharpe units with $s$. Evaluate for $s=1$ and $s=0.25$.",
          "hints": [
            "One year is $252$ days, and $\\mu$ is the Sharpe ratio divided by $\\sqrt{252}$."
          ],
          "solution": "<p>$v=\\frac s{252\\sqrt{252}}=s\\cdot252^{-3/2}$. So $n^\\star=252\\,s^{-2/3}$ days, that is $s^{-2/3}$ years. The error is $\\frac32v^{1/3}=\\frac32s^{1/3}252^{-1/2}$, which is $1.5\\,s^{1/3}$ in annual Sharpe units (the term $v/2$ is negligible).</p><p>$s=1$: a window of one year and an error of $1.5$. $s=0.25$: a window of $635$ days, or $2.5$ years, and an error of $0.94$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$v=s\\,252^{-3/2}$"
            },
            {
              "pts": 1,
              "item": "Window $s^{-2/3}$ years and error $1.5s^{1/3}$"
            },
            {
              "pts": 1,
              "item": "Values for the two cases"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "A worst-case drift is pessimistic. Let $\\mu$ be a random walk with independent daily steps of standard deviation $\\kappa$, independent of the noise. Show that the mean squared error is about $\\frac1n+\\frac{\\kappa^2n}3$ for large $n$, find the best window, and evaluate the root mean squared error in annual Sharpe units when the Sharpe ratio changes with a standard deviation of $1$ per year.",
          "hints": [
            "$\\mu_{t-i}-\\mu_t$ is a sum of $i$ steps, and $\\operatorname{Cov}(\\mu_{t-i}-\\mu_t,\\mu_{t-j}-\\mu_t)=\\kappa^2\\min(i,j)$.",
            "$\\sum_{i,j\\le n}\\min(i,j)=\\frac{n(n+1)(2n+1)}6$."
          ],
          "solution": "<p>The drift part of the error has mean zero and variance $\\frac{\\kappa^2}{n^2}\\sum_{i,j\\le n}\\min(i,j)=\\kappa^2\\frac{(n+1)(2n+1)}{6n}\\approx\\frac{\\kappa^2n}3$. The noise part adds $\\frac1n$, and the two are independent. Setting the derivative to zero gives $n^\\star=\\frac{\\sqrt3}\\kappa$ and a minimum of $\\frac{2\\kappa}{\\sqrt3}$.</p><p>A standard deviation of $1$ per year in Sharpe units is $\\frac1{\\sqrt{252}}$ in daily mean, spread over $252$ independent steps: $\\kappa=\\frac1{\\sqrt{252}\\sqrt{252}}=\\frac1{252}$. So $n^\\star=252\\sqrt3\\approx436$ days, and the root mean squared error in annual units is $\\sqrt{252\\cdot\\frac2{252\\sqrt3}}=\\sqrt{\\frac2{\\sqrt3}}=1.07$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Variance of the drift part, $\\kappa^2n/3$"
            },
            {
              "pts": 1,
              "item": "$n^\\star=\\sqrt3/\\kappa$, minimum $2\\kappa/\\sqrt3$"
            },
            {
              "pts": 1,
              "item": "$\\kappa=1/252$, $436$ days, error $1.07$"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "What do these numbers mean for a rule that moves capital to the strategy with the best recent record? Give one consequence for the regret bound and one for practice.",
          "hints": [
            "Compare the error with the usual differences between Sharpe ratios. What happens to the error as the sample gets longer?"
          ],
          "solution": "<p>The error does not fall with $T$: with a moving mean the best window is finite, so regret against the currently best strategy grows linearly in $T$. The $\\sqrt T$ guarantees need a fixed mean.</p><p>In practice, with drift of this size, two strategies whose Sharpe ratios differ by less than about one cannot be ranked from recent returns by any window. Differences of $0.3$ to $0.5$, which matter for allocation, are far below the error. Shrink strongly towards a common prior and let recent performance move weights only a little.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Error has a floor, so regret is linear in $T$"
            },
            {
              "pts": 1,
              "item": "Ranking by recent record is mostly noise: shrink"
            }
          ]
        }
      ],
      "takeaway": "With a mean that moves, the best window is finite and the error has a floor that no amount of data removes. For Sharpe ratios that move by about one per year, the floor is itself about one."
    }
  ]
});
