LAB.extend("fml-data-structures", {
  "questions": [
    {
      "id": "fml-ds-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Treat the tick-imbalance-bar rule as a dynamical system. Let trade signs be i.i.d. with $\\mathbb{P}[b_t=1]=(1+\\delta)/2$, so the signed flow $\\theta_T=\\sum_{t\\le T} b_t$ has drift $\\delta$ and variance $1-\\delta^2$ per tick. Suppose the sign estimate is exact ($\\hat\\delta=\\delta$) and the current expected bar length is $E=\\mathbb{E}_0[T]$, so the bar closes at the first exit of $\\theta_T$ from $(-c,c)$ with $c=E|\\delta|$.</p>\n<ol>\n<li>Using a diffusion approximation, derive the expected length of the next bar and hence the update map $E \\mapsto g(E)$ that the EWMA of bar lengths tracks on average.</li>\n<li>Show that $g$ has no interior fixed point. Identify the regime in which bar length collapses quickly and the regime in which the map is nearly neutral. What does near-neutrality imply for bars-per-day over months?</li>\n<li>Now let flow become balanced while the estimate is stale, $|\\hat\\delta| \\gt |\\delta| \\approx 0$. Show that bar length can explode.</li>\n<li>Propose a modified close rule whose map has a <em>stable</em> interior fixed point ($|g'(E^*)| \\lt 1$), and say how you would verify it by simulation.</li>\n</ol>",
      "whyItMatters": "Information-driven bars are widely implemented with ad-hoc floors and caps. Knowing the update map tells you whether your bar boundaries reflect order-flow information or merely the history of your own EWMA.",
      "hints": [
        "Think of $\\theta_T$ as a random walk with drift and ask how long it takes to leave a symmetric strip whose half-width is proportional to $E$.",
        "For Brownian motion with drift $\\mu$ and variance $\\sigma^2$ started at 0, the two-sided exit time from $(-c,c)$ satisfies $\\mathbb{E}[\\tau]=\\frac{c}{\\mu}\\tanh\\!\\big(\\frac{\\mu c}{\\sigma^2}\\big)$ (optional stopping on the scale function). Substitute $\\mu=\\delta$, $\\sigma^2=1-\\delta^2$, $c=E\\delta$.",
        "$\\tanh x \\lt 1$ and $\\tanh x \\approx x$ for small $x$: compare $g(E)$ with $E$ below and above $E \\approx (1-\\delta^2)/\\delta^2$. For the stale case use the driftless exit time $c^2/\\sigma^2$ with $c=E|\\hat\\delta|$."
      ],
      "keyPoints": [
        "Exit-time result $\\mathbb{E}[\\tau]=\\frac{c}{\\delta}\\tanh\\!\\big(\\frac{\\delta c}{1-\\delta^2}\\big)$ gives $g(E)=E\\tanh\\!\\big(\\frac{\\delta^2 E}{1-\\delta^2}\\big)$ (a quick simulation with $\\delta=0.1$ matches: $E=50 \\to 23$, $E=1000 \\to 1000$).",
        "$g(E) \\lt E$ for all $E \\gt 0$: no interior fixed point; in the diffusive regime $E \\lesssim (1-\\delta^2)/\\delta^2$ the map is roughly quadratic, $g(E)\\approx \\delta^2E^2/(1-\\delta^2)$, so bars collapse toward the floor.",
        "For $E \\gg 1/\\delta^2$ the map is almost the identity, so first-passage noise makes $\\log E$ wander like a random walk; bars-per-day drifts without any change in the market.",
        "A stale estimate $|\\hat\\delta| \\gt |\\delta|$ puts the exit on the diffusive scale $(E\\hat\\delta)^2/(1-\\delta^2)$, which can be much larger than $E$: explosion. Floors and caps hide this rather than fix it.",
        "A sound rule has a stable fixed point, e.g. a threshold with a diffusive term $|\\theta_T| \\ge |\\hat\\delta|E + \\kappa\\sqrt{E(1-\\hat\\delta^2)}$, or an expected length fixed externally (from dollar volume) instead of fed back from past bar lengths; verify with simulated sign regimes and report the path of $E$."
      ],
      "followUps": [
        "Redo the analysis when $\\hat\\delta$ is a finite-span EWMA: how does estimator noise enter $g$, and what span makes it smaller than the drift term?",
        "For volume imbalance bars with heavy-tailed trade sizes (infinite variance), the diffusion approximation fails. What replaces the c-squared exit-time scaling, and does the collapse get faster or slower?"
      ],
      "source": {
        "label": "López de Prado (2018), Advances in Financial Machine Learning (Wiley), ch. 2 (information-driven bars); cf. exercise 2.2",
        "url": "",
        "relation": "motivated by"
      }
    },
    {
      "id": "fml-ds-q2",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>Simulate a Roll (1984) market in trade time: the efficient price moves by $\\varepsilon_t \\sim \\mathcal{N}(0,\\sigma_e^2)$ per trade and each print is at $p_t = m_t + \\tfrac{s}{2}q_t$ with $q_t=\\pm1$ i.i.d. (quote side equals the trade sign). Take $s/\\sigma_e = 4$. <strong>Before running anything</strong>, write down predictions for:</p>\n<ol>\n<li>the lag-1 autocorrelation $\\rho_1(n)$ of tick-bar returns with $n$ trades per bar (closed form), and the smallest $n$ with $|\\rho_1| \\lt 0.05$;</li>\n<li>dollar bars with log-normal trade sizes and the same <em>average</em> number of trades per bar: is $\\rho_1$ different? Is excess kurtosis higher or lower, and does the answer depend on whether price impact per trade scales with trade size?</li>\n<li>AFML exercise 2.2 asks whether dollar bars or dollar-imbalance bars show more serial correlation. Add permanent impact, $m_t = m_{t-1} + \\lambda b_t + \\eta_t$, and close imbalance bars at a <em>fixed</em> threshold $|\\theta_T| \\ge c$. Predict the sign and relative size of $\\rho_1$ for the imbalance bars versus tick bars of equal mean length, and the shape of the return distribution.</li>\n</ol>\n<p>Then run the simulation (a few million trades suffices) and reconcile every prediction that failed.</p>",
      "whyItMatters": "Choosing a bar threshold is a bias–variance decision dominated by microstructure noise at small sizes. Being able to predict the bounce term analytically tells you which diagnostic differences between bar types are mechanical and which are informative.",
      "hints": [
        "A bar return is the sum of efficient increments plus $\\tfrac{s}{2}(q_{\\text{end},k}-q_{\\text{end},k-1})$; consecutive bars share exactly one endpoint quote.",
        "Write $\\operatorname{Cov}(r_k,r_{k-1})$ and $\\operatorname{Var}(r_k)$ for tick bars; for dollar bars, condition on the random trade count per bar and use the law of total variance.",
        "An imbalance bar with a fixed threshold must close on a trade whose sign equals the sign of $\\theta$. So the closing quote is not independent of the bar's direction once signs move the efficient price."
      ],
      "keyPoints": [
        "Tick bars: $\\rho_1(n) = -\\dfrac{s^2/4}{n\\sigma_e^2 + s^2/2}$; with $s/\\sigma_e=4$, $|\\rho_1| \\lt 0.05$ needs $n \\gt 72$ (simulation agrees within sampling error).",
        "Dollar bars at equal mean trade count have essentially the same $\\rho_1$ (it depends on $\\mathbb{E}[n]$); kurtosis effects are second order, $O(1/\\mathbb{E}[n])$: slightly higher than tick bars if impact is size-independent (random trade count adds variance mixing), slightly lower if impact scales with size.",
        "With uninformative signs ($\\lambda=0$) imbalance bars have the same $\\rho_1$ as tick bars of equal mean length, because the shared-endpoint covariance is still $-s^2/4$.",
        "With permanent impact the closing print sits on the side of the imbalance, so the bounce lines up with the bar's efficient move: $\\operatorname{Cov} \\approx -\\tfrac{s}{2}(\\lambda c + \\tfrac{s}{2})$, and $\\rho_1$ is more negative than for tick bars (e.g. about $-0.20$ vs $-0.12$ for $s=4$, $\\lambda=0.3$, $c=9$). Returns are lighter-tailed, closer to bimodal $\\pm\\lambda c$.",
        "Implication: a lower Jarque–Bera or different autocorrelation for imbalance bars can be a mechanical consequence of the close rule, not evidence of better information sampling."
      ],
      "followUps": [
        "Replace i.i.d. quote sides with the Binance aggressor flag and real trade sizes: does the Roll formula still predict the threshold at which bounce becomes negligible?",
        "Derive the Roll spread estimator from dollar-bar returns and compare it with the quoted spread. When does bar-based estimation bias the spread?"
      ],
      "source": {
        "label": "López de Prado (2018), Advances in Financial Machine Learning (Wiley), ch. 2, exercises 2.1(c) and 2.2 (adapted, with Roll 1984)",
        "url": "https://doi.org/10.1111/j.1540-6261.1984.tb03897.x",
        "relation": "adapted from"
      }
    },
    {
      "id": "fml-ds-q3",
      "type": "counterexample",
      "difficulty": 3,
      "prompt": "<p>The module argues that activity clocks remove much of the variance mixing that makes calendar returns fat-tailed. Construct an explicit, economically plausible data-generating process in which <strong>dollar bars produce higher excess kurtosis and stronger volatility clustering than time bars</strong> at the same average number of bars.</p>\n<ol>\n<li>Use a two-regime model: calm (calendar-time probability $1-\\pi$) and stressed ($\\pi$), with variance per unit calendar time $\\sigma_c^2,\\sigma_s^2$ and dollar-volume rates $V_c,V_s$. Derive the excess kurtosis of returns sampled by each clock as a function of these parameters (note that each clock samples the regimes with different frequencies).</li>\n<li>Give the parameter region in which dollar bars lose, and name two real mechanisms that put a market in it (think about volume that carries no information, and liquidity withdrawal that shrinks clips in stress).</li>\n<li>Relate your construction to the empirical finding that volatility clustering survives sampling in volume or transaction time.</li>\n</ol>",
      "whyItMatters": "A default bar choice should be backed by knowing when it fails. Crypto wash trading, index-rebalance prints and liquidity withdrawals are exactly the situations in which activity is a poor proxy for information.",
      "hints": [
        "In a clock with rate $\\kappa$ (units per calendar time), the return per bar has variance $\\sigma^2/\\kappa$ in each regime, and the fraction of bars drawn from a regime is proportional to calendar time times $\\kappa$.",
        "For a Gaussian scale mixture with per-bar variance $w$, kurtosis is $3\\,\\mathbb{E}[w^2]/\\mathbb{E}[w]^2$. Compute it with bar-weighted regime probabilities for $\\kappa \\equiv 1$ (time bars) and $\\kappa = V$ (dollar bars).",
        "Dollar bars win when $\\sigma^2/V$ is more homogeneous across regimes than $\\sigma^2$. They lose when $\\sigma_s^2/V_s$ is far from $\\sigma_c^2/V_c$ in either direction, e.g. $V_s/V_c \\lt 1$ while $\\sigma_s^2/\\sigma_c^2 \\gt 1$, or volume that explodes with no variance."
      ],
      "keyPoints": [
        "Correct mixture algebra: per-bar variance $w_j = \\sigma_j^2/\\kappa_j$ (up to scale) with bar-frequency weights $\\propto \\pi_j\\kappa_j$; excess kurtosis $=3\\big(\\mathbb{E}[w^2]/\\mathbb{E}[w]^2 - 1\\big)$ under those weights.",
        "Dollar bars lose when the dispersion of variance-per-dollar, $\\sigma^2/V$, exceeds the dispersion of variance-per-unit-time: volume that does not scale with information.",
        "Mechanisms: non-informational volume (crypto wash trading, index-rebalance and closing-auction prints, fee-driven splitting) makes some regimes dollar-heavy but variance-light; liquidity withdrawal in stress shrinks volume relative to variance.",
        "Link to evidence: Gillemot, Farmer and Lillo find clustering persists in volume and transaction time, and Jones, Kaul and Lipson find trade count rather than size carries the volatility relation: the activity proxy only captures part of information flow.",
        "Practical consequence: test the clock on your venue, by regime, and consider trade-count or hybrid clocks rather than assuming dollar bars dominate."
      ],
      "followUps": [
        "Extend the model to a continuum of regimes with log-normal variance and volume with correlation rho. For what rho do dollar bars and time bars tie?",
        "Design a diagnostic on Binance data that separates informational from non-informational volume (e.g. self-trade-like patterns, round sizes) and re-test the clock after filtering."
      ],
      "source": {
        "label": "Gillemot, Farmer & Lillo (2006), There's more to volatility than volume, Quantitative Finance 6(5)",
        "url": "https://doi.org/10.1080/14697680600835688",
        "relation": "motivated by"
      }
    },
    {
      "id": "fml-ds-q4",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>AFML exercises 2.4–2.5 compare samples of dollar bars: (i) Bollinger-band crossings with a 5% band, (ii) a symmetric CUSUM filter on returns with $h=0.05$, and (iii) a CUSUM filter on <em>absolute</em> returns with $h=0.05$. They ask which sampled series is least heteroskedastic, judged by a rolling standard deviation. Critique this experimental design.</p>\n<ol>\n<li>Write out what the CUSUM recursion does when $y_t=|r_t|$ and $\\mathbb{E}_{t-1}[y_t]=0$, as typically implemented. Which side ever triggers, and what does an event then mean?</li>\n<li>Explain why a flatter rolling standard deviation of the sampled series is partly a mechanical consequence of the sampling rule in (iii), and to a lesser degree in (ii). Bound the magnitude of the return between consecutive events.</li>\n<li>With a fixed $h$ over a decade in which volatility varies fourfold, how does the event rate behave, and why does that contaminate the comparison?</li>\n<li>Design a non-circular test of whether a sampling scheme produces better-behaved observations <em>for the downstream model</em>.</li>\n</ol>",
      "whyItMatters": "Event filters choose the rows a classifier sees. If the diagnostic used to pick a filter is circular, the choice is arbitrary, and the \"better\" sample may be one in which the labels are mechanically easier.",
      "hints": [
        "With $y_t=|r_t| \\ge 0$ and zero expectation, $S^-_t=\\min(0, S^-_{t-1}+|r_t|)$ stays at 0 forever.",
        "$S^+$ is then cumulative absolute return since the last event, so an event fires each time realised absolute variation crosses $h$: this is a bar rule, not a test.",
        "Measure what the label will see: returns over a fixed forward horizon after each event, at matched event counts, out of sample."
      ],
      "keyPoints": [
        "With $y=|r|$ and $\\mathbb{E}_{t-1}[y]=0$ the downside branch is inert and the filter becomes an \"absolute-variation bar\": events fire whenever $\\sum |r|$ since the last event exceeds $h$.",
        "Between such events $|r_{\\text{event-to-event}}| \\le \\sum|r| \\lt h + |r_{\\text{last}}|$, so sampled returns are nearly homoskedastic by construction; the diagnostic largely measures the rule, not the market.",
        "Signed-return CUSUM with constant $h$ fires more often in high-volatility regimes (and the cumulative move is about $h$ by construction too), so a volatility-scaled $h_t=c\\hat\\sigma_{t-1}$ is needed for regime-comparable event rates.",
        "Bollinger counts depend on band width relative to volatility and re-fire when price hovers near the band; any comparison must hold the number of events fixed.",
        "A fair test evaluates forward-horizon returns or label/feature quality at events, at matched sample sizes and out of sample, e.g. calibration of a simple volatility forecast or downstream classifier log-loss."
      ],
      "followUps": [
        "Is there a version of CUSUM on absolute returns, with a causal estimate of the expected absolute return, that is a genuine volatility-break detector? How does it relate to the structural-break tests of AFML ch. 17?",
        "Derive the expected calendar waiting time between absolute-variation events in a stochastic-volatility model and compare it with the dollar-bar clock."
      ],
      "source": {
        "label": "López de Prado (2018), Advances in Financial Machine Learning (Wiley), ch. 2, exercises 2.4–2.5 (adapted)",
        "url": "",
        "relation": "adapted from"
      }
    },
    {
      "id": "fml-ds-q5",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>VPIN measures order-flow imbalance on equal-volume buckets, with buy and sell volume inferred by bulk volume classification (BVC): bucket buy volume $\\hat V^B = V\\,\\Phi(\\Delta P/\\hat\\sigma_{\\Delta P})$. Its authors argued it signalled rising flow toxicity before the 6 May 2010 flash crash. A critique argued its predictive content is mostly mechanical. Take a position.</p>\n<ol>\n<li>Show from the BVC formula that bucket imbalance $|\\hat V^B - \\hat V^S|/V$ is a monotone function of the bucket's absolute standardised price change. What does that imply about the relation between VPIN, realised volatility and trading intensity in calendar time?</li>\n<li>Explain why conclusions can flip with the trade-classification method, and what a venue with a true aggressor flag (e.g. Binance) lets you test that the original studies could not.</li>\n<li>Design an out-of-sample test of VPIN's <em>incremental</em> predictive power for short-horizon volatility over realised volatility and volume, including how you handle overlapping volume buckets and the calendar-time alignment.</li>\n<li>State where you land and what result would change your mind.</li>\n</ol>",
      "whyItMatters": "VPIN is the most prominent application of the volume clock and of bulk classification. The dispute is a template for checking whether a volume-time indicator adds information beyond the activity that defines the clock.",
      "hints": [
        "$|2\\Phi(x)-1|$ is increasing in $|x|$, so with BVC, imbalance is a transform of absolute return in the bucket.",
        "In calendar time, more buckets complete per hour when volume is high, and high volume co-moves with volatility: control for both before crediting VPIN.",
        "Compare BVC, tick-rule and true-aggressor imbalances on the same buckets; then run predictive regressions with HAC errors on non-overlapping calendar windows."
      ],
      "keyPoints": [
        "BVC implies $|\\hat V^B-\\hat V^S|/V = |2\\Phi(\\Delta P/\\hat\\sigma)-1|$: per-bucket imbalance is a smoothed absolute-return measure, so VPIN co-moves with volatility partly by construction.",
        "The appropriate benchmark is incremental power over lagged realised volatility and trading intensity, measured out of sample; raw correlation with future volatility is not evidence of toxicity.",
        "Classification matters: imbalance from BVC, the tick rule and true aggressor flags can differ systematically, and the critics found VPIN properties depend on it; an aggressor-flag venue allows direct measurement of classification error.",
        "Data provenance and timing (real-time feed versus exchange history, bucket size, sample window) were part of the dispute; a credible replication fixes them in advance.",
        "A defensible position separates \"VPIN is a useful activity-and-volatility summary in volume time\" from \"VPIN measures informed trading\", and states a falsifiable test."
      ],
      "followUps": [
        "On Binance BTCUSDT, compute VPIN with BVC and with the true aggressor flag. Does the difference between them predict anything?",
        "How would you adjust VPIN so that its null distribution under uninformed flow is invariant to volatility?"
      ],
      "source": {
        "label": "Andersen & Bondarenko (2014), VPIN and the Flash Crash, Journal of Financial Markets 17",
        "url": "https://doi.org/10.1016/j.finmar.2013.05.005",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "VPIN, computed in volume time with bulk classification, captures flow toxicity and signalled toxicity-induced volatility ahead of the flash crash; the critique tested a methodology the authors do not advocate.",
          "refs": [
            {
              "label": "Easley, López de Prado & O'Hara (2012) — Flow Toxicity and Liquidity in a High-frequency World, RFS 25(5)",
              "url": "https://doi.org/10.1093/rfs/hhs053"
            },
            {
              "label": "Easley, López de Prado & O'Hara (2011) — The Microstructure of the 'Flash Crash', Journal of Portfolio Management 37(2)",
              "url": "https://doi.org/10.3905/jpm.2011.37.2.118"
            },
            {
              "label": "Easley, López de Prado & O'Hara (2014) — VPIN and the Flash Crash: A Rejoinder, JFM 17",
              "url": "https://doi.org/10.1016/j.finmar.2013.06.007"
            }
          ]
        },
        {
          "position": "VPIN is a poor predictor of short-run volatility once trading intensity is controlled, did not peak before the crash, and its behaviour depends strongly on trade classification.",
          "refs": [
            {
              "label": "Andersen & Bondarenko (2014) — VPIN and the Flash Crash, JFM 17",
              "url": "https://doi.org/10.1016/j.finmar.2013.05.005"
            },
            {
              "label": "Andersen & Bondarenko (2014) — Reflecting on the VPIN Dispute, JFM 17",
              "url": "https://doi.org/10.1016/j.finmar.2013.08.002"
            }
          ]
        },
        {
          "position": "Whether bulk classification is accurate enough is an empirical, venue-specific question that must be settled against trade-level ground truth.",
          "refs": [
            {
              "label": "Easley, López de Prado & O'Hara (2016) — Discerning Information from Trade Data, JFE 120(2)",
              "url": "https://doi.org/10.1016/j.jfineco.2016.01.018"
            },
            {
              "label": "Chakrabarty, Pascual & Shkilko (2015) — Evaluating Trade Classification Algorithms: Bulk Volume Classification versus the Tick Rule and the Lee-Ready Algorithm, JFM 25",
              "url": "https://doi.org/10.1016/j.finmar.2015.06.001"
            }
          ]
        }
      ]
    },
    {
      "id": "fml-ds-q6",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>Bars are a tokenizer for the market. LLM tokenizers aim for tokens of roughly comparable information content, and financial foundation models such as Kronos discretise candlesticks into tokens. Develop the analogy rigorously.</p>\n<ol>\n<li>Define an <em>equal-surprisal bar</em>: close when the cumulative surprisal $\\sum_t -\\log_2 \\hat p(b_t \\mid \\mathcal{F}_{t-1})$ of trade signs under a causal predictive model exceeds a budget of $B$ bits. Show that under an i.i.d. sign model it reduces to tick bars, and relate the number of bars to the ideal code length of the sign sequence (arithmetic coding).</li>\n<li>Explain why per-token loss (perplexity) is <em>not</em> comparable across clocks, and propose the analogue of NLP's bits-per-byte normalisation for comparing models trained on different bar types.</li>\n<li>Identify two leakage channels specific to learned clocks (hint: where is $\\hat p$ fitted, and what does a fixed context window of $K$ tokens cover in calendar time?).</li>\n<li>Specify an evaluation protocol that could convince a sceptic that a learned clock beats dollar bars for one forecasting task.</li>\n</ol>",
      "whyItMatters": "Tokenization is the learned analogue of bar construction. The same evaluation traps (incomparable per-token losses, leakage through the tokenizer) decide whether claims for market foundation models hold up.",
      "hints": [
        "With i.i.d. signs the surprisal per tick is the constant $h(p)$ bits, so the bar closes every $\\lceil B/h(p)\\rceil$ ticks.",
        "Different clocks predict different targets over different calendar spans; normalise the loss to a common unit (per hour, per unit of notional, or per trade) before comparing.",
        "A tokenizer or sign model fitted on the full sample places bar boundaries using future statistics; a K-token context covers more calendar time in quiet markets than in busy ones."
      ],
      "keyPoints": [
        "Equal-surprisal bars generalise imbalance bars: boundaries follow information as defined by a model; under an i.i.d. sign model surprisal is constant and the clock reduces to tick bars; total bars $\\approx$ code length$/B$.",
        "Per-token loss is not comparable across tokenizations; normalise by a clock-independent unit (bits per trade, per unit of notional or per hour), the analogue of bits-per-byte.",
        "Leakage channels: a sign/tokenizer model fitted on the full sample (boundaries depend on future data), and features such as position-in-context that implicitly encode future activity; both require walk-forward fitting.",
        "A fixed context of K tokens covers a variable calendar span; calendar-time features or time-aware positional encodings are needed, and evaluation must be aligned in calendar time.",
        "Protocol: fixed forecasting target in calendar time, walk-forward refitting of clock and model, matched compute and token budgets, a dollar-bar baseline, and a count of all clock variants tried."
      ],
      "followUps": [
        "Could a byte-pair-encoding style merge procedure on discretised (sign, size bucket) trades learn a useful vocabulary of order-flow patterns? How would you test that the merges are not memorising one regime?",
        "What is the information-theoretic content of the Binance aggressor flag relative to the tick rule, in bits per trade?"
      ],
      "source": {
        "label": "Shi et al. (2025), Kronos: A Foundation Model for the Language of Financial Markets, arXiv:2508.02739",
        "url": "https://arxiv.org/abs/2508.02739",
        "relation": "motivated by"
      }
    },
    {
      "id": "fml-ds-q7",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>You run a daily-rebalanced US equity model over about 3,000 names and trade market-on-close. You want intraday activity-based features (dollar-bar realised variance, imbalance, bar counts) from consolidated trades, frozen at a 15:45 decision cutoff. Design the bar specification and data pipeline under these constraints:</p>\n<ul>\n<li>average daily dollar volume spans about four orders of magnitude across names;</li>\n<li>opening and closing auctions print as single large trades, and halts and odd-lot or late reports exist;</li>\n<li>splits, ticker changes and delistings occur throughout the sample, and the universe must be point-in-time;</li>\n<li>bars are asynchronous across names, but the model consumes one cross-sectional snapshot per day;</li>\n<li>a fixed storage and compute budget.</li>\n</ul>\n<p>Specify: the threshold rule and how it is updated; auction and halt handling; the minimum-bars rule for illiquid names; how asynchronous bars are aligned to the cutoff without look-ahead (including the partially built bar); the tests that prove point-in-time correctness; and the evidence that would make you abandon dollar bars for 5-minute time bars in this application.</p>",
      "whyItMatters": "Most published evidence for activity bars comes from single liquid futures or crypto pairs. A cross-section with auctions, halts and four orders of magnitude of liquidity is where design choices, not the bar concept, determine whether features help.",
      "hints": [
        "Start from $D_{j,t}=\\overline{\\mathrm{ADV}}_{j,t-1}/k$ with a trailing window, and decide what happens when a name has fewer than a handful of bars by the cutoff.",
        "Auctions are a different price-formation mechanism: keep them out of the continuous-session clock and model them as separate features.",
        "For alignment, use only bars completed strictly before the cutoff, and record the partial bar as a separate, explicitly labelled feature; test by truncating the trade tape at the cutoff."
      ],
      "keyPoints": [
        "Per-name dollar threshold from trailing ADV (for example $k$ = 50), refreshed on a schedule with past data only and clipped so tiny names still get a minimum number of bars or fall back to time bars with a flag.",
        "Auctions, halts and late or odd-lot prints are excluded from the continuous clock and represented separately; corporate actions are irrelevant to notional but matter for share-based fields.",
        "Cross-sectional snapshot uses the last completed bar before the cutoff, with the partial bar as an explicit feature; staleness (time since last bar) is itself a feature.",
        "Point-in-time tests: truncation at the cutoff leaves features unchanged; the universe includes delisted names; identifiers are permanent IDs, not tickers.",
        "Abandon criterion stated in advance: if dollar-bar features add no out-of-sample IC or net performance over equivalent time-bar features after counting variants, choose the simpler clock."
      ],
      "followUps": [
        "How would you handle names whose closing-auction share of volume is large and rising? Should the threshold be set on continuous-session ADV only?",
        "Propose a cross-sectionally comparable intraday volatility feature that is robust to differences in bar counts across names."
      ],
      "source": {
        "label": "Original design question building on AFML ch. 2 and this module's open question on cross-sectional clocks",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "fml-ds-q8",
      "type": "derive",
      "difficulty": 2,
      "prompt": "<p>An equal-weighted, monthly-rebalanced decile long–short backtest is built from a data source in which performance-related delisting returns are missing; delisted names simply disappear and the leg is re-weighted over survivors.</p>\n<ol>\n<li>Let leg $j$ have monthly performance-delisting hazard $h_j$, survivor mean return $\\mu_j$ and mean delisting return $-D$. Derive the bias in the observed leg mean return, and then in the long–short spread $L-S$.</li>\n<li>For momentum (short past losers) and for a strategy that is long distressed, cheap or recent-loser stocks, sign the bias in the spread. Which published anomalies are most exposed?</li>\n<li>Plug in $D=0.55$ (a correction used for missing performance-related Nasdaq delisting returns) and $h=0.5\\%$ per month in the distressed leg. What is the annualised bias?</li>\n<li>Contrast this with (a) replacing missing delisting returns by 0, and (b) a universe built from <em>currently listed</em> tickers only (survivorship). Which bias is larger, and why can no amount of careful bar construction fix (b)?</li>\n</ol>",
      "whyItMatters": "Point-in-time hygiene is a property of every column. A delisting-return gap biases different strategies in opposite directions, so it can flip the ranking of signals, not just shift their level.",
      "hints": [
        "True leg return $=(1-h)\\mu + h(-D)$; observed $=\\mu$.",
        "The spread bias is $h_L(\\mu_L + D) - h_S(\\mu_S + D)$: whichever leg holds the distressed names gets an upward bias in its own mean return.",
        "$0.005 \\times 0.55 \\approx 0.28\\%$ per month. For survivorship, condition the whole return path on survival to the end of the sample."
      ],
      "keyPoints": [
        "Leg bias $\\approx h_j(\\mu_j + D) \\approx h_j D$; spread bias $\\approx h_L D - h_S D$ (to first order).",
        "Momentum shorts high-hazard losers, so omission inflates the short leg and understates momentum; strategies long distressed or small, cheap stocks are overstated.",
        "With $D=0.55$ and $h=0.5\\%$: about $0.28\\%$ per month, roughly $3.3\\%$ per year, which is comparable to many anomaly premia.",
        "Setting missing returns to 0 still overstates (true delisting returns are strongly negative); a survivors-only universe is worse because it conditions entire histories on survival, and no bar construction can recover names that are absent from the data.",
        "Remedy: point-in-time universe with delisting returns (or documented imputation), and a sensitivity analysis over D."
      ],
      "followUps": [
        "How does the bias change for a value-weighted portfolio, and for a portfolio rebalanced daily?",
        "For a crypto universe, what plays the role of delisting (exchange delistings, rug pulls, migrations), and how would you build a survivorship-free universe from public data?"
      ],
      "source": {
        "label": "Shumway (1997), The Delisting Bias in CRSP Data, Journal of Finance 52(1); Shumway & Warther (1999) for the Nasdaq correction",
        "url": "https://doi.org/10.1111/j.1540-6261.1997.tb03818.x",
        "relation": "motivated by"
      }
    }
  ],
  "projects": [
    {
      "id": "fml-data-structures-r1",
      "title": "Replication: does the transaction clock restore normality? (Murphy & Izzeldin critique of Ané & Geman, plus BTCUSDT)",
      "level": "replication",
      "hours": "14–22",
      "paper": {
        "label": "Murphy & Izzeldin (2006, working paper) — Order Flow, Transaction Clock and Normality of Asset Returns: A Comment on Ané and Geman (2000)",
        "url": "https://ideas.repec.org/p/wpa/wuwpfi/0512005.html"
      },
      "goal": "Reproduce the Monte Carlo evidence (Table 1) that Ané and Geman's univariate moment-recovery procedure cannot identify the higher moments of the latent time change, then take the transaction-clock hypothesis to public crypto data: recover the moments of the time change and test whether returns conditioned on re-centred trade counts or volume are close to Gaussian.",
      "data": "Part A needs no data (pure simulation). Part B uses Binance public data (data.binance.vision): BTCUSDT spot trades aggregated to 5-, 10- and 15-minute intervals (return, number of trades, base and quote volume), at least six months. Check headers and millisecond vs microsecond timestamps. Use only public or personal data; never employer data or infrastructure.",
      "steps": [
        "Read Section 2 of the comment and Appendix A of Ané and Geman (2000) to pin down the moment conditions: the 2nd, 4th and 6th central moments of a normal variance–mean mixture and the approximate MGF conditions with theta = -0.7 and 0.6.",
        "Simulate the normal–lognormal DGP of Table 1: return mean 0, conditional variance scale 0.1, time change lognormal with mean 1 and variance 0.5 (true third and fourth central moments 0.875 and 3.890); T in {500, 1000, 2500, 5000, 10000}; 1,000 converged replications.",
        "Estimate the time-change moments by GMM (e.g. scipy.optimize with an optimal weighting matrix); record average estimates, average standard errors, the Monte Carlo standard deviation and the over-identification test size at 10/5/1%.",
        "Repeat with the bivariate procedure (returns plus an activity variable linear in the time change, as in their eq. 4) and confirm that higher moments become identifiable.",
        "Part B: on BTCUSDT intervals, estimate time-change moments with the univariate and bivariate procedures (trade count and volume as activity), compare them with the empirical moments of re-centred trade counts and volume, and compute Jarque–Bera statistics for raw returns and for returns divided by the square root of re-centred trade count or volume.",
        "Repeat Part B by volatility regime (e.g. terciles of trailing daily realised volatility) and on 1-trade-per-row tick bars to connect with the bar-zoo project."
      ],
      "deliverables": [
        "Simulation code and a reproduction of Table 1 in the same layout, side by side with the published numbers",
        "Bivariate-identification table",
        "BTCUSDT tables: recovered vs empirical time-change moments and JB statistics for raw and conditioned returns at three interval lengths",
        "Discrepancy write-up (1–2 pages): every cell that differs from the paper by more than the stated tolerance, with the likely cause (optimiser, weighting matrix, convergence filter, moment scaling) and what the difference implies for the conclusion"
      ],
      "acceptance": [
        "Table 1 reproduction: at T = 10,000 the average estimate of the second moment is within ±0.02 of 0.500 and the average estimate of the third moment is within ±0.10 of the true 0.875 (paper: 0.500 and 0.898).",
        "At T = 10,000 the average standard error of the third-moment estimate is within a factor of 2 of the published 0.495, and the fourth-moment estimate is visibly unidentified (average standard error above 100 at every T; paper: 1,387.8 at T = 10,000).",
        "Over-identification test rejection rates at the 5% level fall between 3% and 8% for every T (paper: 5–6%), showing the test does not flag the failure.",
        "Bivariate procedure recovers the third moment at T = 10,000 with average standard error at least 3 times smaller than the univariate one, or the write-up explains why not.",
        "BTCUSDT: JB statistics reported for raw and conditioned returns at 3 interval lengths, with a one-sentence verdict per interval on whether conditioning on trade count restores normality.",
        "Discrepancy write-up is present and quantifies every deviation outside the tolerances above."
      ],
      "extensions": [
        "Repeat Part A for the normal–gamma and normal–inverse-Gaussian DGPs (their Tables 2–3).",
        "Replace trade count by notional (dollar clock) and by the number of aggressor-side runs; which activity measure best matches the recovered time-change moments?",
        "Compare with Gillemot, Farmer and Lillo (2006): does volatility clustering survive sampling in trade-count time on BTCUSDT?"
      ]
    }
  ],
  "problems": [
    {
      "id": "fml-data-structures-x1",
      "title": "Which bars survive a split, fragmentation and a re-rating?",
      "points": 9,
      "difficulty": 1,
      "source": {
        "label": "López de Prado (2018), Advances in Financial Machine Learning, ch. 2 (standard bars)",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>A single US stock goes through three periods. Treat every day in a period as identical.</p>\n<table><thead><tr><th>Period</th><th>Price (USD)</th><th>Shares traded per day</th><th>Average trade size (shares)</th></tr></thead>\n<tbody><tr><td>P1 (before a 2:1 split)</td><td>100</td><td>2.0 million</td><td>200</td></tr>\n<tr><td>P2 (after the split, same dollar volume; orders now sliced finer)</td><td>50</td><td>4.0 million</td><td>100</td></tr>\n<tr><td>P3 (two years later, price doubled, more interest)</td><td>100</td><td>3.0 million</td><td>100</td></tr></tbody></table>\n<p>You build tick bars with $N=250$ trades, volume bars with $V=50{,}000$ shares and dollar bars with $D=5$ million USD, all with fixed thresholds.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the number of bars per day of each type in each period.",
          "hints": [
            "Trades per day = shares per day / average trade size. Dollar volume = price × shares."
          ],
          "solution": "<p>Trades per day: P1 $2.0\\text{M}/200=10{,}000$; P2 $4.0\\text{M}/100=40{,}000$; P3 $3.0\\text{M}/100=30{,}000$. Dollar volume: P1 $100\\times2.0\\text{M}=200\\text{M}$; P2 $50\\times4.0\\text{M}=200\\text{M}$; P3 $100\\times3.0\\text{M}=300\\text{M}$ USD.</p>\n<table><thead><tr><th></th><th>Tick ($N=250$)</th><th>Volume ($V=50$k)</th><th>Dollar ($D=5$M)</th></tr></thead>\n<tbody><tr><td>P1</td><td>40</td><td>40</td><td>40</td></tr><tr><td>P2</td><td>160</td><td>80</td><td>40</td></tr><tr><td>P3</td><td>120</td><td>60</td><td>60</td></tr></tbody></table>\n<p>Final answer: tick bars 40 → 160 → 120, volume bars 40 → 80 → 60, dollar bars 40 → 40 → 60.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Correct trades per day and dollar volume in each period"
            },
            {
              "pts": 1,
              "item": "Tick-bar counts 40, 160, 120"
            },
            {
              "pts": 1,
              "item": "Volume-bar counts 40, 80, 60"
            },
            {
              "pts": 1,
              "item": "Dollar-bar counts 40, 40, 60"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Explain which bar type is affected by which event, and why. Then propose a rule for $D$ that keeps the dollar-bar count near 40 per day in P3 without using future data.",
          "hints": [
            "Ask what each threshold is measured in: trades, shares or dollars. Which of these units does each event change?"
          ],
          "solution": "<p>Tick bars count prints, so they change whenever the trade-size distribution changes. Order slicing (P2) quadruples their count although nothing economic changed. Volume bars count shares, so the split doubles their count because one old share is now two. Dollar bars count notional, which neither the split nor the slicing changes, so they stay at 40 in P2. None of the three is invariant to a real increase in trading activity: in P3 notional volume rose 50%, so dollar bars rise to 60. That is the activity clock working as intended, but it means a fixed $D$ makes the bar count drift over years.</p>\n<p>Rule: set $D_t=\\overline{\\mathrm{ADV}}^{\\mathrm{USD}}_{t-1}/40$, with the average taken over a trailing window that ends the day before. In steady state in P3, $\\overline{\\mathrm{ADV}}=300$M, so $D=7.5$M and the count returns to 40 per day.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Tick bars depend on trade size / fragmentation, volume bars on share count (split)"
            },
            {
              "pts": 1,
              "item": "Dollar bars invariant to split and slicing but not to genuine activity growth"
            },
            {
              "pts": 1,
              "item": "Trailing-ADV rule, $D=7.5$M in P3, strictly past data"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Critique the trailing-ADV rule. On one day in P3 the stock has an earnings release and trades three times its normal dollar volume. With a 20-day trailing mean, how many bars do you get that day and on each of the following 20 days? What would you change?",
          "hints": [
            "The earnings day enters the trailing mean the next day and stays for 20 days."
          ],
          "solution": "<p>On the earnings day $D=7.5$M is still set from the previous 20 days, so that day gives $900/7.5=120$ bars. That is the point of an activity clock. On the next 20 days the trailing mean is $(19\\times300+900)/20=330$M, so $D=8.25$M and a normal 300M day gives $300/8.25\\approx36.4$ bars. One event depresses the sampling rate for a month, and the effect comes back when the day leaves the window. A trailing <em>median</em>, or a mean that winsorises or excludes scheduled-event days, removes the echo. Also report realised bar sizes, because one large print can push a bar well past $D$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "120 bars on the event day and about 36.4 on the following 20 days"
            },
            {
              "pts": 1,
              "item": "Proposes a robust trailing statistic (median, winsorised mean or event exclusion)"
            }
          ]
        }
      ],
      "takeaway": "Choose the bar unit that the confounding events do not change: dollar bars are immune to splits and order slicing, and a robust trailing-ADV threshold handles slow growth in activity."
    },
    {
      "id": "fml-data-structures-x2",
      "title": "Fat tails and volatility clustering from the clock alone",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Ané & Geman (2000), Order Flow, Transaction Clock, and Normality of Asset Returns, Journal of Finance 55(5)",
        "url": "https://doi.org/10.1111/0022-1082.00286",
        "relation": "motivated by"
      },
      "stem": "<p>Under the subordination model, the calendar-period return is $r_t=\\sigma\\sqrt{\\Delta\\tau_t}\\,Z_t$, where $Z_t$ is i.i.d. $\\mathcal N(0,1)$ and independent of the business-time increment $\\Delta\\tau_t\\gt 0$. Business time follows a two-state Markov chain: calm with $\\Delta\\tau=0.5$ and stress with $\\Delta\\tau=3$. The probability of switching from calm to stress is $a=0.02$ per period, and from stress to calm $b=0.08$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that the kurtosis of $r_t$ is $3\\big(1+\\mathrm{CV}^2(\\Delta\\tau)\\big)$, where CV is the coefficient of variation, and so is at least 3. Evaluate it for this chain.",
          "hints": [
            "Condition on $\\Delta\\tau$: $\\mathbb E[r^2\\mid\\Delta\\tau]=\\sigma^2\\Delta\\tau$, $\\mathbb E[r^4\\mid\\Delta\\tau]=3\\sigma^4\\Delta\\tau^2$.",
            "The stationary probability of stress is $a/(a+b)$."
          ],
          "solution": "<p>By the tower property, $\\mathbb E[r^2]=\\sigma^2\\mathbb E[\\Delta\\tau]$ and $\\mathbb E[r^4]=3\\sigma^4\\mathbb E[\\Delta\\tau^2]$. Hence</p>\n$$\\kappa=\\frac{\\mathbb E[r^4]}{\\mathbb E[r^2]^2}=3\\,\\frac{\\mathbb E[\\Delta\\tau^2]}{\\mathbb E[\\Delta\\tau]^2}=3\\big(1+\\mathrm{CV}^2(\\Delta\\tau)\\big)\\ \\ge 3,$$\n<p>with equality only if $\\Delta\\tau$ is constant (Jensen). The stationary probabilities are $\\pi_{\\text{stress}}=0.02/0.10=0.2$ and $\\pi_{\\text{calm}}=0.8$. Then $\\mathbb E[\\Delta\\tau]=0.8(0.5)+0.2(3)=1$ and $\\mathbb E[\\Delta\\tau^2]=0.8(0.25)+0.2(9)=2$, so $\\kappa=3\\times2/1=6$: excess kurtosis 3, although every conditional return is Gaussian.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Conditioning argument for the second and fourth moments"
            },
            {
              "pts": 1,
              "item": "Kurtosis formula and the inequality via Jensen / CV"
            },
            {
              "pts": 1,
              "item": "Stationary distribution 0.8 / 0.2"
            },
            {
              "pts": 1,
              "item": "Moments 1 and 2, kurtosis 6"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Show that $\\operatorname{corr}(r_t,r_{t-1})=0$ but derive $\\operatorname{corr}(r_t^2,r_{t-1}^2)$ in terms of the chain, and evaluate it.",
          "hints": [
            "$\\operatorname{Cov}(r_t^2,r_{t-1}^2)=\\sigma^4\\operatorname{Cov}(\\Delta\\tau_t,\\Delta\\tau_{t-1})$. For a two-state chain, the lag-1 autocorrelation of any function of the state equals the second eigenvalue $1-a-b$."
          ],
          "solution": "<p>$\\mathbb E[r_tr_{t-1}]=\\sigma^2\\mathbb E[\\sqrt{\\Delta\\tau_t\\Delta\\tau_{t-1}}]\\,\\mathbb E[Z_t]\\mathbb E[Z_{t-1}]=0$. For squares, with the $Z$'s independent of the chain,</p>\n$$\\operatorname{Cov}(r_t^2,r_{t-1}^2)=\\sigma^4\\operatorname{Cov}(\\Delta\\tau_t,\\Delta\\tau_{t-1})=\\sigma^4\\lambda\\operatorname{Var}(\\Delta\\tau),\\qquad \\lambda=1-a-b=0.9,$$\n<p>because a two-state chain's centred state indicator decays by the factor $\\lambda$ each step. Also $\\operatorname{Var}(r^2)=\\mathbb E[r^4]-\\mathbb E[r^2]^2=\\sigma^4\\big(3\\mathbb E[\\Delta\\tau^2]-\\mathbb E[\\Delta\\tau]^2\\big)$. So</p>\n$$\\operatorname{corr}(r_t^2,r_{t-1}^2)=\\frac{\\lambda\\operatorname{Var}(\\Delta\\tau)}{3\\mathbb E[\\Delta\\tau^2]-\\mathbb E[\\Delta\\tau]^2}=\\frac{0.9\\times1}{6-1}=0.18.$$\n<p>A simulation of 2 million periods gives 0.180 and kurtosis 6.04. The returns are uncorrelated but show ARCH-type clustering created by the clock alone.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Zero return autocorrelation shown"
            },
            {
              "pts": 1,
              "item": "Covariance of squares reduces to the covariance of $\\Delta\\tau$"
            },
            {
              "pts": 1,
              "item": "Uses $\\lambda=1-a-b$ for the chain"
            },
            {
              "pts": 1,
              "item": "Denominator $3\\mathbb E[\\Delta\\tau^2]-\\mathbb E[\\Delta\\tau]^2$ and final value 0.18"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "(i) What do bars that close every unit of business time deliver in this model? (ii) Critique: suppose dollar volume measures business time with error, so each dollar bar actually contains $\\Delta\\tau=e^{\\eta}$ with $\\eta\\sim\\mathcal N(-s^2/2,s^2)$ i.i.d. Compute the kurtosis of dollar-bar returns for $s=0.5$. (iii) Why must Jarque–Bera comparisons between bar types be made at matched sample sizes?",
          "hints": [
            "(ii) is part (a) again with a lognormal clock: $\\mathbb E[e^{2\\eta}]/\\mathbb E[e^\\eta]^2=e^{s^2}$."
          ],
          "solution": "<p>(i) With $\\Delta\\tau\\equiv1$ per bar, returns are i.i.d. $\\mathcal N(0,\\sigma^2)$: kurtosis 3 and no autocorrelation of squares. The tails and the clustering of part (b) disappear, because they came from sampling a mixed clock.</p>\n<p>(ii) From (a), $\\kappa=3\\,\\mathbb E[e^{2\\eta}]/\\mathbb E[e^{\\eta}]^2=3e^{s^2}=3e^{0.25}\\approx3.85$ (simulation: 3.87). An imperfect clock leaves a residual variance mixture, so activity bars improve the diagnostics but do not make returns Gaussian. Jumps on news would add more.</p>\n<p>(iii) $\\mathrm{JB}=\\frac n6\\big(S^2+\\frac{(K-3)^2}4\\big)$ grows linearly in $n$ for fixed non-normal moments. With $n=2500$ calendar returns, $S=0$ and $K=6$ give $\\mathrm{JB}=\\frac{2500}{6}\\cdot\\frac94=937.5$. A bar type that produces more bars gets a larger JB for the same shape, so compare at equal $n$ or compare $S$ and $K$ directly.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Business-time bars give i.i.d. Gaussian returns in the model"
            },
            {
              "pts": 2,
              "item": "Lognormal clock-error kurtosis $3e^{s^2}\\approx3.85$, with the interpretation of a residual mixture"
            },
            {
              "pts": 1,
              "item": "JB scales with $n$; numerical example or equivalent argument"
            }
          ]
        }
      ],
      "takeaway": "In calendar time, kurtosis is $3(1+\\mathrm{CV}^2)$ of the business-time increment, and clustering is its autocorrelation. A good clock removes both, and an imperfect clock leaves an $e^{s^2}$-type remainder."
    },
    {
      "id": "fml-data-structures-x3",
      "title": "Tick rule and a tick-imbalance bar by hand",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "López de Prado (2018), AFML ch. 2 (information-driven bars); Lee & Ready (1991), Journal of Finance 46(2)",
        "url": "https://doi.org/10.1111/j.1540-6261.1991.tb02683.x",
        "relation": "motivated by"
      },
      "stem": "<p>Eleven consecutive trade prices (USD) are</p>\n$$10.00,\\ 10.01,\\ 10.01,\\ 10.00,\\ 10.01,\\ 10.02,\\ 10.02,\\ 10.03,\\ 10.02,\\ 10.03,\\ 10.04.$$\n<p>The sign of the first trade (index 0) carried over from before is $b_0=+1$. A tick-imbalance bar starts at trade 1. The current estimates are $\\mathbb E_0[T]=8$ ticks and $2\\hat{\\mathbb P}[b=1]-1=0.5$, and the bar closes at the first $T$ with $|\\theta_T|\\ge \\mathbb E_0[T]\\,|2\\hat{\\mathbb P}[b=1]-1|$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Apply the tick rule to trades 1–10, compute $\\theta_T$, and find the closing trade $T^*$.",
          "hints": [
            "Zero-tick trades inherit the previous sign."
          ],
          "solution": "<p>Price changes for trades 1–10: $+,0,-,+,+,0,+,-,+,+$. With the carry-forward rule the signs are</p>\n$$b=(+1,+1,-1,+1,+1,+1,+1,-1,+1,+1),\\qquad \\theta_T=(1,2,1,2,3,4,5,4,5,6).$$\n<p>The threshold is $8\\times0.5=4$, so the bar closes at $T^*=6$, the first time $|\\theta_T|\\ge4$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Correct tick-rule signs, including the two zero-ticks"
            },
            {
              "pts": 1,
              "item": "Cumulative imbalance path"
            },
            {
              "pts": 1,
              "item": "Threshold 4 and $T^*=6$"
            }
          ]
        },
        {
          "label": "b",
          "points": 2,
          "prompt": "The venue's aggressor flags show that trades 2 and 6 (both zero-ticks) were seller-initiated; the other tick-rule signs are correct. Recompute $\\theta_T$. What is the misclassification rate, and does the bar close within these ten trades?",
          "hints": [
            "Flip signs 2 and 6 only."
          ],
          "solution": "<p>True signs: $(+1,-1,-1,+1,+1,-1,+1,-1,+1,+1)$, so $\\theta_T=(1,0,-1,0,1,0,1,0,1,2)$. Two of ten trades are misclassified (20%), both zero-ticks. $\\max_T|\\theta_T|=2\\lt 4$, so the bar does <em>not</em> close in these ten trades. With the tick rule it closed at trade 6.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Correct true imbalance path and 20% error rate"
            },
            {
              "pts": 1,
              "item": "Concludes no close within ten trades"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "The expected bar length is updated at each close by $E\\leftarrow(1-\\alpha)E+\\alpha T$ with $\\alpha=0.25$. (i) Give the updated $E$ after the bar in (a). (ii) Suppose flow is entirely one-sided, the tick-level imbalance estimate lags and stays at $\\hat e=0.5$, so each bar closes after $T=\\hat e\\,E$ ticks (continuous approximation). Derive $E_n$ after $n$ bars and the number of bars until $E$ halves.",
          "hints": [
            "Substitute $T=\\hat eE$ into the update: it is a linear recursion."
          ],
          "solution": "<p>(i) $E=0.75\\times8+0.25\\times6=7.5$.</p>\n<p>(ii) $E_{n+1}=(1-\\alpha)E_n+\\alpha\\hat eE_n=\\big(1-\\alpha(1-\\hat e)\\big)E_n$, so</p>\n$$E_n=E_0\\,(1-\\alpha(1-\\hat e))^n=8\\times0.875^n.$$\n<p>Halving requires $0.875^n\\le\\tfrac12$, so $n\\ge\\ln2/\\ln(1/0.875)=5.19$: <strong>6 bars</strong>. Left alone, $E\\to0$ geometrically: bars collapse toward a single tick. With integer bar lengths ($T=\\lceil\\hat eE\\rceil$) the same iteration halves after 7 bars and stalls at 2-tick bars.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Updated $E=7.5$"
            },
            {
              "pts": 1,
              "item": "Geometric recursion with factor $1-\\alpha(1-\\hat e)$"
            },
            {
              "pts": 1,
              "item": "Six bars to halve (or seven with integer rounding), with the collapse interpretation"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Critique the tick rule as input to imbalance bars: explain why its errors are not random noise, and name two safeguards.",
          "hints": [
            "What does carry-forward do to the serial correlation of the estimated signs?"
          ],
          "solution": "<p>Carry-forward assigns every zero-tick the sign of the last non-zero move, so the estimated sign series has runs that the true flow lacks. Errors concentrate on zero-ticks, which are most common when the spread is wide and in calm regimes, and on midpoint or hidden executions. The bias is systematic: it inflates $|\\theta_T|$ in the direction of the last price move and closes bars early, as in (a) versus (b). Safeguards: use the venue's aggressor flag when it exists, or Lee–Ready or bulk-volume classification; floor and cap both $\\mathbb E_0[T]$ and the imbalance estimate, with a warm-up period; and monitor bars per day over time.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Errors are systematic: runs created by carry-forward, clustered on zero-ticks / wide spreads"
            },
            {
              "pts": 1,
              "item": "Two concrete safeguards (aggressor flag or Lee–Ready/BVC; floors and caps; monitoring)"
            }
          ]
        }
      ],
      "takeaway": "Imbalance bars amplify their inputs: tick-rule errors create spurious runs, and the self-referential threshold can shrink the bar length geometrically unless it is floored and capped."
    },
    {
      "id": "fml-data-structures-x4",
      "title": "Continuous series: back-adjustment, the ETF trick and adjusted closes",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "López de Prado (2018), Advances in Financial Machine Learning, ch. 2 (multi-product series, ETF trick, single-future roll)",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p><strong>Futures.</strong> The front contract F1 settles at 100.0 on day 1 and 102.0 on day 2. At the close of day 2 the position rolls into F2, which settles at 110.0 that day, 111.1 on day 3 and 105.6 on day 4. Ignore costs, margin interest and carry.</p>\n<p><strong>Equity.</strong> A stock closes at 5.40 USD on a date A. Later it pays two dividends: 0.30 when the prior close is 6.00, and (two years later) 0.25 when the prior close is 5.00. A data vendor publishes \"adjusted close\" with the multiplicative factor $1-\\text{div}/\\text{prior close}$ applied to all earlier prices at each ex-date.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Build the difference back-adjusted price series for days 1–4 (history shifted by the roll gap). Compute the day-1→2 return and the day-1→4 cumulative return from the adjusted levels, and compare them with the true returns of the rolled position.",
          "hints": [
            "The gap at the roll is $110.0-102.0=8$; add it to all F1 prices."
          ],
          "solution": "<p>Adjusted series: day 1 $108.0$, day 2 $110.0$, day 3 $111.1$, day 4 $105.6$.</p>\n<p>Day 1→2 from adjusted levels: $2/108=1.852\\%$. The true return of F1 was $2/100=2.000\\%$. The price <em>change</em> is right; the denominator is wrong.</p>\n<p>Day 1→4 from adjusted levels: $105.6/108-1=-2.22\\%$. True: $1.02\\times(105.6/110)-1=-2.08\\%$ (see b).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Adjusted levels 108, 110, 111.1, 105.6"
            },
            {
              "pts": 1,
              "item": "Adjusted-level returns 1.852% and −2.22%"
            },
            {
              "pts": 1,
              "item": "Identifies the error: correct price differences, wrong base level"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Apply the ETF trick: track the value $K_t$ of one dollar invested, rolling at the close of day 2. Give $K_1,\\dots,K_4$. Then explain why a difference-adjusted series can become negative, with a numerical example.",
          "hints": [
            "Hold $K_t/F_t$ contracts; at the roll, reinvest $K_2$ in F2 at 110."
          ],
          "solution": "<p>$K_1=1$; $K_2=102/100=1.02$; after the roll hold $1.02/110$ units of F2, so $K_3=1.02\\times111.1/110=1.0302$ and $K_4=1.02\\times105.6/110=0.9792$. Its returns are the true returns: $+2\\%$, $+1\\%$, $-4.95\\%$.</p>\n<p>Difference adjustment adds the cumulative sum of roll gaps to early prices. If the curve is in backwardation (each new contract about 3 below the old one), forty rolls shift the start of history by $-120$. A contract that traded at 100 then appears at $-20$, and any log return or percentage feature built on it is meaningless. The ETF-trick series is a value index and stays positive.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Correct $K_t$ values"
            },
            {
              "pts": 1,
              "item": "Returns equal true contract returns"
            },
            {
              "pts": 1,
              "item": "Negative-price mechanism with a numerical example"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Compute the adjusted close for date A as published after the first dividend, and as published after the second. A backtest keeps only stocks with price at least 5 USD. What goes wrong?",
          "hints": [
            "Factors $1-0.30/6.00$ and $1-0.25/5.00$."
          ],
          "solution": "<p>Both factors equal 0.95. After the first dividend the adjusted close for A is $5.40\\times0.95=5.13$; after the second it is $5.40\\times0.95^2=4.87$. The same historical day passes the 5-USD filter in one download and fails it in the next. The universe on date A depends on dividends paid years later: this is look-ahead, and it makes backtests irreproducible. Returns computed from adjusted closes are unaffected, which is why the bug goes unnoticed.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "5.13 and 4.87"
            },
            {
              "pts": 1,
              "item": "Identifies retroactive look-ahead in level-based filters/features"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "State which series to use for (i) computing P&amp;L and returns, (ii) price-level filters and dollar-bar thresholds, (iii) fractional differentiation of log price.",
          "hints": [
            "Separate \"what was observable at $t$\" from \"what a dollar invested became\"."
          ],
          "solution": "<p>(i) Returns: the ETF-trick or total-return index (or unadjusted contract returns accumulated). (ii) Level filters and dollar thresholds: <em>unadjusted</em>, point-in-time prices and volumes as they were at $t$. Only split-type adjustments that leave notional unchanged are harmless here. (iii) FFD: a continuous total-return log-price index such as the log of the ETF-trick $K_t$. A back-adjusted level series can go negative, and an unadjusted one contains roll and split jumps that the long filter would propagate.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Returns from total-return/ETF series; filters from point-in-time unadjusted data"
            },
            {
              "pts": 1,
              "item": "FFD on a continuous total-return log index, with reason"
            }
          ]
        }
      ],
      "takeaway": "Use one series to measure what a dollar became (the ETF trick or a total-return index) and another for what was observable at $t$ (unadjusted, point-in-time prices). Mixing them causes negative prices, wrong returns or look-ahead."
    },
    {
      "id": "fml-data-structures-x5",
      "title": "How often does the CUSUM filter fire?",
      "points": 14,
      "difficulty": 3,
      "source": {
        "label": "Page (1954), Continuous inspection schemes, Biometrika 41; AFML ch. 2 (CUSUM filter)",
        "url": "https://doi.org/10.1093/biomet/41.1-2.100",
        "relation": "motivated by"
      },
      "stem": "<p>The symmetric CUSUM filter on log price with $\\mathbb E_{t-1}[y_t]=y_{t-1}$ is $S^+_t=\\max(0,S^+_{t-1}+r_t)$, $S^-_t=\\min(0,S^-_{t-1}+r_t)$, with an event when $S^+_t\\gt h$ (reset $S^+$) or $S^-_t\\lt -h$ (reset $S^-$).</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "With $h=1.5\\%$ and bar returns (in %) $0.8,\\ 0.7,\\ -0.4,\\ 0.9,\\ -1.2,\\ -0.6,\\ -0.5,\\ 0.3,\\ -0.9,\\ 1.1$, tabulate $S^\\pm_t$ and list the events. Why is there no event at bar 2?",
          "hints": [
            "The inequalities are strict."
          ],
          "solution": "<table><thead><tr><th>t</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th><th>8</th><th>9</th><th>10</th></tr></thead>\n<tbody><tr><td>$S^+$</td><td>0.8</td><td>1.5</td><td>1.1</td><td>2.0 → 0</td><td>0</td><td>0</td><td>0</td><td>0.3</td><td>0</td><td>1.1</td></tr>\n<tr><td>$S^-$</td><td>0</td><td>0</td><td>−0.4</td><td>0</td><td>−1.2</td><td>−1.8 → 0</td><td>−0.5</td><td>−0.2</td><td>−1.1</td><td>0</td></tr></tbody></table>\n<p>Events: an up event at bar 4 and a down event at bar 6. At bar 2, $S^+=1.5$ equals $h$, and the rule needs strict excess.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Correct recursion values"
            },
            {
              "pts": 1,
              "item": "Events at 4 (up) and 6 (down); strictness at bar 2"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Let log price be a driftless Brownian motion with volatility $\\sigma$ per bar, monitored continuously. Show that (i) the first event occurs when the running range $\\max-\\min$ of the path first reaches $h$, (ii) after an event the filter is back in its initial state, and (iii) the expected time between events is $h^2/(2\\sigma^2)$.",
          "hints": [
            "$S^+_t$ is the draw-up $W_t-\\min_{s\\le t}W_s$ and $S^-_t$ the negative of the draw-down. When the range first hits $h$, the path is at a new extreme.",
            "Let $g(r)$ be the expected remaining time when the path sits at an extreme with current range $r$. Starting $dr$ from one end of an interval of length $r+dr$, the expected exit time is $r\\,dr/\\sigma^2$, and either exit leaves you at an extreme with range $r+dr$."
          ],
          "solution": "<p>(i) Without resets, $S^+_t=W_t-\\min_{s\\le t}W_s$ (draw-up) and $-S^-_t=\\max_{s\\le t}W_s-W_t$ (draw-down). Each is at most the range $M_t-m_t$. The range increases only when $W$ sets a new maximum (then draw-up = range) or a new minimum (then draw-down = range). So the first time either reaches $h$ is the first time the range reaches $h$.</p>\n<p>(ii) At that time the path is at a new extreme. If it is a new maximum, the draw-down is 0, so $S^-=0$, and the triggered side is reset: both sides are 0. Similarly for a minimum. The inter-event times are therefore i.i.d. (a renewal process).</p>\n<p>(iii) Let $g(r)$ be the expected time to range $h$ starting from an extreme with range $r$. From the maximum $M$, the path next exits the interval $(M-r,\\,M+dr)$, started $dr$ below its top. The expected exit time is $(r)(dr)/\\sigma^2$, and at either exit the path is at an extreme with range $r+dr$. Hence $g(r)=r\\,dr/\\sigma^2+g(r+dr)$, so $g'(r)=-r/\\sigma^2$, with $g(h)=0$:</p>\n$$g(r)=\\frac{h^2-r^2}{2\\sigma^2},\\qquad \\mathbb E[\\text{inter-event time}]=g(0)=\\frac{h^2}{2\\sigma^2}.$$\n<p>A fine-grid simulation with $\\sigma=1$, $h=1$ gives 0.536, consistent with 0.5 plus the small discretisation effect quantified in (d).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Identifies $S^\\pm$ with draw-up/draw-down"
            },
            {
              "pts": 1,
              "item": "First event = range hits $h$"
            },
            {
              "pts": 1,
              "item": "Reset returns both sides to zero (renewal)"
            },
            {
              "pts": 2,
              "item": "ODE/recursion for $g$ and result $h^2/(2\\sigma^2)$"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Daily bars, $\\sigma=2\\%$. Compare a fixed $h=6\\%$ with $h_t=3\\hat\\sigma_{t-1}$ when volatility doubles to 4%. Give the expected days between events in each case (continuous formula), and explain what this does to the training set.",
          "hints": [
            "Plug into $h^2/(2\\sigma^2)$."
          ],
          "solution": "<p>Fixed $h=6\\%$: at $\\sigma=2\\%$, $36/8=4.5$ days; at $\\sigma=4\\%$, $36/32=1.125$ days. The event rate quadruples in the volatile regime. With $h=3\\hat\\sigma$: $(3\\sigma)^2/(2\\sigma^2)=4.5$ days in both regimes. A fixed threshold oversamples crises: the training set fills with highly overlapping stress-period events, and the classifier learns the regime. Volatility scaling makes the event rate regime-invariant (exactly so in this model). This is why AFML sets $h$ as a multiple of trailing volatility.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "4.5 vs 1.125 days for the fixed threshold"
            },
            {
              "pts": 1,
              "item": "4.5 days in both regimes for scaled $h$"
            },
            {
              "pts": 1,
              "item": "Explains the effect on sample composition/overlap"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Critique the continuous formula for daily Gaussian bars. Simulation with $h=3\\sigma$ gives a mean gap of about 8.7 bars, not 4.5. Explain the gap and give a corrected formula. Then name one further assumption whose failure changes the event rate in real equity data.",
          "hints": [
            "A discretely observed path overshoots the barrier and understates the true extremes: Broadie–Glasserman–Kou shift a discretely monitored barrier by $\\beta\\sigma\\sqrt{\\Delta t}$ with $\\beta\\approx0.5826$. Here both ends of the range are affected."
          ],
          "solution": "<p>With daily monitoring, the observed running max and min understate the continuous ones, and an event fires only after an overshoot. Shifting both ends of the range outward by $\\beta\\sigma$ with $\\beta\\approx0.5826$ (the Broadie–Glasserman–Kou continuity correction) gives</p>\n$$\\mathbb E[\\text{gap}]\\approx\\frac{(h+2\\beta\\sigma)^2}{2\\sigma^2}=\\frac{(3+1.165)^2}{2}\\approx8.67\\ \\text{bars},$$\n<p>which matches simulation (8.66; at $h=2\\sigma,4\\sigma,6\\sigma$ simulation gives 5.0, 13.4, 25.7 against 5.0, 13.3, 25.7). The naive formula is badly wrong when $h$ is only a few bar volatilities. Further failures: <em>overnight gaps and earnings jumps</em> produce large overshoots and immediate events; <em>drift</em> makes events one-sided; the scaled threshold uses <em>lagged</em> $\\hat\\sigma_{t-1}$, so at the start of a volatility spike events cluster until the estimate catches up. Any one of these is enough for full marks.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Explains discrete-monitoring overshoot"
            },
            {
              "pts": 1,
              "item": "Corrected formula $(h+2\\beta\\sigma)^2/(2\\sigma^2)\\approx8.7$"
            },
            {
              "pts": 1,
              "item": "One further valid failure (jumps, drift, lagged volatility)"
            }
          ]
        }
      ],
      "takeaway": "The symmetric CUSUM filter fires when the price range reaches $h$, every $h^2/2\\sigma^2$ on average, so $h\\propto\\hat\\sigma$ gives a regime-invariant event rate. With daily bars, correct for overshoot: $(h+1.17\\sigma)^2/2\\sigma^2$."
    },
    {
      "id": "fml-data-structures-x6",
      "title": "Which clock gives the best daily realised variance?",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Ané & Geman (2000), Journal of Finance; Zhang, Mykland & Aït-Sahalia (2005), A Tale of Two Time Scales, JASA 100",
        "url": "https://doi.org/10.1198/016214505000000169",
        "relation": "motivated by"
      },
      "stem": "<p>You need daily realised variance $\\mathrm{RV}=\\sum_i r_i^2$ as a risk input for a US equity book. In the subordination model a day contains one unit of business time; a sub-interval carrying a share $v_i$ of the day's activity has return $r_i\\sim\\mathcal N(0,\\sigma^2v_i)$, independent across intervals, with $\\sum_iv_i=1$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Show that $\\mathrm{RV}$ is unbiased for $\\sigma^2$ for any partition, that its relative standard error is $\\sqrt{2\\sum_iv_i^2}$, and that among partitions into $n$ intervals it is smallest when all $v_i=1/n$. Evaluate the relative standard error for six time bars with activity shares $(0.30,0.12,0.08,0.08,0.12,0.30)$ and for six equal-activity (dollar) bars. What is the \"effective number of bars\" of the time partition?",
          "hints": [
            "$\\operatorname{Var}(X^2)=2s^4$ for $X\\sim\\mathcal N(0,s^2)$.",
            "Cauchy–Schwarz: $(\\sum v_i)^2\\le n\\sum v_i^2$."
          ],
          "solution": "<p>$\\mathbb E[\\mathrm{RV}]=\\sigma^2\\sum v_i=\\sigma^2$. By independence, $\\operatorname{Var}(\\mathrm{RV})=\\sum_i2\\sigma^4v_i^2$, so the relative standard error is $\\sqrt{2\\sum v_i^2}$. By Cauchy–Schwarz, $1=(\\sum v_i)^2\\le n\\sum v_i^2$, so $\\sum v_i^2\\ge1/n$ with equality iff all $v_i=1/n$: equal-activity bars are optimal.</p>\n<p>Time bars: $\\sum v_i^2=2(0.09+0.0144+0.0064)=0.2216$, relative SE $\\sqrt{0.4432}=0.666$. Dollar bars: $\\sqrt{2/6}=0.577$. The effective number of bars is $1/\\sum v_i^2=4.51$: the six time bars are worth 4.5 equal-activity bars (simulation: 0.666 and 0.577).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Unbiasedness"
            },
            {
              "pts": 1,
              "item": "Variance $2\\sigma^4\\sum v_i^2$"
            },
            {
              "pts": 1,
              "item": "Cauchy–Schwarz optimality of equal activity"
            },
            {
              "pts": 2,
              "item": "Numbers 0.666, 0.577 and effective count 4.51"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "You set per-name thresholds $D_{j,t}=\\overline{\\mathrm{ADV}}_{j,t-1}/50$. Give the relative SE of a daily RV and of a 21-day RV, and compare with the usual estimator from 21 daily close-to-close returns. Explain why this matters for a risk model.",
          "hints": [
            "Count bars: 50 per day."
          ],
          "solution": "<p>Daily: $\\sqrt{2/50}=0.20$. Monthly (1,050 bars): $\\sqrt{2/1050}=0.044$. Close-to-close over 21 days: $\\sqrt{2/21}=0.31$. The intraday estimator is about seven times more precise for the same calendar window. Volatility forecasts can then react quickly without being swamped by estimation noise. That matters for volatility targeting, position limits and the volatility-scaled barriers of the next module. The per-name ADV threshold gives every name the same precision, whatever its liquidity.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "0.20 and 0.044"
            },
            {
              "pts": 1,
              "item": "0.31 for close-to-close"
            },
            {
              "pts": 1,
              "item": "Interpretation for risk/vol targeting and cross-name comparability"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Critique: observed log prices carry i.i.d. microstructure noise with standard deviation $\\omega=5$ bp, so each observed bar return is $r_i+e_i-e_{i-1}$. Derive the bias of RV with $n$ bars, and evaluate it relative to $\\sigma^2$ for daily volatility 1.5% with $n=50$ and $n=390$. What does this imply for the \"more bars is better\" conclusion of (a)?",
          "hints": [
            "$\\mathbb E[(e_i-e_{i-1})^2]=2\\omega^2$, and the cross terms have zero mean."
          ],
          "solution": "<p>$\\mathbb E[\\mathrm{RV}]=\\sigma^2+\\sum_i\\mathbb E[(e_i-e_{i-1})^2]=\\sigma^2+2n\\omega^2$. With $\\omega^2=2.5\\times10^{-7}$ and $\\sigma^2=2.25\\times10^{-4}$: for $n=50$ the bias is $2.5\\times10^{-5}$, or <strong>11%</strong> of $\\sigma^2$; for $n=390$ (1-minute bars) it is $1.95\\times10^{-4}$, or <strong>87%</strong>. Simulation gives 11.0% for $n=50$. Part (a) says more equal-activity bars reduce variance; noise adds a bias that grows linearly in $n$. The bar size is therefore a bias–variance choice. Pick it from a volatility signature plot, or use noise-robust estimators: two-scale RV (Zhang, Mykland &amp; Aït-Sahalia 2005), realised kernels, pre-averaging. Bid–ask bounce is one source of this noise (Roll's negative autocovariance).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Bias formula $2n\\omega^2$"
            },
            {
              "pts": 2,
              "item": "11% and 87%"
            },
            {
              "pts": 1,
              "item": "Bias–variance conclusion and a remedy (signature plot, TSRV, kernels)"
            }
          ]
        }
      ],
      "takeaway": "Equal-activity bars minimise RV variance, $2\\sigma^4\\sum v_i^2\\ge2\\sigma^4/n$, but noise adds a bias of $2n\\omega^2$. Choose a bar size in the 50-bars-a-day range, not the finest available."
    }
  ]
}
);
