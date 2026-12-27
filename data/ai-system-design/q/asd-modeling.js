LAB.extend("asd-modeling", {
  "questions": [
    {
      "id": "asd-modeling-q1",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>The platform's at-risk model is used in two ways: (i) a weekly list of students that advisors contact (capacity-limited), and (ii) a probability of passing shown to each student. Two countries, A and B, have different historical fail-or-withdraw rates, about 10% and 25%. A review finds that the model is calibrated within each country, but among students who did go on to pass, the share who were flagged is 6% in A and 17% in B (a false-positive-rate gap), and among those who failed, the share not flagged is higher in A.</p><ol><li>State the two fairness positions in this dispute and the published argument behind each.</li><li>Prove or explain why calibration within groups and equal false-positive and false-negative rates cannot all hold here (outside trivial cases).</li><li>Decide, separately for use (i) and use (ii), which property you would require, what you would give up, and what you would report on the dashboard.</li></ol>",
      "whyItMatters": "Slice-based evaluation by country (DMLS ch.6) quickly produces exactly this table. Without knowing the impossibility result, a team either chases a fix that cannot exist or picks a criterion without saying so.",
      "hints": [
        "Start from what calibration within a group implies for the average score among the group's positives and negatives, and how that depends on the base rate.",
        "Chouldechova writes the false-positive rate as a function of the base rate, the positive predictive value and the false-negative rate; plug in different base rates with equal PPV and FNR.",
        "Think about who reads each output: a probability is read literally by one student; a flag allocates a scarce resource between students."
      ],
      "keyPoints": [
        "Error-rate position: ProPublica's analysis of a recidivism score argued that unequal false-positive and false-negative rates across groups are unfair, regardless of calibration; Chouldechova shows algebraically that with different base rates and equal PPV (or calibration), FPR and FNR must differ: $\\mathrm{FPR}=\\frac{\\pi}{1-\\pi}\\frac{1-\\mathrm{PPV}}{\\mathrm{PPV}}(1-\\mathrm{FNR})$.",
        "Calibration position: a score read as a probability must mean the same thing in every group; Kleinberg, Mullainathan and Raghavan prove that calibration within groups plus balance for the positive class and the negative class can hold together only with perfect prediction or equal base rates. Pleiss et al. show that calibration is compatible only with a single relaxed error-rate constraint, achieved by withholding information (randomizing some predictions), which lowers accuracy.",
        "For (ii), the shown probability: require calibration within country (and sitting), because a student in B must be able to trust 70% to mean 70%; report reliability per country with intervals.",
        "For (i), the outreach list: the decision is an allocation; options include per-country thresholds to equalize recall, or ranking by calibrated risk and accepting unequal FPR; state the choice, report FPR, FNR and recall at capacity per country, and consider the cost of a missed at-risk student versus an unnecessary contact.",
        "A strong answer notes that the base-rate difference may itself reflect access problems (language, time zone of live classes), so the choice of criterion does not replace investigating why B fails more."
      ],
      "followUps": [
        "If the model must not use country as a feature, does calibration within country still hold? Construct a case where it fails.",
        "How would you set per-country thresholds when capacity is a single global number?"
      ],
      "source": { "label": "DMLS ch.6, §Evaluation Methods → Slice-Based Evaluation and Invariance Tests (motivated by); Kleinberg et al. (2016); Chouldechova (2016)", "url": "", "relation": "motivated by" },
      "sides": [
        {
          "position": "Error rates must be balanced across groups: unequal false-positive or false-negative rates impose unequal burdens even if the score is calibrated.",
          "refs": [
            { "label": "Angwin, Larson, Mattu & Kirchner (ProPublica, 2016) — Machine Bias", "url": "https://www.propublica.org/article/machine-bias-risk-assessments-in-criminal-sentencing" },
            { "label": "Chouldechova (2016) — Fair prediction with disparate impact: A study of bias in recidivism prediction instruments", "url": "https://arxiv.org/abs/1610.07524" }
          ]
        },
        {
          "position": "Calibration within groups is the essential property of a risk score; with unequal base rates, error-rate balance can only be bought by giving up calibration or accuracy.",
          "refs": [
            { "label": "Kleinberg, Mullainathan & Raghavan (ITCS 2017) — Inherent Trade-Offs in the Fair Determination of Risk Scores", "url": "https://arxiv.org/abs/1609.05807" },
            { "label": "Pleiss, Raghavan, Wu, Kleinberg & Weinberger (NIPS 2017) — On Fairness and Calibration", "url": "https://arxiv.org/abs/1709.02012" }
          ]
        }
      ]
    },
    {
      "id": "asd-modeling-q2",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>The QBank team wants to replace its item-response model (student ability and item difficulty, plus practice counts) with a deep knowledge-tracing sequence model, citing the original DKT paper's large AUC gain over Bayesian knowledge tracing. A colleague cites two 2016 papers that found the gain largely disappears against well-specified simpler models.</p><ol><li>Summarize each side's evidence and explain mechanistically where DKT's original advantage came from and what the simpler models added to close the gap.</li><li>Apply the DMLS model-selection tips (state-of-the-art trap, equal tuning effort, performance now versus later, trade-offs, assumptions) to this decision for the platform.</li><li>Specify the offline comparison you would run before deciding, including splits, metrics beyond AUC and slices.</li></ol>",
      "whyItMatters": "Knowledge tracing drives item selection and mastery estimates, and the same dispute recurs for every new architecture. It is a clean case of the chapter's warning that a published gain may be an unequal comparison.",
      "hints": [
        "What did vanilla BKT lack that a sequence model gets for free: forgetting, student-level ability, interactions between skills?",
        "Interpretability matters here: the platform shows item difficulties to content authors and mastery per topic to students.",
        "Consider student-level splits, cold-start items, calibration of the predicted correctness, and stability of the item-difficulty estimates."
      ],
      "keyPoints": [
        "Piech et al. reported large AUC gains of DKT over standard BKT on public datasets, attributing them to the RNN's ability to model skill interactions and long histories.",
        "Khajah, Lindsey and Mozer show that BKT extended with forgetting, latent student ability and skill discovery matches DKT; Wilson et al. find that IRT-style models (and Bayesian extensions) match or beat DKT. The comparison was largely against an under-specified baseline: the state-of-the-art trap and unequal model effort.",
        "Trade-offs for the platform: IRT parameters (item difficulty, student ability) are interpretable and directly useful to content authors; the sequence model may win with long histories and many items but is harder to explain and monitor.",
        "Comparison design: student-level splits (and a time split), equal tuning budgets and seeds, AUC plus log loss and calibration of predicted correctness, slices for new students, rare skills and new items; decide on the size of the gain relative to seed variance.",
        "Assumptions: IRT assumes a static ability within a window; if students learn quickly within the window, a dynamic model (KT) is justified, which is a testable claim (residual drift over time)."
      ],
      "followUps": [
        "How would you combine the two: use IRT difficulties as item features inside the sequence model, and what would that do to interpretability?",
        "Which slice would you expect the sequence model to win, and which would you expect it to lose?"
      ],
      "source": { "label": "DMLS ch.6, §Evaluating ML Models (six tips for model selection) (motivated by); Piech et al. (2015); Khajah et al. (2016); Wilson et al. (2016)", "url": "", "relation": "motivated by" },
      "sides": [
        {
          "position": "Deep sequence models substantially outperform classical knowledge tracing by learning skill interactions and long histories without hand-specified structure.",
          "refs": [
            { "label": "Piech et al. (2015) — Deep Knowledge Tracing", "url": "https://arxiv.org/abs/1506.05908" }
          ]
        },
        {
          "position": "Well-specified simpler models (BKT with forgetting and student abilities; Bayesian IRT) match or beat DKT, so the reported gain was mostly against weak baselines.",
          "refs": [
            { "label": "Khajah, Lindsey & Mozer (2016) — How deep is knowledge tracing?", "url": "https://arxiv.org/abs/1604.02416" },
            { "label": "Wilson, Karklin, Han & Ekanadham (EDM 2016) — Back to the Basics: Bayesian extensions of IRT outperform neural networks for proficiency estimation", "url": "https://arxiv.org/abs/1604.02336" }
          ]
        }
      ]
    },
    {
      "id": "asd-modeling-q3",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A model-selection memo for the at-risk model reads: <em>'We compared a transformer over raw clickstream sequences with LightGBM on weekly aggregates. After three weeks of tuning, the transformer reached validation AUC 0.842 against 0.827 for LightGBM (tuned with defaults plus one afternoon of search). Validation: a random 20% of students from the 2023–2025 cohorts. We recommend the transformer.'</em></p><p>Critique the memo using DMLS ch.6. Identify every flaw, say which direction each one biases the comparison, and rewrite the evaluation protocol so that the recommendation could be trusted.</p>",
      "whyItMatters": "Most model-selection mistakes in practice are protocol mistakes, not algorithm mistakes; this memo contains the common ones in compact form.",
      "hints": [
        "Count the trials each side got and recall what the best-of-K validation score does.",
        "Is a random student split appropriate when the model will score future cohorts?",
        "What does a 0.015 AUC difference mean without seed variance, an interval, a baseline and a cost?"
      ],
      "keyPoints": [
        "Unequal tuning effort (human bias in model selection): the transformer had many more trials, so its best validation score carries more selection bias (roughly sigma times the expected maximum of K normals, where sigma is only the noise that differs between trials) and more search; this favors the transformer.",
        "Random split across cohorts mixes time: features and label patterns from later cohorts leak into training for earlier ones; production scores a future cohort. Use a forward split (train on earlier cohorts, test on the latest complete one); sequence models that pick up cohort-specific patterns are favored by the random split.",
        "No uncertainty: a 0.015 AUC gap needs seed spread and a student-level bootstrap interval of the paired difference; no test set separate from the tuning data.",
        "Wrong metric: the decision is precision and recall at advisor capacity and calibration of the shown probability; AUC may not reflect performance in the top 5%.",
        "Missing baselines, slices and cost: heuristic baseline, per-country and per-sitting results, latency and serving cost of a sequence model, interpretability for advisors."
      ],
      "followUps": [
        "If, after equalizing budgets, the transformer still wins by 0.008 AUC but loses on calibration and costs ten times more to serve, how would you decide?"
      ],
      "source": { "label": "DMLS ch.6, §Evaluating ML Models (avoid human biases in selecting models; trade-offs) and §AutoML warning on tuning splits (adapted)", "url": "", "relation": "adapted from" }
    },
    {
      "id": "asd-modeling-q4",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Binned expected calibration error is $\\mathrm{ECE}=\\sum_k\\frac{n_k}{n}|\\bar o_k-\\bar p_k|$.</p><ol><li>Suppose the model is perfectly calibrated and, within bin $k$, every prediction equals $p_k$. Show that $\\mathbb E|\\bar o_k-p_k|\\approx\\sqrt{2/\\pi}\\sqrt{p_k(1-p_k)/n_k}$ for large $n_k$, and compute it for $p_k=0.5$ with $n_k=300$ and $n_k=50$.</li><li>Explain why this makes ECE comparisons between two models evaluated on different-sized sets, or with different numbers of bins, unreliable. Which way does adding bins push ECE for a calibrated model?</li><li>Propose an estimator or reporting practice that corrects for the problem, and say what it costs.</li></ol>",
      "whyItMatters": "The platform will report ECE per country and per sitting, where slices are small; without the noise floor, small slices look miscalibrated by construction.",
      "hints": [
        "$\\bar o_k$ is a binomial proportion; use the normal approximation and $\\mathbb E|Z|=\\sqrt{2/\\pi}$ for a standard normal $Z$.",
        "More bins means fewer cases per bin; how does the per-bin floor scale with $n_k$, and how many bins contribute?",
        "Think of squared errors: $\\mathbb E(\\bar o_k-p_k)^2=p_k(1-p_k)/n_k$ is known and can be subtracted."
      ],
      "keyPoints": [
        "Under calibration $\\bar o_k-p_k$ has mean 0 and SD $\\sqrt{p_k(1-p_k)/n_k}$; with $Z$ standard normal $\\mathbb E|Z|=\\sqrt{2/\\pi}\\approx0.798$, giving about 0.023 for $n_k=300$ and 0.056 for $n_k=50$ at $p_k=0.5$.",
        "The floor scales as $1/\\sqrt{n_k}$; with $K$ bins of equal size $n_k=n/K$, the weighted sum grows like $\\sqrt{K/n}$, so more bins or smaller sets inflate ECE of a calibrated model; small slices look worse.",
        "Correction: debiased squared calibration error, subtracting $\\bar o_k(1-\\bar o_k)/(n_k-1)$ per bin (Kumar, Liang and Ma; exact when the predictions in a bin are equal), or a bootstrap or permutation reference distribution under the hypothesis of calibration (resample labels from the predicted probabilities); cost is variance and the need to state the estimator.",
        "Practical reporting: fixed bins or equal-mass bins stated, minimum count per bin, intervals, and comparison with the noise floor at the same bin sizes."
      ],
      "followUps": [
        "Nixon et al. argue for adaptive (equal-mass) bins and class-wise errors. When does equal-mass binning hide miscalibration where it matters (near the decision threshold)?"
      ],
      "source": { "label": "DMLS ch.6, §Evaluation Methods → Model Calibration (motivated by); Kumar, Liang & Ma (2019), Verified Uncertainty Calibration", "url": "https://arxiv.org/abs/1909.10155", "relation": "motivated by" }
    },
    {
      "id": "asd-modeling-q5",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>The at-risk model outputs a probability $p$ that is overconfident; let $s=\\log\\frac{p}{1-p}$ be its log-odds. You apply, separately, (a) Platt scaling $\\sigma(as+b)$ with $a>0$, (b) isotonic regression, both fitted on a calibration cohort, and (c) you multiply class weights by 3 for the positive class and retrain.</p><p>For each of (a), (b), (c), predict the direction of change on the test cohort of: AUC, precision at a fixed capacity of 600 students, log loss, ECE and the mean predicted probability. Justify each prediction and say which one you are least sure of.</p>",
      "whyItMatters": "Teams often 'fix calibration' by retraining with reweighting, or are surprised that calibration does not change who gets contacted. Predicting these effects separates ranking from probability quality.",
      "hints": [
        "Which of the three is a monotone transformation of the existing score?",
        "Isotonic produces a step function: what happens to scores that land on the same step?",
        "Class reweighting changes the effective base rate the model is trained on."
      ],
      "keyPoints": [
        "Platt on the log-odds with $a>0$ is strictly monotone (a negative fitted $a$ would reverse the order, so check it): AUC and precision at fixed capacity unchanged; log loss and ECE improve if the calibration cohort resembles the test cohort; the mean prediction moves toward the observed base rate.",
        "Isotonic is monotone but not strictly: ties can change AUC slightly (usually a little down) and top-k membership among tied students becomes arbitrary; calibration usually improves more than Platt with enough data, can overfit with little data.",
        "Positive-class reweighting changes the model: ranking can change a little (sometimes better recall in the top k), but probabilities shift upward by roughly the reweighting odds factor, so ECE and log loss worsen unless recalibrated.",
        "Least certain: the effect on test-set ECE when the test cohort's base rate differs from the calibration cohort's (a shift can make the calibrated map wrong)."
      ],
      "followUps": [
        "Derive the prior-shift correction that maps probabilities trained with positive weight $w$ back to the original base rate."
      ],
      "source": { "label": "DMLS ch.6, §Evaluation Methods → Model Calibration (Platt scaling) (motivated by); Guo et al. (2017)", "url": "", "relation": "motivated by" }
    },
    {
      "id": "asd-modeling-q6",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>Two claims are made in a design review of an ensemble for the probability of passing:</p><ol><li><em>'Averaging the probabilities of two calibrated models gives a calibrated model.'</em></li><li><em>'A majority vote of three classifiers, each 70% accurate, is at least 70% accurate.'</em></li></ol><p>Give a concrete counterexample to each, explain the mechanism, and state a correct version of each claim (what does hold, and under what conditions).</p>",
      "whyItMatters": "DMLS motivates ensembles with independent-error arithmetic; both claims are natural but false extrapolations of it, and both affect a number shown to students.",
      "hints": [
        "For calibration, take one model that knows nothing and one that knows everything.",
        "For the vote, arrange the errors so that whenever a classifier is wrong, exactly one other is wrong with it.",
        "For the correct versions, think of convex losses and Jensen's inequality, and of recalibrating after combining."
      ],
      "keyPoints": [
        "Calibration: model 1 always predicts the base rate 0.5 (calibrated), model 2 predicts 0 or 1 perfectly (calibrated); the average says 0.25 or 0.75 but the outcomes are 0% and 100%: under-confident. Averaging calibrated models with different information pulls predictions toward the middle.",
        "Vote: classifiers wrong on 30% each, arranged in pairs (1,2), (1,3), (2,3) on 15% of cases each; every bad case has two wrong votes, so the vote is wrong on 45%, accuracy 55%. If errors are disjoint, the vote is 100% accurate.",
        "Correct statements: averaged probabilities never have higher log loss or Brier score than the average member (convexity), but calibration must be restored by a post-hoc map fitted on held-out data; majority vote improves on equally good members when their errors are independent and individual accuracy exceeds 0.5. Uncorrelated in pairs is not enough for the binomial number: with three 70% classifiers the vote can then lie between 0.73 and 0.91.",
        "Practical point: measure error correlation between members before ensembling, and recalibrate the ensemble."
      ],
      "followUps": [
        "Under what model of information (for example, conditionally independent signals given the outcome) is the correct combination an average of log-odds rather than of probabilities?"
      ],
      "source": { "label": "DMLS ch.6, §Ensembles (majority-vote example) and §Evaluation Methods → Model Calibration (adapted)", "url": "", "relation": "adapted from" }
    },
    {
      "id": "asd-modeling-q7",
      "type": "design",
      "difficulty": 2,
      "prompt": "<p>Design experiment tracking and versioning for the platform's three model families (at-risk, knowledge tracing, pass probability) under two constraints: a regulator or a student may ask how a given score on a given date was produced, and students may request deletion of their data. Specify what is recorded per training run and per scoring run, where it lives, how long it is kept, what 'reproducible' means after deletions, and how you would detect that two runs differ only by nondeterminism.</p>",
      "whyItMatters": "DMLS notes that privacy rules can make old data versions unrecoverable; the platform must still explain scores, which forces a precise definition of what is versioned.",
      "hints": [
        "Separate the record needed to explain a score (inputs and model used) from the record needed to retrain the model.",
        "A data snapshot can be identified by a query plus a cut-off time plus a content hash, without keeping a copy forever.",
        "Run the same configuration with several seeds to measure the spread before comparing two configurations."
      ],
      "keyPoints": [
        "Per training run: code commit, feature-pipeline version, data snapshot id (query, cut-off, row counts, content hash), config and seed, library and hardware versions, metrics per split and slice, artifacts (model, calibration map), tuning trial log.",
        "Per scoring run: model and calibration version, as-of date, the input feature vector per student (or a hash plus retention policy), the output score and any explanation shown.",
        "Deletion: remove the student from live tables and future snapshots; keep only aggregate or hashed metadata; document that models trained on deleted data are retired on a schedule; reproducibility is defined as recreating the run on the remaining data within a stated tolerance, not bit-for-bit.",
        "Nondeterminism: seed sweeps give a run-to-run distribution; a difference within it is not evidence; deterministic flags where affordable.",
        "Access control and retention periods for scoring logs, because they contain student-level predictions."
      ],
      "followUps": [
        "Would you keep per-student feature vectors for scores shown to students for a year? Argue both sides with the privacy and the explanation requirements."
      ],
      "source": { "label": "Original design question (DMLS ch.6, §Experiment Tracking and Versioning)", "url": "", "relation": "original" }
    },
    {
      "id": "asd-modeling-q8",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>Connect three things: (1) hyperparameter search with $K$ trials and an untouched test set (DMLS ch.6, §AutoML), (2) Cawley and Talbot's selection bias in model selection, and (3) the deflated Sharpe ratio and trial counting in strategy research. Write the common statistical model, show how the bias scales with $K$ and with the noise of the selection metric, and explain what the equity researcher's practice adds that ML practice usually omits, and the reverse. Finish with a concrete rule for the platform's model selection.</p>",
      "whyItMatters": "The learner already has a well-developed intuition for backtest overfitting; mapping it onto hyperparameter search makes the chapter's one-line warning ('never tune on the test split') quantitative.",
      "hints": [
        "Model each configuration's validation score as true score plus noise; the selected maximum is biased by roughly sigma (only the noise that differs between configurations) times the expected maximum of K standard normals, about $\\sqrt{2\\ln K}$ for large K.",
        "The deflated Sharpe ratio adjusts the threshold for the number of trials and for non-normality; the ML counterpart is nested validation or a final hold-out.",
        "What do correlated trials (nearby hyperparameters) do to the effective K?"
      ],
      "keyPoints": [
        "Common model: $\\hat s_k=s_k+\\varepsilon_k$, select $\\arg\\max\\hat s_k$; with equal true scores the bias is about $\\sigma\\,\\mathbb E\\max Z_k$ (1.54 for K = 10, 2.25 for K = 50, growing like $\\sqrt{2\\ln K}$); with true scores of spread $\\tau$ (normal) the optimism is $\\sigma^2\\,\\mathbb E\\max Z_k/\\sqrt{\\sigma^2+\\tau^2}$, and it stands to the true gain as $\\sigma^2$ to $\\tau^2$ for every $K$. Here $\\sigma$ is the noise that differs between configurations; a part common to all (one easy validation cohort) biases nothing in the choice and cancels in comparisons.",
        "Cawley and Talbot: selection bias from tuning on the same data used for evaluation can be as large as differences between algorithms; nested cross-validation or a separate test set removes it (the estimate is then honest, but still noisy).",
        "Equity practice adds: counting all trials including abandoned ones, adjusting for effective number of independent trials, and stating a significance threshold that grows with trials; ML practice adds: plentiful i.i.d. hold-out data in many problems, which makes a single final test cheap.",
        "Trials whose noise is correlated through a common part have less differing noise, and near-copies among them reduce the effective K; the noise sigma depends on the validation size and on grouping (cohorts, sittings), so the effective sample size is smaller than the row count.",
        "Rule for the platform: log every trial, estimate sigma from seeds and from a paired bootstrap of differences between trials (their SD divided by $\\sqrt2$), compare only on the untouched next cohort, and require the winner to beat the incumbent by more than the paired interval."
      ],
      "followUps": [
        "How would you estimate the effective number of independent trials from the correlation matrix of trial validation scores across bootstrap resamples?"
      ],
      "source": { "label": "Original connection question (DMLS ch.6, §AutoML → Soft AutoML: Hyperparameter Tuning; Cawley & Talbot 2010)", "url": "", "relation": "original" }
    }
  ],
  "problems": [
    {
      "id": "asd-modeling-x1",
      "title": "Reliability table for a probability of passing",
      "points": 12,
      "difficulty": 2,
      "source": { "label": "DMLS ch.6, §Evaluation Methods → Model Calibration (motivated by); Platt scaling as in the scikit-learn calibration guide", "url": "", "relation": "motivated by" },
      "stem": "<p>The platform shows students a probability of passing the next sitting. On a past sitting with $n=2000$ students who reported results, the predictions are grouped into five bins (all numbers illustrative assumptions):</p><table><thead><tr><th>Bin</th><th>$n_k$</th><th>mean prediction $\\bar p_k$</th><th>observed pass rate $\\bar o_k$</th></tr></thead><tbody><tr><td>0–0.2</td><td>300</td><td>0.12</td><td>0.10</td></tr><tr><td>0.2–0.4</td><td>400</td><td>0.31</td><td>0.22</td></tr><tr><td>0.4–0.6</td><td>500</td><td>0.50</td><td>0.38</td></tr><tr><td>0.6–0.8</td><td>500</td><td>0.70</td><td>0.58</td></tr><tr><td>0.8–1.0</td><td>300</td><td>0.88</td><td>0.80</td></tr></tbody></table>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the ECE, the mean predicted probability and the observed pass rate. For each bin, compute the standard error of $\\bar o_k$ and say which bin gaps are distinguishable from sampling noise.",
          "hints": ["$\\mathrm{SE}_k=\\sqrt{\\bar o_k(1-\\bar o_k)/n_k}$; compare the gap with about two standard errors."],
          "solution": "<p>Gaps $\\bar p_k-\\bar o_k$: 0.02, 0.09, 0.12, 0.12, 0.08. Weighted: $(300\\cdot0.02+400\\cdot0.09+500\\cdot0.12+500\\cdot0.12+300\\cdot0.08)/2000=(6+36+60+60+24)/2000=0.093$. ECE $=0.093$.</p><p>Mean prediction $=(36+124+250+350+264)/2000=0.512$; observed rate $=(30+88+190+290+240)/2000=0.419$. The model overstates passing by about 9 points on average.</p><p>Standard errors: 0.017, 0.021, 0.022, 0.022, 0.023. The z-ratios of the gaps are about 1.2, 4.3, 5.5, 5.4, 3.5. Only the lowest bin is within noise; the other four gaps are clearly real. The model overstates the chance of passing in every bin above 0.2.</p>",
          "rubric": [
            { "pts": 1.5, "item": "ECE = 0.093 with the weighted computation" },
            { "pts": 1, "item": "Mean prediction 0.512 versus observed 0.419" },
            { "pts": 1.5, "item": "Per-bin SEs and the conclusion that bins 2–5 are significant, bin 1 is not" }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Fit a two-parameter Platt-type map on the logit scale, $\\operatorname{logit}\\hat p=a\\operatorname{logit}p+b$, by making it pass exactly through bins 3 and 5. Report $a$ and $b$, then the recalibrated values for bins 1, 2 and 4, and compare with the observed rates.",
          "hints": ["$\\operatorname{logit}(0.5)=0$ fixes $b$ immediately."],
          "solution": "<p>Bin 3: $\\operatorname{logit}0.5=0$, so $b=\\operatorname{logit}0.38=\\ln(0.38/0.62)=-0.490$.</p><p>Bin 5: $\\operatorname{logit}0.88=1.992$, $\\operatorname{logit}0.80=1.386$, so $a=(1.386+0.490)/1.992=0.941$.</p><p>Recalibrated: bin 1: $\\sigma(0.941\\cdot(-1.992)-0.490)=\\sigma(-2.365)=0.086$ (observed 0.10); bin 2: $\\operatorname{logit}0.31=-0.800$, $\\sigma(-1.243)=0.224$ (observed 0.22); bin 4: $\\operatorname{logit}0.70=0.847$, $\\sigma(0.308)=0.576$ (observed 0.58). The map is mostly a downward shift ($b<0$) with slight flattening ($a<1$): the model's main error is an intercept error, which is what you expect if the calibration population (or its pass rate) differs from the training population.</p>",
          "rubric": [
            { "pts": 1.5, "item": "b = −0.490 and a = 0.941" },
            { "pts": 1.5, "item": "Recalibrated values 0.086, 0.224, 0.576 compared with 0.10, 0.22, 0.58" },
            { "pts": 1, "item": "Interpretation: mainly an intercept (base-rate) error with mild overconfidence" }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Critique this evaluation before the recalibrated probability is shown to students. Give at least three problems with the data or protocol, and say what you would do about each. Then argue whether Platt or isotonic is the better choice here.",
          "hints": ["Who reports results? Where was the map fitted and where is it tested? What happens next sitting?"],
          "solution": "<ul><li>Selection: only students who reported results are in the table; if weaker students report less, the observed pass rate is biased upward and the true overconfidence is worse. Mitigate: obtain official results where consented, model the reporting probability, or weight by inverse reporting propensity; report the reporting rate per slice.</li><li>Fit and test on the same data: the map in (b) was fitted on this sitting; it must be evaluated on another sitting. Fit on sitting t, test on t+1.</li><li>Shift: pass rates vary across sittings (exam difficulty, cohort mix); an intercept error is exactly what a base-rate shift produces, so the map will drift. Monitor and refit each sitting; consider a sitting-level intercept.</li><li>Slices: calibration overall does not imply calibration per country, first attempt or resit; check reliability per slice with intervals.</li><li>Platt versus isotonic: with 2,000 cases and a distortion that is close to a logit-linear shift, Platt's two parameters are enough and are more stable across sittings; isotonic would fit bin-level noise and creates ties. Isotonic becomes attractive with much more data or a clearly non-sigmoid distortion.</li></ul>",
          "rubric": [
            { "pts": 1, "item": "Reporting selection bias and a mitigation" },
            { "pts": 1, "item": "Fit and test on different sittings" },
            { "pts": 1, "item": "Base-rate shift across sittings and slices, with monitoring or refitting" },
            { "pts": 1, "item": "Justified choice of Platt over isotonic at this sample size" }
          ]
        }
      ],
      "takeaway": "A shown probability needs a reliability table with standard errors, a recalibration map fitted on one population and tested on the next, and an explicit treatment of who is missing from the labels."
    },
    {
      "id": "asd-modeling-x2",
      "title": "Simpson's paradox in a model upgrade",
      "points": 10,
      "difficulty": 2,
      "source": { "label": "DMLS ch.6, §Evaluation Methods → Slice-Based Evaluation (Simpson's paradox) (adapted)", "url": "", "relation": "adapted from" },
      "stem": "<p>The old pass-or-fail predictor was evaluated last year; the new one this year, each on its own cohort. Results by country group, H (high pass rate, easier to predict) and L (lower pass rate):</p><table><thead><tr><th></th><th>H: students, accuracy</th><th>L: students, accuracy</th></tr></thead><tbody><tr><td>Old model, last year's cohort</td><td>1000, 92%</td><td>3000, 70%</td></tr><tr><td>New model, this year's cohort</td><td>3000, 90%</td><td>1000, 68%</td></tr></tbody></table><p>The team reports that accuracy improved from 75.5% to 84.5%.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Verify the two overall accuracies and compute both models' accuracy standardized to a 50/50 mix and to an expected production mix of 40% H and 60% L. Which model is better?",
          "hints": ["Overall accuracy is the slice-weighted average; standardization replaces each model's own weights by common ones."],
          "solution": "<p>Old: $(0.92\\cdot1000+0.70\\cdot3000)/4000=(920+2100)/4000=0.755$. New: $(2700+680)/4000=0.845$.</p><p>50/50: old $0.5\\cdot0.92+0.5\\cdot0.70=0.81$; new $0.5\\cdot0.90+0.5\\cdot0.68=0.79$. 40/60: old $0.4\\cdot0.92+0.6\\cdot0.70=0.788$; new $0.4\\cdot0.90+0.6\\cdot0.68=0.768$.</p><p>Under any common mix the old model is 2 points better, because it is 2 points better in each slice. The 9-point 'improvement' comes entirely from this year's cohort containing more H students.</p>",
          "rubric": [
            { "pts": 1, "item": "Overall accuracies verified" },
            { "pts": 1.5, "item": "Standardized accuracies 0.81/0.79 and 0.788/0.768" },
            { "pts": 0.5, "item": "Conclusion: old model better under any common mix" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Prove that if two models are evaluated on the same set of students with the same slices and each model scores every student, being better in every slice implies being better overall. Then state precisely what made the reversal possible here, and give one other way it can arise on a single evaluation set.",
          "hints": ["Write overall accuracy as $\\sum_g w_g\\,\\text{acc}_g$."],
          "solution": "<p>On a shared, fully covered set, overall accuracy is $\\sum_g w_g\\,\\text{acc}_g$ with the same $w_g=n_g/n$ for both models. If $\\text{acc}^{A}_g\\ge\\text{acc}^{B}_g$ for all $g$ with at least one strict inequality, then $\\sum_gw_g(\\text{acc}^A_g-\\text{acc}^B_g)>0$ because all $w_g>0$. So a reversal requires different weights for the two models.</p><p>Here the weights differ because the two models were evaluated on different cohorts (25/75 versus 75/25). On a single evaluation set, it can arise when models abstain or defer differently: if the new model only scores confident students (selective prediction), its accuracy is computed on a different subset, with a different slice mix. The same happens when a model's coverage differs by slice because of missing features.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Correct proof with common weights" },
            { "pts": 0.5, "item": "Reversal caused by different slice weights (different cohorts)" },
            { "pts": 1, "item": "Second mechanism: different coverage or abstention, or missing-feature coverage" }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Is the 2-point gap per slice statistically meaningful? Compute the standard error of the difference in each slice (treat the cohorts as independent samples). Then write the evaluation protocol that should have been used for the upgrade decision.",
          "hints": ["$\\mathrm{SE}=\\sqrt{p_1(1-p_1)/n_1+p_2(1-p_2)/n_2}$."],
          "solution": "<p>H: $\\sqrt{0.92\\cdot0.08/1000+0.90\\cdot0.10/3000}=\\sqrt{0.0000736+0.00003}=0.0102$; the gap of 0.02 is about 2.0 SE. L: $\\sqrt{0.70\\cdot0.30/3000+0.68\\cdot0.32/1000}=\\sqrt{0.00007+0.0002176}=0.0170$; the gap is about 1.2 SE. Combined over slices the evidence is moderate, and in any case the different cohorts also differ in difficulty, so the per-slice difference mixes model and cohort.</p><p>Protocol: score both models on the same, most recent complete cohort (a backtest of the old model is free, it only needs features as of the same dates); compare paired per student (McNemar on discordant students, or a bootstrap of the paired difference); report overall and per slice, standardized to the expected production mix; add calibration and precision at capacity, not only accuracy; decide in advance the minimum gain worth the switch.</p>",
          "rubric": [
            { "pts": 1, "item": "SE ≈ 0.010 (H) and ≈ 0.017 (L) with z ≈ 2.0 and 1.2" },
            { "pts": 1, "item": "Notes that cohort differences confound even the per-slice comparison" },
            { "pts": 2, "item": "Protocol: same cohort, paired test, standardized mix, relevant metrics, pre-set threshold" }
          ]
        }
      ],
      "takeaway": "Aggregation can only reverse a comparison when the two models are weighted by different slice mixes; evaluate both on the same students and standardize to the mix you will serve."
    },
    {
      "id": "asd-modeling-x3",
      "title": "How much does an ensemble buy?",
      "points": 12,
      "difficulty": 2,
      "source": { "label": "DMLS ch.6, §Ensembles (majority-vote example, bagging) (adapted); Krogh–Vedelsby ambiguity decomposition", "url": "", "relation": "adapted from" },
      "stem": "<p>The team considers ensembling models for (i) a binary at-risk flag and (ii) a regression that predicts a student's next mock-exam score.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Three flag classifiers are each 70% accurate with independent errors. Compute the majority-vote accuracy, and do the same for 5 and 11 such classifiers.",
          "hints": ["Sum binomial probabilities of a strict majority being correct."],
          "solution": "<p>$M=3$: $0.7^3+3\\cdot0.7^2\\cdot0.3=0.343+0.441=0.784$. $M=5$: $\\sum_{k=3}^{5}\\binom5k0.7^k0.3^{5-k}=0.3087+0.36015+0.16807=0.837$. $M=11$: $\\sum_{k\\ge6}\\binom{11}k0.7^k0.3^{11-k}=0.922$. Gains shrink with each addition, and all require independent errors.</p>",
          "rubric": [
            { "pts": 1, "item": "0.784 for M = 3" },
            { "pts": 1, "item": "0.837 for M = 5" },
            { "pts": 1, "item": "0.922 for M = 11 with the independence caveat" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "For the regression ensemble, members have prediction-error variance $\\sigma^2$ each and pairwise correlation $\\rho$. Derive the variance of the averaged prediction's error, and evaluate it for $\\rho=0.6$ and $M=1,5,25$. What is the limit?",
          "hints": ["$\\operatorname{Var}(\\frac1M\\sum e_m)=\\frac1{M^2}\\big(M\\sigma^2+M(M-1)\\rho\\sigma^2\\big)$."],
          "solution": "<p>$\\operatorname{Var}\\big(\\frac1M\\sum_me_m\\big)=\\frac{1}{M^2}\\big[M\\sigma^2+M(M-1)\\rho\\sigma^2\\big]=\\rho\\sigma^2+\\frac{(1-\\rho)\\sigma^2}{M}$.</p><p>With $\\rho=0.6$: $M=1$: $\\sigma^2$; $M=5$: $0.68\\sigma^2$; $M=25$: $0.616\\sigma^2$; limit $0.6\\sigma^2$. Five members already capture 80% of the achievable reduction ($0.32$ of $0.40$). A bias that all members share is not reduced at all.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Derivation of ρσ² + (1−ρ)σ²/M" },
            { "pts": 1, "item": "Values 1, 0.68, 0.616 and limit 0.6 (times σ²)" },
            { "pts": 0.5, "item": "States that bias is unchanged" }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "For one student whose true next score is 72, three regressors predict 62, 70 and 75. Compute the squared error of the averaged prediction, the average squared error of the members, and the average squared deviation of members from the average (the ambiguity). Verify the identity linking them and interpret it.",
          "hints": ["The identity is $(\\bar f-y)^2=\\frac1M\\sum(f_m-y)^2-\\frac1M\\sum(f_m-\\bar f)^2$."],
          "solution": "<p>Average prediction $\\bar f=69$; ensemble error $(69-72)^2=9$. Member errors: $100,4,9$, average $37.67$. Ambiguity: $(62-69)^2=49$, $(70-69)^2=1$, $(75-69)^2=36$, average $28.67$. Check: $37.67-28.67=9$.</p><p>Interpretation: the ensemble's squared error equals the average member error minus how much members disagree; disagreement is pure gain for squared loss, which is why diversity is valuable, provided it does not come from making members individually much worse.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Values 9, 37.67 and 28.67" },
            { "pts": 0.5, "item": "Identity verified" },
            { "pts": 1, "item": "Interpretation: disagreement reduces error, trade-off with member accuracy" }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "A colleague proposes ensembling five LightGBM models trained with different seeds for the at-risk flag. Critique this proposal using parts (a)–(c) and the chapter's production remarks, and propose a better ensemble or a reason not to ensemble.",
          "hints": ["What is $\\rho$ for seed variants of the same model on the same features?"],
          "solution": "<p>Seed variants of boosted trees on the same rows and features have highly correlated errors ($\\rho$ near 1; to be measured), so by (b) the variance reduction is tiny and by (a) the independent-error arithmetic does not apply. Costs are real: five models to version, monitor and explain, and the averaged probabilities must be recalibrated. This does not carry over to unstable learners: networks from different seeds disagree much more, and averaging them often pays. Better: combine models with different information or inductive bias (a tree on weekly aggregates, a logistic model on a few interpretable features, a knowledge-tracing mastery estimate), measure their error correlation on validation, and keep the ensemble only if precision at capacity or calibration improves by more than the seed spread. Reason not to ensemble: advisors need explanations, and a single calibrated tree with monotone constraints may be nearly as good.</p>",
          "rubric": [
            { "pts": 1, "item": "Seed variants of boosted trees on the same data have ρ near 1, so little gain" },
            { "pts": 1, "item": "Production costs and recalibration" },
            { "pts": 1, "item": "Diverse alternative with a measurable acceptance criterion, or a justified no" }
          ]
        }
      ],
      "takeaway": "Ensembles buy variance reduction in proportion to member disagreement; the floor is ρσ², a shared bias is untouched, and seed variants of boosted trees on the same data add little. For networks, whose runs differ more, seeds can be worth averaging."
    },
    {
      "id": "asd-modeling-x4",
      "title": "Memory, communication and bubbles for a 1B-parameter sequence model",
      "points": 13,
      "difficulty": 3,
      "source": { "label": "DMLS ch.6, §Distributed Training (motivated by); Rajbhandari et al. (2019), ZeRO; Huang et al. (2018), GPipe", "url": "", "relation": "motivated by" },
      "stem": "<p>The provider considers training a 1-billion-parameter sequence model over all students' interaction histories (an assumption for this exercise). Training uses mixed-precision Adam on 8 GPUs with 24 GB each, connected at an effective all-reduce bandwidth of 25 GB/s per GPU (assumption).</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the memory per GPU for model states (weights, gradients, optimizer) with plain data parallelism and with ZeRO stages 1, 2 and 3. Which configurations leave room for activations?",
          "hints": ["16 bytes per parameter in total: 2 fp16 weights, 2 fp16 gradients, 12 fp32 master weights and moments."],
          "solution": "<p>Plain data parallelism replicates everything: $16\\times10^9$ bytes = 16 GB per GPU, leaving 8 GB for activations and buffers. ZeRO-1 shards the 12 bytes of optimizer state: $2+2+12/8=5.5$ bytes per parameter, 5.5 GB. ZeRO-2 also shards gradients: $2+14/8=3.75$ GB. ZeRO-3 shards parameters too: $16/8=2$ GB. All fit, but plain DDP leaves only 8 GB, which may force small micro-batches or activation checkpointing for long sequences; ZeRO-1 or 2 leaves about 18–20 GB at a modest communication cost.</p>",
          "rubric": [
            { "pts": 1, "item": "16 GB plain data parallelism" },
            { "pts": 2, "item": "5.5, 3.75 and 2 GB for ZeRO stages 1–3" },
            { "pts": 1, "item": "Interpretation of activation headroom" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Estimate the bytes each GPU sends and receives per step in a ring all-reduce of fp16 gradients, and the time at 25 GB/s. If the backward pass takes 0.5 s per step, is communication a bottleneck?",
          "hints": ["Ring all-reduce moves about $2(N-1)/N$ times the gradient size per GPU."],
          "solution": "<p>Gradient size $2\\times10^9$ bytes = 2 GB. Traffic $2\\cdot\\frac78\\cdot2=3.5$ GB per GPU per step, about $3.5/25=0.14$ s. Bucketed all-reduce overlaps with the 0.5 s backward pass, so it should be largely hidden; it becomes a bottleneck if bandwidth drops several-fold (for example across machines without fast interconnect) or if per-step compute shrinks (smaller batches).</p>",
          "rubric": [
            { "pts": 1.5, "item": "3.5 GB per GPU and about 0.14 s" },
            { "pts": 1.5, "item": "Overlap argument and when it breaks" }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Suppose instead the model is split into 4 pipeline stages. Compute the bubble fraction with 8 and 32 micro-batches, and explain the trade-off in choosing the number of micro-batches.",
          "hints": ["Idle fraction $(p-1)/(m+p-1)$."],
          "solution": "<p>$p=4$, $m=8$: $3/11=27.3\\%$ idle. $m=32$: $3/35=8.6\\%$. More micro-batches shrink the bubble, but with a fixed mini-batch each micro-batch gets smaller, which lowers per-kernel efficiency, and activations for all in-flight micro-batches must be stored (or recomputed). Pipeline parallelism is only worth it when the model does not fit on one device, which part (a) shows is not the case here.</p>",
          "rubric": [
            { "pts": 1.5, "item": "27.3% and 8.6%" },
            { "pts": 1, "item": "Trade-off: smaller micro-batches and activation memory" },
            { "pts": 0.5, "item": "Notes pipeline is unnecessary given (a)" }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Critique the plan itself: should the platform train this model at all? Name what you would need to see first, and one hidden comparability problem if the team later changes from 8 to 16 GPUs.",
          "hints": ["Recall the four phases and the knowledge-tracing debate. What happens to the effective batch size?"],
          "solution": "<p>The plan skips phases: the at-risk and knowledge-tracing problems have strong small baselines (trees, IRT, BKT extensions), and published comparisons found deep KT gains mostly vanish against well-specified simple models. Before spending on a 1B model, the team should show a learning curve that is still rising for a smaller sequence model, a gain over the IRT and tree baselines beyond seed variance, and a use that needs it (for example cross-product transfer). Comparability: doubling GPUs with the same per-GPU batch doubles the effective batch; the learning rate and warm-up must be retuned (linear scaling only up to the critical batch size), so results before and after are not comparable unless the effective batch is held fixed or the change is recorded as a hyperparameter change.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Phase argument with concrete evidence required (baselines, learning curves)" },
            { "pts": 1.5, "item": "Effective batch size changes with GPU count; learning-rate retuning and recording" }
          ]
        }
      ],
      "takeaway": "Do the bytes-per-parameter, bytes-per-step and bubble arithmetic before choosing a parallelism strategy, and ask first whether the model needs to be large at all."
    },
    {
      "id": "asd-modeling-x5",
      "title": "Hyperparameter search budgets and the winner's curse",
      "points": 12,
      "difficulty": 2,
      "source": { "label": "DMLS ch.6, §AutoML → Soft AutoML: Hyperparameter Tuning (motivated by); Bergstra & Bengio (2012); Li et al. (2018), Hyperband", "url": "", "relation": "motivated by" },
      "stem": "<p>The at-risk model has three hyperparameters, of which only the learning rate matters much (assumption). The team has a budget of 64 full training runs.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Compare a 4×4×4 grid with 64 random trials: how many distinct learning-rate values does each explore? With random search, what is the probability that at least one trial lands in the best 5% of the space, and how many trials give 95%?",
          "hints": ["$1-(1-q)^n$."],
          "solution": "<p>The grid explores 4 learning-rate values (each repeated 16 times over the unimportant axes); random search explores 64. $P=1-0.95^{64}\\approx0.96$; for 95% solve $0.95^n\\le0.05$: $n\\ge\\ln0.05/\\ln0.95=58.4$, so 59 trials (with 60 trials $P=0.954$).</p>",
          "rubric": [
            { "pts": 1, "item": "4 versus 64 distinct values" },
            { "pts": 1, "item": "P ≈ 0.96 for 64 trials" },
            { "pts": 1, "item": "59 trials for 95%" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Successive halving starts 81 configurations at 1 unit of budget (1/81 of a full run) and keeps the best third at each round, tripling their budget, until one configuration has a full run. Compute the total budget in full-run units and compare with training all 81 fully. State the main risk.",
          "hints": ["Rounds: 81 at 1, 27 at 3, 9 at 9, 3 at 27, 1 at 81 units."],
          "solution": "<p>Each round costs 81 units: $81\\cdot1+27\\cdot3+9\\cdot9+3\\cdot27+1\\cdot81=405$ units $=5$ full runs. Training all fully costs $81\\cdot81=6561$ units $=81$ runs. Risk: rankings at low budget may not match rankings at full budget (a small learning rate looks bad early but wins late; regularized configurations start slower), so good configurations are eliminated early. Hyperband hedges by running several brackets with different starting budgets.</p>",
          "rubric": [
            { "pts": 1.5, "item": "405 units (5 runs) versus 6561 (81 runs)" },
            { "pts": 1.5, "item": "Low-fidelity ranking risk and the Hyperband hedge" }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Suppose 50 configurations are effectively equally good and the validation AUC of each has noise with SD 0.01 that is independent between configurations. (All are scored on the same students; the part of the error common to all is not included in the 0.01.) Estimate the expected optimism of the best validation AUC. What does this imply for the number reported to stakeholders?",
          "hints": ["The expected maximum of 50 standard normals is about 2.25."],
          "solution": "<p>Optimism $\\approx0.01\\times2.25=0.0225$ AUC. The winner's validation score overstates its true AUC by about 2 points even though no configuration is better than another. Only noise that differs between configurations has this effect: an easy validation cohort raises all 50 scores alike and does not favor a winner, though it adds its own error to the reported number. The reported number must come from data the search never touched (the next cohort), and the comparison with the incumbent must use that test set with a paired interval.</p>",
          "rubric": [
            { "pts": 1.5, "item": "About 0.022 AUC" },
            { "pts": 1.5, "item": "Report on untouched test data; paired comparison with incumbent" }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "The validation set is 5,000 students from a single cohort, but students are grouped in 40 study groups with shared tutors. Explain why the noise SD of the validation AUC may be larger than a naive i.i.d. calculation suggests, and how you would estimate it properly.",
          "hints": ["Think of clustered standard errors and the effective sample size."],
          "solution": "<p>Outcomes within a study group are correlated (shared tutor, schedule, peer effects), so the effective number of independent observations is between 40 and 5,000; the naive SD understates the noise and usually understates the winner's curse and overstates the significance of differences as well. Estimate by a cluster bootstrap that resamples study groups (and, across years, by comparing cohorts), and use it in two ways: the SD of one AUC for the interval of the reported number, and the SD of differences between configurations, resampled on the same groups, for the paired test and, divided by $\\sqrt2$, for the optimism estimate. The common part of the noise cancels in the second, so using the first there would overstate the optimism.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Within-group correlation reduces effective sample size" },
            { "pts": 1.5, "item": "Cluster bootstrap over groups (or cohorts) and its use" }
          ]
        }
      ],
      "takeaway": "Random or adaptive search spends a fixed budget where it matters, but every search is a multiple test: estimate the noise honestly and report on untouched data."
    },
    {
      "id": "asd-modeling-x6",
      "title": "Design: offline evaluation plan for the at-risk early-warning model",
      "points": 15,
      "difficulty": 3,
      "source": { "label": "DMLS ch.6, §Model Offline Evaluation (Baselines; Evaluation Methods) (motivated by)", "url": "", "relation": "motivated by" },
      "stem": "<p>The platform has 10,000 active students preparing for the next sitting. Assumptions for this exercise: 15% will fail or withdraw (1,500 students); advisors can contact 600 students per week. The current rule flags students with no login for 14 days; it flags 1,200 students, of whom 480 go on to fail or withdraw. A new model's top 600 contain 330 students who go on to fail or withdraw (measured on last year's cohort).</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute precision and recall at capacity (600 contacts) for random selection, for the current rule (advisors pick 600 of its 1,200 flags at random), and for the model. Compute the model's lift over the rule and a 95% interval half-width for the model's precision.",
          "hints": ["Random: precision equals the base rate. Rule: precision 480/1200."],
          "solution": "<p>Random: precision 0.15, $600\\cdot0.15=90$ true positives, recall $90/1500=0.06$. Rule: precision $480/1200=0.40$, $240$ true positives in 600, recall $0.16$. Model: precision $330/600=0.55$, recall $0.22$. Lift over the rule $0.55/0.40=1.375$. Half-width $1.96\\sqrt{0.55\\cdot0.45/600}=1.96\\cdot0.0203\\approx0.040$. The 15-point gap over the rule is well outside this, though the comparison should be paired on the same cohort.</p>",
          "rubric": [
            { "pts": 1, "item": "Random 0.15 / 0.06" },
            { "pts": 1, "item": "Rule 0.40 / 0.16" },
            { "pts": 1, "item": "Model 0.55 / 0.22, lift 1.375" },
            { "pts": 1, "item": "Half-width ≈ 0.04" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Explain why precision and recall at capacity are the primary metrics here rather than AUC, and why calibration still matters for this model even though advisors only use the ranking.",
          "hints": ["Who uses the expected number of at-risk students? What else reads the score?"],
          "solution": "<p>The decision is a top-600 selection, so only the ranking at the top matters; AUC averages over all pairs, including pairs far from the cut. Calibration still matters because (1) capacity planning uses the expected number of at-risk students, the sum of probabilities; (2) the same score feeds the student-facing pass probability; (3) thresholds per slice or alerts ('risk above 50%') need a meaning; (4) calibration drift is an early sign of distribution shift.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Top-k decision argument against AUC" },
            { "pts": 1.5, "item": "At least two reasons calibration still matters" }
          ]
        },
        {
          "label": "c",
          "points": 8,
          "prompt": "Write a 1–2 page design doc for evaluating (offline and online) and operating this model: requirements (functional, SLOs for latency, quality, cost), data, architecture, evaluation (offline and online), cost per student, risks (privacy, safety, failure modes) and monitoring. Use numbers where you can and label assumptions.",
          "hints": ["Batch scoring is enough; the expensive part is advisor time. Interventions change outcomes, so offline labels on treated students are biased."],
          "solution": "<h4>Requirements</h4><ul><li>Functional: weekly ranked list of students at risk of failing or withdrawing before the next sitting, with top reasons; a calibrated risk score reused by the pass-probability feature.</li><li>SLOs: list ready by Monday 06:00 local time (batch, latency irrelevant beyond that); quality: precision at 600 at least 0.50 and recall at least 0.20 on the latest complete cohort, ECE below 0.03 overall; per country, no more than 0.02 above what a perfectly calibrated model would show on the same number of students (with 300 students and 5 to 10 bins that alone is roughly 0.03 to 0.04, so a fixed limit of 0.05 would raise false alarms); cost below 0.05 currency units per student per month for compute (assumption).</li></ul><h4>Data</h4><ul><li>Weekly point-in-time features: logins, video and reading time, QBank attempts and accuracy by topic, mock-exam scores, days since last activity, plan type, country, first attempt or resit. Label: failed or withdrew before or at the sitting, available months later; reported results plus withdrawal records.</li><li>Splits: train on earlier cohorts, calibrate on the previous cohort, test on the latest complete cohort. Exclude features that are consequences of advisor contact.</li></ul><h4>Architecture</h4><ul><li>Gradient-boosted trees with monotone constraints (a higher count of passed mocks never raises risk while the other features stay fixed), Platt calibration of the log-odds on the calibration cohort, feature contributions for reasons. Weekly batch job; scores and versions logged.</li></ul><h4>Evaluation</h4><ul><li>Offline: baselines (random, 14-day rule, tutors' lists where available); precision and recall at 600 with paired bootstrap against the rule; reliability diagrams; slices by country, sitting, cohort, first attempt versus resit, device; behavioral tests (one-week data gap, country swap with all else fixed, which shows direct use only, directional tests on mocks and inactivity with all features recomputed from the changed event).</li><li>Online: because contact changes outcomes, past labels measure untreated outcomes; run a randomized holdout (for example a random 10% of the model's top 600 are not contacted that week) and estimate the uplift of contact on the pass rate; sample size: detecting a 5-point drop from the 55% fail rate among flagged students needs roughly 1,560 students per arm at 80% power and two-sided 5% ($7.85\\cdot(0.55\\cdot0.45+0.50\\cdot0.50)/0.05^2\\approx1{,}560$); a 10% holdout of 600 weekly flags gives at most 60 new students per week (fewer, because the same students are flagged again), so at least 26 weeks: either hold out more (with the advisors' agreement, and an ethics check on withholding help) or accept a test that spans more than one sitting.</li></ul><h4>Cost</h4><ul><li>Compute: 10,000 students, a few hundred features, training in minutes, scoring in seconds: negligible (well under 0.01 per student per month). Advisor time dominates: 600 contacts × 15 minutes = 150 hours per week. The value case is extra passes per advisor hour: model about 330 at-risk contacted versus 240 with the rule, 90 more at-risk students reached per week at equal advisor cost.</li></ul><h4>Risks</h4><ul><li>Privacy: student-level behavioral data; purpose limitation and consent in the terms, minimal retention of scoring logs, access only for advisors of that student, deletion requests honored in features and future training.</li><li>Fairness and harm: flags may stigmatize; per-country error rates and calibration reported; the student never sees the label 'at risk', only supportive outreach.</li><li>Failure modes: data outage produces mass false flags (guard: refuse to publish when feature completeness drops); feedback loop through interventions; label delay hides drift for months.</li></ul><h4>Monitoring</h4><ul><li>Feature completeness and distribution drift weekly (PSI per key feature); score distribution and number flagged above thresholds; proxy outcomes (mock scores, activity in the following four weeks) as early labels; calibration and precision at capacity when sitting results arrive; per-slice dashboards; retraining each sitting with the same evaluation gate.</li></ul>",
          "rubric": [
            { "pts": 1, "item": "Requirements with concrete SLOs (timing, quality at capacity, calibration, cost)" },
            { "pts": 1, "item": "Data: point-in-time features, delayed label, forward splits, intervention leakage" },
            { "pts": 1, "item": "Architecture justified (simple calibrated model, batch, reasons)" },
            { "pts": 2, "item": "Evaluation: baselines, paired comparison, slices, behavioral tests, plus an online holdout with a sample-size estimate" },
            { "pts": 1, "item": "Cost per student and advisor-time economics" },
            { "pts": 1, "item": "Risks: privacy, fairness or harm, failure modes" },
            { "pts": 1, "item": "Monitoring: drift, completeness, proxy labels, delayed-label metrics, slices" }
          ]
        }
      ],
      "takeaway": "For a capacity-limited intervention, evaluate at capacity against the rule it replaces, keep the score calibrated because other consumers read it, and plan a randomized holdout because the intervention changes the labels."
    },
    {
      "id": "asd-modeling-x7",
      "title": "Design: a calibrated probability of passing from a knowledge-tracing model",
      "points": 15,
      "difficulty": 3,
      "source": { "label": "DMLS ch.6, §Evaluation Methods → Model Calibration and Confidence Measurement (motivated by); item response theory as in Wilson et al. (2016)", "url": "", "relation": "motivated by" },
      "stem": "<p>A Rasch-type model gives the probability that a student with ability $\\theta$ answers an item of difficulty $b$ correctly: $P=\\sigma(\\theta-b)$. The real exam has 100 items and a pass mark of 70 correct (assumptions for this exercise). For simplicity, treat all items as having the same difficulty relative to the student, so that each is answered correctly with probability $q=\\sigma(\\theta-b)$, independently given $\\theta$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "(i) For $\\theta=0.5$ and $b=-0.3$, compute $P$. (ii) A student's estimate gives $q=0.74$. Assuming $\\theta$ is known exactly, compute the probability of passing with a normal approximation (continuity correction). (iii) Now the ability estimate has standard error 0.4 on the logit scale. Explain the direction of the effect on the pass probability; the numerical average over $\\theta$ gives about 0.69. Check the order of magnitude with a three-point quadrature (nodes $\\hat\\theta$ and $\\hat\\theta\\pm\\sqrt3\\cdot0.4$, weights 2/3, 1/6, 1/6), given pass probabilities of about 0.013 and 1.00 at the outer nodes.",
          "hints": ["Score mean $100q$, SD $\\sqrt{100q(1-q)}$. For (iii): the pass probability as a function of $\\theta$ is steep and S-shaped around the pass mark."],
          "solution": "<p>(i) $\\sigma(0.5+0.3)=\\sigma(0.8)=0.690$.</p><p>(ii) Mean 74, SD $\\sqrt{100\\cdot0.74\\cdot0.26}=4.39$. $P(X\\ge70)\\approx P(Z\\ge(69.5-74)/4.39)=P(Z\\ge-1.03)=0.848$ (the exact binomial gives 0.847).</p><p>(iii) Ability uncertainty spreads the expected score: at $\\hat\\theta-0.69$ logits, $q=0.587$ and passing is unlikely (0.013); at $\\hat\\theta+0.69$, $q=0.851$ and passing is nearly certain. Because the student sits above the pass mark, the pass-probability curve is concave there, and averaging over uncertainty pulls the probability toward 0.5. Quadrature: $\\frac16\\cdot0.013+\\frac23\\cdot0.847+\\frac16\\cdot1.00=0.73$; the accurate integral is 0.69. Ignoring parameter uncertainty would show 85% instead of about 69%: an overconfident display, worst for students with few practice items.</p>",
          "rubric": [
            { "pts": 1, "item": "P = 0.690" },
            { "pts": 1, "item": "Pass probability ≈ 0.85 with known θ" },
            { "pts": 1, "item": "Quadrature ≈ 0.73 and true ≈ 0.69" },
            { "pts": 1, "item": "Explanation: uncertainty pulls toward 0.5, overconfidence if ignored" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Explain three reasons why even the uncertainty-adjusted 0.69 may still be miscalibrated against real exam outcomes, and what offline evaluation would reveal each.",
          "hints": ["Mock items versus real exam, independence given θ, learning between now and the exam, who reports results."],
          "solution": "<ul><li>Item mismatch: real exam items differ in difficulty and format from the QBank (and items are not equally difficult); revealed by comparing mock-exam scores with reported exam scores per sitting, and by reliability diagrams on past sittings.</li><li>Dependence: responses are not independent given $\\theta$ (topic clusters, fatigue, time pressure), so the score variance is larger than binomial and the pass curve is flatter; revealed by checking the variance of mock scores against the model's prediction.</li><li>Change before the exam: students keep learning or stop; a static $\\theta$ misses it; revealed by calibration as a function of weeks before the sitting.</li><li>Selection in labels: only some students report results; revealed by comparing reporters' and non-reporters' mock profiles.</li></ul>",
          "rubric": [
            { "pts": 1, "item": "Item or format mismatch with its check" },
            { "pts": 1, "item": "Overdispersion or dependence, or learning over time, with its check" },
            { "pts": 1, "item": "Label selection or another valid reason, with its check" }
          ]
        },
        {
          "label": "c",
          "points": 8,
          "prompt": "Write a 1–2 page design doc for showing students a probability of passing: requirements (functional, SLOs for latency, quality, cost), data, architecture, evaluation (offline and online), cost per student, risks (privacy, safety, failure modes) and monitoring.",
          "hints": ["Think about uncertainty display, calibration per sitting and country, and what a student does with the number."],
          "solution": "<h4>Requirements</h4><ul><li>Functional: on the dashboard, a probability of passing the next sitting with a range or band, the two topics that would raise it most, and an explanation of what it is based on; hidden when evidence is insufficient (fewer than 2 mock exams or 200 QBank answers).</li><li>SLOs: dashboard read under 200 ms at p95 (precomputed nightly and after each mock exam, cached); quality: ECE below 0.03 overall; per country and sitting, no more than 0.02 above the value of a perfectly calibrated model at the same size (roughly 0.04 to 0.06 for 300 students and 5 to 10 bins); reliability gaps judged against their SE, allowing for the number of bins; cost under 0.02 currency units per student per month (assumption).</li></ul><h4>Data</h4><ul><li>QBank and mock responses with timestamps and item metadata; item difficulties calibrated from first attempts; reported exam results as labels (with consent), withdrawal records; past sittings for calibration.</li><li>Splits by sitting: fit item and ability model on history, fit the calibration map on sitting t, test on sitting t+1.</li></ul><h4>Architecture</h4><ul><li>Knowledge-tracing or IRT model gives ability and its uncertainty per topic; an exam-score model maps abilities to a score distribution over the exam blueprint (topic weights), integrating over ability uncertainty; a calibration layer (Platt per sitting with a sitting intercept) maps to the displayed probability; a band (for example 'likely', 'borderline', 'unlikely') when the interval is wide.</li><li>Recomputed nightly in batch and on mock completion; the number is stored with model and calibration versions.</li></ul><h4>Evaluation</h4><ul><li>Offline: reliability diagrams and ECE with bootstrap intervals per sitting, country, first attempt versus resit, and weeks before exam; Brier score and its resolution term against a base-rate baseline and a mock-score heuristic (pass if last mock at least 70%); directional tests (a better mock score, all else fixed, never lowers the probability); sensitivity to reporting selection (reweighting by reporting propensity).</li><li>Online: A/B test of display formats (number versus band versus hidden) on study activity in the following four weeks and on pass rate at the sitting; guardrail metrics: drop-out rate, support tickets mentioning the number.</li></ul><h4>Cost</h4><ul><li>Nightly batch for 10,000 students: a few CPU-minutes; storage of scores and versions: kilobytes per student. Under 0.01 per student per month; human cost is the content team's work on item calibration.</li></ul><h4>Risks</h4><ul><li>Behavioral harm: a low number can discourage, a high number can cause complacency; display a band with an action ('these two topics would raise your chances most'), never a bare low number; offer opt-out.</li><li>Privacy: the score is personal data; not shared with employers or sponsors without explicit consent; retention limited to the enrollment plus a fixed period.</li><li>Liability: wording makes clear it is an estimate based on practice data; no guarantee.</li><li>Failure modes: exam blueprint change, a new sitting much harder than past ones, items leaking (answers memorized), sparse data for new students.</li></ul><h4>Monitoring</h4><ul><li>Distribution of displayed probabilities by country and sitting; share of students hidden for insufficient evidence; drift in item difficulties; calibration each sitting when results arrive, with an alarm if any bin's gap exceeds three times its SE (with ten bins, twice would fire in more than a third of sittings for a perfect model); proxy check before results: predicted versus actual scores on new mock exams.</li></ul>",
          "rubric": [
            { "pts": 1, "item": "Requirements with SLOs for latency, calibration quality and cost, and an evidence threshold" },
            { "pts": 1, "item": "Data and sitting-based splits, labels and their selection" },
            { "pts": 1, "item": "Architecture propagating ability uncertainty and a calibration layer" },
            { "pts": 2, "item": "Offline calibration evaluation per slice with intervals and baselines, plus an online test with guardrails" },
            { "pts": 1, "item": "Cost per student" },
            { "pts": 1, "item": "Risks: behavioral harm, privacy, liability, failure modes" },
            { "pts": 1, "item": "Monitoring with per-sitting calibration alarms and pre-result proxies" }
          ]
        }
      ],
      "takeaway": "A probability shown to a person must carry its parameter uncertainty and be recalibrated per sitting; ignoring ability uncertainty turned 69% into 85% in this example."
    }
  ]
});
