LAB.extend("mt-spec", {
 "questions": [
  {
   "id": "mt-spec-q1",
   "type": "derive",
   "difficulty": 3,
   "prompt": "<p>A colleague wants a smoother that removes <em>every</em> cycle shorter than ten days completely, uses only past data, and passes something. Show that it does not exist.</p><ol><li>Let $\\sum_{k\\ge0}|a_k|\\lt\\infty$ and $A(z)=\\sum_{k\\ge0}a_kz^k$. Prove: if $A(e^{-2\\pi i\\omega})=0$ on an interval of frequencies of positive length, then all $a_k$ are zero.</li><li>Where does the proof use that the filter is causal? Give a two-sided filter with summable weights that does vanish on a band.</li><li>So what can a causal filter do about that band? Describe a construction that makes the gain there as small as you like, and name its price.</li></ol>",
   "whyItMatters": "Every smoother you can trade leaks at every speed except at isolated frequencies. The question is how much, and what delay buys.",
   "hints": [
    "A power series with summable coefficients is analytic inside the unit disc and continuous up to the circle.",
    "Multiply rotated copies: $B(z)=\\prod_{j=0}^{M-1}A(ze^{2\\pi ij/M})$. For $M$ large enough, on which part of the circle does $B$ vanish?",
    "For part 3 cut the two-sided filter of part 2 at $\\pm M$ and shift it by $M$ days."
   ],
   "keyPoints": [
    "$A$ is analytic for $|z|\\lt1$ and continuous for $|z|\\le1$. If it vanishes on an arc longer than a fraction $\\frac1M$ of the circle, then for every $z$ with $|z|=1$ one of the $M$ rotated points lies in the arc, so $B=0$ on the whole circle. By the maximum principle $B=0$ in the disc.",
    "A product of analytic functions on a disc is zero only if one factor is, since zeros of a nonzero analytic function are isolated. Every factor is a rotation of $A$, so $A=0$ and all $a_k=0$.",
    "Causality gives a power series in $z$ alone. With negative $k$ there are also powers of $1/z$ and no analytic extension into the disc. Any twice differentiable even periodic function that is zero on the band and positive elsewhere has summable Fourier coefficients; these are the weights of a two-sided filter.",
    "Cut at $\\pm M$ and delay by $M$: the gain on the band is at most $\\sum_{|k|\\gt M}|a_k|$, which tends to zero. The price is a delay of $M$ days at all frequencies.",
    "Exact zeros at single frequencies are possible for causal filters: the simple average of $N$ days has them at $\\frac jN$."
   ],
   "followUps": [
    "The sharp statement is a theorem of Szegő: for square-integrable $g\\ge0$, a causal filter with square-summable weights and gain $g(\\omega)$ exists if and only if $\\int\\log g\\,d\\omega\\gt-\\infty$. Check that it implies part 1. How deep and how wide may a stop band be?",
    "Which claims about 'ideal' low-pass filters in charting software does this rule out?"
   ],
   "source": {
    "label": "SS §4.7 and Think DSP §8.1–8.5 (filters by frequency)",
    "url": "https://doi.org/10.1007/978-3-319-52452-8",
    "relation": "motivated by"
   }
  },
  {
   "id": "mt-spec-q2",
   "type": "critique",
   "difficulty": 2,
   "prompt": "<p>A research note reads: \"We applied the 12/26-day difference of exponential averages to the daily returns of our factor over ten years. The periodogram of the result has a peak near $48$ days that is $35$ times the average ordinate. Fisher's test gives $p\\lt10^{-11}$. The factor has a two-month cycle, and we time it.\"</p><ol><li>What is the null hypothesis of the test, and was it plausible before the data were seen?</li><li>Predict what the same procedure gives on independent noise: where the largest ordinate lies and how large it is compared with the average.</li><li>Propose a repair, and say what evidence would convince you of a cycle that can be traded.</li></ol>",
   "whyItMatters": "Indicators, rolling windows and overlapping returns all have built-in periods. Their peaks are found in every data set.",
   "hints": [
    "The output of a filter has the spectrum $|A|^2f_x$. Is it flat?",
    "Where does the gain of the 12/26 difference have its maximum, and how wide is it?",
    "A valid test divides by the gain, or works with the unfiltered returns."
   ],
   "keyPoints": [
    "Fisher's null is a flat spectrum. The filtered series cannot have one: its spectrum is proportional to $|A|^2$, zero at $\\omega=0$ with a maximum at a period of $55$ days. Rejecting this null says that a filter was used.",
    "On noise the largest ordinate is somewhere in the pass band. In $400$ simulated samples of $2520$ independent returns, the period of the largest ordinate was between $30$ and $74$ days in $80\\%$ of cases ($75\\%$ in a second run), with median $47$; its size was $35$ times the average in the median. The finding of the note is the typical result for noise.",
    "Repair: test the periodogram of the raw returns, or divide the ordinates of the output by $|A|^2$, restricted to frequencies where $|A|^2$ is not small. Use random signs if volatility clusters.",
    "A peak of a density is not a line. For timing one needs a stable phase: estimate length and phase on one half and measure the correlation of the extrapolated wave with returns in the other half, after costs.",
    "The period was read from the maximum over all ordinates. Even with a correct null the hurdle must count the search."
   ],
   "followUps": [
    "Which other steps in a usual signal pipeline have a gain with an interior maximum?",
    "The same factor is studied through overlapping 21-day returns. Which peaks and zeros do you expect?"
   ],
   "source": {
    "label": "SS §4.2, Property 4.3 (output spectrum of a filter)",
    "url": "https://doi.org/10.1007/978-3-319-52452-8",
    "relation": "motivated by"
   }
  },
  {
   "id": "mt-spec-q3",
   "type": "counterexample",
   "difficulty": 2,
   "prompt": "<p>\"The spectrum of our signal's returns is flat, so there is nothing left to predict.\" Refute it in as many different ways as you can.</p><ol><li>Give a process with an exactly flat spectrum whose conditional <em>mean</em> given the past is not constant. Compute the share of variance that is predictable.</li><li>Give one with constant conditional mean and predictable variance.</li><li>Give two processes with the same spectrum, white or not, that differ when time is reversed.</li><li>Which extra assumption makes the claim true? Which statistics would detect each of your examples?</li></ol>",
   "whyItMatters": "Second moments decide linear prediction and nothing else. A flat spectrum closes one door only.",
   "hints": [
    "Try a product of two past shocks: $x_t=e_t+\\theta e_{t-1}e_{t-2}$.",
    "For the third part, apply a filter with $|A|=1$ to noise that is not Gaussian.",
    "For which processes does zero correlation imply independence?"
   ],
   "keyPoints": [
    "For independent shocks with mean zero and variance one, $x_t=e_t+\\theta e_{t-1}e_{t-2}$ has $\\gamma(h)=0$ for all $h\\ne0$: every cross term contains some shock to the first power. The conditional mean is $\\theta e_{t-1}e_{t-2}$ and the predictable share is $\\frac{\\theta^2}{1+\\theta^2}$, for $\\theta=0.4$ about $14\\%$, as far as past shocks can be recovered from past returns.",
    "A GARCH process has uncorrelated values, constant conditional mean and predictable variance. The spectrum of $x_t^2$ is not flat.",
    "The filter $\\frac{z-\\phi}{1-\\phi z}$ with $|\\phi|\\lt1$ has gain one at all frequencies. Applied to skewed noise it gives a white series with nonlinear dependence; $x_t$ and $x_{-t}$ always share the spectrum, as $\\gamma(h)=\\gamma(-h)$, while returns with a leverage effect are clearly not reversible.",
    "For a Gaussian process a flat spectrum does imply independence. Joint normality is the missing assumption; normal marginal laws are not enough.",
    "Tests: $\\mathbb E\\,x_tx_{t-1}x_{t-2}=\\theta$ for the first example, autocorrelation of $|x_t|$ or $x_t^2$ for the second, $\\mathbb E\\,x_t^2x_{t-h}-\\mathbb E\\,x_tx_{t-h}^2$ for the third."
   ],
   "followUps": [
    "A neural network finds the first example and a linear model does not. How many days would you need to tell a true $1\\%$ of this kind from overfitting?",
    "Is a random sign flip of the data a valid null against each example?"
   ],
   "source": {
    "label": "SS §4.2 (spectral density and autocovariance are equivalent)",
    "url": "https://doi.org/10.1007/978-3-319-52452-8",
    "relation": "motivated by"
   }
  },
  {
   "id": "mt-spec-q4",
   "type": "predict",
   "difficulty": 2,
   "prompt": "<p>You run a 252-day industry momentum signal and want to divide its turnover by about two, then by about five. Three candidates with the same average age of information: (i) update the position only every $m$-th day and hold it in between; (ii) a simple average of the last $m$ daily positions; (iii) an exponential average with mean lag $\\frac{m-1}2$. Take $m=5$ and $m=21$.</p><ol><li>Predict the ranking of the turnover of the three. Then predict it for a signal that is pure noise.</li><li>Prove that (i) and (ii) have exactly the same expected turnover for any stationary signal.</li><li>Predict which one stays closest to the raw signal, and explain it.</li><li>What does (i) have that the others do not, for better and for worse?</li></ol>",
   "whyItMatters": "Rebalancing less often is the most common smoother in practice, and it is rarely compared with the alternatives at equal delay.",
   "hints": [
    "Write $y_t-y_{t-1}$ for the simple average in terms of $x_t$ and $x_{t-m}$.",
    "The held position trades $x_t-x_{t-m}$ once every $m$ days.",
    "For the tracking error compare the average of the errors of ages $0,\\dots,m-1$ with a typical one of them."
   ],
   "keyPoints": [
    "For the average, $y_t-y_{t-1}=\\frac{x_t-x_{t-m}}m$ every day. The held position trades $|x_t-x_{t-m}|$ every $m$ days. Both have the mean daily turnover $\\frac1m\\mathbb E|x_t-x_{t-m}|$, for every stationary signal.",
    "On the 49 industries (July 2000 to December 2024) turnover relative to the raw position is $0.454$, $0.454$ and $0.450$ for $m=5$ and $0.222$, $0.220$ and $0.219$ for $m=21$, in the order hold, simple, exponential: no difference that matters.",
    "For independent noise the first two give exactly $\\frac1m$, that is $0.20$, and the exponential average gives $a\\sqrt{\\frac1{2-a}}=0.258$ for $a=\\frac13$. Smooth signals hide this difference and noisy ones do not.",
    "Root mean squared distance to the raw position, relative to its size: hold $0.124$, simple $0.096$, exponential $0.078$ for $m=5$; $0.272$, $0.218$, $0.187$ for $m=21$. The averages combine errors of different ages, which partly cancel; the exponential one puts the most weight on today.",
    "Holding makes few and larger trades and depends on the choice of the rebalancing day, a lottery that spreading over $m$ sub-portfolios removes. Spreading over sub-portfolios <em>is</em> the simple average."
   ],
   "followUps": [
    "Trading costs grow faster than linearly in trade size. Which candidate gains?",
    "Add a no-trade band as a fourth candidate. Why does the frequency picture not cover it?"
   ],
   "source": {
    "label": "SS §4.7 (moving average as a filter)",
    "url": "https://doi.org/10.1007/978-3-319-52452-8",
    "relation": "motivated by"
   }
  },
  {
   "id": "mt-spec-q5",
   "type": "debate",
   "difficulty": 2,
   "prompt": "<p>Hamilton says you should never use the Hodrick-Prescott filter. Phillips and Shi answer that you can, if you apply it repeatedly with a stopping rule. You need a slow component of a macro series as an input to an allocation signal. Who is right for <em>your</em> purpose? State your criterion before you take a side.</p>",
   "whyItMatters": "Filtered macro series enter many valuation and nowcasting signals, and a two-sided filter gives them a past they did not have.",
   "hints": [
    "Separate three uses: describing history, estimating a trend with theory, producing a number at the end of the sample.",
    "What does the filter return for a random walk, and what is the true 'cycle' there?",
    "Compute the value at the last date again after adding five years of data."
   ],
   "keyPoints": [
    "Hamilton's case: applied to a random walk the filter gives a cyclical part with strong autocorrelation that comes from the filter. For unit shocks and $\\lambda=1600$ its autocorrelations at lags $1,2,4,8$ are $0.72$, $0.48$, $0.13$ and $-0.22$, and its spectrum peaks at $30$ quarters.",
    "End of sample: in our simulation of random walks the value computed with data up to date $t$ and the final value for the same date have correlation $0.58$ and opposite signs in $30\\%$ of cases. A backtest on the final series uses numbers that nobody had.",
    "Phillips and Shi's case: the smoothing parameter was never meant for every series. Iteration with a stopping criterion recovers stochastic and deterministic trends and breaks in the limit, and it adapts to the data.",
    "Their theorem is about recovering a trend from the whole sample. It does not make the filter causal, and the stopping rule itself uses the full sample.",
    "Hamilton's regression on values at least two years old can be computed in real time with coefficients estimated on past data. But its error also contains two years of news and moves close to an eight-quarter difference: for US GDP the standard deviations are $3.4$ and $3.7$.",
    "A sensible position: for description state the filter and its gain; for a signal use any causal filter and judge it by forecasts, using the data vintages of the time."
   ],
   "followUps": [
    "Can you design a vintage test: given only the published series, was it smoothed with later data?",
    "Which seasonally adjusted series in your data have the same problem?"
   ],
   "source": {
    "label": "Hamilton (2017) — Why You Should Never Use the Hodrick-Prescott Filter",
    "url": "https://econweb.ucsd.edu/~jhamilto/hp.pdf",
    "relation": "motivated by"
   },
   "sides": [
    {
     "position": "Do not use it. The filter manufactures dynamics, its end values are unreliable, and its parameter has no support in the data. A regression on lagged values does the job.",
     "refs": [
      {
       "label": "Hamilton (2017) — Why You Should Never Use the Hodrick-Prescott Filter",
       "url": "https://econweb.ucsd.edu/~jhamilto/hp.pdf"
      }
     ]
    },
    {
     "position": "Use it, iterated. With an automatic stopping rule it recovers the trend mechanisms that matter in macroeconomics, including breaks.",
     "refs": [
      {
       "label": "Phillips & Shi (v3, 2020) — Boosting: Why You Can Use the HP Filter",
       "url": "https://arxiv.org/abs/1905.00175"
      }
     ]
    }
   ]
  },
  {
   "id": "mt-spec-q6",
   "type": "design",
   "difficulty": 3,
   "prompt": "<p>A stock-selection signal has a daily information coefficient that is small and positive. You suspect that its slow part forecasts returns and its fast part is noise that you pay for. Design a study that decides whether to smooth it, how much, and whether to run fast and slow parts as two signals.</p><ol><li>Define the split into components so that it could have been traded.</li><li>Define what each component is judged on. Which horizon, which costs?</li><li>Say how the choice of the split is kept from being fitted to the result.</li><li>Name a finding that would make you stop.</li></ol>",
   "whyItMatters": "A split by frequency is an easy way to turn one signal into ten trials and one lookahead.",
   "hints": [
    "Adjacent causal averages, such as 5-day minus 21-day, sum back to the original signal.",
    "A slow component has few independent observations. How many months does the slowest one see?",
    "Count: number of bands times number of horizons times number of smoothers."
   ],
   "keyPoints": [
    "Split causally: $x=(x-\\mathrm{MA}_5)+(\\mathrm{MA}_5-\\mathrm{MA}_{21})+(\\mathrm{MA}_{21}-\\mathrm{MA}_{126})+\\mathrm{MA}_{126}$ with trailing averages. The parts add up to the signal and use only the past. A split by Fourier transform of the full sample does not qualify. The bands overlap, and the parts are correlated.",
    "Judge each part by the marginal contribution to a portfolio net of cost, with the forecast horizon matched to its speed, and by its share of the squared trades, $\\int4\\sin^2(\\pi\\omega)f$ over its band.",
    "Standard errors by component: slow parts have strongly autocorrelated coefficients and overlapping returns, so use block methods or a long-run variance with enough lags. Ten years contain few independent observations of a 126-day component.",
    "Fix three or four bands in advance from the holding period, or choose them in a first period and evaluate later. Count all combinations tried, and shrink the weights of the parts towards their equal value, which is the original signal.",
    "Stop if the ranking of the parts changes between halves, if the gain disappears against a single EWMA with the same mean lag, or if the fast part pays for itself net of cost. In the last case the suspicion was wrong."
   ],
   "followUps": [
    "Your universe has delayed prices for small stocks. Which component is flattered by them?",
    "How would you extend the split so that the slow component is also neutral to industries, and does the order of the two steps matter?"
   ],
   "source": {
    "label": "Own question; compare Bandi, Chaudhuri, Lo & Tamoni (2021) — Spectral factor models",
    "url": "https://ideas.repec.org/a/eee/jfinec/v142y2021i1p214-238.html",
    "relation": "original"
   }
  },
  {
   "id": "mt-spec-q7",
   "type": "derive",
   "difficulty": 3,
   "prompt": "<p>Drop the assumption that level shocks and noise are uncorrelated: $y_t=\\mu_t+\\varepsilon_t$, $\\mu_t=\\mu_{t-1}+\\eta_t$, both white, with $\\operatorname{Cov}(\\eta_t,\\varepsilon_t)=c$ on the same day and zero otherwise. You know the reduced form $\\Delta y_t=e_t-\\theta e_{t-1}$, $\\operatorname{Var}e=s$, $K=1-\\theta$, exactly.</p><ol><li>Which of $\\operatorname{Var}\\eta$, $\\operatorname{Var}\\varepsilon$, $c$ are determined by the reduced form?</li><li>Show that the best linear estimate of $\\mu_t$ from the past is the same EWMA for every admissible $c$, and find its error variance as a function of $c$. What is the range?</li><li>What happens to the claim “the smoother halves the error variance”?</li><li>A colleague reports a filtered beta with a standard error from the Kalman recursion. What would you say about each of the two numbers?</li></ol>",
   "whyItMatters": "Error bars of filtered betas, ICs and alphas come from an assumption about the unobserved split, not from the data. The estimate itself does not depend on it.",
   "hints": [
    "Match $\\gamma(0)$ and $\\gamma(1)$ of $\\Delta y$. Look at $\\gamma(0)+2\\gamma(1)$.",
    "Write $\\mu_t=y_t-\\varepsilon_t$. With which innovations is $\\varepsilon_t$ correlated, given only data up to $t$?",
    "The admissible $c$ satisfy $c^2\\le\\operatorname{Var}\\eta\\operatorname{Var}\\varepsilon$. At the upper end the level is an exact function of the past."
   ],
   "keyPoints": [
    "$\\operatorname{Var}\\eta=\\gamma(0)+2\\gamma(1)=K^2s$ is determined (it is the long-run variance of $\\Delta y$). Only the sum $\\operatorname{Var}\\varepsilon+c=\\theta s$ is determined: one free parameter.",
    "$\\operatorname{Cov}(\\varepsilon_t,e_t)=\\operatorname{Var}\\varepsilon+c=\\theta s$ and $\\varepsilon_t$ is uncorrelated with earlier innovations, so the best estimate is $y_t-\\theta e_t=m_{t-1}+Ke_t$ for every $c$.",
    "Error variance $\\operatorname{Var}\\varepsilon-\\theta^2s=K(1-K)s-c$. With $-Ks\\le c\\le K(1-K)s$ it runs from $0$ to $K(2-K)s$; the uncorrelated case gives $K(1-K)s$, the $Kr$ of the lesson.",
    "At $c=K(1-K)s$ the filter knows the level exactly and future data add nothing: filter and smoother agree. The factor of about one half belongs to $c=0$ only.",
    "The estimate (and the forecast) is testable; its error variance is a modelling assumption. Say so when a standard error of a latent quantity is reported."
   ],
   "followUps": [
    "Which extra data would identify c? Think of a second noisy measurement of the same level.",
    "Does the same happen when the level mean-reverts?"
   ],
   "source": {
    "label": "Shumway & Stoffer, 4th ed., Example 3.38 and §6.2; Durbin & Koopman, 2nd ed., ch. 2",
    "url": "",
    "relation": "motivated by"
   }
  },
  {
   "id": "mt-spec-q8",
   "type": "critique",
   "difficulty": 2,
   "prompt": "<p>A vendor paper says: “Each stock's daily return series 2005-2025 was decomposed with an 8-coefficient wavelet into six levels. Levels 1 and 2 are noise and were removed by the universal threshold. A gradient-boosting model was trained on the cleaned levels 3 to 6 with purged five-fold cross-validation, and tested on 2021-2025. The out-of-sample annual Sharpe ratio is 3.1; without the wavelet step it is 0.4.”</p><ol><li>List every place where the future can enter. Which of them does purging fix?</li><li>Predict what the same pipeline gives on simulated independent returns, and how the answer depends on the levels kept.</li><li>The vendor replies: “we checked, the transform of the last day uses only past data.” Why can this be true and still not settle the matter?</li><li>Design the cheapest test that decides, without access to their code. Then say what you would accept as a benchmark for a causal version.</li></ol>",
   "whyItMatters": "This is the most common way a multi-scale feature produces a false backtest, and no cross-validation scheme repairs it.",
   "hints": [
    "Follow one coefficient of level 3: which days does it cover?",
    "Use the block-mean formula of the lesson as a guide for the size.",
    "What value did the model see for a day in 2015: the one computed in 2015 or the one computed in 2025?"
   ],
   "keyPoints": [
    "Leaks: two-sided or block-aligned filters inside every day's features, periodic or mirrored edges, thresholds and noise scale estimated on the full sample, levels chosen after seeing results. Purging removes overlapping labels; the features themselves still contain later returns, so it fixes none of these.",
    "On white noise the full-sample smooth gives large Sharpe ratios: about 4 to 6 when only the finest two or three levels are removed, less for coarser smooths. The gain is present in the test period as well, because the test features were computed with test data.",
    "The last value of a daily re-run is causal; the stored history is not, since earlier values are repainted as later data arrive. What matters is that each feature equals the value available on its day.",
    "Tests: run the pipeline on simulated or sign-shuffled returns; or replace all returns after a date and check that earlier features do not change; or ask for features stamped with their computation date.",
    "Benchmark for a causal version: a few EWMAs or moving-average crossovers of the same lengths, since the causal Haar transform is a linear map of those."
   ],
   "followUps": [
    "How would you test a third-party signal for repainting if you receive only the live feed from today on?",
    "Can a causal but strongly delayed wavelet still beat an EWMA with the same lag? For which signal?"
   ],
   "source": {
    "label": "Hasumi & Kajita (2018) — Boundary problem and data leakage (abstract)",
    "url": "https://www.jcer.or.jp/english/boundary-problem-and-data-leakage-a-caveat-for-wavelet-based-forecasting",
    "relation": "motivated by"
   }
  },
  {
   "id": "mt-spec-q9",
   "type": "design",
   "difficulty": 3,
   "prompt": "<p>You need one-day-ahead betas for 500 stocks, some with ten years of history, some with six months, several with trading gaps. A random-walk beta with memory $m_i$ is the model. In the lesson's lab the likelihood chose short memories for single portfolios, and a common memory of 126 days hedged as well with a third of the trading.</p><ol><li>Fit $m_i$ stock by stock, one $m$ for all, or something between? Use the precision formula for an estimated memory.</li><li>Which loss would you use to choose it? Compare likelihood, hedged variance and hedged variance after the cost of changing the hedge.</li><li>How do you start the filter for a stock with six months of data, and what happens to it after a three-week halt?</li><li>What would convince you that betas mean-revert, and what would change in the filter?</li></ol>",
   "whyItMatters": "The choice of memory is made once and then sits inside every hedged return the book reports.",
   "hints": [
    "$\\sqrt{2m/n}$ for $m=126$ and $n=2500$, then for $n=126$.",
    "The error of the beta is flat around the best memory, the turnover is not.",
    "A starting value is a prior: mean and variance. Where could they come from?"
   ],
   "keyPoints": [
    "Single-stock memories are badly determined: a relative error of about $32\\%$ with ten years for $m=126$, no information with six months. Pool: one memory, or one per liquidity or volatility group, with shrinkage of $\\log m_i$ to the group.",
    "The likelihood scores the next-day forecast under a noise model that is wrong for returns; it liked short memories in the lab without a better hedge. Choose by hedged variance plus cost, on a coarse grid, and prefer the longer of two equal memories because the hedge trades less.",
    "Start at the cross-sectional or industry mean with the cross-sectional variance as prior variance, not at zero and not with an infinite variance: the first weeks then shrink properly.",
    "During the halt skip the update and add $q$ per day, so the first days after it get a larger gain. Do not fill with zero returns: they would pull beta towards zero.",
    "Mean reversion: the filter becomes $\\varphi$-weighted with weights that sum to less than one, that is shrinkage to a long-run beta. Evidence: longer-horizon forecasts of beta that beat the last value, across many stocks and out of sample, not one likelihood."
   ],
   "followUps": [
    "Market moves drive the gain in the regression filter. What does that do to all 500 betas after one crash day?",
    "Would you let the memory depend on the state of the market, and how would you avoid overfitting it?"
   ],
   "source": {
    "label": "Durbin & Koopman, 2nd ed., §2.7 and 2.10, extended to a panel of betas",
    "url": "",
    "relation": "original"
   }
  }
 ],
 "projects": [
  {
   "id": "mt-spec-r1",
   "title": "Replicate the Hodrick-Prescott warning of Hamilton (2017)",
   "level": "replication",
   "hours": "6–9",
   "paper": {
    "label": "Hamilton (2017) — Why You Should Never Use the Hodrick-Prescott Filter",
    "url": "https://econweb.ucsd.edu/~jhamilto/hp.pdf"
   },
   "goal": "Reproduce the spurious cycle of the filter on random walks, the closed form of its weights for a smoothing parameter of 1600, and three rows of the paper's Table 2 for US output, consumption and employment. Then add what matters for a trading signal: how far the value known at the time is from the final value.",
   "data": "FRED series GDPC1 and PCECC96 (quarterly) and PAYEMS (monthly, take the last month of each quarter), free. Logs times 100. The paper's sample for these rows is 1947Q1 to 2016Q1. The acceptance numbers use the vintage downloaded on 31 December 2026; revisions change the second decimal.",
   "steps": [
    "Write the filter as a linear system: trend = (I + λD'D)⁻¹y with the second-difference matrix D. Derive its gain for the interior of a long sample as a function of frequency.",
    "Factor the response and compute the decay of the weights for λ = 1600: roots, modulus and half-life in quarters. Compare with the constants in the paper.",
    "Compute the theoretical spectrum, standard deviation and autocorrelations of the cyclical part of a random walk with unit shocks. Check them by simulation.",
    "Reproduce the standard deviations of the paper's regression residual (value regressed on a constant and the four values dated 8 to 11 quarters earlier) and of the 8-quarter change, and their correlations with GDP.",
    "For simulated random walks compare the filter's value at the end of the sample with the value for the same date after 80 more quarters.",
    "Repeat the last step on GDP with an expanding window and mark the quarters in which the sign changes later.",
    "Write half a page: what in this replication concerns description, and what concerns signals?"
   ],
   "deliverables": [
    "Code with a test that the matrix solution and the frequency formula agree in the middle of a long sample.",
    "A table of replicated against published numbers.",
    "A figure of the cyclical part of GDP: final values and values known at the time.",
    "The half page."
   ],
   "acceptance": [
    "For λ = 1600 the recursion has coefficients 1.777 and −0.799, modulus 0.894, so the weights halve about every 6.2 quarters.",
    "Cyclical part of a unit random walk: standard deviation 1.29, autocorrelations at lags 1, 2, 4, 8 equal to 0.72, 0.48, 0.13, −0.22, spectral peak at a period of 30 quarters.",
    "1947Q1–2016Q1, regression residual: paper 3.38 (GDP), 2.85 (consumption), 3.09 (employment). With the December 2026 vintage 3.35, 2.82, 3.10. Within 0.1 is a pass.",
    "Same sample, 8-quarter change: paper 3.69, 3.04, 3.32; December 2026 vintage 3.63, 3.00, 3.33. Correlations with GDP within 0.03 of the paper's 0.79 and 0.85 (residual) and 0.82 and 0.85 (change).",
    "Simulated end-of-sample against final value: correlation near 0.6 and opposite sign in roughly 30% of paths (200 paths, standard error about 3 points)."
   ],
   "extensions": [
    "Apply the iterated filter of Phillips and Shi to the random walk and to GDP and compare the end-of-sample revisions.",
    "Replace revised GDP by the vintages of the time from the ALFRED archive."
   ]
  }
 ],
 "problems": [
  {
   "id": "mt-spec-x1",
   "title": "Bid-ask bounce in the spectrum",
   "points": 12,
   "difficulty": 2,
   "source": {
    "label": "SS §4.2, Properties 4.2 and 4.3",
    "url": "https://doi.org/10.1007/978-3-319-52452-8",
    "relation": "motivated by"
   },
   "stem": "<p>The value of a stock has independent daily changes $u_t$ with variance $\\sigma^2=1$ (in units of $1\\%$ squared). Recorded closes are at the bid or the ask with equal probability, independently each day and independently of $u$, so the recorded return is $r_t=u_t+c(q_t-q_{t-1})$ with $q_t=\\pm1$ and half-spread $c=0.3$.</p>",
   "parts": [
    {
     "label": "a",
     "points": 4,
     "prompt": "Find the autocovariances and the spectrum of $r_t$. Give its values at $\\omega=0$ and $\\omega=\\frac12$, and say in one sentence where the bounce sits.",
     "hints": [
      "The two parts are uncorrelated, so their spectra add. The bounce is a first difference of white noise."
     ],
     "solution": "<p>$q_t$ is white with variance $1$, and its difference has gain $|1-e^{-2\\pi i\\omega}|^2=4\\sin^2(\\pi\\omega)$. So $f(\\omega)=1+4c^2\\sin^2(\\pi\\omega)=1+0.36\\sin^2(\\pi\\omega)$.</p><p>Autocovariances: $\\gamma(0)=1+2c^2=1.18$, $\\gamma(\\pm1)=-c^2=-0.09$, zero beyond. $f(0)=1$, $f(\\frac12)=1.36$. The bounce adds nothing to slow cycles and is largest at the two-day cycle.</p>",
     "rubric": [
      {
       "pts": 2,
       "item": "Spectrum 1 + 4c² sin²(πω), by the gain of the difference or by summing autocovariances"
      },
      {
       "pts": 1,
       "item": "γ(0) = 1.18, γ(1) = −0.09"
      },
      {
       "pts": 1,
       "item": "f(0) = 1, f(1/2) = 1.36, bounce at fast cycles"
      }
     ]
    },
    {
     "label": "b",
     "points": 3,
     "prompt": "Compute the lag-one autocorrelation, the variance ratio at $5$ days and its limit for long horizons. Relate the limit to the spectrum.",
     "hints": [
      "$\\mathrm{VR}(q)=1+2\\sum_{h\\lt q}(1-\\frac hq)\\rho(h)$."
     ],
     "solution": "<p>$\\rho(1)=-\\frac{0.09}{1.18}=-0.0763$. $\\mathrm{VR}(5)=1-2\\cdot0.8\\cdot0.0763=0.878$. Limit: $1-2\\cdot0.0763=0.847=\\frac{f(0)}{\\gamma(0)}=\\frac1{1.18}$.</p>",
     "rubric": [
      {
       "pts": 1,
       "item": "ρ(1) = −0.0763"
      },
      {
       "pts": 1,
       "item": "VR(5) = 0.878"
      },
      {
       "pts": 1,
       "item": "Limit 0.847 = f(0)/γ(0)"
      }
     ]
    },
    {
     "label": "c",
     "points": 2,
     "prompt": "What share of the variance of recorded returns is bounce, for daily and for five-day returns?",
     "hints": [
      "Over five days the bounce terms telescope."
     ],
     "solution": "<p>Daily: $\\frac{0.18}{1.18}=15.3\\%$. Five-day return: value changes have variance $5$, the bounce is $c(q_t-q_{t-5})$ with variance $0.18$ again, so $\\frac{0.18}{5.18}=3.5\\%$.</p>",
     "rubric": [
      {
       "pts": 1,
       "item": "15.3% daily"
      },
      {
       "pts": 1,
       "item": "3.5% over five days, with the telescoping argument"
      }
     ]
    },
    {
     "label": "d",
     "points": 3,
     "prompt": "A reversal signal holds $-r_t$ during day $t+1$. Compute its expected daily profit (i) with recorded returns, (ii) with value changes. Then estimate the cost of trading at half-spread $c$ on the change of position, treating $r_t-r_{t-1}$ as normal.",
     "hints": [
      "$\\operatorname{Var}(r_t-r_{t-1})=2(\\gamma(0)-\\gamma(1))$, and $\\mathbb E|Z|=\\sqrt{2/\\pi}$ for a standard normal $Z$."
     ],
     "solution": "<p>(i) $-\\mathbb E\\,r_tr_{t+1}=-\\gamma(1)=0.09$. (ii) $-\\mathbb E\\,r_tu_{t+1}=0$: the recorded profit is entirely the bounce.</p><p>Cost: $\\operatorname{Var}(r_t-r_{t-1})=2(1.18+0.09)=2.54$, so the mean absolute trade is about $0.798\\cdot1.594=1.27$, and the cost is $0.3\\cdot1.27=0.38$ a day, more than four times the recorded profit.</p>",
     "rubric": [
      {
       "pts": 1,
       "item": "Recorded profit 0.09"
      },
      {
       "pts": 1,
       "item": "Profit on value changes is zero"
      },
      {
       "pts": 1,
       "item": "Cost about 0.38 and the comparison"
      }
     ]
    }
   ],
   "takeaway": "Bounce lives at the fast end of the spectrum. It fades with the horizon, biases daily variances up, and pays a reversal strategy only on paper."
  },
  {
   "id": "mt-spec-x2",
   "title": "The quietest filter without lag",
   "points": 11,
   "difficulty": 2,
   "source": {
    "label": "SS §4.7; compare the lag bound of the lesson on moving averages",
    "url": "https://doi.org/10.1007/978-3-319-52452-8",
    "relation": "motivated by"
   },
   "stem": "<p>Among all causal filters with $N\\ge2$ weights $w_0,\\dots,w_{N-1}$ of any sign, with $\\sum w_k=1$ and mean lag $\\sum kw_k=0$, find the one that passes the least white noise. You may use $\\sum k=\\frac{N(N-1)}2$, $\\sum k^2=\\frac{(N-1)N(2N-1)}6$ and $\\sum k^3=\\big(\\frac{N(N-1)}2\\big)^2$, all sums over $0\\le k\\lt N$.</p>",
   "parts": [
    {
     "label": "a",
     "points": 5,
     "prompt": "Show that the optimum is $w_k=\\frac{2(2N-1)-6k}{N(N+1)}$, and that it passes $\\sum w_k^2=\\frac{2(2N-1)}{N(N+1)}$. Prove that it is the minimum, not only a stationary point.",
     "hints": [
      "Try $w_k=\\alpha+\\beta k$ and compare with any other admissible $v$ through $\\sum v_kw_k$."
     ],
     "solution": "<p>Let $w_k=\\alpha+\\beta k$. The constraint $\\sum kw_k=0$ gives $\\alpha\\frac{N(N-1)}2+\\beta\\frac{(N-1)N(2N-1)}6=0$, so $\\alpha=-\\beta\\frac{2N-1}3$. The constraint $\\sum w_k=1$ gives $\\beta N\\big[\\frac{N-1}2-\\frac{2N-1}3\\big]=-\\beta\\frac{N(N+1)}6=1$. Hence $\\beta=-\\frac6{N(N+1)}$ and $\\alpha=\\frac{2(2N-1)}{N(N+1)}$.</p><p>For any admissible $v$: $\\sum v_kw_k=\\alpha\\sum v_k+\\beta\\sum kv_k=\\alpha$, and in particular $\\sum w_k^2=\\alpha$. So $\\sum v_k^2=\\sum w_k^2+\\sum(v_k-w_k)^2+2\\big(\\sum v_kw_k-\\sum w_k^2\\big)=\\alpha+\\sum(v_k-w_k)^2\\ge\\alpha$, with equality only for $v=w$.</p>",
     "rubric": [
      {
       "pts": 2,
       "item": "Linear form and both constants"
      },
      {
       "pts": 1,
       "item": "Noise equals α"
      },
      {
       "pts": 2,
       "item": "Minimality by orthogonality (or convexity stated properly)"
      }
     ]
    },
    {
     "label": "b",
     "points": 2,
     "prompt": "For $N=20$ give the first weight, the lag at which weights turn negative, and the noise passed compared with a simple average of the same length. Which everyday procedure gives exactly these weights?",
     "hints": [
      "Fit a straight line to the last N values."
     ],
     "solution": "<p>$w_k=\\frac{78-6k}{420}$: $w_0=0.186$, $w_{13}=0$, negative from $k=14$. Noise $0.186$ against $\\frac1{20}=0.05$, almost four times as much. It is the end point of a least-squares line fitted to the last $20$ values: the fitted value is linear in the data, unbiased for any straight line (which is what the two constraints say), and has the smallest variance.</p>",
     "rubric": [
      {
       "pts": 1,
       "item": "0.186, negative from k = 14, noise 3.7 times that of the simple average"
      },
      {
       "pts": 1,
       "item": "End point of a rolling regression line"
      }
     ]
    },
    {
     "label": "c",
     "points": 4,
     "prompt": "Show that for small $w=2\\pi\\omega$ any filter with $\\sum w_k=1$ and mean lag zero has $|A|^2=1-m_2w^2+O(w^4)$ with $m_2=\\sum k^2w_k$. Compute $m_2$ for the filter of part a and conclude that it amplifies slow cycles. Compare the approximation with the exact gain $1.20$ at a $63$-day period for $N=20$.",
     "hints": [
      "Expand the real and the imaginary part of $\\sum w_ke^{-iwk}$."
     ],
     "solution": "<p>$\\operatorname{Re}A=1-\\frac{m_2}2w^2+O(w^4)$ and $\\operatorname{Im}A=-w\\sum kw_k+O(w^3)=O(w^3)$. So $|A|^2=1-m_2w^2+O(w^4)$.</p><p>$m_2=\\alpha\\frac{(N-1)N(2N-1)}6+\\beta\\frac{N^2(N-1)^2}4=\\frac{N-1}{6(N+1)}\\big[2(2N-1)^2-9N(N-1)\\big]=\\frac{N-1}{6(N+1)}\\cdot\\big(-(N-2)(N+1)\\big)=-\\frac{(N-1)(N-2)}6$.</p><p>It is negative for $N\\gt2$, so the gain exceeds one: turning points of slow cycles are overshot. For $N=20$, $m_2=-57$ and $w=\\frac{2\\pi}{63}=0.0997$, so the gain is about $\\sqrt{1+57\\cdot0.00995}=1.25$ against the exact $1.20$; the next order already matters.</p>",
     "rubric": [
      {
       "pts": 2,
       "item": "Expansion, with the first-order term removed by the zero mean lag"
      },
      {
       "pts": 1,
       "item": "m₂ = −(N−1)(N−2)/6"
      },
      {
       "pts": 1,
       "item": "Overshoot, and 1.25 against 1.20"
      }
     ]
    }
   ],
   "takeaway": "Zero lag on straight lines is a regression end point. It costs about four times the noise of a simple average of the same length and overshoots every slow turn."
  },
  {
   "id": "mt-spec-x3",
   "title": "Weekday dummies are two periodogram ordinates",
   "points": 15,
   "difficulty": 3,
   "source": {
    "label": "SS §4.3 (spectral analysis of variance)",
    "url": "https://doi.org/10.1007/978-3-319-52452-8",
    "relation": "motivated by"
   },
   "stem": "<p>Let $x_0,\\dots,x_{n-1}$ be daily returns on a full weekday calendar, $n=5M$, with mean removed, $n$ odd, $m=\\frac{n-1}2$. $\\bar I$ is the average of the ordinates $I_1,\\dots,I_m$. For the US market 1953–1992 ($n=10{,}435$, $m=5{,}217$, holidays filled with zero) $I(\\frac15)=29.7\\,\\bar I$ and $I(\\frac25)=26.8\\,\\bar I$.</p>",
   "parts": [
    {
     "label": "a",
     "points": 5,
     "prompt": "Regress $x$ on five weekday dummies. Prove that the explained sum of squares is $2\\big[I(\\frac15)+I(\\frac25)\\big]$.",
     "hints": [
      "The fitted values are the projection of $x$ on all vectors with period five. Find an orthonormal basis of that space among the waves."
     ],
     "solution": "<p>The fit is the orthogonal projection of $x$ on the space $V$ of vectors with period $5$, which has dimension $5$. The waves $e_j(t)=n^{-1/2}e^{2\\pi ijt/5}$, $j=0,\\dots,4$, have period five and are orthonormal, because $\\frac j5=\\frac{jM}n$ are different Fourier frequencies. So they are a basis of $V$ (over the complex numbers, which does not change the projection of a real vector).</p><p>The squared length of the projection is $\\sum_{j=0}^4|\\langle x,e_j\\rangle|^2=\\sum_{j=0}^4I(\\frac j5)$. $I(0)=0$ as the mean is removed. For real data $I(\\frac45)=I(\\frac15)$ and $I(\\frac35)=I(\\frac25)$. The sum is $2[I(\\frac15)+I(\\frac25)]$.</p>",
     "rubric": [
      {
       "pts": 2,
       "item": "Fit = projection on the 5-dimensional space of period-five vectors"
      },
      {
       "pts": 2,
       "item": "Orthonormal wave basis, using that n is a multiple of five"
      },
      {
       "pts": 1,
       "item": "Zero at frequency 0 and the symmetry of ordinates"
      }
     ]
    },
    {
     "label": "b",
     "points": 3,
     "prompt": "Compute the $R^2$ of the regression and its $F$ statistic from the numbers given.",
     "hints": [
      "The total sum of squares is $2m\\bar I$."
     ],
     "solution": "<p>$R^2=\\frac{2(29.7+26.8)\\bar I}{2\\cdot5217\\,\\bar I}=\\frac{56.5}{5217}=1.083\\%$. $F=\\frac{R^2/4}{(1-R^2)/(n-5)}=\\frac{0.0027075}{0.98917/10430}=28.5$ with $4$ and $10{,}430$ degrees of freedom. (Direct regression: $28.56$; the rest is rounding.)</p>",
     "rubric": [
      {
       "pts": 1,
       "item": "Total sum of squares by Parseval"
      },
      {
       "pts": 1,
       "item": "R² = 1.08%"
      },
      {
       "pts": 1,
       "item": "F ≈ 28.5"
      }
     ]
    },
    {
     "label": "c",
     "points": 3,
     "prompt": "Under Gaussian white noise, approximate the $p$-value of the two ordinates together, taking $\\bar I$ as $\\sigma^2$. Compare with Fisher's test applied to the largest ordinate alone, $p\\approx m\\,e^{-29.7}$, and explain the difference. Name one reason not to believe either number literally.",
     "hints": [
      "$2[I(\\frac15)+I(\\frac25)]/\\sigma^2$ is $\\chi^2_4$, and $\\Pr(\\chi^2_4\\gt x)=e^{-x/2}(1+\\frac x2)$."
     ],
     "solution": "<p>$x=2\\cdot56.5=113$: $p=e^{-56.5}\\cdot57.5\\approx1.7\\times10^{-23}$. Fisher: $5217\\cdot e^{-29.7}\\approx6.6\\times10^{-10}$.</p><p>The joint test uses both ordinates and pays no penalty for search, because the period was fixed before looking. Fisher's test looks for any period and uses one ordinate.</p><p>Returns are neither normal nor homoskedastic, so probabilities this far in the tail are not calibrated. Random signs or a robust covariance give a more honest, larger value; the conclusion does not depend on it here.</p>",
     "rubric": [
      {
       "pts": 1,
       "item": "1.7·10⁻²³"
      },
      {
       "pts": 1,
       "item": "6.6·10⁻¹⁰ and both reasons for the gap"
      },
      {
       "pts": 1,
       "item": "Volatility clustering or fat tails make extreme p-values unreliable"
      }
     ]
    },
    {
     "label": "d",
     "points": 4,
     "prompt": "Suppose holidays are dropped and they come exactly after every $K$ trading days. A wave of frequency $\\frac15$ on the calendar becomes $e^{2\\pi i(k+\\lfloor k/K\\rfloor)/5}$ at trading day $k$. Show that for large $K$ a share of $\\big(\\frac{\\sin(\\pi/5)}{\\pi/5}\\big)^2=87.5\\%$ of its energy sits at the single frequency $\\frac15(1+\\frac1K)$. In the data ($369$ holidays, $10{,}066$ trading days) the best single ordinate holds only $12\\%$. Where does the rest go?",
     "hints": [
      "Compare the phase of the staircase $\\lfloor k/K\\rfloor$ with the straight line $\\frac kK$. The difference is a sawtooth."
     ],
     "solution": "<p>Correlate with the wave of frequency $\\nu=\\frac15(1+\\frac1K)$. The phase difference at day $k$ is $\\frac{2\\pi}5\\big(\\lfloor\\frac kK\\rfloor-\\frac kK\\big)=-\\frac{2\\pi}5u_k$, where $u_k\\in[0,1)$ is the fractional part of $\\frac kK$. For large $K$ the $u_k$ are nearly uniform, so the average of $e^{-2\\pi iu/5}$ is $\\int_0^1e^{-2\\pi iu/5}du$, with modulus $\\frac{\\sin(\\pi/5)}{\\pi/5}=0.9355$. Its square, $0.875$, is the share of energy at $\\nu$ by Parseval.</p><p>With $K=\\frac{10066}{369}=27.3$ this is $\\nu=0.2073$, a period of $4.82$ days. Real holidays are not evenly spaced. The slip runs ahead of and behind the straight line by whole positions, which is a large phase error (each position is $72$ degrees), so the energy is spread over many ordinates around $\\nu$.</p>",
     "rubric": [
      {
       "pts": 2,
       "item": "Phase difference as a sawtooth and the integral"
      },
      {
       "pts": 1,
       "item": "87.5% at the shifted frequency"
      },
      {
       "pts": 1,
       "item": "Irregular spacing makes the phase wander and spreads the line"
      }
     ]
    }
   ],
   "takeaway": "A regression on calendar dummies is a periodogram at harmonics chosen in advance. It needs the calendar; in trading-day time the line moves and dissolves."
  },
  {
   "id": "mt-spec-x4",
   "title": "Did the spectrum change? Two eras and an honest error bar",
   "points": 12,
   "difficulty": 2,
   "source": {
    "label": "SS §4.4 (smoothed periodogram and its chi-square law)",
    "url": "https://doi.org/10.1007/978-3-319-52452-8",
    "relation": "motivated by"
   },
   "stem": "<p>Average ordinate of the US market return in cycles longer than $21$ days, divided by the average over all ordinates: $1.380$ in 1953–1992 ($479$ ordinates) and $0.772$ in 1993–2026 ($405$ ordinates). In cycles of $2$ to $3$ days: $0.690$ and $1.102$. The two samples have $10{,}066$ and $8{,}516$ days and daily variances $0.625$ and $1.348$ (in $\\%^2$).</p>",
   "parts": [
    {
     "label": "a",
     "points": 4,
     "prompt": "Treat ordinates as independent exponentials and the normalisation as known. Give a $95\\%$ interval for the ratio of the two slow spectra. The $2.5\\%$ and $97.5\\%$ quantiles of the $F$ law with $958$ and $810$ degrees of freedom are $0.876$ and $1.142$.",
     "hints": [
      "$2L\\hat f/f\\sim\\chi^2_{2L}$ in each sample, and the samples are independent."
     ],
     "solution": "<p>$\\frac{\\hat f_1/f_1}{\\hat f_2/f_2}\\sim F_{958,810}$. The estimated ratio is $\\frac{1.380}{0.772}=1.788$. Interval: $\\big[\\frac{1.788}{1.142},\\frac{1.788}{0.876}\\big]=[1.57,2.04]$.</p><p>Check with logarithms: standard error $\\sqrt{\\frac1{479}+\\frac1{405}}=0.0675$, $\\log1.788=0.581$, that is $8.6$ standard errors.</p>",
     "rubric": [
      {
       "pts": 2,
       "item": "F law with twice the number of ordinates as degrees of freedom"
      },
      {
       "pts": 1,
       "item": "Ratio 1.79"
      },
      {
       "pts": 1,
       "item": "Interval 1.57 to 2.04"
      }
     ]
    },
    {
     "label": "b",
     "points": 4,
     "prompt": "Under random signs, which keep the path of volatility, the $95\\%$ ranges of the two averages are $[0.858,1.231]$ and $[0.850,1.224]$. Convert them to standard errors, compare with $\\frac1{\\sqrt L}$, and redo the interval on the log scale. How many independent ordinates is the first average worth?",
     "hints": [
      "Divide the width by 3.92. Then combine relative errors."
     ],
     "solution": "<p>Standard errors $\\frac{0.373}{3.92}=0.095$ and $\\frac{0.374}{3.92}=0.095$, against $0.046$ and $0.050$: about twice as large. The first average is worth about $\\frac1{0.095^2}\\approx110$ independent ordinates instead of $479$.</p><p>Log ratio: standard error $\\sqrt{0.0952^2+0.0954^2}=0.135$, so $0.581\\pm0.264$, and the ratio lies in $[1.37,2.33]$. The change is still $4.3$ standard errors. (This borrows the relative error under the null for the estimate itself, which is an approximation.)</p>",
     "rubric": [
      {
       "pts": 2,
       "item": "Standard errors 0.095, about twice 1/√L"
      },
      {
       "pts": 1,
       "item": "Interval 1.37 to 2.33"
      },
      {
       "pts": 1,
       "item": "About 110 effective ordinates"
      }
     ]
    },
    {
     "label": "c",
     "points": 4,
     "prompt": "Predict both bands for the pooled sample 1953–2026, assuming that total energies add. What does a researcher conclude who only sees the pooled spectrum? Name one more reason for caution about the split in 1993.",
     "hints": [
      "Weight each era by its number of days times its variance."
     ],
     "solution": "<p>Weights: $10066\\cdot0.625=6291$ and $8516\\cdot1.348=11480$, so $0.354$ and $0.646$. Slow band: $0.354\\cdot1.380+0.646\\cdot0.772=0.987$. Fast band: $0.354\\cdot0.690+0.646\\cdot1.102=0.956$. Computed directly from the pooled returns: $0.986$ and $0.956$.</p><p>The pooled spectrum looks like white noise. The conclusion \"no autocorrelation in 73 years\" is an average of two eras with opposite signs, and the more volatile era has the larger weight.</p><p>Caution: if the date of the split was chosen after looking at the data, the interval of part b is too narrow; a search over dates needs its own null distribution. A date fixed for another reason, or a check on a second market, is better.</p>",
     "rubric": [
      {
       "pts": 2,
       "item": "Weights by days times variance, 0.99 and 0.96"
      },
      {
       "pts": 1,
       "item": "Pooling hides two opposite effects"
      },
      {
       "pts": 1,
       "item": "Choice of the break date"
      }
     ]
    }
   ],
   "takeaway": "Volatility clustering can double the error of a band average. And a flat spectrum over a long sample may be two regimes that cancel."
  },
  {
   "id": "mt-spec-x5",
   "title": "Hedging with prices from different hours",
   "points": 12,
   "difficulty": 2,
   "source": {
    "label": "SS §4.7 (lagged regression and the cross-spectrum)",
    "url": "https://doi.org/10.1007/978-3-319-52452-8",
    "relation": "motivated by"
   },
   "stem": "<p>Two index futures follow the same value, a random walk with independent increments and unit variance per day. You record $x$ at its close and $y$ at its own close, which is a fraction $\\delta=0.3$ of a day earlier. So the true hedge ratio is one, but the recorded daily returns do not cover the same hours.</p>",
   "parts": [
    {
     "label": "a",
     "points": 3,
     "prompt": "Find the regression coefficient of the recorded $q$-day return of $y$ on the $q$-day return of $x$ over the same dates. Evaluate it for $q=1,5,21$.",
     "hints": [
      "The covariance of two increments of a random walk is the length of the overlap."
     ],
     "solution": "<p>The two windows of length $q$ are shifted by $\\delta$ and overlap for $q-\\delta$ days. So the covariance is $q-\\delta$, the variance of $x$ is $q$ and $\\beta_q=1-\\frac\\delta q$: $0.70$, $0.94$, $0.986$.</p>",
     "rubric": [
      {
       "pts": 2,
       "item": "Overlap argument and 1 − δ/q"
      },
      {
       "pts": 1,
       "item": "0.70, 0.94, 0.986"
      }
     ]
    },
    {
     "label": "b",
     "points": 4,
     "prompt": "Regress the daily $y_t$ on $x_t$ and $x_{t-1}$. Find both coefficients, their sum and the $R^2$. Explain with the response $A(\\omega)$ of the two-lag regression why the sum is the number you want for a long holding period, and what the hedge ratio is for a two-day cycle.",
     "hints": [
      "$x_t$ and $x_{t-1}$ are uncorrelated. What is $A(0)$?"
     ],
     "solution": "<p>$\\operatorname{Cov}(y_t,x_t)=0.7$ and $\\operatorname{Cov}(y_t,x_{t-1})=0.3$, with uncorrelated regressors of variance one. The coefficients are $0.7$ and $0.3$, the sum is $1$ and $R^2=0.49+0.09=0.58$.</p><p>The response is $A(\\omega)=0.7+0.3e^{-2\\pi i\\omega}$. Long holding periods are frequency zero, where $A(0)$ is the sum of the coefficients, the true hedge ratio $1$. At $\\omega=\\frac12$ it is $0.7-0.3=0.4$. (Summing coefficients on lagged returns is Dimson's correction for stale prices.)</p>",
     "rubric": [
      {
       "pts": 2,
       "item": "Coefficients 0.7 and 0.3, R² = 0.58"
      },
      {
       "pts": 1,
       "item": "Sum = A(0) = long-horizon ratio"
      },
      {
       "pts": 1,
       "item": "0.4 at the two-day cycle"
      }
     ]
    },
    {
     "label": "c",
     "points": 5,
     "prompt": "You are long $y$ and short $h$ units of $x$. Show that the variance of the recorded $q$-day profit, per day, is $1+h^2-2h(1-\\frac\\delta q)$. Compare $h=0.7$ with $h=1$ for $q=1,5,21$. What is the limit for long horizons, and which mistake does a risk system make that estimates hedge ratios from daily closes?",
     "hints": [
      "Per day, both variances are one and the covariance is the overlap divided by q."
     ],
     "solution": "<p>Per day: $\\operatorname{Var}(y)=1$, $h^2\\operatorname{Var}(x)=h^2$, covariance $\\frac{q-\\delta}q$. This gives the formula.</p><table><thead><tr><th></th><th>$q=1$</th><th>$q=5$</th><th>$q=21$</th><th>limit</th></tr></thead><tbody><tr><td>$h=0.7$</td><td>0.51</td><td>0.174</td><td>0.110</td><td>0.09</td></tr><tr><td>$h=1$</td><td>0.60</td><td>0.120</td><td>0.029</td><td>0</td></tr></tbody></table><p>The limit is $(1-h)^2$. The daily estimate $0.7$ minimises the variance of recorded daily profit. Much of that variance is a timing difference that reverses the next day. At a weekly horizon the hedge with $h=1$ is already better, and in the long run $h=0.7$ leaves $30\\%$ of the position unhedged. The system takes a clock error for a low beta and reports a risk that partly does not exist, while it leaves one that does.</p>",
     "rubric": [
      {
       "pts": 2,
       "item": "Variance formula"
      },
      {
       "pts": 2,
       "item": "Table values and limit (1 − h)²"
      },
      {
       "pts": 1,
       "item": "Daily estimate is optimal for recorded daily profit only; real exposure of 30% remains"
      }
     ]
    }
   ],
   "takeaway": "With closes at different hours, daily beta is too low, the sum of lagged betas is right for long horizons, and the best daily hedge is a poor monthly one."
  },
  {
   "id": "mt-spec-x6",
   "title": "How well can you know a drifting IC?",
   "points": 13,
   "difficulty": 2,
   "source": {
    "label": "Durbin & Koopman, 2nd ed., §2.7 and 2.11 (steady state and missing observations), applied to an information coefficient",
    "url": "",
    "relation": "motivated by"
   },
   "stem": "<p>The monthly information coefficient of a signal is $y_t=\\mu_t+\\varepsilon_t$. One month measures the true IC $\\mu_t$ with a standard error of $0.10$. You believe that the true IC follows a random walk whose change over a year has standard deviation $0.01$. All shocks are uncorrelated.</p>",
   "parts": [
    {
     "label": "a",
     "points": 4,
     "prompt": "Find the signal-to-noise ratio, the steady-state gain and the half-life of the best linear filter, in months.",
     "hints": [
      "The variance of a sum of 12 uncorrelated monthly shocks is $0.01^2$."
     ],
     "solution": "<p>The monthly level shock has standard deviation $0.01/\\sqrt{12}=0.002887$, so $q=(0.02887)^2=8.33\\times10^{-4}$, that is $q=1/1200$ and a memory of $\\sqrt{1200}=34.6$ months.</p><p>$\\sqrt{q^2+4q}=0.05774$ and $K=\\frac{0.05774-0.00083}2=0.02845$. Half-life: $\\frac{0.6931}{-\\log0.97155}=\\frac{0.6931}{0.02887}=24.0$ months.</p>",
     "rubric": [
      {
       "pts": 1,
       "item": "Monthly shock 0.00289"
      },
      {
       "pts": 1,
       "item": "q = 1/1200"
      },
      {
       "pts": 1,
       "item": "K = 0.0285"
      },
      {
       "pts": 1,
       "item": "Half-life 24 months"
      }
     ]
    },
    {
     "label": "b",
     "points": 4,
     "prompt": "What is the standard error of the filtered IC in steady state? For small $q$, show that it is close to $\\sqrt{\\sigma_\\eta\\sigma_\\varepsilon}$ with $\\sigma_\\eta,\\sigma_\\varepsilon$ the standard deviations of level shock and noise. You quadruple the number of stocks, which halves the standard error of the monthly IC. By how much does the filtered standard error fall?",
     "hints": [
      "The error variance is $K\\sigma_\\varepsilon^2$ and $K\\approx\\sqrt q$."
     ],
     "solution": "<p>$\\sqrt K\\cdot0.10=0.1687\\cdot0.10=0.0169$. For small $q$, $K\\approx\\sqrt q=\\sigma_\\eta/\\sigma_\\varepsilon$, so the error variance is $K\\sigma_\\varepsilon^2\\approx\\sigma_\\eta\\sigma_\\varepsilon$.</p><p>Halving $\\sigma_\\varepsilon$ divides the standard error by about $\\sqrt2$, not by $2$. Exactly: $q=1/300$, $K=0.0561$, standard error $\\sqrt{0.0561}\\cdot0.05=0.0118$, a ratio of $0.70$. The better data are partly spent on a shorter memory (half-life $12$ months), because the drift now limits how much old data help.</p>",
     "rubric": [
      {
       "pts": 1,
       "item": "0.0169"
      },
      {
       "pts": 1,
       "item": "Approximation derived"
      },
      {
       "pts": 1,
       "item": "Factor about 0.7 with the exact value 0.0118"
      },
      {
       "pts": 1,
       "item": "Reason: shorter optimal memory"
      }
     ]
    },
    {
     "label": "c",
     "points": 2,
     "prompt": "The signal was not computed for 12 months. What is the gain on the first new month, and the standard error just before it?",
     "hints": [
      "The prior variance in units of the noise is $p=K/(1-K)$; each missing month adds $q$."
     ],
     "solution": "<p>$p=0.02845/0.97155=0.02929$. After 12 missing months $p=0.02929+12/1200=0.03929$. The gain is $\\frac{0.03929}{1.03929}=0.0378$. The standard error before the new month is $0.10\\sqrt{0.03929}=0.0198$.</p>",
     "rubric": [
      {
       "pts": 1,
       "item": "p after the gap 0.0393"
      },
      {
       "pts": 1,
       "item": "Gain 0.0378 and standard error 0.0198"
      }
     ]
    },
    {
     "label": "d",
     "points": 3,
     "prompt": "The filtered IC is 0.03. A committee member says: “Three years of memory is far too slow, use 6 months, then we will see decay earlier.” What does a 6-month memory assume about the true IC, and what is the honest answer about decay?",
     "hints": [
      "Translate the memory into a yearly change of the true IC."
     ],
     "solution": "<p>A memory of $6$ months means a monthly level shock of $0.10/6=0.0167$ and a yearly change of $0.0167\\sqrt{12}=0.058$ (one standard deviation). The true IC would move within a year by about twice its present value. If nobody believes that, the shorter filter mostly follows noise: its standard error is about $\\sqrt{0.0167\\cdot0.10}=0.041$ even if the assumption were right.</p><p>The honest answer: at a noise of $0.10$ a month, a fall from $0.03$ to zero cannot be seen in half a year by any filter. More independent bets per month, a second signal measurement, or a formal change-point rule with a stated false-alarm rate help; a shorter memory does not.</p>",
     "rubric": [
      {
       "pts": 1,
       "item": "Yearly change 0.058"
      },
      {
       "pts": 1,
       "item": "Compared with the level 0.03: implausible"
      },
      {
       "pts": 1,
       "item": "No filter can see it that fast; names a remedy"
      }
     ]
    }
   ],
   "takeaway": "With a drifting target the error falls like the fourth root of the breadth. A short memory is a strong belief, not a cautious choice."
  },
  {
   "id": "mt-spec-x7",
   "title": "One jump in volatility that looks like long memory",
   "points": 14,
   "difficulty": 3,
   "source": {
    "label": "Percival, On Estimation of the Wavelet Variance, §1 (power law and slope), turned into a counterexample",
    "url": "https://faculty.washington.edu/dbp/PDFFILES/wavevar.pdf",
    "relation": "motivated by"
   },
   "stem": "<p>A series of $n$ observations is $x_t=\\delta\\,\\mathbf 1[t\\gt t_0]+\\varepsilon_t$: white noise of variance $\\sigma^2$ plus one jump of size $\\delta$ in the middle of the sample. The Haar coefficient at level $j$, scale $L=2^{j-1}$, is half the difference between the means of the last $L$ values and of the $L$ values before. Assume $n$ is much larger than $L$. (Think of $x_t$ as a log-volatility proxy with one change of regime.)</p>",
   "parts": [
    {
     "label": "a",
     "points": 5,
     "prompt": "Compute the coefficients caused by the jump alone and show that the sum of their squares is $\\frac{\\delta^2(2L^2+1)}{12L}$.",
     "hints": [
      "Slide the double window over the jump. The value rises linearly, then falls.",
      "$\\sum_{k=1}^{L-1}k^2=\\frac{(L-1)L(2L-1)}6$."
     ],
     "solution": "<p>When $k\\le L$ of the last $L$ values lie after the jump and the earlier block lies before it, the coefficient is $\\frac12\\cdot\\frac{k\\delta}L$. One day after $k=L$ the earlier block starts to contain post-jump values and the coefficient falls by the same steps. So the values are $\\frac\\delta{2L}(1,2,\\dots,L-1,L,L-1,\\dots,1)$. The sum of squares is</p>$$\\frac{\\delta^2}{4L^2}\\Big(2\\cdot\\frac{(L-1)L(2L-1)}6+L^2\\Big)=\\frac{\\delta^2}{4L^2}\\cdot\\frac{L(2L^2+1)}3=\\frac{\\delta^2(2L^2+1)}{12L}.$$",
     "rubric": [
      {
       "pts": 2,
       "item": "Triangular shape with peak δ/2"
      },
      {
       "pts": 2,
       "item": "Sum of squares"
      },
      {
       "pts": 1,
       "item": "Simplification"
      }
     ]
    },
    {
     "label": "b",
     "points": 3,
     "prompt": "Write the expected mean square of the coefficients at scale L. Which slope does each part give in a plot of its log₂ against the level? At which scale are the two parts equal?",
     "hints": [
      "The noise is independent of the jump, so mean squares add."
     ],
     "solution": "<p>$$\\frac{\\sigma^2}{2L}+\\frac{\\delta^2(2L^2+1)}{12Ln}\\approx\\frac{\\sigma^2}{2L}+\\frac{\\delta^2L}{6n}.$$ The noise part has slope $-1$ (memory $d=0$), the jump part slope $+1$ (as if $d=1$). They are equal at $L^2=3n\\sigma^2/\\delta^2$, that is $L=\\sqrt{3n}\\,\\sigma/\\delta$.</p>",
     "rubric": [
      {
       "pts": 1,
       "item": "Sum of the two parts"
      },
      {
       "pts": 1,
       "item": "Slopes −1 and +1"
      },
      {
       "pts": 1,
       "item": "Crossing at √(3n)σ/δ"
      }
     ]
    },
    {
     "label": "c",
     "points": 3,
     "prompt": "Take $n=2500$, $\\sigma=1$, $\\delta=0.5$. Where is the crossing? Use the levels with $L=64$ and $L=128$ to estimate the memory parameter $d$ from the slope $2d-1$.",
     "hints": [
      "Use the exact formula for the jump part."
     ],
     "solution": "<p>Crossing: $\\sqrt{7500}/0.5=173$ days.</p><p>$L=64$: noise $\\frac1{128}=0.0078125$; jump $\\frac{0.25\\cdot8193}{12\\cdot64\\cdot2500}=0.0010668$; sum $0.0088793$. $L=128$: noise $0.0039063$; jump $\\frac{0.25\\cdot32769}{12\\cdot128\\cdot2500}=0.0021334$; sum $0.0060396$.</p><p>Slope $\\log_2\\frac{0.0060396}{0.0088793}=-0.556$, so $d=\\frac{1-0.556}2=0.22$. One jump of half a standard deviation in ten years imitates a long-memory process.</p>",
     "rubric": [
      {
       "pts": 1,
       "item": "173"
      },
      {
       "pts": 1,
       "item": "Both sums"
      },
      {
       "pts": 1,
       "item": "d = 0.22"
      }
     ]
    },
    {
     "label": "d",
     "points": 3,
     "prompt": "The wavelet variance averages over time. How would you use the coefficients themselves to tell one jump from long memory? Why does the same trick fail with the periodogram? What limits it in practice?",
     "hints": [
      "Where on the time axis does the energy of a long scale sit in the two cases?"
     ],
     "solution": "<p>Under one jump the excess energy at scale $L$ sits within $2L$ days of $t_0$, at the same date for all scales, and is absent elsewhere. Under long memory it is spread over the sample. So compute the share of $\\sum_t\\tilde W_{j,t}^2$ in its largest cluster for several levels, or remove the window around the largest coefficient and see whether the slope returns to $-1$.</p><p>The periodogram has already averaged over time: the date is in the phases, so there is nothing to look at.</p><p>Limits: at long scales there are only about $n/(2L)$ separate blocks (ten at $L=128$), so a long-memory path also shows a few large clusters; and several breaks spread over the sample are close to long memory in finite samples. The comparison needs simulated critical values under both models.</p>",
     "rubric": [
      {
       "pts": 1,
       "item": "Localised energy against spread energy, same date across scales"
      },
      {
       "pts": 1,
       "item": "Periodogram loses the date"
      },
      {
       "pts": 1,
       "item": "Few blocks at long scales, or several breaks"
      }
     ]
    }
   ],
   "takeaway": "Averages over time cannot separate a break from long memory. The date of the energy can, if there are enough blocks."
  },
  {
   "id": "mt-spec-x8",
   "title": "The hedge ratio of a stock that seldom trades",
   "points": 12,
   "difficulty": 2,
   "source": {
    "label": "Lesson on intraday bars; own problem",
    "url": "#/m/mt-spec/learn/7",
    "relation": "original"
   },
   "stem": "<p>A stock has true beta $1$ to an index future that trades all the time. The stock trades every $10$ minutes on average, at Poisson times independent of prices. You estimate beta from $15$-minute bars with last-trade prices. A day has $26$ bars. The index has a volatility of $1\\%$ a day and the stock's own noise $1.5\\%$ a day.</p>",
   "parts": [
    {
     "label": "a",
     "points": 3,
     "prompt": "What does the same-bar slope converge to? You hold USD 10 million of the stock and hedge with this ratio. What is the standard deviation of the market risk left in one day?",
     "hints": [
      "$x=\\lambda\\Delta$ is the expected number of trades per bar."
     ],
     "solution": "<p>$x=1.5$ and $\\varphi_0=1-\\frac{1-e^{-1.5}}{1.5}=1-0.518=0.482$. The remaining beta is $0.518$, so USD 5.18 million of market exposure stays, with a standard deviation of about USD 51,800 a day.</p>",
     "rubric": [
      {
       "pts": 2,
       "item": "x = 1.5 and limit 0.482"
      },
      {
       "pts": 1,
       "item": "About USD 52,000 a day"
      }
     ]
    },
    {
     "label": "b",
     "points": 3,
     "prompt": "How many lags of the index return do you need so that the sum of the slopes reaches at least $95\\%$ of beta?",
     "hints": [
      "The missing part after $K$ lags is $\\frac{1-e^{-x}}xe^{-Kx}$."
     ],
     "solution": "<p>We need $0.518\\,e^{-1.5K}\\le0.05$, so $K\\ge\\ln(10.36)/1.5=1.56$. Two lags: the sum is $1-0.518e^{-3}=0.974$. One lag gives $0.884$.</p>",
     "rubric": [
      {
       "pts": 2,
       "item": "Inequality solved, K = 2"
      },
      {
       "pts": 1,
       "item": "Sums 0.884 and 0.974"
      }
     ]
    },
    {
     "label": "c",
     "points": 3,
     "prompt": "Treat the regression errors as white with variance $\\frac{1.5^2}{26}$ in $\\%^2$ per bar and the index returns as uncorrelated over time. What is the standard error of the sum of three slopes after one day, and after how many days is it $0.05$?",
     "hints": [
      "The three estimated slopes are nearly uncorrelated."
     ],
     "solution": "<p>Each slope has variance about $\\frac{1.5^2}{26}=0.0865$. The sum has variance $0.260$, a standard error of $0.51$. We need $0.260/d=0.05^2$, so $d\\approx104$ days. The two lags triple the number of days.</p><p>The assumption flatters the estimate. Old prices add variance that the three slopes do not explain: in a simulation of this stock the error variance is about $2.85$ a day instead of $2.25$. The standard error after one day is then about $0.6$, and it takes about $130$ days to reach $0.05$.</p>",
     "rubric": [
      {
       "pts": 2,
       "item": "Standard error 0.51 for one day"
      },
      {
       "pts": 1,
       "item": "About 104 days"
      }
     ]
    },
    {
     "label": "d",
     "points": 3,
     "prompt": "A colleague proposes to use daily closing returns instead, over the same 104 days, with no lags. Compare the bias and the standard error, and say which you would use.",
     "hints": [
      "A trading day has $390$ minutes, so $x=39$ if you count trading time only."
     ],
     "solution": "<p>Bias: $\\varphi_0\\approx1-\\frac1{39}=0.974$, the same as with two lags on 15-minute bars. Standard error: $\\frac{1.5}{\\sqrt{104}}=0.147$, about three times that of the bars in part (c). Bars with lags are better on this count, if trades are independent of prices. Daily returns include the night, which matters if you hold overnight, and they need no model of trading times. A fair answer uses the bars for the day part and daily returns as a check. An official close from an auction would remove most of the staleness in the daily returns.</p>",
     "rubric": [
      {
       "pts": 1,
       "item": "Daily bias factor about 0.974"
      },
      {
       "pts": 1,
       "item": "Standard error 0.147 against 0.05"
      },
      {
       "pts": 1,
       "item": "A choice with a reason: overnight risk, auction close, or dependence of trades on prices"
      }
     ]
    }
   ]
  }
 ]
});
