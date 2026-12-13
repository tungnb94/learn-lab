LAB.extend("agt-harness", {
  "questions": [
    {
      "id": "agt-harness-q1",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>HarnessTax compares 21 model–harness pairs (seven models in Claude Code, Codex CLI and Pi) on the same 30 randomly sampled tasks from each of SWE-bench Lite and Terminal-Bench 2.0. Each pair runs each task three times, at the harness's high effort setting, with a cap of 100 agent turns. Success and cost are averaged over the three attempts and then over the 30 tasks; 95% intervals come from 10,000 bootstrap resamples of the 30 task averages; costs use one fixed price list. The headline findings: the average harness effect on success stays within ±2% on SWE-bench Lite and about ±5% on Terminal-Bench 2.0; Claude Code costs about 2.0× Pi on SWE-bench Lite by geometric mean of cost ratios; and across six Anthropic and OpenAI models and both benchmarks an alternative harness has the highest observed success in nine of twelve comparisons.</p> <p>Act as the referee.</p> <ol> <li>Which sources of variance does a bootstrap over 30 task averages capture, and which does it miss? Estimate the smallest difference in success rate between two harnesses that this design could detect.</li> <li>Is \"within ±2%\" evidence that harnesses do not affect success? State what the data do and do not support.</li> <li>\"An alternative harness is best in nine of twelve comparisons.\" What count would you expect if the three harnesses were exchangeable for every model? How surprising is nine?</li> <li>The cost finding is much larger than the success finding. List the confounds that could still inflate or deflate a cost ratio between harnesses, and say which of them the stated design controls.</li> <li>What would you add to the study before using it to choose a harness for a workload that is not a public coding benchmark?</li> </ol>",
      "whyItMatters": "Harness choice is a recurring cost decision, and this is the first public head-to-head measurement. Reading it as a statistician tells you which conclusion is solid (cost) and which is an absence of evidence (success).",
      "hints": [
        "For part 1, write the success estimate as a mean of task means and ask what is random: the sample of tasks, and the attempts within a task. Compare with problem agt-harness-x6.",
        "For part 3, if harnesses were exchangeable, how often would the provider's own harness be the best of three?",
        "For part 4, separate what the harness controls (initial context, tool schemas, number of calls, caching behaviour) from what the study fixed (price list, effort setting, turn cap)."
      ],
      "keyPoints": [
        "The bootstrap resamples tasks, so it captures task-sampling variance and, through the task averages, attempt noise. It misses everything shared by all tasks of a run: configuration choices (effort setting, turn cap), provider-side drift during the study, and the price list. It also estimates the task-sampling variance from only 30 points, which is unreliable for rates near 1. With success near 70–95% and 30 tasks, the standard error of one success rate is several points, so differences of 2 points are far below the detection limit; a paired analysis on the shared tasks helps but still needs hundreds of tasks to resolve 2 points.",
        "\"Within ±2%\" is a statement about point estimates. It supports \"no large harness effect on success on these tasks\" and does not support \"no effect\". The right report is an interval for the paired difference; equivalence needs a pre-stated margin and enough tasks.",
        "Under exchangeability the provider's own harness is best with probability 1/3, so an alternative is best in 8 of 12 comparisons on average. With independent comparisons $P(X\\ge 9)\\approx 0.39$ for $X\\sim\\text{Bin}(12,2/3)$. Nine of twelve is what no effect looks like; it is evidence against a strong home advantage, not evidence that alternatives are better. The twelve comparisons also share models and tasks, so they are not independent.",
        "Cost confounds: definitions of a turn and of the effort setting differ by harness; the 100-turn cap truncates expensive failures differently; cache behaviour depends on how each harness lays out its prefix; a fixed direct-API price list ignores subscription pricing; averaging over three attempts hides heavy tails. The design does control the price list, the task set and the evaluator. The article itself reports one mechanism, an initial context more than 10× larger in Claude Code than in Pi.",
        "External validity: the authors say the benchmarks may be in the training data and results may differ elsewhere. Before deciding, run both harnesses on a private task set that resembles the workload, report cost per solved task with intervals, and include tasks near the limit of the model, where scaffolding has the most room to matter."
      ],
      "followUps": [
        "Design the cheapest experiment that could establish equivalence of two harnesses on success within a 3-point margin. How many tasks and attempts does it need, and what does it cost at the per-attempt prices the article reports?",
        "The cost ratio is a geometric mean over models. Would a ratio of total spend over a realistic mix of tasks rank the harnesses the same way? Under what task mix could it differ?"
      ],
      "source": {
        "label": "Pan et al. (2026), HarnessTax: How Much Does the Harness Matter for Coding Agents? Experiment setup and the three findings (adapted)",
        "url": "https://arena.ai/blog/coding-agents-harness-tax",
        "relation": "adapted from"
      }
    },
    {
      "id": "agt-harness-q2",
      "type": "debate",
      "difficulty": 2,
      "prompt": "<p>Should an agent harness contain an explicit self-reflection step?</p> <p>Reflexion reports large gains from having the agent write a verbal reflection after a failed trial and read it in the next one: 130 of 134 ALFWorld tasks solved, and 91% pass@1 on HumanEval against 80% for the same base model. Huang et al. report that when a model is asked to correct its own reasoning with no external feedback, it struggles and its accuracy sometimes drops. CRITIC reports consistent gains when the critique step can call tools. The lecture's summary is that explicit reflection has mostly moved inside the reasoning of current models.</p> <ol> <li>State each position precisely, including the source of information the critique step has access to in each paper.</li> <li>Reconcile them with one model: a critique step that flips a wrong answer to right with probability $\\beta$ and a right answer to wrong with probability $\\alpha$. When does a round of critique raise accuracy, and what does external feedback change in this model?</li> <li>Use Reflexion's own ablations to say which component carries the gain.</li> <li>Give your design rule for a 2026 harness built on a reasoning model, and one experiment that could overturn it.</li> </ol>",
      "whyItMatters": "Evaluator-optimizer loops are the most commonly added and least often measured part of a scaffold. The debate fixes what such a loop needs in order to add information instead of tokens.",
      "hints": [
        "Ask of every critique step: what does the critic know that the generator did not?",
        "After one round, accuracy is $p(1-\\alpha)+(1-p)\\beta$. Compare with $p$.",
        "Reflexion's Rust ablation: baseline 60%, without internal tests 52%, with tests but without the verbal reflection 60%, full method 68%."
      ],
      "keyPoints": [
        "Reflexion's reflections are conditioned on a signal from outside the generator: a hand-written heuristic in ALFWorld, a binary exact-match grade against the gold answer between trials in HotpotQA (information a deployed agent would not have), execution of self-written unit tests in programming. Huang et al. study the intrinsic case, with no such signal. CRITIC supplies the signal through tools. The papers disagree less than their titles suggest.",
        "One round changes accuracy from $p$ to $p(1-\\alpha)+(1-p)\\beta$, a gain iff $\\beta/\\alpha\\gt p/(1-p)$. At $p=0.8$ the critic must fix wrong answers four times as readily as it breaks right ones. Without new information there is no reason for $\\beta/\\alpha$ to be that high; external feedback is what makes the flip rates depend on the truth.",
        "Reflexion's ablation on the 50 hardest HumanEval Rust problems shows both parts are needed: reflection without tests falls below baseline (52% vs 60%), tests without verbal reflection do not beat it (60%), both together reach 68%. Its HotpotQA ablation finds reflection adds 8 points over feeding back the last trajectory alone.",
        "The verifier's error rates set the ceiling: Reflexion drops below the GPT-4 baseline on MBPP Python (77.1 vs 80.1) where 16.3% of test-passing solutions were wrong, against 1.4% on HumanEval.",
        "A defensible rule: add a critique step only where it has a grounded signal (tests, an interpreter, a retrieval check, a second data source), measure its false-accept and false-reject rates, and compare against simply spending the same tokens on a longer reasoning budget or a second sample. The rule is overturned if an ungrounded critic beats that equal-cost baseline on held-out tasks."
      ],
      "followUps": [
        "Reflexion evaluates over repeated trials of the same task with feedback between trials. Which production settings allow that, and which give the agent one attempt only?",
        "For a backtest-writing agent, list three executable checks that would serve as the external signal, and estimate the false-accept rate of each."
      ],
      "source": {
        "label": "CS329Z lecture 6 (Reflexion, limitations of self-reflection, CRITIC); Shinn et al. (2023) §4 and Tables 1–3",
        "url": "https://arxiv.org/abs/2303.11366",
        "relation": "adapted from"
      },
      "sides": [
        {
          "position": "Verbal self-reflection, stored as episodic memory across trials, improves agents on decision-making, reasoning and programming tasks without weight updates.",
          "refs": [
            {
              "label": "Shinn, Cassano, Berman, Gopinath, Narasimhan & Yao (2023) — Reflexion: Language Agents with Verbal Reinforcement Learning",
              "url": "https://arxiv.org/abs/2303.11366"
            }
          ]
        },
        {
          "position": "Without external feedback, large language models struggle to correct their own reasoning, and performance can get worse after self-correction.",
          "refs": [
            {
              "label": "Huang, Chen, Mishra, Zheng, Yu, Song & Zhou (2024) — Large Language Models Cannot Self-Correct Reasoning Yet",
              "url": "https://arxiv.org/abs/2310.01798"
            }
          ]
        },
        {
          "position": "Self-correction works when the critique is grounded in tools: search to verify facts, an interpreter to debug code. External feedback is the ingredient that matters.",
          "refs": [
            {
              "label": "Gou, Shao, Gong, Shen, Yang, Duan & Chen (2024) — CRITIC: Large Language Models Can Self-Correct with Tool-Interactive Critiquing",
              "url": "https://arxiv.org/abs/2305.11738"
            }
          ]
        }
      ]
    },
    {
      "id": "agt-harness-q3",
      "type": "debate",
      "difficulty": 2,
      "prompt": "<p>Should you build an agentic system on a framework, or on the raw model API?</p> <p>Husain intercepts the HTTP calls that popular libraries make and argues that many of them hide prompts and extra calls the user would not have chosen; his minimal DSPy example ran for more than 30 minutes and made hundreds of calls. Anthropic's guide advises starting with the API directly and, if a framework is used, understanding the code under it. Khattab et al. argue the opposite about prompts: hand-written prompt templates are found by trial and error and are brittle, so pipelines should be declared and compiled against a metric. Chase argues that the value of a framework is a reliable orchestration layer that gives explicit control over what reaches the model, plus persistence, streaming and human-in-the-loop, and that high-level agent abstractions are the risky part.</p> <ol> <li>Separate three things a framework can provide: an abstraction over prompts, an orchestration runtime, and an optimizer. Place each author's argument on those three.</li> <li>For each of the three, name the test that tells you whether it is paying for itself in your project.</li> <li>The lecture lists three costs of frameworks. Which of them does \"always log the exact request\" remove, and which remain?</li> <li>Take a position for a single-developer research assistant on public data, and for a team service with audit requirements.</li> </ol>",
      "whyItMatters": "The choice fixes how debuggable the system is for its whole life. The useful version of the debate is not framework yes or no, but which layer you are delegating and how you would know it went wrong.",
      "hints": [
        "Husain's objection is about visibility and unrequested calls, not about abstraction as such: he praises a library whose abstraction maps one-to-one onto the API request.",
        "DSPy's hundreds of calls are the optimizer doing its work. Is that a hidden cost or the product?",
        "Chase distinguishes orchestration frameworks from agent abstractions. Which one hides the context?"
      ],
      "keyPoints": [
        "Three separable layers. Prompt abstraction (signatures, templates): Khattab et al. for, Husain sceptical unless the final prompt is inspectable. Orchestration runtime (state, checkpoints, retries, streaming): Chase's main claim, and not what Husain or Anthropic object to. Optimizer (bootstrapped demonstrations, instruction search): the DSPy paper's contribution, reporting for GPT-3.5 a rise from 33% to 82% and from 32% to 46% in its two case studies.",
        "Tests. Prompt abstraction: can you print the exact request for any call, and does the framework's prompt beat your own on your evaluation set? Runtime: have you needed resume-after-failure, human approval or replay, and would you otherwise write them yourself? Optimizer: does the compiled program beat the uncompiled one on held-out data by more than run-to-run noise, at an acceptable compile cost?",
        "Logging every request removes the first cost the lecture names (not knowing what happens under the hood) and helps with the second (locating failures through traces). It does not remove the third: dependency on an external library's maintenance and release cycle.",
        "The positions are compatible: Anthropic and Husain say see the prompt and justify each call; Chase says keep control of context and use the runtime; DSPy says do not hand-tune strings when you have data and a metric. All presuppose an evaluation set, which is the lecture's own conclusion.",
        "A defensible stance: for one developer, a hand-written loop plus a tracing proxy, adding an optimizer once 50+ labelled examples exist; for an audited team service, a durable runtime with an event history is worth its constraints, while agent-level abstractions that assemble prompts invisibly are not."
      ],
      "followUps": [
        "Run the proxy experiment on the lecture 5 notebook: how many requests does each of the DSPy, LangGraph and Temporal demos make, and which of them surprised you?",
        "When a framework's optimizer changes your prompts every compile, what do you version and review: the program, the compiled prompts, or both?"
      ],
      "source": {
        "label": "CS329Z lecture 5, 'Challenges / Limitations' slide (which cites Husain's post) and 'Best practices'",
        "url": "https://hamel.dev/blog/posts/prompt/",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Frameworks hide the prompts and the number of calls. Intercept the requests, and if you cannot justify what you see, keep the prompt and drop the framework. Start from the API and add complexity only when it measurably helps.",
          "refs": [
            {
              "label": "Husain (2024) — F*** You, Show Me The Prompt (hamel.dev)",
              "url": "https://hamel.dev/blog/posts/prompt/"
            },
            {
              "label": "Schluntz & Zhang (2024) — Building Effective AI Agents (Anthropic)",
              "url": "https://www.anthropic.com/engineering/building-effective-agents"
            }
          ]
        },
        {
          "position": "Hand-written prompt strings are brittle. Declare what each call should do, compose modules, and let an optimizer produce the prompts and demonstrations against a metric.",
          "refs": [
            {
              "label": "Khattab et al. (2024) — DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines",
              "url": "https://arxiv.org/abs/2310.03714"
            }
          ]
        },
        {
          "position": "The hard part is giving the model the right context at each step. A good framework is a low-level orchestration layer that keeps that control explicit and adds persistence, human-in-the-loop and observability; high-level agent abstractions are what to distrust.",
          "refs": [
            {
              "label": "Chase (2025) — How to think about agent frameworks (LangChain blog)",
              "url": "https://www.langchain.com/blog/how-to-think-about-agent-frameworks"
            }
          ]
        }
      ]
    },
    {
      "id": "agt-harness-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>The ReAct paper prompts PaLM-540B on HotpotQA (exact match) and FEVER (accuracy) with six methods: standard prompting, chain-of-thought (CoT), CoT with self-consistency over 21 samples (CoT-SC), act-only, ReAct, and two hybrids that fall back from ReAct to CoT-SC or from CoT-SC to ReAct. ReAct can search Wikipedia, look up a string in a page, and finish. Before opening the paper, commit to predictions.</p> <ol> <li>Rank standard, CoT, act-only and ReAct on HotpotQA and on FEVER. On which dataset do you expect acting to help more, and why?</li> <li>The authors hand-label 50 correct and 50 incorrect HotpotQA trajectories of ReAct, and the same for CoT. Predict the dominant failure category of each method.</li> <li>The hybrids need a rule for when to switch. Propose one rule in each direction that uses only quantities the system observes at run time.</li> <li>The paper also fine-tunes smaller models on 3,000 trajectories with correct answers. Predict whether ReAct's rank among the methods goes up or down after fine-tuning, and explain.</li> </ol> <p>Then check each prediction against Table 1, Table 2, the two fallback heuristics and Figure 3 in Section 3 of the paper and explain every miss.</p>",
      "whyItMatters": "ReAct is the default loop of almost every harness, and the paper's own numbers are less one-sided than its reputation. Knowing where it loses tells you when to add voting, a fallback or fine-tuning.",
      "hints": [
        "HotpotQA questions are often answerable from the model's memory; FEVER claims can differ from the truth by one detail.",
        "Forcing a thought–action–observation structure constrains the reasoning. What does a model do when a search returns nothing useful?",
        "Self-consistency gives a free confidence signal: the share of samples that agree."
      ],
      "keyPoints": [
        "Table 1: HotpotQA EM is standard 28.7, CoT 29.4, CoT-SC 33.4, act-only 25.7, ReAct 27.4; FEVER accuracy is 57.1, 56.3, 60.4, 58.9, 60.9. ReAct beats act-only on both, beats CoT on FEVER and loses to CoT on HotpotQA. The hybrids are best: ReAct → CoT-SC 35.1 on HotpotQA, CoT-SC → ReAct 64.6 on FEVER.",
        "Table 2: ReAct fails mostly through reasoning errors (47%, including getting stuck repeating steps) and uninformative search results (23%), with no hallucination failures in the sample; CoT fails mostly through hallucinated facts or reasoning (56%). Among successes, 6% of ReAct's and 14% of CoT's are false positives.",
        "The paper's switching rules: fall back from ReAct to CoT-SC when no answer is returned within 7 steps (HotpotQA) or 5 steps (FEVER); fall back from CoT-SC to ReAct when the majority answer appears in fewer than half of the samples. Both use run-time signals only: a step budget and vote agreement.",
        "Fine-tuning reverses the prompting order: with 3,000 examples ReAct is the best of the four methods, a fine-tuned PaLM-8B ReAct beats all PaLM-62B prompting methods, and fine-tuning standard or CoT is much worse than fine-tuning ReAct or act-only. The paper's explanation is that the former teach the model to memorise facts while the latter teach it how to find them. This is the early version of today's practice of post-training models to act as agents.",
        "The general reading: grounding trades hallucination for search and control errors, and the trade is favourable when the task depends on facts the model does not hold reliably."
      ],
      "followUps": [
        "The hybrids reach the accuracy of 21-sample CoT-SC with 3 to 5 samples. Express the hybrid as a routing workflow and estimate its expected token cost relative to CoT-SC.",
        "Which of ReAct's two main failure categories would a reasoning model with native tool calling reduce, and which depends on the retrieval tool?"
      ],
      "source": {
        "label": "Yao et al. (2023), ReAct, §3 (Tables 1 and 2, the ReAct/CoT-SC heuristics, Figure 3) (adapted)",
        "url": "https://arxiv.org/abs/2210.03629",
        "relation": "adapted from"
      }
    },
    {
      "id": "agt-harness-q5",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>Claim: <em>\"Code is the right form for agent actions, so a harness should always let the model write and run Python instead of emitting JSON tool calls.\"</em></p> <p>The CodeAct paper supports the direction of the claim: on its 82-task M3ToolEval benchmark, code actions give the higher success rate for 12 of 17 models, and the best model reaches 74.4% with code against 53.7% with text and 52.4% with JSON actions, in fewer turns.</p> <ol> <li>Use the paper's own second experiment (atomic tool calls on API-Bank) to bound the claim: where does the advantage come from, and when is it absent?</li> <li>Construct three concrete situations in which JSON tool calls are the better design. At least one must be about something other than task success.</li> <li>For each situation state what you would measure to confirm it.</li> <li>Give the corrected claim.</li> </ol>",
      "whyItMatters": "The action format decides what one step can express, what the harness can check before executing it, and what hidden state accumulates. The answer differs for a research sandbox and for anything that touches orders, mail or production data.",
      "hints": [
        "What can one code action do that one JSON call cannot? Which tasks need that?",
        "Think about what a permission system can inspect before execution: a tool name with typed arguments, or an arbitrary program.",
        "A persistent interpreter is state. What happens to reproducibility and to replay after a crash?"
      ],
      "keyPoints": [
        "The paper attributes the gain to control flow and data flow: loops, branches, variables and composition of several tools in one action. In its atomic API-Bank experiment, where one action is one tool call and those strengths are removed, code is only comparable or somewhat better for most models, and the 12-of-17 result means code was not better for 5 models.",
        "Counterexample 1, permissions and audit: a JSON call names one tool with typed arguments, so the harness can apply an allow-list, argument validation and a human approval gate per call. An arbitrary program must be sandboxed as a whole. For irreversible actions (sending an order or an email) the checkable format wins even at lower task success. Measure: share of unsafe actions blocked before execution.",
        "Counterexample 2, independent calls: several independent look-ups are served by parallel tool calls with no interpreter state; code adds nothing and adds a failure surface. Measure: latency and success on single-step and fan-out tasks.",
        "Counterexample 3, durability and reproducibility: a persistent interpreter holds hidden state, so replay after a crash requires re-running every cell, and a result may depend on an earlier, since-edited variable. Typed calls are recorded activities. Measure: fraction of final answers that reproduce from a clean kernel. A fourth case: models or deployments without a safe execution sandbox.",
        "Corrected claim: code actions help when a step needs composition, iteration or intermediate data, the code runs in a sandbox, and its effects are reversible; typed calls are preferable for atomic, parallel or irreversible actions. Many harnesses do both: typed calls for side effects and a code tool for computation."
      ],
      "followUps": [
        "Pi exposes four tools, one of them bash. Is bash a code action in CodeAct's sense? What does that say about the JSON-versus-code distinction in current harnesses?",
        "LangChain's context-engineering article notes that a sandbox can keep large objects out of the model's context. Quantify the token saving for a task that loads a 50,000-row dataframe."
      ],
      "source": {
        "label": "Wang et al. (2024), Executable Code Actions Elicit Better LLM Agents, §2.2–2.3 (API-Bank and M3ToolEval results) (adapted)",
        "url": "https://arxiv.org/abs/2402.01030",
        "relation": "adapted from"
      }
    },
    {
      "id": "agt-harness-q6",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Design the execution layer for an agent that runs unattended for six to ten hours: it reads a queue of research questions on public data, downloads data, writes and runs analysis code, and files a report per question. The process may be killed at any moment (machine restart, out-of-memory, deploy), model and data APIs fail transiently, and some steps have side effects (a row in a results table, a message to a channel).</p> <ol> <li>Draw the boundary between deterministic workflow code and activities. On which side are the model call, the clock, a random seed, a file read, the decision \"which tool next\"?</li> <li>Specify the event schema you persist. What must be in it so that (i) the model input for any turn can be rebuilt, (ii) a crashed run resumes without repeating a paid model call, (iii) a reviewer can audit what the agent saw when it made a decision?</li> <li>Give the retry, timeout and budget policy per activity type, and say which errors must not be retried.</li> <li>Make the side effects safe under at-least-once execution.</li> <li>The context window fills up in hour three. Describe compaction in this design: what is the relation between the event log and the model input after compaction, and what happens to replay?</li> <li>State what you would measure in a fault-injection test and the pass criteria.</li> </ol>",
      "whyItMatters": "Agents now run for hours, and the failure that loses a night's work is rarely the model. This design is the difference between a demo loop and something you can leave running.",
      "hints": [
        "Replay re-executes the workflow code against recorded results. Anything whose value can differ between two executions must come from a recorded event.",
        "Keep two things separate: the immutable log of what happened, and the view of it that is sent to the model on a given turn.",
        "For side effects, ask what the receiver sees if the same request arrives twice."
      ],
      "keyPoints": [
        "Boundary: model calls, tool executions, file and network I/O, the clock and randomness are activities or recorded side effects; the loop that inspects the last recorded model output and schedules the next activity is deterministic workflow code. \"Which tool next\" is decided by the model, so it enters the workflow as the recorded result of a model activity.",
        "Event schema: append-only events with a monotone sequence number, type (model request, model response, tool call, tool result, compaction, error), full payload or a content hash pointing to a blob, token usage, timestamps, and the policy version that built the model input. (i) and (iii) need the exact request or enough to regenerate it byte for byte; (ii) needs the response stored before the workflow advances.",
        "Policy: transient errors (rate limit, timeout, 5xx) retried with exponential backoff and a cap; schema or validation errors, authentication failures and refusals not retried but returned to the agent or escalated; per-activity start-to-close timeouts and heartbeats for long tools; run-level budgets on turns, tokens, cost and wall time, with a stuck detector for repeated identical action–result pairs.",
        "Side effects: an idempotency key derived from workflow id and step index sent with every write; the receiver deduplicates. Where the receiver cannot, use a local outbox table written in the same transaction as the state change and a separate sender that marks rows sent.",
        "Compaction is itself a recorded activity: its output (summary plus list of retained events) is an event, and the model input is always a pure function of the log up to a sequence number. The log is never rewritten, so replay and audit are unaffected and a different compaction policy can be tested on old runs.",
        "Test: kill the worker at random points including between a side effect and its acknowledgement; pass if final states match the reference, no completed model call is billed twice, no duplicate side effects appear, and a deliberate non-determinism in workflow code is detected."
      ],
      "followUps": [
        "Sub-agents: is each one a child workflow with its own history, or an activity of the parent? What does each choice cost when the parent crashes?",
        "How would you support forking a run at step k with one changed observation and replaying forward, as reversible-trace systems do?"
      ],
      "source": {
        "label": "Original design question; background: CS329Z lecture 5 (Temporal execution model) and lecture 6 (persistent event log)",
        "url": "https://docs.temporal.io/workflows",
        "relation": "original"
      }
    },
    {
      "id": "agt-harness-q7",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>Lecture 6 gives five context-management patterns: a persistent event log, memory offloading, compaction, observation masking and context isolation. A quant research stack solves a structurally similar problem with market data: an immutable tick store, derived bars and features, rolling look-back windows, a research notebook of decisions, and separate processes per strategy.</p> <ol> <li>Map each of the five patterns to its closest analogue in a data and research pipeline, and say where each analogy breaks.</li> <li>In filtering terms, a compaction summary is meant to be a sufficient statistic of the history for the remaining task. State what \"sufficient\" would mean here, why it cannot be guaranteed, and which kind of information a summary written at turn 40 is most likely to drop.</li> <li>Point-in-time correctness: which context pattern guarantees that you can reconstruct exactly what the agent knew when it took an action? Which patterns destroy that guarantee if used alone?</li> <li>A look-back window that is too short makes a signal forget regimes. What is the corresponding failure of observation masking, and what would you monitor to detect it?</li> </ol>",
      "whyItMatters": "The analogy turns a list of patterns into design constraints you already apply to data: keep raw events immutable, treat every summary as lossy, and make every decision reproducible from what was known at the time.",
      "hints": [
        "Start from the event log: what in your stack is append-only, and what is rebuilt from it on demand?",
        "A statistic is sufficient for a purpose. The summariser does not know the future turns.",
        "Ask what the agent does when it needs something that was masked."
      ],
      "keyPoints": [
        "Mapping: event log ↔ immutable tick or raw-vendor store from which every view is rebuilt; compaction ↔ aggregation into bars or features (lossy, chosen for a purpose); observation masking ↔ a rolling window that drops old raw data but keeps the record that it existed; memory offloading ↔ the research log or config file holding decisions (universe, dates, cost model); context isolation ↔ separate processes or accounts per strategy that exchange only summaries. Breaks: bars are computed by a fixed rule while a summary is written by a model whose omissions are not specified; a tick store is never read whole, while a context is.",
        "Sufficiency would mean that the best next action given the summary equals the best action given the full history, for all continuations of the task. It cannot be guaranteed because the summariser does not know which details later turns will need. Typical losses are constraints and negative results stated once early (a date range, a file that must not be edited, an approach already tried and rejected), which matches the article's caution that summaries can lose specific events or decisions.",
        "Only the immutable event log gives point-in-time reconstruction, and only if the model input is a deterministic function of the log. Compaction or masking applied by overwriting the message list in place destroys it: after the fact you cannot tell what the model saw at turn 17.",
        "Masking failure: the agent re-requests masked content (re-reading the same file, re-running the same command), paying for the observation twice, or acts on a stale belief about it. Monitor the rate of repeated identical tool calls, the share of tool calls that target previously masked observations, and success as a function of the window size.",
        "Design consequence shared by both worlds: raw history immutable, views cheap to rebuild, lossy steps explicit and versioned, decisions written where no window or summary can drop them."
      ],
      "followUps": [
        "Define an experiment that estimates how much task-relevant information a summary loses: for example, probe questions about the history asked before and after compaction.",
        "Which of the four failure modes of long context listed in the LangChain article (poisoning, distraction, confusion, clash) has an analogue in feature pipelines?"
      ],
      "source": {
        "label": "Original connection; background: CS329Z lecture 6 (context management patterns) and LangChain, Context Engineering for Agents",
        "url": "https://www.langchain.com/blog/context-engineering-for-agents",
        "relation": "original"
      }
    },
    {
      "id": "agt-harness-q8",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>DSPy's simplest optimizer, BootstrapFewShot, runs a teacher program on training inputs, records the input/output trace of every module, keeps the traces of runs whose final output passes the metric, and uses them as demonstrations. Model it as follows. Inputs $x$ are drawn from a distribution $q(x)$; the teacher's run on $x$ passes the metric with probability $s(x)$, independently across runs.</p> <ol> <li>Derive the expected number of teacher runs needed to collect $k$ demonstrations, and the distribution of the inputs that end up as demonstrations.</li> <li>Let half of the inputs be easy with $s=0.9$ and half hard with $s=0.1$. Compute the expected runs for $k=5$ and the share of hard inputs among the demonstrations. What does this do to a compiled program's behaviour on hard inputs?</li> <li>Take a two-stage program: stage 1 writes a search query, stage 2 answers from the retrieved passages. The metric checks only the final answer. Suppose the query is good with probability 0.6, and the run passes with probability 0.7 after a good query and 0.1 after a bad one. What fraction of the stage-1 demonstrations are bad queries? Generalise to a formula.</li> <li>The paper's optimizers add a second stage: choose among candidate demonstration sets by score on validation data (for example random search). Which of the two problems above does that address, and which does it leave?</li> </ol>",
      "whyItMatters": "Bootstrapped demonstrations are self-generated labels filtered by an end metric, the same structure as self-training and as survivorship-biased samples. The derivation shows what the filter selects for and what a stricter metric or a validation stage must repair.",
      "hints": [
        "Each run is a Bernoulli trial with success probability $\\bar s=\\int s(x)q(x)\\,dx$. How many trials until the $k$-th success?",
        "The demonstration distribution is the distribution of $x$ conditional on passing: Bayes' rule.",
        "For part 3 apply Bayes' rule to the event \"query good\" given \"run passed\"."
      ],
      "keyPoints": [
        "Runs until the $k$-th pass follow a negative binomial law with mean $k/\\bar s$, $\\bar s=\\mathbb{E}_q[s(x)]$. Demonstration inputs are distributed as $q(x)s(x)/\\bar s$: the filter reweights towards inputs the teacher already solves.",
        "Numbers: $\\bar s=0.5$, so 10 runs on average for $k=5$. Hard inputs make up $0.5\\cdot0.1/0.5=10\\%$ of demonstrations against 50% of the data, so the compiled prompt mostly shows easy cases and the improvement concentrates where the teacher was already good. Remedies: bootstrap iteratively with the compiled program as teacher, stratify the training inputs, or sample several times at higher temperature on hard inputs.",
        "$P(\\text{bad query}\\mid\\text{pass})=\\dfrac{0.4\\cdot0.1}{0.6\\cdot0.7+0.4\\cdot0.1}=\\dfrac{0.04}{0.46}\\approx 8.7\\%$. In general $\\dfrac{(1-g)\\,r_b}{g\\,r_g+(1-g)\\,r_b}$: the end metric certifies intermediate steps only to the extent that a bad intermediate step makes the final answer fail ($r_b\\ll r_g$).",
        "Validation-based selection among demonstration sets addresses part of both problems indirectly: sets containing harmful demonstrations or unrepresentative mixes tend to score lower. It leaves the cause: there is still no label for intermediate steps, selection can overfit a small validation set, and inputs the teacher never solves contribute no demonstrations at all.",
        "The same reasoning applies to any self-generated training signal filtered by outcome, including trajectories kept because the final answer was correct (as in ReAct's fine-tuning on 3,000 successful trajectories)."
      ],
      "followUps": [
        "Add an intermediate metric to the model (for example, the retrieved passage must contain the gold answer). How does the fraction of bad stage-1 demonstrations change, and what does the extra filter cost in runs?",
        "With 200 training examples and 16 demonstrations per module, how many distinct demonstration sets exist for one module? What does that imply for random search with 20 candidates?"
      ],
      "source": {
        "label": "Khattab et al. (2024), DSPy, §4 (compiler stages; BootstrapFewShot) (adapted)",
        "url": "https://arxiv.org/abs/2310.03714",
        "relation": "adapted from"
      }
    }
  ],
  "problems": [
    {
      "id": "agt-harness-x1",
      "title": "Token and cache accounting of an append-only agent loop",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Pan et al. (2026), HarnessTax (the initial-context and cost observations); CS329Z lecture 5 (linear-history harnesses)",
        "url": "https://arena.ai/blog/coding-agents-harness-tax",
        "relation": "motivated by"
      },
      "stem": "<p>A harness keeps a linear history: every turn it sends the whole conversation so far. The fixed prefix is the system prompt and tool schemas ($S$ tokens) plus the task ($U$ tokens). In each turn the model writes $a$ tokens (thought and action) and the tool returns $o$ tokens, and both are appended. So the input of turn $t$ is $S+U+(t-1)(a+o)$ tokens, for $t=1,\\dots,T$.</p> <p>Use $U=500$, $a=300$, $o=1{,}200$, $T=15$, and illustrative prices: input USD 3 per million tokens, output USD 15 per million, cached input read at 0.1× the input price, cache write at 1.25× the input price. Harness A has $S=2{,}000$; harness B has $S=20{,}000$ (a ten times larger initial context, the order of difference HarnessTax reports between Claude Code and Pi).</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Derive the total input tokens of a run as a function of $S,U,a,o,T$. Evaluate it for harness A, give the cost of one run without caching, and the share of input tokens that is re-read history.",
          "hints": [
            "Sum an arithmetic series: $\\sum_{t=1}^{T}(t-1)=T(T-1)/2$."
          ],
          "solution": "<p>$$N_{\\text{in}}=\\sum_{t=1}^{T}\\big[S+U+(t-1)(a+o)\\big]=T(S+U)+(a+o)\\frac{T(T-1)}{2}.$$</p> <p>Harness A: $T(S+U)=15\\cdot 2{,}500=37{,}500$ and $(a+o)T(T-1)/2=1{,}500\\cdot105=157{,}500$, so $N_{\\text{in}}=195{,}000$. Output tokens: $Ta=4{,}500$.</p> <p>Cost: $195{,}000\\cdot 3/10^6+4{,}500\\cdot15/10^6=0.585+0.0675=$ USD 0.6525.</p> <p>History share of input: $157{,}500/195{,}000=80.8\\%$. Four fifths of what is paid for is re-reading earlier turns, and the term is quadratic in $T$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Closed form $T(S+U)+(a+o)T(T-1)/2$ with the series summed correctly"
            },
            {
              "pts": 1,
              "item": "195,000 input tokens, 4,500 output tokens, cost USD 0.6525"
            },
            {
              "pts": 1,
              "item": "History share 80.8% and the remark that the history term is quadratic in $T$"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Now the provider caches prefixes. On each turn the part of the input that is identical to the previous request is read from cache, and the new suffix is written to the cache. Compute the cached-read tokens, the cache-write tokens and the cost of one run of harness A. By what factor does caching cut the cost?",
          "hints": [
            "On turn 1 everything is written. On turn $t\\ge2$ the previous request, $S+U+(t-2)(a+o)$ tokens, is read and the last turn's $a+o$ tokens are written."
          ],
          "solution": "<p>Turn 1 writes $S+U$. Turn $t\\ge 2$ reads $S+U+(t-2)(a+o)$ and writes $a+o$.</p> <p>Read: $\\sum_{t=2}^{T}\\big[S+U+(t-2)(a+o)\\big]=(T-1)(S+U)+(a+o)\\dfrac{(T-1)(T-2)}{2}=14\\cdot2{,}500+1{,}500\\cdot91=171{,}500$.</p> <p>Write: $S+U+(T-1)(a+o)=2{,}500+21{,}000=23{,}500$. Check: $171{,}500+23{,}500=195{,}000$, the total from (a).</p> <p>Cost: read $171{,}500\\cdot0.30/10^6=0.05145$; write $23{,}500\\cdot3.75/10^6=0.088125$; output $0.0675$. Total USD 0.2071.</p> <p>Caching cuts the run cost by $0.6525/0.2071=3.15$×. After caching, output tokens are a third of the bill ($0.0675/0.2071=33\\%$), and cache writes cost more than cache reads although they are a seventh of the tokens.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Read tokens 171,500 and write tokens 23,500, with the per-turn reasoning"
            },
            {
              "pts": 1,
              "item": "Cost USD 0.2071 (0.05145 + 0.088125 + 0.0675)"
            },
            {
              "pts": 1,
              "item": "Reduction factor 3.15× and one correct remark on the new cost composition"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Repeat for harness B. Give the cost ratio B/A without and with caching, and explain why a 10× larger initial context does not produce a 10× larger bill. At what number of turns does the history term equal the fixed-prefix term in each harness? State one thing this toy model leaves out that matters for a real comparison.",
          "hints": [
            "Only the term $T(S+U)$ changes between the harnesses.",
            "Set $T(S+U)=(a+o)T(T-1)/2$ and solve for $T$."
          ],
          "solution": "<p>Harness B, no cache: $N_{\\text{in}}=15\\cdot20{,}500+157{,}500=465{,}000$; cost $1.395+0.0675=$ USD 1.4625. Ratio B/A $=1.4625/0.6525=2.24$.</p> <p>Harness B, cached: read $14\\cdot20{,}500+136{,}500=423{,}500$ (USD 0.12705); write $20{,}500+21{,}000=41{,}500$ (USD 0.155625); output USD 0.0675; total USD 0.3502. Ratio B/A $=0.3502/0.2071=1.69$.</p> <p>Why not 10×: only the fixed-prefix term scales with $S$. The history term $(a+o)T(T-1)/2$ and the output are identical in both harnesses, and with caching the large prefix is paid at full price once and at a tenth of the price afterwards.</p> <p>The two terms are equal when $T-1=2(S+U)/(a+o)$: $T=4.3$ for A and $T=28.3$ for B. Harness A is history-dominated after four turns; harness B is prefix-dominated for any run shorter than 28 turns, so trimming its system prompt and tool schemas is the first lever, while for A it is the observations.</p> <p>Left out (any one): observation sizes vary and are heavy-tailed; harnesses differ in the number of turns and in how much they write per turn; a harness that edits earlier messages loses cache hits; cache entries expire, so the first call of each run may or may not find the system prompt cached; reasoning tokens are billed as output. HarnessTax reports about 2× cost for one model at the same number of turns with more than 10× initial context, which this model is consistent with but does not explain by itself.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Harness B costs: USD 1.4625 uncached and USD 0.3502 cached"
            },
            {
              "pts": 1,
              "item": "Ratios 2.24 (uncached) and 1.69 (cached)"
            },
            {
              "pts": 1,
              "item": "Explanation: only $T(S+U)$ scales; history and output are common; caching discounts the prefix; break-even turns 4.3 and 28.3"
            },
            {
              "pts": 1,
              "item": "One valid omitted factor (variable observations, different turn counts, cache invalidation or expiry, reasoning tokens)"
            }
          ]
        }
      ],
      "takeaway": "An append-only loop costs $T(S+U)+(a+o)T(T-1)/2$ input tokens: a linear prefix term and a quadratic history term. Know which one dominates at your typical run length before optimising either, and remember that caching changes the prices but not the structure."
    },
    {
      "id": "agt-harness-x2",
      "title": "Observation masking, summarisation and the cached prefix",
      "points": 12,
      "difficulty": 3,
      "source": {
        "label": "Lindenbauer et al. (2025), The Complexity Trap: observation masking vs LLM summarisation; CS329Z lecture 6 (preserve continuity and the KV cache)",
        "url": "https://arxiv.org/abs/2508.21433",
        "relation": "motivated by"
      },
      "stem": "<p>Same loop as in problem x1 with fixed prefix $P=S+U=2{,}500$, $a=300$, $o=1{,}200$, and a long task of $T=40$ turns. Three context policies:</p> <ul> <li><strong>Raw.</strong> Append everything: input of turn $t$ is $P+(t-1)(a+o)$.</li> <li><strong>Rolling mask, window $m=5$.</strong> The model's own outputs are all kept. Only the $m$ most recent observations are kept in full; each older observation is replaced by a 20-token placeholder. The mask is updated every turn.</li> <li><strong>Summarise every 10 turns.</strong> After turns 10, 20 and 30 an extra model call reads the current context and writes a 600-token summary, which replaces the whole history after $P$.</li> </ul>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Without caching, compute the total input tokens over the 40 turns for each policy (include the summariser's own input for the third). Rank them.",
          "hints": [
            "Rolling mask, turn $t$: $P+(t-1)a+\\min(t-1,m)\\,o+20\\max(t-1-m,0)$.",
            "Summarisation: treat the run as four blocks of 10 turns. Blocks 2–4 start from $P+600$."
          ],
          "solution": "<p><strong>Raw.</strong> $40\\cdot2{,}500+1{,}500\\cdot\\dfrac{40\\cdot39}{2}=100{,}000+1{,}170{,}000=1{,}270{,}000$.</p> <p><strong>Rolling mask.</strong> Sum the four terms over $t=1,\\dots,40$: prefix $100{,}000$; actions $300\\cdot\\sum_{t}(t-1)=300\\cdot780=234{,}000$; full observations $1{,}200\\cdot(0+1+2+3+4+5\\cdot35)=1{,}200\\cdot185=222{,}000$; placeholders $20\\cdot\\sum_{t=7}^{40}(t-6)=20\\cdot595=11{,}900$. Total $567{,}900$, which is $44.7\\%$ of raw.</p> <p><strong>Summarise.</strong> Block 1: $10\\cdot2{,}500+1{,}500\\cdot45=92{,}500$. Each of blocks 2–4: $10\\cdot3{,}100+67{,}500=98{,}500$. Agent calls: $92{,}500+3\\cdot98{,}500=388{,}000$. Summariser inputs: the context at the end of a block, $2{,}500+15{,}000=17{,}500$ after block 1 and $18{,}100$ after blocks 2 and 3, total $53{,}700$. Grand total $441{,}700$, which is $34.8\\%$ of raw (plus $1{,}800$ extra output tokens for the summaries).</p> <p>Ranking by input tokens: summarise (441,700) &lt; rolling mask (567,900) &lt; raw (1,270,000). In this toy setting masking roughly halves the input, the same order as the cost reduction Lindenbauer et al. report for masking against the raw agent.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Raw total 1,270,000"
            },
            {
              "pts": 1.5,
              "item": "Rolling-mask total 567,900 with the four component sums"
            },
            {
              "pts": 1.5,
              "item": "Summarisation total 441,700 including 53,700 summariser input; correct ranking"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Now add prefix caching: the longest prefix identical to the previous request is billed at 0.1 per token and every other input token at 1.25 per token (in units of the base input price). For raw and for rolling mask, derive the cost of turn $t$ in these units (for $t\\ge7$), evaluate both at $t=30$, and find the turn from which the rolling mask is cheaper per turn. Then give the cumulative input cost of both policies over the 40 turns.",
          "hints": [
            "Lay the masked context out in time order. At turn $t$ the observation of turn $t-1-m$ becomes a placeholder for the first time. Where is the first token that differs from the previous request?",
            "Everything after the first changed token is billed at 1.25, however old it is."
          ],
          "solution": "<p><strong>Raw.</strong> Turn $t$ reads $P+(t-2)(a+o)$ from cache and writes $a+o$: $$c_{\\text{raw}}(t)=0.1\\,[2{,}500+1{,}500(t-2)]+1.25\\cdot1{,}500=1{,}825+150\\,t.$$ At $t=30$: $6{,}325$.</p> <p><strong>Rolling mask.</strong> At turn $t\\ge7$ the observation of turn $t-6$ is masked for the first time. The context is, in order: $P$; turns $1,\\dots,t-7$ in masked form ($300+20$ tokens each); the action of turn $t-6$ (300); then the new placeholder (20), the four older full turns ($4\\cdot1{,}500$) and the newest turn ($1{,}500$). The request agrees with the previous one up to and including the action of turn $t-6$, so $$\\text{read}=2{,}500+320(t-7)+300,\\qquad \\text{write}=20+6{,}000+1{,}500=7{,}520,$$ $$c_{\\text{mask}}(t)=0.1\\,[2{,}800+320(t-7)]+1.25\\cdot7{,}520=9{,}456+32\\,t.$$ At $t=30$: read $10{,}160$, total context $17{,}680$, cost $10{,}416$.</p> <p>So at turn 30 the masked context is 2.6 times smaller than the raw one ($17{,}680$ against $46{,}000$ tokens) and costs 65% more.</p> <p><strong>Per-turn crossover.</strong> $1{,}825+150t=9{,}456+32t$ gives $t=64.7$: the rolling mask is cheaper per turn only from turn 65.</p> <p><strong>Cumulative over 40 turns</strong> (turn 1 writes $P$ in both; turns 2–6 are identical because nothing is masked yet): raw $197{,}150$, rolling mask $362{,}322$ units, a ratio of 1.84. At USD 3 per million that is USD 0.59 against USD 1.09 of input cost. Continuing the sums, the cumulative costs cross only at turn 123.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Raw per-turn cost $1{,}825+150t$, value 6,325 at $t=30$"
            },
            {
              "pts": 2,
              "item": "Identifies the first changed token (the newly masked observation), read $2{,}800+320(t-7)$, write 7,520, cost $9{,}456+32t$, value 10,416 at $t=30$"
            },
            {
              "pts": 1,
              "item": "Per-turn crossover at $t\\approx64.7$ (from turn 65)"
            },
            {
              "pts": 1,
              "item": "Cumulative 40-turn costs 197,150 and 362,322 units (ratio 1.84)"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Explain the result of (b) in one sentence, propose a masking schedule that keeps most of the token saving without the cache penalty, and name one risk that token accounting does not capture for each of masking and summarisation.",
          "hints": [
            "How often does the prefix have to change?"
          ],
          "solution": "<p><strong>Explanation.</strong> Under prefix caching the price of a request depends on the position of the first changed token, not on the request's length; a mask that moves every turn changes a token six turns back every turn, so the whole window is re-billed at the write price each time.</p> <p><strong>Schedule.</strong> Mask in batches: leave the history append-only for $b$ turns, then mask all observations older than the window at once, and repeat. The prefix changes once per $b$ turns, so $b-1$ of every $b$ turns get full cache hits and one turn pays a rewrite. Summarising every $b$ turns has the same cache profile. Equivalent options: mask only when the context passes a size threshold, or mask an observation at the moment it is first appended if it is large and unlikely to be needed (then nothing old ever changes).</p> <p><strong>Risks outside the accounting.</strong> Masking: the agent may need a masked observation again and re-run the tool, paying for it twice, or act on a stale memory of it. Summarisation: the summary can drop a constraint or a negative result stated once, and it is written by a model, so it can also introduce an error that then persists; it also costs an extra call and latency. The paper's finding that masking matches summarisation in solve rate is about SWE-agent on SWE-bench Verified and does not settle either risk for other workloads.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Cost depends on the first changed token; a per-turn mask invalidates the window every turn"
            },
            {
              "pts": 1,
              "item": "Batched or threshold-triggered masking (or masking at append time) that changes the prefix rarely"
            },
            {
              "pts": 1,
              "item": "One uncaptured risk for masking (re-fetch, stale belief) and one for summarisation (lost constraint, introduced error, extra call)"
            }
          ]
        }
      ],
      "takeaway": "Fewer tokens is not the same as lower cost once prefixes are cached: the bill follows the first token that changed. Focus the context in batches, at boundaries, so that continuity (and the cache) survives between them."
    },
    {
      "id": "agt-harness-x3",
      "title": "Retries, backoff and at-least-once execution",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "Temporal documentation, Retry Policies (default values) and Workflows (replay); CS329Z lecture 5 (Temporal execution model)",
        "url": "https://docs.temporal.io/encyclopedia/retry-policies",
        "relation": "motivated by"
      },
      "stem": "<p>An agent run is a workflow of $n=6$ activities in sequence (model calls and tool calls). Each attempt of an activity fails with probability $q$, independently, from transient causes (rate limits, timeouts). Temporal's documented default retry policy for activities is: initial interval 1 s, backoff coefficient 2, maximum interval 100 s (100 times the initial interval), unlimited attempts. The wait before the $r$-th retry is therefore $w_r=\\min(2^{\\,r-1},100)$ seconds.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Take $q=0.2$. Compute the probability that the run completes (i) as a plain script with no retries, (ii) with at most 3 attempts per activity. Give the expected number of attempts per activity when attempts are unlimited.",
          "hints": [
            "An activity with at most $k$ attempts fails only if all $k$ fail."
          ],
          "solution": "<p>(i) $0.8^6=0.262$. A script that aborts on the first error finishes about one run in four.</p> <p>(ii) Each activity succeeds with probability $1-0.2^3=0.992$, so the run completes with probability $0.992^6=0.953$.</p> <p>Unlimited attempts: the number of attempts is geometric with success probability $1-q$, mean $1/(1-q)=1.25$, so $7.5$ attempts in expectation for the six activities, and the run completes with probability 1 as long as failures are transient.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$0.8^6=0.262$"
            },
            {
              "pts": 1,
              "item": "$(1-0.2^3)^6=0.953$"
            },
            {
              "pts": 1,
              "item": "Expected attempts $1/(1-q)=1.25$ per activity"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Derive the expected total backoff wait per activity under the default policy, first ignoring the 100 s cap and then with it. Evaluate for $q=0.2$ and for $q=0.5$, and say what the cap is for. Which kind of failure makes 'unlimited attempts' dangerous, and what is the remedy?",
          "hints": [
            "The $r$-th retry happens if and only if the first $r$ attempts all fail.",
            "The cap first binds at the retry where $2^{r-1}\\gt100$, i.e. $r=8$."
          ],
          "solution": "<p>The $r$-th retry occurs with probability $q^r$ and is preceded by a wait $w_r$, so $$\\mathbb{E}[W]=\\sum_{r\\ge1}q^{r}w_r.$$</p> <p><strong>No cap</strong>, $w_r=2^{r-1}$: $\\mathbb{E}[W]=\\tfrac12\\sum_{r\\ge1}(2q)^r=\\dfrac{q}{1-2q}$ for $q\\lt\\tfrac12$, and infinite for $q\\ge\\tfrac12$.</p> <p><strong>With the cap</strong>, $w_r=2^{r-1}$ for $r\\le7$ (up to 64 s) and 100 for $r\\ge8$: $$\\mathbb{E}[W]=\\sum_{r=1}^{7}q^r2^{r-1}+100\\,\\frac{q^{8}}{1-q}.$$</p> <p>$q=0.2$: uncapped $0.2/0.6=0.333$ s; capped $0.3331$ s (the cap is irrelevant). Per run of six activities: about 2.0 s.</p> <p>$q=0.5$: uncapped the series diverges, because every term equals $\\tfrac12$. Capped: $7\\cdot\\tfrac12+100\\cdot0.5^{8}/0.5=3.5+0.78=4.28$ s per activity, 25.7 s per run. The cap is what keeps the expected wait finite when the failure rate is high (an outage, a rate limit), at the price of polling a failing service every 100 s.</p> <p><strong>Danger.</strong> A permanent failure (invalid arguments, a schema the model keeps violating, revoked credentials, a refusal) has $q=1$: the activity retries for ever and the workflow never fails. Remedy: declare those error types non-retryable, set a maximum number of attempts or a schedule-to-close timeout, and for model-caused errors return the error to the agent as an observation so that it can change its action.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$\\mathbb{E}[W]=\\sum_r q^r w_r$ with the correct event for the $r$-th retry"
            },
            {
              "pts": 1,
              "item": "Uncapped closed form $q/(1-2q)$, divergence for $q\\ge1/2$"
            },
            {
              "pts": 1,
              "item": "Values 0.333 s ($q=0.2$) and 4.28 s ($q=0.5$, capped)"
            },
            {
              "pts": 1,
              "item": "Permanent failures retry for ever; remedy via non-retryable errors, attempt limits or timeouts, or surfacing the error to the agent"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Each of the six activities writes a side effect (a database row). On any execution, with probability $c=0.01$ the write succeeds but the worker dies before the completion is recorded, and the activity is executed again. Compute the probability that a run produces at least one duplicate row, and the expected number of affected runs in 250 nightly runs. Then explain, using the replay mechanism, why a completed model call is not paid for again after a crash while this row can be written twice.",
          "hints": [
            "Ignore second-order terms: at most one lost acknowledgement per activity.",
            "What does the event history contain for the model call, and what for the half-finished write?"
          ],
          "solution": "<p>$P(\\text{at least one duplicate})=1-(1-c)^6=1-0.99^6=0.0585$. Over 250 runs: $250\\cdot0.0585=14.6$ runs with a duplicate row.</p> <p><strong>Mechanism.</strong> On recovery the workflow code runs again from the start against the event history. For every activity whose completion is in the history, the recorded result is returned and the activity is not executed, so a finished model call costs nothing more. An activity whose side effect happened but whose completion was never recorded looks, from the history, like an activity that did not finish, so it is scheduled again: execution is at-least-once. The fix is on the receiving side: send an idempotency key (workflow id plus step index) with the write and enforce uniqueness, so that the second execution is a no-op. With the key the duplicate probability is zero; the retry still happens.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$1-0.99^6=0.0585$ and 14.6 affected runs in 250"
            },
            {
              "pts": 1,
              "item": "Replay returns recorded results for completed activities, so they are not re-executed"
            },
            {
              "pts": 1,
              "item": "Unrecorded completion means re-execution (at-least-once); idempotency key makes the repeat harmless"
            }
          ]
        }
      ],
      "takeaway": "Retries turn a $p^n$ chain into a near-certain completion for transient faults, the backoff cap keeps waits finite, and the price is at-least-once execution: every side effect needs an idempotency key and every permanent error needs a way out of the retry loop."
    },
    {
      "id": "agt-harness-x4",
      "title": "Voting and routing: what parallel calls can and cannot buy",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Schluntz & Zhang (2024), Building Effective AI Agents (parallelization by voting; routing); Yao et al. (2023), ReAct §3 (CoT-SC with 21 samples)",
        "url": "https://www.anthropic.com/engineering/building-effective-agents",
        "relation": "motivated by"
      },
      "stem": "<p>Two workflow patterns are often added to raise accuracy: <em>voting</em> (run the same question $k$ times and take the majority answer) and <em>routing</em> (send each question to a cheap or an expensive model). Answers are binary (right or wrong) and $k$ is odd.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Samples are independent, each correct with probability $p=0.6$. Compute the accuracy of the majority vote for $k=3$, $k=5$ and $k=21$.",
          "hints": [
            "$P_{\\text{maj}}=\\sum_{j\\gt k/2}\\binom kj p^j(1-p)^{k-j}$."
          ],
          "solution": "<p>$k=3$: $3p^2(1-p)+p^3=3(0.36)(0.4)+0.216=0.648$.</p> <p>$k=5$: $10p^3(1-p)^2+5p^4(1-p)+p^5=0.3456+0.2592+0.07776=0.6826$.</p> <p>$k=21$: $\\sum_{j=11}^{21}\\binom{21}{j}0.6^j0.4^{21-j}=0.8256$.</p> <p>Under independence the vote converges to 1 as $k$ grows, at a cost that is linear in $k$: 21 samples buy 22.6 points here.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$k=3$: 0.648"
            },
            {
              "pts": 1,
              "item": "$k=5$: 0.6826"
            },
            {
              "pts": 1,
              "item": "$k=21$: 0.8256"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Now errors are correlated through the question. 60% of questions are 'known': each sample is correct with probability 0.9. 40% are 'unknown': each sample is correct with probability 0.15. Samples are independent given the question. Verify that single-sample accuracy is still 0.6, compute the majority-vote accuracy for $k=5$, and give its limit as $k\\to\\infty$. State the general rule.",
          "hints": [
            "Condition on the question type and use the formula from (a) inside each type."
          ],
          "solution": "<p>Single sample: $0.6\\cdot0.9+0.4\\cdot0.15=0.54+0.06=0.60$.</p> <p>$k=5$, known questions: $10(0.9)^3(0.1)^2+5(0.9)^4(0.1)+0.9^5=0.0729+0.32805+0.59049=0.9914$.</p> <p>$k=5$, unknown questions: $10(0.15)^3(0.85)^2+5(0.15)^4(0.85)+0.15^5=0.02438+0.00215+0.00008=0.0266$.</p> <p>Vote accuracy: $0.6\\cdot0.9914+0.4\\cdot0.0266=0.6055$. Five times the cost buys half a point, against 8.3 points under independence with the same marginal accuracy.</p> <p>Limit: the vote becomes certain on known questions and certainly wrong on unknown ones, so accuracy tends to $0.60$ (at $k=21$ it is already $0.6000$).</p> <p><strong>Rule.</strong> With per-question accuracy $p(x)$, majority voting converges to $P\\big(p(x)\\gt\\tfrac12\\big)$, the share of questions the model gets right more often than not. Voting removes sampling noise and cannot remove systematic error; it helps when $p(x)$ is spread around values moderately above one half, and it makes things worse on questions with $p(x)\\lt\\tfrac12$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Marginal accuracy 0.60 verified"
            },
            {
              "pts": 1.5,
              "item": "Conditional vote accuracies 0.9914 and 0.0266, mixture 0.6055"
            },
            {
              "pts": 1.5,
              "item": "Limit 0.60 and the rule: convergence to $P(p(x)\\gt1/2)$"
            }
          ]
        },
        {
          "label": "c",
          "points": 5,
          "prompt": "Routing. 70% of questions are easy and 30% hard. The cheap model (cost 1 per question) is right on 70% of easy and 20% of hard questions; the expensive model (cost 10) on 95% of easy and 60% of hard ones. A router labels each question easy or hard with accuracy 0.9 for both classes and sends 'hard' to the expensive model. Compute accuracy and average cost for: all-cheap, all-expensive, the 0.9 router, and a perfect router. Compare each router with random assignment at the same average cost. Which quantity should a router predict, and is it the one this router predicts?",
          "hints": [
            "Random assignment that sends a fraction $x$ to the expensive model has accuracy $0.55+0.295x$ and cost $1+9x$.",
            "Compute the accuracy gain from the expensive model separately for easy and for hard questions."
          ],
          "solution": "<p>All-cheap: $0.7\\cdot0.7+0.3\\cdot0.2=0.55$ at cost 1. All-expensive: $0.7\\cdot0.95+0.3\\cdot0.6=0.845$ at cost 10.</p> <p><strong>Router with accuracy 0.9.</strong> Easy questions: $0.9\\cdot0.70+0.1\\cdot0.95=0.725$. Hard questions: $0.9\\cdot0.60+0.1\\cdot0.20=0.56$. Accuracy $0.7\\cdot0.725+0.3\\cdot0.56=0.6755$. Share sent to the expensive model: $0.7\\cdot0.1+0.3\\cdot0.9=0.34$, so cost $0.34\\cdot10+0.66\\cdot1=4.06$.</p> <p>Random assignment with the same share: $0.55+0.295\\cdot0.34=0.6503$. The router is worth $2.5$ points at equal cost.</p> <p><strong>Perfect router.</strong> Accuracy $0.7\\cdot0.70+0.3\\cdot0.60=0.67$ at cost $0.3\\cdot10+0.7=3.7$. Random assignment at that cost ($x=0.3$): $0.55+0.295\\cdot0.3=0.6385$. Worth $3.15$ points.</p> <p><strong>Reading.</strong> The gain from the expensive model is $0.60-0.20=0.40$ on hard questions and $0.95-0.70=0.25$ on easy ones. A router beats random assignment only through the difference between those gains (here $0.15$) times how well it sorts questions, which is why even a perfect difficulty classifier adds only about 3 points; note also that the imperfect router has the higher accuracy (0.6755 against 0.67), simply because its mistakes send more questions to the better model. The quantity to predict is the <em>gain per unit of extra cost</em> of the expensive model on this question, not its difficulty. Difficulty is a good proxy only when easy questions are solved by both models and hard ones only by the expensive one. Here the cheap model is weak even on easy questions, so the alternative of sending everything to the expensive model (0.845) dominates on accuracy, and the decision is a budget question.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "All-cheap 0.55 at cost 1; all-expensive 0.845 at cost 10"
            },
            {
              "pts": 1.5,
              "item": "Router: accuracy 0.6755, expensive share 0.34, cost 4.06"
            },
            {
              "pts": 1,
              "item": "Perfect router: 0.67 at cost 3.7; random baselines 0.6503 and 0.6385"
            },
            {
              "pts": 1.5,
              "item": "Gains 0.40 (hard) and 0.25 (easy); the router should predict the gain from escalation, and difficulty is only a proxy for it"
            }
          ]
        }
      ],
      "takeaway": "Voting converges to the share of questions the model gets right more often than not, so it fixes noise and leaves bias. Routing pays through the difference in escalation gain across question types, so evaluate a router against random assignment at the same cost, not against the cheap model."
    },
    {
      "id": "agt-harness-x5",
      "title": "A verifier-gated retry loop and its ceiling",
      "points": 12,
      "difficulty": 3,
      "source": {
        "label": "Shinn et al. (2023), Reflexion, §4.3 and Table 2 (test-generation false positives and false negatives on HumanEval and MBPP)",
        "url": "https://arxiv.org/abs/2303.11366",
        "relation": "motivated by"
      },
      "stem": "<p>An evaluator-optimizer loop for code: the generator writes a solution, a verifier (for example unit tests the agent wrote itself) accepts or rejects it, an accepted solution is submitted, and a rejected one triggers another attempt. After $K$ attempts the last one is submitted whatever the verifier says. Model: every attempt is correct with probability $p$, independently; the verifier accepts a correct solution with probability $s$ and a wrong one with probability $f$.</p> <p>Reflexion's Table 2 gives, for Python, four rates for the agent's internal tests on HumanEval and MBPP. Its \"pass\" columns sum to one and so do its \"fail\" columns, so read them as conditional shares: among solutions that pass the internal tests, 0.99 (HumanEval) and 0.84 (MBPP) are correct; among solutions that fail them, 0.40 and 0.59 are correct. The table's single-attempt accuracy is 0.80 on both. (The text of the paper states the complement of the first share as the false-positive rate, 1.4% and 16.3%.) For this problem, treat these as properties of the first attempt.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Derive the probability $A$ that an attempt is accepted, the precision $\\pi=P(\\text{correct}\\mid\\text{accepted})$, and the accuracy $\\text{Acc}_K$ of the submitted solution. Show that $\\text{Acc}_K$ increases with $K$ if and only if $s\\gt f$, and give its limit.",
          "hints": [
            "Condition on the first attempt: accepted and correct, or rejected and then the loop restarts with $K-1$ attempts left.",
            "Solve the linear recursion $\\text{Acc}_K=ps+(1-A)\\,\\text{Acc}_{K-1}$ with $\\text{Acc}_1=p$."
          ],
          "solution": "<p>$A=ps+(1-p)f$ and, by Bayes' rule, $\\pi=\\dfrac{ps}{ps+(1-p)f}$.</p> <p>With one attempt the solution is submitted regardless, so $\\text{Acc}_1=p$. With $K$ attempts, either the first attempt is accepted and correct (probability $ps$), or it is accepted and wrong (contributes nothing), or it is rejected (probability $1-A$) and the remaining loop has $K-1$ attempts: $$\\text{Acc}_K=ps+(1-A)\\,\\text{Acc}_{K-1}.$$</p> <p>The fixed point is $ps/A=\\pi$, and subtracting it gives $\\text{Acc}_K-\\pi=(1-A)(\\text{Acc}_{K-1}-\\pi)$, hence $$\\text{Acc}_K=\\pi-(\\pi-p)(1-A)^{K-1}.$$</p> <p>Since $0\\lt1-A\\lt1$, $\\text{Acc}_K$ moves monotonically from $p$ towards $\\pi$. It increases iff $\\pi\\gt p$, i.e. $ps\\gt p\\,[ps+(1-p)f]$, i.e. $s(1-p)\\gt(1-p)f$, i.e. $s\\gt f$. The limit is $\\pi$: with unlimited retries the loop is exactly as accurate as the verifier is precise, whatever the generator's accuracy.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$A=ps+(1-p)f$ and $\\pi=ps/A$"
            },
            {
              "pts": 1,
              "item": "Recursion $\\text{Acc}_K=ps+(1-A)\\text{Acc}_{K-1}$, $\\text{Acc}_1=p$"
            },
            {
              "pts": 1,
              "item": "Closed form $\\pi-(\\pi-p)(1-A)^{K-1}$"
            },
            {
              "pts": 1,
              "item": "Monotone increase iff $s\\gt f$; limit $\\pi$"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Calibrate the model to the two benchmarks: from $p=0.8$ and the two conditional shares, recover $A$, $s$ and $f$ for HumanEval and for MBPP. Then compute $\\text{Acc}_K$ for $K=2,3$ and the limit. What separates the two verifiers?",
          "hints": [
            "Total probability: $p=\\pi A+\\rho(1-A)$ with $\\rho=P(\\text{correct}\\mid\\text{rejected})$. Then $s=\\pi A/p$ and $f=(1-\\pi)A/(1-p)$."
          ],
          "solution": "<p>From $p=\\pi A+\\rho(1-A)$: $A=\\dfrac{p-\\rho}{\\pi-\\rho}$.</p> <p><strong>HumanEval</strong> ($\\pi=0.99$, $\\rho=0.40$): $A=0.40/0.59=0.678$; $s=0.99\\cdot0.678/0.8=0.839$; $f=0.01\\cdot0.678/0.2=0.034$.</p> <p><strong>MBPP</strong> ($\\pi=0.84$, $\\rho=0.59$): $A=0.21/0.25=0.84$; $s=0.84\\cdot0.84/0.8=0.882$; $f=0.16\\cdot0.84/0.2=0.672$.</p> <p>Accuracy by number of attempts, from $\\text{Acc}_K=\\pi-(\\pi-0.8)(1-A)^{K-1}$:</p> <table><thead><tr><th></th><th>$K=1$</th><th>$K=2$</th><th>$K=3$</th><th>$K\\to\\infty$</th></tr></thead> <tbody><tr><td>HumanEval-like verifier</td><td>0.800</td><td>0.929</td><td>0.970</td><td>0.990</td></tr> <tr><td>MBPP-like verifier</td><td>0.800</td><td>0.834</td><td>0.839</td><td>0.840</td></tr></tbody></table> <p>The two verifiers accept correct solutions at about the same rate ($s=0.84$ and $0.88$). They differ in $f$: the MBPP-like tests accept two thirds of wrong solutions, the HumanEval-like tests one in thirty. The ceiling of the loop is set by the false-accept rate, and a loop behind a weak verifier saturates after one retry.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$A=(p-\\rho)/(\\pi-\\rho)$: 0.678 and 0.84"
            },
            {
              "pts": 1,
              "item": "$s$ and $f$: (0.839, 0.034) and (0.882, 0.672)"
            },
            {
              "pts": 1,
              "item": "Accuracy table: 0.929, 0.970, 0.990 and 0.834, 0.839, 0.840"
            },
            {
              "pts": 1,
              "item": "Interpretation: similar sensitivity, very different false-accept rate; the ceiling is the verifier's precision"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "The paper reports that Reflexion ends below the single-attempt baseline on MBPP Python (0.77 against 0.80). Show that the model above can never produce this when $s\\ge f$. Then prove, for any loop that submits its first attempt when the verifier accepts it, a condition on the rejected branch that is necessary and sufficient for ending below the baseline. With the MBPP-like numbers, what accuracy must the rejected branch end with to give 0.77? Propose a revise-in-place mechanism with two parameters that can produce it, and give the threshold on their ratio.",
          "hints": [
            "Split both the baseline accuracy and the loop accuracy by whether the first attempt was accepted.",
            "On the rejected branch let a correct solution be broken with probability $\\alpha$ and a wrong one be fixed with probability $\\beta$."
          ],
          "solution": "<p><strong>The independent-redraw model cannot.</strong> By (a), $\\text{Acc}_K\\ge p$ whenever $s\\ge f$. A false accept only freezes an attempt that the baseline would also have submitted, and a rejection replaces the attempt by a fresh draw that is correct with probability $p$, which is no worse than what the baseline had.</p> <p><strong>General condition.</strong> Baseline accuracy: $p=A\\pi+(1-A)\\rho$, where $\\rho$ is the share of correct solutions among rejected first attempts. Any loop that submits an accepted first attempt has accuracy $A\\pi+(1-A)\\rho'$, where $\\rho'$ is the probability that the finally submitted solution is correct given that the first attempt was rejected. The accepted branch is identical, so $$\\text{loop}\\lt\\text{baseline}\\iff\\rho'\\lt\\rho.$$ The loop loses only if, on the rejected branch, it ends with fewer correct solutions than it started with: it must turn correct solutions into wrong ones more often than the reverse. False accepts of the first attempt cannot cause a loss by themselves.</p> <p><strong>Numbers.</strong> $0.77=0.84\\cdot0.84+0.16\\,\\rho'$ gives $\\rho'=(0.77-0.7056)/0.16=0.4025$. The rejected branch starts with 59% correct solutions and would have to end with 40%.</p> <p><strong>Mechanism.</strong> Revision in place: a rejected correct solution is broken with probability $\\alpha$ (the agent \"repairs\" code to satisfy a wrong test), a rejected wrong solution is fixed with probability $\\beta$. After one revision $\\rho'=\\rho(1-\\alpha)+(1-\\rho)\\beta$, which is below $\\rho$ iff $\\beta/\\alpha\\lt\\rho/(1-\\rho)=0.59/0.41=1.44$. For example $\\alpha=0.30$, $\\beta=0.35$ gives $\\rho'=0.413+0.1435=0.5565$ and a loop accuracy of $0.7056+0.16\\cdot0.5565=0.795$, already under the baseline. The high share of correct solutions among the rejected ones (false rejections by wrong tests) is what makes this branch dangerous: most edits there are applied to code that was right.</p> <p>This is an interpretation within the stated model. The paper itself attributes the MBPP result to the higher false-positive rate of the internal tests, and it reports the Table 2 rates without saying that they are first-attempt quantities.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Argument that $\\text{Acc}_K\\ge p$ when $s\\ge f$ under independent redraws"
            },
            {
              "pts": 1.5,
              "item": "Decomposition by first-attempt outcome and the condition $\\rho'\\lt\\rho$"
            },
            {
              "pts": 0.5,
              "item": "$\\rho'=0.4025$ needed for 0.77"
            },
            {
              "pts": 1,
              "item": "Revise-in-place model, threshold $\\beta/\\alpha\\lt\\rho/(1-\\rho)=1.44$, with a consistent numerical example"
            }
          ]
        }
      ],
      "takeaway": "A verifier-gated loop converges to the verifier's precision $ps/(ps+(1-p)f)$, so measure the verifier's false-accept rate before adding retries. A loop can only fall below single-shot accuracy by damaging correct solutions that the verifier wrongly rejected."
    },
    {
      "id": "agt-harness-x6",
      "title": "Comparing two harnesses on 30 tasks: what can be detected",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "Pan et al. (2026), HarnessTax, experiment setup (30 tasks, three attempts, task-level bootstrap, geometric mean of cost ratios)",
        "url": "https://arena.ai/blog/coding-agents-harness-tax",
        "relation": "motivated by"
      },
      "stem": "<p>A study evaluates each harness on $n=30$ tasks with $r=3$ attempts per task, reports the mean over tasks of the per-task success rate, and bootstraps over tasks. Suppose task $i$ has success probability $\\theta_i$ under a given harness, attempts are independent, and the task population is: two thirds of tasks always solved ($\\theta=1$), 13.3% never solved ($\\theta=0$) and 20% coin flips ($\\theta=0.5$). In a sample of 30 that is 20, 4 and 6 tasks.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the expected success rate. Then compute the standard error of the reported mean (i) for this fixed set of 30 tasks, where only the attempts are random, and (ii) when the 30 tasks are themselves a random sample from the population. Which of the two does a bootstrap over tasks estimate? Give the 95% half-width for (ii).",
          "hints": [
            "The per-task average of $r$ attempts has variance $\\theta_i(1-\\theta_i)/r$ given $\\theta_i$.",
            "Law of total variance: $\\text{Var}(\\bar y_i)=\\text{Var}(\\theta)+\\mathbb{E}[\\theta(1-\\theta)]/r$."
          ],
          "solution": "<p>Mean: $(20\\cdot1+4\\cdot0+6\\cdot0.5)/30=0.767$.</p> <p>(i) Fixed tasks: only the six coin-flip tasks are random, each task average with variance $0.25/3$. $\\text{Var}=6\\cdot(0.25/3)/30^2=0.000556$, SE $=0.0236$.</p> <p>(ii) Random tasks: between-task variance $\\mathbb{E}[\\theta^2]-\\mathbb{E}[\\theta]^2=(20+1.5)/30-0.767^2=0.7167-0.5878=0.1289$; within-task term $\\mathbb{E}[\\theta(1-\\theta)]/r=(6\\cdot0.25/30)/3=0.0167$. Per-task variance $0.1456$, so SE $=\\sqrt{0.1456/30}=0.0697$ and the 95% half-width is $1.96\\cdot0.0697=0.137$.</p> <p>A bootstrap over tasks estimates (ii): it treats the 30 tasks as a sample and includes attempt noise through the task averages. The interval is about ±14 points, and almost all of it (0.129 of 0.146) is variation between tasks, which more attempts per task cannot reduce.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Mean 0.767"
            },
            {
              "pts": 1,
              "item": "Fixed-task SE 0.0236"
            },
            {
              "pts": 1.5,
              "item": "Between 0.1289, within 0.0167, SE 0.0697, half-width 0.137"
            },
            {
              "pts": 0.5,
              "item": "Bootstrap over tasks estimates (ii); between-task variance dominates"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Two harnesses are run on the same 30 tasks. Under the null that every task has the same $\\theta_i$ in both, compute the 95% half-width of the paired difference in success rate and compare it with the half-width of an unpaired comparison on two independent task samples. How many tasks would a paired design need to detect a true difference of 2 points with 80% power at the two-sided 5% level, if the per-task difference has the null variance and the same effect on every task? How many attempts per task would do the same job with 30 tasks?",
          "hints": [
            "Paired difference on task $i$: variance $2\\theta_i(1-\\theta_i)/r$ given $\\theta_i$; the between-task term cancels.",
            "$n=(z_{0.975}+z_{0.80})^2\\sigma_d^2/\\delta^2$ with $z_{0.975}=1.960$, $z_{0.80}=0.842$."
          ],
          "solution": "<p>Paired: $\\sigma_d^2=2\\,\\mathbb{E}[\\theta(1-\\theta)]/r=2\\cdot0.05/3=0.0333$. SE of the mean difference $=\\sqrt{0.0333/30}=0.0333$; half-width $1.96\\cdot0.0333=0.065$.</p> <p>Unpaired: SE $=\\sqrt2\\cdot0.0697=0.0985$; half-width $0.193$. Pairing on tasks removes the between-task variance and cuts the half-width by a factor of three, but 6.5 points is still more than three times the 2-point effects under discussion.</p> <p>Tasks needed: $n=(1.960+0.842)^2\\cdot0.0333/0.02^2=7.849\\cdot83.3=654$, so about 655 tasks at three attempts each.</p> <p>Attempts needed with 30 tasks: $\\sigma_d^2=0.1/r$ must satisfy $30=7.849\\cdot(0.1/r)/0.0004$, so $r=65.4$, i.e. 66 attempts per task per harness. That route works only under the assumption of no task-by-harness interaction; if harnesses help on some tasks and hurt on others, the interaction is a between-task term again and only more tasks reduce it.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Paired $\\sigma_d^2=0.0333$, half-width 0.065; unpaired half-width 0.193"
            },
            {
              "pts": 1,
              "item": "About 655 tasks for 80% power at a 2-point difference"
            },
            {
              "pts": 1,
              "item": "About 66 attempts per task with 30 tasks, with the no-interaction caveat"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Cost. Three models have per-attempt costs (harness X, harness Y) of (1.33, 0.67), (0.60, 0.24) and (0.09, 0.06) USD; the first pair is the one HarnessTax reports for one model, the other two are made up. Compute the geometric mean of the cost ratios X/Y, the arithmetic mean of the ratios, and the ratio of total costs. Give one reason to prefer the geometric mean for a statement like 'X costs about 2× Y', and one situation where the ratio of totals is the number you need.",
          "hints": [
            "Check what happens to each summary when you report Y/X instead of X/Y."
          ],
          "solution": "<p>Ratios: $1.33/0.67=1.985$, $0.60/0.24=2.5$, $0.09/0.06=1.5$.</p> <p>Geometric mean: $(1.985\\cdot2.5\\cdot1.5)^{1/3}=1.953$. Arithmetic mean of ratios: $1.995$. Ratio of totals: $(1.33+0.60+0.09)/(0.67+0.24+0.06)=2.02/0.97=2.082$.</p> <p><strong>Geometric mean.</strong> It is consistent under inversion: the geometric mean of Y/X is $1/1.953=0.512$, whereas the arithmetic mean of Y/X is $0.523\\ne1/1.995=0.501$, so with arithmetic means the answer depends on which harness is in the numerator. It also weights every model equally, so that the most expensive model does not decide the result.</p> <p><strong>Ratio of totals.</strong> It answers \"what happens to my bill\": if the workload really is one attempt per model, or more generally a known mix of models and tasks, the spend-weighted ratio is the budget-relevant figure, and it is dominated by the expensive model (here 2.08, pulled towards 1.985 and away from the cheap model's 1.5).</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "Geometric mean 1.953, arithmetic mean 1.995, ratio of totals 2.082"
            },
            {
              "pts": 1,
              "item": "Geometric mean is invariant to inverting the ratio (and weights models equally)"
            },
            {
              "pts": 0.5,
              "item": "Ratio of totals is the right figure for the bill of a known workload mix"
            }
          ]
        }
      ],
      "takeaway": "With 30 tasks, a success rate carries an interval of roughly ±14 points and a paired difference one of ±6.5 points, so 'no difference within 2 points' is not a finding; cost ratios of 2× are. Pair on tasks, add tasks before attempts, and say which average of ratios you used."
    },
    {
      "id": "agt-harness-x7",
      "title": "Plan-then-execute against ReAct: tokens, latency and the price of a stale plan",
      "points": 9,
      "difficulty": 2,
      "source": {
        "label": "Xu et al. (2023), ReWOO: Decoupling Reasoning from Observations; Kim et al. (2024), An LLM Compiler for Parallel Function Calling",
        "url": "https://arxiv.org/abs/2305.18323",
        "relation": "motivated by"
      },
      "stem": "<p>A question needs six tool calls with these dependencies and latencies: A (2 s), B (3 s) and C (4 s) need nothing; D (2 s) needs A and B; E (1 s) needs C; F (3 s) needs D and E. Every model call takes 5 s. The prompt with tool descriptions and the question is 1,500 tokens; a thought plus an action is 100 tokens; every observation is 400 tokens.</p> <ul> <li><strong>ReAct:</strong> one model call per tool call, then one more to answer; each call re-reads the growing history.</li> <li><strong>Plan-then-execute:</strong> one planner call writes all six steps with placeholders for earlier results (600 output tokens); the tools run without the model; one solver call reads the prompt, the plan and all six observations.</li> </ul>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "For ReAct compute the number of model calls, the total input tokens and the wall-clock time.",
          "hints": [
            "Call $t$ reads $1{,}500+(t-1)\\cdot500$ tokens."
          ],
          "solution": "<p>Model calls: $6+1=7$.</p> <p>Input tokens: $\\sum_{t=1}^{7}\\big[1{,}500+500(t-1)\\big]=7\\cdot1{,}500+500\\cdot21=21{,}000$.</p> <p>Time: $7\\cdot5+(2+3+4+2+1+3)=35+15=50$ s.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "7 model calls"
            },
            {
              "pts": 1,
              "item": "21,000 input tokens"
            },
            {
              "pts": 1,
              "item": "50 s"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "For plan-then-execute compute the total input tokens, the wall-clock time with sequential tool execution, and the wall-clock time when independent tools run in parallel. Identify the critical path.",
          "hints": [
            "With parallel execution the tool phase lasts as long as the longest dependency path."
          ],
          "solution": "<p>Input tokens: planner $1{,}500$; solver $1{,}500+600+6\\cdot400=4{,}500$; total $6{,}000$, a factor $3.5$ fewer than ReAct.</p> <p>Sequential tools: $2\\cdot5+15=25$ s.</p> <p>Parallel tools: path lengths are A→D→F $=2+2+3=7$, B→D→F $=3+2+3=8$, C→E→F $=4+1+3=8$. The critical path is 8 s (two paths tie), so the run takes $10+8=18$ s, against 50 s for ReAct.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "6,000 input tokens (3.5× fewer)"
            },
            {
              "pts": 1,
              "item": "25 s sequential"
            },
            {
              "pts": 1,
              "item": "Critical path 8 s (B→D→F and C→E→F), total 18 s"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "A plan is written before any observation is seen. Suppose each of the six planned steps is still the right step once the real observations are known with probability $v=0.9$, independently, and that a stale plan is detected at the end and the question is then re-run with ReAct from scratch. Compute the probability that the plan survives and the expected input tokens. At what $v$ does plan-then-execute stop saving tokens? Name the type of task for which $v$ is low, and the design that keeps most of the saving there.",
          "hints": [
            "Expected tokens $=6{,}000+(1-v^6)\\cdot21{,}000$."
          ],
          "solution": "<p>$P(\\text{plan survives})=0.9^6=0.531$.</p> <p>Expected input tokens: $6{,}000+(1-0.531)\\cdot21{,}000=15{,}840$, still below ReAct's $21{,}000$, but the saving has shrunk from 71% to 25%.</p> <p>Break-even: $6{,}000+(1-v^6)\\,21{,}000=21{,}000$ gives $v^6=6{,}000/21{,}000=0.286$, so $v=0.812$. Below a per-step validity of about 81%, planning first costs more than it saves under this fallback.</p> <p>$v$ is low when the next step depends on the <em>content</em> of an observation in a way a placeholder cannot express: debugging, exploration of an unknown codebase or dataset, any task where a result decides which tool comes next. The design that keeps most of the saving is partial re-planning: execute the plan until an observation contradicts it, then re-plan only the remaining steps with the evidence so far (the dynamic re-planning that LLMCompiler adds to ReWOO), or let the model issue several independent tool calls in one turn, which gets the parallel latency without committing to a whole plan.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$0.9^6=0.531$ and expected tokens about 15,840"
            },
            {
              "pts": 1,
              "item": "Break-even $v=0.812$"
            },
            {
              "pts": 1,
              "item": "Low $v$ for observation-dependent tasks; partial re-planning or parallel tool calls as the remedy"
            }
          ]
        }
      ],
      "takeaway": "Planning first turns an agent back into a workflow: tokens fall from quadratic re-reading to two calls and latency falls to the critical path. The saving is conditional on the plan surviving contact with the observations, so re-plan from the point of failure and not from the start."
    }
  ],
  "projects": [
    {
      "id": "agt-harness-r1",
      "title": "Replicate the shape of ReAct's Table 1 on HotpotQA with a current open model",
      "level": "replication",
      "hours": "12–18",
      "paper": {
        "label": "Yao et al. (2023) — ReAct: Synergizing Reasoning and Acting in Language Models (ICLR 2023)",
        "url": "https://arxiv.org/abs/2210.03629"
      },
      "goal": "Re-run the paper's HotpotQA comparison at small scale with a model you can afford: standard prompting, chain-of-thought, self-consistency, act-only, ReAct and the two fallback hybrids, on a fixed random sample of validation questions. The aim is not to match PaLM-540B's numbers but to test which of the paper's orderings survive with a 2026 model: act-only below ReAct, ReAct against CoT, hybrids on top, and the failure-mode split of Table 2.",
      "data": "HotpotQA validation set (distractor or fullwiki setting; public on the Hugging Face hub). The paper's appendix experiment with GPT-3 uses a random subset of 500 validation questions; use 200 to 500 with a fixed seed. Wikipedia through its public API for the search and lookup tools (note that Wikipedia has changed since 2022, which the paper also flags as a source of outdated labels). A small API model or a local open-weight model. Public data only.",
      "steps": [
        "Read §3 and the appendix prompts. Record: the three actions (search, lookup, finish), the step limit (7 for HotpotQA), 21 samples for self-consistency, exact match as the metric, and the two fallback rules.",
        "Implement the Wikipedia tools as the paper describes them: search returns the first 5 sentences of the page if it exists and suggests similar titles otherwise; lookup returns the next sentence in the page that contains a string; finish ends with an answer.",
        "Write few-shot prompts for each method in your own words, following the paper's structure (it uses 6 training cases for HotpotQA). Use the same cases for every method, removing thoughts, actions or observations as each baseline requires.",
        "Run all seven methods on the same questions. Cache every model and tool response to disk so that reruns are free and deterministic.",
        "Report exact match with paired bootstrap intervals for the differences ReAct − act-only, ReAct − CoT and best hybrid − CoT-SC. Plot accuracy against the number of self-consistency samples for CoT-SC and the hybrids, as in the paper's Figure 2.",
        "Hand-label 50 ReAct failures and 50 CoT failures with the paper's categories (reasoning error, search result error, hallucination, label ambiguity) and compare the shares with Table 2.",
        "Write down which findings replicate, which do not, and whether a model with native tool calling changes the picture."
      ],
      "deliverables": [
        "Code for the seven methods, the two tools and the scorer, with a response cache.",
        "A table next to the paper's Table 1 (your model, your sample size, intervals).",
        "The failure-mode table next to the paper's Table 2, with your labelling guide.",
        "A one-page replication note listing every deviation from the paper (model, sample, prompts, Wikipedia date)."
      ],
      "acceptance": [
        "All seven methods are evaluated on the same fixed sample of at least 200 questions, with the seed and question ids saved.",
        "Every reported difference between methods comes with a paired bootstrap 95% interval; orderings whose interval contains zero are reported as not established.",
        "The ReAct implementation respects the 7-step limit and logs the share of questions that hit it; the two hybrids implement the paper's fallback rules exactly (step limit; majority answer in fewer than half of the samples).",
        "At least 100 failures are hand-labelled, and the note states for each of the paper's three qualitative claims (ReAct above act-only; hallucination as CoT's main failure; hybrids best) whether your data support it.",
        "A rerun from the cache reproduces every number exactly."
      ],
      "extensions": [
        "Add a ReWOO-style plan-then-execute baseline and compare tokens per question with ReAct.",
        "Replace the hand-written few-shot prompt by a DSPy ReAct module compiled with BootstrapFewShot on 100 training questions and report the change."
      ]
    }
  ]
}
);
