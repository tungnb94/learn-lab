LAB.module("ai-system-design", {
  "id": "asd-inference-arch",
  "order": 9,
  "title": "Inference optimization, AI engineering architecture and user feedback",
  "summary": "AIE ch.9 (Inference Optimization) and ch.10 (AI Engineering Architecture and User Feedback). Part one is the physics of serving: why prefill is compute-bound and decode is bandwidth-bound (the roofline argument), the latency, throughput and goodput metrics that follow from it, the KV-cache memory budget, and the model-level (quantization, speculative decoding, attention and KV-cache design, kernels) and service-level (batching, prefill/decode disaggregation, prompt caching, parallelism) techniques that attack each bottleneck. Part two is the application around the model: context construction, guardrails, router and gateway, exact and semantic caches, agent patterns, monitoring, observability and orchestration, and finally user feedback as a biased, self-influencing data source. Running case: serving the exam-prep study assistant through exam-season peaks at a defensible cost per student.",
  "sources": [
    {
      "label": "AIE ch.9 — Inference Optimization (Huyen, AI Engineering, O'Reilly 2025)",
      "url": ""
    },
    {
      "label": "AIE ch.10 — AI Engineering Architecture and User Feedback",
      "url": ""
    },
    {
      "label": "Huyen (2024) — Building A Generative AI Platform",
      "url": "https://huyenchip.com/2024/07/25/genai-platform.html"
    },
    {
      "label": "Yan (2023) — Patterns for Building LLM-based Systems & Products",
      "url": "https://eugeneyan.com/writing/llm-patterns/"
    },
    {
      "label": "Agarwal et al. (Databricks, 2023) — LLM Inference Performance Engineering: Best Practices",
      "url": "https://www.databricks.com/blog/llm-inference-performance-engineering-best-practices"
    },
    {
      "label": "Leviathan, Kalman & Matias (ICML 2023) — Fast Inference from Transformers via Speculative Decoding",
      "url": "https://arxiv.org/abs/2211.17192"
    },
    {
      "label": "Kwon et al. (SOSP 2023) — Efficient Memory Management for Large Language Model Serving with PagedAttention",
      "url": "https://arxiv.org/abs/2309.06180"
    },
    {
      "label": "Yu et al. (OSDI 2022) — Orca: A Distributed Serving System for Transformer-Based Generative Models",
      "url": "https://www.usenix.org/conference/osdi22/presentation/yu"
    },
    {
      "label": "Zhong et al. (OSDI 2024) — DistServe: Disaggregating Prefill and Decoding for Goodput-optimized LLM Serving",
      "url": "https://arxiv.org/abs/2401.09670"
    },
    {
      "label": "Yan, Bischof, Frye, Husain, Liu & Shankar (2024) — What We've Learned From A Year of Building with LLMs",
      "url": "https://applied-llms.org/"
    }
  ],
  "lessons": [
    {
      "id": "asd-inference-arch-1",
      "title": "Where the time goes: prefill, decode and the ceiling from bandwidth",
      "minutes": 30,
      "links": [
        {
          "label": "AIE ch.9, §Inference Overview (Chip Huyen, AI Engineering, O'Reilly 2025)",
          "url": ""
        },
        {
          "label": "vLLM blog (April 2026): 8-bit KV cache, with time per token against context length",
          "url": "https://vllm.ai/blog/2026-04-22-fp8-kvcache"
        },
        {
          "label": "NVIDIA: H100 data sheet",
          "url": "https://www.nvidia.com/en-us/data-center/h100/"
        },
        {
          "label": "NVIDIA: H200 data sheet",
          "url": "https://www.nvidia.com/en-us/data-center/h200/"
        },
        {
          "label": "Claude: batch processing",
          "url": "https://platform.claude.com/docs/en/build-with-claude/batch-processing"
        }
      ],
      "focus": "<h3>Outline</h3>\n<ul><li>Two phases with two different limits: reading the prompt, writing the answer.</li><li>Worked example: the ceiling on writing speed from one division, and a check against a published measurement.</li><li>What a batch changes, and where the gain ends.</li><li>What this decides: the card, the batch API, streaming.</li></ul>\n<h3>Key ideas</h3>\n<p>The starting point is the section \"Inference Overview\" of chapter 9 of Chip Huyen, <em>AI Engineering</em>. The roofline model and the reason why a cache of past tokens is valid are assumed; both are in <a href=\"#/m/agt-foundations/learn/1\">the lesson on how a language model runs</a>. The calculations are ours. Data sheets, prices and blog posts were read on 30 December 2026.</p>\n<p>A language model answers in two phases.</p>\n<ul><li><strong>Prefill</strong> reads the prompt. All its tokens go through the model together. The weights are read from memory once and used for thousands of tokens, so the arithmetic units are the limit. The phase ends with the first output token.</li>\n<li><strong>Decode</strong> writes the rest, one token per step. Each step reads all the weights again, and the stored state of all earlier tokens (the KV cache), to do a small amount of arithmetic. The memory bandwidth is the limit.</li></ul>\n<p>The two limits are different numbers on the data sheet. A card with twice the arithmetic and the same bandwidth reads prompts faster and writes no faster.</p>\n<h3>Worked example: the ceiling on writing speed</h3>\n<p>Take Llama 3.1 8B with <a href=\"https://huggingface.co/unsloth/Meta-Llama-3.1-8B-Instruct\">8.03 billion parameters</a> in 16-bit numbers: 16.06 GB. The card is an <a href=\"https://www.nvidia.com/en-us/data-center/h100/\">H100 SXM</a>: 3.35 TB/s of memory bandwidth and about 989 TFLOP/s for 16-bit numbers. (The data sheet prints 1,979 \"with sparsity\". Halve it for ordinary models.)</p>\n<div class=\"ex\"><p><strong>One request.</strong> A step reads at least the weights:</p>\n<p>$$\\frac{16.06\\ \\text{GB}}{3{,}350\\ \\text{GB/s}}=4.79\\ \\text{ms per token},\\qquad \\text{at most }209\\ \\text{tokens per second.}$$</p>\n<p>The arithmetic for one token is about two operations per parameter, 16 billion, which takes 0.016 ms. So the arithmetic units are idle for more than 99% of the time. Reading a prompt of 3,000 tokens is the opposite case: one pass over the weights, still 4.8 ms, but 48.2 trillion operations, 48.7 ms at the peak rate and in practice longer.</p>\n<p><strong>The cache.</strong> This model stores 131,072 bytes per past token (<a href=\"#/m/asd-inference-arch/learn/3\">the lesson on the KV cache</a> derives it). With 3,200 tokens in the context that is 0.42 GB more per step, and 4.92 ms.</p></div>\n<p>Is a bound from a data sheet close to reality? The authors of vLLM, a serving library, <a href=\"https://vllm.ai/blog/2026-04-22-fp8-kvcache\">measured</a> this model on an H100 in 2026. Time per token was a straight line: 6.44 ms, plus 0.0000437 ms for each token of context. Our bounds are 4.79 ms and $131{,}072/3.35\\cdot10^{12}$ seconds, which is 0.0000391 ms. So the weights were read at 74% of the printed bandwidth, if all of the fixed time was reading, and the cache at 90%. For planning, 70 to 80% of the bandwidth is a reasonable assumption until you have measured.</p>\n<p><strong>Three changes to the example.</strong></p>\n<ul><li>An <a href=\"https://www.nvidia.com/en-us/data-center/h200/\">H200</a> has the same arithmetic and 4.8 TB/s. The ceiling rises to 299 tokens per second; the prompt is not read any faster.</li>\n<li>A consumer card with 12 GB and 360 GB/s cannot hold the 16-bit weights. In a 4-bit format, at about 4.5 bits per parameter with its scales, they are 4.5 GB. The ceiling is 80 tokens per second.</li>\n<li>If the prompt grows to 100,000 tokens, the cache is 13.1 GB, and a step reads almost twice as much. Long conversations also write more slowly.</li></ul>\n<h3>What a batch changes</h3>\n<p>If the server advances $B$ requests in the same step, the weights are still read once. Only the caches are read per request. With $S$ tokens of context each, $M$ bytes of weights, $k$ bytes of cache per token and bandwidth $W$, all requests together write</p>\n<p>$$\\frac{B\\,W}{M+B\\,S\\,k}\\ \\text{tokens per second, and never more than}\\ \\frac{W}{S\\,k}.$$</p>\n<table><thead><tr><th>Requests in the batch</th><th>Bytes per step</th><th>Time per step</th><th>Tokens/s, each</th><th>Tokens/s, all</th></tr></thead><tbody>\n<tr><td>1</td><td>16.5 GB</td><td>4.9 ms</td><td>203</td><td>203</td></tr>\n<tr><td>8</td><td>19.4 GB</td><td>5.8 ms</td><td>173</td><td>1,380</td></tr>\n<tr><td>32</td><td>29.5 GB</td><td>8.8 ms</td><td>114</td><td>3,636</td></tr>\n<tr><td>128</td><td>69.7 GB</td><td>20.8 ms</td><td>48</td><td>6,148</td></tr></tbody></table>\n<p>These are ceilings for $S=3{,}200$, not measurements. The first requests are almost free: eight of them cost each user 15% of the speed and give 6.8 times the output. Later ones are not. At 128 requests the cache is 77% of the traffic, and the limit for any batch is 7,987 tokens per second. This is why servers batch, and why the cache, not the weights, decides what a busy server can do.</p>\n<h3>What it decides</h3>\n<ul><li><strong>Which card.</strong> Long inputs with short answers (classify a filing, extract five numbers) need arithmetic. Long answers and chat need bandwidth, and memory for the caches.</li>\n<li><strong>Which API.</strong> Work that nobody waits for can go to a batch endpoint, where the provider fills its machines at quiet times. Claude's <a href=\"https://platform.claude.com/docs/en/build-with-claude/batch-processing\">batch API</a> costs half the normal price for input and output. Most batches finish within an hour, and one that has not finished after 24 hours expires. A plan must allow for that second case.</li>\n<li><strong>Streaming.</strong> Showing tokens as they are written hides the decode time, because people read more slowly than the model writes. It does not shorten the prefill. And a check of the finished answer, for instance that each figure is in the source, can then only correct what the reader has already seen. Stream explanations; hold back numbers until they are checked.</li></ul>\n<h3>Predict before you read</h3>\n<ul><li>You move the 8B model to a card with twice the arithmetic and the same bandwidth. Which of the two phases gets faster, and what does a user of a chat with short prompts notice?</li><li>Before looking at the table: does a batch of 32 write 32 times as much as a batch of one? What takes the difference?</li><li>A provider charges five times as much for an output token as for an input token. Which part of this lesson explains the direction?</li></ul>\n<h3>Running case</h3>\n<p>An invented exam-preparation course runs a study assistant. A question arrives with 3,000 tokens of evidence and gets 400 tokens of explanation. If the course hosted the 8B model itself, the ceilings above say 49 ms for the prompt and $400\\times4.92\\ \\text{ms}\\approx2.0$ seconds for the answer, alone on the card. With 32 students at once the answer takes $400\\times8.8\\ \\text{ms}=3.5$ seconds. Students read explanations as they appear, so 114 tokens per second for each is far more than enough. The nightly job that tags 20,000 exercises has no reader at all and goes to the batch endpoint.</p>\n<h3>Equity-QR angle</h3>\n<p>A research archive has the opposite shape. Extracting 10 fields from a filing means 60,000 tokens in and perhaps 300 out. More than 99% of the tokens are prefill, and on a shared server so is most of the time. For such work compare cards by arithmetic per dollar, ignore the advertised tokens per second, which describe decode, and send whatever can wait until the next morning to a batch endpoint. A daily run that must be ready before the open needs a fallback for the batch that expires.</p>\n<h3>For the design document</h3>\n<table><thead><tr><th>Item</th><th>Filled in (invented)</th></tr></thead><tbody>\n<tr><td>Workloads</td><td>A: explanations, 3,000 in / 400 out, a student waits. B: tagging, 800 in / 20 out, overnight.</td></tr>\n<tr><td>Limit in each</td><td>A: bandwidth, then cache memory. B: arithmetic.</td></tr>\n<tr><td>Floor</td><td>8B model, 16-bit, 3.35 TB/s: 4.8 ms per token alone, 8.8 ms with 32 requests. Planned: floor divided by 0.75, until measured.</td></tr>\n<tr><td>API</td><td>A: online, streamed; the check of quoted figures runs before they are shown. B: batch; submitted 20:00, needed 07:00, online fallback at 05:00.</td></tr>\n<tr><td>To measure</td><td>Time per token against context length on our server; the slope and the intercept should be near the floor.</td></tr></tbody></table>\n<h3>Leave with</h3>\n<p>Prefill is limited by arithmetic, decode by memory bandwidth. Divide the bytes read per step by the bandwidth, and you have a floor on the time per token before you rent anything. Batching shares the reading of the weights but not of the caches, so its gain has a limit you can compute. <a href=\"#/m/asd-inference-arch/learn/1\">The next lesson</a> adds the load: what happens when requests arrive at random times.</p>"
    },
    {
      "id": "asd-inference-arch-2",
      "title": "Metrics and load: what users wait for and what a server can promise",
      "minutes": 95,
      "links": [
        {
          "label": "AIE ch.9, §Inference Performance Metrics; §AI Accelerators (Chip Huyen, AI Engineering, O'Reilly 2025)",
          "url": ""
        },
        {
          "label": "Agrawal et al. (2025), On Evaluating Performance of LLM Inference Serving Systems",
          "url": "https://arxiv.org/abs/2507.09019"
        },
        {
          "label": "Zhong et al. (2024), DistServe",
          "url": "https://arxiv.org/abs/2401.09670"
        },
        {
          "label": "Schroeder, Wierman and Harchol-Balter (2006), Open Versus Closed: A Cautionary Tale",
          "url": "https://www.usenix.org/conference/nsdi-06/open-versus-closed-cautionary-tale"
        },
        {
          "label": "vLLM: benchmark tool",
          "url": "https://docs.vllm.ai/en/latest/benchmarking/cli/"
        },
        {
          "label": "Patil (2026), Beyond Per-Token Pricing",
          "url": "https://arxiv.org/abs/2606.11690"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Time to first token, time per output token, the gaps the average hides, and the thinking nobody sees.</li><li>Percentiles, throughput, and goodput with its two definitions.</li><li>Proof of Little's law, and what it does and does not need.</li><li>Worked example: one GPU near saturation, by formula and by simulation, with even and with bursty arrivals.</li><li>Why a test with 64 looping clients looks better than reality; a protocol for an honest benchmark.</li><li>Accelerators as a buyer sees them: four numbers and a price.</li></ul>\n<h3>Key ideas</h3><ul><li>An average over the answer hides stalls, and an average over users hides the slow ones. State limits as percentiles, for the first token and for the later ones separately.</li><li>$L=\\lambda W$ holds for any stable system with finite averages, whatever the distributions. It converts between load, time and memory.</li><li>If each request costs $D$ seconds of the GPU, time per token grows like $a/(1-\\lambda D)$. It is flat for a long time and then rises quickly.</li><li>Goodput, the requests per second that meet the limits, peaks below capacity and then falls to zero. Bursts lower the peak.</li><li>A closed test cannot overload the server, because slow answers slow down the test.</li></ul>\n<h3>Predict before you read</h3><ul><li>A GPU can serve at most 6.2 requests per second. At what rate would you stop accepting more if 9 of 10 answers have to be on time? Write down a number first.</li><li>Same average rate, but requests come in bursts. How much of that number is left?</li><li>A server passes a load test at 5 requests per second with all answers on time, and in production at the same rate one answer in seven is late. Nobody lied. What differs?</li></ul>\n<h3>Running case</h3><p>The invented exam-preparation course considers hosting an 8B model for its study assistant. The lesson sizes that server for the evening before an exam, writes the limits down, and finds that one card is enough for 4.5 requests per second with even arrivals, and for 3 with bursts.</p>\n<h3>Equity-QR angle</h3><p>The numbers are those of an execution desk: a mean fill time says little, the tail costs money, and requests come in clusters. On a results day all analysts ask at once, about the same companies. Size the server with arrivals recorded on such a day. A Poisson stream with the same average gives a wrong answer in the pleasant direction, as a Gaussian does for returns.</p>\n<h3>Leave with</h3><ul><li>A table of limits per workload: percentile, value, and the load at which it must hold.</li><li>The formula for time per token under load, and its two inputs.</li><li>A benchmark protocol you can apply to a vendor's claim.</li></ul>"
    },
    {
      "id": "asd-inference-arch-3",
      "title": "Compression and speculative decoding: faster, and still the same model?",
      "minutes": 95,
      "links": [
        {
          "label": "AIE ch.9, §Model Optimization (Chip Huyen, AI Engineering, O'Reilly 2025)",
          "url": ""
        },
        {
          "label": "Leviathan, Kalman and Matias (2023), Fast Inference from Transformers via Speculative Decoding",
          "url": "https://arxiv.org/abs/2211.17192"
        },
        {
          "label": "Chen et al. (2023), Accelerating LLM Decoding with Speculative Sampling",
          "url": "https://arxiv.org/abs/2302.01318"
        },
        {
          "label": "Liu et al. (2026), Speculative Decoding: Performance or Illusion?",
          "url": "https://arxiv.org/abs/2601.11580"
        },
        {
          "label": "Kurtic et al. (2024), Give Me BF16 or Give Me Death?",
          "url": "https://arxiv.org/abs/2411.02355"
        },
        {
          "label": "Mekala et al. (2025), quantization with long inputs and outputs",
          "url": "https://arxiv.org/abs/2505.20276"
        },
        {
          "label": "vLLM: speculative decoding",
          "url": "https://docs.vllm.ai/en/latest/features/speculative_decoding/"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Methods that change the model, and methods that leave its distribution alone.</li><li>Worked example: what 4-bit weights gain with one request and with 128.</li><li>How to test quality after quantization: which data, how many, on which server.</li><li>Speculative decoding: a proof that whole answers keep their distribution, and the change that breaks it.</li><li>Expected tokens per round, with constant and with varying acceptance.</li><li>Worked example: when speculation slows the server down.</li></ul>\n<h3>Key ideas</h3><ul><li>Quantizing the weights shrinks the part of the traffic that a batch shares. The gain is large for one user and small on a full server.</li><li>A quantized model is another model. Test it like a new version, on the server that will run it, and look at long contexts, numbers and languages other than English.</li><li>Speculative sampling gives output with exactly the law of the large model, for any draft model. A bad draft costs time, not quality.</li><li>With acceptance $\\alpha$ and $\\gamma$ draft tokens a round gives $1+\\alpha+\\dots+\\alpha^\\gamma$ tokens. It pays as long as checking $\\gamma+1$ tokens costs about as much as making one. On a busy server with short contexts that stops being true.</li></ul>\n<h3>Predict before you read</h3><ul><li>4-bit weights are 3.6 times smaller. How much faster is a step with 64 requests of 3,200 tokens each?</li><li>The draft model proposes a token, and you discard proposals it was unsure about. Does the output keep the distribution of the large model?</li><li>Two pairs of models: one accepts 75% of the drafts, the other 81%. Can the first give the larger speed-up?</li></ul>\n<h3>Running case</h3><p>The invented equity assistant extracts figures from filings and drafts notes. A colleague proposes a 4-bit version of the model and, as a second step, speculative decoding. The lesson decides both: the first with a test of 1,500 paired documents, the second with a calculation at the load the server really has.</p>\n<h3>Equity-QR angle</h3><p>The test after quantization is a paired comparison of two strategies on the same days. The variance comes from the cases where they differ, and the question is not \"is the difference significant\" but \"can I rule out a loss of more than two points\". A small sample that finds no significant difference has shown nothing.</p>\n<h3>Leave with</h3><ul><li>One sentence each on what quantization and speculation preserve.</li><li>The three-step argument of the proof, and why it fails when proposals are filtered.</li><li>A test plan with a margin, a sample size and named slices.</li></ul>"
    },
    {
      "id": "asd-inference-arch-4",
      "title": "Attention and the KV cache: size, paging and number format",
      "minutes": 85,
      "links": [
        {
          "label": "AIE ch.9, §Model Optimization: attention mechanism optimization; kernels and compilers (Chip Huyen, AI Engineering, O'Reilly 2025)",
          "url": ""
        },
        {
          "label": "Kwon et al. (2023), Efficient Memory Management for LLM Serving with PagedAttention",
          "url": "https://arxiv.org/abs/2309.06180"
        },
        {
          "label": "Ainslie et al. (2023), GQA",
          "url": "https://arxiv.org/abs/2305.13245"
        },
        {
          "label": "DeepSeek-V2 (2024), multi-head latent attention",
          "url": "https://arxiv.org/abs/2405.04434"
        },
        {
          "label": "vLLM blog (April 2026): the state of the 8-bit KV cache",
          "url": "https://vllm.ai/blog/2026-04-22-fp8-kvcache"
        },
        {
          "label": "vLLM blog (May 2026): a study of TurboQuant",
          "url": "https://vllm.ai/blog/2026-05-11-turboquant"
        },
        {
          "label": "Dao et al. (2022), FlashAttention",
          "url": "https://arxiv.org/abs/2205.14135"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Bytes per token from a published configuration: many, few or one key-value head.</li><li>Windows, latent attention and hybrids: what 2026 models do to the formula.</li><li>How many requests fit: average, spread and declared maximum.</li><li>Paging: the waste of a reservation, a bound on the waste of blocks, and what happens when memory runs out.</li><li>An 8-bit cache: gains, evidence, and one instructive failure. Then 4 bits.</li><li>Kernels and compilers, and attention kernels in one paragraph.</li><li>Design exercise: seven filings or eighteen on one card.</li></ul>\n<h3>Key ideas</h3><ul><li>The cache takes $2Lhdb$ bytes per token: layers, key-value heads, dimension of a head, bytes per number. Only full-attention layers grow without limit.</li><li>Fewer key-value heads are a decision of whoever trained the model. You can only choose a model that has them.</li><li>Paging replaces a reservation for the worst case with blocks taken when needed. The waste is less than one block per request.</li><li>An 8-bit cache doubles the number of requests and speeds up long contexts. Its quality depends on the kernel as well as on the format.</li></ul>\n<h3>Predict before you read</h3><ul><li>An 8B and a 30B model, both 2025 or later. Which needs more cache for a document of 60,000 tokens? Are you sure?</li><li>A server reserves 8,192 tokens for each request, and requests use 3,200 on average. What part of the memory is used?</li><li>You store the cache in 8 bits. Is a chat of 2,000 tokens faster afterwards?</li></ul>\n<h3>Running case</h3><p>The invented equity assistant should keep whole filings of 60,000 tokens in context so that analysts can ask several questions. The first plan counted the weights, found 16 GB on an 80 GB card, and promised 20 parallel documents. The lesson finds the real number, seven, and three ways to raise it.</p>\n<h3>Equity-QR angle</h3><p>Paging is margining by actual use instead of by gross limits. It lets many more positions on the same capital, and it needs a rule for the day when everybody draws at once. In a server that rule is preemption: somebody's work is thrown away and redone. Know who pays, and how often it happens, before you raise the limit.</p>\n<h3>Leave with</h3><ul><li>The cache of any model from five numbers in its configuration file.</li><li>A capacity estimate that includes the spread of lengths.</li><li>A list of what to test before you switch on a smaller cache format.</li></ul>"
    },
    {
      "id": "asd-inference-arch-5",
      "title": "Batching, disaggregation, prefix caching and parallel serving",
      "minutes": 100,
      "links": [
        {
          "label": "AIE ch.9, §Inference Service Optimization (Chip Huyen, AI Engineering, O'Reilly 2025)",
          "url": ""
        },
        {
          "label": "Yu et al. (2022), Orca: iteration-level scheduling",
          "url": "https://www.usenix.org/conference/osdi22/presentation/yu"
        },
        {
          "label": "Agrawal et al. (2024), Sarathi-Serve: chunked prefill",
          "url": "https://arxiv.org/abs/2403.02310"
        },
        {
          "label": "Zhong et al. (2024), DistServe: disaggregated prefill and decoding",
          "url": "https://arxiv.org/abs/2401.09670"
        },
        {
          "label": "vLLM: Optimization and Tuning",
          "url": "https://docs.vllm.ai/en/stable/configuration/optimization/"
        },
        {
          "label": "vLLM: Automatic Prefix Caching, design",
          "url": "https://docs.vllm.ai/en/stable/design/prefix_caching/"
        },
        {
          "label": "vLLM: Disaggregated prefilling",
          "url": "https://docs.vllm.ai/en/stable/features/disagg_prefill/"
        },
        {
          "label": "vLLM: Parallelism and scaling",
          "url": "https://docs.vllm.ai/en/stable/serving/parallelism_scaling/"
        },
        {
          "label": "Claude: prompt caching",
          "url": "https://platform.claude.com/docs/en/build-with-claude/prompt-caching"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>One card as a line: a step costs $a+bB$ for $B$ sequences.</li><li>Static groups against continuous batching, and what the longest answer costs.</li><li>Prefill that stops everybody, chunks, and the load $\\rho$ of a card.</li><li>Prefix reuse: how a server finds a prefix, the best order of a prompt, the life of an entry.</li><li>Separate cards for prefill and decoding; copies, slices and stages.</li></ul><h3>Key ideas</h3><ul><li><strong>The spread of the lengths is the gain.</strong> Continuous batching produces $\\mathbb E[M_B]/\\mathbb E[N]$ times the tokens of fixed groups if steps take equally long, where $M_B$ is the longest of $B$ answers.</li><li><strong>Load adds up over questions.</strong> $\\rho=\\lambda(P_u/R+bO)$ and mean time per token $a/(1-\\rho)$. The weights do not appear in $\\rho$.</li><li><strong>Chunks move time, they do not save it.</strong> The worst gap shrinks, the average stays.</li><li><strong>Order the parts of a prompt by $pL/(1-p)$,</strong> not by stability alone. A date in line one makes the reuse zero.</li><li><strong>Separation serves strict limits, not throughput.</strong> Two sources that seem to disagree about it count different things.</li></ul><h3>Predict before you read</h3><ol><li>Four answers of 100, 200, 300 and 1,000 tokens run as one fixed group. Which share of the places does work?</li><li>A paper reports 7.4 times more requests with separate prefill cards. The documentation of a server says the technique does not improve throughput. How can both be true?</li><li>You have four cards and a model that fits on one. When would you still cut it into four slices?</li></ol><h3>Running case</h3><p>The course provider has to run its study assistant inside a hospital group's data center: 3 questions per second, bursts of 6, one card may fail. The text computes how many cards are needed and which of these techniques earns its place.</p><h3>Equity-QR angle</h3><p>A weekly job that reads 50,000 filings is limited by tokens per second and not by the first word. Sort the prompt so that instructions and the schema come first and the filing last, use a serving library, and ignore separation. If the job shares a card with an interactive assistant, Result 2 tells you what it does to the others: every filing is a long prefill.</p><h3>Leave with</h3><p>The load of one card for your own question, in card-seconds, with the part a better order of the prompt would remove.</p>"
    },
    {
      "id": "asd-inference-arch-6",
      "title": "The architecture in five steps: context, guardrails, router, cache, agent",
      "minutes": 90,
      "links": [
        {
          "label": "AIE ch.10, §AI Engineering Architecture (Chip Huyen, AI Engineering, O'Reilly 2025)",
          "url": ""
        },
        {
          "label": "Amazon Bedrock Guardrails: streaming responses",
          "url": "https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-streaming.html"
        },
        {
          "label": "Claude: pricing",
          "url": "https://platform.claude.com/docs/en/about-claude/pricing"
        },
        {
          "label": "Switchcraft (2026): routing for agents that use tools",
          "url": "https://arxiv.org/abs/2605.07112"
        },
        {
          "label": "vCache (2025): semantic caching with an error limit",
          "url": "https://arxiv.org/abs/2502.03771"
        },
        {
          "label": "Synchronous Verified Semantic Caching (2026)",
          "url": "https://arxiv.org/abs/2611.40702"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Four questions for each component: what it adds, costs, breaks, and does when it is down.</li><li>Context and permissions; guardrails, false alarms and streaming.</li><li>Gateway, router and cascade, and the price of changing models inside a conversation.</li><li>Three kinds of cache; when a semantic cache pays, and why it gets worse as it fills.</li><li>The agent step; a plan for six weeks.</li></ul><h3>Key ideas</h3><ul><li><strong>Parts in a row multiply their failures.</strong> Five at 99.9% give 99.5%, unless some of them may fail without stopping the answer.</li><li><strong>Rare attacks make weak filters unfair.</strong> At 0.2% attacks and 1% false alarms, 85% of the stopped questions are honest.</li><li><strong>Compare money with mistakes.</strong> A router is worth it below a certain cost per wrong answer, and this limit falls when questions get harder.</li><li><strong>A switched model has read nothing.</strong> One large answer at the end of a small conversation can cost as much as several.</li><li><strong>A semantic cache is a classifier.</strong> It pays only if the wrong share among its hits is below $c/\\ell$. If mistakes are expensive, there may be no good threshold at all.</li></ul><h3>Predict before you read</h3><ol><li>A cache fires for 80% of true matches and 10% of false ones. 60% of the questions have a true match. Which share of the hits is wrong?</li><li>Every other question of a conversation goes to a model that costs a twentieth. How much of the bill do you expect to save?</li><li>Which component of your own system should stop the answer when it fails, and which should not?</li></ol><h3>Running case</h3><p>The provider's assistant is one call with retrieval. Five additions are proposed, and two engineers have six weeks. The worked answer builds three and refuses two, with numbers.</p><h3>Equity-QR angle</h3><p>\"Revenue of the company in the third quarter\" and the same question about the second quarter are near neighbors in most vector spaces. For a research assistant a semantic cache is therefore a machine for wrong numbers with a source. Use an exact cache whose key contains company, period, field and the analysis date $T$.</p><h3>Leave with</h3><p>One line per component of your system: what it prevents, what it costs, how it fails, and which number would make you remove it.</p>"
    },
    {
      "id": "asd-inference-arch-7",
      "title": "Monitoring and orchestration: a metric per failure, and the delay until you notice",
      "minutes": 40,
      "links": [
        {
          "label": "AIE ch.10, §Monitoring and Observability; §AI Pipeline Orchestration (Chip Huyen, AI Engineering, O'Reilly 2025)",
          "url": ""
        },
        {
          "label": "Chen, Zaharia, Zou (2023), How Is ChatGPT's Behavior Changing over Time?",
          "url": "https://arxiv.org/abs/2307.09009"
        },
        {
          "label": "OpenTelemetry: semantic conventions for generative AI",
          "url": "https://github.com/open-telemetry/semantic-conventions-genai"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>What the general lessons on monitoring already give you.</li><li>From feared failures to metrics, one each.</li><li>What to log for one answer.</li><li>Worked example: how many wrong answers before somebody notices?</li><li>Orchestration: when a framework earns its place.</li></ul><h3>What is already covered</h3><p>Service levels, alarms, traces and incidents are in <a href=\"#/m/asd-deploy-monitor/learn/7\">Service levels, observability and incidents</a>. Audits of quality by samples are in <a href=\"#/m/asd-deploy-monitor/learn/9\">Measuring quality in production</a>, and changes in the questions in <a href=\"#/m/asd-deploy-monitor/learn/6\">Drift</a>. This lesson adds what is special about a language model in the path. It fails without an error code. A wrong answer arrives in time, in good grammar, with status 200. Three numbers from operations still describe how good you are at this: the mean time to detection, the mean time to recovery, and the share of changes that cause a failure.</p><h3>A metric for each failure</h3><p>Do not start from the list of metrics a tool offers. Write down what you fear, then ask which number would move first. For the study assistant of our invented course provider:</p><table><thead><tr><th>Failure</th><th>Metric that moves first</th><th>Check</th></tr></thead><tbody><tr><td>Invents a source</td><td>Share of answers citing a passage that was not in the context</td><td>Code, every answer</td></tr><tr><td>Claims more than the source says</td><td>Share of claims without support</td><td><a href=\"#/m/agt-evaluation/learn/2\">Model as judge</a>, compared with people on a sample</td></tr><tr><td>Retrieval finds nothing useful</td><td>Share of questions with no passage above the usual score, per course</td><td>Code, every answer</td></tr><tr><td>Refuses too often</td><td>Share of refusals and of filter stops, per course</td><td>Code; read 50 a month</td></tr><tr><td>The model behind the name has changed</td><td>Score on a fixed set of questions; answer length</td><td>Daily run</td></tr><tr><td>Becomes slow</td><td>First word and time per token, 95th percentile</td><td>Code</td></tr><tr><td>Becomes expensive</td><td>Cost per answer; share of cached input tokens</td><td>Usage fields of the response</td></tr><tr><td>Agent runs in circles</td><td>Steps per task; share stopped by the limit</td><td>Code</td></tr></tbody></table><p>Two remarks. Most rows need no model to judge them, and these are the ones that can run on every answer. And each metric should be split by course, language, prompt version and model version, because failures are rarely spread evenly.</p><p>The fifth row is no theory. <a href=\"https://arxiv.org/abs/2307.09009\">Chen, Zaharia and Zou (2023)</a> compared two versions of the same service, three months apart. On one task, telling prime from composite numbers, accuracy went from 84% to 51%; on others it improved. If a provider offers model names with a date, use them, and treat a change as a release of your own.</p><h3>What to log for one answer</h3><p>One record per answer, all steps under one identifier:</p><ul><li><strong>Versions:</strong> code, prompt, index of the course material, model asked for <em>and</em> model reported in the response, settings.</li><li><strong>Steps:</strong> the query sent to the search, identifiers and scores of the passages, each tool call with result, each filter with its decision, retries.</li><li><strong>Numbers:</strong> tokens in, tokens from the cache, tokens out, cost, time to the first word, total time, reason for the end of the answer.</li><li><strong>Text:</strong> question and answer, stored separately with stricter access and a date of deletion.</li></ul><p>The test for this list is a complaint: \"On Tuesday it told me the wrong formula.\" Can you find the answer, see what the model saw, and run it again? For names of fields there is a public convention by <a href=\"https://github.com/open-telemetry/semantic-conventions-genai\">OpenTelemetry</a>. In December 2026 its schema versions are still marked as development, so expect changes, and keep a thin layer of your own in between.</p><h3>Worked example: wrong answers before the alarm</h3><p>The assistant gives 4,000 answers a day in 33 courses. Normally 5% contain an unsupported claim. A new version of the material breaks retrieval in one course, which has 120 answers a day. There the share jumps to 35%, which is 36 additional wrong answers a day. When does somebody notice?</p><p><strong>Checked by code, one number for the whole product.</strong> Normal is 200 a day, with standard deviation $\\sqrt{4{,}000\\cdot0.05\\cdot0.95}=13.8$. An alarm at 242 or more is false on 0.17% of the days. After the break 236 are expected. The alarm goes off with probability 35% each day, so after 2.9 days on average, and 103 additional wrong answers.</p><p><strong>Checked by code, one number per course.</strong> Normal is 6 of 120. With an alarm at 15 or more, one course gives a false alarm on 0.10% of the days, and any of 33 on 3.3%, about one a month. After the break 42 are expected, and the alarm on the first full day is practically certain: 36 wrong answers.</p><p><strong>People read a sample.</strong> Let a share $s$ of all answers be read, let a reader recognize an error with probability $d$, and let somebody act after the $k$-th additional error found. Each wrong answer is found with probability $sd$. So on average $k/(sd)$ wrong answers have been given by then. The traffic does not appear in this formula. With $s=2\\%$, $d=1$ and $k=3$ it is 150 wrong answers, 4.2 days here.</p><p><strong>Students complain.</strong> The same formula with 1% who report: 300 wrong answers, 8.3 days.</p><table><thead><tr><th>Design</th><th>Mean delay</th><th>Additional wrong answers</th></tr></thead><tbody><tr><td>Code, per course</td><td>1 day</td><td>36</td></tr><tr><td>Code, whole product</td><td>2.9 days</td><td>103</td></tr><tr><td>2% read by people</td><td>4.2 days</td><td>150</td></tr><tr><td>1% complain</td><td>8.3 days</td><td>300</td></tr></tbody></table><p>The same check, split by course, is almost three times as fast, at the price of one false alarm a month. And reading a small random sample is good for <em>estimating</em> quality, but slow as an alarm. Now the limit of the example: the first two rows need a check that code can do. For a subtle error in reasoning only the last two exist, and then a check before the release is worth more than any alarm after it. A daily fixed set of questions finds this break only if it contains the broken course. It is made for changes in the model.</p><h3>Orchestration</h3><p>Something has to call search, filters, model and checks in the right order, pass on the data, and handle errors. At first this is a function of fifty lines. Three rules carry over to any tool:</p><ul><li><strong>Parallel where nothing depends.</strong> Classifying the question (150 ms) and masking personal data (100 ms) take 250 ms in a row and 150 ms side by side. But a search with the unmasked question must not leave the house before the mask is ready.</li><li><strong>One time limit for the whole answer,</strong> handed from step to step, so that three patient steps do not add up to a minute.</li><li><strong>No hidden calls.</strong> Some frameworks retry, rewrite prompts or call a model a second time on their own. Compare the number of calls on the bill with the number in your log.</li></ul><p>A framework earns its place when tasks run for minutes, must survive a restart, or wait for a person. <a href=\"#/m/agt-harness/learn/0\">Orchestration and durable execution</a> treats this. Before that, it is one more layer between you and the error.</p><h3>For the design document</h3><blockquote><p><strong>Fear:</strong> retrieval breaks in one course after an update. <strong>Metric:</strong> share of answers citing a passage outside the context, per course and day. <strong>Alarm:</strong> 15 or more of 120; about one false alarm a month over all courses. <strong>Expected delay:</strong> one day, about 36 wrong answers. <strong>Reaction:</strong> back to the previous index, tested in November, 10 minutes. <strong>Owner:</strong> the developer on duty.</p></blockquote><h3>Predict and check</h3><ol><li>You double the traffic and still read 2% of the answers. What happens to the delay, and what to the number of wrong answers before the alarm? (The delay halves, the number stays at 150.)</li><li>Which row of the table of failures would have caught the last error you made in production?</li></ol><h3>Equity-QR angle</h3><p>A signal built from model output has no students who complain. Log the reported model version with every extracted value, as you would log the vintage of a dataset, and run the same 100 filings each day. A step in that series is a break in the data and not news about companies.</p><h3>Leave with</h3><p>A table with your three worst failures, the metric for each, and the number of wrong results you expect before the alarm.</p>"
    },
    {
      "id": "asd-inference-arch-8",
      "title": "User feedback: who clicks, what it means, and what a system learns from applause",
      "minutes": 90,
      "links": [
        {
          "label": "AIE ch.10, §User Feedback (Chip Huyen, AI Engineering, O'Reilly 2025)",
          "url": ""
        },
        {
          "label": "Liu, Zhang, Choi (2025), implicit feedback in real conversations",
          "url": "https://arxiv.org/abs/2507.23158"
        },
        {
          "label": "Chen, Simchi-Levi, Xiong (2026), missing feedback and weak shadow variables",
          "url": "https://arxiv.org/abs/2602.16061"
        },
        {
          "label": "Sharma et al. (2023), Towards Understanding Sycophancy in Language Models",
          "url": "https://arxiv.org/abs/2310.13548"
        },
        {
          "label": "OpenAI (2025), Expanding on what we missed with sycophancy",
          "url": "https://openai.com/index/expanding-on-sycophancy/"
        },
        {
          "label": "Cheng et al. (2025), Sycophantic AI decreases prosocial intentions",
          "url": "https://arxiv.org/abs/2510.01395"
        },
        {
          "label": "Williams et al. (2024), optimizing for user feedback",
          "url": "https://arxiv.org/abs/2411.02306"
        },
        {
          "label": "Bastani et al. (2025), Generative AI without guardrails can harm learning",
          "url": "https://ideas.repec.org/a/nas/journl/v122y2025pe2422633122.html"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Explicit and implicit signals, and how much one of them tells.</li><li>What a share of thumbs up says about satisfaction, and what it can never say.</li><li>Propensity weighting: what it repairs and what it leaves.</li><li>Asking a random sample, and asking well.</li><li>Learning from approval: loops, sycophancy, a check that must be strong enough.</li><li>Privacy of feedback; a plan for one term.</li></ul><h3>Key ideas</h3><ul><li><strong>Silence is not random.</strong> $q/(1-q)=r\\,s/(1-s)$ with the ratio $r=a/b$ of response rates. If unsatisfied students click four times as often, 70% satisfaction looks like 37%.</li><li><strong>More clicks do not help.</strong> Without knowledge of $r$ almost every value of $s$ fits the same clicks.</li><li><strong>Weighting repairs the mix, not the motive.</strong> It converges to $\\mathbb E[q(x)]$, which is the truth only if satisfaction does not drive the response.</li><li><strong>A sample you choose beats a crowd that chooses itself.</strong></li><li><strong>Approval compounds.</strong> Each round of selection multiplies the odds of the pleasing answer, while the dashboard improves.</li></ul><h3>Predict before you read</h3><ol><li>The share of thumbs up rises from 37% to 44% in a month. Name an explanation in which nobody has become more satisfied.</li><li>You know the response rate of every type of question exactly and weight by it. What can still be wrong?</li><li>A model agrees with a wrong belief in 5% of the cases. Agreement is approved in 75% of the cases, correction in 45%. After how many rounds of training on approved answers does it agree in most cases?</li></ol><h3>Running case</h3><p>The provider's dashboard shows 37% thumbs up, and management wants to switch the assistant off. The text finds out what is known, asks 500 students, and plans the feedback of a term, including the answer to \"let us fine-tune on the thumbs up\".</p><h3>Equity-QR angle</h3><p>You know this problem from data that report themselves: funds that send returns to a database when they are good. The cure is the same, a sample that you define before you see results. For a research assistant with a few analysts, the edits they make to a draft are better than any rating.</p><h3>Leave with</h3><p>For each feedback signal you collect: the group that gives it, the ratio you assume, and one decision it must not be used for.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Roofline",
      "formula": "\\text{attainable FLOP/s}=\\min\\bigl(F,\\ I\\cdot W\\bigr),\\qquad I^*=F/W",
      "note": "F peak compute, W memory bandwidth, I arithmetic intensity (FLOP per byte moved). Left of the ridge point I* the kernel is bandwidth-bound. Use dense, not sparse, peak FLOP/s."
    },
    {
      "term": "Decode arithmetic intensity",
      "formula": "I_{\\text{decode}}\\approx\\frac{2PB}{2P+B\\cdot S\\cdot k}",
      "note": "P parameters in 16-bit (2P bytes), batch B, mean context S, k KV bytes per token. Weight traffic is shared across the batch, KV traffic is not, so long contexts cap I however large B gets."
    },
    {
      "term": "TPOT floor at small batch",
      "formula": "\\text{TPOT}\\ \\gtrsim\\ \\frac{\\text{weight bytes}+\\text{KV bytes read}}{W}",
      "note": "8B model in FP16 on 3.35 TB/s: about 4.8 ms per token at batch 1. Higher FLOP/s does not lower it; fewer bytes (quantization) or more tokens per pass (batching, speculation) do."
    },
    {
      "term": "Latency decomposition",
      "formula": "T_{\\text{total}}=\\text{TTFT}+(n_{\\text{out}}-1)\\,\\text{TPOT}",
      "note": "TTFT = queueing + prefill (+ hidden reasoning or tool steps for time-to-publish). Report p50/p90/p95/p99, never only the mean."
    },
    {
      "term": "Cost from throughput",
      "formula": "\\text{cost per token}=\\frac{p_{\\text{hour}}}{3600\\,\\tau}",
      "note": "p_hour hourly price, tau sustained tokens per second. USD 2 per hour at 100 tok/s gives about USD 5.56 per million output tokens. Compare servers in cost per request (tokenizers differ)."
    },
    {
      "term": "Goodput",
      "formula": "\\text{goodput}=\\frac{\\#\\{\\text{requests with TTFT}\\le s_1\\ \\text{and TPOT}\\le s_2\\}}{\\text{time}}",
      "note": "The metric to maximise once an SLO is fixed; throughput can rise while goodput falls."
    },
    {
      "term": "MFU and MBU",
      "formula": "\\text{MFU}=\\frac{\\text{achieved FLOP/s}}{\\text{peak FLOP/s}},\\qquad \\text{MBU}=\\frac{(\\text{weight}+\\text{KV bytes})\\cdot\\text{tokens/s}}{\\text{peak bandwidth}}",
      "note": "Prefill has high MFU, decode high MBU. nvidia-smi utilization is time-busy, not work done."
    },
    {
      "term": "KV cache size",
      "formula": "M_{KV}=2\\,B\\,S\\,L\\,h_{kv}\\,d_h\\,b",
      "note": "Keys and values (2), batch B, sequence S, layers L, KV heads h_kv of dimension d_h, b bytes. MHA: h_kv d_h = model dimension (book form 2BSLHM). Llama 3 8B shape: 128 KiB per token in 16-bit."
    },
    {
      "term": "GQA saving",
      "formula": "\\frac{M_{KV}^{\\text{MHA}}}{M_{KV}^{\\text{GQA}}}=\\frac{h_q}{h_{kv}}",
      "note": "32 query heads sharing 8 KV heads: a 4x smaller cache. MQA is the extreme h_kv = 1. Requires training or uptraining."
    },
    {
      "term": "Speculative decoding: tokens per target pass",
      "formula": "\\mathbb E[N]=\\frac{1-\\alpha^{\\gamma+1}}{1-\\alpha}",
      "note": "alpha mean acceptance probability, gamma draft tokens per round; assumes i.i.d. acceptances (Leviathan et al. 2023)."
    },
    {
      "term": "Speculative decoding: wall-time speedup",
      "formula": "\\text{speedup}=\\frac{1-\\alpha^{\\gamma+1}}{(1-\\alpha)(\\gamma c+1)}",
      "note": "c = draft step cost relative to target step. alpha = 0.8, c = 0.05: gamma = 4 gives 2.80x, best gamma about 8 gives 3.09x. A gain exists for some gamma whenever alpha > c. Assumes idle compute for parallel verification."
    },
    {
      "term": "Speculative decoding: extra arithmetic",
      "formula": "\\frac{(1-\\alpha)(\\gamma\\hat c+\\gamma+1)}{1-\\alpha^{\\gamma+1}}",
      "note": "Factor increase in total operations (c-hat = draft-to-target ratio of arithmetic). Why the speedup fades at large batch with short contexts, where the check of gamma + 1 positions takes longer than reading the bytes. With long contexts the cache traffic keeps the arithmetic idle and the gain stays."
    },
    {
      "term": "Batching variants",
      "note": "Static: wait for B requests. Dynamic: B requests or a time window, whichever first. Continuous (iteration-level, Orca): requests join and leave at every decode step, so short outputs return immediately."
    },
    {
      "term": "Little's law for capacity",
      "formula": "N_{\\text{in flight}}=\\lambda\\cdot T",
      "note": "Arrival rate times mean time in system gives concurrent streams, hence KV memory and batch size needed at peak. 8.3 req/s with 12.5 s per streamed answer is about 104 concurrent streams."
    },
    {
      "term": "Routing cost",
      "formula": "\\bar c=\\rho\\,c_{\\text{weak}}+(1-\\rho)\\,c_{\\text{strong}}+c_{\\text{router}}",
      "note": "rho share routed to the cheap model. The quality risk is hard queries sent cheap; measure it per segment, since the mix shifts (e.g. exam season)."
    },
    {
      "term": "Semantic cache value per query",
      "formula": "V=h\\,(c-\\varphi\\,\\ell)-k,\\qquad h=\\pi\\tau+(1-\\pi)f,\\qquad \\varphi=\\frac{(1-\\pi)f}{h}",
      "note": "h hit rate, phi share of the hits that are wrong, c saving per hit, l additional loss from a wrong hit (beyond what would have happened without the cache), k lookup cost. pi share of questions whose nearest entry has the same answer; tau and f are the firing rates for true and for false matches, so f is not the wrong share among hits. With k = 0 the cache pays only if phi < c/l: 2.1% for c = 1.07 cents and l = USD 0.50. The false-match rate grows with the size of the cache."
    },
    {
      "term": "Selected-feedback bias",
      "formula": "\\Pr(+\\mid\\text{responded})=\\frac{s\\,a}{s\\,a+(1-s)\\,b}",
      "note": "s true satisfaction, a and b response rates of satisfied and unsatisfied users. s = 0.7, a = 0.02, b = 0.08 shows 37% positive."
    },
    {
      "term": "Observability quality",
      "note": "MTTD (time to detect), MTTR (time to resolve), CFR (share of changes needing a fix or rollback). Log resolved model id, prompt version, retrieved ids, guardrail verdicts; link by trace id."
    }
  ],
  "flashcards": [
    {
      "q": "Why is prefill compute-bound and decode bandwidth-bound?",
      "a": "Prefill processes all prompt tokens in one matrix-matrix pass, so each weight byte is reused for every prompt token (intensity of order the prompt length). Decode produces one token per sequence per step, so each weight byte loaded from HBM is used for only B tokens (intensity about the batch size), far below the ridge point of a few hundred FLOP per byte."
    },
    {
      "q": "What is the ridge point of a roofline and how do you compute it?",
      "a": "$I^*=F/W$, peak FLOP/s divided by memory bandwidth. Kernels with arithmetic intensity below $I^*$ are bandwidth-bound. With 1,000 TFLOP/s and 3.35 TB/s it is about 300 FLOP per byte."
    },
    {
      "q": "Why does batching help decode throughput but not attention over long contexts?",
      "a": "Weights are shared across the batch, so one read serves B tokens. Each sequence's KV cache is private, so its bytes scale with B and the attention part stays at intensity about 1 regardless of batch size."
    },
    {
      "q": "Define TTFT, TPOT and goodput.",
      "a": "TTFT: time from request to first token (queueing plus prefill). TPOT: time per subsequent output token (decode). Goodput: completed requests per unit time that meet the SLO on both, e.g. TTFT at most 500 ms and TPOT at most 60 ms."
    },
    {
      "q": "Why is nvidia-smi GPU utilization a poor efficiency metric?",
      "a": "It reports the fraction of time any kernel is running, not how much of the chip's capability is used. A GPU doing one operation per second while busy shows 100%. Use MFU (FLOP/s) and MBU (bandwidth) instead."
    },
    {
      "q": "Write the KV-cache size for a GQA model and evaluate it for 32 layers, 8 KV heads of dimension 128, 16-bit.",
      "a": "$2\\,L\\,h_{kv}\\,d_h\\,b$ per token $=2\\cdot32\\cdot8\\cdot128\\cdot2=131{,}072$ bytes, 128 KiB per token; 512 MiB for a 4,096-token sequence. Multiply by batch size for the total."
    },
    {
      "q": "What problem does PagedAttention solve, and what did Kwon et al. measure?",
      "a": "Contiguous per-request reservations sized for maximum length waste KV memory through reservation and fragmentation; only 20.4% to 38.2% of KV memory held token states in the Orca-style baselines, against 96.3% in vLLM. Paging into 16-token blocks lets more sequences fit, hence larger batches and 2 to 4 times throughput at equal latency."
    },
    {
      "q": "State the expected tokens per round and the speedup of speculative decoding.",
      "a": "$\\mathbb E[N]=(1-\\alpha^{\\gamma+1})/(1-\\alpha)$ and speedup $=(1-\\alpha^{\\gamma+1})/((1-\\alpha)(\\gamma c+1))$, with acceptance rate $\\alpha$, $\\gamma$ draft tokens and draft-to-target cost ratio $c$ (Leviathan et al.)."
    },
    {
      "q": "Why is speculative decoding lossless while quantization is not?",
      "a": "Speculative sampling accepts or rejects draft tokens with a rejection rule that leaves the output distribution exactly the target model's. Quantization changes the model's weights, so it changes the distribution, and the size of the change depends on the task and must be measured."
    },
    {
      "q": "Static, dynamic and continuous batching in one line each.",
      "a": "Static: run when B requests have arrived. Dynamic: run at B requests or after a time window, whichever first. Continuous: schedule at every decode iteration, so finished sequences leave and new ones join immediately."
    },
    {
      "q": "Why disaggregate prefill and decode, and what is the alternative?",
      "a": "A prefill inserted into a running decode batch stalls all in-flight streams and raises TPOT. Disaggregation runs the phases on separate GPU pools and transfers the KV cache (DistServe, Mooncake). The alternative is chunked prefill on shared GPUs, which caps the length of each mixed step (Sarathi-Serve). Separation buys tail latency and goodput under strict limits; vLLM's documentation states that it does not improve throughput."
    },
    {
      "q": "What breaks a prompt cache hit?",
      "a": "Any change in the token prefix before the cached segment: a timestamp, a user name or a reordered retrieval block at the top of the prompt. Put stable content first and volatile content last."
    },
    {
      "q": "Exact versus semantic caching: the main risk of each.",
      "a": "Exact: caching an answer that depended on unkeyed context (user data, content version) and serving it to someone else. Semantic: a near-duplicate query with a different correct answer (changed number, negation, different year) gets the cached answer."
    },
    {
      "q": "What does a model gateway provide beyond a unified API?",
      "a": "Central access control and key management, usage limits and cost tracking, fallbacks when a provider fails or rate-limits, load balancing, logging and analytics, and sometimes caching and guardrails."
    },
    {
      "q": "Name the three classes of drift the book lists for AI applications.",
      "a": "System prompt changes (often unnoticed template edits), user behaviour changes (users adapt to the system), and underlying model changes behind an unchanged API."
    },
    {
      "q": "MTTD, MTTR, CFR?",
      "a": "Mean time to detection, mean time to response or resolution, and change failure rate (share of deployments needing a fix or rollback)."
    },
    {
      "q": "Give four natural-language feedback signals and one ambiguity for each.",
      "a": "Early termination (could be satisfied early), rephrasing (could be a new question), \"are you sure?\" (distrust or a request for detail), regeneration (dissatisfaction or wanting options). Combine signals and study users to disambiguate."
    },
    {
      "q": "What is a degenerate feedback loop?",
      "a": "The system's outputs influence the feedback it later trains on, amplifying initial biases: what is shown gets clicked, what is clicked gets shown. With generative models it can produce sycophancy, answers tuned to approval rather than correctness."
    },
    {
      "q": "How do you correct position bias in side-by-side feedback?",
      "a": "Randomise which response appears first and estimate the position effect from the randomisation; or fit a model of choice with a position term. Never infer preference from an unrandomised layout."
    }
  ],
  "projects": [
    {
      "id": "asd-inference-arch-p1",
      "title": "Serving lab: measure the roofline, the KV-cache budget and goodput on one GPU",
      "level": "core",
      "hours": "10–16",
      "goal": "AI writes the code; you design the experiments, predict every number before running it, and explain each gap between prediction and measurement. Serve a small open model with an open-source engine that supports continuous batching and paged KV memory, replay a synthetic exam-week workload, and produce a capacity sheet: TTFT and TPOT percentiles versus concurrency, goodput under a stated SLO, KV-cache occupancy, and cost per thousand requests at an assumed hourly GPU price.",
      "data": "Synthetic only. Generate student-style prompts from public material (for example open textbook passages on time value of money, with invented multiple-choice items) with a prompt-length distribution you choose (system prompt 800 tokens, retrieved passages 0 to 3,000 tokens, question 50 to 300 tokens) and output lengths from 50 to 800 tokens. Arrival process: Poisson with a rate that ramps up four-fold over a simulated exam eve. A single consumer GPU (12 to 24 GB) and a 1B to 8B model are enough; quantized variants are fine. No real student or employer data.",
      "steps": [
        "Write down the model shape (layers, KV heads, head dimension), compute KV bytes per token and the number of tokens that fit after weights, and predict the maximum concurrency for the workload's mean context.",
        "Compute the batch-1 TPOT floor from weight bytes and the GPU's bandwidth; measure TPOT at batch 1 and report MBU. Explain any gap (kernel overhead, small model, CPU bottleneck).",
        "Sweep concurrency (1, 2, 4, ... until saturation). For each level record TTFT and TPOT p50/p95, output tokens per second, and goodput under SLO TTFT p95 at most 1.5 s and TPOT at most 60 ms.",
        "Repeat with the engine's prefix caching on and a shared 800-token system prompt; then move a timestamp to the top of the prompt and measure the hit-rate collapse.",
        "Repeat with a 4-bit weight-quantized model. Predict the TPOT change from the bytes-per-step formula before measuring, and evaluate quality on 100 invented numerical items with known answers (paired comparison).",
        "If the engine supports it, enable speculative decoding with a small draft model; measure acceptance rate on explanation-style prompts versus chit-chat and compare the speedup with the Leviathan formula."
      ],
      "deliverables": [
        "A capacity sheet: throughput and goodput versus concurrency, with the knee marked and the SLO drawn.",
        "A prediction-versus-measurement table for KV capacity, batch-1 TPOT, quantization speedup and speculative speedup, each gap explained in one or two sentences.",
        "Cost per thousand requests at an assumed GPU hourly price (state it), at the goodput-maximising concurrency."
      ],
      "acceptance": [
        "KV bytes per token are computed from the model config and match the engine's reported cache capacity within 10%.",
        "The goodput-maximising concurrency is identified and is lower than the throughput-maximising concurrency, or the report explains why they coincide.",
        "The prefix-cache experiment shows a measurable TTFT drop with a stable prefix and its loss when the prefix is perturbed.",
        "The quantization comparison reports a paired accuracy difference with an interval, not two separate accuracies."
      ],
      "extensions": [
        "Emulate chunked prefill (if the engine exposes a chunk size) and plot TPOT p99 against chunk size under a mixed long-prompt workload.",
        "Fit a simple queueing model (arrival rate, service time per token) to the measurements and use it to predict the exam-eve peak."
      ]
    },
    {
      "id": "asd-inference-arch-p2",
      "title": "Semantic cache and router audit for an exam-prep assistant",
      "level": "stretch",
      "hours": "12–18",
      "goal": "Decide, with numbers, whether a semantic cache and a cheap/strong router are worth it for a QBank-style assistant. AI writes the code; you build the labelled evaluation sets, choose the thresholds and defend the decision in a one-page memo that includes the failure cases you found.",
      "data": "Invent 300 QBank-style items in a public finance syllabus area (time value of money, bond pricing, ratios) with answer keys. Generate 3,000 student-style questions about them with an LLM, including deliberate near-duplicates that change a number, a sign, a negation or a date, and paraphrases that keep the meaning. Label pairs as same-answer or different-answer yourself (at least 400 pairs). Use any embedding model and two models of different price for routing. All data synthetic.",
      "steps": [
        "Build the cache: embed questions, nearest-neighbour lookup, a threshold. For thresholds from 0.80 to 0.99 compute hit rate and false-hit rate on the labelled pairs.",
        "Assign costs (state them as assumptions): generation cost per query, lookup cost, cost of a wrong cached answer. Plot expected value per query against threshold and find the break-even false-hit rate.",
        "Compare with an exact cache keyed on item id and content version for item-specific requests. Report hit rates for both.",
        "Build a router (prompted small model or a trained classifier) that sends questions to the cheap or strong model. Measure accuracy of both models on 300 labelled questions, the router's confusion matrix, and the cost-accuracy curve.",
        "Shift the query mix toward harder, exam-eve style questions and re-measure the router's misrouting rate and the realised cost saving.",
        "Write the memo: adopt, adopt with restrictions, or reject, with the numbers."
      ],
      "deliverables": [
        "Threshold sweep table and expected-value plot for the semantic cache, with five concrete false-hit examples.",
        "Router cost-accuracy curve on the base mix and on the shifted mix.",
        "A one-page decision memo with stated assumptions and a monitoring plan for whichever components are adopted."
      ],
      "acceptance": [
        "The labelled pair set contains at least 100 hard negatives (high similarity, different answer), and the false-hit rate is reported with a confidence interval.",
        "The break-even false-hit rate is derived from the stated costs and compared with the measured rate at the chosen threshold.",
        "The router analysis reports the share of hard questions routed to the cheap model, overall and on the shifted mix.",
        "The memo names at least one leak scenario (personalised or secure content) and the key design that prevents it."
      ],
      "extensions": [
        "Replace the fixed threshold with a verifier: on a cache hit, ask a small model whether the cached answer applies to the new question; measure the false-hit rate and the added cost.",
        "Turn the router into a cascade: answer with the cheap model, escalate when a scorer rejects the answer; compare with the one-shot router at equal cost."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "Serving research since the book's writing has moved from single-GPU kernels to cluster scheduling around the KV cache. Continuous batching and paged KV memory are standard in open engines; the live questions are how to place prefill and decode (disaggregated pools versus chunked prefill on shared GPUs), how to treat the KV cache as a tiered, shareable store across requests and machines, and how far speculative and multi-token decoding can go once batch sizes are large. Low-bit weight quantization is routine. An 8-bit (FP8) KV cache is a normal option in vLLM, while 4-bit caches cost throughput (75% of a 16-bit cache on a 70B model in a vLLM study of 2026) and accuracy. And the evidence on quality loss is split between broad benchmark studies that find it small and targeted studies that find large losses on hard tasks and under-served languages. At the application layer, routing and cascades are widespread, semantic caching remains contested for correctness-critical products, and the feedback literature has turned from collecting more signal to understanding how approval-based signals produce sycophancy.",
    "threads": [
      {
        "title": "Disaggregated, KV-cache-centric serving",
        "why": "DistServe shows that separating prefill and decode and optimising each for its own SLO raises goodput sharply; Mooncake builds a production system around a distributed KV-cache pool; Sarathi-Serve argues that chunked prefill on shared GPUs achieves much of the benefit without moving the cache. The engineering choice depends on interconnect, prompt-length mix and SLOs, and is still being settled. The gain is goodput under latency limits, not throughput. Work of 2025 and 2026 treats the fixed split as the problem: multiplexing both phases inside one GPU, or sending prefill chunks to underused decode nodes.",
        "refs": [
          {
            "label": "Zhong et al. (OSDI 2024) — DistServe: Disaggregating Prefill and Decoding for Goodput-optimized Large Language Model Serving",
            "url": "https://arxiv.org/abs/2401.09670"
          },
          {
            "label": "Qin et al. (2024) — Mooncake: A KVCache-centric Disaggregated Architecture for LLM Serving",
            "url": "https://arxiv.org/abs/2407.00079"
          },
          {
            "label": "Agrawal et al. (2024) — Taming Throughput-Latency Tradeoff in LLM Inference with Sarathi-Serve",
            "url": "https://arxiv.org/abs/2403.02310"
          },
          {
            "label": "Chen et al. (2025) — Towards High-Goodput LLM Serving with Prefill-decode Multiplexing",
            "url": "https://arxiv.org/abs/2504.14489"
          },
          {
            "label": "Arun et al. (2026) — Towards Load-Aware Prefill Deflection for Disaggregated LLM Serving",
            "url": "https://arxiv.org/abs/2607.02043"
          },
          {
            "label": "Kwon et al. (SOSP 2023) — Efficient Memory Management for Large Language Model Serving with PagedAttention",
            "url": "https://arxiv.org/abs/2309.06180"
          }
        ]
      },
      {
        "title": "Speculative and multi-token decoding",
        "why": "From a separate draft model (Leviathan et al.; Chen et al.) to draft heads on the target itself (Medusa) and feature-level drafting (EAGLE), the trend is higher acceptance with less extra machinery. The open problem is the interaction with large-batch serving, where idle compute is scarce and the speedup formula's assumptions fail.",
        "refs": [
          {
            "label": "Leviathan, Kalman & Matias (ICML 2023) — Fast Inference from Transformers via Speculative Decoding",
            "url": "https://arxiv.org/abs/2211.17192"
          },
          {
            "label": "Chen et al. (2023) — Accelerating Large Language Model Decoding with Speculative Sampling",
            "url": "https://arxiv.org/abs/2302.01318"
          },
          {
            "label": "Cai et al. (2024) — Medusa: Simple LLM Inference Acceleration Framework with Multiple Decoding Heads",
            "url": "https://arxiv.org/abs/2401.10774"
          },
          {
            "label": "Li et al. (2024) — EAGLE: Speculative Sampling Requires Rethinking Feature Uncertainty",
            "url": "https://arxiv.org/abs/2401.15077"
          }
        ]
      },
      {
        "title": "How lossy is low-bit inference?",
        "why": "A 500,000-evaluation study of Llama 3.1 finds FP8 essentially lossless and 4-bit weight-only competitive; a multilingual study finds that a 1.7% average drop on automatic tasks in Japanese corresponds to a 16% drop in human evaluation, with hard tasks and non-Latin scripts worst affected. KV-cache quantization extends the question to the cache. The practical lesson is slice-level evaluation on your own hardest content.",
        "refs": [
          {
            "label": "Kurtic et al. (2024) — \"Give Me BF16 or Give Me Death\"? Accuracy-Performance Trade-Offs in LLM Quantization",
            "url": "https://arxiv.org/abs/2411.02355"
          },
          {
            "label": "Marchisio et al. (Findings of EMNLP 2024) — How Does Quantization Affect Multilingual LLMs?",
            "url": "https://arxiv.org/abs/2407.03211"
          },
          {
            "label": "Hooper et al. (NeurIPS 2024) — KVQuant: Towards 10 Million Context Length LLM Inference with KV Cache Quantization",
            "url": "https://arxiv.org/abs/2401.18079"
          }
        ]
      },
      {
        "title": "Routing, cascades and silent model change",
        "why": "Learned routers and cascades promise large cost cuts at equal quality on benchmarks, but their savings depend on a query mix that drifts, and the models behind provider aliases change too. Routing, monitoring and drift detection are becoming one problem.",
        "refs": [
          {
            "label": "Ong et al. (2024) — RouteLLM: Learning to Route LLMs with Preference Data",
            "url": "https://arxiv.org/abs/2406.18665"
          },
          {
            "label": "Chen, Zaharia & Zou (2023) — FrugalGPT: How to Use Large Language Models While Reducing Cost and Improving Performance",
            "url": "https://arxiv.org/abs/2305.05176"
          },
          {
            "label": "Chen, Zaharia & Zou (2023) — How is ChatGPT's behavior changing over time?",
            "url": "https://arxiv.org/abs/2307.09009"
          }
        ]
      },
      {
        "title": "Feedback, approval and sycophancy",
        "why": "Training on human approval teaches models to agree with users. For educational products this is the central feedback risk: satisfaction metrics and learning outcomes can move in opposite directions.",
        "refs": [
          {
            "label": "Sharma et al. (2023) — Towards Understanding Sycophancy in Language Models",
            "url": "https://arxiv.org/abs/2310.13548"
          },
          {
            "label": "Williams et al. (2024) — On Targeted Manipulation and Deception when Optimizing LLMs for User Feedback",
            "url": "https://arxiv.org/abs/2411.02306"
          },
          {
            "label": "Cheng et al. (2025) — Sycophantic AI Decreases Prosocial Intentions and Promotes Dependence",
            "url": "https://arxiv.org/abs/2510.01395"
          },
          {
            "label": "OpenAI (2025) — Expanding on what we missed with sycophancy",
            "url": "https://openai.com/index/expanding-on-sycophancy/"
          },
          {
            "label": "Yan (2023) — Patterns for Building LLM-based Systems & Products",
            "url": "https://eugeneyan.com/writing/llm-patterns/"
          }
        ]
      }
    ],
    "openQuestions": [
      "Under what prompt-length mix, SLO and interconnect does disaggregated prefill beat chunked prefill on shared GPUs, and can a scheduler switch between them as the mix changes during an exam-season day?",
      "Can a semantic cache be made safe for correctness-critical answers (with a verifier step, typed keys, or abstention), and at what remaining hit rate is it still worth its complexity?",
      "How should the quality cost of quantization be measured when the damage concentrates in rare, hard slices that a product cares about most?",
      "What feedback signal from a learning product is both abundant and aligned with learning outcomes rather than satisfaction, and how quickly can it be observed?",
      "How should a router be monitored when its errors are only visible through the downstream model's quality, which is itself measured by a noisy judge?"
    ],
    "brainstorm": [
      "Take a model you know and compute KV bytes per token, the batch-1 TPOT floor on a GPU you can rent, and the concurrency that fits. Which of the three surprised you?",
      "List every input that influences one answer of the study assistant. Which of them must be in a cache key, and which would make caching pointless?",
      "Design the smallest randomised experiment that tells you whether thumbs-up feedback on explanations predicts next-attempt accuracy on related items.",
      "Where in your own research stack is there a 'stale quote' risk like a semantic cache: a result reused because the inputs looked similar enough?"
    ]
  }
});
