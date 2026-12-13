LAB.module("ai-agents", {
  "id": "agt-harness",
  "order": 3,
  "title": "Frameworks, orchestration and agent design patterns",
  "summary": "CS329Z lectures 5 and 6: what frameworks abstract (DSPy signatures and optimizers, LangGraph state graphs), how open-source harnesses differ and what the difference costs, durable execution and telemetry, the workflow and agent patterns that survived (chaining, routing, voting, ReAct, Reflexion, code actions, plan-then-execute), and the five context-management patterns. The deep layer treats a harness as something to measure: token and cache accounting, retry and voting arithmetic, verifier-gated loops, and the statistics of comparing two harnesses.",
  "sources": [
    {
      "label": "CS329Z lecture 5 slides — Frameworks & Orchestration",
      "url": "https://web.stanford.edu/class/cs329z/slides/lecture05.pdf"
    },
    {
      "label": "CS329Z lecture 6 slides — Agent Design Patterns and Scaffolds",
      "url": "https://web.stanford.edu/class/cs329z/slides/lecture06.pdf"
    },
    {
      "label": "Khattab et al. (2024) — DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines (ICLR 2024)",
      "url": "https://arxiv.org/abs/2310.03714"
    },
    {
      "label": "LangGraph overview (LangChain documentation)",
      "url": "https://docs.langchain.com/oss/python/langgraph/overview"
    },
    {
      "label": "Pan et al. (2026) — HarnessTax: How Much Does the Harness Matter for Coding Agents? (Arena.ai)",
      "url": "https://arena.ai/blog/coding-agents-harness-tax"
    },
    {
      "label": "Yao et al. (2023) — ReAct: Synergizing Reasoning and Acting in Language Models (ICLR 2023)",
      "url": "https://arxiv.org/abs/2210.03629"
    },
    {
      "label": "Schluntz & Zhang (2024) — Building Effective AI Agents (Anthropic)",
      "url": "https://www.anthropic.com/engineering/building-effective-agents"
    },
    {
      "label": "LangChain (2025) — Context Engineering for Agents",
      "url": "https://www.langchain.com/blog/context-engineering-for-agents"
    },
    {
      "label": "Shinn et al. (2023) — Reflexion: Language Agents with Verbal Reinforcement Learning (NeurIPS 2023)",
      "url": "https://arxiv.org/abs/2303.11366"
    },
    {
      "label": "Wang et al. (2024) — Executable Code Actions Elicit Better LLM Agents (ICML 2024)",
      "url": "https://arxiv.org/abs/2402.01030"
    },
    {
      "label": "Lindenbauer et al. (2025) — The Complexity Trap: Simple Observation Masking Is as Efficient as LLM Summarization for Agent Context Management",
      "url": "https://arxiv.org/abs/2508.21433"
    },
    {
      "label": "Temporal documentation — Retry Policies",
      "url": "https://docs.temporal.io/encyclopedia/retry-policies"
    }
  ],
  "lessons": [
    {
      "id": "agt-harness-1",
      "title": "Frameworks and orchestration: DSPy, LangGraph, harnesses and durable execution (CS329Z lecture 5)",
      "minutes": 140,
      "links": [
        {
          "label": "CS329Z lecture 5 slides: Frameworks & Orchestration",
          "url": "https://web.stanford.edu/class/cs329z/slides/lecture05.pdf"
        },
        {
          "label": "CS329Z lecture 5 video",
          "url": "https://youtu.be/q0Q-Hy8TTps"
        },
        {
          "label": "Lecture 5 code: notebook with DSPy, LangGraph and Temporal demos",
          "url": "https://github.com/cs329z/lecture5-frameworks"
        },
        {
          "label": "Khattab et al., DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines (ICLR 2024)",
          "url": "https://arxiv.org/abs/2310.03714"
        },
        {
          "label": "LangGraph overview",
          "url": "https://docs.langchain.com/oss/python/langgraph/overview"
        },
        {
          "label": "Arena.ai, HarnessTax: How Much Does the Harness Matter for Coding Agents? (2026)",
          "url": "https://arena.ai/blog/coding-agents-harness-tax"
        }
      ],
      "focus": "<h3>Watch for</h3> <ul> <li><strong>Engineering as a loop over three pillars.</strong> Data (rollouts, demonstrations, feedback), the system (model, workflow or agent) and the evaluation with its metric. The lecture's claim is that an agent is \"engineered\" only when all three exist and you iterate build, run, evaluate, improve.</li> <li><strong>The agency spectrum and where each framework sits.</strong> Raw model APIs, then workflow frameworks where your program owns the control flow, then agent harnesses where the model owns it. Reliability and observability tools are a separate axis that applies at every level.</li> <li><strong>Two workflow abstractions, compared on the same task.</strong> DSPy: a <em>signature</em> states what goes in and out, a <em>module</em> states how the call is made (Predict, ChainOfThought, ReAct), an <em>optimizer</em> changes prompts or weights against data and a metric. LangGraph: a shared <em>state</em> object, <em>nodes</em> that read and write it, <em>edges</em> (some conditional) that fix the control flow. An agent in LangGraph is a two-node cycle, model and tools, over a message list.</li> <li><strong>Harnesses differ in a small number of decisions.</strong> Tool set (bash only, or four tools, or many), history structure (linear list, event log on disk, tree), execution state (a fresh subprocess per command or a persistent shell), stop rules (a stuck detector), permissions, scheduling (a heartbeat turn), and how identity and memory are injected. Note which harness makes which choice, then read the HarnessTax measurement of what the choice costs.</li> <li><strong>Durable execution.</strong> Temporal splits a job into <em>activities</em> (anything that can fail or touch the outside world, including a model call) and a <em>workflow</em> that sequences them. The server stores the event history, workers pull from task queues, and a crashed workflow is rebuilt by replaying history, not by restoring memory.</li> </ul> <h3>Predict before you watch</h3> <ol> <li>HarnessTax runs the same models in Claude Code, Codex CLI and Pi. Which moves more when only the harness changes: task success or cost per task? By roughly how much?</li> <li>A harness executes every action with a fresh <code>subprocess.run</code>. The agent sends <code>cd src</code> and then <code>ls</code> as two separate actions. What does <code>ls</code> list, and which harness design removes the surprise?</li> <li>A Temporal worker dies after three of five activities have completed. When a new worker picks the workflow up, which code runs again, and which model calls are paid for a second time?</li> </ol> <h3>Leave with</h3> <p>A framework is a choice about who owns the control flow and what is recorded. The parts that make a prototype into a system are the ones the model never sees: the event history, the retry and timeout policy, the traces and the evaluation set.</p> <h3>Equity-QR angle</h3> <p>A research pipeline (pull data, build features, fit, backtest, write up) is a workflow, and most of it should stay one: fixed steps are reproducible and auditable, which is what a research record needs. Give the model control only where the next step truly depends on what was just observed, for example diagnosing why a backtest and a paper disagree. Durable execution maps directly onto overnight jobs: each data pull and each backtest is an activity with a timeout and an idempotency key, and the event history is the audit trail. What to measure before trusting a harness on your own tasks: success on 30 to 50 of your own questions with known answers, cost per solved task, and the variance across repeated runs. A benchmark leaderboard for coding agents says little about point-in-time correctness of a factor backtest.</p>"
    },
    {
      "id": "agt-harness-2",
      "title": "Agent design patterns and scaffolds: workflows, ReAct, Reflexion, CodeAct and context management (CS329Z lecture 6)",
      "minutes": 150,
      "links": [
        {
          "label": "CS329Z lecture 6 slides: Agent Design Patterns and Scaffolds",
          "url": "https://web.stanford.edu/class/cs329z/slides/lecture06.pdf"
        },
        {
          "label": "CS329Z lecture 6 video",
          "url": "https://youtu.be/JC_pLC5EX_w"
        },
        {
          "label": "Yao et al., ReAct: Synergizing Reasoning and Acting in Language Models (ICLR 2023)",
          "url": "https://arxiv.org/abs/2210.03629"
        },
        {
          "label": "Schluntz & Zhang, Building Effective AI Agents (Anthropic 2024)",
          "url": "https://www.anthropic.com/engineering/building-effective-agents"
        },
        {
          "label": "LangChain, Context Engineering (2025)",
          "url": "https://www.langchain.com/blog/context-engineering-for-agents"
        },
        {
          "label": "Additional: Shinn et al., Reflexion: Language Agents with Verbal Reinforcement Learning (NeurIPS 2023)",
          "url": "https://arxiv.org/abs/2303.11366"
        },
        {
          "label": "Additional: Wang et al., Executable Code Actions Elicit Better LLM Agents (ICML 2024)",
          "url": "https://arxiv.org/abs/2402.01030"
        }
      ],
      "focus": "<h3>Watch for</h3> <ul> <li><strong>Five workflow patterns and the condition each one needs.</strong> Prompt chaining (the task splits into fixed steps), routing (inputs fall into classes that a classifier can separate), parallelization as sectioning or voting, orchestrator-workers (sub-tasks are only known at run time), evaluator-optimizer (feedback can be stated and the generator can use it). STORM is shown as a composition of several patterns, and Archon as a search over compositions.</li> <li><strong>Reasoning and acting patterns, with what survived.</strong> ReAct interleaves a thought with each action. Reflexion turns an evaluation of a failed trial into text that is fed to the next trial. The lecture then shows the limit: asking a model to judge its own answer without outside evidence can lower accuracy, and the versions that work (Reflexion with environment feedback, CRITIC with tools) all bring in an external signal.</li> <li><strong>The form of an action.</strong> CodeAct makes the action a piece of Python, so loops, variables and composition of several tools fit in one step. ReWOO and LLMCompiler plan first and execute afterwards, which turns part of the agent back into a workflow that can run tool calls in parallel.</li> <li><strong>Context management: two principles, five patterns.</strong> Keep the window focused, and preserve continuity (goals, constraints, progress, and in practice the cached prefix). The patterns are a persistent event log from which each model input is rebuilt, memory offloading, compaction by summary, observation masking, and context isolation through sub-agents and progressive disclosure. They are compatible and real harnesses combine them.</li> <li><strong>Pi as a worked case.</strong> Four default tools, a ReAct-style loop over JSON tool calls, history as a tree, context from an event log plus skill files plus compaction, and no permission checks at all.</li> </ul> <h3>Predict before you watch</h3> <ol> <li>In the ReAct paper's prompting results on HotpotQA, does ReAct beat plain chain-of-thought? What about on FEVER? Which method is best on each?</li> <li>Reflexion on the 50 hardest HumanEval problems in Rust: the baseline solves 60%. What happens when the agent keeps self-reflection but loses its self-written unit tests?</li> <li>Coding agents can shrink their history either by an LLM summary or by blanking old tool outputs. Which is cheaper, and which solves more SWE-bench Verified tasks in the comparison the lecture cites?</li> </ol> <h3>Leave with</h3> <p>Patterns are starting points to be adapted. The ones that last share one property: they put an external signal (a tool result, a test, an interpreter, a human gate) between the model and its next step, and they spend context tokens only on what the next step needs.</p> <h3>Equity-QR angle</h3> <p>Evaluator-optimizer loops are where research agents mislead most. A critic that only re-reads the analysis will approve a backtest with look-ahead bias, because nothing in the text contradicts it. Ground the critic in executable checks: a point-in-time assertion on every join, a shuffled-label placebo, a holdout period the generator never saw. Code actions suit this work (a pandas snippet is a natural action), but the persistent interpreter also carries hidden state between steps, so log every cell and re-run the final result from a clean kernel. For long sessions, mask old dataframe printouts and keep the decisions (universe, dates, cost model) in a notes file that survives compaction: the usual failure after a summary is a silently changed sample period.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Agency spectrum",
      "note": "Model call → workflow (control flow written in code: fixed branches, routes, loops) → agent (the model chooses the next step from what it observes). Workflows are easier to predict and debug; agents adapt. Production systems mix both."
    },
    {
      "term": "Agent harness",
      "note": "The software around the model that manages tools, context and task execution: tool set, history structure, execution state, stop rules, permissions, scheduling. Choosing a coding agent means choosing a model and a harness."
    },
    {
      "term": "DSPy: signature, module, optimizer",
      "note": "Signature = typed declaration of inputs and outputs (what). Module = a strategy that implements a signature (Predict, ChainOfThought, ReAct) (how). Optimizer (teleprompter in the paper) = procedure that changes prompts, demonstrations or weights to raise a metric on training examples."
    },
    {
      "term": "BootstrapFewShot",
      "formula": "\\mathbb{E}[\\text{teacher runs for } k \\text{ demos}] = k/\\bar s,\\qquad \\bar s=\\mathbb{E}_x[s(x)]",
      "note": "Run a teacher program on training inputs, record every module's input/output trace, keep traces whose final output passes the metric, use them as demonstrations. It is rejection sampling, so kept demos over-represent inputs with a high pass rate s(x)."
    },
    {
      "term": "LangGraph: state, nodes, edges",
      "note": "A graph over a shared state object. Nodes are functions that read and update the state; edges fix the order; conditional edges branch on the state. A tool-calling agent is a cycle between a model node and a tools node with the message list as state. Checkpointing the state gives persistence and human-in-the-loop pauses."
    },
    {
      "term": "Durable execution (Temporal)",
      "note": "Activities = units that can fail or touch the outside world (API, database, model call); their results are recorded once. Workflow = deterministic code that sequences activities. Recovery replays the event history through the workflow code, so workflow code must not read the clock, random numbers or the network directly."
    },
    {
      "term": "Retry with exponential backoff",
      "formula": "w_r=\\min\\!\\big(I\\,c^{\\,r-1},\\,M\\big),\\qquad P(\\text{success within } k \\text{ attempts})=1-q^{k}",
      "note": "Wait before retry r, with initial interval I, coefficient c, cap M; q = independent failure probability per attempt. Temporal's documented defaults for activities: I = 1 s, c = 2, M = 100·I, unlimited attempts. Workflows are not retried by default. Retries are at-least-once: side effects need idempotency keys."
    },
    {
      "term": "Chain reliability",
      "formula": "P(\\text{all } n \\text{ steps succeed})=\\prod_{i=1}^{n}p_i\\;\\;(=p^{n})",
      "note": "Independent steps. 0.8 per step over 6 steps gives 0.26. Gates, retries and verification raise each p_i; they do not change the product structure."
    },
    {
      "term": "Append-only loop: input tokens",
      "formula": "\\sum_{t=1}^{T}\\big[P+(t-1)(a+o)\\big]=TP+(a+o)\\frac{T(T-1)}{2}",
      "note": "P = fixed prefix (system prompt, tool schemas, task), a = tokens the model writes per turn, o = observation tokens per turn. The history term is quadratic in the number of turns and overtakes the fixed term when T − 1 > 2P/(a+o)."
    },
    {
      "term": "Prefix caching rule",
      "note": "A cached prefix is reusable only up to the first token that differs from the previous request. Appending keeps the whole history cacheable; editing an early message (masking, re-ordering tools, a timestamp in the system prompt) forces everything after the edit to be processed again at full or premium price."
    },
    {
      "term": "Five workflow patterns",
      "note": "Prompt chaining (fixed sub-steps, optional gates), routing (classify then dispatch), parallelization (sectioning = independent parts, voting = same task several times), orchestrator-workers (sub-tasks chosen at run time), evaluator-optimizer (generate, critique, revise). Source: Anthropic, Building Effective Agents."
    },
    {
      "term": "Majority vote of k samples",
      "formula": "P_{\\text{maj}}=\\sum_{j\\gt k/2}\\binom{k}{j}p^{j}(1-p)^{k-j}",
      "note": "Independent samples with accuracy p, k odd, binary outcome. With question-level heterogeneity the limit as k grows is the share of questions whose per-sample accuracy exceeds 1/2, not 1."
    },
    {
      "term": "ReAct",
      "note": "Interleave thought, action, observation. In the paper's HotpotQA prompting results ReAct alone (27.4 EM) is below chain-of-thought (29.4) and above act-only (25.7); the best methods combine ReAct with self-consistency and fall back from one to the other."
    },
    {
      "term": "Verifier-gated retry (Reflexion-style loop)",
      "formula": "P(\\text{correct}\\mid\\text{accepted})=\\frac{ps}{ps+(1-p)f}",
      "note": "p = generator accuracy per attempt, s = P(verifier accepts a correct output), f = P(verifier accepts a wrong one). This is the accuracy ceiling of the loop with unlimited retries. If s = f the loop gains nothing."
    },
    {
      "term": "Context management patterns",
      "note": "Lecture: persistent event log, memory offloading, compaction, observation masking, context isolation (sub-agents, progressive disclosure). LangChain's grouping of the same ideas: write, select, compress, isolate. Two principles: keep the window focused; preserve continuity."
    },
    {
      "term": "Plan-then-execute",
      "formula": "L_{\\text{parallel}}=2\\,\\ell_{\\text{LLM}}+\\max_{\\text{paths }\\pi}\\sum_{v\\in\\pi}\\ell_v",
      "note": "ReWOO: one planner call writes all tool calls with placeholders, tools run without the model, one solver call reads the evidence. LLMCompiler adds parallel execution of the dependency graph and re-planning. Tool latency becomes the critical path instead of the sum."
    }
  ],
  "flashcards": [
    {
      "q": "What separates a workflow from an agent?",
      "a": "Who owns the control flow. In a workflow the code path is fixed in advance (branches, routes and loops written by the developer). In an agent the model chooses the next step from what it has observed."
    },
    {
      "q": "DSPy: what do a signature, a module and an optimizer each specify?",
      "a": "Signature: the input and output fields of one model call (the contract). Module: how the contract is fulfilled (Predict, ChainOfThought, ReAct). Optimizer: how prompts, demonstrations or weights are changed to raise a metric on training data."
    },
    {
      "q": "How does DSPy's BootstrapFewShot obtain demonstrations for intermediate steps that have no labels?",
      "a": "It runs a teacher program (by default the zero-shot program itself) on training inputs, records the traces of every module, and keeps the traces of runs whose final output passes the metric. The kept traces become demonstrations."
    },
    {
      "q": "In LangGraph, what is a tool-calling agent in graph terms?",
      "a": "A cycle: a model node, a conditional edge that goes to a tools node when the last message contains tool calls and to END otherwise, and an edge from tools back to the model. The state is the message list."
    },
    {
      "q": "What did HarnessTax find when only the harness changed?",
      "a": "On SWE-bench Lite and Terminal-Bench 2.0 (30 tasks each, 3 attempts, 7 models, 3 harnesses), success rates moved little (average harness effect within about ±2% and ±5%), while cost differed a lot: Claude Code cost about 2.0× Pi on SWE-bench Lite by geometric mean of cost ratios."
    },
    {
      "q": "Why must a model call be an activity, not workflow code, in Temporal?",
      "a": "Recovery re-runs the workflow code against the recorded event history, so the code must make the same decisions each time. A model call is non-deterministic and external. As an activity its result is recorded once and reused on replay; it is not executed again."
    },
    {
      "q": "Temporal's default activity retry policy?",
      "a": "Initial interval 1 s, backoff coefficient 2, maximum interval 100× the initial interval, unlimited attempts, no non-retryable errors. Workflow executions are not retried by default."
    },
    {
      "q": "Why do retries require idempotent side effects?",
      "a": "Execution is at-least-once: an activity can complete its side effect and fail before the completion is recorded, and it is then run again. An idempotency key lets the receiver drop the duplicate."
    },
    {
      "q": "Input tokens of an append-only agent loop over $T$ turns?",
      "a": "$TP+(a+o)\\,T(T-1)/2$ with fixed prefix $P$, model output $a$ and observation $o$ per turn. Quadratic in $T$."
    },
    {
      "q": "Name the five workflow patterns in Anthropic's taxonomy.",
      "a": "Prompt chaining, routing, parallelization (sectioning and voting), orchestrator-workers, evaluator-optimizer."
    },
    {
      "q": "Two conditions for an evaluator-optimizer loop to help?",
      "a": "The feedback can be stated clearly and a model can produce it, and the generator can improve when given that feedback. In practice the evaluator also needs information the generator did not have (tests, tools, the environment)."
    },
    {
      "q": "ReAct vs chain-of-thought on HotpotQA in the ReAct paper: who wins, and why?",
      "a": "CoT (29.4 EM) beats ReAct (27.4). In the paper's error analysis ReAct fails mostly through reasoning errors (47%, including repeated steps) and uninformative search results (23%), while CoT fails mostly through hallucinated facts (56%). The combined methods are best (35.1 EM)."
    },
    {
      "q": "What does Reflexion store between trials, and how much of it?",
      "a": "A short verbal reflection on why the last trial failed, written by a self-reflection model from the evaluator's signal. The memory is a sliding window, usually 1 to 3 reflections, to respect the context limit."
    },
    {
      "q": "Why did Reflexion fall below the GPT-4 baseline on MBPP Python (77.1 vs 80.1 pass@1)?",
      "a": "The authors point to its self-written tests: 16.3% of solutions that passed the internal tests were wrong on MBPP, against 1.4% on HumanEval. A false accept makes the agent submit a wrong solution early."
    },
    {
      "q": "CodeAct's argument for code as the action format?",
      "a": "Code has control flow and data flow, so one action can loop, branch, store intermediate results and compose several tools; models have seen much code in training. On the paper's 82-task M3ToolEval the best model reached 74.4% with code actions against 53.7% (text) and 52.4% (JSON)."
    },
    {
      "q": "Observation masking vs LLM summarisation for coding agents: what did Lindenbauer et al. (2025) report?",
      "a": "Within SWE-agent on SWE-bench Verified, masking old observations halved cost relative to the raw agent and matched, sometimes slightly exceeded, the solve rate of LLM summarisation. A hybrid cut cost a further 7% vs masking and 11% vs summarisation."
    }
  ],
  "projects": [
    {
      "id": "agt-harness-p1",
      "title": "One task, three harness designs: measure your own harness tax",
      "level": "core",
      "hours": "12–18",
      "goal": "Implement the same data-analysis agent three ways (a hand-written loop over the raw chat API, a LangGraph graph, a DSPy ReAct module) and measure success rate, tokens, cost and run-to-run variance on a fixed set of questions with known answers. The point is to see which differences come from the abstraction and which from the few decisions that matter: tool set, system prompt length, history handling.",
      "data": "Ken French Data Library (factor and portfolio returns, public CSV files) and FRED series downloaded once to disk. Write 40 questions whose answers you compute independently in a reference notebook, for example: the annualised Sharpe ratio of HML over 1963–1990, the worst 12-month drawdown of the momentum factor, the correlation of SMB and the market in down months. Use public or personal data only, never an employer's data, code or signals. Any API model or a local model served through an OpenAI-compatible endpoint.",
      "steps": [
        "Build the reference answers and a scorer: numeric answers within a stated relative tolerance (for example 1%), dates exact.",
        "Harness A: a plain loop with two tools (run Python in a persistent kernel, read file). Linear message history. Hard caps on turns, tokens and wall time.",
        "Harness B: the same tools as a LangGraph model node and tools node with a conditional edge. Harness C: dspy.ReAct with the same tools and a signature question -> answer.",
        "Log every request and response for all three (a proxy or the SDK hooks). For each harness record the exact first request: count system-prompt tokens and tool-schema tokens.",
        "Run each harness 3 times on all 40 questions with the same model and temperature. Record per attempt: success, turns, input tokens, cached input tokens, output tokens, cost from a fixed price list.",
        "Report mean success with a task-level bootstrap interval, the paired difference between harnesses on the same tasks, and the geometric mean of per-task cost ratios.",
        "Change one decision at a time in harness A (a 10× longer system prompt, a fresh subprocess per command instead of a persistent kernel, an extra six tools the task does not need) and repeat the measurement."
      ],
      "deliverables": [
        "Three harness implementations sharing one tool module and one scorer.",
        "A table: success, cost per attempt, cost per solved task, turns, first-request tokens, for each harness and each single-decision variant.",
        "A trace viewer or notebook that prints the exact messages sent on any chosen turn of any run.",
        "A two-page memo: which differences are within noise, which are not, and what you would standardise."
      ],
      "acceptance": [
        "All three harnesses reach at least 70% success on the 40 questions with the chosen model, or the memo explains from traces why one does not.",
        "For every harness the token counts recomputed from logged requests match the API usage fields within 2%.",
        "Every claimed success-rate difference is reported with a paired bootstrap 95% interval over tasks (at least 2,000 resamples); differences whose interval contains zero are stated as not detected.",
        "The predicted input-token total from the formula TP + (a+o)T(T−1)/2, using measured averages of P, a, o and T, is within 20% of the measured total for harness A, or the gap is explained (variable observation size, caching).",
        "At least one single-decision variant changes cost per attempt by more than 30% with a success-rate change inside its confidence interval, and it is documented with traces."
      ],
      "extensions": [
        "Add Pi or mini-SWE-agent as a fourth harness driving the same tools through bash, and place it on your cost–success plot.",
        "Compile the DSPy program with BootstrapFewShot on 20 held-out questions and report the change in success and in tokens per call."
      ]
    },
    {
      "id": "agt-harness-p2",
      "title": "Context management ablation: raw history, observation masking, summarisation, and what caching does to each",
      "level": "core",
      "hours": "12–20",
      "goal": "On long tasks (30+ turns), compare four context policies in your own harness: full append-only history, rolling observation masking, batched masking, and periodic LLM summarisation. Measure solve rate and cost with and without prompt caching, and locate the turn count at which each policy starts to pay.",
      "data": "A set of 25 long multi-step tasks you can score automatically. Suggested: replication-style tasks on public data (download a Ken French file, rebuild a published factor table step by step, answer 6 chained questions) or a 25-task sample of SWE-bench Lite if you have Docker. Tool outputs should be long (dataframe printouts, test logs) so that observations dominate the context. Public or personal data only.",
      "steps": [
        "Store every step as an immutable event (JSON lines on disk). Write a function that builds the model input from the event log under a chosen policy, so that the four policies share everything else.",
        "Policy 1: all events verbatim. Policy 2: keep the last m observations, replace older ones with a one-line placeholder, updated every turn. Policy 3: the same masking applied only every b turns. Policy 4: every b turns replace the history with a model-written summary plus the last two turns.",
        "Run all policies on all tasks, 2 attempts each, with prompt caching on (cache breakpoints at the end of the stable prefix) and off. Log input, cached-read, cache-write and output tokens per call.",
        "Fit the per-turn cost curves and compare them with the closed forms from problem agt-harness-x2. Find the per-turn and the cumulative crossover turn between policy 1 and policy 2 under caching.",
        "Read 10 failed traces per policy and classify the failure: lost constraint after summary, re-reading a masked file, repeated action, other."
      ],
      "deliverables": [
        "Event-log harness with the four policies behind one switch.",
        "Plot: cumulative cost against turn for each policy, cached and uncached, with the predicted curves overlaid.",
        "Table: solve rate, mean cost, cache-hit share of input tokens, per policy.",
        "Failure taxonomy with counts and three annotated traces."
      ],
      "acceptance": [
        "The model input for any turn can be regenerated byte-for-byte from the event log under each policy (a test checks this on 50 random turns).",
        "Measured cache-hit share for policy 1 exceeds 80% of input tokens on turns after the tenth; for policy 2 it is reported and explained with the first-changed-token rule.",
        "Predicted and measured cumulative input cost agree within 25% for policies 1 and 2 on tasks of at least 30 turns.",
        "Solve-rate differences between policies are reported with paired intervals over tasks, and the memo states which policy you would deploy at 20, 50 and 150 turns and why."
      ],
      "extensions": [
        "Add memory offloading: a notes file the agent writes decisions to, re-injected after every compaction. Measure whether constraint-loss failures drop.",
        "Replace the fixed window m by masking by size (blank any observation above a token threshold once it is older than two turns)."
      ]
    },
    {
      "id": "agt-harness-p3",
      "title": "A crash-proof overnight research agent: event sourcing, replay and exactly-once side effects",
      "level": "stretch",
      "hours": "16–25",
      "goal": "Make an agent run survive process death at any point. Wrap the agent loop in a durable workflow (Temporal's local dev server, or your own SQLite event store with deterministic replay), inject crashes and transient tool failures, and show that a recovered run produces the same final state as an uninterrupted one without paying twice for completed model calls and without duplicating side effects.",
      "data": "A multi-stage public-data job: download daily prices for 50 liquid US tickers from Stooq or yfinance, build three simple signals, backtest each, and write a summary file and a row in a results database. The side effects to protect are the database insert and a notification written to a local outbox table. Public or personal data only.",
      "steps": [
        "Define activities: model call, each tool call, database insert, notification. Each has a timeout, a retry policy and, where it has side effects, an idempotency key derived from the workflow id and the step index.",
        "Write the workflow as deterministic code: it reads time, randomness and model outputs only through recorded activities.",
        "Fault injection: a wrapper that makes each activity raise a transient error with probability q, and a killer script that sends SIGKILL to the worker at a random moment, including between a side effect and its acknowledgement.",
        "Run 50 workflows with q = 0.2 and one kill per workflow. Compare each final state with the uninterrupted reference run that used the same recorded model outputs.",
        "Measure attempts per activity and time spent in backoff, and compare with 1/(1−q) and with the closed form of problem agt-harness-x3.",
        "Break determinism on purpose (call the clock inside workflow code) and record how the system reports it."
      ],
      "deliverables": [
        "Workflow, activities, worker and fault-injection code with a README on how to reproduce the 50-run experiment.",
        "A report table: workflows completed, duplicate side effects with and without idempotency keys, model calls billed vs model calls recorded.",
        "A timeline figure of one killed-and-recovered run, built from the event history.",
        "A short note on what the design costs: added latency, storage per run, constraints on workflow code."
      ],
      "acceptance": [
        "50 of 50 fault-injected workflows complete with a final state identical to the reference (same files by hash, same database rows).",
        "With idempotency keys: zero duplicate rows and zero duplicate notifications. Without them: at least one duplicate observed and traced to an acknowledged-late activity.",
        "The number of billed model calls equals the number of recorded model activities (no completed call is repeated after a crash), checked from provider usage logs or a counting proxy.",
        "Mean attempts per activity is within 5% of 1/(1−q) over at least 2,000 activity executions.",
        "The non-determinism test is detected by the runtime or by your replay check, and the failure message is included in the report."
      ],
      "extensions": [
        "Add a human approval gate as a signal the workflow waits on for hours, and show the worker can be restarted while it waits.",
        "Fork a recorded run at a chosen step, change one tool result, and replay forward: a small counterfactual debugger in the spirit of reversible execution traces."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "Three results frame the state of harness engineering at the end of 2026. First, measured head to head on public coding benchmarks, harness choice moved cost far more than success: the same model reached similar success in a four-tool open-source harness and in a vendor harness at about half the cost. Second, the harness is now itself an object of search: outer-loop systems read the code, scores and traces of earlier candidates and propose new harness code, and runtime substrates expose an agent's execution as a reversible trace that another agent can fork and replay. Third, on context management the simple baseline keeps holding: masking old observations matched LLM summarisation at lower cost in a controlled comparison. What is still missing is a measurement practice that separates harness effects from run-to-run noise at realistic sample sizes, and evidence from workloads that are not public coding benchmarks.",
    "threads": [
      {
        "title": "How much does the harness matter, and in which currency?",
        "why": "HarnessTax compared 21 model–harness pairs on 30 tasks from each of SWE-bench Lite and Terminal-Bench 2.0 with three attempts per task. Success differed little across harnesses while cost differed by a factor of about two for the same model, and a minimal harness sat on the cost–success frontier. The authors note that the two benchmarks may be in the models' training data and that results may differ on other workloads.",
        "refs": [
          {
            "label": "Pan, Yang, Arabzadeh, Chiang, Stoica & Zaharia (2026) — HarnessTax: How Much Does the Harness Matter for Coding Agents? (Arena.ai blog)",
            "url": "https://arena.ai/blog/coding-agents-harness-tax"
          }
        ]
      },
      {
        "title": "Harnesses as search objects: optimizers and meta-agents",
        "why": "DSPy made prompts and demonstrations parameters of a program. Later work widens the search space to the harness code itself. Meta-Harness gives an agentic proposer file-system access to the source, scores and execution traces of all earlier candidates and reports gains on text classification, retrieval-augmented maths and TerminalBench-2. Shepherd records every model action, tool call and environment change in a reversible trace so that a meta-agent can revert, fork and replay runs.",
        "refs": [
          {
            "label": "Khattab et al. (2024) — DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines",
            "url": "https://arxiv.org/abs/2310.03714"
          },
          {
            "label": "Agrawal et al. — GEPA (ICLR 2026)",
            "url": "https://arxiv.org/abs/2507.19457"
          },
          {
            "label": "Lee, Nair, Zhang, Lee, Khattab & Finn (2026) — Meta-Harness: End-to-End Optimization of Model Harnesses",
            "url": "https://arxiv.org/abs/2603.28052"
          },
          {
            "label": "Yu et al. (2026) — Shepherd: Enabling Programmable Meta-Agents via Reversible Agentic Execution Traces",
            "url": "https://arxiv.org/abs/2605.10913"
          }
        ]
      },
      {
        "title": "Context management: does added machinery beat the simple baseline?",
        "why": "Production harnesses summarise their history with a model. A controlled comparison inside SWE-agent on SWE-bench Verified found that masking old observations halved cost relative to the raw agent and matched the solve rate of summarisation. Practitioner guides list many more techniques (notes, sub-agents, just-in-time retrieval) with little comparable evidence on when each one pays.",
        "refs": [
          {
            "label": "Lindenbauer, Slinko, Felder, Bogomolov & Zharov (2025) — The Complexity Trap: Simple Observation Masking Is as Efficient as LLM Summarization for Agent Context Management",
            "url": "https://arxiv.org/abs/2508.21433"
          },
          {
            "label": "Anthropic (2025) — Effective Context Engineering for AI Agents",
            "url": "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents"
          },
          {
            "label": "LangChain (2025) — Context Engineering for Agents",
            "url": "https://www.langchain.com/blog/context-engineering-for-agents"
          }
        ]
      },
      {
        "title": "Self-correction: when does a critique step add information?",
        "why": "Reflexion and CRITIC report gains from reflection when it is driven by environment feedback or tools. Huang et al. find that without external feedback models struggle to correct their own reasoning and sometimes get worse. The lecture's reading is that reflection has moved inside the reasoning of current models. How much an explicit critique loop still adds on top of a reasoning model, per unit of cost, is not settled.",
        "refs": [
          {
            "label": "Shinn et al. (2023) — Reflexion: Language Agents with Verbal Reinforcement Learning",
            "url": "https://arxiv.org/abs/2303.11366"
          },
          {
            "label": "Huang et al. (2024) — Large Language Models Cannot Self-Correct Reasoning Yet",
            "url": "https://arxiv.org/abs/2310.01798"
          },
          {
            "label": "Gou et al. (2024) — CRITIC: Large Language Models Can Self-Correct with Tool-Interactive Critiquing",
            "url": "https://arxiv.org/abs/2305.11738"
          }
        ]
      },
      {
        "title": "Long-horizon runs and the infrastructure under them",
        "why": "METR measures the length of tasks, in human time, that models complete with 50% reliability, and reports a doubling time of about seven months since 2019. Longer runs make durable execution, retries and traces part of the agent, not an afterthought, and they raise the cost of every per-turn inefficiency because history cost grows with the square of the number of turns.",
        "refs": [
          {
            "label": "Kwa et al. (2025) — Measuring AI Ability to Complete Long Tasks",
            "url": "https://arxiv.org/abs/2503.14499"
          },
          {
            "label": "Temporal documentation — Workflows: determinism, event history and replay",
            "url": "https://docs.temporal.io/workflows"
          },
          {
            "label": "Kim et al. (2024) — An LLM Compiler for Parallel Function Calling",
            "url": "https://arxiv.org/abs/2312.04511"
          }
        ]
      }
    ],
    "openQuestions": [
      "HarnessTax found small success differences on two public coding benchmarks with 30 tasks each. Do harness effects on success stay small on tasks far from the training distribution, or at the edge of a model's ability, where scaffolding might matter most?",
      "Automated harness search optimises against a benchmark. How much of the gain is transferable design and how much is fitting to the tasks and the grader, and what would a holdout protocol for harness search look like?",
      "Is there a context policy that is both cache-friendly and focused? Masking and summarising edit the prefix; append-only history keeps the cache and bloats the window.",
      "What is the right unit of durability for an agent: one model call, one tool call, one sub-agent? Finer units cost more history and constrain the code; coarser units repeat more work after a failure.",
      "With reasoning models, which explicit patterns (thought before action, a separate critic, a planner) still add accuracy per unit of cost, and which only add tokens?"
    ],
    "brainstorm": [
      "Take one of your own multi-step research tasks. Which steps truly need the model to decide what comes next? Write the rest as a fixed workflow and estimate the token saving.",
      "If your harness logged every event from today, which three questions about its failures could you answer in a month that you cannot answer now?",
      "Design a 40-task evaluation set for a research assistant on public data where every task has a point-in-time trap. What would a harness change have to show on it before you adopt it?",
      "Pick one context policy and write down the turn count at which you expect it to break even, before you measure it. Then measure.",
      "What would a 'verifier with outside information' be for a backtest: which checks can be executed, and which still need a person?"
    ]
  }
}
);
