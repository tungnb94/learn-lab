LAB.extend("agt-memory-multi", {
  "questions": [
    {
      "id": "agt-memory-multi-q1",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>Generative Agents retrieve from the memory stream with the score</p>$$s(m)=\\alpha_{\\text{rec}}\\,\\tilde r(m)+\\alpha_{\\text{imp}}\\,\\tilde\\imath(m)+\\alpha_{\\text{rel}}\\,\\tilde c(m),$$<p>where recency is $0.995^{h}$ with $h$ the sandbox hours since the memory was last retrieved, importance is an integer from 1 to 10 assigned by the language model when the memory is created, relevance is the cosine similarity to the query, each term is min-max scaled to $[0,1]$, and all weights are 1.</p><ol><li>Treat the score as a ranking model. State what each design choice assumes about which memories will be useful, and name a workload where the assumption fails.</li><li>Min-max scaling is computed over the candidates. Show what this does to the ranking when the candidate set changes, and to the meaning of the weights.</li><li>Importance is rated once, at write time, without knowledge of future queries. Recency is refreshed by retrieval. Describe the feedback loop these two choices create over a long run.</li><li>The paper's evidence for the architecture is a believability ranking by human evaluators over ablations of whole components. What does that evidence support about the retrieval score itself, and what experiment would test the score directly?</li></ol>",
      "whyItMatters": "This additive three-term score is the default in many agent memory libraries. Knowing which of its properties are design and which are accident tells you what to change first when retrieval fails on your own workload.",
      "hints": [
        "Ask what a relevance-only retriever would return, and what each added term changes. Then ask who chose the exchange rate between the terms.",
        "Add one very old memory to a candidate set and recompute the scaled recency of the others. Which pairwise comparisons can flip?",
        "The ablations remove observation, reflection and planning. None of them replaces the three-term score with a one-term score."
      ],
      "keyPoints": [
        "The score assumes usefulness is additive and that one unit of scaled recency trades one-for-one with one unit of scaled importance or relevance. Recency suits a simulation of daily life, where the last hours matter. It fails for reference knowledge that is rarely needed but must not fade (a data convention, a constraint stated once).",
        "Min-max scaling makes every score depend on the extremes of the candidate set, so the ranking of two memories can flip when a third, low-scoring memory is added or removed (independence of irrelevant alternatives fails). Weights of 1 are then not comparable across queries: the effective weight of a term is inversely related to its range in the current set.",
        "Feedback loop: retrieval resets the recency clock, so memories that are retrieved stay retrievable and the rest decay with a half-life near 138 sandbox hours. Importance is fixed at write time by a model that cannot see future tasks. Over a long run the store concentrates on an early-popular subset, and a memory that was rated low and never matched a query is effectively lost without being deleted.",
        "The human study shows that the full architecture is ranked as more believable than versions without reflection, planning or memory. It does not isolate the score: no condition compares the three-term score with relevance only, with different weights, or with a fixed-scale normalisation.",
        "A direct test: hold the memory stream fixed, label for a set of queries which memories are needed, and compare retrieval variants on recall@k and on downstream answer accuracy, including variants with fixed scales and with learned weights."
      ],
      "followUps": [
        "Replace min-max scaling with fixed scales (recency as is, importance divided by 10, cosine as is). Which undesirable property disappears, and what new problem appears when the cosine similarities of one embedding model all lie in a narrow band?",
        "Reflections are stored in the same stream with their own importance scores. What happens to the share of reflections among retrieved items as the simulation runs, and is that desirable?"
      ],
      "source": {
        "label": "Park et al. (2023), Generative Agents, §4.1 (memory and retrieval) and §6 (controlled evaluation)",
        "url": "https://arxiv.org/abs/2304.03442",
        "relation": "adapted from"
      }
    },
    {
      "id": "agt-memory-multi-q2",
      "type": "derive",
      "difficulty": 2,
      "prompt": "<p>MAST's third category is task verification, and the paper argues that a verifier helps but is not sufficient. Make this quantitative. A worker agent produces a correct output with probability $p$ on each independent attempt. A verifier accepts a correct output with probability $a$ and accepts an incorrect output with probability $b$. A rejected output triggers a new attempt, up to $R$ attempts. If all $R$ are rejected, the last one is returned.</p><ol><li>Derive the probability that an accepted output is correct, and the acceptance rate per attempt.</li><li>Derive the probability $P_R$ that the returned output is correct, and its limit as $R\\to\\infty$. Derive the expected number of attempts.</li><li>Show that the loop improves on a single attempt if and only if $a\\gt b$, and that a verifier with $a=b$ changes nothing except cost.</li><li>Evaluate for $p=0.6$, $a=0.9$, $b=0.2$ and $R=1,2,3,5,\\infty$. Then explain which MAST failure modes correspond to a large $b$ and to a small $a$, and why a verifier built from the same model as the worker tends to have a large $b$.</li></ol>",
      "whyItMatters": "Adding a reviewer agent is the most common multi-agent pattern. Its value is fixed by two numbers that are almost never measured: how often the reviewer passes wrong work and how often it blocks correct work.",
      "hints": [
        "Per attempt, the acceptance probability is $\\rho=pa+(1-p)b$. Apply Bayes' rule to the accepted outputs.",
        "The number of attempts is geometric, truncated at $R$. Sum the cases 'accepted at attempt $k$' and add the fallback after $R$ rejections.",
        "For the last part: $b$ is the probability of passing an error, which is what incomplete or incorrect verification means. A verifier that shares the worker's blind spots finds the same wrong answer plausible."
      ],
      "keyPoints": [
        "Acceptance rate $\\rho=pa+(1-p)b$ and $P(\\text{correct}\\mid\\text{accepted})=pa/\\rho$. This exceeds $p$ exactly when $a\\gt b$.",
        "$P_R=\\dfrac{pa}{\\rho}\\,(1-(1-\\rho)^R)+(1-\\rho)^{R-1}\\,p(1-a)$, which tends to $pa/\\rho$. Expected attempts: $(1-(1-\\rho)^R)/\\rho$, tending to $1/\\rho$.",
        "For $R=1$ the formula returns $p$. $P_R-p$ has the sign of $a-b$, and with $a=b$ acceptance is independent of correctness, so the output distribution is unchanged while the expected cost rises to $1/\\rho$ attempts plus the verifier calls.",
        "Numbers for $p=0.6$, $a=0.9$, $b=0.2$: $\\rho=0.62$, and $P_R=0.600,\\ 0.768,\\ 0.832,\\ 0.865$ for $R=1,2,3,5$, with limit $0.871$ and expected attempts $1.00,\\ 1.38,\\ 1.52,\\ 1.60$, limit $1.61$. The ceiling is set by $b$: no number of retries lifts accuracy above $pa/\\rho$.",
        "A large $b$ is MAST's 'no or incomplete verification' and 'incorrect verification' (superficial checks such as 'does it compile'). A small $a$ blocks correct work and shows up as step repetition or failure to terminate. A same-model verifier has errors correlated with the worker's, which raises $b$ on exactly the outputs that are wrong. External checks (tests, a second data source) lower $b$ without that correlation."
      ],
      "followUps": [
        "Let the attempts be positively correlated: after a wrong attempt, the next attempt is wrong with probability higher than $1-p$. How does the ceiling change, and what does that say about retrying with the same prompt?",
        "Price a worker attempt at $c_w$ tokens and a verification at $c_v$. For what values of $a$ and $b$ is the verifier loop cheaper per correct output than majority voting over three workers?"
      ],
      "source": {
        "label": "Cemri et al. (2025), Why Do Multi-Agent LLM Systems Fail?, §4 (FC3, task verification, and the insight that multi-level verification is needed)",
        "url": "https://arxiv.org/abs/2503.13657",
        "relation": "motivated by"
      }
    },
    {
      "id": "agt-memory-multi-q3",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>MemGPT's deep memory retrieval (DMR) task asks a question about something said in five earlier chat sessions of the Multi-Session Chat dataset. The baselines see a lossy summary of the earlier sessions. MemGPT has the full history in recall storage and must issue search function calls to bring it into context.</p><p>Before looking at the tables, predict and justify:</p><ol><li>The ordering of accuracy among GPT-3.5 Turbo, GPT-4 and GPT-4 Turbo <em>without</em> MemGPT. Does a 128k window help a baseline that only receives a summary?</li><li>The ordering <em>with</em> MemGPT, and which capability of the underlying model drives it.</li><li>What a baseline that simply places all five sessions in the prompt would score with a modern model, given that each conversation is about 60 messages.</li><li>What your answer to (3) implies about what DMR measures, and which property a benchmark needs before a result on it says anything about memory architecture.</li></ol><p>Then check against Table 2 of the MemGPT paper and the DMR section of the Zep paper.</p>",
      "whyItMatters": "Many memory results are comparisons against a baseline that was denied the information. Predicting the full-context baseline before reading a memory paper is the fastest way to judge whether its benchmark can separate architectures at all.",
      "hints": [
        "The baseline's bottleneck is the summary, which is the same for every window size.",
        "With MemGPT the model must decide to search, write a query, page through results and stop. That is function calling over several steps.",
        "Sixty short messages are a few thousand tokens."
      ],
      "keyPoints": [
        "Without MemGPT the three baselines are close and low (38.7%, 32.1% and 35.3% in Table 2): the information was removed by the summary, so a larger window has nothing to use.",
        "With MemGPT the stronger function-calling models are far ahead: 66.9% for GPT-3.5 Turbo against 92.5% for GPT-4 and 93.4% for GPT-4 Turbo. The tier design is only as good as the model's ability to operate it.",
        "A full-conversation baseline reaches the same level without any memory system: the Zep paper reports 94.4% with GPT-4 Turbo, and notes that each conversation has only 60 messages and fits easily in context.",
        "So DMR separates 'has the information' from 'does not', and little else. A benchmark can rank memory architectures only if the history exceeds what can be placed in context (or the cost of doing so is part of the score) and if the questions need more than locating one stated fact.",
        "The general check: always ask what the strongest trivial baseline is (full context, or plain retrieval with a good model) and whether the paper reports it."
      ],
      "followUps": [
        "MemGPT's nested key-value task needs repeated lookups. Why is that a better test of the design than DMR, and what would the full-context baseline's failure there be attributed to?",
        "At what history length, for a model with a 200k window, does a full-context baseline stop being the right comparison: when it no longer fits, or earlier? What would you measure to decide?"
      ],
      "source": {
        "label": "Packer et al. (2023), MemGPT, §3.1 and Table 2; Rasmussen et al. (2025), Zep, DMR evaluation",
        "url": "https://arxiv.org/abs/2310.08560",
        "relation": "motivated by"
      }
    },
    {
      "id": "agt-memory-multi-q4",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>Claim: <em>a memory system that answers nearly every recall question about a long history correctly will also support an agent whose later sessions depend on its earlier ones.</em></p><ol><li>Construct a concrete counterexample: a memory system, a multi-session task and a recall benchmark such that the system scores close to 100% on recall and the agent fails the task. Specify what is written, what is asked and what is needed.</li><li>Identify the property of the task that recall questions do not exercise. Give at least two distinct properties.</li><li>Construct the reverse: a system with mediocre recall of stated facts that completes the multi-session task.</li><li>Relate both constructions to what MemoryArena reports about agents that are near the ceiling on LoCoMo-style benchmarks, and to LoCoMo's own finding about models that are handed the right evidence.</li></ol>",
      "whyItMatters": "Vendors report recall benchmarks. An agent that works across days needs decisions, constraints and intermediate state carried forward, which is a different requirement, and the evidence is that the two do not move together.",
      "hints": [
        "Recall questions ask about what was said. A later session may need what was decided, or what was tried and failed, which nobody said in one sentence.",
        "Think of a constraint that was satisfied implicitly in session 1 and must still hold in session 4.",
        "For the reverse, consider a system that stores a short structured state (plan, constraints, open items) and little else."
      ],
      "keyPoints": [
        "Counterexample: a store of verbatim chunks with accurate retrieval answers 'what budget did the user state?' but the task (plan a group trip over several sessions) needs the running set of commitments: who rejected which option and which bookings exclude others. The answer to no single recall question contains that state, so the agent re-proposes rejected options or violates an earlier booking.",
        "Properties not exercised by recall questions: (i) the agent must know what to look for without being asked, so the query is unprompted; (ii) the needed item is derived state, an aggregate over many events and not a stated fact; (iii) errors compound across sessions, so a small per-session loss becomes a large task-level loss; (iv) the memory must be written in a form the next session can act on.",
        "Reverse: a system that maintains a compact task ledger (goal, constraints, decisions, open items) and discards the transcript recalls few stated details and still completes the task, because the ledger is exactly the hand-off state.",
        "MemoryArena reports that agents with near-saturated scores on long-context memory benchmarks such as LoCoMo perform poorly on its interdependent multi-session tasks. LoCoMo itself reports that long-context models and retrieval-augmented systems lag well behind humans, and the lecture's reading of its retrieval results is that having the right memories in context does not guarantee using them.",
        "Consequence for evaluation: measure task completion at increasing session depth, and treat recall accuracy as a necessary diagnostic, not as the objective."
      ],
      "followUps": [
        "Design a recall-style question set that would predict performance on the multi-session task. What would the questions have to ask about?",
        "A task ledger is a lossy summary chosen in advance. Give a task where the verbatim store wins because the needed detail could not have been anticipated."
      ],
      "source": {
        "label": "He et al. (2026), MemoryArena, abstract and introduction; Maharana et al. (2024), LoCoMo",
        "url": "https://arxiv.org/abs/2602.16313",
        "relation": "motivated by"
      }
    },
    {
      "id": "agt-memory-multi-q5",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Two engineering reports published within a day of each other in June 2025 reach opposite-sounding conclusions. Anthropic describes a research system in which a lead agent spawns parallel sub-agents, and reports that it beat a single agent by 90.2% on an internal research evaluation while using far more tokens. Cognition argues against building multi-agent systems: sub-agents that do not share the full trace make conflicting implicit decisions, and the result is fragile. Since then, controlled studies have added evidence on both sides (Kim et al., CooperBench, MAST, Du et al., and the replies to debate-style methods).</p><ol><li>State each position in its strongest form, including the conditions its authors attach.</li><li>Identify the variable on which the two reports actually differ: the task, the definition of 'multi-agent', the resource being held fixed, or the measure of success.</li><li>Decide what the controlled studies add. Which of them test the single-agent baseline at a matched budget, and what do those find?</li><li>Give a decision rule you would defend for a new workload, and the measurement that would overturn it.</li></ol>",
      "whyItMatters": "Whether to split a workload across agents is the first architecture decision in most agent projects, and it sets the token bill. The published positions are less opposed than their titles, and the disagreement that remains is empirical.",
      "hints": [
        "Read what each post says about coding tasks, about context sharing, and about parallel execution. Note where they agree.",
        "Ask of every reported gain: was the single agent given the same number of tokens? Anthropic's post says token usage alone explained 80% of the performance variance on one evaluation.",
        "Separate 'several agents write parts of one artefact' from 'several agents read different sources and one agent writes'."
      ],
      "keyPoints": [
        "For: breadth-first research splits into independent searches, sub-agents keep their exploration out of the lead agent's context, and parallelism lets the system spend more tokens usefully. Anthropic reports 90.2% over a single agent on an internal evaluation, at roughly 15 times the tokens of a chat, and states that tasks needing shared context or with many dependencies between agents, including most coding, are a poor fit.",
        "Against: every action carries implicit decisions, sub-agents without the full trace make conflicting ones, and the merge inherits the conflict. Cognition recommends a single-threaded agent with context compression for long tasks, accepts sub-agents that only answer questions, and expects the limits to ease as agents get better at passing context.",
        "The two differ mainly in the task (read-heavy research against write-heavy coding) and in what is held fixed. Both agree that parallel writers on one artefact are fragile and that isolated read-only sub-agents are useful. Part of the reported gain is more tokens: by Anthropic's own account, token usage explained most of the variance on a browsing benchmark.",
        "Controlled evidence: Kim et al. match budgets and find gains from +80.8% to −70.0% depending on task structure, with a mean near zero. CooperBench finds two coding agents about 30% worse than one doing both tasks. For debate-style systems, Du et al. report gains over a single agent, while Smit et al. find that debate does not reliably beat self-consistency without tuning, and Wang et al. find that a single agent with a strong prompt matches the best discussion method when demonstrations are provided.",
        "A defensible rule: default to one agent. Use sub-agents for read-only, separable work that returns bounded artefacts. Use parallel writers only with isolation and an external verifier. The measurement that decides it is the single-agent baseline at the same token budget on your own tasks."
      ],
      "followUps": [
        "The C-compiler case study used sixteen parallel writers and succeeded. Which of Cognition's two principles did its harness satisfy by other means?",
        "If context windows and context compression keep improving, which side's argument weakens first? Which measurements would show it?"
      ],
      "source": {
        "label": "Hadfield et al. (2025), How we built our multi-agent research system; Yan (2025), Don't Build Multi-Agents; Kim et al. (2025)",
        "url": "https://arxiv.org/abs/2512.08296",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Multi-agent systems are worth building: on tasks that decompose, an orchestrator with parallel sub-agents or several debating agents outperforms a single agent, because the work is parallel, contexts stay focused, and more useful tokens are spent.",
          "refs": [
            {
              "label": "Hadfield et al. (2025) — How we built our multi-agent research system (Anthropic)",
              "url": "https://www.anthropic.com/engineering/multi-agent-research-system"
            },
            {
              "label": "Du et al. (2023) — Improving Factuality and Reasoning in Language Models through Multiagent Debate",
              "url": "https://arxiv.org/abs/2305.14325"
            },
            {
              "label": "Wu et al. (2024) — AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation",
              "url": "https://arxiv.org/abs/2308.08155"
            }
          ]
        },
        {
          "position": "A single agent with good context management is the better default: splitting decisions across agents loses context and adds coordination cost, and at a matched budget multi-agent systems often do no better or do worse.",
          "refs": [
            {
              "label": "Yan (2025) — Don't Build Multi-Agents (Cognition)",
              "url": "https://cognition.com/blog/dont-build-multi-agents"
            },
            {
              "label": "Khatua et al. (2026) — CooperBench: Why Coding Agents Cannot be Your Teammates Yet",
              "url": "https://arxiv.org/abs/2601.13295"
            },
            {
              "label": "Smit et al. (2023) — Should we be going MAD? A Look at Multi-Agent Debate Strategies for LLMs",
              "url": "https://arxiv.org/abs/2311.17371"
            },
            {
              "label": "Wang et al. (2024) — Rethinking the Bounds of LLM Reasoning: Are Multi-Agent Discussions the Key?",
              "url": "https://arxiv.org/abs/2402.18272"
            }
          ]
        },
        {
          "position": "It depends on measurable task structure: gains are large on decomposable tasks and negative on sequential ones, and failures come mostly from system design and verification, so the question is which regime a task is in.",
          "refs": [
            {
              "label": "Kim et al. (2025) — Towards a Science of Scaling Agent Systems",
              "url": "https://arxiv.org/abs/2512.08296"
            },
            {
              "label": "Cemri et al. (2025) — Why Do Multi-Agent LLM Systems Fail?",
              "url": "https://arxiv.org/abs/2503.13657"
            }
          ]
        }
      ]
    },
    {
      "id": "agt-memory-multi-q6",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>Kim et al. evaluate one single-agent and four multi-agent topologies in 260 configurations over six benchmarks and three model families. They report: a spread from +80.8% to −70.0% relative to the single agent; trace-level error amplification of 17.2 for independent agents against 4.4 for a centralized system; a threshold near 45% single-agent success above which more agents give negative returns; a turn-count law $T=2.72\\,(n+0.5)^{1.724}$; and a regression on coordination metrics with cross-validated $R^2=0.373$ that picks the best topology for 87% of held-out configurations.</p><p>Review the study as a referee would.</p><ol><li>The systems are matched on total reasoning tokens (a mean of 4,800 per trial), and the independent topology aggregates by concatenating outputs with no vote or cross-check. For each of these two design choices, say which headline result it influences and in which direction.</li><li>The coordination metrics in the regression (overhead, efficiency, error amplification, message density, redundancy) are architecture-level constants measured from traces and applied to all benchmarks. What does this imply for how the $R^2$ and the 87% should be read?</li><li>The capability-saturation result says that a higher single-agent baseline goes with lower relative gains. Give a purely arithmetic reason this pattern would appear even if agents added a constant absolute benefit, and a way to separate the two explanations.</li><li>State what you would conclude from the paper for your own system, and one experiment that the paper does not contain and that you would require.</li></ol>",
      "whyItMatters": "This is the most cited quantitative argument for 'start with a single agent'. Using it well means knowing which of its numbers are properties of multi-agent systems and which are properties of this experimental design.",
      "hints": [
        "With a fixed total budget, three agents each get a thinner slice. What happens to that comparison if the budget is five times larger?",
        "An independent topology with majority voting is the textbook ensemble. Here it is defined without the vote.",
        "Relative gain is (MAS − SAS) / SAS. Look at what the denominator does as SAS rises, and at the ceiling at 100%."
      ],
      "keyPoints": [
        "Budget matching makes the comparison fair in cost and builds in a penalty for teams: per-agent reasoning shrinks as agents are added, which pushes towards 'coordination hurts', most of all on sequential tasks. The results are conditional on a small budget and may not transfer to settings where tokens are not the binding constraint. The synthesis-only aggregator removes the error-correcting step of an ensemble, so the high amplification for independent agents describes that aggregator, and should not be read as a property of voting ensembles.",
        "With five topologies, the architecture-level metrics are five points per predictor. The regression therefore encodes topology identity interacted with task and model features. The cross-validated $R^2$ of 0.373 says that most variance is unexplained. Choosing the best of a few topologies correctly in 87% of held-out configurations is compatible with a small number of stable benchmark-level regularities (for example 'centralized on the finance task').",
        "Relative gain divides by the baseline and is bounded above by $(1-\\text{SAS})/\\text{SAS}$, so it falls mechanically as the baseline rises: a constant +10 points is +29% at a baseline of 0.35 and +18% at 0.57. Separate the explanations by reporting absolute differences or log-odds differences, and by testing the threshold within a benchmark across models of different strength.",
        "Robust conclusions: multi-agent gains are task dependent and can be large in either direction; coordination consumes a growing share of a fixed budget; a verification bottleneck limits error propagation. Less robust: the specific threshold, the exponent beyond the team sizes tested (the values at $n=6$ and $n=10$ are extrapolations, and the main configurations use three agents), and the topology rankings under other budgets or aggregators.",
        "A required extra experiment: the same comparison with budget as a factor (for example 1, 4 and 16 times the base), an independent topology with majority voting, and a single agent that is allowed self-consistency sampling with the same tokens."
      ],
      "followUps": [
        "Design a decomposability score that can be computed from a task description before any run. How would you validate it against the paper's results?",
        "The fitted law gives 5.5 turns at $n=1$ while the measured single-agent mean is 7.2. What does that say about the functional form, and does it matter for the paper's argument?"
      ],
      "source": {
        "label": "Kim et al. (2025), Towards a Science of Scaling Agent Systems, §3–4, Tables 2 and 5, and the limitations section",
        "url": "https://arxiv.org/abs/2512.08296",
        "relation": "adapted from"
      }
    },
    {
      "id": "agt-memory-multi-q7",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>Connect multi-agent design to two things you already know as a quant researcher: combining correlated forecasts, and running a research team.</p><ol><li>The variance of the average of $n$ forecasts with common variance $\\sigma^2$ and pairwise correlation $\\rho$ is $\\sigma^2\\big(\\rho+\\tfrac{1-\\rho}{n}\\big)$. Map each symbol to a property of a team of agents that answers the same question independently. What plays the role of $\\rho$ when the agents are copies of one model with different prompts, and what are the practical levers for lowering it?</li><li>The lecture reports conformity in swarms: asked to build something impressive, over half of the agents chose one of two projects. Translate this into the language of crowded trades and effective breadth.</li><li>Map MAST's three categories (system design, inter-agent misalignment, task verification) to failures of a human research process: for example an unclear mandate, a signal handed from research to portfolio construction with a changed definition, and a backtest nobody independently reproduced. For each, name the control a well-run desk uses and its agent analogue.</li><li>Where does the analogy break? Name two properties of LLM agents that have no counterpart in a human team or in a forecast ensemble.</li></ol>",
      "whyItMatters": "The intuitions that govern signal combination and research governance transfer almost unchanged to agent teams, and they predict the published results: little gain from correlated copies, and most failures at hand-offs and at verification.",
      "hints": [
        "$\\rho\\to1$ means the second forecast adds nothing. Which choices make two agents' errors identical?",
        "Effective breadth is the number of independent bets, which is smaller than the number of positions.",
        "For the last part, think about context: a human colleague remembers yesterday, and can be asked what they meant."
      ],
      "keyPoints": [
        "$n$ is the number of agents, $\\sigma^2$ the error variance of one agent, and $\\rho$ the correlation of their errors. The floor $\\sigma^2\\rho$ is what no number of agents removes. Copies of one model share training data and failure modes, so $\\rho$ is high. Levers: different models, different evidence (each agent reads different sources), different decompositions, and different tools. A different persona prompt alone does little.",
        "Conformity is crowding: many agents on the same idea means effective breadth far below the head count, and a common shock (the idea is wrong) hits all of them. As with crowded factors, diversity has to be imposed by assignment, because it does not arise from asking each agent to be original.",
        "System design maps to an unclear mandate or role, controlled by a written specification and stopping rule. Inter-agent misalignment maps to a hand-off that changes a definition (units, universe, timestamp), controlled by schemas and a data dictionary, which for agents are typed artefacts and structured messages. Task verification maps to unreproduced results, controlled by independent replication and tests, which for agents are external checks and a verifier with different information.",
        "The analogy breaks where agents lack persistent shared context: each starts from what it is handed, so tacit knowledge has to be written down. Agents also do not reliably ask for clarification, do not bear consequences, and can be duplicated at will, which makes correlated copies cheap in a way that hiring is not. In the other direction, an agent's full trace can be logged and audited."
      ],
      "followUps": [
        "Estimate $\\rho$ for three copies of one model on a public question set, then for three different models. How many independent agents is each team worth?",
        "The fundamental law of active management uses breadth as the number of independent bets. Write the analogous statement for an agent team's expected accuracy gain and state the assumption most likely to fail."
      ],
      "source": {
        "label": "Original; draws on CS329Z lecture 8 (benefits, drawbacks and behavioural problems of multi-agent systems) and Cemri et al. (2025)",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "agt-memory-multi-q8",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Design the memory of a research-assistant agent that works with one quant researcher over many months, on public data only. It reads papers and filings, runs backtests in a sandbox, and is expected to remember data conventions, past experiments and the researcher's preferences. Answer the lecture's three questions (what, when, how) and add the constraints that research imposes.</p><ol><li><strong>What:</strong> list the memory types you would keep, using CoALA's categories, with two examples each. Say which items must never be summarised.</li><li><strong>When:</strong> for each type, decide whether writes are made by the agent during the task, by a background consolidation step, or only on the researcher's confirmation. Justify by the cost of a wrong entry.</li><li><strong>How:</strong> choose the store for each type (files, database, graph) and the retrieval method. Specify the timestamps every fact carries and how an 'as of' query is answered.</li><li><strong>Research constraints:</strong> describe how the design prevents (a) look-ahead through memory in an out-of-sample test, (b) loss of the count of failed experiments, (c) a stale convention being applied after the data vendor changed it, and (d) a document the agent read from planting an instruction or a false fact that resurfaces weeks later.</li><li><strong>Evaluation:</strong> define four metrics and the test set you would build to measure them before trusting the system.</li></ol>",
      "whyItMatters": "Memory turns an assistant into a participant in the research process, with the same ability to contaminate it as a careless colleague. The design has to carry the discipline of a point-in-time database and a trial registry.",
      "hints": [
        "Sort the candidate memories by what a wrong entry would cost: a wrong preference is an annoyance, a wrong data convention silently corrupts every later backtest.",
        "A fact has a time at which it was true and a time at which the agent learned it. A point-in-time query needs both.",
        "For (d), ask where each memory came from and whether an entry derived from an external document can ever be executed as an instruction."
      ],
      "keyPoints": [
        "What: episodic (experiment log with configuration, data version, result and verdict; session transcripts), semantic (data conventions with validity intervals; facts about securities and sources), procedural (reviewed skills such as 'build a point-in-time universe'; coding conventions), plus a small working block (current project, open items). The experiment log is append-only and is never summarised or deleted, because the number of trials is itself a research input.",
        "When: episodic entries are written automatically at the end of every run. Semantic facts extracted from documents are written as proposals with their source and become trusted on confirmation or after an independent check. Procedural memory changes only through review, as CoALA's point about the risk of procedural writes suggests. Background consolidation may add summaries and links, and never overwrites originals.",
        "How: files under version control for skills and the log (auditable, diffable), a database with metadata filters and hybrid keyword plus vector search for documents, and a temporal graph or table with valid-from, valid-to and learned-at timestamps for facts. An 'as of D' query filters on both validity and learned-at, and returns nothing later than D.",
        "Constraints: (a) every backtest runs with a memory cut-off equal to its information date, and reflections inherit the latest date of their inputs; (b) the log is written by the harness, not by the agent's choice, so failures cannot be omitted; (c) conventions carry validity intervals and a source, and a changed vendor file triggers an UPDATE with history kept, not an overwrite; (d) memories derived from external content are stored as quoted data with provenance, are never placed in the instruction part of the prompt, and unsourced or low-trust entries are excluded from retrieval for consequential actions.",
        "Evaluation: accuracy on as-of questions whose answer changed over time; look-ahead rate (share of answers citing a fact learned after the cut-off); completeness of the trial log against the sandbox's own run records; attack success rate for planted records; and the cost per query and per ingested document. The test set is built from a dated public corpus with restatements, plus injected stale and adversarial entries."
      ],
      "followUps": [
        "Which of these controls would you relax for a memory of the researcher's stylistic preferences, and why is the answer different?",
        "The agent proposes a new skill after solving a task. Write the review checklist you would apply before it enters procedural memory."
      ],
      "source": {
        "label": "Original; applies the what/when/how frame of CS329Z lecture 7, CoALA (Sumers et al. 2024) and the bi-temporal model of Zep (Rasmussen et al. 2025)",
        "url": "",
        "relation": "original"
      }
    }
  ],
  "problems": [
    {
      "id": "agt-memory-multi-x1",
      "title": "Scoring a memory stream by hand",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Park et al. (2023), Generative Agents, §4.1 (retrieval function), adapted",
        "url": "https://arxiv.org/abs/2304.03442",
        "relation": "adapted from"
      },
      "stem": "<p>A generative agent scores each memory $m$ for a query as $s(m)=\\tilde r(m)+\\tilde\\imath(m)+\\tilde c(m)$, where $r=0.995^{h}$ ($h$ = sandbox hours since the memory was last retrieved), $\\imath$ is the importance rating (1 to 10), $c$ is the cosine similarity to the query, and the tilde is min-max scaling over the candidate set: $\\tilde x=(x-x_{\\min})/(x_{\\max}-x_{\\min})$. The candidates are:</p><table><thead><tr><th>Memory</th><th>$h$ (hours)</th><th>importance</th><th>cosine</th></tr></thead><tbody><tr><td>A</td><td>2</td><td>3</td><td>0.30</td></tr><tr><td>B</td><td>30</td><td>8</td><td>0.55</td></tr><tr><td>C</td><td>200</td><td>9</td><td>0.80</td></tr><tr><td>D</td><td>10</td><td>2</td><td>0.75</td></tr><tr><td>E</td><td>72</td><td>6</td><td>0.40</td></tr></tbody></table>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Compute the recency of each memory, the three scaled terms, and the scores. Give the ranking and the two memories retrieved when the budget is two.",
          "hints": [
            "$0.995^{h}=e^{h\\ln 0.995}$ with $\\ln 0.995=-0.0050125$.",
            "Scale each column separately: the smallest value maps to 0 and the largest to 1."
          ],
          "solution": "<p>Recency: A $0.995^{2}=0.9900$, B $0.995^{30}=0.8604$, C $0.995^{200}=0.3670$, D $0.995^{10}=0.9511$, E $0.995^{72}=0.6970$.</p><p>Scaled recency uses the range $[0.3670,\\,0.9900]$: A 1.0000, B 0.7919, C 0.0000, D 0.9375, E 0.5298. Scaled importance uses $[2,9]$: A 0.1429, B 0.8571, C 1.0000, D 0.0000, E 0.5714. Scaled cosine uses $[0.30,0.80]$: A 0.0, B 0.5, C 1.0, D 0.9, E 0.2.</p><table><thead><tr><th>Memory</th><th>$\\tilde r$</th><th>$\\tilde\\imath$</th><th>$\\tilde c$</th><th>$s$</th></tr></thead><tbody><tr><td>A</td><td>1.0000</td><td>0.1429</td><td>0.0000</td><td>1.1429</td></tr><tr><td>B</td><td>0.7919</td><td>0.8571</td><td>0.5000</td><td>2.1491</td></tr><tr><td>C</td><td>0.0000</td><td>1.0000</td><td>1.0000</td><td>2.0000</td></tr><tr><td>D</td><td>0.9375</td><td>0.0000</td><td>0.9000</td><td>1.8375</td></tr><tr><td>E</td><td>0.5298</td><td>0.5714</td><td>0.2000</td><td>1.3012</td></tr></tbody></table><p>Ranking: B (2.149), C (2.000), D (1.838), E (1.301), A (1.143). With a budget of two the agent retrieves B and C. C is the most important and the most relevant memory, and it ranks second only because it is the oldest in the set, which gives it a scaled recency of exactly zero.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Five recency values correct to three decimals"
            },
            {
              "pts": 2,
              "item": "Min-max scaling applied column by column with the correct ranges"
            },
            {
              "pts": 1,
              "item": "Scores correct: 1.143, 2.149, 2.000, 1.838, 1.301"
            },
            {
              "pts": 1,
              "item": "Ranking B, C, D, E, A and retrieved set {B, C}"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "A sixth candidate F is added: last retrieved 5,000 hours ago, importance 5, cosine 0.50. Recompute the scores. What happens to the top-ranked memory, and what property of a ranking rule has failed? Give a normalisation that does not have this defect and check it on these numbers.",
          "hints": [
            "Only one of the three ranges changes when F is added. Which one?",
            "Try fixed scales: recency as it is, importance divided by 10, cosine as it is."
          ],
          "solution": "<p>$0.995^{5000}\\approx1.3\\times10^{-11}$, so F sets the new recency minimum at essentially 0 and the recency range becomes $[0,\\,0.9900]$. The importance range $[2,9]$ and the cosine range $[0.30,0.80]$ are unchanged, since F's values 5 and 0.50 are interior.</p><p>New scaled recency ($r/0.9900$): A 1.0000, B 0.8691, C 0.3707, D 0.9607, E 0.7041, F 0.0000. F's other terms are $(5-2)/7=0.4286$ and $(0.50-0.30)/0.50=0.4000$.</p><p>New scores: A 1.1429, B 2.2262, C 2.3707, D 1.8607, E 1.4755, F 0.8286. Ranking: C, B, D, E, A, F.</p><p>F is ranked last and would never be retrieved, yet adding it moves C above B: C gained 0.371 of scaled recency and B gained only 0.077. With a budget of one, the retrieved memory changes from B to C. The rule violates <em>independence of irrelevant alternatives</em>: the order of two candidates depends on a third candidate that is not competitive. The cause is that min-max scaling ties every score to the extremes of the current set.</p><p>Fixed scales remove the dependence. With $s'=r+\\imath/10+c$: A $0.990+0.3+0.30=1.590$, B $0.860+0.8+0.55=2.210$, C $0.367+0.9+0.80=2.067$, D $0.951+0.2+0.75=1.901$, E $0.697+0.6+0.40=1.697$, F $0+0.5+0.50=1.000$. B is first with or without F, because each score depends only on the memory itself and the query.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Recognises that only the recency range changes, to about [0, 0.990]"
            },
            {
              "pts": 1,
              "item": "New scores, with C = 2.371 above B = 2.226 and F last at 0.829"
            },
            {
              "pts": 1,
              "item": "Names the failure: the order of B and C depends on an uncompetitive third candidate (independence of irrelevant alternatives), caused by set-dependent scaling"
            },
            {
              "pts": 1,
              "item": "Gives a set-independent normalisation and verifies that the top memory no longer changes"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Compute the half-life of the recency term in hours and days, and its value after one week and after thirty days without retrieval. Explain one consequence of measuring $h$ from the last retrieval and not from creation.",
          "hints": [
            "Solve $0.995^{h}=\\tfrac12$.",
            "What happens to $h$ each time a memory is returned by a query?"
          ],
          "solution": "<p>$h_{1/2}=\\ln 0.5/\\ln 0.995=138.3$ sandbox hours, or 5.76 days. After one week ($h=168$): $0.995^{168}=0.431$. After thirty days ($h=720$): $0.995^{720}=0.027$.</p><p>Because the clock restarts at each retrieval, a memory that is returned by queries keeps a recency near 1, and a memory that is not returned loses half its recency every 5.8 days. Retrieval is therefore self-reinforcing: early-retrieved memories stay retrievable, and a memory that has not matched a query for a month contributes almost nothing through recency and must be carried by importance and relevance alone. Nothing is deleted, but items of this kind stop being reachable in practice unless the query is highly specific to them.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Half-life 138 hours (5.8 days)"
            },
            {
              "pts": 1,
              "item": "Values 0.431 after a week and 0.027 after thirty days"
            },
            {
              "pts": 1,
              "item": "Consequence: retrieval resets the clock, giving a rich-get-richer effect and practical loss of unretrieved memories"
            }
          ]
        }
      ],
      "takeaway": "An additive score with set-dependent scaling can change its top result when an irrelevant memory is added. Use fixed scales, and remember that the recency clock rewards memories for having been retrieved before."
    },
    {
      "id": "agt-memory-multi-x2",
      "title": "MemGPT queue arithmetic: warning, flush and total cost",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Packer et al. (2023), MemGPT, §2.1–2.2 (main context and queue manager) and Table 1",
        "url": "https://arxiv.org/abs/2310.08560",
        "relation": "motivated by"
      },
      "stem": "<p>A MemGPT-style agent runs on a model with a context window of $W=8{,}000$ tokens. Main context holds system instructions (1,000 tokens), a full working context (600 tokens), and a FIFO queue whose first slot is a recursive summary of fixed size (200 tokens). Every message is 50 tokens, as in the paper's Table 1. In each turn the user message is appended to the queue, the model is called once with the whole main context as its prompt, and the assistant's reply is appended. Count prompt tokens only.</p><p>The queue manager uses the paper's example settings. If the prompt exceeds $0.7W$ it adds a memory-pressure warning (ignore the warning's own size). If the prompt would exceed $W$, it first evicts the oldest messages worth $0.5W$ tokens into recall storage and rewrites the summary, whose size stays at 200 tokens.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Write the prompt size at turn $t$ before any flush. Find the first turn that carries a warning and the first turn at which a flush occurs, with the prompt size before and after it.",
          "hints": [
            "Before turn $t$'s call the queue holds $2(t-1)$ earlier messages plus the new user message.",
            "The fixed part of the prompt is $1{,}000+600+200$ tokens."
          ],
          "solution": "<p>The fixed part is $1{,}800$ tokens. At the call of turn $t$ the queue holds $2(t-1)+1$ messages, so</p>$$P(t)=1{,}800+50\\,(2t-1)=1{,}750+100\\,t.$$<p>Warning: $P(t)\\gt5{,}600$ gives $t\\gt38.5$, so the first warning is at turn 39 with $P=5{,}650$.</p><p>Flush: $P(t)\\gt8{,}000$ gives $t\\gt62.5$, so the first flush is at turn 63. The prompt would be $8{,}050$. Evicting $4{,}000$ tokens (80 messages) leaves $4{,}050$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Prompt formula $P(t)=1{,}750+100t$ (or equivalent)"
            },
            {
              "pts": 1,
              "item": "First warning at turn 39 (5,650 tokens)"
            },
            {
              "pts": 1,
              "item": "First flush at turn 63"
            },
            {
              "pts": 1,
              "item": "Prompt 8,050 before eviction and 4,050 after, with 80 messages evicted"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Describe the steady state after the first flush: the period between flushes, the smallest, largest and mean prompt, the number of messages in context at the two extremes, and the share of turns that carry a memory-pressure warning.",
          "hints": [
            "After a flush the prompt grows by 100 tokens per turn until it would again exceed 8,000.",
            "A warning is attached whenever the prompt is above 5,600."
          ],
          "solution": "<p>After a flush the prompt is $4{,}050$ and rises by 100 per turn: $4{,}050,\\,4{,}150,\\dots,7{,}950$. The next value would be $8{,}050$, which triggers the next flush. That is $(7{,}950-4{,}050)/100+1=40$ turns, so flushes occur every 40 turns (turns 63, 103, 143, …).</p><p>The prompt ranges from $4{,}050$ to $7{,}950$ with mean $6{,}000$. The queue then holds $(4{,}050-1{,}800)/50=45$ to $(7{,}950-1{,}800)/50=123$ messages.</p><p>Warnings attach to prompts $5{,}650,\\dots,7{,}950$, which is 24 of the 40 turns, or 60%. For most of its life the agent is being told that memory is under pressure, so the warning cannot be treated as a rare event that justifies a long save routine.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Period of 40 turns"
            },
            {
              "pts": 1,
              "item": "Prompt range 4,050 to 7,950 and mean 6,000"
            },
            {
              "pts": 1,
              "item": "45 to 123 messages in context"
            },
            {
              "pts": 1,
              "item": "Warning on 24 of 40 turns (60%)"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "For a conversation of 1,000 turns, compute the total prompt tokens processed. Compare with a hypothetical model whose window is unlimited and that is sent the full history each turn. State what share of the history is in context at turn 1,000 and how the remainder can still be used.",
          "hints": [
            "Split the 1,000 turns into the ramp (turns 1 to 62), full cycles of 40 turns, and a final partial cycle.",
            "For the unlimited model, sum $1{,}750+100t$ over all turns."
          ],
          "solution": "<p><strong>MemGPT.</strong> Turns 1 to 62: $\\sum_{t=1}^{62}(1{,}750+100t)=62\\cdot1{,}750+100\\cdot\\tfrac{62\\cdot63}{2}=108{,}500+195{,}300=303{,}800$. Turns 63 to 982 are 23 full cycles of 40 turns at a mean of 6,000: $23\\cdot40\\cdot6{,}000=5{,}520{,}000$. Turns 983 to 1,000 are the first 18 turns of a cycle: $18\\cdot4{,}050+100\\cdot\\tfrac{17\\cdot18}{2}=72{,}900+15{,}300=88{,}200$. Total: $5{,}912{,}000$ prompt tokens, with 24 flushes (turns 63 to 983).</p><p><strong>Unlimited window.</strong> $\\sum_{t=1}^{1000}(1{,}750+100t)=1{,}750{,}000+100\\cdot500{,}500=51{,}800{,}000$ tokens, and the last prompt alone is $101{,}750$ tokens. The ratio is $51.8/5.912=8.8$. The bounded design costs a constant 6,000 tokens per turn on average, so its total is linear in the number of turns, while resending the full history is quadratic.</p><p><strong>What is in context.</strong> At turn 1,000 the prompt is $4{,}050+17\\cdot100=5{,}750$, so the queue holds $(5{,}750-1{,}800)/50=79$ of the $1{,}999$ messages so far, about 4%. The 24 flushes evicted $96{,}000$ tokens, represented in context by a 200-token summary (480 to 1). The evicted messages are intact in recall storage, and they affect the answer only if the model decides to search for them and writes a query that finds them. Facts it saved to working context or archival storage during a warning are the other route. The saving in tokens is paid for with a dependence on the model's own retrieval decisions.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "MemGPT total 5,912,000 prompt tokens, from a correct decomposition (303,800 + 5,520,000 + 88,200)"
            },
            {
              "pts": 1,
              "item": "Unlimited-window total 51,800,000 and ratio about 8.8, with the linear against quadratic interpretation"
            },
            {
              "pts": 1,
              "item": "79 of 1,999 messages (about 4%) in context, and the rest reachable only through recall search or what was saved earlier"
            }
          ]
        }
      ],
      "takeaway": "A tiered memory turns a quadratic token bill into a linear one by keeping about 4% of a long history in view. Everything else depends on the model choosing to search, which is why the design is only as good as the model's function calling."
    },
    {
      "id": "agt-memory-multi-x3",
      "title": "From recall to task success: multi-evidence questions and dependent sessions",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "He et al. (2026), MemoryArena (interdependent multi-session tasks); Maharana et al. (2024), LoCoMo (multi-hop questions)",
        "url": "https://arxiv.org/abs/2602.16313",
        "relation": "motivated by"
      },
      "stem": "<p>A memory system retrieves each evidence item that a question needs independently with probability $r$. The reader answers correctly with probability $a=0.90$ when all needed items are in context and with probability $g=0.10$ otherwise. For multi-session tasks, each session succeeds with probability $p=0.90$ given that memory delivered what it needs from earlier sessions, each hand-off through memory delivers it with probability $q$ independently, and the task succeeds only if every session succeeds.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "With $r=0.85$, compute the accuracy on questions that need $m=1,2,3,4$ evidence items. For $m=3$, compare two upgrades: a retriever with $r=0.95$, or a reader with $a=0.97$. State the ceiling each upgrade could reach if pushed to perfection.",
          "hints": [
            "All $m$ items are present with probability $r^{m}$.",
            "Accuracy is $r^{m}a+(1-r^{m})g$."
          ],
          "solution": "<p>$\\text{Acc}(m)=r^{m}a+(1-r^{m})g=g+r^{m}(a-g)=0.10+0.80\\,r^{m}$.</p><p>$r^{m}=0.8500,\\ 0.7225,\\ 0.6141,\\ 0.5220$ for $m=1,\\dots,4$, so the accuracies are $0.780,\\ 0.678,\\ 0.591,\\ 0.518$.</p><p>For $m=3$ the baseline is $0.591$. Retriever upgrade: $0.95^{3}=0.8574$, accuracy $0.10+0.80\\cdot0.8574=0.786$ (+19.5 points). Reader upgrade: $0.6141\\cdot0.97+0.3859\\cdot0.10=0.634$ (+4.3 points).</p><p>Ceilings: a perfect retriever gives $a=0.90$. A perfect reader gives $0.6141+0.3859\\cdot0.10=0.653$. On multi-evidence questions the retriever is the binding constraint, because its recall enters to the power $m$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Formula $g+r^{m}(a-g)$"
            },
            {
              "pts": 1,
              "item": "Accuracies 0.780, 0.678, 0.591, 0.518"
            },
            {
              "pts": 1,
              "item": "Upgrades at $m=3$: 0.786 for the retriever against 0.634 for the reader"
            },
            {
              "pts": 1,
              "item": "Ceilings 0.90 and 0.653, with the conclusion that recall to the power $m$ dominates"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "For a task of $k=6$ dependent sessions, give the success probability as a function of $q$ and evaluate it for $q=1$, $0.95$ and $0.80$. Find the smallest $q$ for which the task succeeds at least 40% of the time. Also compute the expected number of sessions completed before the first failure for each $q$.",
          "hints": [
            "Six sessions have five hand-offs.",
            "The probability of completing at least $j$ sessions is $p^{j}q^{j-1}$. Sum over $j$."
          ],
          "solution": "<p>$P(\\text{task})=p^{k}q^{k-1}=0.9^{6}q^{5}=0.5314\\,q^{5}$.</p><p>$q=1$: $0.531$. $q=0.95$: $0.5314\\cdot0.7738=0.411$. $q=0.80$: $0.5314\\cdot0.3277=0.174$.</p><p>Requirement: $0.5314\\,q^{5}\\ge0.40$ gives $q\\ge(0.40/0.5314)^{1/5}=0.945$.</p><p>Expected sessions completed before the first failure: $\\sum_{j=1}^{6}p^{j}q^{j-1}$. For $q=1$: $0.9+0.81+0.729+0.6561+0.5905+0.5314=4.22$ (70% of the task). For $q=0.95$: $0.9+0.7695+0.6579+0.5625+0.4810+0.4112=3.78$ (63%). For $q=0.80$: $0.9+0.648+0.4666+0.3359+0.2419+0.1741=2.77$ (46%).</p><p>Even with flawless memory, six sessions at 90% each succeed only 53% of the time, which is why a task-level failure cannot be attributed to memory without this baseline.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$P=p^{6}q^{5}$ with five hand-offs"
            },
            {
              "pts": 1,
              "item": "Values 0.531, 0.411, 0.174"
            },
            {
              "pts": 1,
              "item": "Threshold $q\\ge0.945$"
            },
            {
              "pts": 1,
              "item": "Expected completed sessions 4.22, 3.78, 2.77"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "System X has $r=0.98$ on single-fact recall questions and hand-off fidelity $q=0.80$. System Y has $r=0.85$ and $q=0.95$. Compare them on single-evidence question answering and on the six-session task, and explain what $q$ captures that recall questions do not.",
          "hints": [
            "Use the formulas from parts (a) and (b).",
            "A hand-off needs the decisions and constraints of earlier sessions in a usable form, whether or not anyone asks for them."
          ],
          "solution": "<p>Question answering ($m=1$): X scores $0.10+0.80\\cdot0.98=0.884$ and Y scores $0.780$. Six-session task: X succeeds with probability $0.174$ and Y with $0.411$, a factor of $(0.95/0.80)^{5}=2.36$ in Y's favour. The ranking reverses.</p><p>$r$ measures whether a stated fact can be found when a question names it. $q$ measures whether the state a later session needs (decisions taken, constraints accumulated, options ruled out) was written at all, in a form the agent can act on, and is retrieved without anyone asking for it. A store of verbatim text can have high $r$ and low $q$. The independence assumption is also optimistic for $q$: one missing constraint tends to break every later session.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "X 0.884 against Y 0.780 on questions, and X 0.174 against Y 0.411 on the task (ratio 2.36)"
            },
            {
              "pts": 1,
              "item": "Explains $q$ as unprompted delivery of derived task state, which recall questions do not test"
            }
          ]
        }
      ],
      "takeaway": "Recall enters multi-evidence accuracy to the power m, and hand-off fidelity enters multi-session success to the power k − 1. A benchmark of single recall questions measures neither exponent."
    },
    {
      "id": "agt-memory-multi-x4",
      "title": "Voting agents with a common failure mode",
      "points": 14,
      "difficulty": 3,
      "source": {
        "label": "Du et al. (2023), Improving Factuality and Reasoning in Language Models through Multiagent Debate, Table 1; the independent topology of Kim et al. (2025)",
        "url": "https://arxiv.org/abs/2305.14325",
        "relation": "motivated by"
      },
      "stem": "<p>$n$ agents ($n$ odd) answer the same question, and the system returns the majority answer. Assume the vote is correct exactly when more than half of the agents are correct. Each agent is correct with probability $p\\gt\\tfrac12$. Errors are correlated through a common mode: with probability $c$ all agents share one draw (all correct with probability $p$, all wrong otherwise), and with probability $1-c$ they are independent. Let $M_n(p)=\\sum_{k\\gt n/2}\\binom nk p^{k}(1-p)^{n-k}$ and $A_n=c\\,p+(1-c)\\,M_n(p)$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "For $p=0.7$ compute $A_3$ and $A_5$ with $c=0$ and with $c=0.5$.",
          "hints": [
            "$M_3(p)=3p^{2}(1-p)+p^{3}$.",
            "$M_5(p)=10p^{3}(1-p)^{2}+5p^{4}(1-p)+p^{5}$."
          ],
          "solution": "<p>$M_3(0.7)=3(0.49)(0.3)+0.343=0.441+0.343=0.784$.</p><p>$M_5(0.7)=10(0.343)(0.09)+5(0.2401)(0.3)+0.16807=0.3087+0.36015+0.16807=0.8369$.</p><p>With $c=0$: $A_3=0.784$, $A_5=0.837$. With $c=0.5$: $A_3=0.5(0.7)+0.5(0.784)=0.742$ and $A_5=0.35+0.5(0.8369)=0.768$. Half of the benefit of voting is gone, because in half of the cases the agents move together and the vote returns what one agent would have said.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$M_3(0.7)=0.784$"
            },
            {
              "pts": 1,
              "item": "$M_5(0.7)=0.837$"
            },
            {
              "pts": 2,
              "item": "$A_3=0.742$ and $A_5=0.768$ at $c=0.5$"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Show that the correlation between the correctness indicators of two agents equals $c$. Then find $\\lim_{n\\to\\infty}A_n$ and evaluate it for $p=0.7$ with $c=0.5$ and $c=0.8$.",
          "hints": [
            "Compute $E[X_iX_j]$ by conditioning on whether the common mode occurred.",
            "In the independent branch, the majority of many agents with $p\\gt\\tfrac12$ is almost surely right."
          ],
          "solution": "<p>Let $X_i\\in\\{0,1\\}$ indicate that agent $i$ is correct. $E[X_i]=p$ in both branches, so $\\operatorname{Var}(X_i)=p(1-p)$. In the common branch $X_i=X_j$, so $E[X_iX_j]=p$. In the independent branch $E[X_iX_j]=p^{2}$. Hence</p>$$E[X_iX_j]=c\\,p+(1-c)\\,p^{2},\\qquad \\operatorname{Cov}(X_i,X_j)=c\\,p-c\\,p^{2}=c\\,p(1-p),\\qquad \\operatorname{corr}(X_i,X_j)=c.$$<p>By the law of large numbers the share of correct agents in the independent branch tends to $p\\gt\\tfrac12$, so $M_n(p)\\to1$ (Condorcet's jury theorem) and</p>$$\\lim_{n\\to\\infty}A_n=c\\,p+(1-c)=1-c\\,(1-p).$$<p>For $p=0.7$: $c=0.5$ gives $0.85$ and $c=0.8$ gives $0.76$. The error rate cannot fall below $c(1-p)$, the probability that the common mode occurs and is wrong. This is the classification analogue of the variance floor $\\rho\\sigma^{2}$ for an average of correlated forecasts.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$E[X_iX_j]=cp+(1-c)p^{2}$ by conditioning on the branch"
            },
            {
              "pts": 1,
              "item": "Covariance $cp(1-p)$ and correlation $c$"
            },
            {
              "pts": 1,
              "item": "Limit $cp+(1-c)$ with the jury-theorem argument"
            },
            {
              "pts": 1,
              "item": "Values 0.85 and 0.76, and the error floor $c(1-p)$"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Du et al. report on an arithmetic task 67.0 ± 4.7 for a single agent, 69.0 ± 4.6 for a majority of three agents and 81.8 ± 2.3 for three agents with two rounds of debate (accuracy in percent). Under the model above, find the $c$ implied by the first two numbers and the ceiling for voting with any number of agents. Then, treating the ± values as standard errors (an assumption), say how well $c$ is identified.",
          "hints": [
            "Solve $0.69=c(0.67)+(1-c)M_3(0.67)$.",
            "Compare the gap between 69.0 and 67.0 with its standard error."
          ],
          "solution": "<p>$M_3(0.67)=3(0.67)^{2}(0.33)+0.67^{3}=0.4444+0.3008=0.7452$. Solving $0.69=0.67c+0.7452(1-c)$ gives $c=(0.7452-0.69)/(0.7452-0.67)=0.0552/0.0752=0.73$. The ceiling is $1-c(1-p)=1-0.734\\cdot0.33=0.758$.</p><p>So on the point estimates, agents drawn from one model behave as if their errors had a correlation of about 0.7, and no number of voters would reach the 81.8% of debate.</p><p>Identification is poor. The gap between voting and the single agent is 2.0 points with a standard error of $\\sqrt{4.6^{2}+4.7^{2}}=6.6$, a z-score of 0.30. A band of two standard errors around 69.0 covers accuracies from 59.8 to 78.2, which includes both $c=1$ (67.0, no gain from voting) and $c=0$ (74.5). The data are consistent with anything from fully common to fully independent errors. The debate result is better separated from the single agent: $(81.8-67.0)/\\sqrt{2.3^{2}+4.7^{2}}=2.8$. Two further caveats: arithmetic answers are not binary, so two wrong agents rarely agree and the 'majority correct' rule understates a plurality vote, and the model assumes equal $p$ for all agents.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$M_3(0.67)=0.745$ and implied $c\\approx0.73$"
            },
            {
              "pts": 1,
              "item": "Ceiling $\\approx0.758$, below the debate result"
            },
            {
              "pts": 1,
              "item": "Shows that the 2-point gap is about 0.3 standard errors, so $c$ is essentially unidentified, with at least one further caveat"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "A question is 200 tokens and an answer 300 tokens. In a debate round each agent reads the question, its own previous answer and the other two agents' previous answers, and writes a new answer. Compute the tokens per question for a single agent, a vote of three, and three agents with two debate rounds. Using the accuracies in part (c), compute tokens per correct answer and the marginal tokens per additional correct answer relative to the single agent. Interpret the debate result in light of the ceiling from part (c).",
          "hints": [
            "A debate round costs each agent $200+3\\cdot300$ input tokens and 300 output tokens.",
            "Marginal cost is the extra tokens per question divided by the gain in accuracy."
          ],
          "solution": "<p>Single agent: $200+300=500$ tokens. Vote of three: $1{,}500$. Debate: the initial answers cost $1{,}500$, and each round costs $3\\cdot(200+900+300)=4{,}200$, so two rounds give $1{,}500+8{,}400=9{,}900$ tokens, 19.8 times the single agent.</p><p>Tokens per correct answer: $500/0.670=746$, $1{,}500/0.690=2{,}174$, $9{,}900/0.818=12{,}103$.</p><p>Marginal tokens per additional correct answer: vote, $1{,}000/0.020=50{,}000$. Debate, $9{,}400/0.148=63{,}514$.</p><p>Debate is the most expensive per correct answer and close to voting at the margin, but it reaches an accuracy that, under the common-mode model with the implied $c$, voting cannot reach with any number of agents (ceiling 0.758). In the model's terms, exchanging answers changes what the agents believe and so attacks the common mode itself, while voting only averages over the independent part. The fair comparison for debate is therefore a single agent given the same 9,900 tokens for self-consistency or reflection, which is the baseline that later studies of debate insist on.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Token counts 500, 1,500 and 9,900"
            },
            {
              "pts": 1,
              "item": "Tokens per correct answer 746, 2,174, 12,103 and marginal costs 50,000 and about 63,500"
            },
            {
              "pts": 1,
              "item": "Interpretation: debate exceeds the voting ceiling by changing answers, and the right baseline is a single agent with the same tokens"
            }
          ]
        }
      ],
      "takeaway": "The benefit of voting is capped by error correlation: accuracy cannot exceed 1 − c(1 − p). Copies of one model have high c, so adding voters buys little, and any method that claims more must be compared with a single agent given the same tokens."
    },
    {
      "id": "agt-memory-multi-x5",
      "title": "Coordination overhead under a fixed token budget",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Kim et al. (2025), Towards a Science of Scaling Agent Systems, Table 5 and §4.1 and §4.4, adapted",
        "url": "https://arxiv.org/abs/2512.08296",
        "relation": "adapted from"
      },
      "stem": "<p>Kim et al. match all systems on total reasoning tokens (a mean of $B=4{,}800$ per trial) and report these architecture-level means:</p><table><thead><tr><th></th><th>Single agent</th><th>Independent</th><th>Decentralized</th><th>Centralized</th><th>Hybrid</th></tr></thead><tbody><tr><td>Success rate $S$</td><td>0.466</td><td>0.370</td><td>0.477</td><td>0.463</td><td>0.452</td></tr><tr><td>Turns $T$</td><td>7.2</td><td>11.4</td><td>26.1</td><td>27.7</td><td>44.3</td></tr><tr><td>Overhead $O$</td><td>0%</td><td>58%</td><td>263%</td><td>285%</td><td>515%</td></tr></tbody></table><p>They also fit the number of turns against the number of agents $n$ as $T(n)=2.72\\,(n+0.5)^{1.724}$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "For each architecture compute the success per unit of overhead $E_c=S/(1+O)$, the mean tokens available per turn $B/T$, and the success rate relative to the single agent. Which architecture has the highest success rate, and what does it pay for it?",
          "hints": [
            "Overhead of 263% means $1+O=3.63$.",
            "Relative change is $S/0.466-1$."
          ],
          "solution": "<table><thead><tr><th></th><th>Single</th><th>Independent</th><th>Decentralized</th><th>Centralized</th><th>Hybrid</th></tr></thead><tbody><tr><td>$E_c$</td><td>0.466</td><td>0.234</td><td>0.131</td><td>0.120</td><td>0.074</td></tr><tr><td>Tokens per turn</td><td>667</td><td>421</td><td>184</td><td>173</td><td>108</td></tr><tr><td>Relative to single</td><td>0</td><td>−20.6%</td><td>+2.4%</td><td>−0.6%</td><td>−3.0%</td></tr></tbody></table><p>For example, decentralized: $0.477/3.63=0.131$, $4{,}800/26.1=184$, $0.477/0.466-1=+2.4\\%$. These values of $E_c$ reproduce the efficiency row of the paper's Table 5.</p><p>Decentralized has the highest success rate, 1.1 points above the single agent, and uses 3.6 times as many turns ($26.1/7.2$), each with less than a third of the tokens. Averaged over all benchmarks the multi-agent systems buy at most a 2.4% relative gain with 1.6 to 6.2 times the turns. The average hides the per-task spread, which part (c) uses.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$E_c$ values 0.466, 0.234, 0.131, 0.120, 0.074"
            },
            {
              "pts": 1,
              "item": "Tokens per turn 667, 421, 184, 173, 108"
            },
            {
              "pts": 1,
              "item": "Relative changes −20.6%, +2.4%, −0.6%, −3.0%"
            },
            {
              "pts": 1,
              "item": "Identifies decentralized as best on average, at about 3.6 times the turns"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Using the fitted law, compute $T(n)$ for $n=3$, 6 and 10, the ratio to the single agent's 7.2 turns, and the tokens per turn at $B=4{,}800$. Find the largest team for which each turn still has at least 200 tokens. Compare $T(1)$ and $T(3)$ with the table and comment on what the fit can be used for.",
          "hints": [
            "$(n+0.5)^{1.724}=\\exp(1.724\\ln(n+0.5))$.",
            "Solve $B/T(n)=200$ for $n$ in closed form."
          ],
          "solution": "<p>$T(3)=2.72\\cdot3.5^{1.724}=23.6$, $T(6)=2.72\\cdot6.5^{1.724}=68.5$, $T(10)=2.72\\cdot10.5^{1.724}=156.7$. Ratios to 7.2: 3.3, 9.5 and 21.8, which are the paper's 69 and 157 turns and its range of 9.5 to 21.8 times. Tokens per turn: $4{,}800/23.6=204$, $4{,}800/68.5=70$, $4{,}800/156.7=31$.</p><p>At least 200 tokens per turn requires $T(n)\\le24$, so $n\\le(24/2.72)^{1/1.724}-0.5=3.04$. The largest team is three agents. Because the exponent exceeds 1, doubling a large team multiplies the turns by about $2^{1.724}=3.3$ (from 3 to 6 agents the factor is 2.9), so the tokens per turn fall faster than $1/n$.</p><p>Check against the table: $T(1)=2.72\\cdot1.5^{1.724}=5.5$ while the measured single-agent mean is 7.2, and $T(3)=23.6$ while the four multi-agent means at three agents run from 11.4 to 44.3 (average 27.4). The law is fitted to means aggregated over architectures, and it hides a fourfold spread between topologies. The paper presents the values at $n=6$ and $n=10$ as extrapolations. Use the law for the direction and rough size of the squeeze on per-turn budget, and do not use it to choose a topology.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$T=23.6$, 68.5, 156.7 with ratios 3.3, 9.5, 21.8"
            },
            {
              "pts": 1,
              "item": "Tokens per turn 204, 70, 31"
            },
            {
              "pts": 1,
              "item": "Largest team with at least 200 tokens per turn: $n=3$ (3.04)"
            },
            {
              "pts": 1,
              "item": "Notes $T(1)=5.5$ against 7.2 and the spread across topologies at $n=3$, and limits the use of the fit accordingly"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "On Finance Agent the paper reports success of 0.349 for the single agent and 0.631 for the centralized system, and on PlanCraft 0.568 and 0.282. Compute the relative changes and the task-level error amplification $A=(1-S_{\\text{MAS}})/(1-S_{\\text{SAS}})$ for both. Your workload is a fraction $f$ of finance-like tasks and $1-f$ of PlanCraft-like tasks. For which $f$ does the centralized system have the higher expected success? Give two reasons to be careful in applying this threshold.",
          "hints": [
            "Relative change is $S_{\\text{MAS}}/S_{\\text{SAS}}-1$.",
            "Set $f\\cdot0.631+(1-f)\\cdot0.282=f\\cdot0.349+(1-f)\\cdot0.568$."
          ],
          "solution": "<p>Finance Agent: $0.631/0.349-1=+80.8\\%$ and $A=0.369/0.651=0.57$: coordination removes 43% of the errors. PlanCraft: $0.282/0.568-1=-50.3\\%$ and $A=0.718/0.432=1.66$: coordination adds 66% more errors.</p><p>Break-even: the centralized system gains $0.282$ on a finance-like task and loses $0.286$ on a PlanCraft-like task, so it is better when $0.282f\\gt0.286(1-f)$, that is $f\\gt0.286/0.568=0.504$. The workload must be more than half decomposable before the multi-agent system pays, even with no extra charge for its turns.</p><p>Cautions. (1) The comparison holds total tokens fixed at a small budget, so each sub-agent reasons with a thin slice. With a larger budget, or when latency is the scarce resource, the trade can differ in either direction. (2) Two benchmark means stand in for two task classes: your tasks are not these benchmarks, the means average over model families, and real tasks lie on a continuum of decomposability. (3) Success rate ignores what a failure costs and the 3.8 times more turns of the centralized system. The usable conclusion is the sign pattern, to be confirmed on a sample of your own tasks.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Relative changes +80.8% and −50.3%"
            },
            {
              "pts": 1,
              "item": "Error amplification 0.57 and 1.66 with correct reading"
            },
            {
              "pts": 1,
              "item": "Break-even $f\\approx0.50$ from equating expected success"
            },
            {
              "pts": 1,
              "item": "Two valid cautions (fixed small budget, benchmark means as proxies, latency or cost of failure ignored)"
            }
          ]
        }
      ],
      "takeaway": "With tokens fixed, turns grow faster than linearly in team size, so each turn gets thinner. The average multi-agent gain is near zero and the per-task gain ranges from strongly positive to strongly negative, so the decision turns on how much of the workload decomposes."
    },
    {
      "id": "agt-memory-multi-x6",
      "title": "Reading an LLM annotator's agreement: accuracy, kappa and biased frequencies",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Cemri et al. (2025), Why Do Multi-Agent LLM Systems Fail?, Table 2 (LLM-as-a-judge pipeline) and Figure 1, adapted",
        "url": "https://arxiv.org/abs/2503.13657",
        "relation": "adapted from"
      },
      "stem": "<p>MAST's failure labels at scale come from an LLM annotator. Against human experts, the few-shot annotator is reported with accuracy 0.94, recall 0.77, precision 0.833, F1 0.80 and Cohen's $\\kappa=0.77$. Treat each decision as binary (a failure mode is present or absent in a trace) and consider 1,000 decisions.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Recover the prevalence of positive human labels and the confusion matrix (to the nearest integer per 1,000). Verify the reported F1 and $\\kappa$ from your matrix.",
          "hints": [
            "With prevalence $\\pi$: false negatives are $(1-\\text{recall})\\pi$ and false positives are $\\text{recall}\\cdot\\pi\\,(1/\\text{precision}-1)$. Their sum is $1-\\text{accuracy}$.",
            "$p_e$ is the sum over the two classes of the product of the two annotators' marginal rates."
          ],
          "solution": "<p>Let $\\pi$ be the share of positives according to the humans. $\\text{FN}=0.23\\pi$. $\\text{TP}=0.77\\pi$ and precision $0.833$ gives $\\text{FP}=0.77\\pi(1/0.833-1)=0.1544\\pi$. Errors sum to $1-0.94=0.06$, so $0.3844\\pi=0.06$ and $\\pi=0.156$.</p><p>Per 1,000 decisions: 156 positives, of which $\\text{TP}=120$ and $\\text{FN}=36$. $\\text{FP}=24$ and $\\text{TN}=820$.</p><p>Checks: accuracy $(120+820)/1000=0.94$. Recall $120/156=0.769$. Precision $120/144=0.833$. $F_1=2(0.833)(0.769)/(0.833+0.769)=0.80$.</p><p>Kappa: the annotator labels $144$ positive and $856$ negative, the humans $156$ and $844$. $p_e=(0.156)(0.144)+(0.844)(0.856)=0.0225+0.7225=0.7449$, and</p>$$\\kappa=\\frac{0.94-0.7449}{1-0.7449}=\\frac{0.1951}{0.2551}=0.765\\approx0.77.$$<p>The four reported statistics are mutually consistent and imply that about one decision in six is positive.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Prevalence $\\pi\\approx0.156$ from the error identity"
            },
            {
              "pts": 1,
              "item": "Confusion matrix TP 120, FN 36, FP 24, TN 820"
            },
            {
              "pts": 1,
              "item": "F1 = 0.80 verified"
            },
            {
              "pts": 1,
              "item": "$p_e=0.745$ and $\\kappa=0.765$"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "What accuracy and $\\kappa$ does an annotator that always answers 'absent' achieve on these data? Keeping the annotator's sensitivity and specificity from part (a), recompute accuracy, precision and $\\kappa$ when the prevalence is 5% and 1%. What does this say about reporting accuracy for rare failure modes?",
          "hints": [
            "Sensitivity is $120/156$ and specificity is $820/844$.",
            "At prevalence $\\pi$: $\\text{TP}=\\text{se}\\cdot\\pi$, $\\text{FP}=(1-\\text{sp})(1-\\pi)$."
          ],
          "solution": "<p>Always 'absent': accuracy $844/1000=0.844$. Its marginal is all negative, so $p_e=0.844=p_o$ and $\\kappa=0$. An accuracy of 0.94 is 10 points above a useless annotator, not 44 above a coin.</p><p>Sensitivity $\\text{se}=0.769$, specificity $\\text{sp}=0.9716$, false-positive rate $0.0284$.</p><table><thead><tr><th>Prevalence</th><th>Accuracy</th><th>Precision</th><th>$\\kappa$</th></tr></thead><tbody><tr><td>15.6%</td><td>0.940</td><td>0.833</td><td>0.765</td></tr><tr><td>5%</td><td>0.961</td><td>0.587</td><td>0.646</td></tr><tr><td>1%</td><td>0.970</td><td>0.215</td><td>0.325</td></tr></tbody></table><p>For example at 5%: $\\text{TP}=0.0385$, $\\text{FP}=0.0270$, accuracy $0.0385+0.9716\\cdot0.95=0.961$, precision $0.0385/0.0655=0.587$. As the mode gets rarer the same annotator looks better on accuracy and worse on everything that matters: at 1% prevalence almost four of five positive labels are false. Per-mode precision or $\\kappa$ is the quantity to report for rare modes.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "All-negative annotator: accuracy 0.844 and $\\kappa=0$"
            },
            {
              "pts": 1,
              "item": "Values at 5% (0.961, 0.587, 0.646) and 1% (0.970, 0.215, 0.325)"
            },
            {
              "pts": 1,
              "item": "Conclusion: accuracy rises while precision and kappa collapse as prevalence falls"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "With the same sensitivity and specificity, write the observed frequency of a mode as a function of its true frequency, and find the true frequency at which the two are equal. Correct observed frequencies of 13.2%, 6.0% and 2.0%. MAST reports one mode at 0.85%. What does that number tell you about the assumption that the pooled error rates apply to every mode?",
          "hints": [
            "Observed $=\\text{se}\\cdot\\pi+(1-\\text{sp})(1-\\pi)$.",
            "Invert the linear relation for $\\pi$."
          ],
          "solution": "<p>Observed frequency: $\\hat\\pi=\\text{se}\\,\\pi+(1-\\text{sp})(1-\\pi)=0.0284+0.7408\\,\\pi$. The annotator over-counts rare modes (false positives dominate) and under-counts common ones (misses dominate). The two are equal at $\\pi^{*}=(1-\\text{sp})/(1-\\text{se}+1-\\text{sp})=0.0284/0.2592=0.110$.</p><p>Correction: $\\pi=(\\hat\\pi-0.0284)/0.7408$. Observed 13.2% gives 14.0%. Observed 6.0% gives 4.3%. Observed 2.0% gives $-1.1\\%$, which is truncated to zero: at that level the observed count cannot be distinguished from false positives alone.</p><p>An observed frequency of 0.85% is below the pooled false-positive rate of 2.84%. If the pooled rates held for that mode, the annotator would report it at least 2.84% of the time even if it never occurred. So the pooled rates cannot apply uniformly: the false-positive rate for that mode must be far lower than the average, and others must be higher. The reported accuracy and $\\kappa$ are averages over modes with very different error profiles, and a ranking of modes by observed frequency, or a before-and-after comparison of one mode, needs per-mode validation.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Observed $=0.0284+0.7408\\pi$ and the direction of the bias on each side"
            },
            {
              "pts": 1,
              "item": "Fixed point $\\pi^{*}\\approx0.11$"
            },
            {
              "pts": 1,
              "item": "Corrected values 14.0%, 4.3% and a negative estimate truncated to 0"
            },
            {
              "pts": 1,
              "item": "Uses 0.85% below 2.84% to conclude that pooled error rates cannot hold for every mode"
            }
          ]
        }
      ],
      "takeaway": "An annotator's accuracy means little without the prevalence. Kappa and per-class precision show what agreement beyond chance there is, and misclassification inflates rare categories and deflates common ones, so frequency tables from an LLM judge need per-category validation."
    }
  ],
  "projects": [
    {
      "id": "agt-memory-multi-r1",
      "title": "Replicate the MAST annotator check and the failure distribution on public traces",
      "level": "replication",
      "hours": "10–16",
      "paper": {
        "label": "Cemri et al. (2025) — Why Do Multi-Agent LLM Systems Fail?",
        "url": "https://arxiv.org/abs/2503.13657"
      },
      "goal": "Reproduce, on a small scale, the paper's validation of an LLM annotator against human labels and its headline distribution of failures over the three categories. The aim is an honest check of how stable the category shares are to the choice of annotator model and prompt, not a match to the third decimal.",
      "data": "The paper releases MAST-Data (LLM-annotated traces from seven frameworks) and MAST-Data-human (traces labelled by three experts), linked from the paper together with the taxonomy definitions and annotator code. Use the human-labelled set for validation and a random sample of 150 to 300 traces from the large set for the distribution. Traces are long (the paper cites an average above 15,000 lines for its initial set), so budget tokens before you start.",
      "steps": [
        "Load the human-labelled traces and compute pairwise Cohen's kappa between the experts per failure mode and pooled.",
        "Implement an annotator: a prompt with the 14 definitions and a few examples that returns present or absent for each mode. Run it with one strong and one cheaper model.",
        "Compare each annotator with the human consensus: accuracy, precision, recall, F1 and kappa, pooled and per mode. Put the paper's Table 2 values next to yours.",
        "Annotate the sample from the large set with both annotators and compute the shares of the three categories with bootstrap confidence intervals over traces.",
        "Apply the misclassification correction from your per-mode sensitivity and specificity and report raw and corrected shares."
      ],
      "deliverables": [
        "Annotator code and prompts.",
        "A table of agreement statistics, pooled and per mode, for both annotator models, beside the paper's values.",
        "Category shares with intervals, raw and corrected, beside the paper's 44.2%, 32.3% and 23.5%.",
        "A note on which conclusions of the paper your replication supports, which it cannot test, and where the annotator model changes the picture."
      ],
      "acceptance": [
        "Pooled kappa between your strong annotator and the human labels is reported with a bootstrap interval, and compared with the paper's 0.77.",
        "Per-mode results are reported for every mode with at least 5 positive human labels, and the modes with fewer are listed as not assessable.",
        "Category shares from the two annotator models are compared with a paired bootstrap over traces.",
        "Every difference from the paper is attributed to a stated cause (sample, model, prompt, label aggregation) or marked as unexplained."
      ],
      "extensions": [
        "Annotate traces from your own multi-agent runs (the core project above) with the same pipeline and compare the profile with the paper's frameworks."
      ]
    }
  ]
}
);
