LAB.module("mt", {
  "id": "mt-ol",
  "order": 6,
  "title": "Online learning",
  "summary": "How to combine signals, models or strategies day by day with a guarantee that needs no model of the market: Hedge and regret, gradient descent and what a half-life is, combining forecasts, following the best expert when it changes, portfolios without a model, and learning when only your own action is observed. The thread: a regret bound is a price list. It holds for every sequence, so convert it into nats, $\\sigma^2$ or return per year before trusting it.",
  "sources": [
    {
      "label": "de Rooij, van Erven, Grünwald & Koolen — Follow the Leader If You Can, Hedge If You Must",
      "url": "https://arxiv.org/abs/1301.0534"
    },
    {
      "label": "Hazan — Introduction to Online Convex Optimization",
      "url": "https://arxiv.org/abs/1909.05207"
    },
    {
      "label": "Orabona — A Modern Introduction to Online Learning",
      "url": "https://arxiv.org/abs/1912.13213"
    },
    {
      "label": "Joulani, György & Szepesvári (2013) — Online Learning under Delayed Feedback",
      "url": "https://arxiv.org/abs/1306.0686"
    },
    {
      "label": "Wang, Hyndman, Li & Kang (2022) — Forecast combinations: an over 50-year review",
      "url": "https://arxiv.org/abs/2205.04216"
    },
    {
      "label": "Qian, Rolling, Cheng & Yang (2015) — On the Forecast Combination Puzzle",
      "url": "https://arxiv.org/abs/1505.00475"
    },
    {
      "label": "Kenneth French — Data library",
      "url": "https://mba.tuck.dartmouth.edu/pages/faculty/ken.french/data_library.html"
    },
    {
      "label": "Herbster & Warmuth (1998) — Tracking the Best Expert",
      "url": "https://mwarmuth.bitbucket.io/pubs/J39.pdf"
    },
    {
      "label": "Blum & Kalai (1999) — Universal Portfolios With and Without Transaction Costs",
      "url": "https://www.cs.cmu.edu/~avrim/Papers/portfolio.pdf"
    },
    {
      "label": "Helmbold, Schapire, Singer & Warmuth (1996) — On-Line Portfolio Selection Using Multiplicative Updates",
      "url": "https://mwarmuth.bitbucket.io/pubs/C41.pdf"
    },
    {
      "label": "Li & Hoi (2013) — Online Portfolio Selection: A Survey",
      "url": "https://arxiv.org/abs/1212.2129"
    }
  ],
  "lessons": [
    {
      "id": "mt-ol-1",
      "title": "Regret and Hedge",
      "minutes": 85,
      "links": [
        {
          "label": "de Rooij et al., Follow the Leader If You Can, Hedge If You Must, §2 and 4",
          "url": "https://arxiv.org/abs/1301.0534"
        },
        {
          "label": "Hazan, Introduction to Online Convex Optimization, §1.3",
          "url": "https://arxiv.org/abs/1909.05207"
        },
        {
          "label": "Orabona, Online Learning, §7.5–7.6",
          "url": "https://arxiv.org/abs/1912.13213"
        },
        {
          "label": "On this site: Hoeffding's lemma",
          "url": "#/m/rlt-sample/learn/0"
        },
        {
          "label": "On this site: the expected maximum of N trials",
          "url": "#/m/fml-backtest-overfitting/learn/1"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The split of the regret into two parts: not knowing the best expert, and playing the average. The whole module uses it.</li><li>What enters the bound: the spread between experts on one day. Not the range of returns, not the market's move.</li><li>The lower bound. The regret on coin tosses is the luck of the best backtest.</li><li>The difference between a worst-case number and what happened on 49 industries.</li></ul><h3>Predict before you read</h3><ol><li>Two strategies take turns in being good. You always hold last period's winner. How much do you lose against the better one, per day?</li><li>Fifty strategies whose daily returns lie within 1% of each other. How large is the worst-case regret per year?</li><li>All fifty lose 5% on the same day. What does that do to the regret?</li></ol><h3>Leave with</h3><p>Regret $\\le\\frac{\\ln N}\\eta+\\frac\\eta8\\sum_ts_t^2$, for every sequence. The bound is nearly the best possible, and for daily strategy returns it is larger than what there is to win.</p><h3>Equity-QR angle</h3><p>Before you use any adaptive allocator, compute its worst-case price in return per year, and the regret of equal weights next to it.</p>"
    },
    {
      "id": "mt-ol-2",
      "title": "Online gradient descent, and what a half-life is",
      "minutes": 85,
      "links": [
        {
          "label": "Hazan, Introduction to Online Convex Optimization, §3.1–3.3 and 10.1",
          "url": "https://arxiv.org/abs/1909.05207"
        },
        {
          "label": "Orabona, Online Learning, §7.11 and 14.1",
          "url": "https://arxiv.org/abs/1912.13213"
        },
        {
          "label": "On this site: the local level model and its Kalman gain",
          "url": "#/m/mt-spec/learn/4"
        },
        {
          "label": "On this site: mirror descent",
          "url": "#/m/cvx-first-order/learn/2"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>One inequality, summed in three ways, gives three theorems.</li><li>The step $\\frac1{2t}$ for squared loss: it is the running mean, and its regret has an exact formula.</li><li>The path length $P$: what it measures and what it cannot distinguish.</li><li>The constant $4B^2/\\sigma^2$ between the worst case and ordinary data.</li></ul><h3>Predict before you read</h3><ol><li>An exponential average with a half-life of 21 days: what is the step size of gradient descent on the squared error?</li><li>The target moves four times as far in the same period. By which factor should the half-life change?</li><li>Follow the leader failed for linear losses. Does it fail for squared losses?</li></ol><h3>Leave with</h3><p>A half-life is a learning rate. The bound gives the weight $\\sqrt{(1+P/B)/T}$ on today: right in order for a target that jumps, too fast for one that wiggles.</p><h3>Equity-QR angle</h3><p>Every EWMA in your risk model and signals is an online algorithm with a constant step. Ask for each one which movement of the target its half-life assumes.</p>"
    },
    {
      "id": "mt-ol-3",
      "title": "Combining forecasts",
      "minutes": 90,
      "links": [
        {
          "label": "Orabona, Online Learning, §7.10.1, 11.2–11.3, 12.2 and 6.12",
          "url": "https://arxiv.org/abs/1912.13213"
        },
        {
          "label": "Joulani, György & Szepesvári, Online Learning under Delayed Feedback, §3.1",
          "url": "https://arxiv.org/abs/1306.0686"
        },
        {
          "label": "Wang, Hyndman, Li & Kang, Forecast combinations: an over 50-year review, §2.6",
          "url": "https://arxiv.org/abs/2205.04216"
        },
        {
          "label": "Kenneth French data library",
          "url": "https://mba.tuck.dartmouth.edu/pages/faculty/ken.french/data_library.html"
        },
        {
          "label": "On this site: ensembles, and what correlation takes away",
          "url": "#/m/asd-modeling/learn/1"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The proof for log loss: a sum is at least each of its terms. Nothing else is used.</li><li>Where the range $B$ of the outcomes enters for squared loss, and why log loss does not need it.</li><li>The delay of a multi-day forecast, and the $h$ interleaved copies.</li><li>In the experiment: which expert the combiners got rid of, and what was left afterwards.</li></ul><h3>Predict before you read</h3><ol><li>Fifty forecasters with an information coefficient of $0.03$. How many bets does it take to pay for not knowing which one is best, under log loss? And under squared loss?</li><li>Forecasts for 21 days are made every day. When may the weights react to today's forecast?</li><li>A hundred years of daily market data, five forecasters. Does any adaptive rule beat equal weights beyond the noise?</li></ol><h3>Leave with</h3><p>Log loss costs $\\ln N$ nats, once. Squared loss costs a multiple of the largest squared outcome. For weak forecasts of similar quality equal weights are hard to beat; a harmful one is found within a year or so.</p><h3>Equity-QR angle</h3><p>Combine signals as densities and keep the account in nats. Give every new signal a prior weight, which is its price, before you look at its record.</p>"
    },
    {
      "id": "mt-ol-4",
      "title": "Tracking the best expert",
      "minutes": 85,
      "links": [
        {
          "label": "Herbster & Warmuth (1998), Tracking the Best Expert",
          "url": "https://mwarmuth.bitbucket.io/pubs/J39.pdf"
        },
        {
          "label": "Hazan, Introduction to Online Convex Optimization",
          "url": "https://arxiv.org/abs/1909.05207"
        },
        {
          "label": "Orabona, A Modern Introduction to Online Learning",
          "url": "https://arxiv.org/abs/1912.13213"
        },
        {
          "label": "On this site: the hidden Markov filter",
          "url": "stochastic-notes/ch05.html#sec-hmm-filter"
        },
        {
          "label": "On this site: a rule for retiring a signal",
          "url": "#/m/mt-cp/learn/4"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The change of comparator, from one expert to a sequence of experts. The proof stays the one-line proof of the Bayesian mixture.</li><li>The floor $\\frac\\alpha{N-1}$: what the share step does to an expert that has been wrong for years.</li><li>The two unknowns that set the price of a switch: its date and the name of the new expert.</li><li>The gap between the bound and the simulated cost, and why it is widest for weak signals.</li></ul><h3>Predict before you read</h3><ol><li>Hedge has followed the right expert for five years. The other one becomes right. How long until Hedge agrees?</li><li>What does one switch among 50 experts in ten years cost in the worst case, counted in bets with an IC of $0.03$?</li><li>Ten signals with annual information ratios near 1 die after five years on average. How much information ratio is there between the best and the worst sensible way to drop them?</li></ol><h3>Leave with</h3><p>Fixed share is a Bayesian mixture over all paths, and its regret is the length of the code for the best path. Whether tracking pays depends on the information a signal carries in its lifetime, not on the update rule.</p><h3>Equity-QR angle</h3><p>Give each signal its own question, alive or dead, with a written rate of death. In our simulation a weight that falls and can rise again lost less than a final stop at mean lives up to 20 years. The stop was cheaper only when signals hardly ever died.</p>"
    },
    {
      "id": "mt-ol-5",
      "title": "Portfolios without a model",
      "minutes": 85,
      "links": [
        {
          "label": "Blum & Kalai (1999), Universal Portfolios With and Without Transaction Costs",
          "url": "https://www.cs.cmu.edu/~avrim/Papers/portfolio.pdf"
        },
        {
          "label": "Orabona, A Modern Introduction to Online Learning",
          "url": "https://arxiv.org/abs/1912.13213"
        },
        {
          "label": "Hazan, Introduction to Online Convex Optimization",
          "url": "https://arxiv.org/abs/1909.05207"
        },
        {
          "label": "Helmbold, Schapire, Singer & Warmuth (1996), On-Line Portfolio Selection Using Multiplicative Updates",
          "url": "https://mwarmuth.bitbucket.io/pubs/C41.pdf"
        },
        {
          "label": "Li & Hoi (2013), Online Portfolio Selection: A Survey",
          "url": "https://arxiv.org/abs/1212.2129"
        },
        {
          "label": "Kenneth French data library",
          "url": "https://mba.tuck.dartmouth.edu/pages/faculty/ken.french/data_library.html"
        },
        {
          "label": "On this site: growth rates and the value of information",
          "url": "#/m/mt-info/learn/2"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>Why the loss $-\\ln(b^Tx)$ is the easiest case of the module: $e^{-\\ell}$ is linear.</li><li>The volume argument. A share $a^{m-1}$ of the simplex keeps $(1-a)^T$ of the best wealth.</li><li>Where transaction costs enter: through the comparator, hardly through the guarantee.</li><li>The flatness of log wealth as a function of the mix.</li></ul><h3>Predict before you read</h3><ol><li>For two assets and ten years of daily data, how much log wealth per year can the guarantee cost?</li><li>The best mix of five industries over 100 years beats equal weights. By how much a year? And how does the best mix of the first 50 years do in the next 50?</li><li>The universal portfolio has run for a century on five industries. What are its weights?</li></ol><h3>Leave with</h3><p>A guarantee against every sequence costs the logarithm of a volume, and for portfolios this is far more than there is to win. The realised cost is small for a reason that is no comfort: the data can hardly tell one mix from another.</p><h3>Equity-QR angle</h3><p>Read every claim about online portfolio rules with four questions: which assets and who chose them, costs, tradable prices, and how much is short-term reversal. The benchmark “best constant mix” is hindsight.</p>"
    },
    {
      "id": "mt-ol-6",
      "title": "When you only see what you did: EXP3",
      "minutes": 30,
      "links": [
        {
          "label": "Orabona, A Modern Introduction to Online Learning",
          "url": "https://arxiv.org/abs/1912.13213"
        },
        {
          "label": "Hazan, Introduction to Online Convex Optimization",
          "url": "https://arxiv.org/abs/1909.05207"
        },
        {
          "label": "On this site: stochastic bandits",
          "url": "#/m/rlt-bandit/learn/0"
        }
      ],
      "focus": "<p>This short lesson uses Orabona, <em>Online Learning</em>, §9.1.1 (Algorithm 9.2, Theorem 9.1) and Hazan, <em>Introduction to Online Convex Optimization</em>, §6.2. In the earlier lessons you saw the losses of all experts each day. Now you see only the loss of the one you used.</p>\n<h3>Which trading decisions are of this kind?</h3>\n<ul>\n<li><strong>Fully observed.</strong> Weights on signals, forecasts or small strategies. What the others would have earned can be computed from prices. Use the earlier lessons; a bandit rule would throw information away.</li>\n<li><strong>Bandit.</strong> The venue, algorithm or quote for an order. You learn the slippage of the choice you made and not of the others.</li>\n<li><strong>Neither.</strong> Large orders. Your own impact today changes the prices you meet tomorrow, so the losses depend on past actions. The proof below excludes this.</li>\n</ul>\n<h3>Set-up and algorithm</h3>\n<p>There are $K$ arms and $T$ rounds. The losses $\\ell_{t,i}\\in[0,1]$ are arbitrary but <strong>fixed before the first round</strong> (an oblivious adversary). In round $t$ you draw the arm $A_t$ from probabilities $p_t$, pay $\\ell_{t,A_t}$ and see only this number. EXP3 is Hedge on an estimate of the loss vector:</p>\n$$\\hat\\ell_{t,i}=\\frac{\\ell_{t,i}\\,\\mathbf 1\\{A_t=i\\}}{p_{t,i}},\\qquad p_{t,i}=\\frac{e^{-\\eta\\sum_{s\\lt t}\\hat\\ell_{s,i}}}{\\sum_je^{-\\eta\\sum_{s\\lt t}\\hat\\ell_{s,j}}}.$$\n<p>Drawing at random is not a weakness here. It is what makes the estimate possible. A rule without randomness can be given the largest loss in every round by an opponent who knows the rule.</p>\n<h3>Two facts and the bound</h3>\n<div class=\"thm\"><p><strong>Lemma 1 (the estimate).</strong> Given the past, $\\mathbb E\\,\\hat\\ell_{t,i}=\\ell_{t,i}$, $\\hat\\ell_{t,i}\\ge0$, and $\\mathbb E\\sum_ip_{t,i}\\hat\\ell_{t,i}^2=\\sum_i\\ell_{t,i}^2\\le K$.</p></div>\n<p><em>Proof.</em> $p_t$ is a function of the past draws, and $p_{t,i}\\gt0$. So $\\mathbb E\\,\\hat\\ell_{t,i}=p_{t,i}\\frac{\\ell_{t,i}}{p_{t,i}}$, and $\\mathbb E\\,p_{t,i}\\hat\\ell_{t,i}^2=p_{t,i}\\cdot p_{t,i}\\frac{\\ell_{t,i}^2}{p_{t,i}^2}=\\ell_{t,i}^2$. $\\blacksquare$</p>\n<p>The estimate can be as large as $\\frac1{p_{t,i}}$, so the bound of the first lesson, which uses the range of the losses, is useless. We need one that uses squares weighted by $p$.</p>\n<div class=\"thm\"><p><strong>Lemma 2 (second-order Hedge).</strong> Let $c_{t,i}\\ge0$ be any losses and $p_t$ the Hedge weights with rate $\\eta$. Then for every arm $i$, $\\ \\sum_tp_t\\cdot c_t-\\sum_tc_{t,i}\\le\\frac{\\ln K}\\eta+\\frac\\eta2\\sum_t\\sum_jp_{t,j}c_{t,j}^2$.</p></div>\n<p><em>Proof.</em> For $u\\ge0$, $e^{-u}\\le1-u+\\frac{u^2}2$. So the mix loss satisfies $m_t=-\\frac1\\eta\\ln\\sum_jp_{t,j}e^{-\\eta c_{t,j}}\\ge-\\frac1\\eta\\ln\\big(1-\\eta\\,p_t\\cdot c_t+\\frac{\\eta^2}2\\sum_jp_{t,j}c_{t,j}^2\\big)$, and $\\ln(1+v)\\le v$ gives $m_t\\ge p_t\\cdot c_t-\\frac\\eta2\\sum_jp_{t,j}c_{t,j}^2$. The <a href=\"#/m/mt-ol/learn/0\">first lesson of this module</a> shows $\\sum_tm_t\\le\\sum_tc_{t,i}+\\frac{\\ln K}\\eta$. Add. $\\blacksquare$</p>\n<div class=\"thm\"><p><strong>Theorem (EXP3).</strong> With $\\eta=\\sqrt{\\frac{2\\ln K}{TK}}$, for every loss table fixed in advance, $\\ \\mathbb E\\sum_t\\ell_{t,A_t}-\\min_i\\sum_t\\ell_{t,i}\\le\\sqrt{2TK\\ln K}$.</p></div>\n<p><em>Proof.</em> Apply Lemma 2 to $c_t=\\hat\\ell_t$, which is allowed because $\\hat\\ell_{t,j}\\ge0$ and the lemma holds for every sequence. Let $i$ be the best arm, which is not random because the table is fixed. Take expectations, round by round given the past. By Lemma 1 the first sum becomes $\\mathbb E\\sum_tp_t\\cdot\\ell_t=\\mathbb E\\sum_t\\ell_{t,A_t}$ and the second $\\sum_t\\ell_{t,i}$. The last term is at most $\\frac\\eta2TK$, by the third statement of Lemma 1. The two parts of the bound are equal at the stated $\\eta$. $\\blacksquare$</p>\n<h3>By hand</h3>\n<div class=\"ex\"><p><strong>One round.</strong> Three arms, $p=(0.5,0.3,0.2)$, losses $(0.4,0.1,0.6)$, $\\eta=0.5$. Suppose arm 3 is drawn. You see $0.6$ and record $\\hat\\ell=(0,0,\\frac{0.6}{0.2})=(0,0,3)$. The new weights are proportional to $0.5,\\ 0.3,\\ 0.2e^{-1.5}=0.0446$, so $p=(0.592,0.355,0.053)$. One unlucky draw of a rare arm cuts it to a quarter. The variance of the estimate is $\\ell_i^2(\\frac1{p_i}-1)=0.16,\\ 0.02,\\ 1.44$: right on average, wild in each round.</p>\n<p><strong>The price.</strong> $K=10$, $T=2520$. EXP3: $\\sqrt{2\\cdot2520\\cdot10\\cdot2.303}=341$, or $0.135$ per round. With all arms visible Hedge has $\\sqrt{T\\ln K/2}=54$. The ratio is $2\\sqrt K=6.3$. To push the guarantee down to $0.05$ per round takes $\\frac{2K\\ln K}{0.05^2}=18{,}400$ rounds instead of $460$. The factor in time is $4K$.</p></div>\n<p>Where does $2\\sqrt K$ come from? $\\sqrt K$ is the price of the estimate: the weighted square of $\\hat\\ell$ is of the size $K$ and not $1$, since an arm seen with probability $p$ is recorded with $\\frac1p$ times its loss. The $2$ is the price of a cruder proof: Lemma 2 uses the second moment, at most $1$, where the first lesson uses the variance of a number in $[0,1]$, at most $\\frac14$. Hazan's version (Lemma 6.3) has $2\\sqrt{TK\\ln K}$. A different regulariser removes the root of the logarithm and gives the order $\\sqrt{TK}$, which Orabona states is optimal (Theorem 9.2 and the remark after it).</p>\n<h3>How it behaves</h3>\n<p>We drew one table of coin losses with $K=10$ and $T=2520$, in which one arm is better by a gap, and ran each rule 2,000 times on it. Mean regret in units of loss:</p>\n<table><thead><tr><th>gap</th><th>EXP3 (standard deviation)</th><th>Hedge, all arms seen</th><th>arm at random</th></tr></thead><tbody>\n<tr><td>0</td><td>45 (24)</td><td>43</td><td>45</td></tr>\n<tr><td>0.05</td><td>101 (25)</td><td>34</td><td>110</td></tr>\n<tr><td>0.1</td><td>177 (35)</td><td>32</td><td>225</td></tr>\n<tr><td>0.2</td><td>219 (38)</td><td>30</td><td>464</td></tr>\n</tbody></table>\n<p>With a gap of $0.05$ and $250$ tries per arm EXP3 is barely better than choosing at random. The bound holds for the <em>mean</em> over your own draws. A single run can be far worse, and the standard deviation shows it.</p>\n<h3>In code</h3>\n<pre><code class=\"language-python\">import numpy as np\n\ndef exp3(L, eta, rng):\n    \"\"\"L: T x K losses in [0, 1], fixed in advance. Only L[t, a] of the arm played is used.\"\"\"\n    T, K = L.shape\n    S, paid = np.zeros(K), 0.0\n    for t in range(T):\n        p = np.exp(-eta * (S - S.min())); p /= p.sum()\n        a = rng.choice(K, p=p)\n        paid += L[t, a]\n        S[a] += L[t, a] / p[a]                # unbiased estimate of the whole loss vector\n    return paid - L.sum(0).min()\n\nrng = np.random.default_rng(5)\nT, K = 2520, 10\nL = (rng.random((T, K)) &lt; 0.5) * 1.0\nL[:, 0] = rng.random(T) &lt; 0.4               # arm 0 is better by 0.1\neta = np.sqrt(2 * np.log(K) / (T * K))\nr = [exp3(L, eta, rng) for _ in range(100)]\nprint(np.mean(r).round(), np.std(r).round(), round(np.sqrt(2 * T * K * np.log(K))))\n# 180.0 34.0 341\n</code></pre>\n<h3>When to use it</h3>\n<p>Rarely as it stands. EXP3 insures against losses chosen by an opponent. If the arms are stable, a fixed randomised experiment or the <a href=\"#/m/rlt-bandit/learn/0\">rules for stochastic bandits</a> learn much faster. If they drift, see <a href=\"#/m/rlt-bandit/learn/1\">bandits with context</a> and the problems of that module on window length. What to keep is the estimate: <strong>record the probability with which each choice was made</strong>. Then any other routing rule can later be scored without bias on the same log, as long as the log gave every one of its choices a positive probability and orders do not affect one another. A router that is deterministic leaves a log from which nothing about the alternatives can be learned.</p>\n<p>Two assumptions to check first. <em>Loss fixed in advance</em>: false if your orders move the venue you will use next, or if others react to you. The guarantee is then against the losses that occurred, not against those that another choice would have caused. <em>Range</em>: slippage must be scaled into $[0,1]$. One order with ten times the usual slippage sets the scale and with it the price.</p>\n<h3>Leave with</h3>\n<p>Seeing only your own choice costs a factor $2\\sqrt K$ in the bound. Importance weights make the estimate unbiased, and their size makes it noisy. A signal combiner does not have this problem and should not be built as if it had.</p>\n"
    }
  ],
  "cheatsheet": [
    {
      "term": "Regret",
      "formula": "R_T=\\sum_{t\\le T}w_t\\cdot\\ell_t-\\min_i\\sum_{t\\le T}\\ell_{t,i}",
      "note": "Against the best single expert in hindsight, a selected number."
    },
    {
      "term": "Hedge",
      "formula": "w_{t,i}\\propto e^{-\\eta L_{t-1,i}},\\qquad R_T\\le\\frac{\\ln N}{\\eta}+\\frac{\\eta}{8}\\sum_{t}s_t^2",
      "note": "$s_t$ is the spread between the experts on day $t$. Unit spreads: $\\sqrt{T\\ln N/2}$ with known $T$, $\\sqrt{T\\ln N}$ for all $T$ with $\\eta_t=2\\sqrt{\\ln N/t}$."
    },
    {
      "term": "AdaHedge",
      "formula": "\\eta_t=\\frac{\\ln N}{\\Delta_{t-1}},\\qquad R_T\\le2\\sqrt{V_T\\ln N}+s\\big(\\tfrac43\\ln N+2\\big)",
      "note": "$\\Delta$ is the sum of observed mixability gaps, $V_T$ the cumulated variance across experts under the weights played, $s$ the largest spread."
    },
    {
      "term": "Online gradient descent",
      "formula": "R_T\\le\\frac{D^2}{2\\eta}+\\frac{\\eta G^2T}{2}\\ \\to\\ DG\\sqrt T;\\qquad \\mu\\text{-strongly convex: }\\frac{G^2}{2\\mu}(1+\\ln T)",
      "note": "Steps $\\frac D{G\\sqrt T}$ and $\\frac1{\\mu t}$."
    },
    {
      "term": "Half-life as a learning rate",
      "formula": "x_{t+1}=(1-2\\eta)x_t+2\\eta y_t,\\qquad\\text{half-life}=\\frac{\\ln\\frac12}{\\ln(1-2\\eta)}",
      "note": "Squared loss $(x-y)^2$. Step $\\frac1{2t}$ is the running mean, with regret $\\sum_t(x_t-y_t)^2/t$ exactly."
    },
    {
      "term": "Dynamic regret",
      "formula": "\\sum_tf_t(x_t)-f_t(u_t)\\le\\frac{D^2+2DP}{2\\eta}+\\frac{\\eta G^2T}{2},\\qquad P=\\sum_t|u_t-u_{t-1}|",
      "note": "Recommended weight on today for data in $[-B,B]$: $\\sqrt{(1+P/B)/T}$."
    },
    {
      "term": "Bayesian mixture, log loss",
      "formula": "\\sum_t-\\ln\\bar p_t(y_t)\\le\\sum_t-\\ln p_{t,i}(y_t)+\\ln\\frac1{\\pi_i}",
      "note": "Every sequence, no bound on outcomes. Hedge with $\\eta=1$. The same for sleeping experts on their own days."
    },
    {
      "term": "Squared loss on $[-B,B]$",
      "formula": "\\text{weighted mean, }\\eta=\\tfrac1{8B^2}:\\ 8B^2\\ln N;\\qquad\\text{substitution, }\\eta=\\tfrac1{2B^2}:\\ 2B^2\\ln N",
      "note": "$2\\sigma^2\\ln N$ holds for mixture densities; for points only if $\\sigma\\ge2B$."
    },
    {
      "term": "Delay",
      "formula": "R\\le h\\,R(T/h)",
      "note": "$h$-day forecasts made daily: delay $h-1$, $h$ interleaved copies."
    },
    {
      "term": "Fixed share",
      "formula": "v_{t,i}\\propto w_{t,i}e^{-\\ell_{t,i}},\\qquad w_{t+1,i}=(1-\\alpha)v_{t,i}+\\frac{\\alpha}{N-1}(1-v_{t,i})",
      "note": "No weight falls below $\\frac\\alpha{N-1}$. It is the filter of a hidden Markov model with symmetric switching."
    },
    {
      "term": "Tracking bound, log loss",
      "formula": "\\text{regret}\\le\\ln N+m\\ln\\frac{N-1}{\\alpha}+(T-1-m)\\ln\\frac1{1-\\alpha}",
      "note": "Against any path with $m$ switches. Best $\\alpha=\\frac m{T-1}$, known only in hindsight. Divide by $\\eta$ for $\\eta$-exp-concave losses."
    },
    {
      "term": "Price of one switch",
      "formula": "\\approx\\ln\\frac{(N-1)\\,e\\,(T-1)}{m}\\ \\text{nats}",
      "note": "Worst case. 10 to 13 nats for 50 experts and ten years of days."
    },
    {
      "term": "Regret on an interval",
      "formula": "\\ln\\frac{N-1}{\\alpha}+(s-r)\\ln\\frac1{1-\\alpha}",
      "note": "Fixed share, log loss, days $r\\ge2$ to $s$, against any fixed expert."
    },
    {
      "term": "Universal portfolio",
      "formula": "\\hat S_T=\\int S_T(b)\\,d\\mu(b)\\ \\ge\\ \\binom{T+m-1}{m-1}^{-1}S_T^*",
      "note": "Uniform prior. $S^*_T$ is the best constant mix in hindsight. With costs $c$ replace $T$ by $(1+c)T$."
    },
    {
      "term": "Realised cost, two assets",
      "formula": "\\text{regret}\\lesssim\\frac v2\\Big[(b^*-\\tfrac12)^2+\\tfrac1{12}\\Big],\\quad v=\\sum_t\\Big(\\frac{x_{t,1}-x_{t,2}}{b^{*T}x_t}\\Big)^2",
      "note": "Second-order approximation for $b^*$ inside $(0,1)$. $v$ is the variance of the return difference, summed over the sample."
    },
    {
      "term": "Exponentiated gradient",
      "formula": "b_{t+1,j}\\propto b_{t,j}\\exp\\Big(\\eta\\frac{x_{t,j}}{b_t^Tx_t}\\Big),\\qquad\\text{regret}\\le\\frac1r\\sqrt{\\frac{T\\ln m}2}",
      "note": "$r$ is the smallest ratio of the worst to the best price relative on any day, $\\eta=r\\sqrt{8\\ln m/T}$."
    },
    {
      "term": "EXP3",
      "formula": "\\hat\\ell_{t,i}=\\frac{\\ell_{t,i}\\mathbf 1\\{A_t=i\\}}{p_{t,i}},\\qquad\\mathbb E\\,\\text{regret}\\le\\sqrt{2TK\\ln K}",
      "note": "Losses in $[0,1]$, fixed in advance. $2\\sqrt K$ times the full-information bound."
    }
  ],
  "flashcards": [
    {
      "q": "Into which two parts does the regret of Hedge split?",
      "a": "Mix loss minus the best expert, at most $\\frac{\\ln N}\\eta$, and the sum of the mixability gaps, at most $\\frac\\eta8s_t^2$ a day. The first is the price of not knowing the best, the second of playing the average."
    },
    {
      "q": "Your fifty strategies all lose 5% on one day. What is the effect on the Hedge bound?",
      "a": "None. Weights, regret and spread do not change when a constant is added to all losses of a day."
    },
    {
      "q": "Follow the leader: where does it fail and where is it excellent?",
      "a": "Linear losses that alternate: regret at least $\\frac{T-1}2$. Squared losses: it is the running mean with regret at most $4B^2(1+\\ln T)$, since one observation moves the minimiser by $\\frac1t$ only."
    },
    {
      "q": "Why can no learner do much better than $\\sqrt{T\\ln N/2}$?",
      "a": "On fair-coin losses every learner loses $\\frac T2$ on average, while the best of $N$ experts is lucky by about $\\sqrt{T/4}$ times the expected maximum of $N$ normals. For $N=50$, $T=2520$: $56.5$ against the bound $70.2$."
    },
    {
      "q": "What is the step size of an EWMA with a half-life of 21 days?",
      "a": "$\\eta=0.016$: the weight on today is $2\\eta=1-2^{-1/21}=0.032$."
    },
    {
      "q": "How does the best EWMA weight scale with the path length per day?",
      "a": "Like the square root for jumps of fixed size, the power $\\frac23$ for a steady drift, and proportionally for a random walk. The worst-case bound always says square root."
    },
    {
      "q": "Why does log loss have no mixability gap?",
      "a": "The loss of the mixture density is $-\\ln\\sum_iw_ip_i(y)$, which is the mix loss with $\\eta=1$ itself."
    },
    {
      "q": "Fifty forecasts with $\\rho=0.03$, returns within $5\\sigma$. Days until the best one has repaid the worst-case regret?",
      "a": "Log loss 8,700. Squared loss 217,000 with the substitution function and 869,000 with the weighted mean. One asset, one bet a day."
    },
    {
      "q": "A 21-day forecast is made every day. How do you run an online combiner without looking ahead?",
      "a": "Run 21 copies, copy $j$ on days $j,j+21,\\dots$ Each sees its loss before its next round. The regret is at most $21\\,R(T/21)$."
    },
    {
      "q": "After $n$ days of evidence for expert A, the truth changes to B. When does Hedge change its mind, and why is fixed share faster?",
      "a": "After about $n$ more days, since it adds up all evidence with equal weight. In fixed share no weight falls below $\\frac\\alpha{N-1}$, so B has a bounded distance to climb."
    },
    {
      "q": "Fixed share is a Bayesian mixture over what, with which prior?",
      "a": "Over all sequences of experts. The first is uniform, each later day keeps the expert with probability $1-\\alpha$ and otherwise moves to one of the others."
    },
    {
      "q": "What are the three parts of the tracking bound at the best $\\alpha$, read as a code?",
      "a": "$\\ln N$ for the first expert, $\\ln(N-1)$ for each new one, $(T-1)H(\\frac m{T-1})$ for the dates."
    },
    {
      "q": "Two experts differ by $0.1$ standard deviations and one switch occurs. Worst-case regret and simulated regret of fixed share at $\\alpha=1/1000$?",
      "a": "$10.1$ against $2.0$ nats. Before the switch the wrong expert still holds a weight near $\\alpha/I$, not $\\alpha$, and confusing similar experts is cheap."
    },
    {
      "q": "Ten signals, any of which may die. Why is “pick the best signal” the wrong expert set?",
      "a": "Its guarantee is against the best single signal at each time. A book needs the sum of all living ones. Use one pair of experts, alive and dead, for each signal."
    },
    {
      "q": "Why does the universal portfolio cost $(m-1)\\ln T$ nats and not $\\ln m$?",
      "a": "The experts are all points of a simplex of dimension $m-1$. Only the share $a^{m-1}$ of them lies within $a$ of the best, and $a$ must be about $\\frac1T$."
    },
    {
      "q": "Five industries, 100 years: what share of its guarantee did the universal portfolio use up, and did it beat equal weights?",
      "a": "$0.74$ of $37.5$ nats, 2%. It did not beat equal weights in a measurable way. Its weights stayed between 16% and 24%."
    },
    {
      "q": "Why is EXP3 the wrong tool for weighting signals?",
      "a": "What the other signals would have earned is known from prices. EXP3 pays a factor $2\\sqrt K$ for not seeing it."
    }
  ],
  "projects": [
    {
      "id": "mt-ol-p1",
      "title": "AdaHedge against Hedge and follow the leader: the four sequences",
      "level": "replication",
      "hours": "5–8",
      "paper": {
        "label": "de Rooij, van Erven, Grünwald & Koolen, Follow the Leader If You Can, Hedge If You Must, §5",
        "url": "https://arxiv.org/abs/1301.0534"
      },
      "goal": "Repeat the experiments of section 5 of the paper for follow the leader, Hedge with a fixed rate and AdaHedge. See on data built by hand when a small learning rate protects, when it hurts, and when the observed gaps choose it well.",
      "data": "None to download. Two experts, 1,000 rounds. The first loss vector is $(\\frac12,0)$ in experiment 1 and $(1,0)$ in the others. Every later vector is $(0,1)$ or $(1,0)$, whichever brings $L_{t,1}-L_{t,2}$ closer to a target $f(t)$: $0$, $\\frac32$, $t^{0.4}$ and $t^{0.6}$.",
      "steps": [
        "Build the four sequences. Check the final totals of the two experts before you run any algorithm.",
        "Write Hedge with weights computed from totals minus the smallest total, and AdaHedge with the gap clipped at zero. Compute the mix loss in a form that does not overflow for $\\eta=\\infty$ and for very small $\\eta$.",
        "Run follow the leader (ties split evenly), $\\eta=1$, the tuned rate $\\sqrt{8\\ln2/T}$ and AdaHedge on all four. Plot regret against time.",
        "For each sequence plot the final regret against $\\eta$ from $10^{-5}$ to $10^5$. Mark where AdaHedge's last rate lies.",
        "Check on every run: regret of AdaHedge at most twice its cumulated gap, and at most $2\\sqrt{V_T\\ln2}+\\frac43\\ln2+2$.",
        "Explain experiment 3 in five sentences: why does AdaHedge keep paying although one expert is better?"
      ],
      "deliverables": [
        "A tested function for Hedge and AdaHedge that accepts losses of any scale.",
        "Four regret plots and four plots of regret against the rate.",
        "A table of final regrets with the bounds next to them."
      ],
      "acceptance": [
        "Final totals of the experts: $(499.5,500)$, $(501,499)$, $(508,492)$ and $(532,468)$. The last two pairs are printed in the paper.",
        "Experiment 1: follow the leader $499.75$, $\\eta=1$ $122.6\\pm0.1$, tuned rate $9.55\\pm0.01$, AdaHedge $13.17\\pm0.01$.",
        "Experiment 2: follow the leader $0.5$, AdaHedge $13.38\\pm0.01$. Experiment 3: AdaHedge $14.66\\pm0.01$, $\\eta=1$ $2.04\\pm0.01$. Experiment 4: AdaHedge $1.47\\pm0.01$, tuned rate $11.76\\pm0.01$.",
        "Multiply all losses by $37$ and add a different random number to each day: the weights of AdaHedge change by less than $10^{-9}$."
      ],
      "extensions": [
        "Run it on the 49 industry portfolios of the Kenneth French library, 23 December 2015 to 31 December 2025, loss = minus the simple return. We found a regret of 17.8% a year for AdaHedge and 15.4% for equal weights (file of December 2026). Then clip the losses of the most violent days. What does it do to the bound and to the realised regret?",
        "Add the FlipFlop rule of the paper's section 3."
      ]
    },
    {
      "id": "mt-ol-p2",
      "title": "A factor combiner with a regret budget",
      "level": "core",
      "hours": "8–12",
      "goal": "Combine six public factors online, with the regret you accept written down in nats before the data are opened. Then compare budget, realised regret and what you actually wanted, which may not be log wealth.",
      "data": "Daily US factors Mkt−RF, SMB, HML, RMW, CMA and momentum from the Kenneth French library, July 1963 on (free). Gross of all costs, and a set of factors chosen after they were known to have worked in this period: no claim about tradable returns.",
      "steps": [
        "Before downloading, write one page: $N=6$ experts, $T\\approx15{,}700$ days, the comparators (best single factor; best path with 3, 6 and 12 switches), the share rates $0$, $\\frac1{2520}$, $\\frac1{252}$, $\\frac1{21}$, and the budget in nats for each pair. Say which one you would run.",
        "Expert $i$ holds factor $i$ scaled to 10% annual volatility by a causal exponential average of squared returns (half-life 60 days, leverage at most 5, first 250 days for the start). Its loss is $-\\ln(1+r_{t,i})$, so the mixture is a fund of six accounts and the theorem holds exactly.",
        "Implement fixed share and the best path with at most $m$ switches by dynamic programming. The second is retrospective.",
        "Report log wealth, realised regret against each comparator, largest weight, turnover between accounts and the Sharpe ratio over the whole period, next to equal weights rebalanced daily.",
        "Block bootstrap (blocks of one year) for the difference to equal weights.",
        "Half a page: which part of the budget was used, and was log wealth at this bet size the right objective?"
      ],
      "deliverables": [
        "The dated budget page, unchanged after the data were opened.",
        "Code with a test of the bound on random losses.",
        "Table and the closing half page."
      ],
      "acceptance": [
        "Budget for the static mixture: $\\ln6=1.79$ nats, $0.029$ a year over 62 years. For $\\alpha=\\frac1{2520}$ and six switches: $64.7$ nats.",
        "No realised regret exceeds its bound, to rounding error. In our run (data to October 2026) the static mixture ends $1.73$ nats behind momentum, the best single factor: 97% of its budget is used. This is the bound at its equality: the mixture is one sixth of each account, so its regret is $\\ln6+\\ln w$, where $w=0.94$ is the final weight of momentum.",
        "Changing the data after day $t$ leaves all weights up to day $t+1$ unchanged.",
        "Over the whole period (end of June 1964 to October 2026, after the 250 days of the start), the static mixture has the highest log wealth ($5.4$ nats against $3.5$ for equal weights) and the lowest Sharpe ratio ($1.18$ against $1.61$), because it ends with more than 90% in momentum. Fixed share with $\\frac1{2520}$ gives $4.3$ nats and $1.67$. Tolerance $0.1$ nats and $0.03$. All weights are causal, so no number here is fitted in the sample. They are not evidence for the future either: the period is one sample, and the six factors were selected with knowledge of it."
      ],
      "extensions": [
        "Subtract a cost per unit of turnover between accounts and inside each factor, with your own stated assumption, and find the share rate that survives.",
        "Scale all accounts to 20% volatility and explain why the mixture concentrates faster."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The basic bounds are thirty years old and tight. Current work asks for guarantees that adapt: to losses with fat tails, to unknown scale, to a comparator of unknown size, without a rate to tune. The first line below addresses the term that spoiled the industry example of the first lesson.",
    "threads": [
      {
        "title": "Experts with heavy-tailed losses",
        "why": "Adaptive bounds contain the largest single loss as a “lower-order term”. For fat tails it can dominate and grow like $\\sqrt{NT}$. Moulin, Esposito and van der Hoeven remove it by clipping losses against a running scale and reach $\\sqrt{\\theta T\\ln N}$, with $\\theta$ a bound on the second moment that need not be known (NeurIPS 2025; version 3, January 2026). Shibukawa and Ito treat losses with fewer than two moments and find the optimal rate, again without knowing the tail (October 2026). We read the introductions and main statements, not the proofs.",
        "refs": [
          {
            "label": "Moulin, Esposito & van der Hoeven: When Lower-Order Terms Dominate: Adaptive Expert Algorithms for Heavy-Tailed Losses",
            "url": "https://arxiv.org/abs/2506.01722"
          },
          {
            "label": "Shibukawa & Ito: Prediction with Expert Advice under Heavy-Tailed Losses",
            "url": "https://arxiv.org/abs/2610.14904"
          }
        ]
      },
      {
        "title": "No learning rate at all: coin betting",
        "why": "A learner can be built from a gambler who bets on the sign of the next gradient. A lower bound on his wealth becomes a regret bound, and no rate has to be tuned (Orabona and Pál, version 4, November 2016; abstract read). Orabona's book gives $\\sqrt{20\\,T(\\mathrm{KL}(u\\,\\|\\,\\pi)+1)}$ for losses in $[-1,1]$ and any mixture $u$ of experts, with $T$ known. A comparator near your prior is cheap. The same betting argument drives the <a href=\"#/m/hds-mult/learn/3\">e-values</a> of another subject.",
        "refs": [
          {
            "label": "Orabona & Pál: Coin Betting and Parameter-Free Online Learning",
            "url": "https://arxiv.org/abs/1602.04128"
          },
          {
            "label": "Orabona: A Modern Introduction to Online Learning, chapter 13",
            "url": "https://arxiv.org/abs/1912.13213"
          }
        ]
      },
      {
        "title": "Adapting without knowing the rate of change",
        "why": "Fixed share needs $\\alpha$ in advance. Strongly adaptive algorithms are near-optimal on every interval at once, by running copies started at many dates (Daniely, Gonen and Shalev-Shwartz, version 3, June 2015). A paper of 29 October 2026 shows that such interval bounds imply small regret for all discount factors simultaneously, for convex, strongly convex and exp-concave losses. In the language of this module: one learner that is good for every half-life. The logarithmic factors are the price, and at trading signal strengths they matter. We read the abstracts and introductions.",
        "refs": [
          {
            "label": "Daniely, Gonen & Shalev-Shwartz: Strongly Adaptive Online Learning",
            "url": "https://arxiv.org/abs/1502.07073"
          },
          {
            "label": "Yang, Yang & Zhang: Strongly Adaptive Online Learning Achieves Uniform Discounted Regret",
            "url": "https://arxiv.org/abs/2610.39292"
          }
        ]
      },
      {
        "title": "Optimal portfolio regret at a bounded cost per day",
        "why": "The universal portfolio has the optimal regret of order $m\\ln T$ and is expensive to compute. Jézéquel, Ostrovskii and Gaillard reach the order with a run time per round that grows linearly in $T$ (version 2, March 2025). A preprint of 22 December 2026 claims it with memory and time per round that do not depend on $T$, and says that the main theorem was checked in Lean 4; its own constants are very large. These results settle questions of computation. They do not change the price in nats, which is the obstacle for investors. We read the abstracts and introductions.",
        "refs": [
          {
            "label": "Jézéquel, Ostrovskii & Gaillard: Efficient and Near-Optimal Online Portfolio Selection",
            "url": "https://arxiv.org/abs/2209.13932"
          },
          {
            "label": "Jouanne, Santoni & Scullin: Online portfolio selection with regret O(d log T) in memory and time per round independent of T",
            "url": "https://arxiv.org/abs/2612.38058"
          }
        ]
      }
    ],
    "openQuestions": [
      "Is there a regret notion between “every sequence” and “independent data” whose bounds have the size of real return differences?",
      "How should trading costs enter, when the cost depends on the change of the combined position and not on the change of the weights?",
      "Can the number $B$ in the price of squared loss be replaced by a robust scale, so that a few extreme days void nothing?"
    ],
    "brainstorm": [
      "Take your own list of live signals. Write down prior weights today, in nats, and see in a year which prices were too high.",
      "Add the rule “equal weights” as one more expert. What does it cost, and what does it guarantee?",
      "For one signal, write down how its target moves (jumps, drift, wiggles) and derive the half-life from that alone. Then compare it with the one in production."
    ]
  }
});
