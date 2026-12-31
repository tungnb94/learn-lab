# Brief: AI System Design, modules 6, 8 and 9 (`asd-fm-eval`, `asd-finetune-data`, `asd-inference-arch`)

Same reader, running example, text rules, lesson parts and report as `tools/briefs/asd-readings.md` (read it first), with these differences.

**Spine.** Chip Huyen, *AI Engineering* (AIE, O'Reilly 2025): module 6 = chapters 1-4, module 8 = chapters 7-8, module 9 = chapters 9-10. Text on this computer:
`local/sources/text/huyen-ai-engineering.txt`. Paid and copyrighted: cite chapter and section title, never a page; own words, own examples, no copied sentences, tables or figures.
The book is from the start of 2025: check every tool, price, limit and claim about what models can do against current official pages or newer papers, opened now, and say what has changed.
For quantization, serving, attention kernels and training memory, do not write from memory: open the paper or the library's documentation for each mechanism and number.
Never use Roitman (arXiv 2606.24937) as a source.

**Do not re-teach** what the site already has; read the headings of the neighbours, open the sections close to yours, link them (`#/m/<module>/learn/<0-based index>`): agt-evaluation (benchmarks, judges,
pass^k, error bars), agt-finetune and agt-preference (LoRA, QLoRA, SFT, DPO, RL), agt-foundations (KV cache), asd-prompt-rag-agents (prompts, untrusted text, retrieval, agents), asd-deploy-monitor (serving,
telemetry, experiments), asd-infra-people (safety, privacy), asd-data and asd-modeling (sampling, labels, leakage, calibration, selection bias), hds and hds-mult (concentration, multiple testing).
Take the lesson order from the `lessons` array in `data/`, not from the id numbers. Use the space for what those lessons do not say.

**Two cases.** The exam-prep study assistant that answers with citations to the provider's own material is the main one. Where it teaches more, an equity-research assistant over annual reports and news with
an analysis date T (nothing published after T may be used). Generic: no company of the reader's, no personal or student data; all data invented and called so.

**Lessons.** Ids and order do not change; titles may be sharpened. FULL = overview in `focus` plus a reading file of 3,000-5,000 words. SHORT = the lesson is the `focus`, 900-1,600 words of real content
with one worked calculation or design decision, no reading file. (P) complete proof with assumptions, (C) hand calculation, (D) design exercise with a worked answer.

| Lesson | Kind | Must contain |
|---|---|---|
| fm-eval-1 Application decision | SHORT | from language model to product: is it worth building, role of the human, a milestone plan; (C) expected value per answer with a wrong-answer cost |
| fm-eval-2 What you are buying | SHORT | training data, scale, post-training as properties of a bought model; (C) compute and data under a fixed budget by the scaling law, with the replication's correction |
| fm-eval-3 Sampling, test-time compute, structured output | FULL | temperature, top-p, min-p; (P) best of n: selection by a noisy scorer, gain and ceiling; self-consistency; (P) masking tokens at each step is not the model's distribution conditioned on a valid output, small example (C); what a schema guarantees and does not; sources of non-determinism |
| fm-eval-4 Metrics and exact evaluation | FULL | (P) cross-entropy = entropy + KL, perplexity, why it is comparable only at the same tokenizer, bits per byte (C); perplexity for contamination and its limits; exact match, execution, similarity; what embeddings similarity misses (numbers, negation) |
| fm-eval-5 Comparative evaluation | FULL | judges by link; (P) Bradley-Terry likelihood, identifiability, connected comparison graph; (C) a ranking with intervals; ties, position and length effects, intransitivity; what pairwise wins do not tell (absolute quality); (D) |
| fm-eval-6 Criteria | FULL | domain ability, faithfulness to the source, instruction following, refusals, cost, latency: each as a testable rule; (C) claim-level faithfulness aggregated to answer level; hard constraints against soft preferences, Pareto set (P: a weighted sum misses non-convex points); (D) |
| fm-eval-7 Selection, build or buy, the pipeline | FULL | (C) hosted against self-hosted break-even; public benchmarks: contamination and aggregation reversals; own evaluation set: size, slices, refresh; (P) how evaluation-set reuse inflates scores, by link plus the size here; provider changes the model under you; (D) full evaluation plan |
| finetune-data-1 When finetuning is right | SHORT | decision against prompt and retrieval; (C) break-even |
| finetune-data-2 Memory and number formats | FULL | (C) training and inference memory item by item; formats; (P) uniform quantization error; outliers and per-channel scales; QAT and PTQ; check each against the library docs |
| finetune-data-3 PEFT | SHORT | link agt-finetune for LoRA; what remains: serving many adapters, (C) merged or separate |
| finetune-data-4 Merging and tactics | SHORT | averaging, task vectors, when it fails; (C) small linear example |
| finetune-data-5 Curating data | FULL | quality, coverage, quantity: learning curve for data size (C); annotation guide and agreement by link; licence and privacy; (D) data plan |
| finetune-data-6 Synthetic data and distillation | FULL | verification as the filter: (P) precision after a noisy filter; recursion and collapse, current evidence; distillation loss (P: minimiser); terms of use of teacher models; (D) |
| finetune-data-7 Deduplication and cleaning | FULL | (P) MinHash estimates Jaccard, LSH S-curve; (C) bands and rows; leakage between train and test; cleaning order; chat template errors; (D) |
| inference-arch-1 Where the time goes | SHORT | prefill, decode, roofline; (C) decode ceiling from bandwidth |
| inference-arch-2 Metrics and load | FULL | TTFT, TPOT, percentiles, goodput; (P) Little's law, (C) queueing near saturation; how to benchmark honestly; accelerators at the level a buyer needs |
| inference-arch-3 Compression and speculative decoding | FULL | (P) speculative sampling keeps the target distribution, expected accepted tokens; (C) when it slows you down; how to test quality after quantization |
| inference-arch-4 Attention and the KV cache | FULL | (C) cache size by MHA, GQA, MQA; paging; quantised cache; what kernels and compilers change; attention kernels by one paragraph and a link to the coming GPU subject (plain text, no link yet) |
| inference-arch-5 Batching, disaggregation, prefix caching | FULL | (C) static against continuous batching; prefix cache hit rate and prompt order; replicas, tensor and pipeline parallelism (C); (D) |
| inference-arch-6 The architecture in steps | FULL | context, guardrails, router and gateway, cache, agent step: what each adds, costs and can break; (C) router and cascade; (P) semantic-cache false hits; (D) |
| inference-arch-7 Monitoring and orchestration | SHORT | by link to asd-deploy-monitor; a metric per failure mode; (C) detection delay |
| inference-arch-8 User feedback | FULL | explicit and implicit signals; (P) selection bias in thumbs, correction by propensity and its limits; feedback loops, sycophancy; privacy; (D) |

**Files.** `content/readings/ai-system-design/<lesson-id>.html` (FULL only); `content/why/parts/<lesson-id>.json` = {title, minutes, links, focus, why} (keep the present box in `content/why/<module>.json` unless
wrong or no longer fitting); figures 1-3 per FULL lesson by `tools/figs/BRIEF.md`, script `tools/figs/<lesson-id with _>.py`, drawings in `content/figs/ai-system-design/`. The present lesson is in
`data/ai-system-design/<module>.js`. Do not touch other files. In the report list any existing question, problem, card, cheatsheet entry or project in that file or `q/<module>.js` that contradicts the new lesson,
with the correction. No git, no packing except `node tools/pack-readings.mjs --check`, no large installs, no paid API calls, no GPU runs, no servers, no sub-agents, scripts under a minute, scratch files
outside the repo. Verify every number and identity with a short script. Never state a measured result nobody measured; label our own simulations with sizes and seed.
