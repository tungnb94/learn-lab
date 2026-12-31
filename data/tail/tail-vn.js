LAB.module("tail", {
  "id": "tail-vn",
  "order": 5,
  "title": "Vietnam and other markets with limits",
  "summary": "What a daily price limit does to tail estimates, and what happens when you cannot sell. The thread to follow: a limit clips today's return and moves the rest to tomorrow. The total is right, every single day is not, and the danger of a locked position lies in the payments that cannot wait for the first free day.",
  "sources": [
    {
      "label": "Nguyen — Applying Tidy Finance with Python to Vietnam, ch. 39: Price Limits and Volatility",
      "url": "https://mikenguyen13.github.io/tidy_finance_vn/55_price_limits_and_volatility.html"
    },
    {
      "label": "Das (August 2026) — Retained hidden excess generates memory in price-limited markets",
      "url": "https://arxiv.org/abs/2608.08625"
    },
    {
      "label": "Wei (1998) — A censored-GARCH model of asset returns with price limits (abstract)",
      "url": "https://ideas.repec.org/p/cor/louvco/1998015.html"
    },
    {
      "label": "Brigo & Nordio (2010) — Liquidity-adjusted Market Risk Measures with Stochastic Holding Period",
      "url": "https://arxiv.org/abs/1009.3760"
    },
    {
      "label": "Vietnam Exchange, Decision 17/QĐ-HĐTV of 31 March 2022 (in Vietnamese; replaced in 2026)",
      "url": "https://mbs.com.vn/files/uploads/2025/04/17_qd-hdtv_quy-che-niem-yet-va-giao-dich-ck-niem-yet.pdf"
    },
    {
      "label": "VSDC — clearing and settlement of stocks",
      "url": "https://vsdc.vn/en/sd/XAz40d2Q-9j569TvBgLQaQ"
    },
    {
      "label": "PHS — index futures contract table",
      "url": "https://www.phs.vn/en/products/regulations-on-vn30-vn100-index-futures-contracts/170"
    }
  ],
  "lessons": [
    {
      "id": "tail-vn-1",
      "title": "Price limits hide the tail",
      "minutes": 100,
      "links": [
        {
          "label": "Nguyen — Applying Tidy Finance with Python to Vietnam, ch. 39, §39.1, §39.3, §39.4, §39.5.2, §39.8.2",
          "url": "https://mikenguyen13.github.io/tidy_finance_vn/55_price_limits_and_volatility.html"
        },
        {
          "label": "Das (August 2026) — Retained hidden excess generates memory in price-limited markets, §II–V",
          "url": "https://arxiv.org/abs/2608.08625"
        },
        {
          "label": "Wei (1998) — A censored-GARCH model of asset returns with price limits (abstract)",
          "url": "https://ideas.repec.org/p/cor/louvco/1998015.html"
        },
        {
          "label": "Vietnam Exchange, Decision 17/QĐ-HĐTV (2022), Article 31 and appendix, in Vietnamese",
          "url": "https://mbs.com.vn/files/uploads/2025/04/17_qd-hdtv_quy-che-niem-yet-va-giao-dich-ck-niem-yet.pdf"
        },
        {
          "label": "On this site: Estimating a tail",
          "url": "#/m/tail-evt/learn/2"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>A limit does two different things: it clips today's return, and it moves the rest to tomorrow. Most mistakes come from modelling only the first.</li><li>The daily variance is wrong and the long-run variance is right. Find the one line in the proof that does this.</li><li>The total return of a limit run is the right data, and its density is the wrong likelihood. See which factor is missing.</li><li>Restart days: a small sample chosen by a rule that is known the evening before. That is why the choice does no harm.</li></ul><h3>Predict before you read</h3><ol><li>A stock has a true volatility of 3.5% a day and normal moves. By how much does a 7% limit lower the measured volatility: 4%, 10%, 25%?</li><li>Treat every limit day as “at least 7%” and fit a tail by maximum likelihood. Is the tail now too light, right, or too heavy?</li><li>A stock has closed limit-down three days in a row. Is a fourth such day more or less likely than a second one was after the first?</li></ol><h3>Leave with</h3><p>Equation (1), the lemma on free days, the likelihood of a run with its two wrong shortcuts, and the Tobit fit on restart days as your default tool. You should be able to say, for any tail number of a stock in a market with limits, whether it is an estimate or only a lower bound.</p><h3>Equity-QR angle</h3><p>Every risk number built on daily returns of Vietnamese stocks passes through a limit: volatility, beta, momentum, VaR. The fix costs a few lines. The lab uses simulated prices, so you know the truth and can see which correction finds it.</p>"
    },
    {
      "id": "tail-vn-2",
      "title": "Not being able to sell",
      "minutes": 45,
      "links": [
        {
          "label": "Brigo & Nordio (2010) — Liquidity-adjusted Market Risk Measures with Stochastic Holding Period, §2",
          "url": "https://arxiv.org/abs/1009.3760"
        },
        {
          "label": "VSDC — clearing and settlement of stocks (T+2)",
          "url": "https://vsdc.vn/en/sd/XAz40d2Q-9j569TvBgLQaQ"
        },
        {
          "label": "PHS — VN30 and VN100 index futures contract table",
          "url": "https://www.phs.vn/en/products/regulations-on-vn30-vn100-index-futures-contracts/170"
        },
        {
          "label": "On this site: Almgren–Chriss, stochastic notes 14.4",
          "url": "stochastic-notes/ch14.html#sec-ctl-ac"
        },
        {
          "label": "On this site: margin, intraday book chapter 14",
          "url": "intraday-book/ch14.html#sec-risk-margin"
        }
      ],
      "focus": "<p>The last lesson asked how large the move was. This one asks what you lose when you cannot trade. All moves are log returns, unless a percentage of a price is meant. The numbers are our own computations; the rules are linked, with the date on which they were read. Limits, margin rates and settlement times change: check the current rule before you act on any of them.</p>\n<h3>Days to exit</h3>\n<p>You hold a position of value $V$ in a stock with average daily turnover $A$ and you take at most a share $\\pi$ of the volume. The exit takes $n=V/(\\pi A)$ days. With $V=32$ billion dong, $A=20$ billion and $\\pi=20\\%$, you sell $4$ billion a day and need $n=8$ days.</p>\n<p>Turnover in $A$ must be turnover you can take part in. On a day locked at the floor few buy orders arrive, and negotiated deals must stay inside the band too (<a href=\"https://mbs.com.vn/files/uploads/2025/04/17_qd-hdtv_quy-che-niem-yet-va-giao-dich-ck-niem-yet.pdf\">Decision 17 of 2022</a>, Article 25; replaced in 2026 by a text we could not read). Take $A$ from bad weeks, not from the average year.</p>\n<h3>Loss while waiting: the worked calculation</h3>\n<p>You sell one eighth at each close. During day 1 you hold everything, during day 2 seven eighths, during day 8 one eighth. With independent daily losses $X_j$ the loss relative to today's price is about $\\sum_jw_jX_j$ with $w_j=\\frac{9-j}8$. For a tail with index $\\alpha$, one bad day makes a bad week. By the weighted one-jump formula of <a href=\"#/m/tail-evt/learn/0\">the first lesson</a>,</p>\n$$\\Pr\\Big(\\sum_jw_jX_j\\gt x\\Big)\\sim\\Big(\\sum_jw_j^\\alpha\\Big)\\bar F(x),\\qquad\\text{so far-out quantiles grow by the factor }\\Big(\\sum_jw_j^\\alpha\\Big)^{1/\\alpha}.$$\n<p>For $n$ equal pieces and $\\alpha=3$ the sum has a closed form: $\\sum_{i=1}^n(\\frac in)^3=\\frac{(n+1)^2}{4n}$. Here it is $\\frac{81}{32}=2.53$, with cube root $1.36$. Holding everything for eight days gives $8^{1/3}=2$. Square-root scaling gives $\\sqrt{\\sum w_j^2}=1.79$ and $\\sqrt8=2.83$. Which is right? For $t_3$ moves with volatility $2.5\\%$, summed exactly by Fourier transform:</p>\n<table><thead><tr><th></th><th>one day</th><th>sell over 8 days</th><th>factor</th><th>hold 8 days</th><th>factor</th></tr></thead><tbody>\n<tr><td>VaR 99%</td><td>6.6%</td><td>11.1%</td><td>1.70</td><td>17.5%</td><td>2.67</td></tr>\n<tr><td>VaR 99.9%</td><td>14.8%</td><td>21.6%</td><td>1.46</td><td>32.5%</td><td>2.20</td></tr>\n<tr><td>one-jump rule</td><td></td><td></td><td>1.36</td><td></td><td>2</td></tr>\n<tr><td>square root</td><td></td><td></td><td>1.79</td><td></td><td>2.83</td></tr></tbody></table>\n<p>At $99\\%$ use the square root: here it is a little cautious. The one-jump factor is a limit for far-out quantiles and is still too small at $99.9\\%$. Its use is another one: it says <em>what</em> the bad case looks like. It is one shock in the first days, while you still hold most of the position. Selling faster at the start helps more against it than any refinement at the end.</p>\n<p>The choice of speed against market impact is the problem of Almgren and Chriss: <a href=\"stochastic-notes/ch14.html#sec-ctl-ac\">Section 14.4 of the stochastic notes</a>. Their risk term is the variance and trading is always possible. A cap on participation and days without buyers are outside that model.</p>\n<h3>A limit-down run</h3>\n<p>A stock should fall $20\\%$ at once and the limit is $7\\%$. The number of days is $\\log0.80/\\log0.93=3.07$: three locked days, since $0.93^3=0.804$, and a last fall of $0.5\\%$. At ±10% it takes $2.1$ days, at ±15% $1.4$. You lose $20\\%$ in any case. What did the lock cost you?</p>\n<p>In the model of the last lesson, almost nothing, under three conditions: all of the gap is carried over; later moves are independent with mean zero, so the lock causes neither forced selling nor a rebound; and you owe no payment while you wait. We simulated $1.2$ million first limit-down closes ($t_3$, volatility $3\\%$) and compared an investor who must wait for a free close with one whose stock opens tomorrow without a limit, at the true price. Quantiles are simple losses relative to the first limit-down close; the mean is that of the log loss, because a $t$-distributed log move has no mean simple return.</p>\n<table><thead><tr><th>further loss after the first limit-down close</th><th>mean (log)</th><th>99%</th><th>99.9%</th></tr></thead><tbody>\n<tr><td>sell all at the next close, limit removed</td><td>4.0%</td><td>25.4%</td><td>50.0%</td></tr>\n<tr><td>sell all at the first free close</td><td>4.0%</td><td>26.2%</td><td>51.0%</td></tr>\n<tr><td>sell in eighths, limit removed</td><td>4.0%</td><td>26.5%</td><td>50.4%</td></tr>\n<tr><td>sell in eighths on closes that are not limit-down</td><td>4.1%</td><td>27.3%</td><td>51.3%</td></tr></tbody></table>\n<p>The means agree for a reason: waiting ends at a time that does not look ahead, the true log moves have mean zero, and at the first free close the observed price is the true one. The loss was there on the first evening. The limit only hid it. The wait adds risk, not expected loss: just under one point at $99\\%$, because the stocks that stay locked had the largest shocks. Two conclusions:</p>\n<ul><li>Mark a stock that is locked at the floor <em>below</em> the floor. With $\\alpha=3$ the expected hidden loss after the first day is $\\ell/(\\alpha-1)=3.6\\%$ of the position ($4.0\\%$ for the $t_3$ moves of the table), and the $99\\%$ case is near $26\\%$.</li><li>The real cost of a lock comes from what the simulation leaves out: money you must pay before you can sell (a margin call, a redemption, a hedge), and selling by others in that position, which breaks the second condition.</li></ul>\n<h3>The hedge on a locked day</h3>\n<p>A book holds $100$ billion dong of small caps and is short VN30 futures for the same amount. The contract is worth index × 100,000 dong and has its own ±7% limit around the last settlement price (<a href=\"https://www.phs.vn/en/products/regulations-on-vn30-vn100-index-futures-contracts/170\">a broker's contract table</a>, undated, read on 31 December 2026; we could not read an exchange page, so check the contract specification). With the index at $1{,}800$ a contract is worth $180$ million, so you are short $556$. Initial margin is $17\\%$ of the value at the clearing house since 15 December 2022 (<a href=\"https://nhadautu.vn/nang-ty-le-ky-quy-chung-khoan-phai-sinh-tu-13-len-17-d72538.html\">press report of 12 December 2022</a>). On 31 December 2026 one broker's undated <a href=\"https://phs.vn/en/products/management-parameters-12\">page</a> showed $17\\%$ and <a href=\"https://fpts.com.vn/customer-service/securities-trading/derivatives-trading-guide/margin-requirements/\">another's</a> $17.85\\%$: check your own broker's rate. With $17\\%$ the margin is about $17$ billion.</p>\n<p>Bad news for small companies: your stocks should fall $20\\%$ and lock at $-7\\%$. The large caps are not affected and the index rises $2\\%$.</p>\n<ul><li>Stocks, reported: $-7$ billion. Stocks, hidden: another $-13$.</li><li>Futures: $-2$ billion, <em>in cash</em>, charged to the margin account today and due before the next session.</li><li>Shares sold today: none. The hedge has turned a paper loss into a payment while the asset that should fund it cannot be sold.</li></ul>\n<p>The hedge removes the index. It cannot remove the difference between your stocks and the index, and on such a day that is all there is. A joint scenario of this kind belongs in the list of <a href=\"#/m/tail-dep/learn/2\">stress tests</a>.</p>\n<p>How much cash should stand behind the short future? Two limit-up days in a row raise the index price by $1.07^2-1=14.5\\%$. You pay $14.5$ billion, and the margin on the larger contract value rises by $17\\%\\times14.5=2.5$. Together with the initial margin that is $34$ billion for a hedge of $100$. A plan with $17$ is a plan to be closed out on the worst day. The intraday book treats <a href=\"intraday-book/ch14.html#sec-risk-margin\">margin</a> and <a href=\"intraday-book/ch14.html#sec-risk-gaps\">gaps</a> in general.</p>\n<h3>Settlement is a forced holding period</h3>\n<p>Shares settle on T+2 (<a href=\"https://vsdc.vn/en/sd/XAz40d2Q-9j569TvBgLQaQ\">the depository's page</a>, undated, read on 31 December 2026). Since 29 August 2022 they arrive before 13:00 on that day and can be sold in its afternoon session (<a href=\"https://nhadautu.vn/giao-dich-t2-tu-ngay-29-8-d68769.html\">press report of 19 August 2022</a>; no official page found for the hour: check the current rule). So a purchase is a commitment for two nights. The worst case inside the rules: you buy at the ceiling, $1.07$ times the reference price, and the stock closes at the floor on T, T+1 and T+2. The price is then $0.93^3$, and the loss is $1-0.804/1.07=24.8\\%$, with no chance to sell before the last afternoon, and none then either if the stock is still locked at the floor. Three things follow.</p>\n<ul><li>A stop-loss does not exist in the first two days. Size the position for the loss at T+2, not for the stop.</li><li>The shortest honest horizon for a VaR of a new position is two days.</li><li>Cash from a sale also comes on T+2. Money that a margin call wants tomorrow morning cannot come from shares sold today, unless somebody lends against the sale.</li></ul>\n<h3>A random horizon</h3>\n<p>The exit time is itself uncertain and is long exactly when things are bad. Brigo and Nordio (<a href=\"https://arxiv.org/abs/1009.3760\">2010</a>, §2) put a random holding period into VaR. In their example the horizon is $10$ days with probability $99\\%$ and $75$ days with $1\\%$. The moves are normal with mean $-1.5\\%$ and volatility $30\\%$ a year. The VaR at $99.96\\%$ rises from $20.2$ to $29.2$ per $100$ of exposure, although the mean horizon hardly changes. We recomputed these figures. The mixture makes the tail heavier than that of any single normal law. In your own numbers: ask for the VaR at the horizon that belongs to the bad state, not at the average one.</p>\n<h3>What it means in practice</h3>\n<p><em>This section is not from the sources.</em> Give each position three numbers: days to exit at a fixed participation in a bad week, the loss at $99\\%$ over that time, and its share of the part of the book that takes longer than, say, five days. Limit the third one. It is the number that decides whether a redemption is a nuisance or a fire sale. How to choose the size when a crash is possible is treated in <a href=\"#/m/tail-size/learn/1\">another module</a>.</p>\n<h3>Leave with</h3>\n<p>Loss factor for selling in $n$ equal pieces: $\\sqrt{\\sum w_j^2}$ at $99\\%$, one jump beyond. A lock hides a loss that has already happened; it becomes dangerous through payments that cannot wait. A hedge with a daily cash settlement needs its own cash.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Observed return with a limit",
      "formula": "R_t=\\operatorname{clip}(G_{t-1}+X_t,-\\ell,u),\\quad G_t=G_{t-1}+X_t-R_t",
      "note": "G is the hidden gap. In logs: ℓ = 7.26%, u = 6.77% for a limit of 7%."
    },
    {
      "term": "Free days",
      "formula": "\\text{day }t\\text{ free}\\;\\Rightarrow\\;G_t=0,\\qquad\\sum R=\\sum X\\ \\text{between free days}",
      "note": "Totals of whole runs are correct data."
    },
    {
      "term": "Variance lost by clipping",
      "formula": "\\sigma^2-\\mathbb E\\min(X^2,c^2)=\\int_c^\\infty2x\\Pr(|X|\\gt x)\\,dx",
      "note": "Mean zero, finite variance."
    },
    {
      "term": "Clipped normal variance",
      "formula": "v(a)=2\\Phi(a)-1-2a\\varphi(a)+2a^2\\bar\\Phi(a),\\quad a=c/\\sigma",
      "note": "v(2) = 0.92, v(1.5) = 0.78, v(1) = 0.52."
    },
    {
      "term": "Long-run variance",
      "formula": "\\frac1{\\sqrt n}\\Big(\\sum_{t\\le n}R_t-n\\mu\\Big)\\to N(0,\\sigma^2)",
      "note": "Needs full carry-over, finite variance, −ℓ < μ < u."
    },
    {
      "term": "Likelihood of a run",
      "formula": "L_k(r)=f^{*(k+1)}(s)\\cdot\\Pr(S_1\\le-\\ell,\\dots,S_k\\le-k\\ell\\mid S_{k+1}=s)",
      "note": "s = r − kℓ. Dropping the second factor makes the tail too light."
    },
    {
      "term": "Run likelihood, recursion",
      "formula": "q_1(g)=f(g-\\ell),\\ q_{j+1}(g)=\\int_{-\\infty}^0q_j(h)f(g-h-\\ell)dh,\\ L_k=\\int_{-\\infty}^0q_k(h)f(r-h)dh",
      "note": "g ≤ 0 is the gap after limit-down days."
    },
    {
      "term": "Restart days",
      "formula": "R_t\\overset{d}{=}\\operatorname{clip}(X)\\ \\text{if day }t-1\\text{ was free}",
      "note": "Tobit is correct here, for any carry-over. On all days it is not."
    },
    {
      "term": "Hill under a limit",
      "formula": "\\mathbb E[\\log(L/w)\\mid L\\gt w]=\\xi\\big(1-(w/\\ell)^\\alpha\\big)",
      "note": "Exact Pareto tail. H = 0 if k is below the number of limit days."
    },
    {
      "term": "Censored Hill",
      "formula": "\\hat\\xi=\\frac{\\sum\\log(L_i/w)}{\\#\\{w\\lt L_i\\lt\\ell\\}}",
      "note": "Use restart days only."
    },
    {
      "term": "One more limit day",
      "formula": "\\Pr(\\text{day }k+1\\mid k)\\approx\\Big(\\frac k{k+1}\\Big)^\\alpha",
      "note": "One shock, Pareto tail. α = 3: 0.13, 0.30, 0.42, 0.51. Rises with k."
    },
    {
      "term": "Mean hidden loss after day 1",
      "formula": "\\ell/(\\alpha-1)",
      "note": "3.6% for α = 3 and a 7% limit."
    },
    {
      "term": "Days to exit",
      "formula": "n=V/(\\pi A)",
      "note": "Turnover A from bad weeks."
    },
    {
      "term": "Loss factor of a sale in n pieces",
      "formula": "\\Big(\\sum_{i=1}^n(i/n)^2\\Big)^{1/2}\\ \\text{at }99\\%,\\qquad\\Big(\\frac{(n+1)^2}{4n}\\Big)^{1/3}\\ \\text{far out},\\ \\alpha=3",
      "note": "n = 8: 1.79 and 1.36; exact at 99% for t₃: 1.70, at 99.9%: 1.46."
    },
    {
      "term": "Length of a lock",
      "formula": "\\log(1-\\text{fall})/\\log(1-\\text{limit})",
      "note": "20% at a 7% limit: 3.07 days."
    },
    {
      "term": "Cash behind a short future",
      "formula": "m+(1+m)\\big((1+c)^2-1\\big)",
      "note": "Two limit-up days, m = 17%, c = 7%: 34% of the notional. Margin rate and limit as read in December 2026; check the current ones."
    },
    {
      "term": "Settlement T+2",
      "formula": "1-0.93^3/1.07=24.8\\%",
      "note": "Worst fall from a purchase at the ceiling to the first possible sale, at a 7% limit and T+2. Check the current rule."
    }
  ],
  "flashcards": [
    {
      "q": "Why is Tobit on all days wrong in a market with price limits?",
      "a": "A limit day after a limit day is not a new shock: its return contains the gap from yesterday. One shock is counted several times and the fitted tail is too heavy."
    },
    {
      "q": "Prove that the gap is zero after a free day.",
      "a": "On a free day the clip does nothing, so $R_t=G_{t-1}+X_t$ and $G_t=G_{t-1}+X_t-R_t=0$."
    },
    {
      "q": "Why does the long-run variance survive the limit?",
      "a": "$\\sum_{t\\le n}R_t=\\sum_{t\\le n}X_t-G_n$, and $G_n$ is bounded in law by the maximum of a random walk with negative drift, so $G_n/\\sqrt n\\to0$."
    },
    {
      "q": "Where does the variance go that the limit takes from daily returns?",
      "a": "Into positive autocovariances at the next lags."
    },
    {
      "q": "The total return of a limit run is the right data. Why is its density not the likelihood?",
      "a": "The likelihood also contains the probability, given the total, that the path was beyond the limit on every day of the run. This depends on the parameters."
    },
    {
      "q": "What is a restart day, and why is it safe to select by it?",
      "a": "A day after a free day. The choice is known the evening before, and the return is $\\operatorname{clip}(X_t)$ with $X_t$ independent of the past."
    },
    {
      "q": "What do restart days throw away?",
      "a": "How far beyond the limit the move went. They say only “at least the limit”."
    },
    {
      "q": "Hill estimate on observed returns with $k$ below the number of limit days?",
      "a": "Zero. All the largest losses are equal to the limit."
    },
    {
      "q": "$\\alpha=3$, threshold $5\\%$, limit $7.26\\%$: mean of the Hill estimate?",
      "a": "$\\frac13(1-(5/7.26)^3)=0.224$ instead of $0.333$. One would report an index of $4.5$."
    },
    {
      "q": "After three limit-down days in a row, is another one more or less likely than after one?",
      "a": "More likely: about $(3/4)^\\alpha$ against $(1/2)^\\alpha$, that is $0.42$ against $0.13$ for $\\alpha=3$. A long run is evidence of a large shock."
    },
    {
      "q": "Can an observed VaR be too high because of limits?",
      "a": "Yes, inside the limit: carried-over losses add bad days. With t₃ moves of volatility 3% the 97.5% quantile is 5.9 instead of 5.5."
    },
    {
      "q": "What does an observed 99% VaR equal to the limit tell you?",
      "a": "That the true VaR is at least about the limit. It is a censored statement."
    },
    {
      "q": "What does a lock at the floor cost, if all of the gap is carried over, later moves are independent with mean zero, and nobody forces you to pay?",
      "a": "Nothing in the mean of the log loss, and under one point at 99% in the simulation of the lesson (independent moves with mean zero): the loss had already happened. The cost comes from payments that cannot wait."
    },
    {
      "q": "Why does an index hedge need its own cash?",
      "a": "Futures gains and losses are paid daily. If the index rises while the stocks are locked, the payment is due and the stocks cannot be sold."
    },
    {
      "q": "Which loss factor for a sale in equal pieces: square root or one jump?",
      "a": "Square root at 99%, a little cautious. One jump is the limit far out and shows what the bad case is: a shock while most is still held."
    },
    {
      "q": "Why is a stop-loss useless in the first two days after a purchase in Vietnam?",
      "a": "Shares arrive on T+2 (rule as read in December 2026; check the current one). Until then they cannot be sold."
    }
  ],
  "projects": [
    {
      "id": "tail-vn-p1",
      "title": "Is the hidden move carried over?",
      "level": "core",
      "hours": "6–10",
      "goal": "The exact likelihood assumes that all of the hidden gap is there the next morning. Turn this into a parameter and a test. You should finish knowing how many limit days a verdict needs, and what else than a fading gap can make the test reject.",
      "data": "Simulation with stated seeds. No market data are needed. If you later use real prices, use only data you are licensed to use and take floor and ceiling prices from the exchange's price files, not from a rounding rule.",
      "steps": [
        "Extend the recursion of the lesson to $R_t=\\operatorname{clip}(\\lambda G_{t-1}+X_t)$. Only the arguments of $f$ change: $g-\\lambda h-\\ell$ inside a run and $r-\\lambda h$ at its end.",
        "Simulate 24 stocks with 2,500 days, $t_3$ moves, volatility 3%, for $\\lambda=1$ and $\\lambda=\\frac12$. Estimate $(s,\\nu,\\lambda)$ for each stock.",
        "Compute the likelihood ratio statistic of $\\lambda=1$ and compare it with $3.84$.",
        "Repeat with GARCH moves and independent fits. Does the test reject a true full carry-over? Explain the direction.",
        "Add an overreaction: the true price moves back by a fifth of the last limit move. What does the estimate of λ say now?",
        "Find the number of limit runs at which the test has 80% power against λ = 0.8."
      ],
      "deliverables": [
        "Code of the extended likelihood with a check against simulated runs of length two.",
        "A table: estimate, standard error, rejection rate, for each of the markets.",
        "Half a page: what a rejection does and does not prove."
      ],
      "acceptance": [
        "$\\lambda=1$: mean estimate $1.00\\pm0.06$, standard deviation across stocks about $0.11$, at most 3 of 24 rejections.",
        "$\\lambda=\\frac12$: mean estimate $0.53\\pm0.06$, at least 20 of 24 rejections.",
        "The median index stays between $2.8$ and $3.2$ in both cases."
      ],
      "pitfalls": [
        "An unfinished run at the end of the sample has no closing free day. Drop it.",
        "A grid that ends too early cuts off large shocks. Check that doubling its length does not change the likelihood.",
        "Runs that switch from floor to ceiling exist. The recursion must change side."
      ],
      "extensions": [
        "Use the opening price of the first free day as a second observation of the true price."
      ]
    },
    {
      "id": "tail-vn-p2",
      "title": "Replicate Das: memory from hidden excess",
      "level": "replication",
      "hours": "5–8",
      "paper": {
        "label": "Das (August 2026) — Retained hidden excess generates memory in price-limited markets",
        "url": "https://arxiv.org/abs/2608.08625"
      },
      "goal": "Rebuild the two limiting formulas of the paper, for the probability of a second limit close and for the mean next-day return, check them by simulation, and redo its one calibration from the counts printed in the paper. Then ask what a single number λ can and cannot describe.",
      "data": "Simulation. For the calibration only two counts from the paper are needed (217 of 1,494 limit closes at the 20% band were followed by another at the same limit).",
      "steps": [
        "Derive the threshold $B_j=\\sum_{m=0}^j\\lambda^{-m}$ from “a shock $j$ days ago still closes at the limit today”, and the limit $1-1/Z$ of the persistence with $Z=\\sum_jB_j^{-\\nu}$ (paper, eq. 32).",
        "Compute the limiting mean response $M(\\lambda,\\nu)$ (paper, eqs. 27 and 28).",
        "Simulate $\\lambda=\\frac12$ with $t_3$ shocks of scale $0.01$ and limits $0.2$, $0.5$ and $1$. Compare the persistence and the mean next-day return divided by the limit with the formulas.",
        "Solve $1-1/Z(\\lambda,3)=217/1494$.",
        "Show that $1-1/Z(\\lambda,\\nu)\\lt1-1/\\zeta(\\nu)$ for $\\lambda\\lt1$. Which observed persistence would contradict the model at $\\nu=3$?",
        "Compare with the finite-limit simulation of the lesson, where the persistence after a first limit day is 0.18 at λ = 1. Which approximation makes the difference to (1/2)³?"
      ],
      "deliverables": [
        "Formulas in twenty lines of code.",
        "A table: theory and simulation.",
        "Half a page on why one λ for all bands does not fit, using the paper's §VI."
      ],
      "acceptance": [
        "$\\lambda_{\\text{eff}}=0.942$; upper bound of the persistence at $\\nu=3$: $0.168$.",
        "$M(\\frac12,3)=0.226$ and persistence $0.0387$; simulated response between $0.21$ and $0.25$.",
        "Persistence at $\\nu=3.5$ for $\\lambda=0.4,\\,0.6,\\,0.8$: $0.0127$, $0.0341$, $0.0662$.",
        "$M(0.942,3)=0.392$."
      ],
      "pitfalls": [
        "At wide limits events are rare: with 10⁸ simulated days the limit 1.0 is hit only about 130 times. Report the counts.",
        "The formulas are limits for a wide band. At a 7% limit and 3% volatility ordinary moves matter."
      ],
      "extensions": [
        "Let the retained part depend on the size of the gap. Which statistic of the paper could tell this from a constant λ?"
      ]
    },
    {
      "id": "tail-vn-p3",
      "title": "An exit simulator with locks, margin and settlement",
      "level": "stretch",
      "hours": "8–12",
      "goal": "Build a small tool that answers “what does it cost to leave this position?” when floors, a participation cap, daily payments on a hedge and T+2 act together. The value is in the ranking of the four effects, not in the last digit.",
      "data": "Simulation with stated seeds.",
      "steps": [
        "Simulate true moves (t₃, volatility 3%) and observed prices with a ±7% limit. Sell 1/n of the position at each close that is not limit-down.",
        "Report mean, 99%, 99.9% loss and the distribution of the exit time, from an ordinary day and from the evening of a first limit-down close. Compare with a market without the limit.",
        "Add an index factor with its own limit and a short future on it, paid daily. Track the cash account.",
        "Add T+2 for the proceeds. Count how often the cash account is negative before the exit is complete, as a function of the cash held at the start.",
        "Let the volume on the day after a lock be half of the normal one. Which of the numbers moves most?"
      ],
      "deliverables": [
        "The simulator, under 150 lines.",
        "One table with the four effects switched on one by one.",
        "A one-page rule for the cash to hold behind a hedge, with its error rate."
      ],
      "acceptance": [
        "From a first limit-down close, sale at the first free close: mean log loss 4.0 ± 0.1%, 99% loss 26.2 ± 0.6%, more than one day of waiting in 18 ± 1% of cases.",
        "Sale in eighths from the same evening: 99% loss 27.3 ± 0.7%, longer than eight days in 24 ± 1% of cases.",
        "With the limit removed the mean log losses change by less than 0.1 points and the two 99% losses fall by about one point (to 25.4% and 26.5%)."
      ],
      "pitfalls": [
        "Draw the first limit-down move from the tail beyond the limit, not from a normal around it.",
        "Quantiles in the table are simple percentages of the price at the first limit-down close. Means are of log losses: for t-distributed log moves the mean simple return does not exist, and a single path can move a sample mean by a point."
      ],
      "extensions": [
        "Replace the fixed schedule by selling as much as possible at the start, and measure what this does to the 99% loss."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The model of a hidden move that is carried over is old. Three things are new: closed formulas for the memory it creates, tail models that change over time and know about the limit, and causal evidence on whether halts help. The two last questions of the module, selling and margin, are studied mostly on order books of markets without daily limits. All papers below were opened in December 2026. For those marked as abstract, only the abstract was read. At the review of 31 December 2026 the NBER page and the two pages of the Japan Exchange refused automatic access and could not be read again.",
    "threads": [
      {
        "title": "Memory made by clipping",
        "why": "Das lets a fraction of the clipped move survive the night and derives the persistence of limit closes and the mean next-day response in terms of the tail index and this fraction. On the National Stock Exchange of India, 2007 to 2026, the signs agree with the model. One fraction does not fit all bands, and lower-limit closes persist more than a symmetric model allows.",
        "refs": [
          {
            "label": "Das (August 2026) — Retained hidden excess generates memory in price-limited markets",
            "url": "https://arxiv.org/abs/2608.08625"
          }
        ]
      },
      {
        "title": "Tails that change over time, seen through a limit",
        "why": "Xu, Shu and Chen model daily extremes by a Fréchet law with moving scale and tail index, censored at the limit. On Chinese and Taiwanese stocks they find that tail risk is seriously underestimated if the censoring is ignored. The likelihood treats limit days as censored; how much of the next day's move is carried over is the open point after this module.",
        "refs": [
          {
            "label": "Xu, Shu & Chen (June 2024) — censored autoregressive conditional Fréchet model",
            "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11275252/"
          }
        ]
      },
      {
        "title": "Do limits and halts help?",
        "why": "Chen and co-authors use account data from Shenzhen: large investors buy on the day of an upper-limit close and sell on the next day (abstract). Kasahara and Yamada use the yen thresholds of Tokyo as an instrument and find that single-stock pauses lower volatility and narrow spreads, less so for volatile stocks with recent losses (abstract and introduction). In the agent-based model of Mizuta and Yagi a price limit and a circuit breaker with equal parameters do the same (abstract). A daily limit and a pause of minutes are different tools, and the evidence should not be mixed.",
        "refs": [
          {
            "label": "Chen, Gao, He, Jiang & Xiong (NBER 24014) — Daily Price Limits and Destructive Market Behavior",
            "url": "https://www.nber.org/papers/w24014"
          },
          {
            "label": "Kasahara & Yamada (April 2026) — Effectiveness of Trading Pauses: Evidence from the Tokyo Stock Exchange",
            "url": "https://www.jpx.co.jp/english/corporate/research-study/working-paper/JPXWP_Vol52e.pdf"
          },
          {
            "label": "Mizuta & Yagi (September 2023) — price limits and circuit breakers in an agent-based model",
            "url": "https://arxiv.org/abs/2309.10220"
          }
        ]
      },
      {
        "title": "The tail of the cost of leaving",
        "why": "Sepper defines risk measures on the slippage of forced sales from order-book snapshots and tests them on a perpetual futures exchange around the cascade of 10 October 2025. Zhou and co-authors simulate an order book calibrated to Tokyo data: switching price limits on or off changes the exponent of the square-root law of impact by less than 10% (abstract; a model, not market evidence). Neither answers the question of the second lesson: what is the cost of leaving when there is no buyer at any permitted price?",
        "refs": [
          {
            "label": "Sepper (March 2026) — Slippage-at-Risk",
            "url": "https://arxiv.org/abs/2603.09164"
          },
          {
            "label": "Zhou, Chen & Wei (July 2026) — Order Splitting and Liquidity Replenishment Are Jointly Necessary for the Square-Root Law of Market Impact",
            "url": "https://arxiv.org/abs/2607.04280"
          }
        ]
      }
    ],
    "openQuestions": [
      "How can a fading gap be told from an overreaction to the limit itself, when only daily prices are seen?",
      "Is there an estimator that uses the totals of runs, like the exact likelihood, and stays right when the carried-over fraction is unknown, like restart days?",
      "How should volatility dynamics be updated on a limit day, when the shock is known only to be large?",
      "Does a wider limit raise the true tail risk, or only show it? Taiwan and Korea widened theirs in June 2015; Vietnam's former HNX stocks went the other way in December 2026, according to press reports."
    ],
    "brainstorm": [
      "List the signals in your library that use one-day returns. For each, say what a limit-up day does to it, and whether you could have traded at that close.",
      "Take the ten least liquid positions of a book you know. Write down days to exit in an ordinary week, then in the worst week you remember.",
      "A colleague marks locked stocks at the floor price. Prepare the argument for a lower mark, and the objection an auditor would make.",
      "Which payments could fall due in your book within two days, and which assets could fund them in that time?"
    ]
  }
});
