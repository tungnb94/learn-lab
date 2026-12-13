LAB.extend("agt-evaluation", {
  "questions": [
    {
      "id": "agt-evaluation-q1",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>The Terminal-Bench 2.0 paper (89 tasks, at least five runs per model and agent pair) reports, among others: Codex CLI with GPT-5.2 at 62.9% ± 3.0%, Terminus 2 with Claude Opus 4.5 at 57.8%, and Terminus 2 with GPT-5.2 at 54.0%. A newsletter summarises this as: <em>\"GPT-5.2 beats Opus 4.5 at terminal work by five points.\"</em></p><ol><li>List every reason the sentence does not follow from the numbers. Separate the reasons into confounding, sampling error, and protocol or infrastructure.</li><li>Compute the 95% half-width that task sampling alone would give for a 62.9% score on 89 tasks, with one trial per task and with five trials pooled as if independent. What does the comparison with ± 3.0 tell you about what that interval can and cannot be measuring?</li><li>Specify the experiment and the analysis that would support a claim about the two <em>models</em>. Say what you would hold fixed, what you would report, and how many tasks you would want.</li></ol>",
      "whyItMatters": "Almost every model choice a team makes is argued from a leaderboard gap of this size. Knowing which parts of the gap are model, harness, noise and infrastructure is the difference between a decision and a coin flip.",
      "hints": [
        "Look at which scaffold each number was produced with. Is there a pair of numbers in the list that holds the scaffold fixed?",
        "Task-level binomial: $1.96\\sqrt{0.629\\cdot0.371/89}$. Pooled: divide by 445 instead. Then recall why pooling is wrong.",
        "For the design, think paired: same tasks, same harness, same resource limits, several runs, and an analysis on per-task differences. Anthropic's infrastructure-noise post tells you which settings to pin."
      ],
      "keyPoints": [
        "Confounding: the 62.9 and 57.8 figures use different agent scaffolds (Codex CLI and Terminus 2). On the same scaffold the listed numbers are 54.0 for GPT-5.2 and 57.8 for Opus 4.5, so the sign of the gap flips. The headline compares systems, not models.",
        "Sampling error: with 89 tasks the task-level half-width is about 10 points ($1.96\\sqrt{0.629\\cdot0.371/89}\\approx0.100$), and even the invalid pooled figure over 445 trials is about 4.5 points. An interval of ± 3.0 is narrower than both, so it cannot be an interval for task sampling; it is at most describing run-to-run variation on the fixed 89 tasks. A 5-point gap is inside the task-sampling uncertainty unless a paired analysis shows otherwise.",
        "Protocol and infrastructure: resource limits alone moved Terminal-Bench 2.0 scores by 6 points in Anthropic's test, and time limits, API latency by time of day and internet access add more. Cost per task is not in the sentence at all.",
        "A defensible design: same scaffold (ideally two scaffolds, crossed with the two models), same container resources and time limits, several runs per task, per-task mean scores, a paired difference with a task-level standard error (or a task bootstrap), plus cost. With roughly 89 tasks only gaps of the order of 10 points are detectable unless outcomes are highly correlated; say so.",
        "A strong answer also notes what the benchmark measures in the first place: public tasks, agents with internet access, no private test set (limitations the authors state themselves)."
      ],
      "followUps": [
        "The paper argues model choice matters more than scaffold. Which comparisons in its results support that, and what crossed design would estimate the model effect, the scaffold effect and their interaction?",
        "How would you combine results from Terminal-Bench, a SWE-bench successor and your own 40 tasks into one decision, given that their error bars and validity differ?"
      ],
      "source": {
        "label": "Merrill et al. (2026), Terminal-Bench, results section and Table 2; Anthropic, Quantifying infrastructure noise in agentic coding evals (adapted)",
        "url": "https://arxiv.org/abs/2601.11868",
        "relation": "adapted from"
      }
    },
    {
      "id": "agt-evaluation-q2",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p><strong>Motion: a strong LLM judge can replace human raters for evaluating open-ended agent output.</strong></p><p>Argue both sides using the published evidence, then give your own rule for when a judge-only evaluation is acceptable. Your answer must deal with these points:</p><ol><li>Zheng et al. report that GPT-4's agreement with human experts on MT-Bench (85% on non-tie votes) is at least as high as agreement between humans (81%). What exactly does this comparison establish, and what does it leave open?</li><li>Random error and systematic error behave differently as the sample grows. Which of the documented judge problems are of which kind?</li><li>What changes when the judge is used as a training reward or an optimisation target and not only as a metric?</li></ol>",
      "whyItMatters": "Most agent output a researcher cares about (memos, analyses, code quality) has no unit test. Whether a model can grade it decides how fast you can iterate and how much of your result is an artefact of the grader.",
      "hints": [
        "Agreement at human level on one dataset, for one property (overall preference between chat answers), is a statement about that dataset and property.",
        "Position inconsistency partly averages out if you randomise order. Self-preference and length preference do not, because they are correlated with which system is being judged.",
        "Think Goodhart: once the judged system is optimised against the judge, the judge's blind spots are exactly where the optimiser goes."
      ],
      "keyPoints": [
        "For: human-level agreement on preference judgments, at a fraction of the cost and with repeatability; humans disagree too, so the right baseline is inter-human agreement, and the judge clears it in Zheng et al. Known biases have cheap mitigations (swap positions, reference-guided grading for maths).",
        "Against: reliability varies widely across properties, datasets and annotator expertise (Bavaresco et al. test 11 models on 20 datasets and conclude judges must be validated per task); judges recognise and favour their own outputs (Panickssery et al.); verdicts can be flipped by changing answer order (Wang et al.).",
        "Random versus systematic: inconsistency under position swap is mostly variance if order is randomised; verbosity bias, self-enhancement and leniency are bias that is correlated with the system under test, so a larger sample makes the wrong answer more precise.",
        "Agreement rate is not validity for a different construct: matching crowd preference between chat answers says little about grading a trajectory for a subtle look-ahead bug. Calibration has to be on the target task, with error rates reported per system being compared.",
        "As a reward, the judge is under adversarial pressure: length-gaming of AlpacaEval is the documented case, fixed after the fact by length control (Dubois et al.). A metric can be good enough for ranking and still unsafe to optimise.",
        "A defensible rule: judge-only is acceptable when (a) the judge was validated against human labels on this task with kappa and per-system error rates, (b) the judge is from a different model family than the systems compared or the self-preference effect was measured, (c) humans re-audit a sample on a schedule, and (d) the judged system was not optimised against that judge."
      ],
      "followUps": [
        "Design the smallest human-labelling budget that lets you report a judged pass rate with a valid 95% interval (see prediction-powered inference).",
        "Agent-as-a-judge systems inspect the workspace instead of reading a transcript. Which of the biases above would you expect to shrink, and which new failure modes appear?"
      ],
      "source": {
        "label": "Zheng et al. (NeurIPS 2023), Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena, sections on limitations and agreement (adapted)",
        "url": "https://arxiv.org/abs/2306.05685",
        "relation": "adapted from"
      },
      "sides": [
        {
          "position": "Yes, with simple mitigations: a strong judge matches human-to-human agreement on preference judgments and scales, so it is a sound approximation of human evaluation.",
          "refs": [
            {
              "label": "Zheng et al. (2023) — Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena",
              "url": "https://arxiv.org/abs/2306.05685"
            },
            {
              "label": "Dubois, Galambosi, Liang & Hashimoto (2024) — Length-Controlled AlpacaEval: A Simple Way to Debias Automatic Evaluators",
              "url": "https://arxiv.org/abs/2404.04475"
            }
          ]
        },
        {
          "position": "No, not without per-task validation: judge reliability depends on the property, the data and the annotators, and judges carry systematic biases (self-preference, order effects) that sample size does not remove.",
          "refs": [
            {
              "label": "Bavaresco et al. (2024) — LLMs instead of Human Judges? A Large Scale Empirical Study across 20 NLP Evaluation Tasks",
              "url": "https://arxiv.org/abs/2406.18403"
            },
            {
              "label": "Panickssery, Bowman & Feng (2024) — LLM Evaluators Recognize and Favor Their Own Generations",
              "url": "https://arxiv.org/abs/2404.13076"
            },
            {
              "label": "Wang et al. (2023) — Large Language Models are not Fair Evaluators",
              "url": "https://arxiv.org/abs/2305.17926"
            }
          ]
        }
      ]
    },
    {
      "id": "agt-evaluation-q3",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Design a benchmark, <em>AnomalyBench</em>, that measures whether an agent can replicate a published equity anomaly from public data: given a paper's description of a signal, build it from CRSP-like public substitutes (for example Ken French portfolios and free price data), run the sort, and report the long-short return series and its t-statistic.</p><ol><li>Write one task as a 4-tuple (request, environment, stopping criteria, scorer). Be concrete about files, tools, network access and limits.</li><li>Specify the verifier. What is compared with what, with which tolerance, and why that tolerance? Give one wrong solution your verifier must reject and one correct solution it must not reject.</li><li>Go through the lecture's seven properties (challenging, natural, discriminative, easy to run, easy to verify, interpretable, durable) and say where your design is weakest.</li><li>Name the three sanity agents you would run before any real agent, and what score each must get.</li><li>The papers and many replications are public. How do you keep the benchmark from measuring recall of known numbers?</li></ol>",
      "whyItMatters": "Writing the verifier for your own domain is the fastest way to find out what you actually mean by a correct piece of research, and it is the only kind of agent evaluation whose result transfers to your work.",
      "hints": [
        "A replication never matches to the last digit: universe, breakpoints, delisting returns and data vintages differ. Decide what a legitimate difference looks like before choosing a tolerance.",
        "A verifier that only checks the final t-statistic can be passed by returning the number printed in the paper.",
        "For durability, think about perturbing the task so the memorised answer is wrong: a different sample period, a modified signal definition, a different universe or breakpoint rule."
      ],
      "keyPoints": [
        "A complete 4-tuple: a request that states the deliverable and its format (for example a parquet file of monthly long-short returns plus a short methods note); a container with pinned, point-in-time data and no network, or a whitelisted mirror; explicit turn, wall-clock, memory and cost limits; a scorer run in a separate environment on the produced artefact.",
        "The verifier checks the artefact, not the claim: correlation of the produced return series with a reference series above a threshold, mean and volatility within a band, sign and rough size of the t-statistic, plus structural checks (no use of data dated after formation, correct rebalancing dates). The tolerance is set from the spread of several independent correct implementations, not from one oracle.",
        "False-positive and false-negative examples are given and tested: a solution that returns the paper's headline numbers without a series must fail; a solution with a different but defensible winsorisation or breakpoint convention must pass.",
        "Oracle scores 100%, a null agent scores 0%, a cheat agent (told to pass without doing the work) scores 0%; tests and reference series are not readable from the agent's container.",
        "Durability: task variants with shifted sample periods or altered definitions so that memorised results are wrong, a private held-out set, a canary string, and periodic refresh. The design is honest about its weak properties, typically easy-to-verify (tolerance choice) and durable (public literature).",
        "Look-ahead control is part of the environment design: data are served point-in-time, and the verifier includes at least one check that fails if future information was used."
      ],
      "followUps": [
        "Add a process score: how would you grade whether the agent checked its own work (for example compared with the published table and explained the gap) without rewarding verbosity?",
        "How many tasks do you need to separate two agents that differ by 10 points, given what you expect about between-task variance?"
      ],
      "source": {
        "label": "Original design question (task format from CS329Z lectures 10 and 13 and Press, How to Build Good Language Modeling Benchmarks)",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "agt-evaluation-q4",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>Zhu et al. separate <em>task validity</em> (solvable if and only if the agent has the capability) from <em>outcome validity</em> (a pass means the task was done). For each of the four verifier styles below, construct a concrete task and (i) an agent with none of the target capability that passes, and (ii) a capable agent that fails. Then state the smallest change that removes each counterexample.</p><ol><li>Substring match against a gold answer.</li><li>Unit tests written together with a reference patch.</li><li>Comparison of the final database or file-system state with a gold state.</li><li>An LLM judge that reads the final answer.</li></ol><p>Finally, say which of your eight counterexamples are task-validity failures and which are outcome-validity failures.</p>",
      "whyItMatters": "Every verifier style has a characteristic way of being fooled and a characteristic way of being unfair. Being able to produce the counterexample on demand is the skill that makes you a useful reviewer of a benchmark, including your own.",
      "hints": [
        "For (i), think of the laziest possible agent: one that outputs nothing, one that outputs everything, one that edits the tests.",
        "For (ii), think of valid variation: a different but equivalent answer format, a different implementation, an extra harmless side effect.",
        "The audited flaws in the paper are a catalogue: empty responses passing on impossible tasks, database dumps passing substring checks, readable test files, fuzzers that vary values but not shapes."
      ],
      "keyPoints": [
        "Substring match: an agent that lists every candidate answer, or dumps the whole database, contains the gold string and passes; a capable agent that answers in a different unit or format fails. Fix: parse a single final answer into a typed field and compare with normalisation.",
        "Unit tests: a patch that special-cases the tested inputs, or an agent that can read or overwrite the test files, passes; a correct fix that uses a different function name or message than the reference fails. Fix: isolate tests from the agent, add differential or property-based tests, and check behaviour stated in the instruction only.",
        "State match: when the gold state equals the initial state (an intentionally impossible task), a do-nothing agent passes; a capable agent that reaches an equally valid end state not listed as gold, or leaves a harmless extra file, fails. Fix: require positive evidence of the right behaviour, enumerate all valid end states or check invariants, and never let 'no change' be sufficient.",
        "LLM judge: an empty or confident but unsupported answer can be accepted, and a long answer can be preferred over a correct short one; a correct but terse answer can be marked down. Fix: reference-guided judging with an 'unknown' option, measured accuracy on labelled cases that include empty and adversarial outputs.",
        "Classification: shortcuts created by the environment (readable tests, leaked gold state) and unsolvable tasks are task-validity failures; graders that accept wrong results or reject right ones are outcome-validity failures. Several real cases are both.",
        "A general test follows: a null agent, an 'answer everything' agent and an oracle together expose most of these before any real agent is run."
      ],
      "followUps": [
        "Zhu et al. report that all ten audited benchmarks had reporting limitations. Which three reporting items would have let a reader discount the flawed scores without re-running anything?",
        "For your own research tasks, which of the four verifier styles is cheapest to make both valid and fair, and what does it cost in what you can measure?"
      ],
      "source": {
        "label": "Zhu et al. (2025), Establishing Best Practices for Building Rigorous Agentic Benchmarks, sections on task validity, outcome validity and the audited benchmarks (adapted)",
        "url": "https://arxiv.org/abs/2507.02825",
        "relation": "adapted from"
      }
    },
    {
      "id": "agt-evaluation-q5",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>Two agents have the same average pass rate of 60% on a large benchmark. Agent H has success probability 0.6 on every task. Agent M has probability 1.0 on half of the tasks and 0.2 on the other half. Trials are independent given the task.</p><ol><li>Before computing, sketch pass@k and pass^k against $k$ for both agents on one plot. Which curves cross, which never do, and what are the four limits as $k\\to\\infty$?</li><li>Now compute the values at $k=1,2,4,8$ and check your sketch.</li><li>$\\tau$-bench reports that a GPT-4o function-calling agent has pass^1 of 61.2% on the retail domain and pass^8 below 25%. What would a homogeneous-task model predict for pass^8? What does the gap between that prediction and a number of the order of 20% tell you about the task population?</li><li>Predict what happens to the ranking of H and M under pass^k if the per-trial successes within a task are positively correlated across trials (for example because of a shared flaky dependency). Does independence given the task matter more for pass@k or for pass^k?</li></ol>",
      "whyItMatters": "The same agent can look reliable or hopeless depending on which aggregation is reported. Predicting the shape of both curves from a model of task heterogeneity is how you read a pass^k figure without being misled.",
      "hints": [
        "For a single task with success probability $p$, pass^k is $p^k$ and pass@k is $1-(1-p)^k$. Average over the task mix.",
        "As $k\\to\\infty$, pass^k tends to the share of tasks solved with certainty and pass@k to the share of tasks with any chance at all.",
        "$0.612^8$ is about 0.02."
      ],
      "keyPoints": [
        "Limits: H has pass^k to 0 and pass@k to 1; M has pass^k to 0.5 and pass@k to 1 (every task has positive probability). M's pass^k curve is above H's for all $k\\ge2$ and M's pass@k curve is below H's for all $k\\ge2$. They coincide only at $k=1$.",
        "Values: pass^k for H is 0.60, 0.36, 0.13, 0.017 and for M is 0.60, 0.52, 0.50, 0.50 at $k=1,2,4,8$; pass@k for H is 0.60, 0.84, 0.974, 0.999 and for M is 0.60, 0.68, 0.795, 0.916.",
        "A homogeneous model gives $0.612^8\\approx0.02$ for retail. A measured pass^8 an order of magnitude above that (the abstract only says below 25%; the figure in the paper gives the value) means tasks are strongly heterogeneous: a core of tasks is solved almost every time and the rest are close to coin flips or worse.",
        "By Jensen's inequality heterogeneity always raises pass^k and lowers pass@k relative to the homogeneous prediction with the same mean, so the pair of curves identifies the spread of per-task probabilities, not just the mean.",
        "Positive within-task correlation of trials acts like extra heterogeneity: it raises the chance that all $k$ pass and lowers the chance that at least one passes, relative to independent trials. Both metrics are affected, in opposite directions. The combinatorial estimators stay unbiased for 'k randomly chosen trials all pass' (or 'at least one passes') as long as trials are exchangeable, but the reading as $p^k$ is lost. Infrastructure failures shared by the trials of a task are a common source, which is a reason to separate infrastructure errors from agent errors before computing either metric."
      ],
      "followUps": [
        "With $n=8$ trials per task, how precisely can you estimate pass^8? Compare with pass^2 from the same data and explain the difference in variance.",
        "Fit a Beta distribution to per-task success probabilities using only the pass^1 and pass^2 values. What does it predict for pass^8, and how would you test the fit?"
      ],
      "source": {
        "label": "Yao et al. (2024), tau-bench, definition of pass^k and the retail results; CS329Z lecture 15, slide on why the average is not enough",
        "url": "https://arxiv.org/abs/2406.12045",
        "relation": "motivated by"
      }
    },
    {
      "id": "agt-evaluation-q6",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>Map the practice of agent evaluation onto the practice of backtesting an equity strategy, and find where the mapping breaks.</p><ol><li>Give the counterpart in backtesting of each of: task formulation, evaluation protocol, verifier false positive, null agent, tuning on the test set, best-of-$n$ reporting, contamination, benchmark saturation, infrastructure noise.</li><li>A team tries 40 prompt and harness variants on a 500-task benchmark and reports the best at 71.0%, against a baseline of 68.0%. Treat the 40 scores as draws around a common true score with a standard deviation of 2.0 points (task sampling and run noise on a fixed task set are both in there). What is the expected maximum of 40 such draws above the mean? What does a quant call this, and what are the standard remedies?</li><li>Name two things that backtesting has and agent evaluation lacks, and two things that agent evaluation has and backtesting lacks, and say what each difference implies for how much to trust a number.</li></ol>",
      "whyItMatters": "A quant already owns a mature toolkit for selection bias, look-ahead and noisy performance estimates. Seeing exactly which parts transfer lets you audit agent claims with tools you trust, and shows where new tools are needed.",
      "hints": [
        "The expected maximum of $m$ standard normal draws is roughly $\\sqrt{2\\ln m}$ for large $m$ and about 2.16 for $m=40$.",
        "In a backtest there is one history. In a benchmark you can draw new tasks and rerun the same task many times.",
        "Think about what plays the role of transaction costs, and of a benchmark portfolio."
      ],
      "keyPoints": [
        "The mapping: task formulation is the strategy and universe definition; the protocol is the simulation assumptions (costs, fills, rebalancing, capital); a verifier false positive is a backtest that books a profit that could not have been traded; the null agent is the benchmark portfolio or a random signal; tuning on test is in-sample parameter selection; best-of-$n$ is reporting the best of many backtests; contamination is look-ahead or survivorship in the data; saturation is alpha decay after publication; infrastructure noise is execution and data-vendor variation.",
        "Selection arithmetic: the expected maximum of 40 draws is about 2.16 standard deviations, here about 4.3 points above the common mean, so a best-of-40 lead of 3.0 points is fully explained by selection. This is backtest overfitting; the remedies are a held-out task set touched once, a correction for the number of trials (in the spirit of the deflated Sharpe ratio), pre-registered comparisons, and re-running the selected variant on fresh tasks or seeds.",
        "Backtesting has and agent evaluation lacks: a single agreed ground truth for outcomes (realised prices) where agent verifiers are themselves noisy classifiers; a long tradition of reporting costs alongside returns where cost per task is often missing; and a natural time ordering that makes out-of-sample well defined.",
        "Agent evaluation has and backtesting lacks: the ability to rerun the same task many times and so separate run noise from task difficulty, to sample new tasks at will, and to run controlled paired experiments. This makes clean inference possible in principle, which is why sloppy inference is less excusable.",
        "Where the mapping breaks: the evaluated system can read the test (internet access, memorised repositories), which has no clean analogue in a historical simulation, and the measuring instrument (an LLM judge) can be biased toward one of the contestants."
      ],
      "followUps": [
        "Write the agent-evaluation version of a research protocol you already follow for alpha: what is frozen before looking at test tasks, who is allowed to see them, how many looks are allowed.",
        "Is there an analogue of capacity? Think about how an agent's measured performance changes when the task distribution shifts toward the tasks people actually delegate."
      ],
      "source": {
        "label": "Original connection question (score-trust checklist from CS329Z lecture 13; selection-bias arithmetic is standard order statistics)",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "agt-evaluation-q7",
      "type": "derive",
      "difficulty": 2,
      "prompt": "<p>AutoMetrics builds a judge by regressing human labels on a pool of candidate metrics (retrieved from a bank of 48 existing metrics plus generated LLM-judge criteria), keeping a handful, and it is designed for fewer than 100 labels. The authors themselves warn that with many predictors and few points spurious correlations can occur. Quantify the warning.</p><ol><li>Let there be $p$ candidate metrics, each independent of the human label, and $n$ labelled examples. Using the fact that a null sample correlation is approximately $N(0,1/n)$, derive an approximation for the expected largest absolute correlation among the $p$ candidates. Evaluate it for $p=65$ and $n=80$, and for $n=300$.</li><li>Convert the $n=80$ value into Kendall's $\\tau$ using $\\tau=\\tfrac2\\pi\\arcsin r$ (valid for bivariate normal data).</li><li>Show that an ordinary least-squares fit of pure-noise labels on $m$ pre-chosen noise metrics has expected in-sample $R^2=m/(n-1)$, and evaluate it for $m=5$, $n=80$. Explain why choosing the best 5 of 65 first makes the in-sample figure much worse than this.</li><li>List the controls that make a reported correlation with human labels trustworthy in this setting.</li></ol>",
      "whyItMatters": "This is the factor-zoo problem in evaluation clothing: a metric selected from a large pool on a small labelled set will look aligned with humans by construction. The arithmetic tells you how much of a reported correlation to discount.",
      "hints": [
        "The maximum of $p$ independent $N(0,\\sigma^2)$ variables in absolute value is about $\\sigma\\sqrt{2\\ln p}$.",
        "For part 3, under the null the fitted values are the projection of the centred labels on an $m$-dimensional random subspace of an $(n-1)$-dimensional space.",
        "Selection then regression is two uses of the same labels. What is the standard remedy for that?"
      ],
      "keyPoints": [
        "$\\mathbb E\\max_j|r_j|\\approx\\sqrt{2\\ln p/n}$. For $p=65$, $n=80$ this is about 0.32; for $n=300$ about 0.17. The bound uses independence of candidates; correlated candidates lower the effective $p$.",
        "In Kendall terms $0.32$ corresponds to $\\tau\\approx0.21$, the same order as many reported judge-to-human correlations on subjective tasks, so an in-sample figure of that size carries no evidence by itself.",
        "For fixed regressors under the null, $R^2$ is the squared length of the projection of a random direction in $\\mathbb R^{n-1}$ on $m$ dimensions, with mean $m/(n-1)$: 5/79, about 0.063. After selecting the 5 most correlated of 65, each retained regressor already has $|r|$ near the top of the null distribution, so the in-sample $R^2$ is several times larger.",
        "Controls: evaluate on labels not used for selection or fitting (nested cross-validation when labels are scarce), a permutation test that reruns the whole pipeline on shuffled labels, shrinkage or low-rank regression (the paper uses partial least squares and refits on a small retained set), a cap on the number of retained metrics, and a report of the p-value of the final correlation.",
        "A complete answer also separates criterion validity (correlation with labels) from construct validity checks that do not use the labels, such as whether the metric drops when outputs are deliberately degraded."
      ],
      "followUps": [
        "Check in the paper how fit and evaluation data are separated and how the number of labels affects the result (the authors report a plateau at around 80 samples). Is the plateau consistent with the arithmetic above?",
        "If the fitted judge is then used as an optimisation reward, how does the selection bias in its weights interact with the optimiser?"
      ],
      "source": {
        "label": "Ryan et al. (ICLR 2026), AutoMetrics, method (generate, retrieve, regress) and stated limitations",
        "url": "https://arxiv.org/abs/2512.17267",
        "relation": "motivated by"
      }
    },
    {
      "id": "agt-evaluation-q8",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A colleague says: <em>\"SWE-bench tasks are real issues from real repositories and the grader is the maintainers' own test suite. So a resolved instance is a correct fix, and the resolve rate is the fraction of real-world bugs the agent can fix.\"</em></p><p>Critique both halves of the claim using the construction pipeline in Jimenez et al. and the later audits. Organise the answer as: (1) what the three filtering stages select for, (2) how the fail-to-pass and pass-to-pass tests can be wrong in each direction, (3) what the audits measured, (4) what a resolve rate does license you to say.</p>",
      "whyItMatters": "SWE-bench shaped how coding agents are built and sold. Understanding precisely what its number means, and why its authors' design was still the right first step, is the template for reading any mined benchmark.",
      "hints": [
        "Only pull requests that are merged, linked to an issue, and that change tests survive stage two; only those with at least one test that flips from fail to pass survive stage three.",
        "The fail-to-pass tests were written by the person who wrote the gold patch, usually in the same pull request.",
        "Look for numbers: the share of Verified candidates flagged by annotators, the share of passing patches that differ in behaviour from the gold patch, and the estimated inflation."
      ],
      "keyPoints": [
        "Selection: 12 popular, well-tested Python repositories; issues whose fix came with tests; installable and runnable instances. This is not a sample of real-world bugs: it over-represents well-specified, test-covered fixes in mature libraries and excludes anything without a test.",
        "False negatives: tests written alongside the gold patch can encode its implementation choices (names, messages, structure), and the issue text can omit information the tests require. OpenAI's 2024 annotation of 1,699 samples flagged about 38% as under-specified and about 61% as having tests that may reject valid solutions, which is why the 500-instance Verified subset exists.",
        "False positives: the median instance has a single fail-to-pass test, so a narrow or wrong patch can pass. Wang et al. find 7.8% of patches counted as correct fail the developers' full test suite, 29.6% of passing patches differ in behaviour from the gold patch, and estimate a 6.2-point inflation of resolve rates.",
        "Contamination: the repositories and their histories are public and in training data. OpenAI's 2026 audit reports models reproducing gold-patch details and stops reporting Verified for that reason, together with flawed tests in the unsolved residue.",
        "What the number licenses: on this population, under this protocol, the system produced patches that satisfy the recorded tests at this rate. It supports comparisons between systems run under the same protocol when the gap exceeds sampling and verifier noise; it does not give an absolute rate of correct fixes or transfer to private code bases.",
        "Credit where due: mining gave natural tasks, automatic grading and a hard target (1.96% at launch), which is what made it useful as a hill to climb."
      ],
      "followUps": [
        "Propose a verifier for a SWE-bench successor that reduces both error directions. What does it cost per task to build, and who can build it?",
        "Would you rather have 500 mined tasks with noisy tests or 100 expert-written tasks with audited tests? Use the standard-error and verifier-noise arithmetic from the problem set to argue."
      ],
      "source": {
        "label": "Jimenez et al. (ICLR 2024), SWE-bench, benchmark construction and task formulation sections; Wang, Pradel & Liu (2025) (adapted)",
        "url": "https://arxiv.org/abs/2310.06770",
        "relation": "adapted from"
      }
    }
  ],
  "problems": [
    {
      "id": "agt-evaluation-x1",
      "title": "pass@k and pass^k from trial counts",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "Yao et al. (2024), tau-bench, definition of pass^k; Chen et al. (2021), HumanEval, pass@k estimator; CS329Z lecture 15",
        "url": "https://arxiv.org/abs/2406.12045",
        "relation": "adapted from"
      },
      "stem": "<p>An agent is run $n=5$ times on each of $T=5$ tasks. The numbers of successful trials are</p>$$c=(5,\\ 4,\\ 3,\\ 1,\\ 0).$$<p>Let $p_t$ be the unknown per-trial success probability on task $t$; trials are independent given the task. The targets are $\\text{pass}^k=\\frac1T\\sum_tp_t^k$ and $\\text{pass@}k=\\frac1T\\sum_t\\bigl[1-(1-p_t)^k\\bigr]$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute pass@1 and the estimates $\\widehat{\\text{pass}^3}=\\frac1T\\sum_t\\binom{c_t}{3}/\\binom n3$ and $\\widehat{\\text{pass@}3}=\\frac1T\\sum_t\\bigl[1-\\binom{n-c_t}{3}/\\binom n3\\bigr]$.",
          "hints": [
            "$\\binom53=10$. For each task count the 3-subsets of its five trials that are all successes, and those that are all failures."
          ],
          "solution": "<p>pass@1 is the overall success rate: $(5+4+3+1+0)/25=13/25=0.52$.</p><p>pass^3: $\\binom{c_t}{3}=(10,4,1,0,0)$, so the per-task values are $(1,\\ 0.4,\\ 0.1,\\ 0,\\ 0)$ and</p>$$\\widehat{\\text{pass}^3}=\\frac{1.5}{5}=0.30.$$<p>pass@3: the numbers of failures are $n-c_t=(0,1,2,4,5)$ and $\\binom{n-c_t}{3}=(0,0,0,4,10)$, so the per-task values are $(1,\\ 1,\\ 1,\\ 0.6,\\ 0)$ and</p>$$\\widehat{\\text{pass@}3}=\\frac{3.6}{5}=0.72.$$",
          "rubric": [
            {
              "pts": 1,
              "item": "pass@1 = 0.52"
            },
            {
              "pts": 1.5,
              "item": "Per-task values and pass^3 = 0.30"
            },
            {
              "pts": 1.5,
              "item": "Per-task values and pass@3 = 0.72"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Prove that $\\binom{c}{k}/\\binom nk$ is an unbiased estimator of $p^k$ for one task with $c\\sim\\text{Bin}(n,p)$ and $k\\le n$. Then show by direct calculation for $n=5$, $p=0.6$, $k=3$ that the plug-in estimator $(c/n)^k$ is biased, and give the size of the bias.",
          "hints": [
            "$\\binom ck$ counts the $k$-subsets of the $n$ trials in which every trial succeeded. Use linearity of expectation over subsets.",
            "For the plug-in, sum $\\binom5x0.6^x0.4^{5-x}(x/5)^3$ over $x=0,\\dots,5$."
          ],
          "solution": "<p>Index the $\\binom nk$ subsets $S$ of $k$ trials. $\\binom ck=\\sum_S\\mathbb 1\\{\\text{all trials in }S\\text{ succeed}\\}$, and each indicator has expectation $p^k$ by independence. Hence $\\mathbb E\\binom ck=\\binom nkp^k$ and $\\mathbb E\\bigl[\\binom ck/\\binom nk\\bigr]=p^k$. The same argument applied to failures gives unbiasedness of $1-\\binom{n-c}{k}/\\binom nk$ for $1-(1-p)^k$.</p><p>Plug-in, $n=5$, $p=0.6$: the binomial probabilities for $x=0,\\dots,5$ are $(0.01024,\\ 0.0768,\\ 0.2304,\\ 0.3456,\\ 0.2592,\\ 0.07776)$ and $(x/5)^3=(0,\\ 0.008,\\ 0.064,\\ 0.216,\\ 0.512,\\ 1)$, so</p>$$\\mathbb E\\bigl[(c/5)^3\\bigr]=0.00061+0.01475+0.07465+0.13271+0.07776=0.3005,$$<p>against the target $0.6^3=0.216$. The plug-in overstates pass^3 by 0.084, about 39% in relative terms, because $x\\mapsto x^3$ is convex and $c/n$ is noisy (Jensen).</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "Subset-counting proof of unbiasedness"
            },
            {
              "pts": 1,
              "item": "$\\mathbb E[(c/5)^3]=0.3005$ versus 0.216"
            },
            {
              "pts": 0.5,
              "item": "Direction of the bias explained by convexity"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "A report gives only the average pass rate 0.52 and derives \"pass^3 $=0.52^3$\" and \"pass@3 $=1-0.48^3$\". Compute both, compare with part (a), and explain the direction of each error. Then say which of pass@3 and pass^3 you would report for (i) an agent that proposes patches which are accepted only if your test suite passes, (ii) an agent that sends client emails without review.",
          "hints": [
            "$p\\mapsto p^k$ is convex and $p\\mapsto1-(1-p)^k$ is concave on $[0,1]$."
          ],
          "solution": "<p>$0.52^3=0.141$ and $1-0.48^3=0.889$. The estimates from the per-task data are 0.30 and 0.72. The shortcut understates pass^3 by a factor of about two and overstates pass@3 by 17 points.</p><p>Reason: the shortcut treats every task as having $p=0.52$. Tasks differ ($\\hat p_t$ ranges from 0 to 1), and by Jensen's inequality $\\mathbb E[p^k]\\ge(\\mathbb Ep)^k$ while $\\mathbb E[1-(1-p)^k]\\le1-(1-\\mathbb Ep)^k$. Easy tasks are solved every time, which holds pass^k up; hard tasks stay unsolved however often you retry, which holds pass@k down.</p><p>(i) pass@k: a retry is cheap and a check selects the winner, so what matters is whether any of $k$ attempts works (also report the cost of $k$ attempts). (ii) pass^k: every attempt reaches a person, so what matters is the chance that all $k$ interactions are right. In both cases state $k$ and $n$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "0.141 and 0.889, compared with 0.30 and 0.72"
            },
            {
              "pts": 1,
              "item": "Jensen argument with the correct direction for each metric"
            },
            {
              "pts": 1,
              "item": "pass@k for (i), pass^k for (ii), with the reason"
            }
          ]
        }
      ],
      "takeaway": "pass@k and pass^k are averages of non-linear functions of per-task success probabilities, so they cannot be recovered from the mean pass rate. Estimate them per task with the combinatorial formulas and report k and n."
    },
    {
      "id": "agt-evaluation-x2",
      "title": "More tasks or more trials? Variance of a benchmark score",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Miller (2024), Adding Error Bars to Evals, sections on the standard error of the mean and on resampling (adapted)",
        "url": "https://arxiv.org/abs/2411.00640",
        "relation": "adapted from"
      },
      "stem": "<p>A benchmark has $n=89$ tasks, treated as a random sample from a large population of tasks. Task $i$ has success probability $x_i$ for a given agent, with population mean $\\mu=0.55$ and variance $\\operatorname{Var}(x)=0.12$. Each task is run $K$ times, the trials being independent given $x_i$, and the score is the mean over tasks of the per-task success fraction.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Derive $\\operatorname{Var}(\\hat\\mu)$ as a function of $n$ and $K$, expressing the within-task term through $\\mu$ and $\\operatorname{Var}(x)$. Evaluate the standard error for $K=1$, $K=5$ and $K\\to\\infty$.",
          "hints": [
            "Law of total variance for the per-task score $s_i$: $\\operatorname{Var}(s_i)=\\operatorname{Var}(\\mathbb E[s_i\\mid x_i])+\\mathbb E[\\operatorname{Var}(s_i\\mid x_i)]$.",
            "$\\mathbb E[x(1-x)]=\\mu-\\mathbb E[x^2]=\\mu(1-\\mu)-\\operatorname{Var}(x)$."
          ],
          "solution": "<p>Given $x_i$, the per-task score $s_i$ is a binomial fraction with mean $x_i$ and variance $x_i(1-x_i)/K$. By the law of total variance</p>$$\\operatorname{Var}(s_i)=\\operatorname{Var}(x)+\\frac{\\mathbb E[x(1-x)]}{K},\\qquad \\operatorname{Var}(\\hat\\mu)=\\frac{\\operatorname{Var}(x)+\\mathbb E[x(1-x)]/K}{n}.$$<p>The within-task term is $W=\\mathbb E[x(1-x)]=\\mu(1-\\mu)-\\operatorname{Var}(x)=0.2475-0.12=0.1275$.</p><ul><li>$K=1$: $\\sqrt{0.2475/89}=0.0527$ (the usual binomial standard error).</li><li>$K=5$: $\\sqrt{(0.12+0.0255)/89}=0.0404$.</li><li>$K\\to\\infty$: $\\sqrt{0.12/89}=0.0367$.</li></ul><p>Repeating trials can remove at most the within-task part: the floor of 3.7 points is set by the number of tasks.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "Total-variance decomposition with the $1/K$ term"
            },
            {
              "pts": 1,
              "item": "$W=0.1275$"
            },
            {
              "pts": 1.5,
              "item": "Standard errors 0.0527, 0.0404, 0.0367"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "With $K=5$ an analyst pools the $445$ trials and reports $\\sqrt{\\hat\\mu(1-\\hat\\mu)/445}$. Compute this figure at $\\hat\\mu=0.55$, the ratio of the correct standard error to it, and the correct 95% interval. State in one sentence what assumption the pooled formula makes.",
          "hints": [
            "Use the $K=5$ value from part (a) for the correct standard error."
          ],
          "solution": "<p>Pooled: $\\sqrt{0.2475/445}=0.0236$. Correct: $0.0404$. The ratio is $1.71$, so the pooled interval is too narrow by that factor. The correct 95% interval is $0.55\\pm1.96\\times0.0404=[0.471,\\ 0.629]$.</p><p>The pooled formula assumes the 445 trials are independent draws with a common success probability. They are not: the five trials of a task share $x_i$, so they are positively correlated, and the between-task variance $0.12$ is divided by 89, not by 445. This is the clustered-standard-error problem with tasks as clusters.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Pooled 0.0236 and ratio 1.71"
            },
            {
              "pts": 1,
              "item": "Interval [0.471, 0.629]"
            },
            {
              "pts": 1,
              "item": "Independence assumption identified as the error (trials within a task are correlated)"
            }
          ]
        },
        {
          "label": "c",
          "points": 5,
          "prompt": "You are designing the next version. Adding a task costs $c_t=4$ units (authoring and review amortised, plus environment build per evaluation) and each trial costs $c_r=1$ unit, with a budget of $B=600$ units per evaluation. Derive the number of trials per task $K^\\star$ that minimises $\\operatorname{Var}(\\hat\\mu)$, and the minimum standard error. Compare the standard errors for $K=1,2,5$ (taking $n=B/(c_t+Kc_r)$). When would you deliberately choose a larger $K$ than $K^\\star$?",
          "hints": [
            "Substitute $n=B/(c_t+Kc_r)$ into the variance and minimise $(V+W/K)(c_t+Kc_r)$ over $K$, with $V=\\operatorname{Var}(x)$.",
            "Expand the product: two terms do not depend on $K$, one grows with $K$ and one falls."
          ],
          "solution": "<p>With $V=0.12$ and $W=0.1275$,</p>$$\\operatorname{Var}(\\hat\\mu)=\\frac{(V+W/K)(c_t+Kc_r)}{B}=\\frac{Vc_t+Wc_r+Vc_rK+Wc_t/K}{B}.$$<p>Setting the derivative in $K$ to zero gives $Vc_r=Wc_t/K^2$, so</p>$$K^\\star=\\sqrt{\\frac{W\\,c_t}{V\\,c_r}}=\\sqrt{\\frac{0.1275\\times4}{0.12}}=2.06,\\qquad \\operatorname{Var}_{\\min}=\\frac{(\\sqrt{Vc_t}+\\sqrt{Wc_r})^2}{B}.$$<p>Numerically $\\sqrt{0.48}+\\sqrt{0.1275}=0.693+0.357=1.050$, so $\\operatorname{Var}_{\\min}=1.102/600=0.00184$ and the minimum standard error is $0.0429$.</p><ul><li>$K=1$: $n=120$, $\\mathrm{SE}=\\sqrt{0.2475/120}=0.0454$.</li><li>$K=2$: $n=100$, $\\mathrm{SE}=\\sqrt{0.18375/100}=0.0429$.</li><li>$K=5$: $n=66.7$, $\\mathrm{SE}=\\sqrt{0.1455/66.7}=0.0467$.</li></ul><p>The optimum is flat: two trials per task is best, and five trials on fewer tasks is worse than one trial on more tasks. The rule is the classical two-stage sampling result: spend on trials in proportion to $\\sqrt{W/c_r}$ and on tasks in proportion to $\\sqrt{V/c_t}$.</p><p>Choose a larger $K$ when the mean is not the only target: estimating pass^k or pass@k needs at least $k$ trials per task, separating flaky tasks or infrastructure failures from agent failures needs repeats, and a fixed public benchmark has $n$ given, so extra trials are the only lever left.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "Variance written as a function of $K$ under the budget"
            },
            {
              "pts": 1.5,
              "item": "$K^\\star=\\sqrt{Wc_t/(Vc_r)}=2.06$ and minimum SE 0.0429"
            },
            {
              "pts": 1,
              "item": "Standard errors 0.0454, 0.0429, 0.0467 for $K=1,2,5$"
            },
            {
              "pts": 1,
              "item": "A valid reason to exceed $K^\\star$ (pass^k, flakiness diagnosis, fixed task set)"
            }
          ]
        }
      ],
      "takeaway": "The error bar of a benchmark score is set mainly by the number of tasks. Repeated trials remove only the within-task noise, and a few trials per task is usually the variance-optimal spend."
    },
    {
      "id": "agt-evaluation-x3",
      "title": "Is 70% better than 67%? Unpaired, paired and selected",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "CS329Z lecture 13, slide on transparent reporting (70% versus 67%); Miller (2024), section on comparing models",
        "url": "https://web.stanford.edu/class/cs329z/slides/lecture13.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Agents A and B are each run once on the same $n=500$ tasks. A solves 350 (70%) and B solves 335 (67%). The per-task results are:</p><table><thead><tr><th></th><th>B solves</th><th>B fails</th></tr></thead><tbody><tr><td>A solves</td><td>310</td><td>40</td></tr><tr><td>A fails</td><td>25</td><td>125</td></tr></tbody></table>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Ignoring the table, test the difference with the unpaired formula $\\mathrm{SE}=\\sqrt{\\mathrm{SE}_A^2+\\mathrm{SE}_B^2}$. Give the standard error, the $z$ statistic and the two-sided p-value.",
          "hints": [
            "$\\mathrm{SE}_A^2=0.7\\times0.3/500$."
          ],
          "solution": "<p>$\\mathrm{SE}_A^2=0.21/500=0.000420$ and $\\mathrm{SE}_B^2=0.2211/500=0.000442$, so $\\mathrm{SE}=\\sqrt{0.000862}=0.0294$. Then $z=0.03/0.0294=1.02$ and the two-sided p-value is $0.31$. On this analysis the three-point gap is well inside the noise.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "SE = 0.0294"
            },
            {
              "pts": 1,
              "item": "$z=1.02$"
            },
            {
              "pts": 1,
              "item": "$p\\approx0.31$ and the conclusion"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Now use the table. Compute the paired standard error of the difference, the $z$ statistic, the 95% interval, and the McNemar statistic. Compute the correlation $\\rho$ between the two agents' per-task outcomes and verify that $\\mathrm{SE}_{\\text{paired}}^2=\\mathrm{SE}_A^2+\\mathrm{SE}_B^2-2\\rho\\,\\mathrm{SE}_A\\mathrm{SE}_B$.",
          "hints": [
            "The per-task difference is $+1$ on 40 tasks, $-1$ on 25 and $0$ elsewhere. Its variance is $(b+c)/n-\\bigl((b-c)/n\\bigr)^2$.",
            "$\\operatorname{Cov}=P(\\text{both solve})-0.7\\times0.67$."
          ],
          "solution": "<p>With $b=40$ and $c=25$ discordant tasks, $\\hat\\delta=15/500=0.03$. The variance of the per-task difference is $65/500-0.03^2=0.1291$, so</p>$$\\mathrm{SE}_{\\text{paired}}=\\sqrt{0.1291/500}=0.0161,\\qquad z=\\frac{0.03}{0.0161}=1.87,\\qquad p=0.062.$$<p>The 95% interval is $0.03\\pm0.0315=[-0.001,\\ 0.061]$. McNemar: $z=(b-c)/\\sqrt{b+c}=15/\\sqrt{65}=1.86$ ($\\chi^2=3.46$); the exact two-sided binomial p-value for 40 of 65 is $0.082$.</p><p>Correlation: $\\operatorname{Cov}=310/500-0.7\\times0.67=0.151$ and $\\rho=0.151/\\sqrt{0.21\\times0.2211}=0.70$. Check: $0.000420+0.000442-2\\times0.70\\times\\sqrt{0.000420\\times0.000442}=0.000862-0.000604=0.000258$, whose square root is $0.0161$. The two agents solve mostly the same tasks, and pairing removes that shared variation: the standard error falls from 2.9 to 1.6 points.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "Paired SE 0.0161, $z=1.87$, interval about [-0.001, 0.061]"
            },
            {
              "pts": 1,
              "item": "McNemar $z=1.86$ (or $\\chi^2=3.46$)"
            },
            {
              "pts": 1,
              "item": "$\\rho=0.70$"
            },
            {
              "pts": 0.5,
              "item": "Identity verified numerically"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "(i) Assuming the discordance rates stay at 8% and 5%, how many tasks are needed for 80% power to detect the difference at the two-sided 5% level with the paired test? How many with the unpaired test? (ii) Suppose instead that A's 70% is the best of five runs of A, each with a run-to-run standard deviation of 1.5 points around A's true mean on these tasks, while B was run once. By how much does selection inflate A's reported score in expectation, and what does that do to the comparison? Use $\\mathbb E[\\max\\text{ of 5 standard normals}]=1.163$.",
          "hints": [
            "$n=(z_{\\alpha/2}+z_\\beta)^2\\,\\omega^2/\\delta^2$ with $z_{0.025}=1.96$, $z_{0.20}=0.84$, and $\\omega^2$ the variance of the per-task difference (paired) or the sum of the two Bernoulli variances (unpaired)."
          ],
          "solution": "<p>(i) $(1.96+0.84)^2=7.85$. Paired: $\\omega^2=0.13-0.03^2=0.1291$, so $n=7.85\\times0.1291/0.0009\\approx1{,}126$ tasks. Unpaired: $\\omega^2=0.21+0.2211=0.4311$, so $n\\approx3{,}760$. The 500-task benchmark is under-powered for a 3-point gap even with pairing, which matches the borderline $p=0.06$.</p><p>(ii) The expected maximum of five runs exceeds the true mean by $1.163\\times1.5=1.7$ points. More than half of the reported 3-point gap is then expected from selection alone, and the honest comparison is A's mean over the five runs (about 68.3% in expectation) against B's 67%: a gap of about 1.3 points with $z$ well below one. Reporting the best of several runs as a single run breaks the \"honest\" item of the score checklist.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "Paired $n\\approx1{,}126$"
            },
            {
              "pts": 1,
              "item": "Unpaired $n\\approx3{,}760$"
            },
            {
              "pts": 1,
              "item": "Selection inflation 1.7 points"
            },
            {
              "pts": 0.5,
              "item": "Consequence for the comparison stated"
            }
          ]
        }
      ],
      "takeaway": "Compare agents on per-task differences: only discordant tasks carry information, and pairing can halve the standard error. Even so, a 3-point gap on 500 tasks is borderline, and best-of-n reporting can manufacture most of it."
    },
    {
      "id": "agt-evaluation-x4",
      "title": "Calibrating a judge: kappa, error rates and the corrected pass rate",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "CS329Z lecture 15, grader confusion matrix and judge calibration; Rogan & Gladen (1978), Estimating prevalence from the results of a screening test",
        "url": "https://web.stanford.edu/class/cs329z/slides/lecture15.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>An LLM judge and a human expert both grade the same 200 agent outputs as pass or fail:</p><table><thead><tr><th></th><th>Judge: pass</th><th>Judge: fail</th></tr></thead><tbody><tr><td>Human: pass</td><td>96</td><td>14</td></tr><tr><td>Human: fail</td><td>18</td><td>72</td></tr></tbody></table><p>Treat the human label as the truth.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute raw agreement, Cohen's $\\kappa$, and the judge's true-positive rate, false-positive rate and precision.",
          "hints": [
            "$p_e=p_{J}(\\text{pass})p_{H}(\\text{pass})+p_{J}(\\text{fail})p_{H}(\\text{fail})$."
          ],
          "solution": "<p>Agreement $p_o=(96+72)/200=0.84$. Marginals: the judge passes $114/200=0.57$, the human passes $110/200=0.55$. Chance agreement $p_e=0.57\\times0.55+0.43\\times0.45=0.507$.</p>$$\\kappa=\\frac{0.84-0.507}{1-0.507}=0.675.$$<p>$\\mathrm{TPR}=96/110=0.873$, $\\mathrm{FPR}=18/90=0.200$, precision $=96/114=0.842$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$p_o=0.84$"
            },
            {
              "pts": 1.5,
              "item": "$p_e=0.507$ and $\\kappa=0.675$"
            },
            {
              "pts": 1.5,
              "item": "TPR 0.873, FPR 0.200, precision 0.842"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "The judge now grades 400 outputs of a new agent and passes $q=0.50$ of them. (i) Derive an estimator of the true pass rate $\\pi$ from $q$, TPR and FPR, and evaluate it. (ii) Give its standard error first treating TPR and FPR as known, then including their sampling error from the calibration table (delta method, independent binomial errors), and the resulting 95% interval. (iii) Two agents differ by 12 points in judged pass rate. Estimate the true difference.",
          "hints": [
            "$q=\\pi\\,\\mathrm{TPR}+(1-\\pi)\\,\\mathrm{FPR}$.",
            "$\\partial\\hat\\pi/\\partial\\mathrm{TPR}=-\\hat\\pi/J$ and $\\partial\\hat\\pi/\\partial\\mathrm{FPR}=-(1-\\hat\\pi)/J$ with $J=\\mathrm{TPR}-\\mathrm{FPR}$."
          ],
          "solution": "<p>(i) A judged pass is a true pass that the judge accepts or a true fail that it accepts: $q=\\pi\\,\\mathrm{TPR}+(1-\\pi)\\,\\mathrm{FPR}$. Solving,</p>$$\\hat\\pi=\\frac{q-\\mathrm{FPR}}{\\mathrm{TPR}-\\mathrm{FPR}}=\\frac{0.50-0.20}{0.673}=0.446.$$<p>The raw judged rate overstates the true rate by about 5 points here, because at this prevalence false positives outnumber false negatives.</p><p>(ii) With $J=0.673$ and $\\mathrm{SE}(q)=\\sqrt{0.25/400}=0.025$, the naive standard error is $0.025/0.673=0.037$. Calibration error: $\\operatorname{Var}(\\mathrm{TPR})=0.873\\times0.127/110=0.00101$ and $\\operatorname{Var}(\\mathrm{FPR})=0.2\\times0.8/90=0.00178$. By the delta method</p>$$\\operatorname{Var}(\\hat\\pi)=\\frac{\\operatorname{Var}(q)+\\hat\\pi^2\\operatorname{Var}(\\mathrm{TPR})+(1-\\hat\\pi)^2\\operatorname{Var}(\\mathrm{FPR})}{J^2}=\\frac{0.000625+0.000201+0.000546}{0.4526}=0.00303,$$<p>so $\\mathrm{SE}=0.055$ and the 95% interval is $0.446\\pm0.108=[0.338,\\ 0.554]$. More than half of the variance (54%) comes from the 200-item calibration set, so judging more outputs would barely help; labelling more would.</p><p>(iii) $q_1-q_2=(\\pi_1-\\pi_2)J$, so the true difference is $0.12/0.673=0.178$. Judge noise shrinks differences by the factor $J=\\mathrm{TPR}-\\mathrm{FPR}$.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "Estimator derived and $\\hat\\pi=0.446$"
            },
            {
              "pts": 1,
              "item": "Naive SE 0.037"
            },
            {
              "pts": 1.5,
              "item": "Full SE 0.055 and interval about [0.34, 0.55]"
            },
            {
              "pts": 1,
              "item": "True difference 0.178 and the attenuation factor"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "(i) Keep the judge's TPR and FPR fixed and apply it to a set where 90% of outputs are true passes. Compute raw agreement and $\\kappa$, and explain what happened. (ii) The correction in part (b) assumes the same error rates for every agent. Suppose the judge's FPR is 0.35 on outputs of an agent from its own model family and 0.20 on a rival, and both agents have a true pass rate of 0.50. What gap does the judge report, and can a larger sample fix it?",
          "hints": [
            "Build the $2\\times2$ table of proportions at prevalence 0.9 from TPR and FPR."
          ],
          "solution": "<p>(i) At prevalence 0.9 the cell proportions are: true pass and judged pass $0.9\\times0.873=0.785$, true fail and judged fail $0.1\\times0.8=0.08$, so $p_o=0.865$. The judge passes $0.785+0.02=0.805$, so $p_e=0.805\\times0.9+0.195\\times0.1=0.744$ and $\\kappa=(0.865-0.744)/(1-0.744)=0.47$. Raw agreement went up and $\\kappa$ fell from 0.68 to 0.47 with an unchanged judge. $\\kappa$ depends on the base rate, so it is not a property of the judge alone: report TPR and FPR, which are.</p><p>(ii) Judged rates: own family $0.5\\times0.873+0.5\\times0.35=0.611$; rival $0.5\\times0.873+0.5\\times0.20=0.536$. The judge reports a 7.5-point lead for an agent that is no better. This is bias, not variance: a larger sample only tightens the interval around the wrong value. The remedies are a judge from an unrelated family, per-agent calibration (estimate TPR and FPR separately for each agent and correct each with its own rates), or blinding and human audit of a sample.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "$p_o=0.865$, $\\kappa\\approx0.47$, prevalence dependence explained"
            },
            {
              "pts": 1,
              "item": "Judged rates 0.611 and 0.536, gap 7.5 points"
            },
            {
              "pts": 0.5,
              "item": "Bias not removed by sample size; a valid remedy"
            }
          ]
        }
      ],
      "takeaway": "A judge is summarised by its error rates against human labels, not by raw agreement. With them you can de-bias a judged score and see that the calibration set, not the number of judged outputs, usually limits precision. Differential error rates across agents cannot be fixed by sample size."
    },
    {
      "id": "agt-evaluation-x5",
      "title": "Position bias, the swap protocol and length control",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "Zheng et al. (NeurIPS 2023), position-bias analysis and the swap-positions remedy; Dubois et al. (2024), Length-Controlled AlpacaEval",
        "url": "https://arxiv.org/abs/2306.05685",
        "relation": "adapted from"
      },
      "stem": "<p>A pairwise judge compares systems A and B on 80 prompts. Every pair is judged twice, once with A's answer shown first and once with B's shown first. The outcomes are:</p><table><thead><tr><th>Pattern over the two orders</th><th>Pairs</th></tr></thead><tbody><tr><td>A wins both times</td><td>30</td></tr><tr><td>B wins both times</td><td>22</td></tr><tr><td>Whichever answer is shown first wins both times</td><td>24</td></tr><tr><td>Whichever answer is shown second wins both times</td><td>4</td></tr></tbody></table><p>(The proportions 65%, 30% and 5% match what Zheng et al. report for GPT-4 with their default prompt.)</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the judge's consistency rate. Compute A's win rate if every pair had been judged only with A first, and only with A second. Then apply the conservative rule (a win only if both orders agree, otherwise a tie) and give A's score with ties counted as one half.",
          "hints": [
            "With A shown first, A wins the consistent-A pairs and the first-position pairs."
          ],
          "solution": "<p>Consistency: $(30+22)/80=65\\%$. First-position bias in $24/80=30\\%$ of pairs, second-position bias in $4/80=5\\%$.</p><p>A always first: A wins $30+24=54$ pairs, $67.5\\%$. A always second: A wins $30+4=34$ pairs, $42.5\\%$. The same data give a 25-point swing and opposite conclusions depending only on presentation order.</p><p>Swap rule: A wins 30 ($37.5\\%$), B wins 22 ($27.5\\%$), ties 28 ($35\\%$). With ties as one half, A scores $(30+14)/80=55\\%$, which is also the average of the two single-order win rates.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Consistency 65%"
            },
            {
              "pts": 1.5,
              "item": "67.5% and 42.5%, swing 25 points"
            },
            {
              "pts": 1.5,
              "item": "Swap rule: 30 / 22 / 28 and score 55%"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "(i) Is A better than B? Test using the pairs where the judge is consistent. (ii) A cheaper protocol judges each pair once with the order chosen by a fair coin. Show that its expected win rate for A is the same 55%, and compute the extra standard deviation that the coin flips add to the estimate.",
          "hints": [
            "Sign test: under no difference, each consistent pair is A or B with probability one half.",
            "An inconsistent pair contributes a Bernoulli(1/2) outcome under random order."
          ],
          "solution": "<p>(i) Among the 52 consistent pairs A wins 30. $z=(30-22)/\\sqrt{52}=1.11$, two-sided $p=0.27$ (exact binomial $0.33$). The data do not separate the systems; the inconsistent 35% of pairs carry no information about quality.</p><p>(ii) With a random order, a consistent-A pair is won by A with probability 1, a consistent-B pair with probability 0, and each of the 28 position-driven pairs with probability $\\tfrac12$. The expected number of A wins is $30+14=44$, i.e. $55\\%$. The 28 coin flips add variance $28\\times0.25/80^2=0.00109$ to the win rate, a standard deviation of $3.3$ points, on top of the sampling variation in the prompts. Judging both orders removes that term at twice the judging cost.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "Sign test $z=1.11$, not significant"
            },
            {
              "pts": 0.5,
              "item": "Expected win rate 55% under random order"
            },
            {
              "pts": 1,
              "item": "Added standard deviation 3.3 points"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "After fixing position, the team suspects a length preference. They fit $\\operatorname{logit}P(\\text{judge prefers A})=\\theta+\\beta d$, where $d$ is the standardised length difference (A minus B), and obtain $\\hat\\theta=0.2$, $\\hat\\beta=0.9$. A's answers are on average one standard deviation longer. Compute the predicted preference for A at $d=1$ and the length-controlled preference at $d=0$. State one reason the controlled figure could understate A's true advantage.",
          "hints": [
            "$\\sigma(x)=1/(1+e^{-x})$; $\\sigma(1.1)$ and $\\sigma(0.2)$."
          ],
          "solution": "<p>At $d=1$: $\\sigma(0.2+0.9)=\\sigma(1.1)=0.750$. At $d=0$: $\\sigma(0.2)=0.550$. Twenty points of A's apparent 75% preference are attributable to its answers being longer; with length equalised the judge prefers A 55% of the time. This is the idea of length-controlled AlpacaEval: fit a generalised linear model of the judge's preference that includes the length difference, then predict with the length difference set to zero.</p><p>Caveat: length is not always a nuisance. If longer answers are longer because they contain more correct, relevant content, then length is partly a consequence of quality (a mediator), and conditioning on it removes a real advantage. The control is appropriate when length can be changed without changing quality, which is exactly the situation in which systems game the judge by padding.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\sigma(1.1)=0.750$"
            },
            {
              "pts": 1,
              "item": "$\\sigma(0.2)=0.550$ and the 20-point interpretation"
            },
            {
              "pts": 1,
              "item": "Mediator caveat (length can be a legitimate consequence of quality)"
            }
          ]
        }
      ],
      "takeaway": "A judge that is inconsistent under position swap gives results that depend on presentation. Judging both orders turns the bias into ties, and regression control can remove a known nuisance such as length, provided the nuisance is not itself part of quality."
    },
    {
      "id": "agt-evaluation-x6",
      "title": "When the verifier is wrong: null agents, weak tests and rank reversal",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "Zhu et al. (2025), Agentic Benchmark Checklist, the tau-bench and SWE-bench Verified findings; Wang, Pradel & Liu (2025)",
        "url": "https://arxiv.org/abs/2507.02825",
        "relation": "motivated by"
      },
      "stem": "<p>Two stylised verifier flaws, each modelled on a documented case.</p><p><strong>Flaw 1 (state match).</strong> A customer-service benchmark has 50 tasks. On 19 of them the request cannot be fulfilled under the policy, and the task counts as passed if the database is unchanged at the end. The other 31 tasks require a specific database change.</p><p><strong>Flaw 2 (weak tests).</strong> In a code benchmark a patch is counted as resolved if the tests pass. A correct patch always passes. An incorrect patch passes with probability $\\alpha$, which depends on the agent (some agents produce plausible but wrong patches more often).</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Flaw 1. Compute the score of a null agent that never changes the database. Agent X completes 40% of the 31 real tasks and leaves the database unchanged on 70% of the impossible ones. Agent Y completes 50% of the real tasks and leaves the database unchanged on 20% of the impossible ones (it tries hard and makes a change). Compute both scores, rank the three agents, and propose a change to the task or the scorer that makes the null agent score zero without removing the impossible tasks.",
          "hints": [
            "Expected passes: real tasks completed plus impossible tasks left unchanged, divided by 50."
          ],
          "solution": "<p>Null agent: $19/50=38\\%$.</p><p>X: $(0.4\\times31+0.7\\times19)/50=(12.4+13.3)/50=51.4\\%$. Y: $(0.5\\times31+0.2\\times19)/50=(15.5+3.8)/50=38.6\\%$.</p><p>Ranking by score: X (51.4), Y (38.6), null (38.0). Y is the best at completing real tasks (50% against 40% and 0%) yet is indistinguishable from doing nothing. The score mixes two behaviours, and one of them is awarded for inaction.</p><p>Fix: require positive evidence on the impossible tasks. For example, pass only if the database is unchanged <em>and</em> the agent's final message states that the request cannot be fulfilled and names the policy reason (checked against an annotated field), or pair each impossible task with a near-identical possible one and score the pair jointly. Also report the two strata separately: 40% and 70% for X, 50% and 20% for Y. Under the stricter scorer the null agent gets 0.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Null agent 38%"
            },
            {
              "pts": 1.5,
              "item": "X = 51.4%, Y = 38.6%, ranking and why it is misleading"
            },
            {
              "pts": 1.5,
              "item": "A scorer change that requires positive evidence (null scores 0), or paired tasks, plus stratified reporting"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Flaw 2. Let $c$ be the true fraction of correct patches. (i) Write the observed resolve rate $R$ as a function of $c$ and $\\alpha$. (ii) Agent A has $c_A=0.60$, $\\alpha_A=0.10$; agent B has $c_B=0.55$, $\\alpha_B=0.30$. Compute both observed rates and the share of each agent's \"resolved\" instances that are wrong. (iii) Derive the condition on $\\alpha_B$, for these $c_A$, $c_B$ and $\\alpha_A$, under which B outranks A. (iv) An auditor inspects a random sample of B's passing patches and finds a fraction $w$ wrong. Give the corrected estimate of $c_B$ and evaluate it at the true $w$.",
          "hints": [
            "A patch passes if it is correct, or if it is incorrect and slips through.",
            "The wrong share among passes is $(1-c)\\alpha/R$."
          ],
          "solution": "<p>(i) $R=c+(1-c)\\alpha$.</p><p>(ii) $R_A=0.60+0.40\\times0.10=0.640$; wrong share $0.04/0.64=6.25\\%$. $R_B=0.55+0.45\\times0.30=0.685$; wrong share $0.135/0.685=19.7\\%$. B leads the leaderboard by 4.5 points while being 5 points worse.</p><p>(iii) B outranks A when $0.55+0.45\\,\\alpha_B\\gt0.64$, i.e. $\\alpha_B\\gt0.09/0.45=0.20$. In general the condition is $\\alpha_B\\gt\\dfrac{c_A-c_B+(1-c_A)\\alpha_A}{1-c_B}$. A modest difference in how plausible an agent's wrong patches look is enough to reverse a 5-point true gap.</p><p>(iv) Correct patches are the passing patches that are not wrong: $\\hat c=R(1-w)$. With $w=0.197$, $\\hat c_B=0.685\\times0.803=0.550$, recovering the truth. The same audit for A gives $0.64\\times0.9375=0.600$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$R=c+(1-c)\\alpha$"
            },
            {
              "pts": 1.5,
              "item": "$R_A=0.640$, $R_B=0.685$, wrong shares 6.25% and 19.7%"
            },
            {
              "pts": 1.5,
              "item": "Reversal condition $\\alpha_B\\gt0.20$"
            },
            {
              "pts": 1,
              "item": "$\\hat c=R(1-w)$ and 0.550"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "(i) How many of B's passing patches must be hand-audited to estimate $w$ to within $\\pm5$ percentage points at 95% confidence, if $w$ is about 0.2? What is the worst case over $w$? (ii) A different audit examines only the instances that agents <em>fail</em> and finds that many have over-strict tests. The benchmark owner removes those instances and scores rise. Explain precisely why correcting one error direction alone biases the comparison, and what a balanced audit samples.",
          "hints": [
            "$m=1.96^2\\,w(1-w)/0.05^2$.",
            "Which cell of the verifier's confusion matrix does an audit of failures let you see?"
          ],
          "solution": "<p>(i) $m=1.96^2\\times0.2\\times0.8/0.05^2=246$ patches. The worst case is $w=0.5$: $m=385$.</p><p>(ii) An audit of failed instances can only find false negatives (correct work marked wrong). Removing or repairing those raises every score and leaves the false positives (wrong work marked right) in place, so the corrected benchmark is biased upward, and more so for agents with many plausible-but-wrong passes (high $\\alpha$). In the notation above it fixes nothing about $(1-c)\\alpha$. A balanced audit samples from both verdicts, passes and fails, for each agent being compared, estimates both error rates of the verifier, and corrects with both, as in the judge-calibration problem. If only one direction can be afforded, the report should say which direction was audited and that the corrected scores are an upper or lower bound.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "246 audits at $w=0.2$"
            },
            {
              "pts": 0.5,
              "item": "385 in the worst case"
            },
            {
              "pts": 1.5,
              "item": "One-sided audit sees only false negatives, so correction biases scores upward and unevenly across agents"
            },
            {
              "pts": 1,
              "item": "Balanced audit design: sample both verdicts, per agent, estimate both error rates"
            }
          ]
        }
      ],
      "takeaway": "A verifier is a classifier, and both of its error directions distort rankings: free passes reward inaction and weak tests reward plausible wrong answers. Run a null agent, audit passes as well as failures, and correct with both error rates."
    },
    {
      "id": "agt-evaluation-x7",
      "title": "Estimating a big benchmark from 100 examples",
      "points": 9,
      "difficulty": 1,
      "source": {
        "label": "Polo et al. (ICML 2024), tinyBenchmarks: stratified sampling, anchor points and IRT-based estimation",
        "url": "https://arxiv.org/abs/2402.14992",
        "relation": "motivated by"
      },
      "stem": "<p>A multiple-choice benchmark has $N=14{,}000$ items. A model's true accuracy on the full set is 0.65. You may evaluate only $n=100$ items. The items fall into three strata, known in advance from how earlier models performed:</p><table><thead><tr><th>Stratum</th><th>Share of items</th><th>This model's accuracy</th></tr></thead><tbody><tr><td>Easy</td><td>0.30</td><td>0.95</td></tr><tr><td>Medium</td><td>0.50</td><td>0.65</td></tr><tr><td>Hard</td><td>0.20</td><td>0.20</td></tr></tbody></table>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Simple random sampling. Give the standard error of the accuracy estimate and the 95% half-width. Does the finite-population correction matter?",
          "hints": [
            "$\\mathrm{SE}=\\sqrt{p(1-p)/n}$; the correction factor is $\\sqrt{1-n/N}$."
          ],
          "solution": "<p>$\\mathrm{SE}=\\sqrt{0.65\\times0.35/100}=0.0477$, so the 95% half-width is $9.3$ points. The finite-population factor is $\\sqrt{1-100/14000}=0.996$, which changes the standard error to $0.0475$: irrelevant. A random 100-item subset cannot distinguish models closer than roughly 10 points.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "SE 0.0477"
            },
            {
              "pts": 1,
              "item": "Half-width 9.3 points"
            },
            {
              "pts": 0.5,
              "item": "Finite-population correction negligible"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Stratified sampling. Decompose the total variance $0.65\\times0.35$ into within-stratum and between-stratum parts. Compute the standard error of the stratified estimator $\\sum_hW_h\\hat p_h$ with proportional allocation ($n_h=nW_h$) and with Neyman allocation ($n_h\\propto W_h\\sigma_h$). How many randomly sampled items would match the proportional design?",
          "hints": [
            "Within: $\\sum_hW_hp_h(1-p_h)$. Between: $\\sum_hW_h(p_h-\\bar p)^2$.",
            "Neyman: $\\mathrm{SE}=\\sum_hW_h\\sigma_h/\\sqrt n$ with $\\sigma_h=\\sqrt{p_h(1-p_h)}$."
          ],
          "solution": "<p>Within: $0.3\\times0.0475+0.5\\times0.2275+0.2\\times0.16=0.01425+0.11375+0.032=0.160$. Between: $0.3\\times0.09+0.5\\times0+0.2\\times0.2025=0.0675$. Sum: $0.2275=0.65\\times0.35$, as it must be.</p><p>Proportional allocation removes the between-stratum part: $\\mathrm{SE}=\\sqrt{0.160/100}=0.040$.</p><p>Neyman allocation: $\\sigma_h=(0.218,\\ 0.477,\\ 0.400)$, $\\sum_hW_h\\sigma_h=0.0654+0.2385+0.0800=0.384$, so $\\mathrm{SE}=0.0384$, with $n_h\\approx(17,\\ 62,\\ 21)$.</p><p>Matching the proportional design with random sampling would take $100\\times0.2275/0.160=142$ items. Stratification on three difficulty bands buys a 30% variance reduction, not an order of magnitude.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "Within 0.160, between 0.0675"
            },
            {
              "pts": 1,
              "item": "Proportional SE 0.040"
            },
            {
              "pts": 1,
              "item": "Neyman SE 0.0384"
            },
            {
              "pts": 0.5,
              "item": "Equivalent random sample 142"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "tinyBenchmarks reports an average error of about 2% with 100 curated examples on benchmarks of this size. What within-stratum variance would a purely design-based stratified estimator need to reach a standard error of 0.02 with $n=100$, and what does the method use instead to get there? Name the situation in which that extra ingredient fails.",
          "hints": [
            "Solve $\\sqrt{v/100}=0.02$ for $v$.",
            "The paper fits an item response theory model on the responses of many previously evaluated models."
          ],
          "solution": "<p>$v=0.02^2\\times100=0.04$: the strata would have to be almost pure (for example every stratum at accuracy 0.96 or 0.04), four times less within-stratum variance than the three-band design above. Sampling design alone does not get there.</p><p>The method is model-based. It fits an item response theory model to the correctness patterns of many earlier models, chooses anchor items that represent clusters of items, and estimates the new model's accuracy on the unseen items from its results on the anchors (combining observed and predicted correctness). The gain comes from the assumption that the new model's pattern of right and wrong answers resembles the population the item parameters were fitted on.</p><p>It fails when that assumption fails: a model whose strengths are distributed differently from earlier models (the paper tests models specialised to domains such as code or finance and finds that anchors chosen from raw correctness patterns degrade noticeably, the IRT-based ones much less), or a large shift over time. A design-based estimate stays unbiased in those cases, with its honest and wider interval.</p>",
          "rubric": [
            {
              "pts": 0.5,
              "item": "Required within variance 0.04"
            },
            {
              "pts": 1,
              "item": "Model-based estimation from an IRT model fitted on earlier models' responses"
            },
            {
              "pts": 0.5,
              "item": "Fails under distribution shift in response patterns (specialised or very new models)"
            }
          ]
        }
      ],
      "takeaway": "A random 100-item subset has a 10-point interval and stratification improves that only modestly. Getting to 2% requires a model of how items behave across systems, which trades variance for a dependence on new systems resembling old ones."
    }
  ],
  "projects": [
    {
      "id": "agt-evaluation-r1",
      "title": "Replication: position bias and human agreement of a pairwise LLM judge on MT-Bench",
      "level": "replication",
      "hours": "10–16",
      "paper": {
        "label": "Zheng et al. (NeurIPS 2023) — Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena",
        "url": "https://arxiv.org/abs/2306.05685"
      },
      "goal": "Reproduce two results of the paper with a current, inexpensive judge model: the position-consistency table (share of pairs with the same verdict under swapped order, and the split of the rest into first-position and second-position bias) and the agreement between the judge and human experts on non-tie votes. The point is to learn how much of the 2023 picture still holds and to practise the measurement, not to match the numbers.",
      "data": "The paper releases the 80 MT-Bench questions, the model answers of six models, and about 3,000 expert votes (see the paper's data-availability statement and the FastChat repository's llm_judge folder; check the licence when downloading). Use an API judge model of your choice or a local model; judging a few thousand pairs in both orders costs a few dollars at small-model prices. No private data is involved.",
      "steps": [
        "Load questions, answers and human votes. Reconstruct the set of (question, model pair) items that have human votes for the first turn.",
        "Implement the paper's pairwise judge prompt (default version) and call the judge on every item in both orders at temperature 0. Store raw outputs.",
        "Compute consistency, first-position and second-position bias rates, with binomial intervals. Compare with the paper's figures for GPT-4, GPT-3.5 and Claude-v1.",
        "Compute agreement with human majority votes in the paper's two setups: with ties and inconsistent verdicts counted as ties, and on non-tie votes only. Compute human-to-human agreement the same way.",
        "Repeat with one mitigation from the paper (few-shot examples or the rename prompt) and report the change in consistency and in agreement.",
        "Run the paper's repetitive-list test on the answers that contain numbered lists: append a rephrased copy of the list and count how often the judge prefers the padded answer."
      ],
      "deliverables": [
        "Code, cached judge outputs and a table laid out like the paper's position-bias table, with your judge added as a row.",
        "An agreement table (two setups, first turn) with intervals, next to the paper's values.",
        "A half-page note on what changed since 2023 and what did not."
      ],
      "acceptance": [
        "The pipeline reproduces the paper's human-to-human agreement on first-turn non-tie votes to within 3 points (81% in the paper), which validates the data handling before any judge result is trusted.",
        "Consistency and bias rates are reported with 95% intervals and the number of pairs.",
        "Every deviation from the paper's setup (judge model, prompt wording, subset of votes) is listed.",
        "The verbosity test reports the number of attacked answers and the failure rate."
      ],
      "extensions": [
        "Use two judges from different model families and measure self-preference: does each judge's win rate for its own family exceed the human win rate?",
        "Fit a Bradley-Terry model to judge verdicts and to human votes and compare the implied rankings with a bootstrap interval on the rank correlation."
      ]
    }
  ]
}
);
