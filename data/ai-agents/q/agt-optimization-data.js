LAB.extend("agt-optimization-data", {
  "questions": [
    {
      "id": "agt-optimization-data-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>GRPO with outcome supervision samples $G$ outputs $o_1,\\dots,o_G$ for a prompt $q$, scores them $r_1,\\dots,r_G$, and gives every token of $o_i$ the advantage $\\hat A_i=(r_i-\\bar r)/s$, where $\\bar r$ and $s$ are the mean and standard deviation of the group's rewards. Ignore clipping and the KL term, and consider the per-prompt gradient estimator $\\hat g=\\frac1G\\sum_i\\hat A_i\\nabla_\\theta\\log\\pi_\\theta(o_i\\mid q)$.</p> <ol> <li>Drop the division by $s$ first. Show that $r_i-\\bar r=\\frac{G-1}{G}\\,(r_i-\\bar r_{-i})$, where $\\bar r_{-i}$ is the mean reward of the other $G-1$ samples, and conclude that the mean-centred estimator has expectation $\\frac{G-1}{G}\\nabla_\\theta J(q)$ with $J(q)=\\mathbb E_{o\\sim\\pi_\\theta}[r(o)]$. Why does including the sample's own reward in the baseline not create a bias in direction?</li> <li>Now take binary rewards and a one-parameter policy that succeeds with probability $p=\\sigma(\\theta)$. Show that with standardisation $\\hat g=\\sqrt{\\hat p(1-\\hat p)}$, where $\\hat p=k/G$ is the group's success share, whereas $\\nabla_\\theta J=p(1-p)$.</li> <li>Deduce that, to first order, standardised GRPO ascends $\\sum_q\\phi(p_q)$ with $\\phi'(p)=1/\\sqrt{p(1-p)}$, and identify $\\phi$. Which prompts does this reweighting favour relative to plain policy gradient on $\\sum_qp_q$?</li> <li>Combine this with the probability that a group has identical rewards. Where on the $p$ axis is the expected signal per sampled group largest, and what does that say about dynamic sampling and difficulty screens?</li> </ol>",
      "whyItMatters": "The group-relative advantage is the piece of GRPO that every agent-RL pipeline inherits. Knowing what objective it implicitly optimizes, and where its signal vanishes, explains why task selection matters more than the choice of algorithm.",
      "hints": [
        "Write $\\bar r=\\frac1G r_i+\\frac{G-1}{G}\\bar r_{-i}$. A baseline that does not depend on $o_i$ leaves the score-function estimator unbiased.",
        "For the Bernoulli policy, $\\nabla_\\theta\\log\\pi$ is $1-p$ on a success and $-p$ on a failure. Use the closed-form advantages $+\\sqrt{(G-k)/k}$ and $-\\sqrt{k/(G-k)}$.",
        "Integrate $1/\\sqrt{p(1-p)}$ with the substitution $p=\\sin^2u$. For part 4 multiply the signal $\\sqrt{\\hat p(1-\\hat p)}$ by the probability that the group is not degenerate."
      ],
      "keyPoints": [
        "$r_i-\\bar r=\\frac{G-1}{G}(r_i-\\bar r_{-i})$; the leave-one-out mean is independent of $o_i$, so $\\mathbb E[(r_i-\\bar r_{-i})\\nabla\\log\\pi(o_i)]=\\nabla J$ and the mean-centred estimator is unbiased up to the scalar $(G-1)/G$.",
        "In the Bernoulli case $\\hat g=\\frac1G\\big[k\\sqrt{\\tfrac{G-k}{k}}(1-p)+(G-k)\\sqrt{\\tfrac{k}{G-k}}\\,p\\big]=\\frac{\\sqrt{k(G-k)}}{G}=\\sqrt{\\hat p(1-\\hat p)}$, against a true gradient $p(1-p)$: the standardised update is larger by about $1/\\sqrt{p(1-p)}$.",
        "$\\phi(p)=2\\arcsin\\sqrt p$, the variance-stabilising transform of a binomial proportion. Relative to plain policy gradient, prompts with $p$ near 0 or 1 are upweighted: a move from 0.95 to 0.96 counts for more than a move from 0.50 to 0.51.",
        "The standardisation is a ratio of two statistics of the same sample, so the statement holds to first order only; for small $G$ the estimator is biased and for $k\\in\\{0,G\\}$ it is undefined (implementations add a floor to $s$ and get zero).",
        "Expected signal per sampled group is $\\mathbb E[\\sqrt{\\hat p(1-\\hat p)}]$, which is maximal at $p=1/2$ and vanishes at the ends where the degenerate probability $p^G+(1-p)^G$ goes to 1. The objective weights extreme prompts most, but they rarely produce a usable group: this is the case for resampling until groups are mixed and for screening out tasks solved never or always."
      ],
      "followUps": [
        "Repeat part 2 with the sample standard deviation (divide by G − 1). How does the implied objective change for small G?",
        "DAPO removes the KL term and decouples the clipping bounds. Which of the two changes interacts with the reweighting derived here, and how?",
        "With process supervision the paper sums normalised step rewards over the remaining steps. Is there an analogous leave-one-out argument?"
      ],
      "source": {
        "label": "Shao et al. (2024), DeepSeekMath, §4.1.1–4.1.2 (GRPO objective and outcome supervision), extended",
        "url": "https://arxiv.org/abs/2402.03300",
        "relation": "adapted from"
      }
    },
    {
      "id": "agt-optimization-data-q2",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>The GEPA paper states that across its tasks GEPA outperforms GRPO by 6% on average while using up to 35 times fewer rollouts. In the Qwen3-8B table, GRPO is run for a fixed 24,000 rollouts per task with LoRA (rank 16) and a group size of 12, with hyperparameters explored by hand; GEPA's budget is capped at what MIPROv2 used on the same benchmark; most of GEPA's rollouts are spent scoring candidates on the validation set; and on AIME-2025 GRPO scores 38.00 against GEPA's 32.00.</p> <ol> <li>List the ways in which \"a rollout\" is not the same unit of cost for the two methods. What is spent per rollout in each, and what is spent outside rollouts?</li> <li>The two methods change different objects: a prompt of a frozen model versus the weights of that model. Give two deployment situations in which the comparison at equal rollouts answers the wrong question, one in each direction.</li> <li>Which features of the experimental design favour the prompt optimizer, and which favour RL? Say what evidence in the paper would let you check each.</li> <li>State the claim you would be willing to sign after reading the paper, in one sentence, and the experiment that would most change your mind.</li> </ol>",
      "whyItMatters": "The choice between optimizing context and optimizing weights is the main decision of lecture 9. A headline sample-efficiency ratio is only useful if you know which costs it counts and where the curves cross.",
      "hints": [
        "A GEPA iteration includes calls to a reflection model in addition to task-model rollouts. A GRPO step includes backward passes and needs weight access.",
        "Think about inference cost after optimization: prompt length for one method, a served adapter or model for the other. Then think about what happens when the task model is replaced.",
        "Ask how the RL baseline's budget and hyperparameters were chosen, whether its curve had flattened at 24,000 rollouts, and which data each method used for model selection."
      ],
      "keyPoints": [
        "Cost units differ: GEPA pays task-model inference plus reflection-model calls per mutation and re-scores accepted candidates on the whole validation set; GRPO pays generation plus gradient computation on a GPU with the weights loaded. A count of rollouts hides both the reflection calls and the training compute, and neither side's dollar cost per rollout is the same.",
        "Different objects: a prompt transfers to an API-only model and can be re-optimized in hours, but adds tokens to every call; trained weights add no prompt tokens and can keep improving with more data, but need serving infrastructure and are tied to one checkpoint. Equal-rollout comparison is the wrong question when rollouts are cheap and inference volume is huge (favours weights), and when rollouts are expensive or the model is closed (favours prompts).",
        "Design choices to probe: a fixed 24,000-rollout budget and hand-explored hyperparameters for GRPO with LoRA rather than full fine-tuning (was RL still improving, was it under-tuned?); GEPA's budget set by another prompt optimizer rather than by its own convergence; validation-set selection for GEPA over many candidates (optimism of the selected score, mitigated by reporting on a separate test set); one model size, where a small model may respond differently to instructions than a large one.",
        "Evidence to look for: the score-versus-rollouts curves for GRPO (plateau or not), the test-versus-validation gap of the selected GEPA candidate, the count of reflection calls reported in the appendix, the monetary cost table, and the task where the ordering reverses (AIME-2025).",
        "A defensible claim: at budgets of hundreds to a few thousand rollouts on these compound tasks with an 8B model, reflective prompt evolution reaches higher test scores than LoRA-GRPO stopped at 24,000 rollouts on five of six tasks; it does not establish that prompts beat weights at convergence. The decisive experiment is a matched-dollar comparison with GRPO run to plateau and both methods combined."
      ],
      "followUps": [
        "BetterTogether reports that alternating prompt and weight optimization beats either alone. Design the three-arm experiment (GEPA, GRPO, GEPA then GRPO then GEPA) with a common dollar budget.",
        "GEPA's selected prompt is the maximum over all candidates' validation averages. Estimate the optimism of that maximum for a validation set of 150 instances and 40 candidates, and say what the paper's test-set evaluation does and does not fix."
      ],
      "source": {
        "label": "Agrawal et al. (2025), GEPA, §4 (Tables 1–2, Observation 1) and Appendix E.4",
        "url": "https://arxiv.org/abs/2507.19457",
        "relation": "adapted from"
      }
    },
    {
      "id": "agt-optimization-data-q3",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>Two statements are often made after reading the bootstrapping part of lecture 9.</p> <ol> <li><em>\"A bootstrapped demonstration passed the metric, so it is a correct demonstration.\"</em> Construct a two-module program (retrieve, then answer) and a metric for which a trace passes while one module's recorded behaviour is wrong, and explain what the downstream prompt then teaches.</li> <li><em>\"Optimizing demonstrations is always at least as good as optimizing instructions, because a demonstration can show anything an instruction can say.\"</em> Construct a task for which no set of $k$ demonstrations can convey what one sentence of instruction conveys, for any fixed small $k$. Relate your construction to the case the MIPRO paper singles out as the exception to its first lesson.</li> <li>For each counterexample, say what you would measure to detect the problem in a real pipeline.</li> </ol>",
      "whyItMatters": "Bootstrapped few-shot search is the cheapest optimizer to run and the easiest to trust too much. Knowing its two failure shapes tells you when to add an instruction optimizer and when to tighten the metric.",
      "hints": [
        "The metric sees only the final output. Think of a yes/no or multiple-choice answer, where a wrong chain can land on the right label.",
        "Think of a rule with a condition that depends on a property with many values: the demonstrations would have to cover the condition's whole domain.",
        "For detection, compare module-level checks with the end-to-end metric, and compare demo-only, instruction-only and joint optimization on a slice of inputs where the rule applies."
      ],
      "keyPoints": [
        "Counterexample 1: a claim-verification program with a binary label. The retriever returns an irrelevant passage, the answer module guesses 'supported', the gold label is 'supported', the trace is kept. As a demonstration it shows the retriever module that such queries are acceptable and shows the answer module reasoning that does not follow from the context. With binary labels a large share of passing traces can be right for the wrong reason.",
        "The filter is rejection sampling on the outcome only; it certifies the joint event 'final output passes', not each module's step. Tightening it needs module-level checks (for example: gold passage retrieved) or a metric with less chance agreement.",
        "Counterexample 2: a conditional rule over a large domain, such as 'if the question asks about an event before year Y, answer in format A, otherwise format B' or a rule keyed on an entity type. A handful of demonstrations covers a handful of condition values and the model must induce the rule; one instruction states it. This matches the MIPRO paper's finding that instruction optimization matters most for tasks with conditional rules that are not obvious to the model and not expressible through a limited number of demonstrations (its HotPotQA Conditional task), where even zero-shot instruction optimization beat demonstration-only optimization.",
        "The MIPRO paper's general lesson still stands for most of its tasks: bootstrapped demonstrations alone beat instruction-only optimization in all but one case, and joint optimization was generally best.",
        "Detection: (a) audit a sample of kept traces module by module and report the share with a wrong intermediate step; (b) evaluate on a slice built to trigger the rule and compare the three optimizer settings; (c) watch for demonstrations whose removal does not change the score."
      ],
      "followUps": [
        "GEPA reports that instruction-only reflective optimization beats MIPROv2's joint optimization. Does that contradict MIPRO's first lesson, or do the two papers differ in how instructions are proposed? What would you run to separate the explanations?",
        "Estimate, for a 4-way multiple-choice task with a model that is right 50% of the time by valid reasoning and guesses otherwise, the share of passing traces that are right for the wrong reason."
      ],
      "source": {
        "label": "Opsahl-Ong et al. (2024), §6 Lessons 1–3 (bootstrapped demonstrations versus instructions; HotPotQA Conditional)",
        "url": "https://arxiv.org/abs/2406.11695",
        "relation": "adapted from"
      }
    },
    {
      "id": "agt-optimization-data-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>SWE-smith builds one environment per repository, synthesizes bugs in it by four strategies (an LM asked to introduce a bug, \"LM Modify\"; an LM asked to re-implement a function, \"LM Rewrite\"; procedural edits to the syntax tree; and undoing real pull requests, \"PR Mirror\"), keeps candidates that break existing tests, and has an LM write the issue text. An expert agent then solves tasks and a student is fine-tuned on the successful trajectories. Before reading §4 of the paper, predict the outcome of each ablation and give the mechanism you expect. Then check.</p> <ol> <li><strong>Bug type.</strong> Students trained on equal numbers of trajectories from each strategy: rank the four strategies by student performance on SWE-bench Verified.</li> <li><strong>Issue text.</strong> For PR-mirror tasks, compare LM-written issues, the original human issue, a fixed template, and the source plus logs of a failing test. Which is closest to the original issue, and which is worst?</li> <li><strong>Difficulty.</strong> Four training sets of 500 trajectories with average difficulty 2, 4, 6, 8 on a 1–9 scale. Is the student monotone in difficulty?</li> <li><strong>Diversity.</strong> 700 trajectories drawn from 4, 25, 50 or 100 repositories. What is the shape of the curve?</li> </ol>",
      "whyItMatters": "These four ablations are the best-controlled public evidence on what makes synthetic agent data useful. Predicting them first shows which of your intuitions about data quality are right.",
      "hints": [
        "Ask which strategy produces bugs that look like the evaluation distribution, and which produces bugs that are trivially local.",
        "For difficulty, separate two effects: how often the expert succeeds, and what a successful trajectory teaches once you condition on success.",
        "For diversity at fixed size, think about how many distinct codebases, test layouts and failure messages the student sees."
      ],
      "keyPoints": [
        "Bug type: PR mirrors gave the best student (9.2% resolved), with LM Rewrite (8.8%) and procedural edits (8.6%) close behind, and a clear drop for LM Modify (5.7%). The paper's explanation for the last: asked outright for a bug, the LM mostly produces simple local mistakes such as swapped assignments, which its difficulty model rates as easy.",
        "Issue text: LM-written issues were comparable to the original issue text (7.7% against 7.8%); fixed templates were worst (6.4%) and also yielded the fewest successful expert trajectories and more homogeneous solution sequences.",
        "Difficulty: expert resolve rate falls with difficulty (58.6%, 41.0%, 17.0% for easy, medium, hard), but student scores for the 2/4/6/8 sets were 12.4%, 10.8%, 13.6%, 12.2%: no monotone relation, and the differences are within sampling noise on 500 test instances.",
        "Diversity: performance rises with the number of repositories at fixed 700 trajectories, approximately logarithmically.",
        "A strong answer also states the caveats: every arm conditions on expert success, so harder sets contain the solvable tail of hard tasks; reported intervals are about ±1.5 to ±1.9 points, so several orderings are not statistically separated; and all results are for one student family and one benchmark."
      ],
      "followUps": [
        "The comparison across bug types caps each arm at the smallest number of successful trajectories (507). What would change if arms were compared at equal expert cost instead?",
        "The paper also trains a SymPy specialist on 700 trajectories from one repository. Predict its effect on SymPy tasks and on the rest, then read the result."
      ],
      "source": {
        "label": "Yang et al. (2025), SWE-smith, §4.1 ablations (Tables 4–5, Figure 5) and Appendix on difficulty ratings",
        "url": "https://arxiv.org/abs/2504.21798",
        "relation": "adapted from"
      }
    },
    {
      "id": "agt-optimization-data-q5",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>You run a personal research assistant that answers questions over public company filings: it retrieves passages, drafts an answer with citations, and logs the trace. You want it to improve from use without fine-tuning. Design the flywheel.</p> <ol> <li><strong>Criteria.</strong> How do you arrive at the evaluation criteria, how many, and in what form? Say what you do about the finding that criteria change while grading.</li> <li><strong>Validators.</strong> For each criterion, choose a code check or an LLM judge. Specify how you measure a validator against your labels, what thresholds you require, and how many labels you need for the estimate to be worth acting on.</li> <li><strong>Monitoring.</strong> What do you re-label, how often, and what statistic triggers a revision of a validator or of the criteria?</li> <li><strong>Improvement.</strong> How do corrected traces flow back into the system? Give the retrieval rule for few-shot examples and one risk the rule creates.</li> <li><strong>Multi-step.</strong> The assistant is a graph of calls. Where do you place validators, and how do you use per-node pass rates?</li> </ol>",
      "whyItMatters": "This is the loop that turns a prototype into something whose error rate you know. Each design choice has a measurable consequence, and most failures of such systems are failures of the judge, not the generator.",
      "hints": [
        "Start from reading outputs, not from a list of desirable properties. Prefer binary criteria.",
        "Coverage and false failure rate are proportions estimated on the bad and the good outputs separately; the smaller of the two classes sets your precision.",
        "Few-shot examples retrieved from production traces are an input channel: think about what an adversarial or simply wrong trace does once it is in the store."
      ],
      "keyPoints": [
        "Criteria come from reading a sample of real outputs; a handful of binary criteria per node (number matches a cited passage, citation supports the sentence, no information dated after the as-of date, answers the question). The rubric is versioned, and earlier labels are re-graded when a criterion changes, because the EvalGen study found that grading changes the criteria even for people who graded first.",
        "Validators: code checks for anything checkable by string or number matching; LLM judges with good and bad examples in the prompt for the rest. Each is measured by coverage and false failure rate on labelled outputs, with a cap on false failure rate; with 40 bad outputs a coverage of 0.70 has a standard error of about 7 points, so a few dozen bad examples per criterion is the minimum, and that requires oversampling likely failures.",
        "Monitoring: a fixed weekly random sample plus the traces where judge and human disagreed; track alignment over time per criterion; a drop in alignment, a shift in the input distribution or a new failure cluster triggers revision. Corrected pass rates on unlabelled traffic use the measured coverage and false failure rate rather than the raw judge rate.",
        "Improvement: store traces with scores and human fixes; at run time retrieve the most similar fixed traces as demonstrations, optionally weighted to recent ones and diversified. Risks: a wrong or adversarial trace is retrieved and imitated (prompt poisoning), test questions leak into the store, and the judge is tuned on the same examples that are used to report improvement.",
        "Multi-step: validators act as probes at the retrieval node (was a relevant passage retrieved), at any routing node (classification accuracy) and at the answer node; per-node pass rates locate where errors enter and how they compound, which tells you which node's prompt or examples to fix first."
      ],
      "followUps": [
        "Shankar notes that LLM APIs give poor uncertainty estimates, which limits active learning for label selection. Propose a label-selection rule that needs no probabilities and say how you would test it against random sampling.",
        "Under what conditions would you stop the few-shot flywheel and fine-tune instead? Use the decision table from lecture 9."
      ],
      "source": {
        "label": "Shankar (2024), Data Flywheels for LLM Applications; Shankar et al. (2024), Who Validates the Validators? (EvalGen, criteria drift)",
        "url": "https://www.sh-reya.com/blog/ai-engineering-flywheel/",
        "relation": "motivated by"
      }
    },
    {
      "id": "agt-optimization-data-q6",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>A prompt optimizer evaluates $K$ candidate programs on a validation set of $n$ examples and returns the best. A quant researcher evaluates $K$ strategy variants on one backtest sample and reports the best Sharpe ratio.</p> <ol> <li>Write the two problems in the same notation: what plays the role of the trial, the sample, the test statistic and the selection rule? What is the analogue of the deflated Sharpe ratio for a selected prompt's accuracy?</li> <li>GEPA accepts a child only if it beats its parent on a minibatch of 3, then scores it on the validation set, and finally returns the candidate with the best validation average. MIPRO scores configurations on minibatches and fully evaluates the best-looking ones. Identify in each the step that corresponds to an in-sample screen and the step that corresponds to choosing the final strategy. Which step creates the selection bias in the reported number?</li> <li>The candidates in a prompt search are highly correlated (children of the same parent). How does correlation change the effective number of trials, and what is the corresponding statement for strategy variants?</li> <li>Translate three standard defences against backtest overfitting into prompt-optimization practice.</li> </ol>",
      "whyItMatters": "You already have the statistics for this problem. Using them stops you from shipping an optimized prompt whose gain is the maximum of noise, and tells you how large a validation set an optimizer budget requires.",
      "hints": [
        "For $K$ independent candidates with the same true accuracy, the expected best observed accuracy exceeds the truth by about $\\operatorname{SE}\\cdot\\mathbb E[\\max_k Z_k]$.",
        "The minibatch acceptance test and the surrogate are screens; the bias in the final number comes from taking a maximum over fully evaluated candidates on the same data that is reported.",
        "Correlated trials behave like fewer independent trials. Think of the average pairwise correlation of per-example outcomes between a parent and its child."
      ],
      "keyPoints": [
        "Mapping: candidate program ↔ strategy variant; validation examples ↔ backtest periods; mean metric ↔ Sharpe ratio; argmax ↔ picking the best backtest. The deflated statistic subtracts the expected maximum under the null: with standard error $\\sqrt{p(1-p)/n}$ and $K$ effective trials the selected accuracy should be discounted by about $\\operatorname{SE}\\cdot\\mathbb E[\\max Z]$ (1.87 standard errors for $K=20$).",
        "In GEPA the minibatch comparison is a noisy in-sample screen and the Pareto-set evaluation is the sample on which the final argmax is taken; in MIPRO the minibatch trials feed the surrogate and the final choice is the best fully evaluated configuration. In both, the optimism sits in the last step, and a test set outside the loop is what makes the reported number honest.",
        "Children share most of their parent's per-example outcomes, so the effective number of independent trials is far below the number of candidates, and the optimism is smaller than the independent-trials formula says; the same holds for parameter sweeps of one strategy. The correction should use an effective trial count estimated from the correlation of per-example outcomes.",
        "Defences: a locked test split used once (out-of-sample period); reporting the number of candidates and the validation-to-test gap (trial disclosure); splitting by time or entity so that validation and test do not share documents (purged splits); larger or refreshed validation sets when the candidate count grows; paired tests against the baseline on the test set."
      ],
      "followUps": [
        "Instance-wise Pareto selection keeps any candidate that is best on at least one validation instance. With stochastic rollouts, how often does a candidate with no true improvement survive, and what is the backtesting analogue?",
        "Derive the validation-set size needed so that the expected optimism from 50 effective trials is under one point at 70% accuracy."
      ],
      "source": {
        "label": "Original; connects GEPA Algorithm 1 and MIPRO §4 to multiple-testing corrections used in backtesting",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "agt-optimization-data-q7",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Lecture 12 puts two bodies of evidence side by side. LIMA fine-tunes a 65B model on 1,000 curated prompt–response pairs and argues that almost all knowledge comes from pretraining. LIMI reports 73.5% on its agency benchmark from 78 curated samples and a 53.7% improvement over models trained on 10,000 samples. Against this, SWE-smith builds 50k task instances and finds that performance rises with repository diversity at fixed size, and OpenThoughts-Agent trains on 100K examples after more than 100 pipeline ablations and reports beating other open datasets at every training-set size tested.</p> <ol> <li>For each paper, state what is held fixed and what varies: pool size, training-set size, human hours, base model, benchmark. Which of the four are comparisons at equal training size?</li> <li>Argue the \"less is more\" side as strongly as the evidence allows, then the \"more is more\" side.</li> <li>Give a model under which both sets of results are true, and name the quantity that decides which regime you are in.</li> <li>Design one experiment that would discriminate between \"curation has a persistent advantage\" and \"curation is a small-data effect\".</li> </ol>",
      "whyItMatters": "Whether to spend the marginal dollar on curation or on volume is the main budgeting question for anyone building agent training data, and the published evidence looks contradictory until the constraint in each study is made explicit.",
      "hints": [
        "A curated set and a large set are rarely compared with the same base model, benchmark and teacher. Note who built the benchmark in each case.",
        "Consider a learning curve that is roughly linear in the logarithm of the number of examples, shifted up by a constant for cleaner data.",
        "The discriminating experiment must vary size and curation independently, on a benchmark neither side built."
      ],
      "keyPoints": [
        "What is held fixed differs: LIMA and LIMI compare a small curated set against larger sets or other models, with human effort as the binding resource; SWE-smith's diversity ablation fixes the training size (700) and varies source diversity; OpenThoughts-Agent compares datasets at matched training sizes and scales up. None of them varies curation effort and size independently on a common benchmark.",
        "Less-is-more case: when the base model already has the capability, a small number of high-quality demonstrations teaches format and working style; noisy or shortcut-ridden trajectories teach the wrong thing at any scale; careful construction of each example is feasible only at small scale. Caveats: the LIMI benchmark is the authors' own, and the comparison is across differently built datasets.",
        "More-is-more case: scale and diversity of sources produce gains that continue over orders of magnitude, automated verification replaces most human curation, and selection strategies differ less than doublings of data do. Caveats: gains are roughly logarithmic, so each doubling buys a constant, and large pools still pass through validity and learnability filters.",
        "Reconciling model: score ≈ a + b·log(size) + δ·(curated). With a fixed pool, filtering to a fraction f wins only if δ exceeds b·log(1/f); with unlimited generation and a fixed training budget, the better-selected set of the same size wins; with a fixed dollar budget the answer depends on the cost of curation relative to generation. The deciding quantity is which resource binds: pool size, compute, or expert hours.",
        "Experiment: one base model, one external benchmark, a grid of training sizes (for example 100 to 100,000) crossed with curation levels (random, automatically filtered, expert-built), with seeds; the hypothesis 'small-data effect' predicts the curation gap shrinks with size, 'persistent advantage' predicts parallel curves."
      ],
      "followUps": [
        "The lecture's taxonomy separates wrong signal, no signal and redundant signal. For which of the three should the benefit of filtering shrink as data grows, and for which should it not?",
        "If trajectories from the strongest available model are not always the best teaching data, as the lecture reports for one study, how does that complicate the 'quality' axis in this debate?"
      ],
      "source": {
        "label": "Zhou et al. (2023), LIMA; Xiao et al. (2025), LIMI; Yang et al. (2025), SWE-smith; Raoof et al. (2026), OpenThoughts-Agent",
        "url": "https://arxiv.org/abs/2305.11206",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Less is more: with a strong base model, a small set of carefully curated demonstrations is enough, and can beat sets that are orders of magnitude larger.",
          "refs": [
            {
              "label": "Zhou et al. (2023) — LIMA: Less Is More for Alignment",
              "url": "https://arxiv.org/abs/2305.11206"
            },
            {
              "label": "Xiao et al. (2025) — LIMI: Less is More for Agency",
              "url": "https://arxiv.org/abs/2509.17567"
            }
          ]
        },
        {
          "position": "More is more: agent performance keeps rising with the amount and diversity of verified data, so the effort belongs in pipelines that scale task and trajectory generation.",
          "refs": [
            {
              "label": "Yang et al. (2025) — SWE-smith: Scaling Data for Software Engineering Agents",
              "url": "https://arxiv.org/abs/2504.21798"
            },
            {
              "label": "Raoof et al. (2026) — OpenThoughts-Agent: Data Recipes for Agentic Models",
              "url": "https://arxiv.org/abs/2606.24855"
            }
          ]
        }
      ]
    }
  ],
  "problems": [
    {
      "id": "agt-optimization-data-x1",
      "title": "GRPO on one group: advantages, dead groups and the KL estimator",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Shao et al. (2024), DeepSeekMath, §4.1 (equations 3–4 and outcome supervision)",
        "url": "https://arxiv.org/abs/2402.03300",
        "relation": "adapted from"
      },
      "stem": "<p>GRPO with outcome supervision samples $G$ outputs for a prompt, scores them $r_1,\\dots,r_G$, and assigns every token of output $i$ the advantage</p> $$\\hat A_i=\\frac{r_i-\\bar r}{s},\\qquad \\bar r=\\frac1G\\sum_i r_i,\\qquad s=\\Big(\\frac1G\\sum_i(r_i-\\bar r)^2\\Big)^{1/2}.$$ <p>Use the population standard deviation as written. The loss also contains $\\beta$ times a per-token estimate of the KL divergence from the current policy $\\pi_\\theta$ to a frozen reference $\\pi_{\\text{ref}}$: with $x=\\pi_{\\text{ref}}(o_t)/\\pi_\\theta(o_t)$ evaluated at the sampled token, the estimate is $x-\\log x-1$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "A group of $G=8$ rollouts has binary rewards $(1,0,0,1,0,0,0,0)$. Compute the advantages. Then give the closed form for $k$ successes out of $G$, and state the sum and the mean square of the advantages over the group.",
          "hints": [
            "For a 0/1 variable with success share $\\hat p=k/G$, the population variance is $\\hat p(1-\\hat p)$."
          ],
          "solution": "<p>$\\bar r=2/8=0.25$ and $s=\\sqrt{0.25\\times0.75}=0.4330$. Successes: $(1-0.25)/0.4330=1.732=\\sqrt3$. Failures: $(0-0.25)/0.4330=-0.577=-1/\\sqrt3$.</p> <p>In general $\\hat p=k/G$, $s=\\sqrt{\\hat p(1-\\hat p)}$, so</p> $$\\hat A_{\\text{success}}=\\frac{1-\\hat p}{\\sqrt{\\hat p(1-\\hat p)}}=\\sqrt{\\frac{G-k}{k}},\\qquad \\hat A_{\\text{failure}}=-\\sqrt{\\frac{k}{G-k}}.$$ <p>Check with $k=2$, $G=8$: $\\sqrt{6/2}=\\sqrt3$ and $-\\sqrt{2/6}=-1/\\sqrt3$. The advantages sum to zero ($2\\times1.732-6\\times0.577=0$) and their mean square is 1 ($(2\\times3+6\\times\\tfrac13)/8=1$), as for any standardised sample. A single success in 8 would get $\\sqrt7=2.65$: the rarer the success, the larger its weight. (With the sample standard deviation, dividing by $G-1$, the values here would be $1.62$ and $-0.54$; implementations differ.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Mean 0.25 and standard deviation 0.433"
            },
            {
              "pts": 1,
              "item": "Advantages $+\\sqrt3\\approx1.73$ and $-1/\\sqrt3\\approx-0.58$"
            },
            {
              "pts": 1,
              "item": "Closed form $\\sqrt{(G-k)/k}$ and $-\\sqrt{k/(G-k)}$"
            },
            {
              "pts": 1,
              "item": "Sum zero and mean square one"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Rollouts for a prompt succeed independently with probability $p$. Give the probability that a group yields no gradient. Evaluate it for $(p,G)=(0.9,8)$, $(0.9,16)$ and $(0.5,8)$. A task pool has 30% of prompts with $p=0.02$, 50% with $p=0.5$ and 20% with $p=0.98$; with $G=8$, what share of sampled groups is dead? If dead groups are discarded and resampled, how many prompts must be drawn per kept prompt at $p=0.9$, $G=8$?",
          "hints": [
            "A group is dead when all rewards are equal: all successes or all failures."
          ],
          "solution": "<p>All rewards equal means $s=0$ and every centred reward is 0, so the group contributes nothing: $\\Pr(\\text{dead})=p^G+(1-p)^G$.</p> <ul><li>$(0.9,8)$: $0.9^8+0.1^8=0.4305$.</li><li>$(0.9,16)$: $0.9^{16}+0.1^{16}=0.1853$.</li><li>$(0.5,8)$: $2\\times0.5^8=0.0078$.</li></ul> <p>Pool: for $p=0.02$ and for $p=0.98$ the dead probability is $0.98^8+0.02^8=0.8508$. Share dead $=0.3\\times0.8508+0.5\\times0.0078+0.2\\times0.8508=0.4293$. So 43% of the generation budget produces no update, almost all of it from the prompts that are too hard or too easy.</p> <p>With resampling, the number of prompts drawn per kept prompt is geometric with mean $1/(1-0.4305)=1.756$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Formula $p^G+(1-p)^G$ with the reason"
            },
            {
              "pts": 1,
              "item": "Three values 0.4305, 0.1853, 0.0078"
            },
            {
              "pts": 1,
              "item": "Pool share 0.429 and 1.756 draws per kept prompt"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "At one position the next-token distributions over three tokens are $\\pi_\\theta=(0.5,0.3,0.2)$ and $\\pi_{\\text{ref}}=(0.4,0.4,0.2)$. Compute the estimator $x-\\log x-1$ for each possible sampled token, its expectation when the token is sampled from $\\pi_\\theta$, and compare with $\\mathrm{KL}(\\pi_\\theta\\,\\|\\,\\pi_{\\text{ref}})$. Prove the equality in general and that each term is non-negative.",
          "hints": [
            "$\\mathbb E_{o\\sim\\pi_\\theta}[\\pi_{\\text{ref}}(o)/\\pi_\\theta(o)]=\\sum_o\\pi_{\\text{ref}}(o)=1$."
          ],
          "solution": "<p>Ratios $x=\\pi_{\\text{ref}}/\\pi_\\theta$: $0.8,\\ 1.3333,\\ 1$. Estimator values: $0.8-\\ln0.8-1=0.0231$; $1.3333-\\ln1.3333-1=0.0457$; $1-0-1=0$.</p> <p>Expectation under $\\pi_\\theta$: $0.5\\times0.0231+0.3\\times0.0457+0.2\\times0=0.0253$.</p> <p>Exact: $\\mathrm{KL}(\\pi_\\theta\\|\\pi_{\\text{ref}})=0.5\\ln\\tfrac{0.5}{0.4}+0.3\\ln\\tfrac{0.3}{0.4}+0.2\\ln1=0.1116-0.0863=0.0253$. They agree.</p> <p>In general $\\mathbb E_{o\\sim\\pi_\\theta}[x-\\log x-1]=\\sum_o\\pi_{\\text{ref}}(o)-\\mathbb E_{\\pi_\\theta}\\big[\\log\\tfrac{\\pi_{\\text{ref}}}{\\pi_\\theta}\\big]-1=1+\\mathrm{KL}(\\pi_\\theta\\|\\pi_{\\text{ref}})-1$. Non-negativity: $h(x)=x-\\log x-1$ has $h'(x)=1-1/x$, zero only at $x=1$, with $h''\\gt0$, so $h(x)\\ge h(1)=0$. The plain estimator $-\\log x$ has the same expectation but takes negative values (here $-0.288$ for the second token), so it is noisier as a penalty.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Per-token values 0.0231, 0.0457, 0 and expectation 0.0253"
            },
            {
              "pts": 1,
              "item": "Exact KL 0.0253 and the general identity"
            },
            {
              "pts": 1,
              "item": "Non-negativity from the minimum of $x-\\log x-1$ at $x=1$"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "The verifier is replaced by an LLM judge that returns a score in $[0,1]$. For one prompt the four rollouts are of indistinguishable quality and the judge returns $(0.71,0.70,0.70,0.69)$. Compute the advantages, say what goes wrong, and give two remedies.",
          "hints": [
            "Standardisation removes the scale of the rewards. Compare with the magnitude of the advantages in part (a)."
          ],
          "solution": "<p>$\\bar r=0.70$, deviations $(0.01,0,0,-0.01)$, $s=\\sqrt{(0.01^2+0.01^2)/4}=0.00707$. Advantages: $(+1.414,\\ 0,\\ 0,\\ -1.414)$.</p> <p>The update for this prompt has the same order of magnitude as for a group with real successes and failures, although the reward differences are judge noise. Dividing by the group's standard deviation makes the step scale-free, so a group with no real dispersion is not ignored unless its rewards are exactly equal; with a continuous or stochastic judge they never are. The policy is pushed toward whatever superficial feature moved the judge by 0.01.</p> <p>Remedies (any two): add a floor to the denominator, $s\\leftarrow\\max(s,s_{\\min})$ or $s+\\epsilon$ with $\\epsilon$ comparable to the judge's noise; discard groups whose reward range is below the judge's measured repeatability; discretise the judge to a few levels or to pass/fail; average several judge calls per rollout; use a deterministic verifier where one exists.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Advantages ±1.414 and two zeros"
            },
            {
              "pts": 1,
              "item": "Identifies noise amplification by scale-free standardisation"
            },
            {
              "pts": 1,
              "item": "Two valid remedies"
            }
          ]
        }
      ],
      "takeaway": "The group-relative advantage is a within-prompt z-score. It needs real dispersion in outcomes: no dispersion gives no gradient, and noise-only dispersion gives a full-sized gradient in a random direction."
    },
    {
      "id": "agt-optimization-data-x2",
      "title": "Counting a prompt search: space, minibatch noise and the winner's curse",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Opsahl-Ong et al. (2024), §4.3 (MIPRO) and Appendix B.2–B.3 (budget; rule N < T/v)",
        "url": "https://arxiv.org/abs/2406.11695",
        "relation": "motivated by"
      },
      "stem": "<p>An LM program has $M=3$ modules. For each module an optimizer has prepared $N=10$ candidate instructions and $N=10$ candidate demonstration sets. A configuration picks one instruction and one demonstration set per module. Configurations are scored by accuracy on examples drawn independently from the training set; a full evaluation uses $n=300$ examples and a minibatch uses $B=35$. Use the normal approximation to the binomial throughout.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "How many configurations are there? The optimizer has a budget of $T=300$ minibatch trials. The MIPRO paper's rule of thumb is $N\\lt T/v$ with $v$ the number of variables being optimized. Is it satisfied? On average, how many trials include a given instruction for module 1, and how many trials can any single configuration expect? What does this imply about the form of a usable surrogate?",
          "hints": [
            "There are two categorical variables per module."
          ],
          "solution": "<p>Each module has $10\\times10=100$ choices, so there are $100^3=10^6$ configurations. There are $v=2M=6$ categorical variables with 10 values each; $T/v=50\\gt10$, so the rule is satisfied.</p> <p>If values are tried about equally often, a given instruction for module 1 appears in about $T/N=30$ trials. A given full configuration is expected in $300/10^6=0.0003$ trials: almost none is ever seen twice.</p> <p>So the search cannot estimate the value of configurations one by one. It has to share information across configurations through the individual variables, which is what a surrogate over per-variable categorical choices does (MIPRO samples with the Tree-structured Parzen Estimator), at the price of capturing interactions between modules only weakly.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$10^6$ configurations"
            },
            {
              "pts": 1,
              "item": "$v=6$, $T/v=50$, rule satisfied; about 30 trials per value"
            },
            {
              "pts": 1,
              "item": "Configurations are essentially never repeated, so the surrogate must pool across variables"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Two configurations have true accuracies 0.60 and 0.65. Each is scored once on its own independent minibatch. Give the standard error of each score and the probability that the worse configuration gets the higher score. How many independent minibatches per configuration are needed to bring that probability down to 5%, and how many rollouts is that per configuration?",
          "hints": [
            "The difference of two independent scores has variance equal to the sum of the variances. $\\Phi^{-1}(0.95)=1.645$."
          ],
          "solution": "<p>$\\operatorname{SE}_{0.60}=\\sqrt{0.6\\times0.4/35}=0.0828$ and $\\operatorname{SE}_{0.65}=\\sqrt{0.65\\times0.35/35}=0.0806$.</p> <p>The difference of the scores has mean $0.05$ and standard deviation $\\sqrt{0.0828^2+0.0806^2}=0.1156$. The worse one wins when the difference is negative: $\\Phi(-0.05/0.1156)=\\Phi(-0.433)=0.333$. One minibatch mis-ranks a 5-point gap one time in three.</p> <p>With $m$ minibatches each, the standard deviation of the difference of means is $0.1156/\\sqrt m$. Requiring $0.05\\sqrt m/0.1156\\ge1.645$ gives $m\\ge(1.645\\times0.1156/0.05)^2=14.5$, so $m=15$ minibatches, that is $15\\times35=525$ rollouts per configuration (1,050 for the pair).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Standard errors 0.083 and 0.081"
            },
            {
              "pts": 1,
              "item": "Standard deviation of the difference 0.116"
            },
            {
              "pts": 1,
              "item": "Probability about 0.33"
            },
            {
              "pts": 1,
              "item": "15 minibatches, 525 rollouts per configuration"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "At the end, $K=20$ configurations are each fully evaluated on $n=300$ independent examples and the best is returned. Suppose all 20 have the same true accuracy 0.60. What is the expected score of the returned configuration? Use $\\mathbb E[\\max_{k\\le20}Z_k]=1.867$ for independent standard normals.",
          "hints": [
            "Each score is approximately $0.60+\\operatorname{SE}\\cdot Z_k$."
          ],
          "solution": "<p>$\\operatorname{SE}=\\sqrt{0.6\\times0.4/300}=0.0283$. The best of 20 has expected score $0.60+1.867\\times0.0283=0.653$.</p> <p>The optimizer reports 65.3% for a program whose true accuracy is 60%: an apparent gain of 5.3 points produced by selection alone. On fresh data the returned configuration scores 60% in expectation.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Standard error 0.0283"
            },
            {
              "pts": 1,
              "item": "Expected maximum 0.653"
            },
            {
              "pts": 1,
              "item": "Interprets the 5.3 points as selection optimism that vanishes on fresh data"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Name two changes to the procedure that make the reported number trustworthy, and say what each costs.",
          "hints": [
            "One change concerns which data the final number is computed on; the other concerns how much noise the selection step sees."
          ],
          "solution": "<p><strong>Report on held-out data.</strong> Keep a test split that no proposal, surrogate update or selection step touches, evaluate the returned configuration on it once, and compare it with the baseline by a paired test on the same examples. Cost: labelled examples that cannot be used for optimization.</p> <p><strong>Reduce the optimism of selection.</strong> Evaluate finalists on more examples (the optimism scales with $1/\\sqrt n$), or fully evaluate fewer finalists (the expected maximum falls from 1.87 standard errors at $K=20$ to 1.54 at $K=10$), or re-score the top few on a fresh sample before choosing. Cost: rollouts, or a smaller chance that the truly best configuration is among the finalists.</p> <p>Disclosing the number of configurations evaluated is free and lets a reader apply the correction.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Untouched test split with a paired comparison, and its cost"
            },
            {
              "pts": 1,
              "item": "Larger n, fewer finalists or re-scoring, and its cost"
            }
          ]
        }
      ],
      "takeaway": "A prompt search over a million configurations sees each one at most once, ranks through noisy minibatches, and returns a maximum. The reported score needs data the search never saw."
    },
    {
      "id": "agt-optimization-data-x3",
      "title": "GEPA by hand: instance-wise Pareto selection and where the rollouts go",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "Agrawal et al. (2025), GEPA, §3 (Algorithms 1–2) and §4 Observation 1",
        "url": "https://arxiv.org/abs/2507.19457",
        "relation": "adapted from"
      },
      "stem": "<p>A GEPA-style optimizer holds four candidate prompts and their scores (1 = solved) on six validation instances:</p> <table><thead><tr><th></th><th>$i_1$</th><th>$i_2$</th><th>$i_3$</th><th>$i_4$</th><th>$i_5$</th><th>$i_6$</th></tr></thead> <tbody><tr><td>$P_0$ (base)</td><td>1</td><td>0</td><td>0</td><td>1</td><td>0</td><td>0</td></tr> <tr><td>$P_1$</td><td>1</td><td>1</td><td>0</td><td>1</td><td>0</td><td>1</td></tr> <tr><td>$P_2$</td><td>0</td><td>1</td><td>1</td><td>0</td><td>1</td><td>0</td></tr> <tr><td>$P_3$</td><td>1</td><td>1</td><td>0</td><td>0</td><td>0</td><td>1</td></tr></tbody></table> <p>Use this selection rule, a simplified form of the paper's Algorithm 2. (i) For each instance, list the candidates that attain the best score on it. (ii) Remove every candidate that is dominated: another remaining candidate scores at least as high on every instance and strictly higher on at least one. (iii) Sample the next parent with probability proportional to the number of instances whose best-score list it still belongs to.</p> <p>One iteration then costs: $b$ rollouts to run the parent on a minibatch from the feedback set, $b$ rollouts to run the child on the same minibatch, and, only if the child beats the parent there, $n$ rollouts to score the child on the validation set. The base prompt is scored on the validation set once at the start.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Carry out steps (i)–(iii). Give the per-instance lists, the dominated candidates, and the sampling probabilities. Which candidate would a 'always mutate the best average' rule pick, and with what probability does the Pareto rule pick something else?",
          "hints": [
            "Compare $P_0$ and $P_3$ with $P_1$ instance by instance."
          ],
          "solution": "<p>Averages: $P_0=2/6=0.33$, $P_1=4/6=0.67$, $P_2=3/6=0.50$, $P_3=3/6=0.50$.</p> <p>(i) Best-score lists: $i_1:\\{P_0,P_1,P_3\\}$; $i_2:\\{P_1,P_2,P_3\\}$; $i_3:\\{P_2\\}$; $i_4:\\{P_0,P_1\\}$; $i_5:\\{P_2\\}$; $i_6:\\{P_1,P_3\\}$.</p> <p>(ii) $P_1\\ge P_0$ on every instance and is strictly better on $i_2$ and $i_6$: $P_0$ is dominated. $P_1\\ge P_3$ everywhere and strictly better on $i_4$: $P_3$ is dominated. $P_1$ and $P_2$ do not dominate each other ($P_2$ wins $i_3,i_5$; $P_1$ wins $i_1,i_4,i_6$).</p> <p>(iii) After removal the lists are $i_1:\\{P_1\\}$, $i_2:\\{P_1,P_2\\}$, $i_3:\\{P_2\\}$, $i_4:\\{P_1\\}$, $i_5:\\{P_2\\}$, $i_6:\\{P_1\\}$. Counts: $f[P_1]=4$, $f[P_2]=3$. Probabilities: $P_1$ with $4/7=0.571$, $P_2$ with $3/7=0.429$.</p> <p>The best-average rule always picks $P_1$. The Pareto rule picks $P_2$ 43% of the time, although its average is lower and equal to that of the discarded $P_3$: $P_2$ is the only candidate that solves $i_3$ and $i_5$. Between them $P_1$ and $P_2$ solve all six instances, which is the situation a merge of complementary lineages is meant to exploit.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Six best-score lists correct"
            },
            {
              "pts": 1,
              "item": "$P_0$ and $P_3$ dominated by $P_1$, with the comparison shown"
            },
            {
              "pts": 1,
              "item": "$P_1$, $P_2$ mutually non-dominated"
            },
            {
              "pts": 1,
              "item": "Counts 4 and 3, probabilities 4/7 and 3/7"
            },
            {
              "pts": 1,
              "item": "Greedy picks $P_1$; Pareto picks $P_2$ with probability 0.43, and why it is kept"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "The budget is 6,000 rollouts, the minibatch size is $b=3$, the validation set has $n=300$ instances, and 40% of children pass the minibatch test. How many iterations fit in expectation? What share of the budget is spent on validation rather than on producing feedback? What budget would give the same number of iterations with $n=100$?",
          "hints": [
            "Expected cost per iteration is $2b+0.4n$. Do not forget the initial evaluation of the base prompt."
          ],
          "solution": "<p>Initial validation: 300. Expected cost per iteration: $2\\times3+0.4\\times300=126$. Iterations: $(6000-300)/126=45.2$, so 45.</p> <p>Over 45 iterations: minibatch rollouts $45\\times6=270$; validation rollouts $300+45\\times0.4\\times300=5{,}700$; total 5,970. Validation takes $5700/5970=95.5\\%$ of what is spent; only 270 rollouts (4.5%) produce the traces the reflection step learns from.</p> <p>With $n=100$: $100+45\\times(6+0.4\\times100)=2{,}170$ rollouts for the same 45 iterations, a saving of 64%, paid for by noisier selection.</p> <p>This matches the paper's own accounting: it reports that the majority of GEPA's rollout budget goes to validation, and suggests smaller or dynamically chosen validation subsets as future work.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "126 rollouts per iteration and 45 iterations"
            },
            {
              "pts": 1,
              "item": "270 feedback rollouts against 5,700 validation rollouts"
            },
            {
              "pts": 1,
              "item": "About 95% of the budget on validation"
            },
            {
              "pts": 1,
              "item": "2,170 rollouts with n = 100, and the trade-off named"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Rollouts are stochastic. A child is an exact copy of its parent in behaviour: on each validation instance each of them succeeds independently with probability 0.5. With $n=6$, what is the probability that the copy is strictly better than the parent on at least one instance, so that the parent does not dominate it? What is this probability for large $n$? State the consequence for the selection rule and two remedies.",
          "hints": [
            "On one instance, the copy beats the parent when the copy succeeds and the parent fails."
          ],
          "solution": "<p>On one instance the copy is strictly better with probability $0.5\\times0.5=0.25$. Over 6 independent instances, $\\Pr(\\text{at least one})=1-0.75^6=0.822$. For $n=300$ it is $1-0.75^{300}$, which is 1 to any precision.</p> <p>Consequence: with stochastic scores, a candidate with no real improvement almost always leads on some instances by luck, is not dominated, and receives sampling probability in proportion to its lucky wins. The frontier fills with noise, the search spends mutations on candidates that are not better, and the pool's apparent coverage of instances (the union of solved instances) overstates what any prompt reliably solves. The rule assumes that a per-instance best score reflects a strategy, which holds when scores are deterministic or nearly so.</p> <p>Remedies (any two): make evaluation as deterministic as possible (fixed seeds, temperature 0 for scoring); score each candidate several times per instance and define leadership on the mean with a margin; require a candidate to lead on at least a minimum number of instances; re-evaluate frontier members periodically; keep the final choice on the validation average and the reported number on a separate test set. The minibatch acceptance test only partly protects: a copy passes a strict-improvement test on 3 examples about a third of the time (probability 0.34).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Per-instance probability 0.25"
            },
            {
              "pts": 1,
              "item": "0.822 for n = 6 and essentially 1 for large n"
            },
            {
              "pts": 1,
              "item": "Consequence: lucky non-improving candidates stay on the frontier and get sampled"
            },
            {
              "pts": 1,
              "item": "Two valid remedies"
            }
          ]
        }
      ],
      "takeaway": "Instance-wise Pareto selection keeps specialists that an average would discard, and most of the budget goes to scoring candidates, not to learning. With noisy scores the same rule keeps lucky copies, so the scoring has to be made repeatable."
    },
    {
      "id": "agt-optimization-data-x4",
      "title": "Is the judge any good? Coverage, false failures and corrected pass rates",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Shankar et al. (2024), Who Validates the Validators?, §4–5 and Appendix A.3 (coverage, false failure rate, alignment)",
        "url": "https://arxiv.org/abs/2404.12272",
        "relation": "adapted from"
      },
      "stem": "<p>You graded 100 outputs of a pipeline by hand: 40 bad, 60 good. A set of assertions (code checks and LLM-judge prompts) fails an output if any assertion fails it. On your graded sample the set fails 28 of the 40 bad outputs and 9 of the 60 good ones. Following the EvalGen paper, <em>coverage</em> is the share of bad outputs that the set fails, the <em>false failure rate</em> (FFR) is the share of good outputs that the set fails, and <em>alignment</em> is the harmonic mean of coverage and $1-\\text{FFR}$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute coverage, FFR and alignment. Also compute Cohen's kappa between the set's verdict and your grade. Why can kappa and alignment rank two assertion sets differently?",
          "hints": [
            "For kappa, $p_e$ is the agreement expected from the marginals: the set fails 37 and passes 63; you marked 40 bad and 60 good."
          ],
          "solution": "<p>Coverage $=28/40=0.70$. FFR $=9/60=0.15$. Alignment $=\\dfrac{2\\times0.70\\times0.85}{0.70+0.85}=0.768$.</p> <p>Confusion table: fail and bad 28; pass and bad 12; fail and good 9; pass and good 51. Observed agreement $p_o=(28+51)/100=0.79$. Expected agreement $p_e=(37\\times40+63\\times60)/100^2=0.526$. $\\kappa=(0.79-0.526)/(1-0.526)=0.557$.</p> <p>Alignment is built from the two class-conditional rates and does not depend on how many outputs are bad. Kappa depends on the marginals: the same coverage and FFR give a different kappa at a different share of bad outputs. Kappa also treats the two error types symmetrically through total agreement, while the harmonic mean penalises whichever of coverage and $1-\\text{FFR}$ is lower. Two sets can therefore swap order when the class balance is far from even or when one set is lopsided.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Coverage 0.70 and FFR 0.15"
            },
            {
              "pts": 1,
              "item": "Alignment 0.768"
            },
            {
              "pts": 1,
              "item": "Kappa 0.557 with the expected agreement shown"
            },
            {
              "pts": 1,
              "item": "Prevalence dependence of kappa versus class-conditional alignment"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "In production the set fails 30% of 5,000 unlabelled outputs. Treating the measured coverage and FFR as exact, estimate the true share of bad outputs, the probability that a failed output is really bad, and the number of bad outputs that pass unflagged.",
          "hints": [
            "Observed failure rate $=\\text{Cov}\\cdot\\pi+\\text{FFR}\\cdot(1-\\pi)$."
          ],
          "solution": "<p>$0.30=0.70\\pi+0.15(1-\\pi)$ gives $\\pi=(0.30-0.15)/(0.70-0.15)=0.273$. The raw failure rate overstates the bad share by about 3 points here; at lower true rates the overstatement is larger because false failures dominate.</p> <p>Precision of a failure flag: $0.70\\times0.273/0.30=0.636$. About one flag in three is a good output.</p> <p>Bad outputs: $5000\\times0.273=1{,}364$. Unflagged: $1364\\times0.30=409$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "True bad share 0.273"
            },
            {
              "pts": 1,
              "item": "Precision of a flag 0.636"
            },
            {
              "pts": 1,
              "item": "About 409 bad outputs pass"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Each assertion, taken alone, fails 5% of good outputs, independently of the others. What is the FFR of a set of 4 and of a set of 9 such assertions? What is the largest set that keeps FFR at or below 10%?",
          "hints": [
            "A good output passes the set only if it passes every assertion."
          ],
          "solution": "<p>FFR of the set $=1-0.95^k$. For $k=4$: $0.185$. For $k=9$: $0.370$. For FFR $\\le0.10$ we need $0.95^k\\ge0.90$, that is $k\\le\\ln0.90/\\ln0.95=2.05$, so at most 2 assertions.</p> <p>False failures accumulate across a set while coverage saturates, which is the arithmetic behind preferring a few criteria that the user actually cares about. (In the paper's product-description pipeline, the human-guided set had fewer than half as many assertions as the automatic baseline and higher coverage at the same FFR.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "0.185 and 0.370"
            },
            {
              "pts": 1,
              "item": "At most 2 assertions for FFR ≤ 10%"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Give two reasons why the numbers in (a) should not be treated as fixed properties of the assertion set.",
          "hints": [
            "One reason is statistical, the other is about the labels themselves."
          ],
          "solution": "<p><strong>Sampling error.</strong> Coverage is estimated on 40 bad outputs: its standard error is $\\sqrt{0.7\\times0.3/40}=0.072$, so the 95% interval is roughly 0.56 to 0.84. FFR on 60 good outputs has standard error 0.046. The correction in (b) inherits this uncertainty.</p> <p><strong>The labels move.</strong> The EvalGen study reports criteria drift: graders revise their criteria as they see more outputs, including going back to change earlier grades, so 'bad' is not a fixed target. In addition the output distribution changes with prompts, models and inputs, and the set was selected on the same graded sample, which makes its measured alignment optimistic. Alignment has to be re-measured on fresh labels.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Sampling error quantified or clearly stated for the small class"
            },
            {
              "pts": 1,
              "item": "Criteria drift, distribution shift or selection on the same sample"
            }
          ]
        }
      ],
      "takeaway": "A judge is a classifier with two error rates. Measure both on labelled data, correct production rates with them, keep the assertion set small, and re-measure because the labels and the data both move."
    },
    {
      "id": "agt-optimization-data-x5",
      "title": "Trajectory budgets and noise in a difficulty ablation",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Yang et al. (2025), SWE-smith, §4.1 (difficulty ablation) and §2.2 (difficulty rating)",
        "url": "https://arxiv.org/abs/2504.21798",
        "relation": "adapted from"
      },
      "stem": "<p>SWE-smith rates task difficulty as easy, medium or hard, scored 1, 5 and 9. An expert agent resolves 58.6% of easy, 41.0% of medium and 17.0% of hard tasks. Fine-tuning sets of 500 successful trajectories are built to have average difficulty 2, 4, 6 and 8 by mixing two adjacent levels; the set for score 2 contains 375 easy and 125 medium trajectories. Students trained on the four sets score 12.4%, 10.8%, 13.6% and 12.2% on SWE-bench Verified, which has 500 instances.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Give the composition of the score-6 set. How many expert attempts are needed in expectation to collect it, and how many for the score-2 set? If an attempt costs USD 1.50, what do the two sets cost?",
          "hints": [
            "Solve for the mixing weight from the average score, then divide the needed successes by the resolve rate."
          ],
          "solution": "<p>Score 6 mixes medium (5) and hard (9): $5w+9(1-w)=6$ gives $w=0.75$, so 375 medium and 125 hard trajectories. (Check on the stated set: $0.75\\times1+0.25\\times5=2$.)</p> <p>Expected attempts for score 6: $375/0.410+125/0.170=914.6+735.3=1{,}650$. For score 2: $375/0.586+125/0.410=639.9+304.9=945$.</p> <p>Cost: $1650\\times1.5=$ USD 2,475 against $945\\times1.5=$ USD 1,417. The harder set costs 1.75 times as much for the same number of trajectories, because failed attempts are paid for and discarded.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "375 medium + 125 hard"
            },
            {
              "pts": 1,
              "item": "About 1,650 attempts for score 6"
            },
            {
              "pts": 1,
              "item": "About 945 attempts for score 2"
            },
            {
              "pts": 1,
              "item": "Costs USD 2,475 and USD 1,417, ratio 1.75"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Treat each student's score as a binomial proportion on 500 instances. Give the standard error of the 13.6% score and its 95% interval. Test the largest gap among the four (13.6% against 10.8%) with an unpaired two-sided z-test. What difference between two students could this design detect with 80% power at the 5% level, taking both near 12%?",
          "hints": [
            "For the power calculation use $(1.96+0.84)\\sqrt{2p(1-p)/n}$."
          ],
          "solution": "<p>$\\operatorname{SE}=\\sqrt{0.136\\times0.864/500}=0.0153$; interval $13.6\\%\\pm3.0$, that is 10.6% to 16.6%. (The other three have standard errors between 1.4 and 1.5 points.)</p> <p>Largest gap: $0.136-0.108=0.028$. Standard error of the difference $=\\sqrt{0.136\\times0.864/500+0.108\\times0.892/500}=0.0207$. $z=1.35$, two-sided $p\\approx0.18$. Not significant, and this is the most favourable of six pairwise comparisons.</p> <p>Minimum detectable difference: $(1.96+0.84)\\times\\sqrt{2\\times0.12\\times0.88/500}=2.80\\times0.0206=0.058$. The design can detect about 6 points; the observed spread is under 3.</p> <p>The four students are scored on the same 500 instances, so a paired test on per-instance outcomes would be sharper, but it needs data beyond the four percentages. The paper's reading, that no strong relation between difficulty and downstream performance is observed, is the accurate one: the ablation does not show that difficulty is irrelevant, only that any effect is smaller than about 6 points.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Standard error 1.5 points and interval about 10.6% to 16.6%"
            },
            {
              "pts": 1,
              "item": "z about 1.35, p about 0.18, not significant"
            },
            {
              "pts": 1,
              "item": "Minimum detectable difference about 5.8 points"
            },
            {
              "pts": 1,
              "item": "Correct conclusion: absence of a detectable effect, with the paired-test remark or the multiple-comparison remark"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Give three reasons, other than noise, why harder tasks might fail to produce better training trajectories in this design.",
          "hints": [
            "Think about which hard tasks contribute trajectories, how the label was produced, and what the student is evaluated on."
          ],
          "solution": "<p><strong>Selection on success.</strong> Only solved tasks contribute. On hard tasks that is the 17% the expert could solve, which are the easier end of the hard class or the ones with a short path to the fix; the trajectories in the 'hard' set are less different from the medium ones than the labels suggest.</p> <p><strong>Noisy difficulty labels.</strong> The difficulty rater is a fine-tuned model with 75.3% test accuracy on three classes, so a quarter of the labels are wrong and the four sets overlap in true difficulty more than their nominal scores say.</p> <p><strong>What a trajectory teaches.</strong> The student mostly learns the working procedure (locate, reproduce, edit, test) and the harness conventions, which are present in easy and hard trajectories alike; and long trajectories on hard tasks contain more exploratory or redundant steps that are imitated as well. A further reason is mismatch with the evaluation: the benchmark's own difficulty mix is not hard-heavy, so data concentrated on hard tasks is not closer to the test distribution.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Survivorship: successful hard trajectories are the solvable tail"
            },
            {
              "pts": 1,
              "item": "Label noise in the difficulty rating (75.3% accuracy)"
            },
            {
              "pts": 1,
              "item": "Procedure or format is what transfers, or longer noisier trajectories, or mismatch with the evaluation mix"
            }
          ]
        }
      ],
      "takeaway": "Difficulty raises the cost of a trajectory with certainty and its training value only maybe. Before reading a data ablation, compute what size of effect its test set can detect."
    },
    {
      "id": "agt-optimization-data-x6",
      "title": "Filter or scale? A log-linear model of the curation trade-off",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "CS329Z lecture 12, 'More data, or better data?'; log-linear scaling as observed in Yang et al. (2025), SWE-smith, Figure 5",
        "url": "https://arxiv.org/abs/2504.21798",
        "relation": "motivated by"
      },
      "stem": "<p>Suppose the benchmark score of a model fine-tuned on $n$ trajectories is $S(n)=a+b\\log_2n$ for unfiltered data and $a+\\delta+b\\log_2n$ for data that passed a quality filter, with $b\\gt0$ the gain per doubling and $\\delta\\gt0$ the gain from filtering at equal size. The filter keeps a fraction $f$ of what it sees. Generating a trajectory costs $c_g$; running the filter on it costs $c_f$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Derive the condition under which training on filtered data beats training on unfiltered data in three regimes: (i) a fixed pool of $N$ trajectories and no way to get more; (ii) an effectively unlimited pool but a fixed training-set size $n$; (iii) a fixed dollar budget $D$ for building the training set.",
          "hints": [
            "In each regime write the two training-set sizes first, then compare the two scores."
          ],
          "solution": "<p><strong>(i) Pool-limited.</strong> Unfiltered uses $N$, filtered uses $fN$. Filtered wins iff $a+\\delta+b\\log_2(fN)\\gt a+b\\log_2N$, that is</p> $$\\delta\\gt b\\log_2\\frac1f\\quad\\Longleftrightarrow\\quad f\\gt2^{-\\delta/b}.$$ <p><strong>(ii) Training-size-limited.</strong> Both sets have size $n$; filtered wins iff $\\delta\\gt0$, always under the model. The pool only needs to be at least $n/f$.</p> <p><strong>(iii) Dollar-limited.</strong> Unfiltered buys $n_u=D/c_g$. Filtered generates $D/(c_g+c_f)$ and keeps $n_f=fD/(c_g+c_f)$. Filtered wins iff</p> $$\\delta\\gt b\\log_2\\frac{n_u}{n_f}=b\\log_2\\frac{c_g+c_f}{f\\,c_g}.$$ <p>Regime (i) is the special case $c_f=0$ of (iii).</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Pool-limited condition $f\\gt2^{-\\delta/b}$"
            },
            {
              "pts": 1,
              "item": "Size-limited: filtering always wins when δ > 0"
            },
            {
              "pts": 1,
              "item": "Dollar-limited condition with the ratio $(c_g+c_f)/(f c_g)$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Take $b=3.5$ points per doubling and $\\delta=2.5$ points. (i) What is the smallest keep-fraction for which filtering a fixed pool pays, and what is the net effect of a filter with $f=0.5$? (ii) With $c_g=$ USD 0.50 and $c_f=$ USD 0.10 under a fixed dollar budget, does a filter with $f=0.5$ pay? One with $f=0.8$?",
          "hints": [
            "$\\log_2 2.4=1.263$ and $\\log_2 1.5=0.585$."
          ],
          "solution": "<p>(i) $f^\\star=2^{-2.5/3.5}=0.61$. A filter that keeps half the pool costs one doubling, $3.5$ points, and returns $2.5$: net $-1.0$ point.</p> <p>(ii) $f=0.5$: size ratio $(0.60)/(0.5\\times0.50)=2.4$, threshold $3.5\\times1.263=4.42$ points. Since $\\delta=2.5$, filtering loses by 1.92 points. $f=0.8$: ratio $0.60/0.40=1.5$, threshold $3.5\\times0.585=2.05$ points; filtering wins by 0.45 points.</p> <p>A filter is worth running when it is cheap and removes little, or when what it removes is very harmful (large $\\delta$).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Threshold keep-fraction 0.61 and net −1.0 point at f = 0.5"
            },
            {
              "pts": 1,
              "item": "Dollar regime, f = 0.5: threshold 4.42, filtering loses by about 1.9"
            },
            {
              "pts": 1,
              "item": "Dollar regime, f = 0.8: threshold 2.05, filtering wins by about 0.45"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Use the model to reconcile 'a small curated set beats a large one' with 'at scale, size matters more than the selection strategy'. Then name two assumptions of the model that are most likely to fail and the direction in which each failure moves the conclusion.",
          "hints": [
            "Ask which resource is binding in each kind of study, and whether δ should depend on n."
          ],
          "solution": "<p><strong>Reconciliation.</strong> The statements are answers under different constraints. At equal training size (regime ii) selection wins by $\\delta$, which is what 'filtering beats random at the same size' reports. When the comparison is between a filtered subset and the larger pool it came from (regime i), the larger set wins whenever the filter discards more than the fraction $1-2^{-\\delta/b}$, which is what 'the bigger unfiltered set wins' reports. Small expert-built sets live where $\\delta$ is very large (each example is constructed with care and the alternative data carries wrong signal) and the binding resource is human hours, not generation cost.</p> <p><strong>Assumptions likely to fail.</strong> (1) $\\delta$ constant in $n$: if the filter removes random noise or redundancy, more data averages it out and $\\delta$ shrinks with $n$, which favours scale; if it removes systematic wrong signal (shortcut solutions, broken verifiers), the bias does not average out and $\\delta$ persists or grows, which favours filtering. (2) Log-linear growth without saturation and independent of composition: gains flatten, and they depend on diversity of sources; a filter that removes whole sources or the rare hard cases lowers effective diversity, so its true $\\delta$ is smaller than measured at small scale, while deduplication raises effective size at no cost in diversity. A third candidate is the assumption that $f$ and $\\delta$ are independent: stricter filters keep less and gain more, so the right question is the best threshold, where the marginal gain in $\\delta$ equals $b$ times the marginal loss in $\\log_2f$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Reconciliation through the binding constraint (equal size versus subset of a pool versus human hours)"
            },
            {
              "pts": 1,
              "item": "δ depends on n and on the kind of bad data, with the direction for noise versus systematic error"
            },
            {
              "pts": 1,
              "item": "Saturation or diversity dependence of the scaling law, or the f–δ trade-off, with direction"
            }
          ]
        }
      ],
      "takeaway": "Curation is worth δ at equal size and costs b per halving of the data. Which one wins is decided by the binding constraint: pool, compute, dollars or expert hours."
    }
  ],
  "projects": [
    {
      "id": "agt-optimization-data-r1",
      "title": "Replicate MIPRO's Lessons 1 and 3: demonstrations versus instructions on a conditional-rule task",
      "level": "replication",
      "hours": "12–20",
      "paper": {
        "label": "Opsahl-Ong et al. (2024) — Optimizing Instructions and Demonstrations for Multi-Stage Language Model Programs",
        "url": "https://arxiv.org/abs/2406.11695"
      },
      "goal": "Test, at small scale, two of the paper's lessons: that optimizing bootstrapped demonstrations alone usually beats optimizing instructions alone, and that the ordering reverses for tasks with conditional rules that a few demonstrations cannot express. This is a qualitative replication with a different model and smaller budgets, not a reproduction of the paper's numbers.",
      "data": "Two public tasks. (1) A plain classification or short-answer task such as the UCI Iris data rendered as text, which the paper also uses, or a public QA set. (2) The same task with an added conditional output rule of your own design (for example: answer format depends on a property of the input that takes many values), in the spirit of the paper's HotPotQA Conditional. A small open model served locally or a low-cost API model as the task model.",
      "steps": [
        "Implement the program in DSPy, which ships the paper's optimizers, and fix the seed instruction for each task; for the conditional task the seed instruction states the rule, as in the paper.",
        "Run three settings with the same number of full-evaluation-equivalent trials: instruction-only (zero-shot MIPRO), demonstration-only (bootstrap random search), and joint (MIPRO).",
        "Use 5 seeds per setting and a held-out test split that no optimizer sees.",
        "For the conditional task, build a test slice where the rule's condition takes values absent from the training demonstrations.",
        "Compare settings with a paired test over test examples, and report the validation-to-test gap."
      ],
      "deliverables": [
        "Table of test accuracy by task and setting with intervals over seeds",
        "The best instruction and demonstration set found in each setting",
        "A paragraph per lesson: replicated, not replicated or inconclusive, with the evidence"
      ],
      "acceptance": [
        "All three settings use the same trial budget per task, stated in rollouts.",
        "Each claim about an ordering is backed by a paired test on at least 200 test examples and 5 seeds, or reported as inconclusive.",
        "The write-up states the differences from the paper's setup (task model, proposer model, budgets, tasks) next to the results.",
        "The unseen-condition slice is reported separately from the overall test score."
      ],
      "extensions": [
        "Add a reflective instruction optimizer and test whether it closes the gap to joint optimization on the plain task.",
        "Vary the number of demonstrations and find where demonstration-only catches up on the conditional task, if it does."
      ]
    }
  ]
}
);
