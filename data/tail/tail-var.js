LAB.module("tail", {
  "id": "tail-var",
  "order": 2,
  "title": "VaR and expected shortfall",
  "summary": "Two numbers for the size of a bad day: what they mean, how to forecast them, and how to tell whether a forecast is any good. One formula, ES as a minimum over a threshold, carries the module: it gives subadditivity in two lines, the linear programme for CVaR, and the score that ranks VaR and ES forecasts together.",
  "sources": [
    {
      "label": "Rockafellar & Uryasev (2000) — Optimization of Conditional Value-at-Risk",
      "url": "https://sites.math.washington.edu/~rtr/papers/rtr179-CVaR1.pdf"
    },
    {
      "label": "Acerbi & Tasche (2002) — On the coherence of Expected Shortfall",
      "url": "https://arxiv.org/abs/cond-mat/0104295"
    },
    {
      "label": "McNeil & Frey (1999 version) — Estimation of Tail-Related Risk Measures for Heteroscedastic Financial Time Series",
      "url": "https://www.wu.ac.at/fileadmin/wu/d/i/statmath/Publications/Publications_Frey/Journal_Papers/evt-garch.pdf"
    },
    {
      "label": "Kupiec (1995) — Techniques for Verifying the Accuracy of Risk Measurement Models",
      "url": "https://fraser.stlouisfed.org/docs/publications/bog_feds/feds_1995-024.pdf"
    },
    {
      "label": "Gneiting (2011) — Making and Evaluating Point Forecasts",
      "url": "https://arxiv.org/abs/0912.0902"
    },
    {
      "label": "Fissler & Ziegel (2016) — Higher order elicitability and Osband's principle",
      "url": "https://arxiv.org/abs/1503.08123"
    },
    {
      "label": "QRM tutorial slides, chapters 2 and 9",
      "url": "https://github.com/qrmtutorial/qrm/tree/master/slides"
    },
    {
      "label": "McNeil, Frey & Embrechts — Quantitative Risk Management, chapters on basic concepts and market risk (paid book, optional)",
      "url": ""
    }
  ],
  "lessons": [
    {
      "id": "tail-var-1",
      "title": "Two risk measures and how well they can be known",
      "minutes": 80,
      "links": [
        {
          "label": "Rockafellar & Uryasev, §2, Theorem 1",
          "url": "https://sites.math.washington.edu/~rtr/papers/rtr179-CVaR1.pdf"
        },
        {
          "label": "Acerbi & Tasche, §2–4",
          "url": "https://arxiv.org/abs/cond-mat/0104295"
        },
        {
          "label": "QRM slides, chapter 2 (qrm_02), §2.3",
          "url": "https://github.com/qrmtutorial/qrm/tree/master/slides"
        },
        {
          "label": "On this site: CVaR as a small linear programme",
          "url": "#/m/cvx-duality/learn/5"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The one-sided derivatives of $\\varphi(z)=z+\\mathbb E(L-z)^+/(1-a)$. They handle atoms without any extra work.</li><li>The two-line proof of subadditivity. Independence is never used, and neither is a density.</li><li>Where the elliptical theorem uses that <em>one</em> volatility multiplies all assets.</li><li>The density in the denominator of the standard error of a quantile.</li></ul><h3>Predict before you read</h3><ol><li>Two independent trades each lose money with probability $3\\%$. Can the $95\\%$ VaR of the pair be positive when each VaR is negative?</li><li>By how much does the $97.5\\%$ ES exceed the $99\\%$ VaR for a normal loss? For a Student law with three degrees of freedom?</li><li>How many of your last $500$ days determine the $99\\%$ VaR? Guess the width of an honest interval.</li></ol><h3>Leave with</h3><p>$\\mathrm{ES}_a=\\min_z\\{z+\\mathbb E(L-z)^+/(1-a)\\}$. Insert the sum of two VaRs and you have subadditivity; insert the sample and you have an estimator.</p><h3>Equity-QR angle</h3><p>On a long-only stock book, close to elliptical, a VaR or ES limit is a volatility limit in other units. The difference appears with options, merger spreads and crowded shorts. The precision problem is always there.</p>"
    },
    {
      "id": "tail-var-2",
      "title": "Forecasting them, one day and many",
      "minutes": 95,
      "links": [
        {
          "label": "McNeil & Frey, §2–5",
          "url": "https://www.wu.ac.at/fileadmin/wu/d/i/statmath/Publications/Publications_Frey/Journal_Papers/evt-garch.pdf"
        },
        {
          "label": "Pritsker (2001), §4.1: filtered historical simulation",
          "url": "https://www.federalreserve.gov/pubs/feds/2001/200127/200127pap.pdf"
        },
        {
          "label": "Danielsson & Zigrand, §1, footnote 2",
          "url": "https://www.riskresearch.org/files/DanielssonZigrand2006.pdf"
        },
        {
          "label": "On this site: GARCH by quasi-likelihood",
          "url": "stochastic-notes/ch03.html#sec-vol-qmle"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>$\\mathrm{VaR}_t=\\mu_t+\\sigma_tz_a$: two separate estimation problems with different data needs.</li><li>All four GARCH forecasts share the same volatility. What differs is one quantile per year.</li><li>Exception rates split by volatility regime, not only the total.</li><li>In the scaling theorem: where independence enters, and how far out the limit is.</li></ul><h3>Predict before you read</h3><ol><li>Which method has the higher average VaR, historical simulation or filtered historical simulation? Which has more exceptions?</li><li>Does a Student law instead of a normal one repair the exception count completely?</li><li>For independent $t_3$ days, is $\\sqrt{10}$ times the one-day $99\\%$ VaR too high or too low, and by how much? And for the actual market?</li></ol><h3>Leave with</h3><p>Divide by today's volatility, take the loss-side quantile of what is left, multiply back. For ten days, simulate the recursion.</p><h3>Equity-QR angle</h3><p>The old rule $\\sqrt h$ failed on the US index before 2000 mainly because daily returns were positively autocorrelated. Check the autocorrelation of your own return series before you argue about tail indices.</p>"
    },
    {
      "id": "tail-var-3",
      "title": "Testing them",
      "minutes": 90,
      "links": [
        {
          "label": "Kupiec (1995), eq. 5–6 and power",
          "url": "https://fraser.stlouisfed.org/docs/publications/bog_feds/feds_1995-024.pdf"
        },
        {
          "label": "Lopez (1998): binomial and interval forecast methods",
          "url": "https://www.newyorkfed.org/medialibrary/media/research/epr/98v04n3/9810lope.pdf"
        },
        {
          "label": "Basel Committee (1996), Tables 1 and 2",
          "url": "https://www.bis.org/publ/bcbs22.htm"
        },
        {
          "label": "Gneiting, §2.3 and §3.4",
          "url": "https://arxiv.org/abs/0912.0902"
        },
        {
          "label": "Fissler & Ziegel, Corollary 5.5",
          "url": "https://arxiv.org/abs/1503.08123"
        },
        {
          "label": "On this site: pinball loss",
          "url": "#/m/hds-conf/learn/2"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>A correct conditional VaR makes the exceptions independent coin tosses, whatever the volatility does. Every VaR test rests on this.</li><li>The two-term expansion behind $\\chi_1^2$, and the number that has to be large: $np$, not $n$.</li><li>Testing (is this forecast acceptable?) and scoring (which forecast is better?) are different questions.</li><li>The proof that VaR and ES can be scored together: first minimise in $v$, then in $e$.</li></ul><h3>Predict before you read</h3><ol><li>A $99\\%$ VaR has no exception in $250$ days. Does the likelihood ratio test reject?</li><li>The true exception rate is $2\\%$ instead of $1\\%$. How often is a year still in the green zone? How many years do you need to find out?</li><li>Two laws have the same ES. Can a coin toss between them have a different one? In which direction?</li></ol><h3>Leave with</h3><p>At $99\\%$ a year of data cannot separate a good model from one that is exceeded twice as often as promised. ES can be tested, and it can be scored together with VaR.</p><h3>Equity-QR angle</h3><p>Count exceptions, look at their order, and compare their size with the ES. Use a score with a $t$-value to choose between two risk models that both pass.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "VaR and ES",
      "formula": "\\mathrm{VaR}_a=\\inf\\{x:F(x)\\ge a\\},\\qquad\\mathrm{ES}_a=\\frac1{1-a}\\int_a^1q_u\\,du",
      "note": "L is a loss. ES needs a finite mean."
    },
    {
      "term": "ES as a minimum",
      "formula": "\\mathrm{ES}_a(L)=\\min_z\\Big\\{z+\\frac{\\mathbb E(L-z)^+}{1-a}\\Big\\}",
      "note": "Attained exactly at the a-quantiles. Atoms allowed."
    },
    {
      "term": "Conditional mean",
      "formula": "\\mathbb E[L\\mid L\\ge q]=q+\\frac{1-a}{\\Pr(L\\ge q)}(\\mathrm{ES}_a-q)\\le\\mathrm{ES}_a,\\quad q=\\mathrm{VaR}_a",
      "note": "Equality iff P(L ≥ q) = 1−a or ES = q."
    },
    {
      "term": "ES, dual form",
      "formula": "\\mathrm{ES}_a(L)=\\max\\{\\mathbb E[QL]:0\\le Q\\le\\tfrac1{1-a},\\ \\mathbb EQ=1\\}",
      "note": "Worst reweighting of scenarios by a factor of at most 1/(1−a)."
    },
    {
      "term": "Elliptical losses",
      "formula": "\\mathrm{VaR}_a(w^T\\mathbf L)=w^Tm+k_a\\sqrt{w^T\\Sigma w},\\qquad\\mathrm{ES}_a(w^T\\mathbf L)=w^Tm+k_a'\\sqrt{w^T\\Sigma w}",
      "note": "Normal: k = 2.326 (99%), k′ = φ(q)/(1−a) = 2.338 (97.5%)."
    },
    {
      "term": "Student ES",
      "formula": "\\mathrm{ES}_a(t_\\nu)=\\frac{\\nu+q^2}{\\nu-1}\\cdot\\frac{f_\\nu(q)}{1-a}",
      "note": "q is the a-quantile. Multiply by √((ν−2)/ν) for variance one."
    },
    {
      "term": "Standard error of a VaR",
      "formula": "\\mathrm{se}(\\hat q)\\approx\\frac{\\sqrt{a(1-a)/n}}{f(q)}",
      "note": "i.i.d. days. 500 days, 99%: 7% (normal), 14% (t₄)."
    },
    {
      "term": "Standard error of an ES",
      "formula": "\\mathrm{se}(\\widehat{\\mathrm{ES}}_a)\\approx\\frac{\\sqrt{\\operatorname{Var}((L-q)^+)/n}}{1-a}",
      "note": "Needs a second moment of the loss tail."
    },
    {
      "term": "Interval by counting",
      "formula": "\\Pr(L_{(k)}\\le q\\lt L_{(j)})=\\Pr(j\\le N\\le k-1),\\quad N\\sim\\mathrm{Bin}(n,1-a)",
      "note": "L₍₁₎ is the largest loss. n = 500, 99%: from the 10th largest to the largest, 96%."
    },
    {
      "term": "Conditional forecast",
      "formula": "L_t=\\mu_t+\\sigma_tZ_t\\ \\Rightarrow\\ \\mathrm{VaR}_t=\\mu_t+\\sigma_tz_a,\\quad\\mathrm{ES}_t=\\mu_t+\\sigma_t\\mathrm{ES}_a(Z)",
      "note": "FHS: empirical quantile of residuals. McNeil-Frey: Pareto tail of residuals."
    },
    {
      "term": "Pareto-tail quantile",
      "formula": "\\hat z_a=u+\\frac{\\beta}{\\xi}\\Big(\\Big(\\frac{1-a}{k/n}\\Big)^{-\\xi}-1\\Big),\\qquad\\mathrm{ES}=\\hat z_a+\\frac{\\beta+\\xi(\\hat z_a-u)}{1-\\xi}",
      "note": "u is the (k+1)-th largest of n values, ξ < 1."
    },
    {
      "term": "Scaling of far quantiles",
      "formula": "\\frac{\\mathrm{VaR}_a(X_1+\\dots+X_h)}{\\mathrm{VaR}_a(X_1)}\\to h^{1/\\alpha}\\quad(a\\to1)",
      "note": "Independent, regularly varying tail. t₃, h = 10: limit 2.15, but 2.96 at 99%."
    },
    {
      "term": "Kupiec",
      "formula": "\\mathrm{LR}_{uc}=2\\Big[N\\log\\frac{\\hat\\pi}{p}+(n-N)\\log\\frac{1-\\hat\\pi}{1-p}\\Big]\\to\\chi_1^2",
      "note": "5% critical value 3.84. For small np use the binomial law."
    },
    {
      "term": "Conditional coverage",
      "formula": "\\mathrm{LR}_{cc}=\\mathrm{LR}_{uc}+\\mathrm{LR}_{ind}\\to\\chi_2^2",
      "note": "5% critical value 5.99. Sees only exceptions on consecutive days."
    },
    {
      "term": "Days needed",
      "formula": "n\\approx\\Big(\\frac{1.645\\sqrt{p(1-p)}+0.842\\sqrt{p_1(1-p_1)}}{p_1-p}\\Big)^2",
      "note": "One-sided 5%, power 80%. 1% against 2%: 790 (exact binomial 900–1,000)."
    },
    {
      "term": "Joint score",
      "formula": "S(v,e;L)=\\frac1e\\Big(v+\\frac{(L-v)^+}{p}\\Big)+\\log e-1",
      "note": "Uniquely minimised at (VaR, ES) if ES > 0 and the quantile is unique."
    },
    {
      "term": "Acerbi-Szekely",
      "formula": "Z_1=1-\\frac1N\\sum_t\\frac{L_tI_t}{\\mathrm{ES}_t},\\qquad Z_2=1-\\frac1{np}\\sum_t\\frac{L_tI_t}{\\mathrm{ES}_t}",
      "note": "Mean zero if correct, negative if risk is understated. Critical values by simulation."
    }
  ],
  "flashcards": [
    {
      "q": "Prove that ES is subadditive.",
      "a": "Put $z_1+z_2=\\mathrm{VaR}_a(L_1)+\\mathrm{VaR}_a(L_2)$ into $z+\\mathbb E(L_1+L_2-z)^+/(1-a)$ and use $(x+y)^+\\le x^++y^+$. The right side is $\\mathrm{ES}_a(L_1)+\\mathrm{ES}_a(L_2)$."
    },
    {
      "q": "When is $\\mathbb E[L\\mid L\\ge\\mathrm{VaR}_a]$ equal to $\\mathrm{ES}_a$?",
      "a": "When $\\Pr(L\\ge\\mathrm{VaR}_a)=1-a$, for instance if $F$ is continuous there, or when ES equals VaR. Otherwise it is smaller."
    },
    {
      "q": "Give two independent trades for which VaR is not subadditive.",
      "a": "Each earns $2$ with probability $97\\%$ and loses $60$ with $3\\%$. At $95\\%$ each VaR is $-2$. At least one crash has probability $5.9\\%$, so the pair has VaR $58$."
    },
    {
      "q": "Why does minimising CVaR give the minimum-variance portfolio for elliptical returns?",
      "a": "At a fixed mean, $\\mathrm{ES}_a(w^T\\mathbf L)=w^Tm+k_a'\\sqrt{w^T\\Sigma w}$ with $k_a'\\gt0$ the same for all $w$. The orders by ES and by variance agree."
    },
    {
      "q": "Normal loss: ES at 97.5% and VaR at 99%, in standard deviations?",
      "a": "$2.338$ and $2.326$. For $t_3$ with variance one: $2.910$ and $2.622$."
    },
    {
      "q": "Which quantity makes a far quantile hard to estimate, and where is it in the formula?",
      "a": "The small density $f(q)$ in the denominator of $\\sqrt{a(1-a)/n}/f(q)$. A small error in probability is a large error in loss."
    },
    {
      "q": "Two years of days, 99%: a distribution-free interval for the VaR?",
      "a": "From the tenth-largest loss to the largest: confidence $\\Pr(1\\le\\mathrm{Bin}(500,0.01)\\le9)=96\\%$, if days are independent."
    },
    {
      "q": "What is filtered historical simulation?",
      "a": "Fit a volatility model, divide the losses by their $\\hat\\sigma_t$, take the empirical quantile of the residuals (or resample them), and scale with today's $\\hat\\sigma$."
    },
    {
      "q": "Why fit the Pareto tail to GARCH residuals and not to raw losses?",
      "a": "The fit assumes independent excesses. Raw exceedances cluster, residuals nearly do not. And tomorrow's shock is what a conditional forecast needs."
    },
    {
      "q": "How does historical simulation fail although its long-run exception rate is close to nominal?",
      "a": "By regime. On the US market, nominal $1\\%$: $0.5\\%$ in the calm quarter of days, $2.6\\%$ in the volatile quarter."
    },
    {
      "q": "State the scaling law for far quantiles and one reason not to use it at 99%.",
      "a": "$\\mathrm{VaR}(h)/\\mathrm{VaR}(1)\\to h^{1/\\alpha}$ for independent regularly varying losses. For $t_3$, $h=10$ the limit is $2.15$, but at $99\\%$ the exact ratio is $2.96$."
    },
    {
      "q": "What made the square-root rule fail on the US index before 2000?",
      "a": "Positive daily autocorrelation, about $0.13$. An AR(1) with this value has a ten-day factor of $3.59$ instead of $3.16$. Since 2000 the autocorrelation is negative and the factor about $2.95$."
    },
    {
      "q": "Why is Kupiec's statistic asymptotically $\\chi_1^2$?",
      "a": "$\\mathrm{LR}=2nK(\\hat\\pi)$ with $K(p)=K'(p)=0$ and $K''(p)=\\frac1{p(1-p)}$. The second-order term is the square of a standardised binomial."
    },
    {
      "q": "No exception in 250 days at 99%. What does the test say, and is it right?",
      "a": "$\\mathrm{LR}=5.03\\gt3.84$: reject. But the event has probability $8.1\\%$ under a correct model. With $np=2.5$ the $\\chi^2$ limit is not reliable; the real size is $9.5\\%$."
    },
    {
      "q": "Why can ES alone not be scored?",
      "a": "Elicitable functionals have convex level sets. Loss $4$ with probability $10\\%$ and loss $8$ with probability $2.5\\%$ both have $95\\%$ ES $4$; their equal mixture has $5$."
    },
    {
      "q": "Show that VaR and ES can be scored together.",
      "a": "$\\mathbb ES(v,e)=\\varphi(v)/e+\\log e-1$. For each $e$ the minimum in $v$ is at VaR with $\\varphi=\\mathrm{ES}$; then $\\mathrm{ES}/e+\\log e$ is smallest at $e=\\mathrm{ES}$."
    },
    {
      "q": "Is ES convex or concave as a function of the law?",
      "a": "Concave: it is a minimum over $z$ of functions that are linear in the law. A mixture of regimes has at least the average ES."
    }
  ],
  "projects": [
    {
      "id": "tail-var-p1",
      "title": "Replicate McNeil and Frey on a free index",
      "level": "replication",
      "hours": "8–12",
      "paper": {
        "label": "McNeil & Frey (1999 version) — Estimation of Tail-Related Risk Measures for Heteroscedastic Financial Time Series",
        "url": "https://www.wu.ac.at/fileadmin/wu/d/i/statmath/Publications/Publications_Frey/Journal_Papers/evt-garch.pdf"
      },
      "goal": "Rebuild the two central tables of the paper: exceptions of four one-day VaR forecasts, and of two ten-day forecasts, for a US stock index from 1960 to June 1993. The paper uses the S&P index. You use the CRSP-based market return of the Kenneth French library, which is free, so the numbers should be close and not equal. The interest is in what survives a change of index, and in what fails after 2000. An assistant may write the code; you explain every step and every difference.",
      "data": "Kenneth French Data Library, Fama/French 3 Factors [Daily] (free). Market = Mkt-RF + RF, log losses in percent, January 1960 to June 1993 (8,428 days). Do not commit the file.",
      "steps": [
        "Implement AR(1)-GARCH(1,1) by Gaussian quasi-likelihood on a moving window of 1,000 days. The paper refits every day; every five days is enough and takes under a minute.",
        "Form the four one-day quantiles at 95%, 99% and 99.5%: conditional EVT (Pareto tail on the 100 largest residuals), conditional normal, conditional Student, unconditional EVT on raw losses.",
        "Count exceptions and compute two-sided binomial p-values. Compare with Table 2 of the paper.",
        "Ten days: simulate 1,000 paths per day with residuals, replacing draws beyond the 100th order statistic on both sides by Pareto draws. Compare with √10 times the one-day conditional EVT quantile, as in Table 5.",
        "Explain why the exceptions of overlapping ten-day losses cannot be judged by a binomial test.",
        "Repeat both tables for 2000 to today. Which conclusion of the paper changes, and which statistic of the returns explains it?"
      ],
      "deliverables": [
        "The two tables next to the paper's S&P columns.",
        "One figure: VaR forecasts of the four methods from September to December 1987.",
        "One page: what replicated, what did not, and why."
      ],
      "acceptance": [
        "About 7,430 one-day forecasts, about 74 expected exceptions at 99%.",
        "At 99%: conditional EVT within 71 ± 8, conditional normal within 121 ± 10, conditional Student within 94 ± 8, unconditional EVT within 93 ± 8 (our run with refits every five days: 71, 121, 94, 93; the paper on its S&P series: 73, 104, 78, 86).",
        "The conditional normal forecast is rejected at 99% and 99.5% and not at 95%; conditional EVT is not rejected at any level.",
        "Ten days, 99%, about 74 expected: √10 rule more than 180 exceptions, simulation between 95 and 135 (our run: 218 and 116; the paper: 206 and 85).",
        "A second run without the AR(1) term loses the advantage of the simulation at ten days (our run: 246 exceptions instead of 116), and the write-up draws the conclusion about the √10 rule from it."
      ],
      "extensions": [
        "Add the asymmetric GJR recursion and see whether the ten-day simulation gets closer to 74.",
        "Bootstrap test of zero-mean exceedance residuals (Section 4.3 of the paper) for the normal and the Pareto version."
      ]
    },
    {
      "id": "tail-var-p2",
      "title": "Put the backtests on trial",
      "level": "core",
      "hours": "5–8",
      "goal": "Before you trust a p-value, measure the test. Compute the true size and the power of the Kupiec, Christoffersen and Acerbi-Szekely tests for the sample sizes that occur in practice, and write a table that tells a risk committee how many days a verdict needs. You should finish knowing which of these tests are too eager, which are too timid, and what they cannot see.",
      "data": "None. Everything is an exact binomial computation or a simulation with a stated seed.",
      "steps": [
        "Exact size and power of the two-sided Kupiec test at 99% for n = 250, 500, 1,000 and 2,500 against true rates of 1.5% and 2%, by summing binomial probabilities.",
        "Predict, then simulate, the size of the independence test at n = 250 and 1,000. Report how many samples contain any pair of consecutive exceptions.",
        "Simulate the null law of Z₂ at 97.5% for normal, t₆, t₄ and t₃ losses with n = 250. Compare the 5% quantiles with the proposed −0.7.",
        "Power of Z₂ (97.5%) against the exception count (99%): the model says normal with the right variance, the truth is t₄ with the same variance. Use one-sided tests of size at most 5%, n = 250 and 1,000.",
        "Clustered alternative: a two-state volatility with a VaR that ignores the state. Which test finds it first?",
        "Write the one-page table for the committee."
      ],
      "deliverables": [
        "Script with fixed seeds.",
        "Size and power tables.",
        "The one-page summary with a recommendation on level, sample length and test."
      ],
      "acceptance": [
        "Kupiec at 99%: acceptance regions 1–6, 2–9, 5–16 and 16–35 for n = 250, 500, 1,000 and 2,500; sizes 9.5%, 7.1%, 5.5% and 4.4%; power against 2%: 24%, 54%, 78% and 99% (tolerance 0.5 points).",
        "Independence test: size 1.4% ± 0.3 at n = 250 and 1.8% ± 0.4 at n = 1,000; 98% and 91% of samples without a consecutive pair.",
        "5% quantile of Z₂ at n = 250: −0.70, −0.72, −0.76 and −0.81 for normal, t₆, t₄ and t₃ (tolerance 0.02 with 100,000 samples).",
        "Normal model, true t₄, n = 250: power 16–17% for Z₂ and 18% for the count; n = 1,000: 30% and 44% (tolerance 2 points). The write-up explains why the ES test does not win here: the true exceedance rate of the model's 97.5% VaR is 2.5%, so only the size of the losses is wrong at that level."
      ],
      "extensions": [
        "Add the exceedance-residual test of McNeil and Frey and the joint score as a comparative test.",
        "Repeat the power table when 20 correlated books are pooled."
      ]
    },
    {
      "id": "tail-var-p3",
      "title": "A backtest you may look at every day",
      "level": "stretch",
      "hours": "6–9",
      "goal": "Classical backtests are valid at one sample size fixed in advance. A risk manager looks every morning. The e-backtest of Wang, Wang and Ziegel multiplies daily statistics whose mean is at most one under a correct forecast, and may be stopped at any time. Build it for ES at 97.5%, run it on the five forecasts of the lessons, and find the day on which each would have been stopped.",
      "data": "The forecasts of the lab on one-day VaR and ES (Kenneth French daily market return, 2000 to 2026), saved as a file by that code.",
      "steps": [
        "Daily statistic: e = (L − VaR)⁺ / (p (ES − VaR)). Show from the minimum formula that its conditional mean is one for a correct forecast and at most one if ES is overstated at the correct VaR.",
        "Wealth process: M is the product of 1 − λ + λe with a fixed λ. Show that it is a supermartingale under the null, so that it ever reaches 20 with probability at most 5%.",
        "Check this by simulating a correct normal model.",
        "Run it from January 2000 on the five forecasts with λ = 0.01. Record the first day with M ≥ 20.",
        "Repeat with λ = 0.02 and 0.05. Record both the first crossing of 20 and the final wealth, and explain what goes wrong. Derive the approximately optimal λ from the first two moments of e.",
        "Replace the fixed λ by a rule that uses past data only (the paper discusses several) and compare."
      ],
      "deliverables": [
        "Code and a figure of log M for the five forecasts.",
        "Table of stopping days for three values of λ.",
        "Half a page on what the sequential guarantee costs against a fixed-sample test."
      ],
      "acceptance": [
        "Simulated false alarm rate of the correct model over 5,000 days with λ = 0.02 is below 5% (our runs: 3.5%, and 3.9% with λ = 0.01).",
        "With λ = 0.01 from January 2000: GARCH-normal is stopped in April 2000, historical simulation in September 2008, GARCH-t in February 2020; FHS and GARCH-EVT are never stopped by October 2026.",
        "With λ = 0.05 the wealth of every forecast ends far below one, including the bad ones, although GARCH-normal, GARCH-t and historical simulation each cross 20 once between January and April 2000. The write-up explains both facts by the variance of e, and says which of the two numbers matters for a test that stops at the first crossing.",
        "The derivation λ ≈ (E e − 1)/E(e − 1)² is included, and gives about 0.003 for historical simulation on these data."
      ],
      "extensions": [
        "Start the process on 100 random dates and report the distribution of the detection time.",
        "Average the wealth over several λ and explain why the average keeps the guarantee."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The definitions and the classical tests are settled. Work now goes in three directions: tests that stay valid when one looks at the data continuously and that compare models directly; tests that allow for estimated, high-dimensional forecasting models; and forecasts of VaR and ES that use quantile dynamics or large cross-sections in place of a volatility model. All five papers below were opened in December 2026; the dates are those of the versions read.",
    "threads": [
      {
        "title": "Backtests that can be read every day",
        "why": "Wang, Wang and Ziegel build sequential, model-free tests of ES from e-values: a daily statistic with mean at most one under the null, multiplied up over time. They characterise the possible statistics for VaR and ES and study how much to bet. Jiao, Wang and Zhao extend the idea to comparative tests of an internal model against a standard model, with a three-zone rule. This answers the practical objection that a one-year test is run on a rolling basis without correction.",
        "refs": [
          {
            "label": "Wang, Wang & Ziegel (version of November 2026) — E-backtesting",
            "url": "https://arxiv.org/abs/2209.00991"
          },
          {
            "label": "Jiao, Wang & Zhao (version of November 2026) — Comparative e-backtesting",
            "url": "https://arxiv.org/abs/2511.05840"
          }
        ]
      },
      {
        "title": "Backtesting forecasts from large estimated models",
        "why": "Every classical test treats the forecast as given. Du, Escanciano and Pei show that when the forecast comes from a high-dimensional regression, regularisation bias can make a conventional ES backtest reject correct forecasts far too often. They construct orthogonalised moments that remove the first-order effect of estimation, in the manner of double machine learning, and apply them to downside growth forecasts for the G7.",
        "refs": [
          {
            "label": "Du, Escanciano & Pei (November 2026) — Backtesting High-Dimensional Expected Shortfall",
            "url": "https://arxiv.org/abs/2611.13882"
          }
        ]
      },
      {
        "title": "Forecasting the quantiles directly",
        "why": "Liu and Luger model the scale of returns as the distance between two conditional quantiles, estimated by restricted quantile regression, and obtain ES by averaging quantiles beyond the VaR. No GARCH likelihood and no variance are needed. In their simulations and on international stock indices the method often improves on GARCH and on joint VaR-ES quantile models.",
        "refs": [
          {
            "label": "Liu & Luger (March 2026) — Quantile-based modeling of scale dynamics in financial returns for VaR and ES forecasting",
            "url": "https://arxiv.org/abs/2603.02357"
          }
        ]
      },
      {
        "title": "Tail risk of the whole cross-section",
        "why": "Zhang, Zhu and Zhu train an autoencoder with millions of parameters on monthly US stock returns and 153 firm characteristics to forecast VaR and ES of each stock with a joint score as the loss. They report better out-of-sample loss than twelve competitors, and attribute the gain to more data rather than to a larger model. A single stock has few tail months; the question is what can be borrowed from the others.",
        "refs": [
          {
            "label": "Zhang, Zhu & Zhu (June 2026) — ReSGA: A Large Tail Risk Model for Learning Value-at-Risk and Expected Shortfall",
            "url": "https://arxiv.org/abs/2606.04576"
          }
        ]
      }
    ],
    "openQuestions": [
      "Two forecasts pass every test and have indistinguishable scores, as FHS and GARCH-EVT do in our lab. On what grounds should one choose, and how many years would a decision take?",
      "How should parameter uncertainty enter a reported VaR: as an interval next to it, or as a larger number?",
      "Exceptions of many books on the same day are dependent. What is the best way to pool them for a verdict on one risk system?",
      "Is there a horizon-consistent description of ten-day risk that keeps both autocorrelation and volatility dynamics and is simple enough for a limit system?"
    ],
    "brainstorm": [
      "Take the VaR number your desk reports. Write down its level, window, weighting and horizon rule, then the number of days that determine it. Which of these would you change first?",
      "Your optimiser penalises CVaR at 95% from 500 scenarios. How many scenarios are active? What would a penalty on variance change?",
      "Find the last ten exceptions of any risk model you can access. Did they come with rising volatility, or out of a calm market? What does that say about the volatility model and what about the shock law?",
      "A risk committee asks for a 99.9% one-year number. Write the three sentences you would answer."
    ]
  }
});
