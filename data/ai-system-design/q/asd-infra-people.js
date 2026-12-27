LAB.extend("asd-infra-people", {
  "questions": [
    {
      "id": "asd-infra-people-q1",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p><strong>Motion: for a risk score that triggers an action on a person, the fairness requirement should be equal error rates across groups (equal false positive and false negative rates), not calibration within groups.</strong></p><p>The published debate began with ProPublica's 2016 analysis of a recidivism score (similar calibration across groups, very different false positive rates) and the replies that the score was fair because it was calibrated. Argue both sides, then state and defend a rule for the exam-prep provider's early-warning model. Your answer must address:</p><ol><li>Why both properties cannot hold together when base rates differ (state the result, do not re-derive it).</li><li>What each property protects: the person flagged, the person not flagged, the decision-maker who reads the score.</li><li>How the answer changes between a supportive intervention (an optional tutor check-in) and a restrictive one (a score shared with an employer sponsor, or reduced access to mock exams).</li></ol>",
      "whyItMatters": "Every risk score shipped to people forces this choice, usually implicitly. Making it explicit, with the intervention in view, is the core of a responsible-AI review.",
      "hints": [
        "Calibration is a promise to the reader of the score: a 0.7 means 70% in every group. Error-rate balance is a promise to the scored person: your chance of being wrongly flagged does not depend on your group.",
        "Use the identity $\\text{FPR}=\\frac{p}{1-p}\\frac{1-\\text{PPV}}{\\text{PPV}}\\text{TPR}$: with unequal $p$ something has to give.",
        "Corbett-Davies et al. argue that the costs and benefits of the decision, not a parity constraint, should drive the threshold. Ask who bears the cost of a false positive under each intervention."
      ],
      "keyPoints": [
        "For error-rate balance: a person who will not drop out should not face a higher chance of a wrong flag because of group membership; where flags are costly to the flagged (stigma, restriction), unequal FPR is a concrete, individual harm (ProPublica's framing; equal opportunity and equalised odds in Hardt et al.).",
        "For calibration: a score that means different things in different groups invites the decision-maker to adjust by group informally; equalising error rates with unequal base rates requires group-specific thresholds or degrading accuracy, and can make outcomes worse for the protected group (Corbett-Davies et al.).",
        "The impossibility (Kleinberg et al.; Chouldechova): with unequal base rates and imperfect prediction, calibration within groups and equal FPR and FNR cannot all hold. So the motion is a choice of which to give up, not a technical fix.",
        "Context decides: for a supportive, low-cost, opt-in intervention, calibration within groups, then the share of failing students actually reached, is defensible and FP harm is small; for a restrictive or externally visible flag, error-rate balance (at least on FPR) and limits on who sees the score matter more, or the intervention should be redesigned so that a false positive costs little.",
        "A strong answer proposes a concrete rule: e.g. calibrated score internally; flags never shared outside the tutoring team; report disaggregated FPR and FNR with intervals; if FPR gaps exceed a set tolerance by more than their error bars, change the intervention or the threshold policy and document the choice in the model card."
      ],
      "followUps": [
        "Suppose one group's labels are noisier (dropouts recorded later). Which of the two criteria is more damaged by label noise that differs by group, and why?",
        "Redesign the intervention so that the choice between criteria matters less. What property of the intervention achieves that?"
      ],
      "source": {
        "label": "Chouldechova (2017); Kleinberg et al. (2016); Kästner, Machine Learning in Production, ch. 26 (fairness)",
        "url": "https://arxiv.org/abs/1703.00056",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Yes: error rates are what the scored person experiences; a calibrated score with unequal false positive rates places the cost of mistakes disproportionately on one group.",
          "refs": [
            {
              "label": "Angwin, Larson, Mattu & Kirchner (ProPublica, 2016) — Machine Bias",
              "url": "https://www.propublica.org/article/machine-bias-risk-assessments-in-criminal-sentencing"
            },
            {
              "label": "Hardt, Price & Srebro (2016) — Equality of Opportunity in Supervised Learning",
              "url": "https://arxiv.org/abs/1610.02413"
            },
            {
              "label": "Chouldechova (2017) — Fair prediction with disparate impact",
              "url": "https://arxiv.org/abs/1703.00056"
            }
          ]
        },
        {
          "position": "No: with different base rates, parity constraints force group-specific thresholds or lower accuracy and can harm the groups they aim to protect; a calibrated score with a threshold set by the decision's consequences is the better standard.",
          "refs": [
            {
              "label": "Corbett-Davies, Gaebler, Nilforoshan, Shroff & Goel — The Measure and Mismeasure of Fairness",
              "url": "https://arxiv.org/abs/1808.00023"
            },
            {
              "label": "Kleinberg, Mullainathan & Raghavan (2016) — Inherent Trade-Offs in the Fair Determination of Risk Scores",
              "url": "https://arxiv.org/abs/1609.05807"
            }
          ]
        }
      ]
    },
    {
      "id": "asd-infra-people-q2",
      "type": "derive",
      "difficulty": 2,
      "prompt": "<p>For a binary decision with base rate $p=P(Y=1)$ in a group, derive</p>$$\\text{FPR}=\\frac{p}{1-p}\\cdot\\frac{1-\\text{PPV}}{\\text{PPV}}\\cdot\\text{TPR}.$$<p>Then (i) show that if two groups have $p_a\\neq p_b$, equal PPV and equal TPR imply $\\text{FPR}_a\\neq\\text{FPR}_b$, and say in which group FPR is higher; (ii) explain in two sentences why Kleinberg et al. need a different argument for scores (calibration within groups plus balance for the positive and negative class) and which two degenerate cases escape their theorem.</p>",
      "whyItMatters": "The impossibility is often quoted and rarely understood. Once you can derive it in three lines you can predict, before any audit, which fairness gap a given model will show.",
      "hints": [
        "Write TP, FP in terms of the confusion-matrix rates: $\\text{TP}=\\text{TPR}\\cdot p\\,N$, $\\text{FP}=\\text{FPR}\\cdot(1-p)N$.",
        "PPV $=\\text{TP}/(\\text{TP}+\\text{FP})$; solve for FP/TP.",
        "The factor $p/(1-p)$ is increasing in $p$."
      ],
      "keyPoints": [
        "From $\\text{PPV}=\\text{TP}/(\\text{TP}+\\text{FP})$: $\\text{FP}/\\text{TP}=(1-\\text{PPV})/\\text{PPV}$. Substituting $\\text{FP}=\\text{FPR}(1-p)N$ and $\\text{TP}=\\text{TPR}\\,pN$ gives the identity.",
        "With PPV and TPR equal, FPR is proportional to $p/(1-p)$, so the group with the higher base rate has the higher FPR.",
        "Kleinberg et al. work with continuous scores: calibration within groups, equal average score among positives across groups, and equal average score among negatives; all three hold only with perfect prediction or equal base rates.",
        "The identity is accounting, not statistics: it holds for any classifier, so no amount of data or modelling removes the conflict."
      ],
      "followUps": [
        "Using the identity, how large must the base-rate gap be before a PPV of 0.8 and a TPR of 0.8 produce an FPR gap of at least 0.05?",
        "Does the impossibility still bind if the decision has three levels (no action, nudge, tutor call)? Sketch how you would generalise the criteria."
      ],
      "source": {
        "label": "Chouldechova (2017), the relation between error rates and predictive parity (adapted from)",
        "url": "https://arxiv.org/abs/1703.00056",
        "relation": "adapted from"
      }
    },
    {
      "id": "asd-infra-people-q3",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>In summer 2020 exams in England were cancelled. Ofqual's standardisation model produced each student's grade from the school's historical grade distribution in the subject, the teachers' rank order of students, and prior-attainment adjustments, and used the teachers' centre assessment grades where a subject entry was small. Size was an average (a harmonic mean) of this year's and earlier entries: up to 5 the teachers' grades alone counted, from 5 to 15 a gradual mix, above 15 the statistical model alone. Results were issued on 13 August; on 17 August the regulator switched to the higher of the teacher grade and the calculated grade.</p><p>Critique the design as an ML system reviewer would. Identify (a) the objective the model was optimised for and why it differed from what the public judged, (b) two design choices that produced systematic rather than random errors, (c) the missing evaluation and the missing process component. Then propose what you would have shipped within the same deadline.</p>",
      "whyItMatters": "It is among the best-documented cases of a statistical model making high-stakes individual decisions under public scrutiny, and its failures map onto the parts of an ML design review.",
      "hints": [
        "Ofqual's stated aim was to keep national grade distributions comparable with previous years. Is that a property of the cohort or of the individual?",
        "Which students could get a grade that no one at their school had ever got before? Which kinds of schools have small subject entries?",
        "Think of disaggregated evaluation and an individual appeal path that works before results day."
      ],
      "keyPoints": [
        "The objective was cohort-level: control grade inflation and keep results comparable across years. The public judged individual outcomes, so a model that was acceptable in aggregate was unacceptable case by case. The accuracy reported, \"within one grade\", counted an A turned into a B as a success and so hid the complaint.",
        "Systematic error 1: an individual's grade was bounded by their school's history, a factor outside their control; a strong student in a historically weak school was capped.",
        "Systematic error 2: the small-entry rule gave teacher grades (which ran higher) more weight in small classes, which are more common in some types of school, so the treatment differed by school type, not by student. The published table shows A and above rising from 43.9% to 48.6% at independent schools and from 19.8% to 21.8% at secondary comprehensives; such shares also move from year to year, so this is a question to ask and not a clean estimate.",
        "Missing evaluation: individual-level error analysis and disaggregation by school type, size and socio-economic group before release (Ofqual did run an equalities analysis across demographic and socio-economic groups, but individual-level consequences were not a release criterion); missing process: a fast, accessible appeal path for outliers before decisions took effect.",
        "A credible alternative within the deadline: use teacher grades with moderation and outlier review, or the model as a flagging tool for human moderation rather than the decision-maker; publish the method in advance and test it on prior-year data for individual-level accuracy."
      ],
      "followUps": [
        "Ofqual published a separate analysis of outlier students, for whom the standardisation could not be relied upon. Design an appeal process for them as an ML fallback path: what triggers it, and what is its SLA?",
        "Map each failure you listed to one of the four functions of the NIST framework (govern, map, measure, manage) in the lesson on <a href=\"#/m/asd-infra-people/learn/9\">responsibility, documentation and regulation</a>."
      ],
      "source": {
        "label": "Ofqual (2020), Awarding GCSE, AS & A levels in summer 2020: interim report",
        "url": "https://www.gov.uk/government/publications/awarding-gcse-as-a-levels-in-summer-2020-interim-report",
        "relation": "motivated by"
      }
    },
    {
      "id": "asd-infra-people-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>The provider considers self-hosting an open-weight model for the study assistant instead of paying per token. Illustrative assumptions: demand averages 30% of one 8-GPU server's capacity over the year, with a peak of 4 times the average in the six weeks before exam dates; owned servers cost about USD 1.76 per available GPU-hour all-in (USD 123k per server-year). An on-demand cloud GPU costs USD 4.59 per hour, a list price for an 8-GPU H100 instance read on 27 December 2026. Suppose that rented GPUs can be added and returned one by one.</p><p>Predict, before calculating: (a) whether owning enough servers for the peak is cheaper than cloud on-demand; (b) whether a hybrid (own the baseline, burst to cloud) helps, and how much; (c) which non-price factors would flip your answer; (d) whether any of this beats the hosted model of the lesson on <a href=\"#/m/asd-infra-people/learn/2\">cloud, containers and cost</a>, at USD 0.0112 a question and 60,000 questions in the busiest month. Then check with numbers and explain any miss.</p>",
      "whyItMatters": "LLM serving makes the cloud-versus-own decision real for small teams. The peak-to-average ratio matters as much as the unit price, and the unit price moves.",
      "hints": [
        "Peak capacity = 4 x 0.30 = 1.2 servers' worth, so you would own 2 servers if you size for peak. Their utilisation is then low.",
        "Cost per used hour owned = 1.76 / u. Compute u when sizing for peak.",
        "For the hybrid, compute how many GPUs are busy outside the peak: average demand is 0.30 servers over 52 weeks, of which 6 weeks take 1.2. Which slice is busy for more than the break-even share of the year?"
      ],
      "keyPoints": [
        "Sizing for the 4x peak gives low average utilisation (here about 15% across two servers), so owned cost per used hour is about 1.76/0.15, roughly USD 11.7, far above USD 4.59: owning for peak loses badly (about USD 247k a year for two servers against about USD 96k on demand for the same 21,000 GPU-hours).",
        "Break-even is $u^*=1.76/4.59\\approx0.38$. One owned server plus rented bursts costs about USD 123k + 7k = 131k a year and is used only 28% of the time, so this hybrid loses too. Outside the peak demand is $(0.30\\cdot52-1.2\\cdot6)/46=0.18$ servers, about 1.5 GPUs. If two GPUs could be owned at the same cost per hour (they usually cannot), the bill would fall to about USD 66k: only the slice that is busy most of the year is worth owning.",
        "The threshold moves with the price. At USD 2.50 per hour, a price of earlier years, it was 70% and the all-cloud bill about USD 53k. A decision to own made today is a bet on future rental prices.",
        "Against the hosted model everything loses at this size: 60,000 questions cost USD 672 a month. Two H100 rented around the clock at USD 4.89 cost about USD 7,140 a month, as much as 637,000 questions.",
        "Non-price factors: engineering effort to run inference (batching, upgrades, on-call), latency and data-residency requirements, the speed at which better hosted models appear, reserved-instance discounts that sit between on-demand and owned, and above all where student data may go, which is the usual reason for self-hosting at small scale.",
        "A strong answer states its predictions first and names which assumption (peak ratio, unit prices, utilisation) moved the answer most."
      ],
      "followUps": [
        "What peak-to-average ratio and average utilisation would make owning a baseline clearly worthwhile at these unit prices?",
        "How does request batching in LLM serving change the meaning of 'utilisation' in this calculation?"
      ],
      "source": {
        "label": "Kästner, Machine Learning in Production, ch. 13 (planning for operations)",
        "url": "https://mlip-cmu.github.io/book/13-planning-for-operations.html",
        "relation": "motivated by"
      }
    },
    {
      "id": "asd-infra-people-q5",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>A colleague proposes: \"We never use protected attributes or region in the early-warning model, so it cannot discriminate.\" Construct a concrete counterexample, with a small table or a simple generative story, in which the model uses no group attribute and still (a) flags one group at twice the rate of another, and (b) has a higher false positive rate in one group. Then explain why removing the attribute can also make it impossible to <em>measure</em> the disparity, and what the provider should do about that given privacy constraints.</p>",
      "whyItMatters": "Fairness through unawareness is the most common informal policy in practice, and it fails both as protection and as a measurement strategy.",
      "hints": [
        "Use a proxy: session times at night correlate with working full-time, which correlates with group membership.",
        "False positives rise in a group where the proxy is common among students who do not drop out.",
        "To audit, you need group labels somewhere; think of collecting them separately with consent and purpose limits, or using them only in an audit environment."
      ],
      "keyPoints": [
        "A valid counterexample: a feature like 'share of study sessions after 22:00' is predictive of dropout overall but also much more common in one group; the model flags that group more, and its non-dropouts are flagged more often (higher FPR).",
        "Unawareness removes the attribute from the input, not the information: correlated features (proxies) carry it, and a flexible model reconstructs it.",
        "Without the attribute in any dataset, disaggregated evaluation is impossible, so the disparity is invisible rather than absent.",
        "Remedy: collect sensitive attributes for audit only, with consent, access controls and purpose limitation, store them separately from training data, and report disaggregated metrics with intervals; consider whether the proxy feature is legitimate (does it measure something about learning, or about circumstance?)."
      ],
      "followUps": [
        "Is it acceptable to use the night-session feature if it is truly predictive? What would make it legitimate or not?",
        "How would you estimate group-level metrics if only 30% of students consent to share the attribute, and what bias could that introduce?"
      ],
      "source": {
        "label": "Barocas, Hardt & Narayanan, Fairness and Machine Learning, chapter on classification; Kästner, Machine Learning in Production, ch. 26 (motivated by)",
        "url": "https://fairmlbook.org/",
        "relation": "motivated by"
      }
    },
    {
      "id": "asd-infra-people-q6",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Design the feature layer for student features at the exam-prep provider. Consumers: the nightly early-warning model, an online next-practice-set recommender (p95 latency budget 100 ms for the whole request), and the analytics dashboard. Requirements: point-in-time correct training sets; one definition per feature; student deletion requests honoured in live stores within 3 days and everywhere, backups included, within 40; raw clickstream kept for at most 12 months (assumed policy).</p><p>Specify: the feature definitions you would start with and their freshness needs; offline and online stores; how training sets are built; how deletion and retention are implemented across stores, training snapshots and trained models; and what you would <em>not</em> build yet. Justify each choice against simpler alternatives (no feature store; a single SQL view).</p>",
      "whyItMatters": "The feature layer is where consistency, leakage and privacy obligations meet. Designing it for a small team without over-building is a realistic interview and on-the-job task.",
      "hints": [
        "Split features by freshness: daily aggregates (topic mastery, streaks) versus session-level (questions answered in the last 10 minutes).",
        "Training-set construction is an as-of join on (student, prediction date). Write the join condition, with the time a value describes and the time you learned it.",
        "Deletion: rows in offline and online stores are easy; snapshots need a policy; trained models raise the question of whether retraining is required."
      ],
      "keyPoints": [
        "Feature list tied to consumers, with freshness: daily batch features for early warning; a few session-level features for the recommender computed in the request path or via a small streaming job; dashboards read the offline store.",
        "One history table with event time and created time, to which corrections add rows; latest values for the recommender in a small table or cache; one tested function per feature used by both sides, and a daily job that recomputes yesterday's served values and compares. A feature-store product pays when several teams share features or many requests need fresh values in milliseconds.",
        "Training sets by as-of join with two conditions, event time and created time not after the prediction time, and a label window after it. Event time alone lets later corrections leak in.",
        "Retention and deletion: raw events partitioned by date and dropped after 12 months; aggregates kept with documented purpose; deletion needs a list of every place that holds the student (events, history, latest values, snapshots, logs, dashboards' extracts, backups), snapshots stored as identifiers and queries rather than copies, a replay of the deletion list after any restore, and a monthly test with an artificial student. Backups cannot be edited, so \"gone\" means live deletion plus backup lifetime, for example 3 + 35 = 38 days. A small model holds little about one person and ages out at the next refit (state the legal question as open).",
        "Scope discipline: no streaming platform or vendor feature store until there are more online features or more models; justify with the cost of operating it versus the skew it prevents."
      ],
      "followUps": [
        "If a regulator required that a deleted student's data no longer influence any deployed model, what would that do to your retraining cadence and costs?",
        "Which single monitoring check would detect training-serving skew in your design soonest?"
      ],
      "source": {
        "label": "Kästner, Machine Learning in Production, ch. 24 and 28 (design exercise)",
        "url": "https://mlip-cmu.github.io/book/24-versioning-provenance-and-reproducibility.html",
        "relation": "original"
      }
    },
    {
      "id": "asd-infra-people-q7",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>Sculley et al. (2015) list sources of ML technical debt: entanglement (changing anything changes everything), undeclared consumers, data dependencies that are unstable or underused, glue code and pipeline jungles, configuration debt, and feedback loops. Connect each to (i) the component or practice of this module that pays it down (workflow with explicit steps, release files and a model registry, shared feature definitions, container images, access lists) and (ii) the team choice that tends to create or reduce it (separate teams with handovers, or one owner per decision from data to effect; see <a href=\"#/m/asd-infra-people/learn/4\">Process, technical debt and teams</a>). Identify at least one debt that no tool removes and say what does.</p>",
      "whyItMatters": "Platform and organisation decisions are usually argued separately. The debt taxonomy shows they address the same failures, which is how a Sub-PM or PM should evaluate a platform or reorganisation proposal.",
      "hints": [
        "Undeclared consumers: who reads your model's output without you knowing? Which component makes consumers visible?",
        "Pipeline jungles grow at handover boundaries.",
        "Feedback loops (the model's actions change future training data) are a design problem, not a tooling problem."
      ],
      "keyPoints": [
        "Data dependencies and entanglement: feature store (declared, versioned features with owners) and model store (lineage); undeclared consumers: access-controlled serving endpoints and registries that record consumers.",
        "Glue code and pipeline jungles: workflow management with explicit DAGs and shared libraries; they grow at handover boundaries between separate teams, and end-to-end ownership on a common platform reduces them.",
        "Configuration debt: thresholds and prompts in version control, reviewed like code, and an expiry date on each switch (ten switches give 1,024 configurations).",
        "Feedback loops (e.g. tutors intervene on flagged students, so flagged students drop out less and the model learns that its features do not predict dropout) are not removed by tools; they need experimental design (a lottery-chosen holdout, the treatment recorded as a feature) and an owner who understands the causal structure.",
        "Team structure: end-to-end ownership reduces interface debt but needs the platform; separate teams need explicit contracts (schemas, SLAs) to avoid it."
      ],
      "followUps": [
        "Write the logging schema that makes the early-warning feedback loop measurable.",
        "Which of these debts does an LLM-based component (the study assistant) add or worsen? And where does code that AI wrote and nobody can explain belong in the list?"
      ],
      "source": {
        "label": "Sculley et al. (2015), Hidden Technical Debt in Machine Learning Systems; Kästner, Machine Learning in Production, ch. 21 and 22",
        "url": "https://papers.nips.cc/paper_files/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html",
        "relation": "original"
      }
    },
    {
      "id": "asd-infra-people-9-q",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>A provider adds explanations (the three largest influences on the score) to the screen on which tutors confirm or dismiss at-risk flags. In a four-week pilot, half of the tutors, all volunteers, get the new screen. The report says: agreement with the model rose from 78% to 90%; tutors rate the screen 4.6 out of 5; decisions take 40% less time; and accuracy, measured on past cases with known outcomes, rose from 0.76 to 0.80. The accuracy of the model alone on the same cases is 0.82. Conclusion: \"Explanations improve human oversight. Roll out.\"</p><p>Critique the conclusion. Your answer must address:</p><ol><li>which of the four results are evidence about oversight, and what they would look like if tutors had simply become more obedient;</li><li>what the overrides achieved before and after, using only the numbers in the report as far as they go, for a yes-or-no decision;</li><li>the experiment you would run instead: unit, randomization, cases, outcome, and the result that would make you remove the tutor's confirmation step altogether;</li><li>a reason for keeping a person even if that result occurs.</li></ol>",
      "whyItMatters": "Agreement, speed and satisfaction are the numbers every pilot produces, and all three improve when people stop checking. The rates that show oversight have to be asked for.",
      "hints": [
        "For a binary decision, agreement and accuracy together determine the two reliance rates. Write both in terms of $a$, $s_1$ and $s_0$.",
        "$\\text{agreement}=a s_1+(1-a)s_0$ and $T=a s_1+(1-a)(1-s_0)$. Add and subtract.",
        "Look at the share of overrides that were right before and after, not only at their number. Then ask how many overrides on wrong cases the pilot can have contained, and how large the error bar is."
      ],
      "keyPoints": [
        "Agreement, speed and ratings are not evidence of oversight: each improves if tutors just click through. Team accuracy also rises toward the accuracy of the model when people follow it more. After the change it is still below the model alone (0.80 against 0.82).",
        "If agreement was measured on the same cases, the rates can be recovered: $a s_1=(\\text{agreement}+T-(1-a))/2$. Before: $(0.78+0.76-0.18)/2=0.68$, so $s_1=0.829$ and $s_0=0.10/0.18=0.556$. After: $(0.90+0.80-0.18)/2=0.76$, so $s_1=0.927$ and $s_0=0.14/0.18=0.778$. The share of model errors caught fell from 44% to 22%.",
        "Overrides were right in $0.08/0.22=36\\%$ of cases before and $0.04/0.10=40\\%$ after, both below the 50% needed to beat the model. If the agreement came from live cases and the accuracy from past cases, this calculation is not allowed, and that is itself a finding.",
        "Design: randomize tutors (volunteers differ), or cases within tutor, among no confirmation, confirmation without and with explanations; cases with known outcomes and enough model errors, since $s_0$ is estimated on errors only; standard errors that respect repeated decisions of the same tutor. Remove the step if the interval for $T-a$, weighted by the costs of the two errors, lies below zero.",
        "Reasons to keep a person anyway: information the model does not have and that past cases do not show, responsibility toward the student, a legal requirement, detection of a broken model. Each suggests a different job from confirming flags one by one."
      ],
      "followUps": [
        "Suppose the errors of the model are concentrated in one group of students. Which of the measurements above would hide that?",
        "Design a screen that shows the explanation only after the tutor has committed. What would you expect to happen to speed, satisfaction and the two reliance rates?"
      ],
      "source": {
        "label": "Bansal et al. (2021), Does the Whole Exceed its Parts?; Kästner, MLiP, ch. 25",
        "url": "https://arxiv.org/abs/2006.14779",
        "relation": "motivated by"
      }
    },
    {
      "id": "asd-infra-people-11-q",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>A university group asks the provider for data to study learning habits. The provider plans to put this file on the web, \"fully anonymized\", for 2,000 students of last year: a hash of the student number; year of birth; district (20 values); employer sponsor (yes/no); every quiz submission with a time stamp to the minute and the score; the at-risk score of each week; tutor notes with names removed; passed or failed. The plan argues: \"There are no names, the hash cannot be reversed, and each combination of birth year and district is shared by several students on average.\"</p><p>Critique the plan. Your answer must address:</p><ol><li>each of the three arguments, with a calculation where one is possible;</li><li>who could recognize a student in this file, with which everyday knowledge, and what they would learn;</li><li>which columns the research question needs, and in what precision;</li><li>an alternative to a public file, and how the provider would later honor a deletion request under each option;</li><li>what remains uncertain after your changes, and who should decide.</li></ol>",
      "whyItMatters": "Releases of well-meant data are irreversible. The decision is made once, usually by someone who has checked the columns one by one and not the combinations.",
      "hints": [
        "Take 40 birth years and 20 districts. What is the average number of students per cell, and what is the probability that a student is alone if cells are equally likely?",
        "The time stamps are the widest column of all. Ask what a classmate remembers about one evening before a deadline.",
        "Think of ways to answer the research question without a file leaving the building: a contract and named researchers, aggregates, running their code on your side."
      ],
      "keyPoints": [
        "The averages argument fails by its own numbers: 40 birth years and 20 districts give 800 cells and 2.5 students per cell, and $e^{-2.5}=8\\%$, about 164 unique students even with equal cells; with the sponsor column (1,600 cells) it is 29%, about 573. Real cells are unequal, so older students in small districts are exposed first.",
        "A plain hash of a student number can be recomputed for every possible number; and even a perfect random code leaves all rows of one student linked, which is what makes the behavior identifying.",
        "Minute-level submission times and scores act as a fingerprint: a classmate, sponsor or parent who knows a few of them finds the row and learns grades, the at-risk scores and the tutor notes. Free text cannot be cleaned reliably. The Netflix study is the relevant precedent.",
        "Precision follows from the question: study habits may need the day of the week and a time band relative to the deadline, age in bands, no district, no tutor notes, no weekly scores. Then check the smallest cell and the uniqueness of short sequences, not only of demographics.",
        "Alternatives: a data agreement with named researchers and a secure environment, aggregates above a minimum size, running their analysis at the provider. A public file cannot be recalled, so a deletion request can no longer be honored there. Consent or another legal basis for the new purpose has to be settled with counsel; residual risk is accepted by a named person."
      ],
      "followUps": [
        "The researchers offer to accept synthetic data generated by a model trained on the real file. What would you check before calling it anonymous?",
        "Suppose the file were released with age bands and weekly counts only. Which published statistic about a single class could still expose a student?"
      ],
      "source": {
        "label": "Narayanan & Shmatikov (2006), How To Break Anonymity of the Netflix Prize Dataset; Sweeney (2000)",
        "url": "https://arxiv.org/abs/cs/0610105",
        "relation": "motivated by"
      }
    }
  ],
  "problems": [
    {
      "id": "asd-infra-people-x1",
      "title": "Owned GPUs versus cloud: break-even utilisation",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Kästner, Machine Learning in Production, ch. 13 (motivated by); original numbers",
        "url": "https://mlip-cmu.github.io/book/13-planning-for-operations.html",
        "relation": "motivated by"
      },
      "stem": "<p>All prices are in USD and are illustrative assumptions, not quotes; part (a) compares with a list price at the end. An 8-GPU server costs 250,000, is used for 3 years with no resale value, and needs 40,000 a year for power, space and a share of operations staff. The same GPU type costs 2.50 per GPU-hour on demand in the cloud, or 1.00 per GPU-hour as preemptible (spot) capacity. A year has 8,760 hours.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Compute the owned cost per available GPU-hour, the break-even utilisation $u^*$ against on-demand cloud, and the annual GPU-hours one server must deliver to break even.",
          "hints": [
            "Annual cost = 250,000/3 + 40,000. Available GPU-hours = 8 x 8,760."
          ],
          "solution": "<p>Annual cost $=83{,}333+40{,}000=123{,}333$. Available GPU-hours $=8\\times8{,}760=70{,}080$. Cost per available GPU-hour $=123{,}333/70{,}080\\approx1.76$.</p><p>Owned cost per used hour is $1.76/u$; setting it equal to 2.50 gives $u^*=1.76/2.50\\approx0.704$.</p><p>Break-even annual usage $=0.704\\times70{,}080\\approx49{,}300$ GPU-hours (exactly 123,333/2.50 = 49,333).</p><p>The result hangs on the rental price. On 27 December 2026 one cloud listed 4.59 per GPU-hour for an 8-GPU H100 instance. With this price $u^*=1.76/4.59\\approx0.38$, or about 26,900 GPU-hours a year. Date the calculation and redo it when you decide.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Cost per available GPU-hour about 1.76 with the working"
            },
            {
              "pts": 2,
              "item": "$u^*\\approx0.70$ with the cost-per-used-hour argument"
            },
            {
              "pts": 1,
              "item": "About 49,300 GPU-hours per year"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "The team needs 20,000 GPU-hours a year of training. Compare the annual cost of one owned server, on-demand cloud, and spot capacity assuming preemptions force 20% of work to be redone. What must the training code support to use spot safely?",
          "hints": [
            "Utilisation of the owned server = 20,000/70,080."
          ],
          "solution": "<p>Owned: 123,333 a year regardless; utilisation $=20{,}000/70{,}080\\approx0.285$, so about $6.17$ per used GPU-hour.</p><p>On-demand: $20{,}000\\times2.50=50{,}000$.</p><p>Spot: $20{,}000\\times1.2\\times1.00=24{,}000$.</p><p>Ranking: spot (24k) < on-demand (50k) < owned (123k). Using spot safely needs frequent checkpointing of model and optimizer state, resumable data loading, and a scheduler that retries preempted jobs; deadline-critical jobs may still need on-demand.</p><p>At 4.59 per hour on demand the bill would be 91,800. Owning still loses, because 28.5% is below the lower threshold of 38% too.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "Owned 123,333 and about 6.17 per used hour at u about 0.29"
            },
            {
              "pts": 1,
              "item": "On-demand 50,000 and spot 24,000"
            },
            {
              "pts": 1.5,
              "item": "Checkpointing, resumable input and retries named as requirements"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Critique the comparison: name two costs missing on the owned side, one missing on the cloud side, and one workload at the exam-prep provider for which owning could win.",
          "hints": [
            "Think of people, lead time, egress, and steady load."
          ],
          "solution": "<p>Owned side: engineering time to run the cluster (drivers, failures, upgrades) beyond the assumed operations share; procurement lead time and the cost of researchers waiting at peaks; hardware becoming obsolete before 3 years for frontier work. Cloud side: data egress and storage charges, and the price premium of the scarcest GPU types; reserved-capacity discounts would lower it. Owning could win for a steady, high-volume workload such as self-hosted inference for the study assistant if it keeps servers above the break-even all year (70% at the assumed price, 38% at 4.59), which needs flat demand or batch work to fill the troughs. For a few thousand students a hosted model is far cheaper than either (<a href=\"#/m/asd-infra-people/learn/2\">Cloud, containers and cost</a>).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Two credible owned-side omissions"
            },
            {
              "pts": 1,
              "item": "A credible cloud-side omission"
            },
            {
              "pts": 1,
              "item": "A steady high-utilisation workload identified, with the utilisation condition"
            }
          ]
        }
      ],
      "takeaway": "Owned compute is cheap per available hour and expensive per idle hour; compare at your real utilisation, and remember that young ML workloads are bursty."
    },
    {
      "id": "asd-infra-people-x2",
      "title": "Fairness impossibility for an early-warning flag",
      "points": 15,
      "difficulty": 3,
      "source": {
        "label": "Chouldechova (2017); Kleinberg, Mullainathan & Raghavan (2016); Kästner, Machine Learning in Production, ch. 26 (motivated by)",
        "url": "https://arxiv.org/abs/1609.05807",
        "relation": "motivated by"
      },
      "stem": "<p>An early-warning model flags students at risk of not completing the course. Group A has 1,000 students of whom 20% are truly at risk; group B has 500 students of whom 40% are at risk. (Synthetic numbers.) The classifier has TPR 0.8 and FPR 0.1 in both groups.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "For each group compute true positives, false positives, the number flagged, the flag rate and the PPV. Which fairness criteria hold and which fail?",
          "hints": [
            "Positives: 200 in A, 200 in B."
          ],
          "solution": "<p>A: positives 200, negatives 800. TP $=0.8\\times200=160$, FP $=0.1\\times800=80$, flagged 240, flag rate 24%, PPV $=160/240=0.667$.</p><p>B: positives 200, negatives 300. TP $=160$, FP $=0.1\\times300=30$, flagged 190, flag rate 38%, PPV $=160/190=0.842$.</p><p>Equalised odds (equal TPR and FPR) holds by construction. Demographic parity fails (24% versus 38%). Predictive parity fails (0.667 versus 0.842): a flag in A is a weaker signal.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Counts for A: TP 160, FP 80, flagged 240, PPV 0.667"
            },
            {
              "pts": 2,
              "item": "Counts for B: TP 160, FP 30, flagged 190, PPV 0.842"
            },
            {
              "pts": 1,
              "item": "Correct verdict on equalised odds, demographic parity and predictive parity"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Derive $\\text{FPR}=\\frac{p}{1-p}\\frac{1-\\text{PPV}}{\\text{PPV}}\\text{TPR}$ and verify it on both groups. Conclude what must happen to FPR if PPV and TPR are both equalised.",
          "hints": [
            "$\\text{FP}/\\text{TP}=(1-\\text{PPV})/\\text{PPV}$."
          ],
          "solution": "<p>With $N$ students, $\\text{TP}=\\text{TPR}\\,pN$ and $\\text{FP}=\\text{FPR}(1-p)N$. From $\\text{PPV}=\\text{TP}/(\\text{TP}+\\text{FP})$ we get $\\text{FP}=\\text{TP}(1-\\text{PPV})/\\text{PPV}$. Substituting and dividing by $(1-p)N$:</p>$$\\text{FPR}=\\frac{p}{1-p}\\cdot\\frac{1-\\text{PPV}}{\\text{PPV}}\\cdot\\text{TPR}.$$<p>Check A: $0.25\\times(0.333/0.667)\\times0.8=0.25\\times0.5\\times0.8=0.10$. Check B: $0.667\\times(0.158/0.842)\\times0.8=0.667\\times0.1875\\times0.8=0.10$.</p><p>If PPV and TPR are equal across groups, FPR is proportional to $p/(1-p)$, which is $0.25$ in A and $0.667$ in B, so FPR in B must be $2.67$ times FPR in A. Equal PPV and equal error rates cannot hold together here.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Correct derivation"
            },
            {
              "pts": 1,
              "item": "Numerical check on both groups"
            },
            {
              "pts": 1,
              "item": "Conclusion: FPR ratio fixed at 2.67, so equal FPR impossible"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Keep TPR at 0.8 and choose group thresholds so that PPV is 0.75 in both groups. What FPR does each group need, and how many false positives does each group get? Compare the total with part (a).",
          "hints": [
            "Use the identity with PPV = 0.75: $(1-\\text{PPV})/\\text{PPV}=1/3$."
          ],
          "solution": "<p>A: $\\text{FPR}=0.25\\times\\tfrac13\\times0.8=0.0667$, FP $=0.0667\\times800=53.3$. B: $\\text{FPR}=0.667\\times\\tfrac13\\times0.8=0.178$, FP $=0.178\\times300=53.3$.</p><p>Equal PPV with equal TP (160 each) forces equal FP counts, 53.3 each. Total FP 106.7 versus 110 in part (a), almost the same, but redistributed: a non-at-risk student in B now has a 17.8% chance of a wrong flag against 6.7% in A. (Whether these TPR/FPR pairs are attainable depends on each group's ROC curve; the question assumes they are.)</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "FPR 0.067 in A and 0.178 in B"
            },
            {
              "pts": 1,
              "item": "FP about 53 in each group, total about 107 versus 110"
            },
            {
              "pts": 0.5,
              "item": "Notes the shift of error burden to B, or the ROC-attainability caveat"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Recommend a policy for (i) a supportive, optional tutor check-in and (ii) a flag that is shared with the employer who sponsors the student's fees. Justify in terms of who bears false-positive costs.",
          "hints": [
            "In (i) the FP cost is small and borne by tutor time; in (ii) it is borne by the student and may be large."
          ],
          "solution": "<p>(i) Supportive: false positives cost a few minutes of tutor time and a mildly unnecessary message, while false negatives miss a student who needed help. Use a calibrated score, set the threshold by tutor capacity and the cost ratio, and monitor recall by group; unequal FPR is tolerable if documented. (ii) Shared with a sponsor: a false positive can harm the student's standing with an employer, and in group B the FP rate is far higher under the calibrated policy. The better answer is to not share individual flags outside the tutoring relationship; if sharing is unavoidable, require consent, equalise FPR (at a cost in PPV or recall) and provide a correction path. The intervention design matters more than the metric.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Supportive case: calibrated score, threshold by capacity and costs, recall monitored"
            },
            {
              "pts": 1,
              "item": "Sponsor case: FP harm falls on the student; limit visibility or equalise FPR with consent and appeal"
            },
            {
              "pts": 1,
              "item": "States that redesigning the intervention or its visibility can dominate the metric choice"
            }
          ]
        }
      ],
      "takeaway": "With unequal base rates, equalising one error property moves the burden of errors somewhere else; what a flag does to the person decides where it should fall."
    },
    {
      "id": "asd-infra-people-x3",
      "title": "Build versus buy a feature store: three-year TCO",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "Huyen, Designing Machine Learning Systems, ch. 10, on building versus buying (motivated by)",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>Illustrative assumptions, amounts in USD. Loaded engineer cost 180,000 per FTE-year. <strong>Build:</strong> 2.5 FTE in year 1 plus 30,000 infrastructure; then 1 FTE and 30,000 infrastructure per year. <strong>Buy:</strong> licence 120,000 a year; integration 0.5 FTE in year 1 then 0.25 FTE a year; 20,000 a year of infrastructure. Costs are paid at the start of each year ($t=0,1,2$); discount rate 10%. This is the situation of a larger company. A team with one nightly model needs neither option: <a href=\"#/m/asd-infra-people/learn/3\">tested feature functions and one history table</a> are enough.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Compute the undiscounted 3-year cost and the present value of each option.",
          "hints": [
            "Build cash flows: 480,000; 210,000; 210,000. Buy: 230,000; 185,000; 185,000."
          ],
          "solution": "<p>Build: year 1 $=2.5\\times180{,}000+30{,}000=480{,}000$; years 2 and 3 $=180{,}000+30{,}000=210{,}000$. Undiscounted 900,000. PV $=480{,}000+210{,}000/1.1+210{,}000/1.21=480{,}000+190{,}909+173{,}554=844{,}463$.</p><p>Buy: year 1 $=120{,}000+90{,}000+20{,}000=230{,}000$; years 2 and 3 $=120{,}000+45{,}000+20{,}000=185{,}000$. Undiscounted 600,000. PV $=230{,}000+168{,}182+152{,}893=551{,}074$.</p><p>Buy is cheaper by about 293,000 in PV.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Build cash flows and PV about 844,000"
            },
            {
              "pts": 2,
              "item": "Buy cash flows and PV about 551,000"
            },
            {
              "pts": 1,
              "item": "Undiscounted totals 900,000 and 600,000 and the comparison"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Holding everything else fixed, at what annual licence price does building break even over 3 years? Over 5 years (same pattern continued)?",
          "hints": [
            "PV(buy) = L times the annuity factor plus the PV of non-licence buy costs."
          ],
          "solution": "<p>3 years: annuity factor $1+1/1.1+1/1.21=2.7355$. Non-licence buy PV $=110{,}000+65{,}000/1.1+65{,}000/1.21=222{,}810$. Break-even $L^*=(844{,}463-222{,}810)/2.7355\\approx227{,}000$ a year.</p><p>5 years: build PV $=480{,}000+\\sum_{t=1}^{4}210{,}000/1.1^t=1{,}145{,}672$; non-licence buy PV $=110{,}000+\\sum_{t=1}^{4}65{,}000/1.1^t=316{,}041$; annuity factor $4.1699$. $L^*\\approx(1{,}145{,}672-316{,}041)/4.1699\\approx199{,}000$. A longer horizon spreads the build's year-1 cost, lowering the licence price at which building wins.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "3-year break-even about 227,000"
            },
            {
              "pts": 1,
              "item": "5-year break-even about 199,000"
            },
            {
              "pts": 0.5,
              "item": "Explains why a longer horizon favours building"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Name two factors outside this calculation that could reverse the decision, one in each direction.",
          "hints": [
            "Lock-in; competitive advantage; time to value; opportunity cost of engineers."
          ],
          "solution": "<p>Towards buying: opportunity cost of 2.5 engineers in year 1 who could build product features, and faster time to value. Towards building: the vendor not supporting a hard requirement (data residency for student data, deletion semantics) or switching costs and price increases once locked in; or the feature layer being a real competitive advantage, which for an exam-prep provider it usually is not.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "A credible factor favouring buy"
            },
            {
              "pts": 1,
              "item": "A credible factor favouring build"
            }
          ]
        }
      ],
      "takeaway": "Build-versus-buy is mostly a comparison of people costs over a horizon; buy unless the component is where you compete or no product meets a hard requirement."
    },
    {
      "id": "asd-infra-people-x4",
      "title": "Cron chain versus workflow: critical path and retries",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "Kästner, Machine Learning in Production, ch. 11 (motivated by)",
        "url": "https://mlip-cmu.github.io/book/11-automating-the-pipeline.html",
        "relation": "motivated by"
      },
      "stem": "<p>The nightly pipeline has seven steps (minutes): ingest 20, clean 15, topic features 30, engagement features 25, train 40, evaluate 10, publish 5. Clean depends on ingest; both feature steps depend on clean and can run in parallel; train needs both feature steps; evaluate then publish follow train. Each attempt of each step fails independently with probability 0.05 (transient failures).</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the DAG's minimum wall-clock time and compare with running the steps serially. Compute the probability that a run fails with no retries and with one retry per step.",
          "hints": [
            "Critical path goes through the longer feature step. $P(\\text{fail})=1-(1-q^{r+1})^k$."
          ],
          "solution": "<p>Critical path: $20+15+30+40+10+5=120$ minutes; serial $=145$ minutes.</p><p>No retries: $1-0.95^7=0.302$. One retry: a step fails only if both attempts fail, probability $0.0025$; $1-(1-0.0025)^7=0.0174$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "120 minutes versus 145"
            },
            {
              "pts": 1.5,
              "item": "0.30 without retries"
            },
            {
              "pts": 1.5,
              "item": "0.017 with one retry"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "The team currently uses cron with fixed start times padded by 10 minutes. Explain what happens on a night when ingest takes 60 minutes, and how a DAG with a freshness check behaves instead.",
          "hints": [
            "Cron does not know that clean depends on ingest."
          ],
          "solution": "<p>With cron, clean starts at its fixed time on partial or yesterday's data, features and training run on that, and publish ships scores built on stale input; every step reports success, so nobody is alerted. A DAG starts clean only after ingest succeeds; a freshness check (latest event time within a set lag of the run date) fails the run or publishes yesterday's scores marked stale, and alerts the owner. Loud failure is better than silent wrong output.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "Silent run on stale or partial data under cron"
            },
            {
              "pts": 1.5,
              "item": "DAG dependency plus freshness check: wait, fail loudly or publish marked stale"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Critique the retry calculation: which assumption fails most often in practice, and what property must each step have for retries to be safe?",
          "hints": [
            "What if the upstream file is simply missing? What if a step appends rows?"
          ],
          "solution": "<p>Independence fails: many failures are persistent or correlated (missing upstream file, schema change, expired credentials, cluster outage), and a retry fails the same way, so the true failure rate with retries is much higher than 1.7%; retries help only transient faults (network, preemption). For example, let 1 of the 5 percentage points be persistent. The transient part $t$ solves $0.01+0.99\\,t=0.05$, so $t=0.0404$. With one retry a step fails with $0.01+0.99\\,t^2=0.0116$ and a run with $1-0.9884^7=0.079$. No number of retries gets below $1-0.99^7=0.068$. Retries and backfills are safe only if steps are idempotent: re-running a step for the same logical date must overwrite its output partition, not append, or duplicates silently enter features and training data.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "Correlated or persistent failures with their effect (a floor that retries cannot pass); retries only help transient ones"
            },
            {
              "pts": 1.5,
              "item": "Idempotency (overwrite per logical date) as the requirement, with the duplicate-data failure"
            }
          ]
        }
      ],
      "takeaway": "A DAG buys parallelism and loud failure; retries only help if failures are transient and steps are idempotent."
    },
    {
      "id": "asd-infra-people-x5",
      "title": "Design: a minimal ML platform and feature store for the exam-prep provider",
      "points": 15,
      "difficulty": 3,
      "source": {
        "label": "Kästner, Machine Learning in Production, ch. 11, 13 and 24 (design exercise, motivated by)",
        "url": "https://mlip-cmu.github.io/book/24-versioning-provenance-and-reproducibility.html",
        "relation": "motivated by"
      },
      "stem": "<p>A much larger provider than the one in the lessons. Illustrative assumptions (amounts in USD): 200,000 active students; 50 student features; about 300 logged events per student per month at about 200 bytes each. Three ML consumers: the nightly early-warning model, an online next-practice-set recommender (p95 under 100 ms end to end), and dashboards. Team: three ML engineers. Monthly cost assumptions: managed online key-value store 100, warehouse compute for features 1,500, workflow tool hosting 300; the platform takes two engineers' worth of time at 15,000 per engineer-month loaded.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Estimate the online store size (16 bytes per feature value), the raw event volume per month, and the platform cost per student per month. What dominates the cost?",
          "hints": [
            "200,000 x 50 x 16 bytes; 200,000 x 300 x 200 bytes."
          ],
          "solution": "<p>Online store: $200{,}000\\times50\\times16=160$ MB, small enough for the smallest managed instance. Raw events: $200{,}000\\times300\\times200=12$ GB a month, about 144 GB a year before compression, trivial for a warehouse.</p><p>Monthly cost: $100+1{,}500+300+2\\times15{,}000=31{,}900$, i.e. about $0.16$ per student per month. People are 94% of it; infrastructure is about 0.01 per student. Decisions should be judged by engineer time saved or spent, not by storage.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "160 MB online"
            },
            {
              "pts": 1,
              "item": "12 GB raw events per month"
            },
            {
              "pts": 1,
              "item": "About 31,900 a month, 0.16 per student"
            },
            {
              "pts": 1,
              "item": "People dominate; infrastructure cost is negligible"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Explain with one concrete feature how a naive join leaks the future into the early-warning training set, and state the join that prevents it.",
          "hints": [
            "Use 'mock exams taken in the last 14 days' and a prediction date."
          ],
          "solution": "<p>Training rows are (student, prediction date $t$), label = did not complete within 60 days after $t$. If 'mock exams in the last 14 days' is joined from the current feature table, a student who dropped out after $t$ shows 0 recent mocks, so the feature encodes the label: offline AUC rises and production performance falls. The as-of join takes, for each $(i,t)$, the latest value whose event time and created time are both at most $t$. The second condition matters when values are corrected later: with event time alone, a mock score of 2 March that was corrected on 5 March enters a row for 3 March.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "Concrete leakage mechanism tied to the label"
            },
            {
              "pts": 1.5,
              "item": "As-of join condition stated, on event time and on the time the value became known"
            }
          ]
        },
        {
          "label": "c",
          "points": 8,
          "prompt": "Write a 1–2 page design doc for the platform: requirements (functional and SLOs for latency, quality, cost), data, architecture, evaluation (offline and online), cost, risks (including privacy and failure modes), monitoring. Justify build versus buy for each component.",
          "hints": [
            "Keep it minimal: what three engineers can run. Name what you will not build."
          ],
          "solution": "<p><strong>Requirements.</strong> Functional: one definition per feature; point-in-time training sets; nightly batch scores for early warning; online features for the recommender; model registry with promotion and rollback; student deletion within 30 days. SLOs: online feature read p99 under 10 ms (leaves budget within 100 ms); nightly pipeline done by 06:00 local with 99% of nights on time; scores never published from data older than 24 hours without a stale flag; platform cost under 0.25 per student-month (part a gives 0.16).</p><p><strong>Data.</strong> Event stream (sessions, attempts, mocks) into a date-partitioned warehouse table; 50 features in a few feature views by entity (student, student-topic); labels with explicit windows; raw events retained 12 months, aggregates longer under documented purpose.</p><p><strong>Architecture.</strong> Buy or use managed: warehouse, managed key-value store, hosted workflow tool, open-source feature store library (Feast-style) on top of the warehouse and key-value store, open-source model registry. Build: feature definitions, the DAG, validation checks, deletion job. Not built: streaming pipeline (only two session features need freshness; compute them in the request path), custom serving platform.</p><p><strong>Evaluation.</strong> Offline: as-of-joined backtests by month, compare with the production model on the same windows, disaggregated by study pattern and region. Online: for the recommender, an A/B test on practice completion and next-mock score; for early warning, a holdout of flagged students without outreach to measure intervention uplift, if ethically approved. Platform-level: training-serving skew check comparing online feature values with offline recomputation on a daily sample.</p><p><strong>Cost.</strong> About 31,900 a month, 0.16 per student, dominated by two engineers; infrastructure about 0.01 per student.</p><p><strong>Risks.</strong> Leakage through wrong joins (mitigated by as-of joins and tests); training-serving skew (single definition, skew check); privacy: features from personal data with access control by role, pseudonymous keys, deletion across all copies with a monthly test, expiry of training snapshots and backups, no sensitive attributes in features, audit-only storage for fairness checks; vendor lock-in (open formats); single points of failure in the DAG (retries, idempotency, alerts).</p><p><strong>Monitoring.</strong> Pipeline: on-time rate, freshness lag, row counts and null rates per feature. Data: distribution of the predicted risk by segment; PSI only as a ranking for diagnosis, with its no-change level printed, since small segments give large values by chance. Model: score distribution, calibration and disaggregated recall on matured labels of the holdout, since outcomes of flagged students are treated outcomes. Platform: online read latency, error rate, cost per student per month.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "Requirements with numeric SLOs for latency, freshness or quality, and cost"
            },
            {
              "pts": 1,
              "item": "Data: sources, feature views, labels with windows, retention"
            },
            {
              "pts": 1.5,
              "item": "Architecture with build-or-buy per component and what is deliberately not built"
            },
            {
              "pts": 1,
              "item": "Evaluation offline (as-of backtests, disaggregated) and online (A/B or holdout, skew check)"
            },
            {
              "pts": 1,
              "item": "Cost per student consistent with part (a)"
            },
            {
              "pts": 1,
              "item": "Risks including privacy (access, deletion, retention) and failure modes"
            },
            {
              "pts": 1,
              "item": "Monitoring across pipeline, data, model and platform"
            }
          ]
        }
      ],
      "takeaway": "At small scale the platform's cost is engineer time, so a minimal design built on managed and open-source parts, with consistency and point-in-time correctness as the non-negotiables, wins."
    },
    {
      "id": "asd-infra-people-x6",
      "title": "Design: responsible deployment of the early-warning model",
      "points": 14,
      "difficulty": 2,
      "source": {
        "label": "Kästner, Machine Learning in Production, ch. 23, 26 and 29; Mitchell et al. (2019), Model Cards (motivated by)",
        "url": "https://arxiv.org/abs/1810.03993",
        "relation": "motivated by"
      },
      "stem": "<p>Illustrative assumptions (amounts in USD): a cohort of 50,000 students; 25% will not complete. The model flags the top 20% of risk scores; precision at that cutoff is 0.55. Each flag triggers a 15-minute tutor outreach costing 10. One region has 1,000 students in the cohort with the same base rate.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the number flagged, true and false positives, recall, the outreach cost per cohort and per student, and the standard error of recall for the 1,000-student region if its recall is also 0.44.",
          "hints": [
            "Positives in the region = 250."
          ],
          "solution": "<p>Flagged $=0.2\\times50{,}000=10{,}000$. TP $=0.55\\times10{,}000=5{,}500$, FP $=4{,}500$. Positives $=12{,}500$, recall $=5{,}500/12{,}500=0.44$. Cost $=10{,}000\\times10=100{,}000$ per cohort, $2$ per student.</p><p>Region: 250 positives; $\\text{se}=\\sqrt{0.44\\times0.56/250}\\approx0.031$, so a 95% interval of about $\\pm0.06$. Regional recall differences under about 0.06 cannot be distinguished from noise.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "10,000 flagged, TP 5,500, FP 4,500"
            },
            {
              "pts": 1,
              "item": "Recall 0.44"
            },
            {
              "pts": 1,
              "item": "100,000 per cohort, 2 per student"
            },
            {
              "pts": 1,
              "item": "se about 0.031 and its interpretation"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Explain who should and should not see the score and the harms of the 4,500 false positives under two different visibility choices.",
          "hints": [
            "Tutors only, versus the student dashboard, versus the employer sponsor."
          ],
          "solution": "<p>Tutors only, used to prioritise supportive outreach: a false positive costs 10 of tutor time and a possibly unnecessary but harmless message; risk of tutor bias is managed with guidance (\"the score is a prompt to check in, not a judgment\"). Shown to the student: may help some, but a 'high risk' label can discourage and become self-fulfilling; if shown, frame it as actionable (\"your mock pace is behind plan\"), not as a risk label. Shared with an employer sponsor: false positives can damage the student's standing and career; this should not happen without explicit consent and a strong reason, and the safest design is not to share individual scores at all. The model card should name sponsor access as out of scope.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Tutors-only use and its low FP cost"
            },
            {
              "pts": 1,
              "item": "Student-facing risks (discouragement, framing)"
            },
            {
              "pts": 1,
              "item": "Sponsor sharing identified as the high-harm case; consent or out of scope"
            }
          ]
        },
        {
          "label": "c",
          "points": 7,
          "prompt": "Write a 1–2 page design doc for deploying the model responsibly: requirements (functional and SLOs for latency, quality, cost), data, architecture, evaluation (offline and online), cost, risks (privacy, fairness, failure modes), monitoring.",
          "hints": [
            "Include who sees what, the correction path, retention, a kill switch, and how you will measure whether outreach helps (uplift), not only whether the model predicts."
          ],
          "solution": "<p><strong>Requirements.</strong> Functional: weekly scores for active students; a tutor queue sorted by score with reasons (top features in plain language); a student-facing 'plan check' without a risk label; student correction path (\"my situation changed\") with a person who can change the result; notice that a model is used; kill switch with a named owner. SLOs: scores refreshed weekly by Monday 06:00, never older than 8 days; quality: recall at least 0.40 at 20% flag rate overall and within 0.10 of overall for any segment with at least 200 positives; calibration error under 0.05 per decile; cost under 3 per student per cohort (2 from part a plus compute).</p><p><strong>Data.</strong> Engagement and performance features from the feature store, point-in-time; no protected attributes as inputs; sensitive attributes collected with consent only for audit, stored separately; labels = non-completion within the course window; raw clickstream deleted after 12 months, scores retained for one cohort plus audit period.</p><p><strong>Architecture.</strong> Batch scoring DAG with validation gates; model registry with model card attached to each version; scores written to a tutor-only table with role-based access; no export to sponsors; logging of every flag, the action taken and the outcome.</p><p><strong>Evaluation.</strong> Offline: temporal backtests per cohort, AUC, calibration, precision and recall at the operating point, disaggregated by region, study pattern (full-time worker, night sessions) and first-time versus repeat candidates, with intervals. Online: a randomised holdout of a small share of flagged students who get the default experience, to estimate the outreach's uplift on completion; if uplift is near zero, the model is not useful regardless of AUC. Review by a responsible-AI checklist before launch.</p><p><strong>Cost.</strong> Outreach about 100,000 per cohort (2 per student); compute negligible; review and audit time about one engineer-week per quarter.</p><p><strong>Risks.</strong> Unequal FPR across segments with different base rates (monitor and, if flags became restrictive, revisit the policy); feedback loop: outreach changes outcomes, so labels of flagged students are no longer comparable (use the holdout and log interventions); privacy: purpose limitation, access logs, deletion requests honoured across all copies including backups; misuse: score used for decisions beyond outreach (forbidden in the model card, enforced by access control); stale data publishing wrong scores (freshness gate); legal class: the EU AI Act lists the evaluation of learning outcomes as high-risk, the exception does not cover profiling, and the obligations apply from 2 December 2027, so the class is a question for counsel now (<a href=\"#/m/asd-infra-people/learn/9\">Responsibility, documentation and regulation</a>).</p><p><strong>Monitoring.</strong> Score distribution and flag rate by segment weekly; calibration and recall for untreated risk on the holdout each cohort, and separately the failure rate under current support; share of failing students actually reached, by segment; FPR and FNR gaps with intervals; how often tutors dismiss a flag, and how often rightly; tutor feedback on flagged students (\"was this useful?\"); correction requests; uplift estimate from the holdout; data freshness and pipeline health.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Requirements with SLOs for freshness, quality by segment and cost"
            },
            {
              "pts": 1,
              "item": "Data: features, labels, audit-only sensitive attributes, retention"
            },
            {
              "pts": 1,
              "item": "Architecture with access control, model card per version, logging of actions"
            },
            {
              "pts": 1.5,
              "item": "Evaluation offline (disaggregated with intervals) and online (randomised holdout for uplift)"
            },
            {
              "pts": 0.5,
              "item": "Cost per student consistent with part (a)"
            },
            {
              "pts": 1,
              "item": "Risks: fairness, feedback loop, privacy, misuse"
            },
            {
              "pts": 1,
              "item": "Monitoring with segment-level metrics and correction requests"
            }
          ]
        }
      ],
      "takeaway": "A responsible deployment is defined by who sees the score, what a flag triggers and how you measure whether the action helps, as much as by the model's metrics."
    },
    {
      "id": "asd-infra-people-9-x",
      "title": "Dismissing a flag: more accurate and more expensive",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Extends the override condition of the lesson to unequal costs; Kästner, MLiP, ch. 29 (motivated by)",
        "url": "https://mlip-cmu.github.io/book/29-transparency-and-accountability.html",
        "relation": "motivated by"
      },
      "stem": "<p>A tutor may dismiss an at-risk flag, in which case the student is not called. Consider flagged students only. A share $\\pi$ of them would really fail without a call. The tutor dismisses a flag with probability $d_1$ if the student is really at risk and with probability $d_0$ if not. An unnecessary call costs $c$, a student at risk who is not called costs $C$; a call to a student at risk costs nothing extra in this comparison. (Invented numbers.)</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Write the expected cost per flag with and without the right to dismiss. Show that dismissing lowers the cost if and only if $$\\frac{d_0}{d_1}\\gt\\frac{\\pi}{1-\\pi}\\cdot\\frac{C}{c}\\qquad(d_1\\gt0),$$ and state the same condition in terms of $P(\\text{at risk}\\mid\\text{dismissed})$.",
          "hints": [
            "Without dismissals only the unnecessary calls cost something.",
            "Each dismissal of a student who is not at risk saves $c$; each dismissal of a student at risk loses $C$."
          ],
          "solution": "<p>Without dismissals every flagged student is called, and the cost is $K_0=(1-\\pi)c$. With dismissals, unnecessary calls remain with probability $(1-\\pi)(1-d_0)$ and missed students appear with probability $\\pi d_1$:</p>$$K_1=(1-\\pi)(1-d_0)c+\\pi d_1C,\\qquad K_0-K_1=(1-\\pi)d_0c-\\pi d_1C.$$<p>This is positive exactly when $(1-\\pi)d_0c\\gt\\pi d_1C$. Divide by $(1-\\pi)d_1c\\gt0$ to get the stated form.</p><p>By Bayes' rule, with $D=(1-\\pi)d_0+\\pi d_1$ the probability of a dismissal, $r=P(\\text{at risk}\\mid\\text{dismissed})=\\pi d_1/D$ and $1-r=(1-\\pi)d_0/D$. The condition becomes $(1-r)c\\gt rC$, that is $r\\lt c/(c+C)$. With $c=C$ this is $r\\lt\\tfrac12$: dismissals must be right more often than wrong.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Both expected costs"
            },
            {
              "pts": 1,
              "item": "Condition in ratio form"
            },
            {
              "pts": 2,
              "item": "Condition as $P(\\text{at risk}\\mid\\text{dismissed})\\lt c/(c+C)$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Let $\\pi=0.6$, $d_0=0.5$, $d_1=0.1$, $c=1$, $C=5$. Compute, per 100 flags, the share of correct decisions (call exactly those at risk) and the cost, with and without dismissals. What do you conclude about reporting accuracy?",
          "hints": [
            "Of 100 flags, 60 are at risk and 40 are not."
          ],
          "solution": "<p>Without dismissals: 60 of 100 decisions are correct, and the cost is $40\\cdot1=40$. With dismissals: of the 40 not at risk, 20 are dismissed correctly and 20 are called; of the 60 at risk, 6 are dismissed and 54 called. Correct decisions: $20+54=74$. Cost: $20\\cdot1+6\\cdot5=50$.</p><p>Accuracy rises from 60% to 74% while the cost rises from 40 to 50. The condition of (a) agrees: $d_0/d_1=5$ and the bar is $1.5\\cdot5=7.5$; or $6/26=0.23$, above $1/6=0.17$. Accuracy counts both errors as equal, and here they differ by a factor of five, so it recommends the more expensive policy.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Accuracy 60% and 74%"
            },
            {
              "pts": 1,
              "item": "Cost 40 and 50"
            },
            {
              "pts": 1,
              "item": "Explains the contradiction by the unequal costs"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "The rates came from 200 past flags with known outcomes: 120 at risk, of which 12 were dismissed, and 80 not at risk, of which 40 were dismissed. Define for each flag the saving $B$ from the right to dismiss, estimate its mean and standard error, and say whether the data show that dismissals are harmful. Name one further reason for caution.",
          "hints": [
            "$B$ is $+1$, $-5$ or $0$.",
            "The variance is $E[B^2]-E[B]^2$."
          ],
          "solution": "<p>$B=+1$ for a dismissed flag of a student not at risk (40 cases), $B=-5$ for a dismissed flag of a student at risk (12 cases) and $0$ otherwise (148 cases). The mean is $(40-60)/200=-0.10$, in agreement with $(40-50)/100$. The second moment is $(40\\cdot1+12\\cdot25)/200=1.70$, so the variance is $1.70-0.01=1.69$, the standard deviation $1.3$ and the standard error $1.3/\\sqrt{200}=0.092$. The ratio is $-0.10/0.092=-1.09$, and the 95% interval is about $-0.28$ to $+0.08$. The data do not settle the sign. The result hangs on the 12 dismissals of students at risk, each of which counts five times.</p><p>Cautions, any one: the past cases must come from students who were not called, since otherwise \"at risk\" is measured after help; the ratio $C/c=5$ is a judgment, and the estimated break-even lies at $C/c=40/12=3.3$; decisions of the same tutor are not independent, so the standard error is too small.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "Mean $-0.10$ from the per-flag savings"
            },
            {
              "pts": 1.5,
              "item": "Standard error about 0.092 and the conclusion that the sign is not settled"
            },
            {
              "pts": 1,
              "item": "A valid caution"
            }
          ]
        }
      ],
      "takeaway": "A right to overrule needs a precision, and the precision needed depends on the costs. Accuracy can recommend the review step that does harm."
    },
    {
      "id": "asd-infra-people-11-x",
      "title": "Who is alone in the table?",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Golle (2006), Revisiting the Uniqueness of Simple Demographics (motivated by)",
        "url": "https://crypto.stanford.edu/~pgolle/papers/census.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>A course has $N=400$ students. A table to be shared lists gender (2 values), age band (4 bands) and district (10 values), so there are 80 cells. Students fall independently into cell $j$ with probability $p_j$. (Invented numbers.)</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that the expected number of students who are alone in their cell is $U=\\sum_j Np_j(1-p_j)^{N-1}$. Compute $U$ for equal cells.",
          "hints": [
            "Compute the probability that cell $j$ contains exactly one student.",
            "A student is alone exactly if the cell holds one student, so count cells with one student."
          ],
          "solution": "<p>The number of students in cell $j$ is binomial with parameters $N$ and $p_j$, so it equals 1 with probability $Np_j(1-p_j)^{N-1}$. Each cell with exactly one student contributes one student who is alone, and no other cell contributes any. By linearity of expectation $U=\\sum_jNp_j(1-p_j)^{N-1}$; the counts of different cells are dependent, and this does not matter.</p><p>For $p_j=1/80$ all terms are equal: $U=80\\cdot400\\cdot\\tfrac1{80}\\,(79/80)^{399}=400\\cdot0.00661=2.6$. The approximation $400\\,e^{-5}=2.7$ is close.</p>",
          "rubric": [
            {
              "pts": 2.5,
              "item": "Derivation with the binomial probability and linearity"
            },
            {
              "pts": 1.5,
              "item": "$U\\approx2.6$"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "In fact only 2% of the students are in the oldest band, spread evenly over its 20 cells; the other 98% are spread evenly over the other 60 cells. Compute $U$ again, separately for the two parts. What is the chance that a given student of the oldest band is alone?",
          "hints": [
            "$p_j=0.02/20=0.001$ in the oldest band."
          ],
          "solution": "<p>Oldest band: $p_j=0.001$, and a student there is alone with probability $0.999^{399}=0.671$. The expected number of students in the band is 8, so the contribution is $8\\cdot0.671=5.4$. Other bands: $p_j=0.98/60=0.01633$, probability $(1-0.01633)^{399}=0.0014$, contribution $392\\cdot0.0014=0.55$. Together $U=5.9$.</p><p>The average cell still has five students, but $U$ has more than doubled, and nine tenths of the exposure falls on 2% of the students: two out of three of them are alone in their cell.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Oldest band: 0.671 and 5.4"
            },
            {
              "pts": 1,
              "item": "Other bands: about 0.55, total 5.9"
            },
            {
              "pts": 1,
              "item": "Says that the exposure is concentrated on the small group"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Compare two repairs: (i) merge the oldest band with its neighbor, which leaves 60 cells, taken as equal; (ii) in addition replace the 10 districts by 2 regions. Compute $U$ for both. Then explain why even a table with $U\\approx0$ may still reveal the grade of a student if a column \"passed\" is included, and give the check you would add.",
          "hints": [
            "(ii) leaves $2\\cdot3\\cdot2=12$ cells.",
            "What if everybody in a cell has the same result?"
          ],
          "solution": "<p>(i) $U=400\\,(59/60)^{399}=400\\cdot0.00122=0.49$. (ii) 12 cells with 33 students on average: $U=400\\,(11/12)^{399}\\approx3\\cdot10^{-13}$, practically zero. Merging one band already removes most of the exposure, because it removes the rare cells; (ii) buys safety with a loss of geography that the reader may need.</p><p>Uniqueness concerns finding a row. If all students of a cell failed, someone who knows a student's cell knows the result without finding the row. So check also that the sensitive column varies within each cell, for example that no cell with a common result is shown, and that every cell has a minimum number of students in the actual table, not only in expectation.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "Both values of $U$"
            },
            {
              "pts": 1,
              "item": "Compares the repairs: rare cells matter most"
            },
            {
              "pts": 1.5,
              "item": "Same result within a cell, and a check for it and for the actual minimum count"
            }
          ]
        }
      ],
      "takeaway": "The expected number of unique rows is driven by the rare cells. Merge those first, check the real table, and remember that a uniform cell gives the answer away without anyone being unique."
    }
  ]
});
