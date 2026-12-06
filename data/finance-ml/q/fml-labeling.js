LAB.extend("fml-labeling", {
  "questions": [
    {
      "id": "fml-lab-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>How much information about the drift does a label carry? Let log price be Brownian motion with drift $\\mu$ and volatility $\\sigma$ (time in days), and consider local inference around $\\mu=0$. Compare:</p>\n<ul>\n<li>(A) the fixed-horizon sign label $\\operatorname{sign}(X_h)$;</li>\n<li>(B) the symmetric two-barrier label: which of $\\pm a$ is hit first, with no vertical barrier;</li>\n<li>(C) observing the full path for the same expected duration.</li>\n</ul>\n<ol>\n<li>Derive $\\mathbb{P}[\\text{upper first}]$ to first order in $\\mu$ and the expected exit time at $\\mu=0$.</li>\n<li>Compute the Fisher information about $\\mu$ per label and <em>per unit of expected holding time</em> for (A), (B) and (C). Which label is efficient, and how much does the sign label waste?</li>\n<li>Interpret the result through Wald's sequential probability ratio test.</li>\n<li>What changes when a vertical barrier is added, and when AFML exercise 3.3's convention (label 0 when the vertical barrier is hit first) is used? What changes once events overlap in time?</li>\n</ol>",
      "whyItMatters": "Labels are lossy summaries of paths. Knowing which summaries keep the information about drift tells you when the triple-barrier label is a genuine improvement over the fixed horizon and when its conventions throw information away.",
      "hints": [
        "For a Bernoulli label with success probability $P(\\mu)$, the Fisher information is $P'(\\mu)^2/\\big(P(1-P)\\big)$; divide by expected duration to compare labels with different holding times.",
        "Use the scale function $s(x)=e^{-2\\mu x/\\sigma^2}$ for the exit side, and $\\mathbb{E}[\\tau]=a^2/\\sigma^2$ for the driftless two-sided exit. For (A), $P=\\Phi(\\mu\\sqrt{h}/\\sigma)$.",
        "At $\\mu=0$: (A) $P'=\\varphi(0)\\sqrt{h}/\\sigma$, so information per day $=2/(\\pi\\sigma^2)$; (B) $P'=a/(2\\sigma^2)$, so information per day $=(a^2/\\sigma^4)/(a^2/\\sigma^2)$. For (C), a path of length $T$ carries $T/\\sigma^2$."
      ],
      "keyPoints": [
        "$\\mathbb{P}[\\text{upper}] \\approx \\tfrac12 + \\tfrac{\\mu a}{2\\sigma^2}$ and $\\mathbb{E}[\\tau]=a^2/\\sigma^2$ at $\\mu=0$ (a simulation with $a=\\sigma=1$, $\\mu=0.2$ gives about 0.60).",
        "Information per unit time: sign label $2/(\\pi\\sigma^2) \\approx 0.64/\\sigma^2$; barrier label $1/\\sigma^2$, the same as observing the full path. The exit side is locally sufficient for the drift and the fixed-horizon sign wastes about 36%.",
        "SPRT view: the exit side is the outcome of a sequential test; the optimal SPRT boundaries for $\\mu=0$ vs $\\mu=\\mu_1$ are lines with slope $\\mu_1/2$ in $(t,X)$, which become horizontal only as $\\mu_1 \\to 0$.",
        "A vertical barrier truncates the test; the vertical class still carries information through its signed return, which the 0-label convention discards.",
        "These rates count path length, not labels: overlapping events re-use the same path segments, so effective sample size is total non-overlapping time, which is what uniqueness weights correct for."
      ],
      "followUps": [
        "If barriers are set with an estimated $\\hat\\sigma_{t_0}$ that is wrong by a factor $\\kappa$, how does the efficiency of label (B) change?",
        "Derive the information in the pair (exit side, exit time). Is the exit time informative about the drift at first order?"
      ],
      "source": {
        "label": "Wald (1945), Sequential Tests of Statistical Hypotheses, Ann. Math. Statist. 16(2), applied to the triple-barrier method of López de Prado (2018), Advances in Financial Machine Learning (Wiley), ch. 3 (cf. exercise 3.3)",
        "url": "https://doi.org/10.1214/aoms/1177731118",
        "relation": "motivated by"
      }
    },
    {
      "id": "fml-lab-q2",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>You label with close-only bars. Take driftless log price, horizontal barriers at $\\pm 1\\cdot\\sigma\\sqrt{h}$ (one standard deviation of the move over the vertical horizon) and a vertical barrier at $h$. Under continuous monitoring, the share of vertical-barrier exits is $\\mathbb{P}[\\sup_{s\\le 1}|W_s| \\lt 1] \\approx 37.1\\%$.</p>\n<ol>\n<li><strong>Predict</strong> the vertical-exit share when touches are checked only at $m=78$, $13$ and $5$ equally spaced closes within the horizon, using the Broadie–Glasserman–Kou continuity correction (a discretely monitored barrier behaves like a continuous one shifted outward by $\\beta\\sigma\\sqrt{h/m}$, with $\\beta \\approx 0.5826$). Use the series $\\mathbb{P}[\\sup_{s\\le 1}|W_s| \\lt a]=\\frac{4}{\\pi}\\sum_{j\\ge0}\\frac{(-1)^j}{2j+1}e^{-(2j+1)^2\\pi^2/(8a^2)}$.</li>\n<li>Simulate 20,000 paths on a fine grid and check your predictions. Where does the correction break down?</li>\n<li>With dollar bars, the number of bars per vertical horizon varies with activity. Predict how the label class balance then varies across calm and busy regimes, even with perfectly volatility-scaled barriers.</li>\n<li>Using bar highs and lows removes most of the bias. What ambiguity remains, and how would you resolve it?</li>\n</ol>",
      "whyItMatters": "Close-only touch detection silently inflates the vertical (or 0) class, and with activity clocks the inflation becomes regime-dependent. That creates a spurious relation between labels and activity that a classifier will happily learn.",
      "hints": [
        "The effective barrier is $a_{\\text{eff}} = 1 + 0.5826/\\sqrt{m}$ in units of $\\sigma\\sqrt{h}$.",
        "For $m=13$, $a_{\\text{eff}} \\approx 1.16$; evaluate the series with a few terms.",
        "Fewer bars per horizon in quiet periods means coarser monitoring, so more vertical exits exactly when activity is low."
      ],
      "keyPoints": [
        "Predictions from the correction: about 43% ($m=78$), 51% ($m=13$) and 59% ($m=5$), versus 37% continuous.",
        "Simulation gives roughly 43%, 50% and 56%: the correction is accurate for moderate m and overshoots slightly at very coarse monitoring (it is an asymptotic result in m).",
        "With dollar bars, quiet regimes have fewer bars per horizon and therefore more vertical exits: labels become correlated with activity even when barriers scale with volatility.",
        "Highs and lows detect touches but not the order: when a bar spans both barriers, which came first is unknown; resolve with finer data, a conservative convention (stop-loss first), or drop and report such events.",
        "Report the share of each barrier type by regime and by bar density as a routine diagnostic."
      ],
      "followUps": [
        "Derive the analogous correction for an asymmetric barrier pair and for a barrier on a drifted process. Is the shift still the same constant?",
        "Use the correction in reverse: given close-only labels, can you estimate what the continuous-monitoring class balance would have been?"
      ],
      "source": {
        "label": "Broadie, Glasserman & Kou (1997), A Continuity Correction for Discrete Barrier Options, Mathematical Finance 7(4); applied to AFML ch. 3 touch detection",
        "url": "https://doi.org/10.1111/1467-9965.00035",
        "relation": "motivated by"
      }
    },
    {
      "id": "fml-lab-q3",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>The lower horizontal barrier is a stop-loss. AFML exercise 3.4 meta-labels a trend rule with $[u,\\ell]=[1,2]$; exercise 3.5 labels a Bollinger mean-reversion rule with $[0,2]$ (no profit-take). A colleague says stop barriers are \"free risk management\" and should always be in the labels. Engage with the published debate on stop-loss rules.</p>\n<ol>\n<li>State the random-walk result for 0/1 stop-loss rules that switch into a safer asset, and derive why: express the change in expected return in terms of the probability of being stopped out and the risk premium.</li>\n<li>Under which return dynamics can stops add value, and what does the evidence for individual stocks look like once transaction costs are included?</li>\n<li>Explain how a large improvement from stop-losses on momentum portfolios can coexist with (1).</li>\n<li>For labeling specifically: show how a stop barrier with $\\ell \\lt u$ or $u=0$ can make the meta-label partly a <em>volatility</em> label, and propose a diagnostic.</li>\n<li>Take a position and state a falsifiable test on your own data.</li>\n</ol>",
      "whyItMatters": "Barrier labels are not neutral targets; they encode a trading policy. Whether that policy adds value is a contested empirical question, and the answer changes what your classifier learns.",
      "hints": [
        "With i.i.d. returns, being out of the market in a given period is independent of that period's return, so $\\Delta\\mu = -p_{\\text{out}}(\\mu - r_f)$.",
        "Value can come only from dependence: momentum or regime persistence that makes post-stop returns lower than average, or flight-to-quality returns on the safe asset.",
        "Regress the meta-label on ex-ante volatility and on $\\ell\\hat\\sigma$: a strong relation means the label partly encodes whether a path was volatile enough to hit the stop."
      ],
      "keyPoints": [
        "Random walk: a 0/1 stop into a lower-yield asset can only reduce expected return, $\\Delta\\mu=-p_{\\text{out}}(\\mu-r_f)$; volatility also falls, so judge on the risk–return trade-off.",
        "Stops can add value under momentum or regime switching; Kaminski and Lo report 50–100 bp per month during stopped-out periods for US equities switching to bonds (1950–2004), while Lo and Remorov find tight stops underperform for individual stocks after costs unless serial correlation is high.",
        "The momentum stop-loss improvement is gross of costs and specific to a crash-prone long–short portfolio; it is evidence about momentum crash dynamics, not a general licence.",
        "With $\\ell \\lt u$ or $u=0$, the label partly measures whether the path was volatile enough to hit the stop; check with regressions on ex-ante volatility and with an i.i.d.-shuffle placebo.",
        "A falsifiable test compares label schemes by out-of-sample, net-of-cost P&L of the same policy and requires that the stop adds nothing under shuffled returns."
      ],
      "followUps": [
        "Bailey and López de Prado relate stop-out limits to Sharpe ratio and serial correlation. Translate their rule into a lower-barrier width for a meta-labeled strategy.",
        "How do overnight gaps (prices jumping through the stop) change the effective stop and the label distribution for daily equity data?"
      ],
      "source": {
        "label": "López de Prado (2018), Advances in Financial Machine Learning (Wiley), ch. 3, exercises 3.4–3.5 (barrier choices), set against the stop-loss literature",
        "url": "",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Stop-losses subtract expected return under random walks and usually fail to add value after transaction costs for individual stocks.",
          "refs": [
            {
              "label": "Kaminski & Lo (2014) — When Do Stop-Loss Rules Stop Losses?, Journal of Financial Markets 18",
              "url": "https://doi.org/10.1016/j.finmar.2013.07.001"
            },
            {
              "label": "Lo & Remorov (2017) — Stop-Loss Strategies with Serial Correlation, Regime Switching, and Transaction Costs, Journal of Financial Markets 34",
              "url": "https://doi.org/10.1016/j.finmar.2017.02.003"
            }
          ]
        },
        {
          "position": "Stop-losses add value when returns have momentum, regime persistence or crash risk, and can sharply cut drawdowns of momentum portfolios.",
          "refs": [
            {
              "label": "Kaminski & Lo (2014) — When Do Stop-Loss Rules Stop Losses? (empirical and regime-switching results)",
              "url": "https://doi.org/10.1016/j.finmar.2013.07.001"
            },
            {
              "label": "Han, Zhou & Zhu (2016) — Taming Momentum Crashes: A Simple Stop-Loss Strategy, SSRN 2407199",
              "url": "https://doi.org/10.2139/ssrn.2407199"
            },
            {
              "label": "Arratia & Dorador (2019) — On the Efficacy of Stop-Loss Rules in the Presence of Overnight Gaps, Quantitative Finance 19(11)",
              "url": "https://doi.org/10.1080/14697688.2019.1605188"
            }
          ]
        },
        {
          "position": "Stop-outs are best viewed as risk governance, calibrated to a strategy's Sharpe ratio and serial correlation rather than as a source of alpha.",
          "refs": [
            {
              "label": "Bailey & López de Prado (2015) — Stop-Outs under Serial Correlation and the Triple Penance Rule, Journal of Risk 18(2)",
              "url": "https://doi.org/10.21314/jor.2015.317"
            }
          ]
        }
      ]
    },
    {
      "id": "fml-lab-q4",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>A research deck makes this claim: \"Our moving-average primary model has 52% precision on 1,000 bets per year. A meta-labeling random forest lifts precision to 58% while keeping 250 bets, so by $\\theta=\\frac{2p-1}{2\\sqrt{p(1-p)}}\\sqrt{n}$ the Sharpe ratio doubles, from 1.27 to 2.56.\" Labels come from side-aware triple barriers with $[u,\\ell]=[1,2]$ and a one-day vertical barrier (as in AFML exercise 3.4). Secondary features include \"the primary model's hit rate over its last 20 signals\". Write the referee report.</p>\n<ol>\n<li>Derive the Sharpe ratio for binary payoffs $+u\\sigma$ and $-\\ell\\sigma$ as a function of precision and frequency, the break-even precision, and recompute both Sharpe ratios.</li>\n<li>What do vertical-barrier exits do to the binary-payoff assumption and to the meaning of \"precision\"?</li>\n<li>Identify the leakage in the hit-rate feature and fix it.</li>\n<li>What does the $\\sqrt{n}$ scaling assume, and how do overlapping holding periods change it?</li>\n<li>Specify the evaluation that would make the claim credible.</li>\n</ol>",
      "whyItMatters": "Meta-labeling decks almost always quote the symmetric-payoff formula. With asymmetric barriers the break-even precision moves a long way, and the most natural secondary feature leaks the label.",
      "hints": [
        "Mean per bet $\\sigma(pu-(1-p)\\ell)$; standard deviation $\\sigma(u+\\ell)\\sqrt{p(1-p)}$.",
        "Break-even precision $p^*=\\ell/(u+\\ell)$. For $[1,2]$ that is $2/3$.",
        "A signal fired at $t_0$ can only use outcomes of earlier bets whose $t_1 \\lt t_0$; with one-day holding and frequent signals, several of the last 20 bets are still open."
      ],
      "keyPoints": [
        "Asymmetric Sharpe: $\\theta=\\dfrac{p(u+\\ell)-\\ell}{(u+\\ell)\\sqrt{p(1-p)}}\\sqrt{n}$ (AFML ch. 15); break-even $p^*=\\ell/(u+\\ell)=2/3$ for $[1,2]$.",
        "At $p=0.52$ and $0.58$ the expected payoff per bet is negative ($3p-2 \\lt 0$): both systems lose money under the deck's own barriers; the symmetric formula is simply wrong here.",
        "Vertical exits give small, non-binary payoffs; \"success\" (positive return) then includes tiny wins, so precision is not an economic quantity unless payoffs per class are reported.",
        "The hit-rate feature uses outcomes not yet known at $t_0$; compute it only from bets with $t_1 \\lt t_0$ (and purge accordingly).",
        "$\\sqrt{n}$ assumes independent bets; overlapping intervals and common shocks reduce the effective $n$. Credible evaluation: purged CV or walk-forward, net-of-cost P&L, PR curve at the operating threshold, and a random filter with the same $n$ as a baseline."
      ],
      "followUps": [
        "Exercise 3.5 uses [0, 2]: no profit-take, a 2-sigma stop and a one-day deadline. What exactly does the meta-label measure, and what payoff distribution does a \"success\" have?",
        "Derive the precision that the secondary model must reach, as a function of how many bets it removes, to raise Sharpe at all under [1, 2] barriers."
      ],
      "source": {
        "label": "López de Prado (2018), Advances in Financial Machine Learning (Wiley), ch. 3, exercise 3.4 (adapted), with the precision–frequency–payoff Sharpe relation of ch. 15",
        "url": "",
        "relation": "adapted from"
      }
    },
    {
      "id": "fml-lab-q5",
      "type": "counterexample",
      "difficulty": 3,
      "prompt": "<p>Trend scanning regresses forward log-price <em>levels</em> on a time index over windows $L \\in \\{5,10,\\dots,40\\}$ and keeps the window with the largest $|t|$ of the slope. Show that it produces confident labels from pure noise.</p>\n<ol>\n<li>Using the spurious-regression literature, state how the OLS $t$-statistic of a time-trend regression behaves when the series is a driftless random walk, as $L$ grows.</li>\n<li><strong>Predict</strong>, before simulating: under a Gaussian random walk, the share of observations with $L^*=40$ (versus 12.5% if uniform), the median $|t^*|$, and the share with $|t^*| \\gt 2$. Then simulate and compare.</li>\n<li>What does this imply for using $|t^*|$ as a sample weight, and for the serial dependence of adjacent labels?</li>\n<li>Propose a statistic with a known null distribution that preserves the spirit of trend scanning, and say how you would calibrate the maximum over the window grid.</li>\n</ol>",
      "whyItMatters": "A label that looks highly significant under the null rewards models for fitting noise, and $|t|$-weighting amplifies exactly the most spurious observations.",
      "hints": [
        "Regressing an I(1) series on a deterministic trend gives a slope $t$-statistic that diverges at rate $\\sqrt{L}$; $t/\\sqrt{L}$ has a non-degenerate limit.",
        "The maximum over the grid favours long windows, where the spurious t is largest, but very short windows also win sometimes because their t has few degrees of freedom and heavy tails.",
        "Regress returns (first differences) on a constant: the $t$-statistic of the mean is approximately $\\mathcal{N}(0,1)$ under the null for each $L$ (use HAC errors if returns are autocorrelated). Calibrate the maximum over the grid by simulation or block bootstrap."
      ],
      "keyPoints": [
        "Spurious trend: on a driftless random walk the slope $t$ grows like $\\sqrt{L}$ (Phillips; Durlauf–Phillips), so large $|t|$ is the norm, not evidence.",
        "Simulation (4,000 random walks): $L^*=40$ in about 34% of cases versus 12.5% uniform, median $|t^*| \\approx 8.5$, and $|t^*| \\gt 2$ in over 99% of cases.",
        "$|t^*|$ weights are noise that favours long windows; labels at adjacent $t$ share most of the window, so they are strongly autocorrelated, and purging must use $t_1=t+L^*-1$.",
        "Fix: scan on returns, e.g. $t_L=\\bar r_L/(\\hat\\sigma/\\sqrt{L})$ with HAC errors, and compare $\\max_L|t_L|$ with its simulated or bootstrapped null; report labels only above that critical value.",
        "Lesson: the module already says trend-scanning t-values are a ranking device; this shows the ranking is systematically biased under the null."
      ],
      "followUps": [
        "Derive the asymptotic distribution of $\\max_{L \\le L_{\\max}}|t_L|$ for the return-based statistic as the grid becomes fine. Which boundary-crossing result applies?",
        "Does the same spurious-significance problem affect the backward-looking trend-strength feature? Why is it less harmful as a feature than as a label?"
      ],
      "source": {
        "label": "López de Prado (2020), Machine Learning for Asset Managers, ch. 5 (trend-scanning labels), with Phillips (1986), Understanding Spurious Regressions in Econometrics, J. Econometrics 33",
        "url": "https://doi.org/10.1016/0304-4076(86)90001-1",
        "relation": "motivated by"
      }
    },
    {
      "id": "fml-lab-q6",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Compare AFML's probability-to-size map $m=2\\Phi(z)-1$, $z=(p-\\tfrac12)/\\sqrt{p(1-p)}$, with the Kelly criterion.</p>\n<ol>\n<li>Show that near $p=\\tfrac12$, $m \\approx \\sqrt{2/\\pi}\\,(2p-1) \\approx 0.80\\,(2p-1)$, and compare with the Kelly fraction for an even-money binary bet. Where is the map below Kelly and where above (find the crossing)?</li>\n<li>With triple-barrier payoffs $+u\\sigma$ and $-\\ell\\sigma$, derive the Kelly fraction of capital. Show that the map can size a negative-expectation bet positively (try $p=0.6$ with $[u,\\ell]=[1,2]$).</li>\n<li>Show that Kelly scales like $1/\\sigma$ (barrier width) while the map is scale-free. What happens to risk if $m$ is applied directly as a fraction of capital across volatility regimes?</li>\n<li>Kelly for several simultaneous bets is $\\Sigma^{-1}\\mu$. What correlation structure does simple averaging of active bets implicitly assume?</li>\n<li>Using the quadratic approximation of the growth rate, show why overconfident probabilities are more costly than underconfident ones, and connect this to fractional Kelly.</li>\n</ol>",
      "whyItMatters": "Sizing turns a classifier into P&L. The CDF map ignores payoffs, volatility and correlation, all of which matter for growth and drawdown; knowing exactly where it departs from Kelly tells you what to fix.",
      "hints": [
        "$dz/dp=2$ at $p=\\tfrac12$ and $dm/dz=2\\varphi(0)$. Evaluate both maps at $p=0.85$ and $p=0.9$.",
        "Maximise $p\\log(1+fu\\sigma)+(1-p)\\log(1-f\\ell\\sigma)$ over $f$.",
        "$g(f)\\approx f\\mu-\\tfrac12 f^2\\sigma^2$ is maximised at $f^*=\\mu/\\sigma^2$; $g(2f^*)=0$ while $g(f^*/2)=\\tfrac34 g(f^*)$."
      ],
      "keyPoints": [
        "Near $\\tfrac12$: $m\\approx 0.80(2p-1)$, i.e. about 0.8 times even-money Kelly; the map stays below Kelly up to $p\\approx 0.88$ and exceeds it above (at $p=0.9$, $m\\approx 0.82$ vs $0.80$).",
        "Barrier Kelly: $f^*=\\dfrac{pu-(1-p)\\ell}{u\\ell\\,\\sigma}$; at $p=0.6$, $[1,2]$ the expected payoff is $-0.2\\sigma$ (so $f^*\\lt 0$) while the map gives $m\\approx 0.16 \\gt 0$.",
        "Kelly $\\propto 1/\\sigma$; the map is scale-free, so using $m$ directly as capital fraction makes risk proportional to volatility: scale to a risk target.",
        "Averaging active bets is equivalent to an equal-weight rule that ignores the covariance of overlapping bets; with highly correlated concurrent bets $\\Sigma^{-1}\\mu$ would give a much smaller total position than the sum suggests.",
        "The quadratic growth approximation is symmetric in sizing error, but the consequences are not: 2x Kelly drives growth to zero at four times the variance, while half Kelly keeps 75% of growth at a quarter of the variance; overconfident probabilities push toward overbetting, so fractional Kelly is the robust choice (the Samuelson–Thorp debate)."
      ],
      "followUps": [
        "Derive a sizing map that combines a calibrated meta-label probability with the barrier payoffs and a risk target, and compare its turnover with the CDF map after discretisation.",
        "MacLean, Thorp and Ziemba list good and bad properties of Kelly. Which bad property bites hardest for a meta-labeled strategy with fat-tailed vertical-barrier exits?"
      ],
      "source": {
        "label": "López de Prado (2018), Advances in Financial Machine Learning (Wiley), ch. 10 (bet sizing from predicted probabilities), with Kelly (1956), A New Interpretation of Information Rate, Bell System Technical Journal 35(4)",
        "url": "https://doi.org/10.1002/j.1538-7305.1956.tb03809.x",
        "relation": "motivated by"
      }
    },
    {
      "id": "fml-lab-q7",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>Recast the triple-barrier and meta-labeling pipeline in the options framework of reinforcement learning (temporally extended actions in a semi-Markov decision process).</p>\n<ol>\n<li>Map each component: initiation set, intra-option policy, termination condition, option reward. What is the meta-label in this language, and what is the secondary model learning?</li>\n<li>Barrier labels ignore holding time: a +u exit after one bar and after fifty bars get the same label. What does the SMDP view (discounting or reward per unit time) say about this, and what alternative target follows?</li>\n<li>Because the full price history is observed, any other barrier configuration can be evaluated by relabeling the same data, much like hindsight relabeling in goal-conditioned RL. What makes this powerful, and what makes it dangerous (two distinct reasons)?</li>\n<li>What would learning the termination function (the exit) rather than fixing it require, and why is off-policy evaluation of exits harder in markets than in simulators?</li>\n</ol>",
      "whyItMatters": "The RL view exposes design choices that labeling hides: duration-blind rewards, a fixed exit policy, and policy search disguised as hyperparameter tuning.",
      "hints": [
        "Initiation set = states where an event fires; policy = hold side s; termination = first barrier touch; reward = side-adjusted return over the option.",
        "In an SMDP the value of an option with duration $\\tau$ involves $\\gamma^\\tau$ or a cost per unit time; compare \"return\" with \"return per unit time\" or with a risk-adjusted target.",
        "Relabeling assumes your own trades do not move prices (no impact), and searching over many relabeled policies on the same history is multiple testing."
      ],
      "keyPoints": [
        "Mapping: initiation = CUSUM event states; intra-option policy = hold side s; termination = barrier hit or deadline; reward = side-adjusted return. The meta-label is the sign of the option return, and the secondary model approximates the decision to initiate or skip.",
        "Duration-blind labels favour slow wins; an SMDP target such as $\\gamma^\\tau$-discounted return, return per unit time, or return net of a holding cost aligns the label with capital usage.",
        "Relabeling (hindsight-style) gives free counterfactual labels for any barrier policy, but (i) it assumes no market impact or fill uncertainty and (ii) choosing among many relabeled policies on one history is policy search with multiple testing: count trials, purge, hold out.",
        "Learning exits is an optimal-stopping or option-critic problem; off-policy evaluation is hard because data come from one non-stationary path and the behaviour policy is not randomised.",
        "Concurrent overlapping options violate the single-agent SMDP assumption; averaging active bets is a crude rule for combining them."
      ],
      "followUps": [
        "Write the Bellman equation for the enter-or-skip decision with a fixed barrier policy, and show when a probability threshold on the meta-label coincides with the optimal initiation rule.",
        "Could you randomise entries in a small paper-trading account to obtain propensities for off-policy evaluation? What would you learn that historical relabeling cannot tell you?"
      ],
      "source": {
        "label": "Sutton, Precup & Singh (1999), Between MDPs and semi-MDPs: A Framework for Temporal Abstraction in Reinforcement Learning, Artificial Intelligence 112; see also Andrychowicz et al. (2017), Hindsight Experience Replay, arXiv:1707.01495",
        "url": "https://doi.org/10.1016/S0004-3702(99)00052-1",
        "relation": "motivated by"
      }
    },
    {
      "id": "fml-lab-q8",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Your primary model is a cross-sectional equity signal (say, short-term reversal: long the bottom decile of past-week returns, short the top decile, rebalanced weekly over about 3,000 US names). Design a meta-labeling layer for it, end to end.</p>\n<ul>\n<li>Define the meta-label: absolute return, return relative to the cross-sectional median, or residual return after a point-in-time risk model? Justify.</li>\n<li>Set barriers and the vertical horizon in terms of the rebalance schedule and ex-ante idiosyncratic volatility; decide how earnings announcements inside the window are handled.</li>\n<li>Handle concurrency: thousands of events start on the same date and share common shocks. How do you weight samples and purge in cross-validation?</li>\n<li>Choose features available at $t_0$ (crowding, liquidity, borrow, recent signal efficacy) and state the leakage rule for each.</li>\n<li>Map calibrated probabilities to positions in a portfolio optimiser rather than with the per-name CDF map, and define the evaluation against the unfiltered signal.</li>\n</ul>",
      "whyItMatters": "Meta-labeling literature is built on single-asset time-series rules. Applying it to a cross-sectional factor raises the module's open question on label definition and adds cross-sectional dependence that the standard recipe ignores.",
      "hints": [
        "If the label is absolute return, the secondary model can earn its keep by timing the market; a residual label isolates the stock-specific part the signal is about.",
        "Purge by time across all names, not per name; a per-date normalisation of weights stops dates with many events from dominating.",
        "Feed $\\hat p$ times the expected payoff as an alpha, with risk and turnover penalties, so sizing respects correlations and costs."
      ],
      "keyPoints": [
        "Meta-label on residual return from a point-in-time risk model (market, industry, style) over the holding window, so success means the stock-specific bet worked.",
        "Barriers in units of ex-ante idiosyncratic volatility, vertical barrier at the rebalance horizon; earnings windows excluded, flagged or modelled separately.",
        "Cross-sectional concurrency: purge and embargo by date across all names; weight samples for both time overlap and same-date dependence (e.g. normalise weights per date).",
        "Features computed strictly from information at $t_0$; \"recent efficacy\" uses only bets with $t_1 \\lt t_0$; the universe includes delisted names.",
        "Calibrated probabilities become alphas in an optimiser with risk and turnover constraints; evaluate against the unfiltered signal at matched risk and turnover, net of costs, with the number of trials logged."
      ],
      "followUps": [
        "Should the secondary model be trained separately for the long and short legs? What asymmetries in borrow costs and crash risk argue for it?",
        "How would you detect that the secondary model has learned a known factor (e.g. low volatility) rather than signal-specific failure modes?"
      ],
      "source": {
        "label": "Original design question building on this module's open question on cross-sectional meta-labels and AFML ch. 3–4",
        "url": "",
        "relation": "original"
      }
    }
  ],
  "projects": [
    {
      "id": "fml-labeling-r1",
      "title": "Replication: when do stop-loss rules stop losses? (Kaminski & Lo, US equities vs bonds)",
      "level": "replication",
      "hours": "10–16",
      "paper": {
        "label": "Kaminski & Lo (2014) — When Do Stop-Loss Rules Stop Losses?, Journal of Financial Markets 18",
        "url": "https://doi.org/10.1016/j.finmar.2013.07.001"
      },
      "goal": "Reproduce the empirical result that simple 0/1 stop-loss rules on a monthly US equity buy-and-hold portfolio, switching to long-term government bonds when stopped out, add about 50–100 basis points per month during stopped-out periods over 1950–2004; verify the random-walk proposition with a shuffle placebo; then carry the rule out of sample and into triple-barrier meta-labels.",
      "data": "Free public data only: Ken French Data Library (monthly market excess return plus risk-free rate, as a proxy for the CRSP value-weighted index); long-term government bond returns approximated from a long-maturity yield series (Robert Shiller's online long-rate data, or FRED GS10 from 1953) with a constant-maturity duration approximation. The proxies will not match the paper's CRSP/Ibbotson data exactly; quantify the gap. Use only public or personal data; never employer data.",
      "steps": [
        "Read the paper's definition of the stop-loss-re-entry rule (exit when the cumulative return over a J-month window falls below a threshold gamma; re-enter according to the threshold delta) and of the stopping premium, stopping ratio and the random-walk proposition; reproduce the definitions in code with unit tests on hand-made sequences.",
        "Build monthly equity and bond return series for 1950–2004; check summary statistics (mean, volatility) against those reported in the paper and record the differences.",
        "Run the rule over the paper's parameter grid; report the probability of being stopped out, the stopping premium unconditionally and per stopped-out month, the change in volatility, and Sharpe ratios.",
        "Placebo: shuffle equity returns (and separately, block-bootstrap with 12-month blocks) 1,000 times and recompute the stopping premium for each parameter set.",
        "Out of sample: extend to 2005 to the latest available month with the same grid, and add transaction costs of 10 and 50 bp per switch.",
        "Bridge to labeling: use the best in-sample rule as the lower barrier of a side-aware triple-barrier label on the same monthly data, and compare label class balance and meta-label base rates with and without the stop barrier."
      ],
      "deliverables": [
        "Code with unit tests for the rule and the premium decomposition",
        "Table in the paper's layout for 1950–2004 alongside the published values, plus the out-of-sample table",
        "Placebo distribution plots",
        "Discrepancy write-up (1–2 pages): where the reproduction differs, by how much, and whether index proxy, bond-return approximation, dividend treatment or rule definition explains it"
      ],
      "acceptance": [
        "For the parameter combinations the paper highlights, the stopping premium per stopped-out month lies within the 50–100 bp range reported in the abstract, or the write-up quantifies the shortfall and attributes it to specific data or definition differences.",
        "Proxy check: full-sample monthly mean and volatility of the equity and bond proxies are tabulated next to any summary statistics the paper reports, and every difference above 0.1% per month in the mean is documented.",
        "Placebo: the average stopping premium across i.i.d. shuffles is not positive for any parameter set (within Monte Carlo error), consistent with the random-walk proposition.",
        "Out-of-sample and cost-adjusted tables are reported for the full grid, with the sign of the premium stated.",
        "Labeling bridge: class shares and meta-label base rates with and without the stop barrier are reported."
      ],
      "extensions": [
        "Replicate the serial-correlation and transaction-cost analysis of Lo & Remorov (2017) on a set of long-lived ETFs.",
        "Apply a stop-loss to the Ken French momentum factor (daily) and compare with the drawdown reduction reported by Han, Zhou and Zhu; note theirs operates at the stock level.",
        "Replace the fixed threshold with a volatility-scaled one and test whether the premium survives."
      ]
    }
  ],
  "problems": [
    {
      "id": "fml-labeling-x1",
      "title": "Triple-barrier and meta-labels by hand",
      "points": 9,
      "difficulty": 1,
      "source": {
        "label": "López de Prado (2018), Advances in Financial Machine Learning, ch. 3 (triple-barrier method; meta-labeling)",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>Closing prices on bars 0–12 are</p>\n$$100.0,\\ 101.0,\\ 102.5,\\ 101.2,\\ 99.0,\\ 97.6,\\ 98.9,\\ 100.6,\\ 102.4,\\ 101.6,\\ 103.1,\\ 102.0,\\ 101.9.$$\n<p>Events fire at bars 0, 3, 5 and 8. Use horizontal barriers at log returns $\\pm2\\%$ (that is, $u=\\ell=2$ with $\\hat\\sigma=1\\%$), a vertical barrier 4 bars after the event, and close-only touch checks. For reference, log returns (in %) from each event start to the next four bars are: event 0: $0.995,\\ 2.469,\\ 1.193,\\ -1.005$; event 3: $-2.198,\\ -3.622,\\ -2.299,\\ -0.595$; event 5: $1.323,\\ 3.027,\\ 4.801,\\ 4.017$; event 8: $-0.784,\\ 0.681,\\ -0.391,\\ -0.489$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Give the triple-barrier label $y_i$ and end time $t_{i,1}$ for each event, using the sign of the return when the vertical barrier is hit first.",
          "hints": [
            "Scan each path forward and stop at the first bar where the cumulative log return is $\\ge2\\%$ or $\\le-2\\%$."
          ],
          "solution": "<ul><li>Event 0: $+2.469\\%$ at bar 2 hits the upper barrier: $y=+1$, $t_1=2$.</li><li>Event 3: $-2.198\\%$ at bar 4 hits the lower barrier: $y=-1$, $t_1=4$.</li><li>Event 5: $+3.027\\%$ at bar 7 hits the upper barrier: $y=+1$, $t_1=7$.</li><li>Event 8: no touch in bars 9–12; vertical barrier at bar 12 with return $-0.489\\%$: $y=-1$ (or 0 under the \"no conviction\" convention), $t_1=12$.</li></ul>",
          "rubric": [
            {
              "pts": 1,
              "item": "Event 0: +1 at bar 2"
            },
            {
              "pts": 1,
              "item": "Event 3: −1 at bar 4"
            },
            {
              "pts": 1,
              "item": "Event 5: +1 at bar 7"
            },
            {
              "pts": 1,
              "item": "Event 8: vertical at bar 12, label −1 (or 0 with stated convention)"
            }
          ]
        },
        {
          "label": "b",
          "points": 2,
          "prompt": "Give the fixed-horizon labels with $h=4$ bars and threshold $\\tau=1\\%$. For which events do the two schemes disagree, and what does each disagreement show?",
          "hints": [
            "Use the last entry of each path."
          ],
          "solution": "<p>Four-bar returns: $-1.005\\%$, $-0.595\\%$, $+4.017\\%$, $-0.489\\%$, so the fixed-horizon labels are $-1,\\ 0,\\ +1,\\ 0$. Event 0: fixed horizon says $-1$, but a profit-take would have been hit at bar 2. Event 3: fixed horizon says 0, but the path fell 3.6% on the way and any stop would have triggered. The fixed-horizon label ignores the path, so it does not describe a trade that is managed with exits. (Event 8 agrees under the 0 convention.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Correct fixed-horizon labels"
            },
            {
              "pts": 1,
              "item": "Identifies events 0 and 3 and explains path-dependence"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "A primary model supplies sides $s=(+1,+1,-1,-1)$ for events 0, 3, 5, 8. Compute the side-adjusted triple-barrier outcome and the meta-label $z_i\\in\\{0,1\\}$ for each event, and the primary model's precision. What exactly will a secondary model trained on $z$ learn, and what can it not change?",
          "hints": [
            "Multiply each path by $s_i$; the lower barrier is now a stop-loss for that position."
          ],
          "solution": "<p>Event 0 (long): upper at bar 2, $z=1$. Event 3 (long): stop at bar 4 ($-2.198\\%$), $z=0$. Event 5 (short): side-adjusted path $-1.323\\%,-3.027\\%$, so the stop is hit at bar 7 and $z=0$. Event 8 (short): no touch; side-adjusted vertical return $+0.489\\%\\gt0$, so $z=1$, $t_1=12$. Precision $=2/4=0.5$.</p>\n<p>The secondary model estimates $\\mathbb P[z=1\\mid X]$: the probability that the primary bet in the given direction reaches its profit-take before its stop or deadline. It can only abstain or scale the bet. It cannot flip the side. Its probability becomes the bet size.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Meta-labels 1, 0, 0, 1 with correct side adjustment for shorts"
            },
            {
              "pts": 1,
              "item": "Precision 0.5"
            },
            {
              "pts": 1,
              "item": "Secondary model filters/sizes but cannot change direction"
            }
          ]
        }
      ],
      "takeaway": "A triple-barrier label is a function of the path and records $t_1$; a side turns it into a profit-or-not meta-label. Fixed-horizon labels can contradict what a stop or target would have done."
    },
    {
      "id": "fml-labeling-x2",
      "title": "Constant thresholds turn labels into a volatility proxy",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "López de Prado (2018), Advances in Financial Machine Learning, ch. 3 (fixed-horizon method, dynamic thresholds)",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>Five-day returns are $r\\sim\\mathcal N(0,s^2)$, where $s=1\\%$ in a calm regime and $s=4\\%$ in a stress regime, each regime holding half the sample. Labels are $y=\\operatorname{sign}(r)$ if $|r|\\gt\\tau$ and $0$ otherwise. Scheme A uses a constant $\\tau=2\\%$; scheme B uses $\\tau=1\\cdot\\hat s$ with a perfect volatility forecast $\\hat s=s$. Use $\\Phi(2)=0.97725$, $\\Phi(1)=0.84134$, $\\Phi(0.5)=0.69146$, $\\Phi(0.667)=0.74751$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the label distribution $(\\mathbb P[-1],\\mathbb P[0],\\mathbb P[+1])$ in each regime under A and under B, and the pooled distribution under A.",
          "hints": [
            "$\\mathbb P[y=+1]=1-\\Phi(\\tau/s)$."
          ],
          "solution": "<p>Scheme A: calm $\\tau/s=2$: $(0.0228,\\ 0.9545,\\ 0.0228)$. Stress $\\tau/s=0.5$: $(0.3085,\\ 0.3829,\\ 0.3085)$. Pooled: $(0.1656,\\ 0.6687,\\ 0.1656)$.</p>\n<p>Scheme B: $\\tau/s=1$ in both regimes, so $(0.1587,\\ 0.6827,\\ 0.1587)$ in each.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Scheme A per-regime distributions"
            },
            {
              "pts": 1,
              "item": "Pooled A distribution"
            },
            {
              "pts": 1,
              "item": "Scheme B identical across regimes"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Quantify how much a model that knows only the regime (and nothing about direction) can learn about the label under A. Give (i) the accuracy of the best regime-only predictor of $|y|$ (move vs no move) against the best constant predictor, and (ii) the mutual information $I(y;\\text{regime})$ in bits relative to $H(y)$. What are both under B?",
          "hints": [
            "Predict \"no move\" in calm and \"move\" in stress.",
            "$I=H(\\text{pooled})-\\tfrac12\\big(H(\\text{calm})+H(\\text{stress})\\big)$."
          ],
          "solution": "<p>(i) Regime-only: predict \"no move\" in calm (correct 0.9545) and \"move\" in stress (correct 0.617). Accuracy $=\\tfrac12(0.9545+0.617)=0.786$. The best constant predictor (\"no move\") scores 0.669. That is a gain of 11.7 points with zero directional skill.</p>\n<p>(ii) Entropies in bits: $H(\\text{pooled})=1.248$, $H(\\text{calm})=0.312$, $H(\\text{stress})=1.577$, so $I=1.248-0.945=0.303$ bits, or 24% of the label entropy, explained by the regime alone. Under B the conditional label distribution does not depend on the regime, so $I=0$ and the regime-only predictor has no edge.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Accuracy 0.786 vs 0.669"
            },
            {
              "pts": 2,
              "item": "Mutual information ≈ 0.30 bits (≈ 24% of $H$)"
            },
            {
              "pts": 1,
              "item": "Both vanish under scheme B"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Critique scheme B as used in practice. (i) In a volatility spike, realised five-day volatility is 1.5 times the trailing EWMA forecast. What share of labels is non-zero instead of the intended 31.7%? (ii) Apply the argument to a cross-section of stocks with constant thresholds, and say what the classifier learns.",
          "hints": [
            "Now $\\tau/s_{\\text{true}}=1/1.5$."
          ],
          "solution": "<p>(i) $\\mathbb P[|r|\\gt\\hat s]=2\\big(1-\\Phi(1/1.5)\\big)=2(1-0.7475)=0.505$: half the labels are non-zero instead of 31.7%. Since EWMA forecasts lag, regime transitions still leak into class balance. Features that detect a volatility spike sooner than the EWMA (implied vol, intraday range) will look predictive. Remedies: forecast volatility with faster or implied measures, check class shares by period, and purge such features or test them separately.</p>\n<p>(ii) In a cross-section with a constant $\\tau$, high-volatility names (small caps, biotech, recent IPOs) are mostly labelled $\\pm1$ and utilities mostly 0. The classifier learns \"is this stock volatile\", a known risk characteristic, not an alpha signal. Scale thresholds by each name's ex-ante idiosyncratic volatility, or use residual-return labels.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "50.5% non-zero"
            },
            {
              "pts": 1,
              "item": "Interprets the leak via lagging forecasts and the features that exploit it"
            },
            {
              "pts": 1,
              "item": "Cross-sectional analogue: classifier learns volatility; fix with name-level scaling"
            }
          ]
        }
      ],
      "takeaway": "With a constant threshold, class balance becomes a function of volatility, so a regime-only model explains about a quarter of label entropy here. Volatility scaling removes that leak only to the extent that the volatility forecast is right."
    },
    {
      "id": "fml-labeling-x3",
      "title": "Choosing the meta-label threshold: F1, Sharpe or P&L?",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "López de Prado (2018), Advances in Financial Machine Learning, ch. 3 (meta-labeling, precision/recall, Sharpe as a function of precision)",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>A primary equity signal produces 1,000 bets a year with symmetric payoffs $\\pm\\pi$. In the same period there are 650 profitable opportunities of this kind (the denominator for recall). A secondary model sorts the primary's bets into four score buckets:</p>\n<table><thead><tr><th>Bucket</th><th>A (top)</th><th>B</th><th>C</th><th>D</th></tr></thead>\n<tbody><tr><td>Bets</td><td>150</td><td>250</td><td>300</td><td>300</td></tr><tr><td>Successes</td><td>87</td><td>135</td><td>153</td><td>141</td></tr></tbody></table>\n<p>Trading the top $k$ buckets gives four policies: A, A+B, A+B+C, all. Use $\\theta(p,n)=\\frac{2p-1}{2\\sqrt{p(1-p)}}\\sqrt n$ for the Sharpe ratio of independent bets.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "For each policy compute precision, recall and $F_1$.",
          "hints": [
            "Cumulate bets and successes from the top."
          ],
          "solution": "<table><thead><tr><th>Policy</th><th>$n$</th><th>Successes</th><th>Precision</th><th>Recall</th><th>$F_1$</th></tr></thead>\n<tbody><tr><td>A</td><td>150</td><td>87</td><td>0.580</td><td>0.134</td><td>0.218</td></tr>\n<tr><td>A+B</td><td>400</td><td>222</td><td>0.555</td><td>0.342</td><td>0.423</td></tr>\n<tr><td>A+B+C</td><td>700</td><td>375</td><td>0.536</td><td>0.577</td><td>0.556</td></tr>\n<tr><td>All</td><td>1000</td><td>516</td><td>0.516</td><td>0.794</td><td>0.626</td></tr></tbody></table>\n<p>$F_1$ is maximised by trading everything.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Correct precision and recall for all four"
            },
            {
              "pts": 1,
              "item": "Correct $F_1$ values"
            },
            {
              "pts": 1,
              "item": "Identifies the $F_1$-optimal policy (all)"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "For each policy compute $\\theta$ and the expected annual P&amp;L in units of $\\pi$. Which policy maximises each?",
          "hints": [
            "Expected P&amp;L $=(\\text{successes}-\\text{failures})\\pi=(2s-n)\\pi$."
          ],
          "solution": "<p>$\\theta$: A $=\\frac{0.16}{2\\sqrt{0.2436}}\\sqrt{150}=1.99$; A+B $=\\frac{0.11}{2\\sqrt{0.2470}}\\sqrt{400}=2.21$; A+B+C $=1.90$; all $=1.01$.</p>\n<p>P&amp;L: A $24\\pi$; A+B $44\\pi$; A+B+C $50\\pi$; all $32\\pi$.</p>\n<p>Sharpe is maximised by A+B and P&amp;L by A+B+C, while $F_1$ chose all. Three objectives give three answers.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Sharpe values (2.21 max at A+B)"
            },
            {
              "pts": 1,
              "item": "P&amp;L values (50π max at A+B+C)"
            },
            {
              "pts": 1,
              "item": "States the three different optima"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Explain why $F_1$, accuracy and ROC AUC are poor objectives for choosing this threshold, and which quantity a PM should optimise.",
          "hints": [
            "Which of these metrics depends on the payoff, the bet count or costs?"
          ],
          "solution": "<p>$F_1$ weights recall equally with precision, but missed opportunities cost nothing while losing bets cost $\\pi$. It rewards trading marginal bets with $p$ near or below 0.5 (bucket D has $p=0.47$ and still raises $F_1$). Accuracy and AUC are threshold-free or symmetric, and neither depends on payoffs, bet count or costs. The PM should optimise a risk-adjusted economic objective: the net Sharpe or utility after costs and capacity, at the portfolio level, so that the trade-off between precision and $n$ is priced explicitly.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Explains the mismatch (recall/symmetry vs payoff asymmetry of errors)"
            },
            {
              "pts": 1,
              "item": "Names net-of-cost Sharpe/utility as the objective"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Critique the choice. (i) Each bet costs $0.1\\pi$ round trip: recompute net P&amp;L and the new optimum. (ii) Compute the standard error of bucket A's precision under $p=0.5$ and comment. (iii) Which assumption of $\\theta$ is most suspect for a cross-sectional equity signal?",
          "hints": [
            "Net P&amp;L $=(2s-n-0.1n)\\pi$. SE $=\\sqrt{0.25/n}$."
          ],
          "solution": "<p>(i) Net P&amp;L: A $9\\pi$, A+B $4\\pi$, A+B+C $-20\\pi$, all $-68\\pi$. With costs, only bucket A is worth trading.</p>\n<p>(ii) SE $=\\sqrt{0.25/150}=0.041$, so bucket A's 0.58 is about 2 standard errors above 0.5, and the bucket boundaries were chosen on the same data. The ranking of policies is fragile: choose the threshold in purged CV and count the configurations tried.</p>\n<p>(iii) Independence. Bets on the same date share market and factor shocks, and overlapping holding periods share returns, so the effective $n$ is far below the bet count and $\\theta$ overstates the Sharpe ratio by roughly $\\sqrt{n/n_{\\text{eff}}}$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Net P&amp;L 9, 4, −20, −68; optimum A"
            },
            {
              "pts": 1,
              "item": "SE 0.041 and fragility/selection comment"
            },
            {
              "pts": 1,
              "item": "Independence assumption and its effect on $\\theta$"
            }
          ]
        }
      ],
      "takeaway": "The meta-label threshold is an economic decision: $F_1$ favours trading everything, Sharpe favours high precision with fewer bets, P&amp;L sits between, and costs push towards the most selective bucket."
    },
    {
      "id": "fml-labeling-x4",
      "title": "From probabilities to positions: CDF sizing, averaging, discretisation, limit prices",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "López de Prado (2018), Advances in Financial Machine Learning, ch. 10 (bet sizing from probabilities, averaging active bets, discretisation, dynamic sizes and limit prices)",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>Three meta-labelled bets are active over bars 0–8 (the interval includes $t_0$ and excludes $t_1$):</p>\n<table><thead><tr><th>Bet</th><th>Side</th><th>$\\hat p$</th><th>Active bars</th></tr></thead>\n<tbody><tr><td>1</td><td>+1</td><td>0.55</td><td>0–4</td></tr><tr><td>2</td><td>+1</td><td>0.65</td><td>2–7</td></tr><tr><td>3</td><td>−1</td><td>0.70</td><td>4–8</td></tr></tbody></table>\n<p>Sizes are $m=s\\,(2\\Phi(z)-1)$ with $z=(p-1/K)/\\sqrt{p(1-p)}$. Use $\\Phi(0.1005)=0.5400$, $\\Phi(0.3145)=0.6234$, $\\Phi(0.4364)=0.6687$, $\\Phi(1/3)=0.6306$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Compute $z$ and $m$ for each bet ($K=2$). For a three-class model with top-class probability $\\tilde p=0.5$, compute $z$ and $m$.",
          "hints": [
            "$z_1=0.05/\\sqrt{0.2475}$."
          ],
          "solution": "<p>Bet 1: $z=0.05/0.4975=0.1005$, $m=+0.080$. Bet 2: $z=0.15/0.4770=0.3145$, $m=+0.247$. Bet 3: $z=0.20/0.4583=0.4364$, $m=-0.337$. Three classes: $z=(0.5-1/3)/0.5=0.333$, $m=0.261$. A 50% top-class probability is a real signal when the base rate is 1/3, while a binary 0.5 would give size 0.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Three binary sizes"
            },
            {
              "pts": 1,
              "item": "Three-class $z=1/3$, $m=0.261$ with interpretation"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Compute the averaged position $m_t$ on each bar, and the discretised position with step $d=0.1$.",
          "hints": [
            "Average over the bets active on each bar; round $m_t/d$ to the nearest integer."
          ],
          "solution": "<table><thead><tr><th>Bars</th><th>Active</th><th>$m_t$</th><th>$m^*_t$</th></tr></thead>\n<tbody><tr><td>0–1</td><td>1</td><td>0.080</td><td>0.1</td></tr><tr><td>2–3</td><td>1, 2</td><td>0.164</td><td>0.2</td></tr><tr><td>4</td><td>1, 2, 3</td><td>−0.004</td><td>0.0</td></tr><tr><td>5–7</td><td>2, 3</td><td>−0.045</td><td>0.0</td></tr><tr><td>8</td><td>3</td><td>−0.337</td><td>−0.3</td></tr></tbody></table>\n<p>Discretisation removes the trade at bar 5 (from $-0.004$ to $-0.045$), which would otherwise cost money for a tiny change of target.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Correct averaged positions"
            },
            {
              "pts": 1,
              "item": "Correct discretised positions"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Dynamic sizing uses $m(\\omega,x)=x/\\sqrt{\\omega+x^2}$, where $x$ is the forecast price minus the current price. Calibrate $\\omega$ so that a divergence of 10 maps to $m=0.95$. With a forecast of 110, at what price does the function prescribe a position of 0.5?",
          "hints": [
            "Invert: $\\omega=x^2(1/m^2-1)$ and $x=m\\sqrt{\\omega/(1-m^2)}$."
          ],
          "solution": "<p>$\\omega=100\\,(1/0.9025-1)=10.80$. For $m=0.5$: $x=0.5\\sqrt{10.80/0.75}=1.898$, so the price is $110-1.898=108.10$. Check: $1.898/\\sqrt{10.80+3.60}=0.5$. Limit orders for successive size increments are placed at the prices obtained by inverting $m$, so the book scales in as price diverges from the forecast.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\omega\\approx10.80$"
            },
            {
              "pts": 1,
              "item": "Inversion formula"
            },
            {
              "pts": 1,
              "item": "Price ≈ 108.10"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Explain why the CDF map is flat near $p=1/2$ and why that is desirable. Then critique: if bet 2's model is overconfident and the true success probability is 0.55, by what factor is the bet oversized, and what is the systematic consequence across a book of such bets?",
          "hints": [
            "$dm/dp$ at $p=1/2$ is finite and the map is S-shaped. Compare $m(0.65)$ with $m(0.55)$."
          ],
          "solution": "<p>Near $p=1/2$, $z\\approx2(p-\\tfrac12)$, and $m=2\\Phi(z)-1$ is smooth and nearly linear there with slope about 1.6. Small probability edges, which are mostly estimation noise, map to small positions. The map saturates near 1, which limits the damage from extreme scores. With true $p=0.55$, the correct size is 0.080 but the model gives 0.247, about <strong>3.1 times</strong> too large. Overconfidence comes from in-sample probabilities, trees fit on overlapping samples, and class re-weighting. It inflates every size, so realised volatility exceeds target and losses cluster. Calibrate on purged out-of-fold predictions (isotonic or Platt), check reliability diagrams by year, and scale the book to a risk target rather than to raw sizes.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Flatness/near-linearity near 1/2 and why it is desirable"
            },
            {
              "pts": 1,
              "item": "Oversizing factor ≈ 3.1"
            },
            {
              "pts": 1,
              "item": "Consequence and remedy (calibration on purged OOF, risk targeting)"
            }
          ]
        }
      ],
      "takeaway": "Bet sizing is calibration followed by a monotone map, then averaging and discretisation to control turnover. If the probabilities are overconfident, every size is too large and the book's risk is too high."
    },
    {
      "id": "fml-labeling-x5",
      "title": "Trend scanning picks a window twice the length of the trend",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "López de Prado (2020), Machine Learning for Asset Managers, ch. 5 (trend-scanning labels)",
        "url": "https://doi.org/10.1017/9781108883658",
        "relation": "motivated by"
      },
      "stem": "<p>Trend scanning fits $x_{t+l}=\\beta_0+\\beta_1l+\\varepsilon_{t+l}$ for $l=0,\\dots,L-1$, computes the slope $t$-statistic, and keeps $L^*=\\arg\\max_L|\\hat t_{\\beta_1}(L)|$. Assume i.i.d. noise with variance $\\sigma^2$, and that $\\sigma$ is known (or the noise dominates the residual).</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Show that $\\operatorname{Var}(\\hat\\beta_1)=12\\sigma^2/\\big(L(L^2-1)\\big)$. For a trend that persists through the whole window ($x_{t+l}=\\beta l+\\varepsilon$), give the noise-free $t$-statistic as a function of $L$ and its growth rate.",
          "hints": [
            "$\\operatorname{Var}(\\hat\\beta_1)=\\sigma^2/S_{xx}$ with $S_{xx}=\\sum_l(l-\\bar l)^2$; use $\\sum_{l=0}^{L-1}l^2$."
          ],
          "solution": "<p>$S_{xx}=\\sum_{l=0}^{L-1}l^2-L\\bar l^2=\\frac{(L-1)L(2L-1)}{6}-\\frac{L(L-1)^2}{4}=\\frac{L(L^2-1)}{12}$, so $\\operatorname{Var}(\\hat\\beta_1)=12\\sigma^2/(L(L^2-1))$. With a persistent trend, $\\hat\\beta_1$ is unbiased for $\\beta$ and</p>\n$$t(L)=\\frac{\\beta}{\\sigma}\\sqrt{\\frac{L(L^2-1)}{12}}\\sim\\frac{\\beta}{\\sigma}\\frac{L^{3/2}}{\\sqrt{12}},$$\n<p>which increases without bound. If the trend never ends, the scan always picks the longest window in the grid.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Computes $S_{xx}=L(L^2-1)/12$"
            },
            {
              "pts": 1,
              "item": "Variance formula"
            },
            {
              "pts": 1,
              "item": "$t\\propto L^{3/2}$ and the implication"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Now the trend lasts $K$ bars and then stops: $x_{t+l}=\\beta\\min(l,K)+\\varepsilon$. Treating $l$ as continuous on $[0,L]$, show that for $L\\ge K$ the noise-free statistic is $t(L)=\\frac{\\beta K^2}{\\sqrt{12}\\,\\sigma}\\,\\frac{3-2K/L}{\\sqrt L}$, and that it is maximised at $L^*=2K$. By how much does $t(2K)$ exceed $t(K)$?",
          "hints": [
            "$t=\\hat\\beta_1/\\mathrm{se}$ with $\\hat\\beta_1=\\operatorname{Cov}(l,f)/\\operatorname{Var}(l)$, $\\operatorname{Var}(l)=L^2/12$, $\\mathrm{se}=\\sigma\\sqrt{12/L^3}$. This gives $t=\\sqrt{12}\\operatorname{Cov}(l,f)/(\\sigma\\sqrt L)$.",
            "For uniform $l$ on $[0,L]$ with $f=\\min(l,K)$: $\\mathbb E[f]=K-K^2/(2L)$ and $\\mathbb E[lf]=KL/2-K^3/(6L)$."
          ],
          "solution": "<p>With $l\\sim U[0,L]$: $\\hat\\beta_1=\\operatorname{Cov}(l,f)/\\operatorname{Var}(l)$, $\\operatorname{Var}(l)=L^2/12$, and $\\mathrm{se}=\\sigma/\\sqrt{S_{xx}}=\\sigma\\sqrt{12/L^3}$. So $t=\\frac{12\\operatorname{Cov}}{L^2}\\cdot\\frac{L^{3/2}}{\\sqrt{12}\\sigma}=\\frac{\\sqrt{12}\\operatorname{Cov}(l,f)}{\\sigma\\sqrt L}$.</p>\n<p>For $f=\\beta\\min(l,K)$ and $L\\ge K$: $\\mathbb E[f]/\\beta=K-\\frac{K^2}{2L}$ and $\\mathbb E[lf]/\\beta=\\frac1L\\big(\\frac{K^3}{3}+\\frac{K(L^2-K^2)}2\\big)=\\frac{KL}2-\\frac{K^3}{6L}$. Hence</p>\n$$\\frac{\\operatorname{Cov}(l,f)}{\\beta}=\\frac{KL}2-\\frac{K^3}{6L}-\\frac L2\\Big(K-\\frac{K^2}{2L}\\Big)=\\frac{K^2}{4}-\\frac{K^3}{6L}=\\frac{K^2}{12}\\Big(3-\\frac{2K}L\\Big),$$\n$$t(L)=\\frac{\\beta K^2}{\\sqrt{12}\\,\\sigma}\\cdot\\frac{3-2K/L}{\\sqrt L}.$$\n<p>Let $g(L)=3L^{-1/2}-2KL^{-3/2}$. Then $g'(L)=-\\tfrac32L^{-3/2}+3KL^{-5/2}=0$ gives $L^*=2K$. Compare: $t(K)=\\frac{\\beta K^{3/2}}{\\sqrt{12}\\sigma}$ (also the $L\\le K$ formula at $L=K$) and $t(2K)=\\frac{\\beta K^2}{\\sqrt{12}\\sigma}\\cdot\\frac{2}{\\sqrt{2K}}=\\sqrt2\\,t(K)$. The scan prefers a window twice the trend's length, with a $t$-statistic about 41% larger. Discrete check: for $K=20$ the exact maximiser is $L=41$, and $t(41)/t(20)=1.47$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Expresses $t$ through $\\operatorname{Cov}(l,f)/\\sqrt L$"
            },
            {
              "pts": 2,
              "item": "Covariance $\\frac{K^2}{12}(3-2K/L)$"
            },
            {
              "pts": 1,
              "item": "Optimisation giving $L^*=2K$"
            },
            {
              "pts": 1,
              "item": "Ratio $\\sqrt2$"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Interpret for labelling: with $K=20$ bars, what end time $t_1$ does the scan report, and what does that do to the label's meaning and to the downstream sample-weighting and purging machinery?",
          "hints": [
            "$t_1=t+L^*-1$."
          ],
          "solution": "<p>The scan reports $t_1\\approx t+39$: the label claims a 40-bar trend when the actual move lasted 20 bars. The extra 20 bars are flat, so the label's span overstates the holding period that captured the move. Overlap between labels then doubles, average uniqueness halves, and purging removes twice as many training observations around each test fold. The weight $|t^*|$ is also inflated by $\\sqrt2$ relative to the true trend window.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$t_1\\approx t+39$ and the overstated horizon"
            },
            {
              "pts": 1,
              "item": "Consequences for uniqueness/overlap and purging"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Critique the derivation. Simulations with $K=20$ give median $L^*=40$ when $\\beta/\\sigma=0.1$, but 25 when $\\beta/\\sigma=0.5$ and 20 when $\\beta/\\sigma=2$ (grid in steps of 5, estimated standard errors). Explain the shift, and name one more reason the scan's $t$-values should not be read as test statistics.",
          "hints": [
            "What happens to the residual variance when the fitted line misses a kink that is large relative to the noise?"
          ],
          "solution": "<p>The derivation fixed the standard error at its noise level. In practice OLS estimates it from residuals, which include the misfit of a straight line through a kinked path. When $\\beta K/\\sigma$ is large, the misfit for $L\\gt K$ dominates the residual variance, inflates the standard error, and pulls $L^*$ back toward $K$. In the noise-dominated case ($\\beta/\\sigma=0.1$) the misfit is negligible and $L^*\\approx2K$ as derived. Further reasons the $t$-values are not tests: residuals are autocorrelated (the regression is on price levels, and the noise around a trend is not i.i.d.), so OLS standard errors are wrong; and the maximum over a grid of overlapping windows is a selection, whose null distribution is not Student's $t$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Misfit in residual variance explains the shift with SNR"
            },
            {
              "pts": 1,
              "item": "Autocorrelation and/or max-over-grid selection bias"
            }
          ]
        }
      ],
      "takeaway": "When the residual is noise-dominated, trend scanning maximises $t$ at a window twice the true trend length, $\\sqrt2$ stronger than the right window. Label end times and $|t|$ weights inherit this bias."
    },
    {
      "id": "fml-labeling-x6",
      "title": "Barriers cannot create edge: Wald and the meta-label base rate",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Wald (1944), On cumulative sums of random variables, Ann. Math. Statist. 15; AFML ch. 3",
        "url": "https://doi.org/10.1214/aoms/1177731235",
        "relation": "motivated by"
      },
      "stem": "<p>A long position is opened at an event and log price follows $X_t=\\mu t+\\sigma W_t$ (time in days, $X_0=0$), with $\\mu=0.04\\%$ per day and $\\sigma=1\\%$ per day. The profit-take is at $+b=+1\\%$ and the stop at $-a=-2\\%$ (so $[u,\\ell]=[1,2]$ with $\\hat\\sigma=1\\%$). There is no vertical barrier and monitoring is continuous.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Derive $\\mathbb P[\\text{profit-take first}]$ for general $\\mu,a,b$, check the driftless limit, and evaluate it.",
          "hints": [
            "$e^{-\\theta X_t}$ with $\\theta=2\\mu/\\sigma^2$ is a martingale (the scale function)."
          ],
          "solution": "<p>Let $\\theta=2\\mu/\\sigma^2$. Then $M_t=e^{-\\theta X_t}$ is a martingale, since $\\mathbb E[e^{-\\theta X_t}]=e^{-\\theta\\mu t+\\theta^2\\sigma^2t/2}=1$. Optional stopping at the exit time $\\tau$ with $P=\\mathbb P[X_\\tau=b]$:</p>\n$$1=Pe^{-\\theta b}+(1-P)e^{\\theta a}\\ \\Rightarrow\\ P=\\frac{e^{\\theta a}-1}{e^{\\theta a}-e^{-\\theta b}}.$$\n<p>As $\\mu\\to0$, $P\\to\\frac{a}{a+b}$. Here $\\theta=2(0.0004)/0.0001=8$, $\\theta a=0.16$, $\\theta b=0.08$: $P=\\frac{1.17351-1}{1.17351-0.92312}=0.6929$. Driftless: $2/3$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Exponential martingale"
            },
            {
              "pts": 1,
              "item": "Optional stopping to the closed form"
            },
            {
              "pts": 1,
              "item": "Driftless limit $a/(a+b)$"
            },
            {
              "pts": 1,
              "item": "Value ≈ 0.693"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Use Wald's identity to show that $\\mathbb E[X_\\tau]=\\mu\\,\\mathbb E[\\tau]$. Compute the expected P&amp;L per bet and $\\mathbb E[\\tau]$, and compare with $ab/\\sigma^2$ at $\\mu=0$.",
          "hints": [
            "$X_\\tau-\\mu\\tau=\\sigma W_\\tau$ and $\\mathbb E[W_\\tau]=0$ when $\\mathbb E[\\tau]\\lt\\infty$."
          ],
          "solution": "<p>$\\mathbb E[X_\\tau]=\\mu\\mathbb E[\\tau]+\\sigma\\mathbb E[W_\\tau]=\\mu\\mathbb E[\\tau]$ (Wald). Expected P&amp;L $=bP-a(1-P)=0.01(0.6929)-0.02(0.3071)=0.0789\\%$ per bet, so $\\mathbb E[\\tau]=0.000788/0.0004=1.97$ days. At $\\mu=0$, $\\mathbb E[\\tau]=ab/\\sigma^2=2$ days and the expected P&amp;L is 0.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Wald identity argument"
            },
            {
              "pts": 1,
              "item": "Expected P&amp;L ≈ 0.079%"
            },
            {
              "pts": 1,
              "item": "$\\mathbb E[\\tau]\\approx1.97$ days vs 2"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "A colleague reports that this rule \"wins 69% of the time, so the meta-label base rate shows strong edge\". Explain what the 69% and the expected P&amp;L actually measure.",
          "hints": [
            "Separate geometry from drift."
          ],
          "solution": "<p>Two thirds of the 69% is geometry: with a stop twice as far as the target, a driftless walk hits the target first with probability $2/3$. The drift adds only 2.6 points. Wald's identity shows the edge per unit of holding time is exactly $\\mu$, the same as buy-and-hold. Barriers change the hit rate and the holding time, not the drift earned per day. A meta-label's precision must be compared with the base rate $a/(a+b)$, not with 0.5, and edge must be judged per unit time and risk.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Base rate 2/3 from barrier geometry"
            },
            {
              "pts": 1,
              "item": "Edge per unit time equals $\\mu$ regardless of barriers"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Critique: name the assumptions under which barrier choice <em>can</em> change expected P&amp;L per unit time, and compute the net expected return per day if each round trip costs 5 bp.",
          "hints": [
            "Net per day $=\\mu-c/\\mathbb E[\\tau]$."
          ],
          "solution": "<p>Optional stopping relies on a constant drift plus a martingale, continuous paths and no costs. Barrier choice matters when (i) returns are predictable from the path (mean reversion or momentum make $\\mu$ state-dependent, so exits can select favourable states); (ii) there are gaps or jumps, so stops fill beyond $-a$ (overshoot) and the realised payoff is not $\\{b,-a\\}$; (iii) costs exist: shorter holding times mean more round trips. Net: $0.04\\%-0.05\\%/1.97=0.0146\\%$ per day, about 1.5 bp instead of 4 bp. The tight barriers spend about 63% of the drift on costs.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Valid conditions: state-dependent drift, jumps/overshoot, costs (at least two)"
            },
            {
              "pts": 1,
              "item": "Net ≈ 1.46 bp/day"
            }
          ]
        }
      ],
      "takeaway": "For a drift-plus-martingale price, barriers only trade hit rate against holding time: $\\mathbb E[\\text{PnL}]=\\mu\\,\\mathbb E[\\tau]$. Compare meta-label precision with $a/(a+b)$, and remember that tighter exits mean more trading costs."
    }
  ]
}
);
