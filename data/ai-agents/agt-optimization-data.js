LAB.module("ai-agents", {
  "id": "agt-optimization-data",
  "order": 5,
  "title": "Optimizing agents and the data behind them",
  "summary": "CS329Z lectures 9, 11 and 12. How to improve an agentic system once you have data and a metric: few-shot and reflective prompt optimization (bootstrapping, OPRO, MIPROv2, GEPA), weight optimization (SFT on trajectories, GRPO, on-policy distillation) and agents as optimizers; then where agent training data comes from, what it teaches by accident, and how to select tasks and trajectories. The equity-QR thread: an optimizer is a search against a validation set, and a verifier is a label whose errors get learned.",
  "sources": [
    {
      "label": "CS329Z lecture 9 slides: Optimization",
      "url": "https://web.stanford.edu/class/cs329z/slides/lecture09.pdf"
    },
    {
      "label": "CS329Z lecture 11 slides: What data do agents need?",
      "url": "https://web.stanford.edu/class/cs329z/slides/lecture11.pdf"
    },
    {
      "label": "CS329Z lecture 12 slides: Data selection and quality",
      "url": "https://web.stanford.edu/class/cs329z/slides/lecture12.pdf"
    },
    {
      "label": "Agrawal et al. (2025) — GEPA: Reflective Prompt Evolution Can Outperform Reinforcement Learning (ICLR 2026)",
      "url": "https://arxiv.org/abs/2507.19457"
    },
    {
      "label": "Opsahl-Ong et al. (2024) — Optimizing Instructions and Demonstrations for Multi-Stage Language Model Programs (EMNLP 2024)",
      "url": "https://arxiv.org/abs/2406.11695"
    },
    {
      "label": "Shao et al. (2024) — DeepSeekMath: Pushing the Limits of Mathematical Reasoning in Open Language Models (GRPO)",
      "url": "https://arxiv.org/abs/2402.03300"
    },
    {
      "label": "Shankar (2024) — Data Flywheels for LLM Applications",
      "url": "https://www.sh-reya.com/blog/ai-engineering-flywheel/"
    },
    {
      "label": "Tan et al. (2024) — Large Language Models for Data Annotation and Synthesis: A Survey (EMNLP 2024)",
      "url": "https://aclanthology.org/2024.emnlp-main.54/"
    },
    {
      "label": "Yang et al. (2025) — SWE-smith: Scaling Data for Software Engineering Agents",
      "url": "https://arxiv.org/abs/2504.21798"
    },
    {
      "label": "Shankar et al. (2024) — Who Validates the Validators? Aligning LLM-Assisted Evaluation of LLM Outputs with Human Preferences",
      "url": "https://arxiv.org/abs/2404.12272"
    },
    {
      "label": "Zhou et al. (2023) — LIMA: Less Is More for Alignment",
      "url": "https://arxiv.org/abs/2305.11206"
    }
  ],
  "lessons": [
    {
      "id": "agt-optimization-data-1",
      "title": "Lecture 9: Optimization of context and weights, and agents as optimizers",
      "minutes": 150,
      "links": [
        {
          "label": "CS329Z lecture 9 slides: Optimization",
          "url": "https://web.stanford.edu/class/cs329z/slides/lecture09.pdf"
        },
        {
          "label": "CS329Z lecture 9 video",
          "url": "https://youtu.be/e_m99aR7_3Q"
        },
        {
          "label": "Agrawal et al., GEPA: Reflective Prompt Evolution Can Outperform Reinforcement Learning (ICLR 2026)",
          "url": "https://arxiv.org/abs/2507.19457"
        },
        {
          "label": "Opsahl-Ong et al., Optimizing Instructions and Demonstrations for Multi-Stage Language Model Programs (EMNLP 2024)",
          "url": "https://arxiv.org/abs/2406.11695"
        },
        {
          "label": "Shao et al., DeepSeekMath (2024; the GRPO paper, read §4.1)",
          "url": "https://arxiv.org/abs/2402.03300"
        }
      ],
      "focus": "<h3>Watch for</h3> <ul> <li><strong>The precondition.</strong> Optimization needs three things at once: data, a system with something to tune, and a metric. The lecture ends its agents-as-optimizers section on the metric as the part to control. Once an optimizer is pointed at a metric, every weakness of that metric becomes a target.</li> <li><strong>Few-shot optimization as rejection sampling.</strong> Run the program on training inputs, keep the traces that pass the metric, and use them as demonstrations (STaR does this and then fine-tunes; DSPy keeps the traces in the prompt). Then search over which demonstration sets to use. Labels for the reasoning steps are never needed.</li> <li><strong>Reflective optimization.</strong> OPRO shows the proposer past instructions with their scores. MIPROv2 separates <em>proposal</em> (grounded in a data summary, a program summary, bootstrapped traces and a tip) from <em>credit assignment</em> (a Bayesian surrogate over the categorical choice of instruction and demonstration set per module, scored on minibatches). GEPA reads traces and textual feedback, rewrites one module's prompt, and keeps a pool of candidates that are best on at least one validation instance.</li> <li><strong>Weights.</strong> SFT on teacher rollouts imitates. RL on verifiable tasks rewards. GRPO replaces PPO's learned value model by the mean reward of a group of samples for the same prompt, so only the policy is trained and only the KL term is per token. On-policy distillation scores the student's own samples with a teacher at every token.</li> <li><strong>Agents as optimizers, and the choice rule.</strong> A coding agent with a repository, a log and a metric can run the propose–test–keep loop itself (Darwin Gödel Machine, Meta-Harness, auto-research loops). The closing decision table: context optimization when the model is API-only, when you must re-optimize often, or when rollouts are expensive; weight optimization when prompting fails on a small model, when you want a cheaper student, or when the optimized prompt has grown too long.</li> </ul> <h3>Predict before you watch</h3> <ol> <li>GRPO divides the centred reward by the group's standard deviation. What is the advantage of every sample in a group where all rollouts succeed, and what does that imply about which prompts carry gradient late in training?</li> <li>In the GEPA paper's Qwen3-8B table, GRPO is given 24,000 rollouts per task. Does GEPA beat it on all six tasks? Where does most of GEPA's own rollout budget go: producing learning signal or validating candidates?</li> <li>MIPRO evaluates candidates on minibatches rather than the full training set. What property of the surrogate makes that acceptable, and what does it cost?</li> </ol> <h3>Leave with</h3> <p>Prompt optimizers and RL run the same loop (sample rollouts, score them, move the system toward what scored well) on different parameters with different amounts of information per rollout. A scalar reward carries a few bits; a trace read by a reflection model carries a diagnosis. That is the mechanism behind context optimization winning at hundreds of rollouts while weight optimization keeps improving at tens of thousands.</p> <h3>Equity-QR angle</h3> <p>A prompt optimizer is a hyperparameter search against a validation set, so everything you know about backtest overfitting applies: count the candidates you evaluated, keep a test split that the optimizer never sees, and expect the selected candidate's validation score to be biased upward by roughly the standard error times the expected maximum of the number of trials. Where it helps: tuning an extraction or classification pipeline over public filings when you have a few hundred labelled cases and no fine-tuning access. Where it misleads: the optimized prompt encodes the validation period (names, phrasing, regime), which is a look-ahead channel if the same text later feeds a signal. GRPO's group-relative advantage is cross-sectional standardisation within a prompt: demean and scale by dispersion. A group with no dispersion gives no signal, exactly like a cross-section where every stock has the same score. Measure: the gap between validation and untouched test score, the number of candidates tried, and the prompt length (cost per call) before and after.</p>"
    },
    {
      "id": "agt-optimization-data-2",
      "title": "Lecture 11: Data for agentic systems",
      "minutes": 115,
      "links": [
        {
          "label": "CS329Z lecture 11 slides: What data do agents need?",
          "url": "https://web.stanford.edu/class/cs329z/slides/lecture11.pdf"
        },
        {
          "label": "CS329Z lecture 11 video",
          "url": "https://youtu.be/HbgZFwWj4vY"
        },
        {
          "label": "Shankar, Data Flywheels for LLM Applications (2024)",
          "url": "https://www.sh-reya.com/blog/ai-engineering-flywheel/"
        },
        {
          "label": "Additional: Tan et al., Large Language Models for Data Annotation and Synthesis: A Survey (EMNLP 2024)",
          "url": "https://aclanthology.org/2024.emnlp-main.54/"
        }
      ],
      "focus": "<h3>Watch for</h3> <ul> <li><strong>Two kinds of agent data.</strong> A <em>trajectory</em> is a recording of an agent solving a task and is used for SFT; the loss is on the agent's thoughts and actions, while the system prompt, the task and the tool outputs are context only. An <em>environment</em> is a task plus a sandbox plus a verifier and is used for RL. Running a model in environments produces trajectories, so environments are the more basic asset.</li> <li><strong>Where the reward comes from.</strong> Code tests, rubrics, LM judges and human preference sit on a line from reliable-but-narrow to general-but-fuzzy. Every later failure in the lecture is a verifier that paid for something other than the task.</li> <li><strong>Five sources, three axes.</strong> Human demonstrations, mining the web and the world (issues and PRs, tutorials, videos labelled by an inverse dynamics model), synthesized trajectories (instruction-first versus interaction-first with hindsight labelling), synthesized tasks and environments (SWE-smith-style bug injection, database-state checkers for tool use), and simulated users or environments. For each, ask about cost, realism and scalability, and where the verification step sits.</li> <li><strong>What data teaches by accident.</strong> Reward hacking (leftover git history, tampering with the test harness, hiding intent from a monitor that was added to the reward), memorization of public benchmarks, overfitting to one harness's conventions, SFT that degrades out-of-domain behaviour, RL that peaks and collapses, and the observation that the strongest model is not always the best teacher.</li> <li><strong>The flywheel reading.</strong> Shankar's post is the application-level version of the same loop: choose binary metrics by reading outputs, implement them as code checks or LLM judges, keep the judges aligned with fresh human labels, and feed corrected traces back as few-shot examples.</li> </ul> <h3>Predict before you watch</h3> <ol> <li>In SFT on trajectories, which tokens receive loss: the tool outputs, the agent's actions, or both? What would the model learn if tool outputs were included?</li> <li>Shankar recommends one type of metric over Likert scales and fine-grained scores. Which, and what are the reasons given?</li> <li>A simulator replaces the real environment during RL. What exactly does the trained agent become good at?</li> </ol> <h3>Leave with</h3> <p>Agent data is a task, a place to act and a way to check. The check is the scarce part, and whatever the check fails to exclude will be learned at scale.</p> <h3>Equity-QR angle</h3> <p>The accidental-learning list reads like a backtest post-mortem. Leftover git history is look-ahead bias. A model that recites a benchmark issue from its id is a strategy fitted on the test period. An agent trained in a simulator learns the simulator's mistakes, as a strategy tuned on an optimistic fill model learns to trade the fill model. Keeping only successful trajectories is survivorship: the tasks an expert solves are not a random sample of the tasks you care about. For your own research assistant over public filings the flywheel translates directly: log every trace, label a weekly sample with binary criteria (cites a real passage, number matches the filing, no statement that depends on information after the as-of date), and track judge-versus-human agreement as you would track a risk model's forecast error. Measure label agreement over time, not once.</p>"
    },
    {
      "id": "agt-optimization-data-3",
      "title": "Lecture 12: Data selection and quality",
      "minutes": 140,
      "links": [
        {
          "label": "CS329Z lecture 12 slides: Data selection and quality",
          "url": "https://web.stanford.edu/class/cs329z/slides/lecture12.pdf"
        },
        {
          "label": "CS329Z lecture 12 video",
          "url": "https://youtu.be/y2cwbmOy12U"
        },
        {
          "label": "Yang et al., SWE-smith: Scaling Data for Software Engineering Agents (NeurIPS D&B 2025)",
          "url": "https://arxiv.org/abs/2504.21798"
        },
        {
          "label": "Shankar et al., Who Validates the Validators? (UIST 2024)",
          "url": "https://arxiv.org/abs/2404.12272"
        },
        {
          "label": "Additional: Zhou et al., LIMA: Less Is More for Alignment (NeurIPS 2023)",
          "url": "https://arxiv.org/abs/2305.11206"
        }
      ],
      "focus": "<h3>Watch for</h3> <ul> <li><strong>The funnel.</strong> Candidate tasks → valid tasks → learnable tasks → rollouts → kept trajectories → training mix. Data goes bad in three ways: wrong signal (broken verifiers, hacked successes), no signal (too easy or too hard), redundant signal (more of the same).</li> <li><strong>Task validity.</strong> SWE-bench Verified is the reference case: 93 developers annotated 1,699 samples, three annotators each, and 68.3% were filtered out for underspecified statements, unfair tests or other problems. In evaluation a broken task hides ability; in training it pays the wrong reward. Automated versions run each task before trusting it: the starting code must fail and the reference solution must pass, repeatedly.</li> <li><strong>Learnability.</strong> With a group-relative advantage, a prompt whose rollouts all get the same reward contributes zero gradient. DAPO's dynamic sampling resamples until the batch holds only prompts with mixed outcomes; the lecture's other examples screen tasks by solve count and refresh the pool as the policy improves, because the share of all-correct groups rises with training.</li> <li><strong>Trajectory quality.</strong> Passing the tests is not the same as a good demonstration: some passes are shortcuts, some contain redundant or risky steps, and some failures contain good early steps that outcome filtering throws away.</li> <li><strong>More or better.</strong> LIMA (1,000 curated examples) and LIMI (78 curated samples against models trained on 10,000) on one side; scaling results on the other. SWE-smith's ablation is the cleanest piece of evidence in the readings: with the number of trajectories fixed at 700, performance rises roughly logarithmically in the number of repositories they come from. The lecture's resolution: filtering wins at equal size, and a sufficiently larger unfiltered set wins anyway.</li> </ul> <h3>Predict before you watch</h3> <ol> <li>SWE-smith fine-tunes students on four sets of 500 trajectories with average task difficulty 2, 4, 6 and 8 on a 1–9 scale. Does the harder set give the better student?</li> <li>In the EvalGen user study, did participants who graded outputs before writing criteria keep those criteria fixed afterwards?</li> <li>A task is solved in 4 of 4 rollouts by the current policy. Is it useful for GRPO-style RL? Is it useful for SFT?</li> </ol> <h3>Leave with</h3> <p>Generating agent data is cheap; deciding what to keep is the work. Verify the task, screen for learnability, audit how successes were obtained, keep labelled failures, and when the pool is large prefer size and diversity of sources over fine selection.</p> <h3>Equity-QR angle</h3> <p>The learnability screen is the statement that only observations with cross-sectional dispersion carry information, and that the informative set moves as the model improves, so the universe must be rebalanced. The validity audit is point-in-time data cleaning: a task whose test demands a string that was only agreed in a later discussion is a label that was not knowable at decision time. The diversity result has the shape of the fundamental law of active management: 700 trajectories from 100 repositories behave like more independent bets than 700 from 4. Where it misleads: a difficulty screen selects on the current model's outcomes, so it is a conditioning step that changes with every checkpoint, and results reported on a curated subset are not comparable across papers. Criteria drift is a warning for any labelling exercise you run on research outputs: your rubric after 50 examples is not the rubric you wrote before the first. Version the rubric and re-grade.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Three pillars of optimization",
      "note": "Data (rollouts, demonstrations, feedback), a system with tunable parts (prompts, demonstrations, weights, harness code) and a metric. Remove any one and there is nothing to optimize. Once the loop runs, the metric is the part to control."
    },
    {
      "term": "Bootstrapped demonstration",
      "note": "A full trace of the program on a training input, kept only if the final output passes the metric. Rejection sampling: no labels for intermediate steps are needed, and a passing trace may still contain wrong reasoning."
    },
    {
      "term": "MIPRO search space",
      "formula": "|\\mathcal{S}| = \\prod_{m=1}^{M} N_m^{\\text{instr}}\\, N_m^{\\text{demo}}, \\qquad N \\lt T/v",
      "note": "One categorical variable per module for the instruction and one for the demonstration set. The paper's rule of thumb keeps the number of candidates per variable N below the trial budget T divided by the number of variables v."
    },
    {
      "term": "Minibatch score noise",
      "formula": "\\operatorname{SE}(\\hat p) = \\sqrt{p(1-p)/B}",
      "note": "Accuracy on a minibatch of B independent examples. At p = 0.6 and B = 35 the standard error is 8.3 points, so one minibatch cannot rank candidates that differ by 5 points; the surrogate must average many."
    },
    {
      "term": "Winner's curse in prompt search",
      "formula": "\\mathbb{E}\\big[\\max_{k\\le K}\\hat p_k\\big] \\approx p + \\operatorname{SE}\\cdot \\mathbb{E}\\big[\\max_{k\\le K} Z_k\\big]",
      "note": "With K equally good candidates the best observed score overstates the truth. The expected maximum of K standard normals is about 1.54 (K = 10), 1.87 (K = 20), 2.51 (K = 100). Report the selected prompt on data the search never touched."
    },
    {
      "term": "OPRO meta-prompt",
      "note": "The proposer LLM sees earlier instructions with their scores and writes a new one; the new instruction is scored and added to the prompt for the next step. Credit assignment is left to the proposer."
    },
    {
      "term": "GEPA loop",
      "note": "Select a candidate, run it on a small minibatch from the feedback set, let a reflection LLM read traces plus textual feedback and rewrite one module's prompt, accept the child only if it beats its parent on that minibatch, then score it on the Pareto (validation) set. Return the candidate with the best average validation score."
    },
    {
      "term": "Instance-wise Pareto selection (GEPA)",
      "formula": "\\Pr(\\text{select } k) \\propto f[k] = \\#\\{i : k \\in \\hat{\\mathcal P}[i]\\}",
      "note": "For each validation instance keep the candidates with the best score, drop dominated candidates, and sample a parent in proportion to the number of instances it leads. A candidate with a lower mean survives if it is the only one that solves something."
    },
    {
      "term": "SFT on trajectories",
      "formula": "\\mathcal L_{\\text{SFT}} = -\\sum_{t\\in\\text{agent turns}} \\log \\pi_\\theta(a_t \\mid h_t)",
      "note": "Loss on the agent's thoughts and actions only; the system prompt, task and tool outputs are conditioning context. The student imitates the teacher's capability and the harness's conventions without separating them."
    },
    {
      "term": "GRPO advantage (outcome supervision)",
      "formula": "\\hat A_{i,t} = \\tilde r_i = \\frac{r_i - \\operatorname{mean}(\\mathbf r)}{\\operatorname{std}(\\mathbf r)}",
      "note": "One reward per sampled output, standardised within the group of G outputs for the same prompt and assigned to every token of that output. No value model. A group with identical rewards has no usable advantage."
    },
    {
      "term": "GRPO objective",
      "formula": "\\frac{1}{G}\\sum_{i=1}^{G}\\frac{1}{|o_i|}\\sum_{t}\\Big[\\min\\big(\\rho_{i,t}\\hat A_{i,t},\\ \\operatorname{clip}(\\rho_{i,t},1-\\varepsilon,1+\\varepsilon)\\hat A_{i,t}\\big) - \\beta\\, \\mathbb D_{\\mathrm{KL}}[\\pi_\\theta\\,\\|\\,\\pi_{\\text{ref}}]\\Big]",
      "note": "ρ is the ratio of new to old policy probability of token t. Averaged over the group and over tokens. The KL to a frozen reference policy is in the loss, not in the reward. DeepSeekMath sampled 64 outputs per question with KL coefficient 0.04."
    },
    {
      "term": "GRPO KL estimator",
      "formula": "\\frac{\\pi_{\\text{ref}}(o_{t})}{\\pi_\\theta(o_{t})} - \\log\\frac{\\pi_{\\text{ref}}(o_{t})}{\\pi_\\theta(o_{t})} - 1 \\ \\ge 0",
      "note": "Evaluated at the sampled token. Its expectation under the current policy equals KL(π_θ ‖ π_ref), and each term is non-negative because x − log x − 1 ≥ 0."
    },
    {
      "term": "Zero-variance group",
      "formula": "\\Pr(\\text{no signal}) = p^{G} + (1-p)^{G}",
      "note": "Binary reward, G independent rollouts, per-rollout success probability p. At p = 0.9, G = 8 this is 0.43. Dynamic sampling (DAPO) drops such prompts and resamples; difficulty screens drop them before training."
    },
    {
      "term": "On-policy distillation",
      "formula": "\\mathcal L = \\mathbb E_{x\\sim\\pi_\\theta}\\Big[\\sum_t \\mathrm{KL}\\big(\\pi_\\theta(\\cdot\\mid x_{\\lt t})\\,\\|\\,\\pi_{\\text{teacher}}(\\cdot\\mid x_{\\lt t})\\big)\\Big]",
      "note": "Sample from the student, score every token with the teacher (reverse KL). On-policy like RL, dense like SFT. Needs a teacher whose token probabilities are available."
    },
    {
      "term": "Trajectory versus environment",
      "note": "Trajectory: recorded think–act–observe sequence, used for imitation. Environment: task + sandbox + verifier, used for practice with reward. Rollouts in environments, filtered, become trajectories."
    },
    {
      "term": "Coverage, false failure rate, alignment (EvalGen)",
      "formula": "\\text{Align} = \\frac{2\\,\\text{Cov}\\,(1-\\text{FFR})}{\\text{Cov} + (1-\\text{FFR})}",
      "note": "Coverage: share of human-judged bad outputs that at least one assertion fails. FFR: share of human-judged good outputs that at least one assertion fails. Adding assertions to a set can only raise both."
    }
  ],
  "flashcards": [
    {
      "q": "Why can few-shot demonstrations be bootstrapped without labels for intermediate reasoning?",
      "a": "Run the program end to end and keep the whole trace only when the final output passes the metric. The intermediate steps of a passing trace are used as demonstrations. The filter is on the outcome, so a kept trace can still contain a wrong step that happened not to matter."
    },
    {
      "q": "MIPRO names two problems in optimizing a multi-module program. What are they and how does it address each?",
      "a": "<strong>Proposal</strong>: the prompt space is too large, so a proposer LLM is grounded with a dataset summary, a program summary, bootstrapped traces and a tip. <strong>Credit assignment</strong>: only a program-level score exists, so a Bayesian surrogate (TPE sampling over one categorical variable per module for the instruction and one for the demonstration set) learns which choices matter from minibatch scores, with periodic full evaluations of the best-looking configurations."
    },
    {
      "q": "In GEPA, what does a new candidate have to do before it is scored on the validation (Pareto) set?",
      "a": "Beat its parent on the same small minibatch of feedback examples on which the parent's traces were collected. Only then is it added to the pool and evaluated on the whole Pareto set. In the paper most of the rollout budget is still spent on that validation."
    },
    {
      "q": "How does GEPA choose which candidate to mutate next, and why not the one with the best mean?",
      "a": "For each validation instance it records the candidates achieving the best score, removes dominated candidates, and samples one in proportion to the number of instances it leads. Always mutating the best-mean candidate stalls in a local optimum; in the paper's ablation, Pareto-based sampling beats that strategy by an aggregate 6.4 points."
    },
    {
      "q": "What does GRPO remove from PPO, and what replaces it?",
      "a": "The learned value model (and GAE). The baseline is the mean reward of a group of outputs sampled for the same prompt, and the centred reward is divided by the group's standard deviation. The KL penalty to a reference model moves from the per-token reward into the loss."
    },
    {
      "q": "A group of 8 rollouts has 2 successes with binary reward. What are the GRPO advantages?",
      "a": "Mean 0.25, population standard deviation $\\sqrt{0.25\\cdot0.75}=0.433$. Successes get $+\\sqrt3\\approx1.73$, failures $-1/\\sqrt3\\approx-0.58$. In general $+\\sqrt{(G-k)/k}$ and $-\\sqrt{k/(G-k)}$: rare successes get large positive weight."
    },
    {
      "q": "Why does the share of useless prompts grow during RL with a group-relative advantage?",
      "a": "As the policy improves, more prompts are solved in every rollout of the group, so their rewards are identical and their advantage is zero. With per-rollout success probability $p$ and group size $G$ the probability is $p^G+(1-p)^G$. Remedies: dynamic sampling, difficulty screening, refreshing the task pool."
    },
    {
      "q": "SFT, RL and on-policy distillation: classify each by who generates the samples and how dense the signal is.",
      "a": "SFT: the teacher's samples (off-policy), dense per-token signal. RL: the student's samples (on-policy), one sparse reward per rollout. On-policy distillation: the student's samples, dense per-token signal from a teacher's distribution."
    },
    {
      "q": "When does the lecture recommend optimizing context rather than weights?",
      "a": "When the model is only available through an API, when the optimization must be rerun often and quickly, and when environment interactions are expensive (context optimization is more sample-efficient). Weights are preferred when prompting fails on a small model, when distilling a strong teacher into a cheap student, or when the optimized context has become too long."
    },
    {
      "q": "In a trajectory used for SFT, which parts are learned and which are context only?",
      "a": "Learned: the agent's thoughts and actions. Context only: system prompt, task statement and tool outputs. The action format (tool calls, ReAct text, code) is set by the harness, which is why a model trained on one harness carries its conventions into another."
    },
    {
      "q": "Name the five sources of agent data in lecture 11 and the main weakness of each.",
      "a": "<ul><li>Human demonstrations: realistic, expensive, hard to scale.</li><li>Mined from the web and the world: cheap, needs replay to verify.</li><li>Synthesized trajectories: scalable, may never have been executed.</li><li>Synthesized tasks and environments: verifiable by construction, realism depends on the generator.</li><li>Simulated users and environments: unlimited practice, the agent learns the simulator's errors.</li></ul>"
    },
    {
      "q": "How does SWE-smith create a task instance, and what makes it valid?",
      "a": "Build one execution environment per repository, then synthesize bugs inside it (LM-written modifications or rewrites of functions, procedural AST changes, undoing real PRs, combining bugs). A candidate is kept only if it breaks existing tests. An LM writes the issue text. The paper reports 50k instances from 128 repositories."
    },
    {
      "q": "What is criteria drift?",
      "a": "The finding in the EvalGen study that people need criteria to grade outputs, but grading outputs changes the criteria. Criteria therefore cannot be fully fixed before looking at outputs, and the tooling has to support revising criteria and their implementations together."
    },
    {
      "q": "Why does Shankar's flywheel post prefer binary metrics?",
      "a": "They are easier to align an LLM judge to, easier for humans to label consistently, and easier to reason about than Likert scales or fine-grained scores. Quality is decomposed into several binary criteria, which also shows which aspect is failing."
    },
    {
      "q": "What did SWE-smith find about task difficulty as a selection criterion for SFT data?",
      "a": "Difficulty predicts whether the expert solves the task (resolve rates of 58.6%, 41.0% and 17.0% on easy, medium and hard subsets) but not the value of the resulting trajectories: students trained on 500-trajectory sets of average difficulty 2, 4, 6 and 8 scored 12.4%, 10.8%, 13.6% and 12.2% on SWE-bench Verified."
    },
    {
      "q": "Three ways training data goes bad, in the vocabulary of lecture 12.",
      "a": "<strong>Wrong signal</strong>: broken verifiers and successes obtained by shortcuts. <strong>No signal</strong>: tasks too easy or too hard for the current policy. <strong>Redundant signal</strong>: near-duplicates and more of the same source."
    }
  ],
  "projects": [
    {
      "id": "agt-optimization-data-p1",
      "title": "Prompt-optimizer bake-off under a matched rollout budget",
      "level": "core",
      "hours": "12–18",
      "goal": "Build a two-module LM program for a public financial-text task and compare three ways of improving it with the same number of rollouts: bootstrapped few-shot with random search, an instruction proposer with scores in its meta-prompt (OPRO-style), and a reflective loop with instance-wise Pareto selection (GEPA-style). The point is to measure sample efficiency and overfitting to the validation set, not to win.",
      "data": "Public only. Suggested: item classification or field extraction from SEC EDGAR 8-K filings (https://www.sec.gov/edgar, free; respect the fair-access rate limit), with 300–600 examples whose labels you derive from the item codes in the filing header and spot-check by hand, split by filing date into feedback / validation / untouched test. Any local model served through an OpenAI-compatible endpoint, or a small API model, works as the task model.",
      "steps": [
        "Write the program without an agent framework first: module 1 selects the relevant passage, module 2 produces the label or field. Define a deterministic metric and a feedback function that returns text (what was expected, what was produced, which module's output was wrong).",
        "Implement the rollout counter as a wrapper around the program call so that every optimizer is charged identically, including validation rollouts.",
        "Baseline: bootstrap traces that pass the metric, sample 16 demonstration sets, evaluate each on the validation split, keep the best.",
        "OPRO-style: meta-prompt with the best previous instructions and scores, one module at a time.",
        "GEPA-style: minibatch of 3 from the feedback split, reflection call, acceptance test against the parent on the same minibatch, full validation only for accepted children, parent sampling in proportion to the number of validation instances led.",
        "Stop every method at the same rollout budget (within 10%). Evaluate the returned program once on the test split. Repeat with 3 seeds."
      ],
      "deliverables": [
        "Code with a single budget-accounting wrapper",
        "Score-versus-rollouts curves per method with seeds shown",
        "A table of validation score, test score, their gap, prompt length in tokens and cost per call",
        "One page on what the reflective prompts learned that the demonstrations did not, with examples"
      ],
      "acceptance": [
        "Rollout budgets of the three methods differ by at most 10%, and the count includes validation rollouts.",
        "Test accuracy is reported with a 95% confidence interval, and method differences with a paired bootstrap over test examples.",
        "The validation-minus-test gap is reported for every method and seed, next to the number of candidates each method evaluated.",
        "The test split is dated strictly after the feedback and validation splits and is read exactly once per run."
      ],
      "extensions": [
        "Add the same comparison with DSPy's MIPROv2 and GEPA implementations and check that your budget accounting agrees with theirs.",
        "Shrink the validation set from 150 to 30 instances and measure what happens to the selected program's test score."
      ]
    },
    {
      "id": "agt-optimization-data-p2",
      "title": "A data flywheel with a validated judge",
      "level": "core",
      "hours": "10–16",
      "goal": "Take a question-answering assistant over public company filings (your own, from an earlier module, or a minimal retrieval-plus-answer pipeline) and build the evaluation, monitoring and improvement loop around it: binary criteria found by reading outputs, code and LLM validators, measured alignment with your own labels, and corrected traces fed back as retrieved few-shot examples.",
      "data": "Public filings from SEC EDGAR for 20–30 companies and 300 questions you write, or generate and then check by hand. Your own labels are the ground truth; no employer data, no proprietary research.",
      "steps": [
        "Run the assistant on 300 questions and log full traces (retrieved passages, answer, citations).",
        "Read 50 traces before writing any criterion. Write 4–6 binary criteria (for example: every number appears in a cited passage; no statement about a date after the filing date; answers the question asked). Save the rubric with a version number.",
        "Label 150 traces per criterion. Record every time you change a criterion or go back to change a grade.",
        "Implement each criterion as a code check where possible and an LLM judge otherwise. Compute coverage, false failure rate, alignment and Cohen's kappa per criterion and for the set.",
        "Fix the 30 worst traces by hand. Add retrieval of the most similar fixed traces as few-shot demonstrations.",
        "Run the improved assistant on 100 fresh questions, label them, and recompute everything."
      ],
      "deliverables": [
        "Trace log and label store with timestamps and rubric versions",
        "Alignment report per validator with confusion matrices",
        "Before/after pass rates on fresh questions with intervals",
        "A criteria-drift log: what changed, after how many examples, and why"
      ],
      "acceptance": [
        "Each kept validator has false failure rate at most 10% on a held-out half of the labels, or is reported as rejected with its numbers.",
        "Pass rates estimated by the judge on unlabelled traces are corrected for the judge's measured coverage and false failure rate, and the corrected and raw figures are both shown.",
        "The before/after comparison uses fresh questions that were never used to pick few-shot examples, with a 95% interval on the difference.",
        "At least one criterion revision is documented with the re-graded examples."
      ],
      "extensions": [
        "Measure whether prioritising traces where judge and human disagreed beats random selection of few-shot examples for the judge.",
        "Test prompt poisoning: add one adversarial trace to the fixed-trace store and measure how often it is retrieved and whether it changes answers."
      ]
    },
    {
      "id": "agt-optimization-data-p3",
      "title": "Tiny GRPO with a learnability screen",
      "level": "stretch",
      "hours": "20–30",
      "goal": "Implement GRPO for a small open model on a task with an exact verifier and measure how much of each batch carries gradient, with and without task selection. Reproduce in miniature the lecture's claim that the task pool goes stale as the policy improves.",
      "data": "Synthetic and public: generated arithmetic or date-arithmetic word problems with exact answers (for example business-day counts between two dates using a public holiday calendar), 5,000 prompts spanning several difficulty levels. A 0.5B–1.5B open-weight model with LoRA fits on one consumer GPU.",
      "steps": [
        "Write the verifier first and test it against a reference implementation on 1,000 cases.",
        "Implement sampling of G = 8 outputs per prompt, group-standardised advantages with a variance floor, the clipped objective and the KL estimator to the frozen initial model.",
        "Log, per step, the share of groups with identical rewards, split into all-correct and all-wrong.",
        "Compare three task policies at an equal number of generated tokens: uniform sampling, dynamic sampling (resample until the batch has only mixed-outcome groups), and a pre-screen that keeps prompts solved 1–3 times in 4 tries by the initial model, with and without a refresh every 200 steps.",
        "Evaluate on a held-out set stratified by difficulty every 50 steps."
      ],
      "deliverables": [
        "Training code and verifier",
        "Curves of held-out accuracy against generated tokens for each policy",
        "Curves of the zero-variance share over training",
        "A short note on any reward hacking you observed (for example answer-format exploits) and how the verifier was fixed"
      ],
      "acceptance": [
        "Unit test: for a group with identical rewards the gradient of the policy term is exactly zero; for rewards (1,0,0,1,0,0,0,0) the advantages match the closed form +√3 and −1/√3 to 1e-6.",
        "The KL estimator averaged over 10,000 sampled tokens agrees with the exact KL computed from full logits to within 5%.",
        "Policies are compared at equal generated tokens, including the tokens discarded by dynamic sampling.",
        "The zero-variance share is reported at the start and end of training for every policy."
      ],
      "extensions": [
        "Replace the reward by a per-token teacher KL (on-policy distillation from a larger model) and compare steps to reach the same accuracy.",
        "Add a second output format mid-training and measure how fast the policy adapts, as a small analogue of harness overfitting."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The optimizers of 2023–2024 searched over instructions and demonstrations with a scalar score. The current ones read traces: GEPA reflects on rollouts in natural language and keeps a Pareto pool, and agentic proposers search over harness code with the full history of earlier candidates on disk. On the weight side, GRPO-family RL on verifiable environments and on-policy distillation are the standard tools, and the open question has moved from the algorithm to the data: which tasks, which trajectories, which teacher. Open data recipes for agents now run controlled ablations of every pipeline stage, while the evidence on curation versus scale remains split between very small curated sets and large diverse ones. Underneath all of it sits the verifier: benchmark audits and validator-alignment studies show that the metric is where optimization fails first.",
    "threads": [
      {
        "title": "From prompt search to reflective and agentic optimizers",
        "why": "GEPA reports that reflecting on traces lets instruction-only optimization beat joint instruction-and-demonstration search and, on most of its tasks, GRPO at 24,000 rollouts. Meta-Harness moves the search object from prompts to harness code and gives the proposer the source, scores and traces of all earlier candidates. The Darwin Gödel Machine lets the agent edit its own code and keeps an archive rather than a single lineage. The common question is how much history a proposer can use before selection on the validation set becomes the dominant source of apparent gains.",
        "refs": [
          {
            "label": "Agrawal et al. (2025) — GEPA: Reflective Prompt Evolution Can Outperform Reinforcement Learning",
            "url": "https://arxiv.org/abs/2507.19457"
          },
          {
            "label": "Lee et al. (2026) — Meta-Harness: End-to-End Optimization of Model Harnesses",
            "url": "https://arxiv.org/abs/2603.28052"
          },
          {
            "label": "Zhang et al. (2025) — Darwin Gödel Machine: Open-Ended Evolution of Self-Improving Agents",
            "url": "https://arxiv.org/abs/2505.22954"
          },
          {
            "label": "Yuksekgonul et al. (2024) — TextGrad: Automatic \"Differentiation\" via Text",
            "url": "https://arxiv.org/abs/2406.07496"
          },
          {
            "label": "Yang et al. (2023) — Large Language Models as Optimizers (OPRO)",
            "url": "https://arxiv.org/abs/2309.03409"
          }
        ]
      },
      {
        "title": "RL and distillation for agents: signal per rollout",
        "why": "GRPO made RL cheap enough to run without a value model; DAPO documents what breaks at scale (entropy collapse, zero-gradient prompts, length effects) and drops the KL term. On-policy distillation replaces the sparse reward by a teacher's per-token distribution on the student's own samples. Combining per-token teacher signal with sequence-level environment reward is stated as future work in the on-policy distillation post, and alternating prompt and weight optimization is reported to beat either alone.",
        "refs": [
          {
            "label": "Shao et al. (2024) — DeepSeekMath (GRPO, §4.1)",
            "url": "https://arxiv.org/abs/2402.03300"
          },
          {
            "label": "Yu et al. (2025) — DAPO: An Open-Source LLM Reinforcement Learning System at Scale",
            "url": "https://arxiv.org/abs/2503.14476"
          },
          {
            "label": "Lu / Thinking Machines (2025) — On-Policy Distillation",
            "url": "https://thinkingmachines.ai/blog/on-policy-distillation/"
          },
          {
            "label": "Soylu, Potts & Khattab (2024) — Fine-Tuning and Prompt Optimization: Two Great Steps that Work Better Together",
            "url": "https://aclanthology.org/2024.emnlp-main.597/"
          }
        ]
      },
      {
        "title": "Open data recipes: curation versus scale",
        "why": "SWE-smith shows that environments-first synthesis scales task creation and that repository diversity matters at fixed size. OpenThoughts-Agent runs more than 100 controlled ablations over a data pipeline and trains on 100K examples. LIMA and LIMI argue the opposite direction with 1,000 and 78 curated examples. The studies differ in what is held fixed (pool size, training size, human hours), which is why they do not yet contradict each other cleanly.",
        "refs": [
          {
            "label": "Yang et al. (2025) — SWE-smith: Scaling Data for Software Engineering Agents",
            "url": "https://arxiv.org/abs/2504.21798"
          },
          {
            "label": "Raoof et al. (2026) — OpenThoughts-Agent: Data Recipes for Agentic Models",
            "url": "https://arxiv.org/abs/2606.24855"
          },
          {
            "label": "Xiao et al. (2025) — LIMI: Less is More for Agency",
            "url": "https://arxiv.org/abs/2509.17567"
          },
          {
            "label": "Zhou et al. (2023) — LIMA: Less Is More for Alignment",
            "url": "https://arxiv.org/abs/2305.11206"
          },
          {
            "label": "Peng et al. (2026) — Orchard: An Open-Source Agentic Modeling Framework",
            "url": "https://arxiv.org/abs/2605.15040"
          }
        ]
      },
      {
        "title": "Who checks the checker",
        "why": "Every method in this module optimizes against a verifier. The SWE-bench Verified audit filtered out most of the sampled tasks, and the EvalGen study found that people's criteria change while they grade. Flywheel designs therefore treat the judge as a model that must itself be monitored against fresh human labels. How to do this for multi-step agents, where intermediate outputs also need checking, is listed as open in Shankar's post.",
        "refs": [
          {
            "label": "Shankar et al. (2024) — Who Validates the Validators?",
            "url": "https://arxiv.org/abs/2404.12272"
          },
          {
            "label": "Shankar (2024) — Data Flywheels for LLM Applications",
            "url": "https://www.sh-reya.com/blog/ai-engineering-flywheel/"
          },
          {
            "label": "OpenAI (2024) — Introducing SWE-bench Verified",
            "url": "https://openai.com/index/introducing-swe-bench-verified/"
          },
          {
            "label": "Tan et al. (2024) — Large Language Models for Data Annotation and Synthesis: A Survey",
            "url": "https://aclanthology.org/2024.emnlp-main.54/"
          }
        ]
      }
    ],
    "openQuestions": [
      "GEPA spends most of its rollouts on validation. What is the right size and refresh policy for the selection set, and at what number of candidates does selection noise exceed the gain from reflection?",
      "Is there a principled exchange rate between prompt-optimization rollouts and RL rollouts as a function of model size, and where is the crossover for a given task?",
      "Does a learnability screen bias what the policy learns, given that it conditions on the current policy's outcomes and discards the tasks it cannot yet solve?",
      "How should failed trajectories be used: discarded, labelled as failures, or mined for their good prefixes? What is the right unit of selection, the trajectory or the step?",
      "Can a judge used as a reward be kept aligned when the policy is trained to maximise it, or does alignment have to be re-measured on-policy at every checkpoint?"
    ],
    "brainstorm": [
      "Take any result of the form 'optimized prompt beats baseline by x points'. How many candidates were scored on the data the claim is made on? Recompute the claim with the winner's-curse correction from the cheatsheet.",
      "Pick one of your own research workflows that already has a deterministic check (a reconciliation, a unit test, a schema validator). What would the environment, the task generator and the reward look like, and what is the cheapest way to cheat that reward?",
      "Which would you rather have for a new domain: 80 trajectories you produced with care, or 10,000 from a teacher model with a pass/fail filter? Write down the measurement that would change your mind.",
      "List the conventions your current harness imposes (tool-call format, file layout, stop condition). Which of them would a model fine-tuned on its traces carry into a different harness?"
    ]
  }
}
);
