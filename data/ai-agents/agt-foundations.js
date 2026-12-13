LAB.module("ai-agents", {
  "id": "agt-foundations",
  "order": 1,
  "title": "Foundations: agentic systems and the LLMs under them",
  "summary": "CS329Z lectures 1–2: what an agent is (a loop around a language model with reasoning, memory, tools and an environment), how it differs from a workflow, and why reliability, cost and evaluation are the hard parts. Then the model underneath: sampling, attention and its linear-time variant, training stages, prefill and decode, the KV cache, test-time compute and context engineering. The equity-QR thread: token accounting as transaction-cost analysis, and benchmark scores read with the scepticism you apply to a backtest.",
  "sources": [
    {
      "label": "CS329Z lecture 1 slides: Intro to Agentic Systems",
      "url": "https://web.stanford.edu/class/cs329z/slides/lecture01.pdf"
    },
    {
      "label": "CS329Z lecture 2 slides: LLMs for Builders",
      "url": "https://web.stanford.edu/class/cs329z/slides/lecture02.pdf"
    },
    {
      "label": "Zaharia et al. (2024) — The Shift from Models to Compound AI Systems (BAIR blog)",
      "url": "https://bair.berkeley.edu/blog/2024/02/18/compound-ai-systems/"
    },
    {
      "label": "Weng (2023) — LLM Powered Autonomous Agents",
      "url": "https://lilianweng.github.io/posts/2023-06-23-agent/"
    },
    {
      "label": "Kapoor, Stroebl, Siegel, Nadgir & Narayanan — AI Agents That Matter (TMLR 2025)",
      "url": "https://arxiv.org/abs/2407.01502"
    },
    {
      "label": "Vaswani et al. (2017) — Attention Is All You Need",
      "url": "https://arxiv.org/abs/1706.03762"
    },
    {
      "label": "Katharopoulos, Vyas, Pappas & Fleuret (ICML 2020) — Transformers are RNNs: Fast Autoregressive Transformers with Linear Attention",
      "url": "https://arxiv.org/abs/2006.16236"
    },
    {
      "label": "Rajasekaran, Dixon, Ryan & Hadfield (Anthropic 2025) — Effective Context Engineering for AI Agents",
      "url": "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents"
    }
  ],
  "lessons": [
    {
      "id": "agt-foundations-1",
      "title": "Lecture 1: What are agentic systems?",
      "minutes": 150,
      "links": [
        {
          "label": "CS329Z lecture 1 slides",
          "url": "https://web.stanford.edu/class/cs329z/slides/lecture01.pdf"
        },
        {
          "label": "CS329Z lecture 1 video",
          "url": "https://youtu.be/DGI4vucR71w"
        },
        {
          "label": "Zaharia et al., The Shift from Models to Compound AI Systems (BAIR blog 2024)",
          "url": "https://bair.berkeley.edu/blog/2024/02/18/compound-ai-systems/"
        },
        {
          "label": "Weng, LLM Powered Autonomous Agents (2023)",
          "url": "https://lilianweng.github.io/posts/2023-06-23-agent/"
        },
        {
          "label": "Kapoor et al., AI Agents That Matter (TMLR 2025)",
          "url": "https://arxiv.org/abs/2407.01502"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>The two older definitions the lecture starts from: an agent as something that perceives and acts (the textbook view) and the agent–environment loop of reinforcement learning. The LLM-era change is that the policy is a pretrained language model, and that the model's own generated text counts as an <em>internal action</em> that updates the agent's state before any external action is taken.</li><li>The anatomy slide: LLM core, planning and reasoning, memory, tools, environment. Map each box onto one line of a ReAct trace (thought, action, observation, the transcript so far). Weng's post uses the same split into planning, memory and tool use.</li><li>Each reasoning pattern answers one specific failure. Acting grounds a chain of thought in observations, self-consistency averages out sampling noise, Reflexion carries a verbal lesson from a failed trial into the next one, debate and orchestrators split the work across roles. Ask of each one what extra tokens it costs.</li><li>Workflow versus agent: both are compound AI systems, and the only difference is who chooses the next step, your code or the model. The three engineering layers (system, data, evals) apply to both.</li><li>The closing list of challenges: errors compound over steps, rewards are sparse and rollouts expensive, context grows and drifts, finishing the task is not the same as behaving safely, and a single accuracy number hides consistency, robustness and how the agent fails.</li></ul><h3>Predict before you watch</h3><ol><li>An agent takes 20 steps and each step is right 95% of the time, independently. What is the chance the whole task succeeds? How many steps can you afford before the chance drops below one half?</li><li>Zaharia et al. give an illustrative coding example: a model solves 30% of problems. What do they say tripling the training budget buys, and what does a system that samples many candidates and tests them buy?</li><li>Kapoor et al. compare published HumanEval agents with a baseline that only re-asks GPT-4 up to five times when the example tests fail. Guess the accuracy of that baseline and its cost relative to the most expensive agent they tested.</li></ol><h3>Leave with</h3><p>An agent is a loop around a model, and the engineering questions are about the loop: who decides the next step, what the model sees at each step, how errors accumulate over steps, and what each extra point of accuracy costs.</p><h3>Equity-QR angle</h3><p>Most research pipelines you already run are workflows: fixed steps for data pull, cleaning, signal construction, backtest and report. Letting a model choose the steps helps where the path depends on what is found, such as tracing a data break through vendor files or reading a filing to explain an outlier. It misleads where a wrong intermediate step is silent: a mis-specified universe filter or a look-ahead join produces a clean-looking backtest. Measure the same things Kapoor et al. ask for: accuracy on tasks with a known answer, dollars per task, and the spread across five repeated runs. Treat an agent benchmark score the way you treat a backtest Sharpe ratio: ask how many variants were tried and what was held out.</p>"
    },
    {
      "id": "agt-foundations-2",
      "title": "Lecture 2: LLMs for builders",
      "minutes": 150,
      "links": [
        {
          "label": "CS329Z lecture 2 slides",
          "url": "https://web.stanford.edu/class/cs329z/slides/lecture02.pdf"
        },
        {
          "label": "CS329Z lecture 2 video",
          "url": "https://youtu.be/Vr1NzH8bT44"
        },
        {
          "label": "Vaswani et al., Attention Is All You Need (2017)",
          "url": "https://arxiv.org/abs/1706.03762"
        },
        {
          "label": "Katharopoulos et al., Transformers are RNNs (2020)",
          "url": "https://arxiv.org/abs/2006.16236"
        },
        {
          "label": "Rajasekaran et al., Effective Context Engineering for AI Agents (Anthropic 2025)",
          "url": "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li>A language model is a product of next-token conditionals, so it can be sampled. Greedy, temperature, top-$k$, top-$p$ and beam search are different ways of reading the same distribution, and they trade diversity against predictability and cost.</li><li>The attention layer, built up step by step: queries, keys and values, the causal mask, the $1/\\sqrt{d_k}$ scaling, softmax, the output projection, the residual connection, then several heads. The slide that warns you to pay attention is the one everything later depends on.</li><li>Linear attention: remove the softmax, regroup the matrix product so keys and values are multiplied first, and the layer becomes a recurrent update of a fixed-size state. Cost falls from quadratic to linear in context length, and the price is that new tokens see a compressed summary of the past and no longer see every earlier token.</li><li>Training in three stages (pretraining on filtered web text, midtraining on a mix tilted to target domains, post-training with instructions, preferences and verifiable rewards) and inference in two phases (prefill and decode). The KV cache, speculative decoding, reasoning effort, repeated sampling and self-consistency are all ways of spending or saving compute at inference.</li><li>What this means for an agent builder: structured input and output as the contract between components, and context engineering: what goes into the window, why more is not better (context rot), why you append and never edit the prefix (cache invalidation), and what to keep at compaction.</li></ul><h3>Predict before you watch</h3><ol><li>Vaswani et al. compare layer types by cost per layer, number of sequential operations and maximum path length. Fill in the row for self-attention and the row for a recurrent layer, and say for which sequence lengths self-attention is the cheaper of the two.</li><li>An agent inserts one line near the top of its system prompt at turn 30. Which parts of the KV cache can still be reused?</li><li>You have no verifier and draw 15 samples at non-zero temperature. Under what condition on the answer distribution does taking the most common answer beat a single sample?</li></ol><h3>Leave with</h3><p>Every limitation an agent harness has to work around (finite and expensive context, a cache that only survives appends, the need for diversity when sampling, the pressure towards structured output) follows from how the model is built, trained and served.</p><h3>Equity-QR angle</h3><p>Three habits carry over directly. First, token accounting is transaction-cost analysis: an agent that reads a 10-K in full on each of 40 turns pays for it 40 times unless the prefix is cached, and the bill is quadratic in the number of turns. Second, long context is not free alpha: with 150 pages of filings in the window, aggregation questions (how many segments reported a margin decline?) degrade well before the window is full, so test recall on your own documents as a function of length. Third, temperature is a variance knob: for numerical extraction you want low temperature and a schema, while for hypothesis generation you want diversity and a way to select afterwards. Measure cost per correct answer, not cost per call.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Compound AI system",
      "note": "A system that solves a task with several interacting components: more than one model call, retrievers, external tools (Zaharia et al. 2024). The unit you optimize and evaluate is the system, not the model."
    },
    {
      "term": "Workflow vs agent",
      "note": "Both are compound systems. In a workflow, code fixes the sequence of steps. In an agent, the model chooses the next step from what it has observed. Default to the workflow when the path is known in advance: it is cheaper, more predictable and easier to test."
    },
    {
      "term": "Agent loop",
      "note": "Observe, reason (internal action: generated text that changes only the agent's own state), act (external action: tool call or reply), append the observation, repeat until a stop condition. Components: LLM core, planning and reasoning, memory, tools, environment."
    },
    {
      "term": "Chain reliability",
      "formula": "P(\\text{success})=p^{n},\\qquad n_{1/2}=\\frac{\\ln 2}{-\\ln p}\\approx\\frac{0.69}{1-p}",
      "note": "n independent steps, each right with probability p, no recovery. p = 0.95 gives a half-life of 13.5 steps. Doubling the horizon needs half the per-step error."
    },
    {
      "term": "Step with a checker",
      "formula": "p_{\\text{eff}}=\\frac{p}{1-(1-p)d},\\qquad \\mathbb{E}[\\text{attempts}]=\\frac{1}{1-(1-p)d}",
      "note": "A checker that catches a wrong step with probability d (no false alarms) and triggers a fresh retry. p = 0.95, d = 0.8: per-step accuracy 0.9896 for 4.2% more calls."
    },
    {
      "term": "Coverage of repeated sampling",
      "formula": "\\text{coverage}@k=1-(1-p)^{k},\\qquad \\mathbb{E}[\\text{calls}]=\\frac{1-(1-p)^{k}}{p}",
      "note": "Probability that at least one of k independent samples is correct, and the expected number of calls when you stop at the first success. Turns into accuracy only with a verifier. Per task, not per benchmark: average the formula over tasks, do not plug in the average p."
    },
    {
      "term": "Self-consistency",
      "note": "Sample several reasoning paths at non-zero temperature and return the most frequent final answer (Wang et al. 2023). Converges to the modal answer of the model's answer distribution: helps exactly when the correct answer is the mode, and hurts when a wrong answer is."
    },
    {
      "term": "Cost-controlled evaluation",
      "note": "Report accuracy together with dollar cost and plot the Pareto frontier. Mixing two agents at random reaches any point on the segment between them, so the frontier is the upper convex hull. An agent below it is dominated even if no single agent beats it on both axes (Kapoor et al.)."
    },
    {
      "term": "Holdout by level of generality",
      "note": "Kapoor et al.: a distribution-specific benchmark must hold out in-distribution samples, a task-specific one out-of-distribution samples, a domain-general one whole tasks, a general-purpose one whole domains. Without the right holdout, agents can win with shortcuts."
    },
    {
      "term": "Autoregressive factorization and loss",
      "formula": "P(x_{1:n})=\\prod_{t=1}^{n}P(x_t\\mid x_{\\lt t}),\\qquad \\ell_t=-\\log P_\\theta(x_t\\mid x_{\\lt t})",
      "note": "The model is generative, so it can be sampled. Training minimizes the average negative log-probability of the observed next token (cross-entropy against a one-hot target). Sum logs, never multiply probabilities."
    },
    {
      "term": "Temperature and nucleus sampling",
      "formula": "p_i(T)=\\frac{e^{z_i/T}}{\\sum_j e^{z_j/T}}\\propto p_i(1)^{1/T}",
      "note": "T below 1 sharpens, T above 1 flattens, T to 0 is greedy. Top-p keeps the smallest set of most likely tokens whose mass reaches p, then renormalizes. Dividing probabilities by T and renormalizing would change nothing: the division acts on logits."
    },
    {
      "term": "Scaled dot-product attention",
      "formula": "\\operatorname{Attention}(Q,K,V)=\\operatorname{softmax}\\!\\Big(\\frac{QK^{\\top}}{\\sqrt{d_k}}+M\\Big)V",
      "note": "M is the causal mask (minus infinity above the diagonal). With unit-variance components the dot product has variance d_k, and the scaling keeps the softmax out of its flat region (Vaswani et al. §3.2.1)."
    },
    {
      "term": "Self-attention vs recurrence",
      "formula": "\\text{self-attention: }O(n^{2}d),\\ O(1),\\ O(1)\\qquad\\text{recurrent: }O(nd^{2}),\\ O(n),\\ O(n)",
      "note": "Cost per layer, sequential operations, maximum path length (Vaswani et al., Table 1). Self-attention is cheaper per layer when n is below d. Agent contexts have n far above d, so the quadratic term dominates."
    },
    {
      "term": "Linear attention as a recurrence",
      "formula": "S_i=S_{i-1}+\\phi(K_i)V_i^{\\top},\\quad Z_i=Z_{i-1}+\\phi(K_i),\\quad V_i'=\\frac{\\phi(Q_i)^{\\top}S_i}{\\phi(Q_i)^{\\top}Z_i}",
      "note": "Katharopoulos et al.: replace the softmax similarity by a kernel with feature map φ (they use elu(x)+1). Time is linear in n, and the decode state has constant size. The state holds D×M numbers per head, so it cannot store many more than D key–value pairs without interference."
    },
    {
      "term": "KV cache and the prefix rule",
      "formula": "\\text{bytes per token}=2\\,L\\,d_{\\text{model}}\\,b",
      "note": "Keys and values of every layer are kept for every past token (b bytes per number). L = 32, d_model = 4096, 16-bit floats: 0.5 MiB per token, 105 GB at 200k tokens. A token's cache entry depends on all tokens before it, so an edit at position i invalidates everything from i on. Append, never rewrite."
    },
    {
      "term": "Agent-loop input tokens",
      "formula": "\\sum_{t=1}^{T}\\big(P_0+g\\,(t-1)\\big)=T\\,P_0+g\\,\\frac{T(T-1)}{2}",
      "note": "Prefix P0, context growth g per turn, T turns, no compaction. Quadratic in T. With an append-only prefix cache nearly all of it is billed at the cached-read rate. One changing token at the top of the prompt turns every turn into a full cache write."
    }
  ],
  "flashcards": [
    {
      "q": "What distinguishes an agent from a workflow, if both are compound AI systems?",
      "a": "Who chooses the next step. In a workflow the control flow is written in code and the model fills in the steps. In an agent the model decides which step comes next from its observations."
    },
    {
      "q": "In the LLM-agent view of the lecture, what is reasoning?",
      "a": "An internal action: text the model generates that changes only the agent's own state (its context), not the environment. It makes the mapping from observation to external action easier to learn and to inspect."
    },
    {
      "q": "Each step is right with probability 0.95 and a task needs 20 steps. Success probability, and the 50% horizon?",
      "a": "$0.95^{20}=0.358$. The horizon is $\\ln 0.5/\\ln 0.95=13.5$ steps, close to the rule of thumb $0.69/(1-p)=13.9$."
    },
    {
      "q": "Why does Kapoor et al.'s retry baseline matter for reading agent papers?",
      "a": "Re-asking GPT-4 up to five times when the example tests fail (\"retry\", and \"warming\" with rising temperature) was statistically indistinguishable in accuracy from the best published HumanEval agents they tested, at lower cost (over 50 times lower than the most expensive one). So accuracy alone cannot show that an architecture is the source of a gain: cost must be reported and controlled."
    },
    {
      "q": "Why is the cost–accuracy Pareto frontier convex?",
      "a": "Running agent A with probability $w$ and agent B otherwise gives expected cost and expected accuracy on the segment between them. Any agent below that segment is dominated by the mixture."
    },
    {
      "q": "What must be held out to claim an agent is domain-general, according to Kapoor et al.?",
      "a": "Whole tasks. (In-distribution samples for a distribution-specific benchmark, out-of-distribution samples for a task-specific one, domains for a general-purpose one.)"
    },
    {
      "q": "Coverage after $k$ independent samples with per-sample success $p$, and the expected number of calls if you stop at the first verified success?",
      "a": "Coverage $1-(1-p)^k$. Expected calls $(1-(1-p)^k)/p$. With $p=0.6$, $k=5$: 0.990 and 1.65 calls."
    },
    {
      "q": "When does self-consistency (majority vote over samples) make accuracy worse?",
      "a": "When the model's most frequent answer on that task is wrong. Voting converges to the mode of the answer distribution, so a per-sample accuracy of 0.4 against one wrong answer at 0.6 falls to 0.317 with five votes."
    },
    {
      "q": "Why divide $QK^\\top$ by $\\sqrt{d_k}$?",
      "a": "With independent unit-variance components the dot product has variance $d_k$. Unscaled scores grow with dimension and push the softmax into a region with very small gradients."
    },
    {
      "q": "Vaswani et al., Table 1: self-attention vs a recurrent layer.",
      "a": "Self-attention: $O(n^2d)$ per layer, $O(1)$ sequential operations, $O(1)$ maximum path length. Recurrent: $O(nd^2)$, $O(n)$, $O(n)$. Constant path length and full parallelism are why transformers train well. The $n^2$ term is why long context is expensive."
    },
    {
      "q": "What algebraic step turns attention into a recurrent network in Katharopoulos et al.?",
      "a": "Writing the similarity as $\\phi(q)^\\top\\phi(k)$ and using associativity: $\\sum_j(\\phi(Q_i)^\\top\\phi(K_j))V_j=\\phi(Q_i)^\\top\\sum_j\\phi(K_j)V_j^\\top$. The sum over $j\\le i$ is a running state updated once per token."
    },
    {
      "q": "What does linear attention give up relative to softmax attention?",
      "a": "Direct access to every past token. New tokens read a fixed-size state, so many stored items interfere, and the kernel cannot sharpen onto one key the way a softmax with large scores can. It is cheaper and weaker on long-context retrieval."
    },
    {
      "q": "Why must an agent's context be append-only for the KV cache to help?",
      "a": "With causal attention the cached keys and values of token $i$ depend on all earlier tokens. Changing or inserting anything at position $i$ invalidates every entry from $i$ onward, so they must be recomputed (and billed as uncached input)."
    },
    {
      "q": "Prefill vs decode: which one is parallel, and which one sets tokens per second?",
      "a": "Prefill processes all prompt tokens in one parallel pass and sets the time to first token. Decode generates one token per pass, reusing the KV cache, and sets the output tokens per second."
    },
    {
      "q": "What is context rot, and what does it imply for an agent?",
      "a": "Accuracy of recall and reasoning over the context degrades as the window fills, gradually and well before the hard limit. So the aim is the smallest set of high-signal tokens: retrieve just in time, clear old tool results, compact, keep notes outside the window, or give subtasks to sub-agents with clean contexts."
    },
    {
      "q": "Speculative decoding: probability that a draft token is accepted, and the expected tokens per target pass?",
      "a": "Acceptance probability $\\sum_x\\min(p(x),q(x))$ for target $p$ and draft $q$. With acceptance rate $\\alpha$ and $\\gamma$ drafted tokens: $(1-\\alpha^{\\gamma+1})/(1-\\alpha)$ tokens per pass (Leviathan et al. 2023). The output distribution is exactly the target's."
    }
  ],
  "projects": [
    {
      "id": "agt-foundations-p1",
      "title": "A bare agent loop on public filings data, with a cost meter and a reliability report",
      "level": "core",
      "hours": "10–14",
      "goal": "Write an agent loop from scratch (no agent framework): messages in, tool calls out, observations appended, stop condition. Run it on 60 questions about public companies whose answers are computable from structured data, and report accuracy, dollars per task, steps per task and run-to-run consistency. The point is to see the quantities of this module in your own logs: per-step error, compounding, and the cost of each accuracy point.",
      "data": "The SEC's public EDGAR XBRL company-facts data (data.sec.gov; set a descriptive User-Agent and respect the rate limit). Pick 20 large US companies and write 3 question templates with a ground truth you compute yourself from the JSON, for example year-over-year revenue growth, gross margin change in basis points, and which of two firms had the higher R&D-to-revenue ratio. Public data only, never employer data or code. Any chat model with tool calling, hosted or local.",
      "steps": [
        "Build the ground-truth table first, in plain Python, and check 10 answers by hand against the filings.",
        "Implement three tools with JSON schemas: get_facts(ticker, concept, fiscal_year), calculator(expression), finish(answer). Validate arguments against the schema before executing and return errors to the model as observations.",
        "Write the loop: system prompt, tool schemas, append-only message list, a cap of 12 steps. Log every call with input tokens, cached input tokens, output tokens, latency and the tool result size.",
        "Write a fixed workflow for the same questions (parse the question with one model call, fetch in code, compute in code) as the baseline.",
        "Run agent and workflow 5 times each on all 60 questions. Compute accuracy with a 95% interval over tasks, mean cost per task, and for each task the fraction of the 5 runs that were correct.",
        "Label every failed agent run with its first wrong step (wrong concept, wrong year, arithmetic, gave up, schema error) and estimate a per-step error rate. Compare the observed success rate with $p^n$ for the observed step counts.",
        "Add one checker (for example, recompute the final number in code from the fetched facts and retry once on mismatch) and rerun."
      ],
      "deliverables": [
        "Loop, tools and workflow baseline in under 400 lines, with tests for the tool layer.",
        "A results table: accuracy, interval, cost per task, steps per task, share of tasks correct in all 5 runs, for workflow, agent and agent with checker.",
        "A cost–accuracy plot with the three systems and the convex frontier.",
        "A one-page failure analysis with the first-wrong-step taxonomy."
      ],
      "acceptance": [
        "Ground truth reproduced by an independent script for all 60 questions.",
        "Token counts in your log match the provider's usage fields (or the local tokenizer) to within 1% per run.",
        "Accuracy is reported with a 95% interval and with the all-5-runs-correct rate, and the two are discussed separately.",
        "The per-step error estimate predicts the end-to-end success rate to within 10 percentage points, or the report explains the gap (dependence between steps, recovery, heterogeneous tasks).",
        "The report states which system you would deploy and at what cost per correct answer."
      ],
      "extensions": [
        "Add 20 questions that need a footnote or a restated figure and see which system degrades.",
        "Replace the model by a cheaper one for the first attempt and escalate on checker failure. Place the result on the cost–accuracy plot."
      ]
    },
    {
      "id": "agt-foundations-p2",
      "title": "Context accounting lab: prefill, decode, cache hits, context rot and compaction",
      "level": "core",
      "hours": "8–12",
      "goal": "Measure on one machine the four facts about serving that shape harness design: prefill time grows with prompt length, decode speed does not depend much on it, a changed prefix throws the cache away, and answer quality falls as the window fills. Then compare two compaction policies on a task where you can score what was lost.",
      "data": "A local model served with llama.cpp or Ollama (any 4–8B instruct model with a context window of at least 32k tokens), or a hosted API that reports cached input tokens. Haystack text: annual reports (10-K) of 10 public companies from SEC EDGAR, split into paragraphs.",
      "steps": [
        "Timing: for prompt lengths 1k, 2k, 4k, 8k, 16k, 32k tokens measure time to first token and output tokens per second (64 output tokens, 5 repeats each).",
        "Cache: send a 16k-token prompt twice, then send it with one extra line appended, then with one word changed in the first line. Record time to first token (local) or cached input tokens (API) each time.",
        "Retrieval probe: plant one sentence with a made-up fact in a haystack of length 2k to 32k at 5 depths and ask for it. 20 trials per cell.",
        "Aggregation probe: label 200 paragraphs as mentioning a goodwill impairment or not (plant them yourself so the truth is known), put N of them in context and ask for the count. Vary N so the context spans 2k to 32k tokens.",
        "Compaction: simulate a 30-turn session in which facts needed at the end are scattered through tool results. Compare (a) summarise everything into 500 tokens when the window reaches 70%, (b) drop old tool results but keep a running notes file the model writes. Score the final answers."
      ],
      "deliverables": [
        "Plots: time to first token and tokens per second vs prompt length. Cache experiment table.",
        "Accuracy heat map (length × depth) for the retrieval probe and accuracy vs length for the aggregation probe.",
        "Compaction comparison: final-task accuracy, total input tokens, number of compactions.",
        "A half-page list of harness rules you would adopt, each tied to one measurement."
      ],
      "acceptance": [
        "Time to first token is fitted against prompt length and the fit (linear or mildly super-linear) is reported with residuals.",
        "The appended-line request reuses at least 95% of the prefix (by cached tokens or by a time to first token within 20% of the suffix-only cost). The changed-first-line request reuses less than 5%.",
        "Both probes report accuracy with binomial 95% intervals, and the report states the context length at which the aggregation probe falls below 80% of its short-context accuracy.",
        "The compaction comparison uses the same 30-turn scripts and seeds for both policies and at least 20 sessions."
      ],
      "extensions": [
        "Repeat the aggregation probe with the relevant paragraphs retrieved by BM25 into a 2k-token context and compare cost per correct answer.",
        "Give the counting task to sub-calls of 4k tokens each and sum in code, in the spirit of recursive language models."
      ]
    },
    {
      "id": "agt-foundations-p3",
      "title": "Softmax vs linear attention: equivalence, speed and memory capacity",
      "level": "stretch",
      "hours": "14–20",
      "goal": "Implement causal softmax attention and causal linear attention (feature map elu(x)+1) in PyTorch or NumPy, show that the parallel and the recurrent form of linear attention give the same output, measure how decode cost scales with length for both, and measure the capacity limit of the fixed-size state on a key–value recall task.",
      "data": "Synthetic. Key–value recall: a sequence of N random (key, value) token pairs followed by a query key, and the target is its value. Vary N from 4 to 512. No external data needed.",
      "steps": [
        "Write single-head causal softmax attention with a KV cache and check it against torch.nn.functional.scaled_dot_product_attention with a causal mask.",
        "Write causal linear attention twice: the parallel form with cumulative sums and the recurrent form with states S and Z. Check they agree.",
        "Benchmark per-token decode time and memory for both layers for N from 1k to 64k tokens (random inputs, no training).",
        "Train two small models (2 layers, 4 heads, width 128) on key–value recall, one with softmax and one with linear attention, with a curriculum over N.",
        "Plot recall accuracy against N for both, and repeat for the linear model at widths 64, 128 and 256 per head dimension to see how the breakdown point moves."
      ],
      "deliverables": [
        "Tested implementations of the three forward passes.",
        "Scaling plots: decode time per token and state or cache size vs N.",
        "Recall accuracy vs N for softmax and for linear attention at three widths.",
        "A short note relating the breakdown point to the head dimension."
      ],
      "acceptance": [
        "Parallel and recurrent linear attention agree to a maximum absolute difference below 1e-5 in float32 on sequences of length 4096.",
        "Softmax attention matches the library reference to 1e-5.",
        "Per-token decode time of the recurrent form varies by less than 20% from N = 1k to N = 64k, while the softmax form with a KV cache grows at least 10-fold.",
        "The softmax model reaches at least 95% recall at N = 256. For the linear model the report gives the N at which recall drops below 90% at each width, with 3 seeds."
      ],
      "extensions": [
        "Add a decay gate to the state update and repeat the recall experiment.",
        "Build a hybrid: linear attention in all layers but one softmax layer, and see how much recall returns per unit of extra cost."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The definition of an agent has stopped being the interesting question. The open work is quantitative: how reliable a loop is over many steps and many runs, what a point of accuracy costs once retries and scaffolds are counted, and how much of the context window is usable. On the model side, softmax attention with a KV cache remains the default, while linear-time mixers and hybrids compete on cost for long contexts and lose on retrieval. On the harness side, the response to degrading long-context accuracy is to manage context actively (just-in-time retrieval, compaction, notes, sub-agents, recursive calls), and test-time compute is treated as a budget to be allocated, with a verifier where one exists.",
    "threads": [
      {
        "title": "Reliability as a separate axis from capability",
        "why": "Mean accuracy on a benchmark says little about whether an agent gives the same result twice, survives small changes in prompts and tools, or fails in a recognisable way. Recent work defines metrics for consistency, robustness, predictability and safety and finds that they improve more slowly than accuracy across model generations. Shared infrastructure that logs cost and traces for many agent and benchmark pairs makes such comparisons possible.",
        "refs": [
          {
            "label": "Rabanser, Kapoor, Kirgis, Liu, Utpala & Narayanan (2026) — Towards a Science of AI Agent Reliability",
            "url": "https://arxiv.org/abs/2602.16666"
          },
          {
            "label": "Kapoor, Stroebl et al. (2025) — Holistic Agent Leaderboard: The Missing Infrastructure for AI Agent Evaluation",
            "url": "https://arxiv.org/abs/2510.11977"
          },
          {
            "label": "Kapoor, Stroebl, Siegel, Nadgir & Narayanan (2024) — AI Agents That Matter",
            "url": "https://arxiv.org/abs/2407.01502"
          }
        ]
      },
      {
        "title": "How much of a long context is usable",
        "why": "Planted-fact retrieval is nearly solved, while tasks that need tracing or aggregation over the whole context degrade as inputs grow, including for models that advertise very large windows. This is the empirical basis for treating context as a budget. One response keeps the long input outside the window and lets the model inspect it through code and recursive sub-calls.",
        "refs": [
          {
            "label": "Hsieh et al. (2024) — RULER: What's the Real Context Size of Your Long-Context Language Models?",
            "url": "https://arxiv.org/abs/2404.06654"
          },
          {
            "label": "Hong, Troynikov & Huber (2025) — Context Rot: How Increasing Input Tokens Impacts LLM Performance (Chroma technical report)",
            "url": "https://www.trychroma.com/research/context-rot"
          },
          {
            "label": "Bertsch, Pratapa, Mitamura, Neubig & Gormley (2025) — Oolong: Evaluating Long Context Reasoning and Aggregation Capabilities",
            "url": "https://arxiv.org/abs/2511.02817"
          },
          {
            "label": "Zhang, Kraska & Khattab (2025) — Recursive Language Models",
            "url": "https://arxiv.org/abs/2512.24601"
          },
          {
            "label": "Rajasekaran, Dixon, Ryan & Hadfield (2025) — Effective Context Engineering for AI Agents",
            "url": "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents"
          }
        ]
      },
      {
        "title": "Linear-time sequence mixers and hybrids",
        "why": "Kernelised attention showed that a causal transformer layer can be run as a recurrent network with a fixed-size state. Later designs add gating and a delta-rule update so the state can erase and overwrite, which improves retrieval, and combine such layers with some full attention. For agent builders the question is which workloads tolerate a compressed state and which need exact lookup over the whole history.",
        "refs": [
          {
            "label": "Katharopoulos, Vyas, Pappas & Fleuret (2020) — Transformers are RNNs: Fast Autoregressive Transformers with Linear Attention",
            "url": "https://arxiv.org/abs/2006.16236"
          },
          {
            "label": "Yang, Kautz & Hatamizadeh (2024) — Gated Delta Networks: Improving Mamba2 with Delta Rule",
            "url": "https://arxiv.org/abs/2412.06464"
          }
        ]
      },
      {
        "title": "Test-time compute as a budget",
        "why": "Coverage rises steadily with the number of samples over several orders of magnitude, and with an automatic verifier that becomes accuracy. Without one, majority voting and reward models stop improving after a few hundred samples. The aggregate power-law shape has been traced to a heavy-tailed distribution of per-task success probabilities, which matters for forecasting what more samples will buy.",
        "refs": [
          {
            "label": "Brown, Juravsky, Ehrlich, Clark, Le, Ré & Mirhoseini (2024) — Large Language Monkeys: Scaling Inference Compute with Repeated Sampling",
            "url": "https://arxiv.org/abs/2407.21787"
          },
          {
            "label": "Schaeffer et al. (2025) — How Do Large Language Monkeys Get Their Power (Laws)?",
            "url": "https://arxiv.org/abs/2502.17578"
          },
          {
            "label": "Wang et al. (2023) — Self-Consistency Improves Chain of Thought Reasoning in Language Models",
            "url": "https://arxiv.org/abs/2203.11171"
          },
          {
            "label": "Snell et al. (2024) — Scaling LLM Test-Time Compute Optimally can be More Effective than Scaling Model Parameters",
            "url": "https://arxiv.org/abs/2408.03314"
          }
        ]
      },
      {
        "title": "Structured output: the contract and its cost",
        "why": "Components of a compound system need a shared format, and constrained decoding with finite-state machines enforces one at the token level while reusing the KV cache across calls. There is also evidence that strict format requirements can lower reasoning performance, so where and how the constraint is applied is a design choice to measure.",
        "refs": [
          {
            "label": "Zheng et al. (2023) — SGLang: Efficient Execution of Structured Language Model Programs",
            "url": "https://arxiv.org/abs/2312.07104"
          },
          {
            "label": "Tam, Wu, Tsai, Lin, Lee & Chen (2024) — Let Me Speak Freely? A Study on the Impact of Format Restrictions on Performance of Large Language Models",
            "url": "https://arxiv.org/abs/2408.02442"
          }
        ]
      }
    ],
    "openQuestions": [
      "Is there a per-step reliability measure that predicts end-to-end success on long tasks across agents, given that steps are neither independent nor equally hard?",
      "How should a cost–accuracy frontier be reported when prices change monthly and caching makes cost depend on the harness as much as on the model?",
      "Which agent workloads can run on a fixed-size recurrent state, and which need exact attention over the full history?",
      "Can the usable fraction of a context window be predicted from the task type (lookup, tracing, aggregation) without running the benchmark?",
      "When a verifier is imperfect, how many samples are worth drawing before false acceptances outweigh the added coverage?"
    ],
    "brainstorm": [
      "Take one research task you do weekly and write it both ways, as a fixed workflow and as an agent. Which steps would you never let a model choose, and why?",
      "Pick an agent paper you trust and look for three numbers: cost per task, number of repeated runs, and what was held out. What can you still conclude if any of them is missing?",
      "Your backtest framework has guards against look-ahead. What is the equivalent guard against a benchmark shortcut in an agent evaluation?",
      "Where in your own documents would an aggregation question fail at 100k tokens of context, and how would you find out cheaply?"
    ]
  }
}
);
