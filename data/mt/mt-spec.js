LAB.module("mt", {
 "id": "mt-spec",
 "order": 1,
 "title": "Spectra, filters and wavelets",
 "summary": "Reading a series by how fast it moves. The Fourier transform of a sample, the spectrum of a process, what a smoother removes and how late it is, how to estimate a spectrum and test a peak, the best causal filter, two series at once, wavelets for questions about time and scale, and what intraday bars add to a beta or a covariance matrix. The thread to follow: a filter acts on each frequency by one complex number, and causality limits which numbers you can have.",
 "sources": [
  {
   "label": "Shumway & Stoffer (2017) — Time Series Analysis and Its Applications, 4th ed. (SS), ch. 4: §4.1–4.4, 4.6, 4.7 (paid book, optional)",
   "url": "https://doi.org/10.1007/978-3-319-52452-8"
  },
  {
   "label": "Downey — Think DSP (free), ch. 2, 3, 7, 8",
   "url": "https://greenteapress.com/wp/think-dsp/"
  },
  {
   "label": "MathWorks — Significance Testing for Periodic Component (Fisher's g)",
   "url": "https://www.mathworks.com/help/signal/ug/significance-testing-for-periodic-component.html"
  },
  {
   "label": "Kenneth R. French — Data Library (daily factors and 49 industries used in the experiments)",
   "url": "https://mba.tuck.dartmouth.edu/pages/faculty/ken.french/data_library.html"
  },
  {
   "label": "Andersen, Bollerslev, Diebold & Wu (2004) — Realized Beta: Persistence and Predictability (working paper)",
   "url": "https://economics.sas.upenn.edu/sites/default/files/filevault/working-papers/04-018.pdf"
  },
  {
   "label": "Barndorff-Nielsen, Kinnebrock & Shephard (2008) — Measuring Downside Risk: Realised Semivariance",
   "url": "https://repec.econ.au.dk/repec/creates/rp/08/rp08_42.pdf"
  },
  {
   "label": "Patton & Sheppard (2009 draft) — Good Volatility, Bad Volatility",
   "url": "https://www.econ.upenn.edu/sites/default/files/filevault/event_papers/Econometrics040620090.pdf"
  },
  {
   "label": "Barndorff-Nielsen, Hansen, Lunde & Shephard (2008) — Multivariate Realised Kernels",
   "url": "https://repec.econ.au.dk/repec/creates/rp/08/rp08_63.pdf"
  }
 ],
 "lessons": [
  {
   "id": "mt-spec-1",
   "title": "Fourier for sampled data",
   "minutes": 75,
   "links": [
    {
     "label": "SS §4.1, §4.3 and tapering in §4.4",
     "url": "https://doi.org/10.1007/978-3-319-52452-8"
    },
    {
     "label": "Think DSP ch. 2, 3, 7, 8",
     "url": "https://greenteapress.com/wp/think-dsp/"
    }
   ],
   "focus": "<h3>Watch for</h3><ul><li>One geometric sum does the work: orthogonality of the waves, the formula for leakage and the response of a moving average are the same calculation.</li><li>The word <em>circular</em>. The product rule of the DFT is about a ring, and a time series is not one.</li><li>The difference between <em>sampling</em> a level and <em>summing</em> returns. Only the first one folds a weekday pattern into the mean.</li></ul><h3>Predict before you read</h3><ol><li>A signal has a cycle of exactly five days. You store it every Friday. What does the cycle look like in the weekly file?</li><li>A cosine has a period of 20 days and you have 250 days of it. What share of its energy lies in the largest periodogram ordinate?</li><li>You smooth a signal with an FFT and forget the padding. Which part of the backtest is contaminated, and by what?</li></ol><h3>Leave with</h3><p>The DFT is a rotation: nothing is lost, and the sum of squares splits by frequency. Its two traps are the ring (padding, trend, leakage) and the grid (aliasing, missing days).</p><h3>Equity-QR angle</h3><p>Every weekly or monthly snapshot of a daily quantity is a sampling step. Before you study the slow series, ask what fast content was folded into it, and whether an average before the snapshot would have removed it.</p>"
  },
  {
   "id": "mt-spec-2",
   "title": "The spectral density",
   "minutes": 75,
   "links": [
    {
     "label": "SS §4.2, Properties 4.1–4.4",
     "url": "https://doi.org/10.1007/978-3-319-52452-8"
    },
    {
     "label": "On this site: Newey-West",
     "url": "stochastic-notes/ch01.html#sec-prob-hac"
    },
    {
     "label": "On this site: variance ratios",
     "url": "stochastic-notes/ch02.html#sec-arma-vr"
    }
   ],
   "focus": "<h3>Watch for</h3><ul><li>Where summability of the autocovariances is used: continuity, the limit of the expected periodogram, the exchange of sums in the filter theorem.</li><li>Three tools that are one: Newey-West, the variance ratio and the block bootstrap all look at $f$ near zero through the same window.</li><li>The weight $4\\sin^2(\\pi\\omega)$. It says which part of a signal you pay for.</li></ul><h3>Predict before you read</h3><ol><li>What share of the variance of independent daily returns lies in cycles longer than a month (21 days)?</li><li>Raise the lag-one autocorrelation from $0$ to $0.1$. How much does that share change?</li><li>A signal is $90\\%$ slow component and $10\\%$ white noise by variance. Which part causes most of the trading?</li></ol><h3>Leave with</h3><p>The spectrum is the variance, sorted by speed. Filters multiply it by $|A|^2$, the long-run variance is its value at zero, and turnover is its fast end.</p><h3>Equity-QR angle</h3><p>For a 252-day industry momentum position, cycles shorter than 21 days carried under $1\\%$ of the variance and $91\\%$ of the squared daily trades in our sample. Look at that split for your own signals before you tune a turnover penalty.</p>"
  },
  {
   "id": "mt-spec-3",
   "title": "What a moving average does to a signal",
   "minutes": 75,
   "links": [
    {
     "label": "SS §4.7, Examples 4.22 and 4.23",
     "url": "https://doi.org/10.1007/978-3-319-52452-8"
    },
    {
     "label": "Think DSP §8.1–8.5",
     "url": "https://greenteapress.com/wp/think-dsp/"
    },
    {
     "label": "On this site: smoothed states look ahead",
     "url": "stochastic-notes/ch05.html#sec-hmm-lookahead"
    }
   ],
   "focus": "<h3>Watch for</h3><ul><li>Two delays, phase and group, and the one place where they agree with the mean lag: frequency zero.</li><li>The first inequality in the proof of the lag bound. It is the only step that needs non-negative weights, and \"zero-lag\" averages break exactly that.</li><li>The factor $1-z$ in the difference of two averages. On returns it makes a band-pass, on prices it disappears.</li></ul><h3>Predict before you read</h3><ol><li>An EWMA and a simple average have the same mean lag. Which one passes less noise?</li><li>You want to halve the noise variance of a smoother with nine days of lag. What lag do you get?</li><li>The position is a centred 21-day average of independent returns. What is the Sharpe ratio of the backtest?</li></ol><h3>Leave with</h3><p>For positive weights, noise passed is at least $\\frac89\\cdot\\frac1{2\\tau+1}$: the shape hardly matters, the lag does. Any filter without delay either extrapolates or knows the future.</p><h3>Equity-QR angle</h3><p>State each smoother in a pipeline by mean lag, noise passed and gain at the horizon you trade. Add the lags, and add the execution day.</p>"
  },
  {
   "id": "mt-spec-4",
   "title": "Estimating a spectrum",
   "minutes": 80,
   "links": [
    {
     "label": "SS §4.3 (Property 4.6) and §4.4",
     "url": "https://doi.org/10.1007/978-3-319-52452-8"
    },
    {
     "label": "MathWorks: Fisher's g-statistic",
     "url": "https://www.mathworks.com/help/signal/ug/significance-testing-for-periodic-component.html"
    },
    {
     "label": "On this site: long memory and the slope at zero",
     "url": "#/m/fml-fracdiff/learn/2"
    }
   ],
   "focus": "<h3>Watch for</h3><ul><li>Gaussian data and an orthonormal basis give independent ordinates in one line. Without normality this is only a limit statement, and without linearity not even that.</li><li>The law of the largest share: uniform on a simplex, then inclusion-exclusion.</li><li>What each null hypothesis keeps and destroys. Shuffling destroys volatility clustering, random signs keep it.</li><li>The clock. The same returns are indexed in two ways.</li></ul><h3>Predict before you read</h3><ol><li>Ten years instead of one: by how much does the relative error of a single periodogram ordinate shrink?</li><li>In one year of pure daily noise, how many times the average is the largest ordinate allowed to be before a $5\\%$ test rejects?</li><li>Mondays were bad for forty years. Will the periodogram of the trading-day series show a line at $\\frac15$?</li></ol><h3>Leave with</h3><p>One ordinate has $100\\%$ error for ever; $L$ averaged ordinates have $1/\\sqrt L$. A peak needs a hurdle that counts how many places you looked, and a null that keeps the volatility of the data.</p><h3>Equity-QR angle</h3><p>The weekday line of the US market is very strong in 1953–1992 and absent in 1993–2026, and it is invisible in both if holidays are dropped from the index.</p>"
  },
  {
   "id": "mt-spec-5",
   "title": "The best causal filter: local level, Kalman, EWMA",
   "minutes": 85,
   "links": [
    {
     "label": "Shumway & Stoffer, 4th ed., §6.2 (filter, smoother), §3.6 (Example 3.38), §4.9",
     "url": ""
    },
    {
     "label": "Durbin & Koopman, 2nd ed., ch. 2 (local level model)",
     "url": ""
    },
    {
     "label": "On this site: the Kalman recursion, its likelihood and a pair lab",
     "url": "stochastic-notes/ch07.html#sec-coint-kalman"
    },
    {
     "label": "Optional pen-and-paper practice: Gutmann, Pen and Paper Exercises in Machine Learning, Kalman filtering",
     "url": "https://arxiv.org/abs/2206.13446"
    }
   ],
   "focus": "<h3>Watch for</h3><ul><li>The update is a projection on one new direction, the innovation. Find the line where normality would enter. There is none.</li><li>“Kalman equals EWMA” is a statement about the steady state. Before it, and whenever the noise is uneven, the two differ.</li><li>What the data identify is a first-order moving average in the changes. “A true level plus noise” is one story behind it.</li><li>The smoother is the same EWMA run once more, backwards. That one pass is lookahead.</li></ul><h3>Predict before you read</h3><ol><li>A half-life of 15 days: how far must the true level move in a day, relative to the noise of one observation?</li><li>You estimate the mean return of a factor with a 63-day EWMA. For which yearly change in its true Sharpe ratio would that be the right memory: 0.4, 1 or 4?</li><li>The memory is wrong by a factor of two. By how much does the error of the level grow, and the error of the next-day forecast?</li><li>How many years of daily data tell a memory of 21 days from one of 63?</li></ol><h3>Leave with</h3><p>$K^2/(1-K)=q$. Every half-life is a claim about signal-to-noise, the optimum is flat, and the data say little about it.</p><h3>Equity-QR angle</h3><p>Betas, ICs and factor means are all noisy levels. Fix the memory from what you believe about how fast they move, test it only against gross errors, and use the Kalman form where noise is uneven: gaps, announcement days, thin names.</p>"
  },
  {
   "id": "mt-spec-6",
   "title": "Two series: coherence and phase",
   "minutes": 30,
   "links": [
    {
     "label": "SS §4.6 and §4.7 (cross-spectrum, coherence, phase)",
     "url": "https://doi.org/10.1007/978-3-319-52452-8"
    },
    {
     "label": "On this site: overlapping observations",
     "url": "stochastic-notes/ch01.html#sec-prob-overlap"
    }
   ],
   "focus": "<p>This short lesson uses Shumway &amp; Stoffer (SS), §4.6 and the last part of §4.7. All series are stationary with mean zero and summable covariances; $\\omega$ is in cycles per day and $w=2\\pi\\omega$.</p>\n<h3>The covariance, split by frequency</h3>\n<p>Take a market $x_t$ and a stock $y_t$. Their relation at all lags is in $\\gamma_{yx}(h)=\\operatorname{Cov}(y_{t+h},x_t)$. The <strong>cross-spectrum</strong> is its transform,</p>\n$$f_{yx}(\\omega)=\\sum_h\\gamma_{yx}(h)e^{-2\\pi i\\omega h},\\qquad\\operatorname{Cov}(y_t,x_t)=\\int_{-1/2}^{1/2}f_{yx}(\\omega)\\,d\\omega.$$\n<p>It is complex, because $\\gamma_{yx}(h)\\ne\\gamma_{yx}(-h)$ in general. Its size and its angle answer two different questions.</p>\n<ul>\n<li><strong>Squared coherence</strong> $\\rho^2(\\omega)=\\frac{|f_{yx}|^2}{f_xf_y}\\in[0,1]$: how much of $y$'s variance at frequency $\\omega$ is a linear function of $x$, at any lags. It is an $R^2$ by frequency. The upper limit is the Cauchy-Schwarz inequality for the transforms of the two series.</li>\n<li><strong>Phase</strong>: write $f_{yx}=|f_{yx}|e^{-i\\theta(\\omega)}$. Then $\\theta/w$ is the number of days by which $y$ trails $x$ at that frequency.</li>\n<li><strong>Beta by frequency</strong>: $f_{yx}/f_x$ is the response of the best linear filter from $x$ to $y$ (SS (4.108)). At $\\omega=0$ it is the long-horizon beta.</li>\n</ul>\n<h3>Two short proofs</h3>\n<div class=\"thm\"><p><strong>Result 1.</strong> If $y_t=\\sum_ka_kx_{t-k}$ with summable weights, then $\\rho^2(\\omega)=1$ wherever $f_x\\gt0$ and $A(\\omega)\\ne0$.</p></div>\n<p><em>Proof.</em> $\\gamma_{yx}(h)=\\sum_ka_k\\gamma_x(h-k)$, a convolution, so $f_{yx}=Af_x$. With $f_y=|A|^2f_x$ the ratio is $|A|^2f_x^2/(f_x\\cdot|A|^2f_x)=1$. $\\blacksquare$</p>\n<p>So coherence does not see smoothing or delay. A signal and its ten-day average have coherence one at every frequency although their correlation can be low. Conversely, a coherence below one means noise, nonlinearity or a second input. It never means \"wrong lag\".</p>\n<div class=\"thm\"><p><strong>Result 2.</strong> The coherence computed from raw transforms, $\\frac{|d_y\\overline{d_x}|^2}{|d_x|^2|d_y|^2}$, equals one at every Fourier frequency where both transforms are nonzero, for any two series.</p></div>\n<p><em>Proof.</em> The modulus of a product is the product of the moduli. $\\blacksquare$</p>\n<p>One ordinate is one observation, and a regression with one observation fits perfectly. Average cross-products and ordinates over $L$ neighbours <em>first</em>, then take the ratio. Even so the estimate is biased upwards. For two independent Gaussian white noises its mean is $\\frac1L$, and it exceeds $1-\\alpha^{1/(L-1)}$ with probability $\\alpha$: for $L=41$ the $5\\%$ threshold is $0.072$. (SS give the same test as an $F$ statistic, (4.104).) That threshold is for one frequency chosen in advance.</p>\n<h3>By hand: a one-day lag</h3>\n<div class=\"ex\"><p>Let $x$ be white noise with variance $1$ and $y_t=0.6\\,x_{t-1}+0.8\\,e_t$ with independent unit noise $e$. Then $\\operatorname{Cov}(y_t,x_t)=0$: the daily correlation is zero.</p>\n<ul>\n<li>$f_{yx}=0.6\\,e^{-iw}$, $f_x=1$, $f_y=0.36+0.64=1$.</li>\n<li>Coherence: $\\rho^2=0.36$ at every frequency. The relation is there, equally at all horizons.</li>\n<li>Phase: $\\theta=w$, so the delay is $\\theta/w=1$ day at every frequency. A straight line through the origin with slope $D$ is a pure lag of $D$ days.</li>\n</ul>\n<p><em>How well can this be read from data?</em> The standard large-sample error of the phase is $\\sqrt{\\frac{1-\\rho^2}{2L\\rho^2}}$ radians. With $L=41$ it is $0.147$, which is $0.12$ days at a five-day period but $0.49$ days at $21$ days. We simulated $400$ samples of ten years: standard deviations $0.118$ and $0.506$ days around means of $1.00$ and $1.01$. An error in the angle is divided by $w$, so <strong>delays are poorly measured at low frequencies</strong>, where most people look for macro lead-lag. The phase is also known only up to full turns: at a two-day period a lead of one day and a lag of one day are the same.</p></div>\n<h3>The trap: different closing times</h3>\n<p>Let one common factor move both markets, a Brownian motion with unit variance per day, with no lead at all. Market $x$ closes at time $t$ and market $y$ a fraction $\\delta$ of a day earlier. Then $x_t$ covers $(t-1,t]$ and $y_t$ covers $(t-1-\\delta,t-\\delta]$. Overlaps give $\\gamma_{yx}(0)=1-\\delta$ and $\\gamma_{yx}(1)=\\delta$, so</p>\n$$\\frac{f_{yx}(\\omega)}{f_x(\\omega)}=(1-\\delta)+\\delta e^{-iw},\\qquad\\rho^2(\\omega)=1-2\\delta(1-\\delta)(1-\\cos w).$$\n<p>With $\\delta=0.3$ the coherence is $1.00$ at a year, $0.98$ at $21$ days, $0.71$ at five days and $0.16$ at two days, and the phase says that $y$ trails $x$ by $0.30$ days at all slow frequencies. Nothing leads anything. $x_t$ does \"predict\" the recorded $y_{t+1}$ with correlation $0.3$, but that part of the move happened before $y$ could be traded again. The same picture appears between liquid and illiquid stocks of one market, because the last trade of the illiquid one is old. Falling coherence and correlation at short horizons under asynchronous trading is part of what is called the Epps effect.</p>\n<p>Before a phase is called a lead: align the clocks (same time stamps, or futures that trade at both closes), ask whether the implied delay is close to the difference of closing times, and test the trade at a price that existed after the information.</p>\n<h3>In code</h3>\n<pre><code class=\"language-python\">import numpy as np\n\ndef cross(y, x, L=41):                          # L odd: number of neighbouring ordinates averaged\n    n = len(x); fx, fy = (np.fft.rfft(v - v.mean())[1:] for v in (x, y)); k = np.ones(L)\n    s = lambda a: np.convolve(a, k, \"valid\") / (n * L)\n    fyx, f1, f2 = s(fy * fx.conj()), s(np.abs(fx) ** 2), s(np.abs(fy) ** 2)\n    w = 2 * np.pi * (np.arange(len(fyx)) + 1 + (L - 1) / 2) / n\n    return w, np.abs(fyx) ** 2 / (f1 * f2), -np.angle(fyx) / w      # coherence, days by which y trails x\n\nrng = np.random.default_rng(0); x = rng.normal(size=2521)\ny = 0.6 * x[:-1] + 0.8 * rng.normal(size=2520)                      # the example above\nw, coh, lag = cross(y, x[1:])\nprint(coh.mean(), np.median(lag), 1 - 0.05 ** (1 / 40))             # 0.398 0.989 0.072\n</code></pre>\n<p>Set <code>L=1</code> and the first number becomes exactly one. Both series must be on the same grid, with the same rule for missing days.</p>\n<h3>When to use it</h3>\n<p>For most equity work a regression on a few lags answers the question and has clearer standard errors. The cross-spectrum earns its place when the relation differs by horizon: a hedge that works monthly and not daily, a macro series whose slow part matters, a check whether two signals share their slow component only. The estimates use the whole sample on both sides of each date, so they describe; they are not a rule for trading.</p>\n<h3>Leave with</h3>\n<p>Coherence is $R^2$ by frequency and is blind to delay. Phase divided by $w$ is delay and is blind to strength. Unsmoothed coherence is one for any pair of series. A phase of a fraction of a day is usually a clock.</p>"
  },
  {
   "id": "mt-spec-7",
   "title": "Wavelets: which scale, and when",
   "minutes": 100,
   "links": [
    {
     "label": "Percival — On Estimation of the Wavelet Variance (free from the author)",
     "url": "https://faculty.washington.edu/dbp/PDFFILES/wavevar.pdf"
    },
    {
     "label": "Torrence & Compo (1998) — A Practical Guide to Wavelet Analysis",
     "url": "https://paos.colorado.edu/research/wavelets/bams_79_01_0061.pdf"
    },
    {
     "label": "Mallat (1989) — A Theory for Multiresolution Signal Decomposition",
     "url": "https://www.di.ens.fr/~mallat/papiers/MallatTheory89.pdf"
    },
    {
     "label": "Donoho — De-noising by Soft-Thresholding",
     "url": "https://web.stanford.edu/dept/statistics/cgi-bin/donoho/wp-content/uploads/2018/08/denoiserelease3.pdf"
    },
    {
     "label": "Optional book: Percival & Walden, Wavelet Methods for Time Series Analysis (paid)",
     "url": ""
    },
    {
     "label": "On this site: variance ratios",
     "url": "stochastic-notes/ch02.html#sec-arma-vr"
    }
   ],
   "focus": "<h3>Watch for</h3><ul><li>One identity does most of the work: $|G(\\omega)|^2+|H(\\omega)|^2=2$. It gives the energy split for any sample size and the variance by scale.</li><li>Haar wavelet variance is $V(L)-V(2L)$, a difference of variances of block means. Follow the parallelogram step.</li><li>The factor is one quarter, not one half. The Allan variance is the one with one half.</li><li>In every formula ask which days it uses. The thinned transform, the aligned details and the periodic continuation all reach into the future.</li></ul><h3>Predict before you read</h3><ol><li>A series and the same series backwards: how do their periodograms differ?</li><li>Remove the fast half of pure-noise daily returns with a full-sample Haar transform and trade the rest. What Sharpe ratio do you expect?</li><li>The causal Haar detail at level 5 is an indicator that every charting package has. Which one?</li><li>Which forecasts volatility better out of sample: eight Haar scales or two EWMAs?</li></ol><h3>Leave with</h3><p>A wavelet transform is a bank of band-pass filters, one per octave, with short windows for fast movements. It is very good for describing the past by scale and date. As a causal signal it is a set of moving-average crossovers.</p><h3>Equity-QR angle</h3><p>Use variance by scale to see at which horizon a factor trends or reverses, with intervals that survive volatility clustering. Treat “denoised returns” in a backtest as lookahead until the replace-the-future test has passed.</p>"
  },
  {
   "id": "mt-spec-8",
   "title": "Intraday bars: beta, covariance, and up and down variance",
   "minutes": 40,
   "links": [
    {
     "label": "Andersen, Bollerslev, Diebold & Wu (2004) — Realized Beta: Persistence and Predictability (working paper)",
     "url": "https://economics.sas.upenn.edu/sites/default/files/filevault/working-papers/04-018.pdf"
    },
    {
     "label": "Barndorff-Nielsen, Kinnebrock & Shephard (2008) — Measuring Downside Risk: Realised Semivariance",
     "url": "https://repec.econ.au.dk/repec/creates/rp/08/rp08_42.pdf"
    },
    {
     "label": "Patton & Sheppard (2009 draft) — Good Volatility, Bad Volatility",
     "url": "https://www.econ.upenn.edu/sites/default/files/filevault/event_papers/Econometrics040620090.pdf"
    },
    {
     "label": "Barndorff-Nielsen, Hansen, Lunde & Shephard (2008) — Multivariate Realised Kernels",
     "url": "https://repec.econ.au.dk/repec/creates/rp/08/rp08_63.pdf"
    },
    {
     "label": "On this site: noise, realised variance, jumps (intraday book, ch. 6)",
     "url": "intraday-book/ch06.html#sec-ir-measures"
    },
    {
     "label": "On this site: the Epps effect and Hayashi–Yoshida (intraday book, 8.4)",
     "url": "intraday-book/ch08.html#sec-mr-async"
    }
   ],
   "focus": "<p>Intraday prices give many more observations a day. For one variance the tools exist already: noise, signature plots, two-scale and kernel estimators, and jump tests are in <a href=\"intraday-book/ch06.html#sec-ir-noise\">the intraday book, chapter 6</a>. This short lesson adds what a daily equity book also needs: a beta, a covariance matrix, and the split of variance into up and down moves. In each case: what do the extra observations buy?</p>\n<h3>Realised beta</h3>\n<p>Let $m_i$ and $s_i$ be the returns of the index and of a stock over the $n$ bars of a day. The realised beta is the slope of a regression through the origin:</p>\n$$\\hat\\beta=\\frac{\\sum_is_im_i}{\\sum_im_i^2}.$$\n<div class=\"thm\"><p><strong>Precision.</strong> Let $s_i=\\beta m_i+e_i$, where the $e_i$ have mean zero and variance $\\sigma_e^2/n$ and are uncorrelated given the index returns ($\\sigma_e^2$ is the stock's own variance of the day). Then, given the index returns, $\\hat\\beta$ is unbiased with variance $\\dfrac{\\sigma_e^2/n}{\\sum_im_i^2}\\approx\\dfrac{\\sigma_e^2}{n\\,\\sigma_m^2}$, with $\\sigma_m^2$ the index variance of the day.</p></div>\n<p><em>Proof.</em> $\\hat\\beta-\\beta=\\sum_im_ie_i/\\sum_im_i^2$. Given the $m_i$, the variance of the numerator is $\\frac{\\sigma_e^2}n\\sum_im_i^2$. Divide by $(\\sum_im_i^2)^2$. $\\blacksquare$</p>\n<p><strong>By hand.</strong> Take $\\sigma_e/\\sigma_m=1.5$ and $78$ five-minute bars. One day gives a standard error of $1.5/\\sqrt{78}=0.17$, and a month of $21$ days $1.5/\\sqrt{1638}=0.037$. A year of daily returns gives $1.5/\\sqrt{252}=0.094$. So one month of bars is more precise than a year of closes, and it is a beta of this month, not of last spring. All this assumes clean prices, observed at the same moment.</p>\n<h3>Old prices pull beta to zero</h3>\n<p>A stock that trades every few minutes has no price at the end of the bar, only the last trade. <a href=\"intraday-book/ch08.html#sec-mr-epps\">Section 8.4 of the intraday book</a> gives an approximation for two such assets. If one side is the index future, which trades all the time, the answer is exact.</p>\n<div class=\"thm\"><p><strong>Theorem (beta with old prices).</strong> The index is a Brownian motion, observed at every moment. The stock is $\\beta$ times the index plus a Brownian motion independent of it. It trades at the times of a Poisson process with rate $\\lambda$, independent of all prices, and its recorded price is that of the last trade. Bars have length $\\Delta$; put $x=\\lambda\\Delta$, the expected number of trades in a bar. Ignore the start of the day. Then, as the number of bars grows, the slope of the recorded stock return on the index return $k$ bars earlier tends to $\\beta\\varphi_k$ with</p>\n$$\\varphi_0=1-\\frac{1-e^{-x}}x,\\qquad\\varphi_k=\\frac{(1-e^{-x})^2}x\\,e^{-(k-1)x}\\quad(k\\ge1),\\qquad\\sum_{k=0}^K\\varphi_k=1-\\frac{1-e^{-x}}x\\,e^{-Kx}.$$</div>\n<p><em>Proof.</em> Index bars are uncorrelated with equal variance, so each slope is a covariance divided by that variance. The recorded return of a bar is the true return between two last trades. Trade times are independent of prices, so its covariance with an index bar is $\\beta$ times the index variance per minute times the expected time the two intervals share. Let $A$ be the age of the last trade at a fixed time; $\\Pr(A\\gt u)=e^{-\\lambda u}$.</p>\n<p><em>Same bar.</em> The shared time is $(\\Delta-A)^+$ with $A$ the age at the end of the bar. Its mean is $\\int_0^\\Delta\\Pr(A\\le u)\\,du=\\Delta-\\frac{1-e^{-x}}\\lambda$.</p>\n<p><em>$k$ bars earlier.</em> Let $A'$ be the age at the start of the bar. If there is a trade in the bar, which has probability $1-e^{-x}$ and is independent of $A'$, the recorded return reaches back by $A'$. The part of that reach inside the $k$-th earlier bar has mean $\\int_{(k-1)\\Delta}^{k\\Delta}\\Pr(A'\\gt u)\\,du=e^{-(k-1)x}\\frac{1-e^{-x}}\\lambda$. If there is no trade, the recorded return is zero. Divide by $\\Delta$. The sum over $k$ is geometric. $\\blacksquare$</p>\n<p>So nothing is lost, only late: the slopes on current and past index returns add up to $\\beta$. Adding slopes on lagged index returns is the idea of the correction for daily betas that goes under Dimson's name (the name is common usage; his paper was not consulted), and here you see how many lags it needs. The table is a simulation of $2{,}000$ days with $\\beta=1.2$; the theorem agrees within $0.03$. Its grid of $0.1$ minutes makes prices slightly fresher than in the theorem.</p>\n<table><thead><tr><th>Mean time between trades</th><th>5-minute bars</th><th>15-minute bars</th><th>30-minute bars</th><th>5-minute bars, one lag added</th></tr></thead><tbody><tr><td>30 seconds</td><td>1.11</td><td>1.17</td><td>1.18</td><td>1.20</td></tr><tr><td>2 minutes</td><td>0.78</td><td>1.04</td><td>1.12</td><td>1.16</td></tr><tr><td>5 minutes</td><td>0.46</td><td>0.84</td><td>1.01</td><td>0.93</td></tr><tr><td>15 minutes</td><td>0.19</td><td>0.43</td><td>0.67</td><td>0.46</td></tr></tbody></table>\n<p>A hedge ratio of $0.46$ for a stock with beta $1.2$ leaves more than half of the market risk in the book. Longer bars cost precision, and so do lags, because each slope has its own error. Three checks before you trust a realised beta: the number of trades per bar, the slope on the first lag, and the change of $\\hat\\beta$ from 5- to 30-minute bars. The theorem does not cover trades that cluster when prices move, or a stock that truly reacts late. For the second the sum of the slopes is still the hedge ratio for a longer holding time.</p>\n<h3>The night is missing</h3>\n<p>Bars from open to close say nothing about the night. A position held overnight needs the close-to-open return in both the variance and the covariance. That is one observation per day with a large share of the risk, so the gain in precision above does not apply to it. Report the two parts separately before you add them.</p>\n<h3>Many assets</h3>\n<p>Stack the bar returns of $p$ stocks in an $n\\times p$ matrix $R$. The realised covariance matrix is $R^TR$.</p>\n<ul><li>It is positive semidefinite, since $w^TR^TRw=\\|Rw\\|^2$, and its rank is at most $n$. With one day of five-minute bars and $100$ stocks it is singular: some portfolio has a measured risk of exactly zero.</li>\n<li>More bars help as more days would. If the true matrix is the identity and the returns are independent, the sample eigenvalues spread over about $(1\\pm\\sqrt{p/n})^2$. For $p=100$ that is from $0.57$ to $1.56$ for a month of bars ($n=1638$), against $0.14$ to $2.66$ for a year of days. The spread remains, so <a href=\"#/m/hds-rmt/learn/1\">cleaning the matrix</a> is still needed.</li>\n<li>The <a href=\"intraday-book/ch08.html#sec-mr-hy\">Hayashi–Yoshida estimator</a> removes the bias of old prices for each pair, but the matrix of all pairs need not be positive semidefinite. In our simulation of ten assets with correlation $0.8$, each trading every two minutes on average, it had a negative eigenvalue on $51$ of $60$ days. An optimiser will find that direction. The multivariate realised kernel of Barndorff-Nielsen, Hansen, Lunde and Shephard is built to be positive semidefinite and to allow for noise and different trading times.</li></ul>\n<h3>Up and down variance</h3>\n<p>Split the realised variance by the sign of the bar: $RS^+=\\sum r_i^2\\mathbf 1\\{r_i\\gt0\\}$ and $RS^-=\\sum r_i^2\\mathbf 1\\{r_i\\lt0\\}$, so $RV=RS^++RS^-$. As the bars shrink, each part tends to half of the integrated variance plus the squared jumps of its own sign (Barndorff-Nielsen, Kinnebrock and Shephard, Corollary 1, for finitely many jumps; stated here without proof). So $RS^+-RS^-$ isolates signed jumps. Patton and Sheppard report for a US index fund and about a hundred large US stocks that variance from negative jumps is followed by higher volatility, and from positive jumps by lower volatility. In their draft the positive side is the weaker one and is not significant in every specification.</p>\n<p>With $78$ bars, how much of the difference is noise? Let $D=\\frac{RS^+-RS^-}{RV}$.</p>\n<div class=\"thm\"><p><strong>Fact.</strong> If the $n$ bar returns are independent $N(0,\\sigma^2/n)$, so that there are no jumps at all, then $\\mathbb E D=0$ and $\\operatorname{Var}D=\\frac3{n+2}$. As $n$ grows, the correlation of $D$ with the return of the day tends to $\\sqrt{\\frac8{3\\pi}}=0.92$.</p></div>\n<p><em>Proof.</em> Write $r_i=\\epsilon_i|r_i|$. The signs $\\epsilon_i$ are independent of the sizes and of each other, so $\\mathbb ED=0$ and $\\mathbb ED^2=\\mathbb E\\sum_ir_i^4/(\\sum_jr_j^2)^2$. The shares $r_i^2/\\sum_jr_j^2$ have a Dirichlet law with all parameters $\\frac12$, whose second moment is $\\frac3{n(n+2)}$; add $n$ of them. For the correlation, $RV$ tends to $\\sigma^2$, so $D$ behaves like $\\sum_i\\epsilon_ir_i^2/\\sigma^2$. With $r_i=\\sigma z_i/\\sqrt n$, the correlation of $\\epsilon z^2$ and $z$ is $\\frac{\\mathbb E|z|^3}{\\sqrt{\\mathbb Ez^4}}=\\frac{2\\sqrt{2/\\pi}}{\\sqrt3}$. $\\blacksquare$</p>\n<p><strong>By hand.</strong> For $n=78$ the standard deviation of $D$ is $\\sqrt{3/80}=0.19$. A day with $D=-0.2$ is ordinary; in simulation $31\\%$ of days without jumps have $|D|\\gt0.2$. Volatility that is higher at the open and close widens this further. A real jump of $-1\\%$ on a day with $1\\%$ diffusive volatility gives, in the mean, $RS^-=1.5$ and $RS^+=0.5$ in $\\%^2$, so $D$ is about $-0.5$, with a standard deviation of $0.12$.</p>\n<p>The second half matters more in practice. Without jumps, $D$ is nearly the return of the day in other units. That falling days are followed by higher volatility is the old leverage effect and needs no bars. So a claim for semivariance has to be tested next to the daily return, not alone.</p>\n<h3>In code</h3>\n<p>The plain and the corrected beta, in simulation (one second to run):</p>\n<pre><code class=\"language-python\">import numpy as np\nrng = np.random.default_rng(0)\nbeta, days, step = 1.2, 2000, 0.1                   # minutes; index vol 1% a day, own noise 1.5% a day\nn = int(390 / step); m = rng.normal(0, 1/np.sqrt(n), (days, n)); s = beta*m + rng.normal(0, 1.5/np.sqrt(n), (days, n))\nM, S = np.cumsum(m, 1), np.cumsum(s, 1)\ndef last_trade(P, gap):                            # price at the last trade at or before each instant\n    hit = rng.random(P.shape) &lt; step/gap\n    idx = np.maximum.accumulate(np.where(hit, np.arange(n), 0), 1)\n    return np.take_along_axis(P, idx, 1)\nfor gap in (0.5, 2, 5, 15):\n    Q = last_trade(S, gap)\n    for D in (5, 15, 30):\n        k = int(D/step); rm = np.diff(M[:, k-1::k], axis=1); rq = np.diff(Q[:, k-1::k], axis=1)\n        v = (rm**2).mean(); b0 = (rq[:, 1:]*rm[:, 1:]).mean()/v; b1 = (rq[:, 1:]*rm[:, :-1]).mean()/v\n        x = D/gap; f0 = 1-(1-np.exp(-x))/x; f1 = 1-np.exp(-x)*(1-np.exp(-x))/x\n        print(gap, D, \"plain %.2f (theory %.2f)  plus one lag %.2f (theory %.2f)\" % (b0, beta*f0, b0+b1, beta*f1))\n# 2 5 plain 0.78 (theory 0.76)  plus one lag 1.16 (theory 1.16)\n# 5 5 plain 0.46 (theory 0.44)  plus one lag 0.93 (theory 0.92)</code></pre>\n<h3>What it means in practice</h3>\n<ul><li>You trade daily and hold for weeks: five-minute $RV$, and a realised beta over a month for liquid names, are the parts worth having. Compare them with a daily estimate on out-of-sample hedged variance before you switch.</li>\n<li>Thin names: use long bars or add lags, or stay with daily returns and lags. A low realised beta there is first of all a sign of few trades.</li>\n<li>Variance forecasts from these measures (HAR) are in <a href=\"intraday-book/ch14.html#sec-risk-har\">the intraday book, section 14.1.2</a>. Andersen, Bollerslev, Diebold and Wu find that quarterly realised betas of large US stocks are less persistent than the variances and covariances they are made of. Their long sample builds each quarter from daily returns, not from bars.</li></ul>\n<h3>Summary</h3>\n<ul><li>Realised beta: standard error about $\\frac{\\sigma_e}{\\sigma_m\\sqrt n}$. A month of clean bars beats a year of closes.</li>\n<li>Old prices: the same-bar slope is $\\beta\\big(1-\\frac{1-e^{-x}}x\\big)$ with $x$ trades per bar. The rest sits in the lags and the sum is $\\beta$.</li>\n<li>Realised covariance is positive semidefinite with rank at most $n$. A matrix of pairwise Hayashi–Yoshida estimates may not be.</li>\n<li>Without jumps the signed share $D$ has standard deviation $\\sqrt{3/(n+2)}$ and correlation about $0.92$ with the return of the day.</li></ul>"
  }
 ],
 "cheatsheet": [
  {
   "term": "Discrete Fourier transform",
   "formula": "d(\\omega_j)=\\frac1{\\sqrt n}\\sum_{t=0}^{n-1}x_te^{-2\\pi i\\omega_jt},\\quad I_j=|d(\\omega_j)|^2,\\quad\\sum_t(x_t-\\bar x)^2=2\\sum_{0\\lt j\\lt n/2}I_j+I(\\tfrac12)",
   "note": "Unitary, so energy splits exactly. The last term exists for even n only. Frequency in cycles per observation."
  },
  {
   "term": "Aliasing",
   "formula": "y_s=x_{ms}:\\qquad f_y(\\nu)=\\frac1m\\sum_{k=0}^{m-1}f_x\\Big(\\frac{\\nu+k}m\\Big)",
   "note": "All variance survives the sampling. A five-day cycle becomes a constant in weekly snapshots. Average first, then sample."
  },
  {
   "term": "Leakage of a pure wave",
   "formula": "I(\\omega_j)=\\frac{\\sin^2(\\pi n\\delta)}{n\\sin^2(\\pi\\delta)},\\qquad\\delta=\\omega_0-\\omega_j",
   "note": "Worst case 40.5% of the energy in each of two ordinates, tails like 1/distance². A Hann taper gives 1/distance⁶."
  },
  {
   "term": "Spectral density",
   "formula": "f(\\omega)=\\sum_h\\gamma(h)e^{-2\\pi i\\omega h}\\ge0,\\qquad\\gamma(h)=\\int_{-1/2}^{1/2}f(\\omega)e^{2\\pi i\\omega h}d\\omega",
   "note": "Needs summable autocovariances. White noise is flat at σ². The long-run variance is f(0)."
  },
  {
   "term": "Filter rule",
   "formula": "f_y(\\omega)=|A(\\omega)|^2f_x(\\omega),\\qquad A(\\omega)=\\sum_ka_ke^{-2\\pi i\\omega k}",
   "note": "Needs summable weights. Delay is in the angle of A and is invisible in the spectrum."
  },
  {
   "term": "AR(1): spectrum and slow share",
   "formula": "f=\\frac{\\sigma^2}{1-2\\phi\\cos2\\pi\\omega+\\phi^2},\\qquad S(P)=\\frac2\\pi\\arctan\\Big(\\frac{1+\\phi}{1-\\phi}\\tan\\frac\\pi P\\Big)",
   "note": "S(P) is the share of variance in cycles longer than P days. White noise: 9.5% beyond 21 days."
  },
  {
   "term": "Variance ratio as a window",
   "formula": "\\mathrm{VR}(q)=\\frac1{\\gamma(0)}\\int F_q f\\,d\\omega,\\qquad F_q(\\omega)=\\frac{\\sin^2(\\pi q\\omega)}{q\\sin^2(\\pi\\omega)}",
   "note": "Fejér kernel, width about 1/q. γ(0)·VR(q) is Newey-West with q−1 lags."
  },
  {
   "term": "Cost of speed",
   "formula": "\\operatorname{Var}(x_t-x_{t-1})=\\int4\\sin^2(\\pi\\omega)f(\\omega)\\,d\\omega",
   "note": "Slow cycles are nearly free to trade. A small white-noise part can be most of the turnover."
  },
  {
   "term": "EWMA in numbers",
   "formula": "|A|=\\frac a{\\sqrt{1-2b\\cos w+b^2}},\\quad\\tau=\\frac{1-a}a,\\quad\\sum_ka_k^2=\\frac a{2-a}=\\frac1{2\\tau+1}",
   "note": "w = 2πω, b = 1−a. An SMA of N = 2τ+1 days has the same lag and passes the same noise."
  },
  {
   "term": "Lag bound",
   "formula": "a_k\\ge0,\\ \\sum a_k=1,\\ \\sum ka_k=\\tau\\ \\Rightarrow\\ \\sum a_k^2\\gt\\frac89\\cdot\\frac1{2\\tau+1}",
   "note": "Attained (when 3τ is an integer) by linearly declining weights over 3τ+1 days. Fails for signed weights such as DEMA."
  },
  {
   "term": "Centred average on noise",
   "formula": "\\text{annual Sharpe}=\\sqrt{252/(N+1)}",
   "note": "Independent Gaussian returns, position = centred average of N days, traded on the next day. Pure lookahead."
  },
  {
   "term": "Smoothed ordinate",
   "formula": "\\frac{2L\\hat f}{f}\\approx\\chi^2_{2L},\\qquad\\frac{\\text{s.e.}}f\\approx\\frac1{\\sqrt L},\\qquad\\text{bias}\\approx\\frac{f''B^2}{24},\\ B=\\frac Ln",
   "note": "L = 25 gives the 95% factors 0.70 and 1.55. Volatility clustering makes the true spread of wide bands larger."
  },
  {
   "term": "Fisher's g",
   "formula": "\\Pr(g\\gt x)=\\sum_{k\\ge1}(-1)^{k-1}\\binom mk(1-kx)_+^{m-1}\\le m(1-x)^{m-1}",
   "note": "Largest share of m ordinates, white Gaussian null. 5% hurdle: about log m + 3 times the average ordinate."
  },
  {
   "term": "Coherence and phase",
   "formula": "\\rho^2=\\frac{|f_{yx}|^2}{f_xf_y},\\quad f_{yx}=|f_{yx}|e^{-i\\theta},\\quad\\text{delay}=\\frac{\\theta}{2\\pi\\omega}",
   "note": "Raw coherence is identically 1. With L ordinates the 5% null threshold is 1−0.05^(1/(L−1))."
  },
  {
   "term": "Local level, steady state",
   "formula": "\\frac{K^2}{1-K}=q=\\frac{\\operatorname{Var}\\eta}{\\operatorname{Var}\\varepsilon},\\qquad K=\\frac{\\sqrt{q^2+4q}-q}2,\\qquad\\frac1K=\\frac12+\\sqrt{\\frac14+\\frac1q}",
   "note": "Filter = EWMA with weight K on today. Memory m days means q = 1/m². Error variance K·Var ε."
  },
  {
   "term": "Reduced form of the local level",
   "formula": "\\Delta y_t=e_t-(1-K)e_{t-1},\\qquad\\operatorname{Var}e=\\frac{\\operatorname{Var}\\varepsilon}{1-K},\\qquad\\rho(1)=-\\frac1{2+q}",
   "note": "The EWMA is the best linear forecast exactly when this holds. Level and noise shocks need not be uncorrelated."
  },
  {
   "term": "Smoother = EWMA forwards, then backwards",
   "formula": "\\hat\\mu_t=\\frac K{2-K}\\sum_k(1-K)^{|k|}y_{t-k},\\qquad A(\\omega)=\\frac q{q+4\\sin^2(\\pi\\omega)}",
   "note": "Uses the future: never in a backtest. Error variance K/(2−K)·Var ε."
  },
  {
   "term": "Haar wavelet variance",
   "formula": "\\nu_j^2=\\tfrac14\\,\\mathbb E(\\bar x_t(L)-\\bar x_{t-L}(L))^2=V(L)-V(2L),\\qquad\\frac{\\nu_j^2}{\\gamma(0)}=\\frac{VR(L)}L-\\frac{VR(2L)}{2L},\\quad L=2^{j-1}",
   "note": "V(L) = variance of a mean of L observations. White noise: γ(0)/2^j. Long memory: slope 2d−1 in log₂."
  },
  {
   "term": "Energy by scale",
   "formula": "|G(\\omega)|^2+|H(\\omega)|^2=2\\ \\Rightarrow\\ \\sum_tx_t^2=\\sum_{j\\le J}\\sum_t\\tilde W_{j,t}^2+\\sum_t\\tilde V_{J,t}^2",
   "note": "Undecimated transform, any n. Level j covers periods of about 2^j to 2^(j+1), with leakage."
  },
  {
   "term": "Realised beta with old prices",
   "formula": "\\varphi_0=1-\\frac{1-e^{-x}}x,\\quad\\sum_{k\\le K}\\varphi_k=1-\\frac{1-e^{-x}}xe^{-Kx},\\quad x=\\lambda\\Delta",
   "note": "Share of beta found in the same bar, and with K lags of the index. Poisson trades independent of prices, index always observed."
  },
  {
   "term": "Signed share of variance",
   "formula": "D=\\frac{RS^+-RS^-}{RV},\\quad\\operatorname{Var}D=\\frac3{n+2},\\quad\\operatorname{corr}(D,r_{\\rm day})\\to\\sqrt{\\tfrac8{3\\pi}}=0.92",
   "note": "For equal-variance normal bars without jumps. Test semivariance next to the daily return."
  }
 ],
 "flashcards": [
  {
   "q": "Why does a whole-sample Fourier filter look ahead?",
   "a": "Every $d(\\omega_j)$ uses all $n$ observations. Zeroing high frequencies and inverting is a circular filter with weights on both sides, so the value at $t$ contains later days (and, around the ring, the other end of the sample)."
  },
  {
   "q": "Which steps make the ordinates of Gaussian white noise independent and exponential?",
   "a": "The scaled cosines and sines are orthonormal, so the $2m$ coordinates are independent $N(0,\\sigma^2)$. Each $I_j$ is half the sum of two squares: $\\sigma^2$ times an exponential variable."
  },
  {
   "q": "A weekly file stores the Friday value of a daily score with a weekday pattern. What happens to the pattern?",
   "a": "It becomes a constant, the Friday value $c_4$, and hides in the mean. A weekly <em>average</em> removes it, since the pattern sums to zero over five days."
  },
  {
   "q": "Why is the spectrum non-negative?",
   "a": "The expected squared modulus of the transform of $n$ observations is $\\sum(1-|h|/n)\\gamma(h)e^{-2\\pi i\\omega h}\\ge0$, and it converges to $f(\\omega)$ by dominated convergence."
  },
  {
   "q": "What is the difference between a jump of the spectral distribution and a peak of the density?",
   "a": "A jump is an exact cycle with fixed length and phase and can be extrapolated for ever. A peak is a cycle that wanders; it is predictable only for about as long as its autocorrelation lasts."
  },
  {
   "q": "A rolling 21-day sum of returns shows waves of several months. What is the first explanation?",
   "a": "The filter. For independent returns $90\\%$ of the variance of the sum lies in periods longer than $21$ days and $59\\%$ beyond $63$ days."
  },
  {
   "q": "Is it true that a smoother with more lag passes less noise?",
   "a": "Not for arbitrary filters: half the weight today and half on day $100$ has lag $50$ and passes half the noise. For the best positive filter of each lag it is true, and the minimum is close to $\\frac89\\cdot\\frac1{2\\tau+1}$."
  },
  {
   "q": "What does a zero-lag average (DEMA) pay for its zero lag?",
   "a": "More noise ($0.126$ against $0.053$ for $a=0.1$), a gain above one for long cycles, and a phase delay at $63$ days that is larger than that of a plain EWMA with the same noise."
  },
  {
   "q": "A moving-average crossover on log prices: which filter is it on returns?",
   "a": "A weighted average with positive, hump-shaped weights $b_2^{k+1}-b_1^{k+1}$ and mean lag $\\tau_1+\\tau_2$. It is low-pass on returns, a momentum signal, not a cycle detector."
  },
  {
   "q": "Why does more data not improve a periodogram ordinate?",
   "a": "It adds new ordinates and leaves the law of each one unchanged: exponential, with standard deviation equal to its mean. Only averaging over neighbours reduces the error."
  },
  {
   "q": "Why is a permutation test of a band average wrong for daily returns?",
   "a": "Shuffling destroys volatility clustering, which enlarges the variance of short-lag autocovariances. In a GARCH simulation a nominal $5\\%$ test rejected in $12$–$17\\%$ of cases; random signs gave about $5\\%$."
  },
  {
   "q": "Why can a strong weekday effect be invisible in the periodogram?",
   "a": "If holidays are dropped, the pattern slips by one position at each of them. The wave at $\\frac15$ loses its phase and its energy spreads. Put the data on a full weekday calendar."
  },
  {
   "q": "Coherence between a signal and its own 10-day average?",
   "a": "One at every frequency where the gain is not zero: $f_{yx}=Af_x$ and $f_y=|A|^2f_x$. Coherence does not see delay or smoothing."
  },
  {
   "q": "A phase says that market $y$ trails market $x$ by $0.3$ days at all slow frequencies. First check?",
   "a": "The closing times. If $y$ closes a fraction $\\delta$ of a day before $x$, the same news gives a phase delay of about $\\delta$ with no lead at all."
  },
  {
   "q": "Where does the Kalman update need Gaussian noise?",
   "a": "Nowhere, if you ask for the best <em>linear</em> estimate: it is a projection on the past plus the innovation. Normality makes it the best of all estimates."
  },
  {
   "q": "What does an EWMA with a memory of $m$ days claim about a strategy's mean return?",
   "a": "That the true mean moves by $\\sigma/m$ per day. The true Sharpe ratio then moves by about $252/m$ in a year (one standard deviation): 4 for $m=63$, 1 for $m=252$."
  },
  {
   "q": "The EWMA memory is off by a factor $c$. Error variance of the level?",
   "a": "About $\\frac12(c+\\frac1c)$ times the minimum: 25% more for a factor of two. The one-step forecast loses about 1%."
  },
  {
   "q": "How precisely do $n$ observations determine a memory of $m$?",
   "a": "Relative standard error about $\\sqrt{2m/n}$: 41% for $m=21$ after 250 days, 13% after 2,500. With 250 days about one path in ten even says the level is constant."
  },
  {
   "q": "Prove $\\nu_j^2=V(L)-V(2L)$ for Haar.",
   "a": "With adjacent block means $A,B$: $\\mathbb E(A-B)^2+\\mathbb E(A+B)^2=4V(L)$ and $\\mathbb E(A+B)^2=4V(2L)$ (centred). The coefficient is $\\frac12(A-B)$, so divide by four."
  },
  {
   "q": "Drop the fast levels of a full-sample Haar transform of white-noise returns and trade the rest. Best Sharpe ratio, and why not zero?",
   "a": "5.4 a year for blocks of 4 days. The block mean on day $t$ contains the return of day $t+1$ on $N-1$ of $N$ days."
  },
  {
   "q": "What is the causal Haar detail of level $j$ in market language?",
   "a": "The mean of the last $L=2^{j-1}$ days minus the mean of the last $2L$ days: a moving-average crossover."
  },
  {
   "q": "A thin stock has a realised beta of 0.46 on five-minute bars. What do you check first?",
   "a": "Trades per bar. With $x$ trades per bar the slope tends to $\\beta\\big(1-\\frac{1-e^{-x}}x\\big)$; at $x=1$ that is $0.37\\beta$. Add lagged index returns or use longer bars and see whether the sum rises."
  },
  {
   "q": "Why may negative semivariance add little to the daily return as a predictor?",
   "a": "Without jumps, $(RS^+-RS^-)/RV$ has a correlation of about $0.92$ with the return of the day. Only jumps, or unusual paths, separate them."
  }
 ],
 "projects": [
  {
   "id": "mt-spec-p1",
   "title": "Where does turnover come from? A filter bench for industry momentum",
   "level": "core",
   "hours": "5–7",
   "goal": "Split the variance and the trading of four momentum positions by speed, predict from the spectrum what a smoother will save, and check the prediction against the smoothed positions. You should finish able to say which signals need smoothing, how much delay it costs, and where the linear theory stops (turnover is an absolute value, not a square).",
   "data": "Kenneth French Data Library, 49 industry portfolios, daily, value-weighted returns (free). Use June 1999 to December 2024. The acceptance numbers come from the file downloaded on 31 December 2026; later vintages can differ slightly.",
   "steps": [
    "Build the positions: trailing sum of log returns over 5, 21, 63 and 252 days, demeaned across industries each day, scaled to gross exposure one, from July 2000 (6,163 days). State which day's information each position uses.",
    "Write down your guess for each lookback: the share of the squared daily change that sits in cycles shorter than 21 days.",
    "Compute the periodogram of each of the 49 positions, average over industries, and compute the share of variance and of squared change (weight 4 sin²(πω)) in cycles shorter than 21 days.",
    "Predict the ratio of root mean squared daily change after an EWMA with weight 0.1 and 0.3 on today, using only the spectrum of the raw position and the gain of the filter. Then smooth the positions and measure.",
    "Compare with the ratio of the usual turnover (sum of absolute changes). Explain the gap between the two ratios.",
    "Repeat with a simple average of the same mean lag and with DEMA. Report noise passed, gain at 21 and 63 days and phase delay for each.",
    "Write a decision table: for each lookback, the smoother you would use if the signal's forecasting power decays with a half-life of 5, 20 or 60 days. State the assumption behind each cell."
   ],
   "deliverables": [
    "Code with a test that twice the sum of the ordinates equals the variance (Parseval).",
    "A table of predicted and measured savings.",
    "One figure: cumulative share of variance and of squared trades by period, for two lookbacks.",
    "The decision table with half a page of reasoning."
   ],
   "acceptance": [
    "Raw daily turnover (sum of absolute changes, gross exposure one): 0.626, 0.304, 0.174, 0.083 for lookbacks 5, 21, 63, 252.",
    "Share of the squared daily change in cycles shorter than 21 days: 0.971, 0.913, 0.912, 0.909. Share of the variance: 0.567, 0.109, 0.038, 0.009.",
    "EWMA with weight 0.1: predicted and measured ratio of root mean squared change agree to about three decimals and are 0.143, 0.207, 0.220, 0.225. Ratios of absolute turnover: 0.149, 0.218, 0.229, 0.231.",
    "The write-up states that the spectrum is estimated on the whole sample (retrospective) while the smoothers are causal."
   ],
   "extensions": [
    "Add a no-trade band. It is not linear: show with a simulated signal that its effect cannot be written as a gain.",
    "Estimate the spectrum on the first half and predict the savings on the second half."
   ]
  },
  {
   "id": "mt-spec-p2",
   "title": "The weekday line in two clocks",
   "level": "stretch",
   "hours": "6–9",
   "goal": "Reproduce the disappearance of a strong calendar line when holidays are dropped, then use the correct clock to ask which factors and industries had such a line and when it ended. You should finish with a testing routine that counts how many places were searched and that keeps the volatility of the data.",
   "data": "Kenneth French Data Library: daily factors (market, SMB, HML), momentum and 49 industries. Market return is Mkt-RF plus RF, 1953 to October 2026, file downloaded on 31 December 2026.",
   "steps": [
    "Create the full Monday-to-Friday calendar for 1953–1992 and 1993–2026, fill holidays with zero, and cut each sample to a multiple of five days.",
    "Compute the ordinates at 1/5 and 2/5 and Fisher's g in both clocks for the market return.",
    "Simulate the mechanism: a pure weekday pattern plus noise, holidays removed at the real dates and at evenly spaced dates. Where does the line go in each case?",
    "Repeat on the calendar grid for SMB, HML, momentum and the 49 industries. Before looking, fix the statistic and the correction for the number of series.",
    "Replace the Gaussian null by random signs and compare the p-values.",
    "Date the end of the effect with rolling ten-year windows. State what a trader could have known at each date."
   ],
   "deliverables": [
    "A function that turns a trading-day series into a calendar series, with a test on the number of holidays.",
    "A table: series, period, ordinates at 1/5 and 2/5, p-values under both nulls.",
    "One figure of the periodogram near 1/5 in both clocks.",
    "Half a page: what the multiple search does to the evidence."
   ],
   "acceptance": [
    "Market 1953–1992, trading-day index (10,066 days, the last one dropped so that n = 10,065 is a multiple of five): ordinate at 1/5 equal to 3.7 times the average and at 2/5 equal to 0.3 times.",
    "Same returns on the calendar (n = 10,435, 369 holidays): 29.7 and 26.8 times the average; Fisher p-value about 6·10⁻¹⁰ with the largest ordinate at period 5.",
    "Market 1993–2026 on the calendar (n = 8,825): 0.5 and 0.3 times the average.",
    "The results for the other series are reported with the number of series tested, including those without an effect."
   ],
   "extensions": [
    "Do the same for the absolute return, using neighbouring ordinates as the null.",
    "Try a month-end effect. Its period is not constant in days: what does that do to the line?"
   ]
  },
  {
   "id": "mt-spec-p3",
   "title": "Variance by scale, and a lookahead test for every multi-scale feature",
   "level": "core",
   "hours": "8–12",
   "goal": "Build a small multi-scale toolkit you can trust: a causal Haar transform, the variance by scale with intervals that hold for returns, and a test that catches any feature which uses the future. Then use it on public factors. The point is judgement: which of the numbers on a scale plot is evidence, and which part of a wavelet recipe is lookahead. An AI assistant can write the code; you predict each table first and explain each gap.",
   "data": "Simulated data, and the Kenneth French daily factors (market, SMB, HML, momentum), free. Use 2 January 1990 to 30 October 2026, 9,276 days, or state your own end date. Check for the missing-data codes −99.99 and −999.",
   "steps": [
    "Write the causal Haar transform from cumulative sums. Test that the details and the smooth add up to the data and that details equal half the difference of adjacent block means.",
    "Write the lookahead test: replace all data after day t by an absurd value, recompute the feature, and compare everything up to t. Run it on your transform, on a full-sample wavelet denoiser and on a centred average.",
    "Derive the false Sharpe ratio of block means on white noise for block length N before you simulate it. Then simulate blocks of 2 to 64 days, and the causal mean of the same length.",
    "Estimate the variance by scale of simulated white noise and of a GARCH(1,1) with fat tails. Measure the coverage of the Gaussian chi-square interval and of an interval based on the long-run variance of the squares.",
    "Compute the ratio to white noise by scale for the four factors with robust intervals. Check the identity with variance ratios on the same data.",
    "Forecast the log variance of the market over the next 21 days from one EWMA, two EWMAs and eight causal Haar averages. Fit before 2000, score after.",
    "Write one page: which scale results would you act on, and what did the word wavelet add?"
   ],
   "deliverables": [
    "Tested transform and lookahead test, usable on any feature function.",
    "Table: false Sharpe ratio by block length, formula and simulation.",
    "Coverage table for both intervals.",
    "Figure: ratio to white noise by scale for four factors with intervals.",
    "The one-page note."
   ],
   "acceptance": [
    "Details plus smooth reproduce the data to 1e-10, and the lookahead test passes for the causal transform and fails for the other two.",
    "False Sharpe ratios for blocks of 2, 4, 8, 16, 32, 64 days are within 0.1 of 4.79, 5.36, 4.63, 3.61, 2.68, 1.94; the causal version is within three standard errors of zero.",
    "On 5,000 days of GARCH(1,1) data (α = 0.08, β = 0.90, Student t₈ shocks) the nominal 95% Gaussian interval covers in fewer than half of the runs at level 1 (we found 26%); the robust ratio interval covers in more than 85% (91%).",
    "Market ratios at levels 1, 4 and 7 are within 0.03 of 1.06, 0.87 and 0.71; momentum at levels 1 and 3 within 0.03 of 0.88 and 1.17 (sample above, file of 31 December 2026).",
    "Wavelet variances and variance ratios agree through V(L) − V(2L) to within 0.001 of the total variance.",
    "Out of sample the best single EWMA of a grid is below the pair with memories 8 and 63 (we found R² of 0.613 against 0.630), and the eight Haar averages do not beat the pair by more than 0.01."
   ],
   "extensions": [
    "Repeat the scale plot on two halves of the sample and ask which statements survive.",
    "Replace Haar by a Daubechies filter with four coefficients, keep it causal, and compare lag and leakage.",
    "Compute covariance by scale between momentum and the market: is the beta of a factor the same at one day and at one quarter?"
   ]
  }
 ],
 "frontier": {
  "asOf": "2026-12",
  "summary": "The classical theory of this module is finished. Current work changes one of its assumptions or puts it to a new use: asset pricing and trend-following read by frequency, spectra of series that are not stationary, corrections for aliasing in likelihoods, and correlation between assets as a function of the time scale. An older debate, whether to detrend with the Hodrick-Prescott filter, was reopened with tools from machine learning.",
  "threads": [
   {
    "title": "Risk premia and trend-following by frequency",
    "why": "Bandi, Chaudhuri, Lo and Tamoni split factor exposures by horizon, so that a beta can differ between fast and slow components. Sepp and Lucic write the expected return of an EWMA trend system as a weighted average of the spectrum of volatility-normalised returns: at zero drift the system earns if the low-frequency mass, weighted by a Poisson kernel, exceeds that of white noise. Test both on your own data before you believe a horizon.",
    "refs": [
     {
      "label": "Bandi, Chaudhuri, Lo & Tamoni (2021) — Spectral factor models, Journal of Financial Economics 142 (abstract)",
      "url": "https://ideas.repec.org/a/eee/jfinec/v142y2021i1p214-238.html"
     },
     {
      "label": "Sepp & Lucic (July 2026) — The Science and Practice of Trend-Following Systems",
      "url": "https://arxiv.org/abs/2607.19497"
     }
    ]
   },
   {
    "title": "Low-frequency contamination",
    "why": "A change in the mean or in second moments puts power near frequency zero that looks like long memory. Casini, Deng and Perron derive the bias for the periodogram and for long-run variances, and show that long bandwidths suffer more. It matters whenever a robust standard error is computed across regimes.",
    "refs": [
     {
      "label": "Casini, Deng & Perron (v3, September 2024) — Theory of Low Frequency Contamination from Nonstationarity and Misspecification",
      "url": "https://arxiv.org/abs/2103.01604"
     }
    ]
   },
   {
    "title": "Aliasing inside a likelihood",
    "why": "Fitting a continuous-time model by the Whittle likelihood while ignoring the folded part of the spectrum gives biased parameters. Agbeyegbe shows that, for spectra convex beyond the folding frequency, the error is largest at the edge of the band, and how many folded copies are enough to repair it.",
    "refs": [
     {
      "label": "Agbeyegbe (December 2026) — Band-Edge Aliasing and Whittle Estimation",
      "url": "https://arxiv.org/abs/2612.06698"
     }
    ]
   },
   {
    "title": "Correlation as a function of the time scale",
    "why": "Measured correlation between two assets falls at short horizons. Angstmann and Gebbie obtain this from a model of two coupled order books and separate two causes: observation clocks that do not match, and a finite time of reaction. The lesson on two series covers only the first.",
    "refs": [
     {
      "label": "Angstmann & Gebbie (June 2026) — Correlation emergence and the Epps effect in two coupled limit order books",
      "url": "https://arxiv.org/abs/2606.14182"
     }
    ]
   },
   {
    "title": "Detrending: is the Hodrick-Prescott filter dead?",
    "why": "Hamilton shows that the filter creates cycles in a random walk and uses the future, and proposes a regression on lagged values. Phillips and Shi answer that repeated application with a stopping rule recovers a wide class of trends. For a trading rule the difference that counts is another one: Hamilton's regression can be run on past data only, while the filter, iterated or not, is two-sided.",
    "refs": [
     {
      "label": "Hamilton (2017) — Why You Should Never Use the Hodrick-Prescott Filter",
      "url": "https://econweb.ucsd.edu/~jhamilto/hp.pdf"
     },
     {
      "label": "Phillips & Shi (v3, November 2020) — Boosting: Why You Can Use the HP Filter",
      "url": "https://arxiv.org/abs/1905.00175"
     }
    ]
   },
   {
    "title": "Decomposition leakage in forecasting",
    "why": "Many forecasting papers decompose the whole series into scales or modes and split into training and test data afterwards. Hasumi and Kajita show for economic data that an inappropriate wavelet procedure gives extremely precise forecasts, and that the properly processed version does not beat a naive one. Stekel tests solar activity forecasts with a protocol written in advance: a decomposition that sees the test period halves the error, the same gain appears on phase-randomised surrogates, and the causal version gives linear models nothing. Forthman and co-authors use past-only wavelet inputs for drought indices and find that the remaining gain mostly reflects memory that a linear autoregression also captures. We read the abstracts, not the full papers. None is about returns, where the test would be cheap to run.",
    "refs": [
     {
      "label": "Hasumi & Kajita (2018) — Boundary problem and data leakage: A caveat for wavelet-based forecasting",
      "url": "https://www.jcer.or.jp/english/boundary-problem-and-data-leakage-a-caveat-for-wavelet-based-forecasting"
     },
     {
      "label": "Stekel (2026) — Effective Lead Time and Decomposition Leakage in Data-Driven Forecasts of Solar Activity Indices",
      "url": "https://arxiv.org/abs/2612.13495"
     },
     {
      "label": "Forthman, Gluck & Kurnaz (2026) — Snow Changes Drought Characterization but Not Drought Predictability",
      "url": "https://arxiv.org/abs/2611.08903"
     }
    ]
   },
   {
    "title": "Causal multi-scale features and multi-scale volatility",
    "why": "Nason and Wei compute undecimated wavelet and wavelet-packet features with a shifted pyramid algorithm so that no future data enter, and report clear gains over plain lags for non-temporal models and modest ones for deep models on public data sets. For volatility, Baruník and Vácha split realised variance into horizons and jumps with the maximal overlap transform, and N'Daam and co-authors estimate long memory in stochastic volatility with a robust wavelet log-periodogram. The open point is the benchmark: a few exponential averages are also a multi-scale model. We read the abstracts only.",
    "refs": [
     {
      "label": "Nason & Wei (2024) — Leveraging Non-Decimated Wavelet Packet Features and Transformer Models for Time Series Forecasting",
      "url": "https://arxiv.org/abs/2403.08630"
     },
     {
      "label": "N'Daam, Kpanzou & Katchekpele (2025) — Wavelet-based estimation of long-memory parameter in stochastic volatility models using a robust log-periodogram",
      "url": "https://arxiv.org/abs/2502.20101"
     },
     {
      "label": "Baruník & Vácha (2012) — Realized wavelet-based estimation of integrated variance and jumps in the presence of noise",
      "url": "https://arxiv.org/abs/1202.1854"
     }
    ]
   }
  ],
  "openQuestions": [
   "For signed weights, what is the right counterpart of the lag bound: noise passed against delay at a given horizon, not at frequency zero?",
   "How should a spectrum be tested when volatility clusters and the leverage effect makes random signs invalid as well?",
   "Does splitting betas or information coefficients by frequency improve decisions out of sample once the split must be causal?"
  ],
  "brainstorm": [
   "Take one signal you trade. Which part of its spectrum earns, and which part costs? Design the experiment before you compute anything.",
   "Where in your data pipeline does a sampling step occur without an average before it?",
   "If a vendor smooths a series with a two-sided filter and does not tell you, which test on the data would reveal it?"
  ]
 }
});
