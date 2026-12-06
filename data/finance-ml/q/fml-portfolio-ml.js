LAB.extend("fml-portfolio-ml", {
  "questions": [
    {
      "id": "fml-pml-q1",
      "type": "predict",
      "difficulty": 3,
      "prompt": "<p>Simulate returns for $N=500$ assets whose true covariance is the identity plus one extra \"sector\" direction: $\\Sigma=I+(\\ell-1)vv'$ with $\\lVert v\\rVert=1$, so the true spectrum is $\\{\\ell,1,\\dots,1\\}$. Before simulating, predict the following for $\\ell\\in\\{1.5,\\,3\\}$ and $T\\in\\{250,500,1000,2000,4000\\}$:</p>\n<ol>\n<li>the Marchenko–Pastur upper edge $\\lambda_+$ of the bulk;</li>\n<li>whether the top sample eigenvalue separates from the bulk, and if it does, where it lands;</li>\n<li>the squared overlap $|\\langle\\hat u_1,v\\rangle|^2$ between the top sample eigenvector and the true direction;</li>\n<li>the Frobenius-optimal (\"oracle\") eigenvalue to attach to $\\hat u_1$, namely $\\hat u_1'\\Sigma\\hat u_1$.</li>\n</ol>\n<p>Then explain what your results imply for (i) counting factors $K$ with the MP edge in MLAM-style denoising, and (ii) clustering a universe whose sectors are small.</p>",
      "whyItMatters": "Denoising keeps eigenvalues above the MP edge and trusts them. Spiked-covariance theory says exactly when a real factor is visible at all, and how wrong its sample eigenvalue and eigenvector are even when it is visible.",
      "hints": [
        "With $\\gamma=N/T$, the bulk edge is $(1+\\sqrt\\gamma)^2$. Careful: the question is not whether $\\ell>\\lambda_+$. Can a spike of 1.5 ever produce a sample eigenvalue above the edge for these $T$?",
        "Spiked-covariance theory (Baik–Ben Arous–Péché 2005; Paul 2007): the spike separates if and only if $\\ell>1+\\sqrt\\gamma$. When it does, $\\hat\\lambda\\approx\\ell\\,(1+\\gamma/(\\ell-1))$ and $|\\langle\\hat u,v\\rangle|^2\\approx\\dfrac{1-\\gamma/(\\ell-1)^2}{1+\\gamma/(\\ell-1)}$.",
        "For $\\ell=3$ and $T=1000$: $\\gamma=0.5$, $\\hat\\lambda\\approx3.75$ against an edge of 2.91, overlap about 0.70, oracle about $3(0.70)+1(0.30)\\approx2.4$, which is below even the true value 3. For $\\ell=1.5$ the spike only separates once $\\gamma\\lt0.25$, i.e. $T\\gt2000$."
      ],
      "keyPoints": [
        "Correct edges for $N=500$: $\\lambda_+\\approx5.83,\\,4.00,\\,2.91,\\,2.25,\\,1.83$ for $T=250,\\dots,4000$.",
        "The BBP threshold is $\\ell>1+\\sqrt\\gamma$, not $\\ell>\\lambda_+$. A spike of 1.5 is undetectable for $T\\le2000$ and only just separates at $T=4000$ ($\\hat\\lambda\\approx1.88$, overlap about 0.4). A spike of 3 separates at every $T$ listed, but at $T=250$ only barely ($\\hat\\lambda\\approx6.0$ against an edge of 5.83, overlap about 0.25).",
        "Above the threshold, the sample eigenvalue is biased up and the eigenvector is only partly aligned. The oracle value $\\ell\\,|\\langle\\hat u,v\\rangle|^2+(1-|\\langle\\hat u,v\\rangle|^2)$ lies below both $\\hat\\lambda$ and $\\ell$, so the constant-residual method's habit of leaving signal eigenvalues untouched is not optimal.",
        "Implication: MP counting misses weak but real factors when $T/N$ is small. A sector of $n$ names with intra-correlation $\\rho$ has $\\ell\\approx1+(n-1)\\rho$ and is visible only if $(n-1)\\rho>\\sqrt\\gamma$, so clusters and detoned structure built on small sectors are unreliable.",
        "A simulation of about 200 draws matches the predictions up to finite-$N$ edge fluctuations (Tracy–Widom scale $N^{-2/3}$)."
      ],
      "followUps": [
        "Repeat with a correlation matrix (unit diagonal) that has a market mode. How does a fitted $\\sigma^2\\lt1$ shift the thresholds?",
        "Derive the oracle formula by minimising the Frobenius distance over all estimators that keep the sample eigenvectors."
      ],
      "source": {
        "label": "Baik, Ben Arous & Péché (2005) — Phase transition of the largest eigenvalue for nonnull complex sample covariance matrices, Annals of Probability 33(5); real-valued case in Paul (2007), Statistica Sinica 17(4)",
        "url": "https://doi.org/10.1214/009117905000000233",
        "relation": "motivated by"
      }
    },
    {
      "id": "fml-pml-q2",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Take $N=n_A+n_B$ assets with the same volatility $\\sigma$, split into two clusters with intra-cluster correlations $\\rho_A,\\rho_B$ and a common inter-cluster correlation $c$, where $\\rho_A,\\rho_B>c\\ge0$. Assume HRP's tree recovers the two clusters and its quasi-diagonal order lists A first, then B.</p>\n<ol>\n<li>Derive the global minimum-variance weights (fully invested, shorts allowed). Show that the weights are equal within each cluster, and give the split between clusters in terms of the variances $V_A,V_B$ of the equal-weighted cluster portfolios and their covariance $C$.</li>\n<li>Derive HRP's weights when $n_A=n_B$. Show that HRP equals minimum variance if and only if $C=0$ or $V_A=V_B$, and give the sign of the error otherwise.</li>\n<li>Now take $n_A=n_B=5$ and follow the bisection one level further inside cluster A (lists of 2 and 3). Show that HRP's within-cluster weights are unequal unless $\\rho_A=0$.</li>\n<li>Take $n_A=6$, $n_B=2$. What does the first bisection do, and why is this a different kind of error from the one in (2)?</li>\n</ol>",
      "whyItMatters": "Benchmarks usually show HRP's estimation-error advantage. This derivation shows the other side: the biases HRP has relative to the population optimum even with perfect information, and which of them tree-respecting variants remove.",
      "hints": [
        "The minimum-variance portfolio is unique, and the problem does not change when you permute assets within a cluster, so neither can the solution. That reduces the problem to two synthetic assets.",
        "Equal-weighted cluster variance: $V_A=\\sigma^2(1+(n_A-1)\\rho_A)/n_A$, and $C=\\sigma^2c$. The two-asset minimum-variance weight on A is $(V_B-C)/(V_A+V_B-2C)$. HRP's split is $\\alpha=V_B/(V_A+V_B)$.",
        "The difference between the two has the sign of $C\\,(V_B-V_A)$. For (3), the two halves of A have variances $\\sigma^2(1+\\rho_A)/2$ and $\\sigma^2(1+2\\rho_A)/3$; equal per-asset weights would require $\\alpha=2/5$."
      ],
      "keyPoints": [
        "The symmetry argument gives equal weights within clusters. The cluster weight is $w_A=(V_B-C)/(V_A+V_B-2C)$, with $V_k=\\sigma^2(1+(n_k-1)\\rho_k)/n_k$ and $C=\\sigma^2c$.",
        "HRP with an aligned split: inverse-variance within each half means equal weights (the volatilities are equal), and the split is $V_B/(V_A+V_B)$. This equals minimum variance iff $C(V_B-V_A)=0$. With $C>0$, HRP puts less weight on the lower-variance cluster than minimum variance does, because it ignores the covariance between clusters.",
        "Bisection at odd sizes breaks the symmetry within a cluster: the per-asset weights $\\alpha/2$ and $(1-\\alpha)/3$ are equal only if $\\rho_A=0$. This comes from halving the list, not from estimation error.",
        "Unequal clusters: the first split cuts cluster A (4 | 2A+2B) and mixes clusters inside one half. That is a structural error which tree-respecting variants (HCAA/HERC) fix, whereas the error in (2) remains even with perfect tree splits.",
        "Interpretation: HRP buys robustness to estimation error at the price of known biases relative to the population optimum. A T/N sweep is exactly the trade-off between these two."
      ],
      "followUps": [
        "Add estimation noise. For which T/N does HRP's bias cost less than minimum variance's estimation variance in this two-block model?",
        "Allow unequal volatilities. When does HRP's inverse-variance step inside a cluster become badly suboptimal?"
      ],
      "source": {
        "label": "López de Prado (2016) — Building Diversified Portfolios that Outperform Out-of-Sample, Journal of Portfolio Management 42(4) (recursive bisection)",
        "url": "https://doi.org/10.3905/jpm.2016.42.4.059",
        "relation": "motivated by"
      }
    },
    {
      "id": "fml-pml-q3",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>The out-of-sample Monte Carlo in López de Prado (2016), also in AFML ch. 16, reports OOS variances of 0.1157 for CLA minimum variance (long-only), 0.0928 for IVP and 0.0671 for HRP. Read the appendix code carefully. The data-generating process works as follows:</p>\n<ul>\n<li>it draws 5 independent Gaussian series ($\\sigma=1\\%$) and adds 5 near-copies of randomly chosen originals (noise $0.25\\sigma$, parents drawn with replacement);</li>\n<li>on two random dates after the first estimation window, it injects a common shock of $-50\\%$ and then $+200\\%$ into one original and its first copy;</li>\n<li>it also injects a specific $-50\\%/+200\\%$ shock into one other original.</li>\n</ul>\n<p>Weights use a 260-day window and are rebalanced every 22 days. The reported statistic is the variance, across 10,000 runs, of the <em>terminal compounded</em> OOS return.</p>\n<ol>\n<li>List the design features that plausibly favour HRP over CLA and IVP. For each one, predict how removing it would change the ranking.</li>\n<li>Given shocks of 50 to 200 daily standard deviations, what does the reported statistic actually measure? Is it a comparison of return variances at all?</li>\n<li>Which benchmark is missing for a fair claim, and which $T/N$ regime is this experiment in?</li>\n<li>Propose a redesigned experiment (family of data-generating processes, metrics, benchmarks, inference) that could support or refute \"HRP has lower OOS risk than minimum variance\".</li>\n</ol>",
      "whyItMatters": "This Monte Carlo is the most-cited evidence for HRP. Learning to read an experiment's data-generating process and metric for hidden alignment with the method being promoted is a core research skill.",
      "hints": [
        "Ask whose structural assumption matches the data-generating process. A two-level tree of near-duplicate pairs is exactly what single-linkage clustering finds.",
        "With one-day returns of +200%, the terminal return of a run is dominated by how much weight sat on the shocked assets on the shock dates. Which method is most likely to concentrate in a shocked name before the shock enters the estimation window, and which after?",
        "T/N = 26 is a benign estimation regime, and the long-only constraint already regularises CLA. Missing: shrinkage minimum variance (Ledoit–Wolf), equal weight, and metrics such as the variance of daily returns or expected shortfall, compared with paired tests on the same simulated paths."
      ],
      "keyPoints": [
        "Alignment between the data-generating process and the method: near-duplicate pairs create a clean hierarchy that HRP is built to exploit, IVP ignores, and CLA concentrates in.",
        "The metric is the cross-run variance of terminal compounded return, dominated by exposure to rare jumps of 50 to 200 sigma. It is effectively a measure of concentration and jump exposure, not an estimate of daily OOS variance.",
        "Fair benchmarks are missing (Ledoit–Wolf or nonlinear-shrinkage minimum variance, equal weight), and a single data-generating process is used without reported sensitivity. T/N = 26, with long-only constraints.",
        "Redesign: a family of data-generating processes (factor models calibrated to data, varying T/N, cluster strength and tails), paired comparisons on identical paths, several metrics (daily variance, expected shortfall, turnover, weight RMSE against the truth), and inference with bootstrap intervals and deflation of the method grid.",
        "A fair verdict: the experiment shows that HRP is robust to concentrated jump risk under this data-generating process. It does not establish that HRP has lower variance than a well-estimated minimum-variance portfolio in general."
      ],
      "followUps": [
        "Run the ablation with the shocks removed and the daily-return variance as the metric. Does HRP still beat IVP?",
        "Design a data-generating process in which IVP beats HRP for structural reasons, for example no cluster structure but heterogeneous volatilities."
      ],
      "source": {
        "label": "López de Prado (2016) — Building Diversified Portfolios that Outperform Out-of-Sample, section 'Out-of-sample Monte Carlo simulations' and code appendix",
        "url": "https://doi.org/10.3905/jpm.2016.42.4.059",
        "relation": "motivated by"
      }
    },
    {
      "id": "fml-pml-q4",
      "type": "counterexample",
      "difficulty": 3,
      "prompt": "<p>MP denoising with the constant-residual method keeps the eigenvalues above $\\lambda_+$ and flattens everything else. Construct a covariance matrix and a sample size for which this makes the minimum-variance portfolio (shorts allowed) <em>worse</em> out of sample than the one built from the raw sample covariance, and explain the mechanism. Then ask the same question of HRP: is there a structure where any long-only hierarchical method must lose to sample minimum variance, however noisy the estimate?</p>\n<p>Make the example realistic for equities: think of instruments that carry almost the same economic exposure.</p>",
      "whyItMatters": "Denoising rests on a prior: that small eigenvalues carry no information. Real equity universes contain genuine low-variance hedges, and knowing when the prior fails tells you when to clean only one side of the spectrum.",
      "hints": [
        "Which eigenvalues does MP clipping test for significance? Only the large ones.",
        "Pairs such as dual share classes, ADR and local lines, or an ETF and its replicating basket have correlation of 0.98 or more. In correlation units, the direction $(1,-1)/\\sqrt2$ has true eigenvalue $1-\\rho\\approx0.02$, far below $\\lambda_-$. Can it be detected as an outlier below the bulk?",
        "For $\\gamma=N/T=0.5$, a small true eigenvalue $\\ell$ separates below the bulk when $\\ell\\lt1-\\sqrt\\gamma\\approx0.29$, landing near $\\ell\\,(1+\\gamma/(\\ell-1))\\approx0.01$. So $\\ell=0.02$ is a clear outlier, yet clipping resets it to the average of the bulk and removes the hedge that the true minimum-variance portfolio exploits."
      ],
      "keyPoints": [
        "Mechanism: clipping only certifies eigenvalues above the upper edge. Genuinely small eigenvalues (near-duplicate pairs) are flattened to the bulk mean, which inflates the estimated variance of a real hedge until minimum variance stops using it.",
        "A concrete construction with numbers, e.g. 25 pairs with $\\rho=0.98$ inside a 100-asset universe and $T=200$: the true eigenvalue of each pair spread is about 0.02 and its sample estimate sits isolated below $\\lambda_-$. The denoised minimum-variance portfolio loses the spread and its OOS variance rises above that of the sample minimum-variance portfolio (confirmed by simulation).",
        "Small true eigenvalues can be identified as outliers below the bulk (they separate when $\\ell\\lt1-\\sqrt\\gamma$ with $\\gamma\\lt1$). Two-sided cleaning, nonlinear shrinkage, or a structured prior (pair or ETF constraints) keeps them.",
        "Long-only hierarchical methods such as HRP cannot exploit hedges at all. When the optimal portfolio is a long-short spread with tiny variance, any long-only method loses to sample minimum variance once T/N is moderate.",
        "General lesson: in MP terms, 'noise' means 'consistent with noise at the top of the spectrum'. Treating the bottom of the spectrum as uninformative is an assumption about the universe, not a result."
      ],
      "followUps": [
        "What does Ledoit–Wolf linear shrinkage do to the 0.02 eigenvalue, and does nonlinear shrinkage do better?",
        "In a real equity universe, how would you detect such pairs ex ante without peeking at out-of-sample results?"
      ],
      "source": {
        "label": "López de Prado (2020) — Machine Learning for Asset Managers, ch. 2 (constant residual eigenvalue denoising)",
        "url": "https://doi.org/10.1017/9781108883658",
        "relation": "motivated by"
      }
    },
    {
      "id": "fml-pml-q5",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>One camp holds that structure-based heuristics (HRP, HCAA, $1/N$, inverse variance) beat optimisation out of sample, because estimation error overwhelms the gains from optimal diversification. The other holds that this conclusion comes from poor estimators and weak opponents: with sensible inputs and a good covariance estimator, such as nonlinear shrinkage, optimisation wins. Take both sides seriously.</p>\n<ol>\n<li>Summarise the strongest evidence for each side, and identify what each piece of evidence actually compares: which opponent, which metric, which $T/N$, simulated or historical data.</li>\n<li>Specify the conditions under which you expect each side to be right ($T/N$, cluster strength, spread of volatilities, quality of return forecasts, constraints, costs), and justify each with a mechanism.</li>\n<li>Where do NCO, and HRP fed with denoised or shrunk inputs, sit in this debate? Do they dissolve it?</li>\n<li>Specify the smallest horse race (data, opponents, metrics, test) whose result would change your mind.</li>\n</ol>",
      "whyItMatters": "Choosing between HRP-style heuristics and shrinkage-based optimisation is a real production decision. Most published comparisons answer a narrower question than the one they claim to.",
      "hints": [
        "Line up each paper's opponent: López de Prado (2016) against CLA on the sample covariance; DeMiguel et al. against 14 sample-based models; Kritzman et al. against 1/N using long-horizon return estimates; Ledoit–Wolf against linear shrinkage and others; Jain &amp; Jain using SPA tests across covariance misspecifications.",
        "Estimation error in minimum-variance weights grows with N/T and with the condition number; heuristics trade bias for variance. Where the crossover falls depends on T/N and on how ill-conditioned the true matrix is.",
        "Comparing variances between strategies needs robust (bootstrap) inference; Ledoit &amp; Wolf (2011) give one such test. A fair race uses identical rebalancing, costs and constraints, and deflates the grid of methods tried."
      ],
      "keyPoints": [
        "Side A's evidence characterised correctly: López de Prado's (2016) Monte Carlo against CLA; DeMiguel et al. (2009), where no sample-based optimiser consistently beats 1/N across datasets; Raffinot's (2017) HCAA.",
        "Side B's evidence characterised correctly: Kritzman et al. (2010), where the edge of 1/N comes from short-sample return estimates; Ledoit–Wolf (2017), where minimum variance with nonlinear shrinkage dominates in backtests; Jain & Jain (2019), where HRP is more sensitive than IVP to covariance misspecification and its superiority is not robust under SPA tests.",
        "Conditions with mechanisms: heuristics win at small T/N, with strong clustering, poor return forecasts and high costs. Optimisation wins at larger T/N, with good shrinkage, informative signals, and when hedging (long/short) matters.",
        "NCO and shrunk inputs blur the dichotomy. The real axis is how much structure versus how much sample information an estimator uses (bias versus variance), not 'ML versus Markowitz'.",
        "A falsifiable horse-race design with robust inference and deflation of the variants tried."
      ],
      "followUps": [
        "Reproduce the T/N crossover in the module's stretch project and report it with intervals.",
        "If return forecasts have an IC of 0.03, does the debate change for maximum-Sharpe portfolios?"
      ],
      "source": {
        "label": "Published debate: López de Prado (2016) and DeMiguel, Garlappi & Uppal (2009) vs. Kritzman, Page & Turkington (2010), Ledoit & Wolf (2017) and Jain & Jain (2019)",
        "url": "",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Structure and heuristics beat optimisation out of sample: estimation error swamps the theoretical gains, and hierarchical allocation keeps the diversification while avoiding inversion of a noisy matrix.",
          "refs": [
            {
              "label": "López de Prado (2016) — Building Diversified Portfolios that Outperform Out-of-Sample, Journal of Portfolio Management 42(4)",
              "url": "https://doi.org/10.3905/jpm.2016.42.4.059"
            },
            {
              "label": "DeMiguel, Garlappi & Uppal (2009) — Optimal Versus Naive Diversification: How Inefficient is the 1/N Portfolio Strategy?, Review of Financial Studies 22(5)",
              "url": "https://doi.org/10.1093/rfs/hhm075"
            },
            {
              "label": "Raffinot (2017) — Hierarchical Clustering-Based Asset Allocation, Journal of Portfolio Management 44(2)",
              "url": "https://doi.org/10.3905/jpm.2018.44.2.089"
            }
          ]
        },
        {
          "position": "Optimisation with sensible inputs and good covariance estimators is competitive or better. Heuristic wins usually rest on weak opponents (sample covariance, short-window means) and do not survive robust testing.",
          "refs": [
            {
              "label": "Kritzman, Page & Turkington (2010) — In Defense of Optimization: The Fallacy of 1/N, Financial Analysts Journal 66(2)",
              "url": "https://doi.org/10.2469/faj.v66.n2.6"
            },
            {
              "label": "Ledoit & Wolf (2017) — Nonlinear Shrinkage of the Covariance Matrix for Portfolio Selection: Markowitz Meets Goldilocks, Review of Financial Studies 30(12)",
              "url": "https://doi.org/10.1093/rfs/hhx052"
            },
            {
              "label": "Jain & Jain (2019) — Can Machine Learning-Based Portfolios Outperform Traditional Risk-Based Portfolios? The Need to Account for Covariance Misspecification, Risks 7(3)",
              "url": "https://doi.org/10.3390/risks7030074"
            }
          ]
        }
      ]
    },
    {
      "id": "fml-pml-q6",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>NCO solves small optimisation problems inside clusters, collapses each cluster into a synthetic asset, and solves a small problem across clusters: $w=W_{\\text{in}}w_{\\text{out}}$. A numerical analyst will recognise a two-level method: local \"subdomain\" solves plus a coarse-space (Galerkin) correction, as in domain decomposition and multigrid.</p>\n<ol>\n<li>For minimum variance, prove that NCO is exact when $\\Sigma$ is block-diagonal across clusters.</li>\n<li>Show that for any $W_{\\text{in}}$, the inter-cluster step finds the variance-minimising portfolio within $\\{W_{\\text{in}}x:\\mathbf 1'W_{\\text{in}}x=1\\}$, i.e. it is a Galerkin projection. Characterise NCO's error relative to the true minimum-variance solution in terms of the off-diagonal blocks; a Schur-complement argument for two clusters is enough.</li>\n<li>In numerical linear algebra, two-level methods are iterated or used as preconditioners. What would \"iterating NCO\" mean, where would it converge, and why would that destroy the property that motivates NCO?</li>\n<li>Explain why the condition-number argument for NCO is really about estimation error, not numerical accuracy.</li>\n</ol>",
      "whyItMatters": "Seeing NCO as a subspace restriction tells you when it is exact, what its error looks like, and why its benefit is regularisation. That changes how you would extend it, for example by adding constraints or more levels.",
      "hints": [
        "With block-diagonal $\\Sigma$, $\\Sigma^{-1}\\mathbf 1$ is $\\Sigma_{kk}^{-1}\\mathbf 1_k$ block by block. What is the intra-cluster minimum-variance portfolio, and what is its variance?",
        "The inter-cluster problem minimises $x'W_{\\text{in}}'\\Sigma W_{\\text{in}}x$: the original quadratic form restricted to range$(W_{\\text{in}})$. For two clusters, write $\\Sigma^{-1}$ using the Schur complement $S=\\Sigma_{22}-\\Sigma_{21}\\Sigma_{11}^{-1}\\Sigma_{12}$, and see how $\\Sigma_{12}$ changes the optimal mix inside each cluster.",
        "Iterating (for example, two-level additive Schwarz inside conjugate gradients) converges to the exact $\\Sigma^{-1}\\mathbf 1$ of the estimated matrix, which is the noisy sample optimum. In exact arithmetic, ill-conditioning does no harm. What hurts is that the small-eigenvalue directions of the <em>estimated</em> $\\Sigma$ are noise, and NCO's restriction to a subspace acts as regularisation."
      ],
      "keyPoints": [
        "Exactness proof for block-diagonal $\\Sigma$: intra-cluster weights $\\propto\\Sigma_{kk}^{-1}\\mathbf 1$, cluster variance $V_k=1/(\\mathbf 1'\\Sigma_{kk}^{-1}\\mathbf 1)$, a diagonal reduced matrix, inter-cluster weights $\\propto1/V_k$; the product equals $\\Sigma^{-1}\\mathbf 1$ normalised.",
        "Galerkin view: NCO is minimum variance restricted to a $K$-dimensional coarse space. Its error lies in the directions where the off-diagonal blocks rotate the optimal mix inside each cluster (the Schur complement), and it vanishes when $\\Sigma_{12}=0$.",
        "Iterating NCO, or using it as a preconditioner, recovers the full noisy minimum-variance solution. NCO's benefit is precisely that it does not converge: it is a regulariser (restriction to a structured subspace), much like early stopping or truncated Krylov methods.",
        "The condition number matters because it amplifies estimation error, not because of floating-point accuracy. The analogy holds exactly for the algebra and breaks for the statistics.",
        "Further links: truncated conjugate gradients and early stopping as implicit regularisation; coarse spaces built from data-driven clusters resemble aggregation in algebraic multigrid."
      ],
      "followUps": [
        "Compare NCO with a block-Jacobi-preconditioned conjugate-gradient solve truncated after 1–3 iterations. Which gives the lower OOS variance in your Monte Carlo?",
        "What would 'smoothing' correspond to in NCO, and would adding it help or hurt statistically?"
      ],
      "source": {
        "label": "Original cross-domain question (NCO as described in López de Prado (2020), MLAM ch. 7, viewed through two-level domain-decomposition and multigrid methods)",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "fml-pml-q7",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>You must choose the risk model for a long/short US equity book of about 3,000 names, with risk targets rebalanced daily and alpha updated monthly. The candidate estimators are:</p>\n<ul>\n<li>a fundamental factor model (industries and styles, plus specific risk);</li>\n<li>statistical PCA factors;</li>\n<li>Ledoit–Wolf linear shrinkage;</li>\n<li>analytical nonlinear shrinkage;</li>\n<li>MP constant-residual denoising;</li>\n<li>NCO or HRP built on top of any of the above.</li>\n</ul>\n<p>Design the evaluation.</p>\n<ol>\n<li>Data reality: $T\\lt N$ for any daily window of one to two years; closing times are asynchronous; histories are missing (IPOs, delistings); the universe must be point-in-time. How does each of these break particular candidates (for example, MP fitting with $q\\lt1$)?</li>\n<li>Loss functions: choose at least three (for example, realised variance of the global minimum-variance portfolio, a bias statistic of predicted versus realised risk for random and optimised portfolios, turnover and cost), and say which decision each one mirrors.</li>\n<li>Inference: how will you test whether a difference in variance is real? How will you account for the number of estimator and hyper-parameter variants you tried?</li>\n<li>Decision rule: what result would make you prefer the factor model to pure statistical cleaning, or the reverse?</li>\n</ol>",
      "whyItMatters": "Choosing an estimator is itself a search that can be overfit, and the right loss depends on whether the matrix is used to predict risk or to optimise. This question makes you design the comparison the way a production risk team would have to.",
      "hints": [
        "Separate the estimation errors that matter for <em>predicting</em> portfolio risk from those that matter for <em>optimising</em>: optimised portfolios load on the directions whose risk is most underestimated.",
        "MP with N > T: the sample matrix has N − T zero eigenvalues, so both the KDE fit and the constant-residual average need care. Factor models sidestep the rank deficiency. For inference on variance ratios, use a studentised time-series bootstrap (Ledoit &amp; Wolf 2011).",
        "A strong design: walk-forward evaluation on identical universes and dates; metrics such as realised volatility of the global minimum-variance portfolio, bias statistics for random, optimised and factor-mimicking portfolios, and turnover; robust variance-ratio tests; and every hyper-parameter choice logged and deflated (PBO across variants)."
      ],
      "keyPoints": [
        "Identifies how T < N, asynchronous closes (the Epps effect), missing data and survivorship break specific estimators, with concrete fixes: factor structure, pairwise or EM estimation, lagged covariances, point-in-time universes.",
        "Chooses losses tied to decisions: realised risk of the global minimum-variance and optimised portfolios (optimisation), bias statistics (risk prediction), turnover and cost (implementation). Explains why Frobenius loss is not the objective.",
        "Inference: paired walk-forward comparisons with robust bootstrap variance-ratio tests, treating the estimator variants as trials (PBO or DSR on the selection).",
        "Recognises that the optimiser maximises estimation error: the estimated risk of optimised portfolios is systematically too low, so tests must include optimised portfolios, not only random ones.",
        "A clear decision rule fixed in advance, for example: prefer the simpler or more structured estimator unless another beats it by more than the bootstrap interval in every sub-period."
      ],
      "followUps": [
        "How would you combine a factor model with nonlinear shrinkage of the residual covariance, and how would you test that the combination helps?",
        "Which public dataset could you use to prototype this design without vendor data, and what biases would it introduce?"
      ],
      "source": {
        "label": "Original design question (related reading: Ledoit & Wolf (2011) — Robust Performance Hypothesis Testing with the Variance, Wilmott, Sept. 2011; Ledoit & Wolf (2017), RFS, doi:10.1093/rfs/hhx052)",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "fml-pml-q8",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>The lesson's recipe fits the MP density to a KDE of the empirical eigenvalues and counts the eigenvalues above the fitted $\\lambda_+$ as signal. A colleague applies it to two years of daily returns on 400 large caps and reports $K=23$ \"significant factors\".</p>\n<p>Critique this number. For each of the following, say whether it biases $K$ up or down, and why:</p>\n<ol>\n<li>volatility clustering common to all stocks;</li>\n<li>fat-tailed idiosyncratic returns;</li>\n<li>a change in the correlation regime halfway through the window;</li>\n<li>the KDE bandwidth, and the inclusion of signal eigenvalues in the fit;</li>\n<li>finite-$N$ fluctuations at the edge.</li>\n</ol>\n<p>Then propose a procedure for generating a null that gives an empirical noise edge robust to (1)–(3).</p>",
      "whyItMatters": "K drives both denoising and the number of clusters used downstream. The MP benchmark assumes IID data, which equity returns are not, so a practitioner needs an empirical null that respects the real dependence structure.",
      "hints": [
        "MP assumes IID entries. A common random variance $\\sigma_t^2$ that multiplies every stock makes the data elliptical rather than Gaussian. What does that do to the spectrum of the sample correlation matrix, even when the true correlation is the identity?",
        "Elliptical and Student ensembles (Biroli, Bouchaud &amp; Potters 2007; El Karoui 2009) have a wider spectrum than MP. A regime change halfway through makes the sample matrix an average of two different matrices. Edge fluctuations follow Tracy–Widom, on a scale of about $N^{-2/3}$.",
        "A robust null: standardise each stock by its own EWMA or GARCH volatility, then destroy the cross-sectional dependence while keeping each series' time structure (an independent circular block shift per stock). Recompute the top eigenvalues many times and use their upper quantile as the edge."
      ],
      "keyPoints": [
        "(1) Common volatility clustering widens the spectrum beyond MP and creates spurious large eigenvalues, so K is biased up. Standardising each stock by its own volatility helps, but does not fully remove a common variance factor.",
        "(2) Heavy-tailed idiosyncratic returns spread the bulk and inflate the extremes, so K is biased up. Pearson correlation is sensitive to outliers; robust or rank correlations, or Student-ensemble benchmarks, help.",
        "(3) A regime change: the average of two regimes has extra structure that is real but not stationary, so K is biased up and the eigenvectors are unstable. Split-sample or rolling estimates reveal it.",
        "(4) The KDE bandwidth and contamination by signal eigenvalues bias the fitted sigma squared, and hence the edge, in a direction that depends on the bandwidth; fix by fitting the bulk after removing outliers, or by iterating sigma squared = 1 minus the sum of signal eigenvalues over N. (5) Tracy–Widom fluctuations make eigenvalues just above the edge ambiguous, a small upward bias in K.",
        "A concrete null procedure (per-stock volatility standardisation plus independent circular block shifts, or rotation of the time index), with a quantile of the top eigenvalue as the empirical edge. Report K across nulls and bandwidths."
      ],
      "followUps": [
        "Implement the circular-shift null on the Ken French 49 industries and compare its edge with the fitted MP edge.",
        "Does a larger K change the HRP or NCO allocation materially? Measure that sensitivity before worrying about K."
      ],
      "source": {
        "label": "López de Prado (2020) — Machine Learning for Asset Managers, ch. 2 (fitting the Marchenko–Pastur distribution); see also Biroli, Bouchaud & Potters (2007), arXiv:0710.0802, and El Karoui (2009), doi:10.1214/08-AAP548",
        "url": "https://doi.org/10.1017/9781108883658",
        "relation": "motivated by"
      }
    }
  ],
  "projects": [
    {
      "id": "fml-portfolio-ml-r1",
      "title": "Replicating the HRP Out-of-Sample Monte Carlo (López de Prado 2016)",
      "level": "replication",
      "hours": "10–16",
      "paper": {
        "label": "López de Prado (2016) — Building Diversified Portfolios that Outperform Out-of-Sample, Journal of Portfolio Management 42(4)",
        "url": "https://doi.org/10.3905/jpm.2016.42.4.059"
      },
      "goal": "Reproduce the paper's out-of-sample Monte Carlo and its reported OOS variances: CLA 0.1157, IVP 0.0928, HRP 0.0671, i.e. CLA 72.47% and IVP 38.24% above HRP. The setup is 10 series (5 independent plus 5 noisy copies), 520 observations, a 260-day window, 22-day rebalancing, common and specific jumps, and 10,000 runs, with long-only CLA minimum variance, IVP and HRP compared on the variance of the terminal OOS return. Then run ablations to find which design elements drive the ranking, add fair benchmarks, and write up every discrepancy.",
      "data": "Synthetic only (the paper's generator, re-implemented with documented seeds). For an extension, use public data only (for example, Ken French 49 industry daily returns). Never use employer data, code or infrastructure.",
      "steps": [
        "Port the paper's appendix generator from Python 2 to Python 3 faithfully. Note that parents are drawn with replacement, and that the -0.5/+2 shocks are placed after the first window. Implement HRP (single linkage, quasi-diagonalisation, recursive bisection), IVP and long-only minimum variance (CLA, or a QP with 0 <= w <= 1 and weights summing to 1), and check that the CLA and QP weights agree on 100 random covariance matrices.",
        "Run 10,000 iterations with fixed seeds. Compute the variance of the terminal compounded OOS return for each method and its ratio to HRP, with bootstrap confidence intervals.",
        "Ablations, each with 10,000 runs on the same seeds: (a) no shocks; (b) metric = variance of daily OOS returns; (c) add Ledoit–Wolf (sklearn) minimum variance and MP-denoised minimum variance; (d) N in {10, 20, 50} and lookback in {60, 130, 260, 520}; (e) single vs average vs Ward linkage.",
        "Report weight concentration (for example, the share held in the top 5 names) and turnover for each method."
      ],
      "deliverables": [
        "A tested library (generator, HRP, IVP, minimum variance) and a notebook",
        "A 'paper vs. replication' table with intervals",
        "An ablation table showing whether the ranking HRP < IVP < CLA survives each change",
        "A 1–2 page discrepancy write-up"
      ],
      "acceptance": [
        "Unit tests: HRP weights are non-negative, sum to 1 within 1e-10 and do not change when the assets are permuted; the minimum-variance solver matches an independent QP solution within 1e-6 on 100 random covariance matrices.",
        "Baseline replication: the OOS-variance ratios CLA/HRP and IVP/HRP are each within ±15% of the paper's 1.7247 and 1.3824; otherwise the discrepancy write-up identifies the cause with a supporting ablation.",
        "Every reported ratio comes with a 95% bootstrap interval over the 10,000 runs.",
        "The ablation table reports, for each change, whether the HRP < IVP < CLA ranking survives, with intervals.",
        "The discrepancy write-up covers random-number-generator differences between Python 2 and 3, the CLA implementation, the jump specification and the choice of metric."
      ],
      "extensions": [
        "Replace the generator with a block-factor model calibrated to Ken French 49 industry daily returns (public data).",
        "Add NCO and HERC/HCAA to the comparison.",
        "Compare your ablation results with the analytical noise predictions of Antonov, Lipton & López de Prado (2024)."
      ]
    }
  ],
  "problems": [
    {
      "id": "fml-portfolio-ml-x1",
      "title": "Counting signal eigenvalues with Marchenko–Pastur",
      "points": 9,
      "difficulty": 1,
      "source": {
        "label": "López de Prado (2020), Machine Learning for Asset Managers, ch. 2 (denoising)",
        "url": "https://doi.org/10.1017/9781108883658",
        "relation": "motivated by"
      },
      "stem": "<p>An empirical correlation matrix of $N=400$ stocks is estimated from $T=1000$ daily returns. Its largest eigenvalues are $60,\\ 12,\\ 6,\\ 3.2,\\ 2.4,\\ 2.0$; all others are below 2.0. Fitting the Marchenko–Pastur density to a KDE of the eigenvalues gives $\\hat\\sigma^2=0.80$. Use $\\lambda_\\pm=\\sigma^2(1\\pm\\sqrt{1/q})^2$ with $q=T/N$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Compute the MP band for $\\sigma^2=1$ and for $\\sigma^2=0.80$, and the number of signal eigenvalues $K$ in each case.",
          "hints": [
            "$q=2.5$, $\\sqrt{1/q}=0.632$."
          ],
          "solution": "<p>$q=2.5$ and $\\sqrt{0.4}=0.632$. For $\\sigma^2=1$: $\\lambda_-=0.135$ and $\\lambda_+=2.665$, so $K=4$ (3.2 is in, 2.4 is out). For $\\sigma^2=0.8$: $\\lambda_-=0.108$ and $\\lambda_+=2.132$, so $K=5$ (2.4 is now above the edge).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Band for $\\sigma^2=1$: $[0.135, 2.665]$"
            },
            {
              "pts": 1,
              "item": "Band for $\\sigma^2=0.8$: $[0.108, 2.132]$"
            },
            {
              "pts": 1,
              "item": "$K=4$ versus $K=5$"
            }
          ]
        },
        {
          "label": "b",
          "points": 2,
          "prompt": "Why is the fitted noise variance below 1 for a correlation matrix? Check that 0.80 is self-consistent.",
          "hints": [
            "The trace of a correlation matrix is $N$."
          ],
          "solution": "<p>The eigenvalues sum to $\\operatorname{tr}C=N=400$. The signal eigenvalues absorb part of that trace, so the noise bulk must average less than 1. Check: $(400-83.6)/395=0.801$, where 83.6 is the sum of the 5 signal eigenvalues. That matches $\\hat\\sigma^2=0.80$. Using $\\sigma^2=1$ would put the edge too high and undercount factors.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Trace argument"
            },
            {
              "pts": 1,
              "item": "Residual mean $0.801$ is consistent"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Apply constant-residual denoising. What value replaces the noise eigenvalues? Compare the condition number before (take $\\lambda_{\\min}\\approx\\lambda_-$) and after, and say why a minimum-variance optimiser cares.",
          "hints": [
            "$\\Sigma^{-1}=\\sum_i\\lambda_i^{-1}w_iw_i'$."
          ],
          "solution": "<p>The 395 noise eigenvalues are replaced by their mean, $0.801$, which preserves the trace (then rescale to unit diagonal). Condition number: about $60/0.108\\approx555$ before, versus $60/0.801\\approx75$ after. Since $\\Sigma^{-1}=\\sum\\lambda_i^{-1}w_iw_i'$, the optimiser loads most heavily on the smallest eigenvalues, which are the noisiest and are biased low. Flattening them removes these spurious \"cheap\" directions.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Replacement value 0.801 (trace-preserving)"
            },
            {
              "pts": 1,
              "item": "Condition numbers about 555 and 75, with the $\\lambda^{-1}$ weighting argument"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Name two implementation mistakes that would invalidate this denoising in a backtest.",
          "hints": [
            "What do you denoise, and with what data?"
          ],
          "solution": "<ul><li>Denoising the covariance rather than the correlation matrix, so high-volatility names dominate the spectrum. Denoise $C$, then form $\\tilde\\Sigma=D\\tilde CD$.</li>\n<li>Fitting $\\sigma^2$ or $K$ with look-ahead, e.g. choosing $K$ by the out-of-sample portfolio variance or using the full-sample matrix. Fit on the estimation window only.</li></ul>",
          "rubric": [
            {
              "pts": 1,
              "item": "Correlation versus covariance"
            },
            {
              "pts": 1,
              "item": "Look-ahead in choosing $\\sigma^2$ or $K$"
            }
          ]
        }
      ],
      "takeaway": "The MP edge uses the fitted bulk variance, which is below 1 because signals absorb trace. Flattening the bulk cuts the condition number by nearly an order of magnitude."
    },
    {
      "id": "fml-portfolio-ml-x2",
      "title": "Why minimum variance amplifies correlation errors",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "López de Prado (2020), Machine Learning for Asset Managers, ch. 2 and ch. 7 (Markowitz's curse)",
        "url": "https://doi.org/10.1017/9781108883658",
        "relation": "motivated by"
      },
      "stem": "<p>Two stocks in the same industry have volatilities $\\sigma_1=20\\%$ and $\\sigma_2=25\\%$ and true correlation $\\rho=0.90$. A researcher estimates the correlation as $\\hat\\rho=0.95$ (volatilities are known) and forms the fully invested global minimum-variance (GMV) portfolio, shorts allowed.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Derive the GMV weight $w_1(\\rho)$ for two assets, and evaluate it at $\\rho=0.90$ and $\\rho=0.95$.",
          "hints": [
            "Minimise $w^2\\sigma_1^2+(1-w)^2\\sigma_2^2+2w(1-w)\\rho\\sigma_1\\sigma_2$."
          ],
          "solution": "<p>Setting the derivative to zero gives</p>$$w_1=\\frac{\\sigma_2^2-\\rho\\sigma_1\\sigma_2}{\\sigma_1^2+\\sigma_2^2-2\\rho\\sigma_1\\sigma_2}.$$<p>At $\\rho=0.90$: $(0.0625-0.045)/(0.1025-0.09)=0.0175/0.0125=1.4$, so $w=(1.4,-0.4)$. At $\\rho=0.95$: $0.015/0.0075=2.0$, so $w=(2,-1)$. A 0.05 error in correlation moves gross exposure from 1.8 to 3.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Formula for $w_1$"
            },
            {
              "pts": 1,
              "item": "$(1.4,-0.4)$"
            },
            {
              "pts": 1,
              "item": "$(2,-1)$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Show that $\\dfrac{dw_1}{d\\rho}=\\dfrac{\\sigma_1\\sigma_2(\\sigma_2^2-\\sigma_1^2)}{D^2}$, with $D=\\sigma_1^2+\\sigma_2^2-2\\rho\\sigma_1\\sigma_2$. Evaluate it at 0.90, and interpret $D$ in terms of the covariance matrix's eigenvalues.",
          "hints": [
            "Quotient rule: the numerator simplifies to $\\sigma_1\\sigma_2(2N-D)$, with $N$ the numerator of $w_1$."
          ],
          "solution": "<p>With $N=\\sigma_2^2-\\rho\\sigma_1\\sigma_2$: $N'=-\\sigma_1\\sigma_2$ and $D'=-2\\sigma_1\\sigma_2$, so $w_1'=(N'D-ND')/D^2=\\sigma_1\\sigma_2(2N-D)/D^2$, and $2N-D=\\sigma_2^2-\\sigma_1^2$. At $\\rho=0.9$: $0.05\\times0.0225/0.0125^2=7.2$. $D=\\operatorname{Var}(r_1-r_2)$ is the variance of the long/short spread, close to the smallest eigenvalue direction. The smallest eigenvalue of $\\Sigma$ is $0.00487$ at $\\rho=0.90$ and $0.00244$ at $0.95$: it halves, while the largest moves only from $0.0976$ to $0.1001$. The sensitivity scales like $1/D^2$, so the instability is a small-eigenvalue phenomenon.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Derivative derived"
            },
            {
              "pts": 1,
              "item": "Value 7.2"
            },
            {
              "pts": 1,
              "item": "$D$ is the spread variance (small eigenvalue), which halves while $\\lambda_{\\max}$ barely moves"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Compute the true variance (under $\\rho=0.90$) of the estimated portfolio $(2,-1)$, of the true GMV, and of inverse-variance weights. Also give the variance the researcher <em>predicts</em> for $(2,-1)$ using $\\hat\\rho$. Interpret.",
          "hints": [
            "IVP weights are proportional to $(1/0.04,\\ 1/0.0625)$, i.e. $(0.610, 0.390)$."
          ],
          "solution": "<p>True variances: $(2,-1)$: $4(0.04)+0.0625-4(0.045)=0.0425$ (vol 20.6%). True GMV $(1.4,-0.4)$: $0.0380$ (19.5%). IVP $(0.610,0.390)$: $0.0458$ (21.4%). The researcher's prediction for $(2,-1)$ under $\\hat\\rho$: $0.16+0.0625-4(0.0475)=0.0325$ (18.0%). The estimated optimum is about 12% worse in variance than the truth, and its risk is under-predicted by 24% in variance, because the optimiser exploits the error. In this case it still beats IVP: estimation error hurts, but it does not automatically make heuristics superior.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "True variances 0.0425, 0.0380 and 0.0458"
            },
            {
              "pts": 1,
              "item": "Predicted 0.0325, under-predicting risk"
            },
            {
              "pts": 1,
              "item": "Interpretation: optimiser exploits the error, yet still beats IVP here"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Critique: (i) what happens when $\\sigma_1=\\sigma_2$? (ii) With $T=500$ daily observations, the standard error of $\\hat\\rho$ is about $(1-\\rho^2)/\\sqrt T$. How much does $w_1$ move per standard error?",
          "hints": [
            "Plug $\\sigma_1=\\sigma_2$ into the derivative."
          ],
          "solution": "<p>(i) With equal volatilities, $dw_1/d\\rho=0$ and $w=(\\tfrac12,\\tfrac12)$ for every $\\rho$: correlation errors are harmless. The instability needs heterogeneity combined with a near-singular spread. (ii) The standard error is $0.19/\\sqrt{500}=0.0085$, so $w_1$ moves by about $7.2\\times0.0085\\approx0.06$ per standard error, and a 2-SE error moves it by about 0.12. For two stocks this is tolerable; with hundreds of names and many near-collinear pairs, the errors compound. That is the case for denoising, shrinkage or clustering.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Equal volatilities: no sensitivity"
            },
            {
              "pts": 1,
              "item": "About 0.06 per SE, with the scaling comment"
            }
          ]
        }
      ],
      "takeaway": "GMV weight sensitivity to correlation scales like $1/(\\text{spread variance})^2$. Errors in the smallest eigenvalue direction drive leverage and under-predicted risk."
    },
    {
      "id": "fml-portfolio-ml-x3",
      "title": "HRP by hand: bisection versus the tree",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "López de Prado (2016), Building Diversified Portfolios that Outperform Out-of-Sample, Journal of Portfolio Management 42(4)",
        "url": "https://papers.ssrn.com/abstract=2708678",
        "relation": "motivated by"
      },
      "stem": "<p>Four assets with volatilities $(\\sigma_A,\\sigma_B,\\sigma_C,\\sigma_D)=(10\\%,15\\%,20\\%,25\\%)$ and correlations $\\rho_{AB}=0.8$, $\\rho_{AC}=0.7$, $\\rho_{BC}=0.75$, and $0.1$ between $D$ and each of the others. Use the distance $d_{ij}=\\sqrt{\\tfrac12(1-\\rho_{ij})}$, single linkage, inverse-variance weights within each sub-list, and the split rule $\\alpha=1-V_1/(V_1+V_2)$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 2,
          "prompt": "Compute the distances and the single-linkage merge sequence. Give a quasi-diagonal order.",
          "hints": [
            "$\\sqrt{0.1}=0.316$, $\\sqrt{0.125}=0.354$, $\\sqrt{0.15}=0.387$, $\\sqrt{0.45}=0.671$."
          ],
          "solution": "<p>$d_{AB}=0.316$, $d_{BC}=0.354$, $d_{AC}=0.387$, and $d_{\\cdot D}=0.671$. Merges: $A$–$B$ at 0.316, then $C$ at 0.354 (its nearest member is $B$), then $D$ at 0.671. The tree is $(((A,B),C),D)$, with quasi-diagonal order $A,B,C,D$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Distances correct"
            },
            {
              "pts": 1,
              "item": "Merge sequence and order $A,B,C,D$"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Run HRP's recursive bisection on the order $A,B,C,D$ (split the list in halves). Give the cluster variances, the $\\alpha$'s and the final weights.",
          "hints": [
            "Inside $\\{A,B\\}$ the IVP weights are $(0.692,0.308)$; inside $\\{C,D\\}$ they are $(0.610,0.390)$."
          ],
          "solution": "<p>Top split $\\{A,B\\}|\\{C,D\\}$. $V_{AB}=0.692^2(0.01)+0.308^2(0.0225)+2(0.692)(0.308)(0.012)=0.01204$. $V_{CD}=0.610^2(0.04)+0.390^2(0.0625)+2(0.610)(0.390)(0.005)=0.02677$. So $\\alpha=1-0.01204/0.03881=0.690$. Next level: $\\{A\\}|\\{B\\}$ gives $\\alpha=1-0.01/0.0325=0.692$, and $\\{C\\}|\\{D\\}$ gives $\\alpha=1-0.04/0.1025=0.610$.</p>\n<p>Weights: $A=0.690\\times0.692=0.478$, $B=0.212$, $C=0.310\\times0.610=0.189$, $D=0.121$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$V_{AB}=0.0120$ and $V_{CD}=0.0268$"
            },
            {
              "pts": 1,
              "item": "Top $\\alpha=0.690$"
            },
            {
              "pts": 1,
              "item": "Lower-level splits 0.692 and 0.610"
            },
            {
              "pts": 1,
              "item": "Weights $(0.478,0.212,0.189,0.121)$"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Now split along the dendrogram instead: $\\{A,B,C\\}|\\{D\\}$, then $\\{A,B\\}|\\{C\\}$, then $\\{A\\}|\\{B\\}$, with the same rules. Give the weights.",
          "hints": [
            "IVP inside $\\{A,B,C\\}$: weights proportional to $(100,44.4,25)$."
          ],
          "solution": "<p>IVP inside $\\{A,B,C\\}$: $(0.590,0.262,0.148)$, giving $V_{ABC}=0.01380$. $V_D=0.0625$, so $\\alpha=1-0.0138/0.0763=0.819$. Then $\\{A,B\\}|\\{C\\}$: $\\alpha=1-0.01204/0.05204=0.769$. Then $\\{A\\}|\\{B\\}$: 0.692.</p>\n<p>Weights: $A=0.819\\times0.769\\times0.692=0.436$, $B=0.194$, $C=0.819\\times0.231=0.190$, $D=0.181$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$V_{ABC}=0.0138$ and $\\alpha=0.819$"
            },
            {
              "pts": 1,
              "item": "$\\alpha=0.769$ at the second level"
            },
            {
              "pts": 1,
              "item": "Weights $(0.436,0.194,0.190,0.181)$"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "The true portfolio volatilities are: HRP-bisection 11.45%, HRP-tree 11.50%, IVP 11.17%, GMV 9.17% (GMV weights $(1.15,-0.12,-0.14,0.11)$). Interpret: what did bisection do to the cluster structure, why does neither HRP variant beat IVP here, and what is HRP's actual case?",
          "hints": [
            "Compare $D$'s weight across methods."
          ],
          "solution": "<p>Bisection cut the $\\{A,B,C\\}$ cluster and paired $C$ with the unrelated $D$, because it splits list positions, not tree nodes. Here that happened to matter little. Both HRP variants give the diversifier $D$ more weight (0.12 or 0.18) than IVP (0.086) and GMV (0.107): cluster-level risk parity over-allocates to an isolated high-volatility asset. With the <em>true</em> covariance there is no estimation error to protect against, so the optimiser wins (9.2%), and even IVP beats HRP. HRP's case is robustness: it never inverts $\\Sigma$, keeps weights positive and stable, and confines estimation error within branches. Its advantage appears out of sample, under noisy estimates, not in-sample with known $\\Sigma$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Bisection cuts the cluster (splits positions, not nodes)"
            },
            {
              "pts": 1,
              "item": "$D$ over-allocated relative to IVP and GMV; with true $\\Sigma$, optimisation wins"
            },
            {
              "pts": 1,
              "item": "HRP's real benefit is robustness to estimation error"
            }
          ]
        }
      ],
      "takeaway": "HRP is cluster-level inverse-variance allocation. With a known covariance it is neither optimal nor necessarily better than IVP; it earns its keep only when estimation noise is large."
    },
    {
      "id": "fml-portfolio-ml-x4",
      "title": "Ledoit–Wolf intensity from first principles, and what it does to the market mode",
      "points": 12,
      "difficulty": 3,
      "source": {
        "label": "Ledoit & Wolf (2004), A Well-Conditioned Estimator for Large-Dimensional Covariance Matrices, Journal of Multivariate Analysis 88(2)",
        "url": "https://doi.org/10.1016/S0047-259X(03)00096-4",
        "relation": "motivated by"
      },
      "stem": "<p>Returns $x_t\\sim N(0,\\Sigma)$ IID with known zero mean, $t=1,\\dots,T$, and $S=\\frac1T\\sum_tx_tx_t'$. Consider $\\hat\\Sigma_\\delta=\\delta\\mu I+(1-\\delta)S$ with $\\mu=\\operatorname{tr}\\Sigma/N$ treated as known, and Frobenius loss $\\lVert\\hat\\Sigma_\\delta-\\Sigma\\rVert_F^2$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that the expected loss is minimised at $\\delta^*=\\dfrac{a}{a+b}$, with $a=E\\lVert S-\\Sigma\\rVert_F^2$ and $b=\\lVert\\Sigma-\\mu I\\rVert_F^2$.",
          "hints": [
            "Write $\\hat\\Sigma_\\delta-\\Sigma=(1-\\delta)(S-\\Sigma)+\\delta(\\mu I-\\Sigma)$."
          ],
          "solution": "<p>$\\hat\\Sigma_\\delta-\\Sigma=(1-\\delta)(S-\\Sigma)+\\delta(\\mu I-\\Sigma)$. Since $E[S]=\\Sigma$, the cross term $2\\delta(1-\\delta)\\langle E[S-\\Sigma],\\mu I-\\Sigma\\rangle$ vanishes, so</p>$$E\\lVert\\hat\\Sigma_\\delta-\\Sigma\\rVert^2=(1-\\delta)^2a+\\delta^2b.$$<p>Its derivative is $-2(1-\\delta)a+2\\delta b=0$, so $\\delta^*=a/(a+b)$. It is a minimum because the loss is convex in $\\delta$. This is a bias–variance trade-off: $a$ is the estimation variance and $b$ is the target's bias.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Decomposition into the two terms"
            },
            {
              "pts": 1,
              "item": "Cross term vanishes because $E[S]=\\Sigma$"
            },
            {
              "pts": 1,
              "item": "$(1-\\delta)^2a+\\delta^2b$"
            },
            {
              "pts": 1,
              "item": "$\\delta^*=a/(a+b)$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Show that $a=\\frac1T\\left(\\operatorname{tr}\\Sigma^2+(\\operatorname{tr}\\Sigma)^2\\right)$. Check it against the MP second moment when $\\Sigma=I$.",
          "hints": [
            "Isserlis: $E[x_ix_jx_kx_l]=\\Sigma_{ij}\\Sigma_{kl}+\\Sigma_{ik}\\Sigma_{jl}+\\Sigma_{il}\\Sigma_{jk}$."
          ],
          "solution": "<p>$\\operatorname{Var}(x_ix_j)=E[x_i^2x_j^2]-\\Sigma_{ij}^2=\\Sigma_{ii}\\Sigma_{jj}+2\\Sigma_{ij}^2-\\Sigma_{ij}^2=\\Sigma_{ii}\\Sigma_{jj}+\\Sigma_{ij}^2$. Averaging $T$ IID terms gives $\\operatorname{Var}(S_{ij})=(\\Sigma_{ii}\\Sigma_{jj}+\\Sigma_{ij}^2)/T$. Summing over $i,j$: $a=\\frac1T\\left((\\operatorname{tr}\\Sigma)^2+\\operatorname{tr}\\Sigma^2\\right)$.</p>\n<p>Check with $\\Sigma=I$: $\\frac1NE\\operatorname{tr}S^2=\\frac1N(\\lVert I\\rVert^2+a)=1+\\frac{N+1}T\\approx1+\\frac1q$, which is the second moment of the MP law with $\\sigma^2=1$ and $q=T/N$ (its variance is $1/q$).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Isserlis gives $\\operatorname{Var}(x_ix_j)$"
            },
            {
              "pts": 1,
              "item": "Sum gives $a$"
            },
            {
              "pts": 1,
              "item": "MP check $1+(N+1)/T\\approx1+1/q$"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Evaluate $\\delta^*$ for $N=100$, $T=250$ and $\\Sigma=0.8I+0.2\\,\\mathbf{1}\\mathbf{1}'$ (an equicorrelated market with $\\rho=0.2$).",
          "hints": [
            "$\\operatorname{tr}\\Sigma^2=\\sum_{ij}\\Sigma_{ij}^2$."
          ],
          "solution": "<p>$\\operatorname{tr}\\Sigma=100$, so $\\mu=1$. $\\operatorname{tr}\\Sigma^2=100(1)+9900(0.04)=496$. $a=(496+10000)/250=41.98$ and $b=496-100^2/100=396$. So $\\delta^*=41.98/437.98=0.096$. A simulation (400 draws, grid search over $\\delta$) gives a minimiser of $0.095$ and $a=42.0$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$a=41.98$ and $b=396$"
            },
            {
              "pts": 1,
              "item": "$\\delta^*\\approx0.096$"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Critique: the true spectrum is $\\{20.8,0.8,\\dots,0.8\\}$. The sample top eigenvalue averages about 21.1, and the sample bulk spans about $[0.12,2.05]$. Where does linear shrinkage send each, and how does constant-residual MP denoising compare? What does this say about using Ledoit–Wolf for equity risk?",
          "hints": [
            "Linear shrinkage maps every eigenvalue by $\\lambda\\mapsto\\delta\\mu+(1-\\delta)\\lambda$."
          ],
          "solution": "<p>Linear shrinkage maps $\\lambda\\mapsto0.096+0.904\\lambda$. The market mode goes $21.1\\to19.2$, below the truth of 20.8 (about $-8\\%$): the signal is shrunk. The bulk goes $[0.12,2.05]\\to[0.20,1.95]$, still wildly dispersed around the true 0.8. One global intensity cannot both preserve a large signal eigenvalue and collapse the noise. Constant-residual denoising keeps $\\hat\\lambda_1$ and replaces the bulk by its mean, $(100-21.1)/99\\approx0.80$, which is nearly the truth. For equity books with a dominant market mode and a few sector modes, prefer targeted, nonlinear eigenvalue maps (MP clipping, nonlinear shrinkage) or a factor model. In practice LW also estimates $\\mu$, $a$ and $b$ from data, adding noise, and none of these methods fix the eigenvectors.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Market mode shrunk to about 19.2 (biased down)"
            },
            {
              "pts": 1,
              "item": "Bulk only mildly compressed: one intensity cannot fit both"
            },
            {
              "pts": 1,
              "item": "Denoising restores the bulk near 0.8; prefers nonlinear or targeted methods for equities"
            }
          ]
        }
      ],
      "takeaway": "Ledoit–Wolf's $\\delta^*$ is a variance/bias ratio. With a dominant market eigenvalue, the one linear intensity under-shrinks the noise and over-shrinks the signal, which is the motivation for nonlinear, eigenvalue-specific estimators."
    },
    {
      "id": "fml-portfolio-ml-x5",
      "title": "Detoning: when it changes the clusters and when it cannot",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "López de Prado (2020), Machine Learning for Asset Managers, ch. 2 (detoning) and ch. 4 (clustering)",
        "url": "https://doi.org/10.1017/9781108883658",
        "relation": "motivated by"
      },
      "stem": "<p>Detoning removes the top eigen-component of a correlation matrix and rescales to unit diagonal: $C_{\\text{det}}\\propto C-\\lambda_1u_1u_1'$. Sectors are $\\{1,2\\}$ and $\\{3,4\\}$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Let $C$ have within-sector correlation 0.7 and cross-sector correlation 0.4. Find its eigenvalues and top eigenvector, and the detoned, rescaled correlations.",
          "hints": [
            "Try the vectors $(1,1,1,1)/2$, $(1,1,-1,-1)/2$, $(1,-1,0,0)/\\sqrt2$."
          ],
          "solution": "<p>Eigenvalues: $1+0.7+2(0.4)=2.5$ with $u_1=(1,1,1,1)/2$; $1+0.7-0.8=0.9$ with $(1,1,-1,-1)/2$; and $1-0.7=0.3$ twice. $\\lambda_1u_1u_1'$ has every entry equal to $2.5/4=0.625$. Subtracting it gives diagonal $0.375$, within-sector $0.075$, cross-sector $-0.225$. Rescaled: within $0.2$, cross $-0.6$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Eigenvalues 2.5, 0.9, 0.3, 0.3"
            },
            {
              "pts": 1,
              "item": "Subtracts 0.625 from every entry"
            },
            {
              "pts": 1,
              "item": "Detoned correlations 0.2 and $-0.6$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Prove that whenever $u_1=\\mathbf 1/\\sqrt N$, detoning multiplies every $1-\\rho_{ij}$ by the same factor. Deduce what it does to the correlation distances $d_{ij}=\\sqrt{\\tfrac12(1-\\rho_{ij})}$ and to single- or average-linkage dendrograms. Verify with (a).",
          "hints": [
            "$\\tilde\\rho_{ij}=(\\rho_{ij}-\\lambda_1/N)/(1-\\lambda_1/N)$."
          ],
          "solution": "<p>With $u_1=\\mathbf 1/\\sqrt N$, $\\lambda_1u_1u_1'=(\\lambda_1/N)\\mathbf{11}'$, so every entry, including the diagonal, drops by $\\lambda_1/N$. Rescaling gives $\\tilde\\rho_{ij}=(\\rho_{ij}-\\lambda_1/N)/(1-\\lambda_1/N)$, hence</p>$$1-\\tilde\\rho_{ij}=\\frac{1-\\rho_{ij}}{1-\\lambda_1/N}.$$<p>So every distance is multiplied by the same constant $(1-\\lambda_1/N)^{-1/2}$. Single linkage depends only on the order of distances, and average linkage is invariant to a common scaling, so the dendrogram topology is unchanged. In (a): the distance ratio cross/within is $\\sqrt{0.6/0.3}=\\sqrt2$ before and $\\sqrt{1.6/0.8}=\\sqrt2$ after.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\tilde\\rho$ formula"
            },
            {
              "pts": 1,
              "item": "$1-\\tilde\\rho$ scales uniformly, so distances scale by a constant"
            },
            {
              "pts": 1,
              "item": "Dendrogram unchanged, verified with the $\\sqrt2$ ratio"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Now make betas heterogeneous: $\\rho_{ij}=b_ib_j+0.3\\cdot\\mathbb 1[\\text{same sector}]$ with $b=(0.9,0.5,0.9,0.5)$. Compute the raw correlations and the first pair single linkage merges. The detoned, rescaled matrix (computed numerically) has $\\tilde\\rho_{12}=\\tilde\\rho_{34}=0.29$, $\\tilde\\rho_{13}=-0.25$, $\\tilde\\rho_{24}=-0.61$ and $\\tilde\\rho_{14}=\\tilde\\rho_{23}=-0.83$. Which pairs merge first now?",
          "hints": [
            "Which pair has the largest raw correlation?"
          ],
          "solution": "<p>Raw: $\\rho_{12}=\\rho_{34}=0.45+0.3=0.75$, $\\rho_{13}=0.81$, $\\rho_{14}=\\rho_{23}=0.45$, $\\rho_{24}=0.25$. Single linkage first merges $\\{1,3\\}$, the two high-beta stocks from <em>different</em> sectors: the market tone masks the sectors. After detoning, the largest correlations are $\\tilde\\rho_{12}=\\tilde\\rho_{34}=0.29$, so $\\{1,2\\}$ and $\\{3,4\\}$ merge first. The sectors are recovered.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Raw correlations, with $\\{1,3\\}$ merged first (wrong)"
            },
            {
              "pts": 1,
              "item": "After detoning, $\\{1,2\\}$ and $\\{3,4\\}$ merge first"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Critique: give two limitations of detoning in this example or in general.",
          "hints": [
            "Compare $u_1$ with $b/\\lVert b\\rVert$. What is the rank of $C_{\\text{det}}$?"
          ],
          "solution": "<ul><li>The top eigenvector, $\\approx(0.55,0.44,0.55,0.44)$, is not the true loading direction $b/\\lVert b\\rVert=(0.62,0.34,0.62,0.34)$, because sector structure leaks into PC1. Detoning removes the market only partly and creates artificial negative correlations (down to $-0.83$). Regressing on an explicit market factor gives residual correlations of 0.79 within and 0 across sectors, a cleaner picture.</li>\n<li>$C-\\lambda_1u_1u_1'$ has rank $N-1$, so the detoned matrix is singular. It is for clustering, not for inversion in an optimiser. Also, with a flat market mode (part b), detoning is useless for clustering.</li></ul>",
          "rubric": [
            {
              "pts": 1,
              "item": "PC1 differs from the factor loadings: partial removal and artificial negative correlations"
            },
            {
              "pts": 1,
              "item": "Singular (rank $N-1$): clustering only, not optimisation"
            }
          ]
        }
      ],
      "takeaway": "Detoning matters only when the market mode is not flat, that is, when beta dispersion makes high-beta names look alike across sectors. Then it can turn a wrong dendrogram into the right one, but the result is singular and only approximately \"market-free\"."
    },
    {
      "id": "fml-portfolio-ml-x6",
      "title": "In-sample and out-of-sample risk of the sample GMV portfolio",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "López de Prado (2020), Machine Learning for Asset Managers, ch. 2 (random matrix theory and covariance noise)",
        "url": "https://doi.org/10.1017/9781108883658",
        "relation": "motivated by"
      },
      "stem": "<p>$N$ assets, $T$ IID Gaussian observations, sample covariance $S$ (known zero mean), ratio $c=N/T\\lt 1$. The sample GMV portfolio is $\\hat w=S^{-1}\\mathbf1/(\\mathbf1'S^{-1}\\mathbf1)$, and $\\sigma^2_{\\min}=1/(\\mathbf1'\\Sigma^{-1}\\mathbf1)$ is the true minimum variance. You may use the MP inverse moments for $\\Sigma=I$: $\\frac1N\\mathbf1'S^{-1}\\mathbf1\\to\\frac1{1-c}$ and $\\frac1N\\mathbf1'S^{-2}\\mathbf1\\to\\frac1{(1-c)^3}$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Write the in-sample (predicted) variance $\\hat w'S\\hat w$ and the out-of-sample variance $\\hat w'\\Sigma\\hat w$ in terms of $S$ and $\\Sigma$. For $\\Sigma=I$, derive their limits relative to $\\sigma^2_{\\min}$. Argue that the ratios do not depend on $\\Sigma$.",
          "hints": [
            "For general $\\Sigma$, write $S=\\Sigma^{1/2}W\\Sigma^{1/2}$ with $W$ Wishart around $I$, and use the rotation invariance of $W$."
          ],
          "solution": "<p>$\\hat w'S\\hat w=1/(\\mathbf1'S^{-1}\\mathbf1)$ and $\\hat w'\\Sigma\\hat w=\\mathbf1'S^{-1}\\Sigma S^{-1}\\mathbf1/(\\mathbf1'S^{-1}\\mathbf1)^2$. For $\\Sigma=I$: $\\sigma^2_{\\min}=1/N$, the in-sample variance is $\\to(1-c)/N$, and the out-of-sample variance is $\\to N(1-c)^{-3}/(N^2(1-c)^{-2})=1/(N(1-c))$. So</p>$$\\frac{\\text{IS}}{\\sigma^2_{\\min}}\\to1-c,\\qquad\\frac{\\text{OOS}}{\\sigma^2_{\\min}}\\to\\frac{1}{1-c}.$$<p>For general $\\Sigma$, with $a=\\Sigma^{-1/2}\\mathbf1$, both expressions become $a'W^{-1}a$ and $a'W^{-2}a/(a'W^{-1}a)^2$. By rotation invariance these depend on $a$ only through $\\lVert a\\rVert^2=1/\\sigma^2_{\\min}$, so the same ratios hold. (A simulation with a one-factor $\\Sigma$, $N=250$, $T=500$ gives 0.498 and 1.99.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "IS and OOS expressions"
            },
            {
              "pts": 1,
              "item": "IS ratio $1-c$"
            },
            {
              "pts": 1,
              "item": "OOS ratio $1/(1-c)$"
            },
            {
              "pts": 1,
              "item": "Rotation-invariance argument for general $\\Sigma$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "A PM builds a GMV book on $N=250$ stocks from two years of daily data ($T=500$). The optimiser predicts 8% annualised volatility. What realised volatility should they expect, relative to the true minimum? How many years of data would bring the OOS variance within 10% of $\\sigma^2_{\\min}$?",
          "hints": [
            "$c=0.5$. Realised over predicted variance is $1/(1-c)^2$."
          ],
          "solution": "<p>$c=0.5$: IS $=0.5\\sigma^2_{\\min}$ and OOS $=2\\sigma^2_{\\min}$, so realised/predicted variance is 4 and volatility doubles: about 16%, against a true minimum of $8\\%\\times\\sqrt2\\approx11.3\\%$. Within 10%: $1/(1-c)\\le1.1$ requires $c\\le1/11$, i.e. $T\\ge11N=2750$ days, about 10.9 years. That is far longer than the relevant covariance stays stable.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Realised volatility $\\approx16\\%$ (variance ratio 4)"
            },
            {
              "pts": 1,
              "item": "True minimum $\\approx11.3\\%$"
            },
            {
              "pts": 1,
              "item": "$T\\ge2750$ days, $\\approx11$ years"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Explain the mechanism behind the in-sample/out-of-sample gap in one paragraph.",
          "hints": [
            "Which sample eigenvalues are biased, and where does the optimiser put weight?"
          ],
          "solution": "<p>Sample eigenvalues spread out around the truth (MP), and the smallest are biased toward zero. The optimiser loads on the directions that <em>look</em> least risky, which are exactly the ones whose variance was underestimated. In sample it therefore reports a variance lower than the true minimum; out of sample those directions revert to their true variance, and the portfolio pays for the noise it bought.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Smallest sample eigenvalues are biased low"
            },
            {
              "pts": 1,
              "item": "Optimiser selects those directions: under-prediction in sample, excess risk out of sample"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Critique: name three reasons the $1/(1-c)$ result is either optimistic or not the whole story for a real equity book, and give a remedy for each.",
          "hints": [
            "Stationarity, tails, constraints and structure."
          ],
          "solution": "<ul><li><b>Non-stationarity.</b> Lengthening $T$ to shrink $c$ brings in stale correlations, so the real trade-off is worse than $1/(1-c)$. Remedies: shrinkage or denoising instead of more data, factor models with shorter half-lives.</li>\n<li><b>Heavy tails and volatility clustering.</b> The effective sample size is lower, so the inflation exceeds $1/(1-c)$. Remedies: vol-standardise returns, use robust estimators.</li>\n<li><b>Structure and constraints are ignored.</b> A factor model has $O(NK)$ parameters, not $N^2/2$. Long-only or gross constraints act as shrinkage (Jagannathan–Ma). Linear or nonlinear shrinkage and MP denoising all reduce the gap. The result is the cost of using the raw sample covariance, not of optimisation itself.</li></ul>",
          "rubric": [
            {
              "pts": 1,
              "item": "Non-stationarity, with a remedy"
            },
            {
              "pts": 1,
              "item": "Tails / clustering, with a remedy"
            },
            {
              "pts": 1,
              "item": "Structure or constraints act as regularisation; the raw-$S$ caveat"
            }
          ]
        }
      ],
      "takeaway": "With raw sample covariance, the GMV portfolio's predicted variance is $(1-c)\\sigma^2_{\\min}$ and its realised variance is $\\sigma^2_{\\min}/(1-c)$. At $N/T=\\tfrac12$ the risk model is off by a factor of 2 in volatility."
    }
  ]
}
);
