LAB.feed({
 "week": "2026-W45",
 "generated": "2026-11-08",
 "window": [
  "2026-11-01",
  "2026-11-08"
 ],
 "inWindow": 354,
 "collected": 5303,
 "topics": [
  {
   "key": "quant",
   "label": "Quant Finance",
   "count": 57,
   "sections": [
    {
     "type": "paper",
     "label": "Papers",
     "items": [
      {
       "id": "ee6a8ca4d4d3",
       "t": "The Logic of Factor Portfolios: Boolean Rules, Interactions, and Trading Costs",
       "u": "https://arxiv.org/abs/2611.09834v1",
       "src": "arXiv q-fin.PM",
       "d": "2026-11-06",
       "s": 15,
       "kw": [
        "factor",
        "momentum",
        "signal",
        "sharpe"
       ],
       "a": "Investors turn signals into holdings through decision rules: buy the top decile, hold stocks with high momentum and low volatility, exclude stocks that fail a screen. Many such rules are Boolean functions of threshold statements about signal ranks, and writing them this way shows both what a rule holds and how often…"
      },
      {
       "id": "4719fee45ef8",
       "t": "PanelGP: A Probabilistic Factor Model for Asset-Return Panels",
       "u": "https://arxiv.org/abs/2611.04040v1",
       "src": "arXiv q-fin.ST",
       "d": "2026-11-02",
       "s": 12,
       "kw": [
        "factor",
        "covariance",
        "sharpe"
       ],
       "a": "We develop PanelGP, a conditional factor model for large panels of stock returns in which firm characteristics determine the factor loadings and economic conditions determine the expected factors. Both relations are estimated nonparametrically with Gaussian-process priors. The kernel choice nests instrumented…"
      },
      {
       "id": "35d113aa897f",
       "t": "Optimal execution in a fractional setting with reinforcement learning",
       "u": "https://arxiv.org/abs/2611.11373v1",
       "src": "arXiv q-fin.TR",
       "d": "2026-11-08",
       "s": 12,
       "kw": [
        "execution",
        "reinforcement learning"
       ],
       "a": "We consider the problem of optimal liquidation with linear market impact, as in the seminal work of Almgren and Chriss, but with an asset driven by a fractional Brownian motion. For $H \\neq 1/2$, we observe that the deterministic solution given by Almgren and Chriss is no longer optimal. We develop a strategy to…"
      },
      {
       "id": "2ef90fae5283",
       "t": "Mitigating Return Drag and Regime Whipsaws in Sector Rotation: An Asymmetric Downside-Aware Nested Clustered Optimization Framework",
       "u": "https://arxiv.org/abs/2611.05310v1",
       "src": "arXiv q-fin.PM",
       "d": "2026-11-03",
       "s": 11,
       "kw": [
        "equity",
        "covariance",
        "momentum",
        "backtest"
       ],
       "a": "Hierarchical clustering and Nested Clustered Optimization (NCO) mitigate the mathematical ill-conditioning of classical Markowitz covariance matrices. However, two structural vulnerabilities persist in equity markets: (1) symmetric variance penalizes upside and downside return dispersion identically, inducing acute…"
      },
      {
       "id": "200aedf35b1d",
       "t": "Hard to Fool: A Bounded LLM Research Loop for Quantitative Finance, and What Two Dozen Campaigns Found",
       "u": "https://arxiv.org/abs/2611.06607v1",
       "src": "arXiv q-fin.TR",
       "d": "2026-11-04",
       "s": 10,
       "kw": [
        "backtest",
        "machine learning",
        "quant"
       ],
       "a": "Agentic research loops that let a language model propose a change, run a fixed experiment and keep whatever improves the metric work well in machine learning. In trading research the same loop is a machine for producing false discoveries: a backtest that \"improves the metric\" is, by default, overfit, look-ahead, a…"
      },
      {
       "id": "6e5ec75d85ba",
       "t": "Penalize the Common Trade: A Collision-Aware Layer for Learned Portfolios",
       "u": "https://arxiv.org/abs/2611.03453v1",
       "src": "arXiv q-fin.PM",
       "d": "2026-11-02",
       "s": 9,
       "kw": [
        "momentum",
        "signal",
        "sharpe"
       ],
       "a": "Different learning systems can make nearly the same trade when they share data, objectives, or representations. The market then sees decision concentration even if the models look diverse. We call exposure to this shared direction a signal collision. A linear-impact game shows the basic externality: each allocator…"
      },
      {
       "id": "74db561f9a8c",
       "t": "Thinking Fast, Trading Late: System One Decision Models vs the Market",
       "u": "https://arxiv.org/abs/2611.03985v1",
       "src": "arXiv q-fin.ST",
       "d": "2026-11-02",
       "s": 9,
       "kw": [
        "signal",
        "backtest",
        "sharpe"
       ],
       "a": "Large language models (LLMs) read company news at scale, and backtests suggest that their readings predict stock returns. We ask how much of that predictability survives a test that rules out look-ahead, memorization and selection. We propose OLIVIA, a protocol for such tests: point-in-time inputs with company…"
      },
      {
       "id": "e24b064e7c9b",
       "t": "Does a Trading Policy Need to Know What It Trades? Microstructure Invariance and Zero-Shot Transfer of Execution Policies",
       "u": "https://arxiv.org/abs/2611.08701v1",
       "src": "arXiv q-fin.TR",
       "d": "2026-11-05",
       "s": 8,
       "kw": [
        "execution",
        "reinforcement learning"
       ],
       "a": "Execution algorithms are calibrated asset by asset, because the queues, trade rates and bid-ask spreads they face differ by orders of magnitude across assets. For reinforcement learning this is zero-shot generalisation across contexts of very different scales, and microstructure invariance proposes a normalisation…"
      },
      {
       "id": "d448fff76b81",
       "t": "Towards Robust Reinforcement Learning Market Making: Lessons from Loss Function Experimentation",
       "u": "https://arxiv.org/abs/2611.09012v1",
       "src": "arXiv q-fin.TR",
       "d": "2026-11-06",
       "s": 8,
       "kw": [
        "reinforcement learning"
       ],
       "a": "Market makers play a vital role in ensuring efficient trade within financial markets. Recent literature has delved into training market-making systems using reinforcement learning. This paper delves into the impact of various loss function formulations on risk management behavior within reinforcement-based market…"
      },
      {
       "id": "89a7b870b604",
       "t": "Interpretable Allocation and Model-Predictive Rebalancing of Equity Portfolios, Tested on Real and Synthetic Markets",
       "u": "https://arxiv.org/abs/2611.03022v1",
       "src": "arXiv q-fin.PM",
       "d": "2026-11-02",
       "s": 7,
       "kw": [
        "factor",
        "equity"
       ],
       "a": "A live equity portfolio poses three problems: which stocks to hold, when to trade, and whether the strategy holds up beyond the observed market. We built one system for all three and tested it on 373 US equities, calibrated on 2014-2024 and traded from January 2025 to September 2026. A selection rule chose stocks by…"
      },
      {
       "id": "69d8a6c7ad41",
       "t": "Can We Stop the Backtest Yet? Anytime-Valid Promotion Tests for Adaptive Financial Research Agents",
       "u": "https://arxiv.org/abs/2611.03384v1",
       "src": "arXiv q-fin.ST",
       "d": "2026-11-02",
       "s": 6,
       "kw": [
        "backtest"
       ],
       "a": "Financial research agents can generate and monitor trading rules faster than a human can document the resulting selection process. Candidates appear at data-dependent times, weak rules are abandoned, and promising ones are watched until they cross a reporting threshold. We introduce PROMOTE, a protocol that assigns…"
      },
      {
       "id": "ea78f82170a8",
       "t": "Are LLM Research Agents Reliable Judges of Predictability? Evidence from Planted-Signal Worlds",
       "u": "https://arxiv.org/abs/2611.04070v1",
       "src": "arXiv q-fin.ST",
       "d": "2026-11-02",
       "s": 6,
       "kw": [
        "signal"
       ],
       "a": "Researchers ask large language model (LLM) research agents whether a forecasting model beats a static benchmark, a verdict that real data cannot check. We treat the agent as a statistical test and score pre-specified runs of three frontier models and one open-weight model in simulated worlds with a planted signal. The…"
      },
      {
       "id": "7fe5e8b74e84",
       "t": "Decomposing Rank Reversals under Temporal Nonstationarity: Alignment, Aggressiveness, and Instability",
       "u": "https://arxiv.org/abs/2611.04116v1",
       "src": "arXiv q-fin.ST",
       "d": "2026-11-03",
       "s": 6,
       "kw": [
        "reversal"
       ],
       "a": "Under temporal nonstationarity, model performance rankings reverse across training horizons due to heterogeneous sensitivities to memory. While existing literature addresses adaptive lookbacks, effective model complexity, and empirical forecast evaluation in isolation, no unified framework explains the structural…"
      },
      {
       "id": "917f011a1a40",
       "t": "Safe Portfolio Learning from Untrusted Predictions: Signed Trust, Abstention, and Cross-Universe Polarity Failure",
       "u": "https://arxiv.org/abs/2611.04826v1",
       "src": "arXiv q-fin.PM",
       "d": "2026-11-03",
       "s": 6,
       "kw": [
        "alpha",
        "signal"
       ],
       "a": "Portfolio use of machine predictions must often proceed while the predictions' economic direction, reliability, and timing remain untrusted, and while feedback from overlapping multi-period positions arrives with delay. A controller chooses among Safe, Follow, and Reverse portfolio actions, so signal orientation is…"
      },
      {
       "id": "345085b1f656",
       "t": "The End-of-Day Reversal After 2019: A Pre-Registered Test on S&P 500 Stocks Excluding Heavily Traded Names",
       "u": "https://arxiv.org/abs/2611.09286v1",
       "src": "arXiv q-fin.TR",
       "d": "2026-11-06",
       "s": 6,
       "kw": [
        "reversal"
       ],
       "a": "Baltussen, Da and Soebhag (2025) document an end-of-day reversal in U.S. stocks through December 2019: intraday losers outperform intraday winners over the last half hour of trading. We test it on later data, on point-in-time S&P 500 members excluding about 80 heavily traded stocks we had examined in earlier,…"
      }
     ]
    },
    {
     "type": "substack",
     "label": "Blogs & Substacks",
     "items": [
      {
       "id": "6e2b85171c1b",
       "t": "Are Value and Momentum Still Everywhere?",
       "u": "https://alphaarchitect.com/value-momentum-everywhere/",
       "src": "Alpha Architect",
       "d": "2026-11-06",
       "s": 14,
       "kw": [
        "alpha",
        "factor",
        "equity",
        "momentum"
       ],
       "a": "Asness, Moskowitz, and Pedersen’s “Value and Momentum Everywhere” provided evidence that value and momentum earned positive average returns across individual stocks, equity indexes, bonds, currencies, and commodities. Thirteen years after publication, we use AQR’s public data to see how the factors held up out of…"
      },
      {
       "id": "f2ad7f98de4c",
       "t": "How Much Millennium's Pull Took From the Outside Hedge Funds That Lost Money",
       "u": "https://www.navnoorbawaresearch.com/p/how-much-millenniums-pull-took-from",
       "src": "Navnoor Bawa (Quant Strategies)",
       "d": "2026-11-04",
       "s": 4,
       "kw": [
        "hedge fund"
       ],
       "a": "Troluce's own SEC filing puts most of its book in funds held for other investors. Its next annual filing will show what the pull took."
      },
      {
       "id": "4b44d1cbf823",
       "t": "Financial Intermediary Relationships and Public Market Access",
       "u": "https://alphaarchitect.com/public-market-access/",
       "src": "Alpha Architect",
       "d": "2026-11-02",
       "s": 3,
       "kw": [
        "alpha"
       ],
       "a": "With limited operating histories, uncertain future earnings, and substantial intangible assets, startups often face significant information barriers when seeking access to public markets. But how valuable are these connections? If a venture capital firm loses its relationship with an investment bank, can it simply…"
      },
      {
       "id": "6f3fe094e344",
       "t": "How QRT Makes Its Money, and Why Its Funds Carry the Costs",
       "u": "https://www.navnoorbawaresearch.com/p/how-qrt-makes-its-money-and-why-its",
       "src": "Navnoor Bawa (Quant Strategies)",
       "d": "2026-11-03",
       "s": 2,
       "kw": [
        "quant"
       ],
       "a": "The quant firm's investors cover nearly all of its running costs before any fee. Its returns hide what that bill does in a weak year."
      },
      {
       "id": "7230d3b1afff",
       "t": "Europeans really don’t like to invest in stocks",
       "u": "https://klementoninvesting.substack.com/p/europeans-really-dont-like-to-invest",
       "src": "Klement on Investing (Joachim Klement)",
       "d": "2026-11-04",
       "s": 2,
       "kw": [
        "equity"
       ],
       "a": "It has become a trope to say that there is no equity investment culture in continental Europe (at least nowhere near what we see in the Anglo-Saxon world)."
      }
     ]
    },
    {
     "type": "podcast",
     "label": "Podcasts",
     "items": [
      {
       "id": "fe3b3a8dda81",
       "t": "Mike Green on Passive Flows, Market Concentration and What Could Change the Cycle",
       "u": "https://podcasters.spotify.com/pod/show/excess-returns/episodes/Mike-Green-on-Passive-Flows--Market-Concentration-and-What-Could-Change-the-Cycle-e3rtcoi",
       "src": "Excess Returns",
       "d": "2026-11-06",
       "s": 6,
       "kw": [
        "alpha",
        "momentum"
       ],
       "a": "Mike Green explains how passive investing is reshaping stock prices, market concentration, and the way investors build portfolios. His argument: understanding which funds receive money—and how they allocate it—is increasingly essential to understanding the stocks those funds own. The founder of Tier1 Alpha Asset…"
      },
      {
       "id": "70080dff32f0",
       "t": "OI25: What If Lower Volatility Is the Wrong Goal ft. Suhaimi Zainul-Abidin",
       "u": "https://episodes.captivate.fm/episode/75fe3a0a-f103-492c-97fa-7cd8b6cf959f.mp3",
       "src": "Top Traders Unplugged",
       "d": "2026-11-04",
       "s": 4,
       "kw": [
        "quant",
        "podcast"
       ],
       "a": "Moritz Seibert is joined by QuantEdge CEO Suhaimi Zainul-Abidin to explore how one of Singapore’s most successful systematic firms approaches risk, diversification and long-term compounding. Suhaimi explains why QuantEdge deliberately runs at a much higher volatility than most institutional portfolios, how the firm…"
      },
      {
       "id": "e6d9fcdb0548",
       "t": "Chip Stocks Look Cheap. AI Spending Is Surging. So Why Is Cameron Dawson Watching for Peak Earnings?",
       "u": "https://podcasters.spotify.com/pod/show/excess-returns/episodes/Chip-Stocks-Look-Cheap--AI-Spending-Is-Surging--So-Why-Is-Cameron-Dawson-Watching-for-Peak-Earnings-e3rjbs4",
       "src": "Excess Returns",
       "d": "2026-11-02",
       "s": 3,
       "kw": [
        "signal"
       ],
       "a": "Cameron Dawson and Dave Nadig join Matt Zeigler to examine what could break the market's resilience, from AI earnings expectations to the wealth effect supporting consumer spending. A healthy economy and continued data center investment may not be enough to keep stock prices rising if profit margins and investor…"
      },
      {
       "id": "4094ef75b733",
       "t": "Seven Stocks Are 41% of the S&P | John Davi on Building Portfolios Beyond the Mag 7 Bet",
       "u": "https://podcasters.spotify.com/pod/show/excess-returns/episodes/Seven-Stocks-Are-41-of-the-SP--John-Davi-on-Building-Portfolios-Beyond-the-Mag-7-Bet-e3rlnsj",
       "src": "Excess Returns",
       "d": "2026-11-03",
       "s": 2,
       "kw": [
        "equity"
       ],
       "a": "John Davi of Astoria Investment Management explains how he builds diversified portfolios in a tech dominated market. With Jack Forehand and Justin Carbonneau, Davi walks through an alternative approach. He also explains why he sees echoes of the 1970s in today's inflation, what he watches in credit markets for signs…"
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
   "count": 297,
   "sections": [
    {
     "type": "paper",
     "label": "Papers",
     "items": [
      {
       "id": "835d90dcbed1",
       "t": "Terminal-style Mathematical Modeling Bench: The First Agentic and Verifiable Benchmark for Mathematical Modeling",
       "u": "https://arxiv.org/abs/2611.08237v1",
       "src": "arXiv cs.CL",
       "d": "2026-11-05",
       "s": 34,
       "kw": [
        "llm",
        "agent",
        "agentic",
        "benchmark",
        "multimodal"
       ],
       "a": "Mathematical modeling turns an open-ended real-world problem into assumptions, a model, a solution, and a defended recommendation, and its answers matter only if they are both close to a credible reference and physically feasible; existing benchmarks either score solver fragments or grade reports with an LLM judge,…"
      },
      {
       "id": "199b78ee99ee",
       "t": "Benchmarking Large Language Models on Heterogeneous Cognitive and Biomedical Knowledge Graphs: The Role of Graph Grounding in Multi-Hop Reasoning and Hallucination Mitigation",
       "u": "https://arxiv.org/abs/2611.08315v1",
       "src": "arXiv cs.AI",
       "d": "2026-11-05",
       "s": 33,
       "kw": [
        "large language model",
        "llm",
        "reasoning",
        "benchmark",
        "hallucination"
       ],
       "a": "Large language models (LLMs) are increasingly used in biomedical and cognitive neuroscience, but their ability to reason reliably over heterogeneous knowledge graphs (KGs) remains unclear. We benchmark five LLMs (GPT-5.1, Gemini 2.0 Pro, Llama 3, Qwen, and BioGPT) across five KGs: DrugBank, NeuroSynth, Cognitive…"
      },
      {
       "id": "74ab3707f287",
       "t": "DictLLM: Post-training Compression of Large Language Model with Dictionary Kernels",
       "u": "https://arxiv.org/abs/2611.08082v1",
       "src": "arXiv cs.AI",
       "d": "2026-11-05",
       "s": 30,
       "kw": [
        "large language model",
        "llm",
        "reasoning",
        "benchmark",
        "post-training"
       ],
       "a": "Efficient deployment of large language models (LLMs) on mobile devices requires balancing performance with compute and memory constraints. Post-training compression is an effective approach to managing this trade-off, while requiring much less computation than in-training counterparts. We propose DictLLM, a…"
      },
      {
       "id": "75ae7ae13bad",
       "t": "ProQuant: Progressive Quantization-aware Training for Edge MLLMs",
       "u": "https://arxiv.org/abs/2611.08216v1",
       "src": "arXiv cs.CL",
       "d": "2026-11-05",
       "s": 29,
       "kw": [
        "large language model",
        "llm",
        "benchmark",
        "post-training",
        "multimodal"
       ],
       "a": "Multi-modal large language models (MLLMs) with impressive perception and understanding capabilities will enable a range of downstream applications. However, their substantial computational and memory requirements hinder the real-world implementation, particularly for resource-constrained edge devices. Quantization has…"
      },
      {
       "id": "67dd3c508f36",
       "t": "From Twisted Facts to Rogue Agents: Can LLMs Reliably Detect Multi-Dimensional Hallucinations?",
       "u": "https://arxiv.org/abs/2611.08231v1",
       "src": "arXiv cs.CL",
       "d": "2026-11-05",
       "s": 29,
       "kw": [
        "large language model",
        "llm",
        "agent",
        "benchmark",
        "fine-tuning"
       ],
       "a": "Large language models (LLMs) are widely used for information access, content production, and agent-based task execution, but their outputs remain vulnerable to subtle, high-risk hallucinations. To systematically evaluate and advance post-generation hallucination detection, we introduce HaluCheck, a large-scale,…"
      },
      {
       "id": "dbe4b0aeaa02",
       "t": "Compression Through a Context Lens: Evaluating Adaptation, Quantization, and Distillation in Arabic Legal LLMs",
       "u": "https://arxiv.org/abs/2611.07988v1",
       "src": "arXiv cs.CL",
       "d": "2026-11-05",
       "s": 28,
       "kw": [
        "large language model",
        "llm",
        "benchmark",
        "quantization",
        "distillation"
       ],
       "a": "Model compression can facilitate the deployment of large language models in resource-constrained legal settings, but its effects on domain-specific performance may depend on the evaluation protocol. We investigate this issue using ArabLegalEval, a Saudi Arabic legal benchmark, under both with-context and no-context…"
      },
      {
       "id": "47c696f2e294",
       "t": "A Generative Foundation Model for Multimodal Tokamak Tasks",
       "u": "https://arxiv.org/abs/2611.08153v1",
       "src": "arXiv cs.AI",
       "d": "2026-11-05",
       "s": 28,
       "kw": [
        "foundation model",
        "benchmark",
        "diffusion",
        "multimodal",
        "transformer"
       ],
       "a": "Tokamak experiments record diverse measurements, including waveforms, profiles, fields, and scalars, which are used to reconstruct the plasma, forecast its evolution, recover associated control signals, and estimate disruption risk. Most models are built separately for one task and a fixed set of inputs and outputs,…"
      },
      {
       "id": "b7a24bf8a3c7",
       "t": "Agent-R$^2$: Scaling Agents for Realistic Productivity Work via Real-Source Data Synthesis",
       "u": "https://arxiv.org/abs/2611.08219v1",
       "src": "arXiv cs.CL",
       "d": "2026-11-05",
       "s": 28,
       "kw": [
        "large language model",
        "llm",
        "reasoning",
        "agent",
        "agentic"
       ],
       "a": "Large language models have made rapid progress in agentic reasoning and tool use, raising expectations for agents that can take over realistic productivity work from humans. However, current agents still struggle to finish such tasks, where success requires following long-horizon professional workflows, understanding…"
      },
      {
       "id": "05f3b3d365c5",
       "t": "SKIM: Pruning Large Language Model Agents via Selective Knowledge Informed Masking",
       "u": "https://arxiv.org/abs/2611.07558v1",
       "src": "arXiv cs.CL",
       "d": "2026-11-05",
       "s": 26,
       "kw": [
        "large language model",
        "llm",
        "agent",
        "benchmark",
        "inference"
       ],
       "a": "Large Language Model (LLM) agents are increasingly deployed under structured generation, where grammar constraints enforce output format at inference time. Whereas existing compression methods target unconstrained generation, we first identify a fundamental mismatch: under structured generation, grammar constraints…"
      },
      {
       "id": "52de47a6bc9d",
       "t": "Do Recommenders Need to Think in Words? Latent Reasoning for Efficient LLM-Based Recommendation",
       "u": "https://arxiv.org/abs/2611.07866v1",
       "src": "arXiv cs.CL",
       "d": "2026-11-05",
       "s": 26,
       "kw": [
        "llm",
        "reasoning",
        "benchmark",
        "inference",
        "recommend"
       ],
       "a": "LLM-based recommender systems increasingly generate chain-of-thought (CoT) text before each item prediction to activate the LLM's reasoning capacity, costing tens to hundreds of extra tokens per recommendation at inference. We ask whether inference-time reasoning artifacts (textual or latent) can be replaced by…"
      },
      {
       "id": "657b5dc41e8f",
       "t": "TCSExam: Evaluating Frontier LLMs on the Full Range of TCS Research",
       "u": "https://arxiv.org/abs/2611.07962v1",
       "src": "arXiv cs.AI",
       "d": "2026-11-05",
       "s": 25,
       "kw": [
        "large language model",
        "llm",
        "agent",
        "benchmark",
        "evaluation"
       ],
       "a": "Can large language models (LLMs) advance theoretical computer science and resolve its long-standing open conjectures? To study progress toward this goal, we introduce TCSExam, a unified framework and benchmark covering the full range of TCS research. It evaluates theorem proving, solver engineering, and constructions…"
      },
      {
       "id": "27ebc284a758",
       "t": "Multimodal-SEA: Benchmarking AI Agent Security under Multimodal Social Engineering Attacks",
       "u": "https://arxiv.org/abs/2611.08281v1",
       "src": "arXiv cs.CL",
       "d": "2026-11-05",
       "s": 24,
       "kw": [
        "agent",
        "benchmark",
        "multimodal",
        "evaluation",
        "rag"
       ],
       "a": "Personal AI agents face social engineering attacks supported by forged multimodal content, but existing evaluations mainly focus on text-based dialogue, leaving their intrinsic security under such attacks insufficiently studied. We introduce Multimodal-SEA, an interactive benchmark comprising 608 expert-designed tasks…"
      },
      {
       "id": "9dc9514a66bf",
       "t": "NPCBench: A Clinical Apprenticeship Benchmark for Multimodal Care-Pathway Reasoning in Nasopharyngeal Carcinoma",
       "u": "https://arxiv.org/abs/2611.08369v1",
       "src": "arXiv cs.AI",
       "d": "2026-11-05",
       "s": 24,
       "kw": [
        "reasoning",
        "benchmark",
        "multimodal",
        "evaluation"
       ],
       "a": "Current medical benchmarks typically break down clinical competence into isolated factual questions, single-image tasks, or static case vignettes. These tests score individual answers, but reveal less about whether a model can integrate subspecialty knowledge with multimodal evidence and track a patient's condition…"
      },
      {
       "id": "786666b4312b",
       "t": "Generate-then-Rank: Learning Symbolic Goal Interpretation for Embodied Agents",
       "u": "https://arxiv.org/abs/2611.07825v1",
       "src": "arXiv cs.CL",
       "d": "2026-11-05",
       "s": 23,
       "kw": [
        "large language model",
        "llm",
        "agent",
        "benchmark",
        "fine-tuning"
       ],
       "a": "Goal interpretation is to translate a natural language instruction into a formal symbolic goal that a planner can execute. It is critical for embodied agents because any error here propagates to every downstream planning and action step. Doing it well requires both generating suitable candidates and reliably selecting…"
      },
      {
       "id": "a332cc5e4d23",
       "t": "Towards Foundation Decision Models: Drex",
       "u": "https://arxiv.org/abs/2611.07854v1",
       "src": "arXiv cs.CL",
       "d": "2026-11-05",
       "s": 21,
       "kw": [
        "state of the art",
        "large language model",
        "reasoning",
        "agent",
        "fine-tuning"
       ],
       "a": "Autoregressive approaches with large language models, such as long chain-of-thought reasoning, have become the default for new AI applications because they reach higher accuracy on a wide range of tasks. In production, however, they give inconsistent answers, require parsing of outputs, and add cost and latency.…"
      }
     ]
    },
    {
     "type": "substack",
     "label": "Blogs & Substacks",
     "items": [
      {
       "id": "9091e4453210",
       "t": "Import AI 479: Spacewar; low-latency tasks versus LLMs; Genie 4",
       "u": "https://importai.substack.com/p/import-ai-479-spacewar-low-latency",
       "src": "Jack Clark (Import AI)",
       "d": "2026-11-02",
       "s": 6,
       "kw": [
        "llm"
       ],
       "a": "What do LLMs think about vision models?"
      },
      {
       "id": "c85e9d7dd64e",
       "t": "How big is the open model economy today?",
       "u": "https://www.interconnects.ai/p/how-well-can-we-measure-open-model",
       "src": "Nathan Lambert (Interconnects)",
       "d": "2026-11-04",
       "s": 2,
       "kw": [
        "research"
       ],
       "a": "Our first open model economy research note for paid subscribers."
      }
     ]
    },
    {
     "type": "blog",
     "label": "Blogs",
     "items": [
      {
       "id": "6857dc224a41",
       "t": "Qwen 3.8 27B on my laptop can interpret model weights, too",
       "u": "https://simonwillison.net/2026/Nov/3/qwen-can-interpret-model-weights/",
       "src": "Simon Willison",
       "d": "2026-11-03",
       "s": 16,
       "kw": [
        "frontier model",
        "llm",
        "reasoning",
        "paper",
        "blog"
       ],
       "a": "Yesterday's hot paper was Sparks of Weight-Space Programming: LLMs can natively read &amp; write neural network weights by Rikiya Takehi, Jayden Teoh, Alex Zhang, and Omar Khattab. The paper (OK, the authors classify is as a \"blog post\", but it's paper-shaped) found that frontier models, in particular GPT-6 Astra, can…"
      },
      {
       "id": "10dab842bc68",
       "t": "llm 0.37",
       "u": "https://simonwillison.net/2026/Nov/2/llm/",
       "src": "Simon Willison",
       "d": "2026-11-02",
       "s": 12,
       "kw": [
        "llm",
        "dpo",
        "open source"
       ],
       "a": "Release: llm 0.37 There's a lot of stuff in this new release of my LLM CLI tool and Python library, representing around two months of accumulated features and fixes. I added gpt-6.1-sol and gpt-6.1-terra , plus a new llm openai endpoint add command to make it easier to configure additional models that use…"
      },
      {
       "id": "fdb18c40d7f7",
       "t": "“So in that sense the silly statistics in the paper is no big deal, it serves as a sort of rhetorical flourish?”",
       "u": "https://statmodeling.stat.columbia.edu/2026/11/04/so-in-that-sense-the-silly-statistics-in-the-paper-is-no-big-deal-it-serves-as-a-sort-of-rhetorical-flourish/",
       "src": "Andrew Gelman (Statistical Modeling, Causal Inference)",
       "d": "2026-11-04",
       "s": 12,
       "kw": [
        "statistics",
        "paper",
        "blog"
       ],
       "a": "Richard Feldman writes: I’m a long-time reader and sometimes commenter on the blog. I’ve learned a lot – and been entertained – by many of the posts. A paper was just published in Science on a theme that is potentially &#8230; Continue reading &#8594;"
      },
      {
       "id": "cfd4354afa14",
       "t": "Measuring how AI agents handle everyday wet-lab science",
       "u": "https://openai.com/index/measuring-how-ai-agents-handle-wet-lab-science",
       "src": "OpenAI Blog",
       "d": "2026-11-06",
       "s": 10,
       "kw": [
        "agent",
        "benchmark"
       ],
       "a": "OpenAI introduces BioBasicsBench, a 100-task benchmark measuring how well AI agents interpret raw experimental data and handle everyday wet-lab science."
      },
      {
       "id": "f121b002be2b",
       "t": "datasette-llm 0.1a10",
       "u": "https://simonwillison.net/2026/Nov/4/datasette-llm/",
       "src": "Simon Willison",
       "d": "2026-11-04",
       "s": 9,
       "kw": [
        "llm",
        "agent"
       ],
       "a": "Release: datasette-llm 0.1a10 Fixes a bug that affected my agent.datasette.io demo site, where the set of available LLM models was not correctly restricted to just those in the configuration. Tags: datasette , llm"
      },
      {
       "id": "89209ab642b1",
       "t": "A Closer Look at Phonon TTS. Launching High-Quality On-Device Speech That Tops the Benchmarks.",
       "u": "https://huggingface.co/blog/phonon-tts",
       "src": "Hugging Face Blog",
       "d": "2026-11-05",
       "s": 8,
       "kw": [
        "benchmark"
       ],
       "a": ""
      },
      {
       "id": "81be253bf9f9",
       "t": "“Causal Effects Versus Causal Mechanisms: Two Traditions With Different Requirements and Contributions Towards Causal Understanding”",
       "u": "https://statmodeling.stat.columbia.edu/2026/11/08/causal-effects-versus-causal-mechanisms-two-traditions-with-different-requirements-and-contributions-towards-causal-understanding/",
       "src": "Andrew Gelman (Statistical Modeling, Causal Inference)",
       "d": "2026-11-08",
       "s": 8,
       "kw": [
        "mechanistic",
        "statistical",
        "paper"
       ],
       "a": "Following up on our post from last year on the importance of mechanistic models, Jim Grace points to his above-titled paper in Ecology Letters. From the abstract: When methods are described as &#8216;causal,&#8217; emphasis is increasingly placed on statistical techniques &#8230; Continue reading &#8594;"
      },
      {
       "id": "ed4b58253682",
       "t": "LifeVal",
       "u": "https://openai.com/index/lifeval",
       "src": "OpenAI Blog",
       "d": "2026-11-02",
       "s": 7,
       "kw": [
        "benchmark",
        "paper"
       ],
       "a": "Introducing LifeVal, a benchmark measuring how well AI helps people complete everyday tasks, from finding childcare to managing finances and government paperwork."
      },
      {
       "id": "d854c8610fc4",
       "t": "Science is not naturally aligned",
       "u": "https://statmodeling.stat.columbia.edu/2026/11/02/science-is-not-naturally-aligned/",
       "src": "Andrew Gelman (Statistical Modeling, Causal Inference)",
       "d": "2026-11-02",
       "s": 6,
       "kw": [
        "llm",
        "agent"
       ],
       "a": "This is Jessica. Last spring I wrote about how some AI for science rhetoric is unrealistically optimistic about how much faster science will progress now that LLM agents can tackle problems fairly independently. The vision is that we can just &#8230; Continue reading &#8594;"
      },
      {
       "id": "fec0e46ceba4",
       "t": "Transformers Model Integration Contracts",
       "u": "https://huggingface.co/blog/transformers-mic",
       "src": "Hugging Face Blog",
       "d": "2026-11-03",
       "s": 6,
       "kw": [
        "transformer"
       ],
       "a": ""
      },
      {
       "id": "07065efd7227",
       "t": "llm 0.37.1",
       "u": "https://simonwillison.net/2026/Nov/3/llm/",
       "src": "Simon Willison",
       "d": "2026-11-03",
       "s": 6,
       "kw": [
        "llm"
       ],
       "a": "Release: llm 0.37.1 A bugfix release for LLM , with contributions from Steven Huang , Tao An , Arjan Mossel , and XQ . Tags: llm"
      },
      {
       "id": "196e073af215",
       "t": "datasette-agent 0.5a0",
       "u": "https://simonwillison.net/2026/Nov/3/datasette-agent/",
       "src": "Simon Willison",
       "d": "2026-11-03",
       "s": 6,
       "kw": [
        "agent"
       ],
       "a": "Release: datasette-agent 0.5a0 This is a significant release of Datasette Agent . The most notable new feature is called the panel - it lets the agent chat open and then sit next to pages from Datasette, for example a table or query page. When combined with datasette-apps this means you can prompt a database-backed…"
      },
      {
       "id": "bf25be8f8779",
       "t": "DevRev delivers autonomous self-service with GPT-6.1 Sol",
       "u": "https://openai.com/index/devrev-enterprise-self-service",
       "src": "OpenAI Blog",
       "d": "2026-11-04",
       "s": 6,
       "kw": [
        "reasoning",
        "compute"
       ],
       "a": "DevRev uses GPT-6.1 Sol to power Computer and Operator, balancing reasoning, speed, and cost for enterprise service."
      },
      {
       "id": "c3dba756698b",
       "t": "datasette-apps 0.3a0",
       "u": "https://simonwillison.net/2026/Nov/4/datasette-apps/",
       "src": "Simon Willison",
       "d": "2026-11-04",
       "s": 6,
       "kw": [
        "llm",
        "agent"
       ],
       "a": "Release: datasette-apps 0.3a0 Datasette Apps adds support for hosting and editing custom HTML applications inside of Datasette. These can be created by hand, but it's easier to create them using LLMs via Datasette Agent . This release improves that integration: Apps can now be tagged in Datasette Agent chat messages…"
      },
      {
       "id": "53c56afbaf05",
       "t": "GPT‑6 Cyber: Advancing the frontier of aligned cybersecurity agents",
       "u": "https://openai.com/index/introducing-gpt-6-cyber",
       "src": "OpenAI Blog",
       "d": "2026-11-05",
       "s": 6,
       "kw": [
        "agent"
       ],
       "a": "Introducing GPT‑6 Cyber, OpenAI’s cybersecurity model for finding exploitable vulnerabilities and developing fixes, trained to stay within authorized scope."
      }
     ]
    },
    {
     "type": "podcast",
     "label": "Podcasts",
     "items": [
      {
       "id": "c0c2d1f3626b",
       "t": "The benchmark where AIs have to lie to win",
       "u": "https://www.dwarkesh.com/p/clocktower",
       "src": "Dwarkesh Podcast",
       "d": "2026-11-05",
       "s": 8,
       "kw": [
        "benchmark"
       ],
       "a": "AIs are now good enough to run a conspiracy"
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
