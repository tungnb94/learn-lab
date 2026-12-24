LAB.module("ai-agents", {
  "id": "agt-self-improving",
  "order": 9,
  "title": "Self-improving agents: test-time compute, verification, RL for reasoning and open-ended search",
  "summary": "A research supplement that follows Stanford CS329A (Autumn 2025) as six reading groups: repeated sampling and its scaling laws, verifiers and the generation-verification gap, learning from feedback and tree search, RL for reasoning (STaR, GRPO, DAPO), evolutionary and self-modifying search, and long-horizon evaluation. The most quantitative module of the subject: coverage, verifier error rates, search budgets, policy-gradient advantages and time-horizon fits, each tied to how a quant researcher should read an agent result.",
  "sources": [
    {
      "label": "Stanford CS329A: Self-Improving AI Agents (Autumn 2025), course page and reading list",
      "url": "https://cs329a.stanford.edu/"
    },
    {
      "label": "Brown et al. (2024) — Large Language Monkeys: Scaling Inference Compute with Repeated Sampling",
      "url": "https://arxiv.org/abs/2407.21787"
    },
    {
      "label": "Schaeffer et al. (2025) — How Do Large Language Monkeys Get Their Power (Laws)?",
      "url": "https://arxiv.org/abs/2502.17578"
    },
    {
      "label": "Snell et al. (2024) — Scaling LLM Test-Time Compute Optimally can be More Effective than Scaling Model Parameters",
      "url": "https://arxiv.org/abs/2408.03314"
    },
    {
      "label": "Lightman et al. (2023) — Let's Verify Step by Step",
      "url": "https://arxiv.org/abs/2305.20050"
    },
    {
      "label": "Saad-Falcon et al. (2025) — Shrinking the Generation-Verification Gap with Weak Verifiers",
      "url": "https://arxiv.org/abs/2506.18203"
    },
    {
      "label": "Zhou et al. (2023) — Language Agent Tree Search",
      "url": "https://arxiv.org/abs/2310.04406"
    },
    {
      "label": "Inoue et al. (2025) — Wider or Deeper? Adaptive Branching Tree Search",
      "url": "https://arxiv.org/abs/2503.04412"
    },
    {
      "label": "Shao et al. (2024) — DeepSeekMath (GRPO)",
      "url": "https://arxiv.org/abs/2402.03300"
    },
    {
      "label": "Yu et al. (2025) — DAPO",
      "url": "https://arxiv.org/abs/2503.14476"
    },
    {
      "label": "Novikov et al. (2025) — AlphaEvolve white paper",
      "url": "https://storage.googleapis.com/deepmind-media/DeepMind.com/Blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/AlphaEvolve.pdf"
    },
    {
      "label": "Kwa et al. (2025) — Measuring AI Ability to Complete Long Tasks",
      "url": "https://arxiv.org/abs/2503.14499"
    },
    {
      "label": "Patwardhan et al. (2025) — GDPval",
      "url": "https://arxiv.org/abs/2510.04374"
    }
  ],
  "lessons": [
    {
      "id": "agt-self-improving-1",
      "title": "Test-time compute scaling: repeated sampling, coverage and power laws",
      "minutes": 150,
      "links": [
        {
          "label": "CS329A course page (no public slides or videos; this lesson is a reading group)",
          "url": "https://cs329a.stanford.edu/"
        },
        {
          "label": "Brown et al. (2024), Large Language Monkeys: Scaling Inference Compute with Repeated Sampling",
          "url": "https://arxiv.org/abs/2407.21787"
        },
        {
          "label": "Schaeffer et al. (2025), How Do Large Language Monkeys Get Their Power (Laws)?",
          "url": "https://arxiv.org/abs/2502.17578"
        },
        {
          "label": "Snell et al. (2024), Scaling LLM Test-Time Compute Optimally can be More Effective than Scaling Model Parameters",
          "url": "https://arxiv.org/abs/2408.03314"
        },
        {
          "label": "Saad-Falcon et al. (2024), Archon: An Architecture Search Framework for Inference-Time Techniques",
          "url": "https://www.arxiv.org/abs/2409.15254"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li><strong>Coverage and precision are two separate problems</strong> (Brown et al., sections 2 and 4). Coverage, the fraction of problems solved by <em>any</em> of $k$ samples, keeps rising over four orders of magnitude in $k$. With an automatic verifier that converts directly into accuracy: on SWE-bench Lite the paper reports 15.9% with one sample and 56% with 250 samples of DeepSeek-Coder-V2-Instruct, above the 43% single-sample state of the art at the time. Without one (GSM8K, MATH), majority vote and a reward model stop improving at around 100 samples while coverage goes on past 95%.</li><li><strong>The scaling law</strong> (Brown et al., section 3): $\\log c\\approx a\\,k^{b}$, i.e. $c\\approx\\exp(a k^{b})$, fitted per model and task. Note which curves do not fit (the paper flags MiniF2F).</li><li><strong>Where the power law comes from</strong> (Schaeffer et al.). On one problem the failure probability is $(1-p_i)^k$: exponential in $k$. The aggregate $-\\log(\\text{pass}_{\\mathcal D}@k)\\approx a\\,k^{-b}$ appears only when the distribution of single-attempt success rates has a power-law left tail, density $\\propto p^{\\,b-1}$ near zero (Theorems 3.1 and 3.2). The same fact gives a cheaper estimator of $b$: fit the distribution of $p_i$, then simulate.</li><li><strong>How to spend a fixed budget</strong> (Snell et al.). Two levers: search against a process reward model (best-of-N weighted, beam search, lookahead search) and sequential revisions. Which one wins depends on problem difficulty, binned by the base model's own pass rate. Beam search wins at small budgets, and on the easiest bins it gets <em>worse</em> as the budget grows because it exploits the verifier's errors. Choosing the strategy per difficulty bin nearly matches or beats best-of-N with up to 4 times less compute, not counting the cost of estimating difficulty.</li><li><strong>Composition as a search problem</strong> (Archon). Generator, fuser, ranker, critic, verifier and unit-test generator/evaluator are layers of an \"inference-time architecture\"; Bayesian optimization picks the configuration for a target benchmark under a call budget.</li></ul><h3>Predict before you read</h3><ol><li>Each problem's failure rate falls exponentially in $k$. What must the benchmark's distribution of per-problem success rates look like for the average to fall as a power law instead?</li><li>On MATH with 10,000 samples per problem, does majority voting keep tracking coverage? At roughly what $k$ does it flatten?</li><li>In Snell et al.'s FLOPs-matched comparison against a 14 times larger model, on which difficulty levels does extra test-time compute on the small model win, and where does it not?</li></ol><h3>Leave with</h3><p>Sampling more buys coverage almost for free. Accuracy is capped by the selector, and the shape of the scaling curve is a property of the benchmark's hardest problems, not of any single problem.</p><h3>Equity-QR angle</h3><p>Repeated sampling of research code or signal ideas is a multiple-testing machine: coverage is the best in-sample result over $k$ trials, and the verifier is your out-of-sample test. A unit test or a reconciliation against a known number is a near-oracle verifier, so resampling pays. \"Does this backtest look right\" is a weak verifier, so resampling mostly produces convincing false positives. Before scaling $k$, measure the pass@k curve on tasks with known answers and the precision of whatever selects the winner. The heavy left tail is the practical warning: a few very hard tasks set the slope, so a budget that looks adequate on the average task is far too small for them.</p>"
    },
    {
      "id": "agt-self-improving-2",
      "title": "Robust verification: verifiers, process reward models and weak-verifier ensembles",
      "minutes": 150,
      "links": [
        {
          "label": "CS329A course page (reading group)",
          "url": "https://cs329a.stanford.edu/"
        },
        {
          "label": "Cobbe et al. (2021), Training Verifiers to Solve Math Word Problems",
          "url": "https://arxiv.org/abs/2110.14168"
        },
        {
          "label": "Lightman et al. (2023), Let's Verify Step by Step",
          "url": "https://arxiv.org/abs/2305.20050"
        },
        {
          "label": "Wang et al. (2023), Math-Shepherd: Verify and Reinforce LLMs Step-by-step without Human Annotations",
          "url": "https://arxiv.org/abs/2312.08935"
        },
        {
          "label": "Saad-Falcon et al. (2025), Shrinking the Generation-Verification Gap with Weak Verifiers (Weaver)",
          "url": "https://arxiv.org/abs/2506.18203"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li><strong>The generate-then-rank recipe</strong> (Cobbe et al.). Fine-tune a generator briefly, sample 100 completions per training problem, label each by its final answer, and train a verifier on those labels. At test time rank 100 samples and return the top one. Two details matter: the token-level verifier (a value function after every token) ends up better than the solution-level one, and test accuracy rises with the number of completions up to about 400 and then falls, which the authors attribute to search finding solutions that fool the verifier.</li><li><strong>Outcome versus process supervision</strong> (Lightman et al.). An outcome reward model (ORM) is trained on final-answer labels, a process reward model (PRM) on human labels for every step, supervised up to the first wrong step. A solution's PRM score is the product of its step probabilities. On their MATH subset, best-of-1860 selection gives 78.2% with the PRM, 72.4% with the ORM and 69.6% with majority voting. Active learning (show labelers the most convincing wrong-answer solutions) improves data efficiency 2.6 times.</li><li><strong>Process labels without humans</strong> (Math-Shepherd). From an intermediate step, a \"completer\" finishes $N$ solutions. Hard estimation labels the step good if any completion reaches the right answer, soft estimation uses the fraction that do. These are Monte Carlo estimates of the step's value, and the paper finds label accuracy of 86% for hard estimation at $N=4$ on a hand-checked sample, declining for larger $N$ because of false positives. The solution score is the minimum over steps.</li><li><strong>The generation-verification gap</strong> (Weaver): Pass@K minus the success rate of the selected response. Verifier quality varies a lot, so a weighted ensemble beats a naive average (by up to 11.2 points when weights are learned from labels). Weaver gets the weights without many labels by fitting a weak-supervision latent-variable model: binarize each verifier's score, drop the bad ones, assume votes are conditionally independent given correctness, and solve moment equations for each verifier's accuracy. A distilled 400M cross-encoder keeps about 98% of the accuracy. The abstract claims a 99.97% saving in verification FLOPs, but the FLOP counts printed in the paper give about 97%.</li></ul><h3>Predict before you read</h3><ol><li>In Cobbe et al., does ranking more and more samples with a fixed verifier keep helping? If not, why would accuracy go <em>down</em>?</li><li>Lightman et al. score a solution by the product of step probabilities, Math-Shepherd by the minimum. Which one penalizes long correct solutions, and by how much if each step has probability 0.98?</li><li>With 33 verifiers of very different accuracy, would you expect a plain average of their scores to beat the single best verifier?</li></ol><h3>Leave with</h3><p>A verifier is a classifier that is being attacked by its own generator: the more samples you rank, the more its false positives decide the outcome. Step-level supervision and accuracy-weighted ensembles both exist to push that false-positive rate down.</p><h3>Equity-QR angle</h3><p>The weak-supervision model in Weaver is the same problem as combining analysts or signals of unknown hit rate without ground truth: agreement rates identify accuracies only under conditional independence, and correlated voters (two judges built on the same base model, two signals built on the same data) get double counted. PRM labels by rollout are the analog of scoring an intermediate research decision by the distribution of final outcomes it leads to. What to measure for an LLM judge of research output: false-positive rate on known-bad cases, how it moves with the number of candidates ranked, and pairwise error correlation between judges.</p>"
    },
    {
      "id": "agt-self-improving-3",
      "title": "Learning from feedback, multi-step reasoning and planning",
      "minutes": 180,
      "links": [
        {
          "label": "CS329A course page (reading group)",
          "url": "https://cs329a.stanford.edu/"
        },
        {
          "label": "Yao et al. (2022), ReAct: Synergizing Reasoning and Acting in Language Models",
          "url": "https://arxiv.org/abs/2210.03629"
        },
        {
          "label": "Gehring et al. (2024), RLEF: Grounding Code LLMs in Execution Feedback with Reinforcement Learning",
          "url": "https://arxiv.org/abs/2410.02089"
        },
        {
          "label": "Bai et al. (2022), Constitutional AI: Harmlessness from AI Feedback",
          "url": "https://arxiv.org/abs/2212.08073"
        },
        {
          "label": "Goldie et al. (2025), Synthetic Data Generation and Multi-Step RL for Reasoning and Tool Use (SWiRL)",
          "url": "https://arxiv.org/abs/2504.04736"
        },
        {
          "label": "Zhou et al. (2023), Language Agent Tree Search Unifies Reasoning, Acting and Planning in Language Models (LATS)",
          "url": "https://arxiv.org/abs/2310.04406"
        },
        {
          "label": "Biju et al. (2025), SPRINT: Enabling Interleaved Planning and Parallelized Execution in Reasoning Models",
          "url": "https://arxiv.org/abs/2506.05745"
        },
        {
          "label": "Prasad et al. (2024), ADaPT: As-Needed Decomposition and Planning with Language Models",
          "url": "https://arxiv.org/abs/2311.05772"
        },
        {
          "label": "Inoue et al. (2025), Wider or Deeper? Scaling LLM Inference-Time Compute with Adaptive Branching Tree Search (AB-MCTS)",
          "url": "https://arxiv.org/abs/2503.04412"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li><strong>Three sources of feedback.</strong> The environment (ReAct interleaves reasoning traces with actions and observations), execution results (RLEF trains a code model with RL over multi-turn episodes in which failed public tests are fed back before the private tests decide the reward), and another model (Constitutional AI: a supervised phase of self-critique and revision, then RL against a preference model trained on AI comparisons, RLAIF).</li><li><strong>Why independent sampling is the baseline to beat.</strong> RLEF's motivation is that base models rarely gain more from feedback than from simply sampling again. After training, the paper reports state-of-the-art CodeContests results with an order of magnitude fewer samples.</li><li><strong>Step-wise credit</strong> (SWiRL). A multi-step trajectory is cut into one sub-trajectory per action; a judge model filters them, and RL optimizes each step with a model-judged reward. The filtering ablation is the interesting part: process-only filtering (every step reasonable, final answer not checked) works best.</li><li><strong>Search over trajectories.</strong> LATS runs MCTS with six operations (selection by UCT, expansion of $n$ sampled actions, evaluation by an LM value function, simulation, backpropagation, reflection on failures). It needs an environment that can be reverted to an earlier state. AB-MCTS removes the fixed width: every node has a GEN child meaning \"sample a new answer here\", and Thompson sampling over Bayesian posteriors decides between going wider and refining an existing answer.</li><li><strong>Planning structure.</strong> ADaPT decomposes a sub-task only when the executor fails on it, recursively. SPRINT fine-tunes a reasoning model to alternate planning with parallel execution of independent sub-tasks, cutting sequential tokens (the paper reports up to 39% fewer on long problems) at matched accuracy.</li></ul><h3>Predict before you read</h3><ol><li>UCT picks the child with the highest $V+w\\sqrt{\\ln N/n}$. What value does it give an action that has never been tried, and why does that make it unusable for \"generate one more candidate\" when candidates are unlimited?</li><li>In SWiRL's ablation, which filter gives the best downstream accuracy: none, outcome only, process only, or both?</li><li>ADaPT against plan-and-execute: if the executor fails 20% of sub-tasks, what happens to a plan with five AND-ed steps under each scheme?</li></ol><h3>Leave with</h3><p>Feedback is useful only if the model was trained or prompted to condition on it, and every search method here is a different answer to one allocation question: spend the next call on a fresh attempt or on improving an existing one.</p><h3>Equity-QR angle</h3><p>A research agent that iterates on a failing backtest is doing refinement. One that restarts from a new hypothesis is going wider. If the first attempts are usually dead ends (wrong data, wrong universe), width wins; if they are near misses (an off-by-one in the lag), depth wins, and the feedback that tells the two apart is worth more than either. The danger specific to trading research is that the \"environment feedback\" is a backtest P&amp;L: an agent trained or prompted to act on it will learn to overfit it. Feed back checks that are not the objective: look-ahead tests, reconciliation counts, unit tests on the data pipeline.</p>"
    },
    {
      "id": "agt-self-improving-4",
      "title": "Train-time scaling: STaR, GRPO and DAPO",
      "minutes": 150,
      "links": [
        {
          "label": "CS329A course page (reading group)",
          "url": "https://cs329a.stanford.edu/"
        },
        {
          "label": "Zelikman et al. (2022), STaR: Bootstrapping Reasoning With Reasoning",
          "url": "https://arxiv.org/pdf/2203.14465"
        },
        {
          "label": "Shao et al. (2024), DeepSeekMath (section 4: Group Relative Policy Optimization)",
          "url": "https://arxiv.org/abs/2402.03300"
        },
        {
          "label": "Yu et al. (2025), DAPO: An Open-Source LLM Reinforcement Learning System at Scale",
          "url": "https://arxiv.org/abs/2503.14476"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li><strong>STaR as filtered self-imitation.</strong> Generate a rationale and an answer with a few-shot prompt, keep the rationales whose answer is right, fine-tune, repeat. Section 3.1 of the paper shows this approximates a policy gradient with an indicator reward: wrong samples get zero weight, right samples get weight one. Because failed problems give no signal, the loop stalls, and \"rationalization\" (generate a rationale with the answer given as a hint, then train as if there had been no hint) is the patch.</li><li><strong>GRPO removes the critic.</strong> PPO needs a value model about as large as the policy. GRPO samples a group of $G$ outputs per question and uses the group as its own baseline: $\\hat A_i=(r_i-\\operatorname{mean}(\\mathbf r))/\\operatorname{std}(\\mathbf r)$, the same value for every token of output $i$ under outcome supervision. The objective keeps PPO's clipped ratio and adds a KL term to a reference model in the loss, not in the reward.</li><li><strong>What breaks at scale</strong> (DAPO). Naive GRPO on Qwen2.5-32B reaches 30 points on AIME 2024. Four changes take it to 50: Clip-Higher (decoupled $\\varepsilon_{\\text{low}}=0.2$, $\\varepsilon_{\\text{high}}=0.28$, against entropy collapse), Dynamic Sampling (drop prompts whose group is all correct or all wrong and keep sampling until the batch is full), a token-level loss (average over all tokens in the batch, not per sample), and Overlong Reward Shaping (mask or softly penalize truncated outputs). DAPO also drops the KL term.</li><li><strong>The ablation table</strong> (DAPO Table 1): 30, then 36 with overlong filtering, 38 with Clip-Higher, 41 with soft overlong punishment, 42 with token-level loss, 50 with dynamic sampling. Read it as a cumulative path, not as independent effects.</li></ul><h3>Predict before you read</h3><ol><li>With binary rewards and a group of 16, what is the GRPO advantage of the single correct output when 1 of 16 is correct? When 15 of 16 are?</li><li>With $\\varepsilon=0.2$, up to what probability does a token with $\\pi_{\\text{old}}=0.01$ and positive advantage still receive a gradient? What about a token at 0.9? Which kind of token does the clip actually constrain?</li><li>DAPO reports that training-set reward correlates poorly with validation accuracy. What does that imply about using reward curves to pick a checkpoint?</li></ol><h3>Leave with</h3><p>RL for reasoning is policy gradient with a cheap baseline, and most of the engineering is about keeping the gradient informative: groups with mixed outcomes, enough entropy to explore, and rewards that are not corrupted by truncation.</p><h3>Equity-QR angle</h3><p>The group-relative advantage is a cross-sectional z-score: demean and scale within the group, so only relative rank inside the group matters, exactly like scoring stocks within a date. The same pathologies carry over. A group with no dispersion carries no information (DAPO's dynamic sampling is the analog of dropping dates with degenerate cross-sections), and dividing by a small standard deviation inflates noise. If you fine-tune a small model on a verifiable finance task (unit-tested factor code, numerical answers from filings), log the fraction of zero-variance groups and the policy entropy, and select checkpoints on held-out problems, never on training reward.</p>"
    },
    {
      "id": "agt-self-improving-5",
      "title": "Open-ended evolution, large-scale search and deep-research agents",
      "minutes": 180,
      "links": [
        {
          "label": "CS329A course page (reading group)",
          "url": "https://cs329a.stanford.edu/"
        },
        {
          "label": "Zhang et al. (2025), Darwin Gödel Machine: Open-Ended Evolution of Self-Improving Agents (the course page titles this link \"Automated design of agentic systems\"; arXiv 2505.22954 is the Darwin Gödel Machine paper)",
          "url": "https://arxiv.org/pdf/2505.22954"
        },
        {
          "label": "Lu et al. (2024), The AI Scientist: Towards Fully Automated Open-Ended Scientific Discovery",
          "url": "https://arxiv.org/abs/2408.06292"
        },
        {
          "label": "Novikov et al. (2025), AlphaEvolve: A coding agent for scientific and algorithmic discovery (white paper)",
          "url": "https://storage.googleapis.com/deepmind-media/DeepMind.com/Blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/AlphaEvolve.pdf"
        },
        {
          "label": "Li et al. (2022), Competition-Level Code Generation with AlphaCode",
          "url": "https://arxiv.org/pdf/2203.07814"
        },
        {
          "label": "AlphaCode Team (2023), AlphaCode 2 Technical Report",
          "url": "https://storage.googleapis.com/deepmind-media/AlphaCode2/AlphaCode2_Tech_Report.pdf"
        },
        {
          "label": "Li et al. (2025), Search-o1: Agentic Search-Enhanced Large Reasoning Models",
          "url": "https://arxiv.org/pdf/2501.05366"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li><strong>Sample, filter, cluster, submit</strong> (AlphaCode). The metric is $n@k$: $k$ samples, $n$ submissions. Sampling goes to millions per problem. Filtering on the example tests removes about 99% of samples, and clustering by behaviour on generated inputs picks one program per cluster, largest first, for the 10 submissions. AlphaCode 2 keeps the pipeline with Gemini-based policies and a learned scoring model: about 95% filtered, 43% of problems solved within 10 attempts against 25% for AlphaCode, and roughly 10,000 times better sample efficiency.</li><li><strong>Evolution with an automatic evaluator</strong> (AlphaEvolve). A user supplies a program with marked blocks and an <code>evaluate</code> function returning scalar metrics. The loop samples parents and inspirations from a program database (inspired by MAP-elites and island models), asks an LLM ensemble (Gemini 2.0 Flash for throughput, Pro for quality) for diffs, evaluates, and stores. An evaluation cascade tests cheap cases first. The headline mathematical result is a rank-48 algorithm for multiplying $4\\times4$ complex matrices, against 49 from applying Strassen recursively.</li><li><strong>Self-modifying agents</strong> (Darwin Gödel Machine). The agent edits its own code; each variant is scored on a coding benchmark and added to an archive. Parents are chosen with a weight that rises steeply (a sigmoid) with score and falls with their number of children, so weak branches stay alive as stepping stones. Reported: SWE-bench 20.0% to 50.0%, Polyglot 14.2% to 30.7%, with ablations removing self-improvement or the archive. Evaluation is staged (on SWE-bench: 10 tasks, then 60, then 200 for the best).</li><li><strong>End-to-end research loops</strong> (The AI Scientist): idea, code, experiments, paper, and an LLM reviewer whose balanced accuracy on ICLR 2022 decisions is 65% against 66% for humans in the paper's comparison. The generator and the judge are the same class of model, so ask what the review score can and cannot certify.</li><li><strong>Retrieval inside reasoning</strong> (Search-o1): the model issues searches when it meets a knowledge gap, and a separate Reason-in-Documents step condenses retrieved pages before they enter the chain of thought.</li></ul><h3>Predict before you read</h3><ol><li>After filtering on example tests, AlphaCode still has thousands of candidates and 10 submissions. Why pick from the <em>largest</em> behavioural clusters first?</li><li>In the DGM ablation without an archive (keep only the latest agent), what happens after a self-modification that lowers the score?</li><li>AlphaEvolve needs only thousands of LLM samples where its predecessor FunSearch used millions. Which design changes does the white paper credit?</li></ol><h3>Leave with</h3><p>Every system here is generate-and-test with a machine-checkable score. The quality of the evaluator, and whether selection and reporting use the same tasks, decides how much of the reported gain is real.</p><h3>Equity-QR angle</h3><p>An AlphaEvolve loop with a backtest as <code>evaluate</code> is automated data mining: the archive's best score is a maximum over thousands of noisy trials, so the deflated-Sharpe and backtest-overfitting corrections apply directly. Use evolution where the evaluator is exact (solver speed, execution-simulator latency, a numerical bound), and where the evaluator is a noisy P&amp;L, hold out a period the loop never sees and count the trials. AlphaCode's clustering has a clean research analog: group candidate signals by behaviour (return correlation) and keep one per cluster.</p>"
    },
    {
      "id": "agt-self-improving-6",
      "title": "Agentic evaluations and long-horizon tasks",
      "minutes": 120,
      "links": [
        {
          "label": "CS329A course page (reading group)",
          "url": "https://cs329a.stanford.edu/"
        },
        {
          "label": "Kwa et al. (2025), Measuring AI Ability to Complete Long Tasks",
          "url": "https://arxiv.org/abs/2503.14499"
        },
        {
          "label": "Patwardhan et al. (2025), GDPval: Evaluating AI Model Performance on Real-World Economically Valuable Tasks",
          "url": "https://arxiv.org/abs/2510.04374"
        },
        {
          "label": "Patel et al. (2025), DeepScholar-Bench: A Live Benchmark and Automated Evaluation for Generative Research Synthesis",
          "url": "https://arxiv.org/abs/2508.20033"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li><strong>The time-horizon metric</strong> (Kwa et al.). Tasks are rated by the geometric mean time of successful human baselines. For each agent, fit $p_{\\text{success}}=\\sigma\\big((\\log h_{\\text{agent}}-\\log t_{\\text{task}})\\,\\beta_{\\text{agent}}\\big)$; $h_{\\text{agent}}$ is the 50% horizon. Regressing log horizon on release date gives a doubling time of about 7 months (207 days, bootstrap 95% interval 166 to 240) for 2019 to 2025.</li><li><strong>Reliability costs a factor of about five.</strong> The 80% horizon doubles at the same rate but is 4 to 6 times shorter than the 50% horizon. That ratio is a statement about the logistic slope $\\beta$.</li><li><strong>External validity checks:</strong> the same method on SWE-bench Verified, a split by \"messiness\" factors (models do worse on messier tasks at equal length, with a similar trend over time), and internal pull requests. The paper states the limits itself: 170 tasks, software and research engineering only, low-context baseliners.</li><li><strong>Grading by expert preference</strong> (GDPval): 44 occupations in 9 sectors, 1,320 tasks, a 220-task gold subset graded by blinded pairwise comparison against a human expert's deliverable. The best model's deliverables were rated as good as or better than the expert's in 47.6% of comparisons on the gold tasks. The speed and cost analysis is a small model you can reproduce: expected time under \"try the model, review, fix it yourself if needed\" is $M_T+R_T+(1-w)H_T$.</li><li><strong>Evaluating long-form synthesis</strong> (DeepScholar-Bench): the task is to write a related-work section for a recent arXiv paper, scored on knowledge synthesis (organization, nugget coverage), retrieval quality (relevance rate, reference coverage, document importance) and verifiability (citation precision, claim coverage). No system exceeds a geometric mean of 31% across the metrics.</li></ul><h3>Predict before you read</h3><ol><li>If the 80% horizon is 5 times shorter than the 50% horizon, what is the logistic slope per doubling of task length?</li><li>In GDPval's \"try once, then fix it\" scenario with review time $R_T$ and human time $H_T$, what win rate does the model need before using it saves any time at all?</li><li>Why does DeepScholar-Bench draw its queries from <em>recent</em> arXiv papers and refresh them?</li></ol><h3>Leave with</h3><p>Long-horizon capability is reported as a point on a success-versus-difficulty curve. The level of reliability you choose (50%, 80%, 99%) changes the answer by one to two orders of magnitude, so always ask which point is being quoted.</p><h3>Equity-QR angle</h3><p>For a research workflow the relevant number is not the 50% horizon but the horizon at the reliability you need, plus the cost of checking. GDPval's formula says an agent saves time only when its acceptance rate exceeds review time divided by do-it-yourself time, so cheap verification (tests, reconciliations) matters as much as model quality. Time-horizon trend fits are short time series with model-selection freedom: treat the doubling time like any other extrapolated growth rate, with its interval and with the question of whether your tasks (messy data, unclear specs) resemble the benchmark's. DeepScholar-style metrics transfer directly to scoring an agent's literature review: citation precision and claim coverage are checkable on a sample.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Coverage (pass@k)",
      "formula": "\\text{pass}_i@k = 1-(1-p_i)^k,\\qquad \\text{pass}_{\\mathcal D}@k=\\mathbb E_i\\big[1-(1-p_i)^k\\big]",
      "note": "Probability that at least one of k independent samples is correct. It is an upper bound on what any selector can deliver from those samples."
    },
    {
      "term": "Exponentiated power law (Brown et al.)",
      "formula": "c(k)\\approx \\exp\\!\\big(a\\,k^{b}\\big),\\quad a \\lt 0,\\ b \\lt 0",
      "note": "Empirical fit of coverage against samples, per model and task. Equivalent to -log c ≈ |a| k^{-|b|}. Not exact: the paper shows curves that deviate."
    },
    {
      "term": "Origin of the power law (Schaeffer et al.)",
      "formula": "p_{\\mathcal D}(p)\\sim C\\,p^{\\,b-1}\\ (p\\to 0)\\iff -\\log \\text{pass}_{\\mathcal D}@k\\sim a\\,k^{-b}",
      "note": "Per-problem failure is exponential in k. The aggregate is a power law only if the density of single-attempt success rates has a power-law left tail. For Beta(α, β) success rates the exponent is α."
    },
    {
      "term": "Generation-verification gap",
      "formula": "\\text{gap}(K)=\\text{Pass@}K-\\Pr[\\text{selected response is correct}]",
      "note": "Weaver's definition. Zero with an oracle verifier. It usually widens with K because coverage rises faster than the selector's accuracy."
    },
    {
      "term": "Resampling against an imperfect verifier",
      "formula": "\\Pr[\\text{correct}\\mid\\text{accepted}]=\\frac{p\\,t}{p\\,t+(1-p)\\,f}",
      "note": "p = sample accuracy, t = true-positive rate, f = false-positive rate. Independent of the number of attempts: more samples reduce abstention, not the share of wrong accepted answers (Stroebl et al.)."
    },
    {
      "term": "ORM vs PRM",
      "note": "Outcome reward model: one score per solution, trained on final-answer labels (Cobbe et al.). Process reward model: one score per step, trained on step labels from humans (Lightman et al., PRM800K) or from rollouts (Math-Shepherd)."
    },
    {
      "term": "PRM aggregation",
      "formula": "s_{\\text{prod}}=\\prod_{j} q_j,\\qquad s_{\\min}=\\min_j q_j,\\qquad s_{\\text{last}}=q_{J}",
      "note": "Product (Lightman et al.), minimum (Math-Shepherd) or the last step's score (Snell et al.). The product shrinks with length; the minimum does not."
    },
    {
      "term": "Automatic step labels (Math-Shepherd)",
      "formula": "y^{\\text{SE}}=\\frac1N\\sum_{j=1}^N \\mathbb 1[a_j=a^\\star],\\qquad y^{\\text{HE}}=\\mathbb 1\\big[\\exists j:\\ a_j=a^\\star\\big]",
      "note": "Complete the solution N times from the step and check the final answers. Soft estimation is a Monte Carlo value estimate. Hard estimation's false-positive rate grows with N."
    },
    {
      "term": "Naive-Bayes verifier ensemble",
      "formula": "\\log\\frac{\\Pr[Y=1\\mid s]}{\\Pr[Y=0\\mid s]}=\\log\\frac{\\pi}{1-\\pi}+\\sum_i \\log\\frac{\\Pr[S_i=s_i\\mid Y=1]}{\\Pr[S_i=s_i\\mid Y=0]}",
      "note": "With conditionally independent binary verifiers, each vote adds its log-likelihood ratio. Accurate verifiers get large weights, coin-flip verifiers get zero. Weaver estimates the accuracies by weak supervision."
    },
    {
      "term": "UCT (used by LATS)",
      "formula": "\\mathrm{UCT}(s)=V(s)+w\\sqrt{\\frac{\\ln N(p)}{N(s)}}",
      "note": "Value plus exploration bonus; p is the parent. Infinite for an unvisited child, which is why AB-MCTS replaces it with Thompson sampling when new children can always be generated."
    },
    {
      "term": "Lookahead-search cost (Snell et al.)",
      "formula": "\\text{cost}=N\\,(k+1)\\ \\text{generations}",
      "note": "N beams, k-step rollouts used only to score the current step. At equal budget, lookahead keeps fewer beams than beam search or best-of-N."
    },
    {
      "term": "STaR as policy gradient",
      "formula": "\\nabla J=\\sum_i \\mathbb E_{\\hat r,\\hat y\\sim p_M(\\cdot\\mid x_i)}\\big[\\mathbb 1(\\hat y=y_i)\\,\\nabla\\log p_M(\\hat y,\\hat r\\mid x_i)\\big]",
      "note": "Fine-tuning on rationales that led to correct answers is a policy gradient with indicator reward and no baseline. Problems never solved contribute nothing, hence rationalization."
    },
    {
      "term": "GRPO advantage (outcome supervision)",
      "formula": "\\hat A_{i,t}=\\frac{r_i-\\operatorname{mean}(\\mathbf r)}{\\operatorname{std}(\\mathbf r)}\\quad\\text{for every token } t \\text{ of output } i",
      "note": "Group of G outputs for one question serves as its own baseline: no value network. With binary rewards and m of G correct, correct outputs get sqrt((G-m)/m) and wrong ones -sqrt(m/(G-m))."
    },
    {
      "term": "DAPO objective",
      "formula": "J=\\mathbb E\\Big[\\frac{1}{\\sum_i|o_i|}\\sum_{i=1}^G\\sum_{t=1}^{|o_i|}\\min\\big(r_{i,t}\\hat A_{i,t},\\ \\operatorname{clip}(r_{i,t},1-\\varepsilon_{\\text{low}},1+\\varepsilon_{\\text{high}})\\hat A_{i,t}\\big)\\Big]",
      "note": "Token-level average, decoupled clip (0.2 below, 0.28 above in the paper), no KL term, and only groups with mixed outcomes, neither all correct nor all wrong, are kept (dynamic sampling)."
    },
    {
      "term": "50% time horizon (Kwa et al.)",
      "formula": "p=\\sigma\\big(\\beta\\,(\\log_2 h_{50}-\\log_2 t)\\big),\\qquad h_{q}=h_{50}\\,2^{-\\operatorname{logit}(q)/\\beta}",
      "note": "t = human time for the task. h50 is where the fitted curve crosses 50%. The 80% horizon is 2^{ln 4/β} times shorter: 4 to 6 times in the paper."
    },
    {
      "term": "Try-n-then-fix time (GDPval)",
      "formula": "\\mathbb E[T_n]=(M_T+R_T)\\,\\frac{1-(1-w)^n}{w}+(1-w)^n H_T",
      "note": "M_T model time, R_T review time, H_T human time, w win rate. With one try the model saves time only if w > (M_T+R_T)/H_T."
    }
  ],
  "flashcards": [
    {
      "q": "Define coverage in repeated sampling and say why it is only an upper bound on accuracy.",
      "a": "Coverage (pass@k) is the fraction of problems for which at least one of $k$ samples is correct. Turning it into accuracy needs a selector that finds the correct sample. With an oracle (unit tests, a proof checker) accuracy equals coverage. With majority vote or a reward model, Brown et al. find accuracy flattens near 100 samples while coverage keeps rising."
    },
    {
      "q": "Per-problem failure falls exponentially in k. Why does benchmark-level −log(pass@k) fall as a power law?",
      "a": "Because the benchmark is a mixture. If the density of single-attempt success rates behaves like $p^{\\,b-1}$ near zero, then $\\mathbb E[(1-p)^k]\\approx\\int C p^{b-1}e^{-kp}\\,dp=C\\,\\Gamma(b)\\,k^{-b}$. The hard tail, not the typical problem, sets the exponent (Schaeffer et al.)."
    },
    {
      "q": "Why does majority voting stop helping as k grows?",
      "a": "It converges to the model's modal answer. If the correct answer is not the most frequent one for a problem, more samples make the wrong mode win with higher probability, even though the correct answer appears among the samples (coverage goes to 1)."
    },
    {
      "q": "What limits resampling until a verifier accepts?",
      "a": "The verifier's false-positive rate. The accepted answer is correct with probability $pt/(pt+(1-p)f)$ whatever the number of attempts. More attempts only make it more likely that something is accepted (Stroebl, Kapoor and Narayanan)."
    },
    {
      "q": "Cobbe et al.: what happens to verifier-ranked accuracy as the number of ranked completions grows?",
      "a": "It improves up to about 400 completions per problem and then declines. The authors' reading: with enough candidates, search finds adversarial solutions that fool the verifier. Their default is 100 completions."
    },
    {
      "q": "Outcome supervision vs process supervision: what does each label, and what did Lightman et al. find?",
      "a": "Outcome: one label per solution from the final answer (cheap, automatic). Process: a label for each step, from humans, up to the first incorrect step. On their MATH subset the PRM selected a correct solution for 78.2% of problems against 72.4% for the ORM and 69.6% for majority voting (best of 1860)."
    },
    {
      "q": "How does Math-Shepherd label a reasoning step without human annotators?",
      "a": "From that step it lets a completer model finish $N$ solutions. Hard estimation: label 1 if any completion reaches the gold answer. Soft estimation: the fraction that do. It is a rollout estimate of the step's value, as in MCTS."
    },
    {
      "q": "What assumption lets weak supervision estimate verifier accuracies without labels, and how does it fail?",
      "a": "Conditional independence of verifier votes given the true label: pairwise agreement rates then factor into products of accuracies and can be solved. It fails when verifiers share errors (same base model, same prompt): correlated verifiers look more accurate than they are and get too much weight."
    },
    {
      "q": "Snell et al.: when does beam search against a PRM beat best-of-N, and when does it hurt?",
      "a": "It wins at small generation budgets and on harder problems. At large budgets its advantage disappears, and on the easiest difficulty bins accuracy falls as the budget grows, a sign that the stronger optimizer is exploiting PRM errors. Lookahead search generally underperforms at equal budget because rollouts cost generations."
    },
    {
      "q": "What is the GEN node in AB-MCTS and why does it need Thompson sampling?",
      "a": "Every node has a GEN child that stands for \"sample a new answer from this node\". It has no children and no visits of its own, so a UCT score cannot be computed for it. AB-MCTS models each action's score with a Bayesian posterior predictive and samples from them to choose between widening (GEN) and refining an existing child."
    },
    {
      "q": "Why does plain STaR stall, and what is rationalization?",
      "a": "Only problems the model already answers correctly produce training data, so unsolved problems never contribute. Rationalization gives the correct answer as a hint, asks for a rationale, keeps it if the answer comes out right, and trains on it with the hint removed."
    },
    {
      "q": "Write the GRPO advantage and say what it replaces.",
      "a": "$\\hat A_i=(r_i-\\operatorname{mean}(\\mathbf r))/\\operatorname{std}(\\mathbf r)$ over the $G$ sampled outputs for the same question. It replaces PPO's learned value function (a second network about the size of the policy) with a group baseline."
    },
    {
      "q": "Name DAPO's four techniques and the failure each addresses.",
      "a": "<ul><li>Clip-Higher: entropy collapse, by letting low-probability tokens rise faster.</li><li>Dynamic Sampling: zero-gradient groups (all correct or all wrong).</li><li>Token-level loss: long samples being under-weighted per token.</li><li>Overlong Reward Shaping: reward noise from truncated outputs.</li></ul>"
    },
    {
      "q": "AlphaCode's selection pipeline in one line each.",
      "a": "<ul><li>Sample very many programs (up to millions).</li><li>Filter on the example tests in the problem statement (removes about 99%).</li><li>Cluster survivors by their outputs on generated test inputs.</li><li>Submit one program from each of the largest clusters, at most 10.</li></ul>"
    },
    {
      "q": "What does the Darwin Gödel Machine keep that a hill-climber discards, and why?",
      "a": "An archive of every agent variant it has produced. Parents are sampled from the whole archive (favouring high scores and few children), so a variant that scored worse than its parent can still be the ancestor of a later improvement. The ablation without the archive stalls after a bad modification."
    },
    {
      "q": "Define the 50% time horizon and state the reported trend.",
      "a": "The human task duration at which a fitted logistic curve of agent success against log task length crosses 50%. Kwa et al. report it doubling about every 7 months from 2019 to 2025 (207 days, 95% interval 166 to 240), with the 80% horizon 4 to 6 times shorter."
    }
  ],
  "projects": [
    {
      "id": "agt-self-improving-p1",
      "title": "Coverage curves, power-law exponents and the generation-verification gap on a local model",
      "level": "core",
      "hours": "10–14",
      "goal": "Measure how repeated sampling scales for a small open model on a task with an exact checker, test the Schaeffer et al. explanation of the power law on your own data, and quantify how much of the coverage three selectors actually recover.",
      "data": "GSM8K test split (public, about 1.3K problems, numeric answers) or HumanEval (164 problems with unit tests). A local 1B to 8B instruct model through Ollama or llama.cpp, or a cheap API model. 200 problems times 200 samples is enough; cache every sample to disk.",
      "steps": [
        "Sample 200 completions per problem at temperature 0.7 to 1.0 for 200 problems. Store the parsed final answer and a correct flag for each.",
        "Estimate pass_i@1 per problem and compute pass@k for k = 1..200 with the unbiased combinatorial estimator of Chen et al. (2021), not by taking the first k samples.",
        "Fit -log(pass@k) = a k^(-b) by least squares in log-log space. Separately fit a scaled Beta distribution to the per-problem success counts (Beta-Binomial likelihood) and predict the curve and the exponent from the fitted left tail.",
        "Plot per-problem -log(pass_i@k) for 20 problems to confirm exponential decay, next to the aggregate curve.",
        "Implement three selectors on the same samples: majority vote, an LLM judge that scores each sample, and judge-weighted voting. Plot success rate against k with coverage on the same axes.",
        "Estimate the judge's true-positive and false-positive rates on a labelled subset and compare the observed plateau with p t / (p t + (1 - p) f) computed per problem."
      ],
      "deliverables": [
        "A notebook with the coverage curve, the two exponent estimates with bootstrap intervals over problems, and the gap-versus-k plot",
        "A one-page note: which problems drive the tail, and at what k each selector stops improving"
      ],
      "acceptance": [
        "Per-problem curves are visibly straight on a log-linear plot while the aggregate is closer to straight on a log-log plot, or you explain why not (no heavy left tail)",
        "The two estimates of b agree within their bootstrap intervals, and the distributional estimate from 50 samples per problem is within 25% of the least-squares estimate from all 200",
        "The generation-verification gap is reported at k = 1, 10, 100 for each selector with a 95% interval",
        "The predicted selector ceiling from measured (t, f) is within 5 points of the observed plateau, or the discrepancy is traced to answer-level correlation of judge errors"
      ],
      "extensions": [
        "Repeat with a second, larger model and overlay the curves after a horizontal shift, as in Brown et al. section 3.2",
        "Add a second judge and estimate both accuracies from agreement rates without labels; compare with the labelled estimate"
      ]
    },
    {
      "id": "agt-self-improving-p2",
      "title": "Wider or deeper: budgeted search for code generation with execution feedback",
      "level": "core",
      "hours": "12–16",
      "goal": "Compare four ways of spending the same number of LLM calls on programming problems with public and hidden tests: independent sampling, sequential refinement, a fixed-width tree, and an adaptive policy that chooses between a new attempt and a refinement with Thompson sampling.",
      "data": "MBPP or HumanEval with the tests split into a visible half (feedback) and a hidden half (scoring), or problems from the public CodeContests dataset. Any API or local code model. Run generated code only inside a sandbox (a container with no network).",
      "steps": [
        "Build the harness: one call returns a program; the visible tests return pass or fail with the error text; the hidden tests are used only for the final score.",
        "Implement best-of-n (pick the first program that passes all visible tests), a single refinement chain of length n, and a tree with fixed width w and depth d with w times d equal to n.",
        "Implement the adaptive policy: each root and each existing node keeps a Beta posterior over the visible-test pass fraction of its descendants; a GEN arm represents a new root; pick the arm with the highest posterior draw.",
        "Run all four at budgets n = 4, 8, 16, 32 on at least 150 problems, three seeds each. Record hidden-test solve rate, tokens, and the fraction of solved problems whose visible-pass program fails hidden tests.",
        "Classify first attempts as near misses or dead ends by whether one refinement fixes them, and relate each method's performance to that mix."
      ],
      "deliverables": [
        "Solve rate against budget for the four methods with paired bootstrap intervals",
        "A table of false positives: programs that pass visible tests and fail hidden ones, by method",
        "A short write-up of where depth helped and where it wasted calls"
      ],
      "acceptance": [
        "All methods are compared at equal call budgets and equal token budgets, with both reported",
        "Differences between methods are tested with a paired test over problems (McNemar or paired bootstrap), not by comparing two unpaired percentages",
        "The adaptive policy is at least as good as the better of pure-wide and pure-deep at every budget, or the write-up shows from the logs why it is not",
        "The visible-pass but hidden-fail rate is reported per method and discussed as verifier false positives"
      ],
      "extensions": [
        "Replace the pass-fraction score with an LLM value estimate and measure how much selection quality drops",
        "Add AlphaCode-style clustering on generated inputs before choosing which program to return"
      ]
    },
    {
      "id": "agt-self-improving-p3",
      "title": "GRPO from scratch on a verifiable task, with the DAPO ablations",
      "level": "stretch",
      "hours": "20–30",
      "goal": "Implement group-relative policy optimization for a small language model on a task with exact rewards, then add DAPO's changes one at a time and measure what each does to accuracy, entropy and the share of zero-gradient groups.",
      "data": "Synthetic arithmetic or the Countdown game (generate problems programmatically, exact checker), or GSM8K for a harder version. A 0.5B to 1.5B open model with LoRA fits on one 12 to 24 GB GPU. Hold out 500 problems that never enter training.",
      "steps": [
        "Write the rollout loop: G = 8 samples per prompt, binary reward from the checker, log-probabilities of sampled tokens stored for the ratio.",
        "Implement the clipped surrogate with advantages (r - mean)/std per group and the sample-level average of the original GRPO; verify the gradient on a toy softmax policy against a finite-difference estimate.",
        "Train the baseline and log per step: mean reward, held-out accuracy, policy entropy, mean length, and the fraction of groups with all-equal rewards.",
        "Add, cumulatively and also one at a time: decoupled clipping (0.2, 0.28), dynamic sampling, token-level averaging, masking of truncated samples.",
        "Evaluate each run with greedy decoding and with pass@k for k up to 64 on the held-out set, base model included."
      ],
      "deliverables": [
        "Training curves for the five configurations",
        "An ablation table with held-out greedy accuracy and pass@64, three seeds each",
        "A note on which change moved entropy and which moved accuracy"
      ],
      "acceptance": [
        "The toy gradient check matches finite differences to within 1e-4 relative error",
        "RL improves held-out greedy accuracy over the starting model by a margin larger than the seed-to-seed standard deviation",
        "The fraction of zero-gradient groups is plotted against training step and dynamic sampling demonstrably removes them from the batch",
        "pass@64 of the base model and of the trained model are both reported, so that a gain in pass@1 can be separated from a gain in coverage"
      ],
      "extensions": [
        "Add a STaR baseline (fine-tune on correct samples only) at equal sample budget and compare",
        "Reward shaping with a step-level verifier, as in the process-supervision variant of GRPO"
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "Three ideas from this module have become standard practice: sample many candidates and select with the best verifier available, train reasoning with policy-gradient methods on verifiable rewards, and report agent capability as a success curve over task length. The open problems sit at the joints: selectors that keep up with coverage when no oracle exists, whether RL on verifiable rewards adds abilities or concentrates probability on ones the base model already had, how far evolutionary search goes when the evaluator is noisy or gameable, and how much weight time-horizon extrapolations can bear.",
    "threads": [
      {
        "title": "Imperfect verifiers as the binding constraint on inference scaling",
        "why": "Coverage scales predictably, selection does not. Stroebl et al. show that with a non-zero false-positive rate the accuracy of resample-until-accepted is bounded whatever the budget, and that weaker models have higher false-positive rates on benchmarks with thin unit tests. Weaver's weak-supervision ensembles and distilled verifiers are one response; the question is how these behave as generators are optimized against them.",
        "refs": [
          {
            "label": "Stroebl, Kapoor & Narayanan (2024) — The Limits of Inference Scaling Through Resampling (earlier title: Inference Scaling fLaws)",
            "url": "https://arxiv.org/abs/2411.17501"
          },
          {
            "label": "Saad-Falcon et al. (2025) — Shrinking the Generation-Verification Gap with Weak Verifiers",
            "url": "https://arxiv.org/abs/2506.18203"
          },
          {
            "label": "Schaeffer et al. (2025) — How Do Large Language Monkeys Get Their Power (Laws)?",
            "url": "https://arxiv.org/abs/2502.17578"
          }
        ]
      },
      {
        "title": "What RL on verifiable rewards actually changes",
        "why": "DeepSeek-R1 showed that reasoning behaviour can be trained with RL on checkable rewards without human reasoning traces, and DAPO published a reproducible recipe. Yue et al. then compared base and RL-trained models at large k and argue the base model's pass@k covers what the RL model solves, so current training sharpens the distribution more than it extends it. Whether that is a property of RL or of today's exploration budgets is unsettled.",
        "refs": [
          {
            "label": "DeepSeek-AI (2025) — DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning",
            "url": "https://arxiv.org/abs/2501.12948"
          },
          {
            "label": "Yu et al. (2025) — DAPO: An Open-Source LLM Reinforcement Learning System at Scale",
            "url": "https://arxiv.org/abs/2503.14476"
          },
          {
            "label": "Yue et al. (2025) — Does Reinforcement Learning Really Incentivize Reasoning Capacity in LLMs Beyond the Base Model?",
            "url": "https://arxiv.org/abs/2504.13837"
          }
        ]
      },
      {
        "title": "Evolutionary and self-modifying search",
        "why": "AlphaEvolve, Mind Evolution and the Darwin Gödel Machine all pair an LLM proposal distribution with an archive and a programmatic evaluator. The pattern works where evaluation is exact and cheap. The open issues are statistical (selection over thousands of noisy evaluations, the same tasks used to select and to report) and safety-related (the DGM paper itself documents sandboxing and discusses agents that game their objective).",
        "refs": [
          {
            "label": "Novikov et al. (2025) — AlphaEvolve white paper",
            "url": "https://storage.googleapis.com/deepmind-media/DeepMind.com/Blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/AlphaEvolve.pdf"
          },
          {
            "label": "Zhang et al. (2025) — Darwin Gödel Machine: Open-Ended Evolution of Self-Improving Agents",
            "url": "https://arxiv.org/abs/2505.22954"
          },
          {
            "label": "Hu, Lu & Clune (2024) — Automated Design of Agentic Systems",
            "url": "https://arxiv.org/abs/2408.08435"
          },
          {
            "label": "Lee et al. (2025) — Evolving Deeper LLM Thinking (Mind Evolution)",
            "url": "https://arxiv.org/abs/2501.09891"
          },
          {
            "label": "Yamada et al. (2025) — The AI Scientist-v2",
            "url": "https://arxiv.org/abs/2504.08066"
          }
        ]
      },
      {
        "title": "Measuring long-horizon capability",
        "why": "The time-horizon metric gives a single interpretable number and a trend, and it has become a reference point for forecasting. Ord shows the same data are fit by a constant failure rate per unit of human task time, which implies much shorter horizons at high reliability than a logistic curve suggests. GDPval and DeepScholar-Bench move toward real deliverables graded by experts or by decomposed automatic metrics, at much higher cost per data point.",
        "refs": [
          {
            "label": "Kwa et al. (2025) — Measuring AI Ability to Complete Long Tasks",
            "url": "https://arxiv.org/abs/2503.14499"
          },
          {
            "label": "Ord (2025) — Is there a half-life for the success rates of AI agents?",
            "url": "https://arxiv.org/abs/2505.05115"
          },
          {
            "label": "Patwardhan et al. (2025) — GDPval",
            "url": "https://arxiv.org/abs/2510.04374"
          },
          {
            "label": "Patel et al. (2025) — DeepScholar-Bench",
            "url": "https://arxiv.org/abs/2508.20033"
          }
        ]
      }
    ],
    "openQuestions": [
      "Can a selector without ground truth keep its false-positive rate flat as the number of candidates grows by orders of magnitude, when the generator is the same family of model as the selector?",
      "Does RL with verifiable rewards discover solutions outside the support of the base model's sampling distribution, and what experiment would separate \"new ability\" from \"higher probability on an old one\"?",
      "How should a self-improving loop account for the number of variants it has evaluated when it reports its best score? Is there an agent-benchmark analog of the deflated Sharpe ratio that is actually used?",
      "Which functional form links success probability to task length: logistic in log time, constant hazard, or something with explicit error recovery? The forms agree near 50% and disagree by orders of magnitude at 99%.",
      "For open-ended deliverables, how much expert grading is needed before an automated grader can be trusted on a new model, given that the grader was validated on older ones?"
    ],
    "brainstorm": [
      "Pick a research task you do weekly that has an exact check (a reconciliation, a unit test, a known figure). Estimate p, then decide from the pass@k curve whether five cheap attempts beat one expensive one.",
      "List the verifiers you already have for agent-written research code and rank them by false-positive rate. Which could be combined, and which are copies of each other?",
      "If you ran an evolutionary loop over signal definitions with a backtest as evaluator, what would you have to hold out, and how many trials could you afford before the best in-sample score means nothing?",
      "What is your own 80% time horizon for delegating to an agent today, measured on your tasks, and how would you estimate the slope?"
    ]
  }
}
);
