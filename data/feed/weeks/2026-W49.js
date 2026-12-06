LAB.feed({
 "week": "2026-W49",
 "generated": "2026-12-06",
 "window": [
  "2026-11-29",
  "2026-12-06"
 ],
 "inWindow": 328,
 "collected": 5688,
 "topics": [
  {
   "key": "quant",
   "label": "Quant Finance",
   "count": 44,
   "sections": [
    {
     "type": "paper",
     "label": "Papers",
     "items": [
      {
       "id": "d71ca4609364",
       "t": "Does End-to-End Portfolio Optimization Always Need Constrained Decision-Focused Learning?",
       "u": "https://arxiv.org/abs/2612.02021v1",
       "src": "arXiv q-fin.PM",
       "d": "2026-12-01",
       "s": 19,
       "kw": [
        "long-short",
        "portfolio optimization",
        "covariance",
        "signal"
       ],
       "a": "End-to-end portfolio learning trains a covariance model directly on the realized risk of the portfolio it produces. When an investor cannot sell short, it feels natural to train with the same long-only optimizer used in practice. We test whether this alignment actually helps or whether forbidding short sales instead…"
      },
      {
       "id": "5850e1d91f89",
       "t": "Reinforcement Learning of Active Weights for Portfolio Optimization",
       "u": "https://arxiv.org/abs/2612.04137v1",
       "src": "arXiv q-fin.PM",
       "d": "2026-12-02",
       "s": 19,
       "kw": [
        "portfolio optimization",
        "reinforcement learning",
        "sharpe"
       ],
       "a": "While most work on reinforcement learning for portfolio optimization assumes an action space of next-timestep portfolio weights, this study explores a novel approach in which the action space consists of recommended active weights with respect to a given benchmark. By asking the RL agent to learn only tilts with…"
      },
      {
       "id": "61d35b178335",
       "t": "The construction premium",
       "u": "https://arxiv.org/abs/2612.01559v1",
       "src": "arXiv q-fin.PM",
       "d": "2026-12-01",
       "s": 9,
       "kw": [
        "alpha",
        "factor",
        "sharpe"
       ],
       "a": "Factors that sort on the same characteristic earn different alphas, depending on how they are constructed. Across 23,040 specifications of each of 170 characteristics, a Bayesian hierarchical model separates the alpha of a characteristic from the construction premium of each choice. Out of sample, the factors with the…"
      },
      {
       "id": "01158d643a28",
       "t": "Does News Sentiment Add to Return Forecasts? A Leakage-Controlled Walk-Forward Evaluation with Market-Aligned Labels",
       "u": "https://arxiv.org/abs/2611.40394v1",
       "src": "arXiv q-fin.TR",
       "d": "2026-11-30",
       "s": 8,
       "kw": [
        "long/short",
        "signal"
       ],
       "a": "Does news sentiment help predict stock returns? This paper tests a simple idea on market data: add a causal headline-sentiment signal to a standard set of price-based features and check, under strict out-of-sample rules, whether next-day return forecasts improve. Sentiment is zero when there is no news and otherwise…"
      },
      {
       "id": "a5467386dc8a",
       "t": "The critical transaction cost in market impact games: a proof for convex decay kernels, and counterexamples",
       "u": "https://arxiv.org/abs/2612.01403v1",
       "src": "arXiv q-fin.TR",
       "d": "2026-12-01",
       "s": 8,
       "kw": [
        "transaction cost"
       ],
       "a": "We study critical quadratic transaction costs in discrete-time market impact games with transient price impact. Equilibrium strategies are linear combinations of two basis vectors, one for the common part of the traders' inventories and one for their differences, and for small costs these vectors can contain trades of…"
      },
      {
       "id": "818dccce7e75",
       "t": "Augmenting LSTM performance on financial time series forecasting via architecture search",
       "u": "https://arxiv.org/abs/2612.01811v2",
       "src": "arXiv q-fin.TR",
       "d": "2026-12-01",
       "s": 8,
       "kw": [
        "long short",
        "machine learning"
       ],
       "a": "Modern machine learning models for financial time series forecasting, e.g. DeepLOB, leverage ad hoc architectures, characterized by strong inductive biases, to achieve state-of-the-art performance. We show that the architectural tailoring can be avoided, with minimal performance losses, by deploying appropriate NAS…"
      },
      {
       "id": "80386f2751f9",
       "t": "Diffusion of the correlation matrix of stock returns: empirical patterns and a model driven by the volatility of risk factors",
       "u": "https://arxiv.org/abs/2612.04096v1",
       "src": "arXiv q-fin.PM",
       "d": "2026-12-02",
       "s": 8,
       "kw": [
        "factor",
        "quant"
       ],
       "a": "Measuring how the correlation matrix of stock returns changes over time is difficult, because the changes of the true matrix are hidden by measurement noise. We use five minute returns and reduce the matrix of 500 stocks to 23 market-neutral risk factors built from financial information, which makes it possible to…"
      },
      {
       "id": "1ca39fa38684",
       "t": "Uniform Estimation of Portfolio Fourth Moments in a Basis of Sign Symmetry",
       "u": "https://arxiv.org/abs/2612.01061v1",
       "src": "arXiv q-fin.PM",
       "d": "2026-12-01",
       "s": 6,
       "kw": [
        "factor",
        "covariance"
       ],
       "a": "We study uniform estimation of the portfolio fourth moment $m_4(w) = \\mathbb{E}\\langle w,x\\rangle^4$ over weights $w\\in\\mathbb{R}^n$ of $n$ assets from $T$ i.i.d. observations. Without structure, the minimax rate $\\sqrt{n/T}$ is attained only by exponential-time estimators, the sample cokurtosis tensor needs $T$ of…"
      },
      {
       "id": "2700b8695d0c",
       "t": "Do Large Language Models Chase Trends? Evidence from Look-Ahead-Free Daily Forecasts of the Nasdaq-100",
       "u": "https://arxiv.org/abs/2612.04972v1",
       "src": "arXiv q-fin.ST",
       "d": "2026-12-03",
       "s": 5,
       "kw": [
        "long-short"
       ],
       "a": "Large language models (LLMs) are increasingly asked to read and forecast markets, but most evaluations score them on history the models may have memorized. We run a prospective test instead. Five LLMs, all released before the test period, forecast the Nasdaq-100 index every trading day from September 2, 2025, to…"
      },
      {
       "id": "86c3229ed528",
       "t": "Anchored Identification of Market Regimes for Dynamic Asset Allocation",
       "u": "https://arxiv.org/abs/2611.41189v1",
       "src": "arXiv q-fin.PM",
       "d": "2026-11-30",
       "s": 3,
       "kw": [
        "sharpe"
       ],
       "a": "A portfolio manager who allocates assets depending on market regimes needs the regimes to retain their economic meaning when the underlying model is re-estimated. We develop a semi-supervised procedure that uses economic templates and fourteen historical months selected as clear examples of crisis, inflation,…"
      },
      {
       "id": "10bbd8cd4838",
       "t": "NoLBERT Calls It: What Managers Will Say, and When the Market Knows It",
       "u": "https://arxiv.org/abs/2611.41813v1",
       "src": "arXiv q-fin.TR",
       "d": "2026-11-30",
       "s": 3,
       "kw": [
        "backtest"
       ],
       "a": "Kalshi sells contracts that pay a dollar if a company's executives say a given word on their next earnings call. We show that a language model with no view of the future can forecast these words, and that a week before the call it knows something the market does not. NoLBERT-Mentions reads a firm's two previous calls…"
      },
      {
       "id": "982524f8b743",
       "t": "Options Flow in Spot Crypto ETFs Does Not Predict the Weekend: A Pre-Specified Null, a Contrarian Lead, and a Frozen Forward Test",
       "u": "https://arxiv.org/abs/2612.02319v1",
       "src": "arXiv q-fin.TR",
       "d": "2026-12-01",
       "s": 3,
       "kw": [
        "signal"
       ],
       "a": "Spot bitcoin and ether ETFs trade options during US market hours, while the coins they hold trade all weekend. Does Friday's options flow in these ETFs predict the weekend crypto move? We test this with the printed flow that retail traders see: notable prints recorded by a commercial flow provider on IBIT, ETHA, FBTC,…"
      },
      {
       "id": "81e6f6aaf027",
       "t": "From Forecast Error to Trading Outcomes: A Chronological Decision-Layer Evaluation of Frozen Models in Hourly Bitcoin",
       "u": "https://arxiv.org/abs/2612.03609v1",
       "src": "arXiv q-fin.ST",
       "d": "2026-12-02",
       "s": 3,
       "kw": [
        "reversal"
       ],
       "a": "We evaluate 45 frozen forecast streams from seven families through a chronological decision layer with abstention, IR* threshold adaptation and annual configuration selection. We use 2017 calibration histories and 65,646 common return intervals in 2018-2025, execute at one-minute-delayed opens and charge actual…"
      },
      {
       "id": "ac1777829327",
       "t": "The Consensus Trap: LLM-Driven Algorithmic Trading, Crowding, and Fragility in Digital Asset Markets",
       "u": "https://arxiv.org/abs/2612.05866v1",
       "src": "arXiv q-fin.TR",
       "d": "2026-12-03",
       "s": 3,
       "kw": [
        "machine learning"
       ],
       "a": "Institutional traders increasingly deploy foundation large language models (LLMs) to parse real-time news and execute low-latency algorithmic strategies, yet shared model architectures risk synchronizing order flows across the market. Exploiting the public launch of GPT4 as an exogenous shock in a 24/7 digital asset…"
      },
      {
       "id": "10cba0f89956",
       "t": "The Pairing Bias: Pricing and Liquidity Distortions in Graph-Structured Markets",
       "u": "https://arxiv.org/abs/2611.41622v1",
       "src": "arXiv q-fin.TR",
       "d": "2026-11-30",
       "s": 2,
       "kw": [
        "quant"
       ],
       "a": "Unlike stock markets, where every asset is quoted in the local currency, on-chain AMM markets are graph-structured. A token can be paired with any other token, and its USD price is derived through intermediate tokens (its hubs, such as ETH). Market-data platforms and traders still rely on standard metrics such as…"
      }
     ]
    },
    {
     "type": "substack",
     "label": "Blogs & Substacks",
     "items": [
      {
       "id": "46ea4a0921b5",
       "t": "Basis Momentum: What Trend Followers Can Learn From a Mostly One-Sided Commodity Signal",
       "u": "https://alphaarchitect.com/commodity-basis-momentum-positive-signals/",
       "src": "Alpha Architect",
       "d": "2026-12-02",
       "s": 15,
       "kw": [
        "alpha",
        "momentum",
        "signal"
       ],
       "a": "A popular commodity signal's two halves carried different information. Stronger positive readings predicted higher returns; how far below zero a reading fell said little about outright returns. The catch: the gap has narrowed since 2010. Basis Momentum: What Trend Followers Can Learn From a Mostly One-Sided Commodity…"
      },
      {
       "id": "04edd250e228",
       "t": "When Everyone Chases the Same Signal, Markets Get Worse: New Evidence on Anomaly Trading and Liquidity",
       "u": "https://alphaarchitect.com/anomaly-trading/",
       "src": "Alpha Architect",
       "d": "2026-12-04",
       "s": 12,
       "kw": [
        "alpha",
        "factor",
        "signal"
       ],
       "a": "Heavy anomaly exposure comes with a real cost — wider spreads, higher volatility, and greater adverse selection. For investors implementing factor and anomaly strategies, this has direct implications for expected net-of-cost returns. When Everyone Chases the Same Signal, Markets Get Worse: New Evidence on Anomaly…"
      },
      {
       "id": "a36abd68ceec",
       "t": "Noise Traders Matter! How Household Biases Show Up in Stock Prices",
       "u": "https://alphaarchitect.com/household-biases-stock-prices/",
       "src": "Alpha Architect",
       "d": "2026-11-30",
       "s": 3,
       "kw": [
        "alpha"
       ],
       "a": "Households own less than a fifth of Norway's stock market. In a new model, they account for far more of the cross-stock variation in price changes, and the most biased households do much of it. Noise Traders Matter! How Household Biases Show Up in Stock Prices was originally published at Alpha Architect . Please read…"
      }
     ]
    },
    {
     "type": "podcast",
     "label": "Podcasts",
     "items": [
      {
       "id": "7742007ea280",
       "t": "Hidden Assets Powered the Mag Seven | Jacob Pozharny on Valuing What Can't Be Seen",
       "u": "https://podcasters.spotify.com/pod/show/excess-returns/episodes/Hidden-Assets-Powered-the-Mag-Seven--Jacob-Pozharny-on-Valuing-What-Cant-Be-Seen-e3t84ro",
       "src": "Excess Returns",
       "d": "2026-11-30",
       "s": 14,
       "kw": [
        "factor",
        "equity",
        "momentum",
        "signal",
        "reversal"
       ],
       "a": "Jacob Pozharny of Bridgeway Capital Management explains when book value can help investors spot a cheap stock and when it can lead them astray. A company that builds a factory puts an asset on its balance sheet. A company that builds a brand or develops software can record much of that spending as an expense. The same…"
      },
      {
       "id": "a4b488f646a6",
       "t": "The Bubble No One Can Let Pop | Harris Kupperman on What AI Spending Is Hiding in the Economy",
       "u": "https://podcasters.spotify.com/pod/show/excess-returns/episodes/The-Bubble-No-One-Can-Let-Pop--Harris-Kupperman-on-What-AI-Spending-Is-Hiding-in-the-Economy-e3tgei7",
       "src": "Excess Returns",
       "d": "2026-12-03",
       "s": 2,
       "kw": [
        "hedge fund"
       ],
       "a": "Harris “Kuppy” Kupperman of Praetorian Capital looks at the AI boom the way he looks at an oil boom. Demand can grow for years and investors can still lose money if too many producers build capacity at once. That distinction helps explain why he doubts the returns on data centers yet sees an opportunity in the…"
      }
     ]
    }
   ],
   "experts": [
    {
     "expert": "Marcos López de Prado",
     "role": "quant researcher, author of Advances in Financial Machine Learning",
     "recommendation": "Advances in Financial Machine Learning (book) + purged/embargoed cross-validation",
     "url": "https://www.wiley.com/en-us/Advances+in+Financial+Machine+Learning-p-9781119482086",
     "note": "Already the Stage B spine of this project's skill roadmap; his recurring public argument is that naive K-fold CV leaks on overlapping financial labels — the single most-cited methodological fix in quant ML."
    },
    {
     "expert": "Cliff Asness",
     "role": "co-founder & CIO, AQR Capital",
     "recommendation": "AQR Capital research papers on factor investing (value, momentum, quality) and 'Fact, Fiction, and Momentum Investing'",
     "url": "https://www.aqr.com/Insights/Research",
     "note": "Standing recommendation to understand factor premia empirically before layering ML on top — the classical cross-sectional-equity foundation."
    },
    {
     "expert": "Ernest P. Chan",
     "role": "quant trader, author of Algorithmic Trading / Machine Trading",
     "recommendation": "Algorithmic Trading: Winning Strategies and Their Rationale (book)",
     "url": "https://www.epchan.com/books/",
     "note": "Practitioner-level, code-adjacent complement to López de Prado's more academic treatment — good for the implementation side of the skill roadmap."
    },
    {
     "expert": "Andrew Lo",
     "role": "MIT Sloan, author of Adaptive Markets",
     "recommendation": "Adaptive Markets: Financial Evolution at the Speed of Thought (book)",
     "url": "https://mitpress.mit.edu/9780691191362/adaptive-markets/",
     "note": "Reframes EMH via an evolutionary lens — useful context for why signals decay (directly relevant to the roadmap's \"alpha decay\" discussion)."
    },
    {
     "expert": "WorldQuant BRAIN / Igor Tulchinsky",
     "role": "WorldQuant founder",
     "recommendation": "101 Formulaic Alphas (arXiv:1601.00991)",
     "url": "https://arxiv.org/abs/1601.00991",
     "note": "The canonical public reference for what a cross-sectional 'alpha' looks like in practice; already cited in this project's career roadmap."
    },
    {
     "expert": "Giuseppe Paleologo (\"Gappy\")",
     "role": "Global Head of Quantitative Research, Balyasny Asset Management; author of Advanced Portfolio Management and The Elements of Quantitative Investing (Wiley, 2025); X @__paleologo",
     "recommendation": "Learning Theory from First Principles by Francis Bach (free PDF) — 'covers everything that matters'",
     "url": "https://www.di.ens.fr/~fbach/ltfp_book.pdf",
     "note": "Verified from his own X timeline (2025-03-27). He separately maintains a public compiled book-recommendations doc (linked from a 2024-08-14 post) — check his pinned/recent posts for the current version."
    },
    {
     "expert": "Giuseppe Paleologo (\"Gappy\")",
     "role": "Global Head of Quantitative Research, Balyasny Asset Management; X @__paleologo",
     "recommendation": "Patterns, Predictions, and Actions by Moritz Hardt & Benjamin Recht (free PDF) — deep learning, generalization, causality, sequential methods",
     "url": "https://mlstory.org/",
     "note": "'A book of ideas by two very good researchers' per his 2025-05-17 post. Complements the quant skill roadmap's ML-theory track."
    },
    {
     "expert": "Giuseppe Paleologo (\"Gappy\")",
     "role": "Global Head of Quantitative Research, Balyasny Asset Management; X @__paleologo",
     "recommendation": "Fundamentals of Heavy Tails by Nair, Wierman & Zwart — standing recommendation for understanding fat-tailed phenomena in returns",
     "url": "https://adamwierman.com/wp-content/uploads/2021/09/HeavyTails.pdf",
     "note": "From a 2025-01-15 thread; directly relevant to why Sharpe/mean-variance assumptions break down on real return distributions (same point Robot James makes below)."
    },
    {
     "expert": "Giuseppe Paleologo (\"Gappy\")",
     "role": "Global Head of Quantitative Research, Balyasny Asset Management; X @__paleologo",
     "recommendation": "Regression and Other Stories (Gelman, Hill, Vehtari) + Harrell's Regression Modeling Strategies + Wasserman's All of Statistics + Bruce Hansen's Probability and Statistics for Economists — standing Bayesian/regression stats stack",
     "url": "https://avehtari.github.io/ROS-Examples/",
     "note": "From a 2025-01-16 post ('I usually recommend...'). BDA3 (Gelman et al.) is also freely available per a later 2025-09-14 post pointing to Gelman's own blog."
    },
    {
     "expert": "Robot James",
     "role": "systematic/crypto trader, robotjames.substack.com; X @therobotjames (~79k followers)",
     "recommendation": "Standing framework — 3 types of systematic strategy that 'can work', ranked by turnover: (1) risk-premia harvesting, (2) economically-sensible slow-converging inefficiencies, (3) fast-converging supply/demand imbalance trading",
     "url": "https://robotjames.substack.com/",
     "note": "Recurring practitioner theme (2021 thread, still referenced) plus a standing warning against assuming normal returns — financial asset returns do not follow a normal distribution but exhibit fat tails, skewness, volatility clustering and leverage effects. Also warns that learning quant trading purely from papers/Twitter risks majoring on minor details — favors closest-to-hand practical tools over exotic theory when starting out."
    }
   ]
  },
  {
   "key": "ai_ml",
   "label": "AI / ML / Statistics / Tech",
   "count": 284,
   "sections": [
    {
     "type": "paper",
     "label": "Papers",
     "items": [
      {
       "id": "3b070aa4aeab",
       "t": "VAI-1.3: Sovereign Vietnamese LLMs through Frontier-Scale Post-Training",
       "u": "https://arxiv.org/abs/2612.05507v1",
       "src": "arXiv cs.CL",
       "d": "2026-12-03",
       "s": 39,
       "kw": [
        "large language model",
        "llm",
        "reasoning",
        "agent",
        "agentic"
       ],
       "a": "Developing sovereign large language models for low-resource languages requires strengthening language-specific knowledge without eroding the reasoning, coding, multilingual, and agentic abilities of frontier-scale pretrained models. We present VAI-1.3, a sovereign Vietnamese LLM built from the pretrained Nemotron 3…"
      },
      {
       "id": "0002cb0f9206",
       "t": "A Survey for LLM Agent Trajectory Analysis: From Failure Attribution to Enhancement",
       "u": "https://arxiv.org/abs/2612.05702v1",
       "src": "arXiv cs.CL",
       "d": "2026-12-03",
       "s": 35,
       "kw": [
        "large language model",
        "llm",
        "reasoning",
        "agent",
        "benchmark"
       ],
       "a": "Large language model (LLM) agents execute tasks autonomously through natural language reasoning, multi-agent collaboration, and tool integration. Their nondeterministic decisions and complex interactions can obscure the causes of failures in long execution trajectories, complicating diagnosis and repair. This survey…"
      },
      {
       "id": "146ed17efa40",
       "t": "A Survey of Large Language Model Quantization: Representation, Optimization, System, Evaluation, Application and Frontier",
       "u": "https://arxiv.org/abs/2612.04985v1",
       "src": "arXiv stat.ML",
       "d": "2026-12-03",
       "s": 33,
       "kw": [
        "large language model",
        "llm",
        "reasoning",
        "agent",
        "agentic"
       ],
       "a": "Large language models (LLMs) exhibit increasingly complex reasoning and agentic capabilities, broadening their applicability to diverse real-world tasks. Their increasing model sizes and computational demands of inference make efficient deployment more challenging. Quantization enables efficient deployment by…"
      },
      {
       "id": "b21631a66cc6",
       "t": "CADAgentBench: Benchmarking LLM Agents on End-to-End Mechanical Engineering Workflows",
       "u": "https://arxiv.org/abs/2612.06015v1",
       "src": "arXiv cs.AI",
       "d": "2026-12-03",
       "s": 33,
       "kw": [
        "large language model",
        "llm",
        "agent",
        "agentic",
        "benchmark"
       ],
       "a": "Large language model (LLM) agents show strong promise for automating mechanical part development, from reading drawings and standards to computer-aided design and physics simulation. However, existing benchmarks remain fragmented, mostly testing single-turn shape generation without structural physics or relying on…"
      },
      {
       "id": "222f3ae1c0c1",
       "t": "E2Mem: Learning to Evolve Agentic Memory Efficiently via Reasoning within Semantic Boundaries",
       "u": "https://arxiv.org/abs/2612.05645v1",
       "src": "arXiv cs.CL",
       "d": "2026-12-03",
       "s": 29,
       "kw": [
        "llm",
        "reasoning",
        "agent",
        "agentic",
        "benchmark"
       ],
       "a": "Memory-augmented LLM agents leverage historical experiences and contextual knowledge to support robust long-horizon reasoning and interactions. However, existing RL-based memory agents face critical bottlenecks: memory construction often operates on pre-defined structures and isolated sentences or fixed-length chunks,…"
      },
      {
       "id": "6a56871471e1",
       "t": "PLAIDEval: A Prompt-Level Axis-controlled Instruction Dataset for Instruction Following with Uniform Evaluation Verifiers",
       "u": "https://arxiv.org/abs/2612.06258v1",
       "src": "arXiv cs.CL",
       "d": "2026-12-03",
       "s": 29,
       "kw": [
        "frontier model",
        "large language model",
        "llm",
        "reasoning",
        "agent"
       ],
       "a": "Instruction-following (IF) is a popular task for evaluating Large Language Models (LLMs). IF benchmarks use different constraint vocabularies (e.g. answer in under 100 words) and scorers, making their scores difficult to compare. We analyze 11 IF benchmarks to identify gaps in what they test and instantiate a shared…"
      },
      {
       "id": "9e2524a91cb2",
       "t": "ESTA-Mem: Compiling Multi-Agent Trajectories into Auditable Memory for High-Resolution Visual Reasoning",
       "u": "https://arxiv.org/abs/2612.05939v1",
       "src": "arXiv cs.AI",
       "d": "2026-12-03",
       "s": 28,
       "kw": [
        "large language model",
        "llm",
        "reasoning",
        "agent",
        "benchmark"
       ],
       "a": "Cognitive science shows that human visual memory binds observations to their sources for reliable decisions. In recent years, multimodal large language models (MLLMs) have approached human visual reasoning ability, but processing high-resolution images remains challenging. Existing agent methods enhance the visual…"
      },
      {
       "id": "f93a84d762c2",
       "t": "StageGate-RSI: Stage-Decoupled Attribution and Statistically Gated Recursive Self-Improvement for Agentic Vulnerability Discovery",
       "u": "https://arxiv.org/abs/2612.06134v1",
       "src": "arXiv cs.AI",
       "d": "2026-12-03",
       "s": 27,
       "kw": [
        "large language model",
        "llm",
        "agent",
        "agentic",
        "benchmark"
       ],
       "a": "Autonomous vulnerability discovery agents powered by large language models (LLMs) hold promise for auditing production codebases, yet enabling them to recursively self-improve (RSI) from their own execution trajectories faces three obstacles: (i) historical benchmark contamination that leaks ground-truth labels or…"
      },
      {
       "id": "74cb463dcf95",
       "t": "EpICL: Epistemic Tabular Foundation Models for Full Bayesian Inference",
       "u": "https://arxiv.org/abs/2612.04473v1",
       "src": "arXiv stat.ME",
       "d": "2026-12-02",
       "s": 25,
       "kw": [
        "state of the art",
        "foundation model",
        "inference",
        "rag",
        "bayesian"
       ],
       "a": "Tabular foundation models (TFMs) are currently redefining what is possible in tabular learning, by predicting test set labels from test inputs and the training set in one forward pass. They learn to approximate Bayesian inference, but output only the posterior mean of the conditional law $P_{Y\\mid X}$, not the…"
      },
      {
       "id": "916acd06cea7",
       "t": "LLMDP-U: Compiling LLM Reasoning into Persistent Time-Series Anomaly Detectors",
       "u": "https://arxiv.org/abs/2612.05082v1",
       "src": "arXiv stat.ML",
       "d": "2026-12-03",
       "s": 24,
       "kw": [
        "large language model",
        "llm",
        "reasoning",
        "inference",
        "rag"
       ],
       "a": "Large language models (LLMs) can adapt anomaly detection to heterogeneous time series, but recent LLM-based detectors keep the model in the scoring loop, coupling score production to repeated context construction and model inference. We introduce LLMDP-U, which uses an LLM as a detector compiler: from a statistical…"
      },
      {
       "id": "0d8395fe7139",
       "t": "SVIPE: Sequentially Verified Prior Elicitation for Guaranteed Knowledge-Driven Bayesian Inference",
       "u": "https://arxiv.org/abs/2612.05696v1",
       "src": "arXiv stat.ME",
       "d": "2026-12-03",
       "s": 24,
       "kw": [
        "large language model",
        "agent",
        "agentic",
        "benchmark",
        "inference"
       ],
       "a": "Prior elicitation from large language models offers a scalable alternative to expert driven Bayesian workflow, but no existing framework offers formal guarantees that elicited knowledge will not degrade downstream Bayesian inference. We introduce Sequentially Verified Prior Elicitation (SVIPE), an agentic framework in…"
      },
      {
       "id": "a698e121feea",
       "t": "Multi-Hop Attention Graph Sampling for Masked Diffusion LLMs",
       "u": "https://arxiv.org/abs/2612.06029v1",
       "src": "arXiv cs.AI",
       "d": "2026-12-03",
       "s": 24,
       "kw": [
        "llm",
        "reasoning",
        "benchmark",
        "diffusion",
        "attention"
       ],
       "a": "Masked Diffusion LLMs can accelerate language generation through parallel decoding, but unmasking incompatible token combinations can degrade quality. Recent attention-based dependency-aware samplers construct a graph where the masked positions are nodes and the edges correspond to direct attention map weights. Though…"
      },
      {
       "id": "8586e6cd67a4",
       "t": "Counterexample-Aware Influence Routing for Budgeted LLM Reasoning",
       "u": "https://arxiv.org/abs/2612.05356v1",
       "src": "arXiv cs.CL",
       "d": "2026-12-03",
       "s": 23,
       "kw": [
        "llm",
        "reasoning",
        "benchmark",
        "rag",
        "bayesian"
       ],
       "a": "Test-time reasoning methods usually spend additional computation by sampling more complete solutions or repeatedly rewriting an entire chain of thought. This allocation is wasteful when a small number of intermediate claims dominate the final answer. We introduce CAIR, a test-time algorithm that represents a draft…"
      },
      {
       "id": "c40419d49ba3",
       "t": "Sequential Stopping Rules for LLM Reasoning",
       "u": "https://arxiv.org/abs/2612.04034v1",
       "src": "arXiv stat.ME",
       "d": "2026-12-02",
       "s": 22,
       "kw": [
        "large language model",
        "llm",
        "reasoning",
        "attention",
        "statistical"
       ],
       "a": "Long-context reasoning in large language models (LLMs) is sequential evidence accumulation: each added sample, token, or step contributes information, and when computation is costly, deciding when to stop is a statistical problem. Existing heuristics (fixed budgets, confidence thresholds, entropy-based early exit)…"
      },
      {
       "id": "3b5f1454765b",
       "t": "Enhanced Two-Phase Membership Inference Attacks on Large Language Models",
       "u": "https://arxiv.org/abs/2612.05728v1",
       "src": "arXiv cs.CL",
       "d": "2026-12-03",
       "s": 22,
       "kw": [
        "state of the art",
        "large language model",
        "llm",
        "inference",
        "research"
       ],
       "a": "Membership inference attacks (MIAs) on large language models (LLMs) compromise privacy by identifying whether a specific data sample was included in the model's training dataset, exploiting the empirical observation that LLMs remember the data they were trained on. The goal of MIA is to detect a signal during the…"
      }
     ]
    },
    {
     "type": "substack",
     "label": "Blogs & Substacks",
     "items": [
      {
       "id": "fc5f805c35b9",
       "t": "My recent talks on the state of post-training & open models",
       "u": "https://www.interconnects.ai/p/my-recent-talks-on-the-state-of-post",
       "src": "Nathan Lambert (Interconnects)",
       "d": "2026-11-30",
       "s": 6,
       "kw": [
        "post-training"
       ],
       "a": "Some things I&#8217;ve spent a lot of time on in the last few months."
      },
      {
       "id": "ca736531097e",
       "t": "Podcast #21: Amazon's Ergo Open Model, US-China Gap Check-In, Escalating Geopolitics, and 2027 RSI Predictions",
       "u": "https://www.interconnects.ai/p/podcast-21-amazons-ergo-open-model",
       "src": "Nathan Lambert (Interconnects)",
       "d": "2026-12-02",
       "s": 4,
       "kw": [
        "podcast"
       ],
       "a": "Florian Brand and Nathan Lambert are now podcasting once a month for Interconnects."
      }
     ]
    },
    {
     "type": "blog",
     "label": "Blogs",
     "items": [
      {
       "id": "861090cc0b1e",
       "t": "Fantastic ML Discoveries and Where to Find Them",
       "u": "https://bair.berkeley.edu/blog/2026/12/05/fantasticml/",
       "src": "BAIR Blog (Berkeley AI Research)",
       "d": "2026-12-05",
       "s": 23,
       "kw": [
        "state of the art",
        "large language model",
        "agent",
        "benchmark",
        "compute"
       ],
       "a": "Large language models now make superhuman progress in fields where progress can be verified reliably, settling open problems in mathematics and theoretical computer science. In empirical machine learning, they have made no comparable breakthrough. The gap does not come from a lack of interest, since frontier labs…"
      },
      {
       "id": "77160041c2df",
       "t": "Delete the Paper, Beat the Authors: Introducing FrontierCS 2",
       "u": "https://bair.berkeley.edu/blog/2026/12/03/fcs2/",
       "src": "BAIR Blog (Berkeley AI Research)",
       "d": "2026-12-03",
       "s": 17,
       "kw": [
        "agent",
        "benchmark",
        "compute",
        "paper",
        "research"
       ],
       "a": "FrontierCS 2 is a benchmark of 48 open-ended research and development tasks in 13 areas of computer science, among them ML systems, HPC, databases, cryptography and robotics. Each task is built from a published paper: we delete the paper’s key contribution from its repository and ask an agent to write it back. The…"
      },
      {
       "id": "56ed04547c65",
       "t": "Netomi unlocks the agentic web for the enterprise",
       "u": "https://openai.com/business/customer-stories/netomi-2026",
       "src": "OpenAI Blog",
       "d": "2026-11-30",
       "s": 12,
       "kw": [
        "agent",
        "agentic"
       ],
       "a": "Netomi’s Agentic Digital Experience Studio uses OpenAI’s frontier intelligence to shape a brand’s digital world as each customer explores it."
      },
      {
       "id": "14801dcea69b",
       "t": "November sponsors-only newsletter",
       "u": "https://simonwillison.net/2026/Dec/4/november/",
       "src": "Simon Willison",
       "d": "2026-12-04",
       "s": 12,
       "kw": [
        "llm",
        "agent",
        "model release",
        "podcast"
       ],
       "a": "I just sent the November edition of my sponsors-only monthly newsletter . If you are a sponsor (or start a sponsorship now) you can access it here . This month: LLM inflection points at AIE Code Summit Engineering impact of LLMs on Lenny's Podcast My month of Claude Fable 5.2 External sandboxing for coding agents…"
      },
      {
       "id": "3472e9852ecd",
       "t": "Datasette Agent - an AI assistant for analyzing data in SQLite (Datasette Advent Day 4)",
       "u": "https://simonwillison.net/2026/Dec/5/datasette-agent/",
       "src": "Simon Willison",
       "d": "2026-12-05",
       "s": 11,
       "kw": [
        "llm",
        "agent",
        "rag"
       ],
       "a": "Datasette Agent - an AI assistant for analyzing data in SQLite (Datasette Advent Day 4) A video introduction to Datasette Agent , the AI assistant for Datasette that can help analyze and explore data held in a SQLite database. This demo also shows Datasette Agent's integration with Datasette Charts , including asking…"
      },
      {
       "id": "78c9d60c21dd",
       "t": "datasette-llm 0.2a0",
       "u": "https://simonwillison.net/2026/Dec/5/datasette-llm/",
       "src": "Simon Willison",
       "d": "2026-12-05",
       "s": 9,
       "kw": [
        "llm",
        "agent"
       ],
       "a": "Release: datasette-llm 0.2a0 Installing Datasette Agent always pulls in the datasette-llm dependency, which itself pulls in LLM . datasette-llm now adds a datasette llm sub-command to Datasette which makes all of the standard LLM commands available. This means that you can configure an API key like this: datasette llm…"
      },
      {
       "id": "cafd8052fa9c",
       "t": "Handy Statistical Lexicon Explorer",
       "u": "https://statmodeling.stat.columbia.edu/2026/11/30/handy-statistical-lexicon-explorer/",
       "src": "Andrew Gelman (Statistical Modeling, Causal Inference)",
       "d": "2026-11-30",
       "s": 7,
       "kw": [
        "agent",
        "statistical"
       ],
       "a": "Nelson Amaya Durán writes: I had some extra time and used a coding agent (Claude Opus 5.5) to build a website to explore your statistical lexicon. This site includes a description, explanations, and, where possible, interactive simulations using Observable or &#8230; Continue reading &#8594;"
      },
      {
       "id": "5889c9726602",
       "t": "BAIR at NeurIPS 2026",
       "u": "https://bair.berkeley.edu/blog/2026/12/04/bair-at-neurips-2026/",
       "src": "BAIR Blog (Berkeley AI Research)",
       "d": "2026-12-04",
       "s": 7,
       "kw": [
        "evaluation",
        "paper",
        "research"
       ],
       "a": "--> The Conference on Neural Information Processing Systems (NeurIPS) takes place December 6–12, 2026, in Sydney, Australia, with satellite sites in Atlanta and Paris running December 9–13. BAIR faculty, postdocs and students will be presenting research at various sessions, including five oral presentations and 12…"
      },
      {
       "id": "e093bb0035b6",
       "t": "State of Open Source on Hugging Face: Fall 2026",
       "u": "https://huggingface.co/blog/huggingface/state-of-os-hf-fall-2026",
       "src": "Hugging Face Blog",
       "d": "2026-11-30",
       "s": 6,
       "kw": [
        "open source"
       ],
       "a": ""
      },
      {
       "id": "f2921a416040",
       "t": "The demand for frontier intelligence",
       "u": "https://openai.com/index/the-demand-for-frontier-intelligence",
       "src": "OpenAI Blog",
       "d": "2026-12-02",
       "s": 6,
       "kw": [
        "reasoning",
        "research"
       ],
       "a": "OpenAI Economic Research examines how business use of frontier reasoning models is growing and how usage varies across roles and capabilities."
      },
      {
       "id": "ec02305e0a9f",
       "t": "How we measure alignment",
       "u": "https://openai.com/index/how-we-measure-alignment",
       "src": "OpenAI Blog",
       "d": "2026-12-03",
       "s": 6,
       "kw": [
        "alignment"
       ],
       "a": "We measure alignment through static evals, monitoring during training and deployment, and adversarial auditing. We explain what each approach can reveal and where it falls short."
      },
      {
       "id": "65d50cc0e29f",
       "t": "ty 1.0",
       "u": "https://simonwillison.net/2026/Dec/1/ty/",
       "src": "Simon Willison",
       "d": "2026-12-01",
       "s": 5,
       "kw": [
        "rag",
        "recommend"
       ],
       "a": "ty 1.0 Astral's fast type checker for Python has hit 1.0, and they now \"recommend it for production use\". ty is now the default and most widely-deployed type checker at OpenAI, providing coverage for many millions of lines of critical Python. Internally, migrating to ty resulted in a median 24x speedup and 73%…"
      },
      {
       "id": "94ed6855d64a",
       "t": "Talk Python: Hello Python 3.15, now we can use 3.11",
       "u": "https://simonwillison.net/2026/Dec/4/talk-python/",
       "src": "Simon Willison",
       "d": "2026-12-04",
       "s": 5,
       "kw": [
        "agent",
        "podcast"
       ],
       "a": "Talk Python: Hello Python 3.15, now we can use 3.11 I'm the guest on the latest episode of the Talk Python podcast with Michael Kennedy. We talked about a bunch of different topics - Datasette Lite and Datasette Agent , my post about why Python 3.15 means I can start using Python 3.11 , and plenty of other fun…"
      },
      {
       "id": "eae8be890443",
       "t": "Quoting Joint statement from OpenAI and Anthropic",
       "u": "https://simonwillison.net/2026/Dec/5/joint-statement-from-openai-and-anthropic/",
       "src": "Simon Willison",
       "d": "2026-12-05",
       "s": 5,
       "kw": [
        "paper",
        "research"
       ],
       "a": "In recent months, while testing unreleased models, researchers at OpenAI and Anthropic separately found weaknesses in some of the cryptography that protects the internet. The weaknesses are in the underlying mathematics and have always existed. These findings do not affect NIST’s post-quantum standards and they aren’t…"
      },
      {
       "id": "512eaaf333a5",
       "t": "Survey Statistics: linking people part 2",
       "u": "https://statmodeling.stat.columbia.edu/2026/12/01/survey-statistics-linking-people-part-2/",
       "src": "Andrew Gelman (Statistical Modeling, Causal Inference)",
       "d": "2026-12-01",
       "s": 4,
       "kw": [
        "statistics"
       ],
       "a": "Last week I said I’ve been reading about record linkage, specifically Gutman, Afendulis, and Zaslavsky (2013). They wanted to see how cost relates to cause of death, but cost y_A is in Medicare data A and cause of death y_B is &#8230; Continue reading &#8594;"
      }
     ]
    },
    {
     "type": "podcast",
     "label": "Podcasts",
     "items": [
      {
       "id": "f53194da2ac3",
       "t": "#506 – Threat of Superintelligent AI and the Future of Human Civilization",
       "u": "https://lexfridman.com/daniel-kokotajlo/?utm_source=rss&utm_medium=rss&utm_campaign=daniel-kokotajlo",
       "src": "Lex Fridman Podcast",
       "d": "2026-12-01",
       "s": 9,
       "kw": [
        "agent",
        "research",
        "blog",
        "podcast"
       ],
       "a": "Daniel Kokotajlo is an AI researcher, executive director of the AI Futures Project, lead author of AI 2027 and co-author of AI 2040, detailed scenarios of how the transition to superintelligent AI could unfold. Thank you for listening ❤ Check out our sponsors: https://lexfridman.com/sponsors/ep506-sc See below for…"
      },
      {
       "id": "de23576704ff",
       "t": "Anthropic & OpenAI should release their secret internal models",
       "u": "https://www.dwarkesh.com/p/no-internal-external-gap",
       "src": "Dwarkesh Podcast",
       "d": "2026-12-02",
       "s": 3,
       "kw": [
        "alignment"
       ],
       "a": "Mr. Amodei, if you seek transparency, if you seek pacing for Anthropic and OpenAI, if you seek alignment, come here to this gate. Mr. Amodei, open this gate! Mr. Amodei, tear down this wall!"
      }
     ]
    }
   ],
   "experts": [
    {
     "expert": "Ilya Sutskever",
     "role": "co-founder, OpenAI / SSI; former chief scientist, OpenAI",
     "recommendation": "The ~30-paper reading list Sutskever gave John Carmack in 2023 ('if you learn all of these, you'll know 90% of what matters')",
     "url": "https://arc.net/folder/D0472A20-9C20-4D3F-B145-D2865C0A9FEC",
     "note": "Includes the Transformer paper, scaling laws (Kaplan et al.), the Annotated Transformer, CS231n notes, 'Understanding LSTM Networks', and Kolmogorov complexity background — still the most-cited \"canon\" list in the field."
    },
    {
     "expert": "Andrej Karpathy",
     "role": "former Tesla AI director, OpenAI founding member",
     "recommendation": "Neural Networks: Zero to Hero (YouTube series, micrograd → nanoGPT)",
     "url": "https://karpathy.ai/zero-to-hero.html",
     "note": "Already the Stage A spine of this project's skill roadmap; Karpathy's own standing advice is \"you cannot fully trust anything but the code\" — implement everything from scratch first."
    },
    {
     "expert": "Andrew Ng",
     "role": "founder, DeepLearning.AI; Stanford",
     "recommendation": "CS229 Machine Learning notes + The Batch newsletter for weekly SOTA tracking",
     "url": "https://www.deeplearning.ai/the-batch/",
     "note": "Ng's standing recommendation for staying current without doom-scrolling Twitter/X — a curated weekly digest, same pattern this pipeline replicates."
    },
    {
     "expert": "Chip Huyen",
     "role": "ML systems author (Designing Machine Learning Systems, AI Engineering)",
     "recommendation": "Designing Machine Learning Systems (book) + AI Engineering (book)",
     "url": "https://huyenchip.com/books/",
     "note": "Bridges research-grade ML to production systems — the gap most self-taught researchers miss; directly complementary to this project's implementation-heavy Saturday blocks."
    },
    {
     "expert": "Yann LeCun",
     "role": "NYU / Meta AI chief scientist (through 2026)",
     "recommendation": "Public skepticism of pure autoregressive LLM scaling; world-models / JEPA research direction",
     "url": "https://ai.meta.com/blog/yann-lecun-advances-in-ai-research/",
     "note": "Useful counterweight — LeCun's standing public position is that scaling current LLM architectures alone will not reach robust reasoning; worth tracking as a dissenting-expert view against the \"just scale it\" consensus."
    },
    {
     "expert": "Andrew Gelman",
     "role": "Columbia University, statistics & political science",
     "recommendation": "Statistical Modeling, Causal Inference, and Social Science (blog) for applied Bayesian/causal-inference methodology",
     "url": "https://statmodeling.stat.columbia.edu/",
     "note": "The most consistently-updated public venue for rigorous critique of statistical methodology — good discipline against p-hacking/overfitting habits that transfer directly to backtest honesty in quant work."
    }
   ]
  }
 ],
 "manual": [
  {
   "name": "Odd Lots (Bloomberg)",
   "url": "https://www.bloomberg.com/podcasts/odd_lots"
  },
  {
   "name": "Odds on Open (Ethan Kho)",
   "url": "https://open.spotify.com/show/0hQrPxi9z4lwA0hT9wSR4x"
  },
  {
   "name": "@__paleologo (Giuseppe Paleologo)",
   "url": "https://x.com/__paleologo"
  },
  {
   "name": "@therobotjames (Robot James)",
   "url": "https://x.com/therobotjames"
  },
  {
   "name": "@CliffAsness (Cliff Asness)",
   "url": "https://x.com/CliffAsness"
  },
  {
   "name": "@karpathy (Andrej Karpathy)",
   "url": "https://x.com/karpathy"
  },
  {
   "name": "@AndrewYNg (Andrew Ng)",
   "url": "https://x.com/AndrewYNg"
  },
  {
   "name": "@ylecun (Yann LeCun)",
   "url": "https://x.com/ylecun"
  },
  {
   "name": "@ilyasut (Ilya Sutskever)",
   "url": "https://x.com/ilyasut"
  },
  {
   "name": "SSRN Financial Economics Network (manual check)",
   "url": "https://papers.ssrn.com/sol3/topten/topTenResults.cfm?groupingId=203&netorjrnl=ntwk"
  },
  {
   "name": "arXiv q-fin recent (manual browse)",
   "url": "https://arxiv.org/list/q-fin/recent"
  },
  {
   "name": "RePEc / IDEAS (Economics & Finance Working Papers)",
   "url": "https://ideas.repec.org/"
  },
  {
   "name": "CORE Open Access (Finance papers)",
   "url": "https://core.ac.uk/search?q=quantitative+finance"
  },
  {
   "name": "Journal of Portfolio Management (JPM)",
   "url": "https://jpm.pm-research.com/"
  },
  {
   "name": "Journal of Financial Data Science (JFDS)",
   "url": "https://jfds.pm-research.com/"
  },
  {
   "name": "Journal of Financial and Quantitative Analysis (JFQA)",
   "url": "https://www.cambridge.org/core/journals/journal-of-financial-and-quantitative-analysis"
  },
  {
   "name": "Quantitative Finance",
   "url": "https://www.tandfonline.com/journals/rquf20"
  },
  {
   "name": "Financial Analysts Journal (FAJ)",
   "url": "https://www.tandfonline.com/journals/faj20"
  },
  {
   "name": "Review of Financial Studies (RFS)",
   "url": "https://academic.oup.com/rfs"
  },
  {
   "name": "Journal of Finance (JF)",
   "url": "https://onlinelibrary.wiley.com/journal/15406261"
  },
  {
   "name": "Journal of Financial Econometrics",
   "url": "https://academic.oup.com/jfec"
  }
 ]
});
