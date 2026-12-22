LAB.extend("asd-deploy-monitor", {
  "questions": [
    {
      "id": "asd-deploy-monitor-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Under covariate shift you reweight source examples by $w(x)=p_t(x)/p_s(x)$ to estimate target risk.</p><ol><li>Show that the weighted empirical risk $\\frac1n\\sum_i w(x_i)\\ell_i$ is unbiased for the target risk, and state exactly which assumption you used.</li><li>For $p_s=\\mathcal N(0,1)$ and $p_t=\\mathcal N(\\mu,1)$ derive $\\mathbb E_s[w]$ and $\\mathbb E_s[w^2]$, and from them the population effective sample size $n_{\\text{eff}}=n(\\mathbb E_s w)^2/\\mathbb E_s[w^2]$. Evaluate it for $\\mu=1$ and $\\mu=2$.</li><li>Now let $p_s=\\mathcal N(0,\\sigma_s^2)$ and $p_t=\\mathcal N(0,\\sigma_t^2)$. Show that $\\mathbb E_s[w^2]$ is finite only if $\\sigma_t^2&lt;2\\sigma_s^2$ and compute it. What happens to the importance-weighted estimate when the new cohort is more than $\\sqrt2$ times as dispersed as the old one?</li><li>Translate the result into a monitoring rule for the early-warning model: when should you stop trusting a reweighted estimate and wait for labels?</li></ol>",
      "whyItMatters": "Reweighting is the standard label-free correction for covariate shift, and its failure mode is not bias but variance that you cannot see from the point estimate. Knowing when the variance explodes tells you when a correction is worse than no correction.",
      "hints": [
        "Write the target expectation as an integral over $p_t(x)p(y\\mid x)$ and multiply and divide by $p_s(x)$.",
        "$w(x)=\\exp(\\mu x-\\mu^2/2)$; use the Gaussian moment generating function $\\mathbb E e^{tX}=e^{t^2/2}$.",
        "For the variance case, $\\mathbb E_s[w^2]=\\int p_t^2/p_s\\,dx$; the exponent is a quadratic in $x$ whose sign decides convergence."
      ],
      "keyPoints": [
        "Unbiasedness: $\\mathbb E_s[w(x)\\ell(f(x),y)]=\\int p_s(x)\\frac{p_t(x)}{p_s(x)}\\int p(y\\mid x)\\ell\\,dy\\,dx=\\mathbb E_t[\\ell]$, using that $p(y\\mid x)$ is shared (covariate shift) and that $p_s(x)&gt;0$ wherever $p_t(x)&gt;0$ (support condition).",
        "Gaussian mean shift: $\\mathbb E_s w=1$ and $\\mathbb E_s w^2=e^{-\\mu^2}\\mathbb E e^{2\\mu X}=e^{\\mu^2}$, so $n_{\\text{eff}}=ne^{-\\mu^2}$: about $0.37n$ at $\\mu=1$ and $0.018n$ at $\\mu=2$. A shift of two standard deviations leaves under 2% of the sample.",
        "Variance shift: $\\mathbb E_s w^2=\\sigma_s^2/\\bigl(\\sigma_t\\sqrt{2\\sigma_s^2-\\sigma_t^2}\\bigr)$, finite iff $\\sigma_t^2&lt;2\\sigma_s^2$ (for $\\sigma_t=1.2\\sigma_s$ it is 1.11, so $n_{\\text{eff}}\\approx0.90n$). Beyond the threshold the estimator still has the right mean but infinite variance: it is dominated by a few extreme weights and converges erratically, and sample ESS computed from the data overstates the true ESS.",
        "Monitoring rule: report the ESS (or the maximum normalised weight) next to any reweighted metric; if ESS falls below a pre-set fraction (for example 10–20% of $n$) or weights are heavy-tailed (tail index estimate, weight clipping changes the answer a lot), treat the corrected estimate as unreliable and fall back to proxy labels or a labelled sample from the new cohort.",
        "A strong answer notes that in practice $w$ is estimated by a domain classifier, adding estimation error, and that clipped or self-normalised weights trade bias for variance."
      ],
      "followUps": [
        "Self-normalised importance weighting divides by $\\sum w_i$ instead of $n$. Show it is biased but consistent, and argue when it has lower mean squared error.",
        "How would you choose a clipping threshold for weights estimated by a logistic domain classifier, and how would you report the bias you introduce?"
      ],
      "source": {
        "label": "DMLS ch.8, §Addressing Data Distribution Shifts (motivated by); Sugiyama, Krauledat & Müller (JMLR 2007), importance-weighted estimation under covariate shift",
        "url": "https://jmlr.org/papers/v8/sugiyama07a.html",
        "relation": "motivated by"
      }
    },
    {
      "id": "asd-deploy-monitor-q2",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>The analytics team proposes this monitoring setup for the early-warning model, and an automatic retrain on any alarm:</p><ul><li>every night, a two-sample Kolmogorov–Smirnov test at the 5% level for each of 180 features, comparing the last 7 days of student activity (about 40,000 rows) with the training data;</li><li>PSI on each feature with the usual 0.1 / 0.25 thresholds;</li><li>an alarm if any test rejects or any PSI exceeds 0.25.</li></ul><p>Critique the design. Cover statistical validity, the reference window, what an alarm does and does not imply about model quality, what the automatic retrain would actually train on, and the cost of alert fatigue. Then propose a replacement with no more than five monitored quantities.</p>",
      "whyItMatters": "Per-feature drift dashboards are the default output of monitoring tools. Most teams either drown in their alarms or learn to ignore them, which is worse than having none.",
      "hints": [
        "How many nightly alarms do you expect when nothing changed? What does a KS test detect with 40,000 rows?",
        "The training data come from a different stage of the course. Is a difference between week 2 of a cohort and the whole training period a shift?",
        "When the alarm fires, are there new labels to retrain on?"
      ],
      "keyPoints": [
        "Multiple testing: 180 tests at 5% give about 9 false rejections per night and at least one almost surely, so the alarm is permanently on. Corrections (Bonferroni or Benjamini–Hochberg) or a single multivariate test are needed.",
        "Power: with tens of thousands of rows KS detects mean shifts of a few hundredths of a standard deviation, far below anything that changes model quality. Statistical significance is not practical significance; effect sizes and harm metrics must be the gate.",
        "Reference window: comparing a 7-day window to the full training set confounds drift with seasonality and with course stage (early-course students look different from late-course students). The reference should be the same stage of a previous cohort, or the training distribution reweighted to the same stage mix.",
        "Input change does not imply worse predictions, and unchanged inputs do not imply good predictions (concept drift after a syllabus change is invisible to input tests). Prediction-distribution and proxy-outcome monitoring are closer to harm.",
        "Automatic retrain on alarm is broken: true labels for the current cohort do not exist yet, so the retrain uses the same old labels (nothing changes) or proxy labels of unknown validity; it also invites retraining on a pipeline bug as if it were real drift.",
        "PSI thresholds ignore sample size and binning, and PSI duplicates the KS information; keep it at most as a ranking aid.",
        "A replacement: (1) feature validation rules (schema, ranges, null rates, freshness) that page; (2) one multivariate drift score (domain classifier AUC or MMD on model embeddings) against a stage-matched reference, ticket not page; (3) the predicted-risk distribution and flagged share by programme; (4) calibration against a 30-day inactivity proxy monthly; (5) BBSE-estimated at-risk prevalence with its standard error."
      ],
      "followUps": [
        "Write the alert policy for the five quantities: threshold, owner, action, and expected false alarms per quarter.",
        "How would you validate that the 30-day inactivity proxy still tracks failure after a syllabus change?"
      ],
      "source": {
        "label": "DMLS ch.8, §Detecting Data Distribution Shifts and §Monitoring Toolbox (motivated by); Rabanser et al. (2019), Failing Loudly",
        "url": "https://arxiv.org/abs/1810.11953",
        "relation": "motivated by"
      }
    },
    {
      "id": "asd-deploy-monitor-q3",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>Construct small, explicit counterexamples (distributions or numbers, not words) for each statement, using the exam-prep platform as the setting.</p><ol><li>\"If no input feature's distribution changed, the model's accuracy cannot have changed.\"</li><li>\"If a two-sample test finds a large, highly significant change in an important feature, the model's accuracy must have dropped.\"</li><li>\"Black-box shift estimation always gives a consistent estimate of the new at-risk prevalence, as long as the classifier is better than chance.\"</li><li>\"Importance weighting corrects any covariate shift if you have enough source data.\"</li></ol><p>For each, name the assumption that the statement silently makes.</p>",
      "whyItMatters": "The three shift types are defined by what stays fixed. Every detection and correction method silently assumes one of those invariances, and counterexamples are the quickest way to remember which.",
      "hints": [
        "For (1) keep $P(x)$ fixed and change $P(y\\mid x)$: think syllabus change.",
        "For (2) move $P(x)$ in a region where the model is already right, or where the decision does not depend on the feature.",
        "For (3) let $P(x\\mid y)$ change. For (4) think about support."
      ],
      "keyPoints": [
        "(1) Concept drift: the same distribution of topic accuracies, but after a syllabus change topic A carries half its old exam weight, so students strong only in A now fail at a higher rate; $P(x)$ identical, $P(y\\mid x)$ changed, accuracy drops. Assumption: $P(y\\mid x)$ is stable.",
        "(2) Benign covariate shift: weekly practice minutes double for everyone because of a new mobile app, but the model's risk is flat in minutes above 60 and all students were already above it; or the shift is into a region where the model is well specified. Assumption: change in inputs implies change in risk; the test measures difference, not harm.",
        "(3) BBSE fails when $P(x\\mid y)$ changes: a new cohort of career-changers is at risk for a different reason (low background) than the old at-risk group (low engagement), so the classifier's true-positive rate on the new at-risk students is lower than on the source. With TPR 0.7 assumed and 0.5 true, the inversion underestimates prevalence. Assumption: class-conditional inputs are invariant (and the confusion matrix is estimated well).",
        "(4) Support mismatch: a new programme whose students have feature values (for example a new exam track code, or practice volumes) never seen in source data; $p_s(x)=0$ where $p_t(x)&gt;0$, so $w$ is undefined and no amount of source data helps. Also heavy-tailed weights as in the variance-shift case. Assumption: overlap.",
        "A strong answer gives concrete numbers in at least two cases and states the invariance violated each time."
      ],
      "followUps": [
        "Lipton et al. give a test for label shift based on the predicted-label distribution. Under which of your counterexamples would that test fire for the wrong reason?",
        "Can you construct a case where input drift and concept drift cancel, so that accuracy is unchanged even though both moved?"
      ],
      "source": {
        "label": "DMLS ch.8, §Types of Data Distribution Shifts (adapted from); Lipton, Wang & Smola (ICML 2018), assumptions of BBSE",
        "url": "https://arxiv.org/abs/1802.03916",
        "relation": "adapted from"
      }
    },
    {
      "id": "asd-deploy-monitor-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>The QBank recommender picks the next item for a student from 5,000 items. It is retrained weekly on logged interactions (item shown, answered correctly, session continued) with no exploration, and evaluated offline on the following week's logs. The reward is \"answered correctly and continued the session\".</p><p>Predict, with reasons, what you will see over six months in each of these quantities, and only then read Chaney et al.'s simulation results:</p><ol><li>the share of the bank shown at least once per month;</li><li>the offline evaluation metric on logged data;</li><li>the model's predicted reward for items it stopped showing;</li><li>students' mock-exam scores on the topics they are weakest in;</li><li>the estimated difference between this policy and a new one, if you evaluate the new one on these logs.</li></ol>",
      "whyItMatters": "Feedback loops are the one ML failure that standard offline evaluation actively hides. Predicting the shape of the failure before seeing it is how you learn to design logging and exploration up front.",
      "hints": [
        "What data does the model receive about items it never shows?",
        "The offline test set is drawn from the same policy's choices. What kind of items does it contain?",
        "Off-policy estimators reweight by the logging policy's probability of showing the item. What is that probability for unshown items?"
      ],
      "keyPoints": [
        "Coverage falls: the policy concentrates on items with high estimated reward (easy, familiar topics), and items without recent data keep stale or prior estimates and are not chosen.",
        "Offline metrics stay flat or rise: the test set consists of the policy's own choices, which it predicts well; the metric is conditional on exposure and says nothing about unexposed items (algorithmic confounding).",
        "Predicted reward for unshown items is frozen at old or prior values and cannot be corrected, because no new labels arrive; if those items were down-ranked early by noise, the error is permanent.",
        "Weak-topic performance stagnates or declines: the reward favours easy successes, which conflicts with learning value; the proxy (engagement) and the goal (exam readiness) diverge.",
        "Evaluating a new policy on these logs is biased or impossible for actions the new policy takes but the old one never did (zero propensity); inverse-propensity weighting needs logged probabilities and positive support.",
        "Remedies a strong answer proposes: small randomised exploration with logged propensities, coverage and exposure-diversity monitors, a reward that includes learning value (for example later correctness on the topic), and periodic A/B tests against a diversified policy."
      ],
      "followUps": [
        "How much uniform exploration would you need for the inverse-propensity estimate of a new policy to have a standard error below one percentage point, given the number of weekly sessions you assume?",
        "Is an engagement-maximising recommender in an education product a degenerate loop even without retraining? Argue from the reward definition."
      ],
      "source": {
        "label": "DMLS ch.8, §ML-Specific Failures, degenerate feedback loops (motivated by); Chaney, Stewart & Engelhardt (RecSys 2018)",
        "url": "https://arxiv.org/abs/1710.11214",
        "relation": "motivated by"
      }
    },
    {
      "id": "asd-deploy-monitor-q5",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Design the monitoring and update plan for the early-warning model over one full cohort cycle (enrolment to exam result, about 9 months). True labels (pass, fail, dropped out) arrive only after the exam. Mid-cycle, the certification body announces a syllabus change that takes effect for the next cohort.</p><ol><li>Write the label-lag table: every quantity you could monitor, when it becomes observable, and what it can detect.</li><li>Define the proxy label(s) you would use before the exam, how you would validate them on past cohorts, and how you would detect that a proxy has stopped tracking the real outcome.</li><li>Specify the update policy: when you retrain, on what data, stateless or stateful, and what offline gate a new model must pass before it replaces the old one.</li><li>Plan for the syllabus change: what you can do before any new-syllabus labels exist, and what you must say to the tutors who use the scores.</li></ol>",
      "whyItMatters": "Long label lags are the normal case for high-value predictions (credit, health, education, many investment decisions). The design pattern of proxies, layered monitors and conservative updates transfers directly.",
      "hints": [
        "Arrange monitors from immediate to delayed: pipeline, inputs, outputs, proxies, outcomes.",
        "A proxy is validated by its correlation with the outcome and by whether the model ranked on the proxy agrees with the model ranked on the outcome in past cohorts.",
        "Before new labels, the honest tools are: reweighting the old data to the new cohort, widening uncertainty, and expert priors on which topics changed."
      ],
      "keyPoints": [
        "A label-lag table that includes at least: feature validation (daily), input drift on a stage-matched reference (weekly), predicted-risk distribution and flagged share (weekly), engagement proxies such as 30-day inactivity (one month), mock-exam scores (at scheduled mocks), dropout (when it happens), pass/fail (after the exam).",
        "Proxy validation on historical cohorts: correlation with the final outcome, AUC of the proxy for the outcome, and stability of that relation across cohorts; ongoing check that the proxy's relation with mock scores is stable, because a syllabus change can break the proxy itself.",
        "Update policy matched to label lag: retrain the outcome model per cohort once labels arrive (stateless, or stateful with periodic reset), update a proxy model monthly; offline gate on the most recent labelled cohort with calibration, AUC, and per-segment checks (programme, background), plus a shadow period comparing flagged lists.",
        "Syllabus change: tag features tied to removed or new topics; drop or down-weight them; use expert mapping of old to new topics; widen and communicate uncertainty (scores as ranks with lower confidence, not calibrated probabilities); increase reliance on early mock exams written for the new syllabus; plan a labelled pilot (first mock) as the earliest real label.",
        "Tutor communication and ethics: say what the score means, what it does not, that it is less reliable for the new cohort, and keep humans deciding interventions; log interventions so their effect on labels (the feedback loop) can be accounted for at retraining."
      ],
      "followUps": [
        "Tutor interventions reduce failures among flagged students. How do you prevent the next training set from teaching the model that flagged profiles are low risk?",
        "What would you change if the platform ran exams every month instead of twice a year?"
      ],
      "source": {
        "label": "Original design question (DMLS ch.8, §Monitoring and Observability and ch.9, §How Often to Update Your Models; ch.4, §Natural Labels for label lag)",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "asd-deploy-monitor-q6",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>Map the concepts of this module onto the life of a systematic equity strategy, and say for each where the analogy is exact, where it is loose, and where it fails:</p><ol><li>covariate shift, label shift and concept drift versus regime change and alpha decay (use McLean and Pontiff's post-publication results);</li><li>shadow deployment versus paper trading, and canary release versus a capital ramp;</li><li>degenerate feedback loops versus market impact and crowding;</li><li>A/B testing and bandits versus allocation across strategies and randomised execution experiments;</li><li>the value-of-freshness experiment versus choosing a refit frequency and estimation window.</li></ol><p>End with one practice from ML deployment that most quant teams do not follow but should, and one quant practice that ML teams should adopt.</p>",
      "whyItMatters": "Moving into a portfolio-management role means owning live systems whose failure modes are exactly these. A precise map lets you reuse tools from either world without importing assumptions that do not hold.",
      "hints": [
        "Which of the three shifts would show up as a change in factor exposures, and which only in realised returns?",
        "Paper trades have no market impact. What does that mean for what paper trading can validate?",
        "Can you randomise anything in trading? Think about execution and order routing."
      ],
      "keyPoints": [
        "Covariate shift: changes in the characteristic distribution (exposure monitoring sees it immediately). Concept drift: changing return relation, which is alpha decay; McLean and Pontiff find predictor portfolio returns 26% lower out of sample and 58% lower post-publication; the 26% is their upper bound on data-mining bias (an evaluation flaw, not drift) and the remaining 32 points they attribute to publication-informed trading, so publication is a predictable drift trigger. The analogy fails on detection: low signal-to-noise means drift in $P(y\\mid x)$ takes years to establish from returns, so priors and economic reasoning dominate tests.",
        "Paper trading equals shadow deployment: validates data timing, plumbing and turnover, but not impact or fill quality; a capital ramp is a canary whose error budget is a drawdown or tracking-error budget.",
        "Feedback loops: your trades move prices that become your labels, and crowding makes many models' trades correlated; unlike a recommender you cannot randomise the environment, only your participation.",
        "A/B and bandits: randomised execution (order-level assignment of algorithms or venues) is a true A/B test; strategy allocation by performance is a non-stationary, very noisy bandit, so stationary regret bounds do not apply and aggressive reallocation chases noise.",
        "Freshness experiment equals the window-length and refit-lag study, but with low signal-to-noise the optimum is often a long window and slow updates, the reverse of recommenders.",
        "Good transfers: from ML, layered monitoring with a label-lag table and explicit alert policies, and logging every model version with its outputs; from quant, paired comparisons on the same period, transaction-cost-aware evaluation, and skepticism of in-sample improvements (multiple-testing awareness)."
      ],
      "followUps": [
        "Design a drift monitor for a live factor portfolio that uses exposures and realised IC together. What would its false-alarm rate be under no change?",
        "Is a strategy's live tracking error versus its backtest a better or worse monitor than a two-sample test on its features?"
      ],
      "source": {
        "label": "Original connection question (DMLS ch.8–9 concepts; McLean & Pontiff, Journal of Finance 2016)",
        "url": "https://econpapers.repec.org/RePEc:bla:jfinan:v:71:y:2016:i:1:p:5-32",
        "relation": "original"
      }
    },
    {
      "id": "asd-deploy-monitor-q7",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p><strong>Motion: if you analyse an A/B test as a Bayesian, you may look at the results as often as you like and stop whenever the posterior is convincing.</strong></p><p>The platform's product team watches the test of a new explanation format daily and wants to stop as soon as it \"looks clearly better\". Argue both sides with the published work, then give the rule you would adopt. Your answer must address:</p><ol><li>what exactly is preserved under optional stopping in the Bayesian argument, and what a product team usually believes it is getting;</li><li>what the frequentist always-valid approach guarantees and what it costs in power or sample size relative to a fixed-horizon test;</li><li>the role of the prior, and what happens if the prior is wrong or chosen after looking;</li><li>which approach you would require for an intervention on at-risk students, where a false \"it works\" has real cost.</li></ol>",
      "whyItMatters": "Every experimentation dashboard invites peeking. The choice of framework decides whether \"significant\" on the dashboard means what the decision-maker thinks it means.",
      "hints": [
        "The Bayesian claim is about the posterior being a correct summary given the prior. It is not a claim about the frequentist false-positive rate over repeated experiments with true null effects.",
        "Simulate mentally: a test with no true effect, stopped when the posterior probability of improvement exceeds 95%. How often does it stop, under the prior used in the analysis versus under a point null?",
        "Always-valid p-values are based on mixture sequential probability ratio tests; there is a power cost relative to a fixed-horizon test when you do run to the end."
      ],
      "keyPoints": [
        "For: Deng, Lu and Chen prove that Bayesian posterior statements remain valid under continuous monitoring with proper stopping rules, so decisions are calibrated with respect to the prior; this matches how product teams want to work and avoids rigid horizons.",
        "Against: the guarantee is calibration averaged over the prior. If many tested ideas have essentially zero effect (common in practice) and the prior does not put mass there, or the prior is tuned after looking, the frequentist false-positive rate can be well above the nominal level. Johari, Pekelis and Walsh argue users interpret dashboards as p-values and need a guarantee that holds for any stopping time; always-valid p-values and confidence sequences give that.",
        "The cost of always-valid methods: wider intervals and lower power than a fixed-horizon test at the same final sample size, in exchange for the freedom to stop early; safe anytime-valid inference (Ramdas et al.) generalises this with e-values.",
        "The peeking magnitude: a fixed-horizon z-test checked at 10 equal looks has a false-positive rate near 19%, so doing nothing is not an option.",
        "A defensible rule: for low-stakes, reversible product changes, Bayesian monitoring with a pre-registered, sceptical prior (mass near zero effect) and a pre-specified stopping rule, or always-valid p-values; for an intervention on at-risk students, a pre-registered design with either a fixed horizon or a frequentist sequential design (group-sequential or always-valid), a primary outcome fixed in advance, and an independent stopping committee or rule for harm."
      ],
      "followUps": [
        "Run a simulation: null effect, daily looks for 30 days, stop when $P(\\text{B}&gt;\\text{A}\\mid\\text{data})&gt;0.95$ under a flat prior. Report the frequentist false-positive rate, then repeat with a prior concentrated near zero.",
        "How does variance reduction with pre-experiment covariates interact with sequential testing?"
      ],
      "source": {
        "label": "DMLS ch.9, §A/B Testing (motivated by); Deng, Lu & Chen (2016) versus Johari, Pekelis & Walsh (2015)",
        "url": "https://arxiv.org/abs/1602.05549",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Yes, with proper stopping rules: Bayesian posterior inference stays valid under continuous monitoring, so teams can watch tests and stop when the evidence is strong.",
          "refs": [
            { "label": "Deng, Lu & Chen (2016) — Continuous Monitoring of A/B Tests without Pain: Optional Stopping in Bayesian Testing", "url": "https://arxiv.org/abs/1602.05549" }
          ]
        },
        {
          "position": "No: users read dashboards as frequentist error guarantees, which Bayesian optional stopping does not provide when the prior is misspecified; continuous monitoring needs always-valid (anytime-valid) p-values or confidence sequences.",
          "refs": [
            { "label": "Johari, Pekelis & Walsh (2015) — Always Valid Inference: Bringing Sequential Analysis to A/B Testing", "url": "https://arxiv.org/abs/1512.04922" },
            { "label": "Ramdas, Grünwald, Vovk & Shafer (2022) — Game-theoretic statistics and safe anytime-valid inference", "url": "https://arxiv.org/abs/2210.01948" }
          ]
        }
      ]
    },
    {
      "id": "asd-deploy-monitor-q8",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>An engineer proposes moving the QBank recommender (a neural two-tower model) from a weekly retrain from scratch on 12 months of data to hourly stateful fine-tuning on the last hour's interactions, deleting raw interaction data older than 30 days. The arguments: 50x less compute, fresher recommendations, and better privacy.</p><p>Evaluate each argument, then list what could go wrong and what evidence you would require before approving. Use Ash and Adams on warm-starting and the DMLS discussion of continual-learning challenges.</p>",
      "whyItMatters": "Stateful continual learning is often sold as pure gain. The costs (forgetting, generalisation loss, fragile evaluation, irreversibility when old data are deleted) appear months later and are hard to undo.",
      "hints": [
        "What does an hour of data look like at 3 a.m. versus 8 p.m., and in exam week versus a holiday?",
        "If you delete old raw data, can you ever retrain from scratch again?",
        "What evaluation runs between each hourly update and production?"
      ],
      "keyPoints": [
        "Compute: true, but the binding cost is evaluation and rollback infrastructure, which hourly updates multiply; savings in training compute may be small next to serving and engineering cost.",
        "Freshness: only valuable if the value-of-freshness experiment shows that hour-level lag matters; for item difficulty and topic preferences, daily may capture nearly all of it.",
        "Privacy: a real benefit, but deleting old data removes the option of a stateless reset and of auditing past behaviour; a privacy-preserving alternative is aggregated or pseudonymised features with retention limits.",
        "Risks: catastrophic forgetting of rarely practised topics; hourly batches are small and non-representative (time-of-day, exam-week effects), so updates follow noise; warm-started neural nets can generalise worse than from-scratch training (Ash and Adams); errors compound; feedback-loop bias accumulates faster.",
        "Evidence required: replay simulation of hourly stateful updates against weekly stateless on historical logs; quality by topic and student segment including rare topics; an automatic gate per update with rollback; a canary or interleaving test online; a plan for periodic stateless resets and the data retention they require."
      ],
      "followUps": [
        "Propose a hybrid schedule and say how you would test whether it beats both extremes.",
        "Which model families update incrementally without these problems, and what do you give up by choosing them?"
      ],
      "source": {
        "label": "DMLS ch.9, §Stateless Retraining Versus Stateful Training and §Continual Learning Challenges (motivated by); Ash & Adams (NeurIPS 2020)",
        "url": "https://arxiv.org/abs/1910.08475",
        "relation": "motivated by"
      }
    }
  ],
  "problems": [
    {
      "id": "asd-deploy-monitor-x1",
      "title": "Label shift in a new cohort: estimate, correct, and know when not to",
      "points": 12,
      "difficulty": 2,
      "source": { "label": "Lipton, Wang & Smola (ICML 2018), black-box shift estimation; DMLS ch.8, §Addressing Data Distribution Shifts", "url": "https://arxiv.org/abs/1802.03916", "relation": "adapted from" },
      "stem": "<p>The early-warning classifier flags a student as at risk ($\\hat y=1$). On a labelled validation set from the training cohorts its true-positive rate is $\\text{TPR}=P(\\hat y=1\\mid y=1)=0.7$ and its false-positive rate is $\\text{FPR}=P(\\hat y=1\\mid y=0)=0.1$. The at-risk prevalence in training was $\\pi_s=0.20$. In the first weeks of a new cohort, the classifier flags a share $q=0.25$ of $m=400$ students. No labels exist yet for the new cohort.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Assuming label shift, estimate the new prevalence $\\pi_t$ and the class weights $w_1=\\pi_t/\\pi_s$, $w_0=(1-\\pi_t)/(1-\\pi_s)$. Then correct the model's probability for a student with source posterior $p_s(y=1\\mid x)=0.5$, and for one with $0.2$. Finally, give an approximate 95% interval for $\\pi_t$ that accounts only for the sampling noise in $q$ (treat TPR and FPR as known).",
          "hints": [
            "$q=\\text{TPR}\\,\\pi_t+\\text{FPR}(1-\\pi_t)$.",
            "The posterior correction multiplies each class probability by its weight and renormalises. The interval: $\\operatorname{sd}(\\hat q)=\\sqrt{q(1-q)/m}$ and $\\hat\\pi_t$ is linear in $\\hat q$."
          ],
          "solution": "<p>Solve $0.25=0.7\\pi_t+0.1(1-\\pi_t)$: $\\pi_t=(0.25-0.1)/(0.7-0.1)=0.15/0.6=0.25$. Weights $w_1=0.25/0.20=1.25$ and $w_0=0.75/0.80=0.9375$.</p><p>Corrected posterior $p_t=\\frac{w_1p}{w_1p+w_0(1-p)}$. For $p=0.5$: $0.625/(0.625+0.46875)=0.571$. For $p=0.2$: $0.25/(0.25+0.75)=0.25$.</p><p>Interval: $\\operatorname{sd}(\\hat q)=\\sqrt{0.25\\cdot0.75/400}=0.0217$, so $\\operatorname{sd}(\\hat\\pi_t)=0.0217/0.6=0.0361$ and the 95% interval is $0.25\\pm0.071$, roughly $[0.18,\\ 0.32]$. The interval includes the old prevalence 0.20, so with 400 students the evidence for a prevalence change is weak; dividing by $\\text{TPR}-\\text{FPR}$ amplifies noise by a factor of $1/0.6$.</p>",
          "rubric": [
            { "pts": 1.5, "item": "$\\pi_t=0.25$ from the inversion" },
            { "pts": 1, "item": "Weights 1.25 and 0.9375" },
            { "pts": 1, "item": "Corrected posteriors 0.571 and 0.25" },
            { "pts": 1.5, "item": "Interval $0.25\\pm0.071$ with the amplification by $1/(\\text{TPR}-\\text{FPR})$ and the remark that 0.20 is inside it" }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Explain why the naive estimate \"the prevalence is the flagged share, 0.25\" happens to agree here, and show with one different set of numbers that it is biased in general. Then explain why the interval in (a) understates the real uncertainty.",
          "hints": [
            "Compute the flagged share that the source cohort itself would produce: $0.7\\cdot0.2+0.1\\cdot0.8$."
          ],
          "solution": "<p>The flagged share equals the prevalence only if $q=\\pi$, i.e. $\\pi(\\text{TPR}-\\text{FPR})+\\text{FPR}=\\pi$, which gives $\\pi=\\text{FPR}/(1-\\text{TPR}+\\text{FPR})=0.1/0.4=0.25$. Our estimate happens to be exactly that fixed point, so the two coincide by accident. In general they differ: in the source cohort itself the flagged share is $0.7\\cdot0.2+0.1\\cdot0.8=0.22$ while the prevalence is 0.20; and if the new flagged share were $q=0.40$, BBSE gives $\\pi_t=0.30/0.6=0.50$, not 0.40. The naive estimate is pulled toward the fixed point 0.25 because false positives and missed positives do not cancel.</p><p>The interval ignores (i) estimation error in TPR and FPR from a finite validation set, which enters through the denominator, and (ii) model misspecification: if $P(x\\mid y)$ changed, the point estimate is biased and no sampling interval covers that.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Shows the coincidence is the fixed point $\\pi=\\text{FPR}/(1-\\text{TPR}+\\text{FPR})=0.25$" },
            { "pts": 1, "item": "A correct counterexample (for example source 0.22 vs 0.20, or $q=0.40\\Rightarrow\\pi_t=0.50$)" },
            { "pts": 1.5, "item": "Names both missing sources: estimation error in the confusion matrix and violation of the label-shift assumption" }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "The new cohort follows a revised syllabus, and it attracted many career-changers. Explain which assumption of the method is likely violated, the direction of the error it could cause in a plausible scenario, and what you would do instead before exam labels arrive.",
          "hints": [
            "Label shift needs $P(x\\mid y)$ to be the same. Do at-risk career-changers look like at-risk students from earlier cohorts?"
          ],
          "solution": "<p>Violated: $P(x\\mid y)$ invariance. At-risk career-changers may be at risk through weak background rather than low engagement, so the model's TPR on them is lower (say 0.5 instead of 0.7); and a syllabus change alters what practice accuracy means (concept drift). With a true TPR of 0.5 and FPR 0.1, a true prevalence of 0.25 produces $q=0.5\\cdot0.25+0.1\\cdot0.75=0.20$, and the method, still using 0.7, would estimate $\\pi_t=(0.20-0.1)/0.6=0.167$: it would report that risk fell when it rose. Instead: label a small random sample early (a diagnostic mock exam on the new syllabus works as a label proxy), estimate TPR and FPR on that sample, use stage-matched proxies, widen communicated uncertainty, and treat the BBSE number as a monitoring signal, not a correction.</p>",
          "rubric": [
            { "pts": 1, "item": "Identifies the violated invariance $P(x\\mid y)$ (and/or concept drift)" },
            { "pts": 1, "item": "A numerical or clearly reasoned direction-of-error example" },
            { "pts": 1, "item": "A concrete alternative: early labelled sample or diagnostic mock, re-estimated confusion matrix, communicated uncertainty" }
          ]
        }
      ],
      "takeaway": "Label shift can be estimated without labels by inverting a confusion matrix, but the inversion amplifies noise by $1/(\\text{TPR}-\\text{FPR})$ and is only as good as the assumption that class-conditional inputs did not change."
    },
    {
      "id": "asd-deploy-monitor-x2",
      "title": "Drift statistics on many features: PSI, KS power and false alarms",
      "points": 12,
      "difficulty": 2,
      "source": { "label": "DMLS ch.8, §Detecting Data Distribution Shifts (motivated by); Rabanser et al. (2019), Failing Loudly", "url": "https://arxiv.org/abs/1810.11953", "relation": "motivated by" },
      "stem": "<p>The monitor compares a reference window and a current window of student-week rows for each of $K=200$ features. Both windows have $n=m=50{,}000$ rows.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Feature \"weekly practice minutes\" is binned into reference quartiles. The current window's shares in the four bins are $(0.15,\\ 0.25,\\ 0.30,\\ 0.30)$. Compute PSI, show that it equals $\\mathrm{KL}(a\\|e)+\\mathrm{KL}(e\\|a)$ for these numbers, and say what the common 0.1 / 0.25 rule would conclude and why that conclusion is not a statistical test.",
          "hints": [
            "Each term is $(a_b-e_b)\\ln(a_b/e_b)$ with $e_b=0.25$."
          ],
          "solution": "<p>Terms: $(-0.10)\\ln0.6=0.0511$, $0$, $(0.05)\\ln1.2=0.0091$, $0.0091$. PSI $=0.0693$.</p><p>Identity: $\\mathrm{KL}(a\\|e)+\\mathrm{KL}(e\\|a)=\\sum a_b\\ln\\frac{a_b}{e_b}+\\sum e_b\\ln\\frac{e_b}{a_b}=\\sum(a_b-e_b)\\ln\\frac{a_b}{e_b}$, which holds term by term, so it is the same 0.0693.</p><p>The rule says \"below 0.1, no significant change\". But PSI has no reference distribution in that rule: with 50,000 rows a shift of 10 points of mass out of the bottom quartile is enormous statistically (a chi-square test would reject overwhelmingly), while with 50 rows a PSI of 0.07 is pure noise. The thresholds ignore sample size, depend on the binning, and say nothing about whether the model cares about this feature.</p>",
          "rubric": [
            { "pts": 1.5, "item": "PSI = 0.069 with the terms" },
            { "pts": 1, "item": "Shows the symmetric-KL identity" },
            { "pts": 1.5, "item": "Explains that the threshold rule ignores sample size, binning and harm" }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "For a two-sample KS test at $\\alpha=0.05$ the critical value is about $1.358\\sqrt{(n+m)/(nm)}$. Compute it. For a standardised feature whose mean shifts by $\\delta$ standard deviations (normal, same variance), the population KS distance is $\\Phi(\\delta/2)-\\Phi(-\\delta/2)$. Evaluate it for $\\delta=0.02$ and $\\delta=0.05$ and interpret: which shifts will this monitor flag, and is that useful?",
          "hints": [
            "For small $\\delta$, $\\Phi(\\delta/2)-\\Phi(-\\delta/2)\\approx\\delta\\,\\varphi(0)=0.399\\,\\delta$."
          ],
          "solution": "<p>Critical value: $1.358\\sqrt{2/50{,}000}=1.358\\times0.00632=0.0086$.</p><p>Population distances: $\\delta=0.02$: $0.0080$; $\\delta=0.05$: $0.0199$.</p><p>A 0.02-sd shift sits right at the detection edge: in simulation it is rejected about 78% of the time at 5% (the sample KS statistic adds noise on top of the population distance). A 0.05-sd shift is more than twice the critical value and is detected essentially always, even at a Bonferroni level of $0.05/200$. Shifts of a few hundredths of a standard deviation almost never change a risk model's output in a meaningful way, so at this sample size the test detects changes of no practical consequence. Significance must be paired with an effect-size threshold and, better, with output or outcome metrics.</p>",
          "rubric": [
            { "pts": 1, "item": "Critical value 0.0086" },
            { "pts": 1.5, "item": "Distances 0.0080 and 0.0199 and the comparison with the critical value" },
            { "pts": 1.5, "item": "Interpretation: large-sample tests flag practically irrelevant shifts; need effect sizes or harm metrics" }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "With 200 independent features tested daily at 5% and no real change, compute the expected number of alarms per day and the probability of at least one. With a Bonferroni level, what per-test threshold do you use and how many days with at least one false alarm do you expect per 30 days? Then criticise the independence assumption and name a better design than 200 univariate tests.",
          "hints": [
            "$1-(1-\\alpha)^K$."
          ],
          "solution": "<p>Expected alarms $=200\\times0.05=10$ per day. $P(\\ge1)=1-0.95^{200}\\approx0.99996$, so the alarm is on every day.</p><p>Bonferroni: per-test level $0.05/200=0.00025$; the family-wise false-alarm probability is at most 5% per day, so at most about $0.05\\times30=1.5$ false-alarm days per month.</p><p>Features are correlated (minutes, items attempted, sessions), so the tests are not independent: the expected count stays 10 but alarms cluster, and Bonferroni is conservative. A better design reduces dimension first: test the model's predicted-risk distribution or a low-dimensional embedding, use one multivariate test (MMD or a domain classifier's AUC with a permutation threshold), and keep univariate tests as diagnostics shown after an alarm, not as alarms.</p>",
          "rubric": [
            { "pts": 1, "item": "10 per day and probability about 1" },
            { "pts": 1.5, "item": "Bonferroni threshold 0.00025 and about 1.5 false-alarm days per month" },
            { "pts": 1.5, "item": "Correlation critique and a dimension-reduction or multivariate design" }
          ]
        }
      ],
      "takeaway": "With large windows and many features, drift tests find something every day; decide what size of change matters, control the number of tests, and prefer tests on what the model outputs."
    },
    {
      "id": "asd-deploy-monitor-x3",
      "title": "A/B testing a tutoring intervention: sample size, peeking and ethics",
      "points": 13,
      "difficulty": 2,
      "source": { "label": "DMLS ch.9, §A/B Testing (motivated by); Kohavi et al. (KDD 2012); Johari, Pekelis & Walsh (2015)", "url": "https://arxiv.org/abs/1512.04922", "relation": "motivated by" },
      "stem": "<p>The platform wants to test whether a weekly tutor check-in raises the exam pass rate of students the early-warning model flags. Current pass rate among flagged students (assumption): $p_1=0.60$. The smallest lift worth the tutor cost (assumption): 3 percentage points.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the number of flagged students per arm for a two-sided test at $\\alpha=0.05$ with 80% power. If the platform flags 1,500 students per exam sitting (assumption), how many sittings does the test need? What does that imply about using pass rate as the primary metric?",
          "hints": [
            "$z_{0.975}=1.960$, $z_{0.8}=0.842$."
          ],
          "solution": "<p>$n=(1.960+0.842)^2\\,[0.6\\cdot0.4+0.63\\cdot0.37]/0.03^2=7.849\\times0.4731/0.0009\\approx4{,}126$ per arm, so about 8,252 students in total.</p><p>At 1,500 flagged students per sitting that is about 5.5 sittings, i.e. roughly three years with two sittings per year. Pass rate as the only metric makes the test too slow to guide decisions; the syllabus and cohort will change during it. Options: a surrogate with faster feedback (mock-exam score, retention at 8 weeks), validated against pass rate on past cohorts; a larger minimum effect if the intervention cost allows; variance reduction with pre-treatment covariates (prior mock scores).</p>",
          "rubric": [
            { "pts": 2, "item": "Per-arm sample size about 4,126 with the formula" },
            { "pts": 1, "item": "About 5.5 sittings (roughly three years)" },
            { "pts": 1, "item": "Conclusion: need a validated surrogate, variance reduction or a larger MDE" }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "The team switches to a surrogate and wants to look at the result weekly for 10 weeks, stopping as soon as $|z|&gt;1.96$. Explain why this inflates the false-positive rate, state the approximate rate (simulation gives it), and give two valid alternatives.",
          "hints": [
            "Under the null the sequence of z-statistics at the looks is a scaled random walk; count the chances to cross."
          ],
          "solution": "<p>Under no effect, the cumulative z-statistic after each batch is a normalised random walk. Each look is a new chance to cross 1.96; the probability of crossing at least once in 10 looks is about 19% (simulation of 10 equally spaced looks: 0.19; for 5 looks about 0.14, for 2 about 0.08). So a nominal 5% test has almost four times the stated false-positive rate.</p><p>Valid alternatives: (1) group-sequential design with pre-specified boundaries (O'Brien–Fleming-type, very strict early and close to 1.96 at the end); (2) always-valid p-values or confidence sequences (Johari et al.) that hold at any stopping time; (3) simply fix the horizon and do not act on interim looks except for pre-defined harm stopping.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Mechanism: repeated chances for a random walk to cross" },
            { "pts": 1, "item": "Rate about 19% for 10 looks" },
            { "pts": 1.5, "item": "Two valid alternatives correctly described" }
          ]
        },
        {
          "label": "c",
          "points": 5,
          "prompt": "Critique the ethics and validity of the design. Cover: withholding a likely-helpful intervention from at-risk students, consent and communication, the choice of control condition, the surrogate, interference between students, and what you would pre-register. Propose a design you would defend to an ethics reviewer.",
          "hints": [
            "Equipoise: is the benefit genuinely uncertain? Is the control \"nothing\" or the current standard of care?",
            "Students in the same study group talk to each other; tutors may treat control students differently once they know."
          ],
          "solution": "<p>Ethics: randomising at-risk students to no help is hard to defend if the intervention is believed to work and is cheap. Defensible framings: compare against the current standard of care (not nothing); randomise only where benefit is genuinely uncertain (for example borderline risk scores) or where capacity is limited anyway, so a lottery is the fair allocation; use a stepped-wedge rollout so every group eventually receives it. Consent: terms that explain experimentation on learning features, an opt-out, no deception, data minimisation.</p><p>Validity: surrogate must be validated against passing on historical data and re-validated when outcomes arrive; interference (shared study groups, tutors spilling over) biases the effect toward zero, so randomise by cluster (tutor group or class) if spillover is likely; tutors aware of assignment may compensate control students.</p><p>Pre-register: population (flag threshold), randomisation unit, primary metric and surrogate, MDE and sample size, analysis (including covariate adjustment), stopping rules for benefit and harm, subgroup analyses limited to a few named ones.</p><p>A defensible design: cluster-randomised by tutor group among borderline-flagged students, control = current standard support, stepped rollout over two terms, surrogate = mock-exam score at week 8 with pass rate as confirmatory outcome, group-sequential analysis with a harm boundary, reviewed by someone outside the product team.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Ethics: equipoise, active control or capacity lottery, stepped rollout, consent" },
            { "pts": 1, "item": "Surrogate validity and the need to confirm on real outcomes" },
            { "pts": 1, "item": "Interference and blinding issues, with cluster randomisation" },
            { "pts": 1.5, "item": "Pre-registration items and a coherent final design" }
          ]
        }
      ],
      "takeaway": "Size the test before starting it, fix how you will look at it, and for experiments on people choose a control and allocation you could justify to the people in the control group."
    },
    {
      "id": "asd-deploy-monitor-x4",
      "title": "Regret of A/B testing versus bandits, and sizing a canary",
      "points": 13,
      "difficulty": 3,
      "source": { "label": "DMLS ch.9, §Bandits and §Canary Release (motivated by); Russo et al. (2017), A Tutorial on Thompson Sampling", "url": "https://arxiv.org/abs/1707.02038", "relation": "motivated by" },
      "stem": "<p>The QBank team compares the current explanation format A (success rate $\\mu_A=0.50$, success = the student answers the next item on the same topic correctly) with a new format B ($\\mu_B=0.52$, unknown to the team). There will be $T=100{,}000$ eligible sessions this term.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Explore-then-commit: run a 50/50 A/B test sized for 80% power at two-sided 5% to detect a 2-point difference, then ship B if significant, otherwise keep A. Compute the per-arm sample size, the regret paid during the test, and the expected total regret over the term, assuming that with probability 0.2 the test fails to detect the improvement.",
          "hints": [
            "Regret during the test: the A arm loses $\\Delta=0.02$ per session.",
            "After a failed test you keep A for the remaining $T-2n$ sessions."
          ],
          "solution": "<p>$n=(1.960+0.842)^2[0.5\\cdot0.5+0.52\\cdot0.48]/0.02^2=7.849\\times0.4996/0.0004\\approx9{,}803$ per arm.</p><p>Test regret: $n\\Delta=9{,}803\\times0.02\\approx196$ lost successes.</p><p>After the test: with probability 0.2 you keep A for $T-2n=80{,}394$ sessions, losing $0.02$ each: $0.2\\times80{,}394\\times0.02\\approx322$.</p><p>Expected total regret $\\approx196+322=518$ successes. Most of it comes from the chance of committing to the wrong arm, and that part grows linearly with $T$.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Per-arm sample size about 9,803" },
            { "pts": 1, "item": "Test regret about 196" },
            { "pts": 1.5, "item": "Post-test expected regret about 322 and total about 518" },
            { "pts": 1, "item": "Notes the linear-in-T component from wrong commitment" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "The Lai–Robbins lower bound says any consistent policy has regret at least about $\\Delta\\ln T/\\mathrm{KL}(\\mu_A\\|\\mu_B)$ for large $T$. Compute it here and compare with (a). Explain why a bandit is attractive for the QBank and why the comparison is not a clean win at this horizon.",
          "hints": [
            "$\\mathrm{KL}(0.5\\|0.52)=0.5\\ln\\frac{0.5}{0.52}+0.5\\ln\\frac{0.5}{0.48}$."
          ],
          "solution": "<p>$\\mathrm{KL}=0.5\\ln(0.9615)+0.5\\ln(1.0417)=0.000801$; $\\ln T=11.51$. Bound $\\approx0.02\\times11.51/0.000801\\approx288$.</p><p>A good bandit (Thompson sampling, KL-UCB) approaches this logarithmic rate, versus about 518 for explore-then-commit, and the gap widens as $T$ grows because the bandit's regret grows like $\\ln T$ while the wrong-commit term grows like $T$. The QBank is a good fit: feedback within seconds, many sessions, low stakes per decision, reversible. But at $T=10^5$ the bound is asymptotic and the constants matter; with a 2-point gap the bandit still spends hundreds of sessions exploring. The bandit also makes the final effect estimate harder (adaptive allocation biases naive estimates), needs propensity logging, and assumes stationarity, which a term with an exam at the end violates.</p>",
          "rubric": [
            { "pts": 1, "item": "KL about 0.0008 and bound about 288" },
            { "pts": 1, "item": "Log versus linear growth explained" },
            { "pts": 1, "item": "Caveats: asymptotic, estimation bias, logging, non-stationarity" }
          ]
        },
        {
          "label": "c",
          "points": 5,
          "prompt": "The recommender service handles 200 requests/s with an error rate (failed or timed-out responses) of 0.1% and an SLO of 99.9% over 30 days. A new model version is released as a 5% canary. Compute the 30-day error budget. Using a Poisson approximation, find the smallest number of canary requests $N$ (in steps of 500) and an alarm threshold $c$ (alarm if errors $\\ge c$) such that the false-rollback probability under 0.1% is at most 1% and the probability of catching a doubled error rate (0.2%) is at least 95%. How long does that take, and what does it say about canary size?",
          "hints": [
            "Under the baseline, errors in $N$ requests are about Poisson($0.001N$); under the bad version, Poisson($0.002N$).",
            "Search $N$ upward; for each, take $c$ as the smallest count with tail probability at most 1% under the baseline."
          ],
          "solution": "<p>Error budget: $0.001\\times200\\times86{,}400\\times30=518{,}400$ failed requests per 30 days.</p><p>Search (numerical): $N=23{,}500$ requests, threshold $c=36$ errors. Under the baseline the mean is 23.5 and $P(X\\ge36)=0.98\\%$; under the doubled rate the mean is 47 and $P(X\\ge36)=95.8\\%$.</p><p>The canary receives $0.05\\times200=10$ requests/s, so $N=23{,}500$ takes about 2,350 s, roughly 39 minutes. If the bad version had been released to everyone for those 39 minutes, it would have produced about 940 failures instead of 470, an excess of 470, which is under 0.1% of the monthly budget; with the canary the excess is about 23.5. Lesson: a 5% canary detects a doubling within an hour at negligible budget cost; smaller degradations need quadratically more traffic, so canaries are for catching large regressions fast, and subtle quality changes belong to A/B tests.</p>",
          "rubric": [
            { "pts": 1, "item": "Error budget 518,400" },
            { "pts": 2, "item": "N about 23,500 and c = 36 with both error rates verified" },
            { "pts": 1, "item": "About 39 minutes at 10 requests/s" },
            { "pts": 1, "item": "Interpretation: budget impact and what canaries can and cannot detect" }
          ]
        }
      ],
      "takeaway": "An A/B test followed by a commit pays a fixed exploration cost plus a linear risk of shipping the wrong arm; bandits cut the second term when feedback is fast. Canaries buy safety with time, and their detectable effect shrinks only with the square root of traffic."
    },
    {
      "id": "asd-deploy-monitor-x5",
      "title": "Quantization arithmetic and choosing batch, online or edge",
      "points": 10,
      "difficulty": 2,
      "source": { "label": "DMLS ch.7, §Quantization and §Batch Prediction Versus Online Prediction (motivated by); Jacob et al. (2017)", "url": "https://arxiv.org/abs/1712.05877", "relation": "motivated by" },
      "stem": "<p>A 100M-parameter item-ranking model is to be quantized with symmetric per-tensor int8: $s=\\max|w|/127$, $q=\\operatorname{round}(w/s)$, dequantized weight $sq$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "(i) Memory in fp32 and in int8. (ii) A tensor has $\\max|w|=0.508$: compute $s$, the quantized value and reconstruction error for $w=0.3$ and $w=-0.1234$, and the typical (rms) rounding error. (iii) One outlier raises $\\max|w|$ to 4.064: recompute $s$, the reconstruction of $w=0.3$, and the rms error.",
          "hints": [
            "Uniform rounding error on $[-s/2,s/2]$ has standard deviation $s/\\sqrt{12}$."
          ],
          "solution": "<p>(i) fp32: $100\\text{M}\\times4$ bytes $=400$ MB; int8: 100 MB (plus a few scales).</p><p>(ii) $s=0.508/127=0.004$. $w=0.3$: $0.3/0.004=75$, reconstruction $0.300$, error 0. $w=-0.1234$: $-30.85\\to-31$, reconstruction $-0.124$, error $0.0006$. Max error $s/2=0.002$, rms $0.004/\\sqrt{12}=0.00115$.</p><p>(iii) $s=4.064/127=0.032$. $0.3/0.032=9.375\\to9$, reconstruction $0.288$, error 0.012. rms error $0.032/\\sqrt{12}=0.0092$, eight times larger for every weight in the tensor, because one outlier stretched the grid. Fixes: per-channel scales, clipping the range (accepting error on the outlier), or keeping outliers in higher precision.</p>",
          "rubric": [
            { "pts": 1, "item": "400 MB and 100 MB" },
            { "pts": 1.5, "item": "s = 0.004, values 75 and -31, errors 0 and 0.0006, rms 0.00115" },
            { "pts": 1.5, "item": "Outlier case: s = 0.032, 0.288, rms 0.0092, and a fix" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "For each of these, choose batch, online or edge (or a mix) and justify in one or two sentences: (i) the early-warning risk score; (ii) the QBank next-item recommender; (iii) answer checking during a timed mock exam taken on poor connections.",
          "hints": [
            "Ask: how fast does the input change relative to how fast the decision is used, and what happens if the network fails?"
          ],
          "solution": "<p>(i) Batch, weekly or nightly: inputs change slowly, decisions (tutor outreach) are weekly, labels are months away; serving is a lookup. (ii) Online with batch-precomputed parts: the next item must react to the answer just given, within about 100 ms; item embeddings and long-run ability can be refreshed in batch, the final scoring runs online. (iii) Edge (in-browser): the exam must not stall when the connection drops, and keeping answers local until submission simplifies privacy; the model must be small (quantized), and results are synced to the server afterwards.</p>",
          "rubric": [
            { "pts": 1, "item": "(i) batch with reason" },
            { "pts": 1, "item": "(ii) online with batch features, with reason" },
            { "pts": 1, "item": "(iii) edge with reason and the size constraint" }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "The quantized ranker's offline accuracy (top-1 next-item agreement with the fp32 model) is 98.7%. The engineer proposes to ship it on that basis. Critique, and state what you would measure instead.",
          "hints": [
            "Where do the 1.3% disagreements fall? Which metric does the product care about?"
          ],
          "solution": "<p>Agreement with the fp32 model is not the product metric and hides where disagreements fall: they may concentrate on rare topics, near-tied items or particular student segments (low-activity students with small feature values most affected by rounding). Measure: ranking metrics against real logged outcomes (NDCG or hit rate), by segment and topic; the change in score order near the top (rank correlation of top-k), since ranking is what matters; latency and memory gains actually achieved on the target hardware; and then a canary or interleaving test online. Ship if the task metric loss is below a pre-set tolerance justified by the serving savings.</p>",
          "rubric": [
            { "pts": 1, "item": "Agreement is not the task metric; disagreements may concentrate" },
            { "pts": 1, "item": "Segmented ranking metrics on real outcomes" },
            { "pts": 1, "item": "Measured gains plus an online test and a pre-set tolerance" }
          ]
        }
      ],
      "takeaway": "Int8 quantization cuts memory 4x with error set by the scale; outliers set the scale. Choose batch, online or edge per component from input dynamics, decision cadence and failure modes."
    },
    {
      "id": "asd-deploy-monitor-x6",
      "title": "Design exercise: deploying and monitoring the early-warning model",
      "points": 15,
      "difficulty": 2,
      "source": { "label": "DMLS ch.7, §Batch Prediction Versus Online Prediction; ch.8, §Monitoring and Observability; ch.9, §How Often to Update Your Models (motivated by)", "url": "", "relation": "motivated by" },
      "stem": "<p>The exam-prep platform (illustrative assumptions: 20,000 active students per cohort, two exam sittings per year, 15% of students flagged each week) is putting its early-warning model into production. Tutors use a weekly list of flagged students. Pass/fail labels arrive after the exam; dropout is observed when a student is inactive for 30 days.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "(i) If nothing changes, how much should the weekly flagged share vary from sampling alone? Give a 3-sigma band for a 15% flag rate over 20,000 students. (ii) The batch scoring job and pipeline cost an assumed USD 300 per month in infrastructure. Compute the cost per student per month. (iii) What does (i) imply for an alert on the flagged share, and why might the real week-to-week variation be larger than your band?",
          "hints": [
            "Binomial standard error $\\sqrt{p(1-p)/n}$."
          ],
          "solution": "<p>(i) $\\sqrt{0.15\\cdot0.85/20{,}000}=0.0025$; 3-sigma band $\\pm0.0076$, so $15\\%\\pm0.76$ points (about $\\pm150$ students). (ii) $300/20{,}000$, i.e. USD 0.015 per student per month. (iii) An alert at a move of about one percentage point is statistically meaningful, but real variation is larger: weeks are not independent draws (the same students are scored each week), course stage shifts the risk distribution, holidays change activity. So the alert should compare with the same week of past cohorts or use a control band estimated from history, not the binomial band.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Standard error 0.0025 and band about ±0.76 points" },
            { "pts": 1, "item": "USD 0.015 per student per month" },
            { "pts": 1.5, "item": "Alert implication and why the binomial band is too narrow" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Classify each event and state the action: (i) an app update logs practice time in seconds instead of minutes for iOS users; (ii) a partnership brings 3,000 students from a different country with lower background preparation; (iii) the certification body reweights topics in the exam.",
          "hints": [
            "One is not a distribution shift in the world at all."
          ],
          "solution": "<p>(i) A feature change caused by the pipeline, not real drift: caught by a range or unit validation rule; fix upstream, backfill, never retrain on it. (ii) Covariate shift and possibly label shift (and $P(x\\mid y)$ may differ): check overlap, reweight or segment, monitor the new segment's flag rate and proxies separately, label an early sample. (iii) Concept drift: the mapping from practice accuracy to passing changes; down-weight affected features, communicate lower confidence, retrain when new-syllabus labels or validated proxies (new mocks) arrive.</p>",
          "rubric": [
            { "pts": 1, "item": "(i) pipeline feature change, fix upstream" },
            { "pts": 1, "item": "(ii) covariate/label shift with a segment-level plan" },
            { "pts": 1, "item": "(iii) concept drift with a label-dependent plan" }
          ]
        },
        {
          "label": "c",
          "points": 8,
          "prompt": "Write a 1–2 page design doc for the deployment and monitoring of the early-warning model, with sections: requirements (functional, SLOs for latency, quality and cost), data, architecture, evaluation (offline and online), cost (per student), risks (privacy, safety, failure modes), monitoring.",
          "hints": [
            "Make every SLO a number. Make every monitor name its label lag, threshold and owner.",
            "Online evaluation of an intervention-triggering model is an experiment on people; see the previous problem."
          ],
          "solution": "<p><strong>Requirements.</strong> Functional: weekly ranked list of at-risk students per tutor with top three contributing factors; an explanation tutors can act on; opt-out respected. SLOs: list available by Monday 06:00 (99% of weeks); quality: AUC at week 6 at least 0.75 and calibration error under 0.05 on the last labelled cohort; recall at the tutors' capacity (top 15%) at least 0.5; cost under USD 0.05 per student per month.</p><p><strong>Data.</strong> Activity logs (sessions, items, accuracy by topic, mock scores), enrolment data limited to what is needed (programme, prior attempts; no sensitive attributes as inputs, but kept separately for fairness audits under access control). Labels: pass/fail after exam, dropout at 30 days inactive. Features defined once and computed in the warehouse; served features logged with the score.</p><p><strong>Architecture.</strong> Weekly batch job: feature computation, scoring with a versioned gradient-boosted model, write to a table read by the tutor dashboard. Model registry with the training data snapshot, feature versions and evaluation report. No online path needed.</p><p><strong>Evaluation.</strong> Offline: temporal split (train on earlier cohorts, test on the latest labelled cohort), metrics at several course weeks, by programme and background segment; calibration. Before replacing a model: shadow for two weeks, compare flagged lists, investigate disagreements. Online: the intervention's effect is measured by a separately designed, ethically reviewed experiment (cluster-randomised, active control); the model itself is judged by recall at capacity on each new labelled cohort.</p><p><strong>Cost.</strong> Assumed USD 300/month infrastructure over 20,000 students = USD 0.015 per student per month; tutor time dominates the real cost, so precision at capacity matters more than compute.</p><p><strong>Risks.</strong> Privacy: PII minimised, pseudonymised IDs in modelling data, retention limits, access logging, clear notice to students. Safety and fairness: false negatives leave struggling students unseen; false positives stigmatise; audit error rates by segment; scores are advisory, tutors decide. Failure modes: pipeline bugs (unit changes), concept drift after syllabus change, feedback loop from interventions corrupting labels (log interventions and model them at retraining), automation bias in tutors.</p><p><strong>Monitoring.</strong> Daily feature validation (schema, ranges, null rates, freshness) pages the data owner. Weekly: flagged share and risk distribution by programme against same-week history, multivariate drift score against a stage-matched reference (ticket). Monthly: calibration on the 30-day inactivity proxy, BBSE prevalence estimate with standard error. Per cohort: full evaluation on outcomes, decision to retrain (stateless, per cohort) with gate: no metric worse than the current model by more than its standard error, no segment recall drop over 5 points.</p>",
          "rubric": [
            { "pts": 1, "item": "Requirements with numeric SLOs for timeliness, quality and cost" },
            { "pts": 1, "item": "Data: features, labels and lags, minimisation, logging of served features" },
            { "pts": 1, "item": "Architecture: batch job, registry, versioning; justified absence of an online path" },
            { "pts": 1.5, "item": "Evaluation: temporal split, segments, shadow, ethically designed online test" },
            { "pts": 1, "item": "Cost per student with assumptions, and the observation that tutor time dominates" },
            { "pts": 1.5, "item": "Risks: privacy, fairness, feedback loop, drift, automation bias" },
            { "pts": 1, "item": "Monitoring: layered by label lag with thresholds, owners and actions" }
          ]
        }
      ],
      "takeaway": "A slow-label model is deployed as a batch job wrapped in layered monitors whose cadence matches when each signal becomes observable; the hard parts are proxies, feedback from interventions and ethics, not serving."
    },
    {
      "id": "asd-deploy-monitor-x7",
      "title": "Design exercise: continual learning and test in production for the QBank recommender",
      "points": 15,
      "difficulty": 3,
      "source": { "label": "DMLS ch.9, §Continual Learning and §Test in Production; ch.8, §ML-Specific Failures (motivated by)", "url": "", "relation": "motivated by" },
      "stem": "<p>Illustrative assumptions: 20,000 active students, 30 sessions per student per month, 40 recommendation requests per session; peak hour carries 20% of a day's traffic. The recommender is a two-tower retrieval model plus a small reranker, about 1 ms of CPU per request end to end. Rewards are observed within seconds (answer correctness, continuation), learning outcomes within weeks (later correctness on the topic, mock scores).</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute monthly requests, average daily requests, peak requests per second, and total CPU-hours per month for inference. If serving infrastructure is an assumed USD 150 per month, what is the cost per student per month? What dominates cost, and what does that imply for model-size decisions?",
          "hints": [
            "$20{,}000\\times30\\times40$."
          ],
          "solution": "<p>Monthly requests $=20{,}000\\times30\\times40=24{,}000{,}000$. Daily average $=800{,}000$. Peak hour $=0.2\\times800{,}000=160{,}000$ requests, i.e. about 44 requests/s. CPU time $=24\\times10^6\\times1\\text{ ms}=24{,}000$ s $\\approx6.7$ CPU-hours per month. Cost $150/20{,}000=$ USD 0.0075 per student per month.</p><p>Compute is negligible; the fixed cost of redundant serving (at least two instances for availability) and the engineering of pipelines and experiments dominate. A model ten times larger would still be cheap to run; the binding constraints are the latency SLO (p99 under about 100 ms) and the complexity of updating and evaluating it continuously.</p>",
          "rubric": [
            { "pts": 1.5, "item": "24M per month, 800k per day, about 44 req/s at peak" },
            { "pts": 1, "item": "About 6.7 CPU-hours and USD 0.0075 per student per month" },
            { "pts": 1.5, "item": "Fixed infrastructure and engineering dominate; latency and update complexity bind, not compute" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "A new reranker is ready. Give the sequence of test-in-production steps from shadow to full rollout, and for each step state the question it answers, its pass criterion and its approximate duration at this traffic.",
          "hints": [
            "Shadow answers \"does it run and how different is it?\"; canary answers \"is it safe?\"; interleaving or A/B answers \"is it better?\"; a holdout answers \"is it still better on learning outcomes?\""
          ],
          "solution": "<p>(1) Shadow, 1–2 days: runs on live requests, logs rankings; pass if p99 latency under budget, error rate unchanged, ranking differences plausible (rank correlation with current model, no empty or degenerate lists). (2) Canary: automatic rollback on error or latency regression. Detecting a doubled error rate needs about 23,500 canary requests (problem x4); average traffic here is only about 9 requests/s, so a 5% canary would take about 14 hours, while a 25% canary takes under 3 hours. Start at 5% for crash and latency checks, then 25% for the error-rate check. (3) Interleaving, a few days: team-draft interleaving of current and new rankers; pass if the new ranker wins a significant share of preference credits on the engagement proxy. (4) A/B test, 2–4 weeks: randomise students (not requests) to reduce interference within a student's learning trajectory; primary metric = later correctness on practised topics (learning proxy), guardrails = engagement, coverage, latency. (5) Ramp to 100% with a long-term 5% holdout on the old ranker for a term, to check effects on mock scores.</p>",
          "rubric": [
            { "pts": 1, "item": "Correct order with the question each step answers" },
            { "pts": 1, "item": "Pass criteria including guardrails and a learning-outcome metric" },
            { "pts": 1, "item": "Plausible durations and randomisation unit justified" }
          ]
        },
        {
          "label": "c",
          "points": 8,
          "prompt": "Write a 1–2 page design doc for continual learning and online testing of the recommender, with sections: requirements (functional, SLOs: latency, quality, cost), data, architecture, evaluation (offline and online), cost (per student), risks (privacy, safety, feedback loops, failure modes), monitoring. Your design must address the degenerate feedback loop explicitly.",
          "hints": [
            "Exploration with logged propensities is what makes both off-policy evaluation and feedback-loop control possible.",
            "Decide stateful versus stateless updates and the gate between them."
          ],
          "solution": "<p><strong>Requirements.</strong> Functional: next-item recommendation after each answer, mixing review of weak topics and new material; respects syllabus and the student's exam date. SLOs: p99 latency under 100 ms, availability 99.9%; quality: learning proxy (later correctness on recommended topics) not below current model, catalogue coverage of at least 60% of items per month, engagement within 2% of current; cost under USD 0.02 per student per month for serving and training compute.</p><p><strong>Data.</strong> Event stream of impressions with position, propensity and model version; answers, time, hints used; item metadata (topic, difficulty estimates, syllabus version). Pseudonymous student IDs; raw events retained 12 months for stateless resets and audits, then aggregated.</p><p><strong>Architecture.</strong> Batch: nightly item and student embedding refresh, difficulty estimation (item response model). Online: retrieval of about 200 candidates, reranker with fresh session features from a streaming feature store, exploration layer (5–10% of slots by Thompson sampling or epsilon-greedy over candidates, propensities logged). Continual learning: daily stateful update of the reranker on the last day's events, weekly stateless retrain on 12 months as a reset; every update goes through a registry and an automatic gate.</p><p><strong>Evaluation.</strong> Offline gate per update: off-policy estimate (self-normalised IPW or doubly robust) of the new policy's reward from exploration logs, with a confidence interval; replay metrics by topic and student segment; no regression above the interval width. Online: shadow, canary, interleaving, A/B with learning-proxy primary metric and a long-term holdout (as in part b). Pre-registered metrics; sequential analysis if monitored continuously.</p><p><strong>Cost.</strong> Serving from part (a): USD 0.0075 per student per month (assumed infrastructure). Training: a daily reranker update and weekly retrain fit on one modest machine, assumed under USD 100/month, so about USD 0.005; total about USD 0.0125 per student per month, within the SLO.</p><p><strong>Risks.</strong> Feedback loop: popularity and easy-item concentration; mitigated by exploration, coverage constraints, reward including learning value not just engagement, and evaluation on exploration data. Engagement-learning conflict: guardrails on learning proxy. Forgetting and drift from stateful updates: weekly stateless reset. Bad updates: automatic gate and one-click rollback to the previous registry version. Privacy: minimal identifiers, no free text in features, retention policy, purpose limitation (data not reused for marketing). Fairness: exposure and learning-proxy parity across student segments.</p><p><strong>Monitoring.</strong> Operational: latency, error rate, feature freshness (page). Model: prediction score distribution, exploration rate and propensity sanity (no zero or extreme propensities), coverage and exposure Gini (ticket on drift beyond historical band). Outcome: daily engagement and correctness, weekly learning proxy, per-term mock scores via the holdout. Each metric has an owner and an action; dashboards slice by model version, topic and segment.</p>",
          "rubric": [
            { "pts": 1, "item": "Requirements with numeric latency, quality (including coverage and learning) and cost SLOs" },
            { "pts": 1, "item": "Data with impression and propensity logging, retention choices" },
            { "pts": 1.5, "item": "Architecture: batch plus online split, exploration layer, stateful daily with stateless reset, registry and gate" },
            { "pts": 1.5, "item": "Evaluation: off-policy gate with intervals, segmented replay, staged online testing with learning-proxy primary metric" },
            { "pts": 1, "item": "Per-student cost estimate consistent with part (a)" },
            { "pts": 1, "item": "Risks with the feedback loop addressed explicitly and concrete mitigations" },
            { "pts": 1, "item": "Monitoring: operational, model and outcome layers with actions" }
          ]
        }
      ],
      "takeaway": "For a fast-feedback recommender the serving cost is trivial; the design effort goes into exploration with logged propensities, update gates and staged online tests that keep the system from optimising itself into a narrow, engaging but unhelpful loop."
    }
  ]
});
