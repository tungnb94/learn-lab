# Brief: AI System Design, module 7 (`asd-prompt-rag-agents`)

Same reader, running example, text rules, lesson parts and report as `tools/briefs/asd-readings.md` (read it first), with these differences.

**Spine.** Chip Huyen, *AI Engineering* (AIE, O'Reilly 2025), chapters 5 and 6. Text on this computer: `local/sources/text/huyen-ai-engineering.txt`. Paid and
copyrighted: cite chapter and section title, never a page; own words, own examples, no copied sentences, tables or figures. The book is from the start of 2025: check
every tool, price, limit and claim about what models can do against current official pages or newer papers, opened now, and say what has changed. Second sources: original
papers and official documentation. Never use Roitman (arXiv 2606.24937) as a source.

**What this module is for.** The mechanisms are already taught in the ai-agents subject, at length. This module is about choosing, sizing, securing and measuring. Read the
headings of the lessons below, open the sections close to yours, link them (`#/m/<module>/learn/<0-based index>`) and do not re-teach them:
agt-foundations-1/-2 (what an agent is; context engineering, KV cache), agt-blocks-1 (RAG, BM25, DPR, ANN, RRF, contextual retrieval), agt-blocks-2 (tools, MCP), agt-harness-1/-2
(DSPy, workflows, patterns, context management), agt-memory-multi-1 (memory), agt-evaluation-1..4 (benchmarks, judges, pass^k, error bars), agt-project-analyst-1/-2/-3
(loop, tools, evaluation), asd-deploy-monitor (serving, telemetry, experiments), asd-infra-people (safety and security of the whole system, privacy), asd-modeling-6 (behavioral tests).

**Two cases.** The exam-prep study assistant that answers with citations to the provider's own material is the main one. Where a second case teaches more, use an equity-research
assistant over annual reports and news with an analysis date T (nothing published after T may be used). Generic: no company of the reader's, no personal or student data.

**Lessons.** Ids and order do not change (`asd-prompt-rag-agents-1..7`); titles may be sharpened. FULL = overview in `focus` plus a reading file of 3,000-5,000 words. SHORT = the lesson is
the `focus`, 900-1,600 words of real content with one worked calculation or design decision, no reading file. (P) complete proof, (C) hand calculation, (D) design exercise with a worked answer.

| Lesson | Kind | Must contain |
|---|---|---|
| 1 What a prompt is, and what a context costs | SHORT | the rendered prompt as the real input; what demonstrations do; advertised against usable length, with current evidence; (C) a context budget with cached and uncached tokens |
| 2 Prompts as versioned software | FULL | a prompt change as a hypothesis: paired comparison on a fixed set, sample size (C), regressions hidden by a flat average; choosing the best of k prompts on the dev set (link the proof in asd-modeling-1, give the size here); decomposition: (C) cost, latency and error of one call against a chain, (P) when splitting helps; when reasoning tokens pay; what to version (template, model, sampling, tools, schemas) and how a model update breaks a pinned prompt; (D) release rule for a prompt |
| 3 Untrusted text: designing for injection | FULL | DEFENSIVE ONLY. Trust boundaries and data flow; why a text filter cannot be the boundary; the combination of private data, untrusted content and a way out; design patterns that limit consequences (separate privileged and quarantined models, plan before reading, least privilege, approval, egress limits); (C) base rates: detector precision and false refusals; layers are not independent (P: bounds); how to measure without publishing attacks; (D) threat table for the assistant. No attack prompts, no working payloads, no recipes: describe attack classes in one sentence each |
| 4 Retrieval: do you need it, and how big is it? | FULL | long context, file search or index: (C) cost and latency per query as the corpus and traffic grow, with caching; (P) the retriever's recall as a ceiling on the answer, and the exact decomposition of end-to-end accuracy; (C) memory for vectors, HNSW and quantization; filtered search (date, access rights) and why filtering after search loses recall; measuring recall when not everything is judged (pooling bias) with error bars; (D) |
| 5 Improving retrieval on real documents | FULL | order of work: parsing, chunks, metadata, query, rerank, with an ablation plan; (C) chunk size and k at a fixed token budget, with a small own simulation if it teaches something; tables, numbers and scanned PDF (Vietnamese annual reports as an example of hard input: diacritics, tokenization, OCR); versions of documents, restatements and the date T; stale index and deletes; citation checking; text-to-SQL for numbers; (D) |
| 6 Agent or workflow: a design decision | FULL | a decision rule; (P) success over steps with and without detection and retry; (C) expected cost with retries and escalation; write actions: idempotency, reversible against irreversible, approval that stays meaningful; plans validated before execution; budgets and stopping; what multi-agent splitting buys and costs, by current evidence; (D) the revision-plan agent |
| 7 Finding out why an agent failed | SHORT | a failure taxonomy that points to fixes; attribution by replaying from a step with one part corrected; (C) numbers from a small trace table; memory as a source of errors, by link |

**Files.** `content/readings/ai-system-design/<lesson-id>.html` (FULL only); `content/why/parts/<lesson-id>.json` = {title, minutes, links, focus, why} (keep the present box in
`content/why/asd-prompt-rag-agents.json` unless wrong or no longer fitting); figures 1-3 per FULL lesson by `tools/figs/BRIEF.md`, script `tools/figs/asd_prompt_rag_agents_<n>.py`, drawings in
`content/figs/ai-system-design/`. The present lesson is in `data/ai-system-design/asd-prompt-rag-agents.js`. Do not touch other files.
In the report list any existing question, problem, card, cheatsheet entry or project in that file or `q/asd-prompt-rag-agents.js` that contradicts the new lesson, with the correction.
No git, no packing except `node tools/pack-readings.mjs --check`, no large installs, no paid API calls, no servers, no sub-agents, scripts under a minute, scratch files outside the repo.
Never state a measured result nobody measured; label our own simulations with sizes and seed.
