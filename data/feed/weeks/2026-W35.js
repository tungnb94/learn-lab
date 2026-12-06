LAB.feed({
 "week": "2026-W35",
 "generated": "2026-08-30",
 "window": [
  "2026-08-23",
  "2026-08-30"
 ],
 "inWindow": 143,
 "collected": 5303,
 "topics": [
  {
   "key": "quant",
   "label": "Quant Finance",
   "count": 42,
   "sections": [
    {
     "type": "paper",
     "label": "Papers",
     "items": [
      {
       "id": "21558e47ccde",
       "t": "Generalizing Markowitz Portfolio Optimization by a Quadratic Risk Measure",
       "u": "https://arxiv.org/abs/2608.24449v1",
       "src": "arXiv q-fin.PM",
       "d": "2026-08-25",
       "s": 24,
       "kw": [
        "factor",
        "portfolio optimization",
        "covariance",
        "transaction cost",
        "efficient frontier"
       ],
       "a": "We show that the key optimization results of the classical Markowitz portfolio selection theory, originally formulated for variance as the risk measure, remain available in explicit closed form under a broader class of strictly convex quadratic risk measures. The proposed framework replaces the covariance matrix with…"
      },
      {
       "id": "31763a46029e",
       "t": "Tabular Deep Learning for Algorithmic Trading: Cross-Regime Bayesian Optimisation for Equity Signal Generation",
       "u": "https://arxiv.org/abs/2608.27076v1",
       "src": "arXiv q-fin.TR",
       "d": "2026-08-27",
       "s": 22,
       "kw": [
        "alpha",
        "equity",
        "signal",
        "deep learning",
        "sharpe"
       ],
       "a": "Algorithmic trading now represents a market exceeding $20 billion, where even marginal gains in signal robustness can translate into economically significant returns. Existing evaluations of equity prediction models do not explicitly target regime robustness during hyperparameter selection. Five model classes are…"
      },
      {
       "id": "fd79dcc01ce6",
       "t": "Equity Strategy Backtesting: Luck or Edge? The MinervaScore as a Statistical Robustness Grade",
       "u": "https://arxiv.org/abs/2608.23808v2",
       "src": "arXiv q-fin.ST",
       "d": "2026-08-24",
       "s": 21,
       "kw": [
        "equity",
        "signal",
        "backtest",
        "overfitting",
        "sharpe"
       ],
       "a": "Backtests of trading strategies are often selected after many parameter trials. A strong historical result can therefore reflect search luck rather than a persistent signal. Standard summaries such as return, Sharpe ratio, and drawdown do not record how many candidates were tried, whether the selected rule survives…"
      },
      {
       "id": "0966bcfdef36",
       "t": "KellyBoost: Growth-Optimal Portfolio Construction with Gradient-Boosted Trees",
       "u": "https://arxiv.org/abs/2608.23393v1",
       "src": "arXiv q-fin.PM",
       "d": "2026-08-24",
       "s": 14,
       "kw": [
        "portfolio construction",
        "kelly"
       ],
       "a": "KellyBoost is a single multi-output XGBoost model whose softmax output is the portfolio: with y the vector of per-asset holding-period returns, the training loss is - log(1 + w y), the negative log growth rate, so the fitted model is the growth-optimal (Kelly) allocation conditioned on the features. The objective is…"
      },
      {
       "id": "d8ec5c8ab602",
       "t": "What survives honest evaluation? Leakage-safe, search-aware assessment of LLM-driven trading strategy discovery",
       "u": "https://arxiv.org/abs/2608.27734v1",
       "src": "arXiv q-fin.ST",
       "d": "2026-08-27",
       "s": 11,
       "kw": [
        "equity",
        "backtest",
        "overfitting",
        "sharpe"
       ],
       "a": "Large language models (LLMs) are increasingly used to discover trading strategies, and much of the resulting literature shares a methodological weakness: many candidate strategies are generated, the best is reported, and neither look-ahead bias nor the intensity of the search behind the reported result is corrected…"
      },
      {
       "id": "15b015349528",
       "t": "The Axiomatic Trader: Latent Regularity, Information Budgets, and the Canonical Form of a Quantitative Investment System",
       "u": "https://arxiv.org/abs/2608.23416v2",
       "src": "arXiv q-fin.PM",
       "d": "2026-08-24",
       "s": 10,
       "kw": [
        "signal",
        "kelly",
        "quant"
       ],
       "a": "Systematic trading rests on one article of faith: that regularities found in the past persist. This paper does three things. First, it states that faith as five axioms, each a commonplace practitioners already accept: (A1) a decision may use only what was known when it was made; (A2) what looks like the market…"
      },
      {
       "id": "050b0ea09f1f",
       "t": "Harvesting the Volatility Risk Premium: A Learning-to-Rank Approach",
       "u": "https://arxiv.org/abs/2608.24786v1",
       "src": "arXiv q-fin.ST",
       "d": "2026-08-25",
       "s": 9,
       "kw": [
        "cross-sectional",
        "execution",
        "sharpe"
       ],
       "a": "This paper develops the first end-to-end application of cross-sectional learning-to-rank to the S&P 500 weekly options (SPXW) zero-day-to-expiration surface, integrated with margin-aware position sizing, an abstention rule driven by model uncertainty, and a strict out-of-time integrity check. A LightGBM LambdaRank…"
      },
      {
       "id": "a1ca04d190cb",
       "t": "Wasserstein-Barycentric Interaction Fields for Spatial Factor Models: Evidence from Language-Model Representations",
       "u": "https://arxiv.org/abs/2608.29669v1",
       "src": "arXiv q-fin.ST",
       "d": "2026-08-30",
       "s": 6,
       "kw": [
        "factor"
       ],
       "a": "Spatial return models take the interaction matrix as given and leave feedback uninterpreted. We construct a bandwidth-free field from firms' language-model article embedding distributions using target-anchored Wasserstein barycentric reconstruction. A quadratic exposure-adjustment problem maps feedback into a…"
      },
      {
       "id": "71f87c9e3a55",
       "t": "Portfolio Risk Bounds without Cross-Asset Return Covariances: Distributional Fields from Language-Model Representations",
       "u": "https://arxiv.org/abs/2608.29692v1",
       "src": "arXiv q-fin.ST",
       "d": "2026-08-30",
       "s": 6,
       "kw": [
        "covariance"
       ],
       "a": "Portfolio risk assessment ordinarily relies on reliable estimates of cross-asset return covariances, which are difficult to obtain in short, high-dimensional panels. We show that firm-level distribution-valued characteristics can instead provide one-sided certificates of portfolio risk. Under maintained links from…"
      },
      {
       "id": "08fb765ec1cf",
       "t": "RetailAgent: Structured Adverse Timing in Self-Conditioned Multimodal LLM Trading Agents",
       "u": "https://arxiv.org/abs/2608.28399v1",
       "src": "arXiv q-fin.TR",
       "d": "2026-08-28",
       "s": 5,
       "kw": [
        "equity",
        "signal"
       ],
       "a": "In financial markets, a sequential policy that reacts systematically to price movements may become predictable to other market participants. This paper studies whether large language model (LLM) agents exhibit such directional structure through RetailAgent, an experimental framework in which an LLM observes anonymized…"
      },
      {
       "id": "b7d8dc30a050",
       "t": "Deep Hedging Under Realistic Market Frictions: A Regime-Conditional Empirical Study of Dynamic Option Hedging on Bitcoin Options",
       "u": "https://arxiv.org/abs/2608.29025v1",
       "src": "arXiv q-fin.ST",
       "d": "2026-08-29",
       "s": 4,
       "kw": [
        "transaction cost"
       ],
       "a": "Classical option-hedging methods like Black-Scholes delta assume constant, free rebalancing, which real markets don't allow. Deep hedging trains a neural network to handle these frictions directly, and prior work reports strong results. But those comparisons usually pit deep hedging against a frictionless classical…"
      },
      {
       "id": "c2ed53e1e092",
       "t": "The Convergence Rate of Stochastic Tracking with Application to Optimal Execution",
       "u": "https://arxiv.org/abs/2608.29468v1",
       "src": "arXiv q-fin.TR",
       "d": "2026-08-29",
       "s": 4,
       "kw": [
        "execution"
       ],
       "a": "We study the quadratic tracking problem of a general stochastic target process with absolutely continuous controls, with and without terminal constraint. We derive explicit, non-asymptotic upper bounds in terms of a Besov-type modulus of the target. These bounds yield sharp explicit rates that specialize to the…"
      },
      {
       "id": "fbb5cbce276d",
       "t": "The Loop-Gain Matrix: Coupled Rebalancing Feedback and the Blind Spots of Scalar Stability Monitoring",
       "u": "https://arxiv.org/abs/2608.22768v1",
       "src": "arXiv q-fin.TR",
       "d": "2026-08-24",
       "s": 3,
       "kw": [
        "reversal"
       ],
       "a": "The stability of markets hosting leveraged exchange-traded products is governed not by any single product's loop gain but by the spectral radius of a loop-gain matrix, and scalar per-product monitoring underestimates system feedback by construction. Recent work measures the self-reinforcement of a leveraged fund's…"
      },
      {
       "id": "f118ea880372",
       "t": "Lead-Lag Relationships in Financial Markets: A Comparison of Multiple Clustering Algorithms",
       "u": "https://arxiv.org/abs/2608.24703v1",
       "src": "arXiv q-fin.ST",
       "d": "2026-08-25",
       "s": 3,
       "kw": [
        "sharpe"
       ],
       "a": "Lead-lag relationships are widely used in financial time series, and many clustering algorithms based on them have been developed. The traditional DTW-KMedoids algorithm performs well both on the synthetic dataset and the real financial dataset. However, there are still several limitations to these algorithms: low…"
      },
      {
       "id": "73d30ee31e4b",
       "t": "Output-Only Identification and Spectral Monitoring of Coupled Feedback Networks with Known Time-Varying Actuation",
       "u": "https://arxiv.org/abs/2608.25844v2",
       "src": "arXiv q-fin.TR",
       "d": "2026-08-26",
       "s": 3,
       "kw": [
        "reversal"
       ],
       "a": "Coupled feedback networks are often monitored channel by channel even though cross-channel paths alter both stability margins and transmitted disturbances. We study identification of a structured feedback matrix L_t = Phi diag(gamma_t) in an output-only setting: no commanded, probing, or reference input exists -- only…"
      }
     ]
    },
    {
     "type": "substack",
     "label": "Blogs & Substacks",
     "items": [
      {
       "id": "9a31c11f60ea",
       "t": "Good Idea or Bad Idea: Private equity for pension plans?",
       "u": "https://alphaarchitect.com/good-idea-or-bad-idea-private-equity-for-pension-plans/",
       "src": "Alpha Architect",
       "d": "2026-08-24",
       "s": 7,
       "kw": [
        "alpha",
        "equity"
       ],
       "a": "A high private equity return may reflect genuine manager skill, compensation for bearing greater risk, or simply access to investments unavailable to other investors. This paper develops an investor-specific framework for separating these explanations and applies it to U.S. public pension plans. Good Idea or Bad Idea:…"
      },
      {
       "id": "5d30bf821bc4",
       "t": "Alphabet's $19.25B \"Record\" Convertible Isn't a Zero Coupon Bond",
       "u": "https://www.navnoorbawaresearch.com/p/alphabets-1925b-record-convertible",
       "src": "Navnoor Bawa (Quant Strategies)",
       "d": "2026-08-29",
       "s": 6,
       "kw": [
        "alpha"
       ],
       "a": "Four 2026 issuers' own SEC filings show a 5% to 9% cash cost that never makes the coupon line"
      },
      {
       "id": "7c7abddbfe5c",
       "t": "Knowledge and experience are what count",
       "u": "https://klementoninvesting.substack.com/p/knowledge-and-experience-are-what",
       "src": "Klement on Investing (Joachim Klement)",
       "d": "2026-08-25",
       "s": 2,
       "kw": [
        "equity"
       ],
       "a": "Which equity analysts are voted star analysts in the annual beauty parade provided by a variety of companies?"
      },
      {
       "id": "735fa2904102",
       "t": "10 Stats from Investing in America",
       "u": "https://mebfaber.com/2026/08/26/10-stats-from-investing-in-america/",
       "src": "Meb Faber Research",
       "d": "2026-08-26",
       "s": 2,
       "kw": [
        "blog"
       ],
       "a": "10 numbers from Investing in America that sound made up: 𝟭. $1 invested in US stocks in 1800 grew to $4,227,433 in real terms by 2025. The same $1 in bonds? $898. 𝟮. The best-performing US stock of all time is Altria (formerly Philip Morris). Total lifetime gain: 265,528,901%. 𝟯. Of the 100 best-performing US…"
      }
     ]
    },
    {
     "type": "podcast",
     "label": "Podcasts",
     "items": [
      {
       "id": "00371bc58bf0",
       "t": "Private Equity Chased Software. Big Tech Is Chasing AI. Dan Rasmussen on If They Are Making the Same Mistake Twice",
       "u": "https://podcasters.spotify.com/pod/show/excess-returns/episodes/Private-Equity-Chased-Software--Big-Tech-Is-Chasing-AI--Dan-Rasmussen-on-If-They-Are-Making-the-Same-Mistake-Twice-e3o0a33",
       "src": "Excess Returns",
       "d": "2026-08-28",
       "s": 6,
       "kw": [
        "equity",
        "quant"
       ],
       "a": "Dan Rasmussen, founder and managing partner of Verdad Advisers and author of The Humble Investor, joins Kai Wu to examine the unraveling of private equity, the rise of private credit, and how AI is reshaping software, labor, and the economics of technology investing. They also explore the massive AI CapEx boom, why…"
      },
      {
       "id": "c235ff0cb2dd",
       "t": "SI415: Maybe This Is Just What Normal Markets Look Like ft. Alan Dunne",
       "u": "https://episodes.captivate.fm/episode/297426df-7af0-4ce0-96d4-5b5c9f61ecbd.mp3",
       "src": "Top Traders Unplugged",
       "d": "2026-08-29",
       "s": 6,
       "kw": [
        "portfolio construction",
        "podcast"
       ],
       "a": "Niels Kaastrup-Larsen and Alan Dunne examine how a changing macro regime is reshaping markets and the role of trend following. They discuss unusual U.S. intervention in the yen, mounting sensitivity around Treasury yields, and questions surrounding Kevin Warsh’s communication and the Fed’s credibility. Alan identifies…"
      },
      {
       "id": "70b47cb24d56",
       "t": "The Profits Come Now. The Costs Come Later. Kevin Muir on Whether AI Earnings Are the Bubble",
       "u": "https://podcasters.spotify.com/pod/show/excess-returns/episodes/The-Profits-Come-Now--The-Costs-Come-Later--Kevin-Muir-on-Whether-AI-Earnings-Are-the-Bubble-e3o23b8",
       "src": "Excess Returns",
       "d": "2026-08-29",
       "s": 3,
       "kw": [
        "signal"
       ],
       "a": "Kevin Muir of The MacroTourist joins Matt Zeigler to break down the bond market, Scott Bessent's Treasury buybacks, the Treasury General Account, AI-driven earnings growth, leveraged ETF risk, gold and the U.S.-Canada trade fight. Kevin explains why rising long-term yields may be less surprising than investors think,…"
      },
      {
       "id": "7a4cd0db05ef",
       "t": "IL52: Why Staying Calm Is the Ultimate Investing Edge ft. David Booth",
       "u": "https://episodes.captivate.fm/episode/a55f3031-7b10-4295-8ca2-2170433f7ee3.mp3",
       "src": "Top Traders Unplugged",
       "d": "2026-08-26",
       "s": 2,
       "kw": [
        "quant"
       ],
       "a": "In today’s episode we talk with a pioneer of modern asset management, Dimensional Fund Advisors founder David Booth. David founded Dimensional in 1981 and it has since grown to over $1 trillion in assets, making it one of the most successful quantitative investment firms in history. We talk with him about his new…"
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
   "count": 101,
   "sections": [
    {
     "type": "paper",
     "label": "Papers",
     "items": [
      {
       "id": "35a40d25cadf",
       "t": "(Mis)Understanding Benign Overfitting in Equity Return Prediction",
       "u": "https://arxiv.org/abs/2608.23761v1",
       "src": "arXiv stat.ME",
       "d": "2026-08-24",
       "s": 16,
       "kw": [
        "equity",
        "signal",
        "overfitting",
        "machine learning"
       ],
       "a": "Highly overparameterized models often predict well despite interpolating training data in complex domains, challenging the classical bias--variance tradeoff. We investigate whether this ``benign overfitting'' phenomenon extends to equity return prediction. Consistent with recent statistical theory, we document two key…"
      },
      {
       "id": "d87d8df302c1",
       "t": "Robust Nonparametric Testing for Structural Changes in Multivariate Volatility via Multiple Quantiles",
       "u": "https://arxiv.org/abs/2608.25310v1",
       "src": "arXiv stat.ME",
       "d": "2026-08-26",
       "s": 13,
       "kw": [
        "factor",
        "covariance",
        "signal",
        "quant"
       ],
       "a": "We propose an omnibus nonparametric test for structural changes in the multivariate volatility matrix. The test aggregates bounded generalized quantile scores over a range of quantile levels and has a weighted leave-$q$-out $U$-statistic representation. Deleting nearby index pairs renders the centering effect induced…"
      },
      {
       "id": "3248a37eaaf1",
       "t": "Spatially orthogonal factor models for spatial transcriptomics and remote sensing data",
       "u": "https://arxiv.org/abs/2608.25172v1",
       "src": "arXiv stat.ME",
       "d": "2026-08-25",
       "s": 9,
       "kw": [
        "factor",
        "covariance"
       ],
       "a": "Principal component analyses are often applied to spatial data towards inference on latent modes of spatial variation. These analyses are widespread across domains including spatial transcriptomics and environmental sciences, where the modes of spatial variation are represented by corresponding factors of gene…"
      },
      {
       "id": "5fed118e9d2f",
       "t": "Learning Transverse Momentum Distributions from Raw Scattering Events via Conditional Diffusion",
       "u": "https://arxiv.org/abs/2608.27077v1",
       "src": "arXiv cs.AI",
       "d": "2026-08-27",
       "s": 8,
       "kw": [
        "momentum",
        "quant"
       ],
       "a": "Extracting transverse momentum dependent parton distribution functions (TMD PDFs) from semi-inclusive deep inelastic scattering (SIDIS) data is a central goal of the nucleon structure program at Jefferson Lab and the future Electron-Ion Collider. Traditional extraction methods rely on parameterized functional forms…"
      },
      {
       "id": "4b98cf767c48",
       "t": "What Makes Good Agentic Data? An ACE Lens on Data Generation for LLM Agents",
       "u": "https://arxiv.org/abs/2608.27260v1",
       "src": "arXiv cs.AI",
       "d": "2026-08-27",
       "s": 8,
       "kw": [
        "factor",
        "signal",
        "execution"
       ],
       "a": "LLM agents increasingly rely on generated interaction data to learn how to interact with external environments. Agentic data generation must maintain consistency among environments, tasks, interactions, and success signals while producing experience that is useful rather than merely abundant. Existing work spans many…"
      },
      {
       "id": "645edfc67caf",
       "t": "NL2AGBench: Benchmarking LLM Auto-Formalization for AlphaGeometry",
       "u": "https://arxiv.org/abs/2608.28481v1",
       "src": "arXiv cs.AI",
       "d": "2026-08-28",
       "s": 8,
       "kw": [
        "alpha",
        "execution"
       ],
       "a": "Recent advances in large language models (LLMs) have demonstrated strong capabilities in natural language understanding and mathematical reasoning. However, their ability to translate informal mathematical problems into formal representations remains underexplored. This limitation is particularly important for…"
      },
      {
       "id": "81e3c01c3ccc",
       "t": "Conformal Uncertainty Quantification Guarantees for Neural Operators",
       "u": "https://arxiv.org/abs/2608.28515v1",
       "src": "arXiv cs.AI",
       "d": "2026-08-28",
       "s": 7,
       "kw": [
        "factor",
        "quant"
       ],
       "a": "Neural operators provide fast surrogate models for approximating operators between function spaces, but their predictions often lack uncertainty quantification. We develop a split conformal framework to guarantee that a calibrated pointwise band around the neural operator output contains the true solution on at least…"
      },
      {
       "id": "c81bbfcbbba5",
       "t": "Instruction Quality Matters: Refining Instructions for Effective Preference Learning",
       "u": "https://arxiv.org/abs/2608.26779v1",
       "src": "arXiv cs.CL",
       "d": "2026-08-27",
       "s": 6,
       "kw": [
        "factor",
        "signal"
       ],
       "a": "Preference learning optimizes models using response pairs, yet the informativeness of these pairs is fundamentally shaped by the instructions from which they are generated. We identify instruction quality as a hidden bottleneck in preference learning: low-quality or ambiguous instructions restrict the response-quality…"
      },
      {
       "id": "bed58b49c04f",
       "t": "Stageboost: Recommending Signals Based on Counterfactual Estimation",
       "u": "https://arxiv.org/abs/2608.27366v1",
       "src": "arXiv cs.AI",
       "d": "2026-08-27",
       "s": 6,
       "kw": [
        "signal"
       ],
       "a": "Signals are short textual or visual snippets displayed on the eBay View-Item (VI) page, providing additional, contextual information for users about the viewed item. The aim of displaying these signals is to facilitate intelligent purchase and to incentivize engagement. In this paper, we present a 2 stage xgboost…"
      },
      {
       "id": "0bc3f7fe9df5",
       "t": "Twin Worlds: Equivariance-Based Abstention for Evidence-Grounded Reasoning",
       "u": "https://arxiv.org/abs/2608.28018v1",
       "src": "arXiv cs.CL",
       "d": "2026-08-28",
       "s": 6,
       "kw": [
        "factor",
        "signal"
       ],
       "a": "Knowledge-intensive reasoning requires Large Language Models (LLMs) to ground answers in provided evidence. When evidence is insufficient, it is desirable that models abstain rather than confidently generating unsupported answers. Existing abstention methods rely on uncertainty estimation or evidence sufficiency…"
      },
      {
       "id": "2d13649bc3f1",
       "t": "A comprehensive and trustworthy benchmark of AI methods for change detection in Earth observation",
       "u": "https://arxiv.org/abs/2608.28247v1",
       "src": "arXiv cs.AI",
       "d": "2026-08-28",
       "s": 6,
       "kw": [
        "factor",
        "deep learning"
       ],
       "a": "Change detection in Earth observation (EO) is critical for monitoring land surface transformations, yet recent research in the field is constrained by inconsistent evaluation protocols and a narrow focus on predictive accuracy without regard for computational efficiency. To address this, we present a standardized,…"
      },
      {
       "id": "c12f0d8b3d04",
       "t": "One-step group factor analysis via penalized least squares",
       "u": "https://arxiv.org/abs/2608.29625v1",
       "src": "arXiv stat.ME",
       "d": "2026-08-30",
       "s": 6,
       "kw": [
        "factor"
       ],
       "a": "In this article, we revisit the problem of group factor analysis and propose a one-step penalized least squares method to estimate the factor loadings and factors in large-dimensional group factor models, offering a distinct alternative to the conventional two-step principal component approach. Our procedure…"
      },
      {
       "id": "259060fd278b",
       "t": "DSA: Evidence-Aware LLM-Agent Orchestration for Multi-Market Stock Research",
       "u": "https://arxiv.org/abs/2608.26990v1",
       "src": "arXiv cs.AI",
       "d": "2026-08-27",
       "s": 5,
       "kw": [
        "signal",
        "execution"
       ],
       "a": "Large language models can summarize financial information, but an operational stock-research system must first assemble heterogeneous evidence, expose unavailable data and model capabilities, and control how generated opinions affect a final report. We present DSA, an evidence-aware orchestration framework for…"
      },
      {
       "id": "e0f9fa56b6e9",
       "t": "A Multi-Modal AI Framework for Real-Time Queue Prediction, Management and Optimisation in Intelligent Border Control Systems",
       "u": "https://arxiv.org/abs/2608.27010v1",
       "src": "arXiv cs.AI",
       "d": "2026-08-27",
       "s": 5,
       "kw": [
        "long short"
       ],
       "a": "In the present work an efficient border control management procedure is proposed. Compared to operational queue management systems, whose operations are based on mostly static data, the proposed work takes into account dynamic traffic conditions, thus enabling optimal performance, even in cases of uncertainty. To this…"
      },
      {
       "id": "55a7644d2a55",
       "t": "Compositional Online Learning for Semantic Data Processing Systems",
       "u": "https://arxiv.org/abs/2608.27244v1",
       "src": "arXiv cs.AI",
       "d": "2026-08-27",
       "s": 5,
       "kw": [
        "factor",
        "execution"
       ],
       "a": "An LLM call in a semantic data processing system is expensive enough to dominate query cost, yet slow enough to hide a CPU-side learner's update behind its round-trip. In production, LLM compute accounts for $80-90\\%$ of query cost, and each call costs $10^5-10^7\\times$ a relational predicate. The latency window…"
      }
     ]
    },
    {
     "type": "blog",
     "label": "Blogs",
     "items": [
      {
       "id": "f6b26e55a489",
       "t": "Quantization-Aware Healing: a compressed, 4-bit model that outperforms its full-precision original",
       "u": "https://huggingface.co/blog/MultiverseComputingCAI/quantization-aware-healing",
       "src": "Hugging Face Blog",
       "d": "2026-08-25",
       "s": 4,
       "kw": [
        "quant"
       ],
       "a": ""
      },
      {
       "id": "e27fd4fc86ca",
       "t": "What contributions can academic statisticians make to sports analytics? (a discussion related to the launch of the new open-access Journal of Statistics and Data Science in Sports)",
       "u": "https://statmodeling.stat.columbia.edu/2026/08/24/journal-of-statistics-and-data-science-in-sports/",
       "src": "Andrew Gelman (Statistical Modeling, Causal Inference)",
       "d": "2026-08-24",
       "s": 2,
       "kw": [
        "quant"
       ],
       "a": "Related to our recent post on the absurdity of open access fees, somebody recently informed me that a group of statisticians that work in sports decided they were sick and tired of this with the Journal of Quantitative Analysis in &#8230; Continue reading &#8594;"
      },
      {
       "id": "8f7e44d8fdff",
       "t": "Qwen3.8-Flash-Next",
       "u": "https://simonwillison.net/2026/Aug/26/qwen38-flash-next/",
       "src": "Simon Willison",
       "d": "2026-08-26",
       "s": 2,
       "kw": [
        "quant"
       ],
       "a": "Qwen3.8-Flash-Next Another open weights model from Qwen. This one is \"a multimodal MoE model that also serves as an early preview of the architecture used in Qwen4\". It's pretty big: 125B tokens, but only 6B active which means it gets a significant performance boost. I've been trying it out on a DGX Spark using these…"
      }
     ]
    },
    {
     "type": "podcast",
     "label": "Podcasts",
     "items": [
      {
       "id": "b2bd37408b62",
       "t": "#501 – DHH: Future of Programming, AI, Agentic Engineering, Vibe Coding & Linux",
       "u": "https://lexfridman.com/dhh-2/?utm_source=rss&utm_medium=rss&utm_campaign=dhh-2",
       "src": "Lex Fridman Podcast",
       "d": "2026-08-26",
       "s": 7,
       "kw": [
        "signal",
        "blog",
        "podcast"
       ],
       "a": "DHH is the creator of Ruby on Rails, Omarchy Linux, CTO of 37signals, and a racecar driver. Thank you for listening ❤ Check out our sponsors: https://lexfridman.com/sponsors/ep501-sc See below for timestamps, transcript, and to give feedback, submit questions, contact Lex, etc. Transcript:…"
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
