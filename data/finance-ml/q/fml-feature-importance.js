LAB.extend("fml-feature-importance", {
  "questions": [
    {
      "id": "fml-fi-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Fit OLS of $y$ on standardised features $x_1,\\dots,x_p$, with all variables centred. Let $\\mathrm{RSS}$ be the training mean squared residual, and let $\\mathrm{RSS}^*_j$ be the same quantity after randomly permuting the $N$ values of $x_j$ while keeping $\\hat\\beta$ fixed.</p>\n<ol>\n<li>Show that $\\mathbb{E}_P[\\mathrm{RSS}^*_j-\\mathrm{RSS}]=2\\hat\\beta_j^2$, and point out exactly where centring and the normal equations are used. Explain why the identity still holds approximately on an independent test set.</li>\n<li>Now take $y=x_1+\\varepsilon$ and add a near-duplicate $x_2=x_1+\\delta u$ with small $\\delta$. Compute the permutation importance of $x_1$, of $x_2$, and of the pair permuted jointly, for (i) a ridge fit whose penalty splits the coefficient evenly, and (ii) OLS, where $\\hat\\beta$ is unstable. Compare each with drop-and-refit (LOCO) importance.</li>\n<li>The module's cheatsheet says \"$X_2=X_1\\Rightarrow\\operatorname{MDA}_1\\approx\\operatorname{MDA}_2\\approx0$\". Under which definition of importance is that exactly right, under which is it wrong, and in which direction does OLS err?</li>\n</ol>",
      "whyItMatters": "\"MDA erases substitutes\" is usually learned as a slogan. The algebra shows it is true for refit-based importance, and false, sometimes in the opposite direction, for permuting a fitted model. That changes how you should read every MDA bar chart.",
      "hints": [
        "Write the permuted residual as $r_i-\\hat\\beta_j(x_{\\pi(i)j}-x_{ij})$ and expand the square.",
        "Use $\\sum_i r_i x_{ij}=0$ (normal equations) and $\\mathbb{E}_P[x_{\\pi(i)j}]=\\bar x_j=0$, so the cross term vanishes and the square term has expectation $2\\hat\\beta_j^2$.",
        "For the duplicate case, permutation importance only sees the fitted coefficients. Plug in $(\\tfrac12,\\tfrac12)$ for ridge and $(1-c,\\,c)$ for OLS, where $\\operatorname{Var}(c)$ grows like $1/(N\\delta^2)$."
      ],
      "keyPoints": [
        "$\\mathrm{RSS}^*_j-\\mathrm{RSS}=-\\tfrac{2\\hat\\beta_j}{N}\\sum_i r_i(x_{\\pi(i)j}-x_{ij})+\\tfrac{\\hat\\beta_j^2}{N}\\sum_i(x_{\\pi(i)j}-x_{ij})^2$. The cross term vanishes by the normal equations and centring; the square term has permutation expectation 2.",
        "On a test set the cross term is $O_p(N^{-1/2})$ rather than zero, so the identity holds approximately, scaled by the test variance of $x_j$.",
        "Even split (ridge, or population OLS with correlation $c\\lt1$; compare Gregorutti et al., Prop. 3, $I=2(\\tau_0/(1-c+pc))^2$): each duplicate gets $1/2$ and the joint permutation gets 2. The individual importances sum to half the joint one. This is non-additivity, not erasure.",
        "OLS with near-duplicates: with $\\hat\\beta=(1-c,\\,c)$ and large $\\operatorname{Var}(c)$, the individual importances $2(1-c)^2$ and $2c^2$ can be far above 2. Permutation overstates both, while the joint importance stays near 2.",
        "\"MDA $\\approx0$ for duplicates\" is exactly right for drop-and-refit (LOCO) importance and wrong for permuting a fixed model. The gap between joint and summed individual importance is a usable substitution diagnostic."
      ],
      "followUps": [
        "Extend to a random forest with <code>max_features=1</code> on exact duplicates and an additive response. Argue that each copy's permutation importance is roughly a quarter of the joint importance, and check it by simulation.",
        "Use the joint-minus-sum gap to build substitution clusters directly from importance, instead of from feature correlations. When would the two clusterings differ?"
      ],
      "source": {
        "label": "Hastie, Tibshirani & Friedman (2009), ESL 2nd ed., exercise 15.7, adapted and extended; Gregorutti, Michel & Saint-Pierre (2017), Props. 2–3",
        "url": "https://doi.org/10.1007/978-0-387-84858-7",
        "relation": "adapted from"
      }
    },
    {
      "id": "fml-fi-q2",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Two literatures make apparently opposite claims about the permutation importance of correlated features.</p>\n<ul>\n<li>López de Prado (AFML ch. 8; MLAM ch. 6) warns that substitution makes MDA <em>understate</em> informative features that have correlated partners. Gregorutti et al. (2017) derive that, in a Gaussian linear model, the permutation importance of equicorrelated informative variables shrinks as the correlation and the group size grow.</li>\n<li>Strobl et al. (2008), Nicodemus et al. (2010) and Hooker et al. (2021) report that unconditional permutation importance <em>overstates</em> correlated predictors, including ones with a zero coefficient. Strobl et al. find the effect is strongest for small <code>mtry</code>, which is exactly the <code>max_features=1</code> setting AFML recommends to avoid masking.</li>\n</ul>\n<p>Reconcile the two:</p>\n<ol>\n<li>What estimand does each side have in mind (marginal or conditional null)?</li>\n<li>What is the role of how the fitted model allocates reliance across features, versus extrapolation off the data manifold?</li>\n<li>Predict, with reasons, the unconditional permutation importance of $X_4$ in Strobl's design ($\\beta_4=0$, but correlated 0.9 with $X_1$–$X_3$, which have $\\beta=5,5,2$) under a forest with <code>max_features=1</code>. How would it change under clustered (joint) permutation of $X_1$–$X_4$, and under conditional permutation?</li>\n</ol>",
      "whyItMatters": "An equity characteristic set is a web of correlated features. Whether MDA inflates or deflates a correlated characteristic decides which signals survive a research review.",
      "hints": [
        "Write down the null hypothesis that \"permute $X_j$ independently of everything else\" implicitly tests.",
        "Ask two separate questions: how much does the fitted model rely on $X_j$, and what happens to predictions at permuted points that never occur in the data?",
        "With <code>max_features=1</code>, a split on $X_4$ is often the best one available when $X_1$ is not drawn, because $X_4$ is a 0.9-correlated proxy."
      ],
      "keyPoints": [
        "Unconditional permutation tests the marginal null $X_j\\perp(Y,X_{-j})$. A correlated zero-coefficient feature violates it through $X_{-j}$, so it is \"important\" by that definition. Conditional permutation tests $X_j\\perp Y\\mid X_{-j}$.",
        "Overstatement comes from two things: the fitted model genuinely uses the correlated feature (small mtry forces splits on proxies), and permuted rows fall off the manifold, where the model's response can be extreme.",
        "Understatement comes from reliance being split across substitutes (Gregorutti: $I=2(\\tau_0/(1-c+pc))^2$ in the equicorrelated linear case) and, for refit-based importance, from the model rerouting through the partner.",
        "Both claims hold in different regimes. Small mtry plus a correlated zero-coefficient feature inflates that feature; many near-equal informative substitutes dilute one another.",
        "For $X_4$: clearly positive unconditional importance, largest at small mtry (Strobl et al., Fig. 3). Joint permutation of $X_1$–$X_4$ gives the block a large score and sidesteps who gets the credit. Conditional permutation pushes $X_4$ towards zero."
      ],
      "followUps": [
        "Design one synthetic experiment with three dials (correlation, number of substitutes, mtry) that maps out where each side's claim holds.",
        "In equity data, which characteristic pairs behave like Strobl's $X_4$ (correlated but causally inert), and which like Gregorutti's equicorrelated informative group?"
      ],
      "source": {
        "label": "Published debate: Strobl et al. (2008), Nicodemus et al. (2010) and Hooker et al. (2021) versus López de Prado (AFML ch. 8; MLAM ch. 6) and Gregorutti et al. (2017)",
        "url": "https://doi.org/10.1186/1471-2105-9-307",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Permutation importance understates correlated informative features: substitutes share or absorb the credit, so a real signal can vanish from the ranking.",
          "refs": [
            {
              "label": "López de Prado (2020) — Machine Learning for Asset Managers, ch. 6 (Feature Importance Analysis)",
              "url": "https://doi.org/10.1017/9781108883658"
            },
            {
              "label": "Gregorutti, Michel & Saint-Pierre (2017) — Correlation and variable importance in random forests",
              "url": "https://doi.org/10.1007/s11222-016-9646-1"
            }
          ]
        },
        {
          "position": "Unconditional permutation importance overstates correlated features, including inert ones, because it tests a marginal null and forces extrapolation off the data manifold.",
          "refs": [
            {
              "label": "Strobl, Boulesteix, Kneib, Augustin & Zeileis (2008) — Conditional variable importance for random forests",
              "url": "https://doi.org/10.1186/1471-2105-9-307"
            },
            {
              "label": "Nicodemus, Malley, Strobl & Ziegler (2010) — The behaviour of random forest permutation-based variable importance measures under predictor correlation",
              "url": "https://doi.org/10.1186/1471-2105-11-110"
            },
            {
              "label": "Hooker, Mentch & Zhou (2021) — Unrestricted permutation forces extrapolation: variable importance requires at least one more model, or there is no free variable importance",
              "url": "https://doi.org/10.1007/s11222-021-10057-z"
            }
          ]
        }
      ]
    },
    {
      "id": "fml-fi-q3",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Take $f(x)=\\beta_1x_1+\\beta_2x_2$, where $(x_1,x_2)$ is standard bivariate normal with correlation $\\rho$.</p>\n<ol>\n<li>Derive the interventional SHAP values and the observational (conditional-expectation) SHAP values. Show that with $\\beta_2=0$, the observational version gives $x_2$ a nonzero attribution of $\\tfrac{\\rho}{2}\\beta_1x_2$.</li>\n<li>Chen, Janizek, Lundberg &amp; Lee (2020) frame the choice as \"true to the model\" versus \"true to the data\". Janzing et al. (2020) argue the interventional version is the causally correct way to explain a model. Aas et al. (2021) and Frye et al. (2021) argue for conditional, on-manifold value functions. For each of three equity-quant uses, choose a side and defend it: (a) explaining to a PM a deployed model's position in one stock; (b) auditing whether a model relies on a characteristic that is banned or about to become unavailable; (c) discovering which characteristics carry information about returns.</li>\n<li>Explain why neither choice tells you whether a feature improves out-of-sample loss.</li>\n</ol>",
      "whyItMatters": "SHAP plots are the default explanation format in model reviews. Choosing the value function without knowing the question being asked produces confident attributions to the wrong feature.",
      "hints": [
        "Compute $v(S)$ for $S=\\varnothing,\\{1\\},\\{2\\},\\{1,2\\}$ under each value function, then average the marginal contributions over the two orderings.",
        "For the observational case you need $\\mathbb{E}[x_2\\mid x_1]=\\rho x_1$, so $v(\\{1\\})=(\\beta_1+\\rho\\beta_2)x_1$.",
        "Classify each use case by asking: is the question about $f$, or about the joint distribution of $(X,Y)$?"
      ],
      "keyPoints": [
        "Interventional: $\\phi_j=\\beta_j(x_j-\\mathbb{E}x_j)$ for a linear model, independent of $\\rho$. Features the model does not use get zero.",
        "Observational: $\\phi_1=\\beta_1x_1+\\tfrac{\\rho}{2}(\\beta_2x_1-\\beta_1x_2)$. With $\\beta_2=0$, $\\phi_2=\\tfrac{\\rho}{2}\\beta_1x_2\\ne0$.",
        "Uses (a) and (b) ask about the function, so use interventional SHAP (true to the model). Use (c) asks about the data, so observational SHAP fits better, but a correlated proxy then gets credit, so pair it with conditional or knockoff-style tests.",
        "Interventional SHAP evaluates $f$ at off-manifold points, as naive permutation does. Observational SHAP needs a conditional model of the features, which is hard to estimate in high dimensions and in non-stationary data.",
        "Efficiency decomposes $f(x)-\\mathbb{E}f$, not the loss. A feature can have large $|\\phi|$ and zero or negative purged MDA, so predictive value needs a loss-based measure (purged MDA, LOCO)."
      ],
      "followUps": [
        "For a gradient-boosted model on 100 correlated characteristics, which estimator of observational SHAP would you trust (for example the Gaussian or copula approaches in Aas et al.)? How would you validate it on a synthetic panel where the truth is known?",
        "Construct a model in which the interventional and observational global importance rankings are exactly reversed."
      ],
      "source": {
        "label": "Chen, Janizek, Lundberg & Lee (2020) — True to the Model or True to the Data?",
        "url": "https://arxiv.org/abs/2006.16234",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Interventional SHAP ('true to the model'): attribute only through the features the function actually uses; this is the causally correct way to explain a model.",
          "refs": [
            {
              "label": "Janzing, Minorics & Blöbaum (2020) — Feature relevance quantification in explainable AI: A causal problem",
              "url": "https://proceedings.mlr.press/v108/janzing20a.html"
            },
            {
              "label": "Chen, Janizek, Lundberg & Lee (2020) — True to the Model or True to the Data?",
              "url": "https://arxiv.org/abs/2006.16234"
            }
          ]
        },
        {
          "position": "Observational / on-manifold SHAP ('true to the data'): respect the feature distribution and avoid evaluating the model at impossible points.",
          "refs": [
            {
              "label": "Aas, Jullum & Løland (2021) — Explaining individual predictions when features are dependent: More accurate approximations to Shapley values",
              "url": "https://doi.org/10.1016/j.artint.2021.103502"
            },
            {
              "label": "Frye, de Mijolla, Begley, Cowton, Stanley & Feige (2021) — Shapley explainability on the data manifold (ICLR 2021)",
              "url": "https://arxiv.org/abs/2006.01272"
            }
          ]
        },
        {
          "position": "Neither: Shapley-based attributions do not match what users need from feature importance, whichever value function is chosen.",
          "refs": [
            {
              "label": "Kumar, Venkatasubramanian, Scheidegger & Friedler (2020) — Problems with Shapley-value-based explanations as feature importance measures",
              "url": "https://arxiv.org/abs/2002.11097"
            }
          ]
        }
      ]
    },
    {
      "id": "fml-fi-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>Generate $n=5{,}000$ rows. One binary feature $D$ (think of a sector or index-membership flag) genuinely shifts the label: $y=\\mathbb{1}[0.3(D-\\tfrac12)+\\varepsilon\\gt0]$ with $\\varepsilon\\sim N(0,1)$. Add five continuous pure-noise features. Fit a 300-tree random forest with <code>max_features=1</code> on the first 4,000 rows and evaluate on the last 1,000.</p>\n<p>Before running anything, predict:</p>\n<ol>\n<li>the normalised MDI share of $D$ versus the average noise feature;</li>\n<li>the hold-out permutation importance (log-loss) of $D$ versus noise;</li>\n</ol>\n<p>both for <code>min_samples_leaf=1</code> and for <code>min_samples_leaf=100</code>. Also predict what happens with no signal (coefficient 0). Then explain the mechanism, and what it implies for a finance feature set that mixes regime flags with continuous characteristics.</p>",
      "whyItMatters": "Finance feature sets mix binary regime flags and categorical codes with continuous characteristics. MDI can rank a real flag below pure noise, so a bar chart can quietly remove the only genuine signal.",
      "hints": [
        "How many distinct split points can each feature offer a node? How many times can a binary feature be used along one root-to-leaf path?",
        "In fully grown trees, most of the total impurity reduction happens deep in the tree, fitting noise. Which features get the credit for that?",
        "Permutation importance on hold-out data rewards only splits that generalise."
      ],
      "keyPoints": [
        "Fully grown trees: MDI of the informative flag is about 0.02, against about 0.20 for each noise feature, so the only real signal ranks last (reference simulation, 10 seeds).",
        "With <code>min_samples_leaf=100</code>: flag MDI is about 0.25 against about 0.15 per noise feature. The ranking flips because leaves can no longer be purified by chopping up continuous noise.",
        "Hold-out log-loss permutation importance ranks the flag first in both settings (about 0.01–0.016 against about 0), and is about 0 for every feature when there is no signal.",
        "Mechanism: a binary feature offers one cut point and can be split at most once per path, while continuous noise offers thousands of cut points. In-sample impurity reduction from fitting noise goes to the continuous features (Strobl et al. 2007), and the effect grows with tree depth.",
        "Implication: never compare MDI across features of different cardinality, such as flags against characteristics. Use out-of-sample, loss-based importance, or constrain depth and report a null for each feature type."
      ],
      "followUps": [
        "Does the debiased MDI of Li et al. (2019), or an out-of-bag MDI, fix the ranking here? Predict first, then test.",
        "Replace the binary flag with a 10-level sector code encoded as an integer. Predict how the bias changes."
      ],
      "source": {
        "label": "Strobl, Boulesteix, Zeileis & Hothorn (2007) — Bias in random forest variable importance measures: Illustrations, sources and a solution",
        "url": "https://doi.org/10.1186/1471-2105-8-25",
        "relation": "motivated by"
      }
    },
    {
      "id": "fml-fi-q5",
      "type": "counterexample",
      "difficulty": 3,
      "prompt": "<p>Clustered MDA (MLAM ch. 6) clusters features by correlation distance and permutes each cluster jointly, so within-cluster substitutes cannot rescue the model. Construct three explicit counterexamples where it still misleads. For each, give the data-generating process, what clustered MDA reports, what the truth is, and a repair:</p>\n<ol>\n<li>redundancy that correlation cannot see (hint: signed versus absolute returns);</li>\n<li>dependence <em>between</em> clusters, so that jointly permuting one block creates off-manifold rows;</li>\n<li>a feature whose cluster membership flips between folds or seeds.</li>\n</ol>\n<p>Then say which of the three is most likely in a real equity characteristic set, and why.</p>",
      "whyItMatters": "Clustered MDA is the standard fix for substitution in this literature. Knowing where it breaks keeps it from becoming a new source of false confidence.",
      "hints": [
        "Correlation measures linear dependence only. Which common financial transformations destroy correlation but keep all the information?",
        "Joint permutation preserves dependence inside the block but not between blocks. What does that do to a row where value and profitability end up jointly implausible?",
        "Run the clustering on bootstrap resamples of the time axis and track which cluster each feature lands in."
      ],
      "keyPoints": [
        "(1) $r$ and $|r|$ (or $r^2$) are uncorrelated when $r$ is symmetric, so correlation-distance clustering separates them. If the label depends on volatility, and both $|r|$ and realised vol proxy it, permuting either cluster leaves a substitute in the other, so both look unimportant. Repair: use dependence measures such as mutual information or variation of information, or check clusters with joint-versus-sum importance gaps.",
        "(2) If the value and profitability clusters are correlated, permuting one block breaks the cross-cluster relation and creates implausible combinations. A nonlinear model can react wildly, inflating importance: the extrapolation critique of Hooker et al., at block level. Repair: residualise across clusters as MLAM suggests, or use conditional block permutation.",
        "(3) A feature correlated about equally with two clusters (a composite or bridging characteristic) is assigned arbitrarily, so its credit moves between clusters across folds and the cluster rankings become unstable. Repair: consensus clustering over resamples, or report the bridging feature on its own.",
        "Report stability next to clustered MDA: for example, the adjusted Rand index of clusterings across folds and Kendall's tau of cluster rankings.",
        "In equity sets, (2) and (3) are the most common: characteristic families are correlated with each other (value, profitability, investment), and composite signals bridge families."
      ],
      "followUps": [
        "Propose a clustering criterion based on importance itself (group features whose joint permutation importance exceeds the sum of their individual importances). Compare it with correlation clustering on the Chen–Zimmermann predictors."
      ],
      "source": {
        "label": "López de Prado (2020), Machine Learning for Asset Managers, ch. 6 (clustered feature importance), motivated by; Hooker, Mentch & Zhou (2021)",
        "url": "https://doi.org/10.1017/9781108883658",
        "relation": "motivated by"
      }
    },
    {
      "id": "fml-fi-q6",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>Model-X knockoffs (Candès et al. 2018) build synthetic copies $\\tilde X$ such that swapping any subset of pairs $X_j\\leftrightarrow\\tilde X_j$ leaves the joint distribution unchanged, and $\\tilde X\\perp Y\\mid X$. Feature statistics $W_j$ then give finite-sample false discovery rate (FDR) control. Group knockoffs (Dai &amp; Barber 2016) do the same for groups of features.</p>\n<ol>\n<li>Map clustered MDA onto group knockoffs. What plays the role of the group, of $\\tilde X$, of $W_j$, and of the selection threshold? What does clustered MDA lack that knockoffs supply?</li>\n<li>The model-X guarantee assumes i.i.d. rows $(X_i,Y_i)$ and a known feature distribution. List exactly where an overlapping-label, serially dependent, non-stationary financial panel violates each assumption.</li>\n<li>HMM knockoffs (Sesia, Sabatti &amp; Candès 2019) handle Markov-structured dependence <em>across features</em>. Explain why that is not the same as dependence <em>across rows</em>. Propose a practical compromise for financial data (for example, subsampling to non-overlapping labels, or building knockoffs within date blocks), and say what it costs in power.</li>\n</ol>",
      "whyItMatters": "Clustered MDA gives rankings without error control. Knockoffs are the main statistical route to a list of feature clusters with a guaranteed false discovery rate, provided their assumptions can be made to fit financial data.",
      "hints": [
        "List the three ingredients of the knockoff filter (knockoff variables, feature statistic, data-dependent threshold), and find the closest analogue of each in clustered MDA.",
        "Exchangeability is a statement about the distribution of a single row. What extra assumption makes the rows of the dataset behave collectively?",
        "If you keep only every $h$-th date, the label windows are roughly independent. What is the effective sample size then?"
      ],
      "keyPoints": [
        "Mapping: a cluster is a group. Joint permutation is a crude knockoff that keeps within-group dependence but not cross-group dependence, and it is not exchangeable with the original. The clustered MDA score plays the role of $W$, and \"2 standard errors above zero\" plays the role of the knockoff+ threshold, but with no FDR control.",
        "Knockoffs supply a null that is valid conditional on the other features (exchangeability). That addresses both substitution and the extrapolation critique, and it comes with a finite-sample FDR guarantee across clusters.",
        "Violations: rows are serially dependent (overlapping labels, persistent features); the feature distribution is unknown and drifts; and rows from the same date are dependent across the cross-section. The guarantee does not hold as stated.",
        "HMM knockoffs model dependence among the coordinates of $X$ within a row (for example along a genome), not dependence between rows. Row dependence needs blocking or subsampling.",
        "Compromise: build knockoffs on non-overlapping label dates (every $h$-th date) or within date blocks, refitting per fold. This cuts the effective sample size by roughly the average-uniqueness factor, which lowers power."
      ],
      "followUps": [
        "Gaussian or deep knockoffs need a model for $P(X)$. On a characteristic panel, would you fit it per date (cross-section) or pooled over time, and what does each choice assume?"
      ],
      "source": {
        "label": "Candès, Fan, Janson & Lv (2018) — Panning for gold: model-X knockoffs; Dai & Barber (2016) — The knockoff filter for FDR control in group-sparse and multitask regression; Sesia, Sabatti & Candès (2019) — Gene hunting with hidden Markov model knockoffs",
        "url": "https://doi.org/10.1111/rssb.12265",
        "relation": "motivated by"
      }
    },
    {
      "id": "fml-fi-q7",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>AFML exercise 8.4 compares importance computed separately on 10 sub-datasets and then averaged (\"parallelized\") with importance computed once on the stacked data, and asks what causes the discrepancy and which is more reliable. In synthetic data the sub-datasets are identically distributed. In a real cross-section they are not.</p>\n<p>Design a study on the Chen–Zimmermann open-source predictor data (or any public characteristic panel) that answers this question: is the importance of a feature cluster <em>homogeneous</em> across size buckets and across decades, or does pooling hide offsetting effects?</p>\n<p>Constraints: purged, date-blocked folds; at most 200 model fits in total; and the output must separate genuine heterogeneity from estimation noise. Specify the groups, the importance estimator, the null distribution for \"no heterogeneity\", the test statistic, and how you would report the results.</p>",
      "whyItMatters": "A characteristic that matters only in small caps, or only before 2005, looks unimportant in a pooled analysis. A characteristic whose importance differs across groups only by noise looks heterogeneous in a split analysis. You need a test that tells the two apart.",
      "hints": [
        "Smaller sub-datasets give noisier importances. Before calling a difference heterogeneity, ask what dispersion noise alone would produce.",
        "Meta-analysis has a standard tool for asking whether $k$ estimates are consistent with one common value.",
        "Permuting group labels across stocks within each date keeps the cross-sectional structure but destroys any real group-specific effect."
      ],
      "keyPoints": [
        "There are three sources of parallelized-versus-stacked discrepancy: estimation noise (smaller samples per group), genuine heterogeneity of the feature–label relation, and the stacked model's ability to learn interactions with group identity.",
        "Estimator: purged clustered MDA with log-loss on date-blocked folds, computed per group with a model fitted on that group, and on the stack both with and without group indicators.",
        "Null of homogeneity: permute group labels across stocks within dates (or bootstrap dates), then recompute the per-group importances. Compare the observed between-group dispersion with the null dispersion, using a Cochran's Q or random-effects style statistic built on fold-based standard errors.",
        "Budget, for example: 3 size buckets × 3 decades × 5 folds = 45 fits, plus 10 stacked fits, plus the permutation nulls. Permutation importance reuses fitted models, but each group relabelling needs refits, so cap the number of null draws to stay under 200 fits.",
        "Report: per-group importances with standard errors, the heterogeneity statistic and p-value for each cluster, and the stacked model with group interactions. Flag clusters whose pooled importance is near zero while their per-group importances have opposite signs."
      ],
      "followUps": [
        "If a cluster matters only in small caps, how would you check that this is not just a liquidity or transaction-cost artefact before building on it?"
      ],
      "source": {
        "label": "López de Prado (2018), Advances in Financial Machine Learning, ch. 8, exercise 8.4 (parallelized vs stacked feature importance), adapted and extended",
        "url": "",
        "relation": "adapted from"
      }
    },
    {
      "id": "fml-fi-q8",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>Consider this causal graph for one stock-month:</p>\n<ul>\n<li>profitability $P$ causes the next-month return $R$, and so does firm size $S$;</li>\n<li>analyst coverage $A$ is caused by both $P$ and $S$, but has no effect on $R$;</li>\n<li>a \"news sentiment\" feature $N$, stamped at month end, is actually measured over a window that overlaps the first days of the label window, so it is partly caused by $R$.</li>\n</ul>\n<p>You fit a forest on $(P,A,S,N)$ to predict $R$.</p>\n<ol>\n<li>Rank, with reasons, how purged MDA, SFI and interventional SHAP would order the four features. Which ordering, if any, matches the causal effects?</li>\n<li>Classify each feature as a cause, a descendant of causes (proxy), or a leakage variable. Which would still matter under an intervention $do(P)$?</li>\n<li>Connect this to López de Prado (2023): what extra assumptions turn \"important\" into \"causal\", and what natural experiment could supply evidence for coverage or size?</li>\n</ol>",
      "whyItMatters": "Importance maps are routinely read as economic stories. This example shows the three ways that reading fails at once: leakage, proxies and substitution.",
      "hints": [
        "Start with $N$: when is it measured, relative to the label window?",
        "Is $A$ a cause of $R$, an effect of the causes of $R$, or both? What does SFI measure for such a variable?",
        "Importance answers \"what does the model need in order to predict $R$ from observational data?\". Causation asks \"what happens to $R$ under $do(P)$?\". Which assumptions bridge the two?"
      ],
      "keyPoints": [
        "$N$ dominates every importance measure because it is partly a function of the label (timestamp leakage), even though intervening on $N$ has no effect on $R$. Purging cannot fix a feature measured after the label starts; only point-in-time timestamps can.",
        "$A$ has no causal effect but positive SFI, because it proxies $P$ and $S$. Its MDA and SHAP depend on how the model splits reliance between $A$ and its parents (substitution).",
        "$P$ and $S$ are the causal parents, and they confound the $A$–$R$ association. None of the importance measures estimates the size of the effect of $do(P)$ on $\\mathbb{E}[R]$.",
        "Turning importance into causation needs a graph plus an identification strategy: an adjustment set, an instrument, or a natural experiment such as index reconstitutions that shift coverage and ownership.",
        "Practical lesson: audit feature timestamps against label start times, and treat importance as hypothesis generation for causal factor research."
      ],
      "followUps": [
        "Index reconstitutions change analyst coverage and ownership for some firms for reasons unrelated to fundamentals. Sketch how you would use one to test whether coverage has a causal effect on returns, and what importance analysis could add."
      ],
      "source": {
        "label": "López de Prado (2023) — Causal Factor Investing: Can Factor Investing Become Scientific?",
        "url": "https://doi.org/10.1017/9781009397315",
        "relation": "motivated by"
      }
    }
  ],
  "projects": [
    {
      "id": "fml-feature-importance-r1",
      "title": "Replicate Strobl et al. (2008) Figure 3: unconditional vs conditional permutation importance under correlation",
      "level": "replication",
      "hours": "8–14",
      "paper": {
        "label": "Strobl, Boulesteix, Kneib, Augustin & Zeileis (2008) — Conditional variable importance for random forests",
        "url": "https://doi.org/10.1186/1471-2105-9-307"
      },
      "goal": "Reproduce the simulation behind Figure 3: 12 Gaussian predictors, X1–X4 block-correlated at 0.9, coefficients (5, 5, 2, 0, −5, −5, −2, 0, 0, 0, 0, 0), comparing marginal (unconditional) and conditional permutation importance across mtry values. Then add the López de Prado view, clustered (joint) permutation of the correlated block, plus drop-and-refit (LOCO) importance, and pin down where 'overstate' and 'understate' each apply.",
      "data": "Fully synthetic, using the design in the open-access paper. Python (scikit-learn) or R (party::cforest, which the paper used). Public or personal resources only, never employer data or code.",
      "steps": [
        "Read Section 2 of the paper and record the design: 12 predictors; block correlation 0.9 among X1–X4; coefficients from Table 1; noise N(0, 0.5); 500 replications; cforest with default settings except mtry; conditioning set = variables with |r| ≥ 0.2 to the permuted one. The text leaves the sample size, the number of trees and whether 0.5 is a variance or a standard deviation unclear. Decide, document your choices, and run a sensitivity check.",
        "Implement marginal permutation importance (out-of-bag or hold-out, MSE-based) and conditional permutation importance (permute X_j within cells of a grid defined by split points or quantiles of the conditioning variables).",
        "Run mtry ∈ {1, 3, 8} (1 is shown in the paper) for 500 replications, or at least 100 with stated Monte Carlo error. Plot the median and interquartile range per variable, as in Figure 3.",
        "Add joint permutation of the block X1–X4 (clustered MDA) and LOCO (refit without X_j) for every variable.",
        "If you use scikit-learn rather than cforest, run the experiment with both bootstrap and subsampling-without-replacement forests, to separate algorithmic differences from replication error."
      ],
      "deliverables": [
        "Reproducible script with fixed seeds and a config file listing every assumed parameter.",
        "Your Figure 3 next to the paper's, plus an extended version that includes clustered and LOCO importance.",
        "Discrepancy write-up (1–2 pages): where your medians or orderings differ from the paper's, and which choice (forest implementation, sample size, noise scale, conditioning grid) explains each difference, backed by a sensitivity run.",
        "One-paragraph verdict connecting the results to the understate-versus-overstate debate."
      ],
      "acceptance": [
        "At mtry = 1, the marginal importance of X4 (zero coefficient, inside the correlated block) is clearly above that of the independent zero-coefficient variables X8–X12: the interquartile ranges do not overlap.",
        "The conditional importance of X4 is below its marginal importance at every mtry tested, and the gap is largest at mtry = 1, matching the paper's qualitative finding.",
        "Among X1, X2, X5 and X6 (all |β| = 5), marginal importance at mtry = 1 is higher for the correlated X1 and X2 than for the independent X5 and X6, in line with the paper's finding of a preference for correlated predictors. If this is not reproduced, the write-up explains why.",
        "LOCO importance of each of X1–X3 is below its marginal permutation importance, and joint block permutation importance exceeds the sum of the individual LOCO importances, which quantifies substitution.",
        "Monte Carlo uncertainty is reported for every plotted median."
      ],
      "extensions": [
        "Repeat with time-indexed overlapping labels and purged folds, to see whether serial dependence changes the conclusions.",
        "Add the debiased MDI of Li et al. (2019) and TreeSHAP to the same figure."
      ]
    }
  ],
  "problems": [
    {
      "id": "fml-feature-importance-x1",
      "title": "MDI by hand on a two-tree forest",
      "points": 8,
      "difficulty": 1,
      "source": {
        "label": "López de Prado (2018), AFML ch. 8 (mean decrease impurity)",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>A forest of two trees is grown to purity on 8 training events, 4 labelled up and 4 down. Features: $X_1,X_2,X_3$. Gini impurity $i=2p(1-p)$ for a node with up-fraction $p$.</p>\n<ul><li><b>Tree 1:</b> the root splits on $X_1$ into a left node of 5 events (1 up) and a pure right node of 3 up. The left node splits on $X_2$ into 4 down and 1 up.</li>\n<li><b>Tree 2:</b> the root splits on $X_3$ into two nodes of 4 events, with 3 up and 1 up. The left node splits on $X_1$ (3 up | 1 down); the right node splits on $X_2$ (1 up | 3 down).</li></ul>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute every weighted impurity decrease $\\frac{N_t}{N}\\Delta i(t)$, each feature's MDI averaged over the two trees, and the normalised shares.",
          "hints": [
            "$i(\\text{root})=0.5$, and a node with 1 up out of 5 has $i=0.32$."
          ],
          "solution": "<p><b>Tree 1.</b> Root: $0.5-\\tfrac58(0.32)-\\tfrac38(0)=0.30$ to $X_1$. Left node: $\\tfrac58\\,(0.32-0)=0.20$ to $X_2$.</p>\n<p><b>Tree 2.</b> Root: $0.5-\\tfrac12(0.375)-\\tfrac12(0.375)=0.125$ to $X_3$. Left node: $\\tfrac48(0.375)=0.1875$ to $X_1$. Right node: $0.1875$ to $X_2$.</p>\n<p>Averages: $X_1=(0.30+0.1875)/2=0.24375$, $X_2=(0.20+0.1875)/2=0.19375$, $X_3=0.0625$. They sum to $0.5$, so the normalised shares are $0.4875$, $0.3875$ and $0.125$. Each tree's total is $0.5$, so normalising per tree before averaging (as scikit-learn does) gives the same answer.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Tree-1 decreases 0.30 and 0.20"
            },
            {
              "pts": 1,
              "item": "Tree-2 decreases 0.125, 0.1875 and 0.1875"
            },
            {
              "pts": 1,
              "item": "Averages and normalised shares 0.4875 / 0.3875 / 0.125"
            },
            {
              "pts": 1,
              "item": "Notes that per-tree normalisation gives the same shares here (each tree sums to 0.5)"
            }
          ]
        },
        {
          "label": "b",
          "points": 2,
          "prompt": "Show that in any tree, the weighted decreases sum to $i(\\text{root})-\\sum_{\\text{leaves}}\\frac{N_\\ell}{N}i(\\ell)$. What does that imply for a tree grown to purity on pure-noise labels?",
          "hints": [
            "Write each $\\frac{N_t}{N}\\Delta i(t)$ out and watch the internal nodes cancel."
          ],
          "solution": "<p>$\\frac{N_t}{N}\\Delta i(t)=\\frac{N_t}{N}i(t)-\\frac{N_{t_L}}{N}i(t_L)-\\frac{N_{t_R}}{N}i(t_R)$. Summing over internal nodes, every internal non-root node appears once with $+$ (as a parent) and once with $-$ (as a child), so the sum telescopes to $i(\\text{root})-\\sum_\\ell\\frac{N_\\ell}{N}i(\\ell)$. Grown to purity, the leaf term is zero and the total is $i(\\text{root})$, whatever the labels. Pure noise therefore receives the full impurity budget, spread across features, and every feature used gets positive MDI.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Telescoping argument"
            },
            {
              "pts": 1,
              "item": "Pure leaves: total equals root impurity even for noise"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Interpret: what null line should be drawn on an MDI chart with $F$ features, and why is MDI unable to say a feature hurts out of sample?",
          "hints": [
            "MDI is computed on the training data only."
          ],
          "solution": "<p>With no signal and <code>max_features=1</code>, the budget is spread roughly equally, so the null share is about $1/F$ (here $1/3$). $X_3$, at 0.125, is below that line. MDI is an in-sample sum of nonnegative impurity reductions, so it can never be negative and never reflects out-of-sample damage. Purged MDA, which can go negative, is needed for that.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Null line $1/F$"
            },
            {
              "pts": 1,
              "item": "In-sample and nonnegative, so it cannot detect harm; MDA can"
            }
          ]
        }
      ],
      "takeaway": "MDI is a telescoping split of the root impurity. A tree grown to purity hands out the whole budget even on noise, so read MDI against the $1/F$ line and never as evidence of out-of-sample value."
    },
    {
      "id": "fml-feature-importance-x2",
      "title": "A suppressor that univariate screening throws away",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "López de Prado (2018), AFML ch. 8 (MDA, SFI)",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>Short-term reversal on the idiosyncratic component. Let $m$ be last week's market return and $u$ the stock's idiosyncratic return, independent with unit variance. Next week's return is $y=-u+e$, with $e$ independent and $\\operatorname{Var}(e)=3$. The researcher observes $x_1=m+u$ (the raw past return; all betas are 1) and $x_2=m$. All quantities are population values (infinite sample), and models are linear least squares.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Compute for $x_1$ and $x_2$: (i) SFI, defined as the $R^2$ of $y$ on that feature alone; (ii) LOCO, the drop in $R^2$ when the feature is removed from the joint OLS and the model refitted; (iii) MDA, the increase in expected squared error when the feature is replaced by an independent copy in the joint OLS model.",
          "hints": [
            "The joint OLS is exact: $-u=-x_1+x_2$.",
            "For a linear model $f=b'x$, permuting $x_j$ adds $b_j^2\\cdot2\\operatorname{Var}(x_j)$ plus a cross term that the normal equations kill."
          ],
          "solution": "<p>$\\operatorname{Var}(y)=4$. The joint OLS is $\\hat y=-x_1+x_2$, with $R^2=1/4$.</p>\n<p><b>SFI.</b> $\\operatorname{Cov}(x_1,y)=-1$ and $\\operatorname{Var}(x_1)=2$, so $R^2_1=1/(2\\cdot4)=0.125$. $\\operatorname{Cov}(x_2,y)=0$, so $R^2_2=0$.</p>\n<p><b>LOCO.</b> Dropping $x_1$ leaves $R^2=0$, so the drop is $0.25$. Dropping $x_2$ leaves $0.125$, so the drop is $0.125$.</p>\n<p><b>MDA.</b> The error after permutation is $(y-f)+b_j(x_j-x_j')$. Its expected square is $\\mathrm{MSE}+2b_j^2\\operatorname{Var}(x_j)+2b_j\\operatorname{Cov}(y-f,x_j)$, and the last term is 0 by the normal equations. So $x_1$: $2\\cdot1\\cdot2=4$; $x_2$: $2\\cdot1\\cdot1=2$. In units of $\\operatorname{Var}(y)$ that is 1.0 and 0.5. A simulation with $10^6$ rows reproduces every number.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "SFI 0.125 and 0"
            },
            {
              "pts": 1,
              "item": "Joint OLS coefficients $(-1,+1)$ with $R^2=0.25$"
            },
            {
              "pts": 1,
              "item": "LOCO 0.25 and 0.125"
            },
            {
              "pts": 1,
              "item": "MDA derivation, with the cross term zero by the normal equations"
            },
            {
              "pts": 1,
              "item": "MDA 4 and 2 (in MSE units)"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Interpret: why does $x_2$ have zero univariate information but positive joint importance? Which estimators see it, and what is the economic content?",
          "hints": [
            "$x_2$ is uncorrelated with $y$ but correlated with the noise in $x_1$."
          ],
          "solution": "<p>$x_2$ is a <em>suppressor</em>. It is useless alone, but it removes the market component that contaminates $x_1$, turning $x_1$ into the idiosyncratic return that actually predicts $y$. SFI is blind to this, because it never puts the two features together. LOCO and MDA both see it: removing or scrambling $x_2$ re-contaminates $x_1$. Economically, the reversal is in residual returns, and the market return is the hedge that exposes it. This is why industry and market returns belong in the feature set even when their own IC is zero.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Identifies the suppressor mechanism (removes noise from $x_1$)"
            },
            {
              "pts": 1,
              "item": "SFI misses it; LOCO and MDA capture it"
            },
            {
              "pts": 1,
              "item": "Economic reading: residual reversal and market adjustment"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Critique: a colleague keeps only features with a significant univariate IC, then fits the model. Quantify the loss here, and state when SFI-based screening is safe.",
          "hints": [
            "What is the $R^2$ of the model fitted after screening?"
          ],
          "solution": "<p>The screen drops $x_2$ (IC 0) and keeps $x_1$, so the fitted model reaches $R^2=0.125$ instead of $0.25$: half the predictable variance is lost. In Sharpe terms the attainable information ratio falls by a factor $\\sqrt2$. SFI screening is safe only when features act additively and are roughly uncorrelated (no suppression, no interactions). Otherwise screen with joint, out-of-sample measures (purged MDA, LOCO, or clustered MDA), or residualise the features first (here, use $x_1-x_2$).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$R^2$ falls from 0.25 to 0.125"
            },
            {
              "pts": 1,
              "item": "Square root of $R^2$ ratio: information ratio falls by $\\sqrt2$, i.e. economically material"
            },
            {
              "pts": 1,
              "item": "Condition for safety (additive, near-uncorrelated) or the fix (joint OOS importance / residualise)"
            }
          ]
        }
      ],
      "takeaway": "SFI is immune to substitution but blind to suppression and interaction. A zero-IC hedge variable can carry half of a residual signal's value."
    },
    {
      "id": "fml-feature-importance-x3",
      "title": "Why noise features win Gini splits: the null of MDI",
      "points": 14,
      "difficulty": 3,
      "source": {
        "label": "Strobl, Boulesteix, Zeileis & Hothorn (2007), Bias in random forest variable importance measures, BMC Bioinformatics 8:25",
        "url": "https://doi.org/10.1186/1471-2105-8-25",
        "relation": "motivated by"
      },
      "stem": "<p>Binary labels, Gini impurity $i=2p(1-p)$. A node with $n$ events is split into $n_L$ and $n_R$ events with up-fractions $p_L$ and $p_R$; $w_L=n_L/n$ and $w_R=n_R/n$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Prove that $\\Delta i=i(t)-w_Li(t_L)-w_Ri(t_R)=2w_Lw_R(p_L-p_R)^2$.",
          "hints": [
            "$p=w_Lp_L+w_Rp_R$, so the linear terms cancel."
          ],
          "solution": "<p>$\\Delta i=2(p-p^2)-2w_L(p_L-p_L^2)-2w_R(p_R-p_R^2)$. Since $p=w_Lp_L+w_Rp_R$, the linear terms cancel and $\\Delta i=2(w_Lp_L^2+w_Rp_R^2-p^2)$. Now</p>$$w_Lp_L^2+w_Rp_R^2-(w_Lp_L+w_Rp_R)^2=w_Lw_R(p_L-p_R)^2,$$<p>using $w_L+w_R=1$. So $\\Delta i=2w_Lw_R(p_L-p_R)^2$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Linear terms cancel through $p=w_Lp_L+w_Rp_R$"
            },
            {
              "pts": 2,
              "item": "Algebra down to $w_Lw_R(p_L-p_R)^2$"
            },
            {
              "pts": 1,
              "item": "Final identity stated"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Under the null, labels are IID Bernoulli($\\pi$) and independent of the feature, and the split point is fixed before seeing the labels. Show that $E[\\Delta i]=2\\pi(1-\\pi)/n$, independent of where the split is. Deduce that the MDI contribution of one null split, $\\frac{n}{N}E[\\Delta i]$, is the same at every depth, and that $n\\Delta i/i\\approx\\chi^2_1$.",
          "hints": [
            "$\\operatorname{Var}(p_L-p_R)=\\pi(1-\\pi)(1/n_L+1/n_R)$."
          ],
          "solution": "<p>$p_L$ and $p_R$ are independent sample means with mean $\\pi$, so $E[(p_L-p_R)^2]=\\pi(1-\\pi)\\frac{n}{n_Ln_R}$. Then</p>$$E[\\Delta i]=2\\frac{n_Ln_R}{n^2}\\cdot\\pi(1-\\pi)\\frac{n}{n_Ln_R}=\\frac{2\\pi(1-\\pi)}{n}=\\frac{i}{n}.$$<p>The MDI weight multiplies this by $n/N$, giving $i/N$ per null split at any depth. The standardised difference $(p_L-p_R)/\\sqrt{\\pi(1-\\pi)n/(n_Ln_R)}$ is approximately $N(0,1)$, so $n\\Delta i/i\\approx\\chi^2_1$, with mean 1. (A simulation with $n=50$, $\\pi=0.3$ confirms $E[\\Delta i]=0.0084=2\\pi(1-\\pi)/n$.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Variance of $p_L-p_R$"
            },
            {
              "pts": 1,
              "item": "$E[\\Delta i]=i/n$, independent of the split location"
            },
            {
              "pts": 1,
              "item": "Per-split MDI contribution $i/N$ at every depth"
            },
            {
              "pts": 1,
              "item": "$n\\Delta i/i\\approx\\chi^2_1$"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "A binary flag allows one split point. A continuous noise feature allows $n-1$, and the tree takes the best. Explain why $E[\\max_k n\\Delta i_k/i]\\gt 1$ and grows with $n$. Simulation gives about 4.9 for $n=200$ (4.5 for $n=100$, 5.6 for $n=1000$). In a stylised forest with <code>max_features=1</code>, where each of 6 features (1 flag, 5 continuous noise) is drawn equally often at every node, what is the flag's expected MDI share under no signal, compared with the naive null $1/6$?",
          "hints": [
            "The maximum of correlated $\\chi^2_1$ variables exceeds any one of them."
          ],
          "solution": "<p>Each threshold gives an approximately $\\chi^2_1$ statistic, and the best of $n-1$ correlated ones has a larger expectation than any single one. It grows slowly with $n$ (like $\\log\\log n$: a squared, standardised Brownian bridge maximised over more points). With <code>max_features=1</code> the feature at each node is random, so all features are chosen equally often, but a continuous feature extracts about 4.9 times the impurity per split. The flag's share is about</p>$$\\frac{1}{1+5\\times4.9}\\approx0.039,\\qquad\\text{versus }1/6\\approx0.167.$$<p>It is lower still in practice, because a flag cannot split again on a path where it has already been used. A genuinely informative regime flag can therefore look worse than noise.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Max over thresholds exceeds the single-split expectation and grows with $n$"
            },
            {
              "pts": 1,
              "item": "<code>max_features=1</code> equalises how often features are chosen, not their gains"
            },
            {
              "pts": 1,
              "item": "Share $\\approx0.04$ versus $1/6$"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Critique and repair: which of these reduce the bias, and which do not: (i) <code>min_samples_leaf</code> of 5% of the node; (ii) normalising MDI by the number of distinct values; (iii) purged out-of-sample MDA with log-loss; (iv) conditional inference trees (unbiased split selection)?",
          "hints": [
            "Ask whether each one removes the max-over-thresholds effect or only trims it."
          ],
          "solution": "<ul><li><b>(i)</b> Only trims the bias: it removes the edge thresholds, where the Brownian-bridge statistic explodes. Simulation for $n=200$: from 4.9 down to 4.5.</li>\n<li><b>(ii)</b> Ad hoc. The bias is not proportional to cardinality (it grows like $\\log\\log n$), so this over- or under-corrects.</li>\n<li><b>(iii)</b> Removes the bias. Importance is a held-out loss change, and a noise feature's in-sample split gains do not transfer, so its expected MDA is about 0 regardless of cardinality.</li>\n<li><b>(iv)</b> Removes the split-selection bias. Features are chosen by permutation-test $p$-values, which account for multiple thresholds (Strobl et al. 2007, via Hothorn et al.'s conditional inference trees).</li></ul>",
          "rubric": [
            {
              "pts": 1,
              "item": "(i) partial, (ii) not principled"
            },
            {
              "pts": 1,
              "item": "(iii) OOS MDA removes it, with the reason"
            },
            {
              "pts": 1,
              "item": "(iv) unbiased split selection via $p$-values"
            }
          ]
        }
      ],
      "takeaway": "A null split yields $E[\\Delta i]=i/n$, but the best of many thresholds yields several times that, so MDI systematically favours continuous features over flags. Held-out importance does not have this bias."
    },
    {
      "id": "fml-feature-importance-x4",
      "title": "Orthogonal features: substitution vanishes, but so can the signal",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "López de Prado (2018), AFML ch. 8 (orthogonal features)",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>Two standardised characteristics $x_1,x_2$ have correlation $\\rho=0.92$ (think of 12-1 and 6-1 momentum, or two stocks in the same industry). Consider two label models, each with independent noise $\\varepsilon$:</p>\n<ul><li><b>A:</b> $y=x_1+x_2+\\varepsilon$, with $\\operatorname{Var}(\\varepsilon)=3.84$.</li>\n<li><b>B:</b> $y=x_1-x_2+\\varepsilon$, with $\\operatorname{Var}(\\varepsilon)=0.16$.</li></ul>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Find the eigenvalues and eigenvectors of the correlation matrix, the principal components $P_1,P_2$ with their variances, and write $y$ in terms of the PCs for A and B.",
          "hints": [
            "For $\\begin{pmatrix}1&\\rho\\\\\\rho&1\\end{pmatrix}$, the eigenvectors are $(1,\\pm1)/\\sqrt2$."
          ],
          "solution": "<p>$\\lambda_1=1+\\rho=1.92$ with $v_1=(1,1)/\\sqrt2$, and $\\lambda_2=1-\\rho=0.08$ with $v_2=(1,-1)/\\sqrt2$. $P_1=(x_1+x_2)/\\sqrt2$ and $P_2=(x_1-x_2)/\\sqrt2$ are uncorrelated, with variances 1.92 and 0.08.</p>\n<p>A: $y=\\sqrt2P_1+\\varepsilon$. B: $y=\\sqrt2P_2+\\varepsilon$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Eigenvalues 1.92 and 0.08 with the eigenvectors"
            },
            {
              "pts": 1,
              "item": "PCs and their variances"
            },
            {
              "pts": 1,
              "item": "$y=\\sqrt2P_1+\\varepsilon$ (A) and $y=\\sqrt2P_2+\\varepsilon$ (B)"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Compute $R^2$ for A and B using both features. Apply the rule \"keep PCs up to 95% of variance\". What is kept, and what $R^2$ remains in each case?",
          "hints": [
            "$\\operatorname{Var}(x_1\\pm x_2)=2(1\\pm\\rho)$."
          ],
          "solution": "<p>A: $\\operatorname{Var}(x_1+x_2)=3.84$, so $R^2=3.84/(3.84+3.84)=0.5$. B: $\\operatorname{Var}(x_1-x_2)=0.16$, so $R^2=0.16/0.32=0.5$. PC1 explains $1.92/2=96\\%\\ge95\\%$, so only $P_1$ is kept. A keeps $R^2=0.5$; B drops to $R^2=0$. The whole signal sat in the discarded 4% direction.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$R^2=0.5$ in both cases"
            },
            {
              "pts": 1,
              "item": "95% rule keeps PC1 only"
            },
            {
              "pts": 1,
              "item": "After truncation $R^2$ is 0.5 for A and 0 for B"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Explain what the PCA basis does to substitution effects in case A, for MDI and MDA computed with a forest on raw features versus on PCs.",
          "hints": [
            "On raw features, the forest can route through either $x_1$ or $x_2$."
          ],
          "solution": "<p>On raw features, $x_1$ and $x_2$ are near-substitutes. MDI with <code>max_features=1</code> splits the credit roughly in half. MDA under-rates both, because permuting one leaves the other to carry the signal. On PCs, the signal is entirely in $P_1$ and $P_2$ is orthogonal noise, so all credit goes to $P_1$ and nothing can substitute for it. The ranking is clean, but it is over a rotated, less interpretable variable.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Raw: MDI halves and MDA understates through substitution"
            },
            {
              "pts": 1,
              "item": "PCs: all credit to $P_1$, no substitution"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Critique: AFML suggests checking that importance ranks agree with eigenvalue ranks (weighted Kendall's $\\tau$) as evidence against overfitting. What does that check conclude in case B? Give an equity example where alpha lives in low-variance directions, and say what to do instead.",
          "hints": [
            "In B, the most important PC has the smallest eigenvalue."
          ],
          "solution": "<p>In B the only important component has the smallest eigenvalue, so importance and eigenvalue ranks are perfectly inverted ($\\tau=-1$ with two components). The check would call it overfitting, yet the signal is real. Equity examples: a spread between two highly correlated momentum definitions; pairs or industry-relative signals (a stock versus its industry); and, generally, any residual or relative-value signal, which by construction lives orthogonal to the dominant common modes. Instead: do not truncate PCs by variance before measuring importance (or keep all of them); use clustered MDA on the raw features; and treat the $\\tau$ check as a prior, not a test.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\tau$ is negative and wrongly flags B"
            },
            {
              "pts": 1,
              "item": "Valid equity example (spread / relative value / residual signal)"
            },
            {
              "pts": 1,
              "item": "Remedy: no variance truncation, clustered MDA, or treat $\\tau$ as a prior"
            }
          ]
        }
      ],
      "takeaway": "PCA removes linear substitution, but \"small eigenvalue means noise\" is an assumption about where the alpha lives. Relative-value signals violate it by construction."
    },
    {
      "id": "fml-feature-importance-x5",
      "title": "Shapley values by hand, and why SHAP is not predictive value",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Lundberg & Lee (2017), A Unified Approach to Interpreting Model Predictions, NeurIPS",
        "url": "https://arxiv.org/abs/1705.07874",
        "relation": "motivated by"
      },
      "stem": "<p>Three independent features with means $\\mu=(1,1,2)$. The model is $f(x)=x_1x_2x_3$, explained at the point $x=(3,2,1)$ with interventional SHAP: $v(S)=E[f(x_S,X_{\\bar S})]$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 6,
          "prompt": "Tabulate $v(S)$ for all eight subsets. Compute $\\phi_1,\\phi_2,\\phi_3$ with Shapley weights $\\tfrac{|S|!(F-|S|-1)!}{F!}$, and check efficiency.",
          "hints": [
            "By independence, $v(S)=\\prod_{j\\in S}x_j\\prod_{j\\notin S}\\mu_j$.",
            "For $F=3$ the weights are $1/3$ for $|S|=0$, $1/6$ for $|S|=1$ and $1/3$ for $|S|=2$."
          ],
          "solution": "<p>$v(\\varnothing)=2$, $v(1)=6$, $v(2)=4$, $v(3)=1$, $v(12)=12$, $v(13)=3$, $v(23)=2$, $v(123)=6$.</p>\n<p>$\\phi_1=\\tfrac13(6-2)+\\tfrac16(12-4)+\\tfrac16(3-1)+\\tfrac13(6-2)=\\tfrac43+\\tfrac86+\\tfrac26+\\tfrac43=4.333$.</p>\n<p>$\\phi_2=\\tfrac13(4-2)+\\tfrac16(12-6)+\\tfrac16(2-1)+\\tfrac13(6-3)=0.667+1+0.167+1=2.833$.</p>\n<p>$\\phi_3=\\tfrac13(1-2)+\\tfrac16(3-6)+\\tfrac16(2-4)+\\tfrac13(6-12)=-0.333-0.5-0.333-2=-3.167$.</p>\n<p>Sum: $4.333+2.833-3.167=4=f(x)-E[f(X)]=6-2$. Efficiency holds. $x_3$ is below its mean, so it pulls the prediction down.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Correct $v(S)$ table"
            },
            {
              "pts": 3,
              "item": "Correct $\\phi_1,\\phi_2,\\phi_3$ with the weights applied"
            },
            {
              "pts": 1,
              "item": "Efficiency check: sum equals 4"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Now the truth is $y=x_1+\\varepsilon$, with $x_1,x_2,\\varepsilon$ independent $N(0,1)$, but an overfitted model is $\\hat f=x_1+0.8x_2$. Compute the global SHAP importances $E|\\phi_j|$, the population test MDA (squared error) of each feature, and the gain from dropping $x_2$.",
          "hints": [
            "For a linear model with independent features, $\\phi_j=b_j(x_j-\\mu_j)$, and $E|Z|=\\sqrt{2/\\pi}$."
          ],
          "solution": "<p>$E|\\phi_1|=\\sqrt{2/\\pi}=0.798$ and $E|\\phi_2|=0.8\\sqrt{2/\\pi}=0.638$. SHAP ranks $x_2$ a close second.</p>\n<p>Test error: $y-\\hat f=\\varepsilon-0.8x_2$, so $\\mathrm{MSE}=1.64$. Permuting $x_2$ gives the error $\\varepsilon-0.8x_2'$, which has the same distribution, so MDA$_2=0$. For $x_1$: MDA$_1=2b_1^2\\operatorname{Var}(x_1)+2b_1\\operatorname{Cov}(y-\\hat f,x_1)=2+0=2$. Dropping $x_2$ (coefficient set to 0) lowers the MSE to 1.00, a gain of 0.64. The feature SHAP calls important is actually harmful.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$E|\\phi|$ values 0.798 and 0.638"
            },
            {
              "pts": 1,
              "item": "MDA$_2=0$ with the reasoning"
            },
            {
              "pts": 1,
              "item": "MDA$_1=2$"
            },
            {
              "pts": 1,
              "item": "Dropping $x_2$ reduces MSE by 0.64"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Interpret: which quantity does interventional SHAP never use, and what does that imply for reporting SHAP beeswarms of trading models?",
          "hints": [
            "Look at the definition of $v(S)$."
          ],
          "solution": "<p>$v(S)$ involves only the model and the feature distribution, never the label $y$. SHAP measures how much a feature <em>moves the prediction</em>, not whether those moves are right. A beeswarm of an overfitted model looks just as confident as one of a good model. Report SHAP alongside a purged, label-based measure (MDA or LOCO) computed on out-of-fold predictions.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "SHAP never uses $y$"
            },
            {
              "pts": 1,
              "item": "Implication: pair it with purged label-based importance"
            }
          ]
        }
      ],
      "takeaway": "Shapley attributions add up exactly, but they describe the model, not the data. A noise feature the model leans on gets large SHAP and zero or negative predictive importance."
    },
    {
      "id": "fml-feature-importance-x6",
      "title": "Log-loss MDA on a tiny test fold",
      "points": 9,
      "difficulty": 2,
      "source": {
        "label": "López de Prado (2018), AFML ch. 8 (mean decrease accuracy)",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>A fitted logistic model has $p=\\sigma(1.5x_1+0.5x_2)$, where $\\sigma(z)=1/(1+e^{-z})$. A purged test fold contains four events:</p>\n<table><thead><tr><th>row</th><th>$x_1$</th><th>$x_2$</th><th>$y$</th></tr></thead><tbody>\n<tr><td>1</td><td>1</td><td>0</td><td>1</td></tr><tr><td>2</td><td>$-1$</td><td>1</td><td>0</td></tr><tr><td>3</td><td>1</td><td>$-1$</td><td>1</td></tr><tr><td>4</td><td>$-1$</td><td>0</td><td>0</td></tr></tbody></table>\n<p>The score is $S=-$(mean log-loss). The permutation used swaps rows $1\\leftrightarrow2$ and $3\\leftrightarrow4$ in the permuted column.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the base log-loss, then the MDA $S-S_{(j)}$ and the normalised MDA $(S-S_{(j)})/(S^{\\max}-S_{(j)})$ for $x_1$ and for $x_2$.",
          "hints": [
            "$\\sigma(1.5)=0.818$, $\\sigma(1)=0.731$, $\\sigma(2)=0.881$. $S^{\\max}=0$ for negative log-loss."
          ],
          "solution": "<p><b>Base:</b> $z=(1.5,-1,1,-1.5)$, $p=(0.818,0.269,0.731,0.182)$. All four are correct, with losses $(0.201,0.313,0.313,0.201)$, mean $0.257$.</p>\n<p><b>Permute $x_1$:</b> $x_1\\to(-1,1,-1,1)$, $z=(-1.5,2,-2,1.5)$, $p=(0.182,0.881,0.119,0.818)$. All wrong; losses $(1.701,2.127,2.127,1.701)$, mean $1.914$. MDA $=-0.257+1.914=1.657$. Normalised: $1.657/1.914=0.866$.</p>\n<p><b>Permute $x_2$:</b> $x_2\\to(1,0,0,-1)$, $z=(2,-1.5,1.5,-2)$, $p=(0.881,0.182,0.818,0.119)$, mean loss $0.164$. MDA $=-0.257+0.164=-0.093$. Normalised: $-0.093/0.164=-0.57$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Base log-loss 0.257"
            },
            {
              "pts": 1,
              "item": "$x_1$: permuted loss 1.914, MDA 1.657"
            },
            {
              "pts": 1,
              "item": "$x_1$ normalised 0.866"
            },
            {
              "pts": 1,
              "item": "$x_2$: MDA $-0.093$ (normalised $-0.57$)"
            }
          ]
        },
        {
          "label": "b",
          "points": 2,
          "prompt": "What is the accuracy-based MDA of each feature here? What happens to accuracy-based MDA when labels are 90/10 imbalanced and the model always predicts the majority class?",
          "hints": [
            "Count correct predictions before and after."
          ],
          "solution": "<p>$x_1$: accuracy goes from 1 to 0, so MDA $=1$. $x_2$: accuracy stays at 1, so MDA $=0$, although the log-loss moved. With a model that always predicts the majority class, permuting any column changes no prediction, so every accuracy-MDA is exactly 0. Log-loss still registers changes in the probabilities.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Accuracy MDA 1 and 0"
            },
            {
              "pts": 1,
              "item": "Imbalanced majority predictor: all accuracy MDAs are zero"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Interpret the negative MDA of $x_2$. Is it permutation noise, or does $x_2$ genuinely hurt on this fold? (The average of MDA$_2$ over all 24 permutations is $-0.047$.) What should a practitioner do with one small fold?",
          "hints": [
            "Look at the sign of $x_2$ for the $y=0$ and $y=1$ rows."
          ],
          "solution": "<p>On this fold, $x_2=+1$ for a down event and $-1$ for an up event: the opposite of the fitted positive coefficient. So the fold genuinely contradicts the model's use of $x_2$, and the average over all 24 permutations is also negative ($-0.047$). The single permutation exaggerated the effect ($-0.093$). Practice: repeat permutations within each fold, average across purged folds, report the mean with a standard error, and read a negative MDA that is significant across folds as \"the feature hurts out of sample\". The normalised MDA is hard to read when negative, so report raw score changes.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Fold contradicts the coefficient sign, so the effect is real here"
            },
            {
              "pts": 1,
              "item": "One permutation is noisy: average over permutations and folds, with an SE"
            },
            {
              "pts": 1,
              "item": "Significant negative MDA means harmful; normalisation is awkward when negative"
            }
          ]
        }
      ],
      "takeaway": "MDA in log-loss sees changes accuracy cannot, and it can be negative. On small folds, one permutation is a noisy draw, so average and attach standard errors before acting."
    }
  ]
}
);
