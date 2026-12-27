LAB.extend("asd-data", {
  "questions": [
    {
      "id": "asd-data-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>DMLS presents importance sampling as a way to estimate quantities under a distribution $P$ that you cannot sample from, using draws from a proposal $Q$ with weights $w=P/Q$. The exam-prep platform has a pass-probability model trained on students who chose to sit mock exams ($Q$) and wants to report its expected calibration and accuracy over all enrolled students ($P$).</p><ol><li>Show that $\\hat\\mu_{IS}=\\frac1n\\sum_i w(x_i)f(x_i)$ is unbiased for $\\mathbb E_P[f]$ and derive its variance. Show that the variance is infinite for some bounded $f$ when $\\mathbb E_Q[w^2]=\\infty$, and give a two-tier example of $P,Q$ where $w$ is bounded but $n_{\\text{eff}}=n/\\mathbb E_Q[w^2]$ is under 20% of $n$.</li><li>Derive the self-normalized estimator, show that it is biased but consistent, and explain why it is the one to use when $P$ is known only through tier shares estimated from enrollment data.</li><li>State the support condition and say exactly which real-world failure on the platform violates it.</li><li>Explain why reweighting on observed tiers removes covariate-shift bias but not bias from self-selection on unobservables, and propose one design change (not an estimator change) that addresses the latter.</li></ol>",
      "whyItMatters": "Every offline evaluation of a model trained on a convenience sample is an implicit importance-sampling estimate. If you do not know its effective sample size, you do not know whether the number means anything.",
      "hints": [
        "Unbiasedness is one line: $\\sum_x Q(x)\\frac{P(x)}{Q(x)}f(x)$. For the variance, compute $\\mathbb E_Q[w^2f^2]-\\mu^2$.",
        "For low $n_{\\text{eff}}$, put a small $Q$ mass on a tier with large $P$ mass: $\\mathbb E_Q[w^2]=\\sum_t P_t^2/Q_t$.",
        "Self-normalized: divide by $\\frac1n\\sum w_i$ and use the delta method. Unobservables: the weights are functions of $x$ only, so they can fix $P(x)$ but not $P(y\\mid x)$."
      ],
      "keyPoints": [
        "$\\mathbb E_Q[wf]=\\mathbb E_P[f]$, and $\\operatorname{Var}=\\frac1n(\\mathbb E_Q[w^2f^2]-\\mu^2)=\\frac1n(\\mathbb E_P[wf^2]-\\mu^2)$. Heavy-tailed weights give infinite or huge variance even when $f$ is bounded (take $f=1$).",
        "A correct numeric example, for instance $P=(0.5,0.5)$ and $Q=(0.02,0.98)$, gives $\\mathbb E_Q[w^2]=0.25/0.02+0.25/0.98\\approx12.76$, so $n_{\\text{eff}}\\approx0.078n$. This rule of thumb ignores $f$: it gives the right variance ratio only if the weights are unrelated to the values.",
        "Self-normalized estimator $\\sum w_if_i/\\sum w_i$: the ratio of two unbiased means is biased at $O(1/n)$ and consistent. It needs $P$ only up to a constant and is invariant to rescaling the weights, which matters when tier shares are themselves estimates. Its variance is not always lower than that of the plain estimator.",
        "Support: $Q(x)\\gt 0$ wherever $P(x)f(x)\\neq0$. On the platform, students who never sit a mock exam (for example those who drop out in the first weeks) have $Q=0$, and no weighting recovers them.",
        "Covariate shift assumes $P(y\\mid x)=Q(y\\mid x)$. Self-selection on motivation breaks it within a tier. The fix is in the design: randomly invite a sample of non-takers to a short diagnostic, or randomize a mock-exam nudge, so that the selection is known."
      ],
      "followUps": [
        "Clip the weights at $c$. Derive the bias-variance trade-off of the clipped estimator and choose $c$ by minimizing estimated mean squared error on a simulation.",
        "How does this connect to off-policy evaluation of an intervention policy (tutor calls), where $Q$ is the logging policy?"
      ],
      "source": { "label": "DMLS ch.4, §Sampling, §Importance Sampling (extended with variance and the self-normalized estimator); Byrd & Lipton (2018)", "url": "https://arxiv.org/abs/1812.03372", "relation": "adapted from" }
    },
    {
      "id": "asd-data-q2",
      "type": "debate",
      "difficulty": 2,
      "prompt": "<p><strong>Motion: for the at-risk model, you should rebalance the training data (oversample, undersample or SMOTE) because only 5% of students are positive.</strong></p><p>DMLS ch.4 (§Handling Class Imbalance) lists resampling and loss-level methods as remedies. Argue both sides from the published evidence and then give your decision rule. Address: (1) what rebalancing does to discrimination (AUC) and to calibration, by model class; (2) whether the tutor team consumes ranks or probabilities; (3) what threshold-moving achieves that resampling does not; (4) where resampling still earns its place (for example very rare classes in deep networks, or training-cost reduction by undersampling).</p>",
      "whyItMatters": "Rebalancing is the reflex response to imbalance. If the downstream consumer reads probabilities, an uncorrected rebalanced model silently mis-sizes every intervention budget.",
      "hints": [
        "Write the map from true to resampled posterior. Is it monotone? What does monotone imply for AUC?",
        "Separate who wins on discrimination by model class: logistic regression (van den Goorbergh et al.), strong and weak learners on tables (Elor and Averbuch-Elor; where does each boosted-tree library land?), and CNNs (Buda et al.).",
        "Undersampling also saves compute. Is there a way to keep that saving and still get calibrated outputs?"
      ],
      "keyPoints": [
        "For: imbalance gives little minority signal and lets a model coast on the majority class. Buda et al. find oversampling the dominant fix for CNNs, without the overfitting seen in classical models, and balancing helps weak learners on tables (SMOTE, Chawla et al.; confirmed for weak classifiers by Elor and Averbuch-Elor).",
        "Against: van den Goorbergh et al. show for logistic models that random under- and oversampling and SMOTE do not improve AUC and strongly overestimate risk. Elor and Averbuch-Elor find that balancing does not improve the strong classifiers, with CatBoost untouched as the best. Not all boosted trees belong there: in their tests LightGBM and AdaBoost did gain. Few positives, a bad metric and unequal costs are three separate problems, and copies solve none of them.",
        "Mechanism: resampling changes the prior, which inflates posteriors by a known monotone map, so the ranking is unchanged in the population and calibration breaks. Threshold-moving on calibrated scores reaches the same sensitivity-specificity point without that damage.",
        "Decision rule: if the consumer needs probabilities (capacity planning, expected-cost decisions, with a threshold that includes the chance that a call works), do not rebalance, or rebalance and then correct analytically (intercept shift, or loss weights $1/\\beta$ on kept negatives) and verify calibration (after a correction, trees can still be off). Use undersampling to save compute only with that correction.",
        "Evidence for the student case should come from a calibration plot and expected-cost curve on a time-split holdout, not from accuracy or F1 on a rebalanced validation set."
      ],
      "followUps": [
        "Show that weighting each kept negative by $1/\\beta$ in the log loss makes the expected training loss equal to the loss on the full data. What happens to variance?",
        "Does focal loss with $\\gamma=2$ preserve ranking? Does it preserve calibration? Design a quick experiment to check."
      ],
      "source": { "label": "DMLS ch.4, §Class Imbalance, §Handling Class Imbalance (motivated by)", "url": "", "relation": "motivated by" },
      "sides": [
        {
          "position": "Rebalance: imbalance starves the learner of minority signal, and oversampling or synthetic minority examples measurably help, especially for deep networks and weak learners.",
          "refs": [
            { "label": "Buda, Maki & Mazurowski (2018) — A systematic study of the class imbalance problem in convolutional neural networks", "url": "https://arxiv.org/abs/1710.05381" },
            { "label": "Chawla, Bowyer, Hall & Kegelmeyer (JAIR 2002) — SMOTE: Synthetic Minority Over-sampling Technique", "url": "https://arxiv.org/abs/1106.1813" }
          ]
        },
        {
          "position": "Do not rebalance by default: for risk models, corrections do not improve discrimination and destroy calibration, while the strongest classifiers on tables gain nothing. Move the threshold instead.",
          "refs": [
            { "label": "van den Goorbergh, van Smeden, Timmerman & Van Calster (JAMIA 2022) — The harm of class imbalance corrections for risk prediction models", "url": "https://academic.oup.com/jamia/article/29/9/1525/6605096" },
            { "label": "Elor & Averbuch-Elor (2022) — To SMOTE, or not to SMOTE?", "url": "https://arxiv.org/abs/2201.08528" }
          ]
        }
      ]
    },
    {
      "id": "asd-data-q3",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>A colleague proposes the following labeling scheme for the early-warning model, arguing that natural labels need no annotators and so cost nothing:</p><blockquote><p>Every Monday, for every active student, create a row with features as of Monday. Label = 1 if the student has withdrawn by the time we build the training set, else 0. Retrain weekly on all rows from the last 12 months. Tutors call the top 5% each week.</p></blockquote><p>Critique the scheme. Identify at least four distinct problems with the label (definition, delay, censoring, feedback), quantify the censoring bias under a constant weekly withdrawal hazard of your choice, and propose a corrected scheme. Your answer should also state what you would log so that the model's effect can be measured later.</p>",
      "whyItMatters": "Delayed, performative labels are the norm in intervention systems (churn, credit collections, student success). A scheme that looks reasonable can train the model to unlearn exactly the students it helps.",
      "hints": [
        "<em>Withdrawn by the time we build the training set</em> gives rows of different ages different horizons. What horizon does a row from last Monday have?",
        "Pick a weekly hazard $h$. The probability of withdrawal within $H$ weeks is $1-(1-h)^H$. Compare rows of age 1 week with rows of age 52 weeks.",
        "What happens to the label of a student who was called and stayed? What would the next model learn about students who look like them?"
      ],
      "keyPoints": [
        "The horizon is undefined: the label depends on row age, so old rows have long horizons and recent rows short ones. Fix a horizon $H$ (for example 8 weeks) and label withdrawal within $H$ of the row date.",
        "Censoring: rows younger than $H$ are not final. With $h=1\\%$ per week, the 8-week probability is $1-0.99^8\\approx7.7\\%$, while a 1-week-old row can show at most $1\\%$. Including them biases the base rate down and teaches the model that recent states are safe. Drop rows younger than $H$ or use a survival-style loss.",
        "Feedback: the top 5% receive calls. If calls work, flagged-type students turn into negatives and the next model under-ranks them (performative prediction, a degenerate feedback loop). It can also get worse: if calls cause withdrawals (students told they are failing), the effect goes the other way.",
        "Leakage and population: active students only at row time is fine, but the 12-month window mixes cohorts and exam dates. Exam-date proximity must be a feature, and the evaluation split must be by time and by cohort.",
        "Correct scheme: fixed horizon, a maturity cut-off, intervention as a logged variable, and a small randomized holdout (or randomized call ordering near the threshold) agreed with the business and an ethics review, so that the treatment effect and the untreated risk can be estimated separately.",
        "Log: score, rank, threshold, whether called, call outcome, model version, feature snapshot, all with timestamps."
      ],
      "followUps": [
        "With a randomized 10% holdout and a 5% positive rate, how many weeks of data are needed to detect a 20% relative reduction in withdrawal among flagged students with 80% power?",
        "Is predicting risk the right target at all, or should the model predict uplift (the effect of a call)? What data does uplift need?"
      ],
      "source": { "label": "DMLS ch.4, §Labeling, §Natural Labels (feedback loop length) (adapted and extended)", "url": "", "relation": "adapted from" }
    },
    {
      "id": "asd-data-q4",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>A team lead states two rules: <em>(R1) We fit all scalers and imputers on the training split only, so we have no leakage.</em> <em>(R2) Our test AUC is computed on a random 20% holdout that was never touched during development, so it is an unbiased estimate of production performance.</em></p><p>For each rule, build a concrete counterexample from the exam-prep platform where the rule is followed exactly and the reported performance is still badly inflated. For each counterexample, name the DMLS leakage cause it belongs to (ch.5, §Common Causes for Data Leakage) and say which split or check would expose it.</p>",
      "whyItMatters": "Fitting transforms on train only is the leakage fix people remember. It covers one cause among about six, and it gives a false sense of safety.",
      "hints": [
        "Rows are student-days. What does a random row split do to a student with 200 rows?",
        "Think of features whose value is computed with future information even though no scaler is involved, and of how the data was collected.",
        "A holdout untouched by the developers can still be touched by the data-generating process (deletions, duplicates, re-enrollments)."
      ],
      "keyPoints": [
        "Group leakage: a random row split puts nearly every student in both train and test (with 20 rows per student and a 20% test share, the chance a test row's student has no training rows is $0.2^{19}\\approx0$). The model learns student identity through stable features. Check: GroupKFold by student, or by cohort for new intakes. (It is a leak because production sees new students; for the same students at a later date, a time split with a gap is the right test.)",
        "Time leakage without any scaler: <em>total mock exams in enrollment</em> or <em>final syllabus coverage</em> are computed over the full history. Check: recompute features with all events after the prediction date deleted and assert equality.",
        "Leakage from the collection process: the retention policy deleted withdrawn students older than 12 months, so the data is survivors plus recent dropouts. Base rate and feature-outcome relations differ from production. Check: compare cohort counts with enrollment records.",
        "Duplicates: students who re-enroll get a new id, and their attempts on repeated items appear in both splits. Check: deduplicate by a stable person key under privacy rules, or split by person.",
        "R2 also fails because a random holdout from the same period cannot reveal drift. Production performance needs a forward (out-of-time) test."
      ],
      "followUps": [
        "Write the minimal set of automated tests (in words) that a feature pipeline must pass before any model trained on it is evaluated."
      ],
      "source": { "label": "DMLS ch.5, §Data Leakage, §Common Causes for Data Leakage, §Detecting Data Leakage (adapted)", "url": "", "relation": "adapted from" }
    },
    {
      "id": "asd-data-q5",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>The QBank attempt log has 60 columns and 2 billion rows, about 250 bytes per row as CSV. A nightly feature job reads 4 columns (student_id, item_id, correct, ts) for the last 90 days of a 2-year history. Before computing anything precisely, predict, then justify with a back-of-envelope calculation:</p><ol><li>Bytes scanned for CSV versus Parquet partitioned by date, assuming the 4 columns account for about 10% of the uncompressed row width and Parquet compresses those columns 4x.</li><li>Which of the two formats makes the following fast: (a) appending each new event from the app, (b) fetching one student's last 50 attempts for a live dashboard, (c) computing per-topic accuracy over all students.</li><li>What JSON as the landing format costs, and why it is still often used at the edge.</li></ol><p>Then state where your estimate is most likely wrong.</p>",
      "whyItMatters": "Format and layout decide whether a feature job takes minutes or hours and whether serving needs a separate store. A system designer should be able to estimate this in a minute.",
      "hints": [
        "CSV has no partition pruning and no column pruning: every byte of every row is scanned.",
        "Parquet prunes partitions (90/730 of the data) and columns (10% of width), then compression applies.",
        "Point lookups by student are neither format's strength. What kind of store is built for them?"
      ],
      "keyPoints": [
        "CSV scan: $2\\times10^9\\times250$ B $=500$ GB. Parquet: $500\\times\\frac{90}{730}\\times0.10/4\\approx1.5$ GB, a reduction of roughly 300x.",
        "(a) Appends: row-oriented logs or a transport (Kafka), then batch-compacted into Parquet. (b) Point lookups by key: an OLTP database or the online feature store indexed by student_id. (c) Column scans and aggregations: Parquet or a columnar warehouse.",
        "JSON: verbose (field names repeated in every record), slow to parse, schema-less, so types drift. It is used at the edge because it is self-describing and every client can emit it. Convert to typed columnar storage at ingestion with a schema check.",
        "Likely errors: compression depends on cardinality and sort order (sorting by student_id then ts compresses better), small files and metadata overhead, and data skipping via row-group statistics can prune further."
      ],
      "followUps": [
        "How would you lay out the table (partition and sort keys) so that both the nightly job and a per-student backfill are efficient?"
      ],
      "source": { "label": "DMLS ch.3, §Data Formats, §Row-Major Versus Column-Major Format, §Text Versus Binary Format (motivated by)", "url": "", "relation": "motivated by" }
    },
    {
      "id": "asd-data-q6",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Design the feature layer for the exam-prep platform's student models (early-warning, next-item recommendation). Requirements: the same feature definitions for training and serving, point-in-time correct training sets, a nightly refresh for slow features, and freshness under 5 minutes for 3 fast features (attempts in the last 60 minutes, current session length, consecutive wrong answers). Specify:</p><ol><li>The dataflow (DMLS ch.3, §Modes of Dataflow): which components pass data through databases, services or a transport, and why.</li><li>For each fast feature, whether to compute it in a stream processor or on request, and how you guarantee that the training value equals what serving would have seen.</li><li>The point-in-time join, including how back-filled corrections (for example a re-scored mock exam) are kept out of historical training rows.</li><li>The privacy design: what is pseudonymized, retention per feature group, and how a deletion request propagates through the offline store, the online store and existing training sets.</li></ol>",
      "whyItMatters": "Train-serve skew and leakage both live in the feature layer. A feature store is only worth its cost if it removes them.",
      "hints": [
        "Start from one immutable event log on a transport, read by both batch and stream jobs.",
        "Log features at serving time (feature logging). It is the most reliable way to get training values that match serving.",
        "Point-in-time correctness needs two timestamps per feature value: event time and created time."
      ],
      "keyPoints": [
        "One event log (Kafka or similar) is the source of truth. A batch job writes the offline store (Parquet or warehouse, full history), and a stream job and the batch job write the online store (key-value, latest value). Services read features from the online store, not from the OLTP database, to avoid load and coupling.",
        "Fast features: windowed counts in the stream processor on event time with a watermark, or computed on request from a short-term cache if cheap. Serving logs the exact feature vector with the prediction, and training on logged features (or replaying the same code on the log) removes skew.",
        "Point-in-time join keyed on (student_id, ts): the latest value with event time at or before ts and created time at or before ts, with a TTL. Corrections get a new created time, so old rows keep the old value (Feast offers this as an opt-in created-timestamp filter; by default it uses created time only to break ties between rows with the same event time).",
        "Privacy: a pseudonymous student key with the mapping held separately, PII-free features, retention per group (raw events shorter than aggregates), deletion propagated as tombstones to both stores, and training sets rebuilt or flagged. Document the trade-off with reproducibility of past models.",
        "Justifies the choice not to stream slow features (and says at which size an append-only table would replace Kafka), gives rough sizes (online store tens of MB for tens of thousands of students), and names the monitoring: freshness lag, null rates, and online-offline value parity checks on a sample."
      ],
      "followUps": [
        "Would you buy a managed feature store, use open-source Feast, or write 300 lines around the warehouse? Decide for a 3-person ML team and justify (DMLS ch.10, §Feature Store; §Build Versus Buy)."
      ],
      "source": { "label": "Original design question (dataflow from DMLS ch.3, §Modes of Dataflow and §Batch Processing Versus Stream Processing; feature store from DMLS ch.10, §Feature Store)", "url": "", "relation": "original" }
    },
    {
      "id": "asd-data-q7",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>Map the DMLS leakage taxonomy (ch.5, §Common Causes for Data Leakage) onto the backtest-bias taxonomy you use as an equity QR: look-ahead bias, survivorship bias, point-in-time versus restated data, overlapping labels with purging and embargo, and multiple-testing or selection bias. For each pair, explain the shared mechanism in one or two sentences. Then identify two places where the mapping breaks for student data. One should come from the structure of the data (groups, panels, cohorts) and one from the label process (interventions, policy-driven deletions). For each, say what the QR habit would miss and what the student-data fix is.</p>",
      "whyItMatters": "You already have strong instincts about leakage from backtesting. Knowing exactly where they transfer and where they fail is what makes you a fast and reliable reviewer of ML system designs outside finance.",
      "hints": [
        "Full-sample scaling is the full-sample z-score. A random split of time-ordered data is a shuffled backtest. Duplicates across splits are like the same event in two tickers (share classes).",
        "Purging and embargo exist because labels span intervals. Where do student labels span intervals?",
        "In markets your actions rarely change the label; on the platform they do. Also, a stock universe is a cross-section with one row per date, while a student is a long panel."
      ],
      "keyPoints": [
        "Correct pairs: random split of time data ↔ shuffled backtest or look-ahead; full-data scaling and imputation ↔ full-sample normalization (usually the smallest of these leaks; selecting features on all data is far worse); collection-process leakage (features recorded after the outcome) ↔ point-in-time against restated fundamentals; deletions ↔ survivorship; overlapping horizon labels ↔ purging and embargo; repeated test-set peeking ↔ multiple testing and backtest overfitting. The last two pairs are not in the DMLS list (purging comes from financial cross-validation, and test-set reuse is a general evaluation error), and a good answer says so.",
        "Break 1 (structure): student data is a long panel with strong entity effects. A time split alone still lets the same student sit on both sides of the cut. If the model will serve new students, you need group splits (by student or cohort) as well, which a single-cross-section backtest habit does not suggest.",
        "Break 2 (label process): interventions are performative. The label depends on the previous model's actions, which a market-impact-free backtest never sees. The fix is logged interventions, a randomized holdout, and possibly uplift modeling.",
        "Retention and deletion law creates survivorship inside your own data on purpose. The fix is to keep anonymized aggregate cohort records for base rates, or to document the bias.",
        "Concludes with a short checklist that merges both habits (availability time per feature, unit of split, label horizon and embargo, selection of the population, number of evaluations on the test set)."
      ],
      "followUps": [
        "Lopez de Prado's combinatorial purged cross-validation assumes exchangeable time blocks. Does it transfer to cohorts with exam dates? What would you change?"
      ],
      "source": { "label": "Original connection question (DMLS ch.5, §Data Leakage; Kapoor & Narayanan 2023, leakage taxonomy)", "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10499856/", "relation": "original" }
    },
    {
      "id": "asd-data-q8",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>DMLS ch.4 (§Handling the Lack of Labels) presents weak supervision, semi-supervision, transfer learning and active learning as four routes when hand labels are scarce. A team building a <em>flawed QBank item</em> detector reports the following and asks for sign-off:</p><ul><li>12 labeling functions, 4 of which are variants of <em>top-quartile students chose a distractor more often than the key</em>, combined by majority vote.</li><li>300 SME labels obtained by uncertainty sampling against an early model, used both to tune the labeling functions and as the test set.</li><li>Reported test F1 of 0.91.</li></ul><p>Critique the setup. For each problem, explain the mechanism, the direction of the bias in the reported F1 or in the labels, and the fix.</p>",
      "whyItMatters": "Programmatic and active labeling make it cheap to produce many labels. They also make it easy to produce an evaluation that measures the labeling process instead of the model.",
      "hints": [
        "What does majority vote assume about the labeling functions, and what happens when four of them are near-copies?",
        "Who chose the 300 test items, and on what basis?",
        "The test set was also used to tune the labeling functions. Which classic error is that?"
      ],
      "keyPoints": [
        "Correlated LFs: four near-duplicates get four votes for one piece of evidence. Majority vote (and a label model that assumes independence) double-counts them, so labels are biased toward that heuristic's errors. Fix: a label model with learned correlations or deduplicated LFs, and LF accuracy estimated on gold data.",
        "Majority vote also ignores accuracy differences. An accuracy-weighted vote, with log-odds weights, can reverse decisions.",
        "Active-learning test set: uncertainty sampling picks items near the decision boundary of an early model, so it is not representative. F1 on it is not an estimate of performance on the item bank (biased either way, depending on the base rate it implies). Fix: a separate random gold sample for evaluation, and active learning only for training labels.",
        "Tuning LFs on the same 300 items is test-set reuse, which biases F1 upward. Fix: split gold into a development set and a sealed test set.",
        "Report precision at the operating threshold with an interval, since reviewer time is spent on flagged items, and check SME agreement (kappa) on a double-labeled subset."
      ],
      "followUps": [
        "If the gold test set must be random but flaws are rare (5%), how many SME labels are needed to estimate recall within plus or minus 0.1 with 95% confidence? What sampling design reduces that number while keeping the estimate unbiased?"
      ],
      "source": { "label": "DMLS ch.4, §Handling the Lack of Labels (weak supervision, active learning); Ratner et al. (2017), Snorkel, label model section (adapted)", "url": "https://arxiv.org/abs/1711.10160", "relation": "adapted from" }
    }
  ],
  "problems": [
    {
      "id": "asd-data-x1",
      "title": "Reservoir sampling: proof, a small case, and the unit of sampling",
      "points": 10,
      "difficulty": 2,
      "source": { "label": "DMLS ch.4, §Reservoir Sampling (proof and application added)", "url": "", "relation": "adapted from" },
      "stem": "<p>Reservoir sampling keeps a uniform random sample of size $k$ from a stream of unknown length. Keep the first $k$ items. When item $n\\gt k$ arrives, draw $i$ uniformly from $\\{1,\\dots,n\\}$; if $i\\le k$, item $n$ replaces the item in slot $i$, otherwise it is discarded.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Prove by induction that after $n\\ge k$ items, each item $j\\le n$ is in the reservoir with probability $k/n$.",
          "hints": [ "Induction step: item $n+1$ enters with probability $k/(n+1)$. An item already present stays unless it is the one replaced." ],
          "solution": "<p>Base case $n=k$: every item is in the reservoir with probability $1=k/k$.</p><p>Step: suppose every item $j\\le n$ is present with probability $k/n$ after $n$ items. Item $n+1$ enters if $i\\le k$, with probability $k/(n+1)$. An item $j\\le n$ that is present is evicted only if item $n+1$ enters and lands in its slot, which has probability $\\frac{k}{n+1}\\cdot\\frac1k=\\frac1{n+1}$. So</p>$$\\Pr[j\\text{ present after }n+1]=\\frac kn\\Bigl(1-\\frac1{n+1}\\Bigr)=\\frac kn\\cdot\\frac n{n+1}=\\frac k{n+1}.$$<p>Both new and old items have probability $k/(n+1)$, which completes the induction. Because the invariant holds after every item, the algorithm can be stopped at any time.</p><p>Equal chances for each item are necessary for a uniform sample and not sufficient: keeping the first or the last half of a stream by one coin toss gives each item probability $1/2$ too. The reservoir has the stronger property that every subset of size $k$ is equally likely, which the lesson on sampling proves.</p>",
          "rubric": [
            { "pts": 1, "item": "Base case" },
            { "pts": 1, "item": "Entry probability $k/(n+1)$ for the new item" },
            { "pts": 2, "item": "Survival probability $1-1/(n+1)$ for an old item and the product equal to $k/(n+1)$" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Take $k=2$ and a stream of $5$ items. Compute directly (without the formula) the probability that item 3 is in the reservoir at the end.",
          "hints": [ "Multiply the entry probability at step 3 by the survival probability at steps 4 and 5." ],
          "solution": "<p>Item 3 enters with probability $2/3$. At step 4 it is evicted with probability $\\frac24\\cdot\\frac12=\\frac14$, so it survives with $\\frac34$. At step 5 it is evicted with probability $\\frac25\\cdot\\frac12=\\frac15$, so it survives with $\\frac45$. Total: $\\frac23\\cdot\\frac34\\cdot\\frac45=\\frac{24}{60}=0.4=k/n$.</p>",
          "rubric": [
            { "pts": 1, "item": "Entry probability 2/3" },
            { "pts": 1, "item": "Survival factors 3/4 and 4/5" },
            { "pts": 1, "item": "Final answer 0.4, matching $k/n$" }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "The platform runs a reservoir over the stream of attempt events to keep a 10,000-event sample for a daily answer-correctness monitor. Activity is very skewed: 10% of students produce 60% of attempts. Explain what population the monitor describes, why that may be the wrong one for an at-risk dashboard, and how to change the sampling so that it describes students.",
          "hints": [ "The reservoir is uniform over events, not over students." ],
          "solution": "<p>A reservoir over events gives every event equal probability, so the sample describes activity. Heavy users supply about 60% of sampled events. An at-risk dashboard cares about students, and the students most at risk are often the least active, so they are under-represented. Correctness on the monitor can look stable while the low-activity group gets worse.</p><p>Fix: sample on the student unit. Run the reservoir on distinct student ids (first event of each student per day), or include a student whenever $\\text{hash}(\\text{student\\_id})\\bmod M\\lt c$ and keep all that student's events. The hash approach is deterministic, so the same students are followed over time. Then report per-student metrics, or weight events by the inverse of the student's activity.</p>",
          "rubric": [
            { "pts": 1, "item": "Event-uniform sampling describes activity and over-represents heavy users" },
            { "pts": 1, "item": "Explains why this hides the low-activity, at-risk group" },
            { "pts": 1, "item": "Student-level sampling (reservoir on ids or hashed id) with per-student metrics" }
          ]
        }
      ],
      "takeaway": "Reservoir sampling makes every subset of size $k$ equally likely, over whatever unit you feed it. Choosing the unit (events or students) decides which population every downstream metric describes."
    },
    {
      "id": "asd-data-x2",
      "title": "Importance weights for a mock-exam convenience sample",
      "points": 12,
      "difficulty": 2,
      "source": { "label": "DMLS ch.4, §Weighted Sampling, §Importance Sampling (numbers and variance analysis added)", "url": "", "relation": "adapted from" },
      "stem": "<p>The platform labels pass or fail only for students who sat at least one mock exam. Students are in three engagement tiers (low, medium, high). Illustrative assumptions: in the enrolled population $P$ the tier shares are $(0.5,\\ 0.3,\\ 0.2)$. In the labeled sample $Q$ of $n=1000$ students they are $(0.2,\\ 0.3,\\ 0.5)$. Observed pass rates in the sample by tier are $(0.4,\\ 0.6,\\ 0.8)$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the importance weights per tier, the unweighted sample pass rate and the importance-weighted estimate of the population pass rate.",
          "hints": [ "$w_t=P_t/Q_t$. The weighted estimate is $\\sum_tQ_tw_t\\hat y_t=\\sum_tP_t\\hat y_t$." ],
          "solution": "<p>Weights: $w=(0.5/0.2,\\ 0.3/0.3,\\ 0.2/0.5)=(2.5,\\ 1,\\ 0.4)$.</p><p>Unweighted: $0.2(0.4)+0.3(0.6)+0.5(0.8)=0.08+0.18+0.40=0.66$.</p><p>Weighted: $0.5(0.4)+0.3(0.6)+0.2(0.8)=0.20+0.18+0.16=0.54$.</p><p>The convenience sample overstates the pass rate by 12 points because it over-represents high-engagement students.</p>",
          "rubric": [
            { "pts": 1, "item": "Weights (2.5, 1, 0.4)" },
            { "pts": 1, "item": "Unweighted 0.66" },
            { "pts": 2, "item": "Weighted 0.54 with the direction of the bias explained" }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Compute the effective sample size $n_{\\text{eff}}=(\\sum_iw_i)^2/\\sum_iw_i^2$. Interpret it, and say what it implies for the standard error of the weighted estimate compared with an unweighted estimate from 1000 students.",
          "hints": [ "Tier counts are 200, 300 and 500." ],
          "solution": "<p>$\\sum w_i=200(2.5)+300(1)+500(0.4)=500+300+200=1000$.</p><p>$\\sum w_i^2=200(6.25)+300(1)+500(0.16)=1250+300+80=1630$.</p><p>$n_{\\text{eff}}=1000^2/1630\\approx614$.</p><p>The weighted estimate has roughly the variance of a simple random sample of about 614 students, so its standard error is about $\\sqrt{1000/614}\\approx1.28$ times that of an unweighted estimate of the same size. The loss comes from the 200 low-tier students carrying weight 2.5. (This is a rule of thumb: it assumes that the weights are unrelated to the values. Here the pass rates differ by tier. The large-sample variance of the weighted mean, $\\frac1n\\sum_tQ_tw_t^2[\\hat y_t(1-\\hat y_t)+(\\hat y_t-0.54)^2]$, equals that of about 597 random students, so the rule is close in this case.)</p>",
          "rubric": [
            { "pts": 1, "item": "Sum of weights 1000" },
            { "pts": 1, "item": "Sum of squared weights 1630" },
            { "pts": 1, "item": "$n_{\\text{eff}}\\approx614$" },
            { "pts": 1, "item": "Interpretation: standard error inflated by about 1.28, as a rule of thumb for weights unrelated to the values" }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Critique: give two reasons the weighted 0.54 may still be biased, and for each, one design change in data collection that would address it.",
          "hints": [ "Weighting fixes $P(x)$, not $P(y\\mid x)$. Also check the support condition." ],
          "solution": "<p>1. <strong>Selection on unobservables within a tier.</strong> Low-tier students who choose to sit a mock exam are probably more motivated than low-tier students who do not, so $Q(y\\mid\\text{tier})\\neq P(y\\mid\\text{tier})$ and the low-tier pass rate of 0.4 is too high. Weighting by tier cannot fix this. Design change: invite a random sample of non-takers to a short diagnostic (with an incentive), or randomize a mock-exam nudge, so that selection is known.</p><p>2. <strong>Support and coverage.</strong> Students who drop out before any mock exam have $Q=0$. They are not in the sample at all and are probably failures, so the population pass rate is overstated further. Design change: define the population and label for every enrolled student (no exam sat counts as not passed, or model it explicitly), using enrollment records.</p><p>Also acceptable: the tier variable itself is measured with error or defined after the fact; pass rates drift between cohorts.</p>",
          "rubric": [
            { "pts": 2, "item": "Selection on unobservables within tiers, with a design fix (random invitation or randomized nudge)" },
            { "pts": 2, "item": "Support or coverage failure (dropouts with Q = 0), with a design fix" }
          ]
        }
      ],
      "takeaway": "Importance weighting corrects observed covariate shift at the cost of effective sample size. It cannot correct selection on what you did not measure, which is fixed by changing how data is collected."
    },
    {
      "id": "asd-data-x3",
      "title": "Undersampling, calibration and the intervention threshold",
      "points": 13,
      "difficulty": 3,
      "source": { "label": "DMLS ch.4, §Class Imbalance, §Handling Class Imbalance (resampling, cost-sensitive learning); van den Goorbergh et al. (JAMIA 2022)", "url": "https://academic.oup.com/jamia/article/29/9/1525/6605096", "relation": "motivated by" },
      "stem": "<p>Illustrative assumption: 5% of active students become at risk within 60 days ($\\pi=0.05$). To save training time, the team keeps every positive and each negative independently with probability $\\beta=0.2$, then fits a logistic regression on the sample. Let $p(x)=\\Pr(y=1\\mid x)$ in the population and $p_s(x)$ the same quantity in the sample.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Derive $p_s$ as a function of $p$ and $\\beta$ and its inverse. Compute the prevalence in the training sample and the population probability corresponding to a model output of $p_s=0.5$.",
          "hints": [ "Bayes: the sample keeps $x$ with label 1 with probability 1 and with label 0 with probability $\\beta$." ],
          "solution": "<p>Given $x$, a positive is kept with probability $p$ and a negative with probability $\\beta(1-p)$. So</p>$$p_s=\\frac{p}{p+\\beta(1-p)}.$$<p>Solving for $p$: $p_s(p+\\beta-\\beta p)=p\\Rightarrow p(1-p_s+\\beta p_s)=\\beta p_s$, so</p>$$p=\\frac{\\beta p_s}{1-p_s+\\beta p_s}.$$<p>Training prevalence: $0.05/(0.05+0.2\\cdot0.95)=0.05/0.24\\approx0.208$.</p><p>At $p_s=0.5$: $p=0.2(0.5)/(0.5+0.1)=0.1/0.6\\approx0.167$.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Derivation of $p_s=p/(p+\\beta(1-p))$" },
            { "pts": 1, "item": "Correct inverse" },
            { "pts": 0.5, "item": "Sample prevalence about 0.208" },
            { "pts": 1, "item": "$p_s=0.5$ maps to $p\\approx0.167$" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Show that the map leaves ranking (and so AUC) unchanged, and that for logistic regression it is an intercept shift. Give the size of the shift.",
          "hints": [ "Take the logit of $p_s$." ],
          "solution": "<p>$\\frac{p_s}{1-p_s}=\\frac{p}{\\beta(1-p)}$, so $\\operatorname{logit}p_s=\\operatorname{logit}p-\\log\\beta$. The logit is strictly increasing, so the order of students is the same under $p$ and $p_s$. AUC depends only on the order, so it is unchanged. (This holds for the ideal model; a model fitted on fewer negatives is a little noisier.) If the population model is logistic, $\\operatorname{logit}p=a+b^\\top x$, then the sample model is $\\operatorname{logit}p_s=(a-\\log\\beta)+b^\\top x$: the slopes are the same and the intercept is shifted by $-\\log0.2=+1.609$. Correct the fitted model by adding $\\log\\beta=-1.609$ to its intercept.</p>",
          "rubric": [
            { "pts": 1, "item": "Logit identity" },
            { "pts": 1, "item": "Monotone, so AUC unchanged" },
            { "pts": 1, "item": "Intercept shift of +1.609 identified, with the correction" }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Illustrative costs: an unnecessary tutor call costs 1 unit, a missed at-risk student costs 9 units, and right decisions cost nothing (so a call to an at-risk student is assumed to work every time). Give the optimal threshold on calibrated $p$, the equivalent threshold on the uncorrected $p_s$, and the consequence of a team applying the calibrated threshold to $p_s$ by mistake.",
          "hints": [ "Call if $p\\,c_{FN}\\gt (1-p)\\,c_{FP}$." ],
          "solution": "<p>Call if $9p\\gt 1-p$, so $p\\gt 0.1$. (If a call costs 1 whoever receives it and prevents the loss of 9 only with probability $u$, the rule becomes $p\\gt1/(9u)$: 0.22 for $u=0.5$.) On the sample scale: $p_s=0.1/(0.1+0.2\\cdot0.9)=0.1/0.28\\approx0.357$.</p><p>A team that applies 0.1 directly to $p_s$ calls everyone with $p_s\\gt 0.1$, which corresponds to population $p\\gt 0.2(0.1)/(0.9+0.02)\\approx0.022$. That is less than half the prevalence, so it calls a large share of the cohort, far beyond tutor capacity, and spends most calls on students who were never at risk.</p>",
          "rubric": [
            { "pts": 1, "item": "Calibrated threshold 0.1" },
            { "pts": 1, "item": "Equivalent $p_s$ threshold about 0.357" },
            { "pts": 1, "item": "Consequence: effective threshold about 0.022, many unnecessary calls" }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Critique two alternatives the team proposes instead: (i) keep the undersampled data but weight each kept negative by $1/\\beta=5$ in the log loss; (ii) skip resampling and use focal loss with $\\gamma=2$. For each, say whether outputs are calibrated in expectation and what the cost is.",
          "hints": [ "For (i), compare the expected weighted loss with the full-data loss." ],
          "solution": "<p>(i) The expected weighted loss over the sampling equals the full-data loss: each negative appears with probability $\\beta$ and weight $1/\\beta$. So the minimizer is the full-data minimizer, and the outputs are calibrated in expectation without a post-hoc correction. The cost is variance: the estimate rests on 20% of the negatives with inflated weights, so the coefficients are noisier than with full data. It keeps the compute saving.</p><p>(ii) Focal loss down-weights well-classified examples, which changes the optimum away from the true posterior. Its outputs are generally not calibrated probabilities (it produces less extreme scores: with $\\gamma=2$ a true 0.05 gets about 0.25 at the optimum), so it needs recalibration (temperature or isotonic, fitted on a holdout at the true prevalence) before thresholding at 0.1. It saves no compute and brings no ranking gain to expect for a logistic model.</p>",
          "rubric": [
            { "pts": 1.5, "item": "(i) Unbiased loss, calibrated in expectation, higher variance, compute saving kept" },
            { "pts": 1.5, "item": "(ii) Focal loss not calibrated, needs recalibration, no benefit for this model class" }
          ]
        }
      ],
      "takeaway": "Resampling changes the prior by a known amount. Undo it (intercept shift or inverse-probability loss weights) before any probability or cost threshold is applied, and use threshold-moving to trade errors."
    },
    {
      "id": "asd-data-x4",
      "title": "Censored natural labels and a leakage audit",
      "points": 12,
      "difficulty": 2,
      "source": { "label": "DMLS ch.4, §Natural Labels (feedback loop length); ch.5, §Common Causes for Data Leakage", "url": "", "relation": "motivated by" },
      "stem": "<p>The at-risk label is <em>withdraws within $H=30$ days of the snapshot date</em>. The training set has one snapshot row per active student per day over the last 180 days, built today. Illustrative assumption: every student has a constant daily withdrawal hazard $h=0.002$, independent of features.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Rows whose snapshot is $d\\lt 30$ days old have an observation window of only $d$ days, and the pipeline labels them 0 unless a withdrawal was seen. Compute the true 30-day withdrawal probability, the average observed positive rate across the 30 youngest daily snapshots ($d=0,\\dots,29$), and the overall observed positive rate across all 180 days (equal rows per day). State the relative bias.",
          "hints": [ "True: $1-(1-h)^{30}$. Censored row at age $d$: $1-(1-h)^d$." ],
          "solution": "<p>True: $1-0.998^{30}\\approx0.0583$.</p><p>Young rows: $\\frac1{30}\\sum_{d=0}^{29}\\bigl(1-0.998^d\\bigr)\\approx0.0285$, about 49% of the true rate.</p><p>Overall: $(150\\times0.0583+30\\times0.0285)/180\\approx0.0533$, a relative bias of about $-8.5\\%$ in the base rate.</p><p>The effect is worse than the overall number suggests. All the censored rows are the most recent, so features that are typical of recent conditions (a new cohort, a new exam date) are learned as safe. At serving time every row is recent.</p>",
          "rubric": [
            { "pts": 1, "item": "True rate 0.0583" },
            { "pts": 2, "item": "Young-row average 0.0285 (about half)" },
            { "pts": 1, "item": "Overall 0.0533, bias about -8.5%" },
            { "pts": 1, "item": "Explains why concentration in recent rows matters more than the average" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Give the fix for (a) and the matching rule for train/validation splitting so that labels do not leak across the boundary. Relate it to purging and embargo.",
          "hints": [ "A training row at date $t$ uses outcome information up to $t+H$." ],
          "solution": "<p>Fix: build training rows only for snapshot dates at least $H=30$ days before today (label maturity), or train a survival or discrete-time hazard model that uses censored rows correctly.</p><p>Split: if validation starts at date $T$, training rows must have $t+H\\le T$, so the last 30 days before $T$ are excluded from training. Their labels overlap the validation period. This is purging (drop training rows whose label window overlaps the test period). Also leave a gap after the test block if training data follows it (embargo), because features such as rolling 30-day activity overlap too.</p>",
          "rubric": [
            { "pts": 1, "item": "Maturity cut-off or survival model" },
            { "pts": 1, "item": "Training rows satisfy $t+H\\le T$" },
            { "pts": 1, "item": "Correct link to purging and embargo" }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "For each candidate feature, say whether it leaks, name the DMLS leakage cause, and give the corrected definition or the reason it is safe: (1) <code>total_mocks_taken</code> over the enrollment; (2) <code>days_since_last_login</code> at snapshot time; (3) <code>support_ticket_category = cancellation</code> with no time filter; (4) <code>time_per_item_z</code>, z-scored with mean and standard deviation from the full 180-day table.",
          "hints": [ "Ask for each one: would production know this value, computed this way, at the snapshot time?" ],
          "solution": "<p>(1) Leaks (time leakage, future information). Students who withdraw early take fewer mocks overall. Correct: mocks taken up to the snapshot date.</p><p>(2) Safe, if computed from events with event time at or before the snapshot and the late-arriving events problem is handled. It is a legitimate strong feature.</p><p>(3) Leaks (the feature is a proxy for the label, recorded through the business process). Cancellation tickets often come after the decision and sometimes after the withdrawal. Correct: tickets created before the snapshot only, and judge whether a cancellation ticket is still useful for an early warning or simply restates the outcome.</p><p>(4) Leaks a little (scaling with statistics from the whole dataset, including validation and future rows). Correct: fit the mean and standard deviation on the training window and store them as model parameters, or z-score within the cohort using past data only.</p>",
          "rubric": [
            { "pts": 1, "item": "(1) Leak, future aggregation, fixed definition" },
            { "pts": 1, "item": "(2) Safe, with the event-time condition" },
            { "pts": 1, "item": "(3) Leak, label proxy through the process, time-filtered fix" },
            { "pts": 1, "item": "(4) Leak through full-data scaling, fitted-parameter fix" }
          ]
        }
      ],
      "takeaway": "A natural label with horizon $H$ creates two obligations: drop or model rows younger than $H$, and purge training rows whose label windows reach into the test period. Every feature has an availability time that must be checked against the snapshot."
    },
    {
      "id": "asd-data-x5",
      "title": "Combining labeling functions and the effect of label noise",
      "points": 10,
      "difficulty": 2,
      "source": { "label": "DMLS ch.4, §Handling the Lack of Labels (weak supervision); Ratner et al. (NeurIPS 2016), Data Programming", "url": "https://arxiv.org/abs/1605.07723", "relation": "motivated by" },
      "stem": "<p>Three labeling functions vote on whether a QBank item is flawed ($+1$) or fine ($-1$). Assume they are conditionally independent given the true label, each has symmetric accuracy $a_j$ (the same on both classes), and the prior is $\\Pr(y=+1)=0.5$. Accuracies: $a_1=0.9$, $a_2=0.7$, $a_3=0.6$. On one item: $\\lambda_1=+1$, $\\lambda_2=-1$, $\\lambda_3=-1$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Give the majority-vote label. Derive the posterior log-odds under the stated model, and compute $\\Pr(y=+1\\mid\\lambda)$.",
          "hints": [ "Each vote multiplies the odds by $a_j/(1-a_j)$ in the direction it votes." ],
          "solution": "<p>Majority vote: two of three say $-1$, so the label is <em>fine</em>.</p><p>Under conditional independence, $\\Pr(\\lambda\\mid y)=\\prod_j\\Pr(\\lambda_j\\mid y)$. A vote that agrees with $y$ has probability $a_j$ and one that disagrees has $1-a_j$. So</p>$$\\log\\frac{\\Pr(y=+1\\mid\\lambda)}{\\Pr(y=-1\\mid\\lambda)}=\\sum_j\\lambda_j\\log\\frac{a_j}{1-a_j}=\\log9-\\log\\tfrac73-\\log1.5=2.197-0.847-0.405=0.944.$$<p>$\\Pr(y=+1\\mid\\lambda)=1/(1+e^{-0.944})\\approx0.72$. The weighted vote says <em>flawed</em>, the opposite of majority vote.</p>",
          "rubric": [
            { "pts": 1, "item": "Majority vote: fine" },
            { "pts": 2, "item": "Log-odds sum with correct weights, 0.944" },
            { "pts": 1, "item": "Posterior 0.72 and the reversal noted" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Someone adds $\\lambda_4$, an almost identical copy of $\\lambda_2$ (same heuristic, $a_4=0.7$), which also votes $-1$. Compute the posterior the independence model now reports, and the one it would report with two copies added. Explain what went wrong.",
          "hints": [ "Subtract another $\\log(7/3)$ for each copy." ],
          "solution": "<p>One copy: $0.944-0.847=0.097$, so $\\Pr\\approx0.524$. Two copies: $0.944-2(0.847)=-0.750$, so $\\Pr\\approx0.32$, and the label flips to <em>fine</em>.</p><p>The copies add no new evidence, so the correct posterior stays 0.72. The independence model counts one heuristic two or three times. This is why Snorkel's label model estimates correlations between labeling functions (or why near-duplicates should be merged), and why accuracy should be checked against a small gold set.</p>",
          "rubric": [
            { "pts": 1, "item": "0.524 with one copy" },
            { "pts": 1, "item": "0.32 with two copies (label flips)" },
            { "pts": 1, "item": "Explains double counting and the fix (model dependencies or dedupe)" }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "The resulting probabilistic labels are thresholded at 0.5 and behave like labels with symmetric flip rate $\\rho=0.2$. For an item whose true posterior is $\\eta=0.9$, compute the noisy posterior. Explain what a model trained on the noisy labels gets right and what it gets wrong, and how to recover $\\eta$.",
          "hints": [ "$\\tilde\\eta=(1-\\rho)\\eta+\\rho(1-\\eta)$." ],
          "solution": "<p>$\\tilde\\eta=(1-2\\rho)\\eta+\\rho=0.6(0.9)+0.2=0.74$.</p><p>Right: $\\tilde\\eta\\gt 0.5$ exactly when $\\eta\\gt 0.5$, so the 0.5 decisions and the ranking are unchanged (ranking because the map is increasing). Wrong: probabilities are compressed toward 0.5, so calibration, expected-cost decisions at thresholds other than 0.5, and probability metrics computed on noisy test labels are all biased. Recover with $\\eta=(\\tilde\\eta-\\rho)/(1-2\\rho)=(0.74-0.2)/0.6=0.9$ if $\\rho$ is known, which needs a gold set to estimate it. With class-dependent noise the decision threshold moves too.</p>",
          "rubric": [
            { "pts": 1, "item": "Noisy posterior 0.74" },
            { "pts": 1, "item": "Decisions at 0.5 and ranking preserved; calibration distorted" },
            { "pts": 1, "item": "Inversion formula, and the need for a gold set to estimate rho" }
          ]
        }
      ],
      "takeaway": "Weighting labeling functions by accuracy can overturn majority vote, but only if their errors are independent. Symmetric label noise keeps 0.5 decisions and ranking and breaks probabilities."
    },
    {
      "id": "asd-data-x6",
      "title": "Design doc: training-data pipeline and feature store for the early-warning model",
      "points": 15,
      "difficulty": 3,
      "source": { "label": "Original design exercise built on DMLS ch.3 (§Modes of Dataflow, §Batch Processing Versus Stream Processing), ch.4 (§Natural Labels) and ch.5 (§Data Leakage)", "url": "", "relation": "motivated by" },
      "stem": "<p>The exam-prep provider wants a weekly list of students at risk of withdrawing or not sitting the exam within 60 days, for a tutor team that can make about 400 calls per week. Illustrative assumptions (not real figures): 50,000 active students, 150 events per student per day (attempts, page views, video events) at about 200 bytes each as JSON, about 100 features per student, a typical object-storage price of USD 0.023 per GB-month.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Estimate raw daily event volume, one year of storage in Parquet assuming 8x compression against JSON, the monthly storage cost for that year, and the size of an online store holding the latest 100 features (8 bytes each) per student.",
          "hints": [ "Multiply it out and keep units visible." ],
          "solution": "<p>Daily raw: $50{,}000\\times150\\times200$ B $=1.5$ GB per day.</p><p>Parquet: $1.5/8\\approx0.19$ GB per day, $\\approx68$ GB per year. Storage: $68\\times0.023\\approx1.6$ USD per month.</p><p>Online store: $50{,}000\\times100\\times8$ B $=40$ MB, which fits in memory on the smallest managed key-value instance.</p><p>Conclusion: storage is negligible. Cost and risk are in compute, engineering time and correctness, not bytes.</p>",
          "rubric": [
            { "pts": 1, "item": "1.5 GB per day raw" },
            { "pts": 1, "item": "About 68 GB per year, about USD 1.6 per month" },
            { "pts": 1, "item": "40 MB online store, and the conclusion that storage is not the constraint" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Explain how a point-in-time join builds a training row for (student $s$, snapshot $t$) from the offline store, and which two timestamps each stored feature value needs. Give one concrete student-data example where using only the event timestamp still leaks.",
          "hints": [ "Back-filled corrections." ],
          "solution": "<p>For each (s, t), take for each feature the value with the latest event time at or before $t$ (within a TTL), and for back-filled data also require created time at or before $t$. Each stored value needs an <strong>event time</strong> (when it became true in the world) and a <strong>created time</strong> (when the system knew it).</p><p>Leak example: a mock exam taken on 1 March is re-scored on 20 March after a mis-keyed item is found. The corrected score has event time 1 March. A training row for 10 March that filters only on event time sees the corrected score, which production on 10 March could not have seen. Filtering on created time at or before $t$ gives the original score.</p>",
          "rubric": [
            { "pts": 1, "item": "Latest value at or before t per feature, with TTL" },
            { "pts": 1, "item": "Event time and created time" },
            { "pts": 1, "item": "A correct back-fill or re-score leak example" }
          ]
        },
        {
          "label": "c",
          "points": 9,
          "prompt": "Write a 1–2 page design doc for the training-data pipeline and feature layer of this model with sections: requirements (functional and SLOs for freshness, quality, cost), data (sources, label definition, label delay, splits), architecture, evaluation (offline and online), cost (per student per month), risks (privacy, safety, failure modes) and monitoring. Justify each choice and use numbers where you can.",
          "hints": [ "Weekly calls mean nightly batch is likely enough. Do not stream what no decision needs.", "Label = withdraws or does not sit within 60 days; think about maturity and the interventions." ],
          "solution": "<p><strong>Requirements.</strong> Functional: a weekly ranked list of the top 400 at-risk students with top reasons, plus calibrated probability for capacity planning. SLOs: features fresh as of 02:00 on the day the list is built (nightly batch is enough because calls are weekly); list ready by 08:00 Monday; quality target precision at 400 calls well above the base rate, for example at least 3x lift, with calibration slope within 0.8–1.2 on the latest mature cohort; cost under USD 0.01 per student per month for the data layer.</p><p><strong>Data.</strong> Sources: attempt and activity events (append-only log), mock results, enrollment and billing (OLTP), exam-date registrations, intervention log. Label: withdraws or does not sit the registered exam within 60 days of the snapshot. Rows mature after 60 days; immature rows excluded. Weekly snapshots (not daily) to reduce correlation. Splits: train on snapshots up to $T-60$ days, validate on the next mature block, test on a later cohort; purge rows whose label window overlaps the next block; test students who are new to the platform separately, since a student seen in training is recognized rather than predicted.</p><p><strong>Architecture.</strong> App events to a transport (Kafka or a managed equivalent), landed hourly as date-partitioned Parquet in object storage. A nightly batch job (SQL or Spark on a small cluster) computes features with event-time windows into an offline store with event and created timestamps, and writes the latest values to a small online store (40 MB) for the dashboard. One feature-definition repository is used by both. Training sets are built by point-in-time join. Model artifact stores the fitted transforms. Weekly scoring is a batch job. No streaming: no decision needs sub-day freshness.</p><p><strong>Evaluation.</strong> Offline: PR AUC with base rate, precision and recall at 400 calls, calibration plot, all on a forward cohort, plus subgroup slices (course, country, device) for fairness. Leakage tests: features recomputed with future events deleted must match. Online: randomized holdout of a small share of flagged students not called (agreed with the business and an ethics review), or randomized ordering around the cut-off, to estimate the call effect; track withdrawal in called versus holdout groups.</p><p><strong>Cost.</strong> Storage about USD 2 per month (part a). Nightly compute, assumed 1 hour on a small 4-vCPU instance at about USD 0.20 per hour: about USD 6 per month. Online store small managed instance, assumed about USD 50 per month. Orchestration and logging, assumed USD 20 per month. Total about USD 80 per month, about USD 0.0016 per student per month. Engineering time dominates.</p><p><strong>Risks.</strong> Privacy: pseudonymous student key, no free text or demographic PII in features unless justified, retention per group (raw events 13 months, aggregates longer), deletion requests propagated to both stores and flagged in training sets, access controls for tutors. Safety and fairness: a risk label can stigmatize; tutors see reasons and use supportive scripts; check that subgroups are not flagged at very different rates without cause. Failure modes: censored labels, performative feedback from calls, late mobile events, schema changes in the app, survivorship from deletions.</p><p><strong>Monitoring.</strong> Pipeline: freshness lag, row counts per partition, null rates and range checks per feature, online-offline parity on a sample. Data: feature distribution drift by cohort (PSI or a KS statistic). Model: score distribution and share above the threshold weekly, calibration on each newly matured cohort (60-day lag), call outcomes. Alerts route to the owning engineer with a runbook.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Requirements: functional output and SLOs for freshness, quality and cost with justified numbers (batch is enough for weekly calls)" },
            { "pts": 1.5, "item": "Data: label definition with horizon and maturity, interventions logged, time and group splits with purging" },
            { "pts": 1.5, "item": "Architecture: event log, batch features with event/created time, offline and online stores, one definition, no unnecessary streaming" },
            { "pts": 1.5, "item": "Evaluation: forward-cohort offline metrics at the operating point, calibration, leakage tests, and an online design with a holdout" },
            { "pts": 1, "item": "Cost: per-student estimate with labeled assumptions" },
            { "pts": 1, "item": "Risks: privacy (retention, deletion, access), fairness or stigma, data failure modes" },
            { "pts": 1, "item": "Monitoring: pipeline, data drift and delayed-label model metrics" }
          ]
        }
      ],
      "takeaway": "For a weekly decision, a nightly batch with point-in-time correctness and honest delayed-label evaluation beats a streaming architecture. The hard parts are the label, the splits and the feedback loop, not the bytes."
    },
    {
      "id": "asd-data-x7",
      "title": "Design doc: labeling QBank items for quality and topic tags",
      "points": 12,
      "difficulty": 2,
      "source": { "label": "Original design exercise built on DMLS ch.4, §Labeling (Hand Labels, label multiplicity, Handling the Lack of Labels)", "url": "", "relation": "motivated by" },
      "stem": "<p>The QBank has 20,000 items. The provider wants each item labeled with (1) <em>flawed or fine</em> and (2) one of about 40 syllabus topics, to train a classifier that screens new items as authors submit them. Two SMEs double-labeled a pilot of 100 items for <em>flawed</em>: both flawed 10, both fine 70, SME A flawed and B fine 8, A fine and B flawed 12.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Compute observed agreement, chance agreement and Cohen's kappa for the pilot. Interpret the result and say what you would change before labeling at scale.",
          "hints": [ "Marginal flawed rates: A = 18/100, B = 22/100." ],
          "solution": "<p>$p_o=(10+70)/100=0.80$. Marginals: A flawed $0.18$, B flawed $0.22$. $p_e=0.18(0.22)+0.82(0.78)=0.0396+0.6396=0.6792$. $\\kappa=(0.80-0.6792)/(1-0.6792)=0.1208/0.3208\\approx0.38$.</p><p>Interpretation: 80% raw agreement looks fine, but most of it is the easy <em>fine</em> class. Corrected for chance, agreement is only fair. Of 30 items either SME called flawed, they agree on 10. The label is not yet well defined. Before scaling: write a flaw taxonomy with examples (ambiguous stem, two defensible keys, outdated standard, explanation contradicts key), run a calibration session on the disagreements, re-pilot with new items until kappa stops rising (0.7 is a common target; what remains is a property of the task), and record the annotator id for every label (lineage).</p>",
          "rubric": [
            { "pts": 1, "item": "$p_o=0.80$, $p_e=0.679$" },
            { "pts": 1, "item": "$\\kappa\\approx0.38$ with interpretation" },
            { "pts": 1, "item": "Concrete fix: guideline with taxonomy, adjudication, re-pilot, lineage" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Illustrative assumptions: an SME labels an item from scratch in 2 minutes, or reviews an LLM pre-label in 0.7 minutes, at USD 60 per hour. An LLM pre-label uses 1,500 input and 200 output tokens at USD 3 and USD 15 per million tokens. Compute the cost of (i) SME-only single labeling of all 20,000 items, (ii) LLM pre-label plus SME review of all items, (iii) the extra cost of a blind audit: a second SME labels a random 10% of items from scratch, without seeing the pre-label or the first label.",
          "hints": [ "Convert minutes to hours before multiplying by the rate." ],
          "solution": "<p>(i) $20{,}000\\times2/60=667$ h, $\\times60\\approx40{,}000$ USD.</p><p>(ii) LLM: $20{,}000\\times(1500\\times3+200\\times15)/10^6=20{,}000\\times0.0075=150$ USD. Review: $20{,}000\\times0.7/60=233$ h, $\\times60=14{,}000$ USD. Total about USD 14,150.</p><p>(iii) One extra from-scratch label on 2,000 items: $2{,}000\\times2/60=66.7$ h, $\\times60\\approx4{,}000$ USD.</p><p>Pre-labeling cuts cost by about 65%. The LLM cost is negligible, and the SME time dominates.</p>",
          "rubric": [
            { "pts": 1, "item": "(i) about USD 40,000" },
            { "pts": 1, "item": "(ii) USD 150 plus USD 14,000" },
            { "pts": 1, "item": "(iii) about USD 4,000, and SME time identified as the cost driver" }
          ]
        },
        {
          "label": "c",
          "points": 6,
          "prompt": "Write a 1–2 page design doc for the labeling pipeline and the screening classifier, with sections: requirements (functional and SLOs), data (label definitions, sources, splits), architecture (labeling workflow and model), evaluation (offline and online), cost (per item and per new submission), risks (bias toward the LLM's view, privacy, failure modes) and monitoring.",
          "hints": [ "The danger in (ii) is anchoring: reviewers accept the pre-label. How do you measure it?" ],
          "solution": "<p><strong>Requirements.</strong> Every new item is screened within 1 minute of submission. Flagged items go to SME review with the reason. Topic tag suggested with top-3 choices. SLOs: recall of flawed items of at least 0.8 at a review load of at most 15% of submissions; topic top-1 accuracy of at least 0.9; screening cost under USD 0.01 per item.</p><p><strong>Data.</strong> Definitions from the flaw taxonomy (part a) and the syllabus topic list, versioned. Sources: item text, key, explanation, item statistics from student responses (difficulty, point-biserial, distractor choice by top-quartile students) once enough responses exist. Labels: LLM pre-label plus SME review for all 20,000 items, a 10% random audit given a second, blind from-scratch label (part b), with disagreements adjudicated. Splits by item family (items cloned from one parent stay together) and by author, so that the test measures new items from new authors.</p><p><strong>Architecture.</strong> Labeling tool shows the item. For the audit sample the pre-label is hidden, to measure anchoring. Labeling functions on response statistics give a second, independent signal for flaws. Classifier: a fine-tuned small text model or an LLM with a fixed prompt, plus a tabular model on response statistics once available. Combined score with a threshold set for the review budget. Everything is logged with annotator id, model and prompt version.</p><p><strong>Evaluation.</strong> Offline on the adjudicated random audit: recall and precision at the review budget, topic accuracy, agreement between the pre-label-review and from-scratch labels (anchoring bias = the rate at which reviewers keep a wrong pre-label). Online: SME override rate on flagged items, flaws later found by student disputes on items that passed (misses), time to publish.</p><p><strong>Cost.</strong> One-off labeling about USD 18,000 (USD 14,150 plus USD 4,000 audit, part b), about USD 0.90 per item. Per new submission: screening about USD 0.0075 in LLM tokens; SME review of the 15% flagged at 2 minutes each is about USD 0.30 per submitted item on average; about USD 0.31 per submission in total.</p><p><strong>Risks.</strong> Anchoring and model-view bias: labels converge on the LLM's notion of a flaw. Mitigate with a blind audit and kappa tracking. Privacy: items are provider IP, so use a provider contract with no training on inputs, and never send student data or free-text disputes containing PII. Failure modes: syllabus changes invalidate topic labels (version the syllabus), standards updates make correct items outdated, and authors learn to game the screener.</p><p><strong>Monitoring.</strong> Weekly flag rate and override rate, kappa on the ongoing audit sample, topic confusion between neighboring topics, dispute rate per item after publishing, and drift in item length and style by author.</p>",
          "rubric": [
            { "pts": 1, "item": "Requirements: screening latency, recall at review budget, topic accuracy, cost SLO" },
            { "pts": 1, "item": "Data: versioned definitions, random adjudicated audit, splits by item family and author" },
            { "pts": 1, "item": "Architecture: pre-label plus review, blind audit, LF on response statistics, logging" },
            { "pts": 1, "item": "Evaluation: offline on random audit including anchoring rate; online override and dispute rates" },
            { "pts": 1, "item": "Cost: one-off and per-submission numbers with stated assumptions" },
            { "pts": 0.5, "item": "Risks: anchoring, IP and privacy, syllabus or standard changes" },
            { "pts": 0.5, "item": "Monitoring: flag and override rates, audit kappa, disputes, drift" }
          ]
        }
      ],
      "takeaway": "Measure agreement before you scale labeling, use model pre-labels to cut SME time, and keep a blind random audit: it measures how much the pre-labels bias the reviewers, and it corrects any count made from them."
    }
  ]
});
