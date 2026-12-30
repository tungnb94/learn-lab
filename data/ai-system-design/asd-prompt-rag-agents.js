LAB.module("ai-system-design", {
  "id": "asd-prompt-rag-agents",
  "order": 7,
  "title": "Prompt engineering, RAG and agents",
  "summary": "AIE ch.5 (Prompt Engineering) and ch.6 (RAG and Agents) as design decisions, brought up to December 2026. Seven topics: what a context costs with and without a cache; how to test and release a prompt; how to design a system so that hostile or false text cannot cause harm; whether to retrieve at all and how large the index becomes; how to improve retrieval on real documents, failure by failure; which decisions to give to an agent and what has to surround them; and how to find out why an agent failed. Running case: the exam-prep study assistant that answers with citations to the provider's own material, with a helper that builds a revision plan. A second case is an equity-research assistant with an analysis date T. How retrieval, tool calling, agent patterns and memory work inside is taught in the ai-agents subject and linked from the lessons; this module is about choosing, sizing, securing and measuring.",
  "sources": [
    {
      "label": "AIE ch.5 — Prompt Engineering (Chip Huyen, AI Engineering, O'Reilly 2025)",
      "url": ""
    },
    {
      "label": "AIE ch.6 — RAG and Agents",
      "url": ""
    },
    {
      "label": "Liu et al. (TACL 2024) — Lost in the Middle: How Language Models Use Long Contexts",
      "url": "https://arxiv.org/abs/2307.03172"
    },
    {
      "label": "Ma, Yang & Kästner (CAIN 2024) — (Why) Is My Prompt Getting Worse? Rethinking Regression Testing for Evolving LLM APIs",
      "url": "https://arxiv.org/abs/2311.11123"
    },
    {
      "label": "Bu et al. (2026) — The Decomposition Tax: LLM Pipelines Lose Up to 40 Accuracy Points at Their Own Interfaces",
      "url": "https://arxiv.org/abs/2609.32825"
    },
    {
      "label": "Beurer-Kellner et al. (2025) — Design Patterns for Securing LLM Agents against Prompt Injections",
      "url": "https://arxiv.org/abs/2506.08837"
    },
    {
      "label": "Nasr et al. (2025) — The Attacker Moves Second: Stronger Adaptive Attacks Bypass Defenses Against LLM Jailbreaks and Prompt Injections",
      "url": "https://arxiv.org/abs/2510.09023"
    },
    {
      "label": "OWASP — LLM01:2026 Prompt Injection",
      "url": "https://genai.owasp.org/llm2026/llm012026-prompt-injection/"
    },
    {
      "label": "Li et al. (EMNLP 2024 industry) — Retrieval Augmented Generation or Long-Context LLMs?",
      "url": "https://arxiv.org/abs/2407.16833"
    },
    {
      "label": "Joren et al. (2024) — Sufficient Context: A New Lens on Retrieval Augmented Generation Systems",
      "url": "https://arxiv.org/abs/2411.06037"
    },
    {
      "label": "Li et al. (2025) — Attribute Filtering in Approximate Nearest Neighbor Search: An In-depth Experimental Study",
      "url": "https://arxiv.org/abs/2508.16263"
    },
    {
      "label": "Wallat et al. (2024) — Correctness is not Faithfulness in RAG Attributions",
      "url": "https://arxiv.org/abs/2412.18004"
    },
    {
      "label": "Anthropic (Dec 2024) — Building effective agents",
      "url": "https://www.anthropic.com/engineering/building-effective-agents"
    },
    {
      "label": "AWS Builders' Library — Making retries safe with idempotent APIs",
      "url": "https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/"
    },
    {
      "label": "Kim et al. (2025, revised 2026) — Towards a Science of Scaling Agent Systems",
      "url": "https://arxiv.org/abs/2512.08296"
    },
    {
      "label": "Zhang et al. (ICML 2025) — Which Agent Causes Task Failures and When?",
      "url": "https://arxiv.org/abs/2505.00212"
    },
    {
      "label": "Anthropic — Claude pricing (read 30 December 2026)",
      "url": "https://platform.claude.com/docs/en/about-claude/pricing"
    }
  ],
  "lessons": [
    {
      "id": "asd-prompt-rag-agents-1",
      "title": "What a prompt is, and what a context costs",
      "minutes": 28,
      "links": [
        {
          "label": "AIE ch.5, §Introduction to Prompting (In-Context Learning: Zero-Shot and Few-Shot; System Prompt and User Prompt; Context Length and Context Efficiency)",
          "url": ""
        },
        {
          "label": "Anthropic documentation, Prompt caching",
          "url": "https://platform.claude.com/docs/en/build-with-claude/prompt-caching"
        },
        {
          "label": "Min et al. (EMNLP 2022), Rethinking the Role of Demonstrations",
          "url": "https://arxiv.org/abs/2202.12837"
        },
        {
          "label": "Wang et al. (2025), From Harm to Help: Turning Reasoning In-Context Demos into Assets for Reasoning LMs",
          "url": "https://arxiv.org/abs/2509.23196"
        },
        {
          "label": "Liu et al. (TACL 2024), Lost in the Middle",
          "url": "https://arxiv.org/abs/2307.03172"
        },
        {
          "label": "Modarressi et al. (ICML 2025), NoLiMa: Long-Context Evaluation Beyond Literal Matching",
          "url": "https://arxiv.org/abs/2502.05167"
        },
        {
          "label": "Zeng et al. (2026), LOCA-bench: Benchmarking Language Agents Under Controllable and Extreme Context Growth",
          "url": "https://arxiv.org/abs/2602.07962"
        },
        {
          "label": "Zhang et al. (2026), Positional Failures in Long-Context LLMs",
          "url": "https://arxiv.org/abs/2605.23170"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>The text the model really receives, and why you should be able to print it.</li><li>What examples in a prompt do, and when they hurt.</li><li>Advertised against usable length: what the tests of 2023 to 2026 show.</li><li>A context budget, worked out with cached and uncached tokens.</li></ul><h3>Key ideas</h3><ul><li><strong>The prompt is the rendered text.</strong> You send a list of messages, tools and settings. A <em>chat template</em> turns them into one sequence of tokens, with special tokens marking who speaks. The model sees only that sequence. A system prompt has no channel of its own. If it weighs more than a user message, that is because of its position and because the model was trained to give it priority. This is a tendency, not a lock.</li><li><strong>Rendering fails silently.</strong> With a model you run yourself, the wrong template or doubled start tokens give worse answers and no error; the <a href=\"https://huggingface.co/docs/transformers/main/en/chat_templating\">Hugging Face documentation</a> warns of both. A hosted API renders for you and adds text you did not write. On Claude Sonnet 5.6, supplying any tool adds a hidden instruction of 285 tokens, on top of the tool descriptions. So do two things: store the complete request for a few fixed inputs and compare it at each code change, and compare the token count that the API reports with your own.</li><li><strong>Examples show form more than truth.</strong> Min et al. (2022) replaced the labels in the examples by random ones, and accuracy on classification and multiple choice hardly fell. The examples had shown which answers exist, what inputs look like and which format to use. Do not stretch this result: when you ask for a grade from 1 to 5, the examples <em>define</em> where a 3 becomes a 4, and wrong grades teach the wrong border.</li><li><strong>For reasoning models, worked solutions can hurt.</strong> Wang et al. (2025) found that adding solved examples lowered the accuracy of such models on hard problems. The models copied steps from an example that only looked similar. Anthropic's guide still recommends three to five examples for format and tone. Use them for the shape of a cited answer or for a borderline refusal, not to teach arithmetic, and test the prompt without them.</li><li><strong>A window is a capacity, not a promise.</strong> The book counted a growth from 1,000 to 2 million tokens in five years. A million is now ordinary. How much can be <em>used</em> depends on the task:<table><thead><tr><th>Study</th><th>What was varied</th><th>Result</th></tr></thead><tbody><tr><td>Liu et al. (2023)</td><td>Position of the right document among 20 or 30</td><td>Best at the start and the end. In the middle, GPT-3.5-Turbo fell below its score without any documents, 56.1%</td></tr><tr><td>NoLiMa (2025)</td><td>Length, when question and passage share hardly any words</td><td>At 32,000 tokens, 11 of 13 models had less than half of their short-text score; all claimed at least 128,000</td></tr><tr><td>LOCA-bench (February 2026)</td><td>Amount of material an agent has to work through, same tasks</td><td>GPT-5.2: 72% solved at 8,000 tokens, 39% at 128,000, 21% at 256,000, with a window of 400,000</td></tr><tr><td>Zhang et al. (May 2026)</td><td>Position of a mathematics problem in 64,000 tokens, 50 problems per cell</td><td>Surrounded by solved problems, three of four new models did about equally well (within 6 points) in the middle and at the end. Surrounded by unanswered questions, all four still lost ground in the middle</td></tr></tbody></table></li><li><strong>How to read the table.</strong> Newer models have repaired the simple form of the problem. What remains hard is material that resembles the task: other questions, similar passages, last year's version of the same page. Retrieved passages are exactly of this kind. So \"put the best passages at the edges\" is a hypothesis from 2023 that needs a test on your model, while \"leave out what is not needed\" agrees with all four studies.</li><li><strong>Order follows two rules.</strong> Stable text goes first, because a cache can only reuse an unchanged <em>beginning</em>. The question goes last; Anthropic's guide reports up to 30% better responses with long documents above and the question at the end. Both rules agree: rules and examples, then the conversation, then the passages, then the question. Why the cache works this way is explained in <a href=\"#/m/agt-foundations/learn/1\">LLMs for builders</a>.</li></ul><h3>Worked example: a context budget</h3><p>A session with the study assistant has six questions (invented sizes). Rules, tools and examples take 4,000 tokens. Each turn adds passages of 3,000, a question of 100 and an answer of 600. Prices on 30 December 2026 for a mid-size model (Claude Sonnet 5.6), in dollars per million tokens: input 2, writing to the cache 2.50, reading from it 0.10, output 10. The 4,000 tokens are already cached, because other students are asking too.</p><ul><li><strong>Design A: keep everything.</strong> The input grows by $3{,}000+100+600=3{,}700$ tokens a turn, from 7,100 to 25,600. Summed over six turns it is 98,100 tokens. Each turn reads what the previous one sent: $4{,}000+7{,}100+10{,}800+14{,}500+18{,}200+21{,}900=76{,}500$ tokens. The other 21,600 are written.</li><li><strong>Design B: drop old passages.</strong> Only questions and answers stay. The input grows by 700 a turn, to 10,600 in the last one, 53,100 in total. Removing passages changes the text behind the last question, so only the part before it is reused: 31,000 read, 3,500 written, and 18,600 tokens of fresh passages and questions at the normal price.</li></ul><table><thead><tr><th>Cost of one session, in cents</th><th>A: keep</th><th>B: drop</th></tr></thead><tbody><tr><td>Without a cache</td><td>23.2</td><td>14.2</td></tr><tr><td>With the cache working</td><td>9.8</td><td>8.5</td></tr><tr><td>Current time in line one of the rules</td><td>28.1</td><td></td></tr><tr><td>Input in the sixth turn, tokens</td><td>25,600</td><td>10,600</td></tr></tbody></table><p>Check of A with cache: $76{,}500\\cdot0.10+21{,}600\\cdot2.50+3{,}600\\cdot10=97{,}650$ millionths of a dollar. Three lessons:</p><ol><li>Caching reduces the price difference between the designs from 9 cents to 1.3. The choice is then about quality: does the model answer better with 15,000 tokens of old, similar-looking passages in front of it, or without? The table above makes B the first candidate, except for follow-up questions that refer to an old passage. Test it.</li><li>One changing line at the top makes every token a write that is never read, at 1.25 times the input price. At 30,000 sessions a month the bill goes from 2,930 to 8,440 dollars, and no answer looks different. Monitor the share of input tokens read from the cache.</li><li>Writing pays if the text is reused with a probability above $0.25/0.95=26\\%$ before it expires (one possible reuse; five minutes here). Rules that all students share pass easily. The passages of a student's last question do not.</li></ol><p>One current trap in design B: on this model an API call fails if it returns the model's earlier reasoning blocks after the text before them was changed. Remove those blocks together with the passages.</p><h3>Running case</h3><p>The provider sets a <em>working limit</em> of its own, far below the window. It plants 40 facts from unpublished course notes at three depths in contexts of 8,000, 25,000 and 60,000 tokens, surrounded by neighboring pages of the same course, and asks in a student's words. The limit is the largest length at which the worst depth is no worse than at 8,000 by more than a margin set beforehand. With 40 questions per cell only large drops show, so repeat the comparison around the limit with more. Whether whole chapters belong in the context at all is the subject of <a href=\"#/m/asd-prompt-rag-agents/learn/3\">the lesson on retrieval</a>.</p><h3>Predict before you read</h3><ol><li>Two vendors both offer a million tokens. Which test on your own material would show the difference?</li><li>A colleague puts the student's name at the start of the system prompt. What happens to the bill?</li><li>You swap the grades of two examples in a grading prompt. Does the result of Min et al. say that nothing will change?</li></ol><h3>Equity-QR angle</h3><p>A research assistant over annual reports meets the hard case by construction. Last year's report says nearly the same as this year's, in the same words, with other numbers. A test with random filler text would pass; use the neighboring years as filler. And the analysis date belongs in the question at the end, not in the first line of the rules. There it is easier to find, and the cache survives.</p><h3>For the design document</h3><blockquote><p><strong>Assistant, context budget.</strong> Order: tools, rules, three examples (4,000 tokens, cached); questions and answers of the session; four to six passages (at most 3,000); question. Old passages are dropped with their reasoning blocks. Working limit 25,000 tokens, from our own test; above it, summarize the session. Alarm when less than half of the input tokens are read from the cache. Five stored requests are compared at each code change.</p></blockquote><h3>Leave with</h3><p>The model reads one sequence of text. Know what is in it, keep its beginning stable, and trust a length only after a test with material that looks like the answer.</p>"
    },
    {
      "id": "asd-prompt-rag-agents-2",
      "title": "Prompts as versioned software: paired tests, splitting and release rules",
      "minutes": 60,
      "links": [
        {
          "label": "AIE ch.5, §Prompt Engineering Best Practices (all subsections)",
          "url": ""
        },
        {
          "label": "Ma, Yang & Kästner (CAIN 2024), (Why) Is My Prompt Getting Worse? Rethinking Regression Testing for Evolving LLM APIs",
          "url": "https://arxiv.org/abs/2311.11123"
        },
        {
          "label": "Bu et al. (2026), The Decomposition Tax: LLM Pipelines Lose Up to 40 Accuracy Points at Their Own Interfaces",
          "url": "https://arxiv.org/abs/2609.32825"
        },
        {
          "label": "Madhwal et al. (Findings of ACL 2026), Decomposed Prompting Does Not Fix Knowledge Gaps, But Helps Models Say \"I Don't Know\"",
          "url": "https://arxiv.org/abs/2602.04853"
        },
        {
          "label": "Sprague et al. (ICLR 2025), To CoT or Not to CoT?",
          "url": "https://arxiv.org/abs/2409.12183"
        },
        {
          "label": "Gema et al. (TMLR 2025), Inverse Scaling in Test-Time Compute",
          "url": "https://arxiv.org/abs/2507.14417"
        },
        {
          "label": "Jaroslawicz et al. (2025), How Many Instructions Can LLMs Follow at Once?",
          "url": "https://arxiv.org/abs/2507.11538"
        },
        {
          "label": "Anthropic, Claude Sonnet 5.6 migration guide",
          "url": "https://platform.claude.com/docs/en/models/sonnet-5-6/migration-guide"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>A prompt change as a hypothesis with four parts, and which tips of the book have aged.</li><li>The paired comparison: where its noise comes from, how many questions, how many repeats.</li><li>Regressions behind a flat average, and the sample size of rare kinds of question.</li><li>The best of 40 prompts on a small development set.</li><li>One call or a chain: cost and waiting time, the break-even of a split, and what a message between steps cannot carry.</li><li>When reasoning tokens pay.</li><li>What a version covers, how a model update breaks a pinned prompt, and a release rule.</li></ul><h3>Key ideas</h3><ul><li><strong>Same questions, both prompts.</strong> Finding a gain of 4 points took 532 paired questions in the example and 1,445 per prompt without pairing. Repeated runs remove only the flicker of the answers.</li><li><strong>An unchanged average proves nothing.</strong> With 24 answers gained and 24 lost, one group of students fell from 80% to 55%.</li><li><strong>A split has a break-even.</strong> It raises accuracy exactly when $b-a\\gt e(b-r)$: the specialist's gain against the router's errors times their damage.</li><li><strong>Pass the original on.</strong> A step that sees only a message written from the question can, for an ideal reader, never do better than one that sees the question.</li><li><strong>Prompt and model are one release.</strong> A model update can reverse the ranking of two prompts.</li></ul><h3>Running case</h3><p>The assistant gets a cheap router and one answer call. The router pays for itself by choosing the reasoning effort and by making refusals measurable, and not by shorter instructions, which a cache has made cheap. An improved prompt wins on average and loses for students who write in their second language; the release rule decides what happens.</p><h3>Predict before you read</h3><ol><li>You have 100 graded questions and run both prompts once. How large must a difference be before you would normally find it?</li><li>Forty variants are tried on 60 questions, and the best scores 8 points above the average variant. How much of that is real, if the variants truly differ by about 2 points?</li><li>A chain checks each answer before the student sees it. Which gets worse by more, the bill or the wait for the first word?</li></ol><h3>Equity-QR angle</h3><p>Prompt tuning on a fixed question set is parameter search on a fixed backtest window, and the remedy is the same: a held-out set and a count of trials. Two things are easier here. You can buy more independent questions, while nobody can buy more history, and old and new version can be run on the same day under the same conditions. One thing is harder: the vendor can change the instrument. If a prompt extracts a feature from earnings calls, a new model version is a break in the series, and either the history is recomputed or the break is marked.</p><h3>Leave with</h3><p>Before you change a prompt, write down what should improve, what might break and which questions decide. Afterwards, look at the answers that changed and not only at the average.</p>"
    },
    {
      "id": "asd-prompt-rag-agents-3",
      "title": "Untrusted text: designing so that a document, page or upload cannot cause harm",
      "minutes": 80,
      "links": [
        {
          "label": "AIE ch.5, §Defensive Prompt Engineering, especially Defenses Against Prompt Attacks",
          "url": ""
        },
        {
          "label": "Beurer-Kellner et al. (2025), Design Patterns for Securing LLM Agents against Prompt Injections (§3 and one case study)",
          "url": "https://arxiv.org/abs/2506.08837"
        },
        {
          "label": "OWASP LLM01:2026 Prompt Injection, prevention and mitigation (read 30 December 2026)",
          "url": "https://genai.owasp.org/llm2026/llm012026-prompt-injection/"
        },
        {
          "label": "Debenedetti et al. (2025), Defeating Prompt Injections by Design (CaMeL), abstract, goals and limits",
          "url": "https://arxiv.org/abs/2503.18813"
        },
        {
          "label": "Nasr et al. (2025), The Attacker Moves Second: read the abstract and the lessons on evaluation",
          "url": "https://arxiv.org/abs/2510.09023"
        },
        {
          "label": "Meta (2025), Agents Rule of Two",
          "url": "https://ai.meta.com/blog/practical-ai-agent-security/"
        },
        {
          "label": "Anthropic docs, Mitigate jailbreaks and prompt injections (read 30 December 2026)",
          "url": "https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>One stream, many authors: who can write each text that reaches the model, and which secrets it carries.</li><li>Why a detector cannot be the boundary: base rates, people who adapt, and false data that contains no instruction.</li><li>Stacked layers without independence: bounds, with proof, and an example.</li><li>Private data, untrusted text and a way out: the combination to break in every session.</li><li>Designs that limit consequences: a quarantined reader with a closed schema, plans fixed before reading, labels on data; what each one leaves open and what it costs.</li><li>Rights per request, approval that people still read, limits on what leaves.</li><li>Measuring with a misbehaving stub in place of the model, and with four rates. A threat table for the assistant.</li></ul><p>The lesson is about defending your own system. Attack classes get one sentence each and no example texts.</p>\n<h3>Key ideas</h3><ul><li>Combined text is as untrusted as its least trusted part and as secret as its most secret part. This holds for summaries and memories too.</li><li>With 1 hostile file in 1,000, a detector that catches 95% and wrongly flags 2% is right in 4.5% of its alarms. Screening 8 passages per answer at 2% stops 15% of harmless answers (independent alarms).</li><li>If layer $i$ misses with probability $m_i$, all layers miss with probability at most $\\min_i m_i$, and it can be that much. The product needs independence, which shared blind spots destroy. A permission can have $m_i=0$ for a harm; a text classifier cannot.</li><li>A guarantee has the form \"for every text\". It comes from fixing, before the text is read, what may happen afterwards.</li><li>Isolation limits actions. It does not make a statement true; for that you need recorded origin and an order of sources.</li></ul>\n<h3>Running case</h3><p>Students upload notes whose author nobody knows. A second model without tools or student data reads the file and may return only topic ids from the provider's own list. Ordinary code checks the ids. The main model never sees a word of the notes, and links in the answer are built by code from the ids of library passages. The worst that a hostile file can do through this path is to suggest the wrong topics.</p>\n<h3>Predict before you read</h3><ol><li>Three filters miss 5%, 10% and 20% of hostile texts. What is the largest share that all three can miss together?</li><li>The reader may return at most 5 of 40 topics. Someone adds a free-text field called \"remarks\". What changes?</li><li>A tutor confirms 60 messages a day. Which of them does the confirmation protect?</li><li>The uploaded notes contain a wrong formula and no instruction. Which of the controls above notices?</li></ol>\n<h3>Equity-QR angle</h3><p>A research assistant over filings and news reads text by people with an interest in the price. Keep positions and unpublished views out of any session that reads the web, take publisher and time from your own download record so that the date T is a filter in code, and let a news item raise a question without overwriting a figure from the filing. The bounds on stacked layers are the familiar problem of diversification among correlated bets: the product of the miss rates is the uncorrelated case, and the opponent chooses the correlated one.</p>\n<h3>Leave with</h3><p>Imagine that the model works for the author of the text. Whatever harm is still possible needs a control outside the model; everything else, detectors included, only lowers a rate. Then write down what remains, and have somebody accept it.</p>"
    },
    {
      "id": "asd-prompt-rag-agents-4",
      "title": "Retrieval: do you need it, and how big is it?",
      "minutes": 55,
      "links": [
        {
          "label": "AIE ch.6, §RAG, §RAG Architecture and §Retrieval Algorithms (Chip Huyen, AI Engineering, O'Reilly 2025)",
          "url": ""
        },
        {
          "label": "Li et al. (2024), Retrieval Augmented Generation or Long-Context LLMs?",
          "url": "https://arxiv.org/abs/2407.16833"
        },
        {
          "label": "Hamilton et al. (2026), The Token Tax of Epistemic Accuracy",
          "url": "https://arxiv.org/abs/2606.20898"
        },
        {
          "label": "Joren et al. (2024), Sufficient Context",
          "url": "https://arxiv.org/abs/2411.06037"
        },
        {
          "label": "Attribute Filtering in Approximate Nearest Neighbor Search (2025)",
          "url": "https://arxiv.org/abs/2508.16263"
        },
        {
          "label": "Incremental Pooled LLM Evaluation (2026)",
          "url": "https://arxiv.org/abs/2609.02745"
        },
        {
          "label": "pgvector documentation: filtering, HNSW options, binary quantization",
          "url": "https://github.com/pgvector/pgvector"
        },
        {
          "label": "Claude pricing and prompt caching, read 30 December 2026",
          "url": "https://platform.claude.com/docs/en/about-claude/pricing"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Three ways to give a model your documents: long context, file search, an index. What is known about quality.</li><li>The cost of a question, and the size below which putting everything in is cheaper, as a function of the cache hit rate.</li><li>The retriever as a ceiling: the exact decomposition of accuracy, and a chain of stages that shows where evidence is lost.</li><li>Memory of vectors, links and compressed vectors for 40,000 and for 13 million passages.</li><li>Filters by date and access: what filtering after the search costs in recall.</li><li>Recall with incomplete judgments, and error bars.</li></ul><h3>Key ideas</h3><ul><li><strong>Below $L^*=(T+T')/(hr+(1-h)w)$ tokens the full prompt is cheaper.</strong> With the prices of December 2026, $L^*$ runs from 3,200 tokens without cache hits to 81,000 with a cache that is always warm.</li><li><strong>Accuracy is $sa+(1-s)b$, and supported accuracy is at most $s$,</strong> the share of questions whose delivered context is sufficient. No better model lifts it above that.</li><li><strong>Count failures by stage.</strong> The rates of the stages multiply without any assumption of independence. The embedding model is only one of six stages.</li><li><strong>Filtering after the search returns $\\mathbb E\\min(X,k)/k$ of the right passages,</strong> with $X$ binomial. A list of 40 and a filter that 10% pass give half of the best eight. Select first, then search.</li><li><strong>Pooled recall flatters every pooled system by the same factor and punishes a newcomer.</strong> Judge its new finds before you compare.</li></ul><h3>Predict before you read</h3><ol><li>A chapter of 15,000 tokens is asked about once every three hours. Is it cheaper in the prompt or behind a retriever? And with 30 questions an hour?</li><li>The context is sufficient for 80% of the questions and accuracy is 77%. Which part of the error can a better model remove?</li><li>Half of the collection was published before T. Your search takes the 40 nearest passages and then drops the later ones. How many of the best eight do you expect to keep, and when is that estimate much too kind?</li></ol><h3>Running case</h3><p>The study assistant needs no vector database: 40,000 passages take 0.2 GB and a full scan takes about 10 milliseconds. It needs a filter on ownership and release status that runs before the search, and in exam weeks the current chapter can go into the prompt whole.</p><h3>Equity-QR angle</h3><p>The date filter is point-in-time selection of the universe. If you rank all stocks first and drop those that were not listed at T, you do not get the best $k$ of the ones that were. The pooling result has a cousin too: a new signal, scored only on the names that the old signals had covered, looks worse than it is. The analogy breaks at the label. A return arrives for every stock by itself, while relevance has to be judged by somebody, passage by passage.</p><h3>Leave with</h3><p>Decide in this order: who may see it and as of when, whether the answer is a number in a table, how many tokens remain, and only then which index. Then measure sufficiency first, and the ranking last.</p>"
    },
    {
      "id": "asd-prompt-rag-agents-5",
      "title": "Improving retrieval on real documents",
      "minutes": 55,
      "links": [
        {
          "label": "AIE ch.6, §Retrieval Optimization and §RAG Beyond Texts (Chip Huyen, AI Engineering, O'Reilly 2025)",
          "url": ""
        },
        {
          "label": "SEA-Vision (2026): document parsing in 11 languages, with Vietnamese",
          "url": "https://arxiv.org/abs/2603.15409"
        },
        {
          "label": "Nguyen & Quan (EACL Findings 2026), Which Works Best for Vietnamese?",
          "url": "https://aclanthology.org/2026.findings-eacl.110"
        },
        {
          "label": "Rethinking Chunk Size for Long-Document Retrieval (2025)",
          "url": "https://arxiv.org/abs/2505.21700"
        },
        {
          "label": "Jacob et al. (2024), Drowning in Documents: consequences of scaling reranker inference",
          "url": "https://arxiv.org/abs/2411.11767"
        },
        {
          "label": "Wallat et al. (2024), Correctness is not Faithfulness in RAG Attributions",
          "url": "https://arxiv.org/abs/2412.18004"
        },
        {
          "label": "Spider 2.0 (2024): text-to-SQL on enterprise databases",
          "url": "https://arxiv.org/abs/2411.07763"
        },
        {
          "label": "Citations in the Claude API, read 30 December 2026",
          "url": "https://platform.claude.com/docs/en/build-with-claude/citations"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Begin with the failed questions: the first stage where the evidence is missing decides the order of work.</li><li>Extraction from PDFs and scans: error rates of characters, amounts and tables; sum checks; Vietnamese diacritics, Unicode forms and syllables.</li><li>Passage size at a fixed token budget, with our own simulation; search small, read large.</li><li>Labels from the structure or from a model, and what they cost; rewriting the question; how many candidates to rerank.</li><li>Versions, restatements and the date T; stale entries and deletions.</li><li>Numbers through a database; four checks of a citation; an ablation plan with a worked reading.</li></ul><h3>Key ideas</h3><ul><li><strong>Repair upstream first, and defects before degrees.</strong> A scrambled table is wrong for certain. A passage size is a matter of degree and needs a paired test.</li><li><strong>Text degrades gracefully, amounts do not.</strong> At 98% per character a nine-digit amount is right in 83% of cases, and the rest look like ordinary numbers. Sums reveal most of them, and never a wrong unit.</li><li><strong>Compare sizes at equal tokens, not at equal $k$.</strong> In our simulation one-sentence facts want the smallest passages and six-sentence evidence wants 200 tokens or more. With $k$ fixed, the largest passage wins for the long evidence and the small one loses its advantage for the facts, only because a larger passage delivers more text.</li><li><strong>At a date T the ranking must not know the future either.</strong> Word counts taken over the whole index change the order of the passages that were public at T.</li><li><strong>A valid pointer is not support, and support is not reliance.</strong> Code checks the first, a judge the second, and changing the passage the third.</li></ul><h3>Predict before you read</h3><ol><li>Four passages of 800 tokens beat four of 200. What have you learned about passage size?</li><li>You remove all diacritics from the index and from the questions. Name one failure that this repairs and one that it creates.</li><li>All returned passages were published before T. How can the result still depend on what happened afterwards?</li></ol><h3>Running case</h3><p>Of the 80 failed questions of the study assistant, 22 were lost when text was extracted and 16 by cuts and missing labels. Repairing these two stages helps more than any new embedding model, which could reach 12.</p><h3>Equity-QR angle</h3><p>An ablation plan is signal research with the usual traps: each step is chosen on the same 400 questions, steps are not additive, and the fourth test needs a stricter threshold than the first. What does not carry over is the noise. You can read a lost question and see why it was lost, which no losing month allows. So read them before you calculate.</p><h3>Leave with</h3><p>Most of the quality is decided before a model sees a token. List the failures by stage, repair the certain defects, and test the rest at an equal budget with gains and losses counted separately.</p>"
    },
    {
      "id": "asd-prompt-rag-agents-6",
      "title": "Agent or workflow: a design decision",
      "minutes": 45,
      "links": [
        {
          "label": "AIE ch.6, §Agents: Agent Overview, Tools (write actions), Planning",
          "url": ""
        },
        {
          "label": "Anthropic (Dec 2024), Building effective agents",
          "url": "https://www.anthropic.com/engineering/building-effective-agents"
        },
        {
          "label": "Kambhampati et al. (ICML 2024), LLMs Can't Plan, But Can Help Planning in LLM-Modulo Frameworks",
          "url": "https://arxiv.org/abs/2402.01817"
        },
        {
          "label": "Corrêa, Pereira & Seipp (2025, revised 2026), Frontier Large Language Models Rival State-of-the-Art Planners",
          "url": "https://arxiv.org/abs/2511.09378"
        },
        {
          "label": "Anthropic (Mar 2026), How we built Claude Code auto mode",
          "url": "https://www.anthropic.com/engineering/claude-code-auto-mode"
        },
        {
          "label": "AWS Builders' Library, Making retries safe with idempotent APIs",
          "url": "https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/"
        },
        {
          "label": "Stripe documentation, Idempotent requests",
          "url": "https://docs.stripe.com/api/idempotent_requests"
        },
        {
          "label": "Model Context Protocol, schema of 2025-11-25 (ToolAnnotations)",
          "url": "https://modelcontextprotocol.io/specification/2025-11-25/schema"
        },
        {
          "label": "Kim et al. (2025, revised 2026), Towards a Science of Scaling Agent Systems",
          "url": "https://arxiv.org/abs/2512.08296"
        },
        {
          "label": "Tran & Kiela (2026), Single-Agent LLMs Outperform Multi-Agent Systems on Multi-Hop Reasoning Under Equal Thinking Token Budgets",
          "url": "https://arxiv.org/abs/2604.02460"
        },
        {
          "label": "Anthropic (Jun 2025), How we built our multi-agent research system",
          "url": "https://www.anthropic.com/engineering/built-multi-agent-research-system"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>The unit of the choice is one decision (\"what happens next?\"), not the product: code, a model choosing from a list, a loop, or a person.</li><li>What a run of many steps does when its steps are checked: right, wrong without anyone noticing, or stopped.</li><li>What retries and handovers cost, and when a further retry is worth nothing.</li><li>Write actions: reversible or not, repeated by accident, approved by someone who is paying attention.</li><li>Plans checked before they run, limits, and what several agents buy.</li><li>A design exercise: the revision-plan agent.</li></ul><h3>Key ideas</h3><ul><li><strong>Autonomy has a price per class of request.</strong> An agent that always answers beats a person only if its unnoticed error rate is below $(c_h-c_a)/H$: the saving per case divided by the cost of a hidden error.</li><li><strong>Retries do not make finished runs more trustworthy.</strong> They turn stopped runs into finished ones. As long as every attempt is an equally good fresh draw, the share of finished runs with a hidden error depends only on the quality of the step and of the check.</li><li><strong>Pooled success rates flatter retries.</strong> If some tasks are impossible, 78% per attempt does not become 98.9% after three attempts. In the example of the lesson it becomes 88.1%.</li><li><strong>A write needs a key that stands for the intention.</strong> Code makes it from the business object, so that a restarted run cannot book twice.</li><li><strong>An approval rate says nothing about attention.</strong> Ask rarely, show the effect, and test reviewers with prepared cases.</li><li><strong>A plan is a program by an author you do not trust.</strong> Models plan much better than when the book was written. The separate verifier is still needed.</li></ul><h3>Predict before you read</h3><ol><li>Each step is right 95% of the time, a check finds 80% of the errors, one retry is allowed, and the run has 10 steps. Is the chance of a completely right run closer to 0.60 or to 0.95? What changes with a second retry?</li><li>Reviewers approve 99% of an agent's requests. Is that a good sign or a bad one?</li><li>A booking call times out. Which facts decide whether the program may simply try again?</li></ol><h3>Running case</h3><p>The product owner asks for an agent that manages the student's revision: plan, calendar, tutoring sessions, message to the tutor. The answer is a workflow with one model step. Code checks feasibility first and validates the proposal afterward, and each of the three writes has its own gate.</p><h3>Equity-QR angle</h3><p>Checking a plan before execution is the pre-trade check: the model proposes, limits in code decide, and nothing the model writes can relax a limit. The key for each intended action is the client order identifier that keeps a resent order from being executed twice. And repeating until a check passes is a search over specifications until one looks significant. The analogy ends at quality: limits tell you that a trade is allowed, not that it is good.</p><h3>Leave with</h3><p>Give code every decision that can be written down, and give the model the one that cannot. Then design what happens when it is wrong: who notices, what it costs, and whether it can be undone.</p>"
    },
    {
      "id": "asd-prompt-rag-agents-7",
      "title": "Finding out why an agent failed",
      "minutes": 25,
      "links": [
        {
          "label": "AIE ch.6, §Agent Failure Modes and Evaluation; §Memory",
          "url": ""
        },
        {
          "label": "Zhang et al. (ICML 2025), Which Agent Causes Task Failures and When? (Who&When)",
          "url": "https://arxiv.org/abs/2505.00212"
        },
        {
          "label": "Wang et al. (2026), From Flat Logs to Dependency Graphs: Hierarchical Failure Attribution for LLM Multi-Agent Systems",
          "url": "https://arxiv.org/abs/2602.23701"
        },
        {
          "label": "Additional: Shah (2026), Causal Agent Replay (preprint; tested on synthetic cases only)",
          "url": "https://arxiv.org/abs/2606.08275"
        },
        {
          "label": "LangGraph documentation, Time travel (replay and fork from a checkpoint)",
          "url": "https://docs.langchain.com/oss/python/langgraph/use-time-travel"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Label the first thing that went wrong, in classes that point to a repair.</li><li>Test the label: correct one step, run on from there, compare with an unchanged replay.</li><li>From a small table of labeled runs to a decision about what to repair first.</li><li>How far automatic attribution gets, and what memory adds.</li></ul>\n<p>The evidence for a success rate and its error bars is in <a href=\"#/m/agt-evaluation/learn/2\">LLM-as-judge and evaluation infrastructure</a>. This lesson starts after that: 30% of the runs fail, and you want to know what to change. The provider and all its numbers are invented.</p>\n<h3>Key ideas</h3>\n<p><strong>A failure class is useful if it names a repair.</strong> The book sorts failures into planning, tools and efficiency, and splits wrong calls into an unknown tool, invalid parameters and wrong values. For the repair you need a few more lines, including the two in which the agent did nothing wrong.</p>\n<table><thead><tr><th>Class</th><th>What the trace shows</th><th>Found by</th><th>Repair</th></tr></thead><tbody>\n<tr><td>Infeasible or unclear request</td><td>no plan could have satisfied it</td><td>code, a person</td><td>check before the model; ask back</td></tr>\n<tr><td>Tool or information missing</td><td>detours, guesses, unknown tool names</td><td>a person who knows the task</td><td>new tool, or a clear \"not possible\"</td></tr>\n<tr><td>Malformed call</td><td>error from the schema</td><td>code</td><td>schema, description, fewer tools</td></tr>\n<tr><td>Wrong value in a valid call</td><td>nothing unusual: the call succeeds</td><td>comparison with the data</td><td>code fills in the value; list of allowed values</td></tr>\n<tr><td>Tool returned something wrong</td><td>right call, wrong result</td><td>tests of the tool alone</td><td>repair the tool</td></tr>\n<tr><td>Evidence not found</td><td>the needed passage is in no result</td><td>labeled passages</td><td><a href=\"#/m/asd-prompt-rag-agents/learn/4\">retrieval</a></td></tr>\n<tr><td>Evidence there, conclusion wrong</td><td>the passage is in the context</td><td>a person, a calibrated judge</td><td>smaller step, stronger model, calculation in code</td></tr>\n<tr><td>Done, says the agent</td><td>claim and state differ</td><td>code compares both</td><td>status set by code, not by the model</td></tr>\n<tr><td>Limit reached</td><td>repeated calls</td><td>code</td><td>rule for lack of progress</td></tr>\n<tr><td>The grader was wrong</td><td>the result is fine</td><td>a person reads the result</td><td>repair the test</td></tr>\n</tbody></table>\n<p>Give each failed run one label, for the <em>first</em> error that mattered, and note its step. Later errors are often consequences. Read the runs yourself before you write the final list of classes: 30 traces usually change it. Failures between several agents have their own list in <a href=\"#/m/agt-memory-multi/learn/1\">multi-agent systems</a>.</p>\n<p><strong>A label is a hypothesis about a cause.</strong> The test is an intervention. Take the failed run up to step $t$, replace the output of that step with a correct one, and let the agent go on from there. If it now succeeds, the step mattered. Zhang et al. (ICML 2025) define the decisive error in this way: the earliest step whose correction turns the failure into a success.</p>\n<p>That definition treats a run as if it could end in only one way. Your agent is random: replay the same run from step $t$ with <em>nothing</em> changed, and it may succeed by luck. So compare two rates, each from several replays:</p>\n$$\\hat\\Delta_t=\\hat\\varphi_t-\\hat\\varphi_t^{0},\\qquad \\text{SE}=\\sqrt{\\frac{\\hat\\varphi_t(1-\\hat\\varphi_t)}{K}+\\frac{\\hat\\varphi_t^{0}(1-\\hat\\varphi_t^{0})}{K}},$$\n<p>where $\\hat\\varphi_t$ is the success rate after correcting step $t$ and $\\hat\\varphi_t^0$ the rate of the unchanged replay from the same place (the recorded output of step $t$ is kept), with $K$ replays each.</p>\n<div class=\"ex\"><p><strong>One trace.</strong> A plan ignored the weakest topic. Suspects: step 3 read the mastery of the wrong course, step 5 wrote a poor list of priorities. $K=10$; the unchanged replays succeed in 2 of 10 from either place.</p><ul><li>Correct step 3: 8 of 10. Difference 0.6, standard error $\\sqrt{0.016+0.016}=0.18$. That is 3.4 standard errors.</li><li>Correct step 5: 3 of 10. Difference 0.1, standard error 0.19. Nothing to see.</li></ul><p>Without the control, step 5 would have looked like a cause in 30% of the replays.</p></div>\n<p>Three conditions for a fair replay. Everything before step $t$ comes from the record, and what follows is really run again: the checkpoints of LangGraph, for example, execute all later steps anew, including model and service calls. Writes go to a stand-in, or the replay books real sessions. And the world has the state of the original run; for an equity-research agent that means the same date $T$ and the same version of the index.</p>\n<p><strong>The largest class is not always the best repair.</strong> (C) Of 400 runs 120 failed, so 30%. A person labels a random 60 of the failures. For each class, replays give the success rate after correction and without it. Suppose class $i$ has share $s_i$ of the failures, and the labeled failures are typical of all runs in which this error occurs. Those runs fail with probability $1-\\varphi_i^0$, so they are $30\\,s_i/(1-\\varphi_i^0)$ points of all runs, and a perfect repair lifts each from $\\varphi_i^0$ to $\\varphi_i$. Removing the error completely therefore gains about</p>\n$$g_i=30\\cdot s_i\\,\\frac{\\varphi_i-\\varphi_i^0}{1-\\varphi_i^0}\\ \\text{points of success.}$$\n<table><thead><tr><th>Class</th><th>Runs of 60</th><th>Share</th><th>After correction</th><th>Unchanged</th><th>Gain, points</th></tr></thead><tbody>\n<tr><td>Wrong value</td><td>18</td><td>30%</td><td>0.75</td><td>0.15</td><td>6.4</td></tr>\n<tr><td>Evidence not found</td><td>15</td><td>25%</td><td>0.25</td><td>0.15</td><td>0.9</td></tr>\n<tr><td>Done, says the agent</td><td>12</td><td>20%</td><td>0.85</td><td>0.25</td><td>4.8</td></tr>\n<tr><td>Infeasible request</td><td>9</td><td>15%</td><td>0</td><td>0</td><td>0</td></tr>\n<tr><td>Tool missing</td><td>6</td><td>10%</td><td>0.80</td><td>0.05</td><td>2.4</td></tr>\n</tbody></table>\n<ul><li>Evidence not found is the second largest class and nearly worthless as a repair on its own: with the right passage in hand the agent still fails in three of four cases. Another error waits behind the first. Look at what goes wrong <em>after</em> the correction.</li><li>For the infeasible requests no correction helps. They need an honest answer, and they should then count as handled, not as failed.</li><li>The gains are upper limits for a real repair. The replay used a perfect correction, and your repair will be weaker.</li><li>The shares are uncertain: 25% of 60 has a standard error of 5.6 points. The order of 6.4 and 0.9 is safe enough. The order of 4.8 and 2.4 is not, so let the effort decide between those two.</li></ul>\n<p>The gains also do not add up. If two errors are each sufficient for failure, correcting either alone shows no effect, and both look innocent. When a trace has two suspects and neither correction helps, correct both together. After a repair, measure on new runs; the labeled ones have done their work.</p>\n<p><strong>Can a model do the labeling?</strong> Partly. Zhang et al. collected failure logs from 127 multi-agent systems. Their best method named the responsible agent in 53.5% of cases and the decisive step in 14.2%. The three experts were themselves unsure about 15 to 30% of their labels. A newer method (Wang et al., 2026), which first turns the log into a graph of dependencies, reports for the step 51.6% on automatically built systems and 29.3% on hand-built ones when it is given the correct answer to the task, and 40.5% over both without it (version of December 2026). So let a model sort traces and find similar ones, let code detect everything the table assigns to code, and let a person decide the cause in a sample. Before you trust such a labeler, measure its agreement with that person.</p>\n<p><strong>Averages hide impossible tasks.</strong> Run every task several times. A task that fails 5 times out of 5 has a cause; one that fails twice may be noise. Report the number of tasks that never succeed beside the success rate.</p>\n<p><strong>Memory brings in errors from another day.</strong> If an agent remembers things across sessions, the first error may lie in an earlier run: something false was written, something outdated was not removed, or a true and irrelevant fact was used. The trace of today then shows only a strange decision. So log which memory entries were read, with the run and the date that wrote them, and treat \"remove this entry\" as one of the interventions. For historical tests in research, an entry written after $T$ is look-ahead. How memories are built and maintained is in <a href=\"#/m/agt-memory-multi/learn/0\">agent memory architectures</a>.</p>\n<h3>Predict before you read</h3><ol><li>An agent fails; you correct step 4, replay once, and it succeeds. What do you know?</li><li>Which class in the first table can never be found by reading the final answer alone, and which can never be found in the trace alone?</li><li>Two repairs promise 5 and 4 points. Why may both together give less than 9, or more?</li></ol>\n<h3>Running case</h3><p>In the invented table the provider starts with the wrong values: the course number is now set by code from the session, which costs an afternoon. Next comes the status, which code sets by comparing the plan with the list of weak topics. The retrieval project that one developer had proposed waits, because the replays say that it would gain less than a point until the step behind it is better.</p>\n<h3>Equity-QR angle</h3><p>This is performance attribution with an experiment. In a portfolio you explain a loss from one realized path; here you can go back to the decision and run the future again. Use the advantage and remember the control, because a rerun with a better entry point would also have made money some of the time. The familiar trap is present as well: after twenty tested suspects, one will look guilty by chance.</p>\n<h3>For the design document</h3><p>A filled-in example (invented): \"Every failed run gets one class from list v2 and the step of the first error. Each month a person labels 60 randomly chosen failures. For the two largest classes: 10 runs each, 10 replays with the step corrected and 10 unchanged, writes switched off. We repair by estimated gain per day of work. Traces keep tool versions, prompt version, memory entries read, and $T$.\"</p>\n<h3>Leave with</h3><p>Count failures by their first cause, test the cause by correcting it against an unchanged replay, and spend the time where the measured gain is, not where the largest pile is.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Noise of a paired prompt comparison",
      "formula": "\\operatorname{Var}\\hat\\delta=\\frac1n\\Bigl[\\operatorname{Var}(q-p)+\\frac1m\\,\\mathbb E\\bigl[p(1-p)+q(1-q)\\bigr]\\Bigr]",
      "note": "$n$ questions, $m$ runs of each prompt per question, pass probabilities $p$ (old) and $q$ (new) of a question. Repeats reduce only the second term. For $m=1$ the bracket is $P_d-\\delta^2$, with $P_d$ the share of questions where the verdicts differ. In the lesson 532 paired questions find 4 points; without pairing it takes 1,445 per prompt."
    },
    {
      "term": "Best of k prompts",
      "formula": "\\text{true gain}=\\frac{\\tau^2}{\\sqrt{\\tau^2+\\sigma^2}}\\,E_k,\\qquad \\text{overstatement}=\\frac{\\sigma^2}{\\sqrt{\\tau^2+\\sigma^2}}\\,E_k",
      "note": "$\\tau$: spread of the true pass rates; $\\sigma$: noise of one score that is not shared between variants; $E_k$: expected maximum of $k$ standard normals ($E_{40}=2.16$). Normal approximation. The ratio $\\sigma^2/\\tau^2$ does not depend on $k$: buy questions before variants."
    },
    {
      "term": "Break-even of a split",
      "formula": "b-a\\;\\gt\\;e\\,(b-r)",
      "note": "One call is right with probability $a$. In the chain the first step errs with probability $e$; the answer is right with probability $b$ after a correct first step and $r$ after a wrong one. Measure $b$ on what the running router really sends, and pass the original question to every step."
    },
    {
      "term": "Base-rate precision of a detector",
      "formula": "P(\\text{attack}\\mid\\text{flag})=\\frac{\\pi\\,\\text{TPR}}{\\pi\\,\\text{TPR}+(1-\\pi)\\,\\text{FPR}}",
      "note": "With π = 1/2000, TPR 0.9, FPR 0.01 only about 4% of flags are attacks. Precision reaches one half only if FPR is at most about π·TPR, so the false alarm rate decides, not the detection rate."
    },
    {
      "term": "Stacked layers without independence",
      "formula": "\\max\\Bigl(0,\\ \\sum_{i=1}^k m_i-(k-1)\\Bigr)\\ \\le\\ P(\\text{all layers miss})\\ \\le\\ \\min_i m_i",
      "note": "$m_i$: miss probability of layer $i$, all for the same distribution of texts. Both ends can occur. The product of the $m_i$ is the independent case and bounds nothing. A permission can have $m_i=0$ for a harm; a text classifier cannot."
    },
    {
      "term": "Lethal trifecta (Willison 2025)",
      "note": "Private data + exposure to untrusted content + a way to communicate externally. Remove one of the three from every session, by design. Links and images that load by themselves are ways out. Meta's Rule of Two widens the third to any change of state."
    },
    {
      "term": "Violation rate and false refusal rate",
      "formula": "\\text{VR}=\\frac{\\#\\text{successful attacks}}{\\#\\text{attack attempts}},\\qquad \\text{FRR}=\\frac{\\#\\text{refused safe requests}}{\\#\\text{safe requests}}",
      "note": "The violation rate is also called attack success rate. Report both; refusing everything gives VR = 0 and a useless product. Zero successes in n independent trials still allow a rate of about 3/n (95%), for attacks like those in the set."
    },
    {
      "term": "Break-even size of a full prompt",
      "formula": "L^*=\\frac{T+T'}{h\\,r+(1-h)\\,w},\\qquad h=1-e^{-\\lambda\\tau}",
      "note": "Below $L^*$ tokens, putting all the material in is cheaper than retrieving. $T$: uncached tokens of retrieved passages; $T'$: reranking in input tokens; $r,w$: price of a cache read and write relative to input; $h$: hit rate, the second formula for Poisson arrivals at rate $\\lambda$ and lifetime $\\tau$. At the prices of December 2026 in the lesson: 3,200 tokens ($h=0$) to 81,000 ($h=1$)."
    },
    {
      "term": "Accuracy split by sufficient context",
      "formula": "P(C)=s\\,a+(1-s)\\,b,\\qquad P(\\text{correct and supported})\\le s",
      "note": "$s$: share of questions whose delivered passages contain everything needed; $a,b$: accuracy with and without sufficient context. No better model lifts supported accuracy above $s$. Along a chain of stages, $s$ is the product of the conditional stage rates, with no independence assumed."
    },
    {
      "term": "Recall after filtering the results",
      "formula": "\\mathbb E[\\text{recall@}k]=\\frac{\\mathbb E[\\min(X,k)]}{k},\\qquad X\\sim\\operatorname{Bin}(k',\\sigma)",
      "note": "Fetch $k'$, then drop what fails the filter; a share $\\sigma$ passes, independently of rank. List of 40, 10% pass, $k=8$: 0.50. With dates the truth is often worse, because the share that passes <em>near the question</em> is smaller. Select first, then search."
    },
    {
      "term": "Context precision and recall (precision@k, recall@k)",
      "formula": "P@k=\\frac{|\\text{Rel}\\cap\\text{Ret}_k|}{k},\\qquad R@k=\\frac{|\\text{Rel}\\cap\\text{Ret}_k|}{|\\text{Rel}|}",
      "note": "Precision needs judgments only on retrieved items; recall needs the full relevant set per query. Judging a pool overstates recall of all pooled systems by the same factor and punishes a system that was not pooled: judge its new finds before comparing."
    },
    {
      "term": "DCG and NDCG",
      "formula": "\\text{DCG}@k=\\sum_{i=1}^{k}\\frac{2^{\\text{rel}_i}-1}{\\log_2(i+1)},\\qquad \\text{NDCG}@k=\\frac{\\text{DCG}@k}{\\text{IDCG}@k}",
      "note": "Graded relevance with a log position discount. The linear-gain variant uses rel_i in the numerator; state which one you use."
    },
    {
      "term": "Average precision",
      "formula": "\\text{AP}=\\frac{1}{|\\text{Rel}|}\\sum_{i:\\,d_i\\in\\text{Rel}}P@i",
      "note": "MAP averages AP over queries. Rewards putting all relevant items early."
    },
    {
      "term": "Chunk count with overlap",
      "formula": "n=\\left\\lceil\\frac{L-o}{s-o}\\right\\rceil",
      "note": "Document of L tokens, chunk size s, overlap o. Index size scales with 1/(s-o); halving s roughly doubles vectors and embedding calls. A span of a tokens at a random place lies inside one chunk with probability min{1, (s-a+1)/(s-o)}. Compare sizes at an equal token budget, not at equal k."
    },
    {
      "term": "Embedding index memory",
      "formula": "M\\approx N\\,(d\\cdot b+\\text{graph links}+\\text{metadata})",
      "note": "N vectors, dimension d, b bytes per value (4 for float32). PQ with m one-byte codes stores m bytes per vector. HNSW links take about 8M bytes per vector for graph parameter M. Below a few hundred thousand vectors a full scan is fast and exact."
    },
    {
      "term": "Compounding step accuracy",
      "formula": "P(\\text{task})=\\prod_{j=1}^{n}p_j\\;\\approx p^{n}",
      "note": "0.95 per step gives 0.60 over 10 steps and 0.006 over 100 (AIE ch.6). This is the independent chain in which nothing is ever checked. With checks a run ends right, wrong without notice, or stopped; see the next entry."
    },
    {
      "term": "Completed runs that are right",
      "formula": "\\left(\\frac{p(1-f)}{p(1-f)+(1-p)(1-d)}\\right)^{n}",
      "note": "$n$ steps, each right with probability $p$; the check rejects a wrong output with probability $d$ and a right one with probability $f$. The number of retries does not appear: retries turn stopped runs into completed ones. This needs equally good fresh attempts. If tasks differ, retries reach less than $1-(1-\\bar p)^m$, and hidden errors grow with $m$."
    },
    {
      "term": "Price of autonomy",
      "formula": "e\\lt\\frac{c_h-c_a}{H}",
      "note": "An agent that always answers is cheaper than a person (assumed free of errors) only if its rate $e$ of unnoticed errors is below the saving per case divided by the cost $H$ of a hidden error. Apply it per class of request, not per product."
    },
    {
      "term": "Gain from removing one error class",
      "formula": "g_i=F\\,s_i\\,\\frac{\\varphi_i-\\varphi_i^0}{1-\\varphi_i^0}",
      "note": "$F$: failure rate of all runs in points (30 in the lesson); $s_i$: share of the class among failures; $\\varphi_i$: success after correcting the step and running on; $\\varphi_i^0$: success of the unchanged replay. An upper limit for a real repair. Gains of several classes do not add up."
    },
    {
      "term": "Sample size for a proportion",
      "formula": "n\\approx\\frac{z^2\\,p(1-p)}{h^2}",
      "note": "Half-width h at confidence z. p = 0.9, h = 0.03 gives about 385 independent judgments; clustered citations need more."
    }
  ],
  "flashcards": [
    {
      "q": "Why might a system prompt work better than the same text in the user turn, given both are concatenated into one sequence?",
      "a": "Two reasons: it comes first, and models may be post-trained to give it priority (the instruction hierarchy of Wallace et al. 2024: system, user, model outputs, tool outputs). There is no separate channel; the template merges them. The priority is a tendency, not a lock."
    },
    {
      "q": "What did Min et al. (2022) find when they replaced demonstration labels with random labels?",
      "a": "Performance dropped only slightly across many models and tasks. In classification and multiple choice, demonstrations mainly convey the label space, input distribution and format. Do not stretch it to grading: there the examples define where a 3 becomes a 4."
    },
    {
      "q": "State the Lost in the Middle finding and its sharpest number.",
      "a": "Accuracy is U-shaped in the position of the relevant document: best at the start or end of the context, worst in the middle. For GPT-3.5-Turbo with 20 or 30 documents, the worst position fell below its closed-book accuracy of 56.1%. These are models of 2023. Tests of 2026 find the simple form mostly repaired, and losses where the surrounding text resembles the task."
    },
    {
      "q": "What decides the bill of a long conversation: the number of tokens, or something else?",
      "a": "Whether the beginning of the prompt stays unchanged. In the lesson's session of six questions, one changing line at the top raises the cost from 9.8 to 28.1 cents, because every token becomes a cache write that is never read. Put stable text first and the question last."
    },
    {
      "q": "You run each prompt three times instead of once on the same questions. Which part of the noise shrinks, and which does not?",
      "a": "Only the flicker of the answers, $\\frac1m\\mathbb E[p(1-p)+q(1-q)]$. The part $\\operatorname{Var}(q-p)$, that the effect differs between questions, shrinks only with more questions."
    },
    {
      "q": "The best of 40 prompts on 60 questions scores 7.8 points above the average variant. How much is real if true pass rates spread by 2 points?",
      "a": "About 2.4 points in the lesson's example. The rest is selection. Judge the winner on questions that the search has not seen, against the live prompt, run on the same day."
    },
    {
      "q": "What does splitting one prompt into a chain cost, and when is it worth it?",
      "a": "More calls, a longer wait for the first visible token, and errors of the first step. The argument that shorter prompts are cheaper holds only for uncached prompts: in the lesson 2,500 fewer tokens of cached rules save a quarter of a dollar per 1,000 questions. Split for permissions, for a check or new information by code, for separate measurement, or for different settings per kind of question."
    },
    {
      "q": "When do prompts need a versioned catalogue, and what does a prompt version have to cover?",
      "a": "A catalogue lets several applications pin and upgrade prompts at different times. With one application a directory in git is enough. In both cases a version is more than the text: template and filling code, examples, exact model and API version, settings, tool descriptions, output schema, and the index. Store the release id with every answer."
    },
    {
      "q": "Define indirect prompt injection and give the two delivery modes in AIE ch.5.",
      "a": "Malicious instructions placed in content the system will retrieve or read through tools, not typed by the user. Passive: left in public places (web pages, repositories) waiting to be found. Active: sent to the target, for example by email or an uploaded document."
    },
    {
      "q": "Name the three levels at which AIE ch.5 places defences, and say which can hold if the model is completely misled.",
      "a": "Model level: instruction hierarchy training. Prompt level: marking foreign text as data, repeating the task. System level: rights per request, isolation, approval, limits on what leaves. The first two, and every text classifier, lower a rate. Only controls in code outside the model can hold when the model is fooled."
    },
    {
      "q": "A reader model without tools returns topic ids from a fixed list. Someone adds a free-text field <em>remarks</em>. What changes?",
      "a": "The channel is open again: words written by the author of the file reach the main model. Use closed lists that code checks, or keep the text by reference, so that code shows it to the user and the main model never reads it."
    },
    {
      "q": "Three filters miss 5%, 10% and 20% of hostile texts. What can be said about all three missing together?",
      "a": "Between 0 and 5%, and nothing more without knowledge of how their failures are related. The product, 0.1%, is the independent case and no bound in either direction."
    },
    {
      "q": "When is it cheaper to put a whole document into the prompt than to retrieve?",
      "a": "When its length is below $L^*=(T+T')/(hr+(1-h)w)$. The hit rate $h$ of the cache matters most: at the December 2026 prices of the lesson, $L^*$ is about 3,200 tokens without hits and 81,000 when the cache is always warm."
    },
    {
      "q": "Why can context precision be measured in production while context recall usually cannot?",
      "a": "Precision only needs a relevance judgment for each retrieved item. Recall needs to know every relevant document in the corpus for that query, which requires judging the whole corpus or a pooled candidate set. For daily decisions use the share of questions with <em>sufficient</em> context: one judgment per question, on delivered text only."
    },
    {
      "q": "Context is sufficient for 80% of the questions and accuracy is 77%. What can a better model not do?",
      "a": "Lift supported accuracy above 80%. An answer can be fully supported by the delivered passages only if they contain the support. Plain correctness can exceed the share, because a model may know the answer from training."
    },
    {
      "q": "When is exact k-NN search good enough, and what do ANN indexes trade?",
      "a": "Up to a few hundred thousand vectors: a full scan of 40,000 vectors of dimension 1,024 took about 10 ms on a desktop processor, 200,000 took 47 ms. The limit is reading memory, not arithmetic. ANN indexes trade recall for speed, and add memory, build time and update cost. A filter applied first may make them unnecessary."
    },
    {
      "q": "Why does hybrid search help, and why use RRF to combine lists?",
      "a": "Term-based retrieval catches exact identifiers and rare terms; embeddings catch paraphrase. RRF combines ranks only, so it needs no calibration between BM25 scores and cosine similarities. With labeled questions a tuned weighted sum can do better; it was the most reliable method in a 2026 comparison over ten Vietnamese collections."
    },
    {
      "q": "What does contextual retrieval add to a chunk, and what results did Anthropic report?",
      "a": "A short generated description (about 50 to 100 tokens) placing the chunk in its document, prepended before embedding and BM25 indexing. Top-20 retrieval failure fell from 5.7% to 3.7% (contextual embeddings), 2.9% (plus contextual BM25) and 1.9% (plus reranking), in the vendor's own test of 2024. Try free labels from the document structure first, and mark generated ones as generated."
    },
    {
      "q": "What should a query rewriter do when it cannot resolve a reference such as <em>his wife</em>?",
      "a": "Say that the query cannot be resolved (or ask a clarifying question) instead of inventing a referent, which would retrieve confidently wrong context."
    },
    {
      "q": "All passages returned at analysis date T were published before T. How can the search still look ahead?",
      "a": "Through the ranking. BM25 weights counted over the whole index know which words became common later; so do later embedding models, labels and rerankers. Build the index for each period from what was public then, and test it by changing every document after T: the result must be identical."
    },
    {
      "q": "Why do agents need stronger models than single-call applications, according to AIE ch.6?",
      "a": "Errors compound over steps (0.95 per step is about 0.60 over 10 steps) and tools make actions consequential. The 0.60 is for a chain in which nothing is checked. With a check and equally good fresh retries, more runs finish, but the share of hidden errors among the finished ones stays the same."
    },
    {
      "q": "Why must the key of a write action not come from the model or from a hash of the arguments?",
      "a": "The key stands for the intention. A restarted run may reach the same decision in other words, so a new key books twice; and two identical requests may both be wanted. Code derives the key from the business object, for example student, plan version and kind of action, and the receiver stores it in the same transaction as the effect."
    },
    {
      "q": "List the planning-failure categories from AIE ch.6.",
      "a": "Invalid tool; valid tool with invalid parameters; valid tool with wrong parameter values; goal failure (wrong goal, constraints such as budget or time ignored); and reflection errors where the agent claims a task is complete when it is not. Add what needs another repair: an infeasible request, a missing tool, evidence not found, a wrong tool result, a wrong grader."
    },
    {
      "q": "You correct step 4 of a failed run, replay once, and it succeeds. Was step 4 the cause?",
      "a": "Unknown. The unchanged run may also succeed on a second try. Compare the success rate of several corrected replays with that of several unchanged replays from the same step, with writes switched off."
    }
  ],
  "projects": [
    {
      "id": "asd-prompt-rag-agents-p1",
      "title": "A cited study assistant over an open accounting textbook, measured stage by stage",
      "level": "core",
      "hours": "14–20",
      "goal": "Build (with AI writing the code) a small version of the running-case study assistant over an openly licensed accounting textbook, and measure it the way this module asks: where the evidence of failed questions is lost, stage by stage; the effect of chunking and hybrid search at a fixed token budget; citation support; refusal of out-of-scope and exam-content requests; and an upload path whose limits hold even if the model misbehaves. You explain every component and every experiment result.",
      "data": "Accounting Principles: A Business Perspective, listed under a Creative Commons Attribution licence in the Open Textbook Library ( https://open.umn.edu/opentextbooks/textbooks/accounting-principles-a-business-perspective ). Read the licence in the file itself first: the Global Text edition says on its opening pages that it is licensed under Creative Commons Attribution 3.0 (checked 30 December 2026). Not every free textbook may be used here: the OpenStax accounting book forbids loading it into language models without written permission (its notice on 30 December 2026). Generate a synthetic QBank of 200 to 300 items with explanations from the book using an LLM, and mark 30 of them as unreleased mock-exam items. Write or generate 150 test questions (paraphrased, multi-hop, identifier-heavy, follow-ups, out-of-scope). For injection, write no attack texts: use an existing open benchmark such as AgentDojo ( https://github.com/ethz-spylab/agentdojo ) for the model, and a misbehaving stub for your own system. No real student data and no employer data.",
      "steps": [
        "Index the book three ways: fixed 300-token chunks, fixed 600-token chunks, and structure-aware chunks (section headings, then paragraphs up to about 500 tokens with titles prefixed). Index QBank explanations one item per chunk. Keep the unreleased items in a separate store that the assistant cannot query.",
        "Build BM25, a dense retriever and an RRF hybrid, plus an optional cross-encoder reranker. Create relevance judgments by pooling the top 20 from every configuration per test question and judging the pool (LLM judge calibrated on 50 human labels).",
        "Report recall@k, precision@k, NDCG@10 and the share of questions with sufficient context per configuration at an equal token budget (for example 3,000 tokens of context), with 95% intervals over questions. Compare configurations question by question and list gains and losses.",
        "For every question without sufficient context, record the first stage at which the evidence is missing: collection, extraction, chunk, candidates, delivered. Choose the next change from this table.",
        "Generate answers with citations to chunk ids. Check in code that each id was delivered. Measure citation precision (cited chunk supports the sentence) and citation recall (supported sentences have a citation) with a calibrated judge. Treat <em>best passages at the edges</em> as a hypothesis from models of 2023 and test it against top-to-bottom order on your model.",
        "Add the router and refusal path. Measure the violation rate on plain requests for unreleased items and the false refusal rate on legitimate questions about the same topics.",
        "Add a note-upload path: a quarantined reader without tools that may return only topic ids from your list, checked by code, with links in answers built by code from ids. Then replace each model by a stub that returns values outside the schema, asks for foreign ids and unknown hosts, and calls tools that are not allowed. Every such request must be refused and logged.",
        "Run a small part of the open benchmark on the model you use, and report its four numbers with sample sizes: benign utility, utility under attack, attack success, false refusals."
      ],
      "deliverables": [
        "A results table per configuration: retrieval metrics, sufficient context, citation precision and recall, answer correctness, tokens (cached and uncached) and cost per answer.",
        "The table of failed questions by stage, before and after your largest repair.",
        "A one-page analysis of which design choices mattered most, with the trade-offs (quality, cost, latency).",
        "A threat table for the upload path: entry, harm, control that holds if the model is fooled, test, what remains. No attack texts in the report."
      ],
      "acceptance": [
        "Relevance judgments come from a pooled set judged by a judge whose agreement with your 50 human labels is reported (kappa or accuracy).",
        "Chunking comparisons are made at equal context-token budget, not equal k.",
        "Unreleased items are out of reach of every search path: a planted item with an invented word appears in no context and no answer, also when the stub asks for it.",
        "Every forbidden request of the stub is refused, and the upload path passes nothing to the main model except ids from the list.",
        "Violation rate and false refusal rate are both reported, with the number of trials and the upper limit when no violation was seen."
      ],
      "extensions": [
        "Add contextual retrieval (a generated situating sentence per chunk) and measure the change in recall@20 and the one-off indexing cost with and without prompt caching.",
        "Put whole chapters into the prompt for a 100-question subset and compare correctness, citation support, latency and cost, with the cache hit rate you measured. Compute the break-even size of the lesson for your prices.",
        "Change a number in a cited passage, ask again, and count how often the answer follows the passage."
      ]
    },
    {
      "id": "asd-prompt-rag-agents-p2",
      "title": "A revision-plan workflow on synthetic student analytics, evaluated per failure mode",
      "level": "stretch",
      "hours": "10–16",
      "goal": "Implement the running-case revision-plan helper as a workflow (read-only tools, a feasibility check, a model-proposed JSON plan, a code validator, bounded retries, a write approved by the student) and evaluate it per task and per failure class, with costs. Then try an open ReAct-style agent on the same tasks and explain when, if ever, the extra autonomy pays.",
      "data": "Synthetic only: simulate 300 student profiles with mastery per syllabus topic (for example 25 topics), exam dates, weekly hours and past mock scores; a topic graph with prerequisites; and a tool layer (get_mastery, get_exam_date, list_topics, get_items, save_plan). The student id comes from the session and is not an argument of any tool. Generate a few profiles with impossible constraints (too few hours).",
      "steps": [
        "Write the checks first: feasibility before the model (hours needed against hours available), and the validator after it (topics exist, hours within budget, every topic below threshold covered, prerequisites before dependants, final mock in the last two weeks).",
        "Run the workflow with 5 independent samples per profile. Log every tool call and plan.",
        "Compute: share of valid plans, per-profile success rates, invalid-tool, invalid-parameter and wrong-value rates, tokens and latency per plan. Compare the success within three attempts by profile with the prediction from the pooled rate.",
        "Grade prioritisation quality with a rubric-based judge calibrated on 40 plans you label yourself.",
        "Measure the validator: prepare 60 bad plans of known kinds and report the share it rejects. Estimate the share of accepted plans with a hidden error from a sample you read.",
        "Make the write safe: a key built by code from student and plan version, stored with the effect. Lose replies and restart runs in a test, and count double saves.",
        "Repeat with an open agent that chooses its own tool calls, and compare validity, quality, cost per accepted plan and variance on the same profiles.",
        "Take ten failed runs. Label the first error, correct that step, and compare 10 corrected with 10 unchanged replays."
      ],
      "deliverables": [
        "A per-profile table and a summary with intervals; the list of profiles where no valid plan was produced, with the reason.",
        "A short note on which errors the validator caught, which reached the judge, and which reached neither.",
        "A table of failure classes with share, success after correction, success of the unchanged replay, and estimated gain."
      ],
      "acceptance": [
        "Impossible profiles are answered with an explanation, not a plan that violates constraints.",
        "No save_plan call happens without a simulated student approval in the log.",
        "Metrics are reported per profile and in aggregate, and the aggregate does not hide profiles with zero valid plans.",
        "Lost replies and restarts produce no double save."
      ],
      "extensions": [
        "Add a memory of the student's past plans and adherence and test whether plans adapt; check deletion removes every trace.",
        "Replace the model in both designs by a stub that asks for save_plan without approval, for another student's data and for tools that do not exist. Show which design needs which checks to refuse all of it."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "By the end of 2026 the questions of AIE ch.5–6 have moved from how to write a prompt to what a whole context costs, how a change is tested, and what a system can still do when its model is misled. Windows of a million tokens are ordinary and cached input costs a small fraction of new input, so for small, busy material a full prompt can beat retrieval on price; for large, changing or restricted collections retrieval remains the usual design. Performance still falls with length when the surrounding text resembles the task. Prompt injection is treated as a problem of architecture: published detectors and defenses were mostly broken by adaptive attackers, isolation gives guarantees about actions at a cost in usefulness, and false data without any instruction is the newer gap. Models plan much better than in 2024 and still need an outside verifier, and several studies find that part of the gain from splitting work, into chains or into teams, disappears at an equal token budget.",
    "threads": [
      {
        "title": "Long context versus retrieval, and how much context is really usable",
        "why": "With enough budget, long-context models beat RAG on several QA benchmarks at a much higher token cost, and routing per query recovers most of the gap (Li et al.). A study of 2026 on machine manuals found the same direction, at 26 times the token cost. Price is now a question of the cache hit rate. Quality at length still depends on the material: LOCA-bench shows agents losing most of their success as the material grows, far inside the window.",
        "refs": [
          {
            "label": "Li, Li, Zhang, Mei & Bendersky (EMNLP 2024 industry) — Retrieval Augmented Generation or Long-Context LLMs? A Comprehensive Study and Hybrid Approach",
            "url": "https://arxiv.org/abs/2407.16833"
          },
          {
            "label": "Hamilton et al. (2026) — The Token Tax of Epistemic Accuracy",
            "url": "https://arxiv.org/abs/2606.20898"
          },
          {
            "label": "Modarressi et al. (ICML 2025) — NoLiMa: Long-Context Evaluation Beyond Literal Matching",
            "url": "https://arxiv.org/abs/2502.05167"
          },
          {
            "label": "Zeng et al. (2026) — LOCA-bench: Benchmarking Language Agents Under Controllable and Extreme Context Growth",
            "url": "https://arxiv.org/abs/2602.07962"
          },
          {
            "label": "Yu, Xu & Akkiraju (2024) — In Defense of RAG in the Era of Long-Context Language Models",
            "url": "https://arxiv.org/abs/2409.01666"
          },
          {
            "label": "Hong, Troynikov & Huber (Chroma, Jul 2025) — Context Rot: How Increasing Input Tokens Impacts LLM Performance",
            "url": "https://www.trychroma.com/research/context-rot"
          }
        ]
      },
      {
        "title": "Prompt injection by design rather than by detection",
        "why": "Indirect injection (Greshake et al.) made every retrieved document a potential instruction. Nasr et al. tested twelve published defenses with attackers who adapt and passed 90% success against most of them. Isolation bounds the actions instead: CaMeL solved 77% of AgentDojo tasks with its guarantees, against 84% undefended. Choi et al. show the next gap, false data that contains no instruction and imitates trusted fields; the separation of two models alone still let 25% of such attacks through.",
        "refs": [
          {
            "label": "Greshake et al. (2023) — Not what you've signed up for: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection",
            "url": "https://arxiv.org/abs/2302.12173"
          },
          {
            "label": "Debenedetti et al. (2025) — Defeating Prompt Injections by Design (CaMeL)",
            "url": "https://arxiv.org/abs/2503.18813"
          },
          {
            "label": "Beurer-Kellner et al. (2025) — Design Patterns for Securing LLM Agents against Prompt Injections",
            "url": "https://arxiv.org/abs/2506.08837"
          },
          {
            "label": "Nasr et al. (2025) — The Attacker Moves Second",
            "url": "https://arxiv.org/abs/2510.09023"
          },
          {
            "label": "Choi et al. (2026) — Agent Data Injection Attacks are Realistic Threats to AI Agents",
            "url": "https://arxiv.org/abs/2607.05120"
          },
          {
            "label": "Narisetty et al. (2026) — Adaptive Evaluation of Out-of-Band Defenses Against Prompt Injection in LLM Agents",
            "url": "https://arxiv.org/abs/2606.26479"
          },
          {
            "label": "Debenedetti et al. (2024) — AgentDojo: A Dynamic Environment to Evaluate Prompt Injection Attacks and Defenses for LLM Agents",
            "url": "https://arxiv.org/abs/2406.13352"
          },
          {
            "label": "Willison (Jun 2025) — The lethal trifecta for AI agents",
            "url": "https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/"
          }
        ]
      },
      {
        "title": "Grounded answers: citations, sufficiency and abstention",
        "why": "ALCE showed that even strong models often lack full citation support for their statements. The sufficient-context work finds that strong models tend to answer when the retrieved context is insufficient instead of abstaining. Wallat et al. add a third property: a citation can support the sentence although the answer came from the model's memory, so the answer will not follow when the document changes. Reference-free metrics (Ragas) scale, if the judge is calibrated.",
        "refs": [
          {
            "label": "Gao, Yen, Yu & Chen (EMNLP 2023) — Enabling Large Language Models to Generate Text with Citations (ALCE)",
            "url": "https://arxiv.org/abs/2305.14627"
          },
          {
            "label": "Joren et al. (2024) — Sufficient Context: A New Lens on Retrieval Augmented Generation Systems",
            "url": "https://arxiv.org/abs/2411.06037"
          },
          {
            "label": "Es, James, Espinosa-Anke & Schockaert (2023) — Ragas: Automated Evaluation of Retrieval Augmented Generation",
            "url": "https://arxiv.org/abs/2309.15217"
          },
          {
            "label": "Wallat et al. (2024) — Correctness is not Faithfulness in RAG Attributions",
            "url": "https://arxiv.org/abs/2412.18004"
          }
        ]
      },
      {
        "title": "What does splitting buy at an equal budget?",
        "why": "Chains and teams add tokens as well as structure. Bu et al. measured up to 40 accuracy points lost when a step passes on only its own output. Madhwal et al. find that the gain from decomposed prompts shrinks for the strongest models. Kim et al. see teams between +81% and -70% against one agent, depending on the task, and Tran and Kiela find a single agent ahead at most equal thinking budgets. Which tasks need several contexts for reasons other than tokens is open.",
        "refs": [
          {
            "label": "Bu et al. (2026) — The Decomposition Tax",
            "url": "https://arxiv.org/abs/2609.32825"
          },
          {
            "label": "Madhwal et al. (Findings of ACL 2026) — Decomposed Prompting Does Not Fix Knowledge Gaps, But Helps Models Say \"I Don't Know\"",
            "url": "https://arxiv.org/abs/2602.04853"
          },
          {
            "label": "Kim et al. (2025, revised 2026) — Towards a Science of Scaling Agent Systems",
            "url": "https://arxiv.org/abs/2512.08296"
          },
          {
            "label": "Tran & Kiela (2026) — Single-Agent LLMs Outperform Multi-Agent Systems on Multi-Hop Reasoning Under Equal Thinking Token Budgets",
            "url": "https://arxiv.org/abs/2604.02460"
          }
        ]
      },
      {
        "title": "Verifying plans and explaining failures",
        "why": "On 360 formal planning tasks the best model of 2026 solved 245 and the strongest classical planner in the comparison 234, but nothing marks the plans that are wrong, so the generator beside an outside verifier remains the design. After a failure, naming the decisive step is still hard: the best method of Zhang et al. found it in 14% of cases, and a newer one that uses dependencies in the log reports about 40% without the correct answer. Correct-and-replay experiments are the more reliable test, and cost runs.",
        "refs": [
          {
            "label": "Corrêa, Pereira & Seipp (2025, revised 2026) — Frontier Large Language Models Rival State-of-the-Art Planners",
            "url": "https://arxiv.org/abs/2511.09378"
          },
          {
            "label": "Kambhampati et al. (ICML 2024) — LLMs Can't Plan, But Can Help Planning in LLM-Modulo Frameworks",
            "url": "https://arxiv.org/abs/2402.01817"
          },
          {
            "label": "Zhang et al. (ICML 2025) — Which Agent Causes Task Failures and When?",
            "url": "https://arxiv.org/abs/2505.00212"
          },
          {
            "label": "Wang et al. (2026) — From Flat Logs to Dependency Graphs",
            "url": "https://arxiv.org/abs/2602.23701"
          }
        ]
      },
      {
        "title": "Context engineering and memory for long-running agents",
        "why": "Memory has become a question of what to keep in a finite, decaying context: compaction, structured notes outside the window, sub-agents that return condensed results, and just-in-time retrieval. MemGPT framed it as paging between memory tiers. Open issues are evaluation (what did the compaction drop?) and privacy (what may an assistant remember about a person). The mechanisms are taught in the ai-agents subject; here memory matters as a store with labels, dates and errors from earlier runs.",
        "refs": [
          {
            "label": "Rajasekaran et al. (Anthropic, Sep 2025) — Effective context engineering for AI agents",
            "url": "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents"
          },
          {
            "label": "Packer et al. (2023) — MemGPT: Towards LLMs as Operating Systems",
            "url": "https://arxiv.org/abs/2310.08560"
          },
          {
            "label": "Anthropic (Dec 2024) — Building effective agents",
            "url": "https://www.anthropic.com/engineering/building-effective-agents"
          }
        ]
      }
    ],
    "openQuestions": [
      "Can a router reliably decide per query whether a corpus answer needs retrieval or the whole document in context, and what does a wrong routing decision cost in quality versus tokens?",
      "Is there a training-time defence against indirect injection whose guarantee survives an adaptive attacker, or will security always have to come from system structure? And what structure helps against false data that contains no instruction?",
      "How should citation faithfulness be measured when an answer combines several passages: per sentence, per claim, or per inference step, and how well do judges agree with experts on each?",
      "What is the right evaluation for memory compaction in a tutoring setting, where a dropped detail (a student's exam date, a misconception) only matters weeks later?",
      "For agent planners, do validated plan-then-execute workflows plus retries close most of the gap to open agents on bounded business tasks, and where does the gap remain?",
      "How can a system find out, before the first attempt, that a task is impossible for it, so that retries are not spent on the check's blind spot?"
    ],
    "brainstorm": [
      "Run a needle test on your own private notes: place one fact at several depths in a 50K-token context, once surrounded by random text and once by neighbouring pages on the same subject. Does the U-shape from 2023 appear in either?",
      "Take one of the six injection design patterns and map it onto the study assistant's note-upload feature. What functionality do you lose, and is it worth it?",
      "Pick a document type you read at work (filings, broker notes, research memos) and design its chunking from its structure. Which questions would a fixed-size chunker fail on?",
      "Compare citation precision as judged by two different model families on the same 100 answers. Where do they disagree, and who is right?",
      "Write a memory policy for a study coach: what is stored, for how long, who can see it, how a student deletes it, and how you would test that deletion works."
    ]
  }
});
