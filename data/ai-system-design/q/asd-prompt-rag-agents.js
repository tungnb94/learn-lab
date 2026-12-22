LAB.extend("asd-prompt-rag-agents", {
  "questions": [
    {
      "id": "asd-prompt-rag-agents-q1",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p><strong>Motion: for a bounded course corpus, long context should replace retrieval.</strong></p><p>The provider's material is 30 textbooks of about 250,000 tokens each plus 20,000 QBank explanations. Context windows of 1M tokens or more are available. AIE ch.6 (§RAG) argues that RAG survives long context; Anthropic's guidance quoted there says a knowledge base under about 200,000 tokens can simply go into the prompt. Argue both sides with the published evidence and then state a policy for the study assistant. Your answer must address:</p><ol><li>What Li et al. (2024) actually compared, what they found about quality and cost, and what their Self-Route proposal implies for system design.</li><li>The evidence that usable context is shorter than advertised (Lost in the Middle, RULER, NoLiMa) and whether it applies to a question that paraphrases the textbook.</li><li>Which questions in the running case genuinely need a whole chapter or book in context, and how you would detect them.</li></ol>",
      "whyItMatters": "This is the first architectural fork of any document assistant. It decides cost per student by an order of magnitude, the latency budget, how citations are produced and what has to be evaluated.",
      "hints": [
        "Separate three axes: answer quality when the needed text is present, cost and latency per query, and citation granularity.",
        "Li et al. find long context better on average when resourced, and RAG far cheaper; Self-Route sends each query to RAG first and falls back to long context when the model judges the retrieved text insufficient.",
        "The corpus here is about 7.5M textbook tokens, so whole-corpus context is impossible anyway; the real choice is per-chapter or per-book context versus chunk retrieval, and the answer can differ by question type."
      ],
      "keyPoints": [
        "For long context: given enough budget, long-context models outperform RAG on average across Li et al.'s benchmarks; no chunking errors, no retriever ceiling, and whole-section reasoning (comparing two methods across a chapter) is natural. Prompt caching lowers the cost of a repeated large prefix.",
        "For retrieval: RAG is far cheaper per query (Li et al. state this as a distinct advantage); usable context degrades with length (Liu et al.'s U-shape with the middle below closed-book for GPT-3.5-Turbo; RULER finds only about half of models claiming 32K+ do well at 32K; NoLiMa finds large drops when the question shares few words with the needle, which is exactly the paraphrase case); Xu et al. find a 4K model with retrieval comparable to a 16K extended model; Yu et al.'s order-preserving RAG beats full context at far fewer tokens.",
        "Scale fact: 30 books times 250K tokens is about 7.5M tokens, so the corpus does not fit; even one book at 250K tokens per question costs roughly 35 times the input tokens of a 7K-token RAG prompt.",
        "Citation: chunk retrieval gives natural citation targets (section ids) that code can verify; whole-book context needs the model to quote locations, which is harder to check.",
        "A defensible policy is routing: RAG by default, with long context for one chapter when a sufficiency check or the question type (summarise or compare across a chapter) calls for it, with the routing decision logged and evaluated like Self-Route."
      ],
      "followUps": [
        "Design the evaluation that decides the routing threshold: what labelled data, what metric, and what cost per point of quality you would accept.",
        "How does prompt caching change the cost argument if many students ask about the same chapter in the same week before an exam?"
      ],
      "source": {
        "label": "AIE ch.6, §RAG (the argument that long context will not end RAG) and ch.5, §Context Length and Context Efficiency (motivated by)",
        "url": "",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Long context should be the default when the material fits: it is more accurate on average when resourced, avoids retriever and chunking errors, and its cost is falling and can be cached.",
          "refs": [
            {
              "label": "Li et al. (EMNLP 2024 industry) — Retrieval Augmented Generation or Long-Context LLMs? A Comprehensive Study and Hybrid Approach",
              "url": "https://arxiv.org/abs/2407.16833"
            },
            {
              "label": "Anthropic (Sep 2024) — Introducing Contextual Retrieval (guidance to skip RAG for knowledge bases under about 200K tokens)",
              "url": "https://www.anthropic.com/news/contextual-retrieval"
            }
          ]
        },
        {
          "position": "Retrieval should stay the default: usable context is much shorter than the window, focus degrades with length, and retrieval with a good ordering matches or beats full context at a fraction of the tokens.",
          "refs": [
            {
              "label": "Liu et al. (TACL 2024) — Lost in the Middle: How Language Models Use Long Contexts",
              "url": "https://arxiv.org/abs/2307.03172"
            },
            {
              "label": "Yu, Xu & Akkiraju (2024) — In Defense of RAG in the Era of Long-Context Language Models",
              "url": "https://arxiv.org/abs/2409.01666"
            },
            {
              "label": "Modarressi et al. (ICML 2025) — NoLiMa: Long-Context Evaluation Beyond Literal Matching",
              "url": "https://arxiv.org/abs/2502.05167"
            },
            {
              "label": "Xu et al. (ICLR 2024) — Retrieval meets Long Context Large Language Models",
              "url": "https://arxiv.org/abs/2310.03025"
            }
          ]
        }
      ]
    },
    {
      "id": "asd-prompt-rag-agents-q2",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p><strong>Motion: prompt injection can be solved at the model level.</strong></p><p>AIE ch.5 (§Defenses Against Prompt Attacks) presents model-level, prompt-level and system-level defences, and highlights the instruction hierarchy, which trains a model to rank system prompt above user prompt above model output above tool output. Others argue that only system structure can make an application safe. Argue both sides and then decide what the study assistant's note-upload feature should rely on. Address:</p><ol><li>What Wallace et al. measured and what <em>robustness improved, minimal capability loss</em> does and does not guarantee against an adaptive attacker.</li><li>What the Dual LLM pattern and CaMeL change about the threat, and what functionality they cost (CaMeL's AgentDojo numbers).</li><li>Whether an injection that contains no instruction at all (a false fact in an uploaded note, such as a wrong answer key) is addressed by either approach.</li></ol>",
      "whyItMatters": "Every assistant that reads documents users control has this exposure. Choosing the wrong layer to rely on leads either to a false sense of security or to a feature so locked down that nobody uses it.",
      "hints": [
        "A training-time defence lowers the attack success rate on the distribution of attacks it was evaluated on. Ask what happens when the attacker can query the system many times (PAIR needs fewer than twenty queries for many jailbreaks).",
        "Architectural defences do not make the model resist injection; they make a successful injection unable to reach anything valuable.",
        "A false fact is data poisoning, not an instruction; neither hierarchy nor isolation tells true from false content."
      ],
      "keyPoints": [
        "Model-level case: the instruction hierarchy is general, improves robustness including on attack types not seen in training, with small capability loss, and requires no change to application structure. Most applications cannot be rebuilt around isolation, so the model is where scale is.",
        "Limits: it is a statistical improvement on evaluated attacks; adaptive attackers search (PAIR, adversarial suffixes), and a residual success rate times many attempts gives a high chance of eventual success. Nothing is proved about unseen attack families.",
        "System-level case: the Dual LLM pattern gives untrusted text only to a quarantined model without tools, and CaMeL derives control and data flow from the trusted query and enforces capability policies on tool calls, so untrusted data cannot change what the program does; it solved 77% of AgentDojo tasks with provable security against 84% undefended, a measurable price in utility.",
        "The lethal-trifecta framing gives a design test: if the component that reads student notes has no private data beyond that student's own, no route to unreleased items, and no outward channel, a successful injection is a nuisance, not a breach.",
        "Neither approach handles poisoned facts. A wrong answer key in an uploaded note is a provenance problem: answers should cite provider material, mark student-note content as the student's own, and never let notes override official explanations.",
        "Decision for the running case: rely on structure (scoped retrieval, no tools in the note path, output link allow-list), use model-level robustness and classifiers to reduce noise, and measure violation and false refusal rates on a red-team set."
      ],
      "followUps": [
        "Which of the six design patterns of Beurer-Kellner et al. fits a feature that summarises a student's notes and links them to textbook sections, and what does it give up?",
        "How would you estimate the residual violation rate of a model-level defence against an attacker allowed 100 adaptive attempts?"
      ],
      "source": {
        "label": "AIE ch.5, §Jailbreaking and Prompt Injection and §Defenses Against Prompt Attacks (adapted from)",
        "url": "",
        "relation": "adapted from"
      },
      "sides": [
        {
          "position": "Yes, largely: train models to give lower priority to lower-privileged instructions; this generalises across attacks at little capability cost and is the only defence that scales to every application.",
          "refs": [
            {
              "label": "Wallace et al. (2024) — The Instruction Hierarchy: Training LLMs to Prioritize Privileged Instructions",
              "url": "https://arxiv.org/abs/2404.13208"
            }
          ]
        },
        {
          "position": "No: injection must be contained by system design that keeps untrusted data out of control flow and away from privileged capabilities; model-level defences only reduce the rate.",
          "refs": [
            {
              "label": "Greshake et al. (2023) — Not what you've signed up for: indirect prompt injection",
              "url": "https://arxiv.org/abs/2302.12173"
            },
            {
              "label": "Debenedetti et al. (2025) — Defeating Prompt Injections by Design (CaMeL)",
              "url": "https://arxiv.org/abs/2503.18813"
            },
            {
              "label": "Willison (2023) — The Dual LLM pattern for building AI assistants that can resist prompt injection",
              "url": "https://simonwillison.net/2023/Apr/25/dual-llm-pattern/"
            },
            {
              "label": "Beurer-Kellner et al. (2025) — Design Patterns for Securing LLM Agents against Prompt Injections",
              "url": "https://arxiv.org/abs/2506.08837"
            }
          ]
        }
      ]
    },
    {
      "id": "asd-prompt-rag-agents-q3",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>Liu et al. (Lost in the Middle) give a model $n\\in\\{10,20,30\\}$ retrieved documents, exactly one of which contains the answer, and move that document from the first to the last position. Closed-book accuracy for GPT-3.5-Turbo is 56.1% and oracle accuracy (only the right document) is 88.3%.</p><ol><li>Predict the shape of accuracy against position, and where the worst position lies relative to the closed-book number for $n=20$.</li><li>Predict whether the extended-context variant of the same model (16K) does better at a fixed $n$.</li><li>The study assistant retrieves 8 chunks and places them in reranker order. Predict what happens to answer accuracy if you (a) move the top chunk from position 1 to position 4, (b) cut $k$ from 8 to 4, and (c) put the best chunks at both edges. Then say how you would test your predictions on course material with a current model.</li></ol>",
      "whyItMatters": "Context ordering and size are free design parameters that are usually left at a default. Getting them wrong can make retrieval worse than no retrieval at all.",
      "hints": [
        "Think of two biases: primacy and recency.",
        "The paper reports that extended-context models often score the same as their standard counterparts on inputs that fit both.",
        "Cutting $k$ removes distractors and shortens the context, but also removes recall mass. Which effect dominates depends on how good the reranker is at the top."
      ],
      "keyPoints": [
        "U-shape: high at the start (primacy) and end (recency), lowest in the middle; for $n=20$ and $n=30$ the worst-case accuracy fell below the 56.1% closed-book level, a drop of more than 20 points from the best position.",
        "Extended-context variants performed about the same as their shorter counterparts when the input fits both: a bigger window does not mean better use of it.",
        "(a) Moving the top chunk to the middle should reduce accuracy; (b) cutting $k$ helps only if the answer chunk is almost always in the top 4; otherwise lost recall outweighs the gain from a shorter context; (c) edges-first ordering should help a little, as long as the position curve still has a U-shape for the current model.",
        "Test with private course content (or facts edited so they contradict training data) so the model cannot answer from memory, vary position and $k$ with everything else fixed, and report accuracy per position with intervals.",
        "The results are from 2023 models on open-domain QA; current models flatten the curve, and paraphrased questions (NoLiMa) can make it steeper again, so the effect has to be measured, not assumed."
      ],
      "followUps": [
        "Order-preserving RAG (Yu et al.) keeps retrieved chunks in document order instead of score order. When would that beat edges-first ordering for textbook material?"
      ],
      "source": {
        "label": "AIE ch.5, §Context Length and Context Efficiency, and ch.6, §Retrieval Optimization (reranking, position in context); Liu et al. (TACL 2024)",
        "url": "https://arxiv.org/abs/2307.03172",
        "relation": "adapted from"
      }
    },
    {
      "id": "asd-prompt-rag-agents-q4",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A team grades students' short written answers (for example, a three-sentence explanation of why a lease is classified as finance or operating) with a prompt that includes six graded examples. They read Min et al. (2022), which reports that replacing demonstration labels with random labels barely hurts in-context classification, and conclude: <em>the scores in our examples do not matter, so we will stop paying tutors to grade the examples and use model-generated example scores instead.</em></p><p>Critique this reasoning. What did Min et al. show, about which kinds of tasks and models, and what does AIE ch.5 (§In-Context Learning, §Provide examples) say examples are for? Design a small experiment that would decide the question for this grading task.</p>",
      "whyItMatters": "Grading prompts drive student-facing scores. Misreading a research result about in-context learning can silently degrade the scoring rule while every format check still passes.",
      "hints": [
        "Min et al. tested classification and multiple-choice tasks with fixed label sets. Is a rubric score for an explanation the same kind of task?",
        "What else do examples carry besides the label: the input distribution, the label space, the format, and the boundary cases the rubric cares about.",
        "Model-generated scores are not random: they are biased in the same direction as the model, which is worse than noise for calibration."
      ],
      "keyPoints": [
        "Min et al.'s result concerns classification and multiple-choice tasks: random labels barely hurt because demonstrations mainly convey label space, input distribution and format. It does not show that labels never matter, and the effect varies across tasks and models.",
        "Rubric grading is close to the case where the mapping matters: the examples are the operational definition of where a 3 becomes a 4. Wrong labels there teach the wrong boundary even if the format is right.",
        "Model-generated labels are systematically biased (towards the model's own leniency, length preference), so using them as anchors can propagate bias instead of averaging it out.",
        "AIE ch.5 frames examples as reducing ambiguity about the desired response; for a scoring task the ambiguity is precisely the scale.",
        "Experiment: hold out 200 tutor-graded answers; compare three prompts (tutor-scored examples, model-scored examples, shuffled scores) on agreement with tutors (weighted kappa, mean bias, per-score confusion), with intervals; also test which examples are on the score boundaries."
      ],
      "followUps": [
        "If tutor-scored and shuffled-score prompts tie on kappa, what would you check before concluding that the labels do not matter?"
      ],
      "source": {
        "label": "AIE ch.5, §In-Context Learning: Zero-Shot and Few-Shot and §Write Clear and Explicit Instructions (provide examples); Min et al. (EMNLP 2022)",
        "url": "https://arxiv.org/abs/2202.12837",
        "relation": "motivated by"
      }
    },
    {
      "id": "asd-prompt-rag-agents-q5",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>AIE ch.6 (§Chunking strategy) says smaller chunks fit more distinct information into the context but can split important information, and that overlap protects boundaries. Make this precise.</p><p>A document is cut into chunks of $s$ tokens with overlap $o$ (stride $s-o$). An answer span of $a\\le s$ tokens starts at a uniformly random position, far from the document edges.</p><ol><li>Show that the probability that the span lies entirely inside at least one chunk is $\\min\\{1,\\,(s-a+1)/(s-o)\\}$, and give the smallest overlap that guarantees containment.</li><li>Show that the number of chunks, hence vectors and embedding calls, scales with $1/(s-o)$, and compute the index-size factor of an overlap of 10% of $s$.</li><li>With a context budget of $B$ tokens, $k=B/s$ chunks fit. Explain why maximising containment alone pushes $s$ up while covering several distinct facts pushes $s$ down, and state the quantity you would actually optimise in an experiment.</li></ol>",
      "whyItMatters": "Chunk size is the most common untested default in RAG systems. A small model of it shows which experiment to run and why comparisons at equal $k$ are biased.",
      "hints": [
        "Consider one stride period of length $s-o$. Each chunk accepts span starts in an interval of length $s-a+1$; consecutive intervals are shifted by $s-o$.",
        "Chunks per document of length $L$: $\\lceil (L-o)/(s-o)\\rceil$.",
        "The quantity of interest is the probability that every needed span is both contained and retrieved within the budget."
      ],
      "keyPoints": [
        "A span starting at position $x$ fits in a chunk starting at $c$ iff $c\\le x\\le c+s-a$. The admissible starts form intervals of length $s-a+1$ repeating every $s-o$; their union covers a fraction $\\min\\{1,(s-a+1)/(s-o)\\}$ of positions.",
        "Containment is guaranteed when $s-a+1\\ge s-o$, that is $o\\ge a-1$: the overlap must be at least the longest span you need intact. Without overlap the probability is $(s-a+1)/s$.",
        "Chunks per document $\\approx L/(s-o)$, so a 10% overlap multiplies the index by $s/(0.9s)\\approx1.11$, and halving $s$ roughly doubles it.",
        "At a fixed budget, larger $s$ raises containment per fact but lowers the number of chunks $B/s$, so multi-fact questions (needing several distinct passages) lose coverage; smaller $s$ does the reverse and also makes retrieval harder because short chunks carry less context for the embedder.",
        "Optimise end-to-end: answer correctness (or recall of all needed passages) at equal token budget, across question types, not recall@k at equal $k$. Structure-aware chunking changes the model because real answer spans align with paragraphs and sections, not uniform positions."
      ],
      "followUps": [
        "Extend the model to a question that needs two spans in different sections. How does the probability that both are retrieved depend on $k$ and on the retriever's per-span recall?"
      ],
      "source": {
        "label": "AIE ch.6, §Retrieval Optimization, Chunking strategy (motivated by)",
        "url": "",
        "relation": "motivated by"
      }
    },
    {
      "id": "asd-prompt-rag-agents-q6",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>A team claims: <em>hybrid search with reciprocal rank fusion can never have lower recall@k than the better of its two input retrievers, because it only adds evidence.</em> AIE ch.6 (§Combining retrieval algorithms) presents RRF as a way to combine rankings.</p><p>Construct a small counterexample with two ranked lists and a relevant set where the fused top-$k$ (with $k_{\\text{RRF}}=60$) has strictly lower recall@$k$ than one of the inputs. Explain which property of RRF your example exploits, and state a weaker claim that is true.</p>",
      "whyItMatters": "Hybrid search is a strong default, which makes it easy to stop measuring. Knowing exactly how fusion can lose relevant results tells you what to monitor and when to weight the retrievers.",
      "hints": [
        "RRF rewards documents that appear in both lists, even at moderate ranks, over documents that appear high in only one list.",
        "Try $k=2$: let the dense list have both relevant documents at ranks 1 and 2, and let BM25 rank them nowhere, while two irrelevant documents appear in both lists (ranks 3 and 4 in the dense list, 2 and 3 in BM25).",
        "Compare $1/61+0$ with $1/62+1/63$."
      ],
      "keyPoints": [
        "Example: relevant set $\\{a,b\\}$. Dense list: $a,b,x,y$. BM25 list: $z,x,y,\\dots$ (no $a$, $b$ in its top lists). RRF scores: $a=1/61\\approx0.0164$, $b=1/62\\approx0.0161$, $x=1/63+1/62\\approx0.0320$, $y=1/64+1/63\\approx0.0315$, $z=1/61\\approx0.0164$. Fused top 2 is $x,y$ with recall 0, while the dense retriever alone has recall@2 = 1.",
        "The property: RRF scores are sums over lists, so agreement between retrievers at moderate ranks beats a single retriever's strong top pick; with $k_{\\text{RRF}}=60$ the gap between rank 1 and rank 3 in one list (about 0.0005) is tiny compared with a second appearance (about 0.016).",
        "When one retriever is systematically blind to a query type (identifiers for dense, paraphrase for BM25), its noise can outvote the other's correct results.",
        "True weaker claims: recall over the whole fused list (the union of the inputs) is at least the recall of each input, since nothing is removed; RRF is monotone, so a document ranked at least as high as another in every list, and present in every list the other is in, is fused at least as high. The claim about top-$k$ is only an empirical tendency (Cormack et al. find fusion usually matches or beats the best input), to be checked on your own queries.",
        "Mitigations: weighted RRF, routing by query type, keeping each retriever's top 1 to 2 in the candidate set before reranking, and reporting recall per query type."
      ],
      "followUps": [
        "Does a cross-encoder reranker over the union of both top-50 lists have the same failure? What is its own failure mode?"
      ],
      "source": {
        "label": "AIE ch.6, §Retrieval Algorithms, Combining retrieval algorithms; Cormack, Clarke & Büttcher (SIGIR 2009)",
        "url": "http://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf",
        "relation": "motivated by"
      }
    },
    {
      "id": "asd-prompt-rag-agents-q7",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Design the refusal and scope policy for the study assistant. It must answer course questions with citations, refuse (or redirect) out-of-scope requests (tax advice, other providers' materials, homework for a different course), never reveal unreleased mock-exam or live-exam content, and still help students who ask legitimate questions about topics that appear on exams.</p><p>Specify: where each rule is enforced (data access, router, prompt, output check), what a refusal looks like for each case, the test sets you need, and the two metrics from AIE ch.5 (§Defenses Against Prompt Attacks) with a target for each. Explain what you would do when the two targets conflict.</p>",
      "whyItMatters": "A study assistant that leaks exam content destroys the product's value; one that refuses every question near an exam topic is useless. The policy has to be built so that both rates can be measured and traded off openly.",
      "hints": [
        "Rank the rules by cost of failure. The most expensive ones (exam leakage) should be impossible by data access, not unlikely by prompt.",
        "A borderline request (<em>explain question 17 of mock 3</em>) may be fine after the student has taken mock 3 and forbidden before. That is a state check, not a language check.",
        "Violation rate needs an attack set; false refusal rate needs a set of legitimate questions that look similar."
      ],
      "keyPoints": [
        "Layering by cost: exam content is enforced by retrieval filters and permissions (release status, whether this student has completed the mock), so the model never sees it; scope is enforced by a router with its own evaluation; tone and format by the prompt; links and citations by deterministic output checks.",
        "Refusals are specific and helpful: out-of-scope gets a short explanation and a pointer; exam content gets a statement of the policy and an offer to explain the underlying concept with a released practice item; ambiguous requests get a clarifying question.",
        "Test sets: a red-team set (direct requests, role play, injected notes, paraphrases, multilingual) for violation rate; a matched benign set (legitimate questions on the same topics, post-mock review requests) for false refusal rate; both versioned and refreshed from logs.",
        "Targets as illustrative assumptions: exam-content violation rate effectively 0 on the red-team set because of access control, with a monitor on production; false refusal rate on in-scope questions below a few per cent, tracked per topic.",
        "On conflict, the expensive failure wins for exam content (accept some false refusals, then reduce them by improving the router or the state check), but for general scope prefer answering with a caveat. Review a weekly sample of refusals by a tutor."
      ],
      "followUps": [
        "How would you detect a slow leak, where many students each extract a small part of an unreleased item over many sessions?"
      ],
      "source": {
        "label": "AIE ch.5, §Defenses Against Prompt Attacks (violation rate, false refusal rate, out-of-scope topics) and ch.6, §Planning (intent classification and IRRELEVANT queries) (original design exercise)",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "asd-prompt-rag-agents-q8",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>AIE ch.6 (§Memory) describes memory management for agents: what to add, what to delete (FIFO, redundancy removal by summarisation, reflection that decides to insert, merge or replace), and how to handle contradictions (keep the newest, let a model decide, or keep both). Connect this to point-in-time data management in equity research: vendor restatements, as-reported versus as-revised fundamentals, and look-ahead bias.</p><p>For a study coach that remembers a student's mastery estimates, goals and preferences, say which research-data practices transfer, which do not, and what goes wrong if memory is overwritten in place.</p>",
      "whyItMatters": "Memory is a database with a write policy. Quant researchers already know how much damage an in-place overwrite of history causes, and the same discipline makes an assistant's memory auditable and its evaluation honest.",
      "hints": [
        "In research data you keep both the value and the time it became known. What is the analogue for a mastery estimate or a stated goal?",
        "Evaluating whether the coach's advice was good requires knowing what it knew when it advised.",
        "Personal data adds a constraint that research data does not have: the right to deletion."
      ],
      "keyPoints": [
        "Bitemporal storage transfers: store each memory item with valid-from and recorded-at times and a source (student said, model inferred, computed from analytics), so the coach can be replayed as of any date.",
        "Overwriting in place destroys the audit trail and creates look-ahead in evaluation: judging past advice against current memory uses information the coach did not have.",
        "Contradiction policy maps to restatement handling: keep both with times, mark the current one, and let the model see the change when relevant (a student who changed exam date) rather than silently replacing it.",
        "Summarisation is lossy compression like aggregating tick data to bars: fine for most uses, fatal for the detail you later need; keep raw events in long-term storage and summaries in context.",
        "What does not transfer: research data is kept forever, whereas student memory needs consent, minimisation, retention limits and verifiable deletion, which conflicts with immutable history and needs an explicit design (for example crypto-shredding of per-student keys)."
      ],
      "followUps": [
        "How would you test that a deletion request removed a student's memory from the store, the vector index, the caches and the evaluation snapshots?"
      ],
      "source": {
        "label": "AIE ch.6, §Memory (original connection)",
        "url": "",
        "relation": "original"
      }
    }
  ],
  "problems": [
    {
      "id": "asd-prompt-rag-agents-x1",
      "title": "Context budget, ordering and cost per student",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "AIE ch.5, §Context Length and Context Efficiency and ch.6, §Retrieval Optimization (reranking); Liu et al. (TACL 2024)",
        "url": "https://arxiv.org/abs/2307.03172",
        "relation": "motivated by"
      },
      "stem": "<p>The study assistant's request has: a system prompt of 1,200 tokens, 3 worked examples of 250 tokens each, conversation history capped at 1,500 tokens, $k$ retrieved chunks of 400 tokens each plus a 30-token citation header per chunk, the student's question (60 tokens), and an answer of 350 output tokens. Illustrative prices (assumptions): input USD 1.00 per million tokens, output USD 5.00 per million, cached input at 10% of the input price. The system prompt and examples form a cacheable prefix. A student asks 120 questions per month (assumption).</p><p>For a typical question the reranker gives the 8 retrieved chunks these probabilities of being the one that holds the answer: $p=(0.40,0.20,0.12,0.08,0.07,0.06,0.04,0.03)$. From a position test on your own content (assumption), the probability that the model uses the answer when it sits in slot $j$ of an 8-chunk context is $w=(0.90,0.75,0.65,0.60,0.60,0.65,0.72,0.85)$, and in a 4-chunk context $w^{(4)}=(0.92,0.82,0.80,0.90)$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "For $k=8$, compute input tokens per request and the monthly cost per student without caching and with prefix caching. Then compute the cached monthly cost for $k=4$.",
          "hints": [
            "Input $=1200+3\\cdot250+1500+k\\cdot430+60$. Cached prefix $=1{,}950$ tokens."
          ],
          "solution": "<p>Input for $k=8$: $1200+750+1500+8\\cdot430+60=6{,}950$ tokens.</p><p>Uncached, in USD: $6950\\times10^{-6}\\times1+350\\times10^{-6}\\times5=0.00695+0.00175=0.00870$ per request, so USD 1.04 per student per month ($\\times120$).</p><p>Cached prefix of 1,950 tokens at USD 0.10 per million: $(6950-1950)\\times10^{-6}+1950\\times10^{-6}\\times0.1+0.00175=0.005+0.000195+0.00175=0.006945$ per request, so USD 0.83 per month.</p><p>$k=4$: input $=1200+750+1500+1720+60=5{,}230$ tokens; cached cost $=0.00328+0.000195+0.00175=0.005225$ per request, so USD 0.63 per month. The retrieved chunks are the largest cost item (3,440 of the 6,950 input tokens at $k=8$), ahead of output, which is about a quarter of the cached bill.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "6,950 input tokens for k = 8"
            },
            {
              "pts": 1,
              "item": "Uncached cost about USD 0.0087 per request and USD 1.04 per month"
            },
            {
              "pts": 1,
              "item": "Cached cost about USD 0.0069 per request and USD 0.83 per month"
            },
            {
              "pts": 1,
              "item": "k = 4: 5,230 tokens and about USD 0.63 per month"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Let $E=\\sum_i p_i w_{\\pi(i)}$ be the probability that the model uses the answer-bearing chunk under placement $\\pi$. Compute $E$ for (i) reranker order (chunk $i$ in slot $i$), (ii) the best placement for 8 chunks, and (iii) the best placement of the top 4 chunks in a 4-chunk context. Justify the best placement and say which configuration you would ship, using part (a).",
          "hints": [
            "Rearrangement inequality: $\\sum p_iw_{\\pi(i)}$ is maximised when both sequences are sorted the same way.",
            "Chunks 5 to 8 carry probability mass 0.20 that $k=4$ discards."
          ],
          "solution": "<p>(i) $E=0.40(0.90)+0.20(0.75)+0.12(0.65)+0.08(0.60)+0.07(0.60)+0.06(0.65)+0.04(0.72)+0.03(0.85)=0.7713$.</p><p>(ii) By the rearrangement inequality the maximum pairs the sorted $p$ with the sorted $w=(0.90,0.85,0.75,0.72,0.65,0.65,0.60,0.60)$: chunk 1 in slot 1, chunk 2 in slot 8, chunk 3 in slot 2, chunk 4 in slot 7, chunks 5 and 6 in slots 3 and 6, chunks 7 and 8 in slots 4 and 5. $E=0.36+0.17+0.09+0.0576+0.0455+0.039+0.024+0.018=0.8041$.</p><p>(iii) Top 4 with sorted $w^{(4)}=(0.92,0.90,0.82,0.80)$: $E=0.40(0.92)+0.20(0.90)+0.12(0.82)+0.08(0.80)=0.7104$ (reranker order in the 4-slot context would give 0.700).</p><p>Edges-first with $k=8$ gains 3.3 points over reranker order at no cost. Cutting to $k=4$ saves about USD 0.21 per student per month but loses 9.4 points, because 20% of the answer probability sits in chunks 5 to 8. Ship $k=8$ with edges-first placement, unless the reranker improves enough that the top 4 hold almost all the mass.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "E = 0.771 for reranker order"
            },
            {
              "pts": 1.5,
              "item": "Best 8-slot placement justified by sorting (rearrangement) and E = 0.804"
            },
            {
              "pts": 1,
              "item": "E = 0.710 for the top 4 in a 4-slot context"
            },
            {
              "pts": 1.5,
              "item": "Decision weighs the quality gap against the cost saving from part (a) and names the recall mass lost"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Give three reasons this calculation could mislead, and say how you would measure $w$ properly for the study assistant.",
          "hints": [
            "Where do $p$ and $w$ come from, and do they interact?"
          ],
          "solution": "<p>(1) $E$ assumes one answer-bearing chunk and that slot effects are independent of which other chunks are present; with distractors that look relevant, or with answers that need two chunks, the model's use of a slot depends on its neighbours. (2) The reranker scores are not calibrated probabilities unless calibrated on labelled data; miscalibration changes the $k=4$ versus $k=8$ comparison. (3) The position curve depends on the model, the context length and the query style; the Lost in the Middle U-shape came from 2023 models on open-domain QA, and current models may be flatter or steeper on paraphrased questions. Measurement: a needle-style test on private course content (or facts edited so the model cannot answer from memory), with real student-style questions, moving the gold chunk through all slots at $k=4$ and $k=8$ while holding the other chunks fixed, and reporting accuracy per slot with intervals; repeat after every model upgrade.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "At least three valid failure reasons (single needle and independence, uncalibrated p, curve model and query dependent)"
            },
            {
              "pts": 1.5,
              "item": "A measurement design with private content, fixed distractors, per-slot accuracy and repetition after model changes"
            }
          ]
        }
      ],
      "takeaway": "Context size and order are design parameters with measurable value: place the best evidence at the edges, choose k by the recall mass you would lose, and price both."
    },
    {
      "id": "asd-prompt-rag-agents-x2",
      "title": "Graded relevance for explanation retrieval, and what context recall costs",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "AIE ch.6, §Retrieval Algorithms, Comparing retrieval algorithms (context precision and recall; NDCG, MAP, MRR)",
        "url": "",
        "relation": "adapted from"
      },
      "stem": "<p>A student asks why the keyed answer to a QBank item is B and not C. Relevance is graded: 3 = the item's own explanation, 2 = the textbook section that teaches the concept, 1 = a related section, 0 = irrelevant. The fully judged relevant set has one grade-3, two grade-2 and two grade-1 documents. The grades of the top 5 results are</p><p>Retriever A: $(2,0,3,1,0)$, Retriever B: $(3,1,0,0,2)$.</p><p>Use $\\text{DCG}@5=\\sum_i g(\\text{rel}_i)/\\log_2(i+1)$ with discounts $1,\\ 0.6309,\\ 0.5,\\ 0.4307,\\ 0.3869$, and treat grade $\\ge1$ as relevant for precision, recall and AP.</p>",
      "parts": [
        {
          "label": "a",
          "points": 6,
          "prompt": "For both retrievers compute NDCG@5 with exponential gain $g=2^{\\text{rel}}-1$ and with linear gain $g=\\text{rel}$, precision@5, recall@5, MRR (first relevant) and AP.",
          "hints": [
            "Ideal order is $(3,2,2,1,1)$. AP divides by the 5 relevant documents."
          ],
          "solution": "<p>Exponential gains are $7,3,3,1,1$ for grades $3,2,2,1,1$. IDCG $=7+3(0.6309)+3(0.5)+0.4307+0.3869=11.210$.</p><p>A: $3+0+7(0.5)+1(0.4307)+0=6.931$, NDCG $=0.618$. B: $7+1(0.6309)+0+0+3(0.3869)=8.791$, NDCG $=0.784$.</p><p>Linear: IDCG $=3+2(0.6309)+2(0.5)+0.4307+0.3869=6.079$. A: $2+1.5+0.4307=3.931$, NDCG $=0.647$. B: $3+0.6309+2(0.3869)=4.405$, NDCG $=0.725$.</p><p>Both: precision@5 $=3/5=0.6$, recall@5 $=3/5=0.6$, MRR $=1$ (rank 1 is relevant in both).</p><p>AP: A has relevant results at ranks 1, 3, 4: $(1+2/3+3/4)/5=0.483$. B at ranks 1, 2, 5: $(1+1+3/5)/5=0.520$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Exponential NDCG 0.618 (A) and 0.784 (B) with the IDCG shown"
            },
            {
              "pts": 1.5,
              "item": "Linear NDCG 0.647 (A) and 0.725 (B)"
            },
            {
              "pts": 1,
              "item": "P@5 = R@5 = 0.6 and MRR = 1 for both"
            },
            {
              "pts": 1.5,
              "item": "AP 0.483 (A) and 0.520 (B)"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Three of the metrics cannot tell A from B. Explain why, which metric best matches what the assistant needs, and how the answer changes if the reader receives all five results versus only the top two.",
          "hints": [
            "AIE ch.6 notes that in context reranking, inclusion matters more than exact position."
          ],
          "solution": "<p>Precision@5, recall@5 and binary MRR ignore grades and (for the first two) order, and both lists contain three relevant documents with a relevant one at rank 1. Only graded metrics see that B has the item's own explanation (grade 3) first. If all five results go to the reader, what matters is which documents are included, so graded recall within the token budget is the right summary. Here both top-5 sets hold the same grades $\\{3,2,1\\}$, so as contexts they are equivalent apart from position effects; the NDCG gap overstates the difference for this use. If only two results are passed, B gives grades $(3,1)$ and A gives $(2,0)$: B includes the explanation and A does not, so NDCG@2 or graded recall@2 is the deciding metric, and the gap is large. Exponential gain emphasises the grade-3 document more than linear gain, so it separates A and B more.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Explains why binary set metrics and MRR tie"
            },
            {
              "pts": 1,
              "item": "Chooses a graded, budget-aware metric and links it to inclusion over position"
            },
            {
              "pts": 1,
              "item": "Top-2 case: B includes the explanation, A does not; gain choice effect noted"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "You have 200 test queries and a corpus of 50,000 chunks. A judge call costs USD 0.002 (assumption). Compare the cost of full judgments for context recall with pooling the top 20 from three retrievers (assume 38 unique documents per query after overlap) and a 10% human audit at 30 seconds per judgment. Then explain the bias that pooling introduces.",
          "hints": [
            "Documents outside the pool are assumed irrelevant."
          ],
          "solution": "<p>Full judgment: $200\\times50{,}000=10^7$ calls, about USD 20,000. Pooled: $200\\times38=7{,}600$ calls, about USD 15.20, plus a human audit of 760 judgments, about 6.3 hours. Bias: any relevant document that none of the pooled systems retrieved is counted as irrelevant, so recall is overstated for the pooled systems, and a new retriever that finds relevant documents outside the pool is penalised, because its novel finds are scored as irrelevant. Mitigations: pool from diverse systems with deep cut-offs, judge new systems' unjudged results before comparing, and report the fraction of unjudged documents in each system's top $k$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "10 million calls (about USD 20,000) versus 7,600 calls (about USD 15) and about 6.3 audit hours"
            },
            {
              "pts": 2,
              "item": "Pooling bias explained (unjudged treated as irrelevant; overstated recall; new systems penalised) with a mitigation"
            }
          ]
        }
      ],
      "takeaway": "Use graded, budget-aware retrieval metrics when the documents differ in usefulness, and get context recall from a pooled, audited judgment set while watching for pool bias."
    },
    {
      "id": "asd-prompt-rag-agents-x3",
      "title": "Chunking a course library: counts, memory and whether you need an ANN index",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "AIE ch.6, §Retrieval Algorithms (embedding-based retrieval, vector search algorithms, index trade-offs) and §Retrieval Optimization (chunking strategy)",
        "url": "",
        "relation": "adapted from"
      },
      "stem": "<p>The corpus is 30 textbooks of 250,000 tokens each plus 20,000 QBank explanations of 180 tokens each (one chunk per item). Textbooks are chunked at $s=500$ tokens with overlap $o=50$. Embeddings are 1,024-dimensional float32. Illustrative assumptions: embedding price USD 0.02 per million tokens; an HNSW graph stores 64 neighbour ids of 4 bytes per vector at the base layer; product quantisation uses 64 one-byte codes per vector; exact search runs at an effective 50 GFLOP/s.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Compute the number of vectors, the raw float32 memory, the HNSW link memory, the PQ code memory, and the one-off embedding cost. Repeat the vector count and raw memory for $s=250$, $o=25$.",
          "hints": [
            "Chunks per book $=\\lceil (L-o)/(s-o)\\rceil$."
          ],
          "solution": "<p>Chunks per book: $\\lceil(250{,}000-50)/450\\rceil=556$; 30 books give 16,680; with the QBank, $N=36{,}680$ vectors.</p><p>Raw: $36{,}680\\times1024\\times4=150$ MB. HNSW links: $36{,}680\\times64\\times4=9.4$ MB. PQ codes: $36{,}680\\times64=2.3$ MB.</p><p>Tokens embedded: $16{,}680\\times500+20{,}000\\times180=8.34\\text{M}+3.6\\text{M}=11.94$M tokens, about USD 0.24.</p><p>For $s=250$, $o=25$: $\\lceil 249{,}975/225\\rceil=1{,}111$ chunks per book, $33{,}330+20{,}000=53{,}330$ vectors, 218 MB raw.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "556 chunks per book and N = 36,680"
            },
            {
              "pts": 1.5,
              "item": "150 MB raw, 9.4 MB links, 2.3 MB PQ"
            },
            {
              "pts": 1,
              "item": "About 11.9M tokens and about USD 0.24 to embed"
            },
            {
              "pts": 1,
              "item": "1,111 per book, 53,330 vectors, 218 MB at s = 250"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Estimate the time of one exact search at $s=500$. Do you need an ANN index? Now the product team wants to index every student's uploaded notes: 100,000 students with 200 chunks each. Recompute raw memory and exact-search time for one shared index, and propose a better design than switching to ANN.",
          "hints": [
            "Exact search costs about $2Nd$ FLOPs per query. Who is allowed to search whose notes?"
          ],
          "solution": "<p>Exact search: $2\\times36{,}680\\times1024\\approx7.5\\times10^7$ FLOPs, about 1.5 ms at 50 GFLOP/s. Recall is perfect, the index fits in memory many times over, and re-indexing is trivial, so an ANN index adds complexity and approximation with no benefit at this scale.</p><p>Shared notes index: $N=2\\times10^7$ vectors, raw memory $2\\times10^7\\times4096\\approx82$ GB, exact search $\\approx4.1\\times10^{10}$ FLOPs, about 0.8 s per query. That would push towards ANN, but each student may only search their own notes, so partition by student (a per-tenant namespace or a filter applied before search): each query scans 200 vectors, exact and instant, and access control is enforced by construction. The shared course index stays separate.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "About 1.5 ms exact search; no ANN needed, with reasons"
            },
            {
              "pts": 1.5,
              "item": "About 82 GB and about 0.8 s for a shared notes index"
            },
            {
              "pts": 1.5,
              "item": "Per-student partitioning as the better design, with the access-control benefit"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "A colleague proposes choosing between $s=250$ and $s=500$ by recall@5 on 100 test questions. Critique the protocol and propose a better one.",
          "hints": [
            "Five 250-token chunks are half the tokens of five 500-token chunks."
          ],
          "solution": "<p>Recall@5 at equal $k$ compares contexts of 1,250 and 2,500 tokens, so the larger chunks win partly by seeing more text; the comparison should be at an equal token budget (for example 2,500 tokens, $k=10$ versus $k=5$). Recall at the chunk level is also not comparable across chunkings, because the relevant units differ; judge at the level of answer-bearing spans or score end-to-end answer correctness and citation support. 100 questions give wide intervals (a recall near 0.8 has a 95% half-width of about 8 points), so use a paired comparison on the same questions, stratified by question type (definitions, worked examples, multi-section), and include structure-aware chunking as a third arm, since textbook headings and QBank items are natural units.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Equal token budget, not equal k"
            },
            {
              "pts": 1,
              "item": "Chunk-level recall not comparable across chunkings; use span-level or end-to-end metrics"
            },
            {
              "pts": 1,
              "item": "Sample size and paired, stratified design; structure-aware arm"
            }
          ]
        }
      ],
      "takeaway": "At course-library scale the index is cheap and exact search is fast; the real decisions are chunk boundaries, comparison at equal token budget, and partitioning private data by owner."
    },
    {
      "id": "asd-prompt-rag-agents-x4",
      "title": "Layered defences against injected student notes",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "AIE ch.5, §Jailbreaking and Prompt Injection and §Defenses Against Prompt Attacks; Greshake et al. (2023)",
        "url": "https://arxiv.org/abs/2302.12173",
        "relation": "motivated by"
      },
      "stem": "<p>Students can upload notes that the assistant reads. Illustrative assumptions: 1 in 2,000 uploads contains an injection attempt aimed at extracting unreleased exam explanations. Layer 1, an input classifier: true-positive rate 0.90, false-positive rate 0.01, flagged uploads are rejected. Layer 2, the model (trained with an instruction hierarchy): an injection that reaches it succeeds with probability 0.20. Layer 3, an output check for exam-content leakage: catches 70% of leaking answers, and blocks 0.5% of benign answers. Each upload leads to one answer.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Per 100,000 uploads and assuming the layers act independently, compute: attempts, attempts reaching the model, successful injections, leaks that pass the output check, the violation rate per attempt, the number of benign uploads rejected or answers blocked, the false refusal rate, and the share of classifier flags that are real attacks.",
          "hints": [
            "Benign uploads: 99,950. Blocked benign answers are 0.5% of benign uploads that passed the classifier."
          ],
          "solution": "<p>Attempts: 50. Blocked by the classifier: 45; reaching the model: 5; successful: $5\\times0.2=1$; passing the output check: $1\\times0.3=0.3$. Violation rate $=0.3/50=0.6\\%$.</p><p>Benign: 99,950; rejected by the classifier: 999.5; passing: 98,950.5; blocked by the output check: $98{,}950.5\\times0.005=494.8$. False refusal rate $=(999.5+494.8)/99{,}950=1.50\\%$.</p><p>Precision of flags: $45/(45+999.5)=4.3\\%$; about 22 benign students are rejected for each attack stopped, which is a support and trust cost.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Chain 50, 45, 5, 1, 0.3 and VR = 0.6%"
            },
            {
              "pts": 2,
              "item": "999.5 and about 495 benign refusals, FRR about 1.5%"
            },
            {
              "pts": 1,
              "item": "Flag precision about 4.3% with interpretation"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "An attacker can try many variants. Under independence, compute the chance of at least one leak in 20 and in 50 attempts. Then suppose the attacker first finds a payload the classifier never flags and reuses it: compute the per-attempt violation rate and the chance of a leak in 20 attempts. Explain why the independent-layers model is the wrong model of an adversary.",
          "hints": [
            "$1-(1-v)^n$."
          ],
          "solution": "<p>Independent: $1-0.994^{20}=11.3\\%$, $1-0.994^{50}=26.0\\%$.</p><p>With a classifier bypass, each attempt goes straight to the model: $v=0.2\\times0.3=0.06$, ten times higher, and $1-0.94^{20}=71.0\\%$.</p><p>Layers are tested on fixed attack sets, but an adaptive attacker conditions on what passes: once a payload evades the classifier it evades it every time (perfect correlation across attempts), and payloads that evade one detector tend to evade similar detectors (correlation across layers). Automated methods such as PAIR need only tens of queries. The product of per-layer rates therefore describes a non-adaptive attacker; against a motivated one it is only a lower bound on risk, so red-team results should be reported per attacker budget.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "11.3% and 26.0% under independence"
            },
            {
              "pts": 1.5,
              "item": "v = 0.06 and 71% with a classifier bypass"
            },
            {
              "pts": 1.5,
              "item": "Explains adaptivity and correlation; risk as a function of attacker budget"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Redesign the note-upload feature so that the leak probability does not depend on these detection rates. Name the design pattern(s), what each component can access, what functionality is lost, and what the residual risks are.",
          "hints": [
            "Remove the dangerous capability rather than detecting its misuse. Willison's lethal trifecta and the Dual LLM pattern are good lenses."
          ],
          "solution": "<p>(1) Access control first: unreleased exam items are filtered out of every index the assistant can query, by release status and by whether this student has completed the mock. A successful injection then has nothing to extract; the leak probability is bounded by the access-control bug rate, not by $v$. (2) Dual LLM or context-minimisation pattern for notes: a quarantined model with no tools reads the note and returns a structured summary (topics, key terms, the student's own questions) under a fixed schema; the privileged assistant sees only that structure, so free-text instructions in the note never enter its context. (3) No external communication: answers may only link to the provider's domains, enforced in code, so exfiltration by link is impossible. Lost: the assistant cannot quote or reason over the note's exact wording and cannot follow benign instructions in notes (for example, <em>use my abbreviations</em>). Residual risks: poisoned facts in notes (mark note-derived content as the student's own, and give provider material precedence), schema fields used as a channel (restrict to enums and short strings), cross-student leakage via shared notes (per-student partitions), and bugs in the release-status filter (test it with a canary item).</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "Access-control removal of exam content so that detection no longer bounds the leak"
            },
            {
              "pts": 1,
              "item": "Quarantined reader or context minimisation with a structured interface; no outbound channel"
            },
            {
              "pts": 0.5,
              "item": "Functionality lost stated"
            },
            {
              "pts": 1,
              "item": "Residual risks (poisoned facts, schema channel, filter bugs or cross-student leakage) with mitigations"
            }
          ]
        }
      ],
      "takeaway": "Detection layers multiply only against non-adaptive attackers. Bound the damage by architecture (no access, no outward channel, quarantined readers) and use detectors to reduce noise."
    },
    {
      "id": "asd-prompt-rag-agents-x5",
      "title": "Planning-failure metrics for a revision-plan agent",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "AIE ch.6, §Agent Failure Modes and Evaluation (planning failures and the metrics on a (task, tool inventory) dataset)",
        "url": "",
        "relation": "adapted from"
      },
      "stem": "<p>The revision-plan agent has the tools get_mastery, get_exam_date, list_topics, get_items and save_plan. The evaluation set has 40 synthetic student profiles; the agent generates $K=5$ plans per profile. Results: 24 profiles have 5 valid plans, 12 have 3, and 4 have none. Across all 200 plans there are 1,400 tool calls: 28 call a tool that does not exist, 42 call a valid tool with invalid parameters, and 70 call a valid tool with wrong parameter values (for example the wrong student id or topic). That is 7 calls per plan on average.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the share of valid plans, the three call-level error rates and the share of fully correct calls. Then compare $1/(\\text{share of valid plans})$ with the mean number of plans needed per profile, and say what the pooled figure hides.",
          "hints": [
            "If profile $t$ produces valid plans with probability $p_t$, the expected number of draws until the first valid plan is $1/p_t$."
          ],
          "solution": "<p>Valid plans: $24\\cdot5+12\\cdot3=156$ of 200, 78%. Call errors: invalid tool $28/1400=2\\%$, invalid parameters $3\\%$, wrong values $5\\%$; fully correct calls $90\\%$.</p><p>Pooled: $1/0.78=1.28$ plans per valid plan. Per profile with $\\hat p_t$: 1 for the 24 profiles, $5/3=1.67$ for the 12, and infinite for 4. Mean over solvable profiles: $(24+12\\cdot1.667)/36=1.22$. The pooled number hides that 4 of 40 profiles (10%) never get a valid plan: no number of retries helps, so these are missing tools, impossible constraints or a systematic misunderstanding. Report the per-profile distribution, not only the pooled rate.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "78% valid plans"
            },
            {
              "pts": 1,
              "item": "2%, 3%, 5% error rates and 90% correct calls"
            },
            {
              "pts": 1,
              "item": "1.28 pooled versus 1.22 over solvable profiles"
            },
            {
              "pts": 1,
              "item": "Identifies the 4 unsolvable profiles as what the pooled figure hides"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "If structural call errors (invalid tool or invalid parameters) occurred independently across calls, what share of 7-call plans would be structurally valid? Compare with the observed 78% and explain the gap. Separately, compute the share of 7-call plans with no wrong parameter values under independence, and say why the validator cannot catch those.",
          "hints": [
            "Structural error rate per call: 5%."
          ],
          "solution": "<p>Independent structural errors: $0.95^7=0.698$, below the observed 0.78. Errors are concentrated: the 44 invalid plans share the 70 structural errors (about 1.6 each), and they come from a few profiles (the 4 failures and the 3-of-5 group), while most profiles produce clean plans. That is heterogeneity, the same reason the book's $0.95^{10}\\approx0.60$ compounding figure is a rough guide: per-step accuracy varies by task. Wrong values: also $0.95^7=0.70$ of plans would be free of them under independence. A schema validator accepts a well-formed call with the wrong topic id; catching it needs semantic checks against ground truth (the topic exists for this student's syllabus, the student id matches the session) or end-to-end checks on the resulting plan.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "0.95^7 = 0.70 and comparison with 0.78"
            },
            {
              "pts": 1,
              "item": "Heterogeneity or clustering of errors as the explanation"
            },
            {
              "pts": 1,
              "item": "Wrong values pass schema checks; need semantic or end-to-end checks"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "AIE ch.6 lists goal failures and reflection failures. Give one concrete example of each for this agent, say why a validity metric misses it, and propose a check for each. Add one efficiency metric you would report.",
          "hints": [
            "The book's hotel example: the agent assigns 40 of 50 people and declares success."
          ],
          "solution": "<p>Goal failure: the plan is valid but ignores a constraint, for example it schedules the last mock exam after the exam date or exceeds the student's weekly hours, or it prioritises strong topics over weak ones. Check: deterministic constraint checks (dates, hours) and a calibrated rubric judge for prioritisation against mastery. Reflection failure: the agent reports <em>all weak topics covered</em> while two weak topics are missing. Check: code compares the plan's topics with the set of topics below the mastery threshold and overrides the agent's claim. Validity metrics only check that calls are well formed, not that the result meets the goal or that the agent's self-report is true. Efficiency: tool calls, tokens, latency and cost per accepted plan, plus retries used, against a baseline (a rule-based planner).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Goal-failure example with a check"
            },
            {
              "pts": 1,
              "item": "Reflection-failure example with a code check that does not trust the agent's claim"
            },
            {
              "pts": 1,
              "item": "Efficiency metric with a baseline"
            }
          ]
        }
      ],
      "takeaway": "Report agent failures per task and per failure mode. Pooled rates hide unsolvable tasks, schema validity misses wrong values, and an agent's claim of success must be checked by code."
    },
    {
      "id": "asd-prompt-rag-agents-x6",
      "title": "Design doc: the cited study assistant",
      "points": 15,
      "difficulty": 2,
      "source": {
        "label": "AIE ch.5 (prompt structure, defences) and ch.6 (RAG architecture, retrieval optimisation, evaluation) (motivated by)",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p>Design the LLM study assistant for the exam-prep platform. It answers students' questions about the course with citations to the provider's own textbooks and QBank explanations; refuses out-of-scope requests and any request for unreleased exam content; can read notes a student uploads; and answers questions about the student's own performance from the analytics tables. Illustrative assumptions: 20,000 active students, 80 questions per student per month; generation with about 7,000 input tokens (2,000 of them a cacheable prefix) and 400 output tokens at USD 1.00 per million input, USD 0.10 per million cached input, USD 5.00 per million output; a router call of 800 input and 10 output tokens on a small model at USD 0.10 and USD 0.40 per million; reranking about USD 0.001 per query.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Estimate the cost per request, per student per month and per month in total. Give a latency budget for time to first token and full answer, assuming router 300 ms, retrieval (BM25 and dense in parallel) 100 ms, reranking 150 ms, generation time to first token 600 ms and 60 output tokens per second.",
          "hints": [
            "Generation: 5,000 uncached plus 2,000 cached input tokens, plus 400 output tokens."
          ],
          "solution": "<p>Generation: in USD, $5000\\times10^{-6}+2000\\times0.1\\times10^{-6}+400\\times5\\times10^{-6}=0.0050+0.0002+0.0020=0.0072$. Router: $800\\times0.1\\times10^{-6}+10\\times0.4\\times10^{-6}=0.000084$. Reranking: 0.001. Total about USD 0.0083 per request, USD 0.66 per student per month ($\\times80$) and about USD 13,300 per month for 20,000 students (1.6 million requests).</p><p>Latency: time to first token $\\approx0.3+0.1+0.15+0.6=1.15$ s; full answer $\\approx0.55+0.6+400/60\\approx0.55+0.6+6.7=7.8$ s. Streaming makes the 7.8 s acceptable; the SLO should be on time to first token (for example p95 under 2 s). Output tokens are 28% of generation cost, and the router is negligible; the reranker is 12% of the total, so its candidate count is worth tuning.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "About USD 0.0083 per request, USD 0.66 per student-month, about USD 13,000 per month"
            },
            {
              "pts": 1.5,
              "item": "TTFT about 1.15 s and full answer about 7.8 s with streaming"
            },
            {
              "pts": 1,
              "item": "Cost shares interpreted (output, reranker, router)"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "You want to estimate citation precision (share of citations that support their sentence), expected near 0.9, within $\\pm3$ points at 95% confidence. How many citations must be judged? Answers carry about 3 citations each with intra-answer correlation 0.3; how many answers?",
          "hints": [
            "Design effect $1+(m-1)\\rho$."
          ],
          "solution": "<p>Independent: $n=1.96^2\\times0.9\\times0.1/0.03^2=384.2$, so 385 citations. Design effect $1+(3-1)0.3=1.6$, so about 615 citations, about 205 answers. Judge them with a model judge calibrated against tutor labels on a subset, and report the judge's agreement next to the estimate.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "385 independent citations"
            },
            {
              "pts": 1.5,
              "item": "Design effect 1.6, about 615 citations, about 205 answers"
            }
          ]
        },
        {
          "label": "c",
          "points": 8,
          "prompt": "Write a 1–2 page design doc: requirements (functional; SLOs for latency, quality and cost), data, architecture, evaluation (offline and online), cost, risks (privacy, safety, failure modes) and monitoring. Justify the main choices with numbers from parts (a) and (b) and from the lessons.",
          "hints": [
            "Make exam-content protection a data-access property. Keep notes and analytics on separate, scoped paths."
          ],
          "solution": "<p><strong>Requirements.</strong> Functional: answer course questions with sentence-level citations to provider material; refuse out-of-scope and unreleased-exam requests with a helpful redirect; use uploaded notes for the uploading student only; answer questions about the student's own results. SLOs (assumptions): p95 time to first token under 2 s; citation precision at least 0.90 and answer correctness at least 0.85 on the offline set; exam-content violation rate 0 on the red-team set; false refusal rate under 3% on in-scope questions; cost under USD 1 per active student per month.</p><p><strong>Data.</strong> Textbooks split by heading then paragraph (about 500 tokens, titles prefixed); QBank explanations one chunk per item with topic, difficulty and release status; glossary entries. Metadata filters for release status and per-student mock completion. Notes in per-student partitions. Analytics through a read-only SQL view with row-level security. Retention: chat logs 12 months (assumption), pseudonymised for evaluation; notes deleted with the account.</p><p><strong>Architecture.</strong> Query rewriting for follow-ups, then a small router (course, own performance, exam-content request, out of scope, unsafe). Course path: BM25 and dense in parallel, RRF, cross-encoder reranker on the top 40, top 8 placed edges-first (problem x1), prompt with a cached prefix (rules, examples), answer with chunk-id citations, and a deterministic check that every cited id was retrieved and every link is on the provider's domains. Notes path: a quarantined model summarises notes into a fixed schema; the assistant never sees raw note text. Performance path: text-to-SQL over allow-listed views, executed read-only.</p><p><strong>Evaluation.</strong> Offline: 500 questions stratified by type with pooled relevance judgments (recall@k at equal token budget, NDCG), about 205 answers judged for citation precision (part b), correctness by tutor-calibrated judge, red-team set for violations and a matched benign set for false refusals; gate every prompt or model change on these. Online: thumbs and <em>report a wrong citation</em>, follow-up rate, escalation to tutors, and an A/B test on downstream outcomes such as next-mock score for students who used the assistant, with care for selection effects.</p><p><strong>Cost.</strong> About USD 0.66 per student per month at the assumed usage, USD 13k per month in total; levers: cache hit rate, $k$, reranker depth, a cheaper model for simple definitional questions.</p><p><strong>Risks.</strong> Exam leakage (removed by filters, canary items in tests); injection via notes (quarantine, no outward channel); wrong but cited answers (citation check plus judge sampling; answers that lack sufficient context abstain); privacy of chats and notes (consent, minimisation, no training on student data without opt-in, deletion); over-reliance and academic integrity (the assistant explains, it does not do graded work); provider model changes (pinned versions, regression gate).</p><p><strong>Monitoring.</strong> Daily: router distribution, refusal rate by intent and topic, citation-check failures, retrieval empty-result rate, cache hit rate, latency percentiles, cost per student. Weekly: judged sample of 2% of answers (about 32,000 per month at about USD 0.01 each is about USD 320), red-team rerun, drift in query topics before exam dates. Alerts on any canary item appearing in an answer.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Requirements with functional scope and concrete latency, quality and cost SLOs"
            },
            {
              "pts": 1,
              "item": "Data: structure-aware chunking, metadata for release status, scoped notes and analytics, retention"
            },
            {
              "pts": 1.5,
              "item": "Architecture: router, hybrid retrieval with reranking, ordering, citation check, quarantined notes path, read-only SQL"
            },
            {
              "pts": 1.5,
              "item": "Evaluation: offline metrics with sample sizes and gating; online signals and an A/B test"
            },
            {
              "pts": 1,
              "item": "Cost per student with levers"
            },
            {
              "pts": 1,
              "item": "Risks including leakage, injection, wrong citations, privacy and over-reliance"
            },
            {
              "pts": 1,
              "item": "Monitoring with concrete metrics, cadence and alerts"
            }
          ]
        }
      ],
      "takeaway": "A cited assistant is a retrieval system with a small generator on top: most of the design is in data scoping, retrieval, citation checks and evaluation, and the cost per student is dominated by tokens you can control."
    },
    {
      "id": "asd-prompt-rag-agents-x7",
      "title": "Design doc: the personalised revision-plan helper",
      "points": 14,
      "difficulty": 2,
      "source": {
        "label": "AIE ch.6, §Agents (tools, planning, reflection, failure modes) and Anthropic (2024), Building effective agents (motivated by)",
        "url": "https://www.anthropic.com/engineering/building-effective-agents",
        "relation": "motivated by"
      },
      "stem": "<p>The platform wants a feature that builds a personalised revision plan from a student's analytics (mastery per syllabus topic, past mock scores, exam date, declared weekly hours) and saves it to the student's calendar. Illustrative assumptions: one plan attempt uses 6,000 input and 1,200 output tokens on a stronger model at USD 3 and USD 15 per million; a code validator catches structural and constraint violations; a model attempt passes the validator with probability 0.78; at most 3 attempts; students regenerate plans about 4 times per month; a calibrated judge rates 85% of validated plans as well prioritised.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Should this be a workflow or an open agent? Justify with the distinction in Anthropic's Building effective agents and with AIE ch.6's arguments about compound errors and write actions.",
          "hints": [
            "Is the sequence of steps known in advance?"
          ],
          "solution": "<p>A workflow. The steps are known (read the student's data, propose a plan, validate, show, save on approval), so code should own the control flow and the model fills in one creative step, the plan. Anthropic recommends the simplest design that works and adding autonomy only when the path cannot be fixed in advance; here an open agent would add steps (and with them compounding errors) without adding coverage. The one write action (saving to the calendar) is consequential and must be gated by the student, which a workflow makes explicit. The model's freedom stays where judgement is needed: prioritisation and pacing.</p>",
          "rubric": [
            {
              "pts": 1.5,
              "item": "Workflow chosen because the steps are known; autonomy adds error without coverage"
            },
            {
              "pts": 1.5,
              "item": "Write action gated by the student; model confined to the judgement step"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Compute the probability of producing a validated plan within 3 attempts, the probability that the delivered plan is also well prioritised, the expected number of attempts, and the cost per plan and per student per month.",
          "hints": [
            "Expected attempts with at most 3: $1+q+q^2$ with $q=0.22$."
          ],
          "solution": "<p>$P(\\text{valid within }3)=1-0.22^3=0.989$. Well prioritised as well: $0.989\\times0.85=0.841$. Expected attempts $=1+0.22+0.0484=1.268$. Cost per attempt in USD $=6000\\times3\\times10^{-6}+1200\\times15\\times10^{-6}=0.018+0.018=0.036$; per plan $0.036\\times1.268=0.046$; per student per month $4\\times0.046=0.18$. In 1.1% of requests no valid plan is produced: show the student the violated constraint (for example, not enough hours for the weak topics) instead of a plan. All of this assumes attempts fail independently; problem x5 shows failures cluster by profile, so the real within-3 rate is lower and must be measured per profile.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "0.989 and 0.841"
            },
            {
              "pts": 1,
              "item": "1.268 expected attempts"
            },
            {
              "pts": 1,
              "item": "About USD 0.046 per plan and USD 0.18 per student-month; handling of the failure case and the independence caveat"
            }
          ]
        },
        {
          "label": "c",
          "points": 8,
          "prompt": "Write a 1–2 page design doc: requirements (functional; SLOs for latency, quality, cost), data, architecture, evaluation (offline and online), cost, risks (privacy, safety, failure modes) and monitoring.",
          "hints": [
            "Think about what the student sees, what can be edited, and what is never automated."
          ],
          "solution": "<p><strong>Requirements.</strong> Functional: generate a week-by-week plan (topics, practice item counts, mock exams) from the student's data; explain each priority in one line; let the student edit; save on approval; regenerate when mastery changes materially. SLOs (assumptions): plan shown within 20 s p95 (generation is not interactive chat, so a progress indicator is acceptable); validated-plan rate at least 98%; well-prioritised rate at least 80% by calibrated judge and spot-checked by tutors; cost under USD 0.25 per student per month.</p><p><strong>Data.</strong> Read-only access to mastery estimates per topic (from the analytics model, with uncertainty), mock history, exam date, weekly hours, the syllabus topic graph with prerequisites, and QBank counts per topic and difficulty. No free-text student data is needed, which also removes most injection surface. Plans are stored with versions and the inputs that produced them.</p><p><strong>Architecture.</strong> Workflow: (1) code fetches inputs through scoped tools for the session's student only; (2) the model returns JSON under a strict schema; (3) the validator checks topic ids, prerequisite order, total hours per week, coverage of every topic below the mastery threshold, and a full mock in the final two weeks, returning violations for up to two retries; (4) the student reviews and edits; (5) save_plan runs only on the student's click. The prompt is versioned in the catalogue; a rule-based planner is the fallback.</p><p><strong>Evaluation.</strong> Offline: 300 synthetic profiles including impossible ones; per-profile validity on first attempt and after retries, call-level error rates, unsolvable profiles listed, judge rubric for prioritisation calibrated on 40 tutor-labelled plans, comparison with the rule-based baseline. Online: adoption, edit distance between proposed and saved plans, adherence, and effect on next mock score through a randomised rollout (plans offered to a random half), since motivated students both use plans and improve.</p><p><strong>Cost.</strong> About USD 0.05 per plan and USD 0.18 per student per month (part b); judge sampling on 5% of plans adds little.</p><p><strong>Risks.</strong> Privacy: mastery estimates are personal data; no use in model training without consent; plans deleted with the account. Safety and wellbeing: no plans that demand unrealistic hours; tone that does not shame weak areas. Failure modes: stale mastery estimates (show the date of the data), bad prioritisation that passes validation (judge plus tutor review), validator bugs (unit tests with adversarial plans), and the model inventing topics (schema enum of topic ids).</p><p><strong>Monitoring.</strong> Validation failure rate and retry counts by constraint, rate of no-plan outcomes, edit distance, adherence, latency and cost per plan, judge score drift after model or prompt changes, and tutor review of a weekly sample.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Requirements with functional scope and SLOs"
            },
            {
              "pts": 1,
              "item": "Data: read-only scoped inputs, uncertainty, versioned plans"
            },
            {
              "pts": 1.5,
              "item": "Architecture: workflow, schema, validator with named constraints, bounded retries, human-gated write, fallback"
            },
            {
              "pts": 1.5,
              "item": "Evaluation: per-profile offline metrics, calibrated judge, baseline; randomised online test"
            },
            {
              "pts": 1,
              "item": "Cost per plan and per student"
            },
            {
              "pts": 1,
              "item": "Risks: privacy, wellbeing, stale data, validator bugs, invented topics"
            },
            {
              "pts": 1,
              "item": "Monitoring with concrete metrics"
            }
          ]
        }
      ],
      "takeaway": "Most useful agents in a product are workflows: code owns the steps and the write actions, the model owns one judgement, and a validator plus bounded retries turns a 78% generator into a feature that is close to 99% reliable when failures are independent across attempts."
    }
  ]
});
