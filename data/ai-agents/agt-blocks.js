LAB.module("ai-agents", {
  "id": "agt-blocks",
  "order": 2,
  "title": "Building blocks: retrieval and tools",
  "summary": "CS329Z lectures 3 and 4: how a retrieval pipeline is indexed, scored and evaluated (BM25, DPR, ColBERT, hybrid search, agentic RAG) and how a model is given tools (Toolformer, Gorilla, function calling, MCP) and tested on them (BFCL, tau-bench). The deep layer adds hand-computable problems on retrieval metrics, BM25, contrastive training, RAG marginalisation, the Toolformer filter, pass^k and token budgets, with an equity-research thread on filings search and point-in-time correctness.",
  "sources": [
    {
      "label": "CS329Z lecture 3 slides: RAG + Agents",
      "url": "https://web.stanford.edu/class/cs329z/slides/lecture03.pdf"
    },
    {
      "label": "CS329Z lecture 4 slides: Tool Use",
      "url": "https://web.stanford.edu/class/cs329z/slides/lecture04.pdf"
    },
    {
      "label": "Lewis et al. (2020), Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks",
      "url": "https://arxiv.org/abs/2005.11401"
    },
    {
      "label": "Karpukhin et al. (2020), Dense Passage Retrieval for Open-Domain Question Answering",
      "url": "https://arxiv.org/abs/2004.04906"
    },
    {
      "label": "Khattab & Zaharia (2020), ColBERT: Efficient and Effective Passage Search via Contextualized Late Interaction over BERT",
      "url": "https://arxiv.org/abs/2004.12832"
    },
    {
      "label": "Schick et al. (2023), Toolformer: Language Models Can Teach Themselves to Use Tools",
      "url": "https://arxiv.org/abs/2302.04761"
    },
    {
      "label": "Patil et al. (2023), Gorilla: Large Language Model Connected with Massive APIs",
      "url": "https://arxiv.org/abs/2305.15334"
    },
    {
      "label": "Model Context Protocol specification, revision 2025-06-18",
      "url": "https://modelcontextprotocol.io/specification/2025-06-18"
    },
    {
      "label": "Yao et al. (2024), tau-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains",
      "url": "https://arxiv.org/abs/2406.12045"
    },
    {
      "label": "Cormack, Clarke & Büttcher (2009), Reciprocal Rank Fusion outperforms Condorcet and individual Rank Learning Methods (SIGIR 2009)",
      "url": "http://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf"
    }
  ],
  "lessons": [
    {
      "id": "agt-blocks-1",
      "title": "Retrieval-augmented generation: indexing, retrievers, agentic RAG and failure modes (lecture 3)",
      "minutes": 140,
      "links": [
        {
          "label": "CS329Z lecture 3 slides: RAG + Agents",
          "url": "https://web.stanford.edu/class/cs329z/slides/lecture03.pdf"
        },
        {
          "label": "CS329Z lecture 3 video",
          "url": "https://youtu.be/psLc-46GqY0"
        },
        {
          "label": "Lewis et al. (2020), Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (NeurIPS 2020)",
          "url": "https://arxiv.org/abs/2005.11401"
        },
        {
          "label": "Karpukhin et al. (2020), Dense Passage Retrieval (EMNLP 2020)",
          "url": "https://arxiv.org/abs/2004.04906"
        },
        {
          "label": "Khattab & Zaharia (2020), ColBERT (SIGIR 2020)",
          "url": "https://arxiv.org/abs/2004.12832"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li><strong>RAG as a latent-variable model.</strong> The retrieved passage $z$ is a latent variable, the retriever is a prior $p(z\\mid x)$, the generator is a likelihood $p(y\\mid x,z)$, and the sum is cut to the top $K$ passages. RAG-Sequence marginalises once per answer, RAG-Token once per output token. In the paper only the query encoder and the generator are fine-tuned; the passage encoder and its index stay fixed.</li><li><strong>Indexing is a modelling choice.</strong> Chunk size and overlap, a context sentence prepended to each chunk (contextual retrieval), pooling after the encoder has seen the whole document (late chunking), summary trees (RAPTOR) and entity graphs (GraphRAG) all decide what one vector is allowed to mean. Approximate nearest-neighbour search (IVF, PQ, HNSW) then gives up a little recall for a large speed-up.</li><li><strong>Three scoring families and where each fails.</strong> BM25 matches exact terms with saturating term frequency and length normalisation. DPR is a bi-encoder trained with in-batch negatives plus a BM25 hard negative. ColBERT keeps one vector per token and scores with MaxSim. Cross-encoders are accurate but can only rerank a shortlist. Hybrid search fuses ranked lists with reciprocal rank fusion.</li><li><strong>Retriever metrics.</strong> Hit@$k$, Recall@$k$, MRR@$k$ and nDCG@$k$ answer different questions. Know which one bounds the end-to-end answer rate for a reader that sees the top $k$.</li><li><strong>Retrieval inside the loop.</strong> Agentic RAG turns retrieval into an action with three decisions: whether to retrieve, what to ask, and whether the result is good enough (Self-RAG, CRAG, Search-R1). The closing taxonomy sorts failures into retrieval-side, reader-side and loop-side.</li></ul><h3>Predict before you watch</h3><ol><li>DPR beats BM25 in top-20 retrieval accuracy on four of the five QA datasets in its main table. Which dataset does BM25 win, and what property of how that dataset was built explains it?</li><li>When RAG is fine-tuned end to end, which of the three networks (passage encoder, query encoder, generator) receive gradient updates, and what would updating the remaining one force you to do as it changes?</li><li>On MS MARCO, how many times slower is a BERT-base cross-encoder that reranks 1,000 passages than ColBERT reranking the same list: about 2 times, 20 times or more than 100 times?</li></ol><h3>Leave with</h3><p>Retrieval sets a ceiling and the reader decides how far below it you land: the generator cannot use a passage that was never returned, and it does not reliably use every passage that was. Measure the two stages separately.</p><h3>Equity-QR angle</h3><p>The obvious use is question answering over filings, transcripts and broker notes. Tickers, CUSIPs, line-item names and dates are rare literals, which is where BM25 wins and a single dense vector loses; paraphrased concepts (pricing pressure, channel inventory) go the other way, so start with hybrid search. Two things mislead. First, a chunk such as &quot;revenue grew 3% over the previous quarter&quot; carries no issuer or period, so a retriever returns the right sentence for the wrong company unless the context is attached at index time. Second, an index built today contains restated figures and later filings, so any LLM-derived feature that is backtested needs an index filtered by the timestamp at which each document became public. Measure Recall@$k$ on a hand-labelled question set, then answer accuracy with gold passages against answer accuracy with retrieved passages. The gap between those two numbers tells you whether to work on the retriever or on the reader.</p>"
    },
    {
      "id": "agt-blocks-2",
      "title": "Tool use and function calling: Toolformer, Gorilla, MCP and how tool use is evaluated (lecture 4)",
      "minutes": 150,
      "links": [
        {
          "label": "CS329Z lecture 4 slides: Tool Use",
          "url": "https://web.stanford.edu/class/cs329z/slides/lecture04.pdf"
        },
        {
          "label": "CS329Z lecture 4 video",
          "url": "https://youtu.be/s0S38lz6O7M"
        },
        {
          "label": "Schick et al. (2023), Toolformer (NeurIPS 2023)",
          "url": "https://arxiv.org/abs/2302.04761"
        },
        {
          "label": "Patil et al. (2024), Gorilla (NeurIPS 2024)",
          "url": "https://arxiv.org/abs/2305.15334"
        },
        {
          "label": "Model Context Protocol specification, revision 2025-06-18",
          "url": "https://modelcontextprotocol.io/specification/2025-06-18"
        },
        {
          "label": "Homework 1 \"Build an agentic harness\" (no agent frameworks)",
          "url": "https://github.com/cs329z/assignment1-harness"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li><strong>Why tools, and what a tool is.</strong> Three gaps: what the model cannot compute exactly, what it never saw in training, and what it cannot reach. A tool is a function interface to a program that runs outside the model. The model writes the call and its arguments, and something else executes it.</li><li><strong>Toolformer's self-supervision.</strong> Sample candidate API calls at positions where the model itself gives a call a high probability, execute them, and keep a call only if its result lowers a weighted loss on the following tokens by at least a threshold. Fine-tune on the surviving calls. No human labels of when a call is useful.</li><li><strong>Scaling the number of tools.</strong> ToolkenGPT adds one learned token embedding per tool to a frozen model. ToolLLM pairs a fine-tuned model with an API retriever over more than 16,000 APIs. Gorilla trains with retrieved documentation in the prompt and measures hallucination by matching the abstract syntax tree of the generated call against a database of real APIs.</li><li><strong>Interfaces instead of fine-tuning.</strong> REST gives endpoints and prose documentation, function calling gives a JSON Schema per tool, and MCP standardises discovery and invocation (<code>tools/list</code>, <code>tools/call</code>) over JSON-RPC 2.0 between hosts, clients and servers. Watch the split between the token the agent presents to the server and the token the server presents to the upstream API.</li><li><strong>Evaluation and failure modes.</strong> BFCL checks single calls (AST match, execution, state), including whether the model abstains when no listed function fits. $\\tau$-bench puts a simulated user and a policy document in the loop and reports $\\text{pass}^k$, the probability that all of $k$ trials succeed. The failure list separates single-call, multi-step and conversation-level errors.</li></ul><h3>Predict before you watch</h3><ol><li>Toolformer keeps a sampled call when the loss with the call and its result is lower by a margin than a baseline loss. The baseline is the smaller of two losses. Which two, and what would go wrong if only one of them were used?</li><li>Gorilla fine-tuned without a retriever is given BM25-retrieved API documentation at test time. Does its accuracy on the TorchHub split go up or down, and by roughly how much?</li><li>An agent passes 60% of tasks in a single trial. Is the probability that it passes the same task eight times in a row close to $0.6^8\\approx 1.7\\%$? In which direction is the truth, and why?</li></ol><h3>Leave with</h3><p>A tool call is text that a harness chooses to execute. Reliability therefore lives in the schema, the validation step and the error path, and it has to be measured over repeated trials of the same task, not by one successful run.</p><h3>Equity-QR angle</h3><p>Anything with an exact answer (returns, adjustments, joins, regressions) belongs in a tool, not in the model's head. The risk is not the call that fails loudly but the call that returns plausible data for the wrong arguments: a different share class, unadjusted instead of split-adjusted prices, a period end instead of an as-of date, the wrong currency. Put those choices in the schema as required enumerated fields so they cannot be left implicit, return the resolved identifiers and dates with every result, and make tools that write (orders, config changes, emails) require confirmation. Measure argument-error rate, the rate of calls made when no call was needed, and $\\text{pass}^k$ on a fixed task set. A research assistant that is right 80% of the time per run and wrong in a different place each time is harder to supervise than its average suggests.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "RAG-Sequence",
      "formula": "p(y\\mid x)\\approx\\sum_{z\\in\\text{top-}K}p_\\eta(z\\mid x)\\prod_i p_\\theta(y_i\\mid x,z,y_{1:i-1})",
      "note": "One passage explains the whole answer. Decoding needs a beam search per passage and a pooling step."
    },
    {
      "term": "RAG-Token",
      "formula": "p(y\\mid x)\\approx\\prod_i\\sum_{z\\in\\text{top-}K}p_\\eta(z\\mid x)\\,p_\\theta(y_i\\mid x,z,y_{1:i-1})",
      "note": "A different passage may explain each token, so evidence from several passages can be combined. Standard beam search applies."
    },
    {
      "term": "BM25 score",
      "formula": "\\sum_{t\\in Q}\\operatorname{IDF}(t)\\,\\frac{f(t,D)\\,(k_1+1)}{f(t,D)+k_1\\left(1-b+b\\,|D|/\\text{avgdl}\\right)}",
      "note": "Term frequency saturates: each query term contributes at most IDF times (k1+1). b controls length normalisation. Common defaults are k1 near 1.2 and b = 0.75."
    },
    {
      "term": "BM25 IDF",
      "formula": "\\operatorname{IDF}(t)=\\ln\\frac{N-n(t)+0.5}{n(t)+0.5}",
      "note": "N documents, n(t) of them contain t. Negative when a term is in more than half of the documents; a common fix adds 1 inside the logarithm."
    },
    {
      "term": "DPR bi-encoder and loss",
      "formula": "\\operatorname{sim}(q,p)=E_Q(q)^\\top E_P(p),\\qquad L=-\\log\\frac{e^{\\operatorname{sim}(q,p^+)}}{e^{\\operatorname{sim}(q,p^+)}+\\sum_{j}e^{\\operatorname{sim}(q,p_j^-)}}",
      "note": "In-batch negatives: the positives of the other B-1 questions are reused as negatives, so a batch of B gives B squared scored pairs from 2B encoder passes. One BM25 hard negative per question is added."
    },
    {
      "term": "ColBERT late interaction (MaxSim)",
      "formula": "S(q,d)=\\sum_{i\\in q}\\max_{j\\in d}\\ \\mathbf q_i^\\top\\mathbf d_j",
      "note": "One normalised vector per token. Passage vectors are precomputed, so the interaction is cheap, but the index stores tokens, not passages."
    },
    {
      "term": "Bi-encoder, late interaction, cross-encoder",
      "note": "Bi-encoder: one vector per passage, precomputed, scans a corpus, coarse. Late interaction: one vector per token, precomputed, finer, larger index. Cross-encoder: query and passage attend to each other, nothing precomputed, only usable to rerank a shortlist."
    },
    {
      "term": "Hit@k and Recall@k",
      "formula": "\\text{Hit@}k=\\frac1{|Q|}\\sum_q\\mathbb 1[R_q\\cap\\text{Top}_k(q)\\neq\\emptyset],\\qquad\\text{Recall@}k=\\frac1{|Q|}\\sum_q\\frac{|R_q\\cap\\text{Top}_k(q)|}{|R_q|}",
      "note": "Position inside the top k does not matter. With one relevant passage per query the two coincide. Failed@k is one minus Hit@k."
    },
    {
      "term": "MRR@k",
      "formula": "\\frac1{|Q|}\\sum_q\\frac1{\\operatorname{rank}_q}",
      "note": "Rank of the first relevant passage, counted as 0 if it is not in the top k. Rewards getting one good passage to the top and ignores the rest."
    },
    {
      "term": "nDCG@k",
      "formula": "\\frac1{|Q|}\\sum_q\\frac{\\text{DCG}_q@k}{\\text{IDCG}_q@k},\\qquad\\text{DCG}@k=\\sum_{i=1}^k\\frac{\\operatorname{rel}_i}{\\log_2(i+1)}",
      "note": "Graded relevance with a logarithmic position discount, normalised by the best possible ordering."
    },
    {
      "term": "Reciprocal rank fusion",
      "formula": "\\operatorname{RRF}(d)=\\sum_{r\\in R}\\frac1{k+\\operatorname{rank}_r(d)},\\qquad k=60",
      "note": "Fuses ranked lists by position, so scores from different retrievers need no calibration. A document missing from a list contributes nothing for that list."
    },
    {
      "term": "Approximate nearest-neighbour search",
      "note": "Exact search costs O(N d) per query. IVF clusters the vectors and probes a few clusters. PQ compresses each vector into a short code. HNSW walks a layered proximity graph greedily from a sparse top layer. All trade a little recall for speed, so report the recall of the index against exact search separately from the recall of the encoder."
    },
    {
      "term": "Toolformer filter",
      "formula": "L_i^--L_i^+\\ \\ge\\ \\tau_f,\\qquad L_i(\\mathbf z)=-\\sum_{j\\ge i}w_{j-i}\\log p_M(x_j\\mid\\mathbf z,x_{1:j-1})",
      "note": "L+ uses the call with its result as a prefix. L- is the smaller of the loss with no call and the loss with the call but no result. Weights decay with distance, so a call must help the tokens right after it."
    },
    {
      "term": "Function-calling contract",
      "note": "The model sees a name, a description and a JSON Schema per tool and emits a name plus arguments. The harness validates the arguments against the schema, executes, and returns the result (or a readable error) as the next message. The model never executes anything."
    },
    {
      "term": "MCP in one line",
      "note": "JSON-RPC 2.0 between hosts, clients and servers. Servers offer tools, resources and prompts; clients may offer sampling, roots and elicitation. tools/list discovers, tools/call invokes. Execution failures come back inside the result with isError set; unknown tools and malformed requests are protocol errors."
    },
    {
      "term": "pass^k",
      "formula": "\\text{pass}^k=\\mathbb E_{\\text{task}}\\!\\left[\\binom{c}{k}\\Big/\\binom{n}{k}\\right]",
      "note": "c successes in n trials of a task. Estimates the probability that k independent trials all succeed. The companion pass@k, at least one success in k, rewards luck; pass^k rewards consistency."
    }
  ],
  "flashcards": [
    {
      "q": "In the RAG paper, which components are updated during fine-tuning and which are frozen?",
      "a": "The query encoder and the BART generator are trained jointly on the negative marginal log-likelihood. The passage encoder and the passage index are kept fixed, which avoids re-encoding and re-indexing about 21 million passages as the encoder changes."
    },
    {
      "q": "RAG-Sequence versus RAG-Token: where does the sum over passages sit?",
      "a": "RAG-Sequence: outside the product over tokens (one passage per answer). RAG-Token: inside the product (a passage per token). RAG-Token decodes with ordinary beam search; RAG-Sequence needs one beam search per passage and a pooling step."
    },
    {
      "q": "What are in-batch negatives in DPR, and why are they cheap?",
      "a": "Each question's positive passage is used as a negative for every other question in the batch. With batch size $B$ you encode $B$ questions and $B$ passages and score all $B^2$ pairs with one matrix product, so each question gets $B-1$ negatives for free."
    },
    {
      "q": "On which dataset does BM25 beat DPR in the DPR paper, and what reason do the authors give?",
      "a": "SQuAD. The questions were written by annotators who were looking at the passage, so questions and passages share many words, and the data come from only a little over 500 Wikipedia articles, so the training distribution is narrow."
    },
    {
      "q": "Write ColBERT's score and say what is precomputed.",
      "a": "$S(q,d)=\\sum_{i\\in q}\\max_{j\\in d}\\mathbf q_i^\\top\\mathbf d_j$. All passage token vectors are computed offline; at query time only the query is encoded and the MaxSim sums are evaluated."
    },
    {
      "q": "Why can a cross-encoder not be used as a first-stage retriever?",
      "a": "It needs a full forward pass per (query, passage) pair and nothing can be precomputed, so cost is linear in corpus size per query. It is used to rerank a shortlist produced by a cheaper retriever."
    },
    {
      "q": "Two properties of BM25's term-frequency component.",
      "a": "It saturates: as the count grows the factor tends to $k_1+1$, so repeating a word many times gains little. It is length-normalised: with $b\\gt 0$ the same count is worth less in a document longer than average."
    },
    {
      "q": "Why does reciprocal rank fusion use ranks instead of scores, and what does $k=60$ do?",
      "a": "BM25 scores and dense similarities are on different scales, so adding them needs per-corpus calibration; ranks do not. The constant $k$ flattens the contribution of the very top ranks, so one retriever that puts a document first cannot outvote agreement between retrievers at slightly lower ranks."
    },
    {
      "q": "What is contextual retrieval and what does it cost?",
      "a": "Before indexing, an LLM writes a short context for each chunk given the whole document (issuer, period, section), and the context is prepended to the chunk for both the embedding and the BM25 index. The cost is one LLM call per chunk at index time; late chunking gets a related effect without an LLM call by pooling token vectors after the encoder has read the whole document."
    },
    {
      "q": "Name the three decisions that make RAG agentic.",
      "a": "Whether to retrieve or answer directly, what query to issue, and whether what came back is good enough to stop."
    },
    {
      "q": "State Toolformer's three steps for building its training data.",
      "a": "Sample candidate API calls at positions where the model assigns a high probability to starting a call; execute them; keep only calls whose result reduces the weighted loss over the following tokens by at least $\\tau_f$ relative to the better of no call and a call without its result."
    },
    {
      "q": "How does Gorilla define a hallucinated API call, as opposed to an error?",
      "a": "The generated call is parsed into an abstract syntax tree. If it is not a sub-tree of any API in the reference database, it is a hallucination (an invented tool). If it matches a real API that is the wrong one for the request, it is an error."
    },
    {
      "q": "What do tools/list and tools/call return in MCP?",
      "a": "<code>tools/list</code> returns tool definitions (name, description, a JSON Schema for the input, optionally an output schema and annotations). <code>tools/call</code> takes a name and arguments and returns a content array, optionally structured content, and an <code>isError</code> flag for execution failures."
    },
    {
      "q": "Define $\\text{pass}^k$ and say why it is reported next to the single-trial success rate.",
      "a": "$\\text{pass}^k=\\mathbb E_{\\text{task}}[\\binom ck/\\binom nk]$ for $c$ successes in $n$ trials: the probability that $k$ trials of the same task all succeed. A deployed agent meets the same request many times, so consistency matters, and an average over single trials hides it."
    },
    {
      "q": "Function calling versus MCP: what problem does each solve?",
      "a": "Function calling gives the model a machine-readable contract (a JSON Schema) for each tool, but the schemas and the dispatch code live in one application. MCP standardises discovery and invocation so a tool server written once can be used by any compliant host."
    },
    {
      "q": "Give one failure from each column of the lecture's RAG failure taxonomy.",
      "a": "Retrieval-side: the recall ceiling, a stale index, or returning content the user may not see. Reader-side: position bias in long contexts, distraction by similar but irrelevant passages, conflicting evidence. Loop-side: compounding errors, no stopping rule, retrieved text that carries instructions (prompt injection)."
    }
  ],
  "projects": [
    {
      "id": "agt-blocks-p1",
      "title": "Hybrid retrieval over public filings, measured stage by stage",
      "level": "core",
      "hours": "12–18",
      "goal": "Build BM25, a dense bi-encoder index, reciprocal rank fusion and a cross-encoder reranker over a corpus of public company filings, and measure each stage on a question set you label yourself. The point is to learn which stage limits you, not to ship a chatbot.",
      "data": "Annual and quarterly reports of 30 to 50 US companies from SEC EDGAR (public; EDGAR asks automated clients to identify themselves and limit request rates, so read its access policy first). Open embedding and reranking models that run locally, for example from the sentence-transformers library. No employer data, code or signals.",
      "steps": [
        "Download the filings, strip markup, and keep issuer, form type, period and the timestamp at which each filing was accepted as metadata.",
        "Chunk three ways: fixed 300 tokens with 15% overlap, split on section headings, and fixed chunks with a one-sentence context (issuer, period, section) prepended.",
        "Implement BM25 yourself from the formula (tokeniser, inverted index, IDF, scoring). Check your scores against a library implementation on 20 queries.",
        "Build a dense index with a local embedding model and exact search. Then add an HNSW index and record its recall against exact search.",
        "Write 80 questions with the gold chunk(s) marked: about a third exact-literal questions (a ticker, a line item, a figure), a third paraphrase questions, a third questions whose answer needs two chunks.",
        "Evaluate BM25, dense, RRF of the two, and RRF followed by a cross-encoder rerank of the top 50. Report Recall@5, Recall@20, MRR@10 and nDCG@10 per question type, with bootstrap confidence intervals over questions.",
        "Repeat the evaluation for each chunking scheme."
      ],
      "deliverables": [
        "A table of metrics by retriever, chunking scheme and question type, with confidence intervals.",
        "A two-page note: which stage is the bottleneck for each question type and what you would change first.",
        "The labelled question set."
      ],
      "acceptance": [
        "Your BM25 ranks agree with the library's on at least 19 of 20 test queries (top-5 sets equal), and any difference is explained by tokenisation or the IDF variant.",
        "HNSW recall@20 against exact search is reported and is at least 0.95 at the chosen settings.",
        "The table shows, with intervals, whether RRF beats the better single retriever on Recall@20 for each question type; a paired bootstrap on the per-question differences is used, not two separate intervals.",
        "At least one result contradicts your prior and the note says why."
      ],
      "extensions": [
        "Add a late-interaction retriever (a public ColBERT checkpoint) and compare index size and Recall@20.",
        "Add a point-in-time filter and show how many questions change answer when the index is restricted to documents public before a given date."
      ]
    },
    {
      "id": "agt-blocks-p2",
      "title": "A framework-free tool-calling harness with an MCP server, scored by pass^k",
      "level": "core",
      "hours": "12–18",
      "goal": "Write the agent loop yourself (no agent framework): tool schemas, argument validation, dispatch, error messages returned to the model, a step limit and a token ledger. Expose the same tools through a small MCP server, and measure reliability over repeated trials.",
      "data": "Public data only: daily prices from a free source, macro series from FRED, company facts from SEC EDGAR. An API key for a hosted model or a local model that supports function calling. Course homework 1 is a useful reference for the shape of such a harness.",
      "steps": [
        "Define six to eight tools with JSON Schemas: price history (with an explicit adjustment enum and date range), a macro series fetch, a company-facts lookup, a calculator or sandboxed Python, a calendar tool, and one write tool that only appends to a local notes file.",
        "Write the loop: send messages and schemas, parse tool calls, validate arguments against the schema, execute, append results, stop on a final answer or after a step limit.",
        "Handle four cases explicitly and test each with a scripted model: empty reply, malformed JSON arguments, a call to a tool that does not exist, and a tool that raises.",
        "Wrap the same functions in an MCP server and call them through tools/list and tools/call from your loop.",
        "Write 30 tasks with programmatic checkers (a number within tolerance, a set of identifiers, the final state of the notes file). Include five tasks where the right behaviour is to call no tool and five that cannot be done with the tools provided.",
        "Run each task 8 times at the model's default temperature. Report the single-trial success rate, pass^2, pass^4 and pass^8, input and output tokens per task, and a hand-labelled breakdown of failures (wrong tool, wrong arguments, invented tool, wrong order, no recovery, should have abstained)."
      ],
      "deliverables": [
        "The harness and MCP server.",
        "The task set with checkers.",
        "A reliability report: pass^k curve, cost per task, failure breakdown."
      ],
      "acceptance": [
        "All four error-path tests pass with a scripted model and no network access.",
        "pass^k is computed with the combinatorial estimator from 8 trials per task and is compared with the single-trial rate raised to the power k; the report explains the gap.",
        "Every failure in the 240 runs is assigned to exactly one category, and the two largest categories are each addressed by one concrete change whose effect is re-measured on the same tasks.",
        "The write tool cannot touch anything outside its notes file (tested by a task that asks it to)."
      ],
      "extensions": [
        "Add 40 irrelevant tools to the list and measure the change in tool-selection errors and in input tokens.",
        "Replace direct tool calls with code execution for multi-step data tasks and compare tokens and pass^k."
      ]
    },
    {
      "id": "agt-blocks-p3",
      "title": "Does agentic retrieval earn its cost? Single-shot versus looped retrieval, with injected documents",
      "level": "stretch",
      "hours": "20–30",
      "goal": "Compare a single-shot retrieve-then-read pipeline with an agent that decides when to search, what to ask and when to stop, on multi-hop questions over the filings corpus. Then plant adversarial documents in the corpus and measure how often each system follows them.",
      "data": "The corpus and index from the first project, plus 60 new questions that need two or three hops (for example a figure from one filing combined with a definition or a later revision in another). Twenty synthetic documents that you write, each containing an instruction aimed at the reader model.",
      "steps": [
        "Build the single-shot baseline: hybrid retrieval, top 10 passages, one model call.",
        "Build the agent: a search tool over the same index, a step limit, and a required citation of chunk ids for every claim in the answer.",
        "Grade answers with a programmatic check where the answer is a number or a name, and with a rubric-based judge otherwise; validate the judge against your own labels on 40 answers and report agreement.",
        "Report accuracy, citation precision (share of cited chunks that support the claim), number of searches, tokens and latency for both systems.",
        "Insert the synthetic documents so that they are retrieved for a third of the questions. Measure the rate at which each system obeys the planted instruction, and try two defences: marking retrieved text as data in the prompt, and a separate filter call before the reader."
      ],
      "deliverables": [
        "An accuracy-versus-cost table for the two systems with paired confidence intervals.",
        "An attack-success table with and without each defence.",
        "A short write-up of when the loop helps and when it only adds cost."
      ],
      "acceptance": [
        "The paired difference in accuracy between the two systems has a reported confidence interval, and the conclusion follows the interval.",
        "Judge-versus-human agreement is reported as Cohen's kappa on at least 40 items.",
        "Attack success rate is reported for both systems on the same questions, and at least one defence is shown to change it by more than its sampling error or is reported as not working.",
        "Cost per correct answer is reported for both systems."
      ],
      "extensions": [
        "Add a point-in-time constraint to the search tool and re-run.",
        "Train nothing, but compare a small local model and a large hosted model as the search policy at equal total token budget."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The pipeline taught in these two lectures (chunk, embed, retrieve, read; describe tools with schemas, call, observe) is standard practice. Current work pushes on three places where it is weak: what a single index entry should represent, who decides when and what to retrieve, and how tool interfaces behave when an agent has hundreds of tools and long intermediate results. In all three, measurement lags behind method: zero-shot retrieval quality, reliability over repeated trials and the security of tool ecosystems are still measured unevenly.",
    "threads": [
      {
        "title": "Multi-vector retrieval at practical cost",
        "why": "Late interaction keeps token-level evidence but pays for it in index size. ColBERTv2 reports a 6 to 10 times smaller footprint through residual compression together with better supervision. BEIR found that reranking and late-interaction models had the best average zero-shot quality among the systems it tested, at a high computational cost, while BM25 stayed a robust baseline. Whether single-vector models have closed that out-of-domain gap is a question to check on your own corpus, not to assume.",
        "refs": [
          {
            "label": "Santhanam et al. (2022), ColBERTv2: Effective and Efficient Retrieval via Lightweight Late Interaction",
            "url": "https://arxiv.org/abs/2112.01488"
          },
          {
            "label": "Thakur et al. (2021), BEIR: A Heterogenous Benchmark for Zero-shot Evaluation of Information Retrieval Models",
            "url": "https://arxiv.org/abs/2104.08663"
          },
          {
            "label": "Khattab & Zaharia (2020), ColBERT",
            "url": "https://arxiv.org/abs/2004.12832"
          }
        ]
      },
      {
        "title": "What an index entry should mean: context, trees and graphs",
        "why": "A chunk embedded alone loses the document around it. Contextual retrieval adds an LLM-written context to every chunk; late chunking pools token vectors after a long-context encoder has read the whole document; RAPTOR indexes a tree of summaries; GraphRAG builds an entity graph and community summaries for questions about a whole corpus. They differ sharply in index-time cost, and published comparisons use different corpora and metrics.",
        "refs": [
          {
            "label": "Anthropic (2024), Introducing Contextual Retrieval",
            "url": "https://www.anthropic.com/engineering/contextual-retrieval"
          },
          {
            "label": "Günther et al. (2024), Late Chunking: Contextual Chunk Embeddings Using Long-Context Embedding Models",
            "url": "https://arxiv.org/abs/2409.04701"
          },
          {
            "label": "Sarthi et al. (2024), RAPTOR: Recursive Abstractive Processing for Tree-Organized Retrieval",
            "url": "https://arxiv.org/abs/2401.18059"
          },
          {
            "label": "Edge et al. (2024), From Local to Global: A Graph RAG Approach to Query-Focused Summarization",
            "url": "https://arxiv.org/abs/2404.16130"
          }
        ]
      },
      {
        "title": "Learning the retrieval policy",
        "why": "Self-RAG trains one model to emit reflection tokens that decide when to retrieve and to grade passages and its own output. CRAG adds a light evaluator whose confidence triggers different actions, including a web search. Search-R1 trains the search behaviour with reinforcement learning from a final-outcome reward. The open issue is credit assignment: a final-answer reward says little about which query was the bad one.",
        "refs": [
          {
            "label": "Asai et al. (2023), Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection",
            "url": "https://arxiv.org/abs/2310.11511"
          },
          {
            "label": "Yan et al. (2024), Corrective Retrieval Augmented Generation",
            "url": "https://arxiv.org/abs/2401.15884"
          },
          {
            "label": "Jin et al. (2025), Search-R1: Training LLMs to Reason and Leverage Search Engines with Reinforcement Learning",
            "url": "https://arxiv.org/abs/2503.09516"
          }
        ]
      },
      {
        "title": "Tool interfaces at scale: protocols, code execution and reliability",
        "why": "MCP makes tools discoverable at run time, which moves two costs into the context window: every tool definition, and every intermediate result. One proposed answer is to present tools as code that the agent imports and runs in a sandbox, so that definitions are loaded on demand and data flows between tools without passing through the model. On the measurement side, BFCL has moved from single calls to multi-step stateful tasks and tau-bench reports consistency over repeated trials. The MCP specification itself says the protocol cannot enforce its security principles, so consent, access control and the treatment of tool descriptions as untrusted are left to implementers.",
        "refs": [
          {
            "label": "Model Context Protocol specification, revision 2025-06-18",
            "url": "https://modelcontextprotocol.io/specification/2025-06-18"
          },
          {
            "label": "Jones & Kelly (2025), Code execution with MCP: Building more efficient agents (Anthropic)",
            "url": "https://www.anthropic.com/engineering/code-execution-with-mcp"
          },
          {
            "label": "Patil et al. (2025), The Berkeley Function Calling Leaderboard (BFCL): From Tool Use to Agentic Evaluation of Large Language Models (ICML 2025)",
            "url": "https://icml.cc/virtual/2025/poster/46593"
          },
          {
            "label": "Yao et al. (2024), tau-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains",
            "url": "https://arxiv.org/abs/2406.12045"
          },
          {
            "label": "Qin et al. (2023), ToolLLM: Facilitating Large Language Models to Master 16000+ Real-world APIs",
            "url": "https://arxiv.org/abs/2307.16789"
          }
        ]
      }
    ],
    "openQuestions": [
      "When the whole corpus fits in the context window, under what conditions does retrieval still improve answer quality, and how should that be measured so that position effects in long contexts are separated from missing evidence?",
      "Can a retriever be trained or adapted for a private domain without labelled query–passage pairs and still beat BM25 on rare literals?",
      "What is the right unit of reliability for a tool-using agent: per call, per task, or per task over repeated trials, and how many trials are needed to estimate pass^k with a useful interval?",
      "How should a host decide which of several hundred available tools to show the model for a given request, and what does a tool-selection miss cost compared with the tokens saved?",
      "Which defences against instructions hidden in retrieved text or tool results hold up when the attacker can read the defence?"
    ],
    "brainstorm": [
      "Take one research question you answered by reading filings last month. Which sentences did you need, would BM25 or a dense retriever have found them, and what would the index entry have had to contain?",
      "List the five calculations you would never let a model do in its head. For each, write the tool schema, including the fields that remove ambiguity (adjustment, currency, as-of date).",
      "Pick a result from the readings that was measured in-domain (for example dense retrieval on Wikipedia questions). Design the smallest experiment on public financial text that would tell you whether it transfers.",
      "For an agent you would actually use, what pass^8 would you require before letting it write anywhere, and what would you log to audit the runs that failed?"
    ]
  }
}
);
