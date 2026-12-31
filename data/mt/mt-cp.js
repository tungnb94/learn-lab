LAB.module("mt", {
  "id": "mt-cp",
  "order": 3,
  "title": "Change points",
  "summary": "When has a signal, a beta or a volatility changed, and how long does it take to know? Sequential tests, the CUSUM and its run lengths, tests for breaks in a full sample, Bayesian online detection, and one written rule for retiring a signal. The thread: evidence accumulates at the rate of the relative entropy per observation, and for Sharpe ratios this rate is small.",
  "sources": [
    {
      "label": "Veeravalli & Banerjee — Quickest Change Detection",
      "url": "https://arxiv.org/abs/1210.5552"
    },
    {
      "label": "Adams & MacKay (2007) — Bayesian Online Changepoint Detection",
      "url": "https://arxiv.org/abs/0710.3742"
    },
    {
      "label": "Killick, Fearnhead & Eckley (2012) — Optimal detection of changepoints with a linear computational cost",
      "url": "https://arxiv.org/abs/1101.1438"
    },
    {
      "label": "Hansen (2001) — The New Econometrics of Structural Change",
      "url": "https://users.ssc.wisc.edu/~bhansen/papers/jep_01.pdf"
    },
    {
      "label": "Shin, Ramdas & Rinaldo — E-detectors",
      "url": "https://arxiv.org/abs/2203.03532"
    },
    {
      "label": "Cover & Thomas (2006) — Elements of Information Theory, 2nd ed., chapter “Information Theory and Statistics”",
      "url": ""
    },
    {
      "label": "Kenneth French — Data library",
      "url": "https://mba.tuck.dartmouth.edu/pages/faculty/ken.french/data_library.html"
    }
  ],
  "lessons": [
    {
      "id": "mt-cp-1",
      "title": "Testing as data arrive",
      "minutes": 85,
      "links": [
        {
          "label": "Veeravalli & Banerjee, Quickest Change Detection",
          "url": "https://arxiv.org/abs/1210.5552"
        },
        {
          "label": "Cover & Thomas, Elements of Information Theory, 2nd ed., chapter “Information Theory and Statistics”",
          "url": ""
        },
        {
          "label": "On this site: e-values and e-processes",
          "url": "#/m/hds-mult/learn/3"
        },
        {
          "label": "On this site: Wald's identities",
          "url": "stochastic-notes/ch06.html#sec-mart-ruin"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The change of measure on a stopped sample. It turns a probability under $H_0$ into an expectation under $H_1$ and gives the error bounds without any distribution.</li><li>Where overshoot enters. Every equality in Wald's theory is exact only when the boundary is hit exactly.</li><li>The bound that holds for <em>every</em> sequential test. It shows that the test is near its limit and not only better than a fixed sample.</li><li>What happens when the truth lies between the two hypotheses.</li></ul><h3>Predict before you read</h3><ol><li>A strategy has Sharpe ratio 1 or 0. How many years do you need on average, with 5% errors, if you may stop at any time? And with a fixed sample?</li><li>You test daily in place of monthly. How much shorter does the test get?</li><li>The true Sharpe ratio is $0.5$. Is the test faster or slower than at 0 or 1?</li></ol><h3>Leave with</h3><p>A sequential test needs about half the time of a fixed sample, and that time is the log of the error rate divided by the information per year. For Sharpe ratios it is still counted in years.</p><h3>Equity-QR angle</h3><p>A new strategy in paper trading is this problem. Fix the two Sharpe ratios and the two errors before the first day, and look as often as you like without spoiling the error rates.</p>"
    },
    {
      "id": "mt-cp-2",
      "title": "CUSUM: the time to an alarm, false and true",
      "minutes": 90,
      "links": [
        {
          "label": "Veeravalli & Banerjee, Quickest Change Detection",
          "url": "https://arxiv.org/abs/1210.5552"
        },
        {
          "label": "On this site: the CUSUM filter for event sampling",
          "url": "#/m/fml-data-structures/learn/3"
        },
        {
          "label": "On this site: decay monitoring in the intraday book",
          "url": "intraday-book/ch25.html#sec-prod-decay"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The CUSUM as a repeated sequential test. The two mean run lengths follow from one identity.</li><li>The difference between a bound that is always true, $\\mathrm{ARL}_0\\ge e^h$, and a formula you can use to set a threshold.</li><li>The reflected Brownian motion: one ordinary differential equation gives both the false-alarm time and the delay.</li><li>The drawdown as a CUSUM with a special allowance.</li></ul><h3>Predict before you read</h3><ol><li>For a shift of $0.1$ standard deviations and one false alarm in 1,000 days, how many days does it take to notice?</li><li>You tune the monitor to a shift twice as large as the real one. How much longer is the delay?</li><li>Which spoils the false-alarm rate more for small shifts: Student noise with three degrees of freedom, or an autocorrelation of $0.2$?</li></ol><h3>Leave with</h3><p>Set the threshold from the mean time to a false alarm, by Siegmund's formula or a Markov chain, never by feel. The size of the shift may be wrong by a factor of two; the noise model may not.</p><h3>Equity-QR angle</h3><p>A drawdown limit is a change detector with an unstated false-alarm rate. Compute the rate and compare it with the one of the CUSUM.</p>"
    },
    {
      "id": "mt-cp-3",
      "title": "When did it break? Tests on the full sample",
      "minutes": 90,
      "links": [
        {
          "label": "Hansen (2001), The New Econometrics of Structural Change",
          "url": "https://users.ssc.wisc.edu/~bhansen/papers/jep_01.pdf"
        },
        {
          "label": "Killick, Fearnhead & Eckley, Optimal detection of changepoints with a linear computational cost",
          "url": "https://arxiv.org/abs/1101.1438"
        },
        {
          "label": "Kenneth French data library",
          "url": "https://mba.tuck.dartmouth.edu/pages/faculty/ken.french/data_library.html"
        },
        {
          "label": "On this site: block bootstrap",
          "url": "#/m/hds-boot/learn/1"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The step from one date to the best of many dates, and what it does to the critical value.</li><li>The scale of the dating error, $\\sigma^2/d^2$. The sample size is not in it.</li><li>Why dynamic programming finds the exact optimum: the cost is a sum over segments.</li><li>The two impostors: a volatility break and long memory.</li></ul><h3>Predict before you read</h3><ol><li>You try all dates in the middle 70% of the sample and use the ordinary 5% table. How often do you find a break that is not there?</li><li>A signal with a Sharpe ratio of 1 died ten years ago. How precisely can its date be estimated?</li><li>Which is easier to find in 60 years of factor returns: a change of the mean, or of the market beta?</li></ol><h3>Leave with</h3><p>The best date must be judged by the law of the maximum. Betas and variances break visibly, means do so hardly at all, and every such test looks back over the full sample.</p><h3>Equity-QR angle</h3><p>“The factor stopped working in 2007” is a statement with an interval of many years around it. Ask for the interval, and for the number of dates that were tried.</p>"
    },
    {
      "id": "mt-cp-4",
      "title": "Bayesian online detection",
      "minutes": 85,
      "links": [
        {
          "label": "Adams & MacKay (2007), Bayesian Online Changepoint Detection",
          "url": "https://arxiv.org/abs/0710.3742"
        },
        {
          "label": "On this site: the hidden Markov filter",
          "url": "stochastic-notes/ch05.html#sec-hmm-filter"
        },
        {
          "label": "Kenneth French data library",
          "url": "https://mba.tuck.dartmouth.edu/pages/faculty/ken.french/data_library.html"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The meaning of $r_t=0$: the regime ends <em>after</em> $x_t$. Everything surprising in this lesson follows from it.</li><li>Which of the two assumptions is used at which factor of the recursion.</li><li>The role of $\\log(1/H)$ as a threshold.</li><li>Fat tails inside a regime, and how the model explains them away with new regimes.</li></ul><h3>Predict before you read</h3><ol><li>With a hazard of $1/250$ you see a return of ten standard deviations. What is $\\Pr(r_t=0\\mid x_{1:t})$?</li><li>The hazard falls from $1/250$ to $1/100{,}000$. Does the delay grow by a factor of 400, of 10, or of 2?</li><li>Is a rise of the volatility found faster than a fall of the same factor? Why?</li></ol><h3>Leave with</h3><p>The output is a distribution over the age of the current regime. Read the mass on short ages or the forecast, never the first cell, and measure the false-alarm rate by simulation.</p><h3>Equity-QR angle</h3><p>Use it as an adaptive window for volatility and correlation. For the mean of a strategy it is as slow as all the others.</p>"
    },
    {
      "id": "mt-cp-5",
      "title": "A rule for retiring a signal",
      "minutes": 90,
      "links": [
        {
          "label": "Shin, Ramdas & Rinaldo, E-detectors",
          "url": "https://arxiv.org/abs/2203.03532"
        },
        {
          "label": "Dandapanthula & Ramdas, Multiple testing in multi-stream sequential change detection",
          "url": "https://arxiv.org/abs/2501.04130"
        },
        {
          "label": "On this site: selection bias and the deflated Sharpe ratio",
          "url": "#/m/fml-backtest-overfitting/learn/1"
        },
        {
          "label": "On this site: shrinking the Kelly fraction",
          "url": "stochastic-notes/ch06.html#sec-mart-kelly-shrink"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The formulas in years. The number of observations per year has dropped out.</li><li>The one condition behind the e-detector, $\\mathbb E_\\infty[L_n\\mid\\mathcal F_{n-1}]\\le1$, and all that is <em>not</em> assumed.</li><li>What an alarm says when the in-control mean came from a backtest.</li><li>How little the four rules differ once their false-alarm rates are equal.</li></ul><h3>Predict before you read</h3><ol><li>Sharpe ratio 1, one false alarm in 20 years. How long after the death of the signal does the alarm come, on average?</li><li>You double the number of signals and keep the number of false alarms per year. How much does the delay grow?</li><li>Which rule finds a sudden death first: CUSUM, drawdown limit, three-year Sharpe ratio, or Bayesian detection?</li></ol><h3>Leave with</h3><p>Fix the number of false alarms per year for the whole book, compute the threshold from the signal's own history, and accept a delay of years. Then act gradually, and look for evidence with less noise.</p><h3>Equity-QR angle</h3><p>The half-page rule at the end of the lesson. Write yours before a signal goes live, and count alarms and overrides once a year.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Sequential test (SPRT)",
      "formula": "\\text{stop when }\\Lambda_n\\notin(\\log B,\\log A),\\quad A=\\tfrac{1-b}{a},\\ B=\\tfrac{b}{1-a}",
      "note": "Accept $H_1$ above, $H_0$ below. The thresholds need no distribution."
    },
    {
      "term": "True errors of the SPRT",
      "formula": "a'\\le\\tfrac a{1-b},\\quad b'\\le\\tfrac b{1-a},\\quad a'+b'\\le a+b",
      "note": "With equality in Wald's approximations when there is no overshoot."
    },
    {
      "term": "Lower bound for every sequential test",
      "formula": "\\mathbb E_1N\\ \\ge\\ \\frac{\\mathrm{kl}(1-b',a')}{\\mathrm{KL}(f_1\\|f_0)}",
      "note": "$\\mathrm{kl}(p,q)=p\\log\\frac pq+(1-p)\\log\\frac{1-p}{1-q}$."
    },
    {
      "term": "Fixed sample, Sharpe ratio $S$ against 0",
      "formula": "Y=\\frac{(z_a+z_b)^2}{S^2}\\ \\text{years}",
      "note": "$10.8$ years at $S=1$ and 5% errors. The sequential test needs $5.3$ on average."
    },
    {
      "term": "Page's CUSUM",
      "formula": "S_n=\\max(0,\\,S_{n-1}+\\ell_n),\\quad \\tau=\\inf\\{n:S_n\\ge h\\}",
      "note": "The estimated change is the observation after the last zero."
    },
    {
      "term": "Universal bound",
      "formula": "\\mathrm{ARL}_0=\\frac{\\mathbb E_\\infty N}{p}\\ \\ge\\ e^{h}",
      "note": "True for all densities, very loose for small shifts."
    },
    {
      "term": "Siegmund's formulas",
      "formula": "\\mathrm{ARL}_0\\approx\\frac{e^{h'}-h'-1}{I},\\quad \\mathbb E_1\\tau\\approx\\frac{h'+e^{-h'}-1}{I},\\quad h'=h+1.166\\,\\delta,\\ I=\\tfrac{\\delta^2}{2}",
      "note": "Normal mean shift of $\\delta$ standard deviations. Better than 1% in our checks for $0.05\\le\\delta\\le1$."
    },
    {
      "term": "The same in years",
      "formula": "\\delta^2/2\\ \\text{per observation}\\ \\to\\ \\Delta^2/2\\ \\text{per year}",
      "note": "$\\Delta$ is the fall of the annual Sharpe ratio. Independent of the sampling frequency."
    },
    {
      "term": "Drawdown as a CUSUM",
      "formula": "D_n=\\max(0,\\,D_{n-1}-x_n)",
      "note": "Allowance zero, which is the likelihood ratio for a change of the mean from $\\mu$ to $-\\mu$."
    },
    {
      "term": "sup-F critical values, 15% trimming, 5%",
      "formula": "8.8\\ (1\\text{ coefficient}),\\qquad 11.8\\ (2\\text{ coefficients})",
      "note": "Instead of $3.84$ and $5.99$ for one fixed date. Our simulation of the limit law."
    },
    {
      "term": "Error of the break date",
      "formula": "\\hat k-k_0\\approx\\frac{\\sigma^2}{d^2}\\arg\\max_s\\{W(s)-|s|/2\\},\\quad 90\\%:\\ \\pm7.7\\,\\frac{\\sigma^2}{d^2}",
      "note": "$d$ is the size of the shift. The sample length does not appear."
    },
    {
      "term": "Best segmentation",
      "formula": "F_K(t)=\\min_{s\\lt t}\\{F_{K-1}(s)+\\mathcal C(s,t)\\}",
      "note": "Exact, $O(KT^2)$. The number of breaks needs a penalty or a test."
    },
    {
      "term": "Run-length recursion",
      "formula": "J_t(r+1)=J_{t-1}(r)\\pi_t(r)(1-H),\\quad J_t(0)=H\\sum_rJ_{t-1}(r)\\pi_t(r)",
      "note": "Consequence: $\\Pr(r_t=0\\mid x_{1:t})=H$ for every data set."
    },
    {
      "term": "Normal-Gamma predictive density",
      "formula": "x\\sim t_{2\\alpha}\\Big(m,\\ \\tfrac{\\beta(\\kappa+1)}{\\alpha\\kappa}\\Big)",
      "note": "Updates: $\\kappa+1$, $\\frac{\\kappa m+x}{\\kappa+1}$, $\\alpha+\\frac12$, $\\beta+\\frac{\\kappa(x-m)^2}{2(\\kappa+1)}$."
    },
    {
      "term": "Shiryaev-Roberts",
      "formula": "R_n=(1+R_{n-1})L_n,\\quad R_n\\ge A\\ \\Rightarrow\\ \\mathrm{ARL}_0\\ge A",
      "note": "Needs only $\\mathbb E_\\infty[L_n\\mid\\mathcal F_{n-1}]\\le1$."
    },
    {
      "term": "False alarms of a book",
      "formula": "\\text{per year}\\ \\approx\\ \\sum_i\\frac1{\\mathrm{ARL}_{0,i}}",
      "note": "For any dependence between the signals. Dependence only clusters them."
    }
  ],
  "flashcards": [
    {
      "q": "Why may an SPRT be looked at after every observation without spoiling its error rates?",
      "a": "The error bounds hold for the stopped sample. On the event “accept $H_1$” the likelihood ratio is at least $A$, and a change of measure gives $a'\\le(1-b')/A$. The number of looks never enters."
    },
    {
      "q": "Sharpe ratio 1 against 0, errors 5%: mean duration of the sequential and of the fixed test?",
      "a": "About $5.3$ and $10.8$ years. The time scales with $1/S^2$."
    },
    {
      "q": "Where is the SPRT slowest?",
      "a": "When the truth lies half-way between the hypotheses. There the drift is zero and $\\mathbb EN\\approx\\log A\\,|\\log B|/s^2$. With errors of 0.1% it is then longer than the fixed sample."
    },
    {
      "q": "What are the two things the CUSUM returns?",
      "a": "The largest log-likelihood ratio over all possible change times, and the most likely change time: the observation after its last zero."
    },
    {
      "q": "Why is $h=\\log\\mathrm{ARL}_0$ a bad threshold for returns?",
      "a": "$\\mathrm{ARL}_0\\ge e^h$ is a valid bound, but very loose for small shifts. At $\\delta=0.1$ the threshold for 1,000 observations is $1.97$, not $6.9$."
    },
    {
      "q": "In what sense is the CUSUM optimal?",
      "a": "With known densities and independent data it minimises the worst-case mean delay (over change times and histories) among all rules with the same $\\mathrm{ARL}_0$ (Moustakides)."
    },
    {
      "q": "A drawdown limit is optimal against which change?",
      "a": "Against a change of the mean from $\\mu$ to $-\\mu$. Against decay to zero it is slightly slower than the CUSUM with allowance $\\mu/2$, about 7% at a Sharpe ratio of 1."
    },
    {
      "q": "You search for a break over the middle 70% of the sample. Which 5% critical value replaces $3.84$?",
      "a": "About $8.8$ for one coefficient, by the law of the maximum of a squared, scaled Brownian bridge."
    },
    {
      "q": "How does the precision of a break date depend on the length of the sample?",
      "a": "Not at all. The error has the scale $\\sigma^2/d^2$ observations. More data far from the break say nothing about its date."
    },
    {
      "q": "With constant hazard $H$, what is $\\Pr(r_t=0\\mid x_{1:t})$ in the recursion of Adams and MacKay?",
      "a": "Exactly $H$, for all data. $r_t=0$ is a change after $x_t$, about which $x_{1:t}$ says nothing."
    },
    {
      "q": "What acts as the threshold in Bayesian online detection?",
      "a": "$\\log(1/H)$, together with the width of the prior. The delay therefore grows only slowly when $H$ falls."
    },
    {
      "q": "Why does a normal observation model produce false regimes in returns?",
      "a": "An extreme return is nearly impossible under the variance learned so far, but not under the wide prior of a new regime. A Student observation model or clipping repairs it."
    },
    {
      "q": "What must hold for $R_n=(1+R_{n-1})L_n$ with threshold $A$ to guarantee $\\mathrm{ARL}_0\\ge A$?",
      "a": "$L_n\\ge0$ and $\\mathbb E_\\infty[L_n\\mid\\mathcal F_{n-1}]\\le1$. No independence, normality or constant variance."
    },
    {
      "q": "A book of 40 signals may give one false alarm per year. What is $\\mathrm{ARL}_0$ per signal, and the delay at a Sharpe ratio of 1?",
      "a": "40 years each, whatever the correlation. The delay is about $4.5$ years."
    },
    {
      "q": "An alarm rings on a live signal. Which two explanations can the live returns not separate?",
      "a": "Decay, and a design mean that was too high from the start because the backtest was selected."
    }
  ],
  "projects": [
    {
      "id": "mt-cp-p1",
      "title": "A calibrated monitor with proof of its false-alarm rate",
      "level": "core",
      "hours": "8–12",
      "goal": "A small library that returns, for a shift, a noise model and a wished time to a false alarm, the threshold and the expected delay, computed in three independent ways: Siegmund's formula, a Markov chain and simulation.",
      "data": "Simulated normal, Student and autocorrelated data. Then the monthly market, value and momentum returns of the Kenneth French library for the block bootstrap.",
      "steps": [
        "Implement the Markov chain for $S_n=\\max(0,S_{n-1}+\\ell_n)$ on a grid of $[0,h]$ and solve for the mean run length from zero, before and after the change.",
        "Find the threshold for a given $\\mathrm{ARL}_0$ by root search, and compare with Siegmund's formulas for $\\delta$ from $0.05$ to $1$.",
        "Add the drawdown rule, the Shiryaev-Roberts rule and the wrong-shift case (allowance not half of the true shift).",
        "Break the assumptions one at a time: $t_3$ noise, autocorrelation $0.2$, volatility 20% too low. Record the true $\\mathrm{ARL}_0$.",
        "Replace the normal threshold by a block bootstrap and test it on series whose true threshold you know. Report the spread of the bootstrap threshold over ten histories of 36 years.",
        "Write one page: which assumption matters, by what factor."
      ],
      "deliverables": [
        "Module with <code>arl</code>, <code>threshold</code>, <code>delay</code>, <code>bootstrap_threshold</code> and tests.",
        "Table of true false-alarm times under each broken assumption.",
        "The one-page note."
      ],
      "acceptance": [
        "$\\delta=0.1$, $\\mathrm{ARL}_0=1000$: threshold $1.974\\pm0.01$ and delay $242.9\\pm1$ observations.",
        "Sharpe ratio 1 to 0, one false alarm in 20 years: delay $3.37$ years on monthly and on daily data (within $0.03$).",
        "Shiryaev-Roberts with $A=240$, $\\delta=1/\\sqrt{12}$: simulated $\\mathrm{ARL}_0$ between 275 and 300 and never below 240.",
        "AR(1) data with coefficient $0.2$, unit variance, allowance $0.145$: true threshold for 240 observations $10.0\\pm0.2$; the threshold for independent data ($7.9$) gives about 136 observations."
      ],
      "extensions": [
        "Mixture of three shifts (average the likelihood ratios inside the Shiryaev-Roberts recursion) and its delay against the best single one."
      ]
    },
    {
      "id": "mt-cp-p2",
      "title": "Bayesian online detection of volatility regimes, 1972–1975",
      "level": "replication",
      "hours": "8–10",
      "paper": {
        "label": "Adams & MacKay (2007), Bayesian Online Changepoint Detection, §3.2",
        "url": "https://arxiv.org/abs/0710.3742"
      },
      "goal": "Repeat the stock-market example of the paper on public data, prove to yourself that the first cell is constant, and test how much of the picture depends on the prior.",
      "data": "Daily US market return ($Mkt-RF$ plus $RF$) from the Kenneth French library, 3 July 1972 to 30 June 1975, 754 days. The paper uses the Dow Jones index, so dates can differ.",
      "steps": [
        "Write the recursion for zero-mean normal data with a Gamma prior on the precision: $\\alpha=1$, $\\beta=10^{-4}$, $H=1/250$. Normalise in logs.",
        "Check it against brute force: for 8 observations, sum over all $2^7$ change configurations.",
        "Plot the most likely run length and the posterior mass on $r_t\\le20$. List every date at which the most likely start of the regime moves.",
        "Repeat with $H=1/50$ and $1/1000$, with $\\beta$ ten times larger and smaller, and with a Student observation model.",
        "Compute the one-step log score of each variant and of two rivals: an exponential average of squares and a 60-day window.",
        "Simulate returns with constant volatility and $t_5$ noise of the same length. Count the regimes that the normal model finds (we found about 12 on average, and fewer than one for normal noise)."
      ],
      "deliverables": [
        "Code with the brute-force test.",
        "Figure in the style of the paper, and a table of dates with the day on which each was first recognised.",
        "Half a page: which breaks survive all settings?"
      ],
      "acceptance": [
        "$\\Pr(r_t=0\\mid x_{1:t})=0.004$ at every $t$, to machine precision.",
        "Brute force and recursion agree to $10^{-10}$ for 8 observations.",
        "With the settings of the paper the most likely start moves to 9 February 1973 on 2 April 1973, to early November 1973 on 19 November 1973, and to early July 1974 on 12 July 1974 (a revised data file may shift a date by a day or two).",
        "With $H=1/50$ the number of downward jumps of the most likely run length is more than twice the number with $H=1/250$ (47 against 17 in our run)."
      ],
      "extensions": [
        "The robust version of Altamirano, Briol and Knoblauch (2023) on the same series."
      ]
    },
    {
      "id": "mt-cp-p3",
      "title": "Twenty-six years of monitoring public factors",
      "level": "stretch",
      "hours": "12–16",
      "goal": "Run the written rule of the last lesson on value, momentum, size and the market since 2000 without looking ahead, and measure what the alarms were worth.",
      "data": "Monthly factors of the Kenneth French library from July 1963. Design period to December 1999.",
      "steps": [
        "Causal scaling by the preceding 24 months, clipping at $\\pm4$, design mean and standard deviation from the design period only.",
        "Thresholds by block bootstrap with 12-month blocks for one false alarm in 20 years. Compare with the threshold for independent normal data.",
        "CUSUM, drawdown and rolling 36-month rule at equal false-alarm rates. List alarms and estimated change dates.",
        "Repeat with a design mean shrunk to 70% and to 50%.",
        "Policies: stop for good, stop until the evidence recovers, halve at half the threshold. Compare with holding, after subtracting a cost per change of weight that you state.",
        "Resample the whole period 1963–2026 in blocks under “nothing changed” and see how often a policy looks as good by luck."
      ],
      "deliverables": [
        "Alarm table with estimated dates.",
        "Policy table with the luck distribution next to each figure.",
        "The rule you would sign, half a page."
      ],
      "acceptance": [
        "The program gives the same alarms when all data after an alarm are deleted.",
        "HML, scaled: bootstrap threshold about $14$ against $11.4$ for normal data, alarms in February 2009 and August 2019 (data to October 2026; a threshold that differs by $0.5$ can move the second date).",
        "The market gives at least one alarm that later returns do not support; it is reported as a false alarm and not explained away.",
        "No policy is called better unless it beats 95% of the resampled histories."
      ],
      "extensions": [
        "Monitor the monthly rank IC of a characteristic in place of the factor return and compare the delay."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "Three lines of work matter for a monitor of trading signals: guarantees that need no model of the noise, detection of a change of unknown size at almost no cost, and Bayesian detection that is not fooled by outliers. The mean of a low-Sharpe strategy stays slow to monitor in all of them: the information per year is the limit.",
    "threads": [
      {
        "title": "Detectors with a guarantee, and many streams at once",
        "why": "E-detectors give $\\mathrm{ARL}_0\\ge A$ from a one-line condition (version 4, October 2023). For many streams with a finite $\\mathrm{ARL}_0$ the worst-case false discovery rate is one, so error rates per unit of monitoring time are proposed instead (version 5, October 2026).",
        "refs": [
          {
            "label": "Shin, Ramdas & Rinaldo: E-detectors",
            "url": "https://arxiv.org/abs/2203.03532"
          },
          {
            "label": "Dandapanthula & Ramdas: Multiple testing in multi-stream sequential change detection",
            "url": "https://arxiv.org/abs/2501.04130"
          }
        ]
      },
      {
        "title": "All shift sizes at once",
        "why": "FOCuS solves the CUSUM for every size of the shift simultaneously, at a cost per observation that grows like $\\log n$ (version 3, July 2022). A follow-up for exponential families brings the average cost per observation to a constant (February 2023). The choice of $\\delta$ then disappears, at the price of a higher threshold.",
        "refs": [
          {
            "label": "Romano, Eckley, Fearnhead & Rigaill: Fast online changepoint detection via functional pruning CUSUM statistics",
            "url": "https://arxiv.org/abs/2110.08205"
          },
          {
            "label": "Ward, Romano, Eckley & Fearnhead: A constant-per-iteration likelihood ratio test for online changepoint detection for exponential family models",
            "url": "https://arxiv.org/abs/2302.04743"
          }
        ]
      },
      {
        "title": "Bayesian detection for real returns",
        "why": "The standard method takes an outlier for a new regime. One repair replaces the likelihood by a robust loss with closed-form updates (ICML 2023). Another drops the independence within a regime and lets the parameters move with the score (version 2, September 2025).",
        "refs": [
          {
            "label": "Altamirano, Briol & Knoblauch: Robust and scalable Bayesian online changepoint detection",
            "url": "https://arxiv.org/abs/2302.04759"
          },
          {
            "label": "Tsaknaki, Lillo & Mazzarisi: Bayesian autoregressive online change-point detection with time-varying parameters",
            "url": "https://arxiv.org/abs/2407.16376"
          }
        ]
      },
      {
        "title": "Learned detectors",
        "why": "When neither density is known, a network trained on data before and after a change can supply the likelihood ratio inside a CUSUM (version 6, March 2024; we read the abstract only). For signal decay the difficulty is the training set: few signals have died under observation.",
        "refs": [
          {
            "label": "Gong, Lee, Cheng & Xie: Neural network-based CUSUM for online change-point detection",
            "url": "https://arxiv.org/abs/2210.17312"
          }
        ]
      }
    ],
    "openQuestions": [
      "How should the false-alarm budget of a book be divided when signals differ in Sharpe ratio, cost of a wrong stop and correlation?",
      "Is there a useful detector that separates decay from an inflated backtest, using the cross-section of signals launched by the same team?",
      "What is the right loss for gradual fading, where no change time exists?"
    ],
    "brainstorm": [
      "Monitor the rank IC and the factor return of the same characteristic. Does the IC alarm come first, after equal calibration?",
      "A joint monitor for 49 industry-neutral versions of one signal: one e-detector for “all die together” and one for “some die”.",
      "Pay for evidence: how many extra bets per year would shorten the delay by a year, and what do they cost?"
    ]
  }
});
