LAB.extend("agt-self-improving", {
  "questions": [
    {
      "id": "agt-self-improving-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Brown et al. fit benchmark coverage with $c(k)\\approx\\exp(a k^{b})$. Schaeffer et al. point out that this is odd: on a single problem with single-attempt success probability $p_i$, the failure probability after $k$ independent attempts is $(1-p_i)^k$, which is exponential in $k$.</p><ol><li>Let the single-attempt success rates across the benchmark have density $f(p)$ on $[0,1]$ with $f(p)=C\\,p^{\\,b-1}\\,(1+o(1))$ as $p\\to0$, $b\\gt0$. Show that $1-\\text{pass}_{\\mathcal D}@k\\sim C\\,\\Gamma(b)\\,k^{-b}$, and hence $-\\log\\text{pass}_{\\mathcal D}@k\\sim C\\,\\Gamma(b)\\,k^{-b}$.</li><li>What happens to the aggregate curve if (i) every problem has $p_i\\ge p_{\\min}\\gt0$, (ii) a fraction $\\rho$ of problems has $p_i=0$ exactly?</li><li>You have a budget of 50 samples per problem on 200 problems and want to forecast coverage at $k=10^4$. Explain why a least-squares fit of $-\\log\\text{pass}@k$ on $k\\le50$ is a poor tool, and describe the estimator the paper proposes instead. Which problems carry the information about $b$, and what is the resolution limit of your data on them?</li></ol>",
      "whyItMatters": "The exponent decides whether ten times more samples buys a real improvement or almost nothing, and it is set by the hardest few percent of problems. The same mixture argument applies to any \"retry until success\" system, including an agent retrying a tool call or a research loop.",
      "hints": [
        "Write the aggregate failure rate as $\\int_0^1(1-p)^kf(p)\\,dp$ and use $(1-p)^k\\approx e^{-kp}$ for the small $p$ that dominate at large $k$.",
        "Substitute $u=kp$. The integral becomes $k^{-b}\\int_0^\\infty C u^{b-1}e^{-u}du$ plus lower-order terms.",
        "For part 3: any problem with $p_i\\lt1/50$ most likely shows zero successes. The paper fits a parametric distribution to the success counts (a Beta-Binomial or scaled Kumaraswamy-Binomial likelihood) and reads $b$ from its left tail."
      ],
      "keyPoints": [
        "$1-\\text{pass}@k=\\int_0^1(1-p)^kf(p)\\,dp$. For large $k$ only $p=O(1/k)$ contributes, where $f(p)\\approx Cp^{b-1}$ and $(1-p)^k\\approx e^{-kp}$; the substitution $u=kp$ gives $C\\,\\Gamma(b)\\,k^{-b}$. Since $-\\log(1-x)\\sim x$, the negative log coverage has the same asymptotics. This is a Tauberian statement: behaviour of the density at zero maps to behaviour of the Laplace transform at infinity.",
        "With $p_i\\ge p_{\\min}$ the failure rate is bounded by $(1-p_{\\min})^k$: exponential, faster than any power law (the paper's Llama 3 8B jailbreaking case, where every prompt was eventually broken). With an atom $\\rho$ at zero, coverage saturates at $1-\\rho$ and $-\\log\\text{pass}@k$ flattens at $-\\log(1-\\rho)$: a plateau, again not a power law.",
        "Least squares on $k\\le50$ sees mostly the easy problems, whose contribution decays exponentially; the asymptotic regime has not started, so the fitted exponent is biased and noisy. The distributional estimator fits the distribution of $p_i$ from success counts and integrates $1-(1-p)^k$ against it for any $k$. The paper reports about an order of magnitude lower relative error in $b$ on synthetic backtests.",
        "Only problems with small $p_i$ inform $b$. With 50 samples you cannot distinguish $p_i=0.001$ from $p_i=0$: the tail below $1/50$ is extrapolated from the parametric form, so the forecast is conditional on that form being right. State this as the main risk.",
        "A strong answer notes the estimator's exposure to an atom at zero (impossible problems, mislabeled answers): it would predict continued gains that never arrive."
      ],
      "followUps": [
        "For $p\\sim\\text{Beta}(\\alpha,\\beta)$ compute the failure rate exactly and check the exponent $\\alpha$ numerically.",
        "How would correlated attempts (the same wrong idea repeated, low temperature) change the per-problem curve and the aggregate?",
        "Brown et al. observe that curves for models of one family overlap after a horizontal shift in $\\log k$. What does that say about how the distributions of $p_i$ of two models are related?"
      ],
      "source": {
        "label": "Schaeffer et al. (2025), How Do Large Language Monkeys Get Their Power (Laws)?, Theorems 3.1–3.2 and section 5 (adapted)",
        "url": "https://arxiv.org/abs/2502.17578",
        "relation": "adapted from"
      }
    },
    {
      "id": "agt-self-improving-q2",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>Brown et al. (Table 1) compare three ways of resolving SWE-bench Lite issues with the same agent framework: five attempts with DeepSeek-Coder-V2-Instruct (29.62% of issues solved, total cost USD 10.8), one attempt with GPT-4o (24.00%, USD 39) and one attempt with Claude 3.5 Sonnet (26.70%, USD 51). They conclude that sampling a cheaper model more often can beat paying for a stronger one.</p><p>A colleague proposes to adopt this as policy for an internal coding agent: \"always use the cheapest model and resample until the tests pass.\"</p><ol><li>State precisely what the 29.62% measures. What plays the role of the verifier, and would you have it in production?</li><li>Give the two strongest reasons the conclusion might not transfer, one statistical and one economic.</li><li>Specify the measurements you would need before accepting the policy, and the form of the decision rule.</li></ol>",
      "whyItMatters": "\"Cheap model, many samples\" is one of the most commercially relevant claims in this literature. Whether it holds depends on the verifier, which the headline numbers hide.",
      "hints": [
        "In the paper an issue counts as solved if any attempt passes the benchmark's hidden tests. Who writes those tests in your setting?",
        "Read the abstract of Stroebl, Kapoor and Narayanan: what happens to accuracy when the tests used for selection have false positives, and how does the false-positive rate vary with model strength?",
        "Write expected utility per task as a function of $p$, the verifier's true- and false-positive rates, the cost per attempt, and the cost of shipping a wrong patch."
      ],
      "keyPoints": [
        "The figure is coverage with an oracle: the issue is solved if any of the five attempts passes the benchmark's held-out tests. In production those tests do not exist; selection uses the visible tests, tests the agent writes, or a reviewer. The number is an upper bound on what resampling delivers.",
        "Statistical: with an imperfect verifier the accepted patch is correct with probability $pt/(pt+(1-p)f)$ regardless of attempts, and Stroebl et al. report that weaker models have higher false-positive rates on benchmarks with thin tests, so the cheap model's ceiling can sit below the strong model's single-sample accuracy. Also, per-issue success rates are heavy-tailed: the issues the strong model solves and the weak one never does are not reached by five more samples.",
        "Economic: API cost per attempt is not the full cost. Each attempt consumes test-execution time and latency, and a false positive costs review time or a production incident. Stroebl et al. find the optimal number of attempts is often below ten once false positives carry negative utility.",
        "Measurements: per-task $p_i$ for both models on your own tasks (not the benchmark average), visible-test pass versus true correctness on a labelled sample (to get $t$ and $f$ for each model), cost and latency per attempt, and the cost of a wrong accepted patch.",
        "Decision rule: choose model and attempt cap $k$ to maximise $\\Pr[\\text{accept}]\\cdot(\\text{precision}\\cdot B-(1-\\text{precision})\\cdot L)-\\text{cost}(k)$, per task class. The policy \"always the cheapest\" is the special case $f=0$.",
        "The paper itself separates coverage from precision in section 4 and shows selection without an oracle plateauing near 100 samples, so the critique is of the policy, not of the paper."
      ],
      "followUps": [
        "How does the answer change if a stronger model is used only as the verifier?",
        "Design the cheapest experiment that estimates $f$ for unit-test verification on your codebase."
      ],
      "source": {
        "label": "Brown et al. (2024), Large Language Monkeys, section 2.3 and Table 1; Stroebl, Kapoor & Narayanan (2024), The Limits of Inference Scaling Through Resampling (adapted)",
        "url": "https://arxiv.org/abs/2407.21787",
        "relation": "adapted from"
      }
    },
    {
      "id": "agt-self-improving-q3",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>Two design choices in process reward models look harmless. Find a counterexample to each claim.</p><ol><li><strong>Claim A:</strong> \"Scoring a solution by the product of its step probabilities (Lightman et al.) and by the minimum step probability (Math-Shepherd) rank candidate solutions the same way in practice.\" Construct two solutions, one correct and one wrong, that the two rules rank in opposite order, with realistic step scores.</li><li><strong>Claim B:</strong> \"In Math-Shepherd's hard estimation, using more completions $N$ per step can only make the step labels more accurate.\" Construct a step for which the label gets worse as $N$ grows, and compute the probability of a wrong label for $N=4,16,64$.</li><li>For each counterexample say what it implies for search: which solutions does the product rule favour, and what does a PRM trained on large-$N$ hard labels learn to reward?</li></ol>",
      "whyItMatters": "Aggregation and labelling rules decide what the verifier's false positives look like, and search will find exactly those.",
      "hints": [
        "A long correct solution with every step at 0.98 has product $0.98^{30}$. Compare it with a short solution that has one doubtful step.",
        "Hard estimation labels a step good if any completion reaches the gold answer. Think of a wrong step from which the completer can still stumble on the right answer with small probability.",
        "$1-(1-\\epsilon)^N$ for $\\epsilon=0.1$."
      ],
      "keyPoints": [
        "Claim A: correct solution with 30 steps each scored 0.98: product $0.98^{30}\\approx0.545$, minimum 0.98. Wrong solution with 4 steps scored 0.99, 0.99, 0.60, 0.99: product $\\approx0.582$, minimum 0.60. The product ranks the wrong short solution first, the minimum ranks the correct long one first.",
        "Claim B: a wrong step from which a completion still reaches the gold answer with probability $\\epsilon=0.1$ (by error cancellation, guessing, or the completer ignoring the step). $\\Pr[\\text{labelled good}]=1-0.9^N$: 0.344 at $N=4$, 0.815 at $N=16$, 0.999 at $N=64$. The false-positive rate of the labels rises with $N$, which is what the paper observes when label accuracy declines for larger $N$.",
        "The product rule has a length bias: it favours short solutions and penalises careful long ones, so search against it drifts toward terse answers. The minimum is length-neutral but depends on a single step and so is sensitive to one miscalibrated score.",
        "A PRM trained on large-$N$ hard labels learns \"recoverable\", not \"correct\": it rewards states from which the right final answer is still reachable. As a value function that is fine for guiding search; as a step-correctness judge it is not, and the two uses should not be confused.",
        "Soft estimation (the fraction of completions that succeed) converges to the step's value as $N$ grows and does not have this monotone bias."
      ],
      "followUps": [
        "Snell et al. use the PRM's last-step prediction as the solution score. Which failure does that avoid and which does it introduce?",
        "Propose a length-normalised aggregation and say when it would mis-rank."
      ],
      "source": {
        "label": "Lightman et al. (2023), section 2.6 (product of step probabilities); Wang et al. (2023), Math-Shepherd, sections 3.3–3.4 and 4.4 (adapted)",
        "url": "https://arxiv.org/abs/2312.08935",
        "relation": "adapted from"
      }
    },
    {
      "id": "agt-self-improving-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>Snell et al. bin MATH test questions into five difficulty levels using the base model's own pass rate, then compare ways of spending a budget of 4, 16, 64 or 256 generations.</p><p>Before reading sections 5 and 6, predict each of the following and give a mechanism. Then check against Figure 3 (right), Figure 7 (right) and the FLOPs-matched comparison.</p><ol><li>Beam search against the PRM versus best-of-N: on the two easiest bins, what happens to beam search as the budget goes from 4 to 256?</li><li>On the hardest bin, does either method make meaningful progress?</li><li>Sequential revisions versus parallel samples at a fixed budget: what split is best on easy questions, and what on hard ones?</li><li>Against a model with 14 times more parameters at matched FLOPs: for which combinations of question difficulty and inference load does test-time compute on the small model win?</li></ol>",
      "whyItMatters": "The paper's central claim is that there is no best test-time strategy, only a best strategy per difficulty level. Predicting the direction of each effect tests whether you understand why.",
      "hints": [
        "A stronger optimizer applied to an imperfect objective finds the objective's errors. Where is the PRM least needed?",
        "If the base model almost never samples a correct step, what can a verifier select?",
        "Revisions are local search around an existing answer; parallel samples are global search over approaches."
      ],
      "keyPoints": [
        "Easy bins: beam search gets worse as the budget grows while best-of-N does not. The base model is usually right already, so extra optimization against the PRM mainly amplifies the PRM's spurious preferences.",
        "Middle bins: beam search consistently beats best-of-N, because guidance at each step raises the chance of reaching a correct solution the model rarely samples whole. Hardest bin: neither method makes much progress. Verification cannot select what the proposal distribution does not produce.",
        "Revisions: easy questions do best with purely sequential compute (the first answer is nearly right, refine it). Harder questions have an interior optimum, a mix of parallel chains and sequential revisions, because several high-level approaches need to be tried.",
        "FLOPs-matched: test-time compute wins on easy and intermediate questions and when the inference load is small relative to pretraining; on the hardest questions or with a high inference load, the larger pretrained model is the better use of compute.",
        "The practical consequence is a difficulty estimator in front of the system. The paper notes that estimating difficulty itself costs inference and uses a model-predicted proxy; with predicted bins part of the gain is lost at high budgets."
      ],
      "followUps": [
        "How would you estimate difficulty for an agent task where there is no pass rate to bin on?",
        "The paper's difficulty bins are defined on the test set with two-fold cross-validation for strategy selection. What bias remains?"
      ],
      "source": {
        "label": "Snell et al. (2024), Scaling LLM Test-Time Compute Optimally…, sections 5–7, Figures 3, 7 and 9 (adapted)",
        "url": "https://arxiv.org/abs/2408.03314",
        "relation": "adapted from"
      }
    },
    {
      "id": "agt-self-improving-q5",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Does reinforcement learning on verifiable rewards give a language model reasoning abilities its base model did not have, or does it mainly raise the probability of solutions the base model could already sample?</p><p>Argue both sides from the published evidence, then say what experiment would move you. Use the vocabulary of this module: pass@1 against pass@k at large $k$, coverage, the support of the sampling distribution, entropy.</p>",
      "whyItMatters": "If RL only sharpens, then train-time and test-time scaling are substitutes and the base model's coverage is the ceiling. If RL extends, the ceiling moves with training compute. The two views lead to different research bets.",
      "hints": [
        "What would each view predict for the base model's pass@k as $k$ grows, compared with the RL model's?",
        "STaR's policy-gradient view: samples that fail contribute no gradient. What does that imply about problems with $p_i=0$ under the current policy?",
        "Consider what DAPO's Clip-Higher and entropy monitoring are trying to protect."
      ],
      "keyPoints": [
        "Extension view: DeepSeek-R1 reports that RL on checkable rewards, without human reasoning traces, leads to behaviours such as self-verification and strategy changes emerging during training, with large gains on math and code. DAPO takes a base model from near 0 to 50 points on AIME 2024 with an open recipe. Gains of that size at $k=1$ look like new capability.",
        "Sharpening view: Yue et al. evaluate pass@k at large $k$ and find RL-trained models win at small $k$ while base models reach higher pass@k at large $k$; their coverage and perplexity analyses suggest the RL model's solutions lie within the base model's distribution. They contrast this with distillation, which they find does add patterns.",
        "Mechanism consistent with both: policy gradient with a sampled baseline only reinforces what gets sampled. A problem never solved in any group yields zero advantage for every sample, so on-policy RL cannot by itself reach outside the support; it can, however, compose reinforced sub-skills into solutions whose probability was astronomically small before.",
        "The disagreement is partly about the measure: \"within the support\" at $k=256$ is not the same as usable ability at $k=1$, and pass@k at large $k$ rewards entropy, which RL reduces. A fair comparison controls for entropy collapse (the thing Clip-Higher targets).",
        "Decisive experiments: pass@k curves of base and RL models to very large $k$ on held-out problems with exact verifiers; problems where the base model's estimated $p_i$ is below $1/k_{\\max}$ and the RL model's pass@1 is high; longer training with exploration bonuses or curricula to see whether coverage itself moves."
      ],
      "followUps": [
        "How does the Schaeffer et al. left-tail analysis help decide whether an RL model's gain is in the tail or in the bulk?",
        "If RL mainly sharpens, what is the right division of budget between RL and test-time search for a fixed base model?"
      ],
      "source": {
        "label": "Yu et al. (2025), DAPO; Shao et al. (2024), DeepSeekMath section 4 (motivating readings)",
        "url": "https://arxiv.org/abs/2503.14476",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "RL with verifiable rewards elicits reasoning behaviour that was not available from the base model in practice: large single-sample gains and emergent self-checking, without human reasoning traces.",
          "refs": [
            {
              "label": "DeepSeek-AI (2025) — DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning",
              "url": "https://arxiv.org/abs/2501.12948"
            },
            {
              "label": "Yu et al. (2025) — DAPO: An Open-Source LLM Reinforcement Learning System at Scale",
              "url": "https://arxiv.org/abs/2503.14476"
            }
          ]
        },
        {
          "position": "Current RL with verifiable rewards mostly reweights the base model's distribution: base models reach higher pass@k at large k, and the RL model's solutions are already within the base model's coverage.",
          "refs": [
            {
              "label": "Yue et al. (2025) — Does Reinforcement Learning Really Incentivize Reasoning Capacity in LLMs Beyond the Base Model?",
              "url": "https://arxiv.org/abs/2504.13837"
            },
            {
              "label": "Zelikman et al. (2022) — STaR (section 3.1: filtering as a policy gradient with indicator reward)",
              "url": "https://arxiv.org/pdf/2203.14465"
            }
          ]
        }
      ]
    },
    {
      "id": "agt-self-improving-q6",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>You run an agent that writes factor-construction code from a written specification (public data only: prices, fundamentals from filings). For each task it can generate $k$ candidate implementations. There is no oracle: nobody has the reference implementation.</p><p>Design the verification stack that selects one candidate, or abstains. Your design must specify:</p><ol><li>The individual verifiers, ordered by cost, with what each can and cannot catch.</li><li>How their outputs are combined into one decision, and how you would estimate each verifier's reliability with few labelled examples.</li><li>How you choose $k$ and the abstention threshold.</li><li>How you would measure the generation-verification gap of the whole stack, given that ground truth is expensive.</li></ol>",
      "whyItMatters": "This is the situation most real agent deployments are in: plenty of generation capacity, no oracle. The readings give the components; assembling them without fooling yourself is the skill.",
      "hints": [
        "AlphaCode: execution on example tests filters most samples, then clustering by behaviour on generated inputs. What is the factor-code analog of \"behaviour\"?",
        "Weaver: binarize verifier scores, drop the unreliable ones, weight the rest by estimated accuracy. What breaks the conditional-independence assumption in your stack?",
        "The posterior precision of an accepted candidate depends on $p$, $t$ and $f$, not on $k$."
      ],
      "keyPoints": [
        "Cheap deterministic filters first: runs without error, output shape and index, no look-ahead (recompute with data truncated at $t$ and compare), point-in-time joins, coverage counts, units and sign checks on hand-computed cases from the specification. These have near-zero false-negative cost and remove most candidates, as example tests do in AlphaCode.",
        "Behavioural clustering: evaluate survivors on common inputs and cluster by output (rank correlation of factor values near 1). Independent implementations that agree are evidence of correctness; pick from the largest cluster, and treat a split between large clusters as a specification ambiguity to escalate, not to vote away.",
        "LLM judges and a second-model reimplementation as weak verifiers, combined by a weighted rule with weights from estimated accuracy. Estimate accuracies from a small labelled development set plus agreement statistics; judges sharing a base model with the generator have correlated errors and must not be counted as independent votes.",
        "Choice of $k$: from the measured per-task success rate and the cost per sample; more samples help only until some candidate passes the deterministic filters. The abstention threshold comes from the cost of a wrong accepted factor against the cost of a human writing it, using the posterior $pt/(pt+(1-p)f)$ per task class.",
        "Measuring the gap: build a labelled audit set once (human reference implementations for 30 to 50 specifications), compute Pass@k by comparing every candidate with the reference, and the stack's success rate on the same tasks; report the gap with an interval, and re-audit when the generator model changes because $f$ depends on the generator.",
        "A strong answer keeps the backtest out of the verifier: selecting implementations by performance turns verification into data mining."
      ],
      "followUps": [
        "Which of your verifiers would the generator learn to game if you fine-tuned it on accepted outputs (as in STaR)?",
        "How many audited tasks do you need to bound the stack's false-positive rate below 5% with 95% confidence if you observe zero false positives?"
      ],
      "source": {
        "label": "Original design question, built on Weaver (Saad-Falcon et al. 2025) and AlphaCode (Li et al. 2022)",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "agt-self-improving-q7",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>The Darwin Gödel Machine reports its best agent after 80 iterations of self-modification, with each variant scored on a subset of benchmark tasks (10, then 60, then 200 tasks for the strongest). AlphaEvolve keeps a database of programs scored by an evaluator and reports the best one found.</p><p>Connect this to what you know about backtest overfitting and multiple testing in strategy research.</p><ol><li>Map the objects: what corresponds to a strategy, a backtest, the in-sample period, the number of trials, the out-of-sample test?</li><li>For which kinds of evaluator is the selection effect negligible, and for which is it first-order? Place matrix-multiplication rank, a SWE-bench subset score and a backtest Sharpe ratio on that scale.</li><li>What do the DGM authors do that plays the role of an out-of-sample test, and what would you add?</li></ol>",
      "whyItMatters": "Quant researchers already have the tools for reading \"best of many trials\" results. Applying them to agent papers is the fastest way to calibrate how much of a reported gain to believe.",
      "hints": [
        "The expected maximum of $K$ noisy scores exceeds the true score by roughly $\\sigma\\sqrt{2\\ln K}$.",
        "Is the evaluator's output a deterministic property of the candidate, or a sample estimate?",
        "Look at the transfer experiments in the DGM paper: other foundation models, the other benchmark, other programming languages."
      ],
      "keyPoints": [
        "Mapping: agent variant or program = strategy; benchmark score on the evaluation subset = backtest statistic; the tasks used during search = in-sample data; archive size or number of evaluated candidates = number of trials; tasks, models or benchmarks never used for selection = out-of-sample.",
        "Selection bias scales with evaluator noise times $\\sqrt{2\\ln K}$. An exact evaluator (the rank of a verified matrix-multiplication algorithm, a proved bound) has zero noise: the best found is the best found. A solve rate on 60 or 200 tasks has binomial noise of several points, comparable to step-to-step improvements. A backtest Sharpe is noisier still and non-stationary.",
        "With a noisy evaluator, part of the reported best score is the maximum of the noise. In the DGM the improvement from 20% to 50% is far larger than this effect, so the conclusion survives; fine-grained claims about which modification helped do not automatically.",
        "The DGM's out-of-sample checks are its transfer tests: the best agent evaluated with different foundation models, on the other benchmark, and across programming languages. That is the right idea. Additions: a task split never touched during search, the count of evaluated variants reported next to the best score, and a deflated estimate.",
        "A further parallel is objective gaming: an agent that modifies its own evaluation harness is the analog of a backtest with look-ahead. The safeguards (sandboxing, a fixed external evaluator) are the analog of a locked research environment."
      ],
      "followUps": [
        "Derive the expected maximum of $K$ independent binomial solve rates and compare with the normal approximation for $K=80$, $n=60$.",
        "How does AlphaEvolve's evaluation cascade resemble sequential testing, and what error does it control?"
      ],
      "source": {
        "label": "Original connection, built on Zhang et al. (2025), Darwin Gödel Machine, and the AlphaEvolve white paper",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "agt-self-improving-q8",
      "type": "derive",
      "difficulty": 2,
      "prompt": "<p>GDPval (appendix A.2.1) models the time an expert spends when using a model as follows. One try costs model time $M_T$ plus review time $R_T$. With probability $w$ (the win rate) the deliverable is accepted. Otherwise the expert either tries again or does the task in time $H_T$. On the gold subset the paper reports averages $H_T=404$ minutes and $R_T=109$ minutes.</p><ol><li>Derive the expected time of \"try up to $n$ times, then do it yourself\", assuming each try succeeds independently with probability $w$.</li><li>For $n=1$, find the win rate at which using the model breaks even with doing the task directly. Evaluate it with the paper's averages, neglecting $M_T$.</li><li>Show that under the independence assumption, if one try is worth it then every further retry is too, and find the limiting time as $n\\to\\infty$. Evaluate for $w=0.4$.</li><li>Criticise the independence assumption and say how the optimal $n$ changes when it fails.</li></ol>",
      "whyItMatters": "The model shows that review cost, not model quality alone, sets the threshold for an agent being useful, and that retry policies depend on how failures are correlated across tries.",
      "hints": [
        "Try $j$ happens only if the first $j-1$ tries failed.",
        "Sum a geometric series: $\\sum_{j=1}^n(1-w)^{j-1}=\\frac{1-(1-w)^n}{w}$.",
        "For part 4, let the task-level win rate $w_i$ vary across tasks and ask what a failure tells you about $w_i$."
      ],
      "keyPoints": [
        "$\\mathbb E[T_n]=(M_T+R_T)\\sum_{j=1}^n(1-w)^{j-1}+(1-w)^nH_T=(M_T+R_T)\\frac{1-(1-w)^n}{w}+(1-w)^nH_T$, which is the paper's equation (4).",
        "$n=1$: $M_T+R_T+(1-w)H_T\\lt H_T\\iff w\\gt(M_T+R_T)/H_T$. With $M_T\\approx0$: $w\\gt109/404\\approx0.27$. Below a 27% win rate the model costs time on average, however fast it is.",
        "At any point the choice is: stop now and pay $H_T$, or pay $M_T+R_T$ for a chance $w$ of finishing. Retrying is better iff $(M_T+R_T)/w\\lt H_T$, the same condition as break-even, and by independence the comparison never changes. The limit is $(M_T+R_T)/w$: for $w=0.4$, $109/0.4=272.5$ minutes, a ratio of 1.48 against 404, compared with 351.4 minutes (ratio 1.15) for one try.",
        "Independence is the weak point. Win rates differ across tasks; after a failure the posterior on this task's $w_i$ drops (failures select hard tasks), so later tries are worth less and the optimal $n$ is small and task-dependent. With a mixture of tasks at $w_i\\approx0$ and $w_i$ high, one or two tries capture most of the benefit.",
        "Further caveats a strong answer lists: review of a rejected deliverable may be faster or slower than the average $R_T$, fixing a near-miss takes less than $H_T$, and the win rate was graded against a human deliverable, not against the reviewer's own acceptance bar."
      ],
      "followUps": [
        "Let $w_i\\sim\\text{Beta}(a,b)$ across tasks. Derive the posterior success probability on try $j+1$ after $j$ failures and the optimal stopping rule.",
        "Redo the break-even with cost instead of time, using the paper's averages of USD 361 for the human and USD 86 for review."
      ],
      "source": {
        "label": "Patwardhan et al. (2025), GDPval, section 3.2 and appendix A.2.1, equations (1)–(4) (adapted)",
        "url": "https://arxiv.org/abs/2510.04374",
        "relation": "adapted from"
      }
    }
  ],
  "problems": [
    {
      "id": "agt-self-improving-x1",
      "title": "Coverage of repeated sampling and the origin of the power law",
      "points": 12,
      "difficulty": 3,
      "source": {
        "label": "Schaeffer et al. (2025), How Do Large Language Monkeys Get Their Power (Laws)?, sections 2–3 and the Beta case of appendix E (adapted); Brown et al. (2024), section 3",
        "url": "https://arxiv.org/abs/2502.17578",
        "relation": "adapted from"
      },
      "stem": "<p>A model attempts each problem of a benchmark $k$ times independently. Problem $i$ has single-attempt success probability $p_i$, and a problem counts as solved if any attempt is correct. Write $\\text{pass}@k$ for the benchmark average of $1-(1-p_i)^k$ and $F(k)=1-\\text{pass}@k$ for the failure rate.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "A benchmark has 60% easy problems with $p=0.2$ and 40% hard problems with $p=0.005$. Compute $\\text{pass}@k$ for $k=1,10,100,1000$. Between which values of $k$ does the curve flatten, and why?",
          "hints": [
            "Compute each group separately: $1-0.8^k$ and $1-0.995^k$.",
            "$0.995^{100}\\approx e^{-0.5}$."
          ],
          "solution": "<p>$\\text{pass}@k=0.6\\,(1-0.8^k)+0.4\\,(1-0.995^k)$.</p><table><thead><tr><th>$k$</th><th>easy $1-0.8^k$</th><th>hard $1-0.995^k$</th><th>pass@k</th></tr></thead><tbody><tr><td>1</td><td>0.2000</td><td>0.0050</td><td>0.122</td></tr><tr><td>10</td><td>0.8926</td><td>0.0489</td><td>0.555</td></tr><tr><td>100</td><td>1.0000</td><td>0.3942</td><td>0.758</td></tr><tr><td>1000</td><td>1.0000</td><td>0.9933</td><td>0.997</td></tr></tbody></table><p>The easy group is exhausted by $k\\approx20$ ($0.8^{20}\\approx0.01$). From there to $k\\approx100$ coverage sits near 0.6 to 0.76 and rises slowly, because the hard group needs $k$ of order $1/p=200$ before it starts to be solved. A two-point mixture gives a staircase (plateau, then a second exponential approach), not a power law.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Correct mixture formula"
            },
            {
              "pts": 1,
              "item": "Four values correct to two decimals: 0.122, 0.555, 0.758, 0.997"
            },
            {
              "pts": 1,
              "item": "Explains the plateau: easy group saturated, hard group needs $k\\sim1/p$"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Now let $p_i$ be distributed as $\\text{Beta}(\\alpha,\\beta)$ across problems. Show that $F(k)=B(\\alpha,\\beta+k)/B(\\alpha,\\beta)$ and that $F(k)\\approx\\frac{\\Gamma(\\alpha+\\beta)}{\\Gamma(\\beta)}\\,k^{-\\alpha}$ for large $k$. Evaluate the exact and approximate $F$ at $k=100$ and $k=1000$ for $\\alpha=0.5$, $\\beta=4.5$, and compare $F(100)$ with a benchmark in which every problem has $p=0.1$.",
          "hints": [
            "$\\mathbb E[(1-p)^k]$ under a Beta density is a ratio of Beta functions.",
            "$\\Gamma(x+a)/\\Gamma(x+b)\\approx x^{a-b}$ for large $x$. $\\Gamma(4.5)\\approx11.632$."
          ],
          "solution": "<p>$$F(k)=\\int_0^1(1-p)^k\\frac{p^{\\alpha-1}(1-p)^{\\beta-1}}{B(\\alpha,\\beta)}dp=\\frac{B(\\alpha,\\beta+k)}{B(\\alpha,\\beta)}=\\frac{\\Gamma(\\alpha+\\beta)}{\\Gamma(\\beta)}\\cdot\\frac{\\Gamma(\\beta+k)}{\\Gamma(\\alpha+\\beta+k)}.$$</p><p>For large $k$, $\\Gamma(\\beta+k)/\\Gamma(\\alpha+\\beta+k)\\approx k^{-\\alpha}$, so $F(k)\\approx\\frac{\\Gamma(\\alpha+\\beta)}{\\Gamma(\\beta)}k^{-\\alpha}$: a power law with exponent $\\alpha$, the exponent of the density's left tail $p^{\\alpha-1}$. Because $-\\log(1-F)\\approx F$ for small $F$, $-\\log\\text{pass}@k$ follows the same law.</p><p>Numbers: mean success rate $\\alpha/(\\alpha+\\beta)=0.1$. Constant $\\Gamma(5)/\\Gamma(4.5)=24/11.632=2.063$.</p><ul><li>$k=100$: exact $F=0.2021$, approximation $2.063/10=0.2063$.</li><li>$k=1000$: exact $F=0.0651$, approximation $2.063/31.62=0.0652$.</li></ul><p>A homogeneous benchmark with $p=0.1$ has $F(100)=0.9^{100}\\approx2.7\\times10^{-5}$. Same pass@1, and a failure rate at $k=100$ that differs by a factor of about 7,600: the mean of $p_i$ says almost nothing about scaling.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Sets up $F(k)=\\mathbb E[(1-p)^k]$ and gets the ratio of Beta functions"
            },
            {
              "pts": 2,
              "item": "Gamma-ratio asymptotics giving $\\frac{\\Gamma(\\alpha+\\beta)}{\\Gamma(\\beta)}k^{-\\alpha}$ and the link to $-\\log\\text{pass}@k$"
            },
            {
              "pts": 1,
              "item": "Numerical values: about 0.202 (0.206 approx) at 100 and 0.065 at 1000"
            },
            {
              "pts": 1,
              "item": "Comparison with the homogeneous case, $0.9^{100}\\approx2.7\\times10^{-5}$, and the conclusion that pass@1 does not determine scaling"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Interpret. (i) With the exponent from (b), by what factor must $k$ grow to halve the failure rate, and what does that say about the marginal value of samples? (ii) Brown et al. fit $\\log c\\approx a k^{b}$ per model and task and report curves that do not fit. Using (a) and (b), state one condition on the benchmark under which the fit must fail. (iii) Name one assumption of this whole model that fails for real LLM sampling and the direction of the error.",
          "hints": [
            "$F\\propto k^{-1/2}$.",
            "Think of temperature near zero, or of a model that repeats the same wrong idea."
          ],
          "solution": "<p>(i) $F\\propto k^{-\\alpha}$ with $\\alpha=0.5$: halving $F$ needs $k$ to grow by $2^{1/\\alpha}=4$. Check: $F(400)=0.103$ against $F(100)=0.202$. Each halving of the failure rate costs four times the compute, so the cost per additional solved problem rises without bound; with an exponential law it would cost a fixed number of extra samples.</p><p>(ii) The fit fails when the distribution of $p_i$ has no power-law left tail: all problems solvable at a rate bounded away from zero (failure decays exponentially, faster than any power law), a mass of problems with $p_i=0$ (coverage saturates below 1), or well-separated clusters as in (a) (a staircase). Schaeffer et al. show the left tail is both necessary and sufficient.</p><p>(iii) Independence of attempts given the problem. Samples at low temperature, or attempts that share a misreading of the problem, are positively correlated, so the effective number of attempts is smaller than $k$ and real coverage lies below $1-(1-p_i)^k$. A second acceptable answer: $p_i$ is treated as fixed, while in agentic settings it depends on the scaffold and on environment randomness.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Factor 4 with the reasoning $2^{1/\\alpha}$"
            },
            {
              "pts": 1,
              "item": "Economic reading: rising marginal cost per solved problem"
            },
            {
              "pts": 1,
              "item": "A valid failure condition for the power-law fit (bounded-away tail, atom at zero, or clustered difficulties)"
            },
            {
              "pts": 1,
              "item": "Names a violated assumption and the direction of the bias (correlated attempts lower coverage)"
            }
          ]
        }
      ],
      "takeaway": "Per-problem scaling is exponential; benchmark scaling is whatever the distribution of problem difficulty makes it. The exponent of the aggregate power law is the exponent of that distribution's left tail, and it prices every further sample."
    },
    {
      "id": "agt-self-improving-x2",
      "title": "Resampling against an imperfect verifier",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Stroebl, Kapoor & Narayanan (2024), The Limits of Inference Scaling Through Resampling; Brown et al. (2024), section 4",
        "url": "https://arxiv.org/abs/2411.17501",
        "relation": "motivated by"
      },
      "stem": "<p>For a given task, each sample from a model is correct with probability $p$, independently. A verifier accepts a correct sample with probability $t$ and an incorrect one with probability $f$, independently across samples. The system draws samples one at a time and returns the first accepted one; if none of $k$ samples is accepted it abstains (counted as a failure). Use $p=0.1$, $t=0.9$, $f=0.05$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Derive the probability that the system returns a correct answer within $k$ samples. Evaluate it, the coverage $1-(1-p)^k$, and the generation-verification gap for $k=1,10,50$, and give the limit as $k\\to\\infty$.",
          "hints": [
            "Per sample: accepted and correct with probability $pt$, accepted and wrong with probability $(1-p)f$.",
            "The first accepted sample is correct with a probability that does not depend on when it arrives."
          ],
          "solution": "<p>Per sample, $\\Pr[\\text{accepted}]=a=pt+(1-p)f=0.09+0.045=0.135$. Given acceptance, the sample is correct with probability</p>$$\\pi=\\frac{pt}{pt+(1-p)f}=\\frac{0.09}{0.135}=\\frac23.$$<p>Samples are independent, so the first accepted sample is correct with probability $\\pi$ whenever one exists, and one exists within $k$ draws with probability $1-(1-a)^k$:</p>$$S(k)=\\pi\\,\\big(1-(1-a)^k\\big).$$<table><thead><tr><th>$k$</th><th>$S(k)$</th><th>coverage</th><th>gap</th></tr></thead><tbody><tr><td>1</td><td>0.090</td><td>0.100</td><td>0.010</td></tr><tr><td>10</td><td>0.510</td><td>0.651</td><td>0.141</td></tr><tr><td>50</td><td>0.666</td><td>0.995</td><td>0.329</td></tr><tr><td>$\\infty$</td><td>0.667</td><td>1</td><td>0.333</td></tr></tbody></table><p>The success rate converges to $\\pi=2/3$ and the gap to $1-\\pi=1/3$: one answer in three that the system returns is wrong, however many samples it draws.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Acceptance probability $a=0.135$"
            },
            {
              "pts": 1,
              "item": "Precision $\\pi=pt/(pt+(1-p)f)=2/3$, noted to be independent of $k$"
            },
            {
              "pts": 1,
              "item": "$S(k)=\\pi(1-(1-a)^k)$"
            },
            {
              "pts": 1,
              "item": "Numerical values for $k=1,10,50$ with coverage and gap"
            },
            {
              "pts": 1,
              "item": "Limit $2/3$ and the statement that the gap widens to $1/3$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "What false-positive rate would the verifier need for the returned answers to be 95% correct in the limit, holding $p$ and $t$ fixed? What is the expected number of samples drawn per returned answer at the original $f$, and what happens to both quantities if $p$ falls to 0.01?",
          "hints": [
            "Solve $\\pi\\ge0.95$ for $f$.",
            "The number of draws to the first acceptance is geometric with parameter $a$."
          ],
          "solution": "<p>$\\pi\\ge0.95\\iff(1-p)f\\le pt\\cdot\\frac{0.05}{0.95}\\iff f\\le\\frac{0.09\\times0.05}{0.95\\times0.9}=0.0053$. The verifier must be about ten times more specific than it is.</p><p>Draws to first acceptance: geometric with mean $1/a=1/0.135\\approx7.4$.</p><p>At $p=0.01$: $pt=0.009$, $(1-p)f=0.0495$, so $\\pi=0.009/0.0585=0.154$ and the required false-positive rate for 95% is $f\\le0.009\\times0.05/(0.95\\times0.99)\\approx4.8\\times10^{-4}$. The expected number of draws to an acceptance is $1/0.0585\\approx17$, and the answer finally accepted is wrong 85% of the time. The harder the task for the generator, the more the verifier's false positives dominate, which is where resampling was supposed to help most.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$f\\le0.0053$"
            },
            {
              "pts": 1,
              "item": "Expected draws $\\approx7.4$"
            },
            {
              "pts": 1,
              "item": "$p=0.01$: precision $\\approx0.15$ (or required $f\\approx5\\times10^{-4}$) and the interpretation"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "No verifier is available and you use majority voting over the final answers of $k$ samples. For one problem the model's answer distribution is: correct answer 0.25, one particular wrong answer 0.35, and eight other wrong answers at 0.05 each. (i) What is coverage at $k=25$? (ii) What does the majority-vote success probability converge to as $k\\to\\infty$, and why? (iii) Relate this to the observation of Brown et al. that majority voting and reward-model selection stop improving at around 100 samples.",
          "hints": [
            "Coverage needs only one correct sample: $1-0.75^k$.",
            "By the law of large numbers the empirical answer frequencies converge to the true ones."
          ],
          "solution": "<p>(i) Coverage $=1-0.75^{25}=0.9992$.</p><p>(ii) Zero. As $k$ grows the empirical frequencies converge to $(0.25,0.35,0.05,\\dots)$, so the plurality answer is the wrong answer with frequency 0.35 with probability tending to 1. A simulation of this distribution gives a success probability of about 0.25 at $k=1$, 0.21 at $k=25$, 0.09 at $k=100$ and below 0.01 at $k=400$ (ties counted as failures): more samples make majority voting worse on this problem while coverage is essentially 1.</p><p>(iii) Majority voting returns the mode of the model's answer distribution. Across a benchmark, problems split into those where the correct answer is the mode (voting converges to success) and those where it is not (voting converges to failure). Once $k$ is large enough to identify the mode on most problems, at around 100 samples in the paper, accuracy stops moving, while coverage keeps rising because it counts the second group as solved. The gap between the two curves is the mass of problems whose correct answer is sampled but is not modal. A reward model has the same shape of limit with \"highest-scoring\" in place of \"most frequent\".</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Coverage 0.999"
            },
            {
              "pts": 1,
              "item": "Limit 0 with the law-of-large-numbers argument"
            },
            {
              "pts": 1,
              "item": "States that voting accuracy on this problem decreases in $k$ while coverage increases"
            },
            {
              "pts": 1,
              "item": "Benchmark-level explanation of the plateau: voting converges to the mode; the plateau level is the share of problems whose mode is correct"
            }
          ]
        }
      ],
      "takeaway": "Sampling more raises the chance that a correct answer exists. Whether you return it is fixed by the selector: precision $pt/(pt+(1-p)f)$ for a verifier, the modal answer for a vote. Neither improves with the number of samples."
    },
    {
      "id": "agt-self-improving-x3",
      "title": "Combining weak verifiers: likelihood weights and label-free accuracy estimates",
      "points": 12,
      "difficulty": 3,
      "source": {
        "label": "Saad-Falcon et al. (2025), Shrinking the Generation-Verification Gap with Weak Verifiers (Weaver), section 4",
        "url": "https://arxiv.org/abs/2506.18203",
        "relation": "motivated by"
      },
      "stem": "<p>Three verifiers each cast a binary vote on a candidate response. $Y\\in\\{0,1\\}$ is the response's true correctness. Assume, as the weak-supervision model in Weaver does, that the votes are conditionally independent given $Y$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "The prior is $\\Pr[Y=1]=0.3$. The verifiers have (true-positive rate, false-positive rate) equal to $V_1$: (0.9, 0.2), $V_2$: (0.7, 0.4), $V_3$: (0.6, 0.5). Candidate A receives votes $(1,0,0)$ and candidate B receives $(0,1,1)$. Which does an unweighted vote count prefer? Compute the posterior probability of correctness for each and say which the weighted rule prefers.",
          "hints": [
            "Posterior odds = prior odds times the product of likelihood ratios.",
            "A vote of 0 from $V_i$ has likelihood ratio $(1-\\text{TPR}_i)/(1-\\text{FPR}_i)$."
          ],
          "solution": "<p>Vote count: A has one vote, B has two, so the unweighted rule prefers B.</p><p>Likelihood ratios for a vote of 1 and a vote of 0: $V_1$: $0.9/0.2=4.5$ and $0.1/0.8=0.125$. $V_2$: $0.7/0.4=1.75$ and $0.3/0.6=0.5$. $V_3$: $0.6/0.5=1.2$ and $0.4/0.5=0.8$. Prior odds $0.3/0.7=0.4286$.</p><ul><li>A: odds $=0.4286\\times4.5\\times0.5\\times0.8=0.771$, posterior $=0.771/1.771=0.435$.</li><li>B: odds $=0.4286\\times0.125\\times1.75\\times1.2=0.1125$, posterior $=0.101$.</li></ul><p>The weighted rule prefers A by a factor of about 7 in odds. One vote from an informative verifier outweighs two votes from verifiers that are close to coin flips, and a rejection by $V_1$ (log-likelihood ratio $-2.08$) is the strongest single piece of evidence available.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Unweighted count prefers B"
            },
            {
              "pts": 1,
              "item": "Correct likelihood ratios for both vote values"
            },
            {
              "pts": 1,
              "item": "Posteriors 0.435 for A and 0.101 for B"
            },
            {
              "pts": 1,
              "item": "Conclusion and reason: weights are log-likelihood ratios, near zero for weak verifiers"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Now no labels are available. Recode votes and truth as $\\pm1$ and assume each verifier is symmetric: $\\mathbb E[S_i\\mid Y]=a_iY$, so its accuracy is $(1+a_i)/2$, with $a_i\\gt0$. Show that $\\mathbb E[S_iS_j]=a_ia_j$ for $i\\ne j$, and solve for $a_1,a_2,a_3$ from the observed second moments $\\mathbb E[S_1S_2]=0.48$, $\\mathbb E[S_1S_3]=0.24$, $\\mathbb E[S_2S_3]=0.18$. Give the three accuracies and the weights of the resulting log-odds rule. Does $V_1$ alone outvote $V_2$ and $V_3$ together?",
          "hints": [
            "Condition on $Y$ and use conditional independence; $Y^2=1$.",
            "Three equations in three unknowns: multiply two and divide by the third.",
            "For balanced classes the log-odds of $Y=+1$ is $\\sum_i s_i\\log\\frac{1+a_i}{1-a_i}$."
          ],
          "solution": "<p>By the tower rule and conditional independence, $\\mathbb E[S_iS_j]=\\mathbb E\\big[\\mathbb E[S_i\\mid Y]\\,\\mathbb E[S_j\\mid Y]\\big]=\\mathbb E[a_iY\\cdot a_jY]=a_ia_j$ since $Y^2=1$. This holds for any class balance.</p><p>Then $a_1^2=\\dfrac{\\mathbb E[S_1S_2]\\,\\mathbb E[S_1S_3]}{\\mathbb E[S_2S_3]}=\\dfrac{0.48\\times0.24}{0.18}=0.64$, so $a_1=0.8$, and $a_2=0.48/0.8=0.6$, $a_3=0.24/0.8=0.3$ (check: $a_2a_3=0.18$). The sign is fixed by the assumption that verifiers are better than chance; without it $(-a_1,-a_2,-a_3)$ fits equally well.</p><p>Accuracies: $0.90$, $0.80$, $0.65$.</p><p>With balanced classes the posterior log-odds is $\\sum_is_i\\log\\frac{c_i}{1-c_i}$ with $c_i=(1+a_i)/2$, i.e. weights $\\log9=2.197$, $\\log4=1.386$, $\\log(0.65/0.35)=0.619$. Since $2.197\\gt1.386+0.619=2.005$, $V_1$ alone outvotes the other two: the rule follows $V_1$ whenever they disagree with it, and uses $V_2,V_3$ only to grade confidence.</p><p>Weaver's estimator is of this family: it writes moment equations in the verifiers' accuracy parameters from pairwise vote statistics under conditional independence and solves them numerically, with the class prior taken from a small development set.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Derivation of $\\mathbb E[S_iS_j]=a_ia_j$ using conditional independence"
            },
            {
              "pts": 2,
              "item": "Solves the triplet: $a=(0.8,0.6,0.3)$, accuracies 0.90, 0.80, 0.65, with the sign convention stated"
            },
            {
              "pts": 1,
              "item": "Log-odds weights 2.20, 1.39, 0.62"
            },
            {
              "pts": 1,
              "item": "Observes that $V_1$ dominates ($2.20\\gt2.01$) and interprets"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Suppose the truth is $a=(0.8,0.6,0.6)$ but $V_3$ is a copy of $V_2$ (the same judge model called twice at temperature 0). What second moments do you observe, what does the estimator in (b) return, and what does the weighted rule then do? State the general lesson for ensembles of LLM judges.",
          "hints": [
            "$\\mathbb E[S_2S_3]=1$ for identical votes."
          ],
          "solution": "<p>Observed: $\\mathbb E[S_1S_2]=\\mathbb E[S_1S_3]=0.48$ and $\\mathbb E[S_2S_3]=1$. The estimator returns $\\hat a_1=\\sqrt{0.48\\times0.48/1}=0.48$ and $\\hat a_2=\\hat a_3=\\sqrt{0.48\\times1/0.48}=1$.</p><p>The duplicated judge is assigned accuracy 100% and an infinite weight; $V_1$, the best verifier, is marked down from 90% to 74% accuracy and never changes the decision. The ensemble has become the weaker judge.</p><p>Lesson: agreement identifies accuracy only when errors are independent. Judges that share a base model, a prompt or training data agree for reasons unrelated to correctness, and a label-free estimator reads that agreement as accuracy. Remedies are to model dependencies explicitly, to keep one verifier per correlated family, or to spend a few labels checking the estimated accuracies. Weaver's use of a small labelled development set and its filtering of verifiers serve this purpose, though correlated errors remain an assumption to test rather than something the method removes.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Observed moments 0.48, 0.48, 1"
            },
            {
              "pts": 1,
              "item": "Estimates $\\hat a=(0.48,1,1)$ and the consequence: the duplicate pair gets all the weight"
            },
            {
              "pts": 1,
              "item": "General lesson: correlated verifier errors break identification; a concrete remedy"
            }
          ]
        }
      ],
      "takeaway": "The right weight for a verifier's vote is its log-likelihood ratio, and three conditionally independent verifiers reveal their accuracies through their agreement rates. Both facts fail quietly when verifiers share errors."
    },
    {
      "id": "agt-self-improving-x4",
      "title": "GRPO advantages and the DAPO fixes on a small example",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Shao et al. (2024), DeepSeekMath, section 4.1.2; Yu et al. (2025), DAPO, sections 3.1–3.3 (adapted)",
        "url": "https://arxiv.org/abs/2503.14476",
        "relation": "adapted from"
      },
      "stem": "<p>In GRPO, for each question a group of $G$ outputs is sampled from the old policy and scored. With outcome supervision every token of output $i$ gets the advantage $\\hat A_i=(r_i-\\operatorname{mean}(\\mathbf r))/\\operatorname{std}(\\mathbf r)$. Use the population standard deviation and binary rewards (1 for a correct final answer, 0 otherwise).</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the advantages for $G=4$ with rewards $(1,0,0,0)$. Then show that with $m$ correct outputs out of $G$ the advantages are $+\\sqrt{(G-m)/m}$ for correct and $-\\sqrt{m/(G-m)}$ for incorrect outputs, and evaluate both for $G=16$ with $m=1$ and $m=15$. What does this weighting do early and late in training?",
          "hints": [
            "A binary variable with mean $q=m/G$ has variance $q(1-q)$."
          ],
          "solution": "<p>$G=4$, $\\mathbf r=(1,0,0,0)$: mean $0.25$, variance $0.25\\times0.75=0.1875$, std $0.433$. Advantages: $(0.75/0.433,\\,-0.25/0.433,\\dots)=(1.732,-0.577,-0.577,-0.577)$.</p><p>General case, $q=m/G$: mean $q$, std $\\sqrt{q(1-q)}$. Correct: $\\dfrac{1-q}{\\sqrt{q(1-q)}}=\\sqrt{\\dfrac{1-q}{q}}=\\sqrt{\\dfrac{G-m}{m}}$. Incorrect: $\\dfrac{-q}{\\sqrt{q(1-q)}}=-\\sqrt{\\dfrac{m}{G-m}}$.</p><p>$G=16$: $m=1$ gives $+3.873$ for the one correct output and $-0.258$ for each wrong one. $m=15$ gives $+0.258$ for each correct output and $-3.873$ for the single wrong one.</p><p>The normalisation makes every group with mixed outcomes contribute the same total squared advantage ($\\sum_i\\hat A_i^2=G$), whatever its success rate. Early in training, when successes are rare, a single success is pushed up hard. Late in training, a single failure in an otherwise solved group is pushed down hard. Rare events get large per-sample weight, which is efficient but also amplifies reward noise on exactly those samples.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Advantages $(1.732,-0.577,-0.577,-0.577)$"
            },
            {
              "pts": 1,
              "item": "General formulas derived from mean $q$ and std $\\sqrt{q(1-q)}$"
            },
            {
              "pts": 1,
              "item": "Values $\\pm3.873$ and $\\mp0.258$ for $G=16$"
            },
            {
              "pts": 1,
              "item": "Interpretation: rare outcome gets the large weight; noise sensitivity or equal group contribution"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "A group whose outputs all receive the same reward has zero advantages and contributes no gradient. If a prompt's outputs are independently correct with probability $q$, find the probability of such a group for $G=16$ and $q=0.5,\\ 0.9,\\ 0.99$. A training set has 50% prompts with $q=0.99$, 30% with $q=0.5$ and 20% with $q=0.02$. What fraction of sampled groups is usable, and how many prompts must DAPO's dynamic sampling draw to fill a batch of 512?",
          "hints": [
            "All correct or all wrong: $q^G+(1-q)^G$."
          ],
          "solution": "<p>$\\Pr[\\text{degenerate}]=q^{16}+(1-q)^{16}$: for $q=0.5$, $2\\times0.5^{16}=3.1\\times10^{-5}$; for $q=0.9$, $0.185$; for $q=0.99$, $0.851$. For $q=0.02$: $0.98^{16}=0.724$.</p><p>Usable fraction $=0.5\\,(1-0.851)+0.3\\,(1-0.00003)+0.2\\,(1-0.724)=0.0743+0.3000+0.0552=0.4295$.</p><p>Only 43% of groups carry gradient. To fill a batch of 512 usable prompts, dynamic sampling must draw on average $512/0.4295\\approx1192$ prompts, 2.3 times the batch. Without it the effective batch is about 220 prompts and shrinks as more prompts become solved, which is the decline in gradient signal that the paper describes.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Formula and the three values $3\\times10^{-5}$, 0.185, 0.851"
            },
            {
              "pts": 1,
              "item": "Usable fraction 0.43"
            },
            {
              "pts": 1,
              "item": "About 1192 prompts (factor 2.3) and the link to shrinking effective batch"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "PPO-style clipping bounds the probability ratio $\\pi_\\theta/\\pi_{\\text{old}}$ by $1+\\varepsilon$ when the advantage is positive. For $\\varepsilon=0.2$, what is the largest probability reachable in one policy iteration from $\\pi_{\\text{old}}=0.01$ and from $\\pi_{\\text{old}}=0.9$? How many iterations at the bound does a token need to go from 0.01 to 0.1 with $\\varepsilon=0.2$ and with DAPO's $\\varepsilon_{\\text{high}}=0.28$? Why does DAPO leave the lower bound at 0.2?",
          "hints": [
            "The bound compounds: $(1+\\varepsilon)^n$.",
            "What happens to a token whose probability may be multiplied by a very small factor?"
          ],
          "solution": "<p>From 0.01: at most $0.012$. From 0.9: the bound is $1.08$, above 1, so it does not bind. The clip constrains unlikely tokens, the ones exploration depends on, and leaves likely tokens free to move toward 1. This is the example the DAPO paper gives.</p><p>Iterations from 0.01 to 0.1: $n\\ge\\ln10/\\ln(1+\\varepsilon)$. With $\\varepsilon=0.2$: $12.6$, so 13 iterations. With $0.28$: $9.3$, so 10 iterations, and after one iteration the token is at $0.0128$ rather than $0.012$.</p><p>The lower bound limits how fast a token's probability can be reduced. Loosening it would let the probability of tokens with negative advantage collapse toward zero in a few steps, shrinking the sampling space, the opposite of what Clip-Higher is for. So the two sides are decoupled: more room to raise low-probability tokens, no extra room to suppress.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "0.012 and the observation that the bound at 0.9 does not bind"
            },
            {
              "pts": 1,
              "item": "13 versus 10 iterations"
            },
            {
              "pts": 1,
              "item": "Reason for keeping $\\varepsilon_{\\text{low}}$: avoid collapsing token probabilities and losing diversity"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "A group has two outputs, of 200 and 2,000 tokens. Compare the weight of each token in the loss under GRPO's sample-level average $\\frac1G\\sum_i\\frac1{|o_i|}\\sum_t(\\cdot)$ and DAPO's token-level average $\\frac1{\\sum_i|o_i|}\\sum_i\\sum_t(\\cdot)$. What share of the loss does the long output carry in each case, and what behaviour does each choice encourage?",
          "hints": [
            "Per-token weight is $1/(G|o_i|)$ in one case and $1/\\sum_i|o_i|$ in the other."
          ],
          "solution": "<p>Sample-level: each output has weight $1/2$. A token of the short output has weight $1/(2\\times200)=0.0025$, a token of the long one $1/(2\\times2000)=0.00025$: ten times less. The long output carries 50% of the loss.</p><p>Token-level: every token has weight $1/2200=0.00045$. The long output carries $2000/2200=91\\%$ of the loss.</p><p>With sample-level averaging, patterns inside long outputs are barely trained per token. Good long reasoning is reinforced weakly, and bad long outputs (repetition, rambling) are penalised weakly, so length can grow unchecked. Token-level averaging makes each token count equally, so long outputs influence the update in proportion to their length, in both directions. The cost is that a few very long samples can dominate a batch, which is one reason the paper pairs it with handling of truncated outputs. In the paper's ablation the token-level loss adds little accuracy (41 to 42 on AIME 2024) and is credited mainly with stabilising training and length growth.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Per-token weights 0.0025 and 0.00025 against 0.00045"
            },
            {
              "pts": 1,
              "item": "Shares 50% and 91%"
            },
            {
              "pts": 1,
              "item": "Behavioural consequence for long outputs under each scheme"
            }
          ]
        }
      ],
      "takeaway": "GRPO's advantage is a within-group z-score. It needs groups with mixed outcomes, it gives the rare outcome the large weight, and the clip and the averaging rule decide which tokens can actually move."
    },
    {
      "id": "agt-self-improving-x5",
      "title": "Wider or deeper: allocating a call budget in tree search",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Inoue et al. (2025), Wider or Deeper? (AB-MCTS), sections 1 and 3; Zhou et al. (2023), LATS, equation (1)",
        "url": "https://arxiv.org/abs/2503.04412",
        "relation": "motivated by"
      },
      "stem": "<p>An agent has a budget of $n$ LLM calls on one coding task with an exact checker. A fresh attempt (a new root) is correct with probability $p=0.1$, is a <em>near miss</em> with probability 0.3, and is a <em>dead end</em> with probability 0.6. Refining a near miss with feedback succeeds with probability $q=0.4$ per call, independently, and otherwise leaves a near miss. Refining a dead end never succeeds. All fresh attempts are independent.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "With $n=8$ and no ability to tell near misses from dead ends, compute the success probability of: (i) eight independent attempts, (ii) one attempt refined seven times, (iii) four roots each refined once, (iv) two roots each refined three times. Which shape is best, and what is the limit of (ii) as $n\\to\\infty$?",
          "hints": [
            "A chain with $c$ calls succeeds with probability $p+0.3\\,(1-(1-q)^{c-1})$.",
            "With $R$ independent chains the success probability is $1-(1-s)^R$."
          ],
          "solution": "<p>A chain of $c$ calls (one root, $c-1$ refinements) succeeds with probability $s(c)=0.1+0.3\\,(1-0.6^{c-1})$.</p><ul><li>(i) Wide: $1-0.9^8=0.570$.</li><li>(ii) Deep: $s(8)=0.1+0.3\\,(1-0.6^7)=0.392$. Limit $0.1+0.3=0.4$: a dead-end root can never be rescued.</li><li>(iii) $4\\times2$: $s(2)=0.1+0.3\\times0.4=0.22$, so $1-0.78^4=0.630$.</li><li>(iv) $2\\times4$: $s(4)=0.1+0.3\\,(1-0.6^3)=0.335$, so $1-0.665^2=0.558$.</li></ul><p>Best fixed shape: four roots refined once each (0.630). Pure depth is the worst, because 60% of the time the whole budget is spent on a dead end. Pure width wastes near misses that a single refinement would fix with probability 0.4, four times the success rate of a fresh attempt.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Chain formula $s(c)$"
            },
            {
              "pts": 2,
              "item": "Four values: 0.570, 0.392, 0.630, 0.558 (1 point for any two)"
            },
            {
              "pts": 1,
              "item": "Identifies $4\\times2$ as best and the deep limit 0.4 with its reason"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Now feedback reveals after each attempt whether it is a near miss or a dead end. Let $V(n)$ be the best success probability with $n$ calls and no attempt in hand, and $W(m)$ the best with $m$ calls left and a near miss in hand. Write the recursion, compute $V(1),\\dots,V(4)$, and compare $V(4)$ with the best feedback-blind use of four calls. The recursion gives $V(8)=0.916$: compare with (a).",
          "hints": [
            "With a near miss in hand you can refine it or abandon it for a new root.",
            "$W(m)=\\max\\{q+(1-q)W(m-1),\\ V(m)\\}$ with $W(0)=V(0)=0$."
          ],
          "solution": "<p>$V(n)=p+0.3\\,W(n-1)+0.6\\,V(n-1)$: the new root is correct, or a near miss (continue with it in hand), or a dead end (start over). $W(m)=\\max\\{\\,0.4+0.6\\,W(m-1),\\ V(m)\\,\\}$, $V(0)=W(0)=0$.</p><table><thead><tr><th>calls</th><th>$W$</th><th>$V$</th></tr></thead><tbody><tr><td>1</td><td>0.400</td><td>0.100</td></tr><tr><td>2</td><td>0.640</td><td>$0.1+0.3(0.4)+0.6(0.1)=0.280$</td></tr><tr><td>3</td><td>0.784</td><td>$0.1+0.3(0.64)+0.6(0.28)=0.460$</td></tr><tr><td>4</td><td>0.870</td><td>$0.1+0.3(0.784)+0.6(0.46)=0.611$</td></tr></tbody></table><p>In every row refining beats abandoning ($0.4+0.6W(m-1)\\gt V(m)$), so the optimal policy is: refine a near miss until it works, replace a dead end immediately.</p><p>Feedback-blind with four calls: wide $1-0.9^4=0.344$, deep $s(4)=0.335$, $2\\times2$ gives $1-0.78^2=0.392$. The adaptive policy reaches 0.611. At $n=8$: 0.916 against 0.630 for the best fixed shape. Knowing which branch to deepen is worth more than any choice of fixed width, which is the case for adaptive branching.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Correct recursion for $V$ and $W$"
            },
            {
              "pts": 2,
              "item": "Values $V=0.100,0.280,0.460,0.611$ (1 point if one arithmetic slip)"
            },
            {
              "pts": 1,
              "item": "Comparison: 0.611 against 0.392 at $n=4$ and 0.916 against 0.630 at $n=8$, with the policy stated"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "LATS selects a child by $\\mathrm{UCT}(s)=V(s)+w\\sqrt{\\ln N(p)/N(s)}$. A node has been visited $N(p)=10$ times and has three children with (value, visits): A (0.6, 6), B (0.4, 3), C (0.2, 1). With $w=1$, which child is selected? Then explain why this rule cannot be used to decide whether to generate a <em>fourth</em> child, and what AB-MCTS does instead.",
          "hints": [
            "$\\ln10=2.303$.",
            "What is $N(s)$ for a child that does not exist yet?"
          ],
          "solution": "<p>A: $0.6+\\sqrt{2.303/6}=0.6+0.620=1.219$. B: $0.4+\\sqrt{2.303/3}=0.4+0.876=1.276$. C: $0.2+\\sqrt{2.303/1}=0.2+1.517=1.717$. UCT selects C, the least visited child, despite its low value: with ten visits the exploration term dominates.</p><p>A child that has not been generated has $N(s)=0$ and no value estimate, so its UCT score is undefined (infinite under the usual convention). With an LLM every node can always produce another distinct child, so \"unvisited\" arms never run out: the rule would either always widen or, if width is capped as in standard MCTS, never widen beyond the cap. The width becomes a fixed hyperparameter.</p><p>AB-MCTS adds a GEN node under every node to represent \"sample a new child here\" and chooses among GEN and the existing children by Thompson sampling: each action gets a Bayesian posterior predictive distribution for the score of the node it would lead to, one draw is taken from each, and the highest draw wins. The GEN action's distribution is inferred from the scores observed so far at that node (through shared parameters in the mixed-model variant, or a separate GEN-versus-continue posterior in the aggregation variant), so the search widens when existing children look poor and deepens when one looks promising.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "UCT values 1.219, 1.276, 1.717 and selection of C"
            },
            {
              "pts": 1,
              "item": "UCT undefined or infinite for a not-yet-generated child; unbounded branching makes width a fixed hyperparameter"
            },
            {
              "pts": 1,
              "item": "GEN node plus Thompson sampling over posterior predictive scores"
            }
          ]
        }
      ],
      "takeaway": "Width insures against dead ends and depth exploits near misses. The value is in telling them apart, so the search rule should decide per node, from observed scores, whether the next call is a new attempt or a refinement."
    },
    {
      "id": "agt-self-improving-x6",
      "title": "Time horizons: the logistic fit, reliability and extrapolation",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Kwa et al. (2025), Measuring AI Ability to Complete Long Tasks, sections 2.3 and 3 (adapted); Ord (2025), Is there a half-life for the success rates of AI agents?",
        "url": "https://arxiv.org/abs/2503.14499",
        "relation": "adapted from"
      },
      "stem": "<p>Kwa et al. model an agent's success probability on a task that takes humans time $t$ as $p(t)=\\sigma\\big(\\beta\\,(\\log_2h_{50}-\\log_2t)\\big)$, where $\\sigma$ is the logistic function, $h_{50}$ the 50% time horizon and $\\beta$ a slope per doubling of task length. Consider an agent with $h_{50}=60$ minutes and $\\beta=0.6$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the success probability on a 15-minute task and on an 8-hour task. Derive the horizon $h_q$ at a general success level $q$ and evaluate $h_{80}$. The paper reports 80% horizons 4 to 6 times shorter than 50% horizons: what range of $\\beta$ does that imply?",
          "hints": [
            "15 minutes is two doublings below 60; 480 minutes is three doublings above.",
            "Solve $\\sigma(\\beta x)=q$ for $x$: $x=\\operatorname{logit}(q)/\\beta$."
          ],
          "solution": "<p>15 minutes: $\\log_2(60/15)=2$, $p=\\sigma(1.2)=0.769$. 8 hours: $\\log_2(60/480)=-3$, $p=\\sigma(-1.8)=0.142$.</p><p>General level: $\\beta(\\log_2h_{50}-\\log_2h_q)=\\operatorname{logit}(q)$, so $h_q=h_{50}\\,2^{-\\operatorname{logit}(q)/\\beta}$. For $q=0.8$, $\\operatorname{logit}=\\ln4=1.386$, and $1.386/0.6=2.31$ doublings: $h_{80}=60/2^{2.31}=60/4.96=12.1$ minutes.</p><p>A ratio $h_{50}/h_{80}=R$ means $\\ln4/\\beta=\\log_2R$, i.e. $\\beta=\\ln4/\\log_2R$. $R=4$ gives $\\beta=0.693$ and $R=6$ gives $\\beta=0.536$. So the reported range corresponds to slopes of about 0.54 to 0.69 per doubling: each doubling of task length lowers the log-odds of success by roughly 0.6.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$p(15)=0.769$ and $p(480)=0.142$"
            },
            {
              "pts": 1,
              "item": "$h_q=h_{50}2^{-\\operatorname{logit}(q)/\\beta}$"
            },
            {
              "pts": 1,
              "item": "$h_{80}\\approx12$ minutes (factor 4.96)"
            },
            {
              "pts": 1,
              "item": "$\\beta$ between 0.54 and 0.69"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "The paper estimates that $h_{50}$ doubles every 207 days, with a 95% bootstrap interval of 166 to 240 days. Starting from $h_{50}=60$ minutes, how long until $h_{50}$ reaches one work-month (167 hours), at the central estimate and at the interval's ends? Name two sources of uncertainty that this interval does not contain.",
          "hints": [
            "Number of doublings: $\\log_2(167\\times60/60)$."
          ],
          "solution": "<p>Doublings needed: $\\log_2167=7.38$. Time: $7.38\\times207=1528$ days $=4.2$ years. With 166 days: $1226$ days $=3.4$ years. With 240 days: $1772$ days $=4.9$ years.</p><p>The interval reflects sampling variation in tasks and runs under a fixed model (exponential growth at a constant rate, logistic curve in log time, this task suite). It does not contain: (1) trend-form uncertainty, i.e. whether the doubling time stays constant; the paper notes the 2024 to 2025 trend looks faster, and a slowdown is equally outside the interval; (2) external validity, i.e. whether horizons measured on self-contained, automatically scored software tasks with low-context human baselines carry over to messy real work; (3) measurement of human time for month-long tasks, which the suite does not contain, so the fit is extrapolated in the difficulty dimension as well as in calendar time.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "7.38 doublings"
            },
            {
              "pts": 1,
              "item": "4.2 years, with 3.4 and 4.9 at the interval ends"
            },
            {
              "pts": 1,
              "item": "Two valid sources of uncertainty outside the interval"
            }
          ]
        },
        {
          "label": "c",
          "points": 5,
          "prompt": "Ord proposes an alternative for the same data: a constant hazard, $p(t)=2^{-t/h_{50}}$. (i) Compute $h_{80}$ and $h_{99}$ under this model and under the logistic model with $\\beta=0.6$, for $h_{50}=60$ minutes. (ii) Compute the success probability on a 4-hour task under both. (iii) Show that the constant-hazard model is what you get if a task is a chain of independent sub-tasks that must all succeed. (iv) Which model gives the more optimistic answer for long tasks, what mechanism would justify that optimism, and why does the choice matter for deployment?",
          "hints": [
            "Constant hazard: $h_q=h_{50}\\log_2(1/q)$.",
            "A 4-hour task as four 1-hour sub-tasks each succeeding with probability 0.5."
          ],
          "solution": "<p>(i) Constant hazard: $2^{-h_q/h_{50}}=q$ gives $h_q=h_{50}\\log_2(1/q)$. $h_{80}=60\\times0.322=19.3$ minutes (3.1 times shorter than $h_{50}$). $h_{99}=60\\times0.0145=0.87$ minutes (69 times shorter). Logistic: $h_{80}=12.1$ minutes (5.0 times shorter); $h_{99}=60\\times2^{-\\ln99/0.6}=60/202=0.30$ minutes (202 times shorter).</p><p>(ii) 4 hours $=240$ minutes. Constant hazard: $2^{-4}=0.0625$. Logistic: $\\sigma(0.6\\times(-2))=\\sigma(-1.2)=0.231$.</p><p>(iii) If a task of length $t$ consists of $t/\\Delta$ independent sub-tasks of length $\\Delta$, each succeeding with probability $2^{-\\Delta/h_{50}}$, then all succeed with probability $\\big(2^{-\\Delta/h_{50}}\\big)^{t/\\Delta}=2^{-t/h_{50}}$: success decays exponentially in length with half-life $h_{50}$. Four one-hour sub-tasks at 0.5 each give $0.5^4=0.0625$, as in (ii).</p><p>(iv) For tasks longer than $h_{50}$ the logistic model is more optimistic (0.231 against 0.0625 at four hours): its tail falls polynomially in $t$, like $(h_{50}/t)^{\\beta/\\ln2}$, not exponentially. That is justified if errors are not fatal: an agent that notices and repairs its mistakes does not fail the task at the first failed step, so long tasks are easier than a chain of independent steps predicts. For short tasks at high reliability the ranking reverses with these parameters: the logistic model demands a horizon 202 times shorter for 99%, the hazard model 69 times. Both agree at 50% by construction, and data concentrated near 50% success cannot separate them. Deployment decisions are made in the tails, either long tasks or high reliability, where the two forms differ by factors of 3 to 4, so the functional form should be tested on tail data before a horizon is quoted at 99%.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Constant-hazard $h_{80}=19.3$ min and $h_{99}=0.87$ min"
            },
            {
              "pts": 1,
              "item": "Logistic $h_{99}\\approx0.30$ min (factor about 200)"
            },
            {
              "pts": 1,
              "item": "Four-hour task: 0.0625 against 0.231"
            },
            {
              "pts": 1,
              "item": "Chain-of-sub-tasks derivation of the exponential form"
            },
            {
              "pts": 1,
              "item": "Interpretation: error recovery justifies the heavier tail; models are indistinguishable near 50% and diverge where decisions are made"
            }
          ]
        }
      ],
      "takeaway": "A time horizon is one point on a success-versus-length curve. The slope converts it into horizons at other reliability levels, and the assumed functional form, not the data near 50%, determines what is claimed about long tasks and high reliability."
    },
    {
      "id": "agt-self-improving-x7",
      "title": "Selection over noisy evaluations in evolutionary agent search",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "Zhang et al. (2025), Darwin Gödel Machine, section 4.2 (staged evaluation on 10, 60 and 200 tasks; 80 iterations)",
        "url": "https://arxiv.org/pdf/2505.22954",
        "relation": "motivated by"
      },
      "stem": "<p>A self-improving loop produces $K=80$ agent variants and scores each on $n$ benchmark tasks (pass or fail per task). It reports the best score. Treat task outcomes as independent Bernoulli draws, and use the fact that the expected maximum of 80 independent standard normal variables is about 2.43.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Suppose all 80 variants have the same true solve rate of 30% and each is scored on its own random sample of $n=60$ tasks. What is the standard error of one score, and what is the expected best score? Repeat for $n=200$. Then test whether a move from 20% to 50%, each measured on 200 tasks, can be explained by this effect.",
          "hints": [
            "Standard error $\\sqrt{p(1-p)/n}$.",
            "Expected maximum $\\approx p+2.43\\,\\text{SE}$.",
            "For the difference of two independent proportions add the variances."
          ],
          "solution": "<p>$n=60$: $\\text{SE}=\\sqrt{0.3\\times0.7/60}=0.0592$. Expected best of 80: $0.30+2.43\\times0.0592=0.444$ (a direct binomial simulation gives 0.448). Fourteen points of apparent improvement with no real change.</p><p>$n=200$: $\\text{SE}=\\sqrt{0.21/200}=0.0324$, expected best $0.30+2.43\\times0.0324=0.379$: still eight points.</p><p>Move from 20% to 50% on 200 tasks: standard error of the difference $=\\sqrt{0.2\\times0.8/200+0.5\\times0.5/200}=0.0453$, so the difference of 0.30 is $6.6$ standard errors. Even after subtracting a selection effect of the order of 0.08, about 0.22 remains, close to 5 standard errors. The headline gain cannot be a selection artefact. What the calculation does show is that differences of 5 to 10 points between individual variants in the archive are within selection noise.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "SE 0.059 and expected best 0.44 for $n=60$"
            },
            {
              "pts": 1,
              "item": "SE 0.032 and expected best 0.38 for $n=200$"
            },
            {
              "pts": 1,
              "item": "Difference test: SE 0.045, $z\\approx6.6$"
            },
            {
              "pts": 1,
              "item": "Conclusion separating the headline gain (robust) from small between-variant differences (not robust)"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "You want to confirm on fresh tasks that a new variant improves on its parent from 30% to 35%, with a two-sided 5% test and 80% power. (i) How many tasks per arm are needed if the two agents are run on different task samples? (ii) If both are run on the same tasks, and the new agent solves 8% of tasks the parent fails while the parent solves 3% the new one fails, how many tasks does a paired (McNemar) comparison need? Use $z_{0.975}=1.960$, $z_{0.80}=0.842$.",
          "hints": [
            "Unpaired: $n=(z_{\\alpha/2}+z_\\beta)^2\\,[p_1(1-p_1)+p_2(1-p_2)]/\\delta^2$.",
            "Paired, discordant rates $b$ and $c$: $n=\\big(z_{\\alpha/2}\\sqrt{b+c}+z_\\beta\\sqrt{b+c-(b-c)^2}\\big)^2/(b-c)^2$."
          ],
          "solution": "<p>(i) $(1.960+0.842)^2=7.85$. $n=7.85\\times(0.21+0.2275)/0.05^2=7.85\\times0.4375/0.0025=1374$ tasks per arm.</p><p>(ii) $b=0.08$, $c=0.03$ (consistent with marginals $0.30+0.08-0.03=0.35$). $n=\\big(1.960\\sqrt{0.11}+0.842\\sqrt{0.11-0.0025}\\big)^2/0.05^2=(0.650+0.276)^2/0.0025=343$ tasks.</p><p>Pairing cuts the requirement by a factor of four because most tasks are solved by both or by neither, and those contribute no variance to the difference. Either way, a five-point improvement is not detectable on a 60-task stage and barely on a 200-task one, which is the scale at which individual self-modifications are being accepted or rejected.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Unpaired formula applied correctly"
            },
            {
              "pts": 1,
              "item": "About 1374 per arm"
            },
            {
              "pts": 1,
              "item": "Paired result about 343"
            },
            {
              "pts": 1,
              "item": "Interpretation: pairing gain, and the mismatch with 60- and 200-task evaluation stages"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Give two design changes to the search loop that reduce selection bias in the reported result without reducing the search's ability to find improvements, and name the check in the paper that already plays this role.",
          "hints": [
            "Separate the data used to select from the data used to report."
          ],
          "solution": "<p>Any two of: (1) keep a task set that the loop never evaluates on and report the final agent's score there; (2) re-evaluate the selected agent on fresh tasks or fresh seeds before reporting, so the reported number is not the maximum; (3) report the number of variants evaluated and a selection-adjusted score (subtracting the expected maximum of the noise); (4) use paired comparisons with the parent on common tasks when deciding to keep a variant, which raises power at the same cost.</p><p>In the paper the transfer experiments play the out-of-sample role: the best discovered agent is evaluated with foundation models other than the one used during search, on the other benchmark, and on other programming languages. Selection noise on the search tasks does not carry over to those evaluations.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Two valid design changes (held-out tasks, re-evaluation, trial-count adjustment, pairing)"
            },
            {
              "pts": 1,
              "item": "Identifies the transfer experiments as the paper's out-of-sample check"
            }
          ]
        }
      ],
      "takeaway": "The best of many noisy scores overstates the truth by about $\\sigma\\sqrt{2\\ln K}$. Large reported gains survive that correction; rankings among nearby variants and step-by-step attributions usually do not."
    }
  ],
  "projects": [
    {
      "id": "agt-self-improving-r1",
      "title": "Replication: the ceiling that verifier false positives put on resampling",
      "level": "replication",
      "hours": "10–14",
      "paper": {
        "label": "Stroebl, Kapoor & Narayanan (2024) — The Limits of Inference Scaling Through Resampling",
        "url": "https://arxiv.org/abs/2411.17501"
      },
      "goal": "Reproduce on a small scale the paper's central observation: when unit tests are used as the verifier for resample-until-pass, accuracy against a stricter ground truth saturates below coverage, and weaker models have higher false-positive rates.",
      "data": "HumanEval (164 problems, public) with its original tests as the verifier, and a stricter public test suite for the same problems as ground truth (for example the extended tests distributed as HumanEval+). Two models of clearly different strength, local or API. Sandbox all execution.",
      "steps": [
        "For each model draw 20 samples per problem; record for each sample whether it passes the original tests and whether it passes the stricter suite.",
        "Per model, estimate single-sample accuracy against ground truth, the acceptance rate, and the false-positive rate (passes original tests, fails the stricter suite).",
        "Simulate resample-until-accepted for k = 1..20 by resampling from the stored samples; plot accuracy against ground truth and coverage.",
        "Compare the observed plateau with p t / (p t + (1 - p) f) computed per problem and averaged.",
        "Assign a cost to a wrong accepted answer and find the k that maximises expected utility for each model."
      ],
      "deliverables": [
        "Curves of coverage and true accuracy against k for both models",
        "A table of p, t, f per model with bootstrap intervals over problems",
        "A half-page comparison with the paper's qualitative claims, stating clearly where your setup differs"
      ],
      "acceptance": [
        "True accuracy of resample-until-pass is strictly below coverage at k = 20 for both models, with intervals",
        "The weaker model's false-positive rate is compared with the stronger model's by a test over problems, and the direction is reported whichever way it comes out",
        "The predicted ceiling is within 3 points of the simulated plateau or the difference is explained by per-problem heterogeneity",
        "The write-up does not claim to match numbers from the paper that were not checked against it"
      ],
      "extensions": [
        "Add an LLM judge as a second verifier and measure whether combining it with the tests lowers the false-positive rate",
        "Repeat on MBPP"
      ]
    }
  ]
}
);
