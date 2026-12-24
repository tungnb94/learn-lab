LAB.module("ai-agents", {
  "id": "agt-applications",
  "order": 8,
  "title": "Agents in use: coding agents and proactive agents",
  "summary": "CS329Z lectures 18–19 and the closing fireside chat. Coding agents as a ReAct loop over a terminal: how evaluation moved from text similarity to hidden tests on real repositories, what the agent-computer interface contributes and when it stops mattering, and how long-running harnesses keep state across context windows. Proactive agents: user models built from observation, next-action prediction, and the expected-utility decision of when to interrupt, with its calibration, evaluation and privacy problems.",
  "sources": [
    {
      "label": "CS329Z lecture 18 slides — Coding and software agents",
      "url": "https://web.stanford.edu/class/cs329z/slides/lecture18.pdf"
    },
    {
      "label": "CS329Z lecture 19 slides — Proactive agents",
      "url": "https://web.stanford.edu/class/cs329z/slides/lecture19.pdf"
    },
    {
      "label": "Yang et al. (NeurIPS 2024) — SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering",
      "url": "https://arxiv.org/abs/2405.15793"
    },
    {
      "label": "Wang et al. (ICLR 2025) — OpenHands: An Open Platform for AI Software Developers as Generalist Agents",
      "url": "https://arxiv.org/abs/2407.16741"
    },
    {
      "label": "Jimenez et al. (ICLR 2024) — SWE-bench: Can Language Models Resolve Real-World GitHub Issues?",
      "url": "https://arxiv.org/abs/2310.06770"
    },
    {
      "label": "Young (Anthropic 2025) — Effective Harnesses for Long-Running Agents",
      "url": "https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents"
    },
    {
      "label": "Shaikh et al. (UIST 2025) — Creating General User Models from Computer Use",
      "url": "https://arxiv.org/abs/2505.10831"
    },
    {
      "label": "Shaikh et al. (2026) — Learning Next Action Predictors from Human-Computer Interaction",
      "url": "https://arxiv.org/abs/2603.05923"
    },
    {
      "label": "Horvitz (CHI 1999) — Principles of Mixed-Initiative User Interfaces",
      "url": "https://erichorvitz.com/chi99horvitz.pdf"
    }
  ],
  "lessons": [
    {
      "id": "agt-applications-1",
      "title": "Lecture 18: Coding and software agents",
      "minutes": 150,
      "links": [
        {
          "label": "CS329Z lecture 18 slides: Coding and software agents",
          "url": "https://web.stanford.edu/class/cs329z/slides/lecture18.pdf"
        },
        {
          "label": "CS329Z lecture 18 video",
          "url": "https://youtu.be/kx6314HoVPI"
        },
        {
          "label": "Yang et al. (NeurIPS 2024) — SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering",
          "url": "https://arxiv.org/abs/2405.15793"
        },
        {
          "label": "Wang et al. (ICLR 2025) — OpenHands: An Open Platform for AI Software Developers as Generalist Agents",
          "url": "https://arxiv.org/abs/2407.16741"
        },
        {
          "label": "Additional: Claude Code: Best Practices for Agentic Coding (Anthropic 2025; the link now redirects to the Claude Code documentation)",
          "url": "https://www.anthropic.com/engineering/claude-code-best-practices"
        },
        {
          "label": "Additional: Young (Anthropic 2025) — Effective Harnesses for Long-Running Agents",
          "url": "https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents"
        }
      ],
      "focus": "<h3>Watch for</h3><ul> <li><strong>The definition.</strong> A coding agent is one instance of the ReAct loop: the environment is a terminal and the action space is bash. Editors, search commands and sub-agents are interface built on top of that loop, so they can be added, removed and ablated.</li> <li><strong>The specification problem never went away.</strong> From 1960s program synthesis to today the question is what counts as a specification: input–output examples, a formal spec, a docstring, and now a GitHub issue plus tests the agent cannot see.</li> <li><strong>Three shifts in evaluation.</strong> Text similarity gives way to execution (HumanEval: 164 hand-written problems checked by unit tests). One-shot generation gives way to interaction (InterCode: code as actions, execution output as observations). Function-level tasks give way to repositories (SWE-bench: 2,294 issue–pull-request pairs from 12 Python repositories, graded by fail-to-pass and pass-to-pass tests).</li> <li><strong>The scaffold as an experimental variable.</strong> SWE-agent's agent-computer interface (a 100-line file window, search capped at 50 results, an edit command that is rejected when the linter complains, old observations collapsed to one line) and the ablation of each choice. Then the designs that branch from it: AutoCodeRover, OpenHands, Agentless, SWE-Search, mini-SWE-agent, Live-SWE-agent.</li> <li><strong>Co-evolution.</strong> A benchmark exposes tasks models fail, similar environments are produced at scale, models are post-trained on them, and a harder benchmark is needed. Ask at each step what the benchmark still measures.</li></ul> <h3>Predict before you watch</h3><ol> <li>SWE-agent with GPT-4 Turbo resolves 18.0% of SWE-bench Lite. Which change costs more: showing the whole file instead of a 100-line window, or removing the linter check from the edit command? (The paper's ablation: 12.7% against 15.0%.)</li> <li>Does keeping every past observation in full help or hurt compared with keeping only the last five? (Full history: 15.0%.)</li> <li>A fixed pipeline (localize, repair, validate) in which the model never chooses its next action: better or worse than the 2024 agents on SWE-bench Lite, and at what cost per issue? (Agentless reports 32.00% at USD 0.70.)</li> <li>How much scaffold does a strong model need? (mini-SWE-agent: an agent class of about 100 lines of Python with bash as the only tool.)</li></ol> <h3>Leave with</h3><p>The interface between the model and the terminal has a measurable effect, but the best interface depends on the model. Features that rescued 2024 models became unnecessary for later ones, so every scaffold feature is a hypothesis that needs an ablation and will need re-testing.</p> <h3>Equity-QR angle</h3><p>On personal research code a coding agent is useful for work that has a mechanical check: data loaders, refactors, unit tests for factor code, reproducing a published table from public data. It misleads where the check is weak. A backtest \"passes\" just as well with a look-ahead join (restated fundamentals, a forward fill across the announcement date) as without, and an agent that is told to make a test pass may edit the test. Give it checks that encode research invariants: point-in-time joins only, no timestamp after the decision time, PnL that reconciles with positions and prices, a shuffled-signal placebo with Sharpe near zero. Measure it as the lecture measures agents: resolve rate on a held-out set of real past bugs from your own repository, cost per resolved task, and paired comparisons when you change the scaffold.</p>"
    },
    {
      "id": "agt-applications-2",
      "title": "Lecture 19: Proactive agents",
      "minutes": 130,
      "links": [
        {
          "label": "CS329Z lecture 19 slides: Proactive agents",
          "url": "https://web.stanford.edu/class/cs329z/slides/lecture19.pdf"
        },
        {
          "label": "CS329Z lecture 19 video",
          "url": "https://youtu.be/qGPH0rxoBwE"
        },
        {
          "label": "Shaikh et al. (UIST 2025) — Creating General User Models from Computer Use",
          "url": "https://arxiv.org/abs/2505.10831"
        },
        {
          "label": "Additional: Shaikh et al. (2026) — Learning Next Action Predictors from Human-Computer Interaction",
          "url": "https://arxiv.org/abs/2603.05923"
        },
        {
          "label": "Additional: OpenClaw (open-source personal assistant; read the README's security section)",
          "url": "https://github.com/openclaw/openclaw"
        }
      ],
      "focus": "<h3>Watch for</h3><ul> <li><strong>Reactive against proactive.</strong> A proactive agent supplies the goals, context and preferences the user did not state. The lineage is old: user models, interface agents that act above a confidence level, and Horvitz's mixed-initiative rule: act when $p(G\\mid E)$, the probability that the user has the goal given the evidence, exceeds a threshold fixed by the utilities of the four outcomes.</li> <li><strong>The loop and the plumbing.</strong> Perceive, model, predict, act. An always-on agent is a cycle of short runs started by events and timers, with state carried in memory, actions bounded by permissions and output passed through a gate. Compare the three designs on what wakes them, where they remember and how they act: OpenClaw, Anthropic's always-on pattern, and the General User Model.</li> <li><strong>GUM and GUMBO.</strong> Screen observations become natural-language propositions with a confidence; new ones are checked against retrieved old ones and revised; an audit step applies contextual integrity. GUMBO interrupts when the expected utility of interrupting exceeds that of staying quiet.</li> <li><strong>Next action prediction.</strong> Predict the next $h$ events from the last $k$. LongNAP first reasons about what to retrieve from the user's history, then reasons about the prediction. The reward costs nothing to collect: wait and compare with what the user did.</li> <li><strong>Evaluation and privacy.</strong> Four axes (timing, relevance, boundaries, outcome), the 2×2 table of need against prompt, and the list of privacy problems with one mitigation each. Timing is the hard part.</li></ul> <h3>Predict before you watch</h3><ol> <li>In the GUMBO rule, does a larger cost of a missed helpful suggestion raise or lower the confidence needed to interrupt? (It lowers it: the threshold is $C_{FP}/(B+C_{FP}+C_{FN})$.)</li> <li>When GUM's stated confidences are wrong, are they mostly too high or too low? (The paper reports mostly underconfidence; propositions above 0.8 were judged correct 88.2% of the time.)</li> <li>What share of LongNAP's predicted trajectories closely match what the user then did? (17.1% at a judge score of at least 0.5, and about 26% among high-confidence predictions.)</li></ol> <h3>Leave with</h3><p>What limits a proactive agent is the decision to speak. That is a decision under uncertainty with unequal costs, so it needs a calibrated probability and explicit utilities, and it has to be evaluated on timing separately from content.</p> <h3>Equity-QR angle</h3><p>The interrupt gate is alert design, the same problem as a risk or data-quality monitor: false alarms cost attention and trust, misses cost money, and the threshold follows from those costs. A proactive assistant on a personal research machine could flag \"the universe in this backtest is defined at the end of the sample\" or \"this is the 40th variant of this signal: here is the deflated Sharpe ratio\". It misleads in two ways. An agent tuned to acceptance rate learns to say what you like to hear, and a next-action predictor trained on your habits reinforces them (the NAP authors raise this themselves). Privacy is the hard constraint: a screen shows positions, PnL and other people's messages, so this is for a personal machine with a local model and public data only, never an employer's environment. Measure precision and recall of alerts against labels you assign afterwards, the Brier score of proposition confidences, and realized utility under your own costs.</p>"
    },
    {
      "id": "agt-applications-3",
      "title": "Fireside chat with Andrew Ng, and the capstone project",
      "minutes": 90,
      "links": [
        {
          "label": "CS329Z fireside chat with Andrew Ng (hosted by Diyi Yang), video",
          "url": "https://youtu.be/aDHf1r6ZZRA"
        },
        {
          "label": "CS329Z final project structure (capstone reference)",
          "url": "https://cs329z.stanford.edu/project.html"
        }
      ],
      "focus": "<p>This talk has no slides or readings and its content is not summarised here. Use it as an interview you prepare for: write your own answers first, then record what position, if any, the speaker takes.</p> <h3>Watch for</h3><ul> <li>What does the speaker treat as the binding constraint on agent products: model capability, evaluation, data, or the workflow built around the model? What evidence is offered?</li> <li>When is a fixed workflow preferred over an autonomous agent, and what would make the speaker change that choice?</li> <li>How are evaluation and error analysis described in practice: who reads traces, how often, and what triggers building a formal eval?</li> <li>What advice is given to someone choosing a project or a research direction, and what does it assume about how fast models improve?</li></ul> <h3>Predict before you watch</h3><ol> <li>Write one sentence: which topic of this subject (retrieval and tools, harness, memory, optimization, evaluation, safety) will take the largest share of the conversation? Check it against the talk.</li> <li>Write the one claim from lectures 18 and 19 you expect a practitioner to dispute (for example that scaffolds matter less as models improve, or that timing is the hard part of proactivity). Note whether it comes up and on which side.</li> <li>Write your own answer to \"what should a small team build an eval for first?\" and compare.</li></ol> <h3>Leave with</h3><p>A one-page capstone plan in the shape the course asks for: proposal, midpoint demo with a working prototype, final report. The course's rubric puts 10 of 25 points on results, 5 on methods and 5 on reproducibility, and states that a single working example is not an evaluation. Define tasks, data, success criterion and grader before building.</p> <h3>Equity-QR angle</h3><p>Pick a capstone that uses public or personal data only: a coding agent that reproduces published factor results from public data under invariant checks, or a proactive research-hygiene monitor for a personal repository. For each claim in the talk about productivity, ask what you would measure in your own workflow to test it: tasks resolved per week on a fixed task list, review time per merged change, defects found after merge.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Coding agent",
      "note": "A ReAct loop whose environment is a terminal and whose action space is bash. The model emits a command, receives standard output, and the command may change the environment state. Everything else (editor, search, sub-agents) is interface."
    },
    {
      "term": "Execution-based evaluation and pass@k",
      "formula": "\\text{pass@}k=\\mathbb E_{\\text{problems}}\\left[1-\\binom{n-c}{k}\\Big/\\binom{n}{k}\\right]",
      "note": "Correctness is decided by running tests, not by similarity to a reference. With $n\\ge k$ samples per problem of which $c$ pass, this estimator is unbiased; plugging the empirical pass@1 into $1-(1-\\hat p)^k$ is biased low (Chen et al. 2021)."
    },
    {
      "term": "SWE-bench task instance",
      "note": "A repository snapshot plus an issue text. The agent submits a patch. It counts as resolved only if all fail-to-pass tests (which the reference fix turns from failing to passing) and all pass-to-pass tests (existing behaviour) pass. The tests are hidden from the agent."
    },
    {
      "term": "Agent-computer interface (ACI)",
      "note": "The commands and feedback formats through which the model uses the computer. SWE-agent's choices: search commands capped at 50 results, a file viewer showing 100 lines, an edit command that replaces a line range and is rejected if a linter finds an error, and history in which only the last 5 observations stay in full. Harness and scaffold name the same layer."
    },
    {
      "term": "Resolve rate and cost per resolved task",
      "formula": "\\text{cost per resolved}=\\frac{\\text{mean cost per instance}}{\\text{resolve rate}}",
      "note": "Report both, with cost averaged over all attempts. SWE-agent on SWE-bench Lite: 18.0% at USD 2.51 per attempt gives about USD 13.94 per resolved issue; Agentless: 32.00% at USD 0.70 gives about USD 2.19. The USD 1.67 in the SWE-agent paper is averaged over resolved instances only, so do not divide it by the resolve rate. A budget cap (USD 4 per instance in SWE-agent) bounds the loss on failures."
    },
    {
      "term": "Compounding over a trajectory",
      "formula": "P(\\text{success})=r^{\\,n},\\qquad r_{\\text{eff}}=r+(1-r)\\,d\\,r'",
      "note": "With per-step reliability $r$ and $n$ critical steps, success decays geometrically. Immediate feedback that detects an error with probability $d$ and allows a retry that succeeds with probability $r'$ raises the per-step reliability. Real errors are correlated (cascading failed edits), so treat $r^n$ as a first approximation."
    },
    {
      "term": "Workflow against agent in code repair",
      "note": "A workflow fixes the control flow (Agentless: localize, repair, validate); an agent lets the model pick each action (SWE-agent, OpenHands). Workflows are cheaper and easier to debug; agents adapt to tasks the pipeline did not anticipate. The lecture's reading of the record: by mid-2025 essentially all coding systems were agent-based."
    },
    {
      "term": "Scaffold minimalism",
      "note": "As models improve they need fewer special tools and prompts. mini-SWE-agent: about 100 lines of Python for the agent class, bash as the only tool, a linear message history, each action run as an independent subprocess. Test whether a scaffold feature still earns its place whenever the model changes."
    },
    {
      "term": "Long-running harness",
      "note": "For work that spans many context windows: a first session writes a feature list (every item marked failing), a progress file, a start script and an initial commit; each later session reads the notes and git log, runs a smoke test, implements one feature, verifies it end to end, commits and updates the notes. The agent may flip a feature's pass flag but not edit or delete the tests."
    },
    {
      "term": "Enforced against advisory controls",
      "note": "An instruction the model reads (prompt, project memory file) is followed only with some probability. A rule the harness executes (hook, permission rule, sandbox, CI check) holds every time. Put preferences in the first kind and invariants in the second, and give the agent a pass/fail check it can run itself."
    },
    {
      "term": "Proactive agent loop",
      "note": "Perceive (observe the user), model (infer preferences, goals, habits), predict (what the user will do or need next), act (decide whether, when and how to help). An always-on implementation is a cycle of short runs woken by events or timers, with an interrupt gate before anything reaches the user."
    },
    {
      "term": "Interrupt threshold",
      "formula": "P\\,B-(1-P)\\,C_{FP}\\gt -P\\,C_{FN}\\iff P\\gt p^\\star=\\frac{C_{FP}}{B+C_{FP}+C_{FN}}",
      "note": "GUMBO's rule, a special case of Horvitz's threshold $p^\\star$ at which acting and not acting have equal expected utility. $P$ must be calibrated; only ratios of $B$, $C_{FP}$, $C_{FN}$ matter. Adding a third option (ask the user) creates two thresholds."
    },
    {
      "term": "General User Model (GUM)",
      "note": "A store of natural-language propositions about the user, each with a confidence, built from unstructured observations such as screenshots. Pipeline: audit the observation (contextual integrity), propose propositions, retrieve related ones, revise (skip, merge, update). Confidence is elicited by prompting on a 1–10 scale."
    },
    {
      "term": "Next action prediction (NAP)",
      "formula": "\\mathcal E_{t+1:t+h}\\sim\\pi_\\theta\\left(\\cdot\\mid\\mathcal E_{t-k:t}\\right)",
      "note": "Predict the next $h$ events from the last $k$ (the paper uses $k=16$, $h=8$). LongNAP adds retrieval over the user's earlier reasoning traces and is trained with a policy-gradient method on an LLM judge's similarity score between predicted and actual actions."
    },
    {
      "term": "Timing metrics for proactivity",
      "formula": "\\text{precision}=\\frac{TP}{TP+FP},\\quad\\text{recall}=\\frac{TP}{TP+FN},\\quad F_1=\\frac{2\\,TP}{2\\,TP+FP+FN}",
      "note": "Cross need ($N_t$) with prompt ($P_t\\ne\\varnothing$): correct detection, false detection, missed need, correct silence. Accuracy rewards silence when need is rare. $F_1$ ignores the cost ratio, so also report expected utility under stated costs."
    },
    {
      "term": "Contextual integrity",
      "note": "A flow of information is appropriate when it matches the norms of the context it came from. For an always-on agent this covers what may be observed, what may be inferred and stored, and what may be disclosed to whom. Mitigations from the lecture: integrity check, local capture, third-party redaction, opt-in for sensitive topics, confirmation before sharing, isolation of untrusted content."
    }
  ],
  "flashcards": [
    {
      "q": "Give the lecture's formal definition of a coding agent.",
      "a": "An instance of the ReAct action–observation loop in which the environment is a terminal and the action space is bash code. The agent writes a command, receives the output, and the command may change the environment."
    },
    {
      "q": "What did HumanEval change about how code generation is evaluated, and how big is it?",
      "a": "It replaced similarity to a reference program with functional correctness: generated functions are run against unit tests. It has 164 hand-written problems. Two programs can look very different and both be correct, so similarity is the wrong target."
    },
    {
      "q": "When is a SWE-bench instance counted as resolved?",
      "a": "When, after applying the agent's patch, every fail-to-pass test and every pass-to-pass test passes. Fail-to-pass tests check that the issue is fixed; pass-to-pass tests check that existing behaviour is preserved."
    },
    {
      "q": "Name the four ACI design choices in SWE-agent and the ablation result for each on SWE-bench Lite (baseline 18.0%).",
      "a": "<ul><li>Edit with linter guard: 15.0% without linting, 10.3% with no edit command.</li><li>Summarized search: 12.0% with iterative search, 15.7% with no search command.</li><li>100-line file viewer: 14.3% with 30 lines, 12.7% with the full file.</li><li>Last 5 observations kept in full: 15.0% with full history.</li></ul>"
    },
    {
      "q": "Why can a search tool be worse than no search tool at all?",
      "a": "In SWE-agent's ablation the iterative search (step through results one at a time) scored 12.0% against 15.7% with no dedicated search command. A tool that consumes many turns and fills the context with low-value output costs more than it returns. Each tool changes how the budget of turns and tokens is spent."
    },
    {
      "q": "What is a cascading failure in a coding agent, and which interface choices address it?",
      "a": "One bad action (typically a failed edit) leads to further failed attempts that condition on the error-filled history. The linter guard rejects a syntactically broken edit before it enters the file, and collapsing old observations removes stale output from the context."
    },
    {
      "q": "State Agentless's design and its headline result.",
      "a": "A fixed three-phase pipeline (localization, repair, patch validation) in which the model never decides the next action and uses no complex tools. It reports 32.00% on SWE-bench Lite (96 fixes) at USD 0.70 per issue."
    },
    {
      "q": "What does mini-SWE-agent show, and what does it not show?",
      "a": "It shows that with strong models a bash-only scaffold of about 100 lines is enough to score highly on SWE-bench Verified. It does not show that interface design never mattered: the SWE-agent ablations were run with 2024 models, and the conclusion depends on the model."
    },
    {
      "q": "Describe the co-evolution loop between coding benchmarks and models.",
      "a": "A benchmark identifies realistic tasks models fail; environments resembling it are created at scale; models are post-trained on those tasks; scores rise and a new benchmark is needed. Hence the spread to other languages, terminal tasks, model training, from-scratch codebases, security and bug finding."
    },
    {
      "q": "What two failure modes does the long-running-agent harness target, and how?",
      "a": "Trying to build everything in one go (running out of context with a half-built feature), and declaring the project finished too early. The fix is a feature list with every item initially failing, one feature per session, a progress file and git commits, a smoke test at the start of each session, and end-to-end verification before a feature is marked passing."
    },
    {
      "q": "Write the GUMBO interrupt condition and solve it for the confidence threshold.",
      "a": "Interrupt when $P\\,B-(1-P)C_{FP}\\gt -P\\,C_{FN}$, that is when $P\\gt C_{FP}/(B+C_{FP}+C_{FN})$. A larger benefit or a larger cost of missing lowers the threshold; a larger cost of a useless interruption raises it."
    },
    {
      "q": "What are the four steps of the GUM pipeline?",
      "a": "Audit (does this observation fit the norms of its context, or should it be blocked), propose (turn the observation into propositions with confidence), retrieve (find related existing propositions), revise (skip, merge or update). Each step is carried out by a language model."
    },
    {
      "q": "How does LongNAP obtain a training signal without human labels?",
      "a": "It predicts the user's next actions, waits until the user has acted, and has an LLM judge score the similarity between the prediction and what happened. That score is the reward for a policy-gradient update. The action labels themselves come from a vision-language model captioning screenshots and input events."
    },
    {
      "q": "Why is accuracy a poor metric for the timing of proactive help?",
      "a": "Moments when the user needs help are rare, so an agent that never speaks has high accuracy. Precision and recall on the need class, or $F_1$, expose this; expected utility under explicit costs is better still because the two error types do not cost the same."
    },
    {
      "q": "List the five primitives of the always-on agent pattern.",
      "a": "An event inbox (durable queue that all triggers write to), timers (follow-ups and schedules), memory (files that outlive a run), permissions (what the run may do unattended, with risky calls deferred to the user), and an outbox (what is delivered to the user, and when)."
    },
    {
      "q": "Name three privacy problems specific to always-on agents and a mitigation for each.",
      "a": "<ul><li>Bystander data (other people's messages on the screen): third-party redaction.</li><li>Sensitive inference (health, finances): opt-in per topic.</li><li>Prompt injection through observed content: isolate untrusted content from instructions.</li></ul>Also always-on capture (capture minimally and locally) and unprompted disclosure (confirm before sharing)."
    }
  ],
  "projects": [
    {
      "id": "agt-applications-p1",
      "title": "A 150-line bash-only coding agent and three interface ablations",
      "level": "core",
      "hours": "12–18",
      "goal": "Build a minimal coding agent yourself (no agent framework): a loop that sends the history to a model, extracts one bash command, runs it in a sandbox and appends the output. Then test three interface choices from the SWE-agent paper as paired ablations on a public bug-fix benchmark: collapsing old observations, a linter guard on edits, and a windowed file viewer. The question is whether each feature still helps with the model you use today.",
      "data": "HumanEvalFix (the Python split of HumanEvalPack on the Hugging Face Hub, 164 buggy functions with tests), which runs without per-repository Docker images. Write each task as a small directory with the buggy file and keep the tests outside the agent's sandbox. Caveat: these are single-function bugs, far easier than repository-level issues, and the problems are probably in the training data of current models, so use a small or local model to avoid a ceiling.",
      "steps": [
        "Write the loop: system prompt, task statement, one command per turn, a turn limit of 20 and a token budget per task. Run commands in a throwaway container or a restricted temp directory with a timeout.",
        "Write the grader: copy the agent's final file out of the sandbox and run the hidden tests. Log every turn (command, output length, tokens in and out) as JSON lines.",
        "Baseline: bash only, full history. Record resolve rate, mean cost and cost per resolved task.",
        "Ablation A: keep the last 5 observations in full and replace older ones by a one-line stub. Ablation B: add an edit command that runs a linter and rejects the edit on a syntax error. Ablation C: add a viewer command that shows 100 lines with scrolling and truncate raw cat output.",
        "Run every configuration on the same 164 tasks with the same sampling settings. For each ablation build the 2×2 table of resolved or not against the baseline and run McNemar's test.",
        "Read 20 failed trajectories and label the failure (wrong fix, failed edits in a row, ran out of turns, gave up early)."
      ],
      "deliverables": [
        "The agent in one file of at most 150 lines plus the grader",
        "A results table: resolve rate with a 95% interval, mean cost, cost per resolved task, discordant counts and McNemar p-value for each ablation",
        "A failure-mode table from the 20 labelled trajectories"
      ],
      "acceptance": [
        "All four configurations are run on the same 164 tasks and the per-task outcomes are saved, so every comparison is paired",
        "The hidden tests are never readable from inside the sandbox (demonstrate with a task where the agent tries to list them)",
        "Each ablation is reported with its discordant counts, not only the difference in resolve rate",
        "Total token cost of the study is reported and matches the sum over the logs within 1%"
      ],
      "extensions": [
        "Repeat with a stronger model and test whether the effect of each interface feature shrinks, as mini-SWE-agent suggests",
        "Add prompt caching and measure whether collapsing observations still lowers cost once the cache is taken into account",
        "Port the loop to 30 instances of SWE-bench Lite using the official Docker images"
      ]
    },
    {
      "id": "agt-applications-p2",
      "title": "A proposition store and interrupt gate for a personal research repository",
      "level": "core",
      "hours": "14–20",
      "goal": "Build a small proactive assistant in the GUM style for your own personal repository of public-data research. An observer reads events (git commits, notebook runs, shell history), maintains confidence-weighted propositions about what you are doing, and proposes research-hygiene suggestions. An interrupt gate decides which suggestions to show using the expected-utility rule. Evaluate calibration and timing against labels you assign afterwards.",
      "data": "Your own activity on a personal machine: git log and diffs, shell history and notebook execution logs from a personal project that uses public data (for example Ken French library portfolios or free daily price data). Nothing from an employer's machine, code or data. Run the model locally or strip file contents before any API call, and exclude paths that contain credentials.",
      "steps": [
        "Collect two to three weeks of events into a JSON-lines log with timestamps. Hold out the last third in time for evaluation.",
        "Implement propose, retrieve (BM25 over existing propositions) and revise with a language model. Store each proposition with a confidence in [0,1], a creation time and the supporting event ids.",
        "After the fact, label a sample of at least 200 propositions as true or false and compute accuracy, the Brier score and a reliability table in five confidence bins.",
        "Generate suggestions from new propositions and have the model state a probability that the suggestion is useful. Fix your own B, C_FP and C_FN, and show a suggestion when P exceeds the implied threshold.",
        "Replay the held-out period. Label each shown and each suppressed suggestion as useful or not. Compute precision, recall, F1 and total utility for the threshold rule, for always showing and for never showing.",
        "Recalibrate P on the first two thirds (isotonic or binned) and repeat the replay."
      ],
      "deliverables": [
        "Proposition store and gate as a small package with a replay script",
        "Calibration report: accuracy, Brier score, reliability table before and after recalibration",
        "Timing report: 2×2 table, precision, recall, F1 and utility for the three policies"
      ],
      "acceptance": [
        "At least 200 labelled propositions and at least 100 labelled suggestions, with labels assigned before looking at the gate's decision",
        "The train and evaluation periods are split in time, with no event after the split used to build the store at evaluation",
        "Utility of the threshold rule is reported next to always-show and never-show under the same costs, with the threshold stated",
        "A written list of observed content that should not have been stored (third-party names, credentials) and the audit rule that would block it"
      ],
      "extensions": [
        "Add a third action (ask a one-line question) and fit the two thresholds",
        "Estimate the missed-need rate by showing a random 10% of suppressed suggestions",
        "Inject a misleading event (a commit message containing an instruction) and test whether it creates a false proposition"
      ]
    },
    {
      "id": "agt-applications-p3",
      "title": "A multi-session harness that builds a backtesting library from a feature list",
      "level": "stretch",
      "hours": "25–40",
      "goal": "Reproduce the long-running-agent harness on a project where you can write a real hidden test suite: a small backtesting library on public data. An initializer session turns a one-page specification into a feature list; later sessions each start from an empty context, read the progress notes, implement one feature, verify and commit. Measure how far self-reported progress departs from hidden-test progress, and what each element of the harness contributes.",
      "data": "Public data only: Ken French library factor and portfolio returns, or daily prices from a free source for a fixed list of tickers. Write 40–60 features (data loading, point-in-time alignment, portfolio construction, costs, performance statistics) and a hidden test for each, kept outside the agent's working directory. Caveat: the hidden tests define correctness, so spend time on them; include look-ahead traps such as a signal that must be lagged.",
      "steps": [
        "Write the specification and the hidden test suite first. Verify the tests against your own reference implementation.",
        "Implement the harness: initializer prompt, coding prompt, feature list in JSON with a pass flag, progress file, start script, git repository. Each session is a fresh API conversation with a token cap.",
        "Run until every feature is marked passing or a session budget is reached. After each session run the hidden tests and record both the self-reported and the true number of passing features.",
        "Ablations on the same specification: (a) no progress file, (b) no smoke test at session start, (c) single long session with automatic compaction.",
        "Classify every feature that was marked passing but fails the hidden tests: untested, wrong test, regression from a later session, look-ahead."
      ],
      "deliverables": [
        "Harness code and prompts",
        "A plot of self-reported and hidden-test progress by session for each configuration",
        "A table of false passes by cause, and total tokens per truly passing feature"
      ],
      "acceptance": [
        "The hidden tests are never visible to the agent and pass on the reference implementation",
        "Each configuration runs on the same specification with the same model and session token cap",
        "The false-pass rate (marked passing but failing hidden tests) is reported with its count and denominator for every configuration",
        "At least one look-ahead trap is included and its outcome reported"
      ],
      "extensions": [
        "Add an independent reviewer session that has read-only tools and may only flip pass flags back to failing",
        "Enforce the invariants with a commit hook (tests cannot be edited, placebo backtest must have Sharpe near zero) and compare with stating them in the prompt",
        "Estimate the regression rate per session and compare with the smoke test's detection rate"
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "Coding agents went from 12.5% on SWE-bench with a purpose-built interface in 2024 to bash-only scaffolds above 74% on SWE-bench Verified, and the open problems moved accordingly: from how to let a model use a terminal to how to keep it productive across many context windows, how to measure it on tasks that are not saturated or contaminated, and what the scaffold should still do. Proactive agents are earlier on the same path. The pieces exist (user models built from screen observation, learned next-action predictors, always-on runtimes), but the decision of when to speak is still handled by elicited confidences and small user studies, and privacy is unresolved.",
    "threads": [
      {
        "title": "How little scaffold, and who writes it",
        "why": "SWE-agent argued that models need an interface designed for them. mini-SWE-agent removes almost all of it, and Live-SWE-agent starts from a bash-only scaffold and lets the agent write its own tools while it works, reporting 77.4% on SWE-bench Verified. Agentless argues from the other side that agent autonomy itself was unnecessary for much of SWE-bench Lite. Which scaffold features survive a model upgrade is an empirical question that has to be asked again each time.",
        "refs": [
          {
            "label": "Yang et al. (2024) — SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering",
            "url": "https://arxiv.org/abs/2405.15793"
          },
          {
            "label": "mini-SWE-agent (repository and README)",
            "url": "https://github.com/SWE-agent/mini-swe-agent"
          },
          {
            "label": "Xia et al. (2025) — Live-SWE-agent: Can Software Engineering Agents Self-Evolve on the Fly?",
            "url": "https://arxiv.org/abs/2511.13646"
          },
          {
            "label": "Xia et al. (2024) — Agentless: Demystifying LLM-based Software Engineering Agents",
            "url": "https://arxiv.org/abs/2407.01489"
          }
        ]
      },
      {
        "title": "Benchmarks that stay valid",
        "why": "SWE-bench Verified exists because human annotation found that a large share of sampled SWE-bench instances had underspecified issues or tests that could reject valid fixes. Successors change the task distribution: SWE-Bench Pro uses 1,865 longer tasks from 41 repositories with held-out and commercial splits to resist contamination, and Terminal-Bench moves beyond repository edits. Since evaluations and post-training data now feed each other, the question is what a score still says about unseen work.",
        "refs": [
          {
            "label": "OpenAI (2024) — Introducing SWE-bench Verified",
            "url": "https://openai.com/index/introducing-swe-bench-verified/"
          },
          {
            "label": "Deng et al. (2025) — SWE-Bench Pro: Can AI Agents Solve Long-Horizon Software Engineering Tasks?",
            "url": "https://arxiv.org/abs/2509.16941"
          },
          {
            "label": "Merrill et al. (2026) — Terminal-Bench",
            "url": "https://arxiv.org/abs/2601.11868"
          },
          {
            "label": "Jimenez et al. (2024) — SWE-bench: Can Language Models Resolve Real-World GitHub Issues?",
            "url": "https://arxiv.org/abs/2310.06770"
          }
        ]
      },
      {
        "title": "Long-running and always-on runtimes",
        "why": "Work that outlasts one context window needs state outside the model: feature lists, progress notes, git history, event inboxes, timers. The published patterns are engineering reports from one vendor on a few applications, not controlled studies. Open points are whether a single general agent or specialised roles work better over long horizons, and how much of the pattern transfers from web apps to research code.",
        "refs": [
          {
            "label": "Young (Anthropic 2025) — Effective Harnesses for Long-Running Agents",
            "url": "https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents"
          },
          {
            "label": "Hu (Anthropic 2026) — Building always-on agents: agentic AI architecture",
            "url": "https://claude.com/resources/articles/building-always-on-agents"
          },
          {
            "label": "OpenClaw (repository)",
            "url": "https://github.com/openclaw/openclaw"
          }
        ]
      },
      {
        "title": "User models, next-action prediction and the decision to interrupt",
        "why": "GUM builds confidence-weighted propositions from screen observation and gates suggestions by expected utility, in an end-to-end study with five participants. LongNAP learns to predict next actions with a policy-gradient method and matches the user's real trajectory closely 17.1% of the time. ProactiveBench trains a reward model on human accept and reject labels. Deep Personalization separates an always-on observer from an execution agent and adapts the observer locally. Sample sizes are small and the judges are models, so the measurement itself is a research topic.",
        "refs": [
          {
            "label": "Shaikh et al. (2025) — Creating General User Models from Computer Use",
            "url": "https://arxiv.org/abs/2505.10831"
          },
          {
            "label": "Shaikh et al. (2026) — Learning Next Action Predictors from Human-Computer Interaction",
            "url": "https://arxiv.org/abs/2603.05923"
          },
          {
            "label": "Lu et al. (2024) — Proactive Agent: Shifting LLM Agents from Reactive Responses to Active Assistance",
            "url": "https://arxiv.org/abs/2410.12361"
          },
          {
            "label": "Shao et al. (2026) — Deep Personalization: Continuous Context Observation for Local Proactive Agents (project page)",
            "url": "https://nvlabs.github.io/deep-personalization/"
          },
          {
            "label": "Horvitz (1999) — Principles of Mixed-Initiative User Interfaces",
            "url": "https://erichorvitz.com/chi99horvitz.pdf"
          }
        ]
      },
      {
        "title": "Privacy of agents that watch",
        "why": "An always-on observer sees third parties' messages, infers sensitive attributes and can be steered by content on the screen. GUM's own evaluation found observations that passed its audit step and should not have, and spam email that altered propositions. Contextual integrity gives a vocabulary and benchmarks such as PrivacyLens test it for agent actions, but enforcement inside a continuously observing system is open.",
        "refs": [
          {
            "label": "Shao et al. (2024) — PrivacyLens: Evaluating Privacy Norm Awareness of Language Models in Action",
            "url": "https://arxiv.org/abs/2409.00138"
          },
          {
            "label": "Shaikh et al. (2025) — Creating General User Models from Computer Use (privacy evaluation and limitations)",
            "url": "https://arxiv.org/abs/2505.10831"
          }
        ]
      }
    ],
    "openQuestions": [
      "Which interface features still improve resolve rate for current models once the comparison is paired and repeated over seeds, and does the answer differ between repository-level repair and from-scratch construction?",
      "How should a coding benchmark be scored when models are post-trained on environments built to resemble it? What held-out structure keeps the score informative?",
      "Can self-verification by the agent be made trustworthy enough that marked-as-passing predicts hidden-test passing, without an independent reviewer?",
      "How can the cost of a missed need be estimated when the user's need is observed only if the agent speaks?",
      "Does optimizing next-action prediction or acceptance rate make an assistant that reinforces the user's habits, and how would one measure that?",
      "What is the smallest observation stream (events, not screenshots) that supports a useful user model, and what privacy guarantee can be stated for it?"
    ],
    "brainstorm": [
      "Take the last ten bugs you fixed in a personal research repository. Which had a check an agent could have run to know it was done? For the others, what would the check be?",
      "Write the four utilities for one alert you receive daily (a data-quality warning, a risk limit). What threshold do they imply, and what is the alert's actual precision?",
      "Which research-hygiene rules would you enforce in a hook and which would you leave to the agent's judgement? What is the cost of a wrong enforced rule?",
      "If a model predicted your next eight actions in a research session, which predictions would you want it to act on, which to warn about, and which never to store?"
    ]
  }
}
);
