LAB.module("hds", {
  "id": "hds-mult",
  "order": 7,
  "title": "Multiple testing",
  "summary": "Many hypotheses at once, with proofs. Is there anything at all in this family (global testing)? Which ones, and with what share of mistakes (closure, Holm, Benjamini–Hochberg)? What if the tests are dependent, the variables compete in one regression (knockoffs), or you look at the results every day (e-values)? The thread to follow: every procedure is one line of algebra plus one statement about how the nulls behave.",
  "sources": [
    {
      "label": "STATS 300C — unofficial student-written lecture notes, Spring 2025",
      "url": "https://web.stanford.edu/~lindrew/stats300C.pdf"
    },
    {
      "label": "Donoho & Jin (2004) — Higher criticism for detecting sparse heterogeneous mixtures",
      "url": "https://arxiv.org/abs/math/0410072"
    },
    {
      "label": "Benjamini & Hochberg (1995) — Controlling the False Discovery Rate",
      "url": "http://www.math.tau.ac.il/~ybenja/MyPapers/benjamini_hochberg1995.pdf"
    },
    {
      "label": "Benjamini & Yekutieli (2001) — The control of the false discovery rate in multiple testing under dependency",
      "url": "http://www.math.tau.ac.il/~ybenja/MyPapers/benjamini_yekutieli_ANNSTAT2001.pdf"
    },
    {
      "label": "Storey, Taylor & Siegmund (2004) — Strong control, conservative point estimation and simultaneous conservative consistency of false discovery rates",
      "url": "http://genomics.princeton.edu/storeylab/papers/623.pdf"
    },
    {
      "label": "Barber & Candès (2015) — Controlling the false discovery rate via knockoffs",
      "url": "https://arxiv.org/abs/1404.5609"
    },
    {
      "label": "Candès, Fan, Janson & Lv (2018) — Panning for gold: model-X knockoffs",
      "url": "https://arxiv.org/abs/1610.02351"
    },
    {
      "label": "Ramdas & Wang (2025) — Hypothesis testing with e-values",
      "url": "https://arxiv.org/abs/2410.23614"
    },
    {
      "label": "Wang & Ramdas (2022) — False discovery rate control with e-values",
      "url": "https://arxiv.org/abs/2009.02824"
    }
  ],
  "lessons": [
    {
      "id": "hds-mult-1",
      "title": "Global testing: is there anything here?",
      "minutes": 90,
      "links": [
        {
          "label": "Donoho & Jin (2004), §1 and §3",
          "url": "https://arxiv.org/abs/math/0410072"
        },
        {
          "label": "Unofficial STATS 300C student notes, lectures 1–3 (skeleton)",
          "url": "https://web.stanford.edu/~lindrew/stats300C.pdf"
        },
        {
          "label": "Arias-Castro, Candès & Plan (2011) — Global testing under sparse alternatives",
          "url": "https://arxiv.org/abs/1007.1434"
        },
        {
          "label": "On this site: the maximum of N variables",
          "url": "#/m/hds-conc/learn/2"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>Where independence is used. Bonferroni's size needs none, Fisher's needs it twice.</li><li>The truncation trick in the lower bound: the variance of the likelihood ratio explodes although the ratio itself converges to $1$.</li><li>Two currencies: the chi-square test counts energy $\\|\\mu\\|_2^2$ against $\\sqrt n$, Bonferroni counts height against $\\sqrt{2\\log n}$.</li><li>In higher criticism, the best place to look is $2\\mu_n$, not $\\mu_n$.</li></ul><h3>Predict before you read</h3><ol><li>A hundred tests with pairwise correlation $0.05$: what is the true size of Fisher's test at nominal 5%?</li><li>Ten p-values are all $0.1$. What do Bonferroni and Fisher say?</li><li>One signal of size $0.9\\sqrt{2\\log n}$ is hidden at an unknown place, and $n$ is huge. How well can the best possible test do?</li></ol><h3>Leave with</h3><p>Peaks are found by the maximum, crowds by the sum. Below $\\sqrt{2\\log n}$ a lone signal is invisible to every test.</p><h3>Equity-QR angle</h3><p>Use a global test to decide whether a family of signals deserves more research budget. Simulate its null with whole dates kept together, because the cross-section is correlated.</p>"
    },
    {
      "id": "hds-mult-2",
      "title": "FWER and FDR: closure, Holm and Benjamini–Hochberg",
      "minutes": 110,
      "links": [
        {
          "label": "Benjamini & Hochberg (1995)",
          "url": "http://www.math.tau.ac.il/~ybenja/MyPapers/benjamini_hochberg1995.pdf"
        },
        {
          "label": "Benjamini & Yekutieli (2001), §1–2 and §5",
          "url": "http://www.math.tau.ac.il/~ybenja/MyPapers/benjamini_yekutieli_ANNSTAT2001.pdf"
        },
        {
          "label": "Storey, Taylor & Siegmund (2004), §1–2 and §4",
          "url": "http://genomics.princeton.edu/storeylab/papers/623.pdf"
        },
        {
          "label": "Dobriban (2026, preprint): BH can fail for two-sided Gaussian tests",
          "url": "https://arxiv.org/abs/2607.12208"
        },
        {
          "label": "On this site: FWER, FDR, Bonferroni and the t-statistic hurdles",
          "url": "#/m/fml-backtest-overfitting/learn/3"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The closure proof looks at a single intersection, the one you cannot identify.</li><li>The leave-one-out lemma: once $H_i$ is rejected, its p-value has no influence on $R$.</li><li>The line of the BH proof where independence enters. Then read the two-hypothesis example that breaks it.</li><li>The difference between the FDR (a mean) and the FDP (what you get).</li></ul><h3>Predict before you read</h3><ol><li>Can BH reject a p-value that lies above its own line $\\alpha k/n$?</li><li>All 1000 test statistics have correlation $0.6$ and BH runs at 10%. Does the FDR go up or down compared with independence? What about the chance that a fifth of the list is false?</li><li>You know that half of the nulls are false. How much could BH gain from knowing it?</li></ol><h3>Leave with</h3><p>Split, replace, factorise, cancel. You should be able to write the BH proof on one page without notes.</p><h3>Equity-QR angle</h3><p>FDR control on correlated signals does not protect the one list you will trade. Report the distribution of the FDP by simulation next to the level.</p>"
    },
    {
      "id": "hds-mult-3",
      "title": "Knockoffs and conditional randomisation (optional)",
      "minutes": 110,
      "links": [
        {
          "label": "Candès, Fan, Janson & Lv (2018), §2–4",
          "url": "https://arxiv.org/abs/1610.02351"
        },
        {
          "label": "Barber & Candès (2015), §1–3",
          "url": "https://arxiv.org/abs/1404.5609"
        },
        {
          "label": "Spector & Janson: minimising reconstructability",
          "url": "https://arxiv.org/abs/2011.14625"
        },
        {
          "label": "On this site: Hoeffding, union bound, martingales",
          "url": "#/m/rlt-sample/learn/0"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>What is assumed (the law of $X$) and what is not (anything about $Y$ given $X$).</li><li>In the swap lemma: the law of $Y$ given $X_{-j}$ involves neither $X_j$ nor its fake.</li><li>The clock in the FDR proof runs from small $|W_j|$ to large. What is known at each time, and what is not?</li><li>The binomial identity that turns the $+1$ into the constant $1$.</li></ul><h3>Predict before you read</h3><ol><li>Why is a row permutation of $\\mathbf X$ not a valid set of fakes?</li><li>Knockoff+ at $q=10\\%$ meets five overwhelming signals and nothing else. How many does it select?</li><li>Fakes should be as different from the originals as possible. Can that be taken too far?</li></ol><h3>Leave with</h3><p>Do not compute the null distribution. Build a control group that is exchangeable with the nulls and count.</p><h3>Equity-QR angle</h3><p>Correlated characteristics are where this is needed and also where its assumptions are weakest. The idea \"add fakes with the right correlation and see how many get picked\" survives as a diagnostic.</p>"
    },
    {
      "id": "hds-mult-4",
      "title": "E-values and optional continuation",
      "minutes": 100,
      "links": [
        {
          "label": "Ramdas & Wang, chapters 1–4 and 7–9",
          "url": "https://arxiv.org/abs/2410.23614"
        },
        {
          "label": "Wang & Ramdas (2022), e-BH",
          "url": "https://arxiv.org/abs/2009.02824"
        },
        {
          "label": "Xu, Fischer & Ramdas (2025), closed e-BH",
          "url": "https://arxiv.org/abs/2504.11759"
        },
        {
          "label": "On this site: the mixture method in linear bandits",
          "url": "#/m/rlt-bandit/learn/1"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>Every guarantee in the lesson is Markov's inequality. Find it in each proof.</li><li>The conditional expectation in \"fair given the past\". That is the only assumption, and it is a real one.</li><li>Why e-BH needs no assumption on dependence and BH does. Compare the two bounds on $\\mathbf 1[\\text{rejected}]/R$.</li><li>Growth rate, not power, as the yardstick: $\\mathrm{SR}^2/2$ per year.</li></ul><h3>Predict before you read</h3><ol><li>You test a worthless strategy at the 5% level every day for five years. How likely is at least one rejection?</li><li>How many years does a strategy with a true Sharpe ratio of $1$ need to win a 20-to-1 bet?</li><li>You bet on a Sharpe ratio of $1$ and the truth is $0.4$. What happens to your e-value?</li></ol><h3>Leave with</h3><p>An e-value is the wealth of someone who bets against the null with no edge under the null. Wealth can be read at any time, multiplied in sequence and averaged across.</p><h3>Equity-QR angle</h3><p>A live track record is a sequential test that everybody looks at daily. Write the bet down on the go-live date and let wealth be the scorecard.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Valid p-value",
      "formula": "\\Pr(p_i\\le t)\\le t\\ \\text{ under }H_i",
      "note": "Super-uniform. All FWER and FDR proofs here use this and not uniformity. Storey's estimate of the null share needs uniform nulls to be useful."
    },
    {
      "term": "Bonferroni global test",
      "formula": "\\Pr(p_{(1)}\\le\\alpha/n)\\le\\alpha,\\qquad\\text{independent: }1-(1-\\alpha/n)^n\\to1-e^{-\\alpha}",
      "note": "Any dependence. Under independence almost nothing is lost: 0.0488 at level 0.05."
    },
    {
      "term": "Fisher's combination",
      "formula": "-2\\sum_{i=1}^n\\log p_i\\sim\\chi^2_{2n}",
      "note": "Independent uniform p-values only. At n = 100 and correlation 0.1 the size is 26% instead of 5%."
    },
    {
      "term": "Needle in a haystack",
      "formula": "\\mu=\\sqrt{2r\\log n}:\\ r\\gt1\\text{ detectable},\\ r\\lt1\\text{ not}",
      "note": "One signal at an unknown place. Below the line the likelihood ratio tends to 1 and every test fails."
    },
    {
      "term": "Chi-square test",
      "formula": "\\text{power}\\to\\bar\\Phi(z_\\alpha-\\theta),\\quad\\theta=\\|\\mu\\|_2^2/\\sqrt{2n}",
      "note": "Sees total energy. Good for many weak signals."
    },
    {
      "term": "Sparse mixture boundaries",
      "formula": "\\rho_{\\max}=(1-\\sqrt{1-\\beta})^2,\\quad\\rho^*=\\beta-\\tfrac12\\ \\text{ for }\\tfrac12\\lt\\beta\\le\\tfrac34",
      "note": "n^{1−β} signals of size √(2r log n). Bonferroni is optimal only for β ≥ 3/4. Higher criticism attains ρ*."
    },
    {
      "term": "Higher criticism",
      "formula": "\\max_{i\\le\\alpha_0n}\\sqrt n\\,\\frac{i/n-p_{(i)}}{\\sqrt{p_{(i)}(1-p_{(i)})}}",
      "note": "Largest z-score of a rejection count. Its first term has a 1/t² tail: simulate critical values."
    },
    {
      "term": "Closure principle",
      "formula": "\\text{reject }H_i\\iff\\text{all }I\\ni i\\text{ are rejected at level }\\alpha",
      "note": "Strong FWER control. The proof uses only I = the set of true nulls."
    },
    {
      "term": "Holm",
      "formula": "p_{(k)}\\le\\alpha/(n-k+1),\\ \\text{stop at the first failure}",
      "note": "FWER at most α under any dependence. Equals closed Bonferroni."
    },
    {
      "term": "Benjamini–Hochberg",
      "formula": "R=\\max\\{k:p_{(k)}\\le\\alpha k/n\\},\\qquad\\mathrm{FDR}=\\tfrac{n_0}n\\alpha",
      "note": "Equality for uniform nulls, each independent of all other p-values, including the non-null ones. ≤ under PRDS."
    },
    {
      "term": "Leave one out",
      "formula": "\\{H_i\\text{ rej.},R=k\\}=\\{p_i\\le\\alpha k/n,\\ R^{(i)}=k\\}",
      "note": "R^{(i)}: rejections with p_i set to 0. The key to the BH proof."
    },
    {
      "term": "Benjamini–Yekutieli",
      "formula": "\\mathrm{FDR}(\\mathrm{BH}_\\alpha)\\le\\tfrac{n_0}n\\alpha\\sum_{k\\le n}\\tfrac1k",
      "note": "Any dependence. Sharp, but the worst case is a conspiracy. For Gaussian tests a 2026 preprint bounds the inflation by a factor of order log(1/α), free of n."
    },
    {
      "term": "Storey's null share",
      "formula": "\\hat\\pi_0(\\lambda)=\\frac{1+\\#\\{p_i\\gt\\lambda\\}}{(1-\\lambda)n}",
      "note": "Independence needed. With positive correlation the adaptive rule can double its FDR."
    },
    {
      "term": "Knockoff+ threshold",
      "formula": "T=\\min\\Big\\{t:\\frac{1+\\#\\{W_j\\le-t\\}}{\\#\\{W_j\\ge t\\}\\vee1}\\le q\\Big\\}",
      "note": "Null signs are fair coins. Selects nothing or at least 1/q variables."
    },
    {
      "term": "Gaussian knockoffs",
      "formula": "\\tilde X\\mid X\\sim N(X-D\\Sigma^{-1}X,\\ 2D-D\\Sigma^{-1}D),\\quad0\\preceq D\\preceq2\\Sigma",
      "note": "The law of X must be known. The largest D is not always the most powerful."
    },
    {
      "term": "E-variable and Ville",
      "formula": "E\\ge0,\\ \\mathbb E_0E\\le1;\\qquad\\Pr\\nolimits_0(\\exists t:M_t\\ge1/\\alpha)\\le\\alpha",
      "note": "M is a product of bets that are fair given the past. Valid at every stopping time."
    },
    {
      "term": "Growth of a bet on a Sharpe ratio",
      "formula": "\\mathbb E_\\theta\\log L_t=t(\\mu\\theta-\\mu^2/2)",
      "note": "SR²/2 per year with the right bet, zero when you bet twice the truth. About 2 log 20/SR² ≈ 6/SR² years to reach 20."
    },
    {
      "term": "e-BH",
      "formula": "R=\\max\\{k:E_{[k]}\\ge n/(\\alpha k)\\},\\qquad\\mathbf 1[H_i\\text{ rej.}]/(R\\vee1)\\le\\alpha E_i/n",
      "note": "FDR at most n₀α/n under any dependence. Weaker than BH for ordinary z-scores."
    }
  ],
  "flashcards": [
    {
      "q": "Why is the exact size of Bonferroni's global test so close to $\\alpha$ under independence?",
      "a": "It is $1-(1-\\alpha/n)^n$, which decreases only to $1-e^{-\\alpha}=0.0488$ at $\\alpha=0.05$. Overlaps between rare independent events are negligible."
    },
    {
      "q": "Fisher's test at $n=100$ and pairwise correlation $0.05$: roughly which size at nominal 5%?",
      "a": "About 21%. The variance of the sum gets $n^2\\rho$ from covariances."
    },
    {
      "q": "State the detection threshold for one signal among $n$, and what happens below it.",
      "a": "$\\sqrt{2\\log n}$. Below, the likelihood ratio tends to $1$ in probability, so type I plus type II error tends to $1$ for every test."
    },
    {
      "q": "Why must the likelihood ratio be truncated in that proof?",
      "a": "Its variance $(e^{\\mu^2}-1)/n$ can explode, driven by values $Y_i\\gt\\sqrt{2\\log n}$ that almost never occur. Cutting them changes $L$ with probability tending to zero."
    },
    {
      "q": "When does the chi-square test beat Bonferroni?",
      "a": "When there are many weak signals, more than about $\\sqrt n$. It needs $\\|\\mu\\|_2^2$ of order $\\sqrt n$, however it is spread."
    },
    {
      "q": "Prove the closure principle in two sentences.",
      "a": "A false rejection of any $H_i$, $i\\in\\mathcal H_0$, requires that the local test of $H_{\\mathcal H_0}$ rejects. That hypothesis is true, so this has probability at most $\\alpha$."
    },
    {
      "q": "Where does Holm's proof use the number of true nulls?",
      "a": "The first true null in the sorted list has at most $n-n_0$ hypotheses before it, so it is compared with a threshold of at most $\\alpha/n_0$. Then a union bound over $n_0$ nulls."
    },
    {
      "q": "The four words of the BH proof?",
      "a": "Split over nulls and $k$, replace $R$ by $R^{(i)}$, factorise by independence, cancel $k$ against $1/k$."
    },
    {
      "q": "Why is $\\sum_k\\Pr(R^{(i)}=k)=1$ with $k$ starting at $1$?",
      "a": "With $p_i$ set to $0$, BH always rejects at least $H_i$."
    },
    {
      "q": "Is mutual independence of the null p-values enough for BH?",
      "a": "No. They must also be independent of the non-null ones. With $n=2$ and one null, a hostile alternative gives $\\mathrm{FDR}=\\frac34\\alpha$ instead of $\\frac12\\alpha$."
    },
    {
      "q": "What does PRDS buy, and which Gaussian tests have it?",
      "a": "$\\mathrm{FDR}\\le\\frac{n_0}n\\alpha$ for plain BH. One-sided tests in which each null statistic has non-negative correlation with all others. Two-sided correlated tests are not covered."
    },
    {
      "q": "Does BH control the FDR for two-sided Gaussian tests with any correlation?",
      "a": "Not exactly, according to preprints of 2026. Dobriban gives a factor model with a proved FDR above $0.0104$ at $\\alpha=0.01$, an excess of 4%. Lei's constructions reach about $1.36\\alpha$ at $\\alpha=0.01$ and $1.26\\alpha$ at $0.05$, and the worst-case ratio grows at least like $\\sqrt{\\log(1/\\alpha)}$ as $\\alpha\\to0$. The excess is small and does not grow with $n$."
    },
    {
      "q": "What is the model-X assumption, and what does it replace?",
      "a": "The law of the covariates is known. Nothing is assumed about $Y$ given $X$, in contrast to the usual regression assumptions."
    },
    {
      "q": "Why does knockoff+ select nothing or at least $1/q$ variables?",
      "a": "The threshold needs $1+\\#\\text{negatives}\\le q\\,\\#\\text{positives}$, so at least $1/q$ positives."
    },
    {
      "q": "State the process in the knockoff proof and its starting mean.",
      "a": "$V^+(t)/(1+V^-(t))$, a supermartingale as $t$ increases. It starts at $\\mathbb E\\frac B{1+m-B}=1-2^{-m}$ for $B\\sim\\mathrm{Bin}(m,\\frac12)$."
    },
    {
      "q": "Why is $1/p$ not an e-value?",
      "a": "$\\mathbb E[1/U]=\\int_0^1du/u=\\infty$. Use a non-increasing $f$ with $\\int f\\le1$, for example $p^{-1/2}-1$."
    },
    {
      "q": "Give the proof of e-BH.",
      "a": "A rejected $H_i$ has $E_i\\ge n/(\\alpha R)$, so $\\mathbf 1[\\text{rej}]/(R\\vee1)\\le\\alpha E_i/n$. Sum over nulls and take expectations."
    },
    {
      "q": "When may e-values be multiplied, and when only averaged?",
      "a": "Multiply if each is fair given the past ones. Under unknown dependence only the average is safe: $\\mathbb E[E^2]\\gt1$ for a repeated non-constant e-value."
    }
  ],
  "projects": [
    {
      "id": "hds-mult-p1",
      "title": "Which global test for which signal? A power map",
      "level": "core",
      "hours": "5–8",
      "goal": "Build the five global tests of the first lesson and map their power over sparsity and signal strength. The aim is judgement: given a guess about how many signals are real and how strong they are, you should be able to say which test to run and how much correlation it survives. An assistant may write the code. You draw the predicted map first and explain each surprise.",
      "data": "None. Everything is simulated.",
      "steps": [
        "Write Bonferroni, Fisher, chi-square, HC and HC+ (terms with p at least 1/n, search range up to n/2) as functions of an array of z-scores. Check Bonferroni and chi-square against exact formulas.",
        "Simulate the global null at n = 10,000 and take 95% critical values from it. Compare the critical value of HC with √(2 log log n) and explain the gap by the first term.",
        "Draw by hand which test wins where in the plane (β, r). Then simulate β in {0.3, 0.55, 0.65, 0.8} and r from 0.05 to 0.6 and mark the theoretical boundaries.",
        "Break independence: equicorrelated and one-factor z-scores with average correlation 0.05, 0.1 and 0.3. Measure the size of all five tests with the critical values of step 2.",
        "Repair the size: recompute the critical values under the true correlation. Report the power that is left.",
        "Write one page for a colleague who has 200 correlated signals: which test, how to calibrate it, what a rejection would and would not say."
      ],
      "deliverables": [
        "Tested code for the five statistics.",
        "Power map with theoretical boundaries.",
        "Size table under correlation, before and after repair.",
        "The one-page note."
      ],
      "acceptance": [
        "Exact check at n = 10⁶, two-sided 5%: four signals of 5.45 give power 0.94 (Bonferroni) and 0.06 (chi-square); 2,400 signals of 1.1 give 0.06 and 0.66.",
        "Null 95% quantiles at n = 10⁴: HC close to 4.8, HC+ close to 3.25 (both within 0.1). The 99% quantile of HC is near 10 and unstable from run to run; the probability that HC exceeds 10 is about 1%.",
        "Power at β = 0.55, r = 0.2, n = 10⁴ within 0.04 of: HC 0.55, HC+ 0.78, Bonferroni 0.36, Fisher 0.59, chi-square 0.50 (at least 2,000 repetitions).",
        "Fisher's size at n = 100: 0.21 at correlation 0.05 and 0.26 at 0.1 (within 0.01). Bonferroni stays at or below 0.05 up to simulation error.",
        "The note states the null that was simulated and names one situation in which each test should not be used."
      ],
      "extensions": [
        "Add the Berk–Jones statistic, which Donoho and Jin show to have the same boundary as HC.",
        "Replace the normal z-scores by t-statistics from 60 monthly returns with t₅ noise. Which test loses its size first, and why?"
      ]
    },
    {
      "id": "hds-mult-p2",
      "title": "A live scorecard: e-processes on factor returns",
      "level": "stretch",
      "hours": "8–12",
      "goal": "Turn the last lesson into a tool: a wealth process per strategy that can be read on any day. Test it on simulated returns, where you know the truth, and then on sixty years of public factor returns, where the assumptions are strained. You must be able to say which failures come from the method and which from the null hypothesis.",
      "data": "Kenneth French data library (mba.tuck.dartmouth.edu/pages/faculty/ken.french/data_library.html): daily three factors and the daily momentum factor. Use public data only.",
      "steps": [
        "Implement the normal-mixture e-process with c = 252 daily units, and the betting process ∏(1 + λ_t r_t) with λ_t chosen from past data only. Test the running time index: no value of day t may enter λ_t.",
        "Under a simulated null of independent returns, estimate the probability that each process ever reaches 20 within 1, 5 and 20 years. Do the same for the daily p-value.",
        "Under Sharpe ratios of 0.5 and 1, simulate the time to reach 20 and compare with 2 log 20/SR² and with the fixed-sample test.",
        "On the French data from July 1963, scale each daily return by a lagged volatility estimate (exponentially weighted average of squared returns, decay 0.98, started at the variance of the first 252 days, which are then dropped). Run the mixture process for market, SMB, HML and momentum. Report the first day with e ≥ 20 and the final value.",
        "Look at SMB. The process crosses 20 within two years and ends below 1. Explain why this contradicts neither Ville's inequality nor the definition of an e-process.",
        "Look at momentum. Measure the first autocorrelation of the scaled returns. Decide which null the process has rejected: zero mean, or zero conditional mean? Repeat with non-overlapping monthly returns.",
        "Write the scorecard policy: bet, start date, dependence assumption, what happens at 20, what happens after ten years without a decision."
      ],
      "deliverables": [
        "The two e-processes with tests.",
        "Table: chance of ever crossing under the null, against daily p-values.",
        "Figure: log wealth of the four factors with the line log 20.",
        "One-page scorecard policy."
      ],
      "acceptance": [
        "Null, five years, looks from day 21: daily one-sided p-value crosses 5% on about 35% of the paths; the mixture reaches 20 on about 1.4% and never on more than 5%.",
        "SR = 1: mean time to reach 20 with the matching likelihood ratio is 6.0 years (within 0.3), median near 4.6.",
        "French data through October 2026: volatility-scaled Sharpe ratios near 0.44 (market), 0.15 (SMB), 0.48 (HML), 1.25 (momentum), each within 0.05 depending on details of the volatility estimate. SMB first reaches 20 in November 1965 and ends with a log e-value below 0. Later downloads may differ slightly because the library is revised.",
        "First-order autocorrelation of scaled daily momentum returns is above 0.2, and the report says what this does to the null.",
        "The policy forbids restarting the process after a bad period, or accounts for each restart."
      ],
      "extensions": [
        "Run e-BH on a library of twenty factor portfolios at a review date chosen by looking at the data. Which filtration do you need?",
        "Test the opposite null, that the live Sharpe ratio is at least the promised one, and find how many years a dead strategy survives."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "Three developments are active. First, the behaviour of plain BH under Gaussian dependence, an open question for twenty years, was answered in the negative by preprints in 2026, with a small excess over the level, and the size of the worst case is now being pinned down. These papers were not yet peer reviewed in December 2026. Second, e-values have become a general language for error control: every FDR procedure can be written as a closure over e-values, which improves old procedures. Third, knockoffs are being adapted to time series and to unknown covariate laws. In finance, the live question is less which procedure to use than how many nulls there are and how much power the data have.",
    "threads": [
      {
        "title": "How badly can BH fail for correlated Gaussian tests?",
        "why": "All three papers are arXiv preprints without a journal reference as of December 2026. Dobriban's one-factor counterexample contradicts the conjecture that two-sided Gaussian tests are always safe: FDR above 0.0104 at level 0.01, with the final inequality certified by interval arithmetic. According to the paper, the proof was obtained by a language model and checked by the author. Lei shows that the worst-case ratio of FDR to level diverges as the level falls, at least like the square root of a logarithm (about 1.26 at level 0.05), and Wei proves an upper bound of order α log(1/α) that is uniform in dimension. The sharp rate for general correlation matrices is open.",
        "refs": [
          {
            "label": "Dobriban (2026, preprint) — The Benjamini–Hochberg Procedure Can Fail to Control the FDR for Correlated Two-Sided Gaussian Tests",
            "url": "https://arxiv.org/abs/2607.12208"
          },
          {
            "label": "Lei (2026, preprint) — How Much Can Gaussian Dependence Inflate the Benjamini-Hochberg Procedure's FDR?",
            "url": "https://arxiv.org/abs/2607.14812"
          },
          {
            "label": "Wei (2026, preprint) — Uniform FDR consistency of the Benjamini-Hochberg procedure under Gaussian dependence",
            "url": "https://arxiv.org/abs/2611.40273"
          }
        ]
      },
      {
        "title": "Why BH works in practice anyway",
        "why": "Sun (a preprint) writes the FDP of BH as a realised inflation of the null tail at the chosen threshold and finds, for weak correlation, that the mean moves little while the spread moves a lot. Su's linking theorem reduces the question to the dependence among the null p-values. Both help to decide what to simulate.",
        "refs": [
          {
            "label": "Sun (2026, preprint) — Why the Benjamini-Hochberg procedure tolerates correlated noise and when it does not",
            "url": "https://arxiv.org/abs/2611.35461"
          },
          {
            "label": "Su (2018) — The FDR-Linking Theorem",
            "url": "https://arxiv.org/abs/1812.08965"
          }
        ]
      },
      {
        "title": "Using known dependence instead of fearing it",
        "why": "If the correlation of the test statistics is known, each hypothesis can get its own calibrated threshold. Fithian and Lei's procedure dominates BY in general and BH under positive dependence. For signals with an estimable residual correlation matrix this is a natural alternative to BY.",
        "refs": [
          {
            "label": "Fithian & Lei (2020) — Conditional calibration for false discovery rate control under dependence",
            "url": "https://arxiv.org/abs/2007.10438"
          }
        ]
      },
      {
        "title": "Closure over e-values",
        "why": "Xu, Fischer and Ramdas characterise admissible FDR procedures through e-values. The result is a closed e-BH that improves e-BH and a procedure that dominates BY. Ramdas proposes anchoring as a transparent way to obtain such improvements.",
        "refs": [
          {
            "label": "Xu, Fischer & Ramdas (2025) — Bringing closure to FDR control",
            "url": "https://arxiv.org/abs/2504.11759"
          },
          {
            "label": "Ramdas (2026, preprint) — Anchored multiple testing",
            "url": "https://arxiv.org/abs/2610.11279"
          }
        ]
      },
      {
        "title": "Inference that survives daily looks",
        "why": "Test martingales, confidence sequences and e-processes form a theory of inference at arbitrary stopping times. The survey by Ramdas, Grünwald, Vovk and Shafer gives the programme, and Grünwald, de Heide and Koolen develop growth-optimal e-values for composite nulls such as the t-test.",
        "refs": [
          {
            "label": "Ramdas, Grünwald, Vovk & Shafer (2023) — Game-theoretic statistics and safe anytime-valid inference",
            "url": "https://arxiv.org/abs/2210.01948"
          },
          {
            "label": "Grünwald, de Heide & Koolen — Safe Testing",
            "url": "https://arxiv.org/abs/1906.07801"
          }
        ]
      },
      {
        "title": "Knockoffs outside their comfort zone",
        "why": "Time series break the independence of rows, and the law of the covariates is never known. Chi and co-authors give asymptotic control by subsampling and e-values. Ren and Barber remove the randomness by averaging e-values over knockoff draws. Challet and co-authors apply knockoffs to fund replication.",
        "refs": [
          {
            "label": "Chi, Fan, Ing & Lv — High-Dimensional Knockoffs Inference for Time Series Data",
            "url": "https://arxiv.org/abs/2112.09851"
          },
          {
            "label": "Ren & Barber — Derandomized knockoffs",
            "url": "https://arxiv.org/abs/2205.15461"
          },
          {
            "label": "Challet, Bongiorno & Pelletier (2021) — Financial factors selection with knockoffs",
            "url": "https://arxiv.org/abs/2103.05921"
          }
        ]
      },
      {
        "title": "Thousands of alphas",
        "why": "Giglio, Liao and Xiu build a multiple-testing procedure for alphas in linear factor models that allows for omitted factors, missing data and more funds than dates, with hedge funds as the application. It shows how much modelling is needed before BH can be applied to fund or signal returns.",
        "refs": [
          {
            "label": "Giglio, Liao & Xiu (2021) — Thousands of Alpha Tests",
            "url": "https://doi.org/10.1093/rfs/hhaa111"
          }
        ]
      }
    ],
    "openQuestions": [
      "What is the exact worst-case FDR of BH over all Gaussian mean models: of order α√log(1/α), as Lei conjectures, or larger?",
      "Is there a simple condition on a factor model of returns, checkable from data, under which BH on two-sided alpha tests is safe at its nominal level?",
      "How should the FDP of a single realised study be reported? A bound that holds with high probability needs a model of the dependence.",
      "Can e-values be made nearly as powerful as p-values for one-shot problems without assumptions on dependence?"
    ],
    "brainstorm": [
      "Take your last signal review. Reconstruct the correlation matrix of the test statistics and simulate the distribution of the FDP under the list that was accepted.",
      "Write down, for a strategy going live, the bet you would accept against yourself, and the date from which it counts.",
      "Which of your candidate signals are near-duplicates? For those, the conditional null is almost true for each and false for the group. What should the unit of testing be?"
    ]
  }
});
