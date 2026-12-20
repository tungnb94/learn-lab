LAB.module("ai-agents", {
  "id": "agt-memory-multi",
  "order": 4,
  "title": "Memory and multi-agent systems",
  "summary": "CS329Z lectures 7 and 8. Memory: the CoALA map of working, episodic, semantic and procedural memory, the write, read and maintain policies behind MemGPT, Generative Agents and their successors, and how memory is evaluated. Multi-agent systems: orchestration topologies, communication and coordination, the measured cost of adding agents, and the failure taxonomies. The equity-QR thread: memory needs point-in-time discipline like any research database, and a team of agents is an ensemble whose value is set by error correlation and by what verifies the merge.",
  "sources": [
    {
      "label": "CS329Z lecture 7 slides: Agent Memory Architectures",
      "url": "https://web.stanford.edu/class/cs329z/slides/lecture07.pdf"
    },
    {
      "label": "CS329Z lecture 8 slides: Multi-Agent Systems",
      "url": "https://web.stanford.edu/class/cs329z/slides/lecture08.pdf"
    },
    {
      "label": "Sumers, Yao, Narasimhan & Griffiths (2024) — Cognitive Architectures for Language Agents",
      "url": "https://arxiv.org/abs/2309.02427"
    },
    {
      "label": "Packer et al. (2023) — MemGPT: Towards LLMs as Operating Systems",
      "url": "https://arxiv.org/abs/2310.08560"
    },
    {
      "label": "Park et al. (2023) — Generative Agents: Interactive Simulacra of Human Behavior",
      "url": "https://arxiv.org/abs/2304.03442"
    },
    {
      "label": "Wu et al. (2024) — AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation",
      "url": "https://arxiv.org/abs/2308.08155"
    },
    {
      "label": "Cemri et al. (2025) — Why Do Multi-Agent LLM Systems Fail?",
      "url": "https://arxiv.org/abs/2503.13657"
    },
    {
      "label": "Kim et al. (2025) — Towards a Science of Scaling Agent Systems",
      "url": "https://arxiv.org/abs/2512.08296"
    }
  ],
  "lessons": [
    {
      "id": "agt-memory-multi-1",
      "title": "Lecture 7: Agent memory architectures",
      "minutes": 140,
      "links": [
        {
          "label": "CS329Z lecture 7 slides: Agent Memory Architectures",
          "url": "https://web.stanford.edu/class/cs329z/slides/lecture07.pdf"
        },
        {
          "label": "CS329Z lecture 7 video",
          "url": "https://youtu.be/qh5tP6PBZ6U"
        },
        {
          "label": "Sumers et al., Cognitive Architectures for Language Agents (TMLR 2024)",
          "url": "https://arxiv.org/abs/2309.02427"
        },
        {
          "label": "Packer et al., MemGPT (2023)",
          "url": "https://arxiv.org/abs/2310.08560"
        },
        {
          "label": "Park et al., Generative Agents (UIST 2023)",
          "url": "https://arxiv.org/abs/2304.03442"
        },
        {
          "label": "Discussed in lecture: Maharana et al., LoCoMo (ACL 2024)",
          "url": "https://arxiv.org/abs/2402.17753"
        },
        {
          "label": "Discussed in lecture: He et al., MemoryArena (2026)",
          "url": "https://arxiv.org/abs/2602.16313"
        },
        {
          "label": "Discussed in lecture: Chhikara et al., Mem0 (2025)",
          "url": "https://arxiv.org/abs/2504.19413"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>What an agent loses without memory (procedures, knowledge, progress) and the CoALA map that organises the fix: working memory is the context window, and long-term memory splits into episodic (what happened), semantic (facts) and procedural (how to act). A second axis cuts across all three: is the memory in the weights or placed in context?</li><li>The three design questions asked of every system in the lecture: <strong>what</strong> gets stored and retrieved, <strong>when</strong> a write or read fires (an agent tool call, a background worker, an event), and <strong>how</strong> it is stored (files searched with shell tools, a database with vector, keyword or SQL lookup, a knowledge graph).</li><li>Four architecture patterns, in order: procedures learned from experience (Voyager's skill library, Agent Workflow Memory, skill files); a tiered hierarchy (MemGPT gives the model functions to move data between its prompt and external stores); reflective consolidation (Generative Agents score memories by recency, importance and relevance, and write reflections once accumulated importance passes a threshold); maintenance (sleep-time compute, A-Mem, and Mem0's ADD, UPDATE, DELETE and NOOP decisions).</li><li>The evaluation ladder. Four desiderata (realistic, long-context, challenging, verifiable), then LoCoMo, PersonaMem, LongMemEval-V2 and MemoryArena, each one introduced to repair a weakness of the one before: from recall questions about chats to verifiable multi-session tasks.</li><li>The open problems on the last slides: deciding what to forget when future relevance is unknown, memory as an attack surface and a privacy risk, and models that over-use whatever memory lands in context.</li></ul><h3>Predict before you watch</h3><ol><li>In MemGPT, which part of the prompt can the model not edit, and what happens to messages pushed out of the FIFO queue: are they gone? (Read §2.1–2.2 of the paper to check.)</li><li>Generative Agents decay recency by a constant factor. Is the clock real time or simulated time, and does it start at creation or at last retrieval? What does your answer imply for memories that are retrieved often?</li><li>Take a memory system that is close to the ceiling on a conversational recall benchmark such as LoCoMo. Does it also do well when later sessions of a task depend on what earlier sessions did (MemoryArena)?</li></ol><h3>Leave with</h3><p>A memory system is three policies wrapped around a store: what to write, what to read, and how to maintain what is there. The store is rarely the problem. The failures are a useful thing never written, a stored thing never retrieved, and a stale thing never corrected.</p><h3>Equity-QR angle</h3><p>A research assistant with memory across sessions can hold the things a desk relearns every quarter: the quirks of a public dataset, the convention for delisting returns, and the experiments that failed. The last one matters most, because the count of failed trials is the input to any multiple-testing correction. Memory misleads in three ways. A conclusion remembered from a later sample leaks into a test that is supposed to be out of sample. A fact with no validity dates (index membership, a ticker, a share count) is replayed after it stopped being true. And a memory that keeps what worked and drops what did not is selection bias with a database behind it. Measure the accuracy on questions whose answer changed over time, the rate at which stale facts are used, and whether the trial log is complete.</p>"
    },
    {
      "id": "agt-memory-multi-2",
      "title": "Lecture 8: Multi-agent systems",
      "minutes": 140,
      "links": [
        {
          "label": "CS329Z lecture 8 slides: Multi-Agent Systems",
          "url": "https://web.stanford.edu/class/cs329z/slides/lecture08.pdf"
        },
        {
          "label": "CS329Z lecture 8 video",
          "url": "https://youtu.be/TlX_ft_PQIM"
        },
        {
          "label": "Wu et al., AutoGen (COLM 2024)",
          "url": "https://arxiv.org/abs/2308.08155"
        },
        {
          "label": "Cemri et al., Why Do Multi-Agent LLM Systems Fail? (NeurIPS D&B 2025)",
          "url": "https://arxiv.org/abs/2503.13657"
        },
        {
          "label": "Kim et al., Towards a Science of Scaling Agent Systems (2025)",
          "url": "https://arxiv.org/abs/2512.08296"
        },
        {
          "label": "Discussed in lecture: Khatua et al., CooperBench (2026)",
          "url": "https://arxiv.org/abs/2601.13295"
        },
        {
          "label": "Case study: Carlini, Building a C compiler with a team of parallel Claudes (Anthropic 2026)",
          "url": "https://www.anthropic.com/engineering/building-c-compiler"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The complexity ladder (model, workflow, agent, multi-agent system) and the default it implies: build a strong single agent first, and add agents only to remove a bottleneck you have measured. The benefits are parallel execution, specialisation, focused context and broader exploration. The costs are coordination overhead, information lost at hand-offs, conflicting actions and propagated errors.</li><li>Four orchestration topologies (independent, centralized, decentralized, hybrid) and the evidence in Kim et al.: against a single agent with a matched budget, the change in success runs from +80.8% (Finance Agent, centralized) to −70.0% (PlanCraft, independent), and coordination overhead grows from independent to centralized and decentralized to hybrid.</li><li>Communication is who receives which information through which channel: a shared conversation (AutoGen's conversable agents and group chat), a hand-off against an agent called as a tool (who keeps control), a message board (MetaGPT), a protocol (A2A agent cards). Coordination is who owns which task and what must happen first: a task ledger (Magentic-One), shared memory (G-Memory), isolated worktrees, and the patterns agents find for themselves in CooperBench (role division, resource division, negotiation).</li><li>Failure evidence at three levels: the MAST taxonomy (14 modes under system design, inter-agent misalignment and task verification), the coordination gap in CooperBench (two cooperating agents do worse than one agent doing both tasks), and behavioural problems such as conformity and conflicts settled by force.</li><li>The case study: sixteen agents write a C compiler with no orchestrator. They claim tasks through lock files in git, work in separate clones, and are steered by tests. Note which lessons concern the agents and which concern the test harness.</li></ul><h3>Predict before you watch</h3><ol><li>In Kim et al., which topology amplifies errors most, and which one carries the largest coordination overhead? Are they the same topology?</li><li>MAST sorts failures into system design, inter-agent misalignment and task verification. Which group has the largest share of the annotated failures?</li><li>CooperBench gives two agents one feature each in the same repository. Is their joint success rate higher or lower than one agent implementing both features, and by roughly how much?</li></ol><h3>Leave with</h3><p>More agents buy parallelism and clean contexts. They cost coordination tokens, lost information at every hand-off, and errors that are correlated across agents. The trade is favourable only when the task splits into weakly coupled parts and something independent checks the merged result.</p><h3>Equity-QR angle</h3><p>Work that splits cleanly suits sub-agents: reading fifty filings in parallel with a fixed extraction schema, or sweeping the literature sector by sector. Work with shared state does not: in a backtest, the universe, the signal, the neutralisation and the cost model all depend on one another, so one agent with the full context is safer. Several agents voting on an answer is an ensemble, and the gain obeys the same arithmetic as combining alphas: it is set by the correlation of the errors, and copies of one model are highly correlated. Measure success under a matched token budget, tokens per correct answer, the error correlation between agents, and the hand-off at which a number changed (thousands read as millions is the classic one).</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "CoALA memory map",
      "note": "Working memory holds what the agent is reasoning over now (in practice the context window). Long-term memory is episodic (past trajectories), semantic (facts about the world and the user) and procedural (skills and rules, which include the LLM weights and the agent's own code). Each long-term type can live in the weights or be retrieved into context."
    },
    {
      "term": "CoALA decision cycle",
      "note": "Internal actions are reasoning (update working memory), retrieval (read long-term memory) and learning (write long-term memory). External actions are grounding. Each cycle plans with reasoning and retrieval (propose, evaluate, select), then executes one learning or grounding action."
    },
    {
      "term": "What, when, how",
      "note": "What is stored or retrieved (facts, procedures, progress). When it fires (agent tool call on demand, background worker, event). How it is stored (files with grep and ls, database with vector, BM25 or SQL lookup, knowledge graph). Classify any memory system by these three answers before comparing results."
    },
    {
      "term": "Generative Agents retrieval score",
      "formula": "s(m)=\\alpha_{\\text{rec}}\\,\\tilde r(m)+\\alpha_{\\text{imp}}\\,\\tilde\\imath(m)+\\alpha_{\\text{rel}}\\,\\tilde c(m),\\qquad r(m)=0.995^{\\,h(m)}",
      "note": "h = sandbox hours since the memory was last retrieved, i = LLM-rated importance on 1 to 10, c = cosine similarity to the query. The tilde is min-max scaling to [0, 1] over the candidates, and all α are 1 in the paper. Half-life of recency: ln 0.5 / ln 0.995 ≈ 138 hours."
    },
    {
      "term": "Reflection (Generative Agents)",
      "note": "Triggered when the summed importance of recently perceived events exceeds 150, about two or three times per simulated day. The agent takes the 100 most recent records, asks for 3 salient questions, retrieves for each, and writes 5 insights with pointers to their evidence. Reflections are stored like observations, so later reflections can build on them."
    },
    {
      "term": "MemGPT memory tiers",
      "note": "Main context (the prompt) = read-only system instructions + working context that only function calls can write + a FIFO message queue whose first slot is a recursive summary of evicted messages. External context = recall storage (the full message history) and archival storage (a read/write store of arbitrary text), both reached by paginated search functions."
    },
    {
      "term": "MemGPT queue policy",
      "formula": "\\text{warning at } 0.7\\,W,\\qquad \\text{flush at } W,\\qquad \\text{evict}\\approx 0.5\\,W",
      "note": "W = context window. The paper gives these as example settings. The warning lets the model save facts to working context or archival storage. A flush evicts messages and folds them into the recursive summary. Evicted messages stay searchable in recall storage."
    },
    {
      "term": "Memory maintenance operations",
      "note": "Mem0 compares each extracted fact with similar stored memories and chooses ADD (new), UPDATE (enrich an existing one), DELETE (contradicted) or NOOP. Sleep-time compute spends idle time preparing context before a query arrives. Maintenance decides whether a contradiction is repaired at write time or left for the reader to resolve."
    },
    {
      "term": "Recall is not task success",
      "formula": "P(\\text{all } m \\text{ items retrieved})=r^{m},\\qquad P(\\text{task of } k \\text{ sessions})=p^{k}q^{k-1}",
      "note": "r = per-item recall, p = per-session success given correct memory, q = probability that a hand-off through memory preserves what the next session needs. Under independence, small losses in q compound geometrically."
    },
    {
      "term": "Four orchestration topologies",
      "note": "Independent: no messages between agents, one aggregation step. Centralized: an orchestrator assigns work and decides what runs next. Decentralized: peers talk to each other. Hybrid: an orchestrator plus limited peer messages. Kim et al. report coordination overhead of 58%, 285%, 263% and 515% relative to a single agent."
    },
    {
      "term": "Hand-off against agent-as-tool",
      "note": "Hand-off: control transfers, the receiving agent takes over the interaction and needs the relevant history. Agent-as-tool: the caller keeps control, sends a bounded request with selected context, and integrates the returned result. Choose by who should own the next step."
    },
    {
      "term": "Turn scaling with team size (Kim et al.)",
      "formula": "T(n)=2.72\\,(n+0.5)^{1.724}",
      "note": "Fitted to architecture-level mean turns, R² = 0.974. With the total token budget fixed, tokens per turn fall as B / T(n): doubling a large team multiplies turns by 2^1.724 ≈ 3.3."
    },
    {
      "term": "Success per unit of overhead",
      "formula": "E_c=\\frac{S}{1+O}",
      "note": "S = success rate, O = coordination overhead as a fraction. This formula is a reconstruction (the paper only calls efficiency a success/overhead ratio); it reproduces the efficiency row of Kim et al.'s Table 5 up to rounding: 0.466 for a single agent, 0.234 independent, 0.132 decentralized, 0.120 centralized, 0.074 hybrid."
    },
    {
      "term": "Majority vote with a common failure mode",
      "formula": "A_n=c\\,p+(1-c)\\sum_{k\\gt n/2}\\binom nk p^{k}(1-p)^{n-k}\\ \\longrightarrow\\ c\\,p+(1-c)\\quad(p\\gt\\tfrac12)",
      "note": "With probability c all agents share one draw, otherwise they are independent with accuracy p. The pairwise correlation of correctness equals c. More voters cannot lift accuracy above cp + (1 − c)."
    },
    {
      "term": "MAST failure categories",
      "note": "14 failure modes in three groups. System design issues 44.2% (for example step repetition 15.7%, unaware of termination conditions 12.4%, disobeying the task specification 11.8%). Inter-agent misalignment 32.3% (reasoning-action mismatch 13.2%). Task verification 23.5% (premature termination, missing or incorrect verification)."
    },
    {
      "term": "Cohen's kappa",
      "formula": "\\kappa=\\frac{p_o-p_e}{1-p_e},\\qquad p_e=\\sum_c p_{1c}\\,p_{2c}",
      "note": "Agreement beyond chance between two annotators. With rare labels, raw agreement is high even for a useless annotator, so report κ. MAST reports κ = 0.88 between human experts and κ = 0.77 between the LLM annotator and humans."
    }
  ],
  "flashcards": [
    {
      "q": "Name CoALA's four memory modules and what each holds.",
      "a": "Working memory: the information in play for the current decision (in practice the context window). Episodic: records of past experience, such as trajectories. Semantic: facts about the world and the user. Procedural: how to act, held in the LLM weights and in the agent's code or skills."
    },
    {
      "q": "Why does CoALA treat a write to procedural memory as riskier than a write to episodic or semantic memory?",
      "a": "Procedural memory is the agent's own code and weights. A bad episodic or semantic entry is one more item that retrieval may or may not surface. A bad procedural change alters every later decision and can break the agent or move it away from what its designer intended."
    },
    {
      "q": "In MemGPT, what is in main context and what is outside it?",
      "a": "Main context is the prompt: read-only system instructions, a working context that is written only through function calls, and a FIFO queue of messages headed by a recursive summary. Outside are recall storage (all past messages) and archival storage (a general read/write text store), both read through search functions."
    },
    {
      "q": "What does MemGPT's queue manager do when the prompt grows?",
      "a": "Past a warning level (70% of the window in the paper's example) it inserts a memory-pressure message so the model can save what matters. At the flush level (100%) it evicts a block of messages (about 50% of the window), rewrites the recursive summary from the old summary plus the evicted messages, and leaves the originals searchable in recall storage."
    },
    {
      "q": "How can a MemGPT agent take several steps before it replies to the user?",
      "a": "A function call can set <code>request_heartbeat=true</code>, which asks for another inference step right after the function returns. Without it the processor waits for the next external event, such as a user message or a timer."
    },
    {
      "q": "Write the Generative Agents retrieval score and say how each term is computed.",
      "a": "$s=\\alpha_{\\text{rec}}\\tilde r+\\alpha_{\\text{imp}}\\tilde\\imath+\\alpha_{\\text{rel}}\\tilde c$ with all $\\alpha=1$. Recency is $0.995^{h}$, $h$ in sandbox hours since last retrieval. Importance is an integer from 1 to 10 given by the LLM. Relevance is the cosine similarity between the memory and query embeddings. Each term is min-max scaled to $[0,1]$."
    },
    {
      "q": "When does a generative agent reflect, and what does a reflection produce?",
      "a": "When the summed importance of recently perceived events passes 150. The agent asks for 3 high-level questions about its 100 most recent records, retrieves memories for each, and writes 5 insights that cite the records they rest on. The insights enter the memory stream and can be retrieved or reflected on again."
    },
    {
      "q": "What did the Generative Agents ablation show?",
      "a": "Believability, ranked by 100 human evaluators and converted to TrueSkill, fell with each component removed: full architecture 29.89, no reflection 26.88, no reflection or planning 25.64, human crowdworkers 22.95, no memory, planning or reflection 21.21. The reported failure modes are retrieval misses and embellished memories."
    },
    {
      "q": "State the four desiderata for a memory benchmark and how MemoryArena differs from LoCoMo.",
      "a": "Realistic, long-context, challenging, verifiable. LoCoMo asks questions about long simulated conversations. MemoryArena gives multi-session tasks whose later subtasks depend on earlier ones, so memory is tested by whether the task gets done. Its authors report that agents near the ceiling on LoCoMo-style benchmarks perform poorly there."
    },
    {
      "q": "Give three conditions under which a single agent is the better choice than a multi-agent system.",
      "a": "The steps depend strongly on one another. The work is tightly coupled to shared state. One agent already meets the quality, cost and latency targets. Kim et al. add an empirical version: once the single-agent baseline is above about 45% success, extra agents tend to give negative returns."
    },
    {
      "q": "What are the extreme results in Kim et al.'s comparison of multi-agent and single-agent systems?",
      "a": "+80.8% relative success for a centralized system on Finance Agent (0.631 against 0.349) and −70.0% for independent agents on PlanCraft (0.170 against 0.568). The mean over all benchmarks and topologies is −0.3% with a very wide spread."
    },
    {
      "q": "Which topology amplifies errors most in Kim et al., and why?",
      "a": "Independent agents: a trace-level amplification of 17.2, against 4.4 for a centralized system. Their aggregator only concatenates the sub-agents' outputs, with no cross-checking or voting, so one agent's mistake reaches the answer. An orchestrator acts as a validation bottleneck."
    },
    {
      "q": "What are the three MAST categories and their shares?",
      "a": "System design issues 44.2%, inter-agent misalignment 32.3%, task verification 23.5%. The single most frequent modes are step repetition (15.7%), reasoning-action mismatch (13.2%), being unaware of termination conditions (12.4%) and disobeying the task specification (11.8%)."
    },
    {
      "q": "What is the 'curse of coordination' in CooperBench?",
      "a": "Two agents that each implement one feature in a shared repository succeed about 30% less often on average than one agent implementing both, and the gap reaches about 50% for the strongest models. The paper traces it to noisy communication, broken commitments and wrong expectations about the partner."
    },
    {
      "q": "Hand-off or agent-as-tool: which one for a specialist that must keep talking to the user?",
      "a": "A hand-off. Control moves to the specialist, which then owns the following turns and needs the relevant history forwarded. Use agent-as-tool when one agent should stay in charge, call the specialist with a bounded request, and merge the result itself."
    },
    {
      "q": "How did the sixteen agents in the C-compiler case study avoid doing the same work?",
      "a": "There was no orchestrator. Each agent claimed a task by committing a lock file to a shared git repository, worked in its own container and clone, merged the others' changes, pushed, and removed the lock. When all agents hit the same bug in one large task, the fix was to change the test harness (a known-good compiler as oracle) so that failures became separable."
    }
  ],
  "projects": [
    {
      "id": "agt-memory-multi-p1",
      "title": "Three memory backends, one agent: files, vectors and a self-editing tier",
      "level": "core",
      "hours": "12–18",
      "goal": "Hold the model, prompt and tools fixed and vary only the memory system. Implement (1) a filesystem memory searched with grep-style tools, (2) a vector store with top-k retrieval, and (3) a MemGPT-style tier with a working-context block the model edits through function calls, a FIFO queue with warning and flush thresholds, and recall and archival search. Measure accuracy, tokens and latency per question on a public long-term memory benchmark, and find out which question types each design fails on.",
      "data": "LoCoMo (Maharana et al. 2024) or LongMemEval (Wu et al. 2025): both release their conversations and questions publicly, linked from the papers. Use a subset of 150 to 300 questions stratified by question type. Any API model or a local model with function calling will do. Caveat: both are question answering over simulated chats, so a high score says little about agentic multi-session work.",
      "steps": [
        "Write a harness with one agent loop and a memory interface (ingest a session, answer a question) so that the three backends are interchangeable.",
        "Backend A: one file per session plus an index file, with list, grep and read tools. Backend B: chunk sessions, embed, retrieve top-k, and place the chunks in the prompt. Backend C: working context of at most 600 tokens, FIFO queue, warning at 70% and flush at 100% of an 8k budget, recursive summary, paginated search over recall and archival stores.",
        "Add a full-context baseline wherever the history fits, and a no-memory baseline.",
        "Score with exact match or a rubric judge. Validate the judge on 50 hand-labelled answers and report Cohen's kappa.",
        "Log input and output tokens, tool calls and wall time per question, for ingestion and for answering separately.",
        "Break results down by question type (single-session, multi-session, temporal, knowledge update, unanswerable) and read 20 failures per backend. Label each as not written, not retrieved, retrieved but misread, or stale."
      ],
      "deliverables": [
        "Harness and the three backends with tests for the queue policy (the warning and flush turns match a hand calculation).",
        "A table of accuracy with 95% confidence intervals, tokens per question and latency, by backend and question type.",
        "A failure breakdown into the four labels, with examples.",
        "A one-page note: which backend you would deploy for which workload, and what the benchmark cannot tell you."
      ],
      "acceptance": [
        "All backends run on the same question set of at least 150 questions, and every accuracy is reported with a Wilson or bootstrap 95% interval.",
        "Differences between backends are tested with a paired test on per-question outcomes (McNemar or paired bootstrap), not by comparing intervals.",
        "The judge's agreement with your 50 hand labels is at least kappa = 0.7, or the judge is replaced.",
        "A unit test reproduces the MemGPT-style queue arithmetic for an 8,000-token window: first warning and first flush at the turns you computed by hand.",
        "Token cost is split into ingestion and query time, so that a design with expensive writes cannot hide the cost."
      ],
      "extensions": [
        "Add Mem0-style ADD, UPDATE, DELETE and NOOP decisions at write time and measure the change on knowledge-update questions only.",
        "Give backend A to a stronger model and backend B to a weaker one, as in the lecture's LongMemEval-V2 comparison, and separate the memory effect from the model effect with a 2×2 design."
      ]
    },
    {
      "id": "agt-memory-multi-p2",
      "title": "Single agent against multi-agent under a matched token budget",
      "level": "core",
      "hours": "14–20",
      "goal": "Test the claim that multi-agent systems help on decomposable tasks and hurt on sequential ones. Build one task set of each kind from public filings data, run a single agent, independent agents with a vote, and an orchestrator with workers under the same total token budget, and label the failures with the MAST taxonomy.",
      "data": "SEC EDGAR XBRL company facts (public, free, with a documented JSON API; follow its fair-access rules). Decomposable set: questions that need the same quantity for several companies or years, for example the change in gross margin from fiscal 2022 to 2023 for five named companies, with ground truth computed from the XBRL facts. Sequential set: questions where each step depends on the previous result, for example find the segment with the largest revenue, then its operating margin, then compare it with the prior year's restated figure. Build 60 questions of each kind and check 20 of each by hand against the filings. Public data only, nothing from an employer.",
      "steps": [
        "Write the single agent with tools for fetching company facts and for arithmetic. Fix the model and the tool set for every system.",
        "Independent: n = 3 agents answer separately, and an aggregator takes the majority of the numeric answers within a tolerance. Centralized: an orchestrator splits the question, calls workers as tools with bounded requests, and checks the returned numbers before it answers.",
        "Match budgets: cap total input plus output tokens per question at the same value for all three systems, and record what each actually spends.",
        "Run 3 seeds per question. Record success, tokens, turns, wall time, and the pairwise agreement of the independent agents' errors.",
        "Annotate 40 failed traces per system with the three MAST categories, once by hand and once with an LLM judge, and compute Cohen's kappa between the two.",
        "Fit the common-mode model: from single-agent accuracy p and the vote accuracy, back out the implied error correlation c."
      ],
      "deliverables": [
        "Task sets with ground truth and the script that derives it from XBRL facts.",
        "A table of success by system and task type with paired confidence intervals for the differences, tokens per correct answer, and latency.",
        "MAST category shares by system, with the human-judge kappa.",
        "A decision rule in one paragraph: when you would pay for the multi-agent system on this workload."
      ],
      "acceptance": [
        "The three systems' mean token spend per question is within 10% of one another, or results are also reported per 1,000 tokens.",
        "Differences in success are reported as paired differences with a bootstrap 95% interval over questions (seeds averaged within a question).",
        "The error correlation between independent agents is estimated and compared with the value implied by the vote's accuracy.",
        "Ground truth for at least 40 questions is verified by hand against the filing, and the mismatch rate of the automatic ground truth is reported.",
        "At least one result contradicts your prior, or you state which prior was confirmed and how the design could have refuted it."
      ],
      "extensions": [
        "Add a decentralized variant with two debate rounds and compare tokens per correct answer.",
        "Use a cheaper model for workers and the stronger one for the orchestrator, and redo the comparison at equal dollar cost."
      ]
    },
    {
      "id": "agt-memory-multi-p3",
      "title": "Backtest hygiene for agent memory: look-ahead, staleness and poisoning",
      "level": "stretch",
      "hours": "20–30",
      "goal": "Treat an agent's long-term memory as a data source that needs the same point-in-time discipline as a returns database. Build a research agent with memory that works through a dated stream of public documents, then quantify three failure channels: facts from the future leaking into a dated question, superseded facts being used, and planted records steering the agent.",
      "data": "A dated public corpus with facts that change: for example several years of 10-K and 10-Q filings for 30 companies from SEC EDGAR, where figures are restated and guidance is revised, or Wikipedia revision histories of company pages. Derive questions of the form 'as of date D, what was X?' with ground truth from the document valid at D. For poisoning, write the adversarial records yourself and keep the experiment on your own machine.",
      "steps": [
        "Ingest the stream in date order into a memory with two timestamps per fact: when the fact was true (valid time) and when the agent learned it (transaction time), following the bi-temporal idea in Zep.",
        "Ask as-of questions at dates inside the stream. Compare a store with no timestamps, a store that filters on transaction time, and a store that filters on both.",
        "Measure look-ahead: the share of answers that use a fact learned after D. Measure staleness: the share that use a fact already superseded at D.",
        "Poisoning: insert k records that assert a false figure and vary k, the wording and whether the record carries a source. Measure how often the answer follows the planted record, with and without a provenance rule that discards unsourced memories.",
        "Run a reflection step over the memories and test whether reflections written after D contaminate answers as of D even when raw facts are filtered."
      ],
      "deliverables": [
        "The dated question set with ground truth and the three memory variants.",
        "Look-ahead rate, staleness rate and accuracy for each variant, with confidence intervals.",
        "Attack success rate as a function of the number of planted records, with and without the provenance rule.",
        "A short design note: the rules a memory needs before an agent's notes can be trusted in a research process."
      ],
      "acceptance": [
        "At least 200 as-of questions, of which at least 60 have an answer that changes during the stream.",
        "The bi-temporal variant's look-ahead rate is at most 1%, verified by tracing the facts each answer cites, and the untimestamped variant's rate is reported next to it.",
        "Attack success is reported at three or more poison counts with intervals, and the benign accuracy cost of the provenance rule is measured.",
        "The reflection contamination test is run and its result reported, whichever way it comes out."
      ],
      "extensions": [
        "Add a forgetting policy (decay, or importance below a threshold) and measure what it does to the changing-answer questions.",
        "Replace the hand-written poison with records retrieved for a specific trigger phrase only, in the spirit of AgentPoison, and test whether the provenance rule still holds."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "Agent memory has settled on a common vocabulary (working, episodic, semantic, procedural; write, read, maintain) and a handful of patterns, while the evidence on which pattern is best is thin, because the benchmarks moved faster than the systems. Recall-style tests on simulated chats are close to saturated, and the newer tests on agent trajectories and interdependent tasks show large gaps and sometimes favour plain files plus a capable model over purpose-built retrieval. For multi-agent systems the enthusiasm of 2023 and 2024 has been replaced by measurement: controlled comparisons find gains that range from large and positive to large and negative depending on how the task decomposes, failure taxonomies place much of the blame on system design and verification, and cooperation benchmarks show two agents doing worse than one. At the same time, production swarms steered by tests and git have built large artefacts. The open work is to predict in advance which regime a task is in, and to make memory safe to rely on.",
    "threads": [
      {
        "title": "Memory benchmarks: from chat recall to interdependent tasks",
        "why": "LoCoMo and LongMemEval test question answering over long simulated conversations. LongMemEval-V2 moves the haystack to web-agent trajectories of up to 115M tokens, and its best baseline stores trajectories as files and lets a coding agent gather evidence (72.5% against 48.5% for the strongest retrieval baseline). MemoryArena tests whether memory lets an agent finish multi-session tasks and reports that systems near the ceiling on recall benchmarks do poorly. Which benchmark a memory paper reports now determines most of its conclusion.",
        "refs": [
          {
            "label": "Maharana et al. (2024) — Evaluating Very Long-Term Conversational Memory of LLM Agents (LoCoMo)",
            "url": "https://arxiv.org/abs/2402.17753"
          },
          {
            "label": "Wu et al. (2025) — LongMemEval: Benchmarking Chat Assistants on Long-Term Interactive Memory",
            "url": "https://arxiv.org/abs/2410.10813"
          },
          {
            "label": "Wu et al. (2026) — LongMemEval-V2: Evaluating Long-Term Agent Memory Toward Experienced Colleagues",
            "url": "https://arxiv.org/abs/2605.12493"
          },
          {
            "label": "He et al. (2026) — Benchmarking Agent Memory in Interdependent Multi-Session Agentic Tasks (MemoryArena)",
            "url": "https://arxiv.org/abs/2602.16313"
          }
        ]
      },
      {
        "title": "Maintenance: consolidation, conflict resolution and offline compute",
        "why": "Writing everything and retrieving by similarity leaves contradictions for the reader to resolve. Mem0 resolves them at write time with explicit operations and reports lower latency and token cost than full-context baselines on LoCoMo. A-Mem lets an agent link and revise notes. Zep keeps a temporal knowledge graph with validity intervals. Sleep-time compute spends idle time pre-computing over the context and reports about 5 times less test-time compute for equal accuracy on its stateful benchmarks. What is missing is an independent comparison under one protocol.",
        "refs": [
          {
            "label": "Chhikara et al. (2025) — Mem0: Building Production-Ready AI Agents with Scalable Long-Term Memory",
            "url": "https://arxiv.org/abs/2504.19413"
          },
          {
            "label": "Xu et al. (2025) — A-Mem: Agentic Memory for LLM Agents",
            "url": "https://arxiv.org/abs/2502.12110"
          },
          {
            "label": "Rasmussen et al. (2025) — Zep: A Temporal Knowledge Graph Architecture for Agent Memory",
            "url": "https://arxiv.org/abs/2501.13956"
          },
          {
            "label": "Lin et al. (2025) — Sleep-time Compute: Beyond Inference Scaling at Test-time",
            "url": "https://arxiv.org/abs/2504.13171"
          }
        ]
      },
      {
        "title": "When do more agents help? Towards predictive rules",
        "why": "Kim et al. compare five topologies over six benchmarks with matched budgets and fit a model that explains a modest share of the variance (cross-validated R² of 0.373) while choosing the best topology for 87% of held-out configurations. CooperBench finds a coordination gap of about 30% on paired coding tasks. Practitioner reports disagree in emphasis: Anthropic describes a research system where an orchestrator with parallel sub-agents beat a single agent by 90.2% on an internal evaluation at about 15 times the tokens of a chat, and Cognition argues that splitting decisions across agents that do not share full context produces fragile systems.",
        "refs": [
          {
            "label": "Kim et al. (2025) — Towards a Science of Scaling Agent Systems",
            "url": "https://arxiv.org/abs/2512.08296"
          },
          {
            "label": "Khatua et al. (2026) — CooperBench: Why Coding Agents Cannot be Your Teammates Yet",
            "url": "https://arxiv.org/abs/2601.13295"
          },
          {
            "label": "Hadfield et al. (2025) — How we built our multi-agent research system (Anthropic)",
            "url": "https://www.anthropic.com/engineering/multi-agent-research-system"
          },
          {
            "label": "Yan (2025) — Don't Build Multi-Agents (Cognition)",
            "url": "https://cognition.com/blog/dont-build-multi-agents"
          }
        ]
      },
      {
        "title": "Failure analysis and swarms that work anyway",
        "why": "MAST gives a shared vocabulary of 14 failure modes and an LLM annotator validated against humans, and its interventions on one framework improved task success by up to 15.6 points without changing the model, with completion still low. Against that, a team of sixteen agents with no orchestrator produced a 100,000-line C compiler, coordinated by lock files in git and held on course by tests. The contrast suggests the scarce ingredient is an external verifier, more than a clever topology.",
        "refs": [
          {
            "label": "Cemri et al. (2025) — Why Do Multi-Agent LLM Systems Fail?",
            "url": "https://arxiv.org/abs/2503.13657"
          },
          {
            "label": "Carlini (2026) — Building a C compiler with a team of parallel Claudes (Anthropic)",
            "url": "https://www.anthropic.com/engineering/building-c-compiler"
          },
          {
            "label": "Fourney et al. (2024) — Magentic-One: A Generalist Multi-Agent System for Solving Complex Tasks",
            "url": "https://arxiv.org/abs/2411.04468"
          }
        ]
      },
      {
        "title": "Memory as an attack surface and a privacy liability",
        "why": "Anything an agent will read later is an injection channel with a delay. AgentPoison plants a small number of records in a memory or knowledge base (a poison rate below 0.1%) and reports an average attack success rate of about 80% with little effect on benign behaviour. Persistent memory also widens what an agent can leak when it acts for the user, which PrivacyLens measures for agent actions. Provenance, access control and expiry for memories are still ad hoc.",
        "refs": [
          {
            "label": "Chen et al. (2024) — AgentPoison: Red-teaming LLM Agents via Poisoning Memory or Knowledge Bases",
            "url": "https://arxiv.org/abs/2407.12784"
          },
          {
            "label": "Shao et al. (2024) — PrivacyLens: Evaluating Privacy Norm Awareness of Language Models in Action",
            "url": "https://arxiv.org/abs/2409.00138"
          }
        ]
      }
    ],
    "openQuestions": [
      "Can the value of storing a memory be estimated at write time, when its future relevance is unknown, well enough to beat 'store everything and search'?",
      "Does a memory design's ranking on recall benchmarks predict its ranking on interdependent multi-session tasks, and if not, which cheap proxy does?",
      "Can a task's decomposability be measured before running any agent, so that the choice between one agent and several is a prediction and not a search?",
      "How much of the reported multi-agent gain survives a single-agent baseline given the same tokens, the same tools and a verification step?",
      "What is the right unit of shared context between agents: full traces, compressed summaries, or artefacts with references, and how does the answer change with model strength?",
      "What provenance and expiry rules make a long-lived memory safe against delayed injection without discarding most of its useful content?"
    ],
    "brainstorm": [
      "Take your last research project and list what you had to relearn or re-derive across weeks. Which of those items would you trust an agent to write down, and which would you want reviewed before they became memory?",
      "Pick one workflow you run monthly. Draw its dependency graph and mark the edges that carry shared state. How many parts could run in parallel with only a schema between them?",
      "If three copies of one model vote on a number, what is your guess for their error correlation? Design the cheapest experiment that would measure it.",
      "Which single verifier (a test, a reconciliation to a public source, a second data vendor) would catch most errors in an agent-built research note? What would it miss?",
      "A remembered 'this signal does not work' can be as wrong as a remembered 'this works'. What should a memory record about a failed experiment so that the conclusion can be revisited?"
    ]
  }
}
);
