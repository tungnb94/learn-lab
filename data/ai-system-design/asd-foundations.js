LAB.module("ai-system-design", {
  "id": "asd-foundations",
  "order": 1,
  "title": "ML systems in production and ML systems design",
  "summary": "DMLS ch.1 (Overview of Machine Learning Systems) and ch.2 (Introduction to Machine Learning Systems Design): when ML is the right tool and when rules win, how production ML differs from research ML and from ordinary software, how a business objective becomes an ML objective, the four system requirements (reliability, scalability, maintainability, adaptability), the iterative life cycle, how to frame a problem as a task with a loss (including decoupled objectives), and the mind-versus-data argument. The running case is an exam-preparation platform: an early-warning model for at-risk students and an LLM study assistant. The equity-QR thread: a production ML system is a live strategy, not a backtest.",
  "sources": [
    {
      "label": "DMLS (Huyen 2022) ch.1, Overview of Machine Learning Systems (local early release: ER ch.1, PDF pp. 6–56)",
      "url": ""
    },
    {
      "label": "DMLS ch.2, Introduction to Machine Learning Systems Design (local early release: requirements and iterative process ER pp. 56–68; framing, objective functions and decoupling objectives ER ch.5 pp. 291–308; mind versus data ER pp. 75–84; Business and ML Objectives is not in the early release)",
      "url": ""
    },
    {
      "label": "Stanford CS329S (Winter 2022) Machine Learning Systems Design, syllabus with lecture notes and slides",
      "url": "https://stanford-cs329s.github.io/syllabus.html"
    },
    {
      "label": "DMLS book repository, chapter summaries",
      "url": "https://github.com/chiphuyen/dmls-book/blob/main/summary.md"
    },
    {
      "label": "Zinkevich (Google) — Rules of Machine Learning: Best Practices for ML Engineering",
      "url": "https://developers.google.com/machine-learning/guides/rules-of-ml"
    },
    {
      "label": "Sculley et al. (NIPS 2015) — Hidden Technical Debt in Machine Learning Systems",
      "url": "https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html"
    },
    {
      "label": "Perdomo, Britton, Hardt & Abebe (2023) — Difficult Lessons on Social Prediction from Wisconsin Public Schools",
      "url": "https://arxiv.org/abs/2304.06205"
    }
  ],
  "lessons": [
    {
      "id": "asd-foundations-1",
      "title": "When to use ML, and where it is used",
      "minutes": 25,
      "links": [
        {
          "label": "DMLS ch.1, §When to Use Machine Learning and §Machine Learning Use Cases (local ER pp. 12–33)",
          "url": ""
        },
        {
          "label": "CS329S lecture 1 note: Understanding machine learning production",
          "url": "https://docs.google.com/document/d/1C3dlLmFdYHJmACVkz99lSTUPF4XQbWb_Ah7mPE12Igo/edit?usp=sharing"
        },
        {
          "label": "CS329S lecture 1 slides",
          "url": "https://docs.google.com/presentation/d/1bhjgRelQ0O5FnYCOGiCVWg_SkfRcZ9bffQsgk6yAaL0/edit?usp=sharing"
        },
        {
          "label": "Additional: Zinkevich, Rules of Machine Learning (rules 1 to 3: launch without ML, metrics first, ML over complex heuristics)",
          "url": "https://developers.google.com/machine-learning/guides/rules-of-ml"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>A working definition of ML broken into its parts: something is learned, the pattern is complex, a pattern exists at all, data exists or can be collected, the problem is a prediction, and future inputs resemble past ones.</li><li>Extra conditions under which ML pays off: the task repeats, it runs at scale, and the pattern keeps moving.</li><li>Conditions under which ML should not be used: ethical objections, a simpler solution that works, single errors that are catastrophic, poor cost-effectiveness; and the escape route of using ML for one component of a larger non-ML solution.</li><li>A tour of use cases, consumer (search, recommendation, typing, translation) and enterprise (fraud, pricing, demand forecasting, acquisition, churn, ticket routing, brand monitoring, health), and how their accuracy and latency tolerances differ.</li></ul><h3>Key ideas</h3><ul><li>\"Is ML necessary?\" is the question to ask; \"is ML sufficient?\" never has a yes answer, because a model is always embedded in data pipelines, product logic and humans.</li><li>A pattern is not the same as a distribution. A fair die has a known distribution and no learnable pattern; a lookup table (zip code to state) has a pattern that needs no learning.</li><li>Many one-off-looking predictions are really streams: an election forecast is re-issued every hour, a student risk score every week. That is what makes the investment repeat.</li><li>Cold start without data has known workarounds: zero-shot transfer from a related task, online learning, or humans making the predictions first so that their decisions become training labels.</li><li>Enterprise use tends to demand accuracy and tolerate latency; consumer use the reverse. A tiny accuracy gain can be worth a great deal when it multiplies a large cost base.</li></ul><h3>Predict before you read</h3><ol><li>For each of these, would you start with rules, a classical statistical model, or a learned model: routing support emails to five teams; flagging students who have not logged in for 14 days; estimating the difficulty of a newly written exam question before anyone has answered it?</li><li>The chapter lists four reasons not to use ML. Which one do you expect to be the most common reason in practice, and which is most often ignored?</li><li>Why would a provider ship a feature whose \"predictions\" are made by humans?</li></ol><h3>Running case</h3><p>On the exam-preparation platform, sort the candidate features by the definition. Inactivity alerts (\"no login for 14 days\") are a lookup rule: cheap, explainable, and probably a strong baseline. The early-warning model is a repeated, at-scale prediction with a pattern that drifts with each syllabus change, which is the profile where ML earns its keep, but only if it beats the rule at the capacity advisors actually have. The study assistant is a component decomposition: an LLM answers questions it can ground in course material and hands the rest to a human tutor, the same structure as the chapter's FAQ-matching example. Item difficulty for new questions is the interesting borderline: once students answer an item, a psychometric model estimates difficulty from responses without any learned text model; ML is only needed for the cold-start period.</p><h3>Equity-QR angle</h3><p>The conditions map onto alpha research almost line by line. \"Patterns exist\" is the question of whether there is any predictability at all; \"unseen data shares patterns with training data\" is stationarity; \"repetitive and at scale\" is breadth, the number of independent bets. Where it breaks: in markets the pattern is eroded by the act of exploiting it (crowding, arbitrage), and the chapter's \"patterns keep changing\" is framed as a reason <em>for</em> ML, whereas for a quant a moving pattern is first a reason to doubt the backtest. In the education case the pattern does not fight back, but the intervention changes it: a flagged student who receives help no longer follows the pattern that flagged them.</p><h3>Leave with</h3><p>ML is justified by a repeated prediction, at scale, on a pattern too complex to write down, with data that resembles the future. If one of those fails, a rule or a human is usually the better first system, and the rule becomes the baseline the model must beat.</p>"
    },
    {
      "id": "asd-foundations-2",
      "title": "ML in research versus production, and ML systems versus traditional software",
      "minutes": 30,
      "links": [
        {
          "label": "DMLS ch.1, §Understanding Machine Learning Systems: §Machine Learning in Research Versus in Production, §Machine Learning Systems Versus Traditional Software (local ER pp. 34–56)",
          "url": ""
        },
        {
          "label": "CS329S lecture 1 note: Understanding machine learning production",
          "url": "https://docs.google.com/document/d/1C3dlLmFdYHJmACVkz99lSTUPF4XQbWb_Ah7mPE12Igo/edit?usp=sharing"
        },
        {
          "label": "Sculley et al. (NIPS 2015), Hidden Technical Debt in Machine Learning Systems",
          "url": "https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html"
        },
        {
          "label": "Ethayarajh & Jurafsky (EMNLP 2020), Utility is in the Eye of the User: A Critique of NLP Leaderboards",
          "url": "https://arxiv.org/abs/2009.13888"
        },
        {
          "label": "Additional: Paleyes, Urma & Lawrence (2022), Challenges in Deploying Machine Learning: a Survey of Case Studies",
          "url": "https://arxiv.org/abs/2011.09926"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Five axes on which production differs from research: who sets the objective, what computation is prioritised, what the data looks like, how much fairness matters, how much interpretability matters.</li><li>Stakeholders: several teams with incompatible wishes (accuracy, revenue, latency, infrastructure stability, margin) have to share one system; ensembles that win competitions are often too slow or fragile to serve; small metric gains matter only where they move money or users.</li><li>Leaderboard critique: competitions pre-solve the hardest steps, and many teams testing on one hold-out set produce winners by chance.</li><li>Computational priority: training is the bottleneck in research, inference in production; throughput versus latency, and how batching can raise both at once; evidence that latency costs usage and conversion.</li><li>Data: clean, static and well-studied in research; messy, shifting, biased, sparsely labelled, privacy-constrained and partly streaming in production.</li><li>Fairness and interpretability: harms scale with the system, minorities are invisible in aggregate metrics, and interpretability is needed both for trust and for debugging.</li><li>A short argument that most ML jobs are and will be in production work.</li><li>Versus traditional software: code and data are entangled, data must be tested and versioned, samples differ in value (and can be poisoned), large models are hard to fit on devices and to serve fast, and debugging is harder because failures are silent.</li></ul><h3>Key ideas</h3><ul><li>Latency is time per query; throughput is queries per unit time. With one query in flight they are reciprocal; with batching, both can increase: a batch of 100 in 50 ms has higher latency than a single query in 10 ms but 20 times the throughput. Little's law ties them together: concurrency = throughput × latency.</li><li>Report latency as percentiles. The mean hides the slow tail, and the slow tail is often the most valuable users (the ones with the most history, the longest prompts).</li><li>Aggregate accuracy can be excellent while one group gets a much worse service, because a small group contributes little to the average.</li><li>An ML system is code plus data plus artefacts derived from both. A change in any of the three is a release.</li></ul><h3>Predict before you read</h3><ol><li>A model server processes a batch of 10 in 10 ms. What are its latency and throughput? What happens to latency if traffic is only 50 queries per second and you insist on full batches?</li><li>Which of the five research-versus-production axes do you expect to cause most project failures? Check your guess against the Paleyes et al. survey.</li><li>Name one way a data sample can be <em>harmful</em> to add to training data even if its label is correct.</li></ol><h3>Running case</h3><p>Stakeholders on the platform want different things from the early-warning model: student success wants high recall among students who will fail; advisors want short lists they can act on this week; product wants the model to raise renewals; compliance wants features it can justify to a student who asks why they were flagged; finance wants it cheap. The study assistant inverts the computational priority of research: answer latency during exam week matters more than eval-set accuracy beyond a threshold, and long prompts with retrieved course material make the p99 much worse than the median.</p><h3>Equity-QR angle</h3><p>Research versus production is backtest versus live trading. The leaderboard critique is the multiple-testing critique of factor research: many teams on one hold-out set will produce a winner by chance, exactly as many signals on one sample produce a high in-sample Sharpe. \"Static data in research, shifting data in production\" is the live decay of a signal. Where the analogy breaks: a trading system's business objective is unusually well measured (P&amp;L, after costs) and arrives quickly, while most production ML systems, the early-warning model included, have business outcomes that arrive months later and are confounded by the very actions the model triggers.</p><h3>Leave with</h3><p>In production the model is a small box in a system that must meet several stakeholders' objectives, serve fast, survive shifting data and explain itself. Judge a design by the whole system's behaviour, not by the box's offline score.</p>"
    },
    {
      "id": "asd-foundations-3",
      "title": "Business objectives and ML objectives",
      "minutes": 20,
      "links": [
        {
          "label": "DMLS ch.2, §Business and ML Objectives (not in the local early release; the book repository's summary.md gives a two-sentence description)",
          "url": "https://github.com/chiphuyen/dmls-book/blob/main/summary.md"
        },
        {
          "label": "CS329S lecture 1 slides",
          "url": "https://docs.google.com/presentation/d/1bhjgRelQ0O5FnYCOGiCVWg_SkfRcZ9bffQsgk6yAaL0/edit?usp=sharing"
        },
        {
          "label": "Zinkevich, Rules of Machine Learning (rule 2 and the section on objectives)",
          "url": "https://developers.google.com/machine-learning/guides/rules-of-ml"
        },
        {
          "label": "Additional: Athey, Chetty, Imbens & Kang (2016), Estimating Treatment Effects using Multiple Surrogates",
          "url": "https://arxiv.org/abs/1603.09326"
        }
      ],
      "focus": "<h3>Outline</h3><p>This section is not in the local early-release draft. The first bullet is what the book repository's summary confirms; the rest is this site's expansion from the lecture material and the linked readings, not a list of the section's contents.</p><ul><li>Confirmed: a project starts from why it is needed; businesses care about business metrics, so business objectives have to be translated into ML objectives that guide model development.</li><li>Site expansion: mapping a business metric (revenue, retention, cost, pass rate) to an ML metric (accuracy, log loss, precision at a cutoff), the difficulty of attributing business changes to the model, and controlled experiments as the standard way to measure the link.</li><li>Site expansion: early ML projects in an organisation are slow and expensive, and returns tend to grow with deployment experience (shared data pipelines, tooling and habits are reused).</li><li>Site expansion: a model can be useful without being perfect, and the last points of accuracy are usually the costliest.</li></ul><h3>Key ideas</h3><ul><li>Write the chain explicitly: model output, decision rule, action, user response, business metric. Every link can break, and an ML metric only constrains the first.</li><li>Most decisions are made under a capacity constraint (advisors can call 400 students a week). The relevant ML metric is then a top-of-list metric such as precision at k, not a whole-ranking metric such as AUC.</li><li>Under no capacity constraint and calibrated probabilities, the cost-minimising threshold is $t^*=c_{FP}/(c_{FP}+c_{FN})$; with an intervention, replace the cost of a miss with the value the intervention would recover.</li><li>Long-horizon business outcomes (exam pass, renewal) arrive months late. Teams steer by short-term proxies; a proxy is only as good as its proven link to the outcome, and optimising a proxy can break that link.</li></ul><h3>Predict before you read</h3><ol><li>Two early-warning models: A has AUC 0.82, B has AUC 0.85. Advisors can contact the top 5% of students. Can A be the better model for the business? Construct the shape of the two ROC curves that makes it so.</li><li>The study assistant raises weekly active usage by 15%. What else would you need to see before concluding that it raises pass rates?</li><li>Why might an ML team's first project in an organisation have a worse return than its fifth, even if the fifth problem is harder?</li></ol><h3>Running case</h3><p>Business objectives for the provider: more students pass on the first attempt (the outcome that drives reputation and renewals), fewer drop out before the exam, lower support cost per student. For the early-warning model the chain is: risk score, ranked list, advisor outreach within capacity, student re-engages, student passes or stays enrolled. The ML metric that matches is precision (better: expected uplift) among the top $k$ per week, plus calibration so that capacity planning is possible. For the study assistant: answer correctness and citation faithfulness on a labelled set, deflection of tutor tickets, and only through an experiment, effect on mock-exam scores. All business numbers in this module are illustrative assumptions.</p><h3>Equity-QR angle</h3><p>Quants already live with this distinction: IC and hit rate are ML metrics, net-of-cost P&amp;L at the capacity the book can trade is the business metric, and the path between them runs through portfolio construction, turnover and costs. A signal with higher IC can lose money if its edge sits in illiquid names. The same structure appears here: a model with higher AUC can help fewer students if its gains are spread over the part of the ranking no advisor will reach. Where it breaks: the trading P&amp;L is observed daily and is not caused by your forecast, whereas the student outcome is observed once, months later, and is changed by the action your forecast triggers, so you need experiments, not just backtests.</p><h3>Leave with</h3><p>Choose the ML metric by walking backwards from the decision: who acts on the output, under what capacity, and with what value per correct action. A metric that ignores the decision rule optimises the wrong part of the model.</p>"
    },
    {
      "id": "asd-foundations-4",
      "title": "Requirements and the iterative process",
      "minutes": 20,
      "links": [
        {
          "label": "DMLS ch.2, §Requirements for ML Systems (§Reliability, §Scalability, §Maintainability, §Adaptability) and §Iterative Process (local ER pp. 56–68)",
          "url": ""
        },
        {
          "label": "CS329S lecture 1 note: Understanding machine learning production",
          "url": "https://docs.google.com/document/d/1C3dlLmFdYHJmACVkz99lSTUPF4XQbWb_Ah7mPE12Igo/edit?usp=sharing"
        },
        {
          "label": "Shankar, Garcia, Hellerstein & Parameswaran (2022), Operationalizing Machine Learning: An Interview Study",
          "url": "https://arxiv.org/abs/2209.09125"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>ML systems design as the specification of interface, data, algorithms, infrastructure and hardware so that the system meets stated requirements.</li><li>Reliability: keep doing the right thing under faults; ML systems fail silently because a wrong prediction looks like a right one.</li><li>Scalability: grow and shrink with traffic, data and model count; autoscaling as a feature and as a failure point; also scaling the number of models and the management of artefacts.</li><li>Maintainability: many contributors with different tools; reproducible, versioned, documented work so that problems can be fixed without blame.</li><li>Adaptability: discover improvements and ship updates without interruption, because the data moves.</li><li>The iterative cycle: scoping, data engineering, model development, deployment, monitoring and continual learning, business analysis, with frequent jumps back (the ad-serving example that ends with a change of metric).</li></ul><h3>Key ideas</h3><ul><li>Requirements must be measurable before they are useful. \"Reliable\" becomes an SLO such as availability 99.5% per month and a scored list ready by 08:00 every Monday; \"fast\" becomes p95 under 2 s for first token.</li><li>Silent failure is the defining reliability problem: an error rate cannot be computed without labels, and labels arrive late. Reliability therefore needs proxies (input checks, score distributions, flag rates) that can be computed at prediction time.</li><li>Down-scaling matters as much as up-scaling: peak demand in exam week can be several times the median, and paying for peak all year is a design failure.</li><li>The cycle often ends by changing the objective itself. Designing for that (logging, decoupled models, experiment infrastructure) is cheaper than pretending the first metric is final.</li></ul><h3>Predict before you read</h3><ol><li>How many minutes of downtime per 30-day month do 99%, 99.5% and 99.9% availability allow? (432, 216 and 43.2.)</li><li>In the ad-serving story, the model is trained four times and deployed before the business points out that the metric was wrong. Which step should have caught it?</li><li>Shankar et al. name three properties that govern whether ML operations work. Guess them before reading. (Velocity, validation, versioning.)</li></ol><h3>Running case</h3><p>Requirements for the early-warning model: weekly batch, list delivered by a fixed time, recall in the top-$k$ at least a set multiple of the base rate, an explanation per flag that an advisor can say aloud, scores reproducible from versioned data. The study assistant has interactive SLOs (time to first token, answer completion time) with a peak in the two weeks before each exam sitting, plus an availability target and a graceful fallback (search results with links) when the model provider fails. Maintainability matters because content authors, data engineers and ML engineers all touch the assistant's behaviour: a rewritten chapter changes retrieval results as surely as a new model does.</p><h3>Equity-QR angle</h3><p>A production signal pipeline already has these requirements, usually unwritten: the signal must be ready before the open (reliability as a deadline), must survive vendor outages (graceful degradation to the last good value), must be reproducible point in time (maintainability), and must be re-estimated as the market changes (adaptability). The silent-failure point is familiar: a stale vendor field produces plausible positions and no error. The difference in the education case is the label delay: a trading signal is graded by returns within days, a student risk model by outcomes months later, so monitoring must lean far more on input and output distributions.</p><h3>Leave with</h3><p>Write requirements as numbers with owners: latency percentiles, deadlines, availability, quality floors, cost ceilings. ML adds one requirement ordinary software lacks: a way to notice that the system is wrong when nothing has crashed.</p>"
    },
    {
      "id": "asd-foundations-5",
      "title": "Framing ML problems: task types, objective functions, decoupled objectives",
      "minutes": 25,
      "links": [
        {
          "label": "DMLS ch.2, §Framing ML Problems: §Types of ML Tasks, §Objective Functions (local early release, where this material sits in ER ch.5 pp. 291–308)",
          "url": ""
        },
        {
          "label": "CS329S lecture 1 slides",
          "url": "https://docs.google.com/presentation/d/1bhjgRelQ0O5FnYCOGiCVWg_SkfRcZ9bffQsgk6yAaL0/edit?usp=sharing"
        },
        {
          "label": "Sener & Koltun (NeurIPS 2018), Multi-Task Learning as Multi-Objective Optimization",
          "url": "https://arxiv.org/abs/1810.04650"
        },
        {
          "label": "Additional: Stray et al. (2021), What are you optimizing for? Aligning Recommender Systems with Human Values",
          "url": "https://arxiv.org/abs/2107.10939"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>A business problem is not yet an ML problem: it must be given inputs, an output and an objective function.</li><li>Task types: classification and regression (and how each can be recast as the other by bucketing or thresholding); binary, multiclass (and hierarchical classification when classes are many) and multilabel (one multi-hot output, or one binary model per label).</li><li>Framing changes difficulty: predicting the next app as a softmax over all apps must be retrained whenever an app is added, whereas scoring (user, context, app) pairs does not.</li><li>Objective functions: RMSE and MAE for scalar outputs, cross-entropy for distributions; changing the loss changes the solution.</li><li>Decoupling objectives: a feed ranked for engagement promotes extreme content; adding a quality objective creates a conflict; one model trained on a weighted sum of losses must be retrained for each weighting, while separate models combined at ranking time can be re-weighted freely and maintained on their own schedules.</li></ul><h3>Key ideas</h3><ul><li>The output layer is a product decision. If the set of classes grows (new questions in the QBank, new topics), a softmax head over that set is a maintenance liability; a pointwise or two-tower scorer is not.</li><li>Multilabel losses are a sum of independent binary cross-entropies; multiclass uses one softmax cross-entropy. The first allows a student to be weak in several topics at once; the second forces a single answer.</li><li>Squared loss is minimised by the conditional mean, absolute loss by the conditional median; choose by which error hurts the decision.</li><li>Decoupled scores can only be added if they are on comparable, stable scales. Calibrated probabilities are; raw logits or predicted counts are not.</li><li>The weights $\\alpha,\\beta$ are a policy choice. Exposing them as a knob outside the model moves that choice from the training job to the people accountable for it.</li></ul><h3>Predict before you read</h3><ol><li>A next-question recommender is a softmax over 3,000 items with a 256-dimensional last hidden layer. How many parameters are in the head, and what happens when 50 items are added?</li><li>Quality and engagement scores are combined as $\\alpha q+\\beta e$. Which items can never be ranked first for any positive weights?</li><li>When could training one joint model on $\\alpha L_q+\\beta L_e$ beat two separate models, despite the retraining cost?</li></ol><h3>Running case</h3><p>Framings for the early-warning model: binary (fail or drop out by the exam date), multiclass (pass, fail, withdraw, defer), regression on the predicted exam score with a threshold, time-to-event (weeks until disengagement). Each implies a different label, a different horizon and a different metric; the binary frame is the simplest but merges withdrawals and failures, which call for different interventions. For the study assistant's practice recommender, decouple at least three objectives: learning value (predicted gain on weak topics), engagement (probability the student does the item now) and coverage of the syllabus, each a separate model or rule combined with explicit weights. The engagement model will otherwise steer students toward easy items they enjoy.</p><h3>Equity-QR angle</h3><p>Decoupling objectives is the alpha-model and risk-model separation in a quant stack. You do not train one model on a blended loss of return and risk; you estimate expected returns and a covariance separately and combine them in an optimiser whose risk aversion is a knob the PM controls. Changing risk aversion does not require refitting the alpha model, and the two components are maintained on different schedules, exactly the two arguments the chapter gives. Where the analogy breaks: mean-variance gives the combination rule a theory (the trade-off has a utility interpretation), whereas $\\alpha q+\\beta e$ is ad hoc, and the scales of $q$ and $e$ have to be made comparable before the weights mean anything.</p><h3>Leave with</h3><p>Framing decides what the model can ever be good at. Pick the output, the label and the loss from the decision the system serves, and keep separate objectives in separate models when their trade-off is a policy choice or their maintenance cadence differs.</p>"
    },
    {
      "id": "asd-foundations-6",
      "title": "Mind versus data",
      "minutes": 15,
      "links": [
        {
          "label": "DMLS ch.2, §Mind Versus Data (local ER ch.2, pp. 75–84)",
          "url": ""
        },
        {
          "label": "Brooks (2019), A Better Lesson (a reply to Sutton's The Bitter Lesson)",
          "url": "https://rodneybrooks.com/a-better-lesson/"
        },
        {
          "label": "Halevy, Norvig & Pereira (2009), The Unreasonable Effectiveness of Data",
          "url": "https://research.google/pubs/the-unreasonable-effectiveness-of-data/"
        },
        {
          "label": "Sambasivan et al. (CHI 2021), \"Everyone wants to do the model work, not the data work\": Data Cascades in High-Stakes AI",
          "url": "https://research.google/pubs/everyone-wants-to-do-the-model-work-not-the-data-work-data-cascades-in-high-stakes-ai/"
        },
        {
          "label": "Additional: Hestness et al. (2017), Deep Learning Scaling is Predictable, Empirically",
          "url": "https://arxiv.org/abs/1712.00409"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Two camps: \"mind\" (inductive biases, structure, causal models; Pearl, Manning) and \"data\" (general methods plus computation; Sutton's bitter lesson, Norvig's remark that the edge comes from more data rather than better algorithms, Rogati's data hierarchy of needs).</li><li>The real disagreement is whether finite data is sufficient, not whether it is necessary.</li><li>The growth of language-model training sets from under a billion to hundreds of billions of tokens in a few years.</li><li>The caveat: more data of low quality (stale, mislabelled) can make a model worse.</li></ul><h3>Key ideas</h3><ul><li>Learning curves often follow a power law: excess error $\\approx a\\,n^{-b}$ above a floor. The floor (Bayes error plus model bias) is set by \"mind\" (features, model class); the slope by data. Which lever is cheaper is an empirical question you can estimate from a few points.</li><li>Data has a cost and a timing. In the education case, outcome labels arrive once per exam sitting, so \"more data\" means waiting months, during which the syllabus may change.</li><li>Structure matters most where data is small, rare-event, or shifts: exactly the conditions of a new course, a rare outcome or a new exam format.</li></ul><h3>Predict before you read</h3><ol><li>Halving the excess error needs four times the data when $b=0.5$. How much data is needed when $b=0.3$?</li><li>Name one structural prior that would help an early-warning model in its first cohort, before any outcomes are known.</li><li>Sambasivan et al. describe \"data cascades\". From the title alone, what do you think causes them?</li></ol><h3>Running case</h3><p>For the early-warning model, \"mind\" is domain structure: engagement trajectories matter more than levels, mock-exam scores are a near-direct measurement of the outcome, and the exam calendar defines the horizon. \"Data\" is more cohorts, which arrive twice a year at best. For the study assistant, foundation models are the clearest win for the data camp (a general model trained on vast text), yet the system's value depends on a small, curated, structured asset: the provider's own course material and the mapping from questions to sections.</p><h3>Equity-QR angle</h3><p>Finance is the domain where the data camp's argument is weakest: the number of independent observations is fixed by history (a few hundred months, a few thousand stocks), the signal-to-noise ratio is tiny and the process is non-stationary. That is why economic priors (no-arbitrage, risk premia, shrinkage toward a factor structure) still do so much work in quant models. The analogy to the education case is close: few cohorts, a moving syllabus, rare outcomes. The lesson that transfers both ways is the caveat at the end of the section: stale or mislabelled data can hurt, so more history is not automatically better.</p><h3>Leave with</h3><p>Treat mind versus data as a budget question with a measurable answer: fit the learning curve, estimate the floor and the slope, and compare the cost of more labels (including waiting) with the cost of better structure.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "When ML fits (DMLS ch.1)",
      "note": "A system that learns complex patterns from existing data to make predictions on unseen data that share those patterns. Pays off more when the task is repetitive, at scale, and the pattern changes. Avoid when unethical, when a simpler solution works, when single errors are catastrophic, or when not cost-effective; consider ML for one component."
    },
    {
      "term": "Latency and throughput with batching",
      "formula": "\\text{throughput}=\\frac{b}{t(b)},\\qquad \\text{latency}\\approx \\underbrace{\\frac{b-1}{2\\lambda}}_{\\text{avg wait to fill}}+t(b)",
      "note": "b = batch size, t(b) = time to process a batch, lambda = arrival rate. Batching raises throughput and latency together. The system is stable only if b/t(b) exceeds lambda."
    },
    {
      "term": "Little's law",
      "formula": "L=\\lambda W",
      "note": "Average number of requests in the system = arrival rate times average time in system. 200 requests/s at 90 ms means about 18 requests in flight; size concurrency limits and memory from it."
    },
    {
      "term": "Availability budget",
      "formula": "\\text{downtime}=(1-A)\\times T",
      "note": "Per 30-day month (43,200 min): 99% allows 432 min, 99.5% 216 min, 99.9% 43.2 min. Pair with a latency SLO stated as a percentile."
    },
    {
      "term": "Four requirements (DMLS ch.2)",
      "note": "Reliability (correct under faults; ML fails silently), scalability (up and down, traffic, data, number of models), maintainability (many contributors, reproducible, versioned), adaptability (find improvements and update without interruption)."
    },
    {
      "term": "Cost-sensitive threshold",
      "formula": "t^*=\\frac{c_{FP}}{c_{FP}+c_{FN}}",
      "note": "Act when the calibrated probability exceeds t*. With an intervention of cost c that saves value V with probability u when the case is positive: act when p u V > c, i.e. p > c/(uV)."
    },
    {
      "term": "Capacity-constrained metric",
      "formula": "\\text{precision@}k=\\frac{\\#\\{\\text{positives in top }k\\}}{k},\\qquad \\text{lift@}k=\\frac{\\text{precision@}k}{\\pi}",
      "note": "pi = base rate. When only k cases can be acted on, the top of the ranking is all that matters; AUC averages over parts of the ranking nobody acts on."
    },
    {
      "term": "Positive predictive value from base rate",
      "formula": "\\text{PPV}=\\frac{\\text{TPR}\\,\\pi}{\\text{TPR}\\,\\pi+\\text{FPR}\\,(1-\\pi)}",
      "note": "With pi = 0.1, TPR 0.8 and FPR 0.2 give PPV of about 0.31. Rare outcomes make flags mostly false alarms."
    },
    {
      "term": "RMSE and MAE",
      "formula": "\\text{RMSE}=\\sqrt{\\tfrac1n\\textstyle\\sum_i(\\hat y_i-y_i)^2},\\qquad \\text{MAE}=\\tfrac1n\\textstyle\\sum_i|\\hat y_i-y_i|",
      "note": "Squared loss is minimised by the conditional mean and punishes large errors; absolute loss by the conditional median and is robust to outliers. RMSE is at least MAE."
    },
    {
      "term": "Cross-entropy (multiclass) and multilabel loss",
      "formula": "L_{\\text{mc}}=-\\log \\hat p_{y},\\qquad L_{\\text{ml}}=-\\sum_{j}\\big[y_j\\log\\hat p_j+(1-y_j)\\log(1-\\hat p_j)\\big]",
      "note": "Multiclass: one softmax, exactly one true class. Multilabel: independent sigmoids, any number of true labels (or one binary model per label)."
    },
    {
      "term": "Softmax head size",
      "formula": "P_{\\text{head}}=d\\,N+N",
      "note": "d = last hidden width, N = number of classes. Grows with the catalogue and must be retrained when N changes; a pointwise scorer f(user, context, item) does not."
    },
    {
      "term": "Coupled versus decoupled objectives",
      "formula": "\\text{coupled: } \\min_\\theta\\ \\alpha L_q(\\theta)+\\beta L_e(\\theta);\\qquad \\text{decoupled: } s(x)=\\alpha\\,\\hat q(x)+\\beta\\,\\hat e(x)",
      "note": "Decoupled: re-weight without retraining, maintain each model on its own schedule. Requires calibrated, comparable scales. Only Pareto-optimal items can rank first for some positive weights."
    },
    {
      "term": "Learning-curve power law",
      "formula": "\\varepsilon(n)\\approx\\varepsilon_\\infty+a\\,n^{-b}",
      "note": "epsilon_inf is the floor (set by features and model class), b the data-efficiency exponent. Multiplying n by m divides the excess error by m^b. Fit on at least three points and treat extrapolation as a forecast."
    },
    {
      "term": "Iterative process (DMLS ch.2)",
      "note": "Scoping, data engineering, model development, deployment, monitoring and continual learning, business analysis, with jumps back at every stage; the loop often ends by changing the metric."
    }
  ],
  "flashcards": [
    {
      "q": "What is the difference between a pattern and a distribution, in the sense of DMLS ch.1?",
      "a": "A distribution describes outcome frequencies; a pattern is structure that links inputs to outcomes. A fair die has a known distribution and nothing to learn from inputs. A zip-code-to-state mapping has a pattern but needs a lookup table, not learning."
    },
    {
      "q": "Four conditions under which DMLS says not to use ML?",
      "a": "It is unethical; a simpler solution works; a single error can be devastating; it is not cost-effective. Even then, ML may solve one component (e.g. match a query to an FAQ, else route to a human)."
    },
    {
      "q": "How can a provider launch a predictive feature with no training data?",
      "a": "Zero-shot transfer from a related task, online learning in production, or humans making the predictions first so that their decisions become labels (\"fake it till you make it\"). The last one also creates a rule baseline."
    },
    {
      "q": "Five axes on which ML in production differs from research?",
      "a": "Objectives (many stakeholders versus one metric), computational priority (fast inference and low latency versus fast training and throughput), data (messy and shifting versus clean and static), fairness (important versus optional), interpretability (required versus optional)."
    },
    {
      "q": "Batch of 100 processed in 50 ms versus one query in 10 ms: latency and throughput of each?",
      "a": "Single: 10 ms latency, 100 queries/s. Batched: 50 ms latency (plus time to fill the batch), 2,000 queries/s. Batching increases both."
    },
    {
      "q": "Why do ML systems \"fail silently\", and what does that imply for reliability engineering?",
      "a": "A wrong prediction is returned exactly like a right one: no crash, no error code. Ground truth may arrive late or never. Reliability needs checks computable at prediction time: input validation, score and flag-rate distributions, proxies, plus delayed evaluation when labels arrive."
    },
    {
      "q": "Why is precision@k often a better ML metric than AUC for an intervention with limited capacity?",
      "a": "Only the top k cases receive the action, so value depends on the composition of the top of the ranking. AUC averages ranking quality over all thresholds, including regions no one acts on; two models can swap order on AUC and on precision@k."
    },
    {
      "q": "Give the cost-minimising decision threshold for calibrated probabilities.",
      "a": "$t^*=c_{FP}/(c_{FP}+c_{FN})$. If a missed positive costs 9 times a false alarm, act whenever the probability exceeds 0.1."
    },
    {
      "q": "Why can't a multiclass softmax over all apps (or QBank items) cope with a growing catalogue, and what framing fixes it?",
      "a": "The head has one output per class, so adding a class changes the architecture and requires retraining. Score (user, context, item) pairs with one output, or use item embeddings in a two-tower model; new items only need features."
    },
    {
      "q": "Two ways to handle multilabel classification?",
      "a": "One model with a multi-hot target and independent sigmoid outputs (sum of binary cross-entropies), or one binary classifier per label."
    },
    {
      "q": "Two reasons DMLS gives for decoupling objectives into separate models?",
      "a": "The weighting can be changed without retraining (combine scores at ranking time), and each model can be maintained on its own schedule (spam changes faster than quality)."
    },
    {
      "q": "What must be true of two model scores before $\\alpha\\hat q+\\beta\\hat e$ is meaningful?",
      "a": "They must be on comparable and stable scales, typically calibrated probabilities or standardised values; otherwise the weights mostly encode unit differences and drift when either model is retrained."
    },
    {
      "q": "Which items can rank first under $\\alpha q+\\beta e$ for some positive weights?",
      "a": "Only Pareto-optimal ones (not dominated on both scores), and specifically those on the upper convex hull of the score set. A dominated item never ranks first."
    },
    {
      "q": "What is the real question in the mind-versus-data debate, as DMLS frames it?",
      "a": "Not whether finite data is necessary (it is) but whether it is sufficient, or whether structure and inductive bias are also needed. With infinite data one could look the answer up."
    },
    {
      "q": "Learning curve $\\varepsilon=\\varepsilon_\\infty+a n^{-0.5}$: how much more data halves the excess error?",
      "a": "Four times as much, since $(4n)^{-0.5}=n^{-0.5}/2$. With $b=0.3$ it takes about $2^{1/0.3}\\approx10$ times as much."
    },
    {
      "q": "What three variables did Shankar et al. find govern successful ML operations?",
      "a": "Velocity (iterate quickly), validation (catch errors early, before they reach users), versioning (keep and roll back models, data and code)."
    },
    {
      "q": "What did Perdomo et al. find about Wisconsin's dropout early-warning system?",
      "a": "Its individual risk scores ranked students accurately, but the system's estimated effect on graduation was modest (possibly a single-digit percentage gain, with a null effect not ruled out), and targeting on school and district characteristics alone could be about as efficient as individual scores."
    }
  ],
  "projects": [
    {
      "id": "asd-foundations-p1",
      "title": "Rule versus model for an early-warning list, judged at advisor capacity",
      "level": "core",
      "hours": "8–12",
      "goal": "Frame an at-risk-student prediction from public learning-analytics data, build a rule baseline and a simple model (the AI writes the code; you specify the framing and explain each result), and compare them on the metric the decision actually uses: precision and expected value in the top k each week, at prediction dates that respect what was known at the time. The point is the framing, the label definition and the metric choice, not the model.",
      "data": "Open University Learning Analytics Dataset (OULAD), CC BY 4.0, about 32,000 students in 7 modules with registration, assessment and daily virtual-learning-environment click data: https://archive.ics.uci.edu/dataset/349/open+university+learning+analytics+dataset. It is a real but anonymised public dataset; use it only for this exercise and never mix in employer or customer data. All costs and values are your stated assumptions.",
      "steps": [
        "Write the framing before any code: the decision (who is contacted each week), the capacity k, the label (fail or withdraw by module end), the prediction dates (for example day 30, 60, 90 of the presentation), and the features allowed at each date. Explain why each feature is or is not available at that date.",
        "Rule baseline: flag students with no click activity in the last 14 days, ordered by days inactive, and a second rule based on missing or low first assessment scores.",
        "Model: logistic regression and one gradient-boosted tree model on the same point-in-time features. Train on earlier presentations (2013) and evaluate on later ones (2014): a temporal split, not a random one.",
        "Report AUC, precision@k and lift@k for k at 5% and 10% of the cohort, at each prediction date, for both rules and both models. Show a case where the AUC ranking and the precision@k ranking disagree, or explain why none occurred.",
        "Calibrate the model and convert scores to expected value per contact under stated assumptions (value of a saved student, probability an outreach saves an at-risk student, cost per contact); find the value-maximising k.",
        "Fairness check: precision and recall in the top k by available demographic groups (age band, region, deprivation band) and a short discussion of which features act as proxies."
      ],
      "deliverables": [
        "A one-page framing note (decision, label, horizon, point-in-time feature list).",
        "A results table: rules versus models by prediction date, AUC, precision@k, lift@k, expected value at the chosen k.",
        "A short memo arguing whether the model is worth operating over the rule, including its maintenance cost."
      ],
      "acceptance": [
        "No feature uses information dated after the prediction date (a list maps each feature to its timestamp source), and the evaluation presentations are strictly later than the training ones.",
        "The rule baseline is reported at the same k and dates as the models, and the memo states the gap in precision@k with a bootstrap interval over students.",
        "The value calculation states every assumption as an assumption and shows how the chosen k changes when the outreach success probability is halved.",
        "The memo explains why measured precision on historical data does not equal the value of the intervention (no outreach happened in the data; the effect of outreach is unknown without an experiment)."
      ],
      "extensions": [
        "Add a survival framing (weeks until withdrawal) and compare the lists it produces with the binary model's.",
        "Following Perdomo et al., compare individual scores with a targeting rule that uses only course-level and region-level information, at the same k."
      ]
    },
    {
      "id": "asd-foundations-p2",
      "title": "Coupled versus decoupled objectives in a practice-item recommender (simulation)",
      "level": "stretch",
      "hours": "8–12",
      "goal": "Simulate students and practice items where learning value and engagement conflict, then compare a single model trained on a weighted sum of losses with two separately trained models combined at ranking time. Measure what each approach costs when the policy weight changes, and whether the decoupled scores need calibration before they can be combined. You specify the simulation and the experiments; the AI writes the code; you explain each result.",
      "data": "Fully synthetic. Students have latent ability per topic; items have topic, difficulty and an 'appeal' attribute. Probability of attempting an item rises with appeal and falls with difficulty; learning gain is highest for items slightly above current ability. All parameters are invented and documented.",
      "steps": [
        "Write the generative model and justify each relationship in one sentence. Generate logs from a random recommendation policy (so both outcomes are observed for many student-item pairs).",
        "Train (i) a quality model predicting learning gain and (ii) an engagement model predicting attempt probability; and (iii) one shared model with two heads trained on alpha L_q + beta L_e for five values of alpha.",
        "For weights w in a grid, rank items by w q + (1-w) e using the decoupled models, and by the joint model for the five trained alphas. Simulate one week of recommendations and record mean learning gain and attempt rate.",
        "Plot both families of policies in (attempt rate, learning gain) space and identify the Pareto front. Report how many training runs each approach needed.",
        "Repeat after replacing the engagement model's calibrated probability with an uncalibrated score (logit times 3) and show how the meaning of w changes.",
        "Introduce a drift: item appeal changes weekly while learning value does not. Compare retraining cost for each approach when only the engagement model needs updating."
      ],
      "deliverables": [
        "Simulation and experiment notebook with the generative model documented.",
        "A Pareto plot comparing decoupled and coupled policies, with training-run counts.",
        "A one-page explanation of when a joint model is worth it (shared representation, little data) and when decoupling wins."
      ],
      "acceptance": [
        "The decoupled policy sweep uses exactly two trained models, and the report shows its front alongside the coupled front with intervals over at least 5 simulation seeds.",
        "The calibration experiment quantifies the shift in the optimal w after the score rescaling.",
        "The drift experiment reports how many models were retrained under each approach and the resulting learning-gain difference."
      ],
      "extensions": [
        "Replace the weighted sum with a constraint (maximise learning gain subject to attempt rate at least a target) and compare with the weighted sum.",
        "Try a gradient-based multi-objective method such as the one in Sener and Koltun and compare its front with the weight sweep."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The ideas in these two chapters have aged well and the arguments have moved up a level. That production ML is mostly data, operations and objectives rather than model architecture is now common ground, backed by interview studies and deployment surveys. The open fronts are about objectives and value: whether individual predictions improve outcomes when they drive interventions (social-prediction studies such as the Wisconsin early-warning evaluation suggest the gain can be modest), how to steer by short-term proxies for long-term outcomes, how to make the trade-off between conflicting objectives explicit, and how the mind-versus-data argument changes when foundation models supply the data side off the shelf and the remaining design work is framing, evaluation and integration.",
    "threads": [
      {
        "title": "Does prediction help when it triggers an intervention?",
        "why": "Early-warning systems in education are a clean test of the chain from ML metric to business outcome. Perdomo et al. find that accurate individual risk scores in Wisconsin had a modest effect on graduation at best (a null effect could not be ruled out) and that structural targeting was about as efficient. Performative prediction formalises a second problem: when predictions change outcomes, the training labels themselves move. Fairness work in education adds that accurate scores can still distribute help unequally.",
        "refs": [
          {
            "label": "Perdomo, Britton, Hardt & Abebe (2023) — Difficult Lessons on Social Prediction from Wisconsin Public Schools",
            "url": "https://arxiv.org/abs/2304.06205"
          },
          {
            "label": "Perdomo, Zrnic, Mendler-Dünner & Hardt (ICML 2020) — Performative Prediction",
            "url": "https://arxiv.org/abs/2002.06673"
          },
          {
            "label": "Kizilcec & Lee (2020) — Algorithmic Fairness in Education",
            "url": "https://arxiv.org/abs/2007.05443"
          }
        ]
      },
      {
        "title": "Objectives, proxies and explicit trade-offs",
        "why": "Business outcomes arrive late, so teams optimise proxies, and optimising a proxy weakens its link to the outcome. Surrogate indices give a statistical way to predict long-run effects from many short-run outcomes; multi-objective optimisation gives a way to trace Pareto fronts instead of fixing weights; the recommender-alignment literature documents what happens when engagement is the only objective.",
        "refs": [
          {
            "label": "Athey, Chetty, Imbens & Kang (2016) — Estimating Treatment Effects using Multiple Surrogates",
            "url": "https://arxiv.org/abs/1603.09326"
          },
          {
            "label": "Sener & Koltun (NeurIPS 2018) — Multi-Task Learning as Multi-Objective Optimization",
            "url": "https://arxiv.org/abs/1810.04650"
          },
          {
            "label": "Stray et al. (2021) — What are you optimizing for? Aligning Recommender Systems with Human Values",
            "url": "https://arxiv.org/abs/2107.10939"
          }
        ]
      },
      {
        "title": "Production ML is mostly not the model",
        "why": "The research-versus-production contrast in DMLS ch.1 has empirical support: hidden technical debt in glue code and data dependencies, deployment surveys organised by life-cycle stage, interviews in which engineers name velocity, validation and versioning as what matters, and data cascades caused by under-valued data work. The open question is which of these costs shrink when the model is a hosted foundation model and which grow.",
        "refs": [
          {
            "label": "Sculley et al. (NIPS 2015) — Hidden Technical Debt in Machine Learning Systems",
            "url": "https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html"
          },
          {
            "label": "Paleyes, Urma & Lawrence (2022) — Challenges in Deploying Machine Learning: a Survey of Case Studies",
            "url": "https://arxiv.org/abs/2011.09926"
          },
          {
            "label": "Shankar, Garcia, Hellerstein & Parameswaran (2022) — Operationalizing Machine Learning: An Interview Study",
            "url": "https://arxiv.org/abs/2209.09125"
          },
          {
            "label": "Sambasivan et al. (CHI 2021) — Data Cascades in High-Stakes AI",
            "url": "https://research.google/pubs/everyone-wants-to-do-the-model-work-not-the-data-work-data-cascades-in-high-stakes-ai/"
          }
        ]
      },
      {
        "title": "Mind versus data after foundation models",
        "why": "Scaling results made the data-and-compute side of the argument concrete, and foundation models now deliver it as a service. What remains for a system designer is the structure around the model: framing, retrieval of the organisation's own material, evaluation and guardrails. Critics of pure scaling argue that structure and total human effort were always part of the cost. For small, shifting, rare-outcome domains such as education analytics, the question is open in practice.",
        "refs": [
          {
            "label": "Kaplan et al. (2020) — Scaling Laws for Neural Language Models",
            "url": "https://arxiv.org/abs/2001.08361"
          },
          {
            "label": "Brooks (2019) — A Better Lesson",
            "url": "https://rodneybrooks.com/a-better-lesson/"
          },
          {
            "label": "Halevy, Norvig & Pereira (2009) — The Unreasonable Effectiveness of Data",
            "url": "https://research.google/pubs/the-unreasonable-effectiveness-of-data/"
          },
          {
            "label": "Marcus (2018) — Deep Learning: A Critical Appraisal",
            "url": "https://arxiv.org/abs/1801.00631"
          }
        ]
      }
    ],
    "openQuestions": [
      "When an early-warning score triggers outreach, how should the model be retrained on outcomes that the outreach itself changed, and how much randomisation is ethically acceptable to keep the labels informative?",
      "Can a surrogate index built from engagement and mock-exam scores predict the effect of a platform change on exam pass rates well enough to replace waiting for the sitting?",
      "Is there a principled way to choose the weights in a decoupled ranking score, or is it irreducibly a policy decision that should be made by accountable people and logged?",
      "For which education tasks does a general foundation model plus retrieval beat a small task-specific model trained on the provider's data, once cost, latency and auditability are counted?",
      "How much of the research-versus-production gap closes when the model is hosted by a vendor, and which new gaps (vendor drift, opaque updates, cost volatility) replace it?"
    ],
    "brainstorm": [
      "List every prediction your current team makes on a schedule. For each, name the decision it feeds and the capacity of that decision. Which one is evaluated with a metric that ignores the capacity?",
      "Take one rule in your own pipeline that a model could replace. Estimate the rule's precision at the capacity it is used at, then decide what gap a model must clear to pay for its maintenance.",
      "Pick a long-horizon outcome you care about (a pass rate, a strategy's live Sharpe). Which short-horizon proxies do you steer by, and what evidence links them to the outcome?",
      "Write down two objectives in your work that are currently blended in one model or one score. Would decoupling them change who decides the trade-off?"
    ]
  }
}
);
