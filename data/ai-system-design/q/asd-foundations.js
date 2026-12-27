LAB.extend("asd-foundations", {
  "questions": [
    {
      "id": "asd-foundations-q1",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>A data scientist at the exam-preparation provider presents a new early-warning model with this summary:</p><blockquote>\"Gradient-boosted model on 140 features, AUC 0.91 on a random 20% hold-out of last year's students (previous rule: AUC 0.74). Top features: days since last login, number of tutor messages in the final month, mock-exam score, and whether the student opened the deferral page. We propose to replace the inactivity rule and contact every student above 0.5. We expect this to cut the fail-or-withdraw rate substantially.\"</p><ol><li>Find every problem with the evaluation, the features and the claimed business effect. Group them into leakage and timing, metric choice, decision rule, and causal claim.</li><li>For each problem, say what you would ask for or change, and what result would make you accept the proposal.</li><li>Advisors last year contacted students flagged by the old inactivity rule. What does that do to the labels the new model was trained on, and in which direction could it bias the comparison with the rule?</li></ol>",
      "whyItMatters": "Early-warning models are the standard first ML project in education and many of them are judged exactly like this. The gap between an offline AUC and a change in pass rates is the gap between ML metrics and business metrics that DMLS ch.2 starts from.",
      "hints": [
        "For each feature ask: on the date the advisor would receive the list, would this value already be known? \"Final month\" and \"opened the deferral page\" deserve a close look.",
        "Advisors have a fixed weekly capacity. Is \"everyone above 0.5\" compatible with it, and is AUC the metric that matches a top-k decision?",
        "The old rule chose who received help. Students it flagged and who were helped may have passed; their label says \"not at risk\" even though they were. Think of performative prediction."
      ],
      "keyPoints": [
        "Leakage and timing: features computed over the whole course (\"final month\" tutor messages, opening the deferral page close to the exam) are either unavailable at the prediction date or near-proxies of the outcome. Features must be computed at fixed prediction dates (for example weeks 4, 8, 12) using only data stamped before them; the AUC must be reported per prediction date, where it will be much lower early on, which is when intervention is most useful.",
        "Split: a random split of one year's students mixes cohorts and lets cohort-level information leak; use a temporal split (train on earlier sittings, test on the latest) to mimic deployment, and report the rule on the same split and dates.",
        "Metric and decision rule: advisors act on the top k per week. Report precision@k and lift@k, not only AUC; calibration matters if a threshold or a predicted total is used. A fixed 0.5 threshold ignores capacity (it may flag thousands, or a handful) and ignores the cost and value of a contact; the threshold should come from capacity or from the cost-value ratio with calibrated probabilities.",
        "Causal claim: a risk ranking is not an uplift ranking. The highest-risk students (already disengaged) may be the least responsive to outreach; the business effect depends on who changes behavior when contacted. Only a randomized comparison (for example randomizing outreach among students ranked just below capacity, or a holdout) can estimate the effect on pass rates.",
        "Label contamination: last year's labels were produced under the old rule's interventions. Students flagged by the rule and helped may appear as negatives, so the new model learns that 'inactive' is less risky than it is, and its comparison with the rule on those labels is biased in a direction that depends on how effective outreach was. Remedies: model the intervention as a feature, keep a randomized untreated slice, or train only on students who were not contacted and correct for selection.",
        "Acceptance condition: a point-in-time, temporally split evaluation where precision@k at the advisors' capacity beats the rule by a margin with a confidence interval, subgroup error rates reviewed, and a pre-registered randomized pilot measuring pass or withdrawal rates."
      ],
      "followUps": [
        "Design the randomization so that no student who would have been contacted under the current policy loses that contact. What population does the resulting effect estimate apply to?",
        "How would you report a fairness check when the flagging rate differs by group because base rates differ? Which error rate would you equalize, and why?"
      ],
      "source": {
        "label": "DMLS ch.2, §Business and ML Objectives and §Framing ML Problems; ch.1, §Machine Learning in Research Versus in Production (motivated by); Perdomo et al. (2023), Difficult Lessons on Social Prediction from Wisconsin Public Schools",
        "url": "https://arxiv.org/abs/2304.06205",
        "relation": "motivated by"
      }
    },
    {
      "id": "asd-foundations-q2",
      "type": "debate",
      "difficulty": 2,
      "prompt": "<p><strong>Motion: for a production ML system, effort spent on more and better data beats effort spent on better model structure.</strong></p><p>DMLS ch.2 closes with the mind-versus-data argument. Argue both sides using the published positions, then decide for two concrete systems on the exam-preparation platform:</p><ol><li>The LLM study assistant that answers questions with citations to the provider's course material.</li><li>The early-warning model, whose outcome labels arrive once per exam sitting.</li></ol><p>Your answer must separate three things the slogans blur: data that is necessary versus data that is sufficient; data quantity versus data quality; and the cost and timing of acquiring data in each case.</p>",
      "whyItMatters": "Every project plan is an implicit bet on this question: hire labelers and wait for cohorts, or spend engineering time on features, priors and structure. Knowing which way the evidence points in which regime saves months.",
      "hints": [
        "Read the data side as an empirical claim about regimes with abundant data and compute (web text, search logs). Does the early-warning model live in that regime?",
        "Brooks's reply argues that the \"general\" methods quietly contain a lot of human design and cost. Where is the human structure in a foundation-model study assistant?",
        "For the early-warning model, estimate how long it takes to double the number of labeled outcomes, and what changes in the course during that time."
      ],
      "keyPoints": [
        "Data side: across decades, methods that scale with data and computation have overtaken hand-built knowledge (Sutton's bitter lesson); in web-scale tasks simple models with vast data beat clever models with little (Halevy, Norvig and Pereira); loss falls predictably as a power law in data and compute (Kaplan et al.).",
        "Mind side: deep learning is data-hungry, brittle under distribution shift and weak at abstraction and causal reasoning (Marcus); the scaling successes themselves rely on human-designed architectures, data curation and enormous resources, so the total cost of a solution must include human ingenuity and energy (Brooks); Pearl argues data alone cannot answer causal questions.",
        "The distinction DMLS draws: everyone agrees finite data is necessary; the dispute is sufficiency. Also, more data of lower quality (stale, mislabeled) can hurt, so quantity and quality are separate levers.",
        "Study assistant: the data side has already been paid for by the model provider; the provider's marginal lever is structure and a small, high-quality corpus: chunking and indexing course material, metadata linking questions to sections, prompts that force citations, and an evaluation set. Here 'mind' (system design around the model) and a small amount of curated data dominate.",
        "Early-warning model: labels arrive per sitting (perhaps two per year), the syllabus and exam format change, and the outcome is affected by interventions. Data cannot be bought quickly, so structure is cheap relative to data: point-in-time features grounded in how students disengage, priors from previous cohorts, mock-exam scores as near-measurements of the outcome. A learning curve over past cohorts prices the next doubling of the data, not the final floor.",
        "A defensible conclusion is conditional: data wins when it is abundant, cheap, fresh and relevant; structure wins when data is slow, rare-event, shifting or causal questions are asked."
      ],
      "followUps": [
        "Fit a learning curve to three past cohorts. What would you need to see in the fitted exponent and floor to recommend waiting for another sitting rather than investing in features?",
        "Does the arrival of foundation models settle the debate for the study assistant, or relocate it to the retrieval and evaluation layers?"
      ],
      "source": {
        "label": "DMLS ch.2, §Mind Versus Data (adapted)",
        "url": "",
        "relation": "adapted from"
      },
      "sides": [
        {
          "position": "Data and computation win: general methods that scale with data beat hand-built structure, and in practice more (and more relevant) data is the most reliable lever.",
          "refs": [
            {
              "label": "Sutton (2019) — The Bitter Lesson",
              "url": "http://www.incompleteideas.net/IncIdeas/BitterLesson.html"
            },
            {
              "label": "Halevy, Norvig & Pereira (2009) — The Unreasonable Effectiveness of Data",
              "url": "https://research.google/pubs/the-unreasonable-effectiveness-of-data/"
            },
            {
              "label": "Kaplan et al. (2020) — Scaling Laws for Neural Language Models",
              "url": "https://arxiv.org/abs/2001.08361"
            }
          ]
        },
        {
          "position": "Structure still matters: data-driven learning is brittle, data-hungry and blind to causation, and the apparent generality of scaled methods hides substantial human design and cost.",
          "refs": [
            {
              "label": "Brooks (2019) — A Better Lesson",
              "url": "https://rodneybrooks.com/a-better-lesson/"
            },
            {
              "label": "Marcus (2018) — Deep Learning: A Critical Appraisal",
              "url": "https://arxiv.org/abs/1801.00631"
            }
          ]
        }
      ]
    },
    {
      "id": "asd-foundations-q3",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>The provider wants an LLM study assistant that answers student questions with citations to its own course material. The product brief says: \"increase pass rates and reduce tutor workload\".</p><ol><li>Write the chain from business objective to ML objectives: list the business metrics, the product metrics that can be measured within a week, and the ML metrics that can be measured offline. For each link, say how you would establish that it actually holds.</li><li>Identify at least four objectives that the assistant's behavior must balance (for example correctness, faithfulness to the cited source, helpfulness, engagement, cost, safety). Which would you decouple into separate components or checks, which into constraints, and which into a weighted score? Justify with the two arguments DMLS ch.2 gives for decoupling.</li><li>Name one objective whose naive optimization would hurt learning, and the guardrail you would put in place.</li><li>State the four requirements (reliability, scalability, maintainability, adaptability) as measurable targets for this system.</li></ol>",
      "whyItMatters": "Most LLM features are launched against a vague objective and then judged by usage. Writing the objective chain first decides what the evaluation set, the logs and the experiments must contain.",
      "hints": [
        "A pass rate is observed once per sitting and is confounded by who chooses to use the assistant. Which short-term outcomes plausibly predict it, and how would you check that they do?",
        "Faithfulness (the answer is supported by the cited text) can be a hard gate; helpfulness and engagement can be traded. Different objectives also change at different speeds: the course content changes each syllabus year, student phrasing changes slowly.",
        "Engagement is the classic trap: an assistant that gives full solutions instantly is used more and teaches less."
      ],
      "keyPoints": [
        "Business: first-attempt pass rate, withdrawal rate, tutor hours per student, cost per student. Product (fast): questions resolved without escalation, follow-up rate, thumbs-down rate, solving a similar item a week later without help (it lies behind the weakest link of the chain, which ratings do not). ML (offline): answer correctness on a labeled set, citation precision and support (does the cited passage support the claim), refusal accuracy for out-of-scope questions, latency and cost per answer.",
        "Links are established by experiments, not assumed: a randomized rollout (by cohort or by course section) measures the effect on mock-exam performance and tutor tickets; correlation between offline correctness and product metrics is checked across model versions.",
        "Decoupling: faithfulness and safety as hard gates (a separate check or verifier; an unsupported answer is not shown or is downgraded), cost as a constraint (budget per student per month), and helpfulness versus pedagogy (hint first or full solution) as a policy knob. Decoupling lets the provider re-weight without retraining or re-prompting everything and maintain components on different schedules (retrieval index updated with each content release; the policy rarely).",
        "Guardrail example: engagement or satisfaction rises if the assistant hands over full solutions to practice items; guard with a pedagogy policy (hints first for active practice items, full explanations after an attempt) and track learning outcomes on subsequent items, not just satisfaction.",
        "Measurable requirements: availability target with a fallback (search results with links) when the model provider fails; p95 time to first token and total answer time at exam-week peak load; maintainability via versioned prompts, index and evaluation set with an owner per component; adaptability via re-indexing within a day of content changes and an evaluation run before each prompt or model change.",
        "Privacy and data handling appear in the design: student questions are personal data; retention limits, no training on them without consent, and redaction in logs."
      ],
      "followUps": [
        "Which offline metric would you treat as a release blocker, and how large an evaluation set do you need for a 2-point regression to be detectable?",
        "If the model provider silently updates the model, which of your metrics would notice first?"
      ],
      "source": {
        "label": "Original design question built on DMLS ch.2, §Business and ML Objectives, §Requirements for ML Systems, §Objective Functions (decoupling objectives)",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "asd-foundations-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>The study assistant runs on self-hosted model servers. Median traffic is 20 requests per second; in the last two weeks before an exam sitting it reaches 150 requests per second. The current configuration was tuned on median traffic: dynamic batching with maximum batch size 8 and a maximum wait of 50 ms.</p><p>Before any calculation, predict the direction and rough size of each effect, then explain the mechanism:</p><ol><li>What happens to throughput, median latency and p99 latency as traffic rises from 20 to 150 requests per second, with no change in configuration and no extra servers?</li><li>The team raises the maximum batch size to 32. What happens to throughput and latency at peak? At median traffic?</li><li>Prompts with retrieved course material vary from 1,000 to 8,000 tokens. How does this variation interact with batching, and which latency percentile shows it?</li><li>Which of these effects would an offline evaluation of answer quality ever reveal?</li></ol>",
      "whyItMatters": "DMLS ch.1 contrasts research (throughput, training speed) with production (latency, inference). Predicting queueing behavior before load arrives is what keeps an exam-week launch from failing on the one fortnight that matters.",
      "hints": [
        "At low traffic, batches rarely fill, so the 50 ms wait is paid often. At high traffic, batches fill quickly; the question becomes whether capacity exceeds arrivals.",
        "If arrivals exceed the service rate, a queue builds without bound; latency then grows with time, not with load. Little's law links queue length and waiting time.",
        "In a batch, the slowest (longest) request sets the batch's processing time for everyone in it."
      ],
      "keyPoints": [
        "At 20 requests/s, batches of 8 take 400 ms to fill, so most requests hit the 50 ms timeout: latency is roughly wait plus a small-batch processing time, and the GPU is under-used. At 150 requests/s eight requests arrive in about 53 ms, so batches are nearly full (7 or 8) when the 50 ms timeout fires, the wait per request shrinks relative to the work done, and throughput rises; if the capacity at batch 8 is below 150 requests/s the queue grows without bound and p99 explodes, while if it is just above, p99 rises sharply because utilization approaches 1.",
        "Raising the maximum batch to 32 increases capacity (higher throughput per GPU) and can rescue the peak; each request waits for a bigger batch and pays a longer processing time, so median latency per batch rises unless the server would otherwise be saturated, in which case queueing delay falls and latency improves. At median traffic, the larger maximum changes little because the timeout fires first.",
        "Heterogeneous prompt lengths make batch processing time depend on the longest member; short requests batched with long ones wait longer. The tail (p95, p99) shows it; mean and median hide it. Remedies include bucketing by length, continuous (iteration-level) batching and separate queues.",
        "None of this appears in an offline quality evaluation; it requires load tests at realistic arrival rates and prompt-length distributions, with SLOs stated as percentiles.",
        "A strong answer connects throughput, latency and cost: higher utilization lowers cost per request but raises tail latency, so the SLO sets the operating point."
      ],
      "followUps": [
        "Write the condition for stability in terms of the batch processing time function t(b) and arrival rate. How much headroom would you keep, and why?",
        "Would you autoscale on GPU utilization, queue length or p95 latency? Which signal reacts first to an exam-week surge?"
      ],
      "source": {
        "label": "DMLS ch.1, §Machine Learning in Research Versus in Production (computational priorities, latency versus throughput) (motivated by)",
        "url": "",
        "relation": "motivated by"
      }
    },
    {
      "id": "asd-foundations-q5",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>DMLS ch.2 contrasts two ways to handle two objectives, quality $q$ and engagement $e$: train one model on $\\alpha L_q+\\beta L_e$, or train two models and rank by $\\alpha\\hat q+\\beta\\hat e$.</p><ol><li>Suppose a single model has two output heads, $f_q(x)$ and $f_e(x)$, with no shared parameters, and $L_q$, $L_e$ are squared losses. Show that the minimizer of $\\alpha L_q+\\beta L_e$ (for any $\\alpha,\\beta\\gt 0$) is the same as training the two heads separately. What, then, does the weighting actually control?</li><li>Now let the heads share a representation with limited capacity. Explain why the joint minimizer now depends on $\\alpha/\\beta$, and describe the set of solutions traced out as the ratio varies.</li><li>Show that if $\\hat q$ and $\\hat e$ are the conditional means $\\mathbb E[q\\mid x]$ and $\\mathbb E[e\\mid x]$, ranking by $\\alpha\\hat q+\\beta\\hat e$ ranks by the conditional mean of the business utility $U=\\alpha q+\\beta e$. What changes if the utility is a product, $U=q\\cdot e$ (an item only teaches if it is attempted, so $e\\in\\{0,1\\}$)? Can two separate models still rank it correctly, and on which rows must each be trained?</li><li>Conclude: under which conditions is the decoupled approach optimal, and when does it lose to a joint model?</li></ol>",
      "whyItMatters": "Decoupling is presented as an engineering convenience; this derivation shows when it is also statistically optimal, and which assumptions (separable losses, linear utility, enough data per model) carry the argument.",
      "hints": [
        "With no shared parameters, the joint objective is a sum of two functions of disjoint variables.",
        "With shared parameters, think of the Pareto front of $(L_q,L_e)$ over the shared representation; a weighted sum picks the point where the front's slope equals $-\\alpha/\\beta$ (for convex fronts).",
        "Linearity of expectation gives part 3. For $U=qe$, split on the value of $e$: only $e=1$ contributes to $\\mathbb E[qe\\mid x]$. Compare with $\\mathbb E[q\\mid x]\\,\\mathbb E[e\\mid x]+\\operatorname{Cov}(q,e\\mid x)$."
      ],
      "keyPoints": [
        "Disjoint parameters: $\\alpha L_q(\\theta_q)+\\beta L_e(\\theta_e)$ is minimized by minimizing each term separately, for any positive weights, so the solution does not depend on $\\alpha,\\beta$. In this case the weighting only changes the optimizer's step sizes; the trade-off has to be applied at ranking time anyway.",
        "Shared representation with limited capacity: both losses compete for the same parameters, so the minimizer depends on $\\alpha/\\beta$. Varying the ratio traces (the convex part of) the Pareto front of achievable $(L_q,L_e)$; each point needs a separate training run, which is the retraining cost DMLS points out. Sharing can still help when one task has little data (transfer from the other).",
        "Linear utility: $\\mathbb E[\\alpha q+\\beta e\\mid x]=\\alpha\\mathbb E[q\\mid x]+\\beta\\mathbb E[e\\mid x]$, so ranking by the combined conditional means is exactly Bayes-optimal for expected utility; the models must estimate conditional means in fixed units, not merely rank well. They need not be probabilities.",
        "Product utility: $\\mathbb E[qe\\mid x]=P(e=1\\mid x)\\,\\mathbb E[q\\mid x,e=1]$ exactly. So two separate models suffice, if the quality model is trained on attempted items and the scores are multiplied. What fails is the sum $\\alpha\\hat q+\\beta\\hat e$, which is a different policy, and the product with a quality model for all items, $\\mathbb E[q\\mid x]$: it misses $\\operatorname{Cov}(q,e\\mid x)$, for example when students skip what would teach them most.",
        "Conclusion: decoupling is optimal when the utility is linear or another known function of conditional means that can be estimated separately, the scores are in fixed units, and each objective has enough data; it loses when capacity sharing transfers information, when the utility needs the joint distribution of outcomes that are never observed together, or when one objective is too data-poor to train alone."
      ],
      "followUps": [
        "If the weights are chosen by an A/B test over a grid of $\\alpha/\\beta$, how many arms can you afford, and how would you use the offline Pareto front to pick them?",
        "How would you calibrate an engagement model whose training labels come only from items that were shown (selection bias)?"
      ],
      "source": {
        "label": "DMLS ch.2, §Objective Functions, decoupling objectives example (extended); Sener & Koltun (2018), Multi-Task Learning as Multi-Objective Optimization",
        "url": "https://arxiv.org/abs/1810.04650",
        "relation": "motivated by"
      }
    },
    {
      "id": "asd-foundations-q6",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>Two claims are often made when an ML system is planned:</p><ol><li>\"Adding more historical data never hurts: at worst the model ignores what it does not need.\"</li><li>\"A model with higher AUC is the better model for the business.\"</li></ol><p>For each claim, construct a concrete counterexample in the exam-preparation setting, with numbers where possible. Then state the precise condition under which each claim <em>is</em> true.</p>",
      "whyItMatters": "Both claims are default assumptions in project plans. DMLS ch.2 warns that stale or mislabeled data can hurt and that ML metrics only matter through business metrics; a concrete counterexample makes the warning operational.",
      "hints": [
        "Claim 1: suppose the exam format changed two years ago (for example a new section with constructed responses). What does a model fit on pooled data learn about the relationship between mock scores and pass?",
        "Claim 2: advisors contact the top 5% only. Draw two ROC curves that cross: one better at the far left, one better everywhere else.",
        "For claim 2, compute precision at the top 5% for each curve with a base rate of, say, 20%."
      ],
      "keyPoints": [
        "Claim 1 counterexample: before a format change, a mock score of 60% predicted a pass rate of 80%; after it, the same mock score predicts 55%. A model fit on five pre-change cohorts and one post-change cohort learns a mostly pre-change relationship and is systematically over-optimistic, flagging too few students; dropping or down-weighting old cohorts improves it. Mislabeled data (outcomes recorded wrongly for deferrals) is a second route.",
        "Condition for claim 1: extra data helps when it comes from the same conditional distribution $P(y\\mid x)$ as the deployment period (or the model can represent the difference, for example with era indicators and enough data per era) and labels are correct; with a flexible model and a time feature it can be harmless, but it is never guaranteed.",
        "Claim 2 counterexample: model A has AUC 0.85 but its gains are in the middle of the ranking; model B has AUC 0.82 but is sharper at the top. At a 5% contact rate with a 20% base rate, A might reach precision 0.55 in the top 5% and B 0.70; B helps more students per advisor hour despite the lower AUC.",
        "Condition for claim 2: AUC is the probability that a random positive ranks above a random negative, an average over all thresholds. It is a safe guide for every capacity only if one ROC curve lies on or above the other everywhere; for one capacity, what counts is which curve is higher there; otherwise use the metric at the operating point (precision@k, expected value at capacity, partial AUC over the relevant false-positive range).",
        "A strong answer adds that even the right ranking metric is not the business effect: value depends on who responds to the intervention (uplift), which neither AUC nor precision@k measures."
      ],
      "followUps": [
        "How would you choose how many past cohorts to keep? Propose a validation scheme that answers it from data.",
        "Show that partial AUC over false-positive rates from 0 to 5% and precision at the top 5% can still disagree. When?"
      ],
      "source": {
        "label": "DMLS ch.2, §Mind Versus Data (low-quality and outdated data can hurt) and §Business and ML Objectives (adapted)",
        "url": "",
        "relation": "adapted from"
      }
    },
    {
      "id": "asd-foundations-q7",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>DMLS ch.1 lists how ML in production differs from ML in research: objectives, computational priority, data, fairness, interpretability; and how ML systems differ from traditional software: code and data entangled, data testing and versioning, model size, silent failure.</p><p>Map each item onto the move from a backtested equity strategy to a live one. For each, say (a) what the quant equivalent is, (b) which practice from systematic trading transfers to the education platform, and (c) where the analogy breaks. Finish by naming the one practice from trading you would most want the platform's ML team to adopt, and the one practice from ML systems design you would most want a quant team to adopt.</p>",
      "whyItMatters": "The learner already runs production systems in a domain with unusually good feedback. Making the mapping explicit shows which habits transfer and which give false confidence in a domain where outcomes are slow and caused by the system's own actions.",
      "hints": [
        "Objectives: P&amp;L after costs at the capacity you can trade versus IC. Computational priority: research backtests versus a signal that must be ready before the open.",
        "Data: point-in-time databases, survivorship, vendor revisions. Silent failure: a stale field that still produces plausible positions.",
        "Breaks: speed and objectivity of feedback; whether the outcome is caused by your action; fairness and interpretability obligations to the people scored."
      ],
      "keyPoints": [
        "Objectives: research metric (IC, in-sample Sharpe) versus business metric (net P&amp;L at capacity, risk limits, stakeholders such as PM, risk and compliance). Transfer: always state the capacity-constrained metric (precision@k at advisor capacity). Break: trading P&amp;L arrives daily and is not caused by the forecast; student outcomes arrive per sitting and are caused partly by the intervention.",
        "Computational priority: backtests optimize throughput, live signals must meet a deadline. Transfer: deadline SLOs and graceful degradation (last good value). Break: the study assistant is interactive with tail-latency SLOs, closer to execution systems than to signal pipelines.",
        "Data: point-in-time discipline, survivorship and look-ahead checks transfer directly to feature timestamps in early-warning models. Break: education data is about people, so consent, purpose limitation and retention apply in a way market data does not.",
        "Fairness and interpretability: trading has no counterpart of disparate impact on individuals; explanation is for the PM, not for the subject. This is where the analogy fails most, and the platform must add subgroup evaluation and explanations an advisor can give a student.",
        "Software versus ML: versioning data and models is like versioning signal definitions and vendor snapshots; silent failure is the stale-vendor-field problem. Suggested adoptions: platform ML team adopts point-in-time backtesting and capacity-aware evaluation; quant team adopts explicit requirement specs (SLOs with owners) and decoupled objectives with an exposed trade-off knob, or ML-style monitoring of input distributions."
      ],
      "followUps": [
        "Multiple testing on a shared hold-out is a known leaderboard problem (DMLS ch.1). Which trading control (deflated Sharpe, hold-out periods, pre-registration) would you port to the platform's model selection, and how?",
        "Which part of a production education system plays the role of transaction costs, a cost that is invisible offline but dominates live results?"
      ],
      "source": {
        "label": "Original connection question built on DMLS ch.1, §Machine Learning in Research Versus in Production and §Machine Learning Systems Versus Traditional Software",
        "url": "",
        "relation": "original"
      }
    }
  ],
  "problems": [
    {
      "id": "asd-foundations-x1",
      "title": "Batching, latency and cost for a model server",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "DMLS ch.1, §Machine Learning in Research Versus in Production (latency versus throughput, batching example) (motivated by)",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>A classification model behind the study assistant (it routes each question to a course section) runs on one GPU. Processing a batch of $b$ requests takes $t(b)=20+2b$ milliseconds. Requests arrive at a steady rate $\\lambda=200$ per second during peak. The GPU costs USD 1.20 per hour (an illustrative assumption). Ignore network time.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the maximum throughput (requests per second) for $b=1$, $b=16$ and $b=64$. Which of these configurations can serve the peak at all, and what happens to latency over time in a configuration that cannot?",
          "hints": [
            "Throughput at batch size b is $b/t(b)$, with $t$ in seconds."
          ],
          "solution": "<p>Throughput is $1000\\,b/t(b)$ requests per second:</p><ul><li>$b=1$: $t=22$ ms, throughput $1000/22=45.5$ per second.</li><li>$b=16$: $t=52$ ms, throughput $16000/52=307.7$ per second.</li><li>$b=64$: $t=148$ ms, throughput $64000/148=432.4$ per second.</li></ul><p>Only configurations with throughput above 200 per second can serve the peak, so $b=16$ and $b=64$ can; $b=1$ cannot. With $b=1$ requests arrive at 200 per second and leave at 45.5 per second, so the queue grows by about 155 requests every second and waiting time grows without bound for as long as the peak lasts. The system does not have a high latency; it has a latency that increases with time.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Three throughputs: 45.5, 307.7, 432.4 per second"
            },
            {
              "pts": 1,
              "item": "Identifies b=1 as unable to serve 200 per second"
            },
            {
              "pts": 1,
              "item": "Explains unbounded queue growth (about 155 per second) rather than a fixed higher latency"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "With full batches only (the server waits until $b$ requests have arrived), the first request in a batch waits $(b-1)/\\lambda$ to fill the batch and then $t(b)$ to be processed. The SLO says no request may take more than 150 ms. Find the largest $b$ that meets the SLO at $\\lambda=200$, check that it can keep up with arrivals, and use Little's law to estimate the average number of requests in the system.",
          "hints": [
            "Worst case: $(b-1)/200$ seconds plus $(20+2b)$ ms. The average request waits half the fill time, $(b-1)/(2\\lambda)$."
          ],
          "solution": "<p>Worst-case latency in ms: $5(b-1)+20+2b=7b+15\\le150$, so $b\\le19.3$ and the largest batch is $b=19$, with worst case $90+58=148$ ms.</p><p>Keeping up: a batch of 19 takes $19/200=95$ ms to arrive and 58 ms to process, so the GPU finishes each batch before the next one is full (throughput capacity $19000/58=327.6$ per second exceeds 200). No queue builds.</p><p>Average latency: half the fill time, $18/400=45$ ms, plus 58 ms, about 103 ms. Little's law: $L=\\lambda W=200\\times0.103\\approx21$ requests in the system on average.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "b = 19 from 7b + 15 ≤ 150"
            },
            {
              "pts": 1,
              "item": "Stability check: processing time 58 ms below fill time 95 ms (or capacity 327.6 per second above 200)"
            },
            {
              "pts": 1,
              "item": "Average latency about 103 ms and L about 21 requests"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Compute the GPU cost per 1,000 requests when the server runs at full capacity with $b=1$ and with $b=19$. Then explain two reasons why the full-batch policy of part (b) is a poor design outside the peak, and what production servers do instead.",
          "hints": [
            "Requests per hour at capacity = throughput × 3600."
          ],
          "solution": "<p>At capacity, $b=1$ serves $45.5\\times3600\\approx163{,}600$ requests per hour, so 1,000 requests cost USD $1.20/163.6\\approx0.0073$. With $b=19$, $327.6\\times3600\\approx1{,}179{,}300$ per hour, so 1,000 requests cost about USD 0.0010, roughly 7 times cheaper.</p><p>Outside the peak the full-batch policy fails because (1) at low arrival rates the fill time dominates: at 20 requests per second a batch of 19 takes 900 ms to fill, breaking the SLO even though the GPU is idle; and (2) cost per request only falls if the GPU is kept busy, which it is not at low traffic, so the larger batch buys nothing. Production servers use dynamic batching with a maximum batch size and a maximum wait (a timeout), so that batches are large at peak and small but prompt at low traffic, and they scale the number of replicas down off-peak. The cost figure itself depends on the assumed price and full utilization; at median traffic the real cost per request is much higher unless the server scales down.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "About USD 0.0073 and USD 0.0010 per 1,000 requests"
            },
            {
              "pts": 1,
              "item": "Fill-time argument at low traffic (e.g. 900 ms at 20 per second)"
            },
            {
              "pts": 1,
              "item": "Dynamic batching with timeout and down-scaling named as the fix"
            }
          ]
        }
      ],
      "takeaway": "Batching trades latency for throughput and cost. The SLO sets the largest batch you can afford, the arrival rate decides whether the system is stable at all, and dynamic batching plus down-scaling is what makes one configuration work at both peak and median traffic."
    },
    {
      "id": "asd-foundations-x2",
      "title": "From risk scores to students helped: capacity, thresholds and uplift",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "DMLS ch.2, §Business and ML Objectives (motivated by)",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>A cohort has 10,000 students, of whom 20% will fail or withdraw without help (illustrative assumption). Advisors can contact $k=500$ students this term. If an at-risk student is contacted, the probability that the contact changes the outcome is $u$; contacting a student who was not at risk changes nothing. Assume a value of USD 400 per student whose outcome is changed and a cost of USD 15 per contact (both assumptions). Model A's top 500 contain 300 at-risk students; model B, which has the higher AUC, has 260 at-risk students in its top 500.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "With $u=0.3$ for every at-risk student, compute for model A, model B and a random choice of 500 students: precision@500, recall@500, expected number of outcomes changed, and net value.",
          "hints": [
            "Random choice: precision equals the base rate."
          ],
          "solution": "<p>Model A: precision $300/500=0.60$, recall $300/2000=0.15$, outcomes changed $300\\times0.3=90$, net value $90\\times400-500\\times15=36{,}000-7{,}500=28{,}500$ USD.</p><p>Model B: precision $0.52$, recall $0.13$, outcomes changed $78$, net value $31{,}200-7{,}500=23{,}700$ USD.</p><p>Random: precision $0.20$, recall $100/2000=0.05$, outcomes changed $30$, net value $12{,}000-7{,}500=4{,}500$ USD.</p><p>Model A beats B by 12 changed outcomes and USD 4,800 despite B's higher AUC: only the composition of the top 500 matters for this decision.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Precision and recall for A, B and random (0.60/0.15, 0.52/0.13, 0.20/0.05)"
            },
            {
              "pts": 1.5,
              "item": "Outcomes changed 90, 78, 30"
            },
            {
              "pts": 1.5,
              "item": "Net values USD 28,500, USD 23,700, USD 4,500 and the remark that AUC did not decide"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Suppose instead that capacity is unlimited and the model's probabilities are calibrated. Derive the probability threshold above which a contact has positive expected value. How does the threshold change if $u$ halves?",
          "hints": [
            "Expected value of contacting a student with risk p: $p\\,u\\,V-c$."
          ],
          "solution": "<p>Contacting a student with calibrated risk $p$ has expected value $p\\,u\\,V-c$. It is positive when $p\\gt c/(uV)=15/(0.3\\times400)=0.125$. If $u$ halves to 0.15, the threshold doubles to $15/60=0.25$. This is the cost-sensitive threshold $c_{FP}/(c_{FP}+c_{FN})$ in disguise: a false positive costs $c$, and a contacted true positive gains $uV-c$ net. The threshold is only meaningful if the probabilities are calibrated; a ranking model with good AUC but miscalibrated scores gives the wrong number of contacts.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "Derivation p > c/(uV) = 0.125"
            },
            {
              "pts": 1,
              "item": "Threshold 0.25 when u halves"
            },
            {
              "pts": 0.5,
              "item": "Notes that calibration is required"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Now drop the assumption that $u$ is the same for everyone. Among model A's top 500 by risk, the at-risk students are mostly disengaged and $u=0.1$. A different list of 500 students, ranked by predicted <em>response to outreach</em>, contains only 200 at-risk students but they have $u=0.4$. (i) Compute outcomes changed and net value for both lists. (ii) Explain what kind of model produces the second list and what data it needs.",
          "hints": [
            "Value comes from risk times responsiveness, not from risk alone.",
            "An uplift model estimates the difference in outcome with and without the action. Where do you observe both?"
          ],
          "solution": "<p>(i) Risk list: $300\\times0.1=30$ outcomes changed, net $12{,}000-7{,}500=4{,}500$ USD. Response list: $200\\times0.4=80$ changed, net $32{,}000-7{,}500=24{,}500$ USD. The list with lower precision helps more than twice as many students.</p><p>(ii) The second list comes from an uplift (heterogeneous treatment effect) model that estimates $P(\\text{bad outcome}\\mid\\text{no contact},x)-P(\\text{bad outcome}\\mid\\text{contact},x)$. It needs outcomes for comparable students who were and were not contacted, ideally from a randomized experiment (for example randomizing outreach among students ranked just below capacity), because observational contact decisions are confounded by whatever the advisors saw.</p><p>Question 1 of this module takes up the next problem: the historical labels were recorded under an older outreach policy, which contaminates them.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "30 versus 80 outcomes changed, USD 4,500 versus USD 24,500"
            },
            {
              "pts": 2,
              "item": "Uplift model defined, need for treated and untreated comparable students, randomization"
            }
          ]
        }
      ],
      "takeaway": "The business value of a risk model is precision at capacity times responsiveness. AUC ranks models by the whole ranking, precision@k by the part that is acted on, and only an uplift estimate from randomized data ranks students by what the intervention can change."
    },
    {
      "id": "asd-foundations-x3",
      "title": "Decoupled objectives: weights, Pareto items and scales",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "DMLS ch.2, §Objective Functions, decoupling objectives (newsfeed quality and engagement example) (adapted)",
        "url": "",
        "relation": "adapted from"
      },
      "stem": "<p>The practice recommender has two separately trained, calibrated models: $\\hat q$ (predicted learning value, scaled to $[0,1]$) and $\\hat e$ (probability the student attempts the item now). For one student, four candidate items score</p><table><thead><tr><th>Item</th><th>$\\hat q$</th><th>$\\hat e$</th></tr></thead><tbody><tr><td>A</td><td>0.90</td><td>0.30</td></tr><tr><td>B</td><td>0.70</td><td>0.60</td></tr><tr><td>C</td><td>0.40</td><td>0.85</td></tr><tr><td>D</td><td>0.60</td><td>0.50</td></tr></tbody></table><p>Items are ranked by $s=w\\hat q+(1-w)\\hat e$ with $w\\in[0,1]$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Rank the items for $w=1$, $w=0.5$ and $w=0.2$.",
          "hints": [
            "Compute s for each item and sort."
          ],
          "solution": "<p>$w=1$: scores are $\\hat q$: A 0.90, B 0.70, D 0.60, C 0.40. Ranking A, B, D, C.</p><p>$w=0.5$: A 0.600, B 0.650, C 0.625, D 0.550. Ranking B, C, A, D.</p><p>$w=0.2$: A $0.18+0.24=0.42$, B $0.14+0.48=0.62$, C $0.08+0.68=0.76$, D $0.12+0.40=0.52$. Ranking C, B, D, A.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "w = 1: A, B, D, C"
            },
            {
              "pts": 1,
              "item": "w = 0.5: B, C, A, D with scores"
            },
            {
              "pts": 1,
              "item": "w = 0.2: C, B, D, A with scores"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Find, as a function of $w$, which item is ranked first. Show that one item can never be ranked first for any $w$, and relate this to the Pareto front.",
          "hints": [
            "Item X beats item Y when $w(\\hat q_X-\\hat q_Y)+(1-w)(\\hat e_X-\\hat e_Y)\\gt 0$. Find the crossing points."
          ],
          "solution": "<p>Write each score as a line in $w$: A $=0.30+0.60w$, B $=0.60+0.10w$, C $=0.85-0.45w$, D $=0.50+0.10w$.</p><ul><li>B beats C when $0.60+0.10w\\gt 0.85-0.45w$, i.e. $w\\gt 0.25/0.55=0.455$.</li><li>A beats B when $0.30+0.60w\\gt 0.60+0.10w$, i.e. $w\\gt 0.6$.</li><li>A beats C when $w\\gt 0.55/1.05=0.524$, which is implied by $w\\gt 0.6$.</li></ul><p>So C is first for $w\\lt 0.455$, B for $0.455\\lt w\\lt 0.6$, and A for $w\\gt 0.6$. D is never first: its line is $0.10$ below B's for every $w$, because B dominates D on both scores ($0.70\\gt 0.60$ and $0.60\\gt 0.50$). A, B and C form the Pareto front (no item beats them on both scores); a dominated item cannot rank first under any positive weighting. (Being on the front is necessary but not sufficient: a front item inside the convex hull would also never be first.)</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Crossing points 0.455 and 0.6 and the three regions C, B, A"
            },
            {
              "pts": 1,
              "item": "D never first, shown via dominance by B"
            },
            {
              "pts": 1,
              "item": "Pareto front named (A, B, C) with the convex-hull caveat or equivalent"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "A new engineer replaces $\\hat e$ with the engagement model's raw logit (values from about $-3$ to $3$) without changing $w$. Explain what happens to the policy. Then give the two maintenance arguments for keeping the two models separate rather than training one model on a weighted loss, using this recommender as the example.",
          "hints": [
            "What does $w=0.5$ mean when one score ranges over 1 unit and the other over 6?"
          ],
          "solution": "<p>The logit has a range about six times that of $\\hat q$, so at $w=0.5$ the score is dominated by engagement: the effective weight on learning value collapses, and the policy behaves roughly like $w=0.1$ to $0.2$ on the original scale, recommending the most attractive items. The weights only have the meaning the product team intended when both inputs are conditional means in fixed units (a probability, or an expected gain); a score whose scale can move, such as a logit or a score standardized in each batch, silently changes the policy at the next training, so score scales must be monitored like an interface contract.</p><p>Maintenance arguments: (1) the trade-off $w$ can be changed (or A/B tested over a grid) without retraining anything, whereas a jointly trained model needs one training run per weighting; (2) the two objectives drift at different speeds: what students find attractive changes with the season and the exam calendar, while the learning value of an item changes only when the syllabus changes, so the engagement model can be retrained weekly and the quality model per content release.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "Explains scale dominance and the shift toward engagement; calls for conditional means in fixed units"
            },
            {
              "pts": 1.5,
              "item": "Both maintenance arguments (no retraining to change w; different update schedules) with the recommender example"
            }
          ]
        }
      ],
      "takeaway": "A decoupled score is a policy with a knob. Only Pareto-optimal items can win, the knob has a meaning only if both inputs are conditional means in fixed units, and keeping the models separate lets the knob and each model move on their own schedules."
    },
    {
      "id": "asd-foundations-x4",
      "title": "Framing choices: output layer, losses and task type",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "DMLS ch.2, §Framing ML Problems, §Types of ML Tasks and §Objective Functions (next-app prediction example; RMSE, MAE and cross-entropy) (adapted)",
        "url": "",
        "relation": "adapted from"
      },
      "stem": "<p>The platform wants to recommend the next practice topic and estimate students' exam readiness. The QBank has $N=3{,}000$ topic-level item groups, and about 50 are added each month. A neural recommender has a last hidden layer of width $d=256$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 2,
          "prompt": "Frame the recommendation as a softmax over all $N$ groups. How many parameters does the output layer have, how many after one month of additions, and what must happen operationally when groups are added? Propose a framing that avoids this.",
          "hints": [
            "Weights plus biases: $dN+N$."
          ],
          "solution": "<p>Output layer: $256\\times3000+3000=771{,}000$ parameters. After adding 50 groups: $256\\times3050+3050=783{,}850$. The architecture changes, so the head (at least) must be retrained before new groups can ever be recommended, and new groups have no training signal until they are shown. A pointwise framing scores (student state, context, group features) and outputs one probability, for example that the student would benefit from or engage with this group; new groups only need features (topic, difficulty, text embedding), and the model size does not depend on $N$. A two-tower model (student embedding and group embedding with a dot product) gives the same property with cheap retrieval over many candidates.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "771,000 and 783,850 parameters and the retraining consequence"
            },
            {
              "pts": 1,
              "item": "Pointwise or two-tower framing whose size does not depend on N"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "(i) A multiclass model predicts $(0.1,0.5,0.4)$ for three classes and the true class is the third. Compute the cross-entropy. (ii) A multilabel model of \"weak topics\" predicts $(0.8,0.3,0.4)$ for three topics; the student is weak in topics 1 and 3. Compute the summed and mean binary cross-entropy. (iii) A readiness model predicts exam scores with errors $(-5,2,10,-1)$ points. Compute RMSE and MAE and say which one the single large error dominates.",
          "hints": [
            "Use natural logs. For a label 0 with prediction p, the term is $-\\ln(1-p)$."
          ],
          "solution": "<p>(i) $-\\ln0.4=0.916$.</p><p>(ii) Labels $(1,0,1)$: $-[\\ln0.8+\\ln(1-0.3)+\\ln0.4]=0.223+0.357+0.916=1.496$ summed, $0.499$ mean per label.</p><p>(iii) RMSE $=\\sqrt{(25+4+100+1)/4}=\\sqrt{32.5}=5.70$ points; MAE $=(5+2+10+1)/4=4.5$ points. The 10-point error contributes 100 of the 130 squared error, so it dominates RMSE; MAE weighs it linearly.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Cross-entropy 0.916"
            },
            {
              "pts": 1.5,
              "item": "Multilabel BCE 1.496 summed, 0.499 mean, with the label-0 term correct"
            },
            {
              "pts": 1.5,
              "item": "RMSE 5.70, MAE 4.5, and the dominance of the 10-point error"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "For exam readiness, compare three framings: regression on the exam score (with squared or absolute loss), binary pass or fail, and multiclass bands (for example clearly below, near, clearly above the pass mark). For each, say what decision it supports, what it throws away, and which loss is appropriate. Which would you choose for (i) the student dashboard and (ii) triggering advisor outreach?",
          "hints": [
            "Squared loss estimates the conditional mean, absolute loss the conditional median. Near the pass mark, which matters: the mean score or the probability of passing?"
          ],
          "solution": "<p>Regression: supports showing a predicted score and tracking progress; squared loss gives the conditional mean (sensitive to a few large errors), absolute loss the median (robust). It does not directly give the probability of passing, which depends on the spread of outcomes around the prediction; it can be recovered with a predictive distribution (quantile regression or a distributional model).</p><p>Binary pass or fail with cross-entropy: directly gives $P(\\text{pass})$, the quantity an outreach rule needs, and can be calibrated; it throws away how far from the mark the student is, so a student at 49% and one at 20% look alike if both fail (for a normal outcome the label keeps about 64% of the information at a failure rate of 50%, and 43% at 15%).</p><p>Bands with multiclass cross-entropy (or ordinal regression, which respects the order): a middle ground that matches how people act (\"near the mark\" is where effort pays most), at the cost of arbitrary boundaries and fewer examples per class.</p><p>Choice: (i) dashboard: regression with a predictive interval (or quantiles), because students want to see progress in score units and how uncertain the estimate is; (ii) outreach: binary (or banded) probability of failing, calibrated, because the decision is a threshold or top-k rule on risk. A strong answer notes these can come from one distributional model and that the outreach decision ultimately needs uplift, not only risk.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Each framing with the decision it supports, what it loses, and the matching loss (mean vs median noted)"
            },
            {
              "pts": 1,
              "item": "Dashboard choice justified (score units plus uncertainty)"
            },
            {
              "pts": 1,
              "item": "Outreach choice justified (calibrated probability for a threshold or top-k decision)"
            }
          ]
        }
      ],
      "takeaway": "The output layer and loss are product decisions: a growing catalog argues for pointwise scoring, multi-hot targets allow several weaknesses at once, and the loss decides whether the model estimates a mean, a median or a probability."
    },
    {
      "id": "asd-foundations-x5",
      "title": "Design doc: an early-warning system for at-risk students",
      "points": 15,
      "difficulty": 3,
      "source": {
        "label": "DMLS ch.2, §Business and ML Objectives, §Requirements for ML Systems, §Framing ML Problems (motivated by); Perdomo et al. (2023)",
        "url": "https://arxiv.org/abs/2304.06205",
        "relation": "motivated by"
      },
      "stem": "<p>The provider has about 40,000 active students per year preparing for a professional certification with two exam sittings per year. Data available: registration and demographics, daily platform activity, practice-question responses, timed mock-exam scores, tutor messages, and exam outcomes (pass, fail, withdraw, defer) once per sitting. Advisors can contact about 400 students per week during 40 teaching weeks. All business figures below are illustrative assumptions: an advisor contact costs USD 12, and current first-attempt pass rate among students who sit is 60%.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Frame the problem: define the label, the prediction dates and horizon, the unit of prediction, and the rules that keep features point-in-time. Explain why \"fail the exam\" alone is a poor label and how you would treat withdrawals and deferrals.",
          "hints": [
            "Which intervention suits a student who will withdraw, one who will defer, one who will fail?",
            "A feature computed over the whole course is not available at week 6."
          ],
          "solution": "<ul><li>Unit: student and sitting (a student preparing for one sitting); a student who defers starts a new unit.</li><li>Prediction dates: weekly from week 3 of preparation; horizon: the outcome at the target sitting. Report performance separately by weeks-to-exam, because early predictions are both harder and more useful.</li><li>Label: a bad outcome = fail or withdraw (both are outcomes outreach tries to prevent); deferral is handled separately because a planned deferral is often a sensible choice, not a failure; options are a multiclass model (pass, fail, withdraw, defer) or a binary model with deferrals excluded or treated as censored at the deferral date (which assumes that deferring says nothing about the coming outcome, given the features; often it does). \"Fail\" alone ignores students who withdraw (who never sit and would be counted as neither) and so under-counts the most disengaged students; it also conflates causes that need different interventions.</li><li>Point-in-time rules: every feature is computed from events with timestamps strictly before the prediction date, from a snapshot table keyed by (student, date); no features that are consequences of the outcome (deferral requests, exam-week activity); the training set is built by replaying prediction dates on past cohorts, with a temporal split (train on earlier sittings, validate on the most recent).</li></ul>",
          "rubric": [
            {
              "pts": 1,
              "item": "Unit, prediction dates and horizon defined"
            },
            {
              "pts": 1.5,
              "item": "Label with withdrawals and deferrals handled and the flaw of fail-only explained"
            },
            {
              "pts": 1.5,
              "item": "Point-in-time feature rules and temporal split by replayed prediction dates"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "You want to measure the effect of outreach on pass rate. You plan to randomize outreach 50/50 among eligible students. How many students per arm are needed to detect an increase from 60% to 65% with 5% two-sided significance and 80% power? With 400 newly flagged students per week, how long does enrollment take? The current policy contacts the 400 students with the highest risk each week. Propose a randomization that withholds outreach from nobody who would receive it under the current policy.",
          "hints": [
            "$n\\approx(z_{0.975}+z_{0.8})^2\\,[p_1(1-p_1)+p_2(1-p_2)]/\\delta^2$ with $z$ values 1.96 and 0.8416."
          ],
          "solution": "<p>$n=(1.96+0.8416)^2\\times(0.24+0.2275)/0.05^2=7.849\\times0.4675/0.0025\\approx1{,}468$ per arm, about 2,940 students in total. At 400 new eligible students per week, enrollment takes about 7.3 weeks; outcomes then arrive at the sitting, months later.</p><p>Ethical design: the current policy contacts the top 400 per week. Randomize among students ranked just below capacity (for example ranks 401 to 800), whom the current policy would not contact anyway: half of them, drawn by lot, are contacted with extra capacity of 200 contacts a week for the 7 to 8 weeks of enrollment. A student enters once, in the first week in these ranks. A control student who later rises into the top 400 is contacted as the policy says and stays in the control arm for the analysis, which makes the measured effect smaller than the true one. No one loses a contact they would otherwise get. The 60% is the rate of all who sit; students at these ranks pass less often, so recompute $n$ with their rate (from 30% to 35% it is about 1,374 per arm). The estimate then applies to students near the capacity margin, which is exactly where the question \"should we contact more or different students\" is decided.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "About 1,468 per arm (2,940 total) with the formula"
            },
            {
              "pts": 0.5,
              "item": "About 7.3 weeks of enrollment and note that outcomes arrive only at the sitting"
            },
            {
              "pts": 1,
              "item": "Randomization at the capacity margin with the population it estimates for"
            }
          ]
        },
        {
          "label": "c",
          "points": 8,
          "prompt": "Write a 1–2 page design doc for the system with these sections: requirements (functional, SLOs for latency or freshness, quality, cost), data, architecture, evaluation (offline and online), cost (per-student estimate), risks (including privacy, fairness and failure modes), monitoring.",
          "hints": [
            "This is a weekly batch system; latency means freshness and delivery deadlines, not milliseconds.",
            "The largest cost is probably not compute."
          ],
          "solution": "<h4>Requirements</h4><ul><li>Functional: every Monday, a ranked list of up to 400 students per advisor pool with risk, the top three reasons in plain language, and suggested intervention type (re-engagement, study plan, deferral conversation).</li><li>Freshness SLO: list delivered by 08:00 Monday using data up to Sunday 23:59; at most one missed run per term; on failure, advisors get last week's list marked stale.</li><li>Quality: on the most recent held-out sitting, precision at 400 per week at least 1.5 times that of the inactivity rule at the same capacity, calibration error under 3 points, subgroup recall in the top-k not below 80% of the overall value for any monitored group (otherwise review).</li><li>Cost ceiling: under USD 10 per student per year all-in.</li></ul><h4>Data</h4><ul><li>Point-in-time snapshot table (student, date) built from event logs: activity trends (last 7 and 28 days versus the student's own earlier baseline), practice accuracy by topic, mock-exam scores and their trend, schedule position (weeks to exam), past attempts.</li><li>Labels from exam outcomes per sitting, with a record of every outreach (who, when, type) so that intervention status is known for training.</li><li>Excluded: free text of tutor messages (privacy, low marginal value), protected attributes as model inputs; demographic fields kept separately and only for fairness evaluation, under access control.</li></ul><h4>Architecture</h4><ul><li>Nightly feature job into the warehouse; weekly scoring job: rule baseline and a gradient-boosted model, calibrated (isotonic) on the latest sitting; ranking by calibrated risk, later by estimated uplift once experimental data exist.</li><li>Explanations from feature contributions mapped to a fixed vocabulary of reasons an advisor can say aloud.</li><li>Outreach logging back into the warehouse; model, features and data snapshot versioned for every run.</li></ul><h4>Evaluation</h4><ul><li>Offline: replay prediction dates on the last two sittings (temporal split); precision@400 and lift by weeks-to-exam, calibration, subgroup metrics; always next to the rule.</li><li>Online: the randomized design of part (b) at the capacity margin (about 1,470 per arm), primary outcome fail-or-withdraw rate, secondary: re-engagement within two weeks (a fast proxy, validated against the primary when outcomes arrive).</li></ul><h4>Cost (illustrative assumptions)</h4><ul><li>Compute and storage: about USD 150 per month, USD 1,800 per year, USD 0.05 per student per year.</li><li>Engineering and monitoring: 0.2 of an engineer at an assumed USD 150,000 per year, USD 30,000, USD 0.75 per student.</li><li>Outreach: 400 contacts × 40 weeks × USD 12 = USD 192,000, USD 4.80 per student. Total about USD 5.60 per student per year, dominated by advisor time, which is why precision at capacity is the metric.</li><li>Break-even: with precision 0.5 and a 20% chance that outreach changes an at-risk student's outcome, each contact changes 0.1 outcomes, so a changed outcome must be worth more than USD 120.</li></ul><h4>Risks</h4><ul><li>Performative labels: outreach changes outcomes and contaminates future training labels; mitigated by logging outreach, the randomized slice and modeling contact status.</li><li>Fairness: activity patterns proxy for work schedules and socio-economic status; review subgroup precision and recall each term; human advisors make the final call.</li><li>Stigma and self-fulfilling effects: students should never see a raw \"risk score\"; outreach messages framed as support.</li><li>Privacy: lawful basis and notice for profiling, data minimization, retention (for example features deleted two years after the final sitting), access control, a documented route for a student to ask why they were contacted.</li><li>Failure modes: silent pipeline breaks (a tracking change zeros activity features and flags everyone), syllabus changes that break the relationship between mock scores and pass.</li></ul><h4>Monitoring</h4><ul><li>Input checks per run: row counts, null rates, activity distribution versus the previous four weeks (population stability index above 0.2 triggers review).</li><li>Output checks: flag-rate and score distribution, share of new versus repeat flags, subgroup flag rates.</li><li>Delayed quality: when each sitting resolves, recompute precision@k, calibration and subgroup metrics, and the experiment's effect estimate; retrain or recalibrate per sitting.</li></ul>",
          "rubric": [
            {
              "pts": 1,
              "item": "Requirements: functional output, freshness SLO with fallback, quality bar relative to the rule, cost ceiling"
            },
            {
              "pts": 1,
              "item": "Data: point-in-time snapshot, labels with outreach logged, justified exclusions"
            },
            {
              "pts": 1,
              "item": "Architecture: batch pipeline, calibrated model with rule baseline, explanations, versioning"
            },
            {
              "pts": 1.5,
              "item": "Evaluation: temporal replay offline with precision@k and subgroups; randomized online design with primary and proxy outcomes"
            },
            {
              "pts": 1.5,
              "item": "Cost per student with stated assumptions and the observation that advisor time dominates (or an equivalent break-even)"
            },
            {
              "pts": 1,
              "item": "Risks: performative labels, fairness, privacy and retention, at least one silent failure mode"
            },
            {
              "pts": 1,
              "item": "Monitoring: input drift, output distributions, delayed label-based evaluation with a retraining trigger"
            }
          ]
        }
      ],
      "takeaway": "An early-warning model is a decision system with a weekly capacity, delayed and intervention-contaminated labels, and a cost dominated by people. Frame the label and dates point-in-time, evaluate at capacity against the rule, and plan the experiment that measures the business effect from the start."
    },
    {
      "id": "asd-foundations-x6",
      "title": "Design doc: rules, psychometrics or ML for item difficulty calibration",
      "points": 15,
      "difficulty": 3,
      "source": {
        "label": "DMLS ch.1, §When to Use Machine Learning and ch.2, §Framing ML Problems (motivated by); Benedetto (2023), A quantitative study of NLP approaches to question difficulty estimation",
        "url": "https://arxiv.org/abs/2305.10236",
        "relation": "motivated by"
      },
      "stem": "<p>The QBank has about 12,000 items; authors add about 300 per month (illustrative assumptions). Timed mock exams must be assembled from items of known difficulty so that every mock form has a similar difficulty profile. Option 1 is a rule: difficulty = proportion of students answering correctly. Option 2 is a psychometric model (a Rasch or 1PL item-response model) fitted to responses. Option 3 adds an ML model that predicts difficulty from the item text, for items with few or no responses. For a Rasch item with $n$ responses and proportion correct near $p$, the standard error of the difficulty estimate is approximately $1/\\sqrt{n\\,p(1-p)}$ logits. Suppose the text model predicts difficulty with an error standard deviation of 0.8 logits on held-out items.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "(i) For an item with true proportion correct 0.6 and 100 responses, compute the standard error of the proportion correct, and the number of responses needed for that standard error to be at most 0.03. (ii) Compute the approximate Rasch standard error for the same item with 100 responses. (iii) Treat the text model's prediction as a normal prior with standard deviation 0.8 logits and combine it with the data by adding precisions. With 20 responses at $p\\approx0.6$, compute the posterior standard deviation with and without the prior. How many responses is the text model's prior worth?",
          "hints": [
            "Precision is 1/variance; prior precision is $1/0.8^2$, data precision is $n\\,p(1-p)$."
          ],
          "solution": "<p>(i) $\\sqrt{0.6\\times0.4/100}=0.049$. For $\\sqrt{0.24/n}\\le0.03$, $n\\ge0.24/0.0009=266.7$, so 267 responses.</p><p>(ii) $1/\\sqrt{100\\times0.24}=1/\\sqrt{24}=0.204$ logits.</p><p>(iii) Prior precision $1/0.64=1.5625$. Data precision with 20 responses $20\\times0.24=4.8$. Without the prior the standard deviation is $1/\\sqrt{4.8}=0.456$ logits; with it, $1/\\sqrt{6.3625}=0.396$ logits. The prior's precision equals that of $1.5625/0.24\\approx6.5$ responses: the text model is worth about six or seven student answers.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "SE 0.049 and n = 267"
            },
            {
              "pts": 1,
              "item": "Rasch SE about 0.204 logits"
            },
            {
              "pts": 1.5,
              "item": "Posterior SD 0.396 with prior versus 0.456 without"
            },
            {
              "pts": 1,
              "item": "Prior worth about 6.5 responses"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Using part (a), decide when the text model is worth building and operating. Consider how quickly new items collect responses, how mock forms are assembled, and the non-ML alternative of pretesting (embedding unscored new items in practice sets). Explain why the proportion-correct rule is not enough on its own, even with many responses.",
          "hints": [
            "Proportion correct depends on who answered the item. Which students see a new item first?"
          ],
          "solution": "<p>The prior is worth about 6.5 responses. If a new item reaches 20 or more responses within a day or two of release through practice sets, the text model shortens the uncertain period by hours, which is not worth a model's maintenance; pretesting (showing new items unscored in practice) gives calibrated difficulty almost as fast. The text model is worth building when items must be used before responses exist (new mock forms assembled from fresh items to avoid exposure, or a new course with no history), or for screening new items so that obviously mis-targeted ones are revised before pretesting, or when traffic is low (a niche module whose items collect only a few responses per month).</p><p>The proportion-correct rule is not enough because it confounds item difficulty with the ability of the students who answered: an item served mostly to strong students (late in the course, or through adaptive selection) looks easy. A Rasch model separates student ability from item difficulty, so estimates from different student groups are comparable. That is a statistical model, not a learned text model, and it is the right core of the system; ML is a cold-start add-on.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "Decision conditioned on response accrual and cold-start needs, using the 6.5-response equivalence; pretesting named as the alternative"
            },
            {
              "pts": 1.5,
              "item": "Selection effect on proportion correct explained; Rasch separates ability and difficulty"
            }
          ]
        },
        {
          "label": "c",
          "points": 7,
          "prompt": "Write a 1–2 page design doc for the difficulty calibration service with these sections: requirements (functional, SLOs for freshness and quality, cost), data, architecture, evaluation (offline and online), cost (per-student or per-item estimate), risks (including privacy and failure modes), monitoring.",
          "hints": [
            "Decide what consumers need: a point estimate, an uncertainty, a status (provisional or calibrated)."
          ],
          "solution": "<h4>Requirements</h4><ul><li>Functional: for every item, a difficulty estimate in logits with a standard error and a status (text-prior only, provisional, calibrated); an API used by the mock-form assembler and the practice recommender.</li><li>Freshness: estimates updated nightly; a new item has a text-prior estimate within one hour of publication.</li><li>Quality: an item is \"calibrated\" when SE is at most 0.25 logits (about 70 responses at $p=0.6$); mock forms use calibrated items only, except a capped share (for example 10%) of unscored pretest items.</li><li>Cost ceiling: well under USD 1 per student per year.</li></ul><h4>Data</h4><ul><li>Response logs: (pseudonymous student id, item id, correct, timestamp, context: practice, mock or pretest, time spent, first attempt or not). Use first attempts only for calibration to avoid learning effects; exclude responses with implausibly short times.</li><li>Item text, options, topic tags and author metadata for the text model; historic calibrated items as its training labels.</li></ul><h4>Architecture</h4><ul><li>Nightly Rasch fit (or 2PL for items with enough responses) by marginal maximum likelihood or a Bayesian fit with the text-model prior as the item prior; anchoring to a reference set of stable items so the scale does not wander between runs.</li><li>Text model: an embedding model plus a regression head (or a fine-tuned small transformer), retrained per content release; outputs the prior mean, with its validated 0.8-logit error as the prior SD.</li><li>Rules on top: status thresholds, a flag when the data estimate differs from the prior by more than 2 prior SDs (possible item error or ambiguous key), review queue for authors.</li></ul><h4>Evaluation</h4><ul><li>Offline: text model on held-out recent items (RMSE in logits against data-calibrated difficulty, rank correlation); calibration of the posterior SDs (coverage of nominal intervals); model fit (item fit statistics).</li><li>Online: mock-form parallelism: score distributions of randomly assigned forms should match (difference in mean score under a set tolerance); compare forms built with and without prior-based items in a randomized assignment.</li></ul><h4>Cost (illustrative assumptions)</h4><ul><li>About 40,000 students answering about 1,500 items each per year gives about 60 million responses per year; a nightly Rasch fit on a single VM for about 2 hours at USD 0.50 per hour costs about USD 30 per month.</li><li>Text model inference for 300 new items per month is negligible; retraining a few times a year a few dollars.</li><li>Author review of flagged items: say 300 items × 5 minutes × USD 40 per hour = USD 1,000 per month.</li><li>Total roughly USD 12,400 per year, about USD 0.31 per student or about USD 3.40 per new item; human review dominates.</li></ul><h4>Risks</h4><ul><li>Selection bias: adaptive serving shows hard items mainly to strong students; Rasch handles ability differences but not response-dependent missingness in all designs, so keep some random exposure.</li><li>Item exposure and leakage: popular items get shared outside the platform and become easier; detect drifts in difficulty over time.</li><li>Text-model bias: may systematically misjudge items with heavy calculation or new syllabus topics; prior weight is limited by its validated error.</li><li>Privacy: response logs are personal data; pseudonymize ids, restrict access, keep only first-attempt responses needed for calibration, define retention.</li><li>Failure modes: a wrong answer key makes an item look extremely hard; a scale drift between nightly runs changes all mock forms silently.</li></ul><h4>Monitoring</h4><ul><li>Per run: number of responses ingested, items changing difficulty by more than 0.5 logits, anchor-item stability, convergence diagnostics.</li><li>Per release: text-model error on newly calibrated items (retrain if RMSE rises above 1.0 logits).</li><li>Downstream: score distributions of mock forms by form and by cohort.</li></ul>",
          "rubric": [
            {
              "pts": 1,
              "item": "Requirements: estimate plus SE and status, freshness SLO, calibrated threshold, cost ceiling"
            },
            {
              "pts": 1,
              "item": "Data: first-attempt response logs with context, item text and labels for the text model"
            },
            {
              "pts": 1,
              "item": "Architecture: Rasch core with text prior, anchoring, flags and review queue"
            },
            {
              "pts": 1,
              "item": "Evaluation: offline text-model and interval coverage; online form-parallelism check"
            },
            {
              "pts": 1,
              "item": "Cost estimate with assumptions, per student or per item, identifying the dominant cost"
            },
            {
              "pts": 1,
              "item": "Risks: selection bias, exposure, wrong keys, privacy"
            },
            {
              "pts": 1,
              "item": "Monitoring: anchor stability, large shifts, text-model error, downstream form scores"
            }
          ]
        }
      ],
      "takeaway": "The core of difficulty calibration is a statistical model of responses, not a learned text model. ML earns its place only in the cold start, and its value can be stated in units of student responses: here about six or seven."
    },
    {
      "id": "asd-foundations-x7",
      "title": "Mind or data: reading a learning curve when labels arrive per sitting",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "DMLS ch.2, §Mind Versus Data (motivated by); Hestness et al. (2017), Deep Learning Scaling is Predictable, Empirically",
        "url": "https://arxiv.org/abs/1712.00409",
        "relation": "motivated by"
      },
      "stem": "<p>The early-warning model's validation log loss follows $\\varepsilon(n)=\\varepsilon_\\infty+a\\,(n/1000)^{-b}$, where $n$ is the number of labeled student-sittings. Assume $\\varepsilon_\\infty=0.18$ is known from a much larger reference dataset. Measured: $\\varepsilon(1000)=0.30$ and $\\varepsilon(4000)=0.24$. The platform currently has 4,000 labels, and each exam sitting adds 5,000 more (one sitting every six months).</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Find $a$ and $b$. Predict the loss after one sitting (9,000 labels), two sittings (14,000) and at 64,000 labels.",
          "hints": [
            "The excess error halves when n quadruples."
          ],
          "solution": "<p>Excess error: $0.12$ at 1,000 and $0.06$ at 4,000, so $a=0.12$ and $4^{-b}=0.5$, giving $b=\\ln2/\\ln4=0.5$.</p><p>Predictions: $9{,}000$: $0.18+0.12/\\sqrt9=0.18+0.04=0.220$. $14{,}000$: $0.18+0.12/\\sqrt{14}=0.18+0.032=0.212$. $64{,}000$: $0.18+0.12/8=0.195$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "a = 0.12 and b = 0.5"
            },
            {
              "pts": 2,
              "item": "Predictions 0.220, 0.212, 0.195"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "An engineer proposes better features (engagement trends relative to each student's own baseline, mock-score trajectories) that she estimates would lower the floor to $\\varepsilon_\\infty=0.16$ with the same $a$ and $b$. Compare doing this now with waiting for one more sitting, and with doing both. What does the comparison say about mind versus data in this setting?",
          "hints": [
            "Evaluate the new curve at 4,000 and at 9,000 labels."
          ],
          "solution": "<p>With better features now (4,000 labels): $0.16+0.06=0.220$, the same as waiting six months for one more sitting with the old features (0.220). Both: $0.16+0.04=0.200$ after one sitting, which the old features only reach at about $n=36{,}000$ (seven sittings, $0.18+0.12/6=0.20$).</p><p>In a regime where labels arrive twice a year, structure buys immediately what data buys in six months, and it lowers the floor that no amount of data can cross. In this model the two levers simply add: the floor is lowered by 0.02 whatever the sample size, and each new sitting buys the same absolute gain whatever the floor, so the choice is about cost and timing, not about one replacing the other. This is the DMLS point that the debate is about sufficiency, made quantitative: data is necessary, but at this rate of arrival it is not the cheapest lever.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "0.220 now with features equals 0.220 after one sitting; 0.200 with both, equal to about 36,000 labels with old features"
            },
            {
              "pts": 1.5,
              "item": "Interpretation: floor versus slope, timing of label arrival, and that the two gains add"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Give three reasons why the prediction for 64,000 labels could be badly wrong in practice, and for each say what you would check.",
          "hints": [
            "64,000 labels is about 12 sittings, six years."
          ],
          "solution": "<ul><li>Non-stationarity: 64,000 labels take about six years to collect, over which the syllabus, exam format and student population change; old labels follow a different $P(y\\mid x)$ and may raise the loss (check: performance by training-window length on the most recent sitting).</li><li>Extrapolation from two points with an assumed floor: the exponent is identified only because $\\varepsilon_\\infty$ was assumed; a different floor changes $b$ (check: fit on at least four sample sizes by subsampling, with bootstrap intervals on $a$, $b$ and $\\varepsilon_\\infty$).</li><li>Label quality and policy effects: outcomes are increasingly shaped by outreach driven by the model itself, so labels change meaning (check: compare loss on randomized untreated slices versus treated students; track outreach share in the training data).</li></ul><p>Also acceptable: the validation set comes from one sitting and is noisy; the model class saturates differently from the reference dataset.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Non-stationarity over six years with a window-length check"
            },
            {
              "pts": 1,
              "item": "Extrapolation fragility from few points or an assumed floor, with a refit check"
            },
            {
              "pts": 1,
              "item": "Label drift from interventions (or another valid reason) with a check"
            }
          ]
        }
      ],
      "takeaway": "A learning curve turns mind versus data into a budget: the floor is set by features and model, the slope by data, and the clock by how fast labels arrive. When labels come twice a year, structure is usually the cheaper lever."
    }
  ]
});
