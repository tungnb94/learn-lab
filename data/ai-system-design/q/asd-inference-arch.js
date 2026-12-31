LAB.extend("asd-inference-arch", {
  "questions": [
    {
      "id": "asd-inference-arch-q1",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Model a decode step of a dense decoder-only model with $P$ parameters stored in 16-bit precision, serving a batch of $B$ sequences whose mean resident context is $S$ tokens, with KV cache $k$ bytes per token. Ignore activations and the attention FLOPs.</p><ol><li>Derive the arithmetic intensity $I(B,S)$ of one decode step (FLOP per byte read from HBM), and the time per step under the roofline $\\max\\{\\text{FLOP}/F,\\ \\text{bytes}/W\\}$.</li><li>Show that $I(B,S)$ is bounded above as $B\\to\\infty$ for fixed $S$, give the bound, and evaluate it for $P=8\\times10^9$, $k=131{,}072$ bytes and $S\\in\\{1{,}000,\\ 8{,}000\\}$. Compare with a ridge point of about 300 FLOP per byte.</li><li>The book says long context typically makes a workload bandwidth-bound and that clever techniques can remove this bottleneck. Using your bound, say which of these techniques raise the bound and which only raise throughput without changing it: grouped-query attention, KV-cache quantization to 4 bits, weight-only 4-bit quantization, PagedAttention, prompt caching of a shared prefix.</li></ol>",
      "whyItMatters": "Most serving decisions (batch size, quantization target, which GPU to rent) follow from where the workload sits on the roofline. A quant who can derive the bound can sanity-check any vendor's throughput claim in a minute.",
      "hints": [
        "FLOP per step: $2P$ per sequence. Bytes: weights once ($2P$), plus each sequence's KV cache ($S k$ per sequence).",
        "Divide numerator and denominator by $B$ and let $B$ grow: the weight term vanishes from the denominator.",
        "Ask of each technique: does it change $k$ (bytes per cached token), the bytes of weights, or only how many sequences fit in memory?"
      ],
      "keyPoints": [
        "$I(B,S)=\\dfrac{2PB}{2P+BSk}$ and step time $=\\max\\{2PB/F,\\ (2P+BSk)/W\\}$; tokens per second $=B/\\text{step time}$.",
        "As $B\\to\\infty$, $I\\to 2P/(Sk)$. With the numbers: $2\\cdot8\\times10^9/(1{,}000\\cdot131{,}072)\\approx122$ and $\\approx15.3$ for $S=8{,}000$. Both are below a ridge of about 300, so a long-context decode server stays bandwidth-bound at any batch size; the bound is set by the ratio of parameters to KV bytes per sequence.",
        "Techniques that shrink $k$ raise the bound: GQA (by $h_q/h_{kv}$) and KV-cache quantization (16 to 4 bits multiplies the bound by four on paper; in a vLLM study of 2026 a 4-bit cache had to be unpacked before attention and throughput fell to 75% on a 70B model, while an 8-bit cache doubled the bound without that cost). Weight-only quantization shrinks the $2P$ bytes term, which helps small-batch latency a lot, but leaves the asymptote unchanged because at large $B$ the weight bytes are already negligible next to the KV bytes.",
        "PagedAttention raises the achievable $B$ by reducing wasted reservation, so it raises throughput toward the bound but does not change the bound. Prompt caching removes repeated prefill work (TTFT and compute), and only reduces decode KV traffic if the shared prefix's blocks are physically shared and read once per step for many sequences, which standard attention kernels do not exploit.",
        "A strong answer notes what the model ignores: attention FLOPs grow with $S$ (raising FLOP per byte slightly), activations, kernel efficiency below peak, and that memory capacity caps $B$ long before the asymptote."
      ],
      "followUps": [
        "Extend the model to mixture-of-experts with $E$ experts of which $k_e$ are active per token: which bytes are shared across the batch now, and how does the asymptote change?",
        "Using the bound, estimate the batch size at which an 8B model with 1,000-token contexts reaches half of its asymptotic intensity."
      ],
      "source": { "label": "AIE ch.9, §Inference Overview (Computational bottlenecks) and box Calculating the KV Cache Size (extended)", "url": "", "relation": "adapted from" }
    },
    {
      "id": "asd-inference-arch-q2",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p><strong>Motion: prefill and decode should run on separate GPU pools.</strong></p><p>The book presents disaggregation as a common optimization and cites DistServe. Sarathi-Serve argues that chunked prefill with stall-free scheduling on shared GPUs tames the same throughput-latency trade-off. Argue both sides, then state the conditions under which you would pick each for the study assistant. Your answer must address:</p><ol><li>The mechanism by which colocated prefill hurts TPOT, and how each design removes it.</li><li>The cost each design pays: KV-cache transfer and pool sizing for disaggregation; repeated reads and longer prefill for chunking.</li><li>How the prompt-length distribution and the SLO (TTFT-sensitive or TPOT-sensitive) shift the answer, with the exam-eve workload as the example.</li></ol>",
      "whyItMatters": "This is the main architectural fork in LLM serving today, and the right answer depends on workload statistics a team can measure. Choosing without the measurement is how serving clusters end up overprovisioned.",
      "hints": [
        "Draw one decode iteration that includes a 3,000-token prefill. What does every in-flight stream experience during that iteration?",
        "Disaggregation needs a ratio of prefill to decode instances. What happens to that ratio when the evening's prompts get longer?",
        "Chunking caps the work per iteration. What does a chunk cost compared with an unchunked prefill in reads of the KV cache built so far?"
      ],
      "keyPoints": [
        "Mechanism: a prefill is compute-heavy; inserted into a decode iteration it lengthens that iteration, so every co-batched stream sees a TPOT spike. Disaggregation removes the interference by placing phases on different GPUs and lets each be parallelised and batched for its own SLO (DistServe reports 7.4x more requests served within the latency limits, or 12.6x tighter limits, in its setting: this is goodput, not throughput. vLLM's documentation states that disaggregated prefill does not improve throughput; what it offers is control of the tail of the time per token and separate tuning of TTFT and TPOT. Moving prefill elsewhere does not reduce the total work per question). Chunked prefill bounds each iteration's prefill work so decode iterations stay uniformly short (Sarathi-Serve reports, under tail-latency SLOs, 2.6x the serving capacity of vLLM for Mistral-7B on one A100, up to 3.7x for Yi-34B on two A100s, and up to 5.6x for Falcon-180B with pipeline parallelism).",
        "Costs: disaggregation must move the KV cache (fast interconnect needed; cheap within a node, costly across slow networks), must size two pools whose ideal ratio drifts with the prompt-length mix, and loses statistical multiplexing between phases. Chunking pays some overhead per chunk (each chunk attends to the KV of earlier chunks, so reads grow) and can lengthen TTFT for very long prompts. Small chunks also lower the saturation rate, because every chunk-step reads the weights once (lesson 5: with chunks of $c$ tokens the load of a question is $P_u/R+bO+aP_u/c$).",
        "Workload dependence: long prompts and strict TTFT favour more prefill capacity and benefit most from isolation; short prompts with long outputs favour decode capacity and make colocation with chunking attractive. The book's quoted heuristic of 2:1 to 4:1 prefill-to-decode instances for long-input, TTFT-first traffic shows how sensitive the split is.",
        "Production evidence on the disaggregation side includes Mooncake, which builds the system around a distributed KV-cache pool and reports handling 75% more requests on real workloads.",
        "A defensible position for the assistant: at small scale (a handful of GPUs, API-first with a self-hosted cheap tier), colocated continuous batching with chunked prefill is simpler and good enough; disaggregation becomes worthwhile when the fleet is large enough to size pools, prompts are long (retrieved passages plus pasted notes), and TTFT and TPOT SLOs are both strict."
      ],
      "followUps": [
        "Specify the measurement (traces, percentiles, ablation) that would settle the choice on your own exam-eve replay.",
        "How does prompt caching of a shared prefix change the prefill load, and therefore the preferred design?"
      ],
      "source": { "label": "AIE ch.9, §Inference Service Optimization: Decoupling prefill and decode (motivated by)", "url": "", "relation": "motivated by" },
      "sides": [
        {
          "position": "Disaggregate: separate prefill and decode pools remove interference, allow per-phase parallelism and batching, and maximise goodput under joint TTFT and TPOT SLOs; the KV transfer is affordable on modern interconnects.",
          "refs": [
            { "label": "Zhong et al. (OSDI 2024) — DistServe: Disaggregating Prefill and Decoding for Goodput-optimized Large Language Model Serving", "url": "https://arxiv.org/abs/2401.09670" },
            { "label": "Qin et al. (2024) — Mooncake: A KVCache-centric Disaggregated Architecture for LLM Serving", "url": "https://arxiv.org/abs/2407.00079" }
          ]
        },
        {
          "position": "Colocate with chunked prefill: splitting prefills into chunks and admitting them without stalling decodes gets most of the latency benefit, keeps statistical multiplexing on every GPU and avoids moving the KV cache.",
          "refs": [
            { "label": "Agrawal et al. (2024) — Taming Throughput-Latency Tradeoff in LLM Inference with Sarathi-Serve", "url": "https://arxiv.org/abs/2403.02310" }
          ]
        }
      ]
    },
    {
      "id": "asd-inference-arch-q3",
      "type": "debate",
      "difficulty": 2,
      "prompt": "<p><strong>Motion: 8-bit and 4-bit weight quantization are free lunches for serving.</strong></p><p>The book calls weight-only quantization the most popular compression approach because it is easy and extremely effective, and notes that providers serving the same model can score differently. Argue both sides from the published evidence, then write the acceptance test you would run before serving a 4-bit cheap-tier model to students preparing for a quantitative finance exam.</p>",
      "whyItMatters": "Quantization is usually the largest single cost lever for a self-hosted tier, and the evidence on its quality cost depends heavily on how it was measured. Learning to read that evidence is the skill.",
      "hints": [
        "Compare what was measured in each study: which tasks, which languages, automatic metrics or human evaluation.",
        "An average drop of 1% can coexist with a 15% drop on the slice you care about.",
        "Your test should be paired, on your hardest content, with a decision threshold fixed in advance."
      ],
      "keyPoints": [
        "For: Kurtic et al. run over 500,000 evaluations on the Llama 3.1 family and find FP8 essentially lossless, tuned INT8 within 1 to 3%, and 4-bit weight-only competitive with 8-bit; serving cost falls substantially. Batching does not stack on top: it shares the weight read, so the speed gain from smaller weights shrinks as the batch grows (in the lesson, 3.3 times for one request and 1.2 times for 128).",
        "Against: Marchisio et al. find that automatic metrics understate harm (a 1.7% average drop in Japanese on automatic tasks corresponds to a 16% drop in human evaluation), that non-Latin scripts are hit hardest and that hard tasks such as mathematical reasoning degrade most. Provider-to-provider score differences for the same model (the book's Cerebras comparison) show that serving choices change behaviour.",
        "Reconciliation: both can be true; average benchmark scores on popular English tasks are not the distribution a niche product serves. The quality cost is task- and slice-specific and must be measured on the product's own hard slice.",
        "Acceptance test: a frozen set of a few hundred multi-step numerical explanations with official answers, both models run with the same prompts and decoding settings, paired comparison of error rates with a confidence interval, a non-inferiority margin fixed in advance, plus a check on citation and formatting failures; re-run when the quantization method or model version changes.",
        "A strong answer also separates weight quantization from KV-cache quantization (different error mechanisms) and notes that the speed gain itself depends on batch size and context length."
      ],
      "followUps": [
        "Which statistical test and sample size would detect a 3-point increase in error rate on a slice with a 10% baseline error, at 80% power, with paired outcomes and 30% discordance?",
        "How would you monitor a quantized model in production for slice-level regressions that the offline test missed?"
      ],
      "source": { "label": "AIE ch.9, §Model Optimization: Model compression; §Inference Optimization introduction on provider quality variation (motivated by)", "url": "", "relation": "motivated by" },
      "sides": [
        {
          "position": "Effectively free: at 8 bits quality is essentially unchanged and 4-bit weight-only is competitive, so quantization should be the default.",
          "refs": [
            { "label": "Kurtic et al. (2024) — \"Give Me BF16 or Give Me Death\"? Accuracy-Performance Trade-Offs in LLM Quantization", "url": "https://arxiv.org/abs/2411.02355" }
          ]
        },
        {
          "position": "Not free: automatic averages hide large losses on hard tasks and under-represented languages, which human evaluation reveals.",
          "refs": [
            { "label": "Marchisio et al. (Findings of EMNLP 2024) — How Does Quantization Affect Multilingual LLMs?", "url": "https://arxiv.org/abs/2407.03211" }
          ]
        }
      ]
    },
    {
      "id": "asd-inference-arch-q4",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>An engineer proposes a semantic cache for the study assistant: embed each student question, and if a cached question has cosine similarity above 0.92, return the cached answer. Justification: \"QBank questions repeat constantly; our offline test shows a 35% hit rate and the answers looked right on 50 spot checks.\"</p><ol><li>List the ways this design can mis-serve answers, with a concrete QBank-style example for each.</li><li>List the ways it can leak information between students or leak protected content.</li><li>Critique the evidence (35% hit rate, 50 spot checks) and specify the evaluation you would require before launch.</li><li>Propose a safer design that keeps most of the saving.</li></ol>",
      "whyItMatters": "Semantic caching looks like free money and fails silently: a wrong cached answer has no error message. In an exam-prep product a confident wrong explanation is worse than a slow one.",
      "hints": [
        "Embedding similarity is high for questions that differ in one number, one sign or one word such as 'not'.",
        "What did the cached answer depend on besides the question text?",
        "With 50 spot checks and zero errors, what is the upper 95% bound on the error rate? (Rule of three.)"
      ],
      "keyPoints": [
        "Mis-serving: near-duplicates with different answers (a coupon of 5% versus 6%; 'which is NOT an assumption'; a question about the current syllabus year versus last year's; Macaulay versus modified duration); questions about a revised item whose explanation changed; follow-ups that depend on conversation context the key ignores.",
        "Leaks: answers that used one student's attempt history or weak-area analytics served to another (the book's cross-user cache example); answers containing secure or embargoed items (mock exam in an active window) served to a student outside the cohort allowed to see them; cached answers persisting after a content takedown or a data-deletion request.",
        "Evidence: hit rate measured offline on a different query mix says nothing about correctness; 50 checks with no error bound the false-hit rate only below about 6% at 95% (3/50), far too loose when a wrong answer is costly. Required: a labelled set of query pairs with many hard negatives, false-hit rate with an interval at the chosen threshold, an expected-value calculation with stated error costs, and a shadow-mode run in production logging would-be hits for audit.",
        "Safer design: exact cache keyed by (QBank item id, content version, explanation template, policy version) for item-specific requests; no caching of anything that used personal data; semantic lookup only as a retrieval hint (reuse retrieved passages, not the final answer) or with a verifier step; time-to-live tied to content releases; scoped by cohort for secure material.",
        "A strong answer quantifies: with generation cost about 0.004 USD and a wrong-answer cost of even 0.10 USD, the break-even false-hit share of hits is about 4%, so the cache needs a measured false-hit rate well below that."
      ],
      "followUps": [
        "Design the labelled pair set: how many pairs, how to sample hard negatives, and who labels them?",
        "Would you cache retrieved passages instead of answers? What does that save and what can still go wrong?"
      ],
      "source": { "label": "AIE ch.10, §Step 4. Reduce Latency with Caches (exact caching leak example; semantic caching) (adapted)", "url": "", "relation": "adapted from" }
    },
    {
      "id": "asd-inference-arch-q5",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>The assistant routes each question to a cheap or a strong model with a small intent classifier trained on September to November traffic, when 70% of questions were routed cheap and the measured accuracy on a labelled sample was 94% overall. In the last two weeks before the exam the query mix changes: more multi-step numerical problems, more \"is my reasoning right?\" requests with pasted working, more questions at midnight.</p><p>Predict, with reasons, the direction (and if you can, rough size) of each of the following during exam fortnight, relative to autumn: (a) share routed cheap; (b) accuracy on questions routed cheap; (c) overall accuracy; (d) cost per query; (e) TTFT p95; (f) the thumbs-down rate. Then say which of your predictions the existing dashboards would catch and which they would miss.</p>",
      "whyItMatters": "Router economics are quoted on a fixed benchmark mix. Real traffic shifts, and the shift is largest exactly when the product matters most to users.",
      "hints": [
        "A classifier's error rate on a segment depends on that segment's features; harder queries are where the classifier was least trained.",
        "Cost per query depends on routing share and on token counts, and both move.",
        "Thumbs-down is answered by a self-selected population whose mood also changes before an exam."
      ],
      "keyPoints": [
        "(a) Ambiguous: if the classifier recognises numerical problems as hard, the cheap share falls (costs rise); if it misreads pasted working as simple verification, the cheap share may not fall enough. Predict the direction from how the classifier was trained, and measure.",
        "(b) Accuracy on cheap-routed questions falls: the cheap tier now receives more hard items, including misrouted ones, and the classifier's calibration from autumn no longer holds. (c) Overall accuracy falls unless the router escalates more.",
        "(d) Cost per query rises: longer prompts (pasted working), longer answers (multi-step), and a larger strong-model share. (e) TTFT p95 rises from the load peak and longer prefill, unless capacity scales; provider rate limits may add queueing.",
        "(f) Thumbs-down may rise or fall for reasons unrelated to quality: stressed students rate more harshly, or fewer bother to rate; it is a poor detector of the accuracy change.",
        "Dashboards that track routing share, tokens, latency and cost catch (a), (d), (e). Accuracy changes in (b) and (c) are missed unless a labelled sample is drawn from current traffic each week, stratified by route; the remedy is segment-level evaluation plus an escalation rule (cascade) for low-confidence routes."
      ],
      "followUps": [
        "Design a weekly stratified audit: how many questions per route and per intent to detect a 5-point accuracy drop on the cheap route?",
        "Would a cascade (cheap first, escalate when a scorer rejects) be more robust to this shift than a one-shot router? What does it cost in latency?"
      ],
      "source": { "label": "AIE ch.10, §Step 3. Add Model Router and Gateway and §Monitoring and Observability: Drift detection (motivated by)", "url": "", "relation": "motivated by" }
    },
    {
      "id": "asd-inference-arch-q6",
      "type": "design",
      "difficulty": 2,
      "prompt": "<p>Design the observability layer for the study assistant. Starting from failure modes, not from available metrics, produce a table with at least eight rows: failure mode, detecting signal or metric, how it is computed (exhaustive or sampled, by code, judge or human), detection latency, owner and action. Include at least one row each for: a silent model change behind a provider alias, a system-prompt template edit, a guardrail that starts over-refusing, cost runaway, and leakage of secure exam content. Then state what you log per request, how long you keep it, who can read it, and how a single trace id ties router, retrieval, generation and guardrails together.</p>",
      "whyItMatters": "The book argues metrics should follow failure modes and that evaluation and monitoring must connect. Writing the table forces each metric to justify itself and exposes the failures nobody owns.",
      "hints": [
        "For each failure, ask: what is the earliest observable symptom, and can it be computed on every request?",
        "Silent model change: what would you compare daily, and against what?",
        "Logs contain student text; the logging plan is also a privacy plan."
      ],
      "keyPoints": [
        "Failure-led rows such as: wrong or unsupported explanation (citation-resolvable rate on every response by code; weekly judged sample for factual consistency, judge calibrated against human labels); silent model change (log resolved model id and fingerprint, daily canary set with fixed prompts and diffed outputs and scores, as motivated by Chen et al.'s documented behaviour drift); prompt template edit (hash of the rendered system prompt per request, alert on change outside a release); over-refusal (refusal rate by intent, weekly labelled false-refusal sample); cost runaway (tokens and USD per active student per hour, by route, with budget alerts at the gateway); secure-content leakage (guardrail trigger rate, plus red-team probes from a list of secure item fingerprints run daily); latency (TTFT and TPOT p95 by hour and route); cache false hits (audited sample).",
        "Detection latency is realistic: code checks per request in seconds; judged samples daily or weekly; human labels weekly. MTTD targets follow from that.",
        "Per-request log: trace id, pseudonymous student id, timestamps per stage, router decision and confidence, retrieved passage ids, prompt version hash, resolved model id, sampling settings, token counts, guardrail verdicts, cache hit or miss and key, output, conversational signals. Raw text retention limited (for example 30 to 90 days) with access control and audit; derived metrics kept longer; deletion requests propagated to logs and caches.",
        "Ownership and action for each row (rollback the prompt, pin the model version, adjust the router threshold, page on-call), and a link from monitoring incidents back into the offline evaluation set.",
        "A strong answer distinguishes monitoring (fixed metrics) from observability (enough context to diagnose a new failure without shipping code) and keeps the north-star proxy (next-attempt accuracy on related items) separate from satisfaction metrics."
      ],
      "followUps": [
        "Which three rows would you implement first with one engineer-week, and why?",
        "How would you estimate MTTD for the silent-model-change row before it ever happens?"
      ],
      "source": { "label": "AIE ch.10, §Monitoring and Observability (metrics; logs and traces; drift detection) (motivated by)", "url": "", "relation": "motivated by" }
    },
    {
      "id": "asd-inference-arch-q7",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>The book's degenerate feedback loop (what is shown gets clicked, what is clicked gets shown) and the sycophancy result (training on approval teaches models to agree with users) have close relatives in systematic trading: crowding, reflexivity, and a signal that learns its own market impact. Make the mapping precise. For each of the three trading phenomena, state the analogous mechanism in a learning product that fine-tunes or re-ranks explanations on student feedback, the observable symptom, and the remedy that transfers. Then identify one way the analogy fails, where the learning product is in a worse position than a trading desk.</p>",
      "whyItMatters": "The learner already has strong intuitions about endogenous data from markets. Transferring them gives a toolkit (exploration, holdouts, outcome-based evaluation) for feedback systems, and knowing where the transfer fails prevents false comfort.",
      "hints": [
        "Market impact: your own trades move the prices your model then learns from. What in the product moves the feedback the model then learns from?",
        "Crowding: many agents chasing the same signal. What is the product analogue when every explanation converges to the style that earns approval?",
        "In markets, P&L eventually reveals the truth. What plays that role for a learning product, and how delayed is it?"
      ],
      "keyPoints": [
        "Market impact maps to exposure: explanations ranked higher get more feedback, so the model learns from data its own ranking generated; symptom is rising concentration of exposure and feedback on a few styles; remedy is randomised exploration with logged propensities and inverse-propensity evaluation, like small random allocations to measure impact.",
        "Reflexivity maps to sycophancy: the model's answers shape what students believe and therefore what they approve; approval-trained updates drift toward agreeing with the student's chosen option (Sharma et al.); symptom is rising agreement with the student's prior answer and rising satisfaction with flat or falling correctness; remedy is evaluating on ground truth (answer keys) and on outcomes the model cannot directly influence.",
        "Crowding maps to stylistic collapse: diversity of explanations falls as all converge to short, upbeat formats that score well on thumbs; symptom is falling dialogue and output diversity, the book's diversity metric; remedy is diversity constraints and holdout cohorts that keep the old behaviour.",
        "Holdout book analogue: a randomised control group of students served by the frozen model, compared on next-attempt accuracy on items in the same learning outcome and on mock-exam scores, with pre-registered metrics.",
        "Where the analogy fails: markets deliver an objective, fairly fast, hard-to-game outcome (P&L) for every position, while the learning outcome (exam pass) is delayed by months, observed once, confounded by study effort and selection into usage, and not available per explanation; and the people giving feedback are the people being harmed if it is sycophantic. So the product must construct proxy outcomes (follow-up item accuracy) and protect them from being optimised directly."
      ],
      "followUps": [
        "What is the minimum exploration rate and holdout size that lets you estimate the effect of a feedback-trained change on next-attempt accuracy within two weeks at your traffic?",
        "Can a proxy outcome such as next-attempt accuracy itself be gamed by the model (for example by giving away the next answer)? How would you guard it?"
      ],
      "source": { "label": "Original connection between AIE ch.10, §Feedback Limitations (degenerate feedback loop) and systematic-trading practice", "url": "", "relation": "original" }
    },
    {
      "id": "asd-inference-arch-q8",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>Give a concrete counterexample (a small numerical scenario you construct) to each claim. Each counterexample must be internally consistent and plausible for the study assistant.</p><ol><li>\"If mean TTFT fell after a deployment, users waited less.\"</li><li>\"If tokens per second doubled, the service got better for users.\"</li><li>\"If the thumbs-down rate fell, answer quality improved.\"</li><li>\"If the prompt-cache hit rate is high, prompt caching saves money.\"</li></ol>",
      "whyItMatters": "Every one of these claims shows up in status reports. Being able to construct the counterexample on the spot is what stops a team from optimising the wrong number.",
      "hints": [
        "Means and tails can move in opposite directions.",
        "Throughput can be bought with latency; check the SLO.",
        "Who answers a feedback prompt can change without quality changing.",
        "Caches have storage and write costs, and providers price them."
      ],
      "keyPoints": [
        "(1) Mean TTFT falls from 590 ms to 450 ms because most requests got faster, while p99 rises from 2.4 s to 6 s because long-prompt requests now queue behind a larger batch; the students with pasted notes wait much longer. Or: a timeout policy drops slow requests from the metric (survivorship).",
        "(2) Raising the batch cap doubles tokens per second (and, at equal output lengths, completed requests per second), but median TPOT moves from 40 ms to 75 ms against a 60 ms SLO, so the share of requests inside the SLO falls from 90% to 40%. Goodput goes from $0.90r$ to $0.40\\cdot2r=0.80r$ requests per second: throughput doubled, goodput fell by 11%, and most students now see a stream slower than the target.",
        "(3) The feedback widget moved below the fold, so response rate fell for everyone and unhappy users, who were more motivated to click, now dominate a smaller sample, or the opposite; or quality fell but students stopped bothering to rate. A selection model shows the observed rate can move with response propensities while true satisfaction is fixed.",
        "(4) High hit rate on a short prefix that is cheap anyway, while cache writes are billed at a premium and storage is billed per hour; or hits concentrated in off-peak hours when the cache expires between requests. Savings depend on prefix length times hits within the cache lifetime minus write and storage cost.",
        "A strong answer pairs each counterexample with the metric that would have revealed it (percentiles, goodput, randomised feedback sampling with response-rate tracking, net cost including cache writes)."
      ],
      "followUps": [
        "For claim 3, write the selection model and show which observable (response rate by segment) would expose the artefact.",
        "Construct a case where p95 TTFT improves but user-perceived latency worsens (hint: time-to-publish with hidden reasoning steps)."
      ],
      "source": { "label": "AIE ch.9, §Inference Performance Metrics; AIE ch.10, §Feedback Limitations and §Monitoring and Observability (motivated by)", "url": "", "relation": "motivated by" }
    }
  ],
  "problems": [
    {
      "id": "asd-inference-arch-x1",
      "title": "Roofline arithmetic for one GPU and an 8B model",
      "points": 12,
      "difficulty": 2,
      "source": { "label": "AIE ch.9, §Inference Overview (computational bottlenecks) and §Inference Performance Metrics (MBU); Databricks (2023) MBU definition", "url": "https://www.databricks.com/blog/llm-inference-performance-engineering-best-practices", "relation": "motivated by" },
      "stem": "<p>A GPU has dense 16-bit peak compute $F=1{,}000$ TFLOP/s, HBM bandwidth $W=3.35$ TB/s and 80 GB of memory. It serves a dense model with $P=8\\times10^9$ parameters in 16-bit precision (2 bytes each) and a KV cache of $k=131{,}072$ bytes per token. A forward pass costs $2P$ FLOP per token. Use the roofline: time of a step $=\\max\\{\\text{FLOP}/F,\\ \\text{bytes}/W\\}$, ignoring activations and attention FLOPs.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the ridge point. For a single request with a 2,000-token prompt and a 400-token answer, compute the prefill time at 100% and at 40% MFU, the TPOT floor at batch 1 (weights only), and the decode time for the answer. Which of TTFT and TPOT would a GPU with twice the FLOP/s and the same bandwidth improve?",
          "hints": ["Prefill FLOP: $2P\\times2{,}000$. Decode bytes per step at batch 1: about $2P$."],
          "solution": "<p>Ridge point $I^*=F/W=10^{15}/3.35\\times10^{12}\\approx298.5$ FLOP per byte.</p><p>Prefill: $2\\cdot8\\times10^9\\cdot2{,}000=3.2\\times10^{13}$ FLOP, so 32 ms at 100% MFU and 80 ms at 40%. Its intensity is of order 2,000 FLOP per byte (each weight byte serves 2,000 tokens), above the ridge, so prefill is compute-bound.</p><p>Decode at batch 1: $16\\times10^9$ bytes per step, $16\\times10^9/3.35\\times10^{12}=4.78$ ms per token (about 209 tokens/s at best). 400 tokens take at least $400\\times4.78\\text{ ms}\\approx1.91$ s.</p><p>Doubling FLOP/s halves the compute-bound prefill (TTFT improves, from 80 to 40 ms at 40% MFU) and leaves the bandwidth-bound TPOT unchanged.</p>",
          "rubric": [
            { "pts": 1, "item": "Ridge point about 300 FLOP/byte" },
            { "pts": 1, "item": "Prefill 32 ms (100%) and 80 ms (40%)" },
            { "pts": 1, "item": "TPOT floor 4.8 ms and 1.9 s for 400 tokens" },
            { "pts": 1, "item": "Only TTFT benefits from more FLOP/s, with the reason" }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Now 32 sequences decode together, each with 2,000 resident tokens. Compute bytes and FLOP per step, step time, arithmetic intensity, TPOT and aggregate output tokens per second. Is the step compute- or bandwidth-bound?",
          "hints": ["Bytes: weights once plus $32\\times2{,}000\\times k$."],
          "solution": "<p>Bytes: $16\\times10^9+32\\cdot2{,}000\\cdot131{,}072=16\\times10^9+8.39\\times10^9=24.39\\times10^9$. Bandwidth time $24.39\\times10^9/3.35\\times10^{12}=7.28$ ms.</p><p>FLOP: $2\\cdot8\\times10^9\\cdot32=5.12\\times10^{11}$, compute time 0.51 ms. The step is bandwidth-bound; intensity $5.12\\times10^{11}/24.39\\times10^9\\approx21$ FLOP per byte, far below 300.</p><p>TPOT about 7.3 ms; throughput $32/7.28\\text{ ms}\\approx4{,}395$ tokens/s, about 21 times the batch-1 rate for a 1.5 times longer TPOT. Batching shares the weight read; the KV reads (a third of the bytes here) are not shared.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Bytes 24.4 GB and step time 7.3 ms" },
            { "pts": 1, "item": "FLOP time 0.5 ms; bandwidth-bound; intensity about 21" },
            { "pts": 1.5, "item": "Throughput about 4,400 tokens/s and the shared-weights versus private-KV explanation" }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "A vendor claims: \"4-bit weights make decode four times faster.\" Using the same model of the step, compute the speedup at batch 1 and at batch 32 (2,000 resident tokens each), assuming KV stays 16-bit. Explain the difference and list two further reasons the claim may not hold in practice.",
          "hints": ["4-bit weights occupy $0.5P$ bytes $=4$ GB."],
          "solution": "<p>Batch 1: bytes go from $16\\times10^9+2{,}000k=16.26\\times10^9$ to $4\\times10^9+0.26\\times10^9=4.26\\times10^9$, a speedup of about 3.8.</p><p>Batch 32: from $24.39\\times10^9$ to $4\\times10^9+8.39\\times10^9=12.39\\times10^9$, a speedup of about 1.97.</p><p>Reason: quantizing weights shrinks only the shared weight traffic; the private KV traffic is untouched and dominates at large batch and long context. Further reasons: dequantization adds compute and kernels may not reach peak bandwidth with packed formats; at large batch with short contexts (under about 400 tokens for these numbers) the step becomes compute-bound and weight bytes do not matter; and quality can degrade on hard tasks, so the comparison must be at equal quality. KV-cache quantization would be needed to speed up the long-context, large-batch regime.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Speedups 3.8 (batch 1) and 2.0 (batch 32)" },
            { "pts": 1.5, "item": "Explanation: KV traffic not reduced and dominates at scale" },
            { "pts": 1, "item": "Two further practical caveats (dequant overhead, kernel efficiency, compute-bound regime, quality)" }
          ]
        }
      ],
      "takeaway": "Decode time is bytes over bandwidth. Count weight bytes (shared across the batch) and KV bytes (private per sequence) separately, and every claimed speedup becomes a two-line calculation."
    },
    {
      "id": "asd-inference-arch-x2",
      "title": "KV-cache budget and concurrency, contiguous versus paged",
      "points": 12,
      "difficulty": 2,
      "source": { "label": "AIE ch.9, box Calculating the KV Cache Size and §Optimizing the KV cache size; Kwon et al. (SOSP 2023), PagedAttention", "url": "https://arxiv.org/abs/2309.06180", "relation": "adapted from" },
      "stem": "<p>A model has $L=32$ layers, 32 query heads, $h_{kv}=8$ KV heads of dimension $d_h=128$, and stores the cache in 16-bit. It runs on an 80 GB GPU with 16 GB of weights and 4 GB reserved for activations and runtime, leaving 60 GB (use $1\\text{ GB}=10^9$ bytes) for the KV cache. Bandwidth is 3.35 TB/s.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Derive the KV bytes per token and compute them, the cache for one 4,096-token sequence, and the per-token figure if the model used full multi-head attention. Check the book's example: Llama 2 13B (40 layers, model dimension 5,120, MHA), batch 32, 2,048 tokens, 2 bytes.",
          "hints": ["Two tensors (K and V) per layer, each $h_{kv}\\times d_h$ values per token."],
          "solution": "<p>Per token: $2\\,L\\,h_{kv}\\,d_h\\,b=2\\cdot32\\cdot8\\cdot128\\cdot2=131{,}072$ bytes $=128$ KiB. One 4,096-token sequence: $4{,}096\\times131{,}072=536{,}870{,}912$ bytes $=512$ MiB. With MHA ($h_{kv}=32$): four times more, 512 KiB per token.</p><p>Book check: $2\\cdot32\\cdot2{,}048\\cdot40\\cdot5{,}120\\cdot2=53.7\\times10^9$ bytes, about 54 GB (50 GiB), matching the book.</p>",
          "rubric": [
            { "pts": 1, "item": "Formula with the factor 2 for K and V, and 128 KiB per token" },
            { "pts": 1, "item": "512 MiB per 4,096-token sequence and 512 KiB per token with MHA" },
            { "pts": 1, "item": "Book example reproduced (about 54 GB)" }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Requests may grow to 8,192 tokens but have a mean resident length of 2,000. (i) A contiguous allocator reserves the maximum length per request: how many concurrent sequences fit? (ii) A paged allocator stores actual tokens in 16-token blocks and achieves 96% utilisation (the vLLM figure): how many fit? (iii) What does Kwon et al.'s measurement of 20.4% to 38.2% token-state occupancy in Orca-style allocation imply about (i)?",
          "hints": ["Divide 60 GB by the bytes reserved (or used) per sequence."],
          "solution": "<p>(i) Reserved per sequence: $8{,}192\\times131{,}072=1.074\\times10^9$ bytes, so $60/1.074=55.9$, i.e. 55 sequences.</p><p>(ii) Used per sequence $2{,}000\\times131{,}072=0.262\\times10^9$ bytes; $60/0.262=228.9$ at perfect packing, times 0.96 gives about 219 sequences.</p><p>(iii) Under (i) the occupied share is $2{,}000/8{,}192\\approx24\\%$, inside the 20% to 38% band measured for reservation-based allocators: most of the memory holds no token state. Paging moves concurrency up about fourfold here (219 against 55). Counting by the mean is a forecast, not a guarantee: half of the time 219 sequences need more than the memory. With a standard deviation of 1,000 tokens per sequence, a 99% margin ($2{,}000N+2.33\\cdot1{,}000\\sqrt N$ tokens within 96% of the 457,764 that fit) gives about 203.</p>",
          "rubric": [
            { "pts": 1.5, "item": "55 sequences with contiguous max-length reservation" },
            { "pts": 2, "item": "About 219 sequences with paging at 96% utilisation" },
            { "pts": 1.5, "item": "Occupancy about 24%, consistent with the measured 20.4% to 38.2%" }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Using the bandwidth model of a decode step (weights 16 GB read once, plus each sequence's KV), compute TPOT and aggregate tokens per second at 55 and at 219 concurrent sequences of 2,000 tokens. The 4x concurrency does not give 4x throughput: explain why, and state one more limit that would bind before 219 in a real deployment.",
          "hints": ["Bytes per step $=16\\times10^9+B\\cdot2{,}000\\cdot131{,}072$."],
          "solution": "<p>$B=55$: bytes $16+14.42=30.42$ GB, step 9.08 ms, throughput $55/0.00908\\approx6{,}060$ tokens/s, TPOT 9.1 ms.</p><p>$B=219$: bytes $16+57.41=73.41$ GB, step 21.9 ms, throughput $219/0.0219\\approx9{,}990$ tokens/s, TPOT 21.9 ms.</p><p>Throughput rises 1.65x, not 4x, because each added sequence brings its own KV bytes; once KV traffic dominates the weight traffic, throughput approaches the asymptote $W/(Sk)$ tokens per second (about 12,800 here). TPOT rises 2.4x but stays within a 60 ms SLO. Other limits: compute for attention and the matmuls as $B$ grows, scheduler and sampling overhead, the TTFT impact of admitting new prefills into a big batch, and preemption (the cache is dropped and recomputed) when sequences grow toward 8,192 tokens and blocks run out.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Correct step times, TPOT and throughputs for both batch sizes" },
            { "pts": 1.5, "item": "Explanation via private KV traffic and the asymptote" },
            { "pts": 1, "item": "A further binding limit named and explained" }
          ]
        }
      ],
      "takeaway": "Memory efficiency of the KV cache sets concurrency, concurrency amortises weight reads, and KV traffic then caps what more concurrency can buy."
    },
    {
      "id": "asd-inference-arch-x3",
      "title": "Speculative decoding: expected tokens, speedup and when it stops paying",
      "points": 12,
      "difficulty": 3,
      "source": { "label": "Leviathan, Kalman & Matias (ICML 2023), Sections 3.1 to 3.4 (Equation 1, Theorem 3.8, Corollary 3.9, Theorem 3.11); AIE ch.9, §Speculative decoding", "url": "https://arxiv.org/abs/2211.17192", "relation": "adapted from" },
      "stem": "<p>A draft model proposes $\\gamma$ tokens per round; the target model verifies them in one parallel pass. Each draft token is accepted independently with probability $\\alpha$ until the first rejection; the target then contributes one token of its own (a correction or a bonus token), so a round yields between 1 and $\\gamma+1$ tokens. A draft step costs $c$ times a target step, and the target's parallel verification of $\\gamma+1$ positions takes the wall time of one target step.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Show that the expected number of tokens per round is $(1-\\alpha^{\\gamma+1})/(1-\\alpha)$ and that the expected wall-time speedup over plain decoding is $(1-\\alpha^{\\gamma+1})/((1-\\alpha)(\\gamma c+1))$. Evaluate both for $\\alpha=0.8$, $c=0.05$, $\\gamma=4$.",
          "hints": ["The round yields $j+1$ tokens where $j$ is the number of accepted drafts; $\\Pr(j\\ge i)=\\alpha^i$ for $i\\le\\gamma$."],
          "solution": "<p>Let $N=j+1$ with $j\\in\\{0,\\dots,\\gamma\\}$ accepted drafts. Then $\\mathbb E[N]=1+\\mathbb E[j]=1+\\sum_{i=1}^{\\gamma}\\Pr(j\\ge i)=\\sum_{i=0}^{\\gamma}\\alpha^i=\\dfrac{1-\\alpha^{\\gamma+1}}{1-\\alpha}$.</p><p>A round costs $\\gamma c+1$ target-step units of wall time (γ draft steps plus one verification), and plain decoding produces one token per unit. Speedup $=\\mathbb E[N]/(\\gamma c+1)$, which is the stated formula (for long generations, by renewal reasoning).</p><p>Numbers: $\\mathbb E[N]=(1-0.8^5)/0.2=(1-0.32768)/0.2=3.36$; speedup $=3.36/1.2=2.80$.</p>",
          "rubric": [
            { "pts": 2, "item": "Tail-sum derivation of the expected tokens per round" },
            { "pts": 1, "item": "Cost per round γc + 1 and the speedup ratio" },
            { "pts": 1, "item": "3.36 tokens and 2.80x" }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "For $c=0.05$ find the speedup-maximising integer $\\gamma$ and the speedup for $\\alpha=0.8$ and for $\\alpha=0.5$. Show that a speedup is possible for some $\\gamma$ if and only if $\\alpha>c$, and give the $\\gamma=1$ speedup in closed form.",
          "hints": ["Tabulate $\\gamma=1,\\dots,10$. For the condition, use $\\gamma=1$ and note the speedup is largest at small $\\gamma$ when it is barely positive."],
          "solution": "<p>Tabulating: for $\\alpha=0.8$ the speedups for $\\gamma=1,\\dots,10$ are 1.71, 2.22, 2.57, 2.80, 2.95, 3.04, 3.08, 3.09, 3.08, 3.05, so $\\gamma=8$ gives about 3.09x. For $\\alpha=0.5$: 1.43, 1.59, 1.63, 1.62, 1.58, ..., so $\\gamma=3$ gives about 1.63x.</p><p>$\\gamma=1$: speedup $=(1-\\alpha^2)/((1-\\alpha)(1+c))=(1+\\alpha)/(1+c)$, which exceeds 1 iff $\\alpha>c$. Conversely, if $\\alpha\\le c$, then for every $\\gamma$, $\\mathbb E[N]=1+\\alpha+\\dots+\\alpha^\\gamma\\le1+\\gamma\\alpha\\le1+\\gamma c$, so the speedup is at most 1. Hence an improving $\\gamma$ exists exactly when $\\alpha>c$ (Leviathan et al., Corollary 3.9).</p>",
          "rubric": [
            { "pts": 1.5, "item": "Optimal γ about 8 (3.09x) for α = 0.8 and γ = 3 (1.63x) for α = 0.5" },
            { "pts": 1, "item": "γ = 1 speedup (1 + α)/(1 + c)" },
            { "pts": 1.5, "item": "Both directions of the α > c condition" }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "The total arithmetic grows by the factor $(1-\\alpha)(\\gamma\\hat c+\\gamma+1)/(1-\\alpha^{\\gamma+1})$ where $\\hat c$ is the draft-to-target ratio of operations. Evaluate it for $\\gamma=4$, $\\hat c=0.05$, $\\alpha\\in\\{0.8,0.5\\}$. Use this and the roofline to explain why the speedup fades on a server running large batches, and critique the i.i.d. acceptance assumption for the study assistant's outputs (worked solutions versus free-text encouragement).",
          "hints": ["Speedup needs idle FLOP/s during decode. At what batch does decode stop having them?"],
          "solution": "<p>$\\alpha=0.8$: $(0.2)(0.2+5)/(1-0.32768)=1.04/0.672=1.55$. $\\alpha=0.5$: $(0.5)(5.2)/(0.96875)=2.68$. Speculation buys latency with 55% to 170% more arithmetic.</p><p>The speedup formula assumes verifying $\\gamma+1$ positions costs one step of wall time, true when decode is bandwidth-bound and FLOP/s are idle (batch 1 intensity about 1 against a ridge of about 300). At large batch with short contexts the arithmetic for $B(\\gamma+1)$ positions takes longer than reading the bytes, verification costs more than one step, and the gain shrinks or reverses. With long contexts the cache traffic of each sequence keeps the arithmetic idle at any batch size (in the lesson's model above about 2,700 tokens for $\\gamma=3$), and the gain stays. The book's footnote makes the same point: if MFU is already maxed out, speculation makes less sense.</p><p>Acceptance is not i.i.d.: it is high on predictable spans (restated formulas, copied stem text, numbers carried from line to line) and low on open prose, and rejections cluster. Since $1+\\alpha+\\dots+\\alpha^\\gamma$ is convex in $\\alpha$, variation of $\\alpha$ across rounds (constant within a round) makes the mean tokens per round at least the value at the mean $\\alpha$, while correlated rejections within a round lower it. The practical answer is to measure the acceptance rate per content type and choose $\\gamma$ per route or adaptively.</p>",
          "rubric": [
            { "pts": 1, "item": "Operation factors 1.55 and 2.68" },
            { "pts": 1.5, "item": "Roofline explanation of why large-batch serving erodes the gain" },
            { "pts": 1.5, "item": "Critique of the i.i.d. assumption with content-dependent acceptance and its consequence for choosing γ" }
          ]
        }
      ],
      "takeaway": "Speculative decoding trades spare arithmetic for fewer sequential target steps; the payoff is set by the acceptance rate and by whether the arithmetic was really spare."
    },
    {
      "id": "asd-inference-arch-x4",
      "title": "Latency percentiles, goodput and batching policy",
      "points": 10,
      "difficulty": 2,
      "source": { "label": "AIE ch.9, §Inference Performance Metrics (latency, TTFT, TPOT, throughput and goodput) and §Batching", "url": "", "relation": "adapted from" },
      "stem": "<p>Eight streamed requests completed in one minute. SLO: TTFT at most 500 ms and TPOT at most 60 ms. Use total latency $=\\text{TTFT}+\\text{TPOT}\\times n_{\\text{out}}$ (the book's convention; exactly it is $\\text{TTFT}+(n_{\\text{out}}-1)\\,\\text{TPOT}$, one TPOT less).</p><table><thead><tr><th>Request</th><th>TTFT (ms)</th><th>TPOT (ms)</th><th>Output tokens</th></tr></thead><tbody><tr><td>1</td><td>180</td><td>40</td><td>300</td></tr><tr><td>2</td><td>220</td><td>45</td><td>500</td></tr><tr><td>3</td><td>250</td><td>70</td><td>200</td></tr><tr><td>4</td><td>300</td><td>50</td><td>800</td></tr><tr><td>5</td><td>900</td><td>40</td><td>100</td></tr><tr><td>6</td><td>210</td><td>55</td><td>400</td></tr><tr><td>7</td><td>2,400</td><td>45</td><td>300</td></tr><tr><td>8</td><td>260</td><td>38</td><td>600</td></tr></tbody></table>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the mean and median TTFT, the total latency of each request, the throughput in requests per minute and the goodput. Which statistic would you put on the on-call dashboard, and why?",
          "hints": ["Median of eight values: average the 4th and 5th after sorting."],
          "solution": "<p>Mean TTFT $=4{,}720/8=590$ ms. Sorted TTFT: 180, 210, 220, 250, 260, 300, 900, 2,400; median $=(250+260)/2=255$ ms. Two outliers pull the mean above the SLO although most requests are well inside it.</p><p>Total latencies (s): 12.18, 22.72, 14.25, 40.30, 4.90, 22.21, 15.90, 23.06.</p><p>SLO check: request 3 fails TPOT (70 ms), 5 and 7 fail TTFT. Goodput $=5$ requests per minute against a throughput of 8.</p><p>Dashboard: p95 or p99 TTFT and TPOT plus goodput share; the mean hides whether the SLO is met and is moved by a few outliers. Also plot TTFT against prompt length, because outliers like 2.4 s are often long prompts or queueing behind them.</p>",
          "rubric": [
            { "pts": 1, "item": "Mean 590 ms and median 255 ms" },
            { "pts": 1, "item": "Total latencies correct" },
            { "pts": 1, "item": "Goodput 5 per minute versus throughput 8, with the failing requests identified" },
            { "pts": 1, "item": "Percentile and goodput dashboard justified" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Requests arrive at 0, 30, 60, 90 ms and so on. Compare the queueing wait before execution of the first four requests under static batching with batch size 4 and under dynamic batching with batch size 4 and a 50 ms window started by the first request in a batch. Then a 10-token answer is batched with a 1,000-token answer at 25 ms per decode step: when does the short answer return under request-level batching (the batch returns when its longest member ends), and under continuous batching?",
          "hints": ["Under dynamic batching the first batch fires at 50 ms with whatever has arrived."],
          "solution": "<p>Static: the batch starts when the fourth request arrives at 90 ms; waits are 90, 60, 30, 0 ms (mean 45, worst 90).</p><p>Dynamic: the window opened at 0 closes at 50 ms with requests at 0 and 30 (waits 50 and 20); the next window opens at 60, closes at 110 with requests at 60 and 90 (waits 50 and 20). Mean 35 ms, worst 50 ms, but batches run half full.</p><p>Request-level batching returns the short answer only when the batch finishes: $1{,}000\\times25$ ms $=25$ s. Continuous batching returns it after $10\\times25$ ms $=0.25$ s and gives its slot to a new request.</p>",
          "rubric": [
            { "pts": 1, "item": "Static waits 90, 60, 30, 0" },
            { "pts": 1, "item": "Dynamic waits 50, 20, 50, 20 with half-full batches noted" },
            { "pts": 1, "item": "25 s versus 0.25 s" }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "After raising the maximum batch size from 16 to 64, throughput doubles and the team proposes to ship. Critique the decision and say what you would measure first.",
          "hints": ["What happens to TPOT and to the TTFT of requests that arrive while a big batch is running?"],
          "solution": "<p>Throughput is not the objective. A larger batch raises TPOT (each step reads more KV and does more work), increases interference from prefills admitted into the batch, and can raise queueing for new requests when KV memory fills; tail latency and goodput can fall while throughput doubles. The book cites LinkedIn's observation that doubling or tripling throughput is common if TTFT and TPOT are sacrificed. Measure goodput under the SLO, p95 and p99 TTFT and TPOT by prompt-length bucket, preemption events, and the KV-cache occupancy, on a replay of peak traffic, before and after; ship only if goodput rises or holds at lower cost.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Mechanisms by which larger batches worsen TPOT, TTFT and goodput" },
            { "pts": 1.5, "item": "Concrete measurement plan on peak traffic with goodput as the decision metric" }
          ]
        }
      ],
      "takeaway": "Report latency as percentiles and optimise goodput under an SLO; batching policy is a choice about where requests wait."
    },
    {
      "id": "asd-inference-arch-x5",
      "title": "Biased feedback: selection, sample size, position and loops",
      "points": 11,
      "difficulty": 2,
      "source": { "label": "AIE ch.10, §Feedback Design (when to collect; sampling 1% of users) and §Feedback Limitations (biases; degenerate feedback loop)", "url": "", "relation": "adapted from" },
      "stem": "<p>The study assistant shows a thumbs widget after each explanation. Suppose the true share of explanations students find satisfactory is $s=0.7$. Satisfied students click thumbs-up with probability $a=0.02$; unsatisfied students click thumbs-down with probability $b=0.08$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Compute the share of thumbs-up among all clicks. Write the estimator of $s$ from the observed share $q$ when $a$ and $b$ are known, and say how you would estimate $a$ and $b$ in practice.",
          "hints": ["Bayes: positives are $sa$, negatives $(1-s)b$."],
          "solution": "<p>$q=\\dfrac{sa}{sa+(1-s)b}=\\dfrac{0.014}{0.014+0.024}=0.368$. The dashboard shows 37% positive although 70% of explanations satisfy.</p><p>Solving for $s$: $q(sa+(1-s)b)=sa$ gives $s=\\dfrac{qb}{a(1-q)+qb}$. Check: $0.368\\cdot0.08/(0.02\\cdot0.632+0.368\\cdot0.08)=0.02944/(0.01264+0.02944)=0.70$.</p><p>Estimating $a$ and $b$: run a randomised forced-choice survey on a random sample of explanations (asked of everyone in the sample, with a measured response rate), which gives unbiased $s$ on that sample and, joined with widget clicks for the same explanations, the click propensities by satisfaction state. Re-estimate them periodically, because they drift with UI changes and exam stress.</p>",
          "rubric": [
            { "pts": 1, "item": "q = 0.368" },
            { "pts": 1, "item": "Inversion formula for s, checked" },
            { "pts": 1, "item": "Practical estimation of a and b by a randomised survey" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "You will ask a random 1% of sessions a single satisfaction question; 30% of those asked answer. How many answers are needed for a 95% confidence half-width of 2 percentage points around $s\\approx0.7$, how many sessions, and how many days at 40,000 sessions per day? Name the bias that remains even with random prompting.",
          "hints": ["$n=z^2s(1-s)/h^2$."],
          "solution": "<p>$n=1.96^2\\cdot0.7\\cdot0.3/0.02^2=2{,}017$ answers. Prompts needed $2{,}017/0.3=6{,}723$; sessions $6{,}723/0.01\\approx672{,}300$, about 16.8 days at 40,000 sessions per day.</p><p>Random prompting removes selection into being asked, not non-response: the 30% who answer may differ from the 70% who do not, so a non-response bias remains. Mitigate by keeping the question one tap, comparing respondents with non-respondents on observable behaviour (rephrase rate, session length), and weighting. The book's warning applies: the smaller the share asked, the more weight on each answer and the more any bias matters.</p>",
          "rubric": [
            { "pts": 1.5, "item": "2,017 answers, 6,723 prompts, about 672,300 sessions, about 17 days" },
            { "pts": 1.5, "item": "Non-response bias named, with a mitigation" }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "In side-by-side comparisons, 40% of students click the first option regardless of content and the rest choose the better explanation. The new explanation style A is truly better in 55% of pairs. Compute the observed A win rate if A is always shown first, and if positions are randomised; show how to recover 55% from the randomised data.",
          "hints": ["Random-by-position clickers give A a win half the time when positions are randomised."],
          "solution": "<p>A always first: $0.6\\cdot0.55+0.4\\cdot1=0.73$.</p><p>Randomised: $0.6\\cdot0.55+0.4\\cdot0.5=0.53$.</p><p>Recovery: observed $=0.6p+0.2$, so $p=(0.53-0.2)/0.6=0.55$. The position-click share 0.4 is itself estimated from the randomised data, for instance from the first-position win rate across pairs of identical quality (A/A tests) or from a choice model with a position term.</p>",
          "rubric": [
            { "pts": 1, "item": "0.73 with fixed order" },
            { "pts": 1, "item": "0.53 with randomised order" },
            { "pts": 1, "item": "Correction to 0.55 and how the position share is estimated" }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "The team proposes to fine-tune the assistant weekly on explanations that received thumbs-up. Describe the degenerate loop this can create and one safeguard.",
          "hints": ["Who upvotes an explanation that agrees with the option they picked?"],
          "solution": "<p>Students upvote explanations that confirm their chosen answer, are short and encouraging; training on those makes the model more agreeable and less corrective, which earns more upvotes, so the loop amplifies sycophancy (Sharma et al. find that optimising against a model of human preference sometimes trades truthfulness for agreement). Exposure compounds it: upvoted styles are shown more, so they collect more votes. Safeguards: filter training data by answer-key correctness, never by approval alone; keep a randomised holdout on the frozen model and require that next-attempt accuracy on related items does not fall; track agreement-with-student-choice rate as a guard metric.</p>",
          "rubric": [
            { "pts": 1, "item": "Loop mechanism including sycophancy and exposure" },
            { "pts": 1, "item": "A concrete safeguard tied to ground truth or a holdout" }
          ]
        }
      ],
      "takeaway": "Feedback counts are produced by a response process that depends on the answer, the layout and the user's mood; model that process or randomise around it before using the counts."
    },
    {
      "id": "asd-inference-arch-x6",
      "title": "Design exercise: serving the study assistant through exam season",
      "points": 15,
      "difficulty": 3,
      "source": { "label": "AIE ch.9, §Inference Performance Metrics and §Inference Service Optimization; AIE ch.10, §AI Engineering Architecture steps 1 to 4 (motivated by)", "url": "", "relation": "motivated by" },
      "stem": "<p>All numbers are illustrative assumptions, not real business figures. The provider has 40,000 active students in the season. Normally a student asks 2 questions per day; in the 14 days before the exam, 5 per day. The busiest hour carries 15% of a day's questions. A typical request has 3,000 input tokens (1,000-token stable system prompt and policy, about 1,500 tokens of retrieved course passages, 500 tokens of question and history) and 400 output tokens. Assumed API prices per million tokens: strong model 3 USD input and 15 USD output; cheap model 0.25 USD input and 1.25 USD output. Cached input tokens are billed at a 90% discount (an assumption: in December 2026 hosted providers charge 2.5% to 10% of the input price for cached reads, depending on the model, and 1.25 times the input price for a cache write, which this exercise ignores). Streaming TPOT is about 30 ms and TTFT about 0.5 s.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the peak arrival rate in exam fortnight, the concurrent in-flight streams by Little's law, the output token rate at peak, and the KV memory those streams would need if the cheap tier were self-hosted on an 8B GQA model with 131,072 KV bytes per token and full 3,400-token contexts.",
          "hints": ["Time in system per request $\\approx0.5+400\\times0.03$ s."],
          "solution": "<p>Peak rate: $40{,}000\\cdot5\\cdot0.15/3{,}600=8.33$ requests/s. Time in system $0.5+12=12.5$ s, so by Little's law about $8.33\\times12.5\\approx104$ concurrent streams. Output token rate $8.33\\times400\\approx3{,}333$ tokens/s.</p><p>KV for 104 streams at 3,400 tokens: $104\\cdot3{,}400\\cdot131{,}072\\approx46.3$ GB if everything went to one self-hosted pool, which fits beside 16 GB of weights on an 80 GB GPU with paging, but leaves no headroom for spikes above the busiest-hour average; with 70% of traffic routed to the cheap tier the cheap pool needs about 32 GB. Memory is not the only limit: prefill alone would need $8.33\\times3{,}000\\times2P\\approx4\\times10^{14}$ FLOP/s, 40% of a 1,000 TFLOP/s dense peak before any inefficiency, so one GPU cannot carry both phases at peak. Plan for a burst factor (minute-level peaks above the hourly mean) and provider rate limits on the strong tier.</p>",
          "rubric": [
            { "pts": 1, "item": "8.33 requests/s" },
            { "pts": 1, "item": "About 104 concurrent streams by Little's law" },
            { "pts": 1, "item": "About 3,300 output tokens/s" },
            { "pts": 1, "item": "KV about 46 GB, with burst and routing caveats" }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Compute the cost per query for: strong only; a router sending 70% to the cheap model; the router plus prompt caching of the 1,000-token stable prefix; and all of that plus a 15% exact-cache hit rate on item-specific requests (hits cost nothing) and 0.0002 USD per query for guardrail and router models. Then compute the cost per student for a normal month (60 questions) and an exam month (16 normal days and 14 exam days, 102 questions).",
          "hints": ["Strong: $3{,}000\\times3+400\\times15$ micro-USD."],
          "solution": "<p>Strong: $(3{,}000\\cdot3+400\\cdot15)/10^6=0.0150$ USD. Cheap: $(3{,}000\\cdot0.25+400\\cdot1.25)/10^6=0.00125$. Routed: $0.7\\cdot0.00125+0.3\\cdot0.015=0.005375$.</p><p>Prompt caching of 1,000 tokens at 90% off: strong $0.015-1{,}000\\cdot3\\cdot0.9/10^6=0.0123$; cheap $0.00125-1{,}000\\cdot0.25\\cdot0.9/10^6=0.001025$; routed $0.7\\cdot0.001025+0.3\\cdot0.0123=0.0044075$.</p><p>Exact cache and guardrails: $0.85\\cdot0.0044075+0.0002=0.003946$ USD per query.</p><p>Per student: normal month strong-only $60\\cdot0.015=0.90$, full design $60\\cdot0.003946=0.24$ USD; exam month strong-only $1.53$, full design $0.40$ USD. The design cuts model spend by about 74%; the router supplies most of it, so its quality risk deserves most of the evaluation effort.</p>",
          "rubric": [
            { "pts": 1, "item": "0.015 and 0.00125 per query, routed 0.005375" },
            { "pts": 1, "item": "Prompt-cache figure 0.0044" },
            { "pts": 1, "item": "Full design 0.0039 per query" },
            { "pts": 1, "item": "Per-student monthly costs 0.90/0.24 and 1.53/0.40 USD with the interpretation" }
          ]
        },
        {
          "label": "c",
          "points": 7,
          "prompt": "Write a 1 to 2 page design doc for serving the assistant through exam season with these sections: requirements (functional; SLOs for latency, quality and cost), data, architecture, evaluation (offline and online), cost, risks (including privacy, safety and failure modes), monitoring. Use your numbers from (a) and (b).",
          "hints": ["Make every SLO a number with a percentile, and tie each risk to a monitor and a fallback."],
          "solution": "<p><strong>Requirements.</strong> Functional: answer course and QBank questions with citations to the provider's own material; explain items after an attempt; refuse secure or live-exam content; hand off administrative questions. SLOs: TTFT p95 at most 1.5 s, TPOT p95 at most 60 ms, availability 99.5% in exam fortnight; quality: citation-resolvable rate at least 98%, answer-key agreement on the numerical evaluation slice at least 95% (strong) and a non-inferiority margin for the cheap route; cost at most 0.50 USD per active student per exam month (assumption).</p><p><strong>Data.</strong> Course passages and QBank items with version ids (retrieval index rebuilt per content release); student questions and pseudonymous ids; no attempt history sent to external APIs beyond what the answer needs; logs retained 60 days, derived metrics longer; consent covers product improvement only.</p><p><strong>Architecture.</strong> Gateway in front of two model tiers (external strong model, cheap tier external or self-hosted with continuous batching and paged KV). Request path: PII scrub and secure-content detector, in parallel with the router; retrieval; stable prompt prefix first for prompt caching; generation streamed; output guardrail on citations and secure content, with a short buffer before streaming begins for high-risk intents. Exact cache keyed by (item id, content version, template, policy version); no semantic cache of answers. Batch path for explanation regeneration and study-plan jobs, shifted off peak. Capacity for about 104 concurrent streams at the busiest-hour average and 2x burst; gateway fallback to the other tier on provider errors or rate limits; admission control that degrades to the cheap tier with a notice rather than queueing beyond SLO.</p><p><strong>Evaluation.</strong> Offline: frozen sets per intent (numerical explanation slice graded against answer keys, conceptual questions graded by a calibrated judge, secure-content red-team set, out-of-scope set); router confusion matrix with hard-query recall; paired comparisons for any model or prompt change. Online: shadow the router on a strong-only sample to estimate misrouting loss; A/B on a holdout with next-attempt accuracy on related items as the primary outcome and latency and cost as guards; exam-eve load test on replayed traffic.</p><p><strong>Cost.</strong> About 0.0039 USD per query, 0.24 USD per student in a normal month and 0.40 USD in exam month, against 0.90 and 1.53 USD for strong-only; busiest hour spend about 118 USD. Sensitivities: strong share (each 10 points adds about 0.001 USD per query), output length, cache hit rates.</p><p><strong>Risks.</strong> Misrouted hard questions receiving wrong cheap answers (mitigation: escalation on low router confidence, cascade on scorer rejection); provider outage or rate limiting at peak (fallback, pre-negotiated limits); silent model change (pinned versions, daily canary); prompt-cache miss after a template change (prefix discipline, cost alert); cross-student leakage via cache (keys exclude personalised answers); secure content exposure (guardrails, cohort scoping); privacy of logs (pseudonymisation, retention, access audit); sycophantic answers under pressure (grading against answer keys, no approval-only training).</p><p><strong>Monitoring.</strong> TTFT and TPOT p95 by route and hour; goodput share; cost per active student per day with budget alerts; routing share and router confidence distribution; cache hit and audited false-hit rates; guardrail trigger and false-refusal rates; citation-resolvable rate; weekly labelled sample per route; resolved model id and prompt hash per request; incident review feeding the offline sets.</p>",
          "rubric": [
            { "pts": 1, "item": "Requirements with numeric SLOs for latency, quality and cost" },
            { "pts": 1, "item": "Data section: sources, versions, privacy and retention" },
            { "pts": 1.5, "item": "Architecture: gateway, router, two tiers, prompt-cache-aware prompt order, exact cache keys, batch path, capacity and fallbacks" },
            { "pts": 1, "item": "Evaluation: offline slices plus online holdout with an outcome metric" },
            { "pts": 1, "item": "Cost per student with assumptions and sensitivities" },
            { "pts": 1, "item": "Risks including privacy, safety and failure modes, each with a mitigation" },
            { "pts": 0.5, "item": "Monitoring tied to the SLOs and risks" }
          ]
        }
      ],
      "takeaway": "Exam-season serving is a queueing and routing problem with a cost constraint; size it with Little's law, price it per student, and put the evaluation effort where the savings come from (the router)."
    },
    {
      "id": "asd-inference-arch-x7",
      "title": "Design exercise: QBank answer cache and exam-integrity guardrails",
      "points": 14,
      "difficulty": 2,
      "source": { "label": "AIE ch.10, §Step 2. Put in Guardrails and §Step 4. Reduce Latency with Caches; Yan (2023), caching and guardrail patterns (motivated by)", "url": "https://eugeneyan.com/writing/llm-patterns/", "relation": "motivated by" },
      "stem": "<p>The team evaluates a semantic cache on 1,000 labelled production-like queries (illustrative numbers). At threshold 0.90 the cache would return 300 hits, of which 15 are false (the cached answer is wrong for the new question). At threshold 0.95 it returns 180 hits with 2 false. A hit saves 0.0044 USD of generation; each lookup costs 0.00002 USD; a wrong cached answer is assigned a cost of 0.50 USD (support contact, lost trust; an assumption).</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the expected value per 1,000 queries at each threshold, and the cost of a wrong answer at which each threshold breaks even. Interpret.",
          "hints": ["Value $=$ hits $\\times$ saving $-$ false hits $\\times$ error cost $-$ 1,000 $\\times$ lookup cost."],
          "solution": "<p>0.90: $300\\cdot0.0044-15\\cdot0.50-1{,}000\\cdot0.00002=1.32-7.50-0.02=-6.20$ USD per 1,000 queries.</p><p>0.95: $180\\cdot0.0044-2\\cdot0.50-0.02=0.792-1.00-0.02=-0.228$ USD.</p><p>Break-even error cost: $(1.32-0.02)/15=0.087$ USD at 0.90; $(0.792-0.02)/2=0.386$ USD at 0.95. Both lose money at the assumed 0.50 USD. The saving per hit is under half a cent, so even a 1% false-hit share of hits is expensive when errors cost tens of cents. The false-hit counts are also small samples (2 of 180 has a wide interval), so the 0.95 estimate is fragile. Conclusion: do not semantically cache final answers for this product; use exact item-keyed caching instead.</p>",
          "rubric": [
            { "pts": 1.5, "item": "-6.20 and -0.23 USD per 1,000 queries" },
            { "pts": 1.5, "item": "Break-even error costs 0.087 and 0.386 USD" },
            { "pts": 1, "item": "Interpretation including the small-sample caveat and the decision" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "List three ways any answer cache (exact or semantic) can leak or mis-serve in this product, and for each the key field or policy that prevents it.",
          "hints": ["Think about personal data, content versions and exam windows."],
          "solution": "<p>(1) An answer that used a student's attempt history or weak-area analytics served to another student (the book's return-policy example). Prevention: never cache personalised generations, or include the student scope in the key so they cannot be shared. (2) A stale explanation after an item or answer key is corrected. Prevention: content version in the key and invalidation on each release. (3) Secure or embargoed material (items in a live mock window, content licensed to one cohort) served outside its audience. Prevention: cohort and policy version in the key, cache disabled for secure items, and the output guardrail runs on cached responses as well as fresh ones. A fourth case: deletion requests that must purge cache entries derived from a student's text.</p>",
          "rubric": [
            { "pts": 1, "item": "Personalised-content leak and its prevention" },
            { "pts": 1, "item": "Stale content and versioned keys" },
            { "pts": 1, "item": "Secure or cohort-scoped content and guardrails on cached outputs" }
          ]
        },
        {
          "label": "c",
          "points": 7,
          "prompt": "Write a 1 to 2 page design doc for the assistant's caching and exam-integrity guardrails, with sections: requirements (functional; SLOs for latency, quality and cost), data, architecture, evaluation (offline and online), cost, risks (including privacy, safety and failure modes), monitoring. \"Exam integrity\" means: never reproduce items marked secure, never give answer keys for a mock exam during its active window, and refuse to work on content that appears to come from a live sitting of the real certification exam.",
          "hints": ["Guardrails are classifiers; give each a target false-negative and false-refusal rate, and say where it runs relative to streaming."],
          "solution": "<p><strong>Requirements.</strong> Functional: exact cache for item-specific explanations; guardrails for secure items, active mock windows and suspected live-exam content; graceful refusals that redirect to study material. SLOs: added latency from guardrails at most 150 ms p95 on input and a 300 ms pre-stream buffer on output for high-risk intents; secure-content leakage false-negative rate below 1% on the red-team set with an upper confidence bound reported; false-refusal rate below 3% on legitimate study questions; cache false hits zero by construction (exact keys); cost of guardrail models at most 0.0002 USD per query (assumption).</p><p><strong>Data.</strong> Item bank with flags (public practice, secure, mock form and window dates, cohort), content versions, and a fingerprint index of secure item stems (normalised n-gram hashes plus embeddings); a curated set of reported live-exam leaks, if the provider holds such reports, used only as detector training data; red-team prompts; student text pseudonymised, not used to train guardrails without consent.</p><p><strong>Architecture.</strong> Input guardrail in parallel with the router: PII scrub; secure-content matcher (exact fingerprint match, then embedding similarity with a high threshold, then a small classifier for paraphrases) on pasted text; live-exam detector (language such as \"I just sat the exam and question 14 said\", timing around official exam dates). Router decides intent; if an item id is present, look up the exact cache keyed by (item id, content version, template, policy version, cohort scope); on a miss, generate and write to the cache only if no personal data was used. Output guardrail on both cached and fresh responses: secure-fingerprint match on the output, active-window check for mock answer keys, citation check. Streaming is held for a short buffer on high-risk intents so the output check runs before the first tokens are shown. Refusals use stock text that points to permitted practice material and are logged for review.</p><p><strong>Evaluation.</strong> Offline: red-team set of secure-item paraphrases and extraction attempts (target recall at least 99%), legitimate questions near secure topics (false-refusal rate), cache key correctness tests (version bump invalidates, personalised outputs never cached). Online: shadow mode for two weeks logging would-be blocks; weekly human review of a sample of blocks and passes; canary leak probes daily.</p><p><strong>Cost.</strong> Exact cache hit rate on item-specific requests (assume 15%) saves about 0.0044 USD per hit; guardrail models about 0.0002 USD per query; net about 0.0039 USD per query in the serving design; human review a few hours per week. Semantic answer caching rejected on the expected-value analysis of part (a).</p><p><strong>Risks.</strong> Paraphrased secure content evading the matcher (mitigation: layered detection, red-team refresh after each item release); over-refusal of legitimate study questions near secure topics (tracked false-refusal rate, appeal path); stale cache after a key correction (versioned keys, release-triggered purge); cross-student leak (no personalised entries); privacy of pasted text in logs (pseudonymisation, retention limits); adversarial students probing the detector (rate limits and anomaly detection on repeated near-matches); streamed tokens shown before a block (pre-stream buffer).</p><p><strong>Monitoring.</strong> Guardrail trigger rates by type and hour (spikes around exam dates), false-refusal rate from weekly labels, red-team probe pass rate daily, cache hit rate and invalidations per release, any output fingerprint match on a served response as a page-level incident, latency added by guardrails, cost per query.</p>",
          "rubric": [
            { "pts": 1, "item": "Requirements with numeric latency, leakage, false-refusal and cost targets" },
            { "pts": 1, "item": "Data: item flags, versions, fingerprint index, privacy" },
            { "pts": 1.5, "item": "Architecture: parallel input guardrails, exact versioned cache keys, output guardrail on cached and fresh outputs, streaming buffer" },
            { "pts": 1, "item": "Evaluation: red-team recall, false refusals, shadow mode" },
            { "pts": 1, "item": "Cost with assumptions and the rejection of semantic answer caching" },
            { "pts": 1, "item": "Risks with mitigations, including privacy and adversarial probing" },
            { "pts": 0.5, "item": "Monitoring tied to the guardrails and cache" }
          ]
        }
      ],
      "takeaway": "When wrong answers are costly, cache only what an exact key can prove identical, and treat every guardrail as a classifier with measured miss and false-refusal rates."
    }
  ]
});
