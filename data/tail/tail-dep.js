LAB.module("tail", {
  "id": "tail-dep",
  "order": 3,
  "title": "Falling together",
  "summary": "Why positions that look diversified lose on the same day, how to measure it, and what to do with days the sample does not contain. The thread to follow: joint falls come from a shared heavy factor or a shared volatility, a few hundred tail days say little about any single pair, and every number needs the level and the interval next to it.",
  "sources": [
    {
      "label": "Embrechts, Lindskog & McNeil (2001) — Modelling Dependence with Copulas and Applications to Risk Management, §2, §3, §5",
      "url": "https://people.math.ethz.ch/~embrecht/ftp/copchapter.pdf"
    },
    {
      "label": "Embrechts, McNeil & Straumann — Correlation and Dependence in Risk Management: Properties and Pitfalls (preprint, November 1998), §5",
      "url": "https://people.math.ethz.ch/~embrecht/ftp/pitfalls.pdf"
    },
    {
      "label": "Boyer, Gibson & Loretan (1997) — Pitfalls in Tests for Changes in Correlations",
      "url": "https://www.federalreserve.gov/Pubs/IFDP/1997/597/ifdp597.pdf"
    },
    {
      "label": "Malevergne & Sornette (2002) — Tail Dependence of Factor Models",
      "url": "https://arxiv.org/abs/cond-mat/0202356"
    },
    {
      "label": "Longin & Solnik (2001) — Extreme Correlation of International Equity Markets",
      "url": "https://solnik.people.ust.hk/Articles/A6-JoFLongin.pdf"
    },
    {
      "label": "Ang & Chen (2002) — Asymmetric Correlations of Equity Portfolios",
      "url": "https://business.columbia.edu/sites/default/files-efs/pubfiles/1516/corr.pdf"
    },
    {
      "label": "Tasche (2007) — Capital Allocation to Business Units and Sub-Portfolios: the Euler Principle",
      "url": "https://arxiv.org/abs/0708.2542"
    },
    {
      "label": "QRM tutorial slides, chapters 7 and 8 (qrm_07, qrm_08)",
      "url": "https://github.com/qrmtutorial/qrm/tree/master/slides"
    },
    {
      "label": "Optional, paid: McNeil, Frey & Embrechts — Quantitative Risk Management, chapters on copulas and dependence and on aggregate risk",
      "url": ""
    }
  ],
  "lessons": [
    {
      "id": "tail-dep-1",
      "title": "Copulas and what correlation misses",
      "minutes": 80,
      "links": [
        {
          "label": "Embrechts, Lindskog & McNeil, §2.2–2.4 and §3.1–3.2",
          "url": "https://people.math.ethz.ch/~embrecht/ftp/copchapter.pdf"
        },
        {
          "label": "Embrechts, McNeil & Straumann, §5",
          "url": "https://people.math.ethz.ch/~embrecht/ftp/pitfalls.pdf"
        },
        {
          "label": "QRM tutorial qrm_07, §7.1–7.2",
          "url": "https://github.com/qrmtutorial/qrm/tree/master/slides"
        },
        {
          "label": "On this site: VaR, ES and subadditivity",
          "url": "#/m/tail-var/learn/0"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>Continuity of the margins is used twice in the proof of Sklar's theorem. Find both places, and ask what a stock with many zero returns does to them.</li><li>The interval of possible correlations is fixed by the margins alone. A small correlation can mean perfect dependence.</li><li>In the example with equal margins and equal correlation, look at which rows of the table change and which do not.</li><li>The lab counts days on which many industries are in their own worst 1%. The margins are gone after the first step.</li></ul><h3>Predict before you read</h3><ol><li>$X=e^Z$ and $Y=e^{2Z}$ are increasing functions of the same $Z$. What is their correlation: $1$, $0.9$, $0.7$?</li><li>Two losses have normal margins and correlation $0.5$. In the lesson's example a second copula keeps both. By how much does it change the 99% VaR of their sum: 0.5%, 5%, 50%?</li><li>49 industries, 57 years. On how many days do at least 40 of them have one of their own worst 1% of days? What would a Gaussian copula say?</li></ol><h3>Leave with</h3><p>Margins and a correlation matrix do not determine joint losses. For the VaR of a sum the difference is often small. For the chance that many positions fall together it is large.</p><h3>Equity-QR angle</h3><p>When a risk report says “average pairwise correlation 0.3”, ask for a second line: on how many days did at least a third of the names lose more than their own 99% VaR, and how many did the model expect?</p>"
    },
    {
      "id": "tail-dep-2",
      "title": "Tail dependence",
      "minutes": 90,
      "links": [
        {
          "label": "Embrechts, Lindskog & McNeil, §3.5 and §5",
          "url": "https://people.math.ethz.ch/~embrecht/ftp/copchapter.pdf"
        },
        {
          "label": "Boyer, Gibson & Loretan, Theorem 1 and Tables 1–3",
          "url": "https://www.federalreserve.gov/Pubs/IFDP/1997/597/ifdp597.pdf"
        },
        {
          "label": "Malevergne & Sornette, §2",
          "url": "https://arxiv.org/abs/cond-mat/0202356"
        },
        {
          "label": "Longin & Solnik, extreme correlation of international equity markets",
          "url": "https://solnik.people.ust.hk/Articles/A6-JoFLongin.pdf"
        },
        {
          "label": "Ang & Chen, asymmetric correlations of equity portfolios",
          "url": "https://business.columbia.edu/sites/default/files-efs/pubfiles/1516/corr.pdf"
        },
        {
          "label": "On this site: one big jump",
          "url": "#/m/tail-evt/learn/0"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The factor 2 in $\\lambda=2\\lim\\Pr(X_2\\gt x\\mid X_1=x)$. It comes from the days on which the second loss is the larger one.</li><li>In the t copula the conditional standard deviation grows with $x$. In the normal case it is constant. That line is the whole difference.</li><li>The factor theorem needs three independent parts. Mark where the independence of the two noise terms is used.</li><li>Conditional correlation: ask of every “crisis correlation” how the days were chosen, one-sided or two-sided, and what the variance ratio is.</li></ul><h3>Predict before you read</h3><ol><li>A t copula with 4 degrees of freedom and correlation zero. Is its tail dependence zero?</li><li>A normal pair has $\\rho=0.5$. Is the correlation on the worst 5% of days of the first asset higher or lower than $0.5$? And on the largest 5% of moves in either direction?</li><li>You estimate the share of worst-1% days that two industries have in common from 57 years of data. How wide is a 95% interval?</li></ol><h3>Leave with</h3><p>Tail dependence comes from something that is shared and heavy-tailed: a factor or a volatility. A high correlation on selected days is not evidence of it before the variance ratio is taken out.</p><h3>Equity-QR angle</h3><p>If a one-factor model with a volatility forecast already gives the joint falls you see, a separate “crisis correlation matrix” counts the same effect twice. Compare slopes and residual volatility on bad days first.</p>"
    },
    {
      "id": "tail-dep-3",
      "title": "Who owns the tail, and days the data does not have",
      "minutes": 90,
      "links": [
        {
          "label": "Tasche, capital allocation and the Euler principle, §2 and §3.1–3.3",
          "url": "https://arxiv.org/abs/0708.2542"
        },
        {
          "label": "QRM tutorial qrm_08, §8.5",
          "url": "https://github.com/qrmtutorial/qrm/tree/master/slides"
        },
        {
          "label": "On this site: minimising CVaR as a linear programme",
          "url": "#/m/cvx-duality/learn/5"
        },
        {
          "label": "On this site: the block bootstrap",
          "url": "#/m/hds-boot/learn/1"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The proof bounds the change of ES from below by a fixed set of days and from above by a fixed threshold. Both give the same slope.</li><li>The assumption is that the book has no atom at its VaR. Think of a book for which it fails.</li><li>For elliptical losses ES shares and variance shares are the same. So an ES decomposition is news only where losses are not elliptical.</li><li>The one formula $\\ell\\,\\Sigma w/(w^T\\Sigma w)$ gives both the stress test and the reverse stress test.</li></ul><h3>Predict before you read</h3><ol><li>Three positions with ES contributions 1.8, 0.8 and 0.9. Can one of them have a stand-alone ES of 0.7?</li><li>You minimise historical ES at 97.5% on 500 days for ten similar assets. How far below its true value is the ES the optimiser reports?</li><li>Banks fall 8% and you leave every other sector unchanged. Is this scenario more or less plausible than one in which the others fall by their betas?</li></ol><h3>Leave with</h3><p>Tail risk can be split exactly, but each share is a mean over a few days. Read it with its interval. For days outside the sample, complete a shock by regression and report how far out it is.</p><h3>Equity-QR angle</h3><p>For a cash equity book, ES shares will nearly repeat your variance shares. Spend the effort on the few asymmetric positions and on the hedge.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Sklar's theorem",
      "formula": "H(x,y)=C(F(x),G(y)),\\qquad C(u,v)=H\\big(F^{-1}(u),G^{-1}(v)\\big)",
      "note": "C is unique for continuous margins. Strictly increasing maps of each loss leave it unchanged."
    },
    {
      "term": "Fréchet bounds",
      "formula": "\\max(u+v-1,0)\\le C(u,v)\\le\\min(u,v)",
      "note": "Upper: both increasing functions of one variable (comonotone). Lower: countermonotone."
    },
    {
      "term": "Hoeffding's covariance formula",
      "formula": "\\operatorname{Cov}(X,Y)=\\iint\\big(H(x,y)-F(x)G(y)\\big)dx\\,dy",
      "note": "Finite variances. Shows that correlation is extreme at the Fréchet bounds."
    },
    {
      "term": "Lognormal correlation range",
      "formula": "\\rho_{\\max/\\min}=\\frac{e^{\\pm\\sigma_1\\sigma_2}-1}{\\sqrt{(e^{\\sigma_1^2}-1)(e^{\\sigma_2^2}-1)}}",
      "note": "For σ = 1 and 2: from −0.09 to 0.67."
    },
    {
      "term": "Kendall's tau, elliptical laws",
      "formula": "\\tau=\\tfrac2\\pi\\arcsin\\rho",
      "note": "Depends only on the copula. Invert to estimate ρ for heavy-tailed data; repair the matrix if it is not positive semidefinite."
    },
    {
      "term": "Comonotone sums",
      "formula": "\\mathrm{VaR}_a(X+Y)=\\mathrm{VaR}_a(X)+\\mathrm{VaR}_a(Y)",
      "note": "Same for ES, where it is the worst case over all dependence. For VaR it is not the worst case."
    },
    {
      "term": "Tail dependence",
      "formula": "\\lambda=\\lim_{p\\to0}\\Pr\\big(X_2\\gt x_2(p)\\mid X_1\\gt x_1(p)\\big)",
      "note": "Exchangeable pair with a density: twice the limit of P(X₂ > x | X₁ = x)."
    },
    {
      "term": "Gaussian copula",
      "formula": "\\Pr(X_2\\gt x\\mid X_1=x)=\\bar\\Phi\\Big(x\\sqrt{\\tfrac{1-\\rho}{1+\\rho}}\\Big)\\to0",
      "note": "λ = 0 for every ρ below 1, but λ(1%) = 0.27 for ρ = 0.7."
    },
    {
      "term": "t copula",
      "formula": "\\lambda=2\\,\\bar t_{\\nu+1}\\Big(\\sqrt{\\tfrac{(\\nu+1)(1-\\rho)}{1+\\rho}}\\Big)",
      "note": "ν = 4: 0.076 at ρ = 0, 0.253 at ρ = 0.5. Cause: one random scale for both."
    },
    {
      "term": "Heavy factor",
      "formula": "\\lambda=\\min(s_1,s_2),\\qquad s_i=\\frac{b_i^\\alpha c_F}{b_i^\\alpha c_F+c_i}",
      "note": "Positive loadings, F and both noises independent. sᵢ is the share of stock i's tail that the factor supplies."
    },
    {
      "term": "Conditional correlation",
      "formula": "\\frac{\\rho_A^2}{1-\\rho_A^2}=\\frac{\\operatorname{Var}(x\\mid A)}{\\operatorname{Var}(x)}\\cdot\\frac{\\rho^2}{1-\\rho^2}",
      "note": "Linear model with noise independent of x; A depends only on x. The slope does not change."
    },
    {
      "term": "Variance beyond a threshold",
      "formula": "\\text{normal: }1+zr-r^2\\to0,\\qquad\\text{Pareto: }\\frac{\\alpha u^2}{(\\alpha-1)^2(\\alpha-2)}\\to\\infty",
      "note": "r = φ(z)/P(x > z), α > 2. One-sided selection lowers correlation for a normal factor and raises it for a Pareto factor."
    },
    {
      "term": "Euler contributions",
      "formula": "r(w)=\\sum_iw_i\\frac{\\partial r}{\\partial w_i}",
      "note": "For any differentiable risk measure that scales with the book. Volatility: share wᵢ(Σw)ᵢ / wᵀΣw."
    },
    {
      "term": "ES contribution",
      "formula": "\\frac{\\partial\\,\\mathrm{ES}_a}{\\partial w_i}=\\mathbb E[X_i\\mid L\\ge\\mathrm{VaR}_a(L)]",
      "note": "Finite means and no atom of L at its VaR. Never above the stand-alone ES of the position."
    },
    {
      "term": "Most plausible scenario for a loss",
      "formula": "\\mathbf x^\\star=\\frac{\\ell\\,\\Sigma w}{w^T\\Sigma w},\\qquad D(\\mathbf x^\\star)=\\frac{\\ell}{\\sqrt{w^T\\Sigma w}}",
      "note": "Smallest Mahalanobis distance among all scenarios with book loss ℓ. With w = e₁: complete a factor shock by betas."
    }
  ],
  "flashcards": [
    {
      "q": "What does Sklar's theorem need for the copula to be unique, and what breaks it in stock data?",
      "a": "Continuous margins. Zero-return days, price limits and stale prices are atoms; then the copula is fixed only at the values the distribution functions take."
    },
    {
      "q": "$X=e^Z$, $Y=e^{2Z}$. Correlation?",
      "a": "$(e^2-1)/\\sqrt{(e-1)(e^4-1)}=0.67$, although $Y=X^2$ exactly."
    },
    {
      "q": "Same normal margins, same correlation $0.5$, coin between $\\rho=0.4$ and $0.9$. What changes?",
      "a": "The 99% VaR of a pair by 0.5%, the 99.9% VaR of 50 names by 12%, the chance that both are in their worst 0.1% by a factor of 2."
    },
    {
      "q": "Is “all correlations one” the worst case for VaR?",
      "a": "No. Comonotone losses give the sum of the VaRs, and other joint laws can give more. For ES it is the worst case."
    },
    {
      "q": "Why does $\\lambda=2\\lim\\Pr(X_2\\gt x\\mid X_1=x)$ contain a 2?",
      "a": "“Both above $x$” splits into two equally likely cases, by which loss is the smaller. Conditioning on $X_1=t$ covers one of them."
    },
    {
      "q": "Tail dependence of a normal pair with $\\rho=0.9$?",
      "a": "Zero in the limit. At the 1% level the probability is still $0.54$."
    },
    {
      "q": "Why does a t copula with $\\rho=0$ have tail dependence?",
      "a": "Both losses share one random volatility. A large first loss signals a large volatility today, so the conditional standard deviation of the second grows in proportion."
    },
    {
      "q": "One-factor model, factor and noise with the same power tail, loadings different. $\\lambda$?",
      "a": "The smaller of the two shares $s_i=b_i^\\alpha c_F/(b_i^\\alpha c_F+c_i)$. The weaker link decides."
    },
    {
      "q": "Noise with a lighter tail than the factor: $\\lambda$, and what do you see at 1%?",
      "a": "$\\lambda=1$. For $R^2=0.5$, a $t_3$ factor and normal noise, the 1% level shows only $0.43$."
    },
    {
      "q": "Normal pair, $\\rho=0.5$. Correlation on the largest 5% of moves, and on the worst 5% of days?",
      "a": "$0.81$ and $0.21$, with an unchanged slope."
    },
    {
      "q": "How do you strip the selection effect from a subsample correlation?",
      "a": "Divide the odds $\\rho_A^2/(1-\\rho_A^2)$ by the variance ratio of the selected variable. Or compare regression slopes and residual variances."
    },
    {
      "q": "Does a correlation of $0.7$ on the worst days prove that links get stronger in falls?",
      "a": "No. It rejects a normal pair. A heavy-tailed factor with constant beta and constant noise gives rising correlation in falls."
    },
    {
      "q": "After dividing US industry returns by yesterday's volatility forecast, what is left of the joint extremes?",
      "a": "Joint gains match a Gaussian copula ($0.14$ against $0.15$ at 1%). Joint losses do not ($0.27$)."
    },
    {
      "q": "Prove in one line that ES contributions never exceed stand-alone ES.",
      "a": "$\\mathrm{ES}_a(w_iX_i)\\ge\\mathbb E[w_iX_i\\mid A]$ for every event $A$ with probability $1-a$; take $A=\\{L\\ge\\mathrm{VaR}_a(L)\\}$."
    },
    {
      "q": "When are ES shares equal to variance shares?",
      "a": "For elliptical losses with mean zero, at every level. In an equal-weight book of 49 US industries the two have correlation $0.97$."
    },
    {
      "q": "Minimum ES against minimum variance on 500 normal days, ten equal assets: excess risk?",
      "a": "About 6.4% against 1.0%. The in-sample ES of the minimum-ES weights is about 13% too low."
    },
    {
      "q": "What is the most plausible way for a book to lose $\\ell$?",
      "a": "$\\ell\\,\\Sigma w/(w^T\\Sigma w)$, at a distance of $\\ell$ divided by the book's volatility. Each position's share of the loss is its variance share."
    }
  ],
  "projects": [
    {
      "id": "tail-dep-p1",
      "title": "Does the factor model predict who falls together?",
      "level": "core",
      "hours": "6–9",
      "goal": "Predict the joint tail of every pair of industries from single-name facts only: factor loading, tail index and tail level of the residual. Then compare with the joint tail that is observed. The pairs that are badly under-predicted point to a factor that is missing. An AI assistant can write the code. You write the predictions and the explanations.",
      "data": "Kenneth French library, daily: 49 industry portfolios (value-weighted) and the daily factors. Complete rows from January 1970, losses in percent, market loss from Mkt−RF+RF. Our check used files downloaded on 31 December 2026 (14,329 days).",
      "steps": [
        "Write down first: the median share of worst-1% days that two industries have in common, and the pair for which you expect the largest failure of a one-factor model.",
        "Regress each industry on the market over the full sample. Keep the loading b and the residual.",
        "Estimate each tail share as s = (b q_F)^α / ((b q_F)^α + q_E^α), where q_F and q_E are the 99% quantiles of the market loss and of the residual loss and α = 3. Explain why this estimates the s of the theorem when factor and residual have the same tail index.",
        "Predict min(s₁, s₂) for all 1,176 pairs and s for each industry with the market. Compare with the observed shares at 1% and at 0.5%.",
        "List the ten largest under-predictions. Name the missing factor in each case.",
        "Repeat with returns divided by a volatility forecast made the day before (weight 0.94, first 250 days dropped).",
        "Explain the average bias. Use the slow convergence shown in the lesson."
      ],
      "deliverables": [
        "Scatter plot of predicted against observed values for pairs, and one for industries with the market.",
        "Table of the ten largest under-predictions with a named cause.",
        "One page: what the model gets right, what it misses, what you would add."
      ],
      "acceptance": [
        "Raw losses at 1%: observed median over pairs about 0.33, predicted about 0.44 with α = 3 (0.43 with α = 4). Correlation of predicted and observed across pairs about 0.75.",
        "With the market: observed median about 0.48, predicted about 0.60, correlation about 0.85.",
        "The largest under-predictions include Mines–Coal (about 0.43 against 0.16), Steel–Coal and Chems–Coal (about 0.39 and 0.38 against 0.16).",
        "Volatility-standardised losses: observed about 0.27, predicted about 0.43 for pairs.",
        "The write-up says that the prediction is a limit, that observed values are at 1%, and that the ranking is the useful part."
      ],
      "extensions": [
        "Add a second factor for commodities (for example the average residual of Coal, Mines, Steel and Oil) and use the two-factor formula from the problem set of this module.",
        "Bootstrap the difference between observed and predicted values for the ten worst pairs. How many survive?"
      ]
    },
    {
      "id": "tail-dep-p2",
      "title": "Replicate the asymmetric correlations of Ang and Chen",
      "level": "replication",
      "hours": "8–12",
      "paper": {
        "label": "Ang & Chen (2002) — Asymmetric Correlations of Equity Portfolios",
        "url": "https://business.columbia.edu/sites/default/files-efs/pubfiles/1516/corr.pdf"
      },
      "goal": "The paper measures how far correlations on joint falls and joint rises are from those of a normal pair, for US portfolios against the market, from July 1963 to December 1998. Replicate the statistic for industry portfolios on public data. Then test the conclusion with the tool the lesson adds: is it asymmetric dependence, or an asymmetric market?",
      "data": "Kenneth French daily factors and 49 industries. Build Wednesday-to-Wednesday weekly log excess returns. The paper has 1,852 weekly observations; our version has 1,854, and 47 of the 49 industries are complete. The paper's industry portfolios are defined differently, so agreement can only be approximate.",
      "steps": [
        "Read §2 to §4 of the paper: definition of exceedance correlation, the H statistic and its weights, Table 5.",
        "Compute the exceedance correlation of a normal pair as a function of ρ and θ. Check it by simulation for ρ = 0.5 and θ = 1 (0.179).",
        "Compute the exceedance correlations of each industry with the market at θ = 0, 0.5, 1 and 1.5 on both sides, and H, H⁻ and H⁺.",
        "Simulate the sampling distribution of H⁻ under a normal pair with the median correlation of your sample.",
        "Compare your utilities, food, transport and energy portfolios with the paper's utilities, food, transport and petroleum.",
        "Now decompose. For joint falls and joint rises report the variance of the market on the selected days and the regression slope. Say how much asymmetry is left once the variance ratio is taken into account.",
        "Repeat for 1999 to 2026, which the authors could not see."
      ],
      "deliverables": [
        "Table: paper against replication for four industries (H, H⁻, H⁺).",
        "Figure: average exceedance correlation against θ on both sides, with the normal curve.",
        "One page on what the asymmetry is and what it is not."
      ],
      "acceptance": [
        "Normal pair, ρ = 0.5, both beyond one standard deviation: 0.179.",
        "Utilities: H, H⁻, H⁺ about 0.15, 0.21, 0.06 (paper 0.145, 0.202, 0.026). Energy about 0.18, 0.24, 0.08 (paper, petroleum: 0.180, 0.237, 0.094). Transport about 0.12, 0.17, 0.02 (paper 0.132, 0.185, 0.020).",
        "Average over 47 industries: H⁻ about 0.195 and H⁺ about 0.058; H⁻ exceeds H⁺ in every industry. The paper's averages over its 43 portfolios are 0.116 and 0.030.",
        "Mean exceedance correlation on the downside about 0.71, 0.70, 0.70, 0.74 at the four levels; on the upside 0.57, 0.55, 0.54, 0.51; normal pairs 0.56, 0.50, 0.45, 0.39.",
        "Under a normal pair (ρ = 0.785, 1,854 weeks) the simulated H⁻ has mean about 0.04 and 95% quantile about 0.08.",
        "At θ = 1.5 about 66 weeks are left on the downside and 45 on the upside on average. The write-up states these counts next to every estimate."
      ],
      "extensions": [
        "Compute H for a simulated one-factor model with a skewed, heavy-tailed market and constant betas. How much of the observed asymmetry does it reproduce?",
        "Use daily data in place of weekly. What changes, and why?"
      ]
    },
    {
      "id": "tail-dep-p3",
      "title": "Minimise the tail, or the variance?",
      "level": "stretch",
      "hours": "8–12",
      "goal": "Run minimum ES and minimum variance side by side, first where the truth is known and then on real industries out of sample. Decide under which conditions an explicit tail objective pays for its estimation noise.",
      "data": "Simulation (ten assets, all correlations 0.3, normal and t₄, seed stated), and the 49 daily industry portfolios of the Kenneth French library, complete rows from January 1970.",
      "steps": [
        "Write the minimum-ES problem as a linear programme (see the lesson on reformulations in the convex optimisation subject) and test it on a case with a known answer.",
        "Simulation: for 500 and 2,500 days, compute the true excess risk of both portfolios and the ratio of in-sample to true ES. Use at least 200 samples for 500 days.",
        "Real data: long-only weights, 500-day window, refitted every 250 days, held with daily rebalancing in between. Record out-of-sample ES at 97.5% and 99%, volatility and turnover.",
        "Give a block-bootstrap interval for the difference in out-of-sample ES (paired: resample the same days for both).",
        "Add an asset with a strongly asymmetric payoff to the simulation, for example one that earns 0.03 a day and loses heavily when the common factor falls below a threshold. Find the sample size at which minimum ES starts to win.",
        "Write half a page of advice for an optimiser in production."
      ],
      "deliverables": [
        "Table for the simulation, with standard errors.",
        "Table and cumulative tail comparison for the industries.",
        "The half page, with the condition under which you would use minimum ES."
      ],
      "acceptance": [
        "Simulation, 500 days: excess risk about 6.4% (minimum ES) against 1.0% (minimum variance) for normal returns, about 13% against 3% for t₄. In-sample ES over true ES of the minimum-ES weights about 0.87 and 0.76.",
        "2,500 days: about 1.2% against 0.2% (normal), 2.9% against 0.8% (t₄).",
        "Industries, 56 refits, 13,829 days out of sample: ES at 97.5% about 2.38% (minimum ES), 2.31% (minimum variance), 3.18% (equal weights). Volatility 0.79%, 0.77%, 1.05%.",
        "Difference in ES about 0.075 points with a 95% interval of about 0.02 to 0.14. Average turnover per refit (half the sum of absolute weight changes) about 0.44 against 0.32.",
        "The write-up does not claim that minimum ES is always worse: it names the asymmetry and the sample size at which the ranking changes in the student's own simulation."
      ],
      "extensions": [
        "Replace historical scenarios by filtered ones: returns divided by yesterday's volatility, rescaled to today's.",
        "Add a penalty on the distance to the minimum-variance weights and choose it by out-of-sample ES."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The definitions are old. Current work goes in three directions: structure for tail dependence in many dimensions, where the number of parameters outgrows the number of extreme days; scenarios that are severe and plausible at once; and what a contribution to tail risk should mean. Across all three the limiting resource is the small number of joint extremes.",
    "threads": [
      {
        "title": "Heavy factors in high dimension",
        "why": "The factor theorem of this module for many names. Boulin and Bücher describe the whole tail dependence of a vector by a loading matrix, with an unknown number of heavy-tailed factors, and give finite-sample guarantees that allow more names than observations. A key assumption is that every factor has some variables that load on it alone.",
        "refs": [
          {
            "label": "Boulin & Bücher (v2, January 2026) — Structured linear factor models for tail dependence",
            "url": "https://arxiv.org/abs/2507.16340"
          }
        ]
      },
      {
        "title": "Dependence that differs between crashes and rallies",
        "why": "Mallela and Leonelli fit graphical models of extremes to thirteen cryptocurrencies, separately for joint crashes and joint rallies. They report a nearly complete graph for crashes and a thinner one for rallies. Deep and Deep study local correlation in the tails and conclude that the shortage of data, not the choice of bandwidth, is the binding constraint.",
        "refs": [
          {
            "label": "Mallela & Leonelli (June 2026) — Crashing Together, Rallying Apart",
            "url": "https://arxiv.org/abs/2606.16840"
          },
          {
            "label": "Deep & Deep (July 2026) — Local Gaussian Correlation in the Tails",
            "url": "https://arxiv.org/abs/2607.03888"
          }
        ]
      },
      {
        "title": "Stress scenarios that are severe and plausible",
        "why": "Deo uses large deviations: given a large loss, the risk factors concentrate near the most likely configurations, which can be extrapolated beyond the sample. Sparviero and Viola complete a shock to one asset class by maximising a conditional density. Under normality this is the conditional mean of the third lesson, and they relax normality in two steps.",
        "refs": [
          {
            "label": "Deo (June 2026) — Generating Plausible Stress Scenarios via Large Deviations",
            "url": "https://arxiv.org/abs/2606.31122"
          },
          {
            "label": "Sparviero & Viola (posted June 2026, dated March 2025) — Reverse Stress Testing for Multivariate Scenarios",
            "url": "https://arxiv.org/abs/2606.09274"
          }
        ]
      },
      {
        "title": "Two meanings of a share of the tail",
        "why": "A position's share of ES weights bad days by their severity. Its average share of the loss over bad days weights them equally. Mohammed and Furman establish when the two agree and how they are ordered otherwise.",
        "refs": [
          {
            "label": "Mohammed & Furman (September 2026) — A tale of two allocations",
            "url": "https://arxiv.org/abs/2609.36177"
          }
        ]
      },
      {
        "title": "When VaR adds up in the far tail",
        "why": "Chen, Cheung, Ling, Tang and Yam give conditions, for Archimedean dependence, under which the VaR of a sum is asymptotically below, equal to or above the sum of the VaRs. The tail index decides: above 1, at 1, below 1.",
        "refs": [
          {
            "label": "Chen, Cheung, Ling, Tang & Yam (v2, December 2026) — Asymptotic Diversification of Value-at-Risk with Heterogeneous Tails",
            "url": "https://arxiv.org/abs/2611.41694"
          }
        ]
      }
    ],
    "openQuestions": [
      "After predictable volatility is removed, US industries keep joint losses but not joint gains. How much of this is a skewed market shock and how much is a change in residual risk on bad days?",
      "How many heavy-tailed factors do a few thousand days of stock returns support, once the clustering of extremes is counted?",
      "Is there a stable rule for the covariance matrix that should complete a stress scenario, given that crises are few and different from each other?"
    ],
    "brainstorm": [
      "Compute the tail share of each style factor for a hedged book and compare it with its variance share. In which styles do the two differ by more than the bootstrap error?",
      "Use the count of names beyond their own 99% level as a daily state variable. Does a high count today change the chance of another one within a week, after a volatility forecast is accounted for?",
      "Build a reverse stress test that uses two covariance matrices, calm and stressed, and reports the scenario that is most plausible under the worse of the two."
    ]
  }
});
