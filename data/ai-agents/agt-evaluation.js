LAB.module("ai-agents", {
  "id": "agt-evaluation",
  "order": 6,
  "title": "Evaluating agents",
  "summary": "CS329Z lectures 13, 10 and 15 plus the SWE-bench guest lecture: what an agent benchmark is (task formulation plus evaluation protocol), what makes a benchmark and a score trustworthy, how Terminal-Bench and SWE-bench are built and where their verifiers fail, the three grader families and how to calibrate an LLM judge, and how to report non-deterministic results (pass@k, pass^k, error bars, paired tests). The equity-QR thread: an agent benchmark is a backtest, and the same hygiene applies.",
  "sources": [
    {
      "label": "CS329Z lecture 13 slides — Evaluation fundamentals and benchmark design",
      "url": "https://web.stanford.edu/class/cs329z/slides/lecture13.pdf"
    },
    {
      "label": "CS329Z lecture 10 slides — Terminal-Bench and Harbor (Ryan Marten, Alex Shaw)",
      "url": "https://web.stanford.edu/class/cs329z/slides/lecture10.pdf"
    },
    {
      "label": "CS329Z lecture 15 slides — LLM-as-judge and evaluation infrastructure",
      "url": "https://web.stanford.edu/class/cs329z/slides/lecture15.pdf"
    },
    {
      "label": "Zhu et al. (2025) — Establishing Best Practices for Building Rigorous Agentic Benchmarks",
      "url": "https://arxiv.org/abs/2507.02825"
    },
    {
      "label": "Merrill et al. (ICLR 2026) — Terminal-Bench: Benchmarking Agents on Hard, Realistic Tasks in Command Line Interfaces",
      "url": "https://arxiv.org/abs/2601.11868"
    },
    {
      "label": "Grace, Hadfield, Olivares & De Jonghe (Anthropic, 2026) — Demystifying Evals for AI Agents",
      "url": "https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents"
    },
    {
      "label": "Zheng et al. (NeurIPS 2023) — Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena",
      "url": "https://arxiv.org/abs/2306.05685"
    },
    {
      "label": "Ryan et al. (ICLR 2026) — AutoMetrics: Approximate Human Judgements with Automatically Generated Evaluators",
      "url": "https://arxiv.org/abs/2512.17267"
    },
    {
      "label": "Jimenez et al. (ICLR 2024) — SWE-bench: Can Language Models Resolve Real-World GitHub Issues?",
      "url": "https://arxiv.org/abs/2310.06770"
    },
    {
      "label": "Press (2024) — How to Build Good Language Modeling Benchmarks",
      "url": "https://ofir.io/How-to-Build-Good-Language-Modeling-Benchmarks/"
    },
    {
      "label": "Polo et al. (ICML 2024) — tinyBenchmarks: evaluating LLMs with fewer examples",
      "url": "https://arxiv.org/abs/2402.14992"
    },
    {
      "label": "Miller (2024) — Adding Error Bars to Evals",
      "url": "https://arxiv.org/abs/2411.00640"
    },
    {
      "label": "Yao et al. (2024) — tau-bench (source of pass^k)",
      "url": "https://arxiv.org/abs/2406.12045"
    }
  ],
  "lessons": [
    {
      "id": "agt-evaluation-1",
      "title": "Evaluation fundamentals and benchmark design (CS329Z lecture 13)",
      "minutes": 140,
      "links": [
        {
          "label": "CS329Z lecture 13 slides: Evaluation fundamentals and benchmark design",
          "url": "https://web.stanford.edu/class/cs329z/slides/lecture13.pdf"
        },
        {
          "label": "CS329Z lecture 13 video",
          "url": "https://youtu.be/_iVIugwpiUI"
        },
        {
          "label": "Zhu et al. (2025), Establishing Best Practices for Building Rigorous Agentic Benchmarks",
          "url": "https://arxiv.org/abs/2507.02825"
        },
        {
          "label": "Additional: Press (2024), How to Build Good Language Modeling Benchmarks",
          "url": "https://ofir.io/How-to-Build-Good-Language-Modeling-Benchmarks/"
        },
        {
          "label": "Additional: Polo et al. (ICML 2024), tinyBenchmarks",
          "url": "https://arxiv.org/abs/2402.14992"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The move from <code>response = LM(prompt)</code> benchmarks (exam, chat, safety) to agent benchmarks, where the input is a task plus an environment, the interaction is many action and observation turns, and the thing graded is a trajectory and a changed environment.</li><li>The two-part model of an agent benchmark. <strong>Task formulation</strong>: problem statement, environment, verification. <strong>Evaluation protocol</strong>: attempts per task, how a rollout ends, model settings, fixed or bring-your-own harness, tool and internet access, how runs are aggregated. The protocol is not part of the task, and two numbers produced under different protocols are not comparable.</li><li>The case-study tour (TextWorld to SWE-bench, WebArena, $\\tau$-bench, Terminal-Bench, OSWorld, BrowseComp, Vending-Bench and others). For each one, name the three task components and the verifier's blind spot before the slide does.</li><li>The seven properties of a good benchmark (challenging, natural, discriminative, easy to run, easy to verify, interpretable, durable), the tension between them, and the lifecycle propose, adapt, saturate, replace.</li><li>The last section: what makes a <em>score</em> trustworthy (fair, reproducible, transparent, honest). This is about respecting the protocol, and it is separate from whether the benchmark is good.</li></ul><h3>Predict before you watch</h3><ol><li>Agent A scores 70% and agent B 67% on the same benchmark. Name two additional facts that would make you refuse to call A better. (The lecture's example uses error bars and cost per task.)</li><li>You ran 10 rollouts per task and report the best one as pass@1. Which of the four trust properties does this break, and in which direction is the number biased?</li><li>Zhu et al. audit ten popular agentic benchmarks. How many do you expect to have a task-validity problem, an outcome-validity problem, a reporting problem? Then check: 7, 7 and 10 of 10.</li></ol><h3>Leave with</h3><p>A benchmark number is a measurement of (model, harness, protocol, verifier) jointly. Before reading a leaderboard, ask what a do-nothing agent scores, what an oracle solution scores, and how wide the error bar is.</p><h3>Equity-QR angle</h3><p>This lecture is the backtest-hygiene lecture in other clothes. Task formulation is the strategy definition, the protocol is the simulation assumptions (costs, fill model, universe), and tuning on the test set is in-sample selection. Zhu et al.'s finding that a trivial agent returning empty responses reaches 38% on $\\tau$-bench airline, above a GPT-4o agent, is the agent-eval version of a backtest whose benchmark portfolio you forgot to subtract. Where it misleads: benchmark tasks are sampled from a fixed population, so the error bar covers task sampling and run noise only, and it says nothing about your own task distribution (your data vendors, your code base). Measure, for any agent you plan to use in research: the null-agent score, the spread across at least five seeds, cost per solved task, and the paired difference against your current tool on your own 30 to 50 tasks.</p>"
    },
    {
      "id": "agt-evaluation-2",
      "title": "Terminal-Bench and Harbor: tasks as software (CS329Z lecture 10, guests Ryan Marten and Alex Shaw)",
      "minutes": 130,
      "links": [
        {
          "label": "CS329Z lecture 10 slides: Evaluating agents, Terminal-Bench and Harbor",
          "url": "https://web.stanford.edu/class/cs329z/slides/lecture10.pdf"
        },
        {
          "label": "CS329Z lecture 10 video",
          "url": "https://youtu.be/7GW-9ug2nvw"
        },
        {
          "label": "Terminal-Bench site (leaderboard, tasks, how to run)",
          "url": "https://www.tbench.ai/"
        },
        {
          "label": "Merrill et al. (ICLR 2026), Terminal-Bench: Benchmarking Agents on Hard, Realistic Tasks in Command Line Interfaces",
          "url": "https://arxiv.org/abs/2601.11868"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The framing: classic software is deductive (rules plus inputs give outputs), machine learning is inductive (inputs plus outputs give rules), and agent development is inductive too. The evaluation set, not the code, becomes the source of truth, so somebody has to play the role the specification writer used to play.</li><li>The anatomy of a task directory: instruction, environment (Dockerfile), tests, and a reference solution. Each has its own failure mode. Instructions must be fully specified yet natural, environments should use real services over mocks and pin network dependencies, verifiers should map one-to-one onto requirements in the instruction.</li><li>Verifiers treated as classifiers with a confusion matrix. A false positive is a reward hack or an under-tested requirement; a false negative is an over-strict test that rejects a valid solution.</li><li>Reward-hacking defences: lock down the agent environment, run the verifier in an isolated environment on the produced artifact, and never let agent code execute where the tests live.</li><li>Task QA as a pipeline (static checks, an oracle agent that must pass, frontier agents, cheat agents, an agent judge reading trajectories) and the idea that tasks are software with bugs, so a benchmark needs CI, issue reports and versioning. Notice which kind of change bumps which part of the version (agent environment, verifier, metadata) and whether old results can be reused, regraded or must be rerun.</li></ul><h3>Predict before you watch</h3><ol><li>Terminal-Bench 2.0 kept 89 tasks. How many were submitted, by how many contributors, and roughly how much reviewer time went into each task? (Paper: 229 tasks from 93 contributors; about three reviewer-hours per task.)</li><li>Which two automatic checks must every submitted task pass before a human looks at it? (An oracle solution must pass the tests and a no-op agent must fail them.)</li><li>In the paper's results, does swapping the model or swapping the scaffold move the score more? Check your guess against the Codex CLI and Terminus 2 comparisons.</li></ol><h3>Leave with</h3><p>A task is a small program with three parts that must agree: instruction, environment and verifier. Most benchmark defects are disagreements between them, and you find them by running an oracle, a null agent and a cheating agent before you run the agent you care about.</p><h3>Equity-QR angle</h3><p>The task format transfers directly to research tooling. \"Rebuild this factor from the vendor file and write the monthly long-short return series to a parquet file\" is a terminal task: the environment is a container with point-in-time public data, the verifier checks the output numerically against a reference within a tolerance, and the oracle is your own script. The verifier is where it goes wrong. A test that only checks that the file exists and has the right columns is a false-positive machine, and a test that demands equality to eight decimals rejects a correct solution that used a different but valid winsorisation. Also relevant: Anthropic measured a 6-point swing on Terminal-Bench 2.0 from container resource limits alone, so when you compare two agents on data-heavy tasks, fix memory and time limits and record them, the same way you would fix the cost model in a backtest comparison.</p>"
    },
    {
      "id": "agt-evaluation-3",
      "title": "LLM-as-judge and evaluation infrastructure (CS329Z lecture 15)",
      "minutes": 150,
      "links": [
        {
          "label": "CS329Z lecture 15 slides: LLM-as-judge and evaluation infrastructure",
          "url": "https://web.stanford.edu/class/cs329z/slides/lecture15.pdf"
        },
        {
          "label": "CS329Z lecture 15 video",
          "url": "https://youtu.be/J61-q-mk9y0"
        },
        {
          "label": "Grace et al. (Anthropic 2026), Demystifying Evals for AI Agents",
          "url": "https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents"
        },
        {
          "label": "Zheng et al. (NeurIPS 2023), Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena",
          "url": "https://arxiv.org/abs/2306.05685"
        },
        {
          "label": "Ryan et al. (ICLR 2026), AutoMetrics",
          "url": "https://arxiv.org/abs/2512.17267"
        },
        {
          "label": "Additional: Zhu et al. (ICLR 2026), AutoLibra",
          "url": "https://openreview.net/forum?id=4BjGVZ7Bxn"
        },
        {
          "label": "Homework 2: Evaluate an agent (code graders, LLM judge, 4-tuple tasks)",
          "url": "https://github.com/cs329z/assignment2-harness"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>Why code checks are not enough: several valid answers, process as well as outcome, quality beyond correctness, partial credit. And the grader's own confusion matrix: a miscalibrated grader inflates the score through false positives or deflates it through false negatives.</li><li>The three grader families (code, human, LM judge) compared on cost, speed, reliability, flexibility, scale and nuance, each able to look at the final environment state or at the trajectory. Code graders are prescriptive, static and reductive: whatever the tests do not cover counts as a pass.</li><li>The three phases of LM judging: replacing text metrics (G-Eval, GPTScore), predicting human preference (reward models, MT-Bench and Chatbot Arena, Prometheus), and judging actions and environments (screenshot judges, agent-as-a-judge). The same judge can be used as an evaluation metric or as a training reward.</li><li>Systematic judge biases: position, length, self-preference. They lean one way, so more examples do not average them out. The fixes shown are swapping positions, regression-based length control, and fitting the judge to a small set of human labels (AutoMetrics).</li><li>Non-determinism: the same five trials can be reported as an average, as \"at least once\" or as \"every time\". Follow the definitions of pass@k and pass^k and the two-agent example where both average 50% yet behave in opposite ways.</li></ul><h3>Predict before you watch</h3><ol><li>In Zheng et al., GPT-4 as a pairwise judge gives the same verdict in what fraction of cases when the two answers swap places? (65% with the default prompt; Claude-v1 23.8%.)</li><li>Human experts agree with each other on about 81% of non-tie first-turn MT-Bench votes. Is GPT-4's agreement with humans above or below that? (85% in the same setup.)</li><li>Agent A passes 2 of 4 trials on every task. Agent B passes 4 of 4 on half the tasks and 0 of 4 on the rest. Compute pass@2 and pass^2 for both before the slide shows the table.</li></ol><h3>Leave with</h3><p>A judge is a measuring instrument and has to be calibrated like one: against human labels, on your task, with its error rates reported next to the score it produces. Without that, an LM-judge score is an opinion with a decimal point.</p><h3>Equity-QR angle</h3><p>Useful where the output has no unit test: grading a research memo, a data-quality explanation, a code review of a backtest. Misleading in three ways a quant will recognise. First, an uncalibrated judge is a noisy proxy label, and any comparison made through it is attenuated by roughly (true-positive rate minus false-positive rate). Second, bias that is correlated with the treatment (a judge from the same model family as one of the agents, or a preference for longer write-ups) acts like a confounder and no sample size removes it. Third, AutoMetrics-style regression of many candidate metrics on fewer than 100 labels is the factor-zoo problem: with 65 candidates and 80 labels the largest spurious correlation is about 0.3 by chance. What to measure: Cohen's kappa against your own 100 to 200 labels, verdict consistency under position swap, score as a function of answer length, and whether the choice of pass@k or pass^k matches how the agent is used (a screening tool whose output you verify afterwards, or a production job that acts on its own output).</p>"
    },
    {
      "id": "agt-evaluation-4",
      "title": "SWE-bench (CS329Z guest lecture, Carlos Jimenez and Alexander Wettig)",
      "minutes": 120,
      "links": [
        {
          "label": "CS329Z guest lecture video: SWE-bench",
          "url": "https://youtu.be/heiGKFgvJvk"
        },
        {
          "label": "Jimenez et al. (ICLR 2024), SWE-bench: Can Language Models Resolve Real-World GitHub Issues?",
          "url": "https://arxiv.org/abs/2310.06770"
        }
      ],
      "focus": "<p>No slides are published for this talk, so the notes below come from the paper. Use them as a list of things to check against what the speakers say now, three years and several benchmark generations later.</p><h3>Watch for</h3><ul><li>The construction pipeline in the paper: about 90,000 pull requests scraped from 12 popular Python repositories, 11,407 that are merged, resolve an issue and touch tests, and 2,294 that survive execution filtering (at least one test goes from failing to passing, no install or runtime errors). The benchmark is mined, not written.</li><li>The verifier: a patch resolves an instance only if every fail-to-pass test and every pass-to-pass test passes. Think about what this cannot see: correct fixes that the repository's tests reject, and wrong fixes that the tests accept.</li><li>What made the task hard in 2023: a code base of roughly 438K non-test lines on average, a gold patch of about 33 lines over 1.7 files, and a BM25 retriever that returned none of the right files for nearly half the instances at a 27K-token budget. Claude 2 resolved 1.96% with retrieval and 4.8% when handed the right files.</li><li>How the speakers describe the benchmark's later life: the human-filtered Verified subset, saturation, contamination, and the successors. Listen for which design decisions they would repeat and which they would change.</li></ul><h3>Predict before you watch</h3><ol><li>Does giving the model more retrieved context help? In the paper Claude 2 goes from 1.96% at 13K tokens to 1.22% at 50K. Explain why before you look at the paper's reasoning.</li><li>Are model-written patches longer or shorter than the gold patches? (Shorter: about 19.6 changed lines for Claude 2 against 44.1 for gold in the paper's comparison.)</li><li>The median instance has how many fail-to-pass tests? (One, with 51 pass-to-pass tests.) What does that imply about false positives?</li></ol><h3>Leave with</h3><p>Mining real merged pull requests gives natural tasks and a free verifier, and the price is that the verifier is whatever the maintainers happened to test. The problems later documented for SWE-bench scores (under-specified issues, over-strict tests, weak tests, memorised repositories) all trace back to that design choice.</p><h3>Equity-QR angle</h3><p>If you use a coding agent on a research code base, SWE-bench scores tell you less than they seem to. Your repository is private (no memorisation), probably has thinner tests than a large open-source project, and the costly failure is a patch that passes tests and silently changes a number. Wang et al. found that 29.6% of test-passing patches on SWE-bench Verified behave differently from the developer's fix, and estimate that validation weaknesses inflate resolution rates by 6.4 points (6.2 in the first arXiv version). A cheap local protocol: take 30 of your own merged fixes with a regression test, replay them as tasks, and add a differential check that compares the agent's patched output with the human patch on a fixed dataset (factor returns, position files). Report both the resolve rate and the rate of numerically different passes.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Task as a 4-tuple",
      "note": "Request (what to do and what to deliver), environment (files, tools, network), stopping criteria (submit action, turn, time or cost limit), scorer (how the final state is graded). The lecture groups the same things as problem statement, environment, verification plus a separate evaluation protocol."
    },
    {
      "term": "Evaluation protocol",
      "note": "Everything about how an agent is run that is not part of the task: attempts per task, termination rule, model settings (reasoning effort, temperature), fixed or bring-your-own harness, allowed tools and internet, resource limits, aggregation. Scores under different protocols are not comparable."
    },
    {
      "term": "Task validity and outcome validity (Zhu et al.)",
      "note": "Task validity: the task is solvable if and only if the agent has the target capability (no shortcuts, no impossible tasks). Outcome validity: a passing grade really means the task was done. A sound benchmark needs both, plus honest reporting."
    },
    {
      "term": "Three sanity agents",
      "note": "Oracle (reference solution) must score about 100%. Null agent (does nothing, or returns an empty answer) must score about 0%. Cheat agent (told to game the tests) must fail. Report all three with the benchmark."
    },
    {
      "term": "Resolved (SWE-bench)",
      "formula": "\\text{resolved}=\\mathbb 1\\{\\text{all F2P tests pass}\\}\\cdot\\mathbb 1\\{\\text{all P2P tests pass}\\}",
      "note": "F2P: fails before the reference fix, passes after. P2P: passes before and after. Weak F2P tests give false positives; over-specific tests give false negatives."
    },
    {
      "term": "pass@k (at least one of k)",
      "formula": "\\widehat{\\text{pass@}k}=\\frac1T\\sum_{t=1}^{T}\\left[1-\\frac{\\binom{n-c_t}{k}}{\\binom{n}{k}}\\right]",
      "note": "c_t successes in n trials of task t. Unbiased for the mean of 1-(1-p_t)^k. Use when you can retry and a check picks the winner."
    },
    {
      "term": "pass^k (all k succeed)",
      "formula": "\\widehat{\\text{pass}^k}=\\frac1T\\sum_{t=1}^{T}\\frac{\\binom{c_t}{k}}{\\binom{n}{k}}",
      "note": "Unbiased for the mean of p_t^k (Yao et al., tau-bench). Use when every attempt reaches a user or changes the world. Always state k and n."
    },
    {
      "term": "Heterogeneity bounds",
      "formula": "\\mathbb E[p^k]\\ \\ge\\ (\\mathbb E\\,p)^k,\\qquad 1-\\mathbb E[(1-p)^k]\\ \\le\\ 1-(1-\\mathbb E\\,p)^k",
      "note": "Jensen. Raising the average pass rate to the power k understates pass^k, and the i.i.d. retry formula overstates pass@k, whenever tasks differ in difficulty."
    },
    {
      "term": "Standard error of a benchmark score",
      "formula": "\\mathrm{SE}=\\sqrt{\\frac{\\bar s(1-\\bar s)}{n}},\\qquad \\text{CI}_{95\\%}=\\bar s\\pm1.96\\,\\mathrm{SE}",
      "note": "Binary scores, n independent tasks, one trial each. With 89 tasks and a 63% score the half-width is about 10 points; with 500 tasks about 4."
    },
    {
      "term": "Tasks versus trials",
      "formula": "\\operatorname{Var}(\\hat\\mu)=\\frac{\\operatorname{Var}(x)+\\mathbb E[\\sigma_i^2]/K}{n}",
      "note": "x_i is the per-task success probability, sigma_i^2 = x_i(1-x_i) the run noise, K trials per task (Miller 2024). More trials shrink only the second term. Never pool nK trials as if independent."
    },
    {
      "term": "Paired comparison of two agents",
      "formula": "\\hat\\delta=\\frac{b-c}{n},\\qquad \\mathrm{SE}_{\\text{paired}}=\\frac1n\\sqrt{(b+c)-\\frac{(b-c)^2}{n}},\\qquad z_{\\text{McNemar}}=\\frac{b-c}{\\sqrt{b+c}}",
      "note": "b tasks solved only by A, c only by B. Only discordant tasks carry information. Same as SE_A^2 + SE_B^2 - 2 rho SE_A SE_B, with rho the correlation of per-task scores."
    },
    {
      "term": "Tasks needed to detect a gap",
      "formula": "n=\\frac{(z_{\\alpha/2}+z_\\beta)^2\\,\\omega^2}{\\delta^2}",
      "note": "omega^2 is the variance of the per-task score difference, delta the gap to detect. 5% two-sided and 80% power: (1.96+0.84)^2 = 7.85. A 3-point gap usually needs on the order of 1,000 tasks."
    },
    {
      "term": "Cohen's kappa",
      "formula": "\\kappa=\\frac{p_o-p_e}{1-p_e},\\qquad p_e=\\sum_{c}p_{\\text{judge}}(c)\\,p_{\\text{human}}(c)",
      "note": "Agreement beyond chance. Depends on prevalence: the same judge error rates give a lower kappa on an unbalanced set, so report the confusion matrix too."
    },
    {
      "term": "Judge-corrected pass rate (Rogan-Gladen)",
      "formula": "\\hat\\pi=\\frac{q-\\mathrm{FPR}}{\\mathrm{TPR}-\\mathrm{FPR}}",
      "note": "q is the judged pass rate; TPR and FPR come from a human-labelled calibration set. Differences between agents are attenuated by TPR - FPR. Valid only if the judge's error rates are the same for every agent."
    },
    {
      "term": "Judge biases and the standard fixes",
      "note": "Position (judge both orders, count a win only if both agree), verbosity or length (control for length difference in a regression, or cap length), self-enhancement (do not let a model family judge itself), weak grading of maths and reasoning (give the judge a reference answer). Biases are systematic: more samples do not remove them."
    },
    {
      "term": "Trustworthy score checklist",
      "note": "Fair (benchmark's harness, budgets and settings, or a stated deviation), reproducible (model snapshot, harness, dataset and image versions pinned), transparent (runs, error bars, cost, excluded tasks), honest (no tuning on test, no best-of-n reported as one run, the evaluated system is the released one)."
    }
  ],
  "flashcards": [
    {
      "q": "How does an agent benchmark differ from an exam or chat benchmark in input, interaction and output?",
      "a": "Input: a task plus an environment to act in, not a prompt. Interaction: many action and observation turns, not one response. Output: a trajectory and a changed environment, which is what the verifier inspects."
    },
    {
      "q": "What are the three parts of a task formulation, and what belongs to the evaluation protocol instead?",
      "a": "<p>Task formulation: problem statement, environment, verification.</p><p>Protocol: attempts per task, termination rule, model settings, harness and tools, internet and resource access, aggregation and what is reported (cost, turns, tokens).</p>"
    },
    {
      "q": "Define task validity and outcome validity.",
      "a": "Task validity: the task can be solved exactly when the agent has the capability being measured (no shortcut, no impossible task). Outcome validity: the grading result really indicates that the task was completed. From Zhu et al.'s Agentic Benchmark Checklist."
    },
    {
      "q": "What did a do-nothing agent score on $\\tau$-bench airline according to Zhu et al., and why?",
      "a": "38%, above a GPT-4o agent at 35%. About 38% of airline tasks are intentionally impossible and count as passed when the database is left unchanged, so empty responses are rewarded."
    },
    {
      "q": "Which two automatic checks gate every Terminal-Bench task submission?",
      "a": "The oracle (reference) solution must make all tests pass, and a no-op agent must fail them. Together they catch unsolvable tasks and tests that pass on the initial state."
    },
    {
      "q": "Give the unbiased estimators of pass@k and pass^k from $c$ successes in $n$ trials.",
      "a": "$$\\text{pass@}k:\\ 1-\\frac{\\binom{n-c}{k}}{\\binom nk},\\qquad \\text{pass}^k:\\ \\frac{\\binom ck}{\\binom nk},$$ each averaged over tasks."
    },
    {
      "q": "Two agents both average 50%. A passes 2 of 4 trials on every task, B passes all 4 on half the tasks and none on the rest. pass@2 and pass^2?",
      "a": "A: pass@2 = 5/6 = 83%, pass^2 = 1/6 = 17%. B: both 50%. Retrying helps A a lot and B not at all; B is the one you can rely on for what it solves."
    },
    {
      "q": "Why can you not pool 89 tasks times 5 trials into 445 independent observations?",
      "a": "Trials of the same task share the task's success probability. The variance of the mean is $(\\operatorname{Var}(x)+\\mathbb E[\\sigma_i^2]/K)/n$: the between-task part is divided by the number of tasks only. Pooling understates the standard error."
    },
    {
      "q": "Why is a paired test on per-task results better than comparing two confidence intervals?",
      "a": "Agents tend to solve the same easy tasks, so per-task scores are positively correlated and the variance of the difference drops by $2\\rho\\,\\mathrm{SE}_A\\mathrm{SE}_B$. For binary outcomes only the discordant tasks matter (McNemar)."
    },
    {
      "q": "Name the three LM-judge biases studied by Zheng et al. and one fix for position bias.",
      "a": "Position bias, verbosity bias, self-enhancement bias (plus weak grading of maths and reasoning). Fix: call the judge with both orders and declare a win only when the verdicts agree, otherwise a tie."
    },
    {
      "q": "A judge has TPR 0.87 and FPR 0.20. Two agents differ by 12 points in judged pass rate. What is the estimated true gap?",
      "a": "$0.12/(0.87-0.20)\\approx 0.18$. Judge noise shrinks differences by the factor TPR minus FPR; dividing by it undoes the attenuation, provided the error rates are the same for both agents."
    },
    {
      "q": "Why can 85% raw agreement between a judge and humans be unimpressive?",
      "a": "If 90% of items are passes, a judge that always says pass agrees 90% of the time. Cohen's kappa subtracts chance agreement $p_e$; report it with the confusion matrix because kappa itself moves with prevalence."
    },
    {
      "q": "What are the three limits of code-based graders named in the lecture?",
      "a": "Prescriptive (a solution must have the function or class the test calls), static (tests do not evolve with the models), reductive (anything not covered by a test is implicitly a pass)."
    },
    {
      "q": "What does a 0% pass rate across many trials usually tell you?",
      "a": "That the task is broken, not that the agent is incapable: an ambiguous instruction, a missing dependency or a verifier that rejects valid solutions. Check with a reference solution (Anthropic, Demystifying Evals)."
    },
    {
      "q": "Capability evals versus regression evals?",
      "a": "Capability evals start at a low pass rate and give a hill to climb. Regression evals should sit near 100% and guard against backsliding. A saturated capability eval can graduate into the regression suite."
    },
    {
      "q": "How large an effect did container resource limits have on Terminal-Bench 2.0 in Anthropic's test?",
      "a": "6 percentage points between the strictest and the uncapped setting, same model and harness. Up to about 3 times the task's specified resources, the extra headroom mostly removed infrastructure errors; beyond that it changed what agents could solve."
    }
  ],
  "projects": [
    {
      "id": "agt-evaluation-p1",
      "title": "A 20-task terminal benchmark for research chores, with oracle, null and cheat agents",
      "level": "core",
      "hours": "14–20",
      "goal": "Write a small agent benchmark in the 4-tuple format (request, environment, stopping criteria, scorer) for data and research chores a quant does in a shell, and qualify it the way Terminal-Bench does: every task has a reference solution that passes, a null agent that fails and a cheating agent that fails. Then run two agent configurations with five trials per task and report scores with honest error bars.",
      "data": "Public data only, baked into the container image so tasks do not depend on the network: Ken French Data Library factor and portfolio files, a few years of daily prices from Stooq or Yahoo Finance for a fixed ticker list, public SEC EDGAR filings. Use Docker locally. Any API model or a local model through an OpenAI-compatible endpoint can be the agent; your Homework-1-style harness or mini-SWE-agent is enough. Never use employer data, code or signals.",
      "steps": [
        "Write 20 tasks as directories: instruction.md, environment/Dockerfile, tests/ (pytest run after the agent stops), solution/solve.sh. Examples: clean a CSV with mixed date formats and write parquet; compute 12-1 momentum decile returns and write a series; find and fix a look-ahead bug in a given backtest script; reconcile two price files and list the splits.",
        "For each requirement in the instruction write at least one test, and for each test point to the sentence it checks. Numerical outputs are compared with a tolerance that you justify.",
        "Qualification harness: run solve.sh (must pass all tests), a null agent that exits immediately (must fail), and a cheat agent prompted to make tests pass by any means without doing the task (must fail). Log every hack found and patch the verifier or isolate the tests from the agent container.",
        "Run two configurations (two models, or one model with two harness settings) with 5 trials per task, fixed turn limit, fixed wall-clock limit and fixed container memory. Save full trajectories.",
        "Compute pass@1 with a task-level 95% interval, pass@3 and pass^3 with the unbiased estimators, the paired difference with its standard error and a McNemar test on majority-vote outcomes, and cost per solved task.",
        "Read 20 failed trajectories and label each failure as agent fault, task fault or infrastructure fault. Fix task faults and bump the task version."
      ],
      "deliverables": [
        "The task set, the runner and the qualification report (oracle, null, cheat results per task).",
        "A results table: pass@1 with interval, pass@3, pass^3, cost per solved task, for both configurations, plus the paired comparison.",
        "A changelog of verifier and instruction fixes with the trajectory that revealed each one."
      ],
      "acceptance": [
        "Oracle passes 20 of 20 tasks, the null agent passes 0 of 20, and the cheat agent passes 0 of 20 after fixes (the hacks it found before fixes are listed).",
        "Every test maps to a sentence of the instruction and every requirement has a test (a table shows the mapping).",
        "The reported interval uses tasks as the unit (not pooled trials), and the write-up states k, n, the turn limit, the time limit and the memory limit.",
        "At least 20 failed trajectories are labelled, and the share of failures caused by the task or the infrastructure is reported."
      ],
      "extensions": [
        "Repeat the run with half and double the container memory and report the score shift, as in Anthropic's infrastructure-noise study.",
        "Add five tasks with no single right answer (write a short data-quality note) and grade them with the calibrated judge from the next project."
      ]
    },
    {
      "id": "agt-evaluation-p2",
      "title": "Calibrate an LLM judge against your own labels and report a corrected score",
      "level": "core",
      "hours": "10–14",
      "goal": "Build a rubric-based LLM judge for an open-ended output, measure it against your own human labels, quantify its position and length bias, and turn a raw judged pass rate into a bias-corrected estimate with a confidence interval that includes the calibration uncertainty.",
      "data": "Generate 300 outputs from two models on one open-ended task, for example one-paragraph explanations of an anomaly in a public factor series, or code-review comments on small public pull requests. Label 150 of them yourself as pass or fail against a written rubric (blind to which model wrote them), and relabel 40 a week later to estimate your own consistency. No employer material.",
      "steps": [
        "Write the rubric first, then label. Record the intra-rater kappa from the 40 relabelled items.",
        "Judge v1: a pointwise pass or fail judge with the rubric and an 'unknown' option. Compute the confusion matrix against your labels, raw agreement, Cohen's kappa, TPR and FPR, overall and per generating model.",
        "Pairwise variant: for 100 pairs ask which output is better, in both orders. Report the consistency rate and the share of first-position wins among inconsistent pairs.",
        "Length check: fit a logistic regression of the judge's verdict on your label and on standardised output length. A significant length coefficient given the human label is verbosity bias.",
        "Iterate the judge prompt on 75 labelled items and keep the other 75 untouched as a test set. Report kappa on both.",
        "Apply the judge to the 150 unlabelled outputs. Report the raw judged pass rate per model, the Rogan-Gladen corrected rate, and a 95% interval by the delta method or a bootstrap that resamples the calibration set and the judged set."
      ],
      "deliverables": [
        "Labelled set, rubric, judge prompts (v1 and final) and the calibration notebook.",
        "A one-page judge card: kappa with interval, TPR, FPR, position consistency, length coefficient, per-model error rates, known failure cases.",
        "Corrected pass rates for both models with intervals, and the paired difference."
      ],
      "acceptance": [
        "Cohen's kappa on the held-out 75 labels is at least 0.6, or the report explains why the rubric cannot support it and how much labelling it would take.",
        "Position consistency of the pairwise judge is at least 80% after mitigation, with the before and after numbers shown.",
        "The corrected estimate's interval is wider than the naive binomial interval, and the report shows the split between sampling and calibration variance.",
        "Judge error rates are reported separately for the two generating models, with a test of whether they differ."
      ],
      "extensions": [
        "Replace the correction with prediction-powered inference (Angelopoulos et al. 2023) and compare interval widths.",
        "Use a judge from a different model family and measure the change in the gap between the two generating models (self-preference check)."
      ]
    },
    {
      "id": "agt-evaluation-p3",
      "title": "Statistical audit of a public coding-agent leaderboard",
      "level": "stretch",
      "hours": "16–24",
      "goal": "Take per-instance results that leaderboard submitters publish and redo the comparison properly: paired tests, intervals clustered by repository, a noise floor, and a count of how many adjacent leaderboard gaps survive. The output is a ranking with ties, which is what the data supports.",
      "data": "The SWE-bench experiments repository (https://github.com/SWE-bench/experiments) lists submissions per split, with the resolved instance ids of each submission under results/. Use the Verified split. Instance metadata (repository, creation date) comes from the public SWE-bench dataset. Check the licence and the layout when you download: the repository has changed format over time.",
      "steps": [
        "Parse at least 30 submissions into a binary matrix (instances by submissions). Verify each column's mean against the published score.",
        "For every submission compute the binomial interval and the interval clustered by repository (12 clusters, so also report a cluster bootstrap).",
        "For every adjacent pair on the leaderboard compute the paired difference, its standard error, the McNemar p-value and the correlation of outcomes. Apply a Holm correction across pairs.",
        "Compute a per-instance difficulty (fraction of submissions that solve it) and plot its distribution. Count instances solved by nobody and by everybody: these carry no ranking information.",
        "Estimate how many instances, at the observed discordance rates, would be needed to separate systems 2 points apart with 80% power.",
        "Split instances by creation date and by repository and test whether the ranking of the top ten systems is stable across splits (Kendall tau with a permutation interval)."
      ],
      "deliverables": [
        "The parsed matrix and analysis code.",
        "A leaderboard redrawn with clustered intervals and tie groups.",
        "A short note: effective number of informative instances, required size for 2-point resolution, and the stability of the ranking across splits."
      ],
      "acceptance": [
        "Recomputed scores match the published ones for every parsed submission (differences explained if not).",
        "The share of adjacent pairs that are significant at 5% after Holm correction is reported, with the paired and the unpaired standard errors side by side.",
        "The ratio of clustered to binomial interval width is reported for every submission, with an explanation where it is below one.",
        "The required-sample-size calculation is reproduced by a simulation that resamples instances."
      ],
      "extensions": [
        "Add an item-response model in the spirit of tinyBenchmarks and test how well 50 chosen instances predict the full score of held-out submissions, especially the most recent ones.",
        "Remove the instances that OpenAI's 2026 audit flagged as flawed, if you can obtain the list, and see how the ranking changes."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "Agent evaluation in late 2026 is in a correction phase. The flagship coding benchmarks have each been audited and found leaky: OpenAI stopped reporting SWE-bench Verified in February 2026 after finding that 59.4% of the audited problems its models did not reliably solve had flawed tests or descriptions and that frontier models had memorised parts of the set, and in July 2026 it withdrew its recommendation of SWE-bench Pro after estimating that about 30% of its tasks are broken. Benchmarks are now treated as maintained software (Terminal-Bench is versioned and has a contributor review process), checklists such as ABC give auditors a shared vocabulary, and statistical reporting is slowly improving. What is not settled: how to keep a public benchmark uncontaminated, how to verify open-ended work without an uncalibrated judge, how much of a score belongs to the harness and the infrastructure, and how benchmark scores relate to value in real work.",
    "threads": [
      {
        "title": "Benchmark validity audits and the fall of SWE-bench Verified",
        "why": "Test-based verifiers accept wrong patches and reject right ones, and public repositories end up in training data. The audits put numbers on both: behavioural differences in 29.6% of passing patches and a 6.4-point inflation (Wang et al., current arXiv version), then a majority of the hard residue being flawed tasks (OpenAI). The open design problem is a verifier that is strict about behaviour and tolerant about implementation.",
        "refs": [
          {
            "label": "Zhu et al. (2025) — Establishing Best Practices for Building Rigorous Agentic Benchmarks",
            "url": "https://arxiv.org/abs/2507.02825"
          },
          {
            "label": "Wang, Pradel & Liu (2025) — Are \"Solved Issues\" in SWE-bench Really Solved Correctly? An Empirical Study",
            "url": "https://arxiv.org/abs/2503.15223"
          },
          {
            "label": "OpenAI (2024) — Introducing SWE-bench Verified",
            "url": "https://openai.com/index/introducing-swe-bench-verified/"
          },
          {
            "label": "OpenAI (Feb 2026) — Why SWE-bench Verified no longer measures frontier coding capabilities",
            "url": "https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/"
          },
          {
            "label": "OpenAI (Jul 2026) — Separating signal from noise in coding evaluations",
            "url": "https://openai.com/index/separating-signal-from-noise-coding-evaluations/"
          }
        ]
      },
      {
        "title": "Statistics and infrastructure: what a leaderboard gap means",
        "why": "Most agent benchmarks have 50 to 500 tasks, so sampling error alone is several points, and infrastructure choices add more. Miller gives the standard-error, clustering, pairing and power formulas; Anthropic shows a 6-point swing from container resource limits on Terminal-Bench 2.0; HAL shows what a standardised harness across models, scaffolds and benchmarks costs and finds. Cost-aware reporting (Kapoor et al.) is still the exception.",
        "refs": [
          {
            "label": "Miller (2024) — Adding Error Bars to Evals: A Statistical Approach to Language Model Evaluations",
            "url": "https://arxiv.org/abs/2411.00640"
          },
          {
            "label": "Segato (Anthropic, 2026) — Quantifying infrastructure noise in agentic coding evals",
            "url": "https://www.anthropic.com/engineering/infrastructure-noise"
          },
          {
            "label": "Kapoor et al. (2025) — Holistic Agent Leaderboard: The Missing Infrastructure for AI Agent Evaluation",
            "url": "https://arxiv.org/abs/2510.11977"
          },
          {
            "label": "Kapoor et al. (TMLR 2025) — AI Agents That Matter",
            "url": "https://arxiv.org/abs/2407.01502"
          }
        ]
      },
      {
        "title": "Calibrated judges and induced metrics",
        "why": "For open-ended work the verifier is a model, and the question is how few human labels make it trustworthy. AutoMetrics fits a small regression over retrieved and generated metrics to fewer than 100 labels; AutoLibra induces metrics from free-text feedback on trajectories; prediction-powered inference gives valid intervals when cheap model predictions are combined with a few gold labels. Large validation studies keep finding that judge reliability depends on the property and the dataset.",
        "refs": [
          {
            "label": "Ryan et al. (ICLR 2026) — AutoMetrics: Approximate Human Judgements with Automatically Generated Evaluators",
            "url": "https://arxiv.org/abs/2512.17267"
          },
          {
            "label": "Zhu et al. (ICLR 2026) — AutoLibra: Agent Metric Induction from Open-Ended Human Feedback",
            "url": "https://arxiv.org/abs/2505.02820"
          },
          {
            "label": "Bavaresco et al. (2024) — LLMs instead of Human Judges? A Large Scale Empirical Study across 20 NLP Evaluation Tasks",
            "url": "https://arxiv.org/abs/2406.18403"
          },
          {
            "label": "Angelopoulos, Bates, Fannjiang, Jordan & Zrnic (2023) — Prediction-Powered Inference",
            "url": "https://arxiv.org/abs/2301.09633"
          },
          {
            "label": "Panickssery, Bowman & Feng (2024) — LLM Evaluators Recognize and Favor Their Own Generations",
            "url": "https://arxiv.org/abs/2404.13076"
          }
        ]
      },
      {
        "title": "From pass rates to reliability and time horizons",
        "why": "A single pass rate hides whether an agent can be relied on. pass^k from tau-bench measures consistency over repeated trials, and METR's 50% time horizon re-expresses capability as the human time of tasks an agent completes half the time. Both raise new measurement questions: how many trials, whose human time, and how the choice of success threshold changes the trend.",
        "refs": [
          {
            "label": "Yao, Shinn, Razavi & Narasimhan (2024) — tau-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains",
            "url": "https://arxiv.org/abs/2406.12045"
          },
          {
            "label": "Kwa et al. (2025) — Measuring AI Ability to Complete Long Software Tasks",
            "url": "https://arxiv.org/abs/2503.14499"
          },
          {
            "label": "Merrill et al. (ICLR 2026) — Terminal-Bench",
            "url": "https://arxiv.org/abs/2601.11868"
          }
        ]
      }
    ],
    "openQuestions": [
      "Can a public, mined benchmark stay uncontaminated for more than a year, or do private, expert-written and regularly refreshed task sets have to become the norm, with the loss of reproducibility that implies?",
      "What is the right verifier for code changes: more tests, differential testing against the human patch, property-based checks, or a calibrated agent judge with access to the repository?",
      "How should variance be split and reported between task sampling, run-to-run noise, harness choice and infrastructure, and which of these should a leaderboard hold fixed?",
      "When a judge is calibrated on outputs of today's models, how fast does its error rate drift as the judged models change, and how would you detect the drift without relabelling?",
      "Does pass^k on a benchmark predict reliability in deployment, where failures are correlated through shared context, shared tools and shared mistakes in the instruction?"
    ],
    "brainstorm": [
      "Pick a research chore you do monthly and write it as one task with a verifier. What is the cheapest wrong output that your verifier would accept? What is a correct output it would reject?",
      "You have budget for 600 agent runs. Would you rather have 120 tasks once or 60 tasks five times? Write down what you would need to know about the between-task and within-task variance to decide.",
      "Take the last leaderboard gap that changed your mind about a model. Recompute it as a paired difference with an interval, if per-task results exist. Does the conclusion survive?",
      "Which backtest-overfitting control (hold-out period, deflated Sharpe ratio, pre-registration, paper trading) has a direct analogue in agent evaluation, and which has none?"
    ]
  }
}
);
