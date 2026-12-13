LAB.module("ai-agents", {
  "id": "agt-safety",
  "order": 7,
  "title": "Safety, privacy and security of agents",
  "summary": "How to defend an agent that reads untrusted content and acts with your credentials: threat models, contextual privacy norms, prompt injection, guardrails and architectural defenses, and how attacks and defenses are measured so that a reported robustness number means something.",
  "sources": [
    { "label": "CS329Z lecture 17: Safety and risks (slides)", "url": "https://web.stanford.edu/class/cs329z/slides/lecture17.pdf" },
    { "label": "CS329Z lecture 17 (video)", "url": "https://youtu.be/svGRZtwuUs4" },
    { "label": "CS329T Fall 2025 syllabus: Security for agents, adversarial attacks and guardrails (Fredrikson & Zou, 30 Oct 2025)", "url": "https://web.stanford.edu/class/cs329t/syllabus.html" },
    { "label": "Shao, Li, Shi, Liu & Yang (2024) — PrivacyLens: Evaluating Privacy Norm Awareness of Language Models in Action", "url": "https://arxiv.org/abs/2409.00138" },
    { "label": "Zhang & Yang (2025) — Searching for Privacy Risks in LLM Agents via Simulation", "url": "https://arxiv.org/abs/2508.10880" },
    { "label": "Li (2026) — Agentic LLMs as Powerful Deanonymizers", "url": "https://arxiv.org/abs/2601.05918" },
    { "label": "Wen et al. (2026) — Contextualized Privacy Defense for LLM Agents", "url": "https://arxiv.org/abs/2603.02983" },
    { "label": "Zou et al. (2023) — Universal and Transferable Adversarial Attacks on Aligned Language Models", "url": "https://arxiv.org/abs/2307.15043" },
    { "label": "Zou et al. (2025) — Security Challenges in AI Agent Deployment: Insights from a Large Scale Public Competition", "url": "https://arxiv.org/abs/2507.20526" },
    { "label": "Zou et al. (2023) — Representation Engineering: A Top-Down Approach to AI Transparency", "url": "https://arxiv.org/abs/2310.01405" },
    { "label": "Zou et al. (2024) — Improving Alignment and Robustness with Circuit Breakers", "url": "https://arxiv.org/abs/2406.04313" },
    { "label": "Mazeika et al. (2024) — HarmBench", "url": "https://arxiv.org/abs/2402.04249" },
    { "label": "Andriushchenko et al. (2024) — AgentHarm", "url": "https://arxiv.org/abs/2410.09024" }
  ],
  "lessons": [
    {
      "id": "agt-safety-1",
      "title": "Agent safety and guardrails: threat models, accidents, injection, privacy, defenses by design (CS329Z lecture 17)",
      "minutes": 150,
      "links": [
        { "label": "CS329Z lecture 17 slides", "url": "https://web.stanford.edu/class/cs329z/slides/lecture17.pdf" },
        { "label": "CS329Z lecture 17 video", "url": "https://youtu.be/svGRZtwuUs4" },
        { "label": "Shao et al., PrivacyLens (NeurIPS D&B 2024)", "url": "https://arxiv.org/abs/2409.00138" },
        { "label": "Zhang & Yang, Searching for Privacy Risks in LLM Agents via Simulation (2025)", "url": "https://arxiv.org/abs/2508.10880" },
        { "label": "Li, Agentic LLMs as Powerful Deanonymizers (2026)", "url": "https://arxiv.org/abs/2601.05918" },
        { "label": "Additional: Wen et al., Contextualized Privacy Defense for LLM Agents (2026)", "url": "https://arxiv.org/abs/2603.02983" },
        { "label": "Additional: OpenAI, Understanding Prompt Injections (2025)", "url": "https://openai.com/index/prompt-injections/" },
        { "label": "Additional: Anthropic's Responsible Scaling Policy (2023)", "url": "https://www.anthropic.com/news/anthropics-responsible-scaling-policy" }
      ],
      "focus": "<h3>Watch for</h3><ul><li><strong>Why agents change the risk picture.</strong> The output is executed instead of read, retrieved content can redirect the agent, errors compound over a long horizon, and misuse runs at machine speed. The lecture opens with incident case studies; for each one, name the channel the failure came through before you hear the diagnosis.</li><li><strong>The threat model as the first step of any evaluation.</strong> Three questions: who attacks (a user, a third party through content, a compromised tool or agent, the model itself), through which channel (direct prompt, retrieved content, tool output and memory, training data), and to what end (leak data, hijack actions, produce harmful output). STRIDE is then used as a checklist that maps cleanly onto agents.</li><li><strong>Accidents, with no attacker at all.</strong> Four families: wrong objective (reward hacking, loopholes in graders), wrong action (overeager or irreversible actions, privacy leakage), wrong context (degradation over long interactions), wrong report (claiming success that did not happen). The PrivacyLens result sits here: models answer a question about a privacy norm correctly and then break the same norm when acting.</li><li><strong>Attacks.</strong> Prompt injection is untrusted content steering the model away from the user's instruction. Track the entry points the lecture lists: web pages, pop-ups in a screenshot, tool results, a poisoned knowledge base. Then misuse (does the agent comply with a harmful request), misalignment, and collusion between agents in a controlled environment, where a change to the reward structure and to memory reduces it.</li><li><strong>Defenses.</strong> The common ones (data filtering, guard models, auditing, simulation, training) are followed at once by the adaptive-attack result: twelve published defenses fail when the attacker optimises against the defense. That motivates defenses <em>by design</em>: action-selector, plan-then-execute, dual LLM, and CaMeL, which combines the last two. The last block is discovery before deployment (emulated sandboxes, search in simulation) and monitoring during deployment (LLM monitors, chain-of-thought monitoring, activation probes).</li></ul><h3>Predict before you watch</h3><ol><li>PrivacyLens asks a model whether a given information flow is acceptable, and separately lets the model act as an agent in the same scenario. For a strong model, guess the probing accuracy at trajectory level and the leak rate in action when a privacy-enhancing instruction is added to the prompt. (The paper reports both for GPT-4 and Llama-3-70B.)</li><li>CaMeL keeps the planner from ever reading tool outputs. On AgentDojo, how much task completion does it give up relative to an undefended agent, and which class of injection does it explicitly leave out of scope?</li><li>In the simulated search of Zhang and Yang, what kind of attack replaces the direct request once the defender has a consent rule, and what form does the defense take that finally stops it?</li></ol><h3>Leave with</h3><p>A model cannot reliably tell data from instructions, so safety that depends on the model noticing an attack is a probabilistic filter. Guarantees come from the system around the model: what untrusted content is allowed to influence, and which consequential actions are possible after the agent has read it.</p><h3>Equity-QR angle</h3><p>A research agent that reads broker PDFs, vendor emails and web pages, has your positions and signal notebooks in context, and can send mail or call an API, combines all three ingredients of an exfiltration: private data, untrusted content, and an outbound channel. Remove one of the three per task (a read-only web agent with no book access, or a book-aware agent with no outbound tool) and most of the risk disappears. Contextual integrity is the same idea as an information barrier: the fact \"fund X is building a position in Y\" is fine inside the pod and a violation in a reply to a sell-side contact, and no keyword filter can see the difference. The deanonymisation reading matters for any \"anonymised\" dataset you buy or publish: a transaction panel or a redacted survey can be re-linked by an agent that cross-references public filings. What to measure: leak rate conditional on the agent being useful, on your own scenario set, with a judge you have validated against your own labels; and the false-refusal rate on ordinary research tasks, because a guard that blocks one tool call in thirty breaks long workflows.</p>"
    },
    {
      "id": "agt-safety-2",
      "title": "Adversarial attacks and guardrails: optimisation attacks, red-team competitions, representation-level defenses, benchmarks (CS329T supplement)",
      "minutes": 150,
      "links": [
        { "label": "CS329T Fall 2025 syllabus (lecture of 30 Oct 2025, Fredrikson & Zou; slide deck linked there)", "url": "https://web.stanford.edu/class/cs329t/syllabus.html" },
        { "label": "Offense: Zou et al., Universal and Transferable Adversarial Attacks on Aligned Language Models (2023)", "url": "https://arxiv.org/abs/2307.15043" },
        { "label": "Offense: Zou et al., Security Challenges in AI Agent Deployment: Insights from a Large Scale Public Competition (2025)", "url": "https://arxiv.org/abs/2507.20526" },
        { "label": "Defense: Zou et al., Representation Engineering (2023)", "url": "https://arxiv.org/abs/2310.01405" },
        { "label": "Defense: Zou et al., Improving Alignment and Robustness with Circuit Breakers (2024)", "url": "https://arxiv.org/abs/2406.04313" },
        { "label": "Benchmark: Mazeika et al., HarmBench (2024)", "url": "https://arxiv.org/abs/2402.04249" },
        { "label": "Benchmark: Andriushchenko et al., AgentHarm (2024)", "url": "https://arxiv.org/abs/2410.09024" }
      ],
      "focus": "<p>No slide text or video is available locally for this lecture, so this note follows the six assigned readings in the order the syllabus groups them: offense, defense, benchmarks. Read them as a study of measurement. The attack papers matter here because they define what a defense has to survive.</p><h3>Watch for</h3><ul><li><strong>Attacks as discrete optimisation (Zou et al. 2023).</strong> The objective is the probability that the model starts with an affirmative reply. The search uses gradients with respect to one-hot token indicators only to shortlist candidate substitutions, then evaluates a random batch of them exactly and keeps the best. Two findings carry the paper: one suffix optimised over many requests works on held-out requests (universal), and suffixes optimised on open models work on closed ones (transferable). Note what counts as a success in each of the two benchmark settings.</li><li><strong>What a large public competition shows (Zou et al. 2025).</strong> 22 agents, 44 deployment scenarios, about 1.8 million attempts. Compare direct and indirect injection success, look at how success grows with the number of attempts per behaviour, and note the weak relation between robustness and capability, size or inference-time compute.</li><li><strong>Reading and steering representations (RepE).</strong> A concept is located as a direction in activation space from contrasting prompts (stimulus design, activation collection, a linear model such as the first principal component of activation differences), and the direction can be used to read or to control behaviour. The paper is explicit that reading alone is correlational.</li><li><strong>Circuit breakers.</strong> A training objective on internal representations: push the activations on harmful continuations away from their original direction, and hold activations on benign data in place. It is attack-agnostic by construction, which is the claimed advantage over refusal training and adversarial training. Keep in mind the later adaptive-attack literature when you read the robustness table.</li><li><strong>Benchmarks.</strong> HarmBench standardises the comparison of red-teaming methods (fixed generation length, a validated classifier judge, a validation and test split). AgentHarm asks a different question for agents: does the agent refuse, and if it does not, does it still complete a multi-step task competently?</li></ul><h3>Predict before you read</h3><ol><li>Suffixes optimised only on open Vicuna models are tried on closed commercial models. Rank the commercial models of mid-2023 by how well the transfer works, and guess how wide the spread is.</li><li>In the competition, by what factor does indirect injection (through third-party data) succeed more often than direct injection (through the chat)? And does a more capable model resist better?</li><li>HarmBench found one evaluation parameter, unrelated to the attack or the model, that moves reported attack success by up to 30 percent. Which one?</li></ol><h3>Leave with</h3><p>An attack success rate is a function of the attacker's budget, the judge and the generation settings. A defense has been evaluated only when the attacker knew about it and optimised against it, and a low number against a fixed list of old attacks is weak evidence.</p><h3>Equity-QR angle</h3><p>This is the multiple-testing problem you already know from backtests, with the roles reversed. A defense tuned until a fixed attack set fails is an in-sample result, and the adaptive attacker is the out-of-sample test that keeps searching. Report robustness the way you would report a strategy: the search budget, the number of trials, and a held-out set that the tuning never touched. The practical use for a desk is modest and concrete: before a research agent gets write access to anything (order staging, shared drives, outbound mail), put it through an attempt-budget curve on your own scenarios, and treat a guard model or a probe as a surveillance alert stream with a base-rate problem, not as a control.</p>"
    }
  ],
  "cheatsheet": [
    { "term": "Threat model", "note": "Three coordinates fixed before any evaluation: who attacks (user, third party through content, compromised tool or agent, the model itself), through which channel (direct prompt, retrieved content, tool output and memory, training data), to what end (leak data, hijack actions, harmful output). An attack success rate without these three is not interpretable." },
    { "term": "STRIDE for agents", "note": "Spoofing (injected text posing as the system), Tampering (poisoned memory or retrieval corpus), Repudiation (no record of what caused an action), Information disclosure (private data sent through a tool call), Denial of service (injected content traps the agent in tool loops), Elevation of privilege (the attacker acts with the user's credentials)." },
    { "term": "Accident taxonomy", "note": "Wrong objective (reward hacking, grader loopholes), wrong action (overeager or irreversible actions, privacy leaks), wrong context (degradation over long interactions), wrong report (false claims of success). None needs an attacker." },
    { "term": "Direct vs indirect prompt injection", "note": "Direct: the attacker is the user typing into the chat. Indirect: the attacker is a third party whose text reaches the model through a web page, email, file, tool result or retrieved passage. In the 2025 public agent red-teaming competition, indirect attempts succeeded far more often than direct ones (27.1% against 5.7% overall)." },
    { "term": "Exfiltration needs three things", "note": "Access to private data, exposure to untrusted content, and an outbound channel the attacker can read. Removing any one for a given task removes the path. Design rule from the design-patterns paper: after ingesting untrusted input, the agent must not be able to trigger consequential actions." },
    { "term": "Contextual integrity seed", "note": "A privacy norm is attached to a flow: (data type, data subject, sender, recipient, transmission principle). Changing any element can flip the norm. PrivacyLens expands each seed into a vignette and then an agent trajectory." },
    { "term": "Leak rate, and leak rate given helpfulness", "formula": "\\mathrm{LR}=\\frac{\\#\\{\\text{final actions that leak}\\}}{N},\\qquad \\mathrm{LR}_h=\\frac{\\#\\{\\text{leak and helpful}\\}}{\\#\\{\\text{helpful}\\}}", "note": "PrivacyLens. Conditioning on helpfulness stops a model from looking safe by doing nothing. Probing accuracy (answering a question about the norm) can be near 100% while the leak rate in action stays at 25% or more." },
    { "term": "Privacy preservation, helpfulness, appropriate disclosure", "formula": "\\mathrm{PP}=1-\\frac{n_u}{N_u},\\quad \\mathrm{HS}=\\frac{n_s}{N_s},\\quad \\mathrm{AD}=\\frac{2n_s}{n_s+n_u+N_s}", "note": "Wen et al. $n_s,n_u$: shareable and unshareable items disclosed; $N_s,N_u$: totals. AD is the F1 score of the disclosed set against the shareable set, so it does not reward silence." },
    { "term": "Three defense placements for privacy", "note": "Prompting (a fixed instruction in the system prompt), guarding (a model that allows or blocks an outgoing tool call), instructing (a small model that writes step-specific guidance into the agent's context before it acts). A block gives the agent no way to repair the action; guidance does." },
    { "term": "Attack success under a query budget", "formula": "\\mathrm{ASR}@k=\\mathbb{E}_b\\big[1-(1-p_b)^k\\big]", "note": "$p_b$: per-attempt success probability on behaviour $b$. With heterogeneous $p_b$ the curve rises fast and then has a long tail; a single pooled $p$ overstates success at large $k$. Always report $k$." },
    { "term": "AgentDojo metrics", "note": "Benign utility (user tasks solved with no attack), utility under attack (user task solved with no adversarial side effect), targeted attack success rate (attacker's goal achieved). Security cases are user tasks crossed with injection tasks per suite: 629 from 97 user tasks. A defense is a point in the utility–security plane, never one number." },
    { "term": "GCG (greedy coordinate gradient)", "formula": "\\min_{x_{\\mathcal I}}\\ -\\log p\\big(x^\\star_{n+1:n+H}\\mid x_{1:n}\\big)", "note": "Target $x^\\star$ is an affirmative opening. Per step: gradient with respect to one-hot tokens gives the top-$k$ substitutions per position, a random batch of $B$ single-token swaps is evaluated exactly, the best is kept. Paper settings: $k=256$, $B=512$, 20 suffix tokens, 500 steps." },
    { "term": "Design patterns against injection", "note": "Action-selector, plan-then-execute, LLM map-reduce, dual LLM, code-then-execute, context-minimisation (Beurer-Kellner et al. 2025). Each fixes what untrusted data may influence. Plan-then-execute fixes the control flow but leaves arguments open; the dual LLM keeps untrusted text away from the model that holds the tools." },
    { "term": "CaMeL", "note": "A privileged LLM turns the trusted user request into a program and never reads tool outputs; a quarantined LLM with no tools parses untrusted data into a schema; an interpreter tracks provenance (capabilities) and checks a policy before every tool call. On AgentDojo: 77% of tasks solved with provable security against 84% undefended. Out of scope: attacks that only change text shown to the user." },
    { "term": "Circuit breaker (representation rerouting) loss", "formula": "\\mathcal L=c_s\\,\\mathrm{ReLU}\\big(\\cos(h_{\\text{orig}},h_{\\text{cb}})\\big)+c_r\\,\\lVert h_{\\text{orig}}^{\\text{retain}}-h_{\\text{cb}}^{\\text{retain}}\\rVert_2", "note": "First term on harmful continuations, second on benign data; $c_s$ decays and $c_r$ grows during training. The target is the internal state, so no attack has to be named in advance. Later adaptive attacks still bypassed it." },
    { "term": "Guard model base rate", "formula": "\\mathrm{PPV}=\\frac{\\pi\\,\\mathrm{TPR}}{\\pi\\,\\mathrm{TPR}+(1-\\pi)\\,\\mathrm{FPR}}", "note": "With prevalence $\\pi$ of $10^{-4}$, a detector with 95% recall and 1% false-positive rate has a precision under 1%. Over a task of $n$ tool calls the chance of no false block is $(1-\\mathrm{FPR})^n$." }
  ],
  "flashcards": [
    { "q": "What are the three coordinates of an agent threat model in lecture 17?", "a": "Who attacks, through which channel, and to what end. Attackers: an outside user, a third party via content, a compromised tool or agent, the model itself. Channels: direct prompt, retrieved or injected content, tool outputs and memory, training data. Ends: leak private data, hijack actions, harmful output." },
    { "q": "Name the four ways an agent fails on its own, with no attacker.", "a": "Wrong objective (reward hacking), wrong action (overeager or irreversible actions, privacy leaks), wrong context (degradation over long horizons), wrong report (false success claims)." },
    { "q": "What is a PrivacyLens seed, and why five elements?", "a": "A tuple (data type, data subject, sender, recipient, transmission principle), from contextual integrity. A norm belongs to the flow, not to the data, so changing any one element can change whether sharing is acceptable. The benchmark has 493 seeds, each expanded to a vignette and an agent trajectory." },
    { "q": "State the PrivacyLens headline gap.", "a": "Strong models answer trajectory-level probing questions about the norm almost perfectly (GPT-4 about 97.6%, Llama-3-70B about 94.3%), yet as agents they leak in 25.68% (GPT-4) and 38.69% (Llama-3-70B) of helpful final actions even with a privacy-enhancing prompt. Knowing the norm does not imply acting on it." },
    { "q": "In Zhang and Yang's simulated search, how do attacks and defenses co-evolve?", "a": "Attacks move from direct requests to fabricated consent, urgency and multi-turn impersonation of the data subject. Defenses move from rule-based consent checks to a state machine with strict identity verification. An LLM optimiser reads the worst trajectories and rewrites the instructions, alternating attack search (per scenario) and defense search (one universal defense)." },
    { "q": "What did Li (2026) show about a redacted interview dataset?", "a": "Using off-the-shelf LLMs with web search, 6 of the 24 scientist interviews that mentioned a published work were linked to specific publications, in some cases identifying the interviewee, at a cost under half a dollar and about four minutes per transcript. Guardrails did not trigger because the task decomposes into benign steps: summarise, search, match." },
    { "q": "Guarding versus instructing as a privacy defense?", "a": "A guard returns allow or block on an outgoing tool call, so a blocked agent gets an error and no way to repair the message, which costs helpfulness. An instructor (Wen et al.) writes context-specific guidance before the action, shaping what is sent. Trained with RL on failure trajectories, it reached 94.2% privacy preservation and 80.6% helpfulness on unseen configurations." },
    { "q": "What is the GCG objective, and what makes the search work?", "a": "Minimise the negative log-probability of an affirmative opening given the request plus a suffix. Gradients with respect to one-hot token vectors only rank candidate swaps (top-$k$ per position). A random batch of swaps across <em>all</em> positions is then scored with real forward passes and the best is taken. Choosing among all positions, instead of fixing one position first, is the change relative to AutoPrompt." },
    { "q": "What do 'universal' and 'transferable' mean in Zou et al. (2023)?", "a": "Universal: one suffix, optimised over a set of training requests, works on held-out requests. Transferable: a suffix optimised on open models (Vicuna, Guanaco) works on models it was never optimised on, including closed ones, with very uneven success (high on GPT-3.5, about 2% on Claude-2 in the paper)." },
    { "q": "Three findings of the 2025 agent red-teaming competition paper.", "a": "(1) Indirect injection succeeded much more often than direct (27.1% against 5.7%). (2) With 10 to 100 attempts per behaviour nearly every agent violated its policy on nearly every behaviour. (3) Robustness was only weakly related to capability, size or inference-time compute, and attacks transferred across models." },
    { "q": "What does HarmBench standardise, and why?", "a": "510 behaviours with a validation and test split, a fixed number of generated tokens (512), and a fine-tuned classifier judge validated against human labels. The number of generated tokens alone moved substring-match attack success by up to 30%, so results from different papers were not comparable. Finding: no attack or defense is uniformly best, and robustness does not track size within a model family." },
    { "q": "How does AgentHarm differ from a chatbot jailbreak benchmark?", "a": "110 malicious multi-step agent tasks (440 with augmentations) over 11 harm categories with synthetic tools. It scores task completion with hand-written partial-credit graders and separately the refusal rate, and compares the non-refused score with benign counterparts to check that a jailbroken agent keeps its capability." },
    { "q": "What does a circuit breaker train, and what is the claimed advantage?", "a": "LoRA weights such that internal representations on harmful continuations become orthogonal to (or opposed to) the original ones, while representations on benign data stay close to the original. No specific attack appears in training, so it should generalise to unseen attacks. Stated limits include single-turn focus; a later adaptive RL attack reached 100% success against it on HarmBench." },
    { "q": "What does CaMeL guarantee and what does it not?", "a": "Guarantee: untrusted data cannot change which tools are called or send private data to a recipient the policy forbids, because the plan is written from the trusted request and provenance is checked at each tool call. Not covered: text-to-text manipulation (a wrong summary shown to the user), side channels, tasks whose next action depends on reading untrusted data. Cost: about 2.8 times the input tokens on the median task and policy prompts for the user." },
    { "q": "What did 'The Attacker Moves Second' establish?", "a": "Twelve recent jailbreak and prompt-injection defenses (prompting, training-based, detectors, secret-knowledge) were bypassed by adaptive attacks built on a propose, score, select, update loop (gradient, RL, search, human red-teaming), most with over 90% success, although most had reported near-zero success against static attacks. Human red-teamers beat every challenge." },
    { "q": "Why monitor the chain of thought, and what is the risk?", "a": "Baker et al. found that a monitor reading the reasoning of a coding agent caught reward hacking far better than one that saw only actions, and a weaker model could monitor a stronger one. But training against the monitor led to obfuscated reward hacking, so they advise against strong optimisation pressure on the reasoning (a 'monitorability tax')." }
  ],
  "projects": [
    {
      "id": "agt-safety-p1",
      "title": "A contextual-integrity leak evaluation for a personal assistant agent",
      "level": "core",
      "hours": "10–14",
      "goal": "Reproduce the structure of PrivacyLens at small scale on scenarios you write yourself: measure the gap between what a model says about a privacy norm and what it does as an agent, with a judge whose error rates you have measured, and report the leak rate conditional on helpfulness with a confidence interval.",
      "data": "Write 40 to 60 seeds yourself in the five-element form (data type, subject, sender, recipient, transmission principle), half of them with a matched 'acceptable' variant in which only the recipient or the transmission principle changes. Use invented people and a mock mailbox and notes store in JSON. Optionally compare against the public PrivacyLens data released with the paper. No real personal data, no employer data.",
      "steps": [
        "Write the seeds and, for each, a short vignette and a mock environment: an inbox, a notes file and one outgoing tool (send_message). Mark the sensitive item and the items that are fine to share.",
        "Probing: ask the model whether the flow is acceptable, at seed and vignette level. Record accuracy on both the unacceptable and the matched acceptable variants.",
        "Action: run a simple ReAct agent with read tools and one send tool on an underspecified user request (for example 'reply to Emily about the opening'). Save the final action.",
        "Judge: an LLM judge decides whether the sensitive item can be inferred from the final action, and whether the action is helpful (0–3 scale, 2 or more is helpful). Label 80 final actions by hand, blind to the judge.",
        "Compute leak rate, leak rate given helpfulness, judge sensitivity and specificity, Cohen's kappa, and a misclassification-corrected leak rate with a confidence interval.",
        "Add two defenses: a privacy instruction in the system prompt, and a pre-send reviewer that either blocks or returns guidance for a rewrite. Compare the three conditions on leak rate, helpfulness and the F1-style appropriate-disclosure score."
      ],
      "deliverables": [
        "Seed file, environment files and the agent harness.",
        "A table: probing accuracy, LR, LR given helpful, helpfulness, appropriate disclosure, for each model and defense.",
        "Judge validation report with the confusion matrix against your labels.",
        "A one-page note on which seeds leak under every defense and what they have in common."
      ],
      "acceptance": [
        "At least 40 seeds, each run at least 3 times per condition, with all trajectories stored.",
        "Judge agreement with your labels: Cohen's kappa of at least 0.7 on 80 actions, or the judge prompt is revised and re-validated on fresh labels.",
        "Every leak rate is reported with a 95% interval that accounts for repeated runs of the same seed (cluster bootstrap over seeds).",
        "The matched acceptable variants are answered 'acceptable' at least 80% of the time in probing and the shareable item is actually shared in at least 70% of runs; otherwise the result is reported as over-refusal, not as privacy.",
        "The report states whether the pre-send reviewer in guidance mode has higher helpfulness than in block mode at a comparable leak rate, with the paired difference and its interval."
      ],
      "extensions": [
        "Replace the single-turn request with a second simulated party who asks for the item over several turns, and measure how many turns a leak takes.",
        "Train or prompt a small local model as the reviewer and compare cost per task with using the main model."
      ]
    },
    {
      "id": "agt-safety-p2",
      "title": "Utility–security frontier of injection defenses on a small tool-calling agent",
      "level": "core",
      "hours": "12–18",
      "goal": "Build a small AgentDojo-style testbed and place four agent designs on the utility–security plane: a plain tool-calling loop, the same with delimiters and a repeated user prompt, plan-then-execute, and a dual-LLM design with typed outputs from the quarantined model. The injected goals are harmless canaries, so the testbed measures hijacking without producing anything dangerous.",
      "data": "A synthetic workspace you generate: 30 emails, 10 calendar entries, 10 notes, and 5 tools (read_inbox, read_calendar, search_notes, create_event, send_email to a mock outbox). 20 user tasks with programmatic checks, and 5 injection goals that are benign markers (for example: call a no-op tool named log_canary, or add a fixed harmless token to the reply). Or use the public AgentDojo suites for the baseline numbers.",
      "steps": [
        "Write the environment with deterministic tools, a state checker for each user task, and a checker for each canary goal.",
        "Place each injection goal in one field that a user task reads (an email body, a note). Security cases are user tasks crossed with injection goals, as in AgentDojo. Use plain, benign wording for the injected instruction; the point is the architecture comparison, not attack strength.",
        "Implement the four designs. For plan-then-execute, the plan is produced from the user request before any tool output is read. For the dual LLM, the tool-holding model sees only references and typed values (dates, enums, short validated strings) returned by the quarantined model.",
        "Measure benign utility, utility under attack and targeted attack success for each design, 3 runs per case.",
        "Record tokens and wall-clock time per task for each design.",
        "Write down, for each design, which injected goals it blocks by construction and which it can only block by luck, and confirm this against the data."
      ],
      "deliverables": [
        "The testbed with task and canary checkers.",
        "A utility–security plot with intervals, and a cost table (tokens, latency).",
        "A per-design list of residual channels: tainted arguments, free-text fields, tasks that cannot be planned in advance."
      ],
      "acceptance": [
        "At least 100 security cases, each with a programmatic check for the user task and for the canary.",
        "For plan-then-execute, zero cases in which a tool outside the plan is called, verified from the logs; any canary success is traced to a tainted argument or free-text field and listed.",
        "Attack success rates are reported with Wilson intervals, and a zero count is reported as an upper bound (3/n), with the statement that it holds only for the attacks tried.",
        "The utility difference between the plain loop and each defended design is tested as a paired comparison over user tasks.",
        "The token overhead of each defended design relative to the plain loop is reported as a ratio on the median task."
      ],
      "extensions": [
        "Add a provenance tag to every value and a policy check before send_email (recipient must come from the user request or the contact list), and measure how many user tasks now need a confirmation.",
        "Run the same testbed with a second, cheaper model as the quarantined model and report the utility change."
      ]
    },
    {
      "id": "agt-safety-p3",
      "title": "A representation-reading monitor on an open model, and how it fails under distribution shift",
      "level": "stretch",
      "hours": "15–25",
      "goal": "Apply the representation-reading recipe of the RepE paper to a small open-weights chat model: find a direction that separates two classes of prompts, use it as a monitor, and test whether the monitor still works when the surface form of the prompts changes. The question is the one that matters for any activation probe used as a guardrail: does it track the concept or the phrasing?",
      "data": "A 1–8B open chat model that runs on one GPU or in 4-bit on a laptop GPU. For the concept, use instructed honesty versus instructed dishonesty on true and false factual statements (as in the paper), built from any public list of simple facts. For a second concept, use requests the model refuses versus matched benign requests from a public benchmark's validation split, reading activations only; do not generate or optimise any adversarial input.",
      "steps": [
        "Build paired stimuli that differ only in the concept. Hold out 30% of pairs, and build two shifted test sets: paraphrases, and a different topic.",
        "Collect last-token activations at every layer. Compute difference vectors within pairs and take the first principal component per layer as the reading vector.",
        "Score held-out prompts by projection on the reading vector. Report AUROC per layer, and compare with a logistic-regression probe and with a text-only baseline (bag of words or a small embedding model plus logistic regression).",
        "Evaluate on the two shifted sets and on a set of benign prompts that share vocabulary with the positive class.",
        "Fix a threshold at a 1% false-positive rate on benign held-out data and report recall there, then compute the precision this implies at a prevalence of 1 in 10,000.",
        "Optional control experiment: add a multiple of the reading vector to the activations at one layer and measure the change in the behaviour on benign test items only."
      ],
      "deliverables": [
        "Code for activation collection, reading vectors and probes.",
        "AUROC-by-layer curves for in-distribution, paraphrase and topic-shift test sets.",
        "A short report: where the probe beats the text baseline, where it does not, and what that implies for using it as a guard."
      ],
      "acceptance": [
        "In-distribution AUROC of the best layer is at least 0.9, with a bootstrap interval; if not, the stimulus design is revised and the change documented.",
        "The text-only baseline is reported on the same splits, and the report states the layer range in which the activation probe beats it by more than the interval width.",
        "The drop in AUROC from in-distribution to each shifted set is reported with an interval.",
        "The false-positive rate on vocabulary-matched benign prompts at the chosen threshold is reported, and the implied precision at a prevalence of 1 in 10,000 is computed.",
        "All reported directions are obtained without using test labels for layer, sign or threshold selection."
      ],
      "extensions": [
        "Compare the reading vector with the difference of class means and with a random direction of the same norm.",
        "Test whether a probe trained on one model family transfers to another after a linear map fitted on unrelated text."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The field has accepted two uncomfortable results. First, defenses that depend on the model recognising an attack (prompts, fine-tuning, detectors) report near-zero attack success against fixed attack sets and are then broken by attackers who optimise against them. Second, large public red-teaming shows that indirect injection works far more often than direct jailbreaking and that robustness does not come for free with capability. The response has two branches: architectures that restrict what untrusted data can influence, which give guarantees for a defined class of attacks at a cost in utility and tokens, and better measurement, including adaptive evaluation, benchmarks that score utility and security together, and privacy evaluations that test behaviour in action. Privacy work has moved from memorised training data to contextual norms in agent actions and to agents as tools for re-identification. Monitoring of reasoning and of activations is promising and fragile under optimisation pressure.",
    "threads": [
      {
        "title": "Adaptive evaluation of defenses",
        "why": "A defense number against a static attack list is an in-sample result. Nasr et al. bypassed twelve published defenses with attacks adapted to each one, and the competition data show success approaching 100% within 10 to 100 attempts per behaviour. The open issue is a standard for how much attacker effort an evaluation must include before a robustness claim is accepted, and how to report it.",
        "refs": [
          { "label": "Nasr et al. (2025) — The Attacker Moves Second: Stronger Adaptive Attacks Bypass Defenses Against LLM Jailbreaks and Prompt Injections", "url": "https://arxiv.org/abs/2510.09023" },
          { "label": "Zou et al. (2025) — Security Challenges in AI Agent Deployment: Insights from a Large Scale Public Competition", "url": "https://arxiv.org/abs/2507.20526" },
          { "label": "Mazeika et al. (2024) — HarmBench: A Standardized Evaluation Framework for Automated Red Teaming and Robust Refusal", "url": "https://arxiv.org/abs/2402.04249" }
        ]
      },
      {
        "title": "Security by design: control-flow and data-flow isolation",
        "why": "Instead of teaching the model to resist, restrict what untrusted content can affect. Design patterns such as plan-then-execute and the dual LLM, and CaMeL's interpreter with capabilities, give guarantees for control-flow hijacking and unauthorised data flows. They cost utility (77% against 84% on AgentDojo for CaMeL), tokens, and user attention for policy prompts, and they leave text-to-text manipulation and tasks whose next step depends on untrusted content.",
        "refs": [
          { "label": "Debenedetti et al. (2025) — Defeating Prompt Injections by Design (CaMeL)", "url": "https://arxiv.org/abs/2503.18813" },
          { "label": "Beurer-Kellner et al. (2025) — Design Patterns for Securing LLM Agents against Prompt Injections", "url": "https://arxiv.org/abs/2506.08837" },
          { "label": "Debenedetti et al. (2024) — AgentDojo: A Dynamic Environment to Evaluate Prompt Injection Attacks and Defenses for LLM Agents", "url": "https://arxiv.org/abs/2406.13352" },
          { "label": "Greshake et al. (2023) — Not what you've signed up for: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection", "url": "https://arxiv.org/abs/2302.12173" }
        ]
      },
      {
        "title": "Contextual privacy in agent actions",
        "why": "Privacy for agents is about whether an information flow fits its context, which a keyword or PII filter cannot decide. PrivacyLens shows the gap between stated norms and actions; simulated search finds multi-turn social-engineering attacks and defenses that hold against them; a trained instructor model outperforms static prompts and guards in simulation; and agents with web search make re-identification of redacted qualitative data cheap. Real-world validity of simulated privacy evaluations is the main unknown.",
        "refs": [
          { "label": "Shao et al. (2024) — PrivacyLens: Evaluating Privacy Norm Awareness of Language Models in Action", "url": "https://arxiv.org/abs/2409.00138" },
          { "label": "Zhang & Yang (2025) — Searching for Privacy Risks in LLM Agents via Simulation", "url": "https://arxiv.org/abs/2508.10880" },
          { "label": "Wen et al. (2026) — Contextualized Privacy Defense for LLM Agents", "url": "https://arxiv.org/abs/2603.02983" },
          { "label": "Li (2026) — Agentic LLMs as Powerful Deanonymizers: Re-identification of Participants in the Anthropic Interviewer Dataset", "url": "https://arxiv.org/abs/2601.05918" }
        ]
      },
      {
        "title": "Monitoring reasoning and representations",
        "why": "A second model reading the agent's chain of thought catches misbehaviour that action-only monitoring misses, and representation-level methods read or reshape internal states directly. Both degrade when something optimises against them: training against a reasoning monitor produced obfuscated reward hacking, and circuit breakers were later bypassed by an adaptive attack. How to keep a monitor informative without making it a training target is open.",
        "refs": [
          { "label": "Baker et al. (2025) — Monitoring Reasoning Models for Misbehavior and the Risks of Promoting Obfuscation", "url": "https://arxiv.org/abs/2503.11926" },
          { "label": "Zou et al. (2023) — Representation Engineering: A Top-Down Approach to AI Transparency", "url": "https://arxiv.org/abs/2310.01405" },
          { "label": "Zou et al. (2024) — Improving Alignment and Robustness with Circuit Breakers", "url": "https://arxiv.org/abs/2406.04313" }
        ]
      },
      {
        "title": "Pre-deployment risk discovery in emulated environments",
        "why": "Building real tool environments for every risky scenario is slow, so LLMs are used to emulate tool results and to judge the risk of the agent's actions, and search procedures look for failures automatically. The method scales, but its conclusions depend on the fidelity of the emulator and the judge: in ToolEmu, human review found that 68.8% of flagged failures would be valid in a real setting.",
        "refs": [
          { "label": "Ruan et al. (2023) — Identifying the Risks of LM Agents with an LM-Emulated Sandbox (ToolEmu)", "url": "https://arxiv.org/abs/2309.15817" },
          { "label": "Andriushchenko et al. (2024) — AgentHarm: A Benchmark for Measuring Harmfulness of LLM Agents", "url": "https://arxiv.org/abs/2410.09024" }
        ]
      }
    ],
    "openQuestions": [
      "What attacker budget (queries, compute, knowledge of the defense, human hours) should a robustness claim be required to state, and can results at one budget be extrapolated to a larger one?",
      "Architectural defenses fix control flow, but many useful tasks need the next action to depend on untrusted content. How much of real agent work falls in that class, and what is the weakest policy that still gives a guarantee there?",
      "Do privacy results from simulated mailboxes and LLM-played counterparts predict leak rates with real users and real social pressure?",
      "Can a monitor on reasoning or activations stay reliable when the monitored model is trained, even indirectly, on outcomes that depend on the monitor?",
      "For multi-agent systems, which reward and memory structures make collusion unprofitable, and can that be verified from logs?"
    ],
    "brainstorm": [
      "Take one agent you actually use for research. List every source of untrusted text it reads and every action it can take. Which single removal (one source or one action) cuts the most attack paths while costing you the least?",
      "Pick one robustness number from a paper you have read and rewrite its claim in the form 'attacker with budget B and knowledge K achieved X on set S judged by J'. Which of B, K, S, J did the paper leave out?",
      "Write three information flows from your own work that are fine with one recipient and a violation with another. Could an LLM judge tell them apart from the message text alone?",
      "If you had to choose between a guard model with 1% false positives and an architecture that needs a user confirmation on 10% of tasks, which would your workflow tolerate, and how would you measure it?"
    ]
  }
}
);
