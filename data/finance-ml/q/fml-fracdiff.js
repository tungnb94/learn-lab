LAB.extend("fml-fracdiff", {
  "questions": [
    {
      "id": "fml-fd-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>AFML asks what you get from <code>fracDiff_FFD(fracDiff_FFD(series, d), -d)</code> and why. Answer it properly.</p>\n<ol>\n<li>Derive the weights of $(1-B)^{-d}$ from the recursion and their asymptotic decay. Show that for $0 &lt; d &lt; 1$ the $\\tau$-truncated width scales as $L_- \\propto \\tau^{-1/(1-d)}$, while for $d \\ge 1$ the weights never fall below $\\tau$. What does the snippet then do?</li>\n<li>Let $a$ be the truncated $(1-B)^{d}$ filter with width $L_+$ and $b$ the truncated $(1-B)^{-d}$ filter with width $L_-$. Show that the composite $g = a * b$ satisfies $g_0 = 1$ and $g_k = 0$ for $1 \\le k \\le \\min(L_+,L_-)$, and characterise the rest of $g$.</li>\n<li>Compute the composite's DC gain $G(1)=\\sum_k g_k$ asymptotically in terms of $L_\\pm$ and $d$. Evaluate it for $d=0.4$, $\\tau=10^{-3}$, and say what the round trip does to a price level.</li>\n<li>What does this imply for the claim that \"fractional differencing is invertible, so no information is lost\"?</li>\n</ol>",
      "whyItMatters": "Many practitioners assume FFD is an invertible change of coordinates. Showing exactly where invertibility fails explains what truncation throws away: the level information that FFD is supposed to keep.",
      "hints": [
        "For $-d$ the recursion is $b_k = b_{k-1}(d+k-1)/k$, which is positive. Use $\\Gamma$-function asymptotics: $b_k \\sim k^{d-1}/\\Gamma(d)$.",
        "The untruncated product $(1-z)^{d}(1-z)^{-d}=1$ fixes every coefficient of $g$ up to the first lag where either truncation bites.",
        "$G(1) = S_+ S_-$ with $S_+ \\sim L_+^{-d}/\\Gamma(1-d)$ and $S_- \\sim L_-^{d}/\\Gamma(1+d)$. Use $\\Gamma(1-d)\\Gamma(1+d) = \\pi d/\\sin(\\pi d)$."
      ],
      "keyPoints": [
        "$b_k \\sim k^{d-1}/\\Gamma(d)$ decays much more slowly than $a_k \\sim k^{-d-1}/\\Gamma(-d)$, which gives $L_- \\propto \\tau^{-1/(1-d)}$ against $L_+ \\propto \\tau^{-1/(1+d)}$. For $d=0.4$, $\\tau=10^{-3}$: $L_+=54$ but $L_-\\approx 26{,}500$. For $d\\ge1$ the weights are non-decreasing ($d=1$ gives all ones, a cumulative sum), so a threshold loop never ends or runs to its cap.",
        "$g_k$ equals the corresponding coefficient of the untruncated product for every $k \\le \\min(L_+,L_-)$, so $g_0=1$ and $g_k=0$ on those lags. Beyond that, $g$ is a long tail of tiny weights (max $|g_k|\\approx 0.003$ in the example), but the tail is not negligible in total.",
        "$G(1) \\approx (L_-/L_+)^{d}\\,\\dfrac{\\sin(\\pi d)}{\\pi d}$, which is about 9.0 for $d=0.4$, $\\tau=10^{-3}$ (numerically $S_+\\approx0.136$, $S_-\\approx66$). The round trip returns $x_t$ plus a long moving average of past levels with total weight about 8. It also needs $L_++L_-$ bars of warm-up, which exceeds any daily history.",
        "Invertibility holds only for the infinite, untruncated operator with infinite history. With truncation, the low-frequency (level) content is distorted: the DC gain of FFD is $S_+ \\ll 1$, and no finite inverse filter restores it without the discarded history. \"Memory preserved\" must be measured, not assumed.",
        "In frequency terms, $|1-e^{-i\\lambda}|^{2d} = (2\\sin(\\lambda/2))^{2d}$ vanishes at $\\lambda=0$ for the ideal filter. Truncation replaces that zero with $S_+^2 &gt; 0$, which is exactly the residual unit-root loading from lesson 1."
      ],
      "followUps": [
        "Plot $|A(e^{-i\\lambda})B(e^{-i\\lambda})|$ for the truncated pair. In which frequency band does the round trip fail, and how does that band move with $\\tau$?",
        "Replace hard truncation with a tapered window (for example, a cosine taper on the last 20% of weights). Does it reduce the tail of $g$, and does it change the ADF-based $d^*$?"
      ],
      "source": {
        "label": "López de Prado (2018) — Advances in Financial Machine Learning, ch. 5 exercise 4, extended",
        "url": "",
        "relation": "adapted from"
      }
    },
    {
      "id": "fml-fd-q2",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>Lesson 1 shows that FFD of a random walk is still I(1), with loading $S_L$, and that ADF can reject \"in finite samples\". Test how finite those samples really are. <strong>Predict before simulating.</strong></p>\n<p>Simulate Gaussian random walks and apply AFML's procedure: FFD with $\\tau \\in \\{10^{-3},10^{-4},10^{-5}\\}$, a $d$ grid with step 0.05, and ADF with a constant and one lag at the 5% asymptotic critical value $-2.86$. The output is $d^*$, the first grid value that rejects.</p>\n<ol>\n<li>Predict the median $d^*$ for $T \\in \\{10^3,\\,5\\cdot10^3,\\,2\\cdot10^4,\\,10^5\\}$. Does $d^*$ climb toward 1 as $T$ grows, as a consistent test should eventually force?</li>\n<li>How does $d^*$ depend on $\\tau$?</li>\n<li>Repeat with AIC-selected lags (maximum lag $12(T/100)^{1/4}$). Does lag selection rescue the test?</li>\n<li>Explain the result with the limit theory of the Dickey–Fuller $t$-statistic under serially correlated errors.</li>\n</ol>",
      "whyItMatters": "If $d^*$ for a pure random walk is set by $\\tau$ and the test specification rather than by the data, then cross-asset comparisons of $d^*$ (and any story built on them) are measuring your preprocessing choices, not the assets.",
      "hints": [
        "What is $\\Delta$ of an FFD series? Linear filters commute with $\\Delta$.",
        "Compute the long-run variance $\\lambda^2$ and the short-run variance $\\sigma_u^2$ of $\\Delta\\tilde X_t$ in terms of the weights.",
        "Phillips (1987): with serially correlated errors and no correction, $t \\Rightarrow \\frac{\\lambda}{\\sigma_u}\\,\\frac{\\int W\\,dW}{(\\int W^2)^{1/2}} + \\frac{\\lambda^2-\\sigma_u^2}{2\\lambda\\sigma_u(\\int W^2)^{1/2}}$."
      ],
      "keyPoints": [
        "Reference run (20 seeds per cell): the median $d^*$ was about 0.25, 0.23, 0.20, 0.15 for $\\tau=10^{-3}$; about 0.20, 0.15, 0.15, 0.15 for $10^{-4}$; and about 0.25, 0.10, 0.10, 0.10 for $10^{-5}$. It stays low and does <em>not</em> rise with $T$; if anything it drifts down.",
        "A smaller $\\tau$ means a longer $L$ and a smaller $S_L(d)$, hence a lower $d^*$. At the selected $d^*$ the unit-root loading is far from negligible. For example, $d=0.15$, $\\tau=10^{-4}$ gives $L=526$ and $S_L\\approx0.35$.",
        "Mechanism: $\\Delta\\tilde X = \\text{FFD}(\\varepsilon)$, so $\\lambda = S_L\\sigma$ and $\\sigma_u = \\sigma(\\sum_k\\omega_k^2)^{1/2}\\approx\\sigma$. With $\\lambda/\\sigma_u \\approx S_L \\ll 1$, the second term of the Phillips limit is a large negative $O_p(1)$ shift that does not vanish as $T\\to\\infty$. The rejection probability converges to a constant set by $S_L(d,\\tau)$, not to 5%.",
        "AIC lag selection does not fix it at these sample sizes (median about 0.2 at $T=2\\cdot10^4$ in the reference run). The serial correlation has the structure of an MA($L$) with $L$ in the hundreds, far beyond $p_{\\max}$. Said–Dickey consistency needs the lag order to grow fast enough to absorb it.",
        "So for I(1) prices, $d^*$ is a property of $(\\tau,\\text{test spec})$. Compare $d^*$ across assets only under identical settings, and never read it as a memory parameter."
      ],
      "followUps": [
        "Add KPSS as a confirmatory test (do not reject stationarity) and require agreement. Does $d^*$ for random walks move? Why does the KPSS bandwidth choice matter here?",
        "What $d^*$ does a stationary AR(1) with $\\varphi=0.98$ get at $T=2{,}500$? Which answer, $d^*=0$ or $d^*>0$, would you call \"right\", and for what purpose?"
      ],
      "source": {
        "label": "López de Prado (2018) — Advances in Financial Machine Learning, ch. 5 exercise 1, extended; Phillips (1987) — Time Series Regression with a Unit Root (Econometrica)",
        "url": "https://doi.org/10.2307/1913237",
        "relation": "adapted from"
      }
    },
    {
      "id": "fml-fd-q3",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Lesson 2 suggests estimating $d$ on realised volatility, volume and spreads, where long memory is \"plausible\". Whether volatility long memory is <em>genuine</em> is a long-running published debate. Three positions:</p>\n<ul>\n<li>it is true fractional integration;</li>\n<li>it is a spurious artefact of breaks, regime switching or a time-varying unconditional variance;</li>\n<li>volatility is \"rough\" at short scales ($H\\approx0.1$) with separate long-range persistence.</li>\n</ul>\n<p>(1) Set out the strongest evidence for each position. (2) Design a test that could tell them apart on 30 years of daily data, and say honestly where its power runs out. (3) Decide what this means for building an ARFIMA or FFD volatility feature for an equity model.</p>",
      "whyItMatters": "If apparent memory comes from regime shifts, a fractional filter tuned to the estimated $d$ mis-filters exactly when regimes change, which is when you most need the feature to behave.",
      "hints": [
        "Which part of the spectrum does a GPH or local-Whittle estimator use, and what else puts power at the lowest Fourier frequencies?",
        "For each mechanism, think through what happens under temporal aggregation, sub-sampling, and changes of estimator bandwidth.",
        "Keep the structural question (what is the DGP?) separate from the forecasting question (which model forecasts realised variance best out of sample?)."
      ],
      "keyPoints": [
        "Observational near-equivalence: hyperbolic ACF decay and a spectral pole at zero arise from I($d$) and also from a few level shifts or rare regime switches (Diebold–Inoue). So $\\hat d$ alone cannot discriminate.",
        "For genuine long memory: DGE find long-lag autocorrelation of $|r|^\\theta$, strongest near $\\theta\\approx1$. Lobato–Savin find no long memory in returns but strong long memory in squared returns, even in subperiods and individual stocks. ABDL show that long-memory realised-volatility models forecast well.",
        "For spurious memory: Granger–Hyung and Mikosch–Stărică show that breaks or a time-varying unconditional variance reproduce long-memory statistics and IGARCH effects. Rough volatility (GJR) says that short-scale log-vol increments scale with $H\\approx0.1$, and Bennedsen et al. separate this roughness from long-run persistence, so a single $d$ conflates two scales.",
        "Discriminating tools: stability of $\\hat d$ across subsamples and bandwidths (breaks inflate the lowest ordinates most); behaviour under aggregation; re-estimation after break detection; out-of-sample forecast horse races. Power is limited because a few breaks in 30 years are hard to tell from $d\\approx0.3$–0.4.",
        "Practical: memory-type volatility features can forecast well whatever the mechanism. But estimated $d$ is unstable across windows, so choose it inside training folds, treat it as a hyperparameter rather than a structural fact, and monitor it around known regime changes."
      ],
      "followUps": [
        "Simulate a two-state Markov-switching mean with switching probability $c/T$ and show that the GPH $\\hat d$ does not shrink as $T$ grows, reproducing Diebold–Inoue.",
        "If log-volatility is rough with $H\\approx0.1$ at daily scales, what would an AFML minimum-$d$ scan on log realised variance select, and why might it disagree with a low-bandwidth GPH estimate?"
      ],
      "source": {
        "label": "Ding, Granger & Engle (1993) and Lobato & Savin (1998) vs. Diebold & Inoue (2001), Granger & Hyung (2004) and Mikosch & Stărică (2004)",
        "url": "https://doi.org/10.1016/S0304-4076(01)00073-2",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Volatility (absolute or squared returns, realised variance) is genuinely long-memory and well described by fractional integration.",
          "refs": [
            {
              "label": "Ding, Granger & Engle (1993) — A long memory property of stock market returns and a new model (J. Empirical Finance 1(1))",
              "url": "https://doi.org/10.1016/0927-5398(93)90006-D"
            },
            {
              "label": "Lobato & Savin (1998) — Real and spurious long-memory properties of stock-market data (JBES 16(3))",
              "url": "https://doi.org/10.1080/07350015.1998.10524760"
            },
            {
              "label": "Andersen, Bollerslev, Diebold & Labys (2003) — Modeling and forecasting realized volatility (Econometrica 71(2))",
              "url": "https://doi.org/10.1111/1468-0262.00418"
            }
          ]
        },
        {
          "position": "Apparent long memory in volatility is largely spurious, produced by structural breaks, regime switching or a time-varying unconditional variance.",
          "refs": [
            {
              "label": "Diebold & Inoue (2001) — Long memory and regime switching (J. Econometrics 105(1))",
              "url": "https://doi.org/10.1016/S0304-4076(01)00073-2"
            },
            {
              "label": "Granger & Hyung (2004) — Occasional structural breaks and long memory with an application to the S&P 500 absolute stock returns (J. Empirical Finance 11(3))",
              "url": "https://doi.org/10.1016/j.jempfin.2003.03.001"
            },
            {
              "label": "Mikosch & Stărică (2004) — Nonstationarities in financial time series, the long-range dependence, and the IGARCH effects (Rev. Econ. Stat. 86(1))",
              "url": "https://doi.org/10.1162/003465304323023886"
            }
          ]
        },
        {
          "position": "Volatility is rough at short scales (Hurst exponent about 0.1) with separate long-range persistence; a single d mixes two phenomena.",
          "refs": [
            {
              "label": "Gatheral, Jaisson & Rosenbaum (2018) — Volatility is rough (Quantitative Finance 18(6))",
              "url": "https://doi.org/10.1080/14697688.2017.1393551"
            },
            {
              "label": "Bennedsen, Lunde & Pakkanen (2022) — Decoupling the short- and long-term behavior of stochastic volatility (J. Financial Econometrics); arXiv:1610.00332",
              "url": "https://arxiv.org/abs/1610.00332"
            }
          ]
        }
      ]
    },
    {
      "id": "fml-fd-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>Predict the size of spurious long memory produced by level shifts, then check it by simulation.</p>\n<p>Let $x_t = \\mu_t + e_t$ with $e_t$ IID $N(0,1)$. The level $\\mu_t$ is piecewise constant: breaks arrive independently with probability $k/T$ per bar (so $k$ breaks are expected), and each new level is drawn from $N(0,1)$. Estimate $d$ by the GPH log-periodogram regression with bandwidth $m=\\lfloor T^{0.5}\\rfloor$.</p>\n<ol>\n<li>Predict $\\mathbb E[\\hat d]$ for $k\\in\\{0,3,10\\}$ and $T\\in\\{1000,5000,20000\\}$. For fixed $k$, does $\\hat d$ shrink toward 0 as $T$ grows?</li>\n<li>Predict what happens at $T=5000$ when the bandwidth is raised to $m=\\lfloor T^{0.7}\\rfloor$.</li>\n<li>Explain both results from the spectrum of a random step function.</li>\n</ol>",
      "whyItMatters": "Index reconstitutions, rate regimes and listing-venue changes all create level shifts in the volume, spread and volatility series you might fractionally difference. You need a feel for how much \"memory\" a handful of breaks can fake.",
      "hints": [
        "A piecewise-constant process whose regimes last about $T/k$ bars has a spectrum $\\propto\\lambda^{-2}$ at frequencies above the regime frequency, up to where the white noise takes over.",
        "GPH regresses $\\log I(\\lambda_j)$ on $-2\\log(2\\sin(\\lambda_j/2))$ for $j\\le m$. Which ordinates carry break power, and how many are noise-dominated?",
        "As $T$ grows with $k$ fixed, the step variance at low ordinates grows relative to the noise, which stays at level 1."
      ],
      "keyPoints": [
        "$k=0$ gives $\\hat d\\approx0$ (reference run: standard deviation about 0.13, 0.08, 0.06 for the three sample sizes, consistent with the asymptotic GPH s.e. of order $1/\\sqrt m$).",
        "Reference run (200 replications): $k=3$ gives $\\hat d\\approx0.58$, 0.59, 0.64, and $k=10$ gives $\\approx0.69$, 0.77, 0.82. That is large spurious memory, and it <em>increases</em> with $T$ for fixed $k$ rather than washing out.",
        "Raising the bandwidth to $T^{0.7}$ roughly halves the bias ($k=3$: about 0.24; $k=10$: about 0.40 at $T=5000$), because the extra ordinates are noise-dominated. Strong bandwidth sensitivity of $\\hat d$ is itself a red flag for breaks.",
        "The step process adds $\\propto\\lambda^{-2}$ power (a local slope like $d=1$) at the lowest ordinates. GPH's regression mixes these with flat noise ordinates, which gives intermediate $\\hat d$ values that look like stationary long memory (Diebold–Inoue, Granger–Hyung).",
        "Consequence: an FFD or ARFIMA filter built from such a $\\hat d$ encodes the break history, not persistence. Estimate $d$ within training folds, check bandwidth stability, and test for breaks first."
      ],
      "followUps": [
        "Repeat with the exact local Whittle estimator. Is it more robust to level shifts than GPH, and why or why not?",
        "Make the break sizes shrink with $T$ (for example, standard deviation $T^{-1/4}$). Find the rate at which spurious $\\hat d$ stops growing."
      ],
      "source": {
        "label": "Diebold & Inoue (2001) — Long memory and regime switching (J. Econometrics); Granger & Hyung (2004)",
        "url": "https://doi.org/10.1016/S0304-4076(01)00073-2",
        "relation": "motivated by"
      }
    },
    {
      "id": "fml-fd-q5",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>The implicit promise of the minimum-$d$ procedure is that the least differencing that passes ADF keeps the most useful memory, measured by correlation with the original series. Break this promise with explicit counterexamples.</p>\n<ol>\n<li>Use AFML's sinusoid set-up, $s_t = \\sin(\\omega t) + c$ with $c &gt; 0$ and $x_t = \\sum_{k\\le t} s_k$. Show analytically that the $R^2$ of a sine fit on $\\text{FFD}_d(x)$ is maximised at $d=1$, not at the minimum passing $d$. Explain why any $d &lt; 1$ leaves a residual trend.</li>\n<li>Construct a series for which the FFD feature at $d^*$ has correlation near 1 with $x$, yet zero incremental predictive value for $\\Delta x_{t+1}$.</li>\n<li>Construct a series for which the feature at a <em>larger</em> $d$ (lower correlation with $x$) is much more predictive than the one at $d^*$.</li>\n<li>State the objective that should actually choose $d$, and the role (if any) left for ADF.</li>\n</ol>",
      "whyItMatters": "Correlation with the price level is the headline diagnostic in most FFD write-ups. These counterexamples show that it can be maximal when the feature is useless and low when the feature is ideal.",
      "hints": [
        "Apply $(1-B)$ to $x_t$ exactly. Then apply the truncated $(1-B)^d$ to the deterministic part $c\\,t$: what is the slope of the output?",
        "For (2), recall what drives the correlation between FFD and the level for a random walk.",
        "For (3), write $x_t = P_t + z_t$ with $P$ a random walk and $z$ a stationary AR(1) mispricing, and ask which component predicts $\\Delta x_{t+1}$."
      ],
      "keyPoints": [
        "$(1-B)x_t = s_t$ exactly, so the sine fit gives $R^2 = 1$ at $d=1$. For $d &lt; 1$, the truncated filter maps $c\\,t$ to $c\\,(S_L\\,t - \\sum_k k\\,\\omega_k)$, a trend with slope $c\\,S_L &gt; 0$ that swamps the sine. The best $d$ for this signal is 1, whatever ADF says.",
        "A random walk: $\\text{corr}(\\text{FFD}_{d^*}(x), x) \\to 1$ as $T$ grows because of the residual $S_L X_{t-L}$ term, yet nothing predicts $\\Delta x_{t+1}$. Maximal \"memory\", zero information.",
        "$x = P + z$ with $z_t = \\varphi z_{t-1}+\\eta_t$: here $\\mathbb E[\\Delta x_{t+1}\\mid\\cdot] = (\\varphi-1)z_t$, so the useful feature isolates $z$. Low-$d$ FFD is dominated by the random-walk part ($S_L P_{t-L}$ plus a long MA of shocks), while larger $d$, or a cointegration or OU-type filter, removes more of $P$. Correlation with $x$ moves opposite to predictive value.",
        "Choose $d$ by out-of-sample predictive loss under purged CV, or learn it end-to-end. Keep ADF/KPSS only as a guardrail on feature stability (drift), not as the selection criterion."
      ],
      "followUps": [
        "For $x = P + z$ with signal-to-noise ratio $q = \\operatorname{Var}(\\eta)/\\operatorname{Var}(\\Delta P)$ and $\\varphi = 0.95$, derive or simulate the $d$ that maximises the $R^2$ of regressing $\\Delta x_{t+1}$ on $\\text{FFD}_d(x)_t$. Is the optimum interior, and how does it move with $q$ and $\\tau$?",
        "AFML's sine exercise calls the sine \"stationary with memory\". Is a deterministic sine stationary in the sense ADF tests? What does an ADF result on it actually tell you?"
      ],
      "source": {
        "label": "López de Prado (2018) — Advances in Financial Machine Learning, ch. 5 exercises 2 and 3, extended",
        "url": "",
        "relation": "adapted from"
      }
    },
    {
      "id": "fml-fd-q6",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>AFML's E-mini exercise forms the cumulative sum of log-prices (an I(2) series), finds the minimum $d\\in[0,2]$ that makes its FFD stationary ($\\tau=10^{-5}$), and then asks you to compute the correlation with the original series and run an Engle–Granger test between the original and fractionally differenced series (\"are they cointegrated? why?\"). Critique using correlation and cointegration as evidence that memory is preserved.</p>\n<ol>\n<li>For an I(1) series $X$ and FFD with $d &lt; 1$, show that $\\tilde X_t - S_L X_t$ is stationary. What follows for an Engle–Granger test between $X$ and $\\tilde X$?</li>\n<li>For the I(2) series $Y$ and $d\\in(1,2)$, identify which moments of the truncated weights control the leftover I(2) and I(1) components of $\\text{FFD}_d(Y)$.</li>\n<li>Explain how a near-zero cointegrating coefficient and the choice of dependent variable affect the Engle–Granger result in finite samples.</li>\n<li>Propose a test of \"memory preserved\" that is not tautological.</li>\n</ol>",
      "whyItMatters": "A test result that holds by construction looks like evidence. Spotting tautological diagnostics matters for reviewing any feature-engineering claim, not just FFD.",
      "hints": [
        "Start from lesson 1's decomposition $\\tilde X_t = S_L X_{t-L} + \\text{MA}(L-1)$ and substitute $X_{t-L} = X_t - \\sum_{j&lt;L}\\varepsilon_{t-j}$.",
        "For $Y$ I(2), expand $Y_{t-k} \\approx Y_t - k\\,\\Delta Y_t + \\text{(stationary terms)}$ inside $\\sum_k \\omega_k Y_{t-k}$.",
        "The untruncated filter has $\\sum_k\\omega_k = 0$ for $d &gt; 0$ and $\\sum_k k\\,\\omega_k = 0$ for $d &gt; 1$. Truncation breaks both."
      ],
      "keyPoints": [
        "$\\tilde X_t - S_L X_t = \\text{MA}(L-1) - S_L\\sum_{j=0}^{L-1}\\varepsilon_{t-j}$, which is stationary. So $X$ and $\\tilde X$ are cointegrated <em>by construction</em> with vector $(1,-S_L)$, e.g. $S_L\\approx0.09$ at $d=0.35$, $\\tau=10^{-4}$. Rejecting \"no cointegration\" is a tautology, not a finding.",
        "For $Y$ I(2): $\\text{FFD}_d(Y)_t \\approx S_L Y_t - \\big(\\sum_k k\\,\\omega_k\\big)\\Delta Y_t + \\text{stationary}$. Both moments are non-zero after truncation, so the output still carries I(2) and I(1) components with small loadings. Standard Engle–Granger critical values assume I(1) inputs, so the test is mis-specified as posed.",
        "With a tiny cointegrating coefficient the residual is dominated by the stationary MA part, so Engle–Granger rejects easily in finite samples. Regressing $X$ on $\\tilde X$ versus $\\tilde X$ on $X$ can give different answers. Neither direction measures predictive memory.",
        "Correlation and cointegration both measure linear association with the level, inflated by the residual unit-root term. A non-tautological test asks whether the feature improves out-of-sample prediction of a target that depends on the level (such as future reversion), against level-free baselines, under purged CV.",
        "The Jarque–Bera part tests normality, which trees do not need. The FFD output inherits fat tails, and the long MA only partly averages them away. Report it as a description, not as a criterion."
      ],
      "followUps": [
        "Simulate a random walk, compute $\\tilde X$ at $d=0.35$, $\\tau=10^{-4}$, and run Engle–Granger in both directions for $T\\in\\{500,2000,10000\\}$. How often does it reject, and does the estimated slope approach $S_L$?",
        "Design a benchmark target where level information provably matters (for example a mean-reverting spread) and use it to test whether FFD preserves that information better than a 60-day moving-average gap."
      ],
      "source": {
        "label": "López de Prado (2018) — Advances in Financial Machine Learning, ch. 5 exercise 5, extended",
        "url": "",
        "relation": "adapted from"
      }
    },
    {
      "id": "fml-fd-q7",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>Long-sequence architectures implement long convolutions. In structured state-space models (S4 and its successors), the kernel is a sum of (complex) exponentials, one per state dimension. The FFD kernel is a power law, $\\omega_k \\sim k^{-d-1}/\\Gamma(-d)$.</p>\n<ol>\n<li>Using the Laplace representation $k^{-\\alpha} = \\frac{1}{\\Gamma(\\alpha)}\\int_0^\\infty s^{\\alpha-1}e^{-sk}\\,ds$, show that the FFD kernel can be approximated by $\\sum_{j=1}^n c_j e^{-s_j k}$ with geometrically spaced $s_j$. Estimate how $n$ must scale with the window length $L$ and the relative accuracy $\\varepsilon$.</li>\n<li>Translate this into a feature: a bank of $n$ EWMAs of log-price with fixed half-lives and fitted weights. About how many are needed for $L\\approx2000$ daily bars, and what does this computation cost per update compared with direct convolution?</li>\n<li>The same mathematics underlies multi-factor Markovian approximations of rough-volatility kernels. What does it suggest about learning a single $d$ end-to-end versus learning a free mixture of exponentials, for a low signal-to-noise equity panel?</li>\n<li>What does the EWMA-bank view reveal about how FFD relates to standard moving-average-gap and momentum features?</li>\n</ol>",
      "whyItMatters": "It turns FFD from a special preprocessing ritual into one point in a family of multi-scale linear filters that includes classic MA-gap features and the kernels inside modern sequence models. That is how you decide whether one parameter $d$ is a useful inductive bias or an unnecessary constraint.",
      "hints": [
        "Substitute $s=e^u$ in the Laplace integral and apply the trapezoid rule in $u$. The integrand is smooth and decays doubly exponentially in both tails.",
        "Count the decades of time scale you must cover, from 1 bar to $L$ bars, and multiply by the nodes needed per decade for accuracy $\\varepsilon$.",
        "Since all $\\omega_k &lt; 0$ for $k\\ge1$, write $\\tilde X_t = X_t - (1-S_L)\\cdot(\\text{a weighted average of past prices})$ and interpret that weighted average."
      ],
      "keyPoints": [
        "Trapezoidal quadrature in $\\log s$ converges exponentially in the number of nodes per decade, so $n = O\\big(\\log L\\cdot\\log(1/\\varepsilon)\\big)$ (Beylkin–Monzón-type results). For $L\\approx2000$ (3–4 decades) and accuracy around $10^{-3}$, about 10–20 exponentials suffice. The first few weights can be fitted exactly.",
        "An EWMA bank is a Markovian state: $O(n)$ per update and online, against $O(L)$ for direct convolution. This is the multi-factor approximation idea of Abi Jaber &amp; El Euch for rough kernels, and the diagonal-state view of SSMs.",
        "$\\tilde X_t$ equals the current price minus $(1-S_L)$ times a power-law-weighted average of past prices. FFD is therefore a one-parameter combination of multi-horizon moving-average gaps, closely related to MA-crossover and momentum features. Expect substitution effects in feature importance.",
        "Inductive bias: a single $d$ is strong regularisation, attractive at low SNR. A free mixture can represent non-power-law, multi-scale memory (for example roughness plus persistence) but costs $n$ parameters and more overfitting risk. Compare both under purged CV and count the trials.",
        "SSM initialisations designed for long memory (such as S4's HiPPO matrices) spread their decay rates across many time scales, which is the same reason power laws need log-spaced exponentials."
      ],
      "followUps": [
        "Fit $n=8$ exponentials to the FFD($d=0.4$, $\\tau=10^{-5}$) kernel by least squares on log-spaced rates. Report the maximum relative error, and the correlation between the exact FFD series and the EWMA-bank series on a real price history.",
        "Make $d$ a learnable parameter that generates the $c_j$ through the Laplace quadrature, inside a small model. Does the learned $d$ agree with ADF-based $d^*$, or with the $d$ chosen by purged-CV loss?"
      ],
      "source": {
        "label": "Gu, Goel & Ré (2022) — Efficiently Modeling Long Sequences with Structured State Spaces (ICLR); arXiv:2111.00396. See also Abi Jaber & El Euch (2019), SIAM J. Financial Math., doi:10.1137/18M1170236",
        "url": "https://arxiv.org/abs/2111.00396",
        "relation": "motivated by"
      }
    },
    {
      "id": "fml-fd-q8",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Design how FFD features enter a daily cross-sectional US equity model: about 3,000 names, 2000–2025, with purged combinatorial CV by date. Real constraints:</p>\n<ul>\n<li>IPOs and short histories, given that the warm-up of $L$ bars per name can exceed the median listing age at small $\\tau$;</li>\n<li>delistings;</li>\n<li>corporate actions and point-in-time adjustment factors;</li>\n<li>FFD values that are not comparable across names;</li>\n<li>a limited compute budget;</li>\n<li>selection bias from scanning $(d,\\tau)$.</li>\n</ul>\n<p>Decide on: per-name, per-sector or global $d$; selection by ADF or by predictive loss; $\\tau$ and the resulting $L$; treatment of names with history shorter than $L$; cross-sectional normalisation; an evaluation plan that isolates incremental value over standard characteristics (52-week-high distance, MA gaps, long-term reversal, momentum); and explicit kill criteria.</p>",
      "whyItMatters": "Most published FFD evidence is single-asset. Making it work in a survivorship-prone, point-in-time cross-section is where the real engineering and statistical choices lie, and where most of the apparent edge can disappear.",
      "hints": [
        "Use the minimum-$d$ simulation result: what actually determines $d^*$ for I(1) prices? Is per-name $d^*$ worth its selection noise?",
        "Think in terms of a history budget. Plot $L(d,\\tau)$ against the distribution of listing ages, and decide what happens to a name before its warm-up completes.",
        "From the EWMA-bank view, which existing characteristics will FFD overlap with, and how will you detect substitution?"
      ],
      "keyPoints": [
        "Use a global or per-sector $d$, chosen on training folds by a predictive objective (rank IC or weighted log-loss) and counted as a hyperparameter trial for the deflated Sharpe ratio. Keep ADF as a sanity check only, since $d^*$ for I(1) prices is driven by $\\tau$ and the test specification.",
        "Choose $\\tau$ jointly with the history budget. For example $\\tau\\in[10^{-4},10^{-3}]$ gives $L\\approx50$–500 at $d\\approx0.3$–0.4. A shorter $L$ means a larger $S_L$ (more residual level, more drift), while a longer $L$ drops young names, which creates IPO and survivorship bias. Handle short histories explicitly: exclude names until warm-up completes, or use a flagged expanding-window version with a missing-indicator.",
        "Compute FFD on point-in-time log total-return indices. Scale by each name's rolling volatility times $(\\sum_k\\omega_k^2)^{1/2}$, then rank or z-score cross-sectionally per date. Cross-sectional demeaning also removes part of the common $S_L\\cdot$level component.",
        "Evaluate with purged CPCV by date and identical folds across feature sets. Report the incremental IC of FFD over a baseline containing MA gaps, 52-week-high distance, long-term reversal and momentum, with paired fold-level confidence intervals. Use clustered MDA to expose substitution.",
        "Kill criteria (fixed in advance): the incremental-IC confidence interval contains 0; the gain disappears after neutralising to existing characteristics; the chosen $d$ is unstable across folds; or the deflated Sharpe ratio is insignificant after counting all $(d,\\tau)$ trials."
      ],
      "followUps": [
        "How do you compute FFD point-in-time when split and dividend adjustment factors are revised after the fact, without introducing look-ahead into historical feature values?",
        "Would FFD of volume, short interest or analyst-revision indices be more promising here than FFD of price? Argue from where genuine fractional integration is plausible."
      ],
      "source": {
        "label": "López de Prado (2018) — Advances in Financial Machine Learning, ch. 5 (minimum-d procedure) and lesson 2's 'correlation is not the objective' pitfall",
        "url": "",
        "relation": "motivated by"
      }
    }
  ],
  "projects": [
    {
      "id": "fml-fracdiff-r1",
      "title": "Replicate Ding–Granger–Engle (1993): long memory in absolute returns and the 'power near 1' result",
      "level": "replication",
      "hours": "8–12",
      "paper": {
        "label": "Ding, Granger & Engle (1993) — A long memory property of stock market returns and a new model (J. Empirical Finance 1(1), 83–106)",
        "url": "https://doi.org/10.1016/0927-5398(93)90006-D"
      },
      "goal": "Reproduce DGE's two headline empirical findings on daily US stock index returns from 1928 to the early 1990s. First, returns are nearly uncorrelated while absolute returns stay significantly positively autocorrelated for thousands of lags (DGE report about 2,700). Second, the autocorrelation of $|r_t|^\\theta$ is largest for a power $\\theta$ around 1. Then put the result into the spurious-long-memory debate: estimate $d$ semiparametrically, test its stability across subsamples and bandwidths, and re-estimate after removing level shifts.",
      "data": "Public data only; never use employer data, code or infrastructure. Use the daily Mkt-RF and RF series from the Ken French Data Library (mba.tuck.dartmouth.edu/pages/faculty/ken.french/data_library.html), which start in July 1926. Their sum is the CRSP value-weighted total market return. DGE used the S&amp;P 500, so index composition, dividends and exact sample dates are documented sources of discrepancy. (FRED's SP500 series covers only about the last ten years and is not sufficient.)",
      "steps": [
        "Build daily market returns matching DGE's sample window as closely as possible (start of 1928 to around August 1991). Record the exact first and last dates and the number of observations.",
        "Compute the sample ACF of $r_t$, $|r_t|$ and $r_t^2$ up to lag 3,000, with $\\pm1.96/\\sqrt T$ bands. Record the first lag at which the ACF of $|r_t|$ enters the band.",
        "For $\\theta\\in\\{0.125, 0.25, \\dots, 3\\}$, compute the ACF of $|r_t|^\\theta$ at lags 1, 2, 5, 10, 20, 50 and 100. Find $\\theta^*$ (the argmax) at each lag and plot the ACF against $\\theta$, as in DGE's figures.",
        "Robustness checks: drop October 1987, split the sample in two, and repeat on 1992–present.",
        "Estimate $d$ for $|r_t|$ and $\\log r_t^2$ (with an offset for zero returns) by GPH and local Whittle with $m=T^{0.5}, T^{0.6}, T^{0.7}$, and report standard errors.",
        "Debate extension: detect mean shifts in $|r_t|$ (for example by binary segmentation on the mean), remove the fitted piecewise-constant level, and re-estimate $d$. Compare with the Granger–Hyung argument."
      ],
      "deliverables": [
        "Reproducible notebook with the data download script, exact sample dates and fixed choices (ACF estimator, demeaning, bands)",
        "Figures: ACF of $r$, $|r|$, $r^2$ to lag 3,000; ACF of $|r|^\\theta$ against $\\theta$ at the selected lags",
        "Table: $\\theta^*$ by lag; $\\hat d$ by estimator, bandwidth and subsample; break-adjusted $\\hat d$",
        "Discrepancy write-up (1–2 pages) comparing each headline number with DGE, attributing differences to data (CRSP VW total return vs S&P price index, dates), method (ACF estimator, bands) or genuine instability, and quantifying each attribution where possible"
      ],
      "acceptance": [
        "The fraction of return autocorrelations at lags 1–100 outside ±1.96/√T is reported, together with lag-1 autocorrelations for the full sample and both halves.",
        "The ACF of |r| is positive and outside the 95% band for at least the first 1,000 lags in the 1928–1991 sample. The first lag at which it enters the band is reported and compared with DGE's figure of about 2,700.",
        "θ* is reported at lags 1, 10 and 100. Any θ* outside [0.75, 1.25] is explained in the discrepancy write-up.",
        "GPH and local Whittle estimates of d are reported with standard errors for at least three bandwidths and two subsamples, plus at least one break-adjusted estimate.",
        "All data are public, and download dates and versions are recorded."
      ],
      "extensions": [
        "Fit an asymmetric power ARCH with the power parameter estimated, as DGE propose, and compare the estimated power with θ*.",
        "Repeat the analysis on Binance BTCUSDT daily or hourly returns (data.binance.vision) and contrast the crypto memory profile with US equities."
      ]
    }
  ],
  "problems": [
    {
      "id": "fml-fracdiff-x1",
      "title": "Fractional-difference weights by hand",
      "points": 9,
      "difficulty": 1,
      "source": {
        "label": "López de Prado (2018), Advances in Financial Machine Learning, ch. 5 (the method: binomial expansion and weights)",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>The weights of $(1-B)^d$ satisfy $\\omega_0=1$, $\\omega_k=-\\omega_{k-1}\\frac{d-k+1}{k}$. Take $d=0.5$ and the last five log prices $X_{t-4},\\dots,X_t=4.600,\\ 4.610,\\ 4.605,\\ 4.620,\\ 4.630$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute $\\omega_0,\\dots,\\omega_4$ and the partial sum $S_4=\\sum_{k=0}^4\\omega_k$. Verify $S_4$ with the product formula $S_L=\\prod_{k=1}^L(1-d/k)$.",
          "hints": [
            "$\\omega_2=-\\omega_1(d-1)/2$."
          ],
          "solution": "<p>$\\omega_1=-0.5$; $\\omega_2=-(-0.5)(-0.5)/2=-0.125$; $\\omega_3=-(-0.125)(-1.5)/3=-0.0625$; $\\omega_4=-(-0.0625)(-2.5)/4=-0.0390625$. $S_4=1-0.5-0.125-0.0625-0.0390625=0.2734375$. Product: $0.5\\times0.75\\times0.8\\overline3\\times0.875=0.2734375$. ✓</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Four weights correct"
            },
            {
              "pts": 1,
              "item": "$S_4=0.2734$"
            },
            {
              "pts": 1,
              "item": "Product-formula check"
            }
          ]
        },
        {
          "label": "b",
          "points": 2,
          "prompt": "Compute the width-4 fractionally differenced value $\\tilde X_t=\\sum_{k=0}^4\\omega_kX_{t-k}$. What fraction of it comes from the level term $S_4X_t$?",
          "hints": [
            "Pair each weight with the right lag: $\\omega_0$ with $X_t=4.630$."
          ],
          "solution": "<p>$\\tilde X_t=4.630-0.5(4.620)-0.125(4.605)-0.0625(4.610)-0.0390625(4.600)=1.2766$. The level term is $S_4X_t=0.2734\\times4.630=1.2660$, so 99% of the value is a scaled price level and only $0.0106$ comes from recent price changes. With only four weights the filter has not differenced much at all.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Value ≈ 1.2766"
            },
            {
              "pts": 1,
              "item": "Level share ≈ 99% with interpretation"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Explain (i) why all $\\omega_k$, $k\\ge1$, are negative for $0\\lt d\\lt1$; (ii) what $\\sum_{k=0}^\\infty\\omega_k=0$ implies and why truncation spoils it; (iii) how fast $|\\omega_k|$ decays, and compare the asymptotic value at $k=4$ with the exact one.",
          "hints": [
            "$|\\omega_k|\\sim k^{-d-1}/|\\Gamma(-d)|$, $\\Gamma(-0.5)=-2\\sqrt\\pi$."
          ],
          "solution": "<p>(i) $\\omega_1=-d\\lt0$, and for $k\\ge2$ the factor $-(d-k+1)/k=(k-1-d)/k\\gt0$ preserves the sign. (ii) $\\sum\\omega_k=(1-1)^d=0$: the infinite filter annihilates a constant, so it removes the level and can produce a stationary series. A truncated filter sums to $S_L\\gt0$, so it keeps a loading $S_L$ on the level. Here it is 0.27, which is why (b) is mostly level. (iii) $|\\omega_k|\\sim k^{-d-1}/|\\Gamma(-d)|$ decays hyperbolically, not geometrically; that long tail is the memory. At $k=4$: $4^{-1.5}/(2\\sqrt\\pi)=0.0353$ against the exact $0.0391$. The approximation is already within about 10%.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Sign argument"
            },
            {
              "pts": 1,
              "item": "Sum-to-zero vs truncated $S_L\\gt0$ level loading"
            },
            {
              "pts": 1,
              "item": "Hyperbolic decay and the $k=4$ comparison"
            }
          ]
        }
      ],
      "takeaway": "The weights are $1,-d$, and then a slowly decaying negative tail. They sum to zero only in the limit, so every truncated filter keeps a level loading $S_L$. With very few weights it is mostly a scaled price."
    },
    {
      "id": "fml-fracdiff-x2",
      "title": "FFD window width, level loading and warm-up cost",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "López de Prado (2018), Advances in Financial Machine Learning, ch. 5 (fixed-width window fracdiff)",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>FFD keeps the weights with $|\\omega_k|\\ge\\tau$ and applies them at every $t$; the width $L$ is the last kept lag. Use $|\\omega_k|\\approx k^{-d-1}/|\\Gamma(-d)|$ and $S_L\\approx L^{-d}/\\Gamma(1-d)$, with $\\Gamma(-0.35)=-3.957$, $\\Gamma(0.65)=1.385$, $\\Gamma(-0.5)=-3.545$, $\\Gamma(0.5)=1.772$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Derive $L\\approx\\big(\\tau\\,|\\Gamma(-d)|\\big)^{-1/(1+d)}$ and evaluate it for $d=0.35$ and $d=0.5$ at $\\tau=10^{-4}$ and $\\tau=10^{-5}$. How does $L$ scale when $\\tau$ falls tenfold?",
          "hints": [
            "Solve $k^{-d-1}/|\\Gamma(-d)|=\\tau$ for $k$."
          ],
          "solution": "<p>Setting $k^{-(1+d)}/|\\Gamma(-d)|=\\tau$ gives $L\\approx(\\tau|\\Gamma(-d)|)^{-1/(1+d)}$.</p>\n<ul><li>$d=0.35$: $\\tau=10^{-4}$: $(3.957\\times10^{-4})^{-1/1.35}\\approx332$; $\\tau=10^{-5}$: $\\approx1825$.</li><li>$d=0.5$: $\\tau=10^{-4}$: $(3.545\\times10^{-4})^{-2/3}\\approx200$; $\\tau=10^{-5}$: $\\approx927$.</li></ul>\n<p>Exact counts from the recursion are 331, 1825, 199 and 926. A tenfold fall in $\\tau$ multiplies $L$ by $10^{1/(1+d)}$: 5.5 for $d=0.35$ and 4.6 for $d=0.5$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Derivation"
            },
            {
              "pts": 2,
              "item": "Four widths (≈331, 1825, 199, 926)"
            },
            {
              "pts": 1,
              "item": "Scaling factor $10^{1/(1+d)}$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "For each case compute the level loading $S_L$ and the warm-up in years of daily data (252 days a year).",
          "hints": [
            "$S_L\\approx L^{-d}/\\Gamma(1-d)$."
          ],
          "solution": "<table><thead><tr><th>$d$</th><th>$\\tau$</th><th>$L$</th><th>$S_L$</th><th>Warm-up (years)</th></tr></thead>\n<tbody><tr><td>0.35</td><td>$10^{-4}$</td><td>331</td><td>0.095</td><td>1.3</td></tr>\n<tr><td>0.35</td><td>$10^{-5}$</td><td>1825</td><td>0.052</td><td>7.2</td></tr>\n<tr><td>0.5</td><td>$10^{-4}$</td><td>199</td><td>0.040</td><td>0.8</td></tr>\n<tr><td>0.5</td><td>$10^{-5}$</td><td>926</td><td>0.019</td><td>3.7</td></tr></tbody></table>\n<p>The asymptotic $S_L$ agrees with the exact partial sums to three decimals. Halving the level loading costs roughly a fivefold longer warm-up.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Correct $S_L$ values"
            },
            {
              "pts": 1,
              "item": "Warm-up years"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Equity critique: in a US universe, many names have fewer than four years of listed history. Discuss what $\\tau=10^{-5}$ does to the sample, and why $\\tau$ must not be tuned on backtest results.",
          "hints": [
            "Which names can have the feature, and which period does each name's model train on?"
          ],
          "solution": "<p>At $\\tau=10^{-5}$ and $d=0.35$, a name needs 7.2 years of history before the feature exists. Recent IPOs, spin-offs and many small caps are then excluded or need imputation. The covered universe skews toward old, large survivors, which is a selection bias correlated with size and with returns. Within each name, the first $L$ observations are lost, which changes the training period. Tuning $\\tau$ on backtest performance therefore selects the sample as well as the feature: it is look-ahead and multiple testing. Fix $\\tau$ in advance from data frequency and history length (for example $10^{-4}$ for daily data), report $L$ and coverage, and count any search over $(d,\\tau)$ as trials.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Universe/coverage selection bias from long warm-up"
            },
            {
              "pts": 1,
              "item": "Training-window change and look-ahead/multiple testing"
            },
            {
              "pts": 1,
              "item": "Concrete policy (fix $\\tau$ ex ante, report $L$ and coverage)"
            }
          ]
        }
      ],
      "takeaway": "FFD width scales as $\\tau^{-1/(1+d)}$ and the level loading as $L^{-d}$. Small thresholds buy little extra differencing at the cost of years of warm-up and a biased universe."
    },
    {
      "id": "fml-fracdiff-x3",
      "title": "FFD of a random walk: how long until the unit root shows?",
      "points": 14,
      "difficulty": 3,
      "source": {
        "label": "López de Prado (2018), AFML ch. 5; Hosking (1981), Fractional differencing, Biometrika 68(1)",
        "url": "https://doi.org/10.1093/biomet/68.1.165",
        "relation": "motivated by"
      },
      "stem": "<p>Let $X_t=X_{t-1}+\\varepsilon_t$ with i.i.d. $\\varepsilon_t$ of variance $\\sigma^2$, and apply FFD with weights $\\omega_0,\\dots,\\omega_L$ and partial sums $S_j=\\sum_{k=0}^j\\omega_k$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that $\\tilde X_t=S_LX_{t-L}+\\sum_{j=0}^{L-1}S_j\\varepsilon_{t-j}$. Conclude that $\\tilde X$ is I(1) for any $d\\lt1$, and give the variance $V_L\\sigma^2$ of the stationary part.",
          "hints": [
            "Write $X_{t-k}=X_{t-L}+\\sum_{j=k}^{L-1}\\varepsilon_{t-j}$ and swap the order of summation."
          ],
          "solution": "<p>Substituting $X_{t-k}=X_{t-L}+\\sum_{j=k}^{L-1}\\varepsilon_{t-j}$:</p>\n$$\\tilde X_t=\\sum_{k=0}^L\\omega_kX_{t-L}+\\sum_{k=0}^{L}\\omega_k\\sum_{j=k}^{L-1}\\varepsilon_{t-j}=S_LX_{t-L}+\\sum_{j=0}^{L-1}\\Big(\\sum_{k=0}^{j}\\omega_k\\Big)\\varepsilon_{t-j}=S_LX_{t-L}+\\sum_{j=0}^{L-1}S_j\\varepsilon_{t-j}.$$\n<p>The second term is a finite moving average, so it is stationary with variance $\\sigma^2V_L$, $V_L=\\sum_{j=0}^{L-1}S_j^2$. The first is the random walk scaled by $S_L\\gt0$, so $\\tilde X$ is still I(1) for any truncated filter with $d\\lt1$. (A numerical check on a simulated path reproduces $\\tilde X_t$ to machine precision.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Substitution"
            },
            {
              "pts": 1,
              "item": "Exchange of sums giving $S_j$ weights"
            },
            {
              "pts": 1,
              "item": "I(1) conclusion"
            },
            {
              "pts": 1,
              "item": "$V_L=\\sum S_j^2$"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "For $d=0.35$, $\\tau=10^{-4}$: $L=331$, $S_L=0.0947$, $V_L=9.24$. Over a sample of length $T$, a demeaned random walk has expected sample variance $\\sigma^2T/6$. Find the sample length $T^*$ at which the I(1) component's sample variance equals the stationary part's variance, in years of daily data. Repeat for $d=0.5$ ($L=199$, $S_L=0.0400$, $V_L=2.75$).",
          "hints": [
            "Solve $S_L^2T/6=V_L$."
          ],
          "solution": "<p>$T^*=6V_L/S_L^2$. For $d=0.35$: $6\\times9.24/0.0947^2=6{,}180$ days, about <strong>24.5 years</strong>. For $d=0.5$: $6\\times2.75/0.0400^2=10{,}300$ days, about <strong>41 years</strong>. On typical samples of 5–20 years, the stationary moving average dominates the variance of the FFD series, so it looks stationary even though it is not.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Equation $T^*=6V_L/S_L^2$"
            },
            {
              "pts": 2,
              "item": "≈ 6,180 days (24.5 y) and ≈ 10,300 days (41 y)"
            },
            {
              "pts": 1,
              "item": "Interpretation for typical sample lengths"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Explain why an ADF test on $\\tilde X$ rejects the unit root on a 10-year daily sample, and why that rejection is not evidence that $\\tilde X$ is stationary.",
          "hints": [
            "What does the process look like to a test: a small unit-root component plus a large stationary component?"
          ],
          "solution": "<p>$\\tilde X$ is a small random walk plus a large stationary component. In first differences this is an MA process with a root close to $-1$: the unit root is almost cancelled. ADF regressions with a few lags are badly oversized in exactly this case (Schwert's 1989 Monte Carlo evidence). At $T\\ll T^*$ the sample path behaves like the stationary MA, so the test rejects. The rejection reflects low power against a near-cancelled unit root in a finite sample. It does not show that the series is I(0). As $T$ grows past $T^*$ the random walk dominates and rejections disappear, so the \"minimum $d$\" rises with sample length.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Near-cancelling MA root / small unit-root component"
            },
            {
              "pts": 1,
              "item": "ADF size distortion in this setting"
            },
            {
              "pts": 1,
              "item": "Rejection is finite-sample; $d^*$ depends on $T$"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Critique the use of $\\operatorname{corr}(\\tilde X,X)$ as evidence that FFD \"preserves memory\". Simulation with $d=0.35$, $\\tau=10^{-4}$ gives an average correlation of 0.76 at $T=1{,}000$, 0.85 at $T=6{,}000$ and 0.97 at $T=50{,}000$. Explain the trend and suggest a better criterion.",
          "hints": [
            "Both series share the I(1) component, and the MA part also loads on the most recent shocks in $X_t$."
          ],
          "solution": "<p>Two effects drive the correlation. The MA part loads most on the recent shocks, which are also part of $X_t$. And $\\tilde X$ contains $S_LX_{t-L}$, a scaled copy of the level whose share of the sample variance grows linearly in $T$. As $T\\to\\infty$ the shared random walk dominates both series and the correlation goes to 1 for any $d\\lt1$ and any truncation. High correlation is mechanical; it measures how long the sample is, not how much useful memory is kept. A better criterion: the out-of-sample predictive gain of the feature under purged CV, relative to returns and to standard level-based characteristics.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Shared I(1) component and recent shocks drive the correlation"
            },
            {
              "pts": 1,
              "item": "Correlation → 1 with $T$, so it is mechanical"
            },
            {
              "pts": 1,
              "item": "Predictive-value criterion"
            }
          ]
        }
      ],
      "takeaway": "FFD of a random walk is the scaled random walk $S_LX_{t-L}$ plus a moving average with variance $\\sigma^2\\sum S_j^2$. The unit root only becomes visible after about $6\\sum S_j^2/S_L^2$ observations, decades for usual settings."
    },
    {
      "id": "fml-fracdiff-x4",
      "title": "ARFIMA(0,d,0): hyperbolic autocorrelation and the cost of long memory",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Hosking (1981), Fractional differencing, Biometrika 68(1); Corsi (2009), A simple approximate long-memory model of realized volatility, J. Financial Econometrics 7(2)",
        "url": "https://doi.org/10.1093/biomet/68.1.165",
        "relation": "motivated by"
      },
      "stem": "<p>A stationary ARFIMA$(0,d,0)$ process $(1-B)^dx_t=\\varepsilon_t$, $0\\lt d\\lt\\tfrac12$, has autocorrelations</p>\n$$\\rho_k=\\frac{\\Gamma(k+d)\\,\\Gamma(1-d)}{\\Gamma(k-d+1)\\,\\Gamma(d)}.$$\n<p>Take $d=0.3$, a typical estimate for log realised volatility. Use $\\Gamma(0.7)=1.2981$, $\\Gamma(0.3)=2.9916$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Derive $\\rho_1=d/(1-d)$ and the recursion $\\rho_k=\\rho_{k-1}\\frac{k-1+d}{k-d}$, and compute $\\rho_1,\\rho_2$. Show that $\\rho_k\\sim\\frac{\\Gamma(1-d)}{\\Gamma(d)}k^{2d-1}$.",
          "hints": [
            "$\\Gamma(z+1)=z\\Gamma(z)$. For the asymptote use $\\Gamma(k+a)/\\Gamma(k+b)\\sim k^{a-b}$."
          ],
          "solution": "<p>$\\rho_1=\\frac{\\Gamma(1+d)\\Gamma(1-d)}{\\Gamma(2-d)\\Gamma(d)}=\\frac{d\\Gamma(d)\\Gamma(1-d)}{(1-d)\\Gamma(1-d)\\Gamma(d)}=\\frac d{1-d}$. The ratio $\\rho_k/\\rho_{k-1}=\\frac{\\Gamma(k+d)}{\\Gamma(k-1+d)}\\cdot\\frac{\\Gamma(k-d)}{\\Gamma(k-d+1)}=\\frac{k-1+d}{k-d}$. For $d=0.3$: $\\rho_1=0.4286$ and $\\rho_2=0.4286\\times1.3/1.7=0.3277$. Asymptotically $\\Gamma(k+d)/\\Gamma(k+1-d)\\sim k^{2d-1}$, so $\\rho_k\\sim Ck^{2d-1}$ with $C=\\Gamma(0.7)/\\Gamma(0.3)=0.4339$: $\\rho_k\\approx0.434\\,k^{-0.4}$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\rho_1$ derivation"
            },
            {
              "pts": 1,
              "item": "Recursion"
            },
            {
              "pts": 1,
              "item": "Values 0.4286, 0.3277"
            },
            {
              "pts": 1,
              "item": "Asymptotic $Ck^{2d-1}$ with $C\\approx0.434$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Compute $\\rho_{50}$ from the asymptote, and compare it with an AR(1) with the same lag-1 autocorrelation. Relate the decay to the Hurst exponent and to the behaviour of the spectral density near frequency zero.",
          "hints": [
            "$50^{-0.4}=0.2091$."
          ],
          "solution": "<p>$\\rho_{50}\\approx0.434\\times0.2091=0.0907$ (exact recursion: 0.0907). AR(1) with $\\phi=0.4286$: $\\phi^{50}\\approx4\\times10^{-19}$. The ARFIMA autocorrelation decays hyperbolically, the AR(1) geometrically. The sum $\\sum\\rho_k$ diverges because $2d-1\\gt-1$, which is long memory. Equivalently, $H=d+\\tfrac12=0.8$ (persistent), and the spectral density diverges at the origin as $f(\\lambda)\\sim c|\\lambda|^{-2d}=c|\\lambda|^{-0.6}$, which is what the GPH regression estimates.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\rho_{50}\\approx0.091$ vs ≈ 0 for AR(1)"
            },
            {
              "pts": 1,
              "item": "$H=0.8$"
            },
            {
              "pts": 1,
              "item": "Spectral pole $|\\lambda|^{-2d}$"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "The variance ratio $\\mathrm{VR}(n)=n\\operatorname{Var}(\\bar x_n)/\\gamma_0=1+2\\sum_{k=1}^{n-1}(1-k/n)\\rho_k$. Using the asymptote, show that $\\mathrm{VR}(n)\\approx\\frac{\\Gamma(1-d)}{\\Gamma(d)}\\frac{n^{2d}}{d(2d+1)}$. Evaluate it at $n=250$ and give the effective sample size. Why does this matter when you normalise a long-memory feature (realised vol, volume, spread) cross-sectionally or over time?",
          "hints": [
            "Replace the sum by $\\int_0^n(1-k/n)k^{2d-1}dk=n^{2d}\\big(\\frac1{2d}-\\frac1{2d+1}\\big)$. $250^{0.6}=27.46$."
          ],
          "solution": "<p>$2\\sum(1-k/n)\\rho_k\\approx2C\\int_0^n(1-k/n)k^{2d-1}dk=2Cn^{2d}\\frac{1}{2d(2d+1)}=\\frac{C\\,n^{2d}}{d(2d+1)}$, and this term dominates the leading 1. At $n=250$: $0.434\\times27.46/(0.3\\times1.6)=24.8$ (the exact sum also gives 24.8; a simulation gives 24.3). Effective sample size: $250/24.8\\approx10$. A year of daily observations of log realised volatility estimates its mean about as well as 10 independent observations would. Trailing-mean normalisations (z-scores of volatility or volume against a one-year mean) are therefore very noisy and slowly drifting, and standard errors that assume short memory are far too small.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Integral approximation to the stated form"
            },
            {
              "pts": 1,
              "item": "VR ≈ 24.8, ESS ≈ 10"
            },
            {
              "pts": 1,
              "item": "Consequence for normalisation/inference"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Critique: HAR models of realised volatility (daily, weekly, monthly averages) fit the same data about as well as ARFIMA. Explain why, and what that implies for claiming that volatility \"has $d=0.3$\".",
          "hints": [
            "A sum of a few AR components with different persistence can mimic a power law over a finite range of lags."
          ],
          "solution": "<p>HAR is a restricted AR(22): a combination of three components with time scales of 1, 5 and 22 days. A few exponentials with geometrically spaced time scales can approximate a power-law decay over a finite range of lags. Over 1–100 days the two autocorrelation functions are nearly indistinguishable, although HAR has short memory asymptotically. With finite samples, breaks and regime shifts (which also create spurious long memory), \"$d=0.3$\" is best read as a convenient description of persistence over the horizons that matter, not as a structural parameter. Choose between the models on out-of-sample forecast loss.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Mixture of time scales mimics hyperbolic decay over a finite range"
            },
            {
              "pts": 1,
              "item": "Implication: $d$ descriptive, choose by forecasting performance"
            }
          ]
        }
      ],
      "takeaway": "Long memory means hyperbolic autocorrelation $\\rho_k\\approx0.43k^{-0.4}$ at $d=0.3$. It is expensive statistically: a year of daily data has an effective sample size of about 10 for estimating the mean."
    },
    {
      "id": "fml-fracdiff-x5",
      "title": "What is an FFD feature in a cross-sectional equity model?",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "López de Prado (2018), Advances in Financial Machine Learning, ch. 5 (FFD implementation, maximum memory preservation)",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>Write log price $X_t$ and returns $r_t=X_t-X_{t-1}$. Use FFD with $d=0.4$, $\\tau=10^{-4}$, which gives $L=281$ and $S_L=0.0704$. Partial sums are $S_j=\\prod_{k=1}^j(1-d/k)$: $S_1=0.600$, $S_5=0.344$, $S_{21}=0.198$, $S_{63}=0.128$, $S_{252}=0.0735$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that $\\tilde X_t=S_LX_t+\\sum_{j=0}^{L-1}(S_j-S_L)\\,r_{t-j}$. Interpret both terms.",
          "hints": [
            "Write $X_{t-k}=X_t-\\sum_{j=0}^{k-1}r_{t-j}$ and swap the sums: $\\sum_{k=j+1}^L\\omega_k=S_L-S_j$."
          ],
          "solution": "<p>Substituting $X_{t-k}=X_t-\\sum_{j=0}^{k-1}r_{t-j}$:</p>\n$$\\tilde X_t=\\sum_{k=0}^L\\omega_kX_t-\\sum_{j=0}^{L-1}r_{t-j}\\sum_{k=j+1}^{L}\\omega_k=S_LX_t-\\sum_{j=0}^{L-1}(S_L-S_j)r_{t-j}=S_LX_t+\\sum_{j=0}^{L-1}(S_j-S_L)r_{t-j}.$$\n<p>Term 1 is the <em>current</em> log price level with a small weight $S_L$. Term 2 is a weighted sum of past returns with positive, slowly declining weights $S_j-S_L$, starting at $1-S_L\\approx0.93$ on today's return. So an FFD feature is \"a little log price plus a long, front-loaded momentum signal\".</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Correct derivation"
            },
            {
              "pts": 1,
              "item": "Level term interpretation"
            },
            {
              "pts": 1,
              "item": "Return-weighting interpretation (front-loaded momentum)"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Treat returns as i.i.d. (i) Compute the ratio of the weights on lag 21 and lag 252 to the weight on lag 0. (ii) Of the variance of the return part, 60% comes from lags 0–4 and 34% from lag 0 alone (numerical summation). The correlation of the return part with the trailing 1-day, 5-day, 21-day and 252-day returns is 0.58, 0.71, 0.75 and 0.52. Show how the 1-day correlation follows from the weights, and say which standard equity characteristic the feature most resembles.",
          "hints": [
            "With i.i.d. returns, the correlation with $r_t$ is $(S_0-S_L)/\\sqrt{\\sum_j(S_j-S_L)^2}$."
          ],
          "solution": "<p>(i) $(S_{21}-S_L)/(1-S_L)=(0.198-0.070)/0.930=0.137$ and $(S_{252}-S_L)/(1-S_L)=0.003/0.930=0.0034$. A one-month-old return gets about 14% of today's weight; a one-year-old return gets almost none.</p>\n<p>(ii) $\\operatorname{corr}(\\text{part},r_t)=\\frac{1-S_L}{\\sqrt{\\sum(S_j-S_L)^2}}$. Since lag 0 contributes 34% of the variance, the correlation is $\\sqrt{0.34}=0.58$. The correlation peaks at about one month (0.75), so the return part behaves like a past-month return, the <strong>short-term reversal</strong> characteristic, with extra weight on the last few days. The level part is a log-price (nominal price) characteristic.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Weight ratios 0.137 and 0.0034"
            },
            {
              "pts": 1,
              "item": "Derives 0.58 from the variance share"
            },
            {
              "pts": 2,
              "item": "Identifies short-term reversal / 1-month return and the price-level component"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Critique the claim that FFD adds \"memory\" to a cross-sectional equity model. What should the evaluation control for, and what does the level term do cross-sectionally?",
          "hints": [
            "Two stocks with identical returns but prices of 10 and 1,000 USD."
          ],
          "solution": "<p>Most of the feature's variance is recent returns, so it is largely a re-weighted short-term reversal or momentum signal. Any apparent alpha must be shown to be incremental to 1-month reversal, 12-1 momentum, 52-week-high distance and moving-average gaps. Use feature importance on clustered features, or residualise the feature on these characteristics. The level term $S_LX_t$ differs across names by $S_L\\Delta\\log P$: for prices of 10 and 1,000 USD, $0.0704\\times\\ln100=0.32$, about ten times the standard deviation of the return part at 2% daily volatility ($0.02\\sqrt{\\sum(S_j-S_L)^2}\\approx0.032$). Without cross-sectional normalisation the feature sorts stocks by nominal price, which is a low-price or small-cap tilt, and splits change it. Normalise or remove the level term, and test against these baselines out of sample under purged CV.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Overlap with existing return characteristics; need for incremental test"
            },
            {
              "pts": 1,
              "item": "Level offset 0.32 and the nominal-price tilt"
            },
            {
              "pts": 1,
              "item": "Concrete remedy (normalise, residualise, purged CV)"
            }
          ]
        }
      ],
      "takeaway": "Algebraically, FFD is $S_L\\times$ log price plus a front-loaded weighted sum of past returns. In a cross-section it behaves like short-term reversal plus a nominal-price tilt, so test it against those characteristics before crediting it with memory."
    },
    {
      "id": "fml-fracdiff-x6",
      "title": "Expanding windows drift; unadjusted splits echo for a year",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "López de Prado (2018), Advances in Financial Machine Learning, ch. 5 (expanding window vs fixed-width window)",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>Take $d=0.4$ and partial sums $S_j=\\prod_{k=1}^j(1-d/k)$, with $S_9=0.2752$, $S_{21}=0.1976$, $S_{63}=0.1278$, $S_{99}=0.1067$, $S_{252}=0.0735$, $S_{999}=0.0424$. FFD with $\\tau=10^{-4}$ has $L=281$, $S_L=0.0704$, and its stationary part has standard deviation $0.048$ when daily volatility is 2%.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Apply the expanding-window fractional difference $\\tilde X_t=\\sum_{k=0}^{t-1}\\omega_kX_{t-k}$ to a constant log price $X\\equiv\\ln50=3.912$. Give $\\tilde X_t$ for $t=1,10,100,1000$, and the FFD value. What does this show?",
          "hints": [
            "For a constant input, the output is the constant times the sum of the weights used."
          ],
          "solution": "<p>$\\tilde X_t=3.912\\,S_{t-1}$: $t=1$: $3.912$; $t=10$: $3.912\\times0.2752=1.076$; $t=100$: $3.912\\times0.1067=0.417$; $t=1000$: $3.912\\times0.0424=0.166$. FFD: $3.912\\times0.0704=0.275$ at every $t$. The expanding filter produces a downward-drifting series from an input that never changes: its mean depends on $t$ because each point uses a different filter. It cannot be computed consistently in live trading without recomputing all history. FFD applies the same filter everywhere and so has a constant offset.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Values 3.912, 1.076, 0.417, 0.166"
            },
            {
              "pts": 1,
              "item": "FFD constant 0.275"
            },
            {
              "pts": 1,
              "item": "Interpretation: time-varying filter means spurious drift"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "A 2:1 split is left unadjusted, so $X$ drops by $\\ln2$ on day $s$. Show that the FFD response $k$ days later is $-\\ln2\\cdot S_{\\min(k,L)}$. Evaluate it at $k=0,21,63,252$ and in the long run, and express the size in units of the feature's stationary standard deviation.",
          "hints": [
            "FFD is linear: the response to a unit step is the cumulative sum of the weights."
          ],
          "solution": "<p>The input is $-\\ln2\\cdot\\mathbb 1\\{t\\ge s\\}$. By linearity $\\tilde X_{s+k}$ shifts by $-\\ln2\\sum_{j=0}^{\\min(k,L)}\\omega_j=-\\ln2\\cdot S_{\\min(k,L)}$. Values: $k=0$: $-0.693$ (14 sd); $k=21$: $-0.137$ (2.8 sd); $k=63$: $-0.089$ (1.8 sd); $k=252$: $-0.051$ (1.1 sd); for $k\\ge281$ it stays at $-\\ln2\\cdot S_L=-0.049$ (1.0 sd) permanently. One unadjusted split contaminates the feature for more than a year and leaves a permanent offset.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Step response is $S_k$ by linearity"
            },
            {
              "pts": 2,
              "item": "Values −0.693, −0.137, −0.089, −0.051, −0.049"
            },
            {
              "pts": 1,
              "item": "Standardised magnitudes (≈14, 2.8, 1.8, 1.1, 1.0 sd)"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Explain what input series FFD must be applied to in an equity panel, and critique using vendor \"adjusted close\" for it.",
          "hints": [
            "Splits, dividends and retroactive adjustment factors."
          ],
          "solution": "<p>Apply FFD to a continuous total-return log-price index per name, adjusted for splits <em>and</em> dividends. Otherwise every split or dividend is filtered as a price move, with the slowly decaying echo of (b) (a dividend is a smaller step of size $\\ln(1-\\text{div}/P)$). Vendor adjusted closes rescale history multiplicatively at each new event. In log terms that shifts all past $X$ by a constant, which changes past FFD values by $S_L\\times$ constant, so features from an old download differ from a new one. For point-in-time research, build the total-return index from the corporate-action history as known at each date, or note that log-constant shifts only move the $S_L$-weighted level term, and remove that term by cross-sectional normalisation.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Total-return, split- and dividend-adjusted log index per name"
            },
            {
              "pts": 1,
              "item": "Retroactive adjustment shifts FFD by $S_L\\times$ constant (look-ahead/irreproducibility)"
            },
            {
              "pts": 1,
              "item": "Point-in-time remedy or level-term normalisation"
            }
          ]
        }
      ],
      "takeaway": "An expanding window turns a constant into a drifting series, and FFD's response to a step is $S_k$, which decays like $k^{-d}$. Feed FFD a clean, point-in-time total-return index, or a single split will echo through the feature for a year."
    }
  ]
}
);
