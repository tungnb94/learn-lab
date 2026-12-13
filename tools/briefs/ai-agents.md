# Brief: subject `ai-agents` (follows Stanford CS329Z, Fall 2026)

Subject id `ai-agents`, module id prefix `agt-`. The subject follows **Stanford CS 329Z: Engineering AI Agents** (Diyi Yang,
Michael Ryan, John Yang; https://cs329z.stanford.edu/) lecture by lecture, with one research module from **CS329A
Self-Improving AI Agents** (Autumn 2025, https://cs329a.stanford.edu/) and one security lesson from **CS329T** (Fall 2025,
https://web.stanford.edu/class/cs329t/syllabus.html). All links below were read from the official course pages on 2026-12-13.

The learner is a working equity quant researcher (see the "Equity-QR angle" notes in existing convex-opt lessons). They want
depth: mechanisms, failure modes, measurement, cost. Skip beginner framing. Projects use only public or personal data, never
an employer's data, code or signals.

## What to read before writing
- `tools/SCHEMA.md` (the whole file): module format, external-course lessons (`links` + `focus`), deep questions, problems.
- One finished example of each file: `data/convex-opt/cvx-duality.js` and `data/convex-opt/q/cvx-duality.js`
  (and `cvx-first-order-x1` in `data/convex-opt/q/cvx-first-order.js` for the problem calibration).
- The lecture slide text for your lessons: `local/sources/text/ai-agents/lectureNN.txt` (extracted from the official slide
  PDFs; local only, copyrighted: use it to know what the lecture covers and in what order, never copy its wording).
- The assigned readings themselves when a focus note, question or problem depends on what a paper actually says. Do not
  attribute a claim, number or result to a paper unless you have checked it in the paper (fetch the arXiv abstract page or
  the blog post). If you cannot check it, do not state it.

## What each module needs (two files)
`data/ai-agents/<module-id>.js` — one `LAB.module("ai-agents", {...})`:
- `order`, `title`, `summary`, `sources` (the lectures and main readings, with URLs).
- `lessons`: exactly the lessons listed for your module below, ids as given. Each is an external-course lesson:
  `minutes` (lecture ≈ 80 plus reading time; 90–150 is typical), `links` (slides, video, then each reading with its URL exactly
  as listed here), and `focus` (original HTML): `<h3>Watch for</h3>` (the 3–5 ideas that carry the lecture, in lecture order),
  `<h3>Predict before you watch</h3>` (2–3 questions with a definite answer the lecture or reading gives),
  `<h3>Leave with</h3>` (the one idea to keep), `<h3>Equity-QR angle</h3>` (a concrete link to research or trading
  workflow: where this technique helps, where it misleads, what you would measure).
- `cheatsheet` (10–16 entries: definitions, formulas, rules of thumb; `formula` only where a real formula exists),
  `flashcards` (12–16), `projects` (3: two `core`, one `stretch`; buildable on one PC with public data and an API key or a
  local model; measurable `acceptance` checks), `frontier` (`asOf: "2026-12"`, 3–5 threads with real, checked references,
  open questions, brainstorm prompts).
- No `quiz` field.

`data/ai-agents/q/<module-id>.js` — one `LAB.extend("<module-id>", {...})`:
- `questions`: 6–8 deep questions, at least 4 different types, at least one `debate` with real published positions on
  both sides. Sourced from the lecture readings (`adapted from` / `motivated by`); `original` only for `connect`/`design`.
- `problems`: 5–7 exam-style problems, each 8–15 points, 2–4 parts, with complete worked solutions and point rubrics
  (points must add up exactly). Agents is a less formula-heavy subject than optimization, so build problems around things
  that have a definite answer: retrieval metrics on a small ranked list (recall@k, MRR, nDCG), BM25 or cosine by hand,
  success probability of a multi-step chain, coverage of repeated sampling $1-(1-p)^k$, majority vote / self-consistency,
  cost and latency budgets of an agent loop in tokens, context-window accounting, inter-judge agreement (Cohen's kappa),
  confidence intervals and sample sizes for benchmark scores, paired comparisons of two agents, the policy-gradient or
  GRPO-style advantage on a tiny example, prompt-optimizer search-space counts, threat-model analysis with a crisp
  expected answer. Every number in a solution must be verified with a short Python check before you write it.
- Optional `projects` with `"level": "replication"` and a `paper` where a small, honest replication is feasible.

## Rules that are easy to break
- Valid JSON object literal inside the call: double-quoted keys and strings, backslashes doubled (`"$\\frac{a}{b}$"`),
  no raw newlines inside strings, `<`, `>` and `&` escaped inside code blocks and inside maths (use `\\lt`, `\\gt`).
- Write only your two files. Do not edit `data/index.js`, `data/ai-agents/subject.js`, or any other module's files.
- Original wording throughout. No copied sentences from slides, papers or blogs (short definitions and formulas are fine).
- Every URL must come from this brief or be one you fetched and saw. If unsure, use `""` and name the work in `label`.
- Check your work: `node tools/validate.js data/ai-agents/<module-id>.js data/ai-agents/q/<module-id>.js` must print no
  `✗` line for your files. Fix every error it reports.
- In your final report say: what you verified, what you could not verify, and anything a reviewer should look at.

## Modules, lessons and their official links

Slides are `https://web.stanford.edu/class/cs329z/slides/lectureNN.pdf`.

### 1. `agt-foundations` — Foundations: agentic systems and the LLMs under them
- `agt-foundations-1` Lecture 1, What are agentic systems? slides 01, video https://youtu.be/DGI4vucR71w
  - Zaharia et al., The Shift from Models to Compound AI Systems (BAIR blog 2024) https://bair.berkeley.edu/blog/2024/02/18/compound-ai-systems/
  - Weng, LLM Powered Autonomous Agents (2023) https://lilianweng.github.io/posts/2023-06-23-agent/
  - Kapoor et al., AI Agents That Matter (TMLR 2025) https://arxiv.org/abs/2407.01502
- `agt-foundations-2` Lecture 2, LLMs for builders. slides 02, video https://youtu.be/Vr1NzH8bT44
  - Vaswani et al., Attention Is All You Need (2017) https://arxiv.org/abs/1706.03762
  - Katharopoulos et al., Transformers are RNNs (2020) https://arxiv.org/abs/2006.16236
  - Rajasekaran et al., Effective Context Engineering for AI Agents (Anthropic 2025) https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents

### 2. `agt-blocks` — Building blocks: retrieval and tools
- `agt-blocks-1` Lecture 3, Retrieval-augmented generation. slides 03, video https://youtu.be/psLc-46GqY0
  - Lewis et al., Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (NeurIPS 2020) https://arxiv.org/abs/2005.11401
  - Karpukhin et al., Dense Passage Retrieval (EMNLP 2020) https://arxiv.org/abs/2004.04906
  - Khattab & Zaharia, ColBERT (SIGIR 2020) https://arxiv.org/abs/2004.12832
- `agt-blocks-2` Lecture 4, Tool use and function calling. slides 04, video https://youtu.be/s0S38lz6O7M
  - Schick et al., Toolformer (NeurIPS 2023) https://arxiv.org/abs/2302.04761
  - Patil et al., Gorilla (NeurIPS 2024) https://arxiv.org/abs/2305.15334
  - Model Context Protocol specification, revision 2025-06-18 https://modelcontextprotocol.io/specification/2025-06-18
  - Homework 1 "Build an agentic harness" (no agent frameworks) https://github.com/cs329z/assignment1-harness

### 3. `agt-harness` — Frameworks, orchestration and agent design patterns
- `agt-harness-1` Lecture 5, Frameworks and orchestration (DSPy, LangGraph, harnesses, Temporal). slides 05, video https://youtu.be/q0Q-Hy8TTps, code https://github.com/cs329z/lecture5-frameworks
  - Khattab et al., DSPy (ICLR 2024) https://arxiv.org/abs/2310.03714
  - LangGraph overview https://docs.langchain.com/oss/python/langgraph/overview
  - Arena.ai, HarnessTax: How Much Does the Harness Matter for Coding Agents? (2026) https://arena.ai/blog/coding-agents-harness-tax
- `agt-harness-2` Lecture 6, Agent design patterns and scaffolds. slides 06, video https://youtu.be/JC_pLC5EX_w
  - Yao et al., ReAct (ICLR 2023) https://arxiv.org/abs/2210.03629
  - Schluntz & Zhang, Building Effective AI Agents (Anthropic 2024) https://www.anthropic.com/engineering/building-effective-agents
  - LangChain, Context Engineering (2025) https://www.langchain.com/blog/context-engineering-for-agents
  - additional: Shinn et al., Reflexion (NeurIPS 2023) https://arxiv.org/abs/2303.11366 ; Wang et al., Executable Code Actions Elicit Better LLM Agents (ICML 2024) https://arxiv.org/abs/2402.01030

### 4. `agt-memory-multi` — Memory and multi-agent systems
- `agt-memory-multi-1` Lecture 7, Agent memory architectures. slides 07, video https://youtu.be/qh5tP6PBZ6U
  - Sumers et al., Cognitive Architectures for Language Agents (TMLR 2024) https://arxiv.org/abs/2309.02427
  - Packer et al., MemGPT (2023) https://arxiv.org/abs/2310.08560
  - Park et al., Generative Agents (UIST 2023) https://arxiv.org/abs/2304.03442
- `agt-memory-multi-2` Lecture 8, Multi-agent systems. slides 08, video https://youtu.be/TlX_ft_PQIM
  - Wu et al., AutoGen (COLM 2024) https://arxiv.org/abs/2308.08155
  - Cemri et al., Why Do Multi-Agent LLM Systems Fail? (NeurIPS D&B 2025) https://arxiv.org/abs/2503.13657
  - Kim et al., Towards a Science of Scaling Agent Systems (2025) https://arxiv.org/abs/2512.08296

### 5. `agt-optimization-data` — Optimizing agents and the data behind them
- `agt-optimization-data-1` Lecture 9, Optimization: context and weights, agents as optimizers. slides 09, video https://youtu.be/e_m99aR7_3Q
  - Agrawal et al., GEPA (ICLR 2026) https://arxiv.org/abs/2507.19457
  - Opsahl-Ong et al., Optimizing Instructions and Demonstrations for Multi-Stage Language Model Programs (EMNLP 2024) https://arxiv.org/abs/2406.11695
  - Shao et al., DeepSeekMath (2024; the GRPO paper) https://arxiv.org/abs/2402.03300
- `agt-optimization-data-2` Lecture 11, Data for agentic systems. slides 11, video https://youtu.be/HbgZFwWj4vY
  - Shankar, Data Flywheels for LLM Applications (2024) https://www.sh-reya.com/blog/ai-engineering-flywheel/
  - additional: Tan et al., Large Language Models for Data Annotation and Synthesis: A Survey (EMNLP 2024) https://aclanthology.org/2024.emnlp-main.54/
- `agt-optimization-data-3` Lecture 12, Data selection and quality. slides 12, video https://youtu.be/y2cwbmOy12U
  - Yang et al., SWE-smith (NeurIPS D&B 2025) https://arxiv.org/abs/2504.21798
  - Shankar et al., Who Validates the Validators? (UIST 2024) https://arxiv.org/abs/2404.12272
  - additional: Zhou et al., LIMA: Less Is More for Alignment (NeurIPS 2023) https://arxiv.org/abs/2305.11206

### 6. `agt-evaluation` — Evaluating agents
- `agt-evaluation-1` Lecture 13, Evaluation fundamentals and benchmark design. slides 13, video https://youtu.be/_iVIugwpiUI
  - Zhu et al., Establishing Best Practices for Building Rigorous Agentic Benchmarks (2025) https://arxiv.org/abs/2507.02825
  - additional: Press, How to Build Good Language Modeling Benchmarks (2024) https://ofir.io/How-to-Build-Good-Language-Modeling-Benchmarks/ ; Polo et al., tinyBenchmarks (ICML 2024) https://arxiv.org/abs/2402.14992
- `agt-evaluation-2` Lecture 10 (guest: Ryan Marten, Alex Shaw), Terminal-Bench. slides 10, video https://youtu.be/7GW-9ug2nvw
  - Terminal-Bench site https://www.tbench.ai/
  - Merrill et al., Terminal-Bench (ICLR 2026) https://arxiv.org/abs/2601.11868
- `agt-evaluation-3` Lecture 15, LLM-as-judge and evaluation infrastructure. slides 15, video https://youtu.be/J61-q-mk9y0
  - Grace et al., Demystifying Evals for AI Agents (Anthropic 2026) https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents
  - Zheng et al., Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena (NeurIPS 2023) https://arxiv.org/abs/2306.05685
  - Ryan et al., AutoMetrics (ICLR 2026) https://arxiv.org/abs/2512.17267
  - additional: Zhu et al., AutoLibra (ICLR 2026) https://openreview.net/forum?id=4BjGVZ7Bxn
  - Homework 2 "Evaluate an agent" (code graders, LLM judge, 4-tuple tasks: request, environment, stopping criteria, scorer) https://github.com/cs329z/assignment2-harness
- `agt-evaluation-4` Guest lecture (Carlos Jimenez, Alexander Wettig), SWE-bench. No slides. video https://youtu.be/heiGKFgvJvk
  - Jimenez et al., SWE-bench (ICLR 2024) https://arxiv.org/abs/2310.06770

### 7. `agt-safety` — Safety, privacy and security of agents
- `agt-safety-1` Lecture 17, Agent safety and guardrails. slides 17, video https://youtu.be/svGRZtwuUs4
  - Shao et al., PrivacyLens (NeurIPS D&B 2024) https://arxiv.org/abs/2409.00138
  - Zhang & Yang, Searching for Privacy Risks in LLM Agents via Simulation (2025) https://arxiv.org/abs/2508.10880
  - Li, Agentic LLMs as Powerful Deanonymizers (2026) https://arxiv.org/abs/2601.05918
  - additional: Wen et al., Contextualized Privacy Defense for LLM Agents (2026) https://arxiv.org/abs/2603.02983 ; OpenAI, Understanding Prompt Injections (2025) https://openai.com/index/prompt-injections/ ; Anthropic's Responsible Scaling Policy (2023) https://www.anthropic.com/news/anthropics-responsible-scaling-policy
- `agt-safety-2` Supplement from CS329T (Fall 2025, guests Matt Fredrikson and Andy Zou): adversarial attacks and guardrails. No slide text locally; the slide deck is linked from https://web.stanford.edu/class/cs329t/syllabus.html
  - offense: Zou et al., Universal and Transferable Adversarial Attacks on Aligned Language Models https://arxiv.org/abs/2307.15043 ; Security Challenges in AI Agent Deployment: Insights from a Large Scale Public Competition https://arxiv.org/abs/2507.20526
  - defense: Representation Engineering https://arxiv.org/abs/2310.01405 ; Improving Alignment and Robustness with Circuit Breakers https://arxiv.org/abs/2406.04313
  - benchmarks: HarmBench https://arxiv.org/abs/2402.04249 ; AgentHarm https://arxiv.org/abs/2410.09024

### 8. `agt-applications` — Agents in use: coding agents and proactive agents
- `agt-applications-1` Lecture 18, Coding and software agents. slides 18, video https://youtu.be/kx6314HoVPI
  - Yang et al., SWE-agent (NeurIPS 2024) https://arxiv.org/abs/2405.15793
  - Wang et al., OpenHands (ICLR 2025) https://arxiv.org/abs/2407.16741
  - additional: Claude Code: Best Practices for Agentic Coding (Anthropic 2025) https://www.anthropic.com/engineering/claude-code-best-practices ; Young, Effective Harnesses for Long-Running Agents (Anthropic 2025) https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents
- `agt-applications-2` Lecture 19, Proactive agents. slides 19, video https://youtu.be/qGPH0rxoBwE
  - Shaikh et al., Creating General User Models from Computer Use (UIST 2025) https://arxiv.org/abs/2505.10831
  - additional: Shaikh et al., Learning Next Action Predictors from Human-Computer Interaction (2026) https://arxiv.org/abs/2603.05923 ; OpenClaw https://github.com/openclaw/openclaw
- `agt-applications-3` Fireside chat with Andrew Ng (hosted by Diyi Yang). No slides or readings. video https://youtu.be/aDHf1r6ZZRA
  (the content of this talk is not available as text here: keep the focus note to questions to ask of the talk and do not state what was said)
  - The course's final project structure is a useful capstone reference: https://cs329z.stanford.edu/project.html

### 9. `agt-self-improving` — Self-improving agents (research supplement from CS329A, Autumn 2025)
No slides or videos are public for CS329A; lessons are reading groups in the course's lecture order. Course page: https://cs329a.stanford.edu/
- `agt-self-improving-1` Test-time compute scaling
  - Brown et al., Large Language Monkeys (2024) https://arxiv.org/abs/2407.21787
  - Saad-Falcon et al., Archon (2024) https://www.arxiv.org/abs/2409.15254
  - Snell et al., Scaling LLM Test-Time Compute Optimally can be More Effective than Scaling Model Parameters (2024) https://arxiv.org/abs/2408.03314
  - How Do Large Language Monkeys Get Their Power (Laws)? https://arxiv.org/abs/2502.17578
- `agt-self-improving-2` Robust verification
  - Shrinking the Generation-Verification Gap with Weak Verifiers https://arxiv.org/abs/2506.18203
  - Cobbe et al., Training Verifiers to Solve Math Word Problems (2021) https://arxiv.org/abs/2110.14168
  - Lightman et al., Let's Verify Step by Step (2023) https://arxiv.org/abs/2305.20050
  - Wang et al., Math-Shepherd (2023) https://arxiv.org/abs/2312.08935
- `agt-self-improving-3` Learning from feedback, multi-step reasoning and planning
  - Yao et al., ReAct https://arxiv.org/abs/2210.03629 ; RLEF https://arxiv.org/abs/2410.02089 ; Constitutional AI: Harmlessness from AI Feedback https://arxiv.org/abs/2212.08073
  - SWiRL https://arxiv.org/abs/2504.04736 ; Zhou et al., Language Agent Tree Search (2023) https://arxiv.org/abs/2310.04406 ; SPRINT https://arxiv.org/abs/2506.05745 ; Prasad et al., ADaPT (2024) https://arxiv.org/abs/2311.05772 ; Wider or Deeper? Adaptive Branching Tree Search https://arxiv.org/abs/2503.04412
- `agt-self-improving-4` Train-time scaling and reinforcement learning for reasoning
  - Zelikman et al., STaR (2022) https://arxiv.org/pdf/2203.14465 ; DeepSeekMath (GRPO) https://arxiv.org/abs/2402.03300 ; DAPO https://arxiv.org/abs/2503.14476
- `agt-self-improving-5` Open-ended evolution, search and deep-research agents
  - "Automated design of agentic systems" as linked by the course: https://arxiv.org/pdf/2505.22954 (check what paper this arXiv id actually is and label it by its real title)
  - Lu et al., The AI Scientist (2024) https://arxiv.org/abs/2408.06292
  - AlphaEvolve white paper https://storage.googleapis.com/deepmind-media/DeepMind.com/Blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/AlphaEvolve.pdf
  - AlphaCode https://arxiv.org/pdf/2203.07814 ; AlphaCode 2 technical report https://storage.googleapis.com/deepmind-media/AlphaCode2/AlphaCode2_Tech_Report.pdf ; Search-o1 https://arxiv.org/pdf/2501.05366
- `agt-self-improving-6` Agentic evaluations and long-horizon tasks
  - Measuring AI Ability to Complete Long Tasks https://arxiv.org/abs/2503.14499
  - GDPVal https://arxiv.org/abs/2510.04374
  - DeepScholar-Bench https://arxiv.org/abs/2508.20033
