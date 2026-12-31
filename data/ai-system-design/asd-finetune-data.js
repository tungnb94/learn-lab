LAB.module("ai-system-design", {
  "id": "asd-finetune-data",
  "order": 8,
  "title": "Finetuning and dataset engineering",
  "summary": "AIE ch.7 (Finetuning) and ch.8 (Dataset Engineering): when finetuning beats prompting and RAG, where training memory goes (weights, gradients, optimizer states, activations) and how numerical formats, quantization, LoRA and QLoRA cut it, how model merging works, and how to build a finetuning dataset that is good, covering and large enough: annotation, synthetic data and its limits (imitation, model collapse, lineage), distillation, inspection, deduplication with MinHash, cleaning and formatting. Running case: should the exam-prep provider finetune a model to write QBank explanations in house style, generate new practice items, or learn from tutor transcripts, and what does the data pipeline need for that to be safe and worth it.",
  "sources": [
    {
      "label": "AIE ch.7, Finetuning (§Finetuning Overview, §When to Finetune, §Memory Bottlenecks, §Finetuning Techniques)",
      "url": ""
    },
    {
      "label": "AIE ch.8, Dataset Engineering (§Data Curation, §Data Augmentation and Synthesis, §Data Processing)",
      "url": ""
    },
    {
      "label": "Hu et al. (ICLR 2022) — LoRA: Low-Rank Adaptation of Large Language Models",
      "url": "https://arxiv.org/abs/2106.09685"
    },
    {
      "label": "Dettmers, Pagnoni, Holtzman & Zettlemoyer (NeurIPS 2023) — QLoRA: Efficient Finetuning of Quantized LLMs",
      "url": "https://arxiv.org/abs/2305.14314"
    },
    {
      "label": "Rajbhandari, Rasley, Ruwase & He (2020) — ZeRO: Memory Optimizations Toward Training Trillion Parameter Models",
      "url": "https://arxiv.org/abs/1910.02054"
    },
    {
      "label": "Anthony, Biderman, Schoelkopf et al. (EleutherAI, 2023) — Transformer Math 101",
      "url": "https://blog.eleuther.ai/transformer-math/"
    },
    {
      "label": "Ovadia et al. (2024) — Fine-Tuning or Retrieval? Comparing Knowledge Injection in LLMs",
      "url": "https://arxiv.org/abs/2312.05934"
    },
    {
      "label": "Ilharco et al. (ICLR 2023) — Editing Models with Task Arithmetic",
      "url": "https://arxiv.org/abs/2212.04089"
    },
    {
      "label": "Yadav et al. (NeurIPS 2023) — TIES-Merging: Resolving Interference When Merging Models",
      "url": "https://arxiv.org/abs/2306.01708"
    },
    {
      "label": "Zhou et al. (NeurIPS 2023) — LIMA: Less Is More for Alignment",
      "url": "https://arxiv.org/abs/2305.11206"
    },
    {
      "label": "Shumailov et al. (Nature, 2024) — AI models collapse when trained on recursively generated data",
      "url": "https://www.nature.com/articles/s41586-024-07566-y"
    },
    {
      "label": "Gerstgrasser et al. (2024) — Is Model Collapse Inevitable? Breaking the Curse of Recursion by Accumulating Real and Synthetic Data",
      "url": "https://arxiv.org/abs/2404.01413"
    },
    {
      "label": "Lee et al. (ACL 2022) — Deduplicating Training Data Makes Language Models Better",
      "url": "https://arxiv.org/abs/2107.06499"
    },
    {
      "label": "Yan (2023) — Patterns for Building LLM-based Systems and Products (finetuning section)",
      "url": "https://eugeneyan.com/writing/llm-patterns/"
    }
  ],
  "lessons": [
    {
      "id": "asd-finetune-data-1",
      "title": "When finetuning is the right tool, and when a prompt or retrieval is",
      "minutes": 40,
      "links": [
        {
          "label": "AIE ch.7, §Finetuning Overview; §When to Finetune (Chip Huyen, AI Engineering, O'Reilly 2025)",
          "url": ""
        },
        {
          "label": "Ovadia et al. (2023), Fine-Tuning or Retrieval? Comparing Knowledge Injection in LLMs",
          "url": "https://arxiv.org/abs/2312.05934"
        },
        {
          "label": "Gekhman et al. (2024), Does Fine-Tuning LLMs on New Knowledge Encourage Hallucinations?",
          "url": "https://arxiv.org/abs/2405.05904"
        },
        {
          "label": "OpenAI: deprecations, end of self-serve finetuning",
          "url": "https://developers.openai.com/api/docs/deprecations"
        },
        {
          "label": "Fireworks: prices for training and for serving adapters",
          "url": "https://fireworks.ai/pricing"
        },
        {
          "label": "Claude: prices",
          "url": "https://platform.claude.com/docs/en/about-claude/pricing"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Sort the errors first: missing facts, wrong behavior, missing ability.</li><li>What two studies say about teaching facts by training.</li><li>What changed in 2026: a large provider closed finetuning, and small models became very cheap.</li><li>Worked example: when a finetuned model pays, against a dear model and against a cheap one.</li><li>The decision in five questions, and the page for the design document.</li></ul><h3>Key ideas</h3><p>Finetuning continues the training of a model on your own examples. It changes the weights. A prompt changes what the model is told, and retrieval changes what it can look up. Start with the errors of the best prompt you have, take 100 of them, and give each one a label:</p><table><thead><tr><th>The error</th><th>Example from the study assistant</th><th>First remedy</th></tr></thead><tbody><tr><td>A fact was not in the prompt</td><td>Quotes last year's syllabus</td><td>Retrieval, or better retrieval</td></tr><tr><td>The fact was there and was not used</td><td>Cites the right passage, answers from memory</td><td>Prompt, fewer passages, stronger model</td></tr><tr><td>Wrong form, stable rule</td><td>Explanations too long, steps in the wrong order</td><td>Examples in the prompt; finetuning if that is not enough or too long</td></tr><tr><td>Wrong format</td><td>Broken JSON</td><td>Structured output (<a href=\"#/m/asd-fm-eval/learn/2\">sampling and structured output</a>)</td></tr><tr><td>Ability is missing</td><td>Fails three-step tax calculations</td><td>Code tool, stronger model; finetuning only with many checked solutions</td></tr></tbody></table><p>Huyen's short version is that finetuning is for form and retrieval is for facts. It is a good first guess. Two studies show where it comes from.</p><p><strong>Facts through training are learned badly.</strong> <a href=\"https://arxiv.org/abs/2312.05934\">Ovadia et al.</a> asked 910 questions on events after the models' training data ended. Mistral 7B answered 48.1% correctly. With retrieval it was 87.5%. After training on the same texts it was 50.4%, and 58.8% if each text was included in several paraphrases. Retrieval on top of the trained model gave 81.0% and 83.0%, less than retrieval alone. This was continued training on plain text, not on questions and answers, with models of 2023. The gap is so large that the direction is not in doubt, but the numbers are not yours.</p><p><strong>It can also do harm.</strong> <a href=\"https://arxiv.org/abs/2405.05904\">Gekhman et al.</a> trained on question–answer pairs, some with facts the model did not know. Those were learned more slowly than the others. As they were finally learned, the model invented more on questions it had answered correctly before. So a training set of explanations should use facts that are in the prompt of the same example, or that the model already knows.</p><p><strong>What finetuning is good for.</strong> A stable style that takes 2,000 tokens to describe. A narrow label task at high volume. A small model that has to run on your own machine, because data may not leave it. In all three the behavior stays the same for months and you can write down hundreds of correct examples.</p><h3>What changed after the book</h3><ul><li><strong>The simplest road is closed.</strong> The book describes finetuning through a model provider's API as the easy entry. <a href=\"https://developers.openai.com/api/docs/deprecations\">OpenAI</a> ended self-serve finetuning on 15 December 2026. Models tuned earlier can be used until their base model is switched off, for some already in January 2027. Training open weights remains on offer, for example at <a href=\"https://fireworks.ai/pricing\">Fireworks</a> and <a href=\"https://www.together.ai/pricing\">Together</a>, or on your own card.</li><li><strong>Small hosted models are very cheap.</strong> The old argument was \"tune a small model to replace the large one\". Often a small model without tuning already replaces it. It belongs in the comparison.</li></ul><p>The lesson from the first point is general: a tuned model depends on one base model and one provider. Keep the examples, the test set and the training script. They survive; the weights do not.</p><h3>Worked example: does it pay?</h3><p>The assistant writes 120,000 explanations a month in the house style. Each has 3,500 tokens of evidence and question, 350 tokens of answer, and a cached style guide of 2,000 tokens. The tuned model needs only 300 tokens of rules. Prices are list prices of 30 December 2026 in USD per million tokens.</p><table><thead><tr><th>Option</th><th>Input / cached / output</th><th>Per answer</th><th>Per month</th></tr></thead><tbody><tr><td>A: Claude Sonnet 5.6, style guide in the prompt</td><td>2 / 0.10 / 10</td><td>0.01070</td><td>1,284</td></tr><tr><td>B: Claude Haiku 5.5, style guide in the prompt</td><td>0.10 / 0.01 / 0.50</td><td>0.00055</td><td>65</td></tr><tr><td>C: Qwen 3.8 27B with our adapter, at Fireworks</td><td>0.35 / 0.04 / 1.50</td><td>0.00176</td><td>211</td></tr></tbody></table><p>For A, for instance, $(3500\\cdot2+2000\\cdot0.10+350\\cdot10)/10^6=0.0107$. We assume that the cache is always hit; writing to it is ignored. The token counts are taken as equal for the three models. Each model has its own tokenizer, and Anthropic's price page says that its current one gives about 30% more tokens for the same text than its earlier one. Count your own texts with each model before you trust such a table.</p><p><strong>The one-time cost of C</strong> (invented hours, at USD 60). 1,500 examples at 6 minutes each: 9,000. Building the test, training and comparing, 80 hours: 4,800. Training itself, three passes over 1,500 examples of 4,000 tokens at 4.103 per million: 74. Together $F=13{,}874$. The computing is half a percent. Upkeep, meaning checks and a few new examples, is 300 a month.</p><p><strong>Against A.</strong> C saves $1{,}284-211-300=773$ a month, so it pays back after $13{,}874/773=18$ months. For a payback in 12 months the volume would have to be $(13{,}874/12+300)/0.00894\\approx163{,}000$ answers a month. Now let the price of A fall by half after six months. By then 4,635 are recovered. The saving drops to 131 a month, and the remaining 9,238 take another 71 months. Before that the base model of C will probably have been replaced, and part of $F$ is due again.</p><p><strong>Against B.</strong> C costs more per answer, so there is nothing to save. It has to be better. With $F$ spread over 12 months, the extra cost is $146+300+1{,}156=1{,}602$ a month, or 0.0134 per answer. In <a href=\"#/m/asd-fm-eval/learn/0\">the lesson on the application decision</a> a right answer in place of a wrong one was worth $0.15+1.00=1.15$. So C must be right more often by $0.0134/1.15=1.2$ percentage points. That is a small gain, and it is hard to see. If B and C differ on 10% of the questions, a paired test with 300 questions finds a difference of 5 points with 80% probability. For the 1.16 points computed above it takes about 5,800 questions.</p><p><strong>Reading.</strong> Cost is no reason to finetune at this volume. Quality may be one, if a test of ordinary size shows a gain of 5 points or more over B with a good prompt. The break-even formula for a self-hosted model and the baselines to beat are in <a href=\"#/m/agt-finetune/learn/0\">the lesson that sets the bar</a>, and renting a card against paying per token is in <a href=\"#/m/asd-fm-eval/learn/6\">model selection</a>.</p><h3>Five questions, in this order</h3><ol><li>Is there a test set, and a prompt that somebody has seriously improved? If not, stop here.</li><li>Do most errors come from behavior and not from missing facts?</li><li>Did a stronger and a cheaper model without tuning both fail the test?</li><li>Can we get several hundred examples that an expert would sign?</li><li>Who repeats the work when the base model is retired?</li></ol><p>Retrieval and finetuning can be combined, and then the training examples should contain retrieved passages as they arrive in use, including useless ones.</p><h3>Running case</h3><p>The assistant keeps facts in retrieval, always. Of 100 invented error cases, 46 are missing evidence, 21 evidence not used, 18 style, 15 calculation. Finetuning could reach at most the 18, and a style guide with three examples removes 11 of them. The remaining 7 do not carry a project of 13,874. The decision is \"not now\", with a date for looking again.</p><h3>Predict before you read</h3><ol><li>Training on the documents raised accuracy from 48.1% to 50.4%. How much did retrieval add?</li><li>What share of the project cost is computing?</li><li>If the hosted price halves, does the payback time double?</li></ol><h3>Equity-QR angle</h3><p>Finetuning on facts is dangerous twice in research. The facts age, and they carry dates: a model trained on filings up to December knows the outcome of a test that pretends to stand in June. Retrieval can filter by T, and weights cannot. Tuning for labels, such as \"guidance raised, kept, cut\", is a fair use. Then the training examples must also end before the first test date, and so must the base model's own training data, which you usually cannot change.</p><h3>For the design document</h3><blockquote><p><strong>Decision.</strong> No finetuning in this release. <strong>Errors, n = 100.</strong> 46 missing evidence, 21 not used, 18 style, 15 calculation. <strong>Compared.</strong> Sonnet 5.6 and Haiku 5.5 with style guide. <strong>Cost of the alternative.</strong> 13,874 once, 300 a month; payback against Sonnet 18 months at today's price. <strong>Look again if</strong> volume passes 163,000 explanations a month, style errors pass 10% of answers, or data may no longer leave our machines. <strong>Kept anyway.</strong> Every explanation an expert corrects, with its evidence, date and permission to train.</p></blockquote><h3>Leave with</h3><p>A table of your errors by cause, the monthly cost of three options, and a sentence that says what would change the decision. The payback has to survive one halving of the hosted price.</p>"
    },
    {
      "id": "asd-finetune-data-2",
      "title": "Memory and number formats: what fits, and what rounding costs",
      "minutes": 75,
      "links": [
        {
          "label": "AIE ch.7, §Memory Bottlenecks: Backpropagation and Trainable Parameters; Memory Math; Numerical Representations; Quantization (Chip Huyen, AI Engineering, O'Reilly 2025)",
          "url": ""
        },
        {
          "label": "Rajbhandari et al. (2019), ZeRO: memory of mixed-precision Adam",
          "url": "https://arxiv.org/abs/1910.02054"
        },
        {
          "label": "Korthikanti et al. (2022), Reducing Activation Recomputation in Large Transformer Models",
          "url": "https://arxiv.org/abs/2205.05198"
        },
        {
          "label": "Hugging Face Transformers: model memory anatomy",
          "url": "https://huggingface.co/docs/transformers/main/en/model_memory_anatomy"
        },
        {
          "label": "Micikevicius et al. (2017), Mixed Precision Training",
          "url": "https://arxiv.org/abs/1710.03740"
        },
        {
          "label": "Micikevicius et al. (2022), FP8 Formats for Deep Learning",
          "url": "https://arxiv.org/abs/2209.05433"
        },
        {
          "label": "Hugging Face Transformers: quantization concepts",
          "url": "https://huggingface.co/docs/transformers/main/en/quantization/concept_guide"
        },
        {
          "label": "Dettmers et al. (2022), LLM.int8(): outliers in large models",
          "url": "https://arxiv.org/abs/2208.07339"
        },
        {
          "label": "Xiao et al. (2022), SmoothQuant",
          "url": "https://arxiv.org/abs/2211.10438"
        },
        {
          "label": "Frantar et al. (2022), GPTQ",
          "url": "https://arxiv.org/abs/2210.17323"
        },
        {
          "label": "torchao: quantization-aware training",
          "url": "https://docs.pytorch.org/ao/main/workflows/qat.html"
        },
        {
          "label": "vLLM: quantization",
          "url": "https://docs.vllm.ai/en/latest/features/quantization/"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>An 8B model counted item by item: weights, cache per request, and what a 24 GiB card can serve.</li><li>Training: why good sources say 8, 16 or 18 bytes per parameter; activations, checkpointing, output numbers.</li><li>Number formats as range and resolution; loss scaling, and the update that disappears.</li><li>Rounding to a grid: the error with proof, and clipping against rounding.</li><li>Outliers: scales per row and per group, why activations are harder than weights, two repairs.</li><li>Which errors count: the output error with proof; quantizing after or during training.</li><li>Design exercise: one card that trains at night and serves by day.</li></ul><h3>Key ideas</h3><ul><li><strong>Memory is a sum.</strong> For Qwen3-8B: 16.4 GB of weights in 16 bits, 6.1 GB in 4 bits (not 4.1, because two large matrices stay in 16), and 0.61 GB of cache per request of 4,150 tokens.</li><li><strong>Quantizing buys room for requests.</strong> On the 24 GiB card 11 become 27.</li><li><strong>An adapter removes the optimizer's memory and keeps the activations.</strong> In our count 223 of 250 MB per block stay. Checkpointing attacks those.</li><li><strong>Small updates vanish in BF16.</strong> At a weight of 0.02, a thousand steps of 0.00001 change nothing. The sum has to be kept in 32 bits.</li><li><strong>The rounding error is about $\\Delta/\\sqrt{12}$,</strong> and $\\Delta$ is set by the largest number that shares the scale. In large models a few activation channels are up to 20 times larger than the rest, and 8 bits with one scale took OPT-13B from 65.6% to 33.0%.</li><li><strong>The output error is $e^\\top\\Sigma e$.</strong> Rounding each weight to its nearest value is not the best choice when inputs are correlated.</li></ul><h3>Predict before you read</h3><ol><li>A model has 8.19 billion parameters. Why is its 4-bit version larger than 4.1 GB?</li><li>Only 0.6% of the parameters are trained. By how much do the activations shrink?</li><li>You add 0.3% a day to a BF16 number that starts at 1. Where is it after a year?</li><li>One value in a row of 4,096 is 15 times larger than normal. What happens to the other 4,095 in 4 bits?</li></ol><h3>Running case</h3><p>An 8B model for the house style is to be trained and served on one card. Training with an adapter on a 16-bit base fits with batch two and checkpointing, 19.4 GB counted. Serving 15 students at once does not fit in 16 bits. With 8-bit linear layers it does, with room for 22. The 4-bit version would hold 27, and nobody needs them.</p><h3>Equity-QR angle</h3><p>The format section applies to your own data. Never store a cumulative sum of returns in 16 bits: from 1.0, BF16 loses every step below 0.39%, and FP16 every step below 5 basis points. The clipping trade-off is the one in winsorizing a signal, where a wide range keeps the outlier and blurs the middle. And $e^\\top\\Sigma e$ is the variance of an active position: rounding a portfolio to whole lots is the same problem, and rounding each stock to its nearest lot is not the best answer there either.</p><h3>Leave with</h3><p>A memory sum for one model on one card, for training and for serving, that is right within a factor of two before anything is downloaded. And for every row of it the technique that makes it smaller.</p>"
    },
    {
      "id": "asd-finetune-data-3",
      "title": "Adapters in service: one merged model or many adapters on one base",
      "minutes": 45,
      "links": [
        {
          "label": "AIE ch.7, §Finetuning Techniques: Parameter-Efficient Finetuning; LoRA (Chip Huyen, AI Engineering, O'Reilly 2025)",
          "url": ""
        },
        {
          "label": "Hu et al. (2021), LoRA",
          "url": "https://arxiv.org/abs/2106.09685"
        },
        {
          "label": "Biderman et al. (2024), LoRA Learns Less and Forgets Less",
          "url": "https://arxiv.org/abs/2405.09673"
        },
        {
          "label": "Sheng et al. (2023), S-LoRA: Serving Thousands of Concurrent LoRA Adapters",
          "url": "https://arxiv.org/abs/2311.03285"
        },
        {
          "label": "Chen et al. (2023), Punica: Multi-Tenant LoRA Serving",
          "url": "https://arxiv.org/abs/2310.18547"
        },
        {
          "label": "vLLM: LoRA adapters",
          "url": "https://docs.vllm.ai/en/latest/features/lora/"
        },
        {
          "label": "Fireworks: deploying LoRA models",
          "url": "https://docs.fireworks.ai/fine-tuning/deploying-loras"
        },
        {
          "label": "PEFT: LoRA guide (merging, activated LoRA)",
          "url": "https://huggingface.co/docs/peft/main/en/developer_guides/lora"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>What an adapter is, in three lines, and where the training side is taught.</li><li>Two ways to serve it: merged into the weights, or beside them.</li><li>What papers and today's servers say about many adapters.</li><li>Worked example: eight courses, eight adapters, and the bill.</li><li>Four traps: the prefix cache, replaced files, quantized bases, adapters as untrusted code.</li></ul><h3>Key ideas</h3><p>A LoRA adapter leaves the weights $W_0$ alone and adds a product of two thin matrices, $y=W_0x+\\frac{\\alpha}{r}B(Ax)$. Only $A$ and $B$ are trained. Rank, learning rate, the zero start of $B$ and QLoRA are in <a href=\"#/m/agt-finetune/learn/3\">the lesson on LoRA and QLoRA</a>. Other families exist, such as learned prompt vectors and small extra layers. The servers cited here support LoRA, which is a good reason to choose it. This lesson is about the day after training.</p><p><strong>Merged.</strong> Add $\\frac{\\alpha}{r}BA$ to $W_0$ once and save the result. It is an ordinary model: no extra computation, any server, any quantization afterwards. But each task now has its own full copy.</p><p><strong>Beside the base.</strong> The base is loaded once. Each request names its adapter, and the server adds the small product for that request. Requests for different adapters can share a batch, since the expensive part $W_0x$ is the same for all.</p><p>How much extra work is it? For a layer with $d$ inputs and $k$ outputs the ratio of multiplications is $r(d+k)/(dk)$. For the 8B model of <a href=\"#/m/asd-finetune-data/learn/1\">the memory lesson</a> with rank 16 on all linear layers it is 0.63% overall. The adapter has 43.6 million parameters, 87 MB in 16 bits, against 16.4 GB for a merged copy. So the arithmetic is almost free. The real overhead comes from handling: many small products, fetching adapters, less regular batches.</p><ul><li><a href=\"https://arxiv.org/abs/2310.18547\">Punica</a> batched different adapters together and reported 12 times the throughput of the systems of 2023, for 2 ms more per token.</li><li><a href=\"https://arxiv.org/abs/2311.03285\">S-LoRA</a> kept adapters in main memory and loaded those in use. In one set-up of its Table 3, throughput went from 8.05 requests a second with 5 adapters to 7.61 with 2,000. Merging on the fly was better with one adapter and fell behind with more than two.</li><li><a href=\"https://docs.fireworks.ai/fine-tuning/deploying-loras\">Fireworks</a> states the same trade today: one merged adapter per deployment has no overhead; several on one deployment have some, and lower peak throughput at high concurrency.</li></ul><h3>Worked example: eight courses</h3><p>The provider wants a separate explanation style for each of eight courses. There are 120,000 answers a month in total. A rented H100 costs USD 8 an hour (Fireworks, 30 December 2026), or 5,840 for a month of 730 hours. Suppose one card gives 2 answers a second with a merged model and 1.6 with adapters beside the base. Both rates are invented; measure yours.</p><table><thead><tr><th>Option</th><th>Cards</th><th>USD per month</th></tr></thead><tbody><tr><td>Eight merged models, one card each</td><td>8</td><td>46,720</td></tr><tr><td>One base, eight adapters, one card</td><td>1</td><td>5,840</td></tr><tr><td>Adapters at a host that bills per token</td><td>none</td><td>211</td></tr></tbody></table><p>The last row uses the 0.00176 per answer of <a href=\"#/m/asd-finetune-data/learn/0\">the lesson on when to finetune</a>, for a larger model of 27B.</p><p><strong>Merged or shared?</strong> The load is $120{,}000/(730\\cdot3600)=0.046$ answers a second. One card can do 1.6. Eight merged copies are eight nearly idle cards. Losing 20% of the speed is irrelevant when 97% of it is unused. Merging becomes right when <em>one</em> task fills a card by itself: then the 25% higher rate saves every fifth card.</p><p><strong>Own card or per token?</strong> The card costs as much as the host at $5{,}840/0.00176\\approx3.3$ million answers a month. Running at full speed day and night, a shared card makes 4.2 million, so it would need to be 79% busy. Students do not study at night. Suppose the peak hour is three times the average and the cards are held all month for the peak. Then the average load is at most one third, and an answer costs at least $5{,}840/(4.2\\text{ million}/3)=0.0042$. Under these two assumptions that is more than the host at every volume: at 5 million answers the peak is 5.7 a second, which takes 4 cards for 23,360 a month against 8,810 at the host. The result stands on two things that you can change. One is the rate. With the same rule a card beats the host above $3\\cdot5{,}840/(0.00176\\cdot730\\cdot3600)=3.8$ answers a second, and our 1.6 was invented. The other is the rental. Fireworks bills these cards by the time they run and can scale a deployment down when it is idle, so cards can be released off peak. Then the test is whether the hours you pay for are 79% busy.</p><p>At the rates assumed here an own card needs another reason than money: data that must stay inside, a model that the host does not offer, or a guaranteed response time. Offers also change. <a href=\"https://docs.together.ai/docs/lora-inference\">Together</a> has discontinued adapters billed per token and serves them on dedicated machines only. Ask for this before training, not after.</p><p><strong>And do we need eight?</strong> One adapter trained on all courses, with the course named in the prompt, has one test, one release and one version. Separate adapters are right if the courses need opposite behavior, or if the data of one customer must not influence another's model. Test the single one first.</p><h3>Four traps</h3><ul><li><strong>The prefix cache is split.</strong> Keys and values depend on the adapter, so vLLM includes the adapter in the cache key. Eight adapters with the same 2,000 tokens of rules store them eight times: 2.4 GB instead of 0.3 for the 8B model. Hits get rarer too. With 164 requests an hour, random arrivals and entries that live five minutes, one shared prefix is hit practically always. Split eight ways it is 20.5 an hour each, and $1-e^{-20.5/12}=82\\%$. Activated LoRA (aLoRA) in <a href=\"https://huggingface.co/docs/peft/main/en/developer_guides/lora\">PEFT</a> is a way out: the adapter acts only after a marker in the text, so that everything before it uses the base's cache. It cannot be merged.</li><li><strong>A replaced file keeps its old cache.</strong> In <a href=\"https://docs.vllm.ai/en/latest/features/lora/\">vLLM</a> the key contains the adapter's name and path, not its weights. Overwriting the file under the same name can serve cached values of the old version. Give each version a new name, or set the version field.</li><li><strong>A quantized base limits you.</strong> At Fireworks, deployments in FP8 or FP4 do not take adapters. Merging into a base that is already 4-bit rounds the sum again and may erase part of the change. Merge into 16 bits, then quantize, then test.</li><li><strong>Loading at run time is a door.</strong> vLLM warns that allowing it is a security risk and should be limited to isolated, trusted environments. In production, use a fixed list of adapters from your own registry.</li></ul><h3>Three tests before release</h3><ol><li>With no adapter named, the output is that of the untouched base.</li><li>Merged and unmerged versions agree on the test set in score, not in every word. The sums are rounded differently, so single tokens may differ.</li><li>A request for course A under load never gets the adapter of course B. Train a tiny adapter that always writes a code word, and count the code words.</li></ol><h3>Running case</h3><p>Decision: one adapter for all courses, with the course in the prompt, at the host that bills per token. A second adapter is kept ready as the candidate for the next version. Both run beside the same base, so comparing them costs no second machine.</p><h3>Predict before you read</h3><ol><li>Eight adapters for an 8B model: how much memory beyond the base?</li><li>At which load does merging start to pay?</li><li>Why can a card be too expensive at every volume?</li></ol><h3>Equity-QR angle</h3><p>A shared base with small task adapters looks like a common factor model with a small correction per sector. The same question arises: is there enough data per sector for a correction of its own, or does one model with the sector as an input do as well? For back tests there is another use. Adapters trained on data up to different dates T are cheap to keep, 87 MB each, on one fixed base. But the base itself has a training date, and no adapter removes what it already knows.</p><h3>For the design document</h3><blockquote><p><strong>Serving form.</strong> One adapter, rank 16, beside the base, billed per token. <strong>Rejected.</strong> Eight merged models: 46,720 a month for 0.046 answers a second. <strong>Names.</strong> style-2027-01-a; never overwritten. <strong>Cache.</strong> Rules first, then course, then question. <strong>Fallback.</strong> Same request without adapter and with the style guide in the prompt. <strong>Review.</strong> When one task alone needs more than one card at its peak, or the host ends the offer; the adapter file and the base's name and version are kept with us.</p></blockquote><h3>Leave with</h3><p>A table with your options, load at the peak, cards and cost per month. Merge for one busy task. Share the base for many quiet ones. Pay per token until your measured rate, or a reason other than price, says otherwise.</p>"
    },
    {
      "id": "asd-finetune-data-4",
      "title": "Merging models, and the order of finetuning experiments",
      "minutes": 40,
      "links": [
        {
          "label": "AIE ch.7, §Model Merging and Multi-Task Finetuning; §Finetuning Tactics (Chip Huyen, AI Engineering, O'Reilly 2025)",
          "url": ""
        },
        {
          "label": "Wortsman et al. (2022), Model soups",
          "url": "https://arxiv.org/abs/2203.05482"
        },
        {
          "label": "Ilharco et al. (2022), Editing Models with Task Arithmetic",
          "url": "https://arxiv.org/abs/2212.04089"
        },
        {
          "label": "Yadav et al. (2023), TIES-Merging",
          "url": "https://arxiv.org/abs/2306.01708"
        },
        {
          "label": "Yu et al. (2023), DARE: Language Models are Super Mario",
          "url": "https://arxiv.org/abs/2311.03099"
        },
        {
          "label": "A systematic study of model merging in large language models (2025)",
          "url": "https://arxiv.org/abs/2511.21437"
        },
        {
          "label": "Merging collapse (2026)",
          "url": "https://arxiv.org/abs/2603.09463"
        },
        {
          "label": "PEFT: merging adapters",
          "url": "https://huggingface.co/docs/peft/main/en/developer_guides/model_merging"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Two different wishes: a better model for one task, or one model for two tasks.</li><li>Averages and task vectors.</li><li>Worked example with two parameters: the same merge works once and does damage once.</li><li>What recent studies found, and a trap with LoRA factors.</li><li>Tactics: in which order to try things when finetuning.</li></ul><h3>Key ideas</h3><p>Merging makes one model from several by arithmetic on their weights. There is no training, and the result is as large and fast as one model. Everything here needs models of the same architecture that were finetuned from <strong>the same base</strong>. Without that, weight number 5 in one model has nothing to do with weight number 5 in the other.</p><p><strong>One task, several runs.</strong> You trained ten versions with different seeds and learning rates. Instead of keeping the best, average some. <a href=\"https://arxiv.org/abs/2203.05482\">Model soups</a> adds them one by one, from the best down, and keeps a model only if the score on held-out data does not fall. By construction the result is at least as good as the best single model <em>on that held-out set</em>. Use another set for the final number, since the choice was made on this one. It works when the runs end in the same low region of the loss; runs with a high learning rate often do not.</p><p><strong>Several tasks.</strong> A <strong>task vector</strong> is the change that finetuning made, $\\tau=\\theta_{\\text{tuned}}-\\theta_{\\text{base}}$. <a href=\"https://arxiv.org/abs/2212.04089\">Task arithmetic</a> adds several to the base:</p>$$\\theta=\\theta_{\\text{base}}+\\lambda\\sum_i\\tau_i,$$<p>with $\\lambda$ chosen on held-out data. For two tasks $\\lambda=1$ is the sum and $\\lambda=\\tfrac12$ the average. Named methods change the vectors before adding. TIES drops small changes and resolves conflicts of sign. DARE drops a random part and scales up the rest.</p><h3>Worked example: two parameters, two tasks</h3><p>Let the base be $(0,0)$. Near its optimum each task has a quadratic loss: $L_A$ has its minimum at $a=(1,0)$ and $L_B$ at $b=(0,1)$. The factors say how much each task cares about each parameter:</p>$$L_A=\\tfrac12\\big[4(\\theta_1-1)^2+h\\,\\theta_2^2\\big],\\qquad L_B=\\tfrac12\\big[0.1\\,\\theta_1^2+4(\\theta_2-1)^2\\big].$$<p>Since the minima are known, $\\tau_A=(1,0)$ and $\\tau_B=(0,1)$. They are orthogonal, which is often read as \"no conflict\". Two cases differ only in $h$, the weight that task A puts on the second parameter.</p><table><thead><tr><th>Model</th><th>$h=0.1$: $L_A$, $L_B$</th><th>Sum</th><th>$h=6$: $L_A$, $L_B$</th><th>Sum</th></tr></thead><tbody><tr><td>Base $(0,0)$</td><td>2.00, 2.00</td><td>4.00</td><td>2.00, 2.00</td><td>4.00</td></tr><tr><td>Tuned on A</td><td>0, 2.05</td><td>2.05</td><td>0, 2.05</td><td>2.05</td></tr><tr><td>Tuned on B</td><td>2.05, 0</td><td>2.05</td><td>5.00, 0</td><td>5.00</td></tr><tr><td>Average, $\\lambda=0.5$</td><td>0.51, 0.51</td><td>1.03</td><td>1.25, 0.51</td><td>1.76</td></tr><tr><td>Sum, $\\lambda=1$</td><td>0.05, 0.05</td><td>0.10</td><td><strong>3.00</strong>, 0.05</td><td>3.05</td></tr><tr><td>Best $\\lambda$</td><td>0.05, 0.05 (0.98)</td><td>0.10</td><td>1.34, 0.39 (0.57)</td><td>1.73</td></tr><tr><td>Trained on both</td><td>0.05, 0.05</td><td>0.10</td><td>0.48, 0.77</td><td>1.25</td></tr></tbody></table><p>Check one entry: for $h=6$ the sum is $\\theta=(1,1)$ and $L_A=\\tfrac12[0+6\\cdot1]=3$.</p><ul><li><strong>First case.</strong> Each task ignores the parameter that the other one moved. The sum is almost as good as training on both. The average is ten times worse than the sum, because it takes only half of each step.</li><li><strong>Second case.</strong> Task B moves the parameter that A needs at zero. The sum makes A <em>worse than the untouched base</em>, 3.00 against 2.00, while B looks perfect. A total over both tasks, 3.05 against 4.00, reports an improvement.</li><li><strong>The vectors did not tell.</strong> They are the same and orthogonal in both cases. The conflict sits in the curvature of the loss, that is, in what each task needs and not in how far it moved.</li><li><strong>Tuning $\\lambda$ repairs a part.</strong> Training on both data sets does better still, since it can choose each parameter separately: $(0.98,\\,0.40)$.</li></ul><p>With $H_A,H_B$ as the matrices of the factors, the joint optimum is $(H_A+H_B)^{-1}(H_Aa+H_Bb)$. It is a weighted average with a weight per parameter. A plain average has one weight for all. A real loss is not quadratic, so take the direction from this example and not the size.</p><h3>What studies found</h3><ul><li><a href=\"https://arxiv.org/abs/2511.21437\">A study of 2025</a> compared six methods on four language models with 3 to 8 billion parameters, twelve finetuned checkpoints each, and sixteen benchmarks. Plain task arithmetic was the only one that gave gains reliably. The more elaborate methods typically brought nothing notable over the base.</li><li><a href=\"https://arxiv.org/abs/2603.09463\">A study of 2026</a> looked at failures. It merged 25 groups of eight public adapters each. In about two thirds of the groups the worst task lost more than 30%. Only one group stayed within 10%. Measures of conflict between the parameters hardly predicted this; incompatible internal representations went along with it. That agrees with our second case.</li></ul><p>The book presents merging as experimental and describes several methods. As of 2026 a sober summary is: try the sum with a tuned $\\lambda$, test every task separately, and be ready to discard it.</p><p><strong>A trap with LoRA.</strong> The change of an adapter is the product $BA$. Combining the factors is not combining the products. With weights of one half, <code>combination_type=\"linear\"</code> in <a href=\"https://huggingface.co/docs/peft/main/en/package_reference/lora\">PEFT</a> multiplies each factor by $\\sqrt{1/2}$ and adds them. The product is $\\tfrac12(B_1+B_2)(A_1+A_2)$. It contains the wanted $\\tfrac12(B_1A_1+B_2A_2)$ and also $\\tfrac12(B_1A_2+B_2A_1)$, which nobody trained. (A plain average of the factors gives half of this, with the same unwanted part.) With random factors (512 × 512, rank 16, 20 seeds) the unwanted part was as large as the wanted one. The documentation calls this setting a very rough approximation. <code>\"cat\"</code> puts the factors side by side: exact, and the ranks add up. <code>\"svd\"</code> forms the exact sum of the products and cuts it back to a chosen rank.</p><h3>Merge, or something simpler?</h3><table><thead><tr><th>Situation</th><th>First choice</th></tr></thead><tbody><tr><td>You have the data of both tasks</td><td>Train one adapter on the mixture</td></tr><tr><td>Tasks arrive as separate requests</td><td>Two adapters on one base (<a href=\"#/m/asd-finetune-data/learn/2\">adapters in service</a>)</td></tr><tr><td>Several runs of one task exist</td><td>Greedy soup, final score on fresh data</td></tr><tr><td>Both skills in the same answer, and the data are gone</td><td>Sum with tuned $\\lambda$, tested per task</td></tr></tbody></table><h3>Tactics for the training itself</h3><ol><li><strong>Test the pipeline small.</strong> Cheapest model, 50 examples: the loss must fall close to zero. If not, the error is in the code or the data format.</li><li><strong>Then the size of the data.</strong> Train on a quarter, half and all of it. If the curve is flat, more examples of the same kind will not help.</li><li><strong>Then the model.</strong> Try the largest one you could afford, to see what is reachable. Go down until the test fails.</li><li><strong>Adapter before full training,</strong> and the learning rate before all other settings. Diagnosis from loss curves is in <a href=\"#/m/agt-finetune/learn/4\">when training goes wrong</a>.</li><li><strong>Batch limited by memory:</strong> accumulate gradients over several small batches.</li><li><strong>One change per run,</strong> and the same test set for all, which wears out with use (<a href=\"#/m/asd-fm-eval/learn/6\">selection and reuse</a>).</li></ol><p>One piece of older advice needs a correction. The book mentions a prompt loss weight, often 10%, that lets the model learn a little from the prompt. Today's open tools mostly know two values: zero, where only the answer is graded, and one, where every token is. Which of the two your library uses depends on the data format; see <a href=\"#/m/agt-finetune/learn/1\">what supervised fine-tuning optimizes</a>.</p><h3>Running case</h3><p>The provider has two adapters, one for short hints and one for full explanations. A merge is proposed to save a deployment. Hints and explanations arrive as separate requests, so two adapters on one base cost nothing extra. The merge is not needed, and the test for it would cost more than it saves.</p><h3>Predict before you read</h3><ol><li>Two task vectors are orthogonal. Is adding them safe?</li><li>In which case is an average worse than a sum?</li><li>Can the total loss fall while one task gets worse than the base?</li></ol><h3>Equity-QR angle</h3><p>Averaging runs of one task is the averaging of forecasts from similar models: it removes noise that differs between the runs. Adding task vectors is like adding two portfolios that were optimized separately. The holdings may not overlap at all and the risk can still be the same, because it sits in the covariance and not in the list of names. Curvature plays that part here.</p><h3>For the design document</h3><blockquote><p><strong>Merging.</strong> Not used. <strong>Reason.</strong> Tasks are separate requests; two adapters share one base. <strong>If proposed again.</strong> Sum with $\\lambda$ from 0.3 to 1.0 on the tuning set; products merged, never factors; hints and explanations scored separately, neither below the base by more than 1 point. <strong>Training order.</strong> Pipeline test on 50 examples, data curve, model size, learning rate.</p></blockquote><h3>Leave with</h3><p>A task vector is a difference of weights. A merge is a guess that no task needs what another one changed. Only a test per task can confirm that.</p>"
    },
    {
      "id": "asd-finetune-data-5",
      "title": "Curating data: which examples, how many of each kind, and with which rights",
      "minutes": 60,
      "links": [
        {
          "label": "AIE ch.8, §Data Curation (Chip Huyen, AI Engineering, O'Reilly 2025)",
          "url": ""
        },
        {
          "label": "Zhou et al. (NeurIPS 2023), LIMA: Less Is More for Alignment",
          "url": "https://arxiv.org/abs/2305.11206"
        },
        {
          "label": "Zhang et al. (ICLR 2024), When Scaling Meets LLM Finetuning",
          "url": "https://arxiv.org/abs/2402.17193"
        },
        {
          "label": "Grattafiori et al. (2024), The Llama 3 Herd of Models: data mixes by training stage",
          "url": "https://arxiv.org/abs/2407.21783"
        },
        {
          "label": "Kern et al. (2024), Annotation Sensitivity",
          "url": "https://arxiv.org/abs/2311.14212"
        },
        {
          "label": "Longpre et al. (2023), The Data Provenance Initiative",
          "url": "https://arxiv.org/abs/2310.16787"
        },
        {
          "label": "Creative Commons, Using CC-Licensed Works for AI Training",
          "url": "https://creativecommons.org/using-cc-licensed-works-for-ai-training-2/"
        },
        {
          "label": "OpenAI, Deprecations: end of self-serve finetuning, read 30 December 2026",
          "url": "https://developers.openai.com/api/docs/deprecations"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>The purchase order: what one example is, and six properties of good data as tests that an example can fail.</li><li>Careful labels against cheap ones: the budget above which systematic errors make the cheap source worse.</li><li>Coverage: the best number of examples per kind of question, and how flat that optimum is.</li><li>Quantity: what three points of a learning curve can and cannot tell, and the last example worth buying.</li><li>Sources: product logs, rare cases, cases built with a known answer, and the cost of a usable example.</li><li>The annotation guide, and a rights register for license, contract and privacy.</li></ul><h3>Key ideas</h3><ul><li><strong>Careless errors average out, systematic ones do not.</strong> The cheap source wins only below the budget $B^*=\\sigma^2(c_1-c_2)/\\beta^2$. With 10 points of bias and prices of 6 and 0.50 that is USD 138.</li><li><strong>Do not copy the shares of usage.</strong> The best allocation is $n_g\\propto(w_gb_g/c_g)^{1/(1+\\alpha)}$. In the example the rare and harmful kind gets 500 examples, not 83, and usage shares would need 40% more money for the same error.</li><li><strong>A free exponent cannot be estimated from three noisy points.</strong> Fix it, vary it, and compare the gain of the next doubling with its price. Buying stops at $n^*=(\\alpha bV/k)^{1/(1+\\alpha)}$, while the curve is still falling.</li><li><strong>The guide is also the rubric and the judge's prompt.</strong> Store its version and the source with every example, so that a changed rule or a lost right removes rows and not the project.</li></ul><h3>Predict before you read</h3><ol><li>A tutor's answer costs USD 6, a model draft with a glance USD 0.50. For which budgets are the drafts the better buy if they are wrong in the same way 5 points of the time?</li><li>Five percent of the questions cannot be answered from the material, and a wrong answer there is four times as harmful. Which share of the training examples would you give them?</li><li>Errors of 30.0%, 25.6% and 22.5% at 500, 1,000 and 2,000 examples: what do you expect at 4,000, and how sure are you if each number has an error of 1.2 points?</li></ol><h3>Running case</h3><p>A small open-weight model is to write the study assistant's cited answers. The plan buys the test set first (400 cases from chapters that training never touches), then a quarter of the examples, and the rest only if the tuned model beats the prompted one. It ends at 1,830 examples: 600 concept, 430 calculation, 300 rule, 500 not in the material.</p><h3>Equity-QR angle</h3><p>The first result is one you know from research on vendors: a long history with a survivorship bias loses to a short clean one, and no additional year repairs it. The allocation rule is a cousin of position sizing under diminishing returns, with a flat optimum, so the exact weights matter little and the empty bucket matters a lot. The analogy breaks at supply. You cannot order another crisis, but you can order 500 refusals.</p><h3>Leave with</h3><p>A one-page plan with an allocation, a stopping rule in money, a versioned guide, and a rights register that the build enforces.</p>"
    },
    {
      "id": "asd-finetune-data-6",
      "title": "Synthetic data and distillation: how good is the filter, and what does the student learn?",
      "minutes": 60,
      "links": [
        {
          "label": "AIE ch.8, §Data Augmentation and Synthesis, incl. Data verification, Limitations and Model Distillation (Chip Huyen, AI Engineering, O'Reilly 2025)",
          "url": ""
        },
        {
          "label": "Shumailov et al. (Nature, 2024), AI models collapse when trained on recursively generated data",
          "url": "https://www.nature.com/articles/s41586-024-07566-y"
        },
        {
          "label": "Gerstgrasser et al. (2024), Is Model Collapse Inevitable?",
          "url": "https://arxiv.org/abs/2404.01413"
        },
        {
          "label": "Kazdan et al. (2025), Collapse or Thrive?",
          "url": "https://arxiv.org/abs/2410.16713"
        },
        {
          "label": "Yi et al. (2025, revised 2026), Escaping Model Collapse via Synthetic Data Verification",
          "url": "https://arxiv.org/abs/2510.16657"
        },
        {
          "label": "Hinton, Vinyals and Dean (2015), Distilling the Knowledge in a Neural Network",
          "url": "https://arxiv.org/abs/1503.02531"
        },
        {
          "label": "Gudibande et al. (2023), The False Promise of Imitating Proprietary LLMs",
          "url": "https://arxiv.org/abs/2305.15717"
        },
        {
          "label": "Cloud et al. (2025), Subliminal Learning",
          "url": "https://arxiv.org/abs/2507.14805"
        },
        {
          "label": "OpenAI usage policies, read 30 December 2026",
          "url": "https://openai.com/policies/usage-policies/"
        },
        {
          "label": "Anthropic usage policy, read 30 December 2026",
          "url": "https://www.anthropic.com/legal/aup"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Choose what to generate by the strength of its check.</li><li>Precision after several noisy checks, with and without a shared blind spot. How to measure what is left: planted errors and two independent readers.</li><li>Properties that no filter of single examples can see: variety, difficulty, habits of the teacher.</li><li>Training on one's own output: replacing against accumulating, proved for a mean, and what studies with real models found.</li><li>Distillation: the minimizer of the loss, temperature, probabilities against sampled text, and what imitation does not transfer.</li><li>Terms of use of teachers and judges, as of December 2026.</li></ul><h3>Key ideas</h3><ul><li><strong>Checks multiply odds.</strong> Each independent one multiplies the odds of \"good\" by $a/f$. If a share $\\beta$ of the bad examples passes every check, the odds are capped, and a further check can make the set worse.</li><li><strong>Two readers count what both missed:</strong> $n_1n_2/m$, which is too low if the same errors are hard for both.</li><li><strong>What happens to the real data decides about collapse.</strong> With replacement the variance of a fitted mean grows like $t$. With accumulation it stays below $\\pi^2/6$ times the first one. Neither improves anything without information from outside.</li><li><strong>The distillation loss is $H(r)+\\mathrm{KL}(r\\|q)$</strong> with $r$ the mixture of teacher and references. The optimal student is that mixture, faults included. Sampled text has the same target with noise $1-\\sum_ip_i^2$ per token, but only at temperature 1.</li><li><strong>The terms bind the judge as well as the writer.</strong> OpenAI's policy names selecting and filtering training data, not only generating it.</li></ul><h3>Predict before you read</h3><ol><li>Raw data are 80% good. A judge passes 90% of the good and 10% of the bad examples. How many judges of this kind do you need for 1% bad, and what if 5% of the bad ones fool all of them?</li><li>Two tutors read the same 500 examples and find 18 and 15 bad ones, 9 of them in common. How many are there?</li><li>A teacher of today labels filings of 2021 for a model that is to be tested on 2022. All inputs are dated correctly. What is wrong?</li></ol><h3>Running case</h3><p>An open-weight teacher writes questions and cited answers from the provider's passages. A program, a judge of another model family and tutors check them, in this order, and the expected bad share before the tutors is 3.6%. Refusals are built by removing the passage with the answer. The assistant's own 300,000 answers never become training data. They show where to look for the next questions.</p><h3>Equity-QR angle</h3><p>A simulator that is refitted to its own paths loses the tails first, and the center keeps looking fine, so watch the rare events and not the fit. The knowledge date of a distilled model is the latest date among its base, its inputs, its teachers and its judges. That is look-ahead bias through the label, and point-in-time inputs do not protect against it. Where the parallel ends: a synthetic exam item can be checked against a textbook, a synthetic price path against nothing.</p><h3>Leave with</h3><p>Generate only what something outside the model can check, measure the blind spot, keep the real examples in every version, and record the generator, its license and the date with each example.</p>"
    },
    {
      "id": "asd-finetune-data-7",
      "title": "Deduplication, cleaning and format: from raw records to a training file",
      "minutes": 60,
      "links": [
        {
          "label": "AIE ch.8, §Data Processing (Chip Huyen, AI Engineering, O'Reilly 2025)",
          "url": ""
        },
        {
          "label": "Lee et al. (ACL 2022), Deduplicating Training Data Makes Language Models Better",
          "url": "https://arxiv.org/abs/2107.06499"
        },
        {
          "label": "Kandpal, Wallace and Raffel (2022), Deduplicating Training Data Mitigates Privacy Risks",
          "url": "https://arxiv.org/abs/2202.06539"
        },
        {
          "label": "Hernandez et al. (2022), Scaling Laws and Interpretability of Learning from Repeated Data",
          "url": "https://arxiv.org/abs/2205.10487"
        },
        {
          "label": "Penedo et al. (2024), The FineWeb Datasets (deduplication settings)",
          "url": "https://arxiv.org/abs/2406.17557"
        },
        {
          "label": "Yang et al. (2023), Rethinking Benchmark and Contamination with Rephrased Samples",
          "url": "https://arxiv.org/abs/2311.04850"
        },
        {
          "label": "datasketch documentation: MinHash LSH and parameter tuning",
          "url": "https://ekzhu.com/datasketch/lsh.html"
        },
        {
          "label": "Transformers documentation: chat templates",
          "url": "https://huggingface.co/docs/transformers/main/en/chat_templating"
        },
        {
          "label": "Presidio (open-source detection of personal data)",
          "url": "https://github.com/data-privacy-stack/presidio"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>The cheapest order of filters, proved, and the four cases in which correctness overrides it.</li><li>Why copies are harmful: weights, memorized text, contaminated tests.</li><li>Shingles and Jaccard similarity: what one changed word does to a short text.</li><li>MinHash and banding with proofs, the choice of bands and rows, and chains of copies.</li><li>Leaks between training and test that share no words, and copies in dated archives.</li><li>What a detector of personal data leaves behind, and what an audit without findings supports.</li><li>Template errors that raise no exception, and one token test that finds them.</li></ul><h3>Key ideas</h3><ul><li><strong>Run independent filters in increasing order of $c/(1-p)$,</strong> the cost per removed record. In the example the order decides between USD 22,000 and 40,000.</li><li><strong>With $c$ changed words out of $N$ shingles of length $s$, the similarity is $(N-sc)/(N+sc)$.</strong> One changed word brings a 40-word exam item to 0.76. Settings for web pages do not suit it.</li><li><strong>Two minimum hashes agree with probability $J$,</strong> because the first element of the union is equally likely to be any of its elements. The same fact shows that a chain of $m$ copies guarantees only $1-m(1-t)$.</li><li><strong>Bands and rows give $1-(1-J^r)^b$.</strong> Place the curve to the left of the threshold and check the candidates: a wrong candidate costs one comparison, a missed one is lost.</li><li><strong>Split by passage and item family.</strong> A paraphrase or a second question on the same passage has no word overlap. Similarity is only the alarm.</li></ul><h3>Predict before you read</h3><ol><li>An exam item of 40 words is copied with one number changed. Is its similarity in five-word shingles above 0.8?</li><li>You have 128 minimum hashes and want nearly all pairs with similarity above 0.8. Which of $32\\times4$, $16\\times8$ and $8\\times16$ do you take?</li><li>A prompt ends with \"Answer: \", with a space. The training rows contained \"Answer: yes\". Which tokens differ?</li></ol><h3>Running case</h3><p>Of 20,000 raw records for the answer writer the filters leave about 11,000 for selection, and tutors read only the 2,290 that are needed for 1,830 examples. The split is by chapter, copies of test cases leave the training set, and the 50 closest pairs are read at each release.</p><h3>Equity-QR angle</h3><p>In a news archive a text may be a copy only of something earlier, and the earliest version is the one to keep. Clustering the whole archive at once and keeping the best version is look-ahead bias inside a cleaning script. Repetition can also be the signal: how much a risk section differs from last year's is a feature, and deduplication would delete it. The difference to purging and embargo is that those cut by time, while two questions on one passage leak at any distance in time.</p><h3>Leave with</h3><p>A pipeline that writes down its rejects, a threshold set on judged pairs, a split by key, and a test that compares the tokens of serving and training.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Inference memory (book rule of thumb)",
      "formula": "\\text{Mem}_{\\text{inf}}\\approx 1.2\\,N\\,M",
      "note": "N parameters, M bytes per parameter; the 20% covers activations and KV cache for modest context and batch. 13B at 2 bytes: 26 GB weights, about 31 GB total."
    },
    {
      "term": "Training memory decomposition",
      "formula": "\\text{Mem}_{\\text{train}}=\\text{weights}+\\text{activations}+\\text{gradients}+\\text{optimizer states}",
      "note": "Gradients and optimizer states scale with trainable parameters; weights with all parameters; activations with tokens in flight (sequence length times batch) and layers."
    },
    {
      "term": "Bytes per trainable parameter, mixed-precision Adam",
      "formula": "2_{\\text{w16}}+2_{\\text{g16}}+4_{\\text{master}}+4_{m}+4_{v}=16",
      "note": "ZeRO's accounting. The book's simplified version stores everything in 2 bytes: weights 2 + gradient 2 + two Adam moments 4 = 8. Full finetuning of 7B: 112 GB versus 56 GB, both before activations."
    },
    {
      "term": "Activation memory per layer (Korthikanti et al., 16-bit)",
      "formula": "s\\,b\\,h\\left(34+5\\,\\frac{a\\,s}{h}\\right)\\ \\text{bytes}",
      "note": "s sequence length, b batch, h hidden size, a heads. The second term is the attention-score tensors (softmax output, dropout mask and output), which the paper's selective recomputation or a fused attention kernel avoids storing; full recomputation keeps only 2sbh bytes per layer. The 34 belongs to a GPT-style block (inner width 4h, one GELU, dropout). For a block shaped like Qwen3-8B (two multiplied branches of width 3h, normalization in 32 bits) the lesson's script counts 59.6 sbh, and 53.1 sbh when only adapters are trained."
    },
    {
      "term": "Float spacing (machine epsilon)",
      "formula": "\\epsilon=2^{-m},\\quad m_{\\text{FP16}}=10,\\ m_{\\text{BF16}}=7,\\ m_{\\text{FP32}}=23",
      "note": "Relative gap between neighbouring representable numbers. BF16 has FP32's 8 exponent bits (range) and only 7 mantissa bits; FP16 has 5 exponent bits and overflows above 65,504."
    },
    {
      "term": "Absmax integer quantization",
      "formula": "q=\\operatorname{round}\\!\\left(\\frac{x}{s}\\right),\\ s=\\frac{\\max_i|x_i|}{2^{b-1}-1},\\ \\text{RMS error}\\approx\\frac{s}{\\sqrt{12}}",
      "note": "One outlier sets s for its whole block; smaller blocks (64 values in QLoRA) keep s small at the cost of storing more scales."
    },
    {
      "term": "QLoRA storage per parameter",
      "formula": "4+\\frac{8}{64}+\\frac{32}{64\\cdot 256}\\approx 4.127\\ \\text{bits}",
      "note": "NF4 weights plus double-quantized block scales (8-bit scales per 64 weights, one FP32 scale per 256 scales). Without double quantization the overhead is 32/64 = 0.5 bits."
    },
    {
      "term": "LoRA update",
      "formula": "W'=W_0+\\frac{\\alpha}{r}BA,\\quad B\\in\\mathbb{R}^{d\\times r},\\ A\\in\\mathbb{R}^{r\\times k}",
      "note": "Hu et al.: A Gaussian, B zero at init, so training starts at the base model. Only A and B are trained; BA can be merged into W_0 after training (no added latency)."
    },
    {
      "term": "LoRA trainable parameters",
      "formula": "P_{\\text{LoRA}}=\\sum_{\\text{adapted matrices}} r\\,(d_{\\text{in}}+d_{\\text{out}})",
      "note": "GPT-3 (d = 12,288, 96 layers), rank 2 on Wq, Wk, Wv, Wo: 4 x 2 x 12,288 x 2 x 96 = 18.9M. Each trainable parameter still costs about 16 bytes with mixed-precision Adam."
    },
    {
      "term": "Task vector and task arithmetic",
      "formula": "\\tau_i=\\theta_i-\\theta_{\\text{base}},\\quad \\theta_{\\text{merged}}=\\theta_{\\text{base}}+\\lambda\\sum_i\\tau_i",
      "note": "Add to combine abilities, subtract to remove one. Needs models finetuned from the same base. Orthogonal task vectors do not make the sum safe, because the conflict sits in the curvature of the losses; tune lambda on validation data and test every task separately."
    },
    {
      "term": "TIES-merging",
      "formula": "\\hat\\tau_i=\\operatorname{trim}_k(\\tau_i),\\ \\gamma_j=\\operatorname{sign}\\Big(\\sum_i\\hat\\tau_{ij}\\Big),\\ \\tau_j=\\operatorname{mean}\\{\\hat\\tau_{ij}:\\operatorname{sign}(\\hat\\tau_{ij})=\\gamma_j\\}",
      "note": "Trim each task vector to its top-k% magnitudes, elect a sign per parameter by total mass, average only the entries that agree (disjoint mean)."
    },
    {
      "term": "DARE drop-and-rescale",
      "formula": "\\tilde\\tau_j=\\frac{m_j\\,\\tau_j}{1-p},\\ m_j\\sim\\operatorname{Bernoulli}(1-p)",
      "note": "Unbiased in expectation; sparsifies task vectors before merging to reduce interference."
    },
    {
      "term": "MinHash collision probability",
      "formula": "\\Pr[h_{\\min}(A)=h_{\\min}(B)]=J(A,B)=\\frac{|A\\cap B|}{|A\\cup B|}",
      "note": "With K independent hashes the estimate of J has standard error sqrt(J(1-J)/K)."
    },
    {
      "term": "LSH banding S-curve",
      "formula": "\\Pr[\\text{candidate}]=1-(1-J^r)^b,\\quad J^{*}\\approx (1/b)^{1/r}",
      "note": "b bands of r rows. b = 20, r = 5: threshold about 0.55, a pair at J = 0.8 is caught with probability 0.9996, a pair at J = 0.3 with 0.05."
    },
    {
      "term": "Learning-curve extrapolation",
      "formula": "e(n)=e_\\infty+c\\,n^{-\\alpha},\\quad \\alpha=\\log_2\\frac{e(n)-e(2n)}{e(2n)-e(4n)}",
      "note": "Exact only for points without noise. With test noise the ratio of two small differences does not fix the exponent: in the lesson's simulation (noise 1.2 points per measurement) 37% of the draws give no answer and the middle 80% of the estimates run from 0.19 to 2.7. In practice fix alpha (0.5), fit e_inf and c on the nested subsets, repeat with 0.3 and 0.8, and forecast one doubling against its price."
    },
    {
      "term": "Residual PII after scrubbing",
      "formula": "\\Pr[\\text{transcript clean}]=\\rho^{k},\\quad \\mathbb{E}[\\text{leaks}]=T\\,k\\,(1-\\rho)",
      "note": "rho detector recall per entity, k entities per transcript, T transcripts. rho = 0.97, k = 4: only 88.5% of transcripts fully clean."
    },
    {
      "term": "Audit size for a residual-rate claim (zero findings)",
      "formula": "n\\ge\\frac{\\ln \\delta}{\\ln(1-p)}\\approx\\frac{3}{p}\\ \\text{for}\\ \\delta=0.05",
      "note": "To claim a rate below p = 0.1% at 95% confidence after finding nothing, inspect about 3,000 items (rule of three)."
    },
    {
      "term": "Classical item statistics",
      "formula": "p_j=\\frac{\\#\\text{correct}}{n},\\quad \\operatorname{SE}(p_j)=\\sqrt{\\frac{p_j(1-p_j)}{n}},\\quad \\operatorname{SE}(r)\\approx\\frac{1-\\rho^2}{\\sqrt n}",
      "note": "Difficulty and discrimination (point-biserial r with total score). About 100 responses give difficulty a standard error of 0.05 (at p = 0.5); about 330 give a discrimination near 0.3 the same standard error."
    }
  ],
  "flashcards": [
    {
      "q": "What failure pattern points to finetuning, and which to retrieval?",
      "a": "Behaviour failures (wrong format, irrelevant but correct content, tone, a niche syntax) point to finetuning. Information failures (missing, outdated or private facts) point to retrieval. Diagnose with an evaluation set before choosing."
    },
    {
      "q": "What did Ovadia et al. find about finetuning versus RAG for current-events questions?",
      "a": "Retrieval on the base model beat finetuning, and adding retrieval to a finetuned model did not beat retrieval on the base model. Finetuning is a weak way to inject new facts."
    },
    {
      "q": "List the four terms of training memory and what each scales with.",
      "a": "Weights (all parameters times bytes), gradients and optimizer states (trainable parameters times bytes per value times values per parameter), activations (sequence length times batch times layers times hidden size, unless recomputed)."
    },
    {
      "q": "Derive the 16 bytes per parameter of mixed-precision Adam.",
      "a": "16-bit weights (2) and 16-bit gradients (2) for compute, plus an FP32 master copy of the weights (4) and FP32 first and second moments (4 + 4)."
    },
    {
      "q": "Why does a model trained in BF16 keep an FP32 master copy of its weights?",
      "a": "BF16 has 7 mantissa bits, so the spacing near 1.0 is about 0.0078. An update of 0.001 is below half the spacing and rounds away. Accumulating updates in FP32 preserves them."
    },
    {
      "q": "Why did teams that loaded Llama 2 in FP16 see worse quality than advertised?",
      "a": "Its weights were released in BF16, and the two 16-bit formats are not interchangeable. The book reports the quality drop without giving a mechanism; the likely one is range: FP16 has 5 exponent bits against BF16's 8, so values BF16 can hold (above 65,504, or very close to zero) overflow or underflow in FP16."
    },
    {
      "q": "What does QLoRA quantize, to what, and what does it compute in?",
      "a": "The frozen base weights, to 4-bit NormalFloat (NF4) with block-wise scales that are themselves quantized (double quantization). Forward and backward passes dequantize to BF16; the LoRA adapters stay in 16-bit. Paged optimizers absorb memory spikes."
    },
    {
      "q": "Why does LoRA add no inference latency when there is one adapter?",
      "a": "BA has the same shape as W_0, so after training it is added into the weight matrix once. The forward pass is then identical in cost to the base model's."
    },
    {
      "q": "When should you keep LoRA adapters separate instead of merging them?",
      "a": "When serving many adapters over one base (per customer, per exam, per task): one copy of the base, small adapters, fast switching. The arithmetic costs under 1% extra; the real prices are a lower peak throughput under load and a prefix cache that is split per adapter."
    },
    {
      "q": "Why can you not merge two LoRA adapters by averaging A and B separately?",
      "a": "The update is the product BA, and the product of averages contains cross terms B_1A_2 and B_2A_1 that neither adapter learned. Two adapters with the same product but flipped signs (B, A) and (-B, -A) average to zero. Merge the products, or concatenate the factors."
    },
    {
      "q": "What are the three steps of TIES-merging and the problem each solves?",
      "a": "Trim (keep each task vector's largest entries: removes small, redundant changes that add noise), elect sign (per parameter, the sign of the summed trimmed values: resolves directional conflicts), disjoint merge (average only entries with the elected sign)."
    },
    {
      "q": "What are the six characteristics of high-quality finetuning data in AIE ch.8?",
      "a": "Relevant, aligned with task requirements, consistent (across examples and annotators), correctly formatted, sufficiently unique, compliant (policy, law, PII, licences)."
    },
    {
      "q": "What is a quick experiment to decide whether to buy more finetuning data?",
      "a": "Train on nested subsets (25%, 50%, 100%) and plot quality against size. A steep curve says more data may pay; a flat one says improve diversity, labels or the setup instead. Three noisy points do not determine the exponent, so fix it (0.5), vary it (0.3, 0.8) and buy the next doubling only if its gain is worth its price in each case. If 50 to 100 good examples show no gain, suspect the setup before the quantity."
    },
    {
      "q": "What is reverse instruction (instruction backtranslation)?",
      "a": "Take existing high-quality long-form text and have a model write the prompt that would elicit it. The response is human-quality, so the pair avoids hallucinated responses; Li et al. iterate this to improve a model with little annotation."
    },
    {
      "q": "What is model collapse, and what protocol choice decides whether it happens?",
      "a": "Recursive training on model-generated data loses the tails of the distribution and degrades over generations (Shumailov et al.). Replacing real data with each new synthetic batch collapses; accumulating synthetic data alongside the original real data kept error bounded in Gerstgrasser et al.'s settings."
    },
    {
      "q": "Why can imitation of a stronger model teach a student to hallucinate?",
      "a": "The student is trained to produce outputs shaped like the teacher's solutions even on problems it lacks the capability to solve, so it learns the style of a correct answer without the substance (Gudibande et al.)."
    },
    {
      "q": "Why is the MinHash collision probability equal to the Jaccard similarity?",
      "a": "Under a random permutation of the universe of shingles, each element of A union B is equally likely to come first. The two minima agree exactly when that first element lies in A intersect B, which happens with probability |A intersect B| / |A union B|."
    },
    {
      "q": "A PII detector has 97% recall per entity and transcripts contain about four identifiers. What fraction of transcripts are fully clean?",
      "a": "0.97^4 = 0.885, so about one transcript in nine still contains at least one identifier. Per-entity recall overstates protection at the document level."
    },
    {
      "q": "What does the prompt loss weight control, and what is a common default?",
      "a": "How much the prompt tokens contribute to the training loss relative to response tokens. The book gives 10% as typical. Open tools today mostly use 0 (only the answer is graded) or 1 (every token), and which one depends on the data format."
    },
    {
      "q": "Why must the inference prompt match the finetuning format exactly?",
      "a": "The finetuned model learned a specific template (separators, prefixes, spacing, chat template). A missing separator, an extra prefix or a trailing space puts the input off-distribution and can change outputs without any error."
    }
  ],
  "projects": [
    {
      "id": "asd-finetune-data-p1",
      "title": "Memory and quality ledger: prompt versus LoRA versus QLoRA for house-style explanations",
      "level": "core",
      "hours": "12–18",
      "goal": "AI writes the training and evaluation code; you predict, run and explain. Take a small open-weight instruct model (0.5B to 3B, so it fits a 12 GB consumer GPU), and a public question set with worked rationales. Define a 'house style' for explanations, then compare three ways to get it: few-shot prompting, LoRA on a 16-bit base and QLoRA on a 4-bit base. For each, predict peak GPU memory from first principles before the run, measure it, and explain every gap; then score style compliance and correctness on a held-out set.",
      "data": "Public data only: a maths or science question set with rationales such as GSM8K or AQuA-RAT (check each licence before use and record it). Rewrite 300 to 600 rationales into your house style with a generator whose terms allow training a text-generating model on its outputs: an open-weight model under Apache 2.0, or a hosted service whose terms name this use. The terms of OpenAI, Anthropic and Google, as read on 30 December 2026, do not allow it for a model that could replace theirs, and the same holds for a judge that selects training examples (lesson on synthetic data). Store generator, version, licence and date with every example. Then fix a sample of 50 by hand; this is your synthetic-plus-reviewed training set. Hold out 100 items with hand-checked reference explanations. No employer, student or licensed exam content.",
      "steps": [
        "Write a one-page style guide (sections, length, tone, what a distractor explanation must say) and a 5-criterion rubric. Hand-score 20 explanations to check the rubric is usable.",
        "Prediction sheet: for your model's actual dimensions, compute weights memory in BF16 and NF4, LoRA trainable parameters for rank 8 and 32 on attention-only and all-linear targets, optimizer memory for those parameters, and activation memory for your sequence length and batch with and without gradient checkpointing.",
        "Baseline: few-shot prompt (3 examples) on the base model; score the held-out set with your rubric (an LLM judge calibrated on your 20 hand scores is acceptable if you report its agreement).",
        "Run LoRA (BF16 base) and QLoRA (NF4 base) at the same rank, data and steps. Log peak memory, tokens per second and loss curves. Explain each gap between predicted and measured memory.",
        "Learning curve: QLoRA on 25%, 50% and 100% of the training set; fit the floor and the scale with the exponent fixed at 0.5, repeat with 0.3 and 0.8, and say whether the next doubling would pay under each. State the noise of one point from the size of your held-out set.",
        "Forgetting check: score all models on 100 general questions outside the training domain before and after finetuning."
      ],
      "deliverables": [
        "The prediction sheet next to measured values, with one sentence per discrepancy.",
        "A results table: style score, correctness, general-question accuracy, cost per 1,000 explanations (stating your GPU-hour price assumption), for prompt, LoRA and QLoRA.",
        "A one-page recommendation for the exam-prep case: prompt, LoRA or QLoRA, and what evidence would change your mind."
      ],
      "acceptance": [
        "Predicted weight and optimizer memory is within 15% of measured for at least one configuration, and the activation estimate is reconciled with checkpointing on and off.",
        "All three methods are scored on the same 100 held-out items with the same rubric; judge agreement with your hand scores is reported if a judge is used.",
        "The learning curve has three points, their standard errors, and a forecast for one doubling under at least two assumed exponents; no exponent is estimated from the three points.",
        "The forgetting check reports a before-and-after difference with a confidence interval."
      ],
      "extensions": [
        "Repeat LoRA at ranks 4, 16, 64 and plot quality against trainable parameters.",
        "Train a second adapter on hint generation and compare: serve separately, merge products, or train jointly."
      ]
    },
    {
      "id": "asd-finetune-data-p2",
      "title": "Transcript-to-dataset pipeline: PII scrub, near-dedup and contamination audit on synthetic tutor sessions",
      "level": "stretch",
      "hours": "14–20",
      "goal": "Build and measure the data-processing half of the case. Generate synthetic tutor-student transcripts that contain planted fake PII and planted duplicates, then run a pipeline (structured field drop, two PII detectors, MinHash near-dedup, train-eval contamination check, quality filters) and measure each stage's recall and precision against the ground truth you planted. AI writes the generator and the pipeline; you design the planted cases, predict each stage's behaviour and explain the misses.",
      "data": "Fully synthetic: a model writes 3,000 transcripts about public finance-exam topics from a topic list (for the pipeline measurements any model will do; if you plan the extension that finetunes on the transcripts, use a generator whose terms allow training on its outputs, such as an open-weight model under Apache 2.0, and record generator, version, licence and date); a fake-data library inserts names, emails, phone numbers, employers and cities at known positions; you plant 5% exact duplicates, 5% light paraphrases and 2% copies of a held-out evaluation set. No real student data.",
      "steps": [
        "Write the planting specification: which PII types, how often, in what disguises (spelled-out numbers, nicknames, emails with spaces), and which duplicates and paraphrases.",
        "Stage 1: structural removal of identifier fields. Stage 2: a pattern-based detector and an NER-based detector (for example Presidio) with typed placeholders. Measure per-entity recall and precision for each detector alone and combined, and the share of fully clean transcripts; compare with recall to the power of the entities per transcript.",
        "Stage 3: near copies. First predict with J = (N - sc)/(N + sc) what c changed words do at your transcript lengths, for 5-word and for 3-word shingles: web settings (5 words, threshold 0.8) lose a 40-word text after one changed word and a 100-word text after three. Choose the shingle length and mask numbers accordingly. Set the threshold on 100 pairs between 0.4 and 0.9 that you judged by hand, not at 0.8 by habit. Choose bands and rows so that the S-curve lies to the left of the threshold, and check every candidate with the exact Jaccard. With 3,000 transcripts all 4.5 million pairs can be compared directly: use this as the truth for the recall of the LSH step, then measure recall on planted duplicates and paraphrases and the false-candidate rate.",
        "Stage 4: contamination check of the training split against the evaluation split: by the planted source id (the key), by the same MinHash index, and by reading the 50 closest pairs under an embedding. Report how many planted copies each of the three catches, and remove hits from training, not from the evaluation set.",
        "Stage 5: an audit sample sized by the rule of three for your target residual PII rate; read it and report what you find.",
        "Write a data card: provenance, consent assumption, processing steps with measured rates, known gaps."
      ],
      "deliverables": [
        "The pipeline code and the planted-truth generator.",
        "A stage-by-stage table of recall, precision and counts, with predicted versus measured LSH behaviour.",
        "The data card and a one-paragraph statement of the residual-risk claim you can defend."
      ],
      "acceptance": [
        "Every reported recall is computed against planted ground truth, with counts.",
        "Measured LSH catch rates at your planted similarity levels are within sampling error of the predicted S-curve, or the gap is explained (shingle choice, paraphrase type); shingle length and threshold are justified by text length and by the hand-judged pairs.",
        "The audit sample size is derived from the stated target rate and confidence, and the claim is phrased as an upper bound.",
        "The data card states what the pipeline cannot catch (for example identifiers expressed only through context)."
      ],
      "extensions": [
        "Add an LLM-based PII pass as a third detector and measure whether it raises combined recall or only cost.",
        "Finetune a small model on scrubbed versus unscrubbed data and test whether planted canary strings can be extracted by prompting."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "Finetuning in late 2026 is mostly parameter-efficient and mostly about data. LoRA and its quantized variants are the default for application teams, and the open questions have moved from whether low-rank updates work to what they fail to learn: careful comparisons show LoRA can match full finetuning on post-training-sized datasets when configured well, yet trails it when the target requires much new capability, and it changes models in structurally different ways. Model merging has mature open-source tooling, but studies of 2025 and 2026 find that only plain task arithmetic gains reliably, and that merges of many adapters often collapse on some task. On data, synthetic generation is routine for post-training, and the debate about model collapse has shifted from whether it happens to which protocols (replace versus accumulate, verified versus unverified data) cause it. The weakest link in most pipelines remains verification: of synthetic examples, of annotations, and of privacy scrubbing. Two facts about vendors changed in 2026. OpenAI shut down its self-serve fine-tuning API and dashboard on 15 December 2026 (existing tuned models run until their base models are retired), so the dataset and not the tuned model is the asset that can be moved. And the terms of the large hosted vendors now restrict training other text-generating models on their outputs, OpenAI's also the use of its models to select or filter such training data; read the terms on the day you generate.",
    "threads": [
      {
        "title": "What LoRA learns, and when it matches full finetuning",
        "why": "Biderman et al. find LoRA underperforms full finetuning on code and maths with large data but forgets less of the base; Shuttleworth et al. show LoRA and full finetuning can reach similar accuracy through structurally different weight changes; the Thinking Machines analysis argues that with adapters on all layers and the right learning rate LoRA matches full finetuning in typical post-training regimes. DoRA and similar variants try to close the remaining gap. For an application team, the practical question is how to detect, on its own evaluation, which regime it is in.",
        "refs": [
          {
            "label": "Biderman et al. (2024) — LoRA Learns Less and Forgets Less",
            "url": "https://arxiv.org/abs/2405.09673"
          },
          {
            "label": "Shuttleworth et al. (2024) — LoRA vs Full Fine-tuning: An Illusion of Equivalence",
            "url": "https://arxiv.org/abs/2410.21228"
          },
          {
            "label": "Schulman and Thinking Machines Lab (2025) — LoRA Without Regret",
            "url": "https://thinkingmachines.ai/blog/lora/"
          },
          {
            "label": "Liu et al. (ICML 2024) — DoRA: Weight-Decomposed Low-Rank Adaptation",
            "url": "https://arxiv.org/abs/2402.09353"
          }
        ]
      },
      {
        "title": "Model collapse: inevitable, avoidable, or a matter of protocol",
        "why": "Shumailov et al. show tails vanishing under recursive training; Gerstgrasser et al. and Kazdan et al. show that accumulating rather than replacing data avoids the blow-up in their settings; Dohmatob et al. argue that even small fractions of synthetic data can change scaling behaviour. Yi et al. add a verifier: filtered retraining gives early gains and in the long run moves the model to what the verifier believes. Schaeffer et al. count eight different definitions of collapse in this literature. The disagreement is mostly about assumptions (data budget, whether real data is kept, whether synthetic data is filtered), which is exactly what a practitioner controls.",
        "refs": [
          {
            "label": "Shumailov et al. (Nature, 2024) — AI models collapse when trained on recursively generated data",
            "url": "https://www.nature.com/articles/s41586-024-07566-y"
          },
          {
            "label": "Gerstgrasser et al. (2024) — Is Model Collapse Inevitable?",
            "url": "https://arxiv.org/abs/2404.01413"
          },
          {
            "label": "Kazdan et al. (2024) — Collapse or Thrive? Perils and Promises of Synthetic Data in a Self-Generating World",
            "url": "https://arxiv.org/abs/2410.16713"
          },
          {
            "label": "Dohmatob et al. (2024) — Strong Model Collapse",
            "url": "https://arxiv.org/abs/2410.04840"
          },
          {
            "label": "Yi et al. (2025, revised 2026) — Escaping Model Collapse via Synthetic Data Verification",
            "url": "https://arxiv.org/abs/2510.16657"
          },
          {
            "label": "Schaeffer et al. (2025) — Position: Model Collapse Does Not Mean What You Think",
            "url": "https://arxiv.org/abs/2503.03150"
          }
        ]
      },
      {
        "title": "Knowledge injection: retrieval, finetuning, and the hallucination cost of new facts",
        "why": "Ovadia et al. find retrieval beats finetuning for new knowledge; Gekhman et al. find that examples carrying facts the model did not know are learned slowly and, once learned, increase hallucination. Together they sharpen the book's form-versus-facts rule into a data-filtering rule: keep finetuning examples whose content the base model already knows, and supply the rest through retrieval.",
        "refs": [
          {
            "label": "Ovadia et al. (2024) — Fine-Tuning or Retrieval? Comparing Knowledge Injection in LLMs",
            "url": "https://arxiv.org/abs/2312.05934"
          },
          {
            "label": "Gekhman et al. (2024) — Does Fine-Tuning LLMs on New Knowledge Encourage Hallucinations?",
            "url": "https://arxiv.org/abs/2405.05904"
          }
        ]
      },
      {
        "title": "Model merging as engineering",
        "why": "Task arithmetic, TIES and DARE turned merging from folklore into named procedures, and MergeKit made them routine. The evidence since is sober. Hitit et al. merged twelve finetuned checkpoints of each of four models with six methods and found that only task arithmetic improved on the base reliably. Cao et al. merged 25 groups of eight public adapters: in about two thirds the worst task lost more than 30%, measures of conflict between parameters hardly predicted it, and incompatible internal representations went along with it. What is missing is a test before the merge that predicts interference, and the habit of checking every constituent task after it.",
        "refs": [
          {
            "label": "Ilharco et al. (ICLR 2023) — Editing Models with Task Arithmetic",
            "url": "https://arxiv.org/abs/2212.04089"
          },
          {
            "label": "Yadav et al. (NeurIPS 2023) — TIES-Merging",
            "url": "https://arxiv.org/abs/2306.01708"
          },
          {
            "label": "Yu et al. (ICML 2024) — Language Models are Super Mario (DARE)",
            "url": "https://arxiv.org/abs/2311.03099"
          },
          {
            "label": "Goddard et al. (2024) — Arcee's MergeKit: A Toolkit for Merging Large Language Models",
            "url": "https://arxiv.org/abs/2403.13257"
          },
          {
            "label": "Hitit, Girrbach and Akata (TMLR 2026) — A Systematic Study of In-the-Wild Model Merging for Large Language Models",
            "url": "https://arxiv.org/abs/2511.21437"
          },
          {
            "label": "Cao et al. (2026) — An Empirical Study and Theoretical Explanation on Task-Level Model-Merging Collapse",
            "url": "https://arxiv.org/abs/2603.09463"
          }
        ]
      },
      {
        "title": "Data curation at scale: dedup, filtering and privacy",
        "why": "Deduplication improves models and reduces memorisation (Lee et al.), repeated data has outsized harm (Hernandez et al.), and open pre-training corpora now publish their filtering ablations (FineWeb). On the privacy side, scrubbing reduces but does not remove PII leakage (Lukas et al.), and extraction attacks show that memorised rare strings can be recovered (Carlini et al.).",
        "refs": [
          {
            "label": "Lee et al. (ACL 2022) — Deduplicating Training Data Makes Language Models Better",
            "url": "https://arxiv.org/abs/2107.06499"
          },
          {
            "label": "Hernandez et al. (2022) — Scaling Laws and Interpretability of Learning from Repeated Data",
            "url": "https://arxiv.org/abs/2205.10487"
          },
          {
            "label": "Penedo et al. (2024) — The FineWeb Datasets",
            "url": "https://arxiv.org/abs/2406.17557"
          },
          {
            "label": "Lukas et al. (IEEE S&P 2023) — Analyzing Leakage of Personally Identifiable Information in Language Models",
            "url": "https://arxiv.org/abs/2302.00539"
          },
          {
            "label": "Carlini et al. (USENIX Security 2021) — Extracting Training Data from Large Language Models",
            "url": "https://arxiv.org/abs/2012.07805"
          }
        ]
      }
    ],
    "openQuestions": [
      "Is there a cheap diagnostic, run before training, that predicts whether LoRA will match full finetuning on a given dataset (for example the effective rank of full-finetuning gradients on a small pilot)?",
      "What synthetic-to-real ratio and what verification error rate keep a recursively trained model stable, as a function of how much real data is retained?",
      "Can merging interference be predicted from the task vectors alone (sign-conflict rate, overlap of top-k supports) well enough to skip the post-merge evaluation?",
      "For PII scrubbing, how do per-entity recall and post-training extractability relate: does a 1% residual in the data become a measurable leak rate in the model, and at what number of epochs?",
      "For generated exam items, how well do model-predicted difficulty and discrimination agree with pretest statistics, and can that agreement reduce the number of students exposed to each pretest item?"
    ],
    "brainstorm": [
      "Take one finetuning dataset you could build from public data and write its six-property quality spec (relevant, aligned, consistent, formatted, unique, compliant) before collecting a single example. Which property would be hardest to verify?",
      "Estimate, for a model you might actually finetune, the memory of full finetuning, LoRA and QLoRA, then find the smallest GPU on which each runs. Which term dominated your estimate?",
      "Design a contamination test for your own evaluation set against a synthetic training set generated by a model you do not control. What could you check, and what is unknowable?",
      "Pick a quant research task (for example summarising an earnings-call transcript into a fixed template) and argue whether it is a finetuning, retrieval or prompting problem using the information-versus-behaviour test.",
      "Design an experiment that measures model collapse on a toy problem in an afternoon (a Gaussian, a small n-gram model), with replace and accumulate protocols, and predict the result before running it."
    ]
  }
});
