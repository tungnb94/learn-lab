LAB.extend("hds-dml", {
  "questions": [
    {
      "id": "hds-dml-q1",
      "type": "derive",
      "difficulty": 2,
      "prompt": "<p>The effect of the signal is not constant: $Y=\\theta(X)D+g_0(X)+U$ with $\\mathbb E[U\\mid X,D]=0$, $D=m_0(X)+V$ and $\\sigma_V^2(X)=\\mathbb E[V^2\\mid X]$. You run residual-on-residual regression with the correct functions $\\ell_0,m_0$.</p><ol><li>What number does it estimate?</li><li>$X$ takes two values with probability $\\frac12$. In state 1 $\\theta=1$ and $\\sigma_V=1$, in state 2 $\\theta=0$ and $\\sigma_V=2$. Compute the limit and compare it with the average effect.</li><li>Is the score still orthogonal? Is the robust standard error still right?</li><li>Which portfolio earns this weighted average?</li></ol>",
      "whyItMatters": "A pooled coefficient is an average with weights you did not choose. The weights favour the stocks and months in which the signal varies most.",
      "hints": [
        "Compute $\\ell_0(X)$ and then $Y-\\ell_0(X)$.",
        "$\\mathbb E[V\\cdot\\theta(X)V]=\\mathbb E[\\theta(X)\\sigma_V^2(X)]$.",
        "Define $\\theta_0$ as the limit and look at the new residual $U'=(\\theta(X)-\\theta_0)V+U$. Which of its properties did the proof use?"
      ],
      "keyPoints": [
        "$Y-\\ell_0=\\theta(X)V+U$, so the limit is $\\theta_0=\\mathbb E[\\theta(X)\\sigma_V^2(X)]/\\mathbb E[\\sigma_V^2(X)]$.",
        "$(1\\cdot1+0\\cdot4)/(1+4)=0.2$. The average effect is $0.5$.",
        "$U'=(\\theta(X)-\\theta_0)V+U$ has $\\mathbb E[U'\\mid X]=0$ and $\\mathbb E[U'V]=0$. The proofs of orthogonality and of the theorem used only these, so both survive, given the moment conditions. $\\mathbb E[U'\\mid X,D]=0$ fails, and it was not needed for this score.",
        "The portfolio with weights proportional to the residual signal $V$. It takes larger positions where $V$ varies more. Scaling $V$ by $1/\\sigma_V(X)$, or weighting observations by $1/\\sigma_V^2(X)$, changes the target; the latter gives the plain average."
      ],
      "followUps": [
        "Does the score with $g$ remain valid here? What is $g_0$ if the effect is not constant?",
        "The signal's cross-sectional dispersion is high in crises. What does pooling months do to the estimate?"
      ],
      "source": {
        "label": "CausalML book, ch. 9, §9.2 (Remark 9.2.2)",
        "url": "https://causalml-book.org/chapters/CausalML_chap_9.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-dml-q2",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>“Machine learning can handle many controls, so put in everything we have. An extra control costs a little variance but never adds bias.” Refute this twice, with numbers, and with unlimited data.</p><ol><li>A control that is a <em>consequence</em>: $D$ and $Y$ are independent standard normal, and $C=D+Y+e$ with $e$ standard normal. Find the coefficient of $D$ in the regression of $Y$ on $(D,C)$.</li><li>A signal measured with noise: $D=\\sqrt{0.9}\\,X+V$ with $X$ standard normal and $\\operatorname{Var}V=0.1$, and $Y=D+U$. You observe $D^*=D+\\nu$ with independent noise of variance $0.05$. Compare the coefficient of $D^*$ with and without the control $X$.</li><li>Which step of the identification result fails in each case?</li><li>Give one example of each kind from an equity data set.</li></ol>",
      "whyItMatters": "With learned controls it is technically easy to add hundreds of variables. The decision about which ones belong there is not statistical.",
      "hints": [
        "Write the best linear prediction with Frisch-Waugh-Lovell: residualise $D$ on $C$, or solve the two normal equations.",
        "Without the control the slope is $\\mathbb E[D^*Y]/\\mathbb E[D^{*2}]$. With it, replace $D^*$ by its residual $V+\\nu$.",
        "Which variables are known before the signal is formed?"
      ],
      "keyPoints": [
        "$\\mathbb E[DC]=1$, $\\mathbb E[YC]=1$, $\\mathbb E C^2=3$. The normal equations $a+b=0$, $a+3b=1$ give $a=-\\frac12$, $b=\\frac12$. The true effect is zero.",
        "Without control: $1/1.05=0.95$. With control: $0.1/(0.1+0.05)=0.67$. The control removes $90\\%$ of the signal and none of the measurement noise.",
        "In the first case $C$ depends on $Y$, so $D$ is not independent of $Y(d)$ given $C$. In the second the variable in the regression is not the $D$ that acts, so $\\mathbb E[U^*\\mid X,D^*]\\ne0$ for the new residual $U^*=U-\\nu$.",
        "Consequences: volume, analyst revisions or index membership recorded after the return window has begun. Noisy signals: sentiment scores, estimates from few filings, any signal whose residual after neutralisation is mostly error."
      ],
      "followUps": [
        "In the second example no confounder is present: $X$ affects $Y$ only through $D$. Add a direct effect of $X$ on $Y$. When is the biased long regression better than the biased short one?",
        "How would you detect from the data that the residual signal is mostly noise?"
      ],
      "source": {
        "label": "CausalML book, ch. 5, §5.2 (conditional ignorability)",
        "url": "https://causalml-book.org/chapters/CausalML_chap_5.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-dml-q3",
      "type": "predict",
      "difficulty": 3,
      "prompt": "<p>$X$ is uniform on $[-1,1]$, $m_0=g_0=\\sin3x$, $\\theta_0=1$, standard normal $U$ and $V$, $N=1000$. Both functions are learned by averaging over the $5$ nearest neighbours. You use the residual-on-residual estimator once with in-sample fits and once with five-fold cross-fitting.</p><ol><li>Predict the centre of the estimate in both cases.</li><li>The usual robust standard error averages about $0.032$ in both cases. Will the $95\\%$ interval cover in $95\\%$ of the samples? If not, name the term of the proof that is responsible.</li><li>Now $k_\\ell=5$ and $k_m=50$, in sample. What changes?</li><li>Someone concludes from part 1 that splitting is unnecessary if both learners overfit equally. What is right and what is wrong with that?</li></ol>",
      "whyItMatters": "A correct centre does not imply a correct standard error. The two failures come from different terms.",
      "hints": [
        "Use the ratio formulas of the lesson for the expectations of the numerator and the denominator.",
        "How large is $\\|\\Delta_m\\|^2$ for five neighbours? Is condition (A4) a good description of this sample?",
        "Look at $U_i\\Delta_m(X_i)$. Its variance is $\\sigma_U^2\\|\\Delta_m\\|^2$. Do two test points with common neighbours have independent terms?"
      ],
      "keyPoints": [
        "Both ratios are one: in sample $(1-\\frac15)/(1-\\frac15)$, separate $(1+\\frac15)/(1+\\frac15)$. The simulated means are $1.00$ and $1.00$.",
        "No. The simulated standard deviation is about $0.036$ and coverage about $91\\%$ in sample and $90\\%$ with cross-fitting. $\\|\\Delta_m\\|^2\\approx\\frac15$ is not small, so $c^*$ adds variance. Its terms are correlated between points that share neighbours, which the robust formula does not see.",
        "The numerator shrinks by $1-\\frac15$, the denominator only by $1-\\frac1{50}$: centre $0.82$, coverage near zero. With separate samples the centre is back at $1$ and coverage about $93\\%$.",
        "Right: equal shrinkage of both residuals cancels in the ratio. Wrong as a rule: it depends on identical learners and tuning, says nothing about the standard error, and tuning chooses different flexibility for returns and for signals because their predictability differs."
      ],
      "followUps": [
        "For which pairs $(k_\\ell,k_m)$ is the cross-fitted estimator biased, and which term of the exact bias formula is this?",
        "How do the answers change if $N$ is ten times larger and the numbers of neighbours stay the same?"
      ],
      "source": {
        "label": "DML, §1.1 (bias induced by overfitting)",
        "url": "https://arxiv.org/abs/1608.00060",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-dml-q4",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>You have $T=400$ observations and $p=150$ candidate controls for one coefficient of interest. Least squares with all controls is feasible. Should you use double selection by the lasso, or least squares with everything?</p><p>Take a side. Use the rate condition of the double lasso, the omitted variable bias from controls that neither lasso finds, and the cost in variance of keeping all controls.</p>",
      "whyItMatters": "This is the size of many macro-finance and factor-model problems. Here the asymptotic theory of the lasso and that of least squares are both stretched.",
      "hints": [
        "Least squares with $p$ controls inflates the variance by about $1/(1-p/T)$. How much is that here?",
        "What do the two lassos do with twenty controls whose coefficients are each half the detection threshold in both equations?",
        "Compute $s\\log p/\\sqrt T$ for $s=5$."
      ],
      "keyPoints": [
        "Variance: $1/(1-0.375)=1.6$, so standard errors grow by about $26\\%$. That is a price, not a disaster, and least squares with all controls has no omitted variable bias from the list.",
        "Rate: $5\\log150/\\sqrt{400}=1.25$, not small. The condition $s\\log p\\ll\\sqrt T$ is a poor description of this sample.",
        "Wüthrich and Zhu show substantial omitted variable bias when the lasso does not select relevant controls, also with sparse coefficients and samples larger than the number of controls, and compare with modern least squares methods for many regressors.",
        "Belloni, Chernozhukov and Hansen prove uniform validity over approximately sparse models and find rejection rates near the nominal level in their design with $n=100$, $p=200$, where least squares with all controls is impossible. In our replication the case with weak controls is fragile: double selection rejects in $8\\%$ or in $12\\%$ of the samples, depending on how the penalty loadings are started.",
        "A good answer names the check that would change its mind: compare both estimates, lower the penalty, simulate with coefficients just below the threshold. It also mentions that least squares with $p/T=0.375$ needs a standard error built for many regressors."
      ],
      "followUps": [
        "What do you do with $p=600$?",
        "How does the answer change if economic theory says that ten of the controls must be in the model?"
      ],
      "source": {
        "label": "Wüthrich & Zhu — Omitted variable bias of Lasso-based inference methods: A finite sample analysis",
        "url": "https://arxiv.org/abs/1903.08704",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Double selection. Validity does not need perfect selection, only that every control with a large effect on either equation is found. What is missed enters as a product of two small numbers. The method is uniformly valid over approximately sparse models, works for $p\\gt n$, and gains precision compared with keeping $150$ mostly irrelevant controls.",
          "refs": [
            {
              "label": "Belloni, Chernozhukov & Hansen — Inference on Treatment Effects After Selection Amongst High-Dimensional Controls",
              "url": "https://arxiv.org/abs/1201.0224"
            }
          ]
        },
        {
          "position": "Least squares with everything, and a standard error made for many regressors. The lasso misses controls below its threshold, many of them can add up, and the resulting bias is not visible in the output. The asymptotic theory gives no warning. When $p$ is well below $T$ the variance cost is moderate and known.",
          "refs": [
            {
              "label": "Wüthrich & Zhu — Omitted variable bias of Lasso-based inference methods: A finite sample analysis",
              "url": "https://arxiv.org/abs/1903.08704"
            }
          ]
        }
      ]
    },
    {
      "id": "hds-dml-q5",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>You want to know whether a slow quality signal adds to $80$ characteristics for <em>twelve-month</em> returns. You have $25$ years of monthly data on $1500$ stocks. Design the estimate: target, learners, folds, gaps, standard error, and the diagnostics that would make you withdraw the result. For each choice name the step of the DML proof that it protects.</p>",
      "whyItMatters": "The formula is one line. The validity is in the folds and in the standard error.",
      "hints": [
        "How many months of outcomes do two observations eleven months apart share?",
        "The signal of a stock changes little within a year. What does a random fold then contain?",
        "How many non-overlapping twelve-month periods are there?"
      ],
      "keyPoints": [
        "Target: state it as an incremental forecast coefficient, with everything standardised within the month, and say how months are weighted.",
        "Folds: contiguous blocks of whole months. Remove from the training set every month whose return window overlaps the test block, at least $11$ months on each side. This protects the zero conditional mean of $U_i\\Delta_m$ and $V_ih$. Slow stock-specific components are not removed by a gap. A check with folds by stock as well shows whether they matter.",
        "Learners: at least one linear and one nonlinear, tuned inside the training blocks. Report out-of-fold $R^2$ for both equations. The signal equation needs the better learner because $\\|\\Delta_m\\|$ enters squared.",
        "Standard error: scores summed by month, with autocovariances up to at least lag $11$, or blocks of years. There are about $25$ independent years, so use critical values for few clusters and do not trust the third digit.",
        "Withdraw or qualify if: the estimate moves by more than a standard error between learners, the residual variance of the signal is tiny, one block drives the result, or the sign depends on the gap.",
        "An honest alternative: one-month returns with cumulated effects, which avoids the overlap at the price of another target."
      ],
      "followUps": [
        "Which of these choices would you change for a one-day signal and a one-day return?",
        "How would you choose the number of blocks, given that each block must be long compared with the gap?"
      ],
      "source": {
        "label": "Semenova, Goldman, Chernozhukov & Taddy — Estimation and Inference on Heterogeneous Treatment Effects in High-Dimensional Dynamic Panels under Weak Dependence",
        "url": "https://arxiv.org/abs/1712.09988",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-dml-q6",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>From a research note: “We estimate the price impact of our own orders with double machine learning, using $200$ market variables as controls and gradient boosting for both equations. Out-of-fold fits are good, cross-fitting removes bias, and the estimate is $0.28$ with a $t$-statistic of $40$. The impact is therefore causal, and we use it for sizing.”</p><ol><li>Which of the statements are correct?</li><li>Standardise so that the residual order flow $V$ has variance one. Traders also react to an urgency $A$ that is not recorded, with $\\mathbb E[VA]=0.6$ and an effect $\\alpha=0.3$ of $A$ on the return. What is the impact really?</li><li>Would more data, better learners or more folds help?</li><li>Which data or experiment would?</li></ol>",
      "whyItMatters": "The most frequent misuse of the method. The word “debiased” refers to learning error, not to missing variables.",
      "hints": [
        "List the assumptions of the theorem and those of the causal reading separately.",
        "Use the omitted variable formula.",
        "What would make the order size random given the recorded variables?"
      ],
      "keyPoints": [
        "Correct: with orthogonal scores and cross-fitting, learning error has a second-order effect. Good fits support this part. The conclusion about causality does not follow from it.",
        "$0.28=\\theta_0+0.3\\cdot0.6$, so $\\theta_0=0.10$. Nearly two thirds of the estimate is urgency, that is, alpha that would have been there without the trade.",
        "No. All three reduce the standard error or the learning error around 0.28.",
        "Randomise part of the size or timing of orders, or record the trader's information. A sensitivity analysis can say how strong an unrecorded variable must be to explain the result.",
        "There are also spillovers: child orders of one parent and orders in related stocks violate consistency and independence, so the t-statistic of 40 is too large even for the wrong target."
      ],
      "followUps": [
        "In which direction is the bias if traders wait when they see adverse signals that are not recorded?",
        "Is 0.28 useful for any decision at all?"
      ],
      "source": {
        "label": "DML, §1 (identification) and CausalML book, ch. 5",
        "url": "https://arxiv.org/abs/1608.00060",
        "relation": "motivated by"
      }
    },
    {
      "id": "hds-dml-q7",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>In one month let $D\\in\\mathbf R^N$ be a signal, $X\\in\\mathbf R^{N\\times p}$ factor exposures and $R\\in\\mathbf R^N$ returns.</p><ol><li>Show that the Frisch-Waugh-Lovell coefficient is the return of a portfolio $w$. What are its exposures to $X$ and to $D$? Among all portfolios with these exposures, what does it minimise?</li><li>You neutralise with wrong exposures $\\hat X=X+E$. Returns are $R=X f+D\\theta+u$. Write the error in the portfolio return as exposure times factor return.</li><li>Now you also subtract an estimated factor return: $R-X\\hat f$ in place of $R$. Show that the error becomes a product. Which statement of this module is this?</li><li>What is the counterpart of overfitting in this picture?</li></ol>",
      "whyItMatters": "Hedging the signal and hedging the return are the two halves of an orthogonal score. Doing both turns a leading error into a product.",
      "hints": [
        "$\\hat\\theta=w^TR$ with $w=MD/(D^TMD)$.",
        "Minimise $\\|w\\|_2^2$ subject to linear constraints.",
        "Write the residual exposure as $w^TX$ and the error of the factor returns as $f-\\hat f$."
      ],
      "keyPoints": [
        "$w=MD/(D^TMD)$ has $w^TX=0$ and $w^TD=1$. It has the smallest $\\|w\\|_2$ among such portfolios: any other is $w+z$ with $z^TX=0$, $z^TD=0$, so $z\\perp MD$, and the norm grows. With equal, uncorrelated specific risks it has minimal variance.",
        "With $\\hat w$ built from $\\hat X$ and scaled to $\\hat w^TD=1$: $\\hat w^TR=\\theta+(\\hat w^TX)f+\\hat w^Tu$. The error is residual exposure times factor return, first order in $E$.",
        "$\\hat w^T(R-X\\hat f)=\\theta+(\\hat w^TX)(f-\\hat f)+\\hat w^Tu$. It is residual exposure times error in the factor return: the product $\\Delta_m\\Delta_g$ of the score with $g$. It vanishes if either hedge is exact.",
        "Using $\\hat f$ or $\\hat X$ estimated from the same returns: then $\\hat f$ contains part of $u$, and $\\hat w^Tu$ and $(\\hat w^TX)(f-\\hat f)$ are correlated. Estimating them from other stocks or other days is cross-fitting."
      ],
      "followUps": [
        "Which of the two hedges do you do with trades and which only on paper? What does this mean for the live strategy?",
        "How does the answer change with generalised least squares and a full risk model?"
      ],
      "source": {
        "label": "Frisch-Waugh-Lovell and orthogonal scores read as portfolios",
        "url": "https://causalml-book.org/",
        "relation": "original"
      }
    },
    {
      "id": "hds-dml-q8",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Let $V$ be independent of $X$ with $\\mathbb E V=0$, $\\mathbb E V^2=1$, $\\mathbb E V^3=\\kappa_3$, $\\mathbb E V^4=\\kappa_4$, all known. In place of the instrument $\\hat V=D-\\hat m(X)$ use $$q(\\hat V)=\\hat V^3-\\kappa_3-3\\hat V$$ in the score $\\{Y-\\ell-\\theta(D-m)\\}\\,q(D-m)$.</p><ol><li>For fixed errors $\\Delta_m,\\Delta_\\ell$ and $h=\\Delta_\\ell-\\theta_0\\Delta_m$, compute $\\mathbb E\\psi$ at $\\theta_0$ exactly.</li><li>Compute the bias of the estimator. Which denominators can go wrong?</li><li>$V$ is a centred exponential ($\\kappa_3=2$, $\\kappa_4=9$), $X$ is standard normal, $\\Delta_m=\\epsilon X$ and $h=\\frac32\\epsilon X$. Compare with the ordinary residual score for $\\epsilon=0.4$ and $0.2$.</li><li>Why does the construction fail for normal $V$? What is the price in practice?</li></ol>",
      "whyItMatters": "It shows that the n^(−1/4) barrier is not a law of nature, and what one must know to pass it.",
      "hints": [
        "Condition on $X$ and expand $\\mathbb E[(V-d)^3]$ for a fixed number $d$.",
        "The coefficient of $\\theta$ is $-\\mathbb E[\\hat Vq(\\hat V)]$.",
        "Compute $\\mathbb E[Vq(V)]$ for a normal variable."
      ],
      "keyPoints": [
        "$\\mathbb E[q(V-d)]=\\kappa_3-3d-d^3-\\kappa_3+3d=-d^3$. Since $\\mathbb E[U\\mid X,V]=0$, $\\mathbb E\\psi=\\mathbb E[h\\Delta_m^3]$: fourth order in the errors.",
        "The denominator is $\\mathbb E[(V-\\Delta_m)q(V-\\Delta_m)]=\\kappa_4-3-3\\kappa_3\\mathbb E\\Delta_m+3\\,\\mathbb E\\Delta_m^2+\\mathbb E\\Delta_m^4$. Without errors it is the excess kurtosis $\\kappa_4-3$. It must be away from zero.",
        "Bias $4.5\\epsilon^4/(6+3\\epsilon^2+3\\epsilon^4)$: $0.0176$ and $0.0012$. The ordinary score has $1.5\\epsilon^2/(1+\\epsilon^2)$: $0.207$ and $0.058$.",
        "For normal $V$ the denominator is $0$: $q(V)$ is uncorrelated with $V$. Mackey, Syrgkanis and Zadik prove that no such score exists for a normal treatment residual. In practice the moments of $V$ must be estimated and must not depend on $X$, and the variance is larger, since the instrument $q(V)$ is only weakly correlated with $V$."
      ],
      "followUps": [
        "The variance of a signal's residual depends on size and volatility. What happens to part 1?",
        "Compute the ratio of the asymptotic variances of the two scores without errors for the exponential case."
      ],
      "source": {
        "label": "Mackey, Syrgkanis & Zadik — Orthogonal Machine Learning: Power and Limitations",
        "url": "https://arxiv.org/abs/1711.00342",
        "relation": "adapted from"
      }
    }
  ],
  "projects": [
    {
      "id": "hds-dml-p3",
      "title": "Replication: single against double selection (Belloni, Chernozhukov & Hansen, Table 1)",
      "level": "replication",
      "hours": "8–12",
      "goal": "Reproduce the simulation that shows why one selection step is not enough. You should finish able to say, for a given pair of R² values, which method fails and why.",
      "data": "None (simulation). n = 100, p = 200, controls normal with correlation 0.5^|j−k|, coefficient of interest 0.5, both coefficient vectors proportional to 1/j².",
      "paper": {
        "label": "Belloni, Chernozhukov & Hansen — Inference on Treatment Effects After Selection Amongst High-Dimensional Controls",
        "url": "https://arxiv.org/abs/1201.0224"
      },
      "steps": [
        "Read the description of Design 1. Find how the two R² values fix the scales of the coefficients: one is the R² of D on the controls, the other the R² of Y on the controls, without D.",
        "Implement the lasso with the paper's penalty: level 2·1.1·√n·Φ⁻¹(1 − 0.05/(2p)), loadings that use the residuals and are iterated (Appendix A). Two choices are left open by the paper; implement both versions of each. (i) Residuals for the first loadings: the raw outcome, or the residual of a regression on the five controls most correlated with it. (ii) Single selection with D unpenalised: loadings computed from the controls as they are, or from the controls after projecting out D.",
        "Estimators: oracle with known control function, oracle double selection, post-lasso of Y on D and controls with D unpenalised, and double selection. Use a jackknife-type robust standard error.",
        "Before running, predict for the four combinations of R² ∈ {0.2, 0.8} and {0, 0.8} which method fails and the sign of its bias.",
        "Run 1,000 samples for each combination. Report RMSE, bias and the rejection rate of the true hypothesis at 5%.",
        "Compare with Table 1 of the paper, digit by digit, for each of your versions. Which pair of choices reproduces the table? Explain each effect through the selection threshold: in which samples is the first control selected?",
        "Add a fifth estimator: residual on residual with cross-fitted lassos. Then replace the theoretical penalty by cross-validation and repeat."
      ],
      "deliverables": [
        "Code with a test of the lasso conditions.",
        "Table: paper against replication, four combinations, four methods.",
        "Histogram of the standardised estimates for R² = 0.8 and 0.",
        "Half a page on the case in which double selection over-rejects."
      ],
      "acceptance": [
        "Oracle rejection rates between 3.5% and 7.5% in all four combinations (ours: 6% to 7%; the paper: 4.8% and 5.7%).",
   "Version closest to the paper (first loadings from a regression on five controls; single-selection loadings from the raw controls), in the order (R² of D, R² of Y) = (0.2, 0), (0.2, 0.8), (0.8, 0), (0.8, 0.8). Single selection: rejection 0.20, 0.08, 1.00, 0.98 and RMSE 0.14, 0.11, 0.40, 0.49 (the paper: 0.205, 0.064, 0.987, 0.974 and 0.137, 0.110, 0.402, 0.489). Double selection: rejection 0.08, 0.07, 0.07, 0.07 and RMSE 0.11 in all four (the paper: 0.063, 0.058, 0.074, 0.062 and 0.104 to 0.109). Your rejection rates should be within 0.03 of ours with 1,000 samples, RMSE within 0.01.",
   "R² of D 0.8, single selection: bias about −0.40 for R² of Y 0 and +0.49 for 0.8 in that version, the bias of the regression on D alone. With loadings from the controls after projecting out D, more controls are selected and the rejection rates fall to between 0.5 and 0.9, depending on the first loadings.",
   "R² of D 0.2, R² of Y 0, double selection: the first control is selected in the equation for D in about 75% of the samples with the five-control start and in about 33% with the raw outcome; rejection about 8% and 12%, bias about −0.02 and −0.06. Explain the difference by the size of the first loadings."
  ],
      "extensions": [
        "Raise n to 400 with the same R² values. Which failures disappear?",
        "Change the coefficients so that twenty controls are each just below the detection threshold in both equations. How large does the bias of double selection get?"
      ]
    }
  ],
  "problems": [
    {
      "id": "hds-dml-x1",
      "title": "Neutralising one factor after the other",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Frisch-Waugh-Lovell theorem, CausalML book, ch. 1, §1.4",
        "url": "https://causalml-book.org/chapters/CausalML_chap_1.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Four stocks, two exposures $x_1=(1,1,-1,-1)$ and $x_2=(1,0,0,-1)$, a signal $D=(4,-2,0,-2)$ and returns $Y=(5,1,-5,-1)$. All vectors have mean zero. A production script neutralises the signal to $x_1$ first and then neutralises the result to $x_2$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Compute the output $s$ of the script and its inner product with $x_1$. Is it neutral?",
          "hints": [
            "The first slope is $x_1^TD/x_1^Tx_1$."
          ],
          "solution": "<p>$x_1^TD=4$, $x_1^Tx_1=4$: slope $1$, so $s_1=D-x_1=(3,-3,1,-1)$. $x_2^Ts_1=4$, $x_2^Tx_2=2$: slope $2$, so $s=s_1-2x_2=(1,-3,1,1)$.</p><p>$x_2^Ts=0$, but $x_1^Ts=1-3-1-1=-4$. The correlation with $x_1$ is $-4/\\sqrt{4\\cdot12}=-0.58$. The second step brought the first exposure back.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "s = (1, −3, 1, 1)"
            },
            {
              "pts": 1,
              "item": "Exposure −4 to the first factor"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Compute the joint residual $MD$ and compare the slopes of $Y$ on $s$ and of $Y$ on $MD$. Which one is the coefficient of $D$ in the regression of $Y$ on $(D,x_1,x_2)$?",
          "hints": [
            "Residualise $x_2$ on $x_1$ first. Then subtract the projections on two orthogonal vectors."
          ],
          "solution": "<p>$x_{2\\cdot1}=x_2-\\frac12x_1=(\\frac12,-\\frac12,\\frac12,-\\frac12)$. $x_{2\\cdot1}^Ts_1=\\frac32+\\frac32+\\frac12+\\frac12=4$ and $\\|x_{2\\cdot1}\\|_2^2=1$. So $MD=s_1-4x_{2\\cdot1}=(1,-1,-1,1)$.</p><p>Slope on $MD$: $(5-1+5-1)/4=2$. Slope on $s$: $(5-3-5-1)/12=-\\frac13$. By Frisch-Waugh-Lovell $2$ is the coefficient of the long regression. (In fact $Y=2D+5x_1-8x_2$.) The script gets the wrong sign.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "MD = (1, −1, −1, 1)"
            },
            {
              "pts": 1,
              "item": "Slopes 2 and −1/3, and which one is right"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "The script is applied to its own output again and again. Show that the exposure to $x_1$ is multiplied by $\\rho^2$ in every round, with $\\rho$ the correlation of $x_1$ and $x_2$. How many rounds until it is below $1\\%$ of its value after the first round?",
          "hints": [
            "Let $s$ satisfy $x_2^Ts=0$ and follow $x_1^Ts=a$ through one round."
          ],
          "solution": "<p>Let $x_2^Ts=0$, $x_1^Ts=a$. After step one, $s'=s-\\frac a{\\|x_1\\|^2}x_1$ and $x_2^Ts'=-\\frac{a\\,x_1^Tx_2}{\\|x_1\\|^2}$. After step two, $s''=s'-\\frac{x_2^Ts'}{\\|x_2\\|^2}x_2$, and since $x_1^Ts'=0$,</p>$$x_1^Ts''=\\frac{a\\,(x_1^Tx_2)^2}{\\|x_1\\|^2\\|x_2\\|^2}=\\rho^2a.$$<p>Here $\\rho^2=4/(4\\cdot2)=\\frac12$: the exposures are $-4,-2,-1,\\dots$ We need $2^{-j}\\lt0.01$, so $j=7$ further rounds. The limit is $MD$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Factor ρ² derived"
            },
            {
              "pts": 1,
              "item": "Seven further rounds"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "When is neutralising one factor after the other exact in one round? What should the script do instead?",
          "hints": [
            "What must be true of the second subtraction for the first exposure to stay zero?"
          ],
          "solution": "<p>If $x_1^Tx_2=0$, the second step does not change the first exposure. For correlated exposures (industry and beta, size and volume) regress on all of them at once, or residualise the second exposure on the first and then use the residual, as in part b. If observations are weighted, all steps must use the same weights.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Orthogonal exposures"
            },
            {
              "pts": 1,
              "item": "Joint regression or orthogonalised exposures"
            }
          ]
        }
      ],
      "takeaway": "Sequential neutralisation is not joint neutralisation. The error is governed by the squared correlation of the exposures."
    },
    {
      "id": "hds-dml-x2",
      "title": "The residual regression with too many controls",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "Frisch-Waugh-Lovell theorem, CausalML book, ch. 1, §1.4",
        "url": "https://causalml-book.org/chapters/CausalML_chap_1.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>$Y=D\\theta+X\\beta+U$ with $X\\in\\mathbf R^{n\\times p}$, $U\\sim N(0,\\sigma^2I)$ independent of $(D,X)$, and full rank of $(D,X)$ with $n\\gt p+1$. You compute least squares residuals $\\tilde Y=MY$ and $\\tilde D=MD$ and give them to a program that runs a regression of $\\tilde Y$ on $\\tilde D$ without a constant. It divides the residual sum of squares by $n-1$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Show that the program's standard error is $\\sqrt{\\frac{n-p-1}{n-1}}$ times the correct one.",
          "hints": [
            "The residual vectors of the two regressions are the same."
          ],
          "solution": "<p>Both regressions have the residual $\\hat e$. The long one estimates $\\sigma^2$ by $\\|\\hat e\\|_2^2/(n-p-1)$, which is unbiased. Given $(D,X)$, $\\hat\\theta=\\theta+\\tilde D^TU/\\tilde D^T\\tilde D$ has variance $\\sigma^2/\\tilde D^T\\tilde D$. Both programs use the same denominator $\\tilde D^T\\tilde D$. So the ratio of the standard errors is the root of the ratio of the variance estimates, $\\sqrt{(n-p-1)/(n-1)}$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Same residuals"
            },
            {
              "pts": 1,
              "item": "Same denominator"
            },
            {
              "pts": 1,
              "item": "Ratio"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Compute the inflation of the $t$-statistic for $p=40$ and $n=60$, and for $n=500$. For $n=60$ the program rejects $\\theta=0$ if its statistic exceeds $2.00$. What is the true rejection probability? (For a $t$ variable with $19$ degrees of freedom $\\Pr(|t|\\gt1.135)=0.27$.)",
          "hints": [
            "The correct statistic has an exact t distribution."
          ],
          "solution": "<p>$n=60$: $\\sqrt{59/19}=1.762$. $n=500$: $\\sqrt{499/459}=1.043$.</p><p>The program's statistic is $1.762\\,t$ with $t$ following a $t$ distribution with $19$ degrees of freedom. It exceeds $2.00$ if $|t|\\gt2.00/1.762=1.135$, with probability $0.27$. For $n=500$, with the critical value $1.96$, the test rejects in $6.1\\%$ of the samples.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "1.762 and 1.043"
            },
            {
              "pts": 2,
              "item": "27%"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Does the robust standard error, computed from $\\tilde D$ and $\\hat e$ without correction, repair this?",
          "hints": [
            "$\\mathbb E\\hat e_i^2=\\sigma^2(1-h_{ii})$ with $h_{ii}$ the leverage in the long regression. What is the average of $h_{ii}$?"
          ],
          "solution": "<p>No. The average of $h_{ii}$ is $(p+1)/n=0.683$, so the squared residuals are on average $0.317\\,\\sigma^2$. The robust formula inserts them for $\\sigma^2$, and the standard error is too small by a factor of about $\\sqrt{0.317}=0.56$. In a simulation with normal regressors ($4000$ samples) the test rejects in about $29\\%$. Corrections by $1/(1-h_{ii})$ need the leverages of the long regression, which the program has never seen.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Average leverage 0.683"
            },
            {
              "pts": 1,
              "item": "Residuals too small, not repaired"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "In the DML theorem the plain robust standard error is right. Why does the problem not appear there?",
          "hints": [
            "What do cross-fitted residuals do that in-sample residuals do not?"
          ],
          "solution": "<p>In the theorem the learners are consistent, so $\\hat V_i-V_i$ and the corresponding error for $Y$ vanish in mean square. Least squares with $p/n$ fixed is not consistent: $\\|\\hat m-m_0\\|$ does not tend to zero. The theorem excludes this case. With cross-fitting the residuals would be too large and not too small, since estimation error on a new point is added to the noise. The interval would still be unreliable, for another reason: the product condition fails.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Consistency of the learners excludes p/n fixed"
            },
            {
              "pts": 1,
              "item": "Out-of-fold residuals are inflated instead, or an equivalent remark"
            }
          ]
        }
      ],
      "takeaway": "The coefficient survives residualisation, the degrees of freedom do not. Count the parameters used to make the residuals."
    },
    {
      "id": "hds-dml-x3",
      "title": "How much coverage a pre-test can cost",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Belloni, Chernozhukov & Hansen — Inference on Treatment Effects After Selection Amongst High-Dimensional Controls (motivation of double selection)",
        "url": "https://arxiv.org/abs/1201.0224",
        "relation": "motivated by"
      },
      "stem": "<p>$Y=\\theta D+\\beta X+U$ with $X,V,U$ independent standard normal and $D=\\rho X+\\sqrt{1-\\rho^2}\\,V$, $\\rho^2=0.8$. The true $\\theta$ is $0$ and $\\beta=c/\\sqrt n$. Analyst S keeps $X$ if the $t$-statistic of $X$ in the long regression exceeds $1.96$ in absolute value, and otherwise reports the regression of $Y$ on $D$ alone. Treat $n$ as large: estimates are normal, variances known, $\\sigma_U=1$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "$X$ is dropped. Show that $\\sqrt n(\\hat\\theta-\\theta)$ in the short regression is approximately $N(b,1)$ with $b=\\rho c$, and give the coverage of the nominal $95\\%$ interval as a function of $b$.",
          "hints": [
            "$\\mathbb E D^2=1$ and $\\mathbb E[DX]=\\rho$. The residual variance is $1+O(1/n)$."
          ],
          "solution": "<p>The short slope is $\\frac{\\sum D_iY_i}{\\sum D_i^2}=\\beta\\frac{\\sum D_iX_i}{\\sum D_i^2}+\\frac{\\sum D_iU_i}{\\sum D_i^2}$. Times $\\sqrt n$ the first part tends to $c\\rho$ and the second to $N(0,1)$. The interval is $\\hat\\theta\\pm1.96/\\sqrt n$. It covers if $|Z+b|\\le1.96$, so the coverage is $\\Phi(1.96-b)-\\Phi(-1.96-b)$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Bias and variance"
            },
            {
              "pts": 1,
              "item": "Coverage formula"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "The short slope and the long estimate of $\\beta$ are independent (in the limit). Use this to show that the coverage of analyst S is at most $\\pi+(1-\\pi)\\,\\mathrm{cov}(b)$, with $\\pi$ the probability of keeping $X$. Evaluate the bound for $c=2$ and $c=3$. Why are they independent?",
          "hints": [
            "The long estimate of $\\beta$ has variance $\\frac1{n(1-\\rho^2)}$. So the $t$-statistic is approximately $N(c\\sqrt{1-\\rho^2},1)$.",
            "Which part of $U$ enters the short slope, and which part enters the residual of $X$ on $D$?"
          ],
          "solution": "<p>Given the regressors, the short slope depends on $U$ through $D^TU$ and the long coefficient of $X$ through $\\tilde X^TU$, with $\\tilde X$ the residual of $X$ on $D$. $\\tilde X^TD=0$, so the two are uncorrelated and, being normal, independent. Hence coverage given that $X$ is dropped is $\\mathrm{cov}(b)$, coverage given that it is kept is at most one, and the bound follows.</p><p>$c=2$: the $t$-statistic has mean $2\\sqrt{0.2}=0.894$; $\\pi=\\Phi(-1.066)+\\Phi(-2.854)=0.145$. $b=1.789$ and $\\mathrm{cov}=0.568$. Bound: $0.145+0.855\\cdot0.568=0.63$.</p><p>$c=3$: mean $1.342$, $\\pi=0.269$, $b=2.683$, $\\mathrm{cov}=0.235$. Bound: $0.269+0.731\\cdot0.235=0.44$.</p><p>Simulated coverages for $n=400$ are $0.60$ and $0.42$ ($20{,}000$ runs).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Independence through orthogonality of D and the residual of X"
            },
            {
              "pts": 1,
              "item": "Bound"
            },
            {
              "pts": 1,
              "item": "c = 2: 0.63"
            },
            {
              "pts": 1,
              "item": "c = 3: 0.44"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Does a larger sample help? Discuss (i) fixed $\\beta\\ne0$ and $n\\to\\infty$, (ii) the worst case over $\\beta$ for each $n$. Which of the two is the relevant statement for a researcher with one sample?",
          "hints": [
            "The formulas of parts a and b depend on $c=\\sqrt n\\,\\beta$ only."
          ],
          "solution": "<p>(i) For fixed $\\beta$, $c\\to\\infty$, $\\pi\\to1$ and the coverage tends to $95\\%$. For $\\beta=0$ dropping causes no bias, but $X$ is kept only when its estimate is large by chance, and coverage is a little low (about $92\\%$ in simulation). (ii) For each $n$ take $\\beta=3/\\sqrt n$. The coverage is at most $44\\%$. So the worst case does not improve with $n$.</p><p>The pointwise statement (i) says that for each $\\beta$ a sufficiently large $n$ exists. A researcher does not know $\\beta$, and so cannot know whether the sample is large enough. The uniform statement (ii) is the relevant one. It is why the theorems on double selection are stated uniformly over a class of models.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Pointwise: 95%"
            },
            {
              "pts": 1,
              "item": "Uniform: no improvement"
            },
            {
              "pts": 1,
              "item": "Which one matters, with reason"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Analyst D keeps $X$ if it is significant in the long regression <em>or</em> in the regression of $D$ on $X$. (i) How large is the second $t$-statistic for $n=400$? (ii) Now let $\\rho$ be unknown too. $X$ is typically dropped only if both $|\\beta|\\sqrt n$ and $|\\rho|\\sqrt n$ are at most about $2$. Bound the scaled bias and the coverage for $n=400$.",
          "hints": [
            "The statistic is about $\\sqrt n\\,\\rho/\\sqrt{1-\\rho^2}$.",
            "The scaled bias is $\\sqrt n\\,\\beta\\rho$."
          ],
          "solution": "<p>(i) $20\\cdot0.894/0.447=40$. $X$ is always kept, and the interval is that of the long regression.</p><p>(ii) $\\sqrt n|\\beta\\rho|\\le\\sqrt n\\cdot\\frac2{\\sqrt n}\\cdot\\frac2{\\sqrt n}=\\frac4{\\sqrt n}=0.2$. The coverage is at least $\\Phi(1.76)-\\Phi(-2.16)=0.961-0.015=0.945$. The bias is a product of two small numbers and tends to zero, for every sequence $\\beta,\\rho$. (The word “typically” hides rare cases in which a larger coefficient is missed.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "t = 40"
            },
            {
              "pts": 1,
              "item": "Scaled bias at most 4/√n = 0.2"
            },
            {
              "pts": 1,
              "item": "Coverage about 94.5%"
            }
          ]
        }
      ],
      "takeaway": "A pre-test on the outcome alone fails for coefficients of the size of the standard error, at every sample size. A second test on the signal turns the bias into a product."
    },
    {
      "id": "hds-dml-x4",
      "title": "When a better learner makes the estimate worse",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "DML, §4.1 (scores for the partially linear model)",
        "url": "https://arxiv.org/abs/1608.00060",
        "relation": "motivated by"
      },
      "stem": "<p>Partially linear model with $\\mathbb E V^2=1$, $\\|m_0\\|^2=4$, $\\mathbb E[m_0g_0]=1$, $\\theta_0=\\frac12$. The learners shrink: $\\hat\\ell=(1-\\lambda_\\ell)\\ell_0$ and $\\hat m=(1-\\lambda_m)m_0$. Work in the population, with the residual-on-residual score.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Show that the bias is $$B(\\lambda_\\ell,\\lambda_m)=\\frac{\\lambda_m\\big(\\lambda_\\ell\\,\\mathbb E[m_0g_0]+\\theta_0(\\lambda_\\ell-\\lambda_m)\\|m_0\\|^2\\big)}{\\mathbb E V^2+\\lambda_m^2\\|m_0\\|^2}.$$",
          "hints": [
            "$\\ell_0=\\theta_0m_0+g_0$. Compute $h=\\Delta_\\ell-\\theta_0\\Delta_m$."
          ],
          "solution": "<p>$\\Delta_m=-\\lambda_mm_0$ and $\\Delta_\\ell=-\\lambda_\\ell(\\theta_0m_0+g_0)$. So $h=-\\lambda_\\ell g_0-\\theta_0(\\lambda_\\ell-\\lambda_m)m_0$ and $\\mathbb E[\\Delta_mh]=\\lambda_m\\big(\\lambda_\\ell\\mathbb E[m_0g_0]+\\theta_0(\\lambda_\\ell-\\lambda_m)\\|m_0\\|^2\\big)$. Divide by $\\mathbb E V^2+\\|\\Delta_m\\|^2=\\mathbb E V^2+\\lambda_m^2\\|m_0\\|^2$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "h"
            },
            {
              "pts": 1,
              "item": "Numerator"
            },
            {
              "pts": 1,
              "item": "Denominator"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Evaluate $B$ for $(\\lambda_\\ell,\\lambda_m)=(0.2,0.2)$, $(0.2,0.1)$ and $(0,0.2)$. Compare with the bias of the naive score when $\\hat g=0.8\\,g_0$. Comment on the second and third numbers.",
          "hints": [
            "The naive bias is $\\lambda\\,\\mathbb E[m_0g_0]/\\mathbb E D^2$."
          ],
          "solution": "<p>The numerator is $\\lambda_m\\big(\\lambda_\\ell+2(\\lambda_\\ell-\\lambda_m)\\big)$. $B(0.2,0.2)=0.04/1.16=0.034$. $B(0.2,0.1)=0.1\\cdot0.4/1.04=0.038$. $B(0,0.2)=0.2\\cdot(-0.4)/1.16=-0.069$. Naive: $0.2\\cdot1/5=0.04$.</p><p>Halving the error of $\\hat m$ makes the bias slightly larger. A perfect $\\hat\\ell$ with an imperfect $\\hat m$ gives the largest bias of all, larger than the naive one. Equal errors partly cancel, and improving one side alone destroys the cancellation.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Three values and the naive one"
            },
            {
              "pts": 1,
              "item": "Comment on cancellation"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "For given $\\lambda_m$, find the $\\lambda_\\ell$ with zero bias. Then explain why “the estimate did not change when we improved $\\hat m$” is weak evidence, and why the theorem is not contradicted.",
          "hints": [
            "Set the bracket to zero."
          ],
          "solution": "<p>$\\lambda_\\ell\\big(\\mathbb E[m_0g_0]+\\theta_0\\|m_0\\|^2\\big)=\\theta_0\\lambda_m\\|m_0\\|^2$, so $\\lambda_\\ell=\\frac{2}{3}\\lambda_m$.</p><p>There is a curve in the plane of learning errors on which the bias is zero although both learners are wrong, and near it changes in one learner move the estimate little. In part b the estimate changed by $0.004$ while $\\hat m$ improved by half. The theorem bounds the absolute value: $|B|\\le\\|\\Delta_m\\|(\\|\\Delta_\\ell\\|+\\theta_0\\|\\Delta_m\\|)/\\mathbb E V^2$. The bound falls when either error falls. The bias itself need not fall monotonically.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "λ_ℓ = (2/3) λ_m"
            },
            {
              "pts": 1,
              "item": "Why stability is weak evidence"
            },
            {
              "pts": 1,
              "item": "Bound against actual bias"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Repeat part b for the score $(Y-D\\theta-g)(D-m)$ with $\\hat g=(1-\\lambda_g)g_0$ and $(\\lambda_g,\\lambda_m)=(0.2,0.2)$, $(0.2,0.1)$, $(0,0.2)$. What is better about this score, and what does it cost?",
          "hints": [
            "Bias $\\mathbb E[\\Delta_m\\Delta_g]/(\\mathbb E V^2-\\mathbb E[\\Delta_mm_0])$."
          ],
          "solution": "<p>$\\mathbb E[\\Delta_m\\Delta_g]=\\lambda_m\\lambda_g$ and the denominator is $1+4\\lambda_m$. So the biases are $0.04/1.8=0.022$, $0.02/1.4=0.014$ and $0$.</p><p>The bias is a pure product: it is zero if either learner is exact and here falls when either improves. The cost is that $g_0$ is not a conditional mean of observed variables. One needs a first estimate of $\\theta_0$ to learn it, for example from the residual score, and $\\hat g=\\hat\\ell-\\hat\\theta\\hat m$ then inherits errors of all three.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "0.022, 0.014, 0"
            },
            {
              "pts": 1,
              "item": "Double robustness and its cost"
            }
          ]
        }
      ],
      "takeaway": "Orthogonality makes the bias small when both errors are small. It does not make the bias monotone in either of them."
    },
    {
      "id": "hds-dml-x5",
      "title": "Average outcome under a routing rule: the doubly robust score",
      "points": 14,
      "difficulty": 3,
      "source": {
        "label": "DML, §5 (interactive regression model, average treatment effects)",
        "url": "https://arxiv.org/abs/1608.00060",
        "relation": "adapted from"
      },
      "stem": "<p>Orders go to algorithm A ($D=1$) or to other algorithms ($D=0$). $X$ describes the order, $m_0(X)=\\Pr(D=1\\mid X)$, and $Y(1)$ is the cost if A is used. Assume $Y=Y(1)$ when $D=1$, $D\\perp Y(1)\\mid X$ and $m_0\\ge c\\gt0$. Let $g_0(X)=\\mathbb E[Y\\mid D=1,X]$. The target is $\\theta_0=\\mathbb E Y(1)$, the average cost if <em>all</em> orders went to A. The score is $$\\psi=g(X)+\\frac{D\\,(Y-g(X))}{m(X)}-\\theta.$$</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that $\\mathbb E\\,g_0(X)=\\theta_0$, and that for all $g$ and all $m\\ge c$ $$\\mathbb E\\Big[g+\\frac{D(Y-g)}m\\Big]-\\theta_0=\\mathbb E\\Big[\\frac{(g-g_0)(m-m_0)}m\\Big].$$",
          "hints": [
            "Take the conditional expectation given $X$ first.",
            "$\\mathbb E[D(Y-g)\\mid X]=m_0(g_0-g)$."
          ],
          "solution": "<p>By ignorability and consistency $g_0(X)=\\mathbb E[Y(1)\\mid D=1,X]=\\mathbb E[Y(1)\\mid X]$, so $\\mathbb E g_0=\\theta_0$.</p><p>$\\mathbb E[D(Y-g)\\mid X]=m_0(X)(g_0(X)-g(X))$. Hence the left side is $\\mathbb E\\big[g-g_0+\\frac{m_0}m(g_0-g)\\big]=\\mathbb E\\big[(g-g_0)\\big(1-\\frac{m_0}m\\big)\\big]=\\mathbb E\\big[\\frac{(g-g_0)(m-m_0)}m\\big]$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "E g₀ = θ₀ with both assumptions named"
            },
            {
              "pts": 1,
              "item": "Conditional expectation of the correction"
            },
            {
              "pts": 2,
              "item": "Product formula"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Conclude that the score is Neyman orthogonal in $(g,m)$ and doubly robust. Show that the simple score $g(X)-\\theta$ and the weighting score $DY/m(X)-\\theta$ are not orthogonal.",
          "hints": [
            "Put $g=g_0+r\\Delta_g$, $m=m_0+r\\Delta_m$."
          ],
          "solution": "<p>Along the path the expectation is $r^2\\,\\mathbb E\\big[\\frac{\\Delta_g\\Delta_m}{m_0+r\\Delta_m}\\big]$. For bounded errors the expectation stays bounded, so the derivative at $0$ is zero. If $\\Delta_g=0$ or $\\Delta_m=0$ it is zero for every $r$: double robustness.</p><p>For $g-\\theta$ the derivative is $\\mathbb E\\Delta_g$. For $DY/m-\\theta$ the expectation is $\\mathbb E[m_0g_0/(m_0+r\\Delta_m)]-\\theta_0$, with derivative $-\\mathbb E[g_0\\Delta_m/m_0]$. Neither is zero in general. The two first-order errors cancel in the combined score.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Orthogonality"
            },
            {
              "pts": 1,
              "item": "Double robustness"
            },
            {
              "pts": 1,
              "item": "Both simple scores fail"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Two equally likely kinds of order. Easy: $m_0=0.2$, $g_0=1$ basis point. Hard: $m_0=0.6$, $g_0=3$. The learners return $g=(1.4,\\,3.2)$ and $m=(0.25,\\,0.5)$. Compute $\\theta_0$, the average cost of the orders that A actually received, and the limits of the three estimators.",
          "hints": [
            "Orders of A: weights $m_0$."
          ],
          "solution": "<p>$\\theta_0=2$. Average cost of A's orders: $\\frac{0.2\\cdot1+0.6\\cdot3}{0.8}=2.5$, since A gets the hard ones.</p><p>Regression only: $\\frac{1.4+3.2}2=2.3$. Weighting only: $\\frac12\\big(\\frac{0.2\\cdot1}{0.25}+\\frac{0.6\\cdot3}{0.5}\\big)=\\frac{0.8+3.6}2=2.2$. Doubly robust: bias $\\frac12\\big(\\frac{0.4\\cdot0.05}{0.25}+\\frac{0.2\\cdot(-0.1)}{0.5}\\big)=\\frac{0.08-0.04}2=0.02$, limit $2.02$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "2 and 2.5"
            },
            {
              "pts": 1,
              "item": "2.3 and 2.2"
            },
            {
              "pts": 1,
              "item": "2.02"
            }
          ]
        },
        {
          "label": "d",
          "points": 4,
          "prompt": "The router is randomised by your own system, so $m_0$ is known. Show that for any fixed $g$ the variance of $\\psi$ is $$\\operatorname{Var}g_0(X)+\\mathbb E\\Big[\\frac{\\sigma^2(X)}{m_0}\\Big]+\\mathbb E\\Big[\\frac{1-m_0}{m_0}(g_0-g)^2\\Big],$$ with $\\sigma^2(X)=\\operatorname{Var}(Y\\mid D=1,X)$. Evaluate it for $g=0$ and for the learner of part c with $\\sigma^2=1$. Which rate must $\\hat g$ satisfy now?",
          "hints": [
            "Write $\\psi+\\theta_0=g_0+\\frac{D(Y-g_0)}{m_0}+\\frac{D-m_0}{m_0}(g_0-g)$."
          ],
          "solution": "<p>The identity in the hint is checked by expanding. The three parts are uncorrelated: given $X$ the second and the third have mean zero, and given $(X,D)$ the second has mean zero. Their variances are $\\operatorname{Var}g_0$, $\\mathbb E[m_0\\sigma^2/m_0^2]$ and $\\mathbb E\\big[\\frac{m_0(1-m_0)}{m_0^2}(g_0-g)^2\\big]$.</p><p>$\\operatorname{Var}g_0=1$ and $\\mathbb E[1/m_0]=\\frac12(5+1.667)=3.333$. For $g=0$ the last term is $\\frac12(4\\cdot1+0.667\\cdot9)=5$: total $9.33$. For $g=(1.4,3.2)$ it is $\\frac12(4\\cdot0.16+0.667\\cdot0.04)=0.333$: total $4.67$. The imperfect learner halves the variance.</p><p>With $\\Delta_m=0$ the product term is exactly zero. $\\hat g$ needs no rate: consistency gives the smallest variance, and a wrong limit still gives a valid estimate with a larger variance.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Variance decomposition"
            },
            {
              "pts": 1,
              "item": "9.33 and 4.67"
            },
            {
              "pts": 1,
              "item": "No rate needed"
            }
          ]
        }
      ],
      "takeaway": "Combining a regression with inverse weighting multiplies their errors. If you randomise, one of the errors is zero and the learner only buys precision."
    },
    {
      "id": "hds-dml-x6",
      "title": "Rate arithmetic",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "DML, §4.1 (Theorem 4.1 and the remark on sparse models)",
        "url": "https://arxiv.org/abs/1608.00060",
        "relation": "adapted from"
      },
      "stem": "<p>Take the lasso rates as exact with constant one: a function with sparsity $s$ is learned with error $\\|\\Delta\\|=\\sqrt{sL/N}$, $L=\\log p$. Let $p=1000$, so $L=6.91$. $g_0$ has sparsity $s_g$, $m_0$ has sparsity $s_m$, and $\\ell_0=\\theta_0m_0+g_0$ has sparsity at most $s_g+s_m$; use that bound as its value.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Write the three quantities that must be small as $\\frac L{\\sqrt N}$ times a function of the sparsities: (i) product condition for the score with $g$, (ii) for the residual score, (iii) $\\frac{(s_g+s_m)L}{\\sqrt N}$, the condition without sample splitting. Which is always the smallest?",
          "hints": [
            "(ii) is $\\sqrt N\\|\\Delta_m\\|(\\|\\Delta_m\\|+\\|\\Delta_\\ell\\|)$."
          ],
          "solution": "<p>(i) $\\sqrt{s_gs_m}$. (ii) $s_m+\\sqrt{s_m(s_g+s_m)}$. (iii) $s_g+s_m$.</p><p>(i) is the smallest: $\\sqrt{s_gs_m}\\le\\sqrt{s_m(s_g+s_m)}$, and $\\sqrt{s_gs_m}\\le\\frac12(s_g+s_m)$. (ii) can be larger than (iii), because (ii) contains $\\|\\Delta_m\\|^2$ twice, once through $\\Delta_\\ell$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Three expressions"
            },
            {
              "pts": 1,
              "item": "Ordering"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Evaluate all three for $N=10{,}000$ with $(s_g,s_m)=(50,5)$ and $(5,50)$. What does the comparison say about signals and returns?",
          "hints": [
            "$L/\\sqrt N=0.0691$."
          ],
          "solution": "<p>$(50,5)$: (i) $15.8\\cdot0.0691=1.09$; (ii) $(5+16.6)\\cdot0.0691=1.49$; (iii) $55\\cdot0.0691=3.8$.</p><p>$(5,50)$: (i) $1.09$; (ii) $(50+52.4)\\cdot0.0691=7.1$; (iii) $3.8$.</p><p>None is small, so the asymptotic statement is not a good guide at this sample size. If the signal is simple given the controls and returns are complicated, the residual score is nearly as good as the score with $g$. If the signal depends on many controls, the residual score loses, here by a factor of $6.5$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Six numbers"
            },
            {
              "pts": 1,
              "item": "Interpretation"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Which $N$ makes (i) equal to $0.1$ for $(50,5)$? And (ii) for $(5,50)$?",
          "hints": [
            "Solve for the root of N."
          ],
          "solution": "<p>(i) $\\sqrt N=15.8\\cdot6.91/0.1=1092$, $N\\approx1.2$ million. (ii) $\\sqrt N=102.4\\cdot6.91/0.1=7076$, $N\\approx50$ million. A daily panel of $1500$ stocks over three years has a million rows, but far fewer independent ones.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "1.2 million"
            },
            {
              "pts": 1,
              "item": "50 million"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Two general learners have $\\|\\Delta_m\\|=N^{-\\varphi_m}$ and $\\|\\Delta_\\ell\\|=\\|\\Delta_g\\|=N^{-\\varphi}$. Decide for both scores whether the theorem applies: $(\\varphi_m,\\varphi)=(0.4,0.15)$, $(0.4,0.1)$, $(0.2,0.4)$.",
          "hints": [
            "Residual score: $\\varphi_m\\gt\\frac14$ and $\\varphi_m+\\varphi\\gt\\frac12$."
          ],
          "solution": "<p>$(0.4,0.15)$: sum $0.55$ and $\\varphi_m\\gt\\frac14$: both scores are fine. $(0.4,0.1)$: sum $0.5$, borderline: the product is of the order of the standard error and does not vanish, so neither is covered. $(0.2,0.4)$: sum $0.6$, so the score with $g$ is fine; $2\\varphi_m=0.4\\lt\\frac12$, so the residual score is not.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "First two cases"
            },
            {
              "pts": 1,
              "item": "Third case separates the scores"
            }
          ]
        }
      ],
      "takeaway": "Put numbers into rate conditions. “Asymptotically negligible” at N = 10,000 can mean one standard error."
    },
    {
      "id": "hds-dml-x7",
      "title": "Standard error of a premium that varies",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "DML, Theorem 4.1, applied outside its sampling assumption",
        "url": "https://arxiv.org/abs/1608.00060",
        "relation": "motivated by"
      },
      "stem": "<p>Panel of $N$ stocks and $T$ months. After perfect residualisation $\\tilde Y_{it}=V_{it}(\\theta_0+f_t)+e_{it}$. $V_{it}$, $e_{it}$ and $f_t$ are independent of each other and over all indices, normal, with mean zero and variances $\\sigma_V^2$, $\\sigma_e^2$, $\\sigma_f^2$. The estimate is $\\hat\\theta=\\sum_{it}V_{it}\\tilde Y_{it}/\\sum_{it}V_{it}^2$. Treat $\\frac1N\\sum_iV_{it}^2$ as equal to $\\sigma_V^2$ (large $N$).</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Show that $\\operatorname{Var}\\hat\\theta\\approx\\frac{\\sigma_e^2}{NT\\sigma_V^2}+\\frac{\\sigma_f^2}T$. What is the largest $t$-statistic that more stocks can give?",
          "hints": [
            "Insert the model. Sum over stocks first."
          ],
          "solution": "<p>$\\hat\\theta-\\theta_0=\\frac{\\sum_tf_t\\sum_iV_{it}^2+\\sum_{it}V_{it}e_{it}}{NT\\sigma_V^2}\\approx\\frac1T\\sum_tf_t+\\frac{\\sum_{it}V_{it}e_{it}}{NT\\sigma_V^2}$. The two parts are uncorrelated with variances $\\sigma_f^2/T$ and $\\frac{NT\\sigma_V^2\\sigma_e^2}{(NT\\sigma_V^2)^2}$.</p><p>As $N\\to\\infty$ the $t$-statistic tends to $\\sqrt T\\,\\theta_0/\\sigma_f$, the Sharpe ratio of the premium times $\\sqrt T$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Variance"
            },
            {
              "pts": 1,
              "item": "Limit √T θ₀/σ_f"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "The theorem for i.i.d. data uses $\\frac{\\mathbb E[U^2V^2]}{NT(\\mathbb E V^2)^2}$ with $U_{it}=V_{it}f_t+e_{it}$. Compute it. Which assumption of the theorem fails, although $\\mathbb E[U_{it}\\mid V_{it}]=0$ holds?",
          "hints": [
            "$\\mathbb E V^4=3\\sigma_V^4$."
          ],
          "solution": "<p>$\\mathbb E[U^2V^2]=\\mathbb E[V^4]\\sigma_f^2+\\sigma_V^2\\sigma_e^2=3\\sigma_V^4\\sigma_f^2+\\sigma_V^2\\sigma_e^2$. So the formula gives $\\frac{3\\sigma_f^2}{NT}+\\frac{\\sigma_e^2}{NT\\sigma_V^2}$: the premium's variance is divided by $NT$ and not by $T$.</p><p>Independence fails. $U_{it}V_{it}$ and $U_{jt}V_{jt}$ share $f_t$: their covariance is $\\mathbb E[V_{it}^2V_{jt}^2f_t^2]=\\sigma_V^4\\sigma_f^2$. The residuals $U_{it}$ and $U_{jt}$ themselves are uncorrelated, since $\\mathbb E[V_{it}V_{jt}]=0$, so a look at residual correlations does not reveal the problem.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Formula"
            },
            {
              "pts": 1,
              "item": "Correlation of the scores, not of the residuals"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "$\\sigma_V=1$, $\\sigma_e=10\\%$, $\\sigma_f=1\\%$ per month, $\\theta_0=0.3\\%$ per month, $N=1000$, $T=120$. Compute both standard errors and both expected $t$-statistics. How many months are needed for $t=2$ according to each formula?",
          "hints": [
            "Work in decimals: 0.1, 0.01, 0.003."
          ],
          "solution": "<p>True: $\\frac{0.01}{120000}+\\frac{0.0001}{120}=8.3\\cdot10^{-8}+8.33\\cdot10^{-7}=9.17\\cdot10^{-7}$, standard error $0.00096$, $t=3.1$. By the i.i.d. formula: $\\frac{0.0003+0.01}{120000}=8.6\\cdot10^{-8}$, standard error $0.00029$, $t=10.2$.</p><p>Months for $t=2$: true $T=\\frac{4(10^{-5}+10^{-4})}{9\\cdot10^{-6}}=48.9$, so $49$. By the i.i.d. formula $T=\\frac{4\\cdot1.03\\cdot10^{-5}}{9\\cdot10^{-6}}=4.6$, so $5$. The naive analyst announces after five months what needs four years.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "0.00096 and 0.00029, t = 3.1 and 10.2"
            },
            {
              "pts": 2,
              "item": "49 and 5 months"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Write down the estimator of the variance that uses sums by month, and show that it has the right expectation at the true $\\theta_0$. When does it fail?",
          "hints": [
            "Let $S_t=\\sum_iV_{it}U_{it}$."
          ],
          "solution": "<p>$\\hat{\\operatorname{Var}}=\\frac{\\sum_tS_t^2}{(\\sum_{it}V_{it}^2)^2}$ with $S_t=\\sum_iV_{it}U_{it}$, in practice with $\\hat U$. $S_t\\approx N\\sigma_V^2f_t+\\sum_iV_{it}e_{it}$ has variance $N^2\\sigma_V^4\\sigma_f^2+N\\sigma_V^2\\sigma_e^2$. Sum over $T$ months and divide by $(NT\\sigma_V^2)^2$: $\\frac{\\sigma_f^2}T+\\frac{\\sigma_e^2}{NT\\sigma_V^2}$.</p><p>It fails if the $S_t$ are correlated over time: overlapping returns, a persistent premium, or persistent components of stocks in both $V$ and $e$. It is also too small with few months, because $\\hat\\theta$ is fitted and there are only $T$ squares to average.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Estimator"
            },
            {
              "pts": 1,
              "item": "Expectation"
            },
            {
              "pts": 1,
              "item": "Two failures"
            }
          ]
        }
      ],
      "takeaway": "Stocks remove idiosyncratic noise. Only months remove the uncertainty about the premium itself."
    }
  ]
});
