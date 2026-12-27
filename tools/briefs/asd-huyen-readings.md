# Brief: AI System Design, modules 1 to 3 (`asd-foundations`, `asd-data`, `asd-modeling`)

Same reader, running example, text rules, lesson parts and report as `tools/briefs/asd-readings.md` (read it first), with these differences.

**Spine.** Chip Huyen, *Designing Machine Learning Systems* (DMLS), chapters 1 to 6. The text on this computer, `local/sources/text/huyen-designing-ml-systems.txt`,
is the October 2021 early release: section titles and numbers can differ from the printed book, so cite chapter and section title, never a page. The book is
paid and copyrighted: own words, own examples, no copied sentences, tables or figures. The book is from 2022: check tools, prices and practice against current pages and
say what LLMs changed (labeling by model, features against raw text, hosted models). Second sources: open papers and free pages, opened now.

**Lessons.** Ids and order do not change (`<module>-1..n`). FULL = overview in `focus` plus a reading file of 3,000-5,000 words. SHORT = the lesson is the
`focus`, 900-1,600 words of real content with one worked calculation or design decision in it, no reading file.

| Lesson | Kind | Must contain |
|---|---|---|
| foundations-1 When to use ML | SHORT | a decision with a baseline rule and expected value of a prediction, for the at-risk flag; when an LLM call replaces a trained model |
| foundations-2 Research vs production | SHORT | latency percentiles, throughput against latency with batching (C); data as a dependency |
| foundations-3 Business and ML objectives | FULL | from money or learning outcome to metric; (P) when a better ML metric cannot raise the business metric (threshold and capacity); proxy metrics and Goodhart (C); (D) one-page objective |
| foundations-4 Requirements, iterative process | SHORT | reliability, scalability, maintainability, adaptability turned into testable requirements for a small team |
| foundations-5 Framing | FULL | the same problem framed as classification, regression, ranking, survival; cost of adding a class; (P) decoupled objectives: combining two models' scores at decision time against one weighted loss, what is equal and what is not; (D) |
| foundations-6 Mind versus data | SHORT | learning-curve reading: more data or better model (C) |
| data-1 Sources, formats, models | SHORT | row against column format with a size and scan calculation; relational, document; schema on write or read |
| data-2 Storage, ETL, dataflow | SHORT | transactions and analytics; passing data by database, service, event log; at-least-once delivery and idempotent writes (C); point-in-time correctness by link to infra-people lesson 4 |
| data-3 Sampling | FULL | selection bias worked with numbers; stratified sampling variance (P); importance sampling unbiased and its variance (P); weighted and plain reservoir sampling (P) |
| data-4 Labeling | FULL | agreement and noisy labels (P: accuracy of a majority vote, and what label noise does to measured accuracy); natural labels and window length (C); weak supervision, active learning, labeling by an LLM checked on a gold sample (D) |
| data-5 Imbalance, augmentation | FULL | metrics under imbalance; (P) correcting probabilities after undersampling; (P) cost-sensitive threshold; when resampling helps and when it does not, from current evidence; augmentation |
| data-6 Feature operations | SHORT | missing values by mechanism, scaling, hashing collisions (C), crossing, embeddings |
| data-7 Leakage | FULL | documented cases (Kapoor & Narayanan 2023 and others); time, group and duplicate leakage; (C) a leak made by scaling or selecting features before the split, simulated; checklist and tests; feature importance and generalisation; (D) |
| modeling-1 Model selection | FULL | Huyen's six tips tested critically; learning curves; (P) selection bias of the best of k models; nested validation; the four phases; when a hosted LLM is the baseline |
| modeling-2 Ensembles | FULL | (P) variance with correlation, majority vote, squared-error ambiguity decomposition; bagging, boosting, stacking without leakage; cost in production |
| modeling-3 Tracking, versioning, debugging | SHORT | what to log so a result can be reproduced; seeds and run-to-run spread (C); a debugging order |
| modeling-4 Distributed training | SHORT | data, model, pipeline parallelism as ideas with one worked speed-up calculation; the reader fine-tunes on one card, so say what matters there |
| modeling-5 AutoML | SHORT | random against grid search (C), successive halving budget, over-tuning |
| modeling-6 Baselines, behavioral tests | FULL | five baselines on one example; perturbation, invariance, directional tests; (C) test count and false alarms; CheckList; the same for an LLM feature (D) |
| modeling-7 Calibration, confidence, slices | FULL | (P) decomposition of the Brier score; reliability diagram and binned ECE bias (C); Platt, isotonic, temperature; abstention; slices with multiple testing and Simpson's paradox (D) |

Do not repeat: hds-conc, hds-mult, hds-boot (statistics), finance-ml cross-validation, agt-evaluation (judges, power), agt-finetune (LLM training), modules 4 and 5 of
this subject. Link them with the right 0-based index and use the space for what they do not say.
The present lesson is in `data/ai-system-design/<module>.js`, its why box in `content/why/<module>.json`. Put everything in `content/why/parts/<lesson-id>.json`
(title, minutes, links, focus, why: keep the present box unless it is wrong or no longer fits). No `.q.json`: instead list in the report any existing question, problem, card or cheatsheet entry
(`data/ai-system-design/<module>.js`, `q/<module>.js`) that contradicts the new lesson, with the correction.
