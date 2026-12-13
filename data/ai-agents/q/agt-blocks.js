LAB.extend("agt-blocks", {
  "questions": [
    {
      "id": "agt-blocks-q1",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>You are choosing the first-stage retriever for a corpus of filings, transcripts and research notes that looks nothing like Wikipedia. Three published positions are available.</p><ol><li>State precisely what the DPR paper measured when it reported a 9 to 19 point gain over BM25: which metric, which corpus, which kind of question, and how the retriever was trained.</li><li>State what BEIR and the EntityQuestions study measured and why their conclusions are not in contradiction with DPR's.</li><li>Take a position for your corpus. Say which evidence would change your mind, and design the smallest experiment that would produce it.</li></ol>",
      "whyItMatters": "The same sentence, that dense retrieval beats BM25, is true in-domain with supervision and often false zero-shot. Which regime you are in decides the architecture.",
      "hints": [
        "Separate three things: in-domain versus zero-shot, the kind of query (paraphrase versus rare literal), and whether labelled query–passage pairs exist.",
        "DPR's exception is itself informative: look at which dataset BM25 won and why the authors think so.",
        "A fused system changes the question from which retriever is better to whether their errors are correlated."
      ],
      "keyPoints": [
        "DPR: top-20 passage retrieval accuracy on Wikipedia-based open-domain QA sets, with encoders trained on question–passage pairs from those sets (in-batch negatives plus a BM25 hard negative). It is an in-domain, supervised result, and BM25 still won on SQuAD, where questions share many words with their passage.",
        "BEIR: zero-shot evaluation across 18 heterogeneous datasets. BM25 is a robust baseline; reranking and late-interaction models have the best average zero-shot quality at high cost; dense and sparse learned models are cheaper but often underperform. EntityQuestions: dense retrievers do much worse than sparse ones on simple entity-centric questions unless the entity is common or the question pattern was seen in training.",
        "No contradiction: the papers differ in distribution shift and query type. A single vector must compress a passage, and rare identifiers (tickers, line items, figures) are exactly what such compression loses and what an inverted index keeps.",
        "A defensible position for a new financial corpus without labels: BM25 plus an off-the-shelf dense model fused by rank, followed by a reranker, with the fused system judged on Recall@k by query type. Fine-tuning a dense retriever is justified only after labelled pairs exist and the per-type gap is measured.",
        "The decisive experiment is small: a few hundred labelled questions split into literal, paraphrase and multi-passage types, with paired comparisons and intervals, plus the overlap of the two retrievers' misses (fusion helps only when misses are not shared)."
      ],
      "followUps": [
        "How many labelled pairs would you need before fine-tuning a dense retriever is worth it? DPR's sample-efficiency figure is for Natural Questions; what would make your corpus need more or fewer?",
        "ColBERTv2 claims strong out-of-domain results with a much smaller index than ColBERT. What would you measure to decide between late interaction and hybrid search plus a cross-encoder?"
      ],
      "source": {
        "label": "Karpukhin et al. (2020), DPR, sec. 5.1–5.2, against Thakur et al. (2021), BEIR",
        "url": "https://arxiv.org/abs/2004.04906",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Learned dense retrieval should replace sparse retrieval: with a simple dual encoder trained on a modest number of question–passage pairs it beats a strong BM25 system by 9 to 19 points of top-20 accuracy on open-domain QA.",
          "refs": [
            {
              "label": "Karpukhin et al. (2020), Dense Passage Retrieval for Open-Domain Question Answering",
              "url": "https://arxiv.org/abs/2004.04906"
            }
          ]
        },
        {
          "position": "Out of domain, BM25 remains a robust baseline and dense retrievers often underperform it; on simple entity-centric questions dense retrievers fall far behind sparse ones.",
          "refs": [
            {
              "label": "Thakur et al. (2021), BEIR: A Heterogenous Benchmark for Zero-shot Evaluation of Information Retrieval Models",
              "url": "https://arxiv.org/abs/2104.08663"
            },
            {
              "label": "Sciavolino et al. (2021), Simple Entity-Centric Questions Challenge Dense Retrievers",
              "url": "https://arxiv.org/abs/2109.08535"
            }
          ]
        },
        {
          "position": "The choice is a false one: fuse ranked lists from different retrievers, or keep token-level vectors (late interaction), and let a reranker settle the order.",
          "refs": [
            {
              "label": "Cormack, Clarke & Büttcher (2009), Reciprocal Rank Fusion outperforms Condorcet and individual Rank Learning Methods",
              "url": "http://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf"
            },
            {
              "label": "Santhanam et al. (2022), ColBERTv2",
              "url": "https://arxiv.org/abs/2112.01488"
            },
            {
              "label": "Anthropic (2024), Introducing Contextual Retrieval (embeddings combined with BM25)",
              "url": "https://www.anthropic.com/engineering/contextual-retrieval"
            }
          ]
        }
      ]
    },
    {
      "id": "agt-blocks-q2",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>The contextual retrieval write-up reports that the top-20 retrieval failure rate fell from 5.7% to 3.7% with contextual embeddings (a 35% reduction), to 2.9% when contextual BM25 is added (49%), and to 1.9% with a reranker on top (67%). A colleague proposes adopting the full stack because &quot;it cuts failures by two thirds&quot;.</p><ol><li>What exactly is the failure rate here, and what does it leave unmeasured?</li><li>Restate the three results in absolute terms. If a reader model answers correctly 85% of the time when the needed chunk is in its context and 10% of the time when it is not, what end-to-end accuracy do the baseline and the full stack imply, treating the failure rate as the probability that the needed chunk is absent?</li><li>List the costs and the new failure modes that the technique introduces, and say when the write-up itself advises against using retrieval at all.</li><li>Design the evaluation you would run before adopting it on your own corpus.</li></ol>",
      "whyItMatters": "Relative reductions of a small base rate are the standard way retrieval improvements are advertised. Converting them into end-to-end terms and into cost per index is the habit that prevents over-building.",
      "hints": [
        "The metric is one minus recall at 20: the share of relevant chunks that are not among the 20 retrieved.",
        "End-to-end accuracy is a mixture: $a_{\\text{hit}}(1-f)+a_{\\text{miss}}f$.",
        "The context is written by a model at index time. What happens when it is wrong, and what happens to BM25's term statistics when every chunk gains the same issuer name?"
      ],
      "keyPoints": [
        "The metric is a retrieval metric (one minus recall@20). It says nothing about whether the reader uses the chunk, about answer correctness, or about precision of the other 19 chunks; the write-up reports that passing 20 chunks worked better than 10 or 5, which is a statement about their reader and corpus.",
        "Absolute reductions are 2.0, 2.8 and 3.8 percentage points. With the stated reader, accuracy is $0.85(1-f)+0.10f$: 80.7% at $f=5.7\\%$ and 83.6% at $f=1.9\\%$, a gain of about 2.9 points, far from two thirds of anything the user sees.",
        "Costs: one LLM call per chunk at index time (the write-up quotes about USD 1.02 per million document tokens with prompt caching under its own assumptions about chunk and document length), re-indexing whenever documents or the context prompt change, a reranker call per query, and latency. For knowledge bases under about 200,000 tokens it advises putting the whole corpus in the prompt.",
        "New failure modes: a wrong generated context (wrong period or issuer) makes a chunk confidently retrievable for the wrong query; prepending the same entity to every chunk of a document changes term frequencies and document lengths in BM25; the generated context can drift from the source and is not itself cited.",
        "Evaluation: own labelled questions by type, baseline versus each added component with paired intervals, end-to-end accuracy with a fixed reader, audit of a sample of generated contexts for factual errors, and cost per thousand documents indexed."
      ],
      "followUps": [
        "Late chunking claims a related benefit with no LLM call. What would have to be true of your documents (length, structure) for it to match contextual retrieval?",
        "If base failure were 30% instead of 5.7%, would you expect the same relative reductions? Argue from what kinds of misses each component fixes."
      ],
      "source": {
        "label": "Anthropic (2024), Introducing Contextual Retrieval (reported failure rates and cost example)",
        "url": "https://www.anthropic.com/engineering/contextual-retrieval",
        "relation": "adapted from"
      }
    },
    {
      "id": "agt-blocks-q3",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>Gorilla is a LLaMA-7B model fine-tuned to write API calls for model hubs. Consider three test-time conditions for the same family of models: no retrieved documentation (zero-shot), documentation retrieved by BM25, and documentation from an oracle retriever that always returns the right API's page.</p><ol><li>Before looking at the paper, rank the three conditions by accuracy and say how large you expect the gaps to be.</li><li>Check your prediction against the paper's main table. Explain the ordering mechanistically: what does a fine-tuned model do with a retrieved page that describes the wrong API?</li><li>Retriever-aware training puts retrieved documentation in the prompt during fine-tuning. Predict what it does to (i) accuracy with an oracle retriever, (ii) accuracy with a poor retriever, (iii) behaviour when the API changes after training. Which of these did the paper measure quantitatively?</li><li>State the analogous prediction for a RAG question-answering system and the lecture slide that supports it.</li></ol>",
      "whyItMatters": "Adding retrieval is usually assumed to be monotone: more context cannot hurt. Gorilla is a clean published case where a mediocre retriever makes a competent model worse.",
      "hints": [
        "A model that was trained to trust the documentation in its prompt will copy from it.",
        "Compare how often BM25 returns the right API page for a natural-language instruction with how often the fine-tuned model already knows the right call.",
        "The lecture's reader-side failure list has an entry for similar but irrelevant content."
      ],
      "keyPoints": [
        "The paper's main table reports, for Gorilla, zero-shot accuracy of 59.13 (TorchHub), 71.68 (HuggingFace) and 83.79 (TensorHub); with BM25 documentation 40.32, 17.03 and 41.89; with an oracle retriever 67.20, 91.26 and 94.16. So the order is oracle, then zero-shot, then BM25, and the BM25 gap is large.",
        "Mechanism: the instruction is natural language and the API pages are terse, so lexical retrieval often returns a plausible but wrong API. A model that conditions on the page then writes a syntactically valid call to the wrong API, an error that the AST metric counts. The authors say that a non-optimal retriever can misguide the model.",
        "Retriever-aware training makes the model use correct documentation well (the oracle numbers) and is the mechanism claimed for adapting to documentation changes at test time. The adaptation claim is illustrated with examples, not with accuracy numbers, and training used ground-truth documentation, so robustness to wrong pages is not what was trained.",
        "The general lesson: the value of retrieval is retrieval precision times the model's willingness to use context, minus the damage when wrong context is used. A strong parametric prior plus a weak retriever is a net loss.",
        "RAG analogue: distraction by similar but irrelevant passages (reader-side failure). The remedy is to measure answer accuracy with no context, with retrieved context and with gold context on the same questions."
      ],
      "followUps": [
        "Design a training mix (right page, wrong page, no page) that would make the model robust to a poor retriever. What would you expect to lose with the oracle?",
        "AST sub-tree matching checks only designated arguments. Give an API call that passes the check and still fails when executed."
      ],
      "source": {
        "label": "Patil et al. (2023), Gorilla, Table 1 and the retriever-aware training discussion",
        "url": "https://arxiv.org/abs/2305.15334",
        "relation": "adapted from"
      }
    },
    {
      "id": "agt-blocks-q4",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>ColBERT scores a passage by $S(q,d)=\\sum_{i\\in q}\\max_{j\\in d}\\mathbf q_i^\\top\\mathbf d_j$ with one unit vector per token; a bi-encoder scores it by a single inner product $\\mathbf q^\\top\\mathbf d$.</p><ol><li>Construct a query and two passages, with explicit low-dimensional token vectors, for which <em>every</em> single-vector score obtained by mean-pooling the token vectors ranks the passages wrongly while MaxSim ranks them correctly. Say in words what property of the longer passage causes the failure.</li><li>Construct the opposite case: a query and two passages for which MaxSim ranks the wrong passage first because it ignores how matched tokens relate to each other (for example which entity a figure belongs to).</li><li>Explain why contextualised token vectors soften your second counterexample but cannot remove it, and what component of a retrieval stack is meant to catch it.</li></ol>",
      "whyItMatters": "Knowing what a scoring function cannot represent tells you which queries to route to a reranker and which index to pay for.",
      "hints": [
        "For (1): a long passage that contains the answer plus unrelated material has a mean vector pulled away from the query.",
        "For (2): MaxSim is a sum of independent per-query-token maxima. Nothing forces the matched passage tokens to be near each other or to stand in the right relation.",
        "For (3): think about what a token vector for a figure knows about the issuer mentioned three sentences earlier, and about which model sees query and passage jointly."
      ],
      "keyPoints": [
        "A valid first counterexample: query tokens $(1,0)$ and $(0,1)$; passage X has tokens $(1,0),(0,1),(-1,0),(-1,0)$ (the two matching tokens plus off-topic material); passage Y has tokens $(0.8,0.6),(0.6,0.8)$ (vaguely related). MaxSim gives X a score of 2 and Y 1.6. The mean of X is $(-0.25,0.25)$, orthogonal to the query mean, while the mean of Y is parallel to it, so pooling prefers Y. The cause is that one vector averages several topics.",
        "A valid second counterexample: query &quot;Acme 2023 revenue&quot;. Passage P states Acme's 2022 revenue and a competitor's 2023 revenue; passage R states Acme's 2023 revenue in different words. Every query token finds a near-exact match somewhere in P, so P's MaxSim can exceed R's although P does not contain the fact.",
        "MaxSim is additive over query tokens with an independent maximum for each, so it cannot express a joint constraint between matches. Contextualisation helps because the vector of a figure encodes some of its sentence, but the vector is computed without seeing the query, so query-specific relations are not available.",
        "The component that sees both texts jointly is the cross-encoder reranker (or the reader itself); the cascade exists because each stage has a representational limit the next one lacks.",
        "Cost side: the first counterexample is bought with one vector per token, an index that scales with tokens instead of passages."
      ],
      "followUps": [
        "Does late chunking or contextual retrieval fix your first counterexample for a bi-encoder? Under what chunk sizes?",
        "ColBERT pads queries with mask tokens up to a fixed length. What could those extra query vectors add to the sum, and how would you test whether they help on your queries?"
      ],
      "source": {
        "label": "Khattab & Zaharia (2020), ColBERT, sec. 3 (late interaction)",
        "url": "https://arxiv.org/abs/2004.12832",
        "relation": "motivated by"
      }
    },
    {
      "id": "agt-blocks-q5",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Toolformer keeps a sampled API call $c_i$ with result $r_i$ at position $i$ when $L_i^--L_i^+\\ge\\tau_f$, where $L_i(\\mathbf z)=-\\sum_{j\\ge i}w_{j-i}\\log p_M(x_j\\mid\\mathbf z,x_{1:j-1})$, $L_i^+=L_i(e(c_i,r_i))$ and $L_i^-=\\min\\{L_i(\\varepsilon),L_i(e(c_i,\\varepsilon))\\}$.</p><ol><li>Show that $L_i(\\varepsilon)-L_i^+$ is a weighted sum of pointwise log-likelihood ratios, and interpret its expectation over text as a weighted conditional information between the call-and-result and the continuation, under the model $M$.</li><li>Explain what each of the two terms inside the minimum protects against. Give a concrete call that passes with one baseline and is rejected with the other, in both directions.</li><li>The filter is evaluated with the model <em>before</em> fine-tuning, and the kept calls are then used to fine-tune it. Identify two selection effects this creates in the training set and one consequence for when the fine-tuned model calls tools.</li><li>At inference the paper triggers a call when the call-start token is among the 10 most likely tokens and allows at most one call per input. Relate both choices to the selection effects in (3).</li></ol>",
      "whyItMatters": "The filter is the only supervision signal in Toolformer. Reading it as an information criterion shows what kind of tool use it can and cannot teach.",
      "hints": [
        "Write the difference of two weighted log-losses token by token.",
        "A call with no result still adds text: the question inside a QA call may repeat words that the continuation contains.",
        "The model that scores usefulness has never seen tool results in its training data. Which results can it exploit?"
      ],
      "keyPoints": [
        "$L_i(\\varepsilon)-L_i^+=\\sum_{j\\ge i}w_{j-i}\\log\\frac{p_M(x_j\\mid e(c_i,r_i),x_{1:j-1})}{p_M(x_j\\mid x_{1:j-1})}$. In expectation over continuations this is a distance-weighted sum of conditional pointwise mutual information terms between the inserted text and each future token, measured by $M$, not by the true distribution.",
        "The no-call baseline rejects calls whose result is irrelevant. The call-without-result baseline rejects calls that help only because the call text itself leaks the continuation (a question that restates the following words, an arithmetic expression that primes the digits), so that the gain is credited to the result and not to the query.",
        "Selection effects: only results that the un-fine-tuned model can already exploit when given as a prefix are kept (verbatim or near-verbatim matches with the next few tokens, because the weights decay within five tokens); positions are pre-selected by the model's own probability of starting a call after a few-shot prompt. The data therefore over-represents calls whose answer appears immediately afterwards.",
        "Consequence: the fine-tuned model learns to call where a short factual span or number is about to be written, not where a call would improve a later, longer argument; the authors list sensitivity to wording, no chaining and sample inefficiency (few useful calculator calls from more than a million documents) among the limitations.",
        "Top-10 triggering raises call frequency because the learned call probability is low after training on sparse positives; the one-call limit matches the training data, where calls were generated independently and never depend on an earlier result."
      ],
      "followUps": [
        "Replace the fixed weights by an estimate of how far ahead the result is useful. How would you learn it without labels?",
        "Rewrite the criterion for a tool with a monetary cost per call. What extra term appears and how would you set its scale?"
      ],
      "source": {
        "label": "Schick et al. (2023), Toolformer, sec. 2 (sampling, executing and filtering API calls) and the limitations section",
        "url": "https://arxiv.org/abs/2302.04761",
        "relation": "adapted from"
      }
    },
    {
      "id": "agt-blocks-q6",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Design a research assistant over public filings and earnings-call transcripts that answers questions such as &quot;what did management say about inventory in the quarter before the guidance cut?&quot; and whose answers will also be turned into a dated feature for a backtest. Use only public data.</p><ol><li>Specify the index: chunking, what context each entry carries, the retrievers and how they are fused, and the metadata needed for point-in-time queries.</li><li>Specify the tools exposed to the model (names, required arguments, enumerated fields, what each result returns) and which decisions are taken by code instead of by the model.</li><li>State the three most likely ways the system produces a wrong but plausible answer, and for each the measurement that would detect it.</li><li>State how you would prove to a sceptical reviewer that the backtested feature contains no information from after its timestamp.</li></ol>",
      "whyItMatters": "This is the lecture's pipeline under the one constraint that general RAG tutorials ignore and that decides whether a quant can use it: information must be dated.",
      "hints": [
        "Every document has at least two dates: the period it describes and the moment it became public. Restatements add a third.",
        "The model itself has a training cut-off. A feature computed for 2019 by a model trained in 2025 can leak through the model, not only through the index.",
        "Deterministic steps (date filters, identifier resolution, arithmetic) should not be left to generation."
      ],
      "keyPoints": [
        "Index entries carry issuer identifier, form type, fiscal period, section and the public-availability timestamp; chunks are contextualised with issuer and period; BM25 and dense lists are fused by rank and reranked. The as-of filter is applied inside the search tool as a hard metadata constraint, before ranking, and is not an instruction in the prompt.",
        "Tools take required, enumerated arguments (identifier type, as-of timestamp, period, document type) and return resolved identifiers, document ids and timestamps with every result. Arithmetic, date logic and identifier mapping are done by code. Answers must cite chunk ids, and the harness checks that every cited chunk satisfies the as-of constraint.",
        "Plausible-but-wrong modes: right sentence from the wrong issuer or period (detect by per-field accuracy of citations against gold); a restated or later document used for an earlier date (detect by an automated check of citation timestamps and by a canary set of questions whose answer changed after a restatement); the model answering from memory instead of from retrieved text (detect by ablation: answer accuracy with an empty or shuffled index should collapse).",
        "Leak proof has two parts: index leakage is excluded mechanically by the hard filter plus a log of every retrieved chunk with its timestamp; model leakage is tested by asking the same questions with the retrieved text removed and by running the feature over a period after the model's training cut-off and comparing its behaviour with the earlier period.",
        "Evaluation is staged: Recall@k of the retriever by question type, answer accuracy with gold versus retrieved context, citation precision, and consistency over repeated runs of the same question."
      ],
      "followUps": [
        "How would you version the index so that a feature computed last year can be recomputed exactly?",
        "Which parts of this design change if the model is fine-tuned on filings, and how does that affect the leak test?"
      ],
      "source": {
        "label": "Original design question built on CS329Z lectures 3 and 4 (contextual retrieval, hybrid search, tool schemas, RAG failure taxonomy)",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "agt-blocks-q7",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>A retrieval stack is a cascade: a cheap first stage over the whole corpus, a costlier reranker on a shortlist, and a reader on the top few passages. A systematic equity process is also a cascade: universe screen, signal, portfolio construction.</p><ol><li>Write the end-to-end success probability of the retrieval cascade for a question with one needed passage in terms of stage-wise conditional probabilities, and identify which factor is a hard ceiling.</li><li>Map each retrieval stage and each retrieval metric (Recall@k, MRR, nDCG) to its counterpart in the equity cascade, and say where the analogy breaks.</li><li>In both settings a later, more accurate stage is often tuned while an earlier, cruder stage silently discards the cases that matter. Describe the diagnostic that reveals this in each setting.</li><li>ANN indexes trade recall for latency. What is the analogous approximation in the equity process, and how would you measure its cost in the same units as the signal's value?</li></ol>",
      "whyItMatters": "The recall ceiling is the retrieval version of a point every quant knows: a stock removed by the screen cannot be traded by the best model. Seeing the two as the same structure makes the diagnostics transfer.",
      "hints": [
        "$P(\\text{correct})=P(\\text{in shortlist})\\,P(\\text{in top }k\\mid\\text{in shortlist})\\,P(\\text{answer correct}\\mid\\text{in top }k)$ plus a small term for answering without it.",
        "Recall@k ignores order inside the top k; rank correlation does not.",
        "Run the later stage on an oracle input and compare."
      ],
      "keyPoints": [
        "Success factorises into first-stage recall at the shortlist size, the reranker's probability of keeping the passage in the top $k$, and the reader's accuracy given the passage. First-stage recall is a ceiling that no later stage can raise.",
        "Screen ↔ first-stage retriever (cheap, high recall wanted); signal ↔ reranker (ordering inside the candidate set; nDCG and MRR play the role of rank-based measures of ordering quality such as rank IC and top-bucket hit rate); construction ↔ reader (turns ranked candidates into one output under constraints). Recall@k corresponds to how much of the ex-post best set survives the screen.",
        "The analogy breaks on the target: relevance labels are fixed and nearly noise-free, returns are not, so retrieval metrics can be estimated on a few hundred queries while signal quality cannot; and a retrieval miss is a missing fact, not a foregone bet with a payoff distribution.",
        "Diagnostic in both: evaluate the later stage with an oracle earlier stage (gold passages; an unscreened universe) and the earlier stage alone (Recall@k; what share of later top-bucket names the screen removes). The gap between oracle and actual locates the loss.",
        "ANN ↔ approximations such as a reduced universe, a factor risk model in place of a full covariance, or a heuristic optimiser. In both cases measure the approximation against the exact computation on a sample and express the loss in the final metric (answer accuracy; realised objective), not in the intermediate one."
      ],
      "followUps": [
        "Fusion helps when two retrievers' misses are weakly correlated. State the corresponding condition for combining two signals and the statistic you would compute in each case."
      ],
      "source": {
        "label": "Original connection between the retriever–reranker–reader cascade of CS329Z lecture 3 and a screen–signal–construction process",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "agt-blocks-q8",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>The MCP specification (revision 2025-06-18) lists four security principles (user consent and control, data privacy, tool safety, LLM sampling controls) and then states that the protocol cannot enforce them at the protocol level. The lecture's example puts an MCP server between an agent and a course-management API, with one token for agent-to-server calls and a separate token for server-to-API calls.</p><ol><li>For the lecture's example, enumerate who can cause a state-changing call on the upstream API, and with whose authority that call is made. Name the classic vulnerability this structure invites.</li><li>The specification says tool annotations and descriptions of tool behaviour should be treated as untrusted unless the server is trusted, and that tool definitions may change with a list-changed notification. Construct an attack that uses only the description or result of one tool to cause misuse of another tool, and say which principle it defeats.</li><li>Which of the specification's recommendations for clients (confirmation for sensitive operations, showing tool inputs to the user, validating results, timeouts, logging) actually stops your attack, and which only make it visible afterwards?</li><li>Propose a concrete enforcement design for a research agent with read tools and one write tool, and state its residual risk.</li></ol>",
      "whyItMatters": "A protocol that standardises discovery also standardises the attack surface. The specification is explicit that enforcement is the implementer's job, so the design has to be yours.",
      "hints": [
        "The server holds a credential that is more powerful than any single agent request should be.",
        "Everything a tool returns, and every tool description, enters the model's context as text.",
        "Separate controls that act before execution from controls that act after."
      ],
      "keyPoints": [
        "Any party whose text reaches the model can cause a call: the user, the content of documents and tool results, and other servers' tool descriptions. The upstream call is made with the server's outbound credential, not with the requesting user's rights, which is the confused-deputy pattern: the server must re-check authorisation per caller and per operation, not rely on the inbound token alone.",
        "Attack sketch: a read tool returns text (or a second server advertises a description) instructing the model to call the write tool with attacker-chosen arguments or to send retrieved data to an external address. This defeats user consent and data privacy while every individual message is protocol-valid. A definition changed after approval, announced by a list-changed notification, has the same effect.",
        "Preventive controls: human confirmation of the specific call with its arguments shown, server-side input validation and access control, least-privilege credentials scoped per tool. Detective controls: logging and result validation, which help forensics but do not stop a single harmful write. Timeouts address availability only.",
        "Enforcement design: classify tools as read or write in the host, not from server-supplied annotations; pin approved tool definitions by hash and re-prompt on change; require confirmation for writes with arguments rendered outside the model; give the write tool a narrow credential and an allow-list of targets; treat tool results as data and keep them out of the instruction channel where the client allows; log every call.",
        "Residual risk: a user who approves by habit, exfiltration through arguments of read tools (a search query can carry data out), and any tool whose effect is broader than its schema suggests."
      ],
      "followUps": [
        "Which of your controls survive if tools are invoked from model-written code in a sandbox instead of one call at a time?",
        "How would you test the confirmation step for fatigue: what approval rate on planted harmful calls would make you redesign it?"
      ],
      "source": {
        "label": "Model Context Protocol specification 2025-06-18, Security and Trust and Safety section, and the Tools page (security considerations)",
        "url": "https://modelcontextprotocol.io/specification/2025-06-18",
        "relation": "adapted from"
      }
    }
  ],
  "problems": [
    {
      "id": "agt-blocks-x1",
      "title": "Retriever metrics and rank fusion on three queries",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "CS329Z lecture 3 (retriever metrics, hybrid search) and Cormack, Clarke & Büttcher (2009), Reciprocal Rank Fusion",
        "url": "http://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Two retrievers return a ranked top 5 for three queries. Relevance is binary and the relevant sets are complete.</p><table><thead><tr><th>Query</th><th>Relevant</th><th>Retriever A (sparse)</th><th>Retriever B (dense)</th></tr></thead><tbody><tr><td>q1</td><td>d1, d2</td><td>d1, d7, d2, d9, d4</td><td>d7, d2, d8, d1, d3</td></tr><tr><td>q2</td><td>d5</td><td>d6, d8, d9, d3, d7</td><td>d6, d5, d2, d9, d1</td></tr><tr><td>q3</td><td>d3, d4, d9</td><td>d3, d1, d4, d2, d6</td><td>d9, d3, d5, d4, d7</td></tr></tbody></table><p>Use $\\text{DCG}@k=\\sum_{i\\le k}\\text{rel}_i/\\log_2(i+1)$ with discounts $1,\\ 0.6309,\\ 0.5,\\ 0.4307,\\ 0.3869$ for ranks 1 to 5.</p>",
      "parts": [
        {
          "label": "a",
          "points": 6,
          "prompt": "For each retriever compute Hit@1, Recall@3, Recall@5, MRR@5 and nDCG@5, averaged over the three queries.",
          "hints": [
            "Recall is averaged per query: a query with three relevant passages of which two are found contributes 2/3.",
            "The ideal DCG uses as many ones as there are relevant passages, capped at 5: 1.6309 for two and 2.1309 for three."
          ],
          "solution": "<p><strong>Retriever A.</strong> Relevant ranks: q1 at 1 and 3; q2 none; q3 at 1 and 3. Hit@1 $=(1+0+1)/3=0.667$. Recall@3 $=(1+0+\\tfrac23)/3=\\tfrac59=0.556$, and nothing relevant is added at ranks 4 to 5, so Recall@5 $=0.556$. MRR@5 $=(1+0+1)/3=0.667$. DCG: q1 $1+0.5=1.5$, ideal $1.6309$, ratio $0.920$; q2 $0$; q3 $1.5/2.1309=0.704$. nDCG@5 $=(0.920+0+0.704)/3=0.541$.</p><p><strong>Retriever B.</strong> Relevant ranks: q1 at 2 and 4; q2 at 2; q3 at 1, 2 and 4. Hit@1 $=(0+0+1)/3=0.333$. Recall@3 $=(\\tfrac12+1+\\tfrac23)/3=\\tfrac{13}{18}=0.722$. Recall@5 $=1$. MRR@5 $=(\\tfrac12+\\tfrac12+1)/3=0.667$. DCG: q1 $0.6309+0.4307=1.0616$, ratio $0.651$; q2 $0.6309/1=0.631$; q3 $(1+0.6309+0.4307)/2.1309=0.968$. nDCG@5 $=(0.651+0.631+0.968)/3=0.750$.</p><table><thead><tr><th></th><th>Hit@1</th><th>Recall@3</th><th>Recall@5</th><th>MRR@5</th><th>nDCG@5</th></tr></thead><tbody><tr><td>A</td><td>0.667</td><td>0.556</td><td>0.556</td><td>0.667</td><td>0.541</td></tr><tr><td>B</td><td>0.333</td><td>0.722</td><td>1.000</td><td>0.667</td><td>0.750</td></tr></tbody></table>",
          "rubric": [
            {
              "pts": 1,
              "item": "Hit@1 for both (0.667, 0.333)"
            },
            {
              "pts": 2,
              "item": "Recall@3 and Recall@5 for both, averaged per query (0.556, 0.556; 0.722, 1.000)"
            },
            {
              "pts": 1,
              "item": "MRR@5 for both (0.667 each), with q2 counted as 0 for A"
            },
            {
              "pts": 2,
              "item": "nDCG@5 for both (0.541, 0.750) with the correct ideal DCG per query"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Fuse the two lists for each query with reciprocal rank fusion, $\\text{RRF}(d)=\\sum_r 1/(60+\\text{rank}_r(d))$, counting a document absent from a list as contributing nothing. Give the fused top 3 for q1, and Recall@5 and MRR of the fused ranking over the three queries.",
          "hints": [
            "For q1: d7 has ranks 2 and 1, d1 has ranks 1 and 4, d2 has ranks 3 and 2.",
            "In q2, d5 and d8 each appear once at rank 2. Say how the tie affects the answer."
          ],
          "solution": "<p><strong>q1.</strong> d7: $\\tfrac1{62}+\\tfrac1{61}=0.03252$. d1: $\\tfrac1{61}+\\tfrac1{64}=0.03202$. d2: $\\tfrac1{63}+\\tfrac1{62}=0.03200$. Every other document appears in one list only and scores at most $\\tfrac1{63}=0.0159$. Fused top 3: d7, d1, d2. Both relevant passages are in the top 3, but the first relevant one is at rank 2.</p><p><strong>q2.</strong> d6: $\\tfrac2{61}=0.0328$. d9: $\\tfrac1{63}+\\tfrac1{64}=0.0315$. Then d5 and d8 tie at $\\tfrac1{62}=0.0161$, so d5 is at rank 3 or 4. <strong>q3.</strong> d3: $\\tfrac1{61}+\\tfrac1{62}=0.0325$; d4: $\\tfrac1{63}+\\tfrac1{64}=0.0315$; d9: $\\tfrac1{61}=0.0164$; the three relevant passages fill the top 3.</p><p>Fused Recall@5 $=1$ for every query, so $1.000$ on average (equal to B, far above A). Fused MRR $=(\\tfrac12+\\tfrac13+1)/3=0.611$ if the tie is broken in favour of d5, and $(\\tfrac12+\\tfrac14+1)/3=0.583$ otherwise. Either way it is below the 0.667 of both inputs: fusion promoted d7 and d6, irrelevant documents that both retrievers liked, above the relevant ones.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "q1 scores and fused order d7, d1, d2"
            },
            {
              "pts": 1,
              "item": "Fused Recall@5 = 1 on all three queries"
            },
            {
              "pts": 1,
              "item": "Fused MRR 0.611 or 0.583 with the tie in q2 identified, and the observation that it is below both inputs"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "The reader will receive the top 5 passages. Which single metric from part (a) should decide between A and B, and why do MRR and Hit@1 point the wrong way here? Then say how many queries you would need for the 95% interval of a hit rate near 0.8 to have half-width 0.05.",
          "hints": [
            "A reader that sees five passages does not care which of the five positions holds the evidence, to a first approximation.",
            "Half-width $=1.96\\sqrt{p(1-p)/n}$."
          ],
          "solution": "<p>Recall@5 (or Hit@5 when one passage suffices). It is the probability that the evidence is in the reader's context at all, which is a ceiling on end-to-end accuracy; B has 1.000 against 0.556. MRR is tied and Hit@1 favours A because A places a relevant passage first on the two queries where it finds anything, but it finds nothing for q2 and misses one of three passages for q3. Rank-sensitive metrics matter when the consumer reads only the top result or when position inside the context affects the reader, and then they should be reported in addition, not instead.</p><p>Sample size: $1.96\\sqrt{0.8\\cdot0.2/n}\\le0.05$ gives $n\\ge 1.96^2\\cdot0.16/0.0025=245.9$, so 246 queries. Three queries support no conclusion; the comparison should also be paired, on per-query differences.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Chooses Recall@5 (or Hit@5) and justifies it as the ceiling for a top-5 reader"
            },
            {
              "pts": 1,
              "item": "Explains why MRR and Hit@1 mislead here (A's zero on q2 and missed passage on q3 are invisible or under-weighted)"
            },
            {
              "pts": 1,
              "item": "n = 246 from the normal-approximation half-width"
            }
          ]
        }
      ],
      "takeaway": "Pick the metric that matches what the next stage consumes. Fusion buys recall, not top-1 precision, and three queries prove nothing."
    },
    {
      "id": "agt-blocks-x2",
      "title": "BM25 by hand: a ticker against repetition",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "CS329Z lecture 3 (BM25 formula, IDF and term-frequency saturation)",
        "url": "https://web.stanford.edu/class/cs329z/slides/lecture03.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>A corpus has $N=1{,}000{,}000$ chunks with average length 200 tokens. The query is <code>NVDA guidance cut</code>. Document frequencies: $n(\\text{NVDA})=500$, $n(\\text{guidance})=40{,}000$, $n(\\text{cut})=120{,}000$. Use</p>$$\\text{score}(D,Q)=\\sum_{t\\in Q}\\ln\\frac{N-n(t)+0.5}{n(t)+0.5}\\cdot\\frac{f(t,D)(k_1+1)}{f(t,D)+k_1(1-b+b|D|/\\text{avgdl})},\\qquad k_1=1.2,\\ b=0.75.$$<p>Chunk A has 100 tokens and contains NVDA once and guidance twice. Chunk B has 400 tokens and contains guidance six times and cut five times, and never NVDA.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the three IDF values and the BM25 scores of A and B.",
          "hints": [
            "The length term $k_1(1-b+b|D|/\\text{avgdl})$ is 0.75 for A and 2.1 for B."
          ],
          "solution": "<p>IDF: NVDA $\\ln(999500.5/500.5)=7.599$; guidance $\\ln(960000.5/40000.5)=3.178$; cut $\\ln(880000.5/120000.5)=1.992$.</p><p>Chunk A, length term $1.2(0.25+0.75\\cdot0.5)=0.75$. NVDA: $1\\cdot2.2/(1+0.75)=1.257$, contribution $7.599\\cdot1.257=9.554$. Guidance: $2\\cdot2.2/(2+0.75)=1.600$, contribution $3.178\\cdot1.6=5.085$. Score $=14.64$.</p><p>Chunk B, length term $1.2(0.25+0.75\\cdot2)=2.1$. Guidance: $6\\cdot2.2/8.1=1.630$, contribution $5.179$. Cut: $5\\cdot2.2/7.1=1.549$, contribution $3.087$. Score $=8.27$.</p><p>A ranks first, $14.64$ against $8.27$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Three IDF values (7.599, 3.178, 1.992)"
            },
            {
              "pts": 1,
              "item": "Length terms 0.75 and 2.1"
            },
            {
              "pts": 1,
              "item": "Score of A = 14.64"
            },
            {
              "pts": 1,
              "item": "Score of B = 8.27"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Show that no chunk without the token NVDA can outscore A on this query, however long it is and however often it repeats the other two words. State the general property you used.",
          "hints": [
            "What is the limit of the term-frequency factor as $f\\to\\infty$? Is the factor ever larger than that limit?"
          ],
          "solution": "<p>For a fixed length term $K\\gt0$ the factor $f(k_1+1)/(f+K)$ is increasing in $f$ and bounded by its limit $k_1+1=2.2$; this holds for every $K\\gt 0$, hence for every length. So each query term contributes less than $\\text{IDF}(t)\\cdot(k_1+1)$, and a chunk without NVDA scores less than $2.2\\,(3.178+1.992)=11.38$. A scores $14.64\\gt11.38$. Indeed A's NVDA term alone, $9.55$, is already above B's total.</p><p>Property: term frequency saturates, so the maximum a term can contribute is set by its rarity. One occurrence of a rare literal outweighs any amount of repetition of common words. This is why BM25 is strong on identifiers.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Bound of the term-frequency factor by k1 + 1 for any length"
            },
            {
              "pts": 1,
              "item": "Numerical bound 11.38 and comparison with 14.64"
            },
            {
              "pts": 1,
              "item": "States saturation and its consequence for rare literals"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "(i) Compute the IDF of a term that occurs in 600,000 chunks, say what goes wrong, and give the value under the variant $\\ln\\!\\big(1+\\frac{N-n+0.5}{n+0.5}\\big)$. (ii) A relevant chunk writes &quot;Nvidia lowered its outlook&quot;. What is its BM25 score for this query, and which component of the lecture's stack is meant to recover it?",
          "hints": [
            "Compare $N-n$ with $n$.",
            "BM25 matches tokens, not meanings."
          ],
          "solution": "<p>(i) $\\ln(400000.5/600000.5)=-0.405$: negative, so a chunk is penalised for containing a query word that appears in more than half of the corpus, and adding a matching term can lower the score. The variant gives $\\ln(1+0.6667)=0.511$, small but positive, so scores stay monotone in matches.</p><p>(ii) Zero: none of the three query tokens occurs (Nvidia is not NVDA, lowered is not cut, outlook is not guidance), unless the tokeniser or a synonym table maps them. The dense retriever is meant to catch the paraphrase, and hybrid search with rank fusion keeps both behaviours; contextual retrieval can also help by adding the ticker to the chunk's context at index time.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "IDF = -0.405 and the consequence (penalty for matching a very common term)"
            },
            {
              "pts": 1,
              "item": "Variant value 0.511"
            },
            {
              "pts": 1,
              "item": "Score zero for the paraphrase and the role of dense retrieval / hybrid fusion (or index-time context)"
            }
          ]
        }
      ],
      "takeaway": "BM25's ceiling per term is IDF times (k1 + 1): rare literals dominate and paraphrases score zero. That is the whole case for hybrid search."
    },
    {
      "id": "agt-blocks-x3",
      "title": "In-batch negatives, MaxSim and what the index costs",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Karpukhin et al. (2020), DPR, sec. 3.2; Khattab & Zaharia (2020), ColBERT, sec. 3 and the space-footprint table",
        "url": "https://arxiv.org/abs/2004.04906",
        "relation": "adapted from"
      },
      "stem": "<p>A bi-encoder is trained with the DPR loss $L=-\\log\\dfrac{e^{s(q,p^+)}}{e^{s(q,p^+)}+\\sum_j e^{s(q,p^-_j)}}$ and in-batch negatives. For a batch of three questions the similarity matrix (rows are questions, columns are the three positive passages, the diagonal is the matching pair) is</p>$$S=\\begin{pmatrix}5.0&amp;3.0&amp;1.0\\\\2.0&amp;4.0&amp;3.5\\\\1.0&amp;2.0&amp;2.5\\end{pmatrix}.$$",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the loss of each question and the batch mean. Then a BM25 hard negative with similarity 3.0 is added for question 3 only: recompute its loss. Finally, for batch size $B=128$, state how many question–passage pairs are scored and how many in-batch negatives each question has.",
          "hints": [
            "Each row is a softmax over that row with the diagonal entry as the target."
          ],
          "solution": "<p>Row 1: $e^5+e^3+e^1=148.41+20.09+2.72=171.22$, $p=148.41/171.22=0.867$, loss $0.143$. Row 2: $e^2+e^4+e^{3.5}=7.39+54.60+33.12=95.10$, $p=0.574$, loss $0.555$. Row 3: $e^1+e^2+e^{2.5}=2.72+7.39+12.18=22.29$, $p=0.547$, loss $0.604$. Mean loss $=0.434$.</p><p>With the hard negative, row 3's denominator becomes $22.29+e^3=42.38$, $p=12.18/42.38=0.287$, loss $1.247$: one informative negative doubles this question's loss, which is why DPR adds a BM25 negative per question.</p><p>For $B=128$: $128^2=16{,}384$ pairs are scored from 256 encoder passes, and each question has 127 in-batch negatives.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Three losses 0.143, 0.555, 0.604 and mean 0.434"
            },
            {
              "pts": 1,
              "item": "Loss 1.247 with the hard negative"
            },
            {
              "pts": 1,
              "item": "16,384 pairs and 127 in-batch negatives"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "A query has token vectors $(1,0)$ and $(0,1)$. Passage X has token vectors $(1,0),(0,1),(-1,0),(-1,0)$; passage Y has $(0.8,0.6),(0.6,0.8)$. Compute the MaxSim score of each passage, and the cosine between the mean-pooled query vector and each mean-pooled passage vector. Which scoring ranks X first, and what does X look like in words?",
          "hints": [
            "MaxSim: for each query token take the best inner product over passage tokens, then add."
          ],
          "solution": "<p>MaxSim. X: query token $(1,0)$ has inner products $1,0,-1,-1$, maximum 1; query token $(0,1)$ has $0,1,0,0$, maximum 1; score 2.0. Y: $(1,0)$ gives $\\max(0.8,0.6)=0.8$; $(0,1)$ gives $\\max(0.6,0.8)=0.8$; score 1.6. MaxSim ranks X first.</p><p>Pooling. Query mean $(0.5,0.5)$. X mean $(-0.25,0.25)$: inner product with the query mean is 0, cosine 0. Y mean $(0.7,0.7)$: parallel to the query mean, cosine 1. The pooled bi-encoder ranks Y first.</p><p>X is a longer passage that contains an exact match for both query terms plus unrelated material; Y is a short passage that is loosely about both terms and matches neither. One vector per passage averages X's topics away; one vector per token keeps the evidence.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "MaxSim scores 2.0 and 1.6"
            },
            {
              "pts": 1,
              "item": "Pooled cosines 0 and 1"
            },
            {
              "pts": 1,
              "item": "Identifies that MaxSim prefers X and pooling prefers Y"
            },
            {
              "pts": 1,
              "item": "Interpretation: averaging of several topics in one vector against token-level evidence"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "The ColBERT paper reports an index of 154 GiB for MS MARCO (about 9 million passages) with 128-dimensional token vectors stored at 2 bytes per dimension. (i) How many token vectors is that in total and per passage? (ii) How large is a single-vector index with 768-dimensional float32 vectors for the same passages, and what is the ratio? (iii) Name two ways to reduce the multi-vector cost and what each gives up.",
          "hints": [
            "One GiB is $2^{30}$ bytes. Each token vector takes 256 bytes."
          ],
          "solution": "<p>(i) $154\\cdot2^{30}/256=6.46\\times10^{8}$ vectors, about 646 million, or $646/9\\approx72$ per passage. (ii) $9\\times10^6\\cdot768\\cdot4$ bytes $=2.76\\times10^{10}$ bytes $=25.7$ GiB. The multi-vector index is about $154/25.7\\approx6$ times larger, and that is after it already uses a sixth of the dimensions and half the bytes per dimension; at equal vector format the ratio would be the token count, about 72.</p><p>(iii) Lower dimension or fewer bits per dimension (the paper reports 24 dimensions at 2 bytes with about one point of MRR@10 lost); residual compression as in ColBERTv2 (6 to 10 times smaller, at the cost of a more involved index and decompression at query time); pruning token vectors such as punctuation or low-information tokens (ColBERT already drops punctuation; further pruning risks removing the rare literal that mattered). Any two with their trade-off earn full marks.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "About 646 million vectors, about 72 per passage"
            },
            {
              "pts": 1,
              "item": "Single-vector index 25.7 GiB"
            },
            {
              "pts": 1,
              "item": "Ratio about 6 and the remark that the per-vector format already differs"
            },
            {
              "pts": 1,
              "item": "Two reduction methods each with what it costs"
            }
          ]
        }
      ],
      "takeaway": "Contrastive training is a softmax over whatever negatives are in the batch, so hard negatives carry the signal. Token-level scoring fixes topic averaging and is paid for in index size."
    },
    {
      "id": "agt-blocks-x4",
      "title": "RAG-Sequence, RAG-Token and the gradient the retriever sees",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "Lewis et al. (2020), Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks, sec. 2 (models, training)",
        "url": "https://arxiv.org/abs/2005.11401",
        "relation": "adapted from"
      },
      "stem": "<p>A RAG model retrieves $K=2$ passages for input $x$ with retriever probabilities $p(z_1\\mid x)=0.6$ and $p(z_2\\mid x)=0.4$, where $p(z\\mid x)\\propto e^{s_z}$ over the retrieved set. The target is a two-token answer $y=(y_1,y_2)$. The generator's conditional probabilities of the target tokens are</p><table><thead><tr><th></th><th>$p(y_1\\mid x,z)$</th><th>$p(y_2\\mid x,z,y_1)$</th></tr></thead><tbody><tr><td>$z_1$</td><td>0.9</td><td>0.1</td></tr><tr><td>$z_2$</td><td>0.2</td><td>0.8</td></tr></tbody></table>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute $p(y\\mid x)$ under RAG-Sequence and under RAG-Token, and the corresponding negative log-likelihoods. Explain the difference in one sentence about what each passage contains.",
          "hints": [
            "RAG-Sequence: sum over passages of the product over tokens. RAG-Token: product over tokens of the sum over passages."
          ],
          "solution": "<p>RAG-Sequence: $0.6\\cdot(0.9\\cdot0.1)+0.4\\cdot(0.2\\cdot0.8)=0.054+0.064=0.118$, NLL $=2.137$.</p><p>RAG-Token: $(0.6\\cdot0.9+0.4\\cdot0.2)\\,(0.6\\cdot0.1+0.4\\cdot0.8)=0.62\\cdot0.38=0.2356$, NLL $=1.446$.</p><p>Passage $z_1$ supports the first token and $z_2$ the second. RAG-Sequence requires a single passage to explain the whole answer, and neither does; RAG-Token may draw each token from a different passage, so it assigns twice the probability. (RAG-Token is not always larger: if each passage explained the whole answer or nothing, the product of marginals would be the smaller quantity.)</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "RAG-Sequence 0.118 (NLL 2.137)"
            },
            {
              "pts": 1,
              "item": "RAG-Token 0.2356 (NLL 1.446)"
            },
            {
              "pts": 2,
              "item": "Explanation: evidence for the two tokens sits in different passages; Sequence needs one passage for all tokens"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "For RAG-Sequence, derive $\\partial\\log p(y\\mid x)/\\partial s_z$ in closed form and interpret it. Evaluate it for both passages. Then give the corresponding expression for RAG-Token and evaluate it.",
          "hints": [
            "Write $p(y\\mid x)=\\sum_z e^{s_z}\\ell_z/\\sum_{z'}e^{s_{z'}}$ with $\\ell_z=p(y\\mid x,z)$.",
            "For RAG-Token the log-likelihood is a sum over tokens of logs of the same form."
          ],
          "solution": "<p>With $\\ell_z=p(y\\mid x,z)$, $\\log p(y\\mid x)=\\log\\sum_ze^{s_z}\\ell_z-\\log\\sum_ze^{s_z}$. Differentiating,</p>$$\\frac{\\partial\\log p(y\\mid x)}{\\partial s_z}=\\frac{e^{s_z}\\ell_z}{\\sum_{z'}e^{s_{z'}}\\ell_{z'}}-\\frac{e^{s_z}}{\\sum_{z'}e^{s_{z'}}}=p(z\\mid x,y)-p(z\\mid x).$$<p>The retriever's score for a passage is pushed up when the posterior probability that the passage produced the answer exceeds its prior, and down otherwise: an EM-like update in which the generator's likelihood labels the passages. Numbers: $p(z_1\\mid x,y)=0.054/0.118=0.458$, $p(z_2\\mid x,y)=0.542$, so the gradients are $0.458-0.6=-0.142$ and $0.542-0.4=+0.142$. They sum to zero, as they must for a softmax.</p><p>RAG-Token: $\\log p(y\\mid x)=\\sum_i\\log\\sum_zp(z\\mid x)\\,p(y_i\\mid x,z,y_{1:i-1})$, so the gradient is $\\sum_i\\big[\\pi_i(z)-p(z\\mid x)\\big]$, where $\\pi_i(z)=p(z\\mid x)\\,p(y_i\\mid x,z,y_{1:i-1})\\big/\\sum_{z'}p(z'\\mid x)\\,p(y_i\\mid x,z',y_{1:i-1})$ is the posterior of the passage given token $i$ alone. Token 1: posterior of $z_1$ is $0.54/0.62=0.871$. Token 2: $0.06/0.38=0.158$. Gradient for $z_1$: $(0.871-0.6)+(0.158-0.6)=-0.171$; for $z_2$: $+0.171$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Derivation of posterior minus prior for RAG-Sequence"
            },
            {
              "pts": 1,
              "item": "Values -0.142 and +0.142 with posteriors 0.458 and 0.542"
            },
            {
              "pts": 1,
              "item": "Interpretation: passages are rewarded when the generator's likelihood makes them more probable a posteriori"
            },
            {
              "pts": 1,
              "item": "RAG-Token expression as a sum of per-token posterior minus prior, values -0.171 and +0.171"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "In the paper the passage encoder and index are frozen and only the query encoder and generator are updated. Using part (b), state (i) which passages can receive a non-zero gradient signal and what that implies for a relevant passage that is never retrieved, (ii) what freezing the passage encoder buys and what it costs, and (iii) why the gradient in (b) can reinforce a wrong passage.",
          "hints": [
            "The sum is over the top $K$ only.",
            "The posterior uses the generator's likelihood, and the generator also has parametric knowledge."
          ],
          "solution": "<p>(i) Only the $K$ retrieved passages enter the sum, so only their scores receive gradient. A relevant passage outside the top $K$ gets no direct signal; it can only enter if updates to the query vector happen to move it in, so training is biased towards re-weighting what the initial retriever already finds. The quality of the pre-trained retriever is therefore a prerequisite, not something end-to-end training can be relied on to repair.</p><p>(ii) Freezing avoids re-encoding and re-indexing roughly 21 million passages each time the encoder changes, and allows the index to be swapped without retraining (the paper demonstrates replacing a 2016 index by a 2018 one). The cost is that passage representations cannot adapt to the task: only the query side moves.</p><p>(iii) The posterior rewards any passage under which the generator assigns high likelihood to the target. If the generator can produce the answer from its parameters, or if a passage merely contains the answer string without supporting it, that passage gets a positive gradient. The signal measures usefulness for likelihood, not evidential support, so a retriever trained this way is not automatically a good citation source.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Only top-K passages receive gradient; unretrieved relevant passages get no direct signal"
            },
            {
              "pts": 1,
              "item": "Consequence: dependence on the initial retriever"
            },
            {
              "pts": 1,
              "item": "Benefit and cost of the frozen passage encoder (no re-indexing, swappable index; passage side cannot adapt)"
            },
            {
              "pts": 1,
              "item": "Posterior rewards likelihood, not support: parametric knowledge or answer-string overlap can reinforce a wrong passage"
            }
          ]
        }
      ],
      "takeaway": "The retriever in RAG is trained by posterior minus prior over the passages it already retrieved. That is an elegant signal with a hard blind spot outside the top K."
    },
    {
      "id": "agt-blocks-x5",
      "title": "The Toolformer filter on two candidate calls",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "Schick et al. (2023), Toolformer, sec. 2 (filtering API calls)",
        "url": "https://arxiv.org/abs/2302.04761",
        "relation": "adapted from"
      },
      "stem": "<p>Toolformer weights the loss of the tokens after an API call by $w_t=\\tilde w_t/\\sum_s\\tilde w_s$ with $\\tilde w_t=\\max(0,1-0.2t)$, $t=0,1,2,\\dots$, and keeps a call if $L^--L^+\\ge\\tau_f$ with $\\tau_f=1.0$, where $L^-$ is the smaller of the weighted loss without a call and with the call but no result. Per-token negative log-probabilities (nats) of the five tokens after the call position are:</p><table><thead><tr><th>Candidate</th><th>Condition</th><th>$t=0$</th><th>1</th><th>2</th><th>3</th><th>4</th></tr></thead><tbody><tr><td>1</td><td>no call</td><td>3.0</td><td>2.5</td><td>4.0</td><td>1.0</td><td>0.5</td></tr><tr><td>1</td><td>call, no result</td><td>3.2</td><td>2.4</td><td>4.1</td><td>1.0</td><td>0.5</td></tr><tr><td>1</td><td>call with result</td><td>0.4</td><td>0.6</td><td>3.5</td><td>1.0</td><td>0.5</td></tr><tr><td>2</td><td>no call</td><td>1.0</td><td>0.8</td><td>0.9</td><td>1.1</td><td>4.0</td></tr><tr><td>2</td><td>call, no result</td><td>1.1</td><td>0.8</td><td>0.9</td><td>1.1</td><td>4.0</td></tr><tr><td>2</td><td>call with result</td><td>1.0</td><td>0.8</td><td>0.9</td><td>1.1</td><td>0.2</td></tr></tbody></table>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Compute the weights, then $L^+$, $L^-$ and the decision for each candidate.",
          "hints": [
            "The unnormalised weights are 1, 0.8, 0.6, 0.4, 0.2 and then 0."
          ],
          "solution": "<p>Weights: $\\tilde w=(1,0.8,0.6,0.4,0.2)$, sum 3, so $w=(\\tfrac13,\\tfrac4{15},\\tfrac15,\\tfrac2{15},\\tfrac1{15})=(0.333,0.267,0.200,0.133,0.067)$.</p><p>Candidate 1. No call: $(3.0\\cdot5+2.5\\cdot4+4.0\\cdot3+1.0\\cdot2+0.5\\cdot1)/15=39.5/15=2.633$. Call without result: $(16+9.6+12.3+2+0.5)/15=2.693$. With result: $(2+2.4+10.5+2+0.5)/15=1.160$. $L^-=2.633$, $L^+=1.160$, gain $1.473\\ge1$: keep.</p><p>Candidate 2. No call: $(5+3.2+2.7+2.2+4)/15=1.140$. Call without result: $1.173$. With result: $(5+3.2+2.7+2.2+0.2)/15=0.887$. Gain $1.140-0.887=0.253\\lt1$: discard.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Normalised weights (1/3, 4/15, 1/5, 2/15, 1/15)"
            },
            {
              "pts": 2,
              "item": "Candidate 1: 2.633, 2.693, 1.160, gain 1.473, kept"
            },
            {
              "pts": 2,
              "item": "Candidate 2: 1.140, 1.173, 0.887, gain 0.253, discarded"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Compare the unweighted loss savings of the two candidates (no call minus call with result, summed over the five tokens) and explain why the filter keeps one and not the other. What would candidate 2's weighted gain be if its saving fell on the first token after the call instead of the fifth?",
          "hints": [
            "Unweighted saving is the sum of per-token differences between no call and call with result."
          ],
          "solution": "<p>Unweighted savings: candidate 1 saves $2.6+1.9+0.5=5.0$ nats, candidate 2 saves $3.8$ nats. Both are substantial, but candidate 2's saving falls on the token at distance 4, whose weight is $\\tfrac1{15}$: $3.8/15=0.253$. On the first token the same saving would be worth $3.8/3=1.267\\ge1$ and the call would be kept.</p><p>The weights encode a locality requirement: a call should be placed immediately before the text it helps to predict. This places calls where their result is about to be used, and it filters out calls whose usefulness is real but delayed.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Unweighted savings 5.0 and 3.8 nats"
            },
            {
              "pts": 1,
              "item": "Gain 1.267 if the saving were at t = 0 (kept)"
            },
            {
              "pts": 1,
              "item": "Explanation: decaying weights require the result to help the next few tokens"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "In candidate 1 the call without a result is slightly worse than no call. Describe a case where it would be much better than no call, and what the filter does then.",
          "hints": [
            "The text of the call is itself inserted into the context."
          ],
          "solution": "<p>If the call text leaks the continuation, for example a QA call whose question repeats the entity that comes next, or a calculator call whose expression contains the operands about to be written, then the loss with the call but no result is already much lower than with no call. $L^-$ takes that smaller value, so the measured gain is only what the result adds beyond the call text. A call whose apparent benefit comes from its own wording is discarded, which stops the model from learning to insert calls as a way of writing itself hints.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Example of a call whose text primes the continuation"
            },
            {
              "pts": 1,
              "item": "Effect: L- drops, the gain shrinks to the result's marginal contribution, the call is filtered"
            }
          ]
        }
      ],
      "takeaway": "Toolformer's supervision is a locality-weighted likelihood gain of the result over the best no-result baseline. It teaches calls whose answer is needed in the next few tokens and little else."
    },
    {
      "id": "agt-blocks-x6",
      "title": "pass^k, heterogeneous tasks and chains of calls",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Yao et al. (2024), tau-bench (definition of pass^k and pass@k)",
        "url": "https://arxiv.org/abs/2406.12045",
        "relation": "motivated by"
      },
      "stem": "<p>An agent is run $n=8$ times on each of five tasks. The numbers of successful trials are $c=(8,8,6,4,0)$. The benchmark reports $\\text{pass}^k=\\mathbb E_{\\text{task}}\\big[\\binom ck/\\binom nk\\big]$ and $\\text{pass@}k=1-\\mathbb E_{\\text{task}}\\big[\\binom{n-c}k/\\binom nk\\big]$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute $\\text{pass}^k$ for $k=1,2,4,8$ and $\\text{pass@}4$. Compare each $\\text{pass}^k$ with $(\\text{pass}^1)^k$.",
          "hints": [
            "$\\binom82=28$, $\\binom62=15$, $\\binom42=6$, $\\binom84=70$, $\\binom64=15$, $\\binom44=1$."
          ],
          "solution": "<p>$k=1$: $(1+1+0.75+0.5+0)/5=0.65$. $k=2$: $(1+1+\\tfrac{15}{28}+\\tfrac6{28}+0)/5=(2+0.536+0.214)/5=0.55$. $k=4$: $(1+1+\\tfrac{15}{70}+\\tfrac1{70}+0)/5=0.446$. $k=8$: $(1+1+0+0+0)/5=0.40$.</p><p>$\\text{pass@}4$: per task $1,1,1-\\binom24/\\binom84=1,\\ 1-\\tfrac1{70}=0.986,\\ 0$; mean $0.797$.</p><p>Geometric benchmark: $0.65^2=0.423$, $0.65^4=0.179$, $0.65^8=0.032$. The measured values $0.55$, $0.446$ and $0.40$ are far above it.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "pass^1 = 0.65, pass^2 = 0.55, pass^4 = 0.446, pass^8 = 0.40"
            },
            {
              "pts": 1,
              "item": "pass@4 = 0.797"
            },
            {
              "pts": 1,
              "item": "Comparison with 0.423, 0.179, 0.032"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Let task $i$ have success probability $p_i$ with independent trials. (i) Show that $\\binom ck/\\binom nk$ is an unbiased estimator of $p_i^k$. (ii) Show that $\\mathbb E[p_i^k]\\ge(\\mathbb E[p_i])^k$ and state when equality holds. (iii) Interpret the result of part (a) in that light: what does a slowly decaying $\\text{pass}^k$ curve tell you about the agent?",
          "hints": [
            "Count the $k$-subsets of trials that are all successes and take expectations.",
            "$p\\mapsto p^k$ is convex on $[0,1]$."
          ],
          "solution": "<p>(i) $\\binom ck$ counts the $k$-subsets of the $n$ trials in which every trial succeeded. Each of the $\\binom nk$ subsets is all-success with probability $p_i^k$, so by linearity $\\mathbb E\\binom ck=\\binom nkp_i^k$ and the ratio has expectation $p_i^k$.</p><p>(ii) $p\\mapsto p^k$ is convex for $k\\ge1$, so Jensen's inequality gives $\\mathbb E[p_i^k]\\ge(\\mathbb E p_i)^k$, with equality only if all tasks have the same success probability (or $k=1$).</p><p>(iii) $\\text{pass}^k$ decays geometrically only if every task is equally hard. Here two tasks always pass, one never does, and two are unreliable, so the curve flattens at the share of tasks the agent solves deterministically (0.40). The gap between $\\text{pass}^1$ and the plateau, 0.25, is the mass of tasks on which the agent is inconsistent; that is the part repeated trials expose and a single-trial score hides. Conversely, a benchmark where $\\text{pass}^k\\approx(\\text{pass}^1)^k$ indicates failures that are spread evenly, like noise, across tasks.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Unbiasedness by counting all-success subsets"
            },
            {
              "pts": 1,
              "item": "Jensen's inequality with the equality condition"
            },
            {
              "pts": 2,
              "item": "Interpretation: heterogeneity across tasks, plateau at the deterministic-success share, inconsistent mass = pass^1 minus plateau"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "A task needs 10 tool calls in sequence, and each call is correct independently with probability $q=0.97$. (i) What are the task success probability and $\\text{pass}^8$? (ii) What per-call reliability is needed for $\\text{pass}^8\\ge0.5$? (iii) If every wrong call is detected by validation and retried once, independently, what do task success and $\\text{pass}^8$ become? State the assumption that makes (iii) optimistic.",
          "hints": [
            "Task success is $q^{10}$ and all trials are identically distributed here, so $\\text{pass}^8$ is its eighth power."
          ],
          "solution": "<p>(i) $0.97^{10}=0.737$; $\\text{pass}^8=0.737^8=0.087$. (ii) Need $q^{80}\\ge0.5$, so task success $\\ge0.5^{1/8}=0.917$ and $q\\ge0.917^{1/10}=0.9914$: the per-call error must fall from 3% to under 0.9%. (iii) A step now fails only if both attempts fail, probability $0.03^2=0.0009$, so step success is $0.9991$, task success $0.9991^{10}=0.991$ and $\\text{pass}^8=0.991^8=0.931$.</p><p>The optimism lies in two assumptions: that every wrong call is detectable (schema validation catches malformed arguments, not a valid call with the wrong ticker or date), and that the retry is independent of the first attempt (a model that misread the request tends to repeat the same call, which the lecture lists as a recovery failure).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Task success 0.737 and pass^8 = 0.087"
            },
            {
              "pts": 1,
              "item": "Required q = 0.9914 (task success 0.917)"
            },
            {
              "pts": 1,
              "item": "With one retry: 0.991 and 0.931"
            },
            {
              "pts": 1,
              "item": "Assumptions: all errors detectable, retries independent"
            }
          ]
        }
      ],
      "takeaway": "Reliability compounds twice, over steps within a task and over repetitions of the task. Detectable errors with independent retries are cheap to fix; silent or repeated ones are not."
    },
    {
      "id": "agt-blocks-x7",
      "title": "Where the tokens go: tool definitions, turns and pass-through results",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Jones & Kelly (2025), Code execution with MCP: Building more efficient agents (Anthropic); CS329Z lecture 4 (function calling, MCP)",
        "url": "https://www.anthropic.com/engineering/code-execution-with-mcp",
        "relation": "motivated by"
      },
      "stem": "<p>An agent has a 1,500-token system prompt, 60 tool definitions of 250 tokens each, and a 500-token task. It makes 12 model calls. Each call emits 150 output tokens (a tool call, or the final answer on the last call), and each of the first 11 calls is followed by a 2,000-token tool result. The whole history is resent on every call. Assume hypothetical prices of USD 3 per million input tokens and USD 15 per million output tokens; with prompt caching, tokens read from the cache cost 10% of the input price and tokens written to it cost 125%.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the input size of the last call, the total input and output tokens over the run, and the cost without caching. Then compute the cost with caching, assuming each call reads the entire previous call's input from the cache and writes only what is new.",
          "hints": [
            "Input of call $t$ is $17{,}000+(t-1)\\cdot2{,}150$.",
            "With caching, call 1 writes 17,000 tokens; each later call reads the previous input and writes 2,150 new tokens."
          ],
          "solution": "<p>Fixed prefix: $1{,}500+60\\cdot250+500=17{,}000$ tokens. Each turn adds $150+2{,}000=2{,}150$. Input of call $t$: $17{,}000+2{,}150(t-1)$; the last is $17{,}000+11\\cdot2{,}150=40{,}650$. Total input: $12\\cdot17{,}000+2{,}150\\cdot(0+1+\\dots+11)=204{,}000+2{,}150\\cdot66=345{,}900$. Output: $12\\cdot150=1{,}800$.</p><p>Without caching: $345{,}900\\cdot3/10^6+1{,}800\\cdot15/10^6=1.038+0.027=$ USD $1.065$.</p><p>With caching: cache writes are $17{,}000+11\\cdot2{,}150=40{,}650$ tokens at $3.75$ per million, USD $0.152$. Cache reads are the inputs of calls 1 to 11, $345{,}900-40{,}650=305{,}250$ tokens at $0.30$ per million, USD $0.092$. Input cost USD $0.244$, total USD $0.271$, about a quarter of the uncached cost. Input cost grows quadratically in the number of turns without caching and close to linearly with it.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Last input 40,650 tokens"
            },
            {
              "pts": 1,
              "item": "Totals 345,900 input and 1,800 output"
            },
            {
              "pts": 1,
              "item": "Uncached cost USD 1.065"
            },
            {
              "pts": 1,
              "item": "Cached cost USD 0.271 with writes 40,650 and reads 305,250 tokens"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Instead of all 60 definitions, a tool retriever shows the model only 5. (i) Recompute the total input tokens and the saving. (ii) The task needs 3 specific tools and the retriever includes each needed tool among the 5 independently with probability 0.9. What is the probability that the task is still solvable, and what does that imply about how to evaluate the retriever?",
          "hints": [
            "The saving is the same on every call."
          ],
          "solution": "<p>(i) The prefix falls to $1{,}500+5\\cdot250+500=3{,}250$, a saving of $13{,}750$ tokens per call and $12\\cdot13{,}750=165{,}000$ over the run. Total input $180{,}900$, 52% of the original.</p><p>(ii) $0.9^3=0.729$. A 48% cut in input tokens is bought with a 27% chance that a required tool is missing, in which case the agent fails or, worse, improvises with a wrong tool. The retriever must be judged by the recall of the full set of required tools per task, not per-tool recall, and the comparison that matters is task success and cost per successful task with and without it.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Total input 180,900, saving 165,000 tokens"
            },
            {
              "pts": 1,
              "item": "Probability 0.729 that all three tools are available"
            },
            {
              "pts": 1,
              "item": "Evaluate set-level recall per task and cost per successful task"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Suppose the result of the third tool call carries, in addition to its 2,000 tokens, a 50,000-token document, and the model must pass that document verbatim as an argument in its fourth call. (i) How many extra input and output tokens does this cost over the run, what is the extra cost without caching, and how large is the final call's input? (ii) With code execution, the two tools are composed in a sandbox and only a 200-token summary returns to the model. How many extra input tokens does that cost? (iii) Name what the code-execution design requires that direct tool calls do not.",
          "hints": [
            "The document enters the context after call 3 and is in the input of calls 4 to 12. The copy the model writes in call 4 is in the input of calls 5 to 12."
          ],
          "solution": "<p>(i) The document is part of the input of calls 4 to 12, nine calls: $450{,}000$ tokens. The model re-emits it in call 4: $50{,}000$ output tokens. That copy is then part of the input of calls 5 to 12, eight calls: $400{,}000$ tokens. Extra input $850{,}000$, extra output $50{,}000$. Extra cost: $850{,}000\\cdot3/10^6+50{,}000\\cdot15/10^6=2.55+0.75=$ USD $3.30$, three times the cost of the whole original run. The final input is $40{,}650+100{,}000=140{,}650$ tokens, which may exceed the window or degrade the model's use of the rest of the context. Copying 50,000 tokens through the model also invites transcription errors.</p><p>(ii) The summary is in the input of calls 4 to 12: $9\\cdot200=1{,}800$ extra input tokens.</p><p>(iii) A secure execution environment for model-written code: sandboxing, resource limits and monitoring, with the operational and security work that implies. Tool-level confirmation also becomes harder to apply, since several tool invocations happen inside one piece of code.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Extra 850,000 input and 50,000 output tokens, USD 3.30, with the 9-call and 8-call accounting"
            },
            {
              "pts": 1,
              "item": "Final input 140,650 tokens; code-execution alternative costs 1,800 extra input tokens"
            },
            {
              "pts": 1,
              "item": "Requirement: sandboxed execution with limits and monitoring (and its effect on per-call oversight)"
            }
          ]
        }
      ],
      "takeaway": "In a tool loop the fixed prefix is paid on every call and every intermediate result is paid on every later call. Definitions on demand and data that bypasses the model attack the two largest terms."
    }
  ],
  "projects": [
    {
      "id": "agt-blocks-r1",
      "title": "A small zero-shot check of BEIR's claim: BM25 against a dense retriever and a reranker",
      "level": "replication",
      "hours": "10–16",
      "paper": {
        "label": "Thakur et al. (2021) — BEIR: A Heterogenous Benchmark for Zero-shot Evaluation of Information Retrieval Models",
        "url": "https://arxiv.org/abs/2104.08663"
      },
      "goal": "Test, on two or three small public retrieval datasets from the BEIR collection, the paper's qualitative findings: BM25 is a robust zero-shot baseline, a dense bi-encoder trained elsewhere often does not beat it, and reranking the BM25 list with a cross-encoder gives the best quality at the highest cost. This is a scaled-down check of the direction of the results, not a reproduction of the paper's tables.",
      "data": "Two or three of the smaller datasets distributed with the BEIR toolkit (choose ones whose corpus fits in memory on one machine, including a financial-domain one if available). Public bi-encoder and cross-encoder checkpoints that were not trained on those datasets.",
      "steps": [
        "Load the corpora, queries and relevance judgements with the BEIR toolkit and confirm the sizes against the paper's dataset table.",
        "Run BM25, a dense bi-encoder with exact search, and BM25 top-100 reranked by a cross-encoder. Record nDCG@10 and Recall@100, and wall-clock time per query.",
        "Add reciprocal rank fusion of BM25 and the dense list as a fourth system.",
        "Compute paired bootstrap intervals over queries for each pairwise difference in nDCG@10.",
        "Split queries by whether they contain a rare token (document frequency below a threshold) and repeat the comparison."
      ],
      "deliverables": [
        "A table of nDCG@10, Recall@100 and time per query for the four systems on each dataset.",
        "A paragraph per finding of the paper: confirmed, not confirmed, or not testable at this scale, with the interval that supports the verdict."
      ],
      "acceptance": [
        "Your BM25 nDCG@10 on each dataset is within 0.03 of the value the paper reports for it, or the difference is explained (tokeniser, parameters, corpus version).",
        "Every claim about one system beating another is backed by a paired interval that excludes zero, or is stated as inconclusive.",
        "The cost column makes the quality-versus-cost trade-off of the reranker explicit."
      ],
      "extensions": [
        "Add a late-interaction checkpoint.",
        "Repeat on your own labelled filings questions from the first module project and compare the ordering of systems."
      ]
    }
  ]
}
);
