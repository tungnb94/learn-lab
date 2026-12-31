LAB.extend("asd-finetune-data", {
  "questions": [
    {
      "id": "asd-finetune-data-q1",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p><strong>Motion: training on model-generated data leads to model collapse, so synthetic data should be kept to a small, fixed share of any training set.</strong></p><p>Argue both sides from the published evidence, then state the rule you would actually apply to the exam-prep provider, which wants to grow its explanation and practice-item datasets with model-written examples over several model generations. Your answer must address:</p><ol><li>What exactly Shumailov et al. iterate (what is replaced each generation, how much real data survives), and why the tails of the distribution go first.</li><li>What changes in Gerstgrasser et al.'s accumulate protocol, and why a bound that holds when data accumulates does not say what synthetic share is safe.</li><li>Where verification (filtering synthetic data with a checker) sits in this argument, and what happens when the checker itself is imperfect.</li></ol>",
      "whyItMatters": "Synthetic data is now the cheapest way to grow a finetuning set, and the provider will retrain on data its own earlier models helped write. Whether that compounds quality or erodes rare cases is a design decision, not fate.",
      "hints": [
        "Start from a one-dimensional example: refit a Gaussian to samples from the previous fit. Which statistic drifts, and in which direction?",
        "Separate three protocol choices: replace or accumulate; verified or unverified synthetic data; fixed or growing real-data budget. Each paper fixes some of these.",
        "A strong-collapse result says even a small synthetic fraction changes how error scales with data. Ask what assumption about the synthetic data's quality drives that."
      ],
      "keyPoints": [
        "Collapse mechanism: each generation is estimated from finite samples of the previous model; estimation error compounds, and low-probability regions are under-sampled, so variance shrinks and tails vanish (Shumailov et al.; the Gaussian toy in the problem set shows the per-generation shrinkage).",
        "Shumailov et al.'s strongest results come from settings where each generation trains mainly or only on the previous generation's output; the Nature paper also reports degradation when some original data is preserved, but it is slower.",
        "Gerstgrasser et al.: when synthetic data is added to the original real data rather than replacing it, test error stays bounded across iterations in linear models and in their language-model and other experiments, while the replace protocol degrades. Kazdan et al. extend this and show the outcome depends on the real-to-synthetic ratio and the data budget.",
        "The accumulate result does not fix a safe proportion: in that protocol the synthetic share grows over time and error still stays bounded, so the variable that matters is whether real data is retained and how good the synthetic data is, not a fixed percentage. Dohmatob et al. (strong collapse) show that with unfiltered synthetic data even a small fraction can hurt scaling, which is the counterweight.",
        "Verification changes the picture: filtering synthetic data with a verifier (tests, recomputation, SME review) selects good samples and can prevent collapse, but a biased verifier imports its own errors and the gains plateau at the verifier's quality.",
        "A defensible rule for the provider: never drop the human-written and SME-reviewed core; tag lineage on every example (generator, date, reviewer); verify synthetic items with independent checks (recomputed keys, pretest statistics); monitor coverage of rare item types and difficulty tails generation over generation; and hold out a real, never-synthetic evaluation set."
      ],
      "followUps": [
        "Design a cheap tail-coverage metric for a QBank (for example the share of items in the hardest decile or in rarely tested syllabus outcomes) and say how you would track it across retraining rounds.",
        "If a third-party model generated part of your data and was itself trained on web data with AI-written exam material, which of the collapse mechanisms could already be in your training set, and how would you test for it?"
      ],
      "source": { "label": "AIE ch.8, §AI-Powered Data Synthesis, Limitations to AI-generated data (potential model collapse) (adapted)", "url": "", "relation": "adapted from" },
      "sides": [
        {
          "position": "Collapse is a real and serious threat: recursive training on generated data loses tails and degrades models, and even small fractions of unfiltered synthetic data change scaling behaviour, so synthetic data must be kept on a tight leash.",
          "refs": [
            { "label": "Shumailov et al. (Nature, 2024) — AI models collapse when trained on recursively generated data", "url": "https://www.nature.com/articles/s41586-024-07566-y" },
            { "label": "Dohmatob et al. (2024) — Strong Model Collapse", "url": "https://arxiv.org/abs/2410.04840" },
            { "label": "Dohmatob et al. (ICML 2024) — A Tale of Tails: Model Collapse as a Change of Scaling Laws", "url": "https://arxiv.org/abs/2402.07043" }
          ]
        },
        {
          "position": "Collapse is a property of the protocol, not of synthetic data: accumulating synthetic data alongside retained real data keeps error bounded, and verified synthetic data can improve models, so the right control is retention and verification rather than a fixed cap.",
          "refs": [
            { "label": "Gerstgrasser et al. (2024) — Is Model Collapse Inevitable? Breaking the Curse of Recursion by Accumulating Real and Synthetic Data", "url": "https://arxiv.org/abs/2404.01413" },
            { "label": "Kazdan et al. (2024) — Collapse or Thrive? Perils and Promises of Synthetic Data in a Self-Generating World", "url": "https://arxiv.org/abs/2410.16713" },
            { "label": "Feng, Dohmatob et al. (2024) — Beyond Model Collapse: Scaling Up with Synthesized Data Requires Verification", "url": "https://arxiv.org/abs/2406.07515" }
          ]
        }
      ]
    },
    {
      "id": "asd-finetune-data-q2",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>AIE ch.7 condenses the finetune-or-retrieve decision into a slogan: finetuning is for form, retrieval is for facts. A product manager at the exam-prep provider turns it into a policy: \"We will finetune the explanation model on our 4,000 existing explanations, which also teaches it our syllabus content, so we will not need retrieval for explanations.\"</p><p>Critique the policy. Use Ovadia et al.'s comparison and Gekhman et al.'s finding about examples that carry knowledge the model did not have. Then rewrite the slogan into a rule precise enough to filter a training set, and say what evidence would show the rule is wrong for this task.</p>",
      "whyItMatters": "The two methods fail differently: retrieval fails visibly (wrong or missing passage), finetuning on unknown facts fails silently (confident wrong explanations). A policy that mixes them up ships hallucinations in exactly the content students trust most.",
      "hints": [
        "Ask what the model learns from an example whose correct explanation depends on a syllabus rule it never saw in pre-training.",
        "Gekhman et al. split finetuning examples by whether the base model already knew the answer. Which split is learned slowly, and what does learning it do to hallucination on other questions?",
        "A precise rule needs a test you can run per example before training."
      ],
      "keyPoints": [
        "Ovadia et al.: for knowledge the model lacks, retrieval on the base model beat unsupervised finetuning, and finetuned-plus-retrieval did not beat base-plus-retrieval in their current-events test; finetuning is a weak knowledge-injection method.",
        "Gekhman et al.: examples introducing unknown facts are fitted later in training and, once fitted, increase the model's tendency to hallucinate on other questions; examples consistent with what the model knows are learned fast and help. So the policy may teach the model to produce confident syllabus claims it cannot ground.",
        "Syllabus content changes between exam years; facts baked into weights go stale and cannot be cited, while the provider's assistant requirement is citations to course material, which only retrieval provides.",
        "Precise rule: finetune on examples whose content the base model can already produce or that are fully supported by retrieved context included in the training prompt (so the model learns to use context in house style), and supply facts at inference through retrieval. A per-example filter: ask the base model the underlying factual question several times; if it is not reliably right, either add the supporting passage to the prompt or drop the example.",
        "Evidence against the rule: if a finetuned model without retrieval matches retrieval-backed explanations on SME-graded factual accuracy on held-out items, and stays correct on a syllabus-change test set, the knowledge was already in the base model and retrieval adds only cost for this task."
      ],
      "followUps": [
        "Design the training-prompt format for retrieval-aware finetuning (retrieved syllabus excerpt plus item in, explanation with citations out) and say how you would stop the model ignoring the excerpt.",
        "How would you build a syllabus-change test set to measure staleness, and how often would you rerun it?"
      ],
      "source": { "label": "AIE ch.7, §When to Finetune, Finetuning and RAG; Ovadia et al. (2024); Gekhman et al. (EMNLP 2024) (motivated by)", "url": "https://arxiv.org/abs/2405.05904", "relation": "motivated by" }
    },
    {
      "id": "asd-finetune-data-q3",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Take one adapted layer $h=W_0x+s\\,BAx$ with $W_0\\in\\mathbb{R}^{d\\times k}$ frozen, $B\\in\\mathbb{R}^{d\\times r}$, $A\\in\\mathbb{R}^{r\\times k}$ and $s=\\alpha/r$. Over a batch of tokens let $g_t=\\partial L/\\partial h_t$ and define $\\Gamma=\\sum_t g_t x_t^{\\top}$, which is the gradient full finetuning would apply to $W_0$.</p><ol><li>Derive $\\partial L/\\partial B$ and $\\partial L/\\partial A$ in terms of $\\Gamma$.</li><li>With Hu et al.'s initialisation ($A$ Gaussian, $B=0$), show which factor moves on the first step and write the first-step change in the effective weight $s\\,BA$ under plain gradient descent with learning rate $\\eta$. Interpret it as a projection of $\\Gamma$.</li><li>Show that the effective update has rank at most $r$ at every step, and that $\\operatorname{rank}(\\Gamma)$ is at most the number of tokens in the batch. What does this imply about when a low rank suffices?</li><li>Explain what the $1/r$ in $s$ is meant to achieve when you change $r$, and why practitioners still retune the learning rate.</li></ol>",
      "whyItMatters": "Knowing which subspace LoRA can move in, and how fast, explains its two observed properties: good enough for style and format with modest data, and weaker than full finetuning when the target needs a high-rank change.",
      "hints": [
        "Treat $u_t=Ax_t$ as an intermediate activation. Chain rule: $\\partial L/\\partial B=s\\sum_t g_t u_t^{\\top}$.",
        "At $B=0$, the gradient with respect to $A$ contains a factor $B^{\\top}$.",
        "A sum of $T$ outer products has rank at most $T$; a product with an $r$-column factor has rank at most $r$."
      ],
      "keyPoints": [
        "Gradients: $\\partial L/\\partial B=s\\,\\Gamma A^{\\top}$ and $\\partial L/\\partial A=s\\,B^{\\top}\\Gamma$.",
        "At initialisation $B=0$, so $\\partial L/\\partial A=0$ and only $B$ moves: $B_1=-\\eta s\\Gamma A^{\\top}$, and the effective update is $s B_1A=-\\eta s^2\\,\\Gamma A^{\\top}A$. For Gaussian $A$ with $r\\ll k$, $A^{\\top}A$ is approximately a scaled projection onto the $r$-dimensional row space of $A$, so the first step is roughly the full-finetuning gradient projected onto a random $r$-dimensional subspace of input directions.",
        "Training starts exactly at the base model ($BA=0$), which is why B is zero and A random rather than both zero (both zero would give zero gradients for both forever).",
        "$sBA$ has rank at most $r$ at every step because $B$ has $r$ columns. $\\Gamma$ is a sum of one outer product per token, so its rank is at most the token count and in practice concentrated in a few directions; if the useful update directions of the task are few (style, format), a small $r$ captures them, and if the task needs many independent directions (new knowledge across many facts, a new skill), no rank-$r$ update can represent it.",
        "Scaling by $\\alpha/r$ is meant to keep the size of the initial update roughly stable as $r$ changes so that hyperparameters transfer; it holds only approximately (it depends on the optimiser and the initialisation of $A$), so learning rate is still retuned, and later work proposes different scalings."
      ],
      "followUps": [
        "Measure it: on a small model, compute the singular values of the full-finetuning update $\\Delta W$ after a short run on your style data. What rank captures 90% of its Frobenius norm?",
        "How does the derivation change under Adam, which normalises each coordinate of the gradient? Does the projection interpretation survive?"
      ],
      "source": { "label": "Hu et al. (ICLR 2022), LoRA, §4 Our Method (initialisation and scaling) (adapted); AIE ch.7, §LoRA, Why does LoRA work?", "url": "https://arxiv.org/abs/2106.09685", "relation": "adapted from" }
    },
    {
      "id": "asd-finetune-data-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>The provider finetunes an 8B open model with LoRA (rank 16, all linear layers, 3 epochs) on 3,000 SME-reviewed explanations in house style. Before seeing results, predict the direction and rough size of the change, relative to a few-shot prompted version of the same base model, for each of:</p><ol><li>Style compliance (section structure, length, tone) on held-out items of the same item types.</li><li>Factual correctness of explanations for held-out items, split into items the base model answers correctly when asked directly and items it does not.</li><li>Performance on unrelated general questions (forgetting).</li><li>Style compliance on a new item type absent from training (for example case-study items with exhibits).</li></ol><p>For each prediction, name the published result or mechanism you lean on, and the cheapest measurement that would falsify it.</p>",
      "whyItMatters": "A finetuning project is approved on expected gains. Writing down predictions first is what turns the evaluation into evidence instead of a story told after the fact.",
      "hints": [
        "LIMA's claim is about what a small curated set teaches: format and style, with knowledge from pre-training.",
        "Biderman et al. compare LoRA and full finetuning on what is learned and what is forgotten.",
        "For (2), reread the previous question's evidence on unknown facts."
      ],
      "keyPoints": [
        "Style: large improvement and low variance, since format and style are what a few thousand consistent examples teach well (LIMA's superficial alignment view; AIE ch.7 on behaviour-based failures). Falsifier: rubric scores on 100 held-out items no better than a well-crafted few-shot prompt.",
        "Correctness: roughly unchanged on items the base model already knows; possibly worse on items it does not, because the model now writes fluent house-style explanations regardless of whether it can solve the item (imitation and unknown-fact effects; Gudibande et al.; Gekhman et al.). Falsifier: SME correctness split by a pre-training knowledge probe.",
        "Forgetting: small with LoRA at this data size (LoRA forgets less than full finetuning, Biderman et al.), but nonzero; regressions are most likely on tasks that look like the training format. Falsifier: a 200-question general set scored before and after, with a paired interval.",
        "New item type: partial transfer of tone and structure, but sections specific to the new type (referencing exhibits) will be missing or forced into the trained template. Falsifier: 30 case-study items scored with the rubric.",
        "A good answer commits to directions and magnitudes in advance and names the slice-level metric for each, rather than a single aggregate score."
      ],
      "followUps": [
        "Which of your four predictions would change most if you did full finetuning instead of LoRA, and why?",
        "Propose a training-set change (not a model change) that would most reduce the risk in prediction 2."
      ],
      "source": { "label": "Zhou et al. (2023), LIMA; Biderman et al. (TMLR 2024), LoRA Learns Less and Forgets Less; AIE ch.7, §Reasons Not to Finetune (motivated by)", "url": "https://arxiv.org/abs/2405.09673", "relation": "motivated by" }
    },
    {
      "id": "asd-finetune-data-q5",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>A colleague states: \"If two finetuned models are each good at their task, a weighted average of their parameters is at least as good as the worse of the two on each task. Averaging can only blur, not break.\"</p><p>Give three counterexamples of different kinds, each with a short mechanism: one about where the models started, one about how LoRA adapters are stored, and one about conflicting updates on shared parameters. Then state the conditions under which the colleague's claim is approximately right, citing the evidence AIE ch.7 points to.</p>",
      "whyItMatters": "Merging is cheap enough to be tried casually. Knowing exactly when it is safe decides whether a merge needs a full re-evaluation or just a smoke test.",
      "hints": [
        "Neural networks have permutation symmetries: shuffle the hidden units of a layer, and permute the next layer to match.",
        "An adapter is stored as two factors; the model uses their product.",
        "Think of one parameter that task A needs to increase and task B needs to decrease."
      ],
      "keyPoints": [
        "Different starting points: two networks trained from different random initialisations can be functionally equivalent up to a permutation of hidden units; averaging unaligned parameters mixes unrelated units and can destroy both (the reason alignment methods such as Git Re-Basin and optimal-transport fusion exist).",
        "LoRA factors: averaging $B$ and $A$ separately produces $\\bar B\\bar A$, which includes cross terms $B_1A_2$ and $B_2A_1$ neither adapter learned; with $(B,A)$ and $(-B,-A)$, both encoding the same update, the factor average is zero. The correct merge averages the products or concatenates the factors.",
        "Sign conflicts: when task vectors disagree in sign on important parameters, averaging cancels both updates and can leave each task worse than its own model, and below the base on the task for which that parameter mattered; this interference motivates TIES's trim and sign election.",
        "The claim is approximately right when both models are finetuned from the same base, the deltas are small (so the loss is close to linear in the region between them, as in model soups and task arithmetic), the tasks are compatible, and the mixing weights are tuned on validation data for both tasks.",
        "Even then, it is an empirical claim: a merge must be evaluated on every constituent task and on general ability."
      ],
      "followUps": [
        "Sketch a cheap pre-merge diagnostic based on the task vectors alone (for example the share of top-k entries with conflicting signs). What would you check it against? Then read Cao et al. (arXiv 2603.09463), who found that such parameter-space measures hardly predict a collapse, and say what you would measure instead.",
        "When would you prefer serving two adapters separately over any merge, given multi-LoRA serving costs?"
      ],
      "source": { "label": "AIE ch.7, §Model Merging and Multi-Task Finetuning, Summing (linear combination, task vectors, pruning redundant parameters) (adapted); Yadav et al. (2023), TIES-Merging", "url": "https://arxiv.org/abs/2306.01708", "relation": "adapted from" }
    },
    {
      "id": "asd-finetune-data-q6",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Design the pipeline that lets the exam-prep provider add model-generated practice items to its QBank without lowering item quality or exposing licensed content. Constraints: items are multiple-choice with four options for a professional finance or accounting certification; some existing items are licensed from third parties and cannot be used to train models or as few-shot exemplars; SMEs have 40 hours a month for review; mock exams can carry up to 10 unscored pretest items each.</p><p>Specify: the generation inputs, the automated checks, the SME review protocol, the pretest design and the psychometric acceptance thresholds (with the sample sizes they imply), the exposure policy, and the lineage record kept for each item. State what evidence after six months would make you stop the programme.</p>",
      "whyItMatters": "Generated items are only useful if they measure what real items measure. The psychometric gate is the verification step that AIE ch.8 says synthetic data always needs, here with a well-developed statistical toolkit behind it.",
      "hints": [
        "Generate from a blueprint (syllabus outcome, item type, cognitive level, target difficulty), never from licensed items.",
        "Classical statistics: proportion correct, point-biserial discrimination, distractor analysis by ability group. How many responses does each need for a useful standard error?",
        "Every pretest administration reveals the item to students. Budget exposure."
      ],
      "keyPoints": [
        "Inputs: a blueprint row per item and retrieved course-material passages the provider owns; a style guide; no licensed items in prompts, exemplars or training data; a model whose licence permits this use.",
        "Automated checks: recompute the key for calculation items in code; check that exactly one option is correct (a solver or a second model answering blind, with disagreement routed to SMEs); detect cueing (longest option, grammatical mismatch); near-duplicate and semantic-similarity search against licensed and existing banks with a rejection threshold; reading-level and length bounds.",
        "SME review with a checklist (key, single best answer, plausible distractors, alignment to outcome, bias and sensitivity), and two reviewers on a sample to estimate reviewer agreement. At 40 hours and an assumed 8 to 10 minutes per item, about 240 to 300 items a month, which sets throughput.",
        "Pretest: about 100 responses pin difficulty to a standard error of about 0.05 and about 300 are needed to pin discrimination near 0.3 to a similar precision. Acceptance thresholds (stated as assumptions to be calibrated against existing operational items): difficulty within the target band, point-biserial above about 0.2, every distractor chosen by some students and chosen less by high scorers than low scorers. Items embedded at random positions and not scored.",
        "Exposure: cap pretest responses per item, rotate items across forms, retire items flagged by response-time or score anomalies; never pretest the same item in the final mock before a sitting.",
        "Lineage per item: generator model and version, prompt and blueprint row, passages used, similarity scores, reviewers and decisions, pretest statistics, and status changes. This answers copyright and contamination questions later.",
        "Stop criteria: generated items' pass rate through pretest materially below human-written items, discrimination systematically lower, SME edit time per item approaching writing time, or any confirmed near-copy of licensed content."
      ],
      "followUps": [
        "Could IRT calibration of generated items reuse parameters estimated for similar human-written items to cut pretest sample sizes? What would you need to validate first?",
        "How would you detect whether students learn to recognise generated items (a style tell), and why would it matter for the score?"
      ],
      "source": { "label": "Original design question (verification of synthetic data from AIE ch.8, §Data verification; psychometric evaluation of generated items as in Jiang et al., AIME-Con 2026)", "url": "https://aclanthology.org/2026.aimecon-wip.35.pdf", "relation": "original" }
    },
    {
      "id": "asd-finetune-data-q7",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>Connect three dataset-engineering practices from AIE ch.8 to their counterparts in quantitative equity research, and for each say precisely where the analogy breaks:</p><ol><li>Deduplication within the training set and across the train and evaluation splits.</li><li>The nested-subset learning curve used to decide whether to buy more finetuning data.</li><li>Inspecting statistics by source, time and annotator, and resolving inter-annotator disagreement.</li></ol><p>Finish with one practice that a quant would naturally apply to finetuning data and that the chapter does not mention, and explain what it would catch.</p>",
      "whyItMatters": "A QR moving into AI systems already owns a mature leakage and data-quality toolkit. Mapping it precisely, including where it fails, is faster than learning the AI version from scratch and avoids importing the wrong intuition.",
      "hints": [
        "Overlapping labels, multiple share classes of one issuer, restated fundamentals: which create near-duplicates between training and testing?",
        "What is the analogue of 'more data from the same distribution' in a backtest, and why can you not commission more market history?",
        "Annotators are like data vendors or analysts with house biases."
      ],
      "keyPoints": [
        "Dedup and contamination correspond to purging and embargo in cross-validation and to deduplicating issuers across share classes: both remove near-copies whose presence in train and test inflates the measured score. The break: text near-duplicates are found by similarity thresholds (MinHash, embeddings), not by time windows or identifiers, and paraphrases can escape any threshold; and duplicates within training also bias what is learned (over-weighting), not only the evaluation.",
        "The learning curve corresponds to asking whether a longer sample would tighten an estimate; the error floor $e_\\infty$ is like irreducible noise plus model misspecification. The break: finetuning data can be written to order with controlled coverage, while market history cannot be extended, so the decision is a purchasing decision with a marginal-cost calculation, and the curve is only valid for more data from the same distribution.",
        "Slicing by source and annotator corresponds to checking data by vendor, field and analyst (for example analyst forecast bias by broker); inter-annotator agreement is like reconciling two vendors. The break: annotator disagreement often means the guideline is ambiguous, so the fix is to change the specification, which has no counterpart for a market price.",
        "A practice from quant work worth importing: point-in-time versioning of the dataset (a frozen snapshot per training run with a hash and a changelog), which makes every model reproducible and lets you attribute a quality change to a data change. Another valid answer: a placebo or null test, such as training on shuffled responses to measure how much of the gain is format alone."
      ],
      "followUps": [
        "Write the finetuning analogue of a backtest's look-ahead bias: what information could leak from the future into a training example built from tutor transcripts?",
        "What is the analogue of a multiple-testing correction when you try twenty data mixes and keep the best on a 200-item evaluation set?"
      ],
      "source": { "label": "Original connection question (AIE ch.8, §Data Quantity, §Inspect Data, §Deduplicate Data)", "url": "", "relation": "original" }
    },
    {
      "id": "asd-finetune-data-q8",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>The data team writes in a design review: \"Tutor transcripts were scrubbed with an NER-based PII tool (reported F1 0.95 on a public benchmark). The scrubbed corpus contains no PII, so the finetuned assistant cannot leak student data.\"</p><p>Critique each part of the claim: the detector metric, the step from per-entity accuracy to a corpus-level statement, the step from the corpus to the model, and the missing controls. Use AIE ch.8's guidance on compliant data and on cleaning, and the evidence from Lukas et al. and Carlini et al. Propose a replacement claim that the team could actually defend, with the measurements behind it.</p>",
      "whyItMatters": "Privacy claims made in design reviews become commitments to students and regulators. A claim that cannot be measured is a liability waiting for one extraction prompt.",
      "hints": [
        "F1 on a public benchmark mixes precision and recall on someone else's data. Which matters for leakage, and on whose data?",
        "With several identifiers per transcript, what fraction of transcripts are fully clean at 95% recall?",
        "What does it take for a model to reproduce a string it saw in training? Think about repetition and rarity."
      ],
      "keyPoints": [
        "Wrong metric: for leakage, recall on this domain matters, not F1 on a public benchmark; tutor chats contain disguised identifiers (spelled-out numbers, nicknames, workplaces, exam centres) that benchmark entity types miss. Measure recall on a labelled sample of real transcripts.",
        "Per-entity to corpus: with recall $\\rho$ and $k$ identifiers per transcript, only $\\rho^k$ of transcripts are fully clean; at $\\rho=0.95$, $k=4$ that is about 81%, so 'contains no PII' is false by construction. Quasi-identifiers in combination (employer plus city plus exam date) can re-identify even after names are removed.",
        "Corpus to model: models can memorise and emit training strings, especially repeated or rare ones (Carlini et al.), and Lukas et al. show scrubbing reduces but does not eliminate PII leakage and that leakage can be measured with extraction, reconstruction and inference attacks.",
        "Missing controls: consent and purpose limitation for training use; structural removal of identifier fields before text processing; layered detectors; deduplication to cut memorisation; few epochs; canary strings to measure extractability; an audit sample sized to the claimed residual rate (about 3,000 transcripts with zero findings for a 0.1% bound at 95%); retention limits and a deletion path (which for a finetuned model may mean retraining).",
        "A defensible claim: 'On an audit sample of n scrubbed transcripts we found x residual identifiers, giving an upper bound of y% at 95% confidence; planted canaries were not extractable under these attack prompts at these sampling settings; identifiers are additionally blocked at output by a filter.' It is bounded, measured and revisable."
      ],
      "followUps": [
        "Would differentially private finetuning remove the need for scrubbing here? What would it cost in quality for a few thousand examples, and what would you test first?",
        "If a student withdraws consent after the model is trained, what are your options, and which would you commit to in the privacy notice?"
      ],
      "source": { "label": "AIE ch.8, §Data Quality (compliant) and §Clean and Filter Data; Lukas et al. (IEEE S&P 2023), Analyzing Leakage of PII in Language Models (motivated by)", "url": "https://arxiv.org/abs/2302.00539", "relation": "motivated by" }
    }
  ],
  "problems": [
    {
      "id": "asd-finetune-data-x1",
      "title": "Where the memory goes: full finetuning, LoRA and QLoRA for a 7B model",
      "points": 12,
      "difficulty": 2,
      "source": { "label": "AIE ch.7, §Memory Math and §Parameter-Efficient Finetuning; Rajbhandari et al. (2020), ZeRO, memory accounting; Dettmers et al. (2023), QLoRA", "url": "https://arxiv.org/abs/1910.02054", "relation": "motivated by" },
      "stem": "<p>A 7B-parameter decoder (take $N=7\\times10^9$) with Llama-2-7B shapes: 32 layers, hidden size $h=4096$, 32 attention heads, MLP inner size 11,008, four $4096\\times4096$ attention projections and three MLP projections ($4096\\to11008$ twice, $11008\\to4096$ once) per layer. Use 1 GB $=10^9$ bytes.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Full finetuning with Adam. (i) Reproduce AIE's estimate, which stores every value in 2 bytes, for weights plus gradients plus optimizer states. (ii) Redo it for standard mixed precision (16-bit weights and gradients, FP32 master weights and FP32 Adam moments). (iii) Which assumption is closer to what a training framework actually allocates, and why does the FP32 copy exist?",
          "hints": [
            "Adam keeps two values per trainable parameter; the gradient is one more."
          ],
          "solution": "<p>(i) Weights $7\\times10^9\\times2=14$ GB; gradient plus two moments $7\\times10^9\\times3\\times2=42$ GB; total 56 GB (8 bytes per parameter).</p><p>(ii) Per parameter: 16-bit weights 2, 16-bit gradients 2, FP32 master 4, FP32 first moment 4, FP32 second moment 4, total 16 bytes, so $7\\times10^9\\times16=112$ GB, before activations.</p><p>(iii) The 16-byte accounting matches standard mixed-precision Adam (it is the ZeRO paper's baseline). The FP32 master copy exists because updates $\\eta\\,\\hat m/\\sqrt{\\hat v}$ are often smaller than half the spacing of 16-bit numbers near the weight's value and would round away; accumulating in FP32 keeps them. The book's 2-byte version is a lower bound that ignores this. It is what a script allocates that loads BF16 weights and trains them directly, and it pays with lost updates. The Transformers documentation counts 18 bytes, because it keeps the gradient in FP32 as well.</p>",
          "rubric": [
            { "pts": 1, "item": "56 GB with the 8-bytes-per-parameter breakdown" },
            { "pts": 2, "item": "16 bytes per parameter itemised, 112 GB" },
            { "pts": 1, "item": "Explains the master copy via update underflow" }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "LoRA with rank $r=16$ on all seven linear projections of every layer. (i) Count trainable parameters and give them as a share of $N$. (ii) Memory for weights plus gradients plus optimizer states with a BF16 frozen base and mixed-precision Adam on the adapters. (iii) The same with a QLoRA base: NF4 weights with block size 64 and double-quantized scales (8-bit scales, one FP32 second-level scale per 256 first-level scales). Ignore that embeddings and norms usually stay in 16-bit.",
          "hints": [
            "Each adapted $d_{\\text{out}}\\times d_{\\text{in}}$ matrix adds $r(d_{\\text{in}}+d_{\\text{out}})$ parameters.",
            "Scale overhead in bits per parameter: $8/64+32/(64\\cdot256)$."
          ],
          "solution": "<p>(i) Attention: $4\\times16\\times(4096+4096)=524{,}288$ per layer. MLP: $3\\times16\\times(4096+11008)=724{,}992$ per layer. Sum $1{,}249{,}280$ per layer, times 32 layers $=39{,}976{,}960\\approx40.0$M, which is $0.57\\%$ of $N$.</p><p>(ii) Frozen BF16 base: 14 GB. Adapters at 16 bytes per trainable parameter: $40.0\\text{M}\\times16=0.64$ GB. Total about 14.6 GB plus activations.</p><p>(iii) Bits per base parameter: $4+8/64+32/16384=4+0.125+0.00195=4.127$, so the base takes $7\\times10^9\\times4.127/8=3.61$ GB. With the adapters, about 4.25 GB plus activations. The memory problem has moved: the base dominated under LoRA, and now neither base nor adapters is the largest term once activations are counted (part c).</p>",
          "rubric": [
            { "pts": 1.5, "item": "Per-layer counts and total of about 40.0M (0.57%)" },
            { "pts": 1, "item": "BF16 LoRA total about 14.6 GB" },
            { "pts": 1.5, "item": "4.127 bits per parameter derived; 3.61 GB base and about 4.25 GB total" }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Activations. Korthikanti et al. (cited in AIE ch.7) estimate stored activations per transformer layer in 16-bit as $sbh\\,(34+5as/h)$ bytes for sequence length $s$, batch $b$, hidden size $h$, heads $a$. (i) Evaluate for $s=2048$, $b=1$ over 32 layers. (ii) Recompute without the $5as/h$ term (the attention-score tensors are not stored, as with the paper's selective recomputation or a fused attention kernel) and with full activation checkpointing (keep only each layer's input, $2sbh$ bytes per layer). (iii) A colleague says LoRA 'also shrinks activation memory because only 0.57% of parameters are trained'. Correct the statement.",
          "hints": [
            "$5as/h=5\\times32\\times2048/4096$."
          ],
          "solution": "<p>(i) $5as/h=80$, so $34+80=114$ and per layer $2048\\times4096\\times114=0.956$ GB; over 32 layers 30.6 GB, more than twice the BF16 weights.</p><p>(ii) Without the attention-matrix term: $2048\\times4096\\times34\\times32=9.13$ GB. With full checkpointing: $2\\times2048\\times4096\\times32=0.54$ GB stored, plus one layer's working set (about 1 GB at most) during recomputation, paid for with roughly one extra forward pass of compute. The 34 belongs to a GPT-style block (inner width $4h$, one GELU, dropout). For a block shaped like Qwen3-8B the script of the lesson on memory counts $59.6\\,sbh$, so take the result as an order of magnitude for this model.</p><p>(iii) Wrong. Backpropagation must carry the gradient through every frozen layer to reach adapters in earlier layers, so the activations of the whole network are still needed. LoRA cuts gradient and optimizer memory (which scale with trainable parameters), not activations (which scale with tokens in flight and depth). With QLoRA at 4.25 GB of state, activations are the dominant term unless checkpointing or a shorter sequence is used.</p>",
          "rubric": [
            { "pts": 1.5, "item": "0.956 GB per layer and 30.6 GB total" },
            { "pts": 1, "item": "9.1 GB without the attention matrix; about 0.54 GB stored with checkpointing, with the compute cost noted" },
            { "pts": 1.5, "item": "Explains that frozen layers still need activations for backprop, so LoRA does not reduce them" }
          ]
        }
      ],
      "takeaway": "Count memory in three buckets: state per trainable parameter (about 16 bytes with mixed-precision Adam), storage per frozen parameter (2 bytes in BF16, about 0.52 bytes in NF4), and activations per token in flight. PEFT and quantization shrink the first two; only checkpointing, shorter sequences or smaller batches shrink the third."
    },
    {
      "id": "asd-finetune-data-x2",
      "title": "Numerical formats: rounding, lost updates and outliers in quantization",
      "points": 12,
      "difficulty": 2,
      "source": { "label": "AIE ch.7, §Numerical Representations (Table 7-3) and §Quantization; Dettmers et al. (2022), LLM.int8(); Dettmers et al. (2023), QLoRA, block-wise quantization", "url": "https://arxiv.org/abs/2208.07339", "relation": "motivated by" },
      "stem": "<p>FP16 has 5 exponent and 10 mantissa bits (largest finite value 65,504); BF16 has 8 exponent and 7 mantissa bits. Between $2^e$ and $2^{e+1}$ a format with $m$ mantissa bits has spacing $2^{e-m}$. Round to nearest.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Reproduce four entries of AIE's Table 7-3 by hand: 1234.56789 in FP16 and in BF16, and 123456.789 in FP16 and in BF16. Give the relative error of each finite result.",
          "hints": [
            "1234.57 lies in $[2^{10},2^{11})$; 123456.789 lies in $[2^{16},2^{17})$."
          ],
          "solution": "<p>1234.56789 is in $[1024,2048)$, $e=10$. FP16 spacing $2^{10-10}=1$, nearest value 1235, relative error $0.43/1234.57=0.035\\%$. BF16 spacing $2^{10-7}=8$; neighbours 1232 and 1240, nearest 1232, relative error $2.57/1234.57=0.208\\%$.</p><p>123456.789 exceeds FP16's maximum 65,504, so FP16 gives infinity. In BF16 it is in $[65536,131072)$, $e=16$, spacing $2^{9}=512$; $123456.789/512=241.13$, so the nearest value is $241\\times512=123{,}392$, relative error $0.052\\%$.</p>",
          "rubric": [
            { "pts": 1.5, "item": "FP16 1235 and BF16 1232 with spacings 1 and 8" },
            { "pts": 1.5, "item": "FP16 overflow to infinity and BF16 123,392 with spacing 512" },
            { "pts": 1, "item": "Relative errors 0.035%, 0.208%, 0.052%" }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "A weight equal to 1.0 receives 1,000 consecutive updates of $+10^{-3}$. What is its final value if the weight is stored and updated in (i) BF16, (ii) FP16, (iii) FP32? Explain the general rule and the fix used in mixed-precision training.",
          "hints": [
            "An addition survives only if it exceeds half the spacing at the current value."
          ],
          "solution": "<p>(i) BF16 spacing at 1.0 is $2^{-7}=0.0078$; half-spacing 0.0039 exceeds $10^{-3}$, so every update rounds away and the weight stays at 1.0 instead of reaching 2.0.</p><p>(ii) FP16 spacing at 1.0 is $2^{-10}=0.000977$; half-spacing 0.000488 is below $10^{-3}$, so each update moves exactly one step of 0.000977, 2.3% short, and after 1,000 updates the weight is $1+1000\\times2^{-10}=1.977$ instead of 2.0 (checked by simulation). With updates below 0.000488 FP16 would stall completely, as BF16 does here.</p><p>(iii) FP32 spacing at 1.0 is $2^{-23}\\approx1.2\\times10^{-7}$, so the weight reaches 2.0 up to negligible rounding.</p><p>Rule: an update smaller than half the spacing at the weight's magnitude is lost, so low precision silently freezes weights whose updates are small relative to their size. Fix: keep an FP32 master copy, apply updates there, and cast to 16-bit for the forward and backward passes; FP16 additionally needs loss scaling so small gradients do not underflow to zero.</p>",
          "rubric": [
            { "pts": 1.5, "item": "BF16 stays at 1.0, with the half-spacing argument" },
            { "pts": 1, "item": "FP16 reaches about 1.977 (biased steps); FP32 reaches about 2.0" },
            { "pts": 1.5, "item": "General rule and the FP32 master-copy fix (loss scaling mentioned for FP16)" }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Weights in one matrix are i.i.d. $\\mathcal{N}(0,\\sigma^2)$ with $\\sigma=0.02$. Symmetric absmax INT4 quantization uses levels $\\{-7,\\dots,7\\}\\cdot s$ with $s=\\max|w|/7$ per block, and RMS error is about $s/\\sqrt{12}$. The expected maximum of $|z|$ for standard normals is about 2.61 for 64 values and 3.80 for 4,096. (i) Estimate RMS error relative to $\\sigma$ for blocks of 4,096 and of 64. (ii) Now one weight in a 4,096 block equals 1.0 (an outlier of $50\\sigma$). What happens to the other weights? (iii) Why does block size 64 contain the damage, and what does it cost in storage with an FP32 scale per block?",
          "hints": [
            "With $s=1/7$, a weight rounds to zero if $|w|<s/2$."
          ],
          "solution": "<p>(i) Block 4,096: $s=3.80\\sigma/7=0.543\\sigma$, RMS error $0.543/\\sqrt{12}=0.157\\sigma$. Block 64: $s=2.61\\sigma/7=0.373\\sigma$, RMS error $0.108\\sigma$. (A simulation agrees: $0.157\\sigma$ and $0.108\\sigma$.)</p><p>(ii) $s=1/7=0.143$ and $s/2=0.071=3.57\\sigma$. Only weights with $|z|>3.57$, a fraction of about 0.04%, are nonzero; essentially the whole matrix block rounds to zero and the error on ordinary weights is about $\\sigma$, a relative error near 100%, compared with about 16% without the outlier.</p><p>(iii) With blocks of 64 the outlier sets the scale only for its own 64 values; every other block keeps its small scale. The cost is one scale per block: an FP32 scale per 64 weights is $32/64=0.5$ extra bits per weight (12.5% on top of 4 bits), which is why QLoRA quantizes the scales themselves to 8 bits (0.127 bits). LLM.int8() takes the other route: keep the few outlier feature dimensions in 16-bit.</p>",
          "rubric": [
            { "pts": 1.5, "item": "About $0.16\\sigma$ and $0.11\\sigma$ from the formula" },
            { "pts": 1.5, "item": "Outlier case: scale 0.143, nearly all weights round to zero, error about $\\sigma$" },
            { "pts": 1, "item": "Block-wise containment and 0.5 bits overhead (double quantization or outlier handling mentioned)" }
          ]
        }
      ],
      "takeaway": "Precision loss has two faces: relative rounding set by mantissa bits (which can erase small updates) and grid stretching set by the largest value in a quantization block (which can erase ordinary weights). Master weights in FP32 fix the first; small blocks and outlier handling fix the second."
    },
    {
      "id": "asd-finetune-data-x3",
      "title": "LoRA counting, multi-adapter storage and merging by hand",
      "points": 13,
      "difficulty": 3,
      "source": { "label": "AIE ch.7, §LoRA configurations, §Serving LoRA adapters (Table 7-6), §Summing; Hu et al. (2021); Yadav et al. (2023), TIES-Merging", "url": "https://arxiv.org/abs/2306.01708", "relation": "motivated by" },
      "stem": "<p>LoRA on a $d\\times d$ matrix with rank $r$ adds $2dr$ parameters. GPT-3 175B has 96 layers with $d=12{,}288$; Llama 2 13B has 40 layers with $d=5{,}120$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "(i) Count LoRA parameters for GPT-3 at rank 2 on all four attention matrices, and at rank 2 on query and key only. (ii) AIE's Table 7-6 lists 3.28M parameters (6.55 MB) for Llama 2 13B and 18.87M for GPT-3 under the heading 'r=2, query and key matrices'. Check both numbers and say which configuration they actually correspond to.",
          "hints": [
            "Per layer, rank 2 on one $d\\times d$ matrix: $2\\times d\\times2$."
          ],
          "solution": "<p>(i) GPT-3, four matrices: $4\\times(2\\times12288\\times2)=196{,}608$ per layer, times 96 $=18{,}874{,}368$. Query and key only: half, $9{,}437{,}184$.</p><p>(ii) Llama 2 13B, four matrices at rank 2: $4\\times2\\times5120\\times2\\times40=3{,}276{,}800$; query and key only: $1{,}638{,}400$. Both table entries (3.28M and 18.87M) match all four attention matrices at rank 2 (equivalently two matrices at rank 4), not query and key at rank 2. The memory column is consistent with the counts: $3.28\\text{M}\\times2$ bytes $=6.55$ MB. Either way the conclusion of the table stands: adapters are tiny next to 26 GB or 350 GB of weights.</p>",
          "rubric": [
            { "pts": 1, "item": "18,874,368 and 9,437,184 for GPT-3" },
            { "pts": 1, "item": "3,276,800 and 1,638,400 for Llama 2 13B" },
            { "pts": 1, "item": "Identifies that the table's numbers correspond to four matrices (or rank 4 on two)" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "The provider wants one adapter per exam family and per large corporate client, 100 adapters in total, on a 7B base in BF16 with 40M-parameter adapters (from the previous problem). Compare storage for (i) 100 merged full models and (ii) one base plus 100 separate adapters. Name one serving cost of (ii) and one operational benefit beyond storage.",
          "hints": [
            "Adapters are stored in 16-bit for serving."
          ],
          "solution": "<p>(i) $100\\times7\\times10^9\\times2$ bytes $=1.4$ TB. (ii) $14$ GB $+100\\times40\\text{M}\\times2$ bytes $=14+8=22$ GB, about 64 times less. Serving cost: the low-rank path $s\\,B(Ax)$ is computed per request (extra matrix multiplications, and batching requests that use different adapters needs kernels that gather per-request adapters), adding some latency; the prefix cache is also split per adapter. Operational benefits: switching tenants loads megabytes not gigabytes; one base model to patch, quantize and benchmark; an adapter can be rolled back independently.</p>",
          "rubric": [
            { "pts": 1.5, "item": "1.4 TB versus about 22 GB" },
            { "pts": 1.5, "item": "A correct serving cost and a correct operational benefit" }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Two rank-1 adapters on a $2\\times2$ matrix: $B_1=(1,0)^{\\top}$, $A_1=(1,0)$ and $B_2=(0,1)^{\\top}$, $A_2=(0,1)$. (i) Compute the average of the updates $\\tfrac12(B_1A_1+B_2A_2)$ and the product of averaged factors $\\bar B\\bar A$. (ii) Give a pair of adapters that encode the same update but whose averaged factors give a zero update. (iii) Show that concatenation merges correctly and state the rank of the result.",
          "hints": [
            "Concatenate $B$ column-wise and $A$ row-wise."
          ],
          "solution": "<p>(i) $\\tfrac12(B_1A_1+B_2A_2)=\\begin{pmatrix}0.5&0\\\\0&0.5\\end{pmatrix}$. $\\bar B=(0.5,0.5)^{\\top}$, $\\bar A=(0.5,0.5)$, $\\bar B\\bar A=\\begin{pmatrix}0.25&0.25\\\\0.25&0.25\\end{pmatrix}$: wrong diagonal, spurious off-diagonal terms from $B_1A_2$ and $B_2A_1$.</p><p>(ii) $(B,A)$ and $(-B,-A)$ give the same product $BA$; their factor averages are both zero, so the merged update is zero although both adapters agreed.</p><p>(iii) $[B_1\\ B_2]\\begin{pmatrix}A_1\\\\A_2\\end{pmatrix}=B_1A_1+B_2A_2$; with a factor $\\tfrac12$ on one side this is exactly the average of the updates. The merged adapter has rank at most $r_1+r_2=2$, which is the cost noted in AIE: no memory saving relative to keeping both.</p>",
          "rubric": [
            { "pts": 1, "item": "Both matrices computed correctly" },
            { "pts": 1, "item": "Sign-flip counterexample" },
            { "pts": 1, "item": "Concatenation identity and rank $r_1+r_2$" }
          ]
        },
        {
          "label": "d",
          "points": 4,
          "prompt": "Three task vectors over four parameters: $\\tau_1=(0.6,-0.1,0.3,0.05)$, $\\tau_2=(-0.4,0.2,0.25,-0.02)$, $\\tau_3=(0.1,0.3,-0.5,0.01)$. (i) Compute the plain average. (ii) Apply TIES: keep each vector's top 2 entries by magnitude, elect each parameter's sign as the sign of the sum of trimmed values, average the trimmed entries that agree with the elected sign. (iii) Critique: which task loses what under TIES, and why does the TIES output usually need a scaling factor $\\lambda$ tuned on validation data?",
          "hints": [
            "After trimming: $\\tau_1\\to(0.6,0,0.3,0)$."
          ],
          "solution": "<p>(i) Average $=(0.100,\\ 0.133,\\ 0.017,\\ 0.013)$.</p><p>(ii) Trimmed: $\\hat\\tau_1=(0.6,0,0.3,0)$, $\\hat\\tau_2=(-0.4,0,0.25,0)$, $\\hat\\tau_3=(0,0.3,-0.5,0)$. Sums: $(0.2,\\ 0.3,\\ 0.05,\\ 0)$, so elected signs $(+,+,+,\\text{none})$. Disjoint means: parameter 1: only 0.6 agrees, 0.6; parameter 2: 0.3; parameter 3: mean of 0.3 and 0.25 $=0.275$; parameter 4: 0. TIES gives $(0.6,\\ 0.3,\\ 0.275,\\ 0)$.</p><p>(iii) Task 2 loses its large negative change on parameter 1 and task 3 loses its largest change ($-0.5$ on parameter 3): the sign vote sides with the larger total mass, so a task outvoted on an important parameter can regress, which must be checked on that task's evaluation. Averaging divides by the number of tasks, so its entries shrink; TIES's disjoint mean does not, so merged entries keep single-task size (0.6 versus 0.1 here) and combining several of them can overshoot. The merged vector is therefore added as $\\theta_{\\text{base}}+\\lambda\\tau$ with $\\lambda$ chosen on validation data for all tasks.</p>",
          "rubric": [
            { "pts": 1, "item": "Plain average correct" },
            { "pts": 2, "item": "Trimming, sign election and disjoint mean correct: (0.6, 0.3, 0.275, 0)" },
            { "pts": 1, "item": "Identifies the losing tasks and explains the need for $\\lambda$" }
          ]
        }
      ],
      "takeaway": "Count adapter parameters from shapes, never from table headings; merge adapters through their products, not their factors; and treat every merge rule (average, TIES) as a choice about whose updates win, to be checked task by task."
    },
    {
      "id": "asd-finetune-data-x4",
      "title": "How much data to buy, and what recursive synthetic data does to the tails",
      "points": 13,
      "difficulty": 2,
      "source": { "label": "AIE ch.8, §Data Quantity (performance gain curve on subsets) and §Limitations to AI-generated data (model collapse); Shumailov et al. (Nature, 2024)", "url": "https://www.nature.com/articles/s41586-024-07566-y", "relation": "motivated by" },
      "stem": "<p>The provider finetunes on nested subsets of its SME-reviewed explanations and measures the error rate (share of held-out explanations failing the rubric): $e(500)=0.3800$, $e(1000)=0.3273$, $e(2000)=0.2900$. Assumptions for this problem: each additional SME-reviewed example costs USD 8, and one percentage point of error reduction is worth USD 8,000 to the business.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Fit $e(n)=e_\\infty+c\\,n^{-\\alpha}$ exactly through the three points and extrapolate to 4,000 and 8,000 examples.",
          "hints": [
            "Differences of consecutive doublings remove $e_\\infty$: their ratio is $2^{\\alpha}$."
          ],
          "solution": "<p>$\\Delta_1=e(500)-e(1000)=0.0527$, $\\Delta_2=e(1000)-e(2000)=0.0373$. Each difference equals $c\\,n^{-\\alpha}(1-2^{-\\alpha})$, so $\\Delta_1/\\Delta_2=2^{\\alpha}=1.413$ and $\\alpha\\approx0.5$. Then $c=\\Delta_1/(500^{-0.5}-1000^{-0.5})=0.0527/0.01310=4.02$ and $e_\\infty=0.380-4.02/\\sqrt{500}=0.200$.</p><p>Extrapolation: $e(4000)=0.2+4.02/63.25=0.264$; $e(8000)=0.2+4.02/89.44=0.245$.</p>",
          "rubric": [
            { "pts": 2, "item": "$\\alpha=0.5$ from the ratio of differences" },
            { "pts": 1, "item": "$c\\approx4.02$, $e_\\infty=0.20$" },
            { "pts": 1, "item": "0.264 and 0.245" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Decide how much data to buy using marginal value against marginal cost for the doublings 2,000 to 4,000 and 4,000 to 8,000. Then give two reasons to distrust the extrapolation and say what $e_\\infty$ means for the decision.",
          "hints": [
            "Gain in points times USD 8,000 against added examples times USD 8."
          ],
          "solution": "<p>2,000 to 4,000: gain $0.290-0.264=2.64$ points, worth USD 21,100; cost $2{,}000\\times8=$ USD 16,000. Buy. 4,000 to 8,000: gain $0.264-0.245=1.86$ points, worth USD 14,900; cost $4{,}000\\times8=$ USD 32,000. Do not buy. Stop at about 4,000.</p><p>Distrust: three points identify three parameters exactly, so there are no residual degrees of freedom to test the functional form, and noise in each point (with a few hundred held-out items, a standard error of about 2 to 3 points) moves $\\alpha$ and $e_\\infty$ a lot (in the simulation of the lesson on curation, with noise of only 1.2 points, 37% of the draws give no usable exponent); and the curve only describes more data from the same distribution and labelling process. $e_\\infty=0.20$ is the floor that same-distribution data cannot beat: if 20% failure is not acceptable, the money should go to coverage (new item types), better guidelines or a stronger base model, not more of the same examples.</p><p>The robust version fixes the exponent, fits the other two numbers by least squares, and repeats the decision. With $\\alpha=0.3$ the step from 2,000 to 4,000 gains 3.3 points (USD 26,300): buy. With $\\alpha=0.8$ it gains 1.9 points (USD 15,000) against a cost of USD 16,000: do not buy. So the first purchase is a close call that hangs on the exponent, and the second (USD 21,300 at best against 32,000) is refused under every exponent.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Marginal values and costs computed; buy to about 4,000" },
            { "pts": 1.5, "item": "Two valid reasons to distrust the fit and the meaning of the floor" }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "An engineer proposes instead to generate examples with the finetuned model and retrain on them, repeatedly. Toy version: a Gaussian is refit each generation by maximum likelihood to $n=100$ samples drawn from the previous generation's fit, replacing the previous data. (i) Find $\\mathbb{E}[\\sigma_t^2]/\\sigma_0^2$ after 50 generations. (ii) With $\\sigma_{50}^2$ at that expected value, compute the probability the model assigns to $|x-\\mu|>3\\sigma_0$ and compare with the original. (iii) Even with the unbiased variance estimator, the expected log-variance falls by about $1/(n-1)$ per generation. What is the median variance after 50 generations?",
          "hints": [
            "For the MLE, $\\mathbb{E}[\\hat\\sigma^2]=\\frac{n-1}{n}\\sigma^2$, and the generations are independent given the previous fit.",
            "$\\Pr(|Z|>3/0.778)$."
          ],
          "solution": "<p>(i) Each generation multiplies the expected variance by $0.99$: $0.99^{50}=0.605$.</p><p>(ii) $\\sigma_{50}=\\sqrt{0.605}\\,\\sigma_0=0.778\\,\\sigma_0$. The model's probability of a $3\\sigma_0$ event is $2\\Pr(Z>3/0.778)=2\\Pr(Z>3.86)=1.1\\times10^{-4}$, against $2.7\\times10^{-3}$ originally: about 23 times rarer. Rare cases (in the case: unusual item types, hard distractor logic) disappear first.</p><p>(iii) $\\mathbb{E}[\\log\\sigma_t^2]$ falls by about $0.0101$ per generation, so about $0.507$ over 50, and the median variance is $e^{-0.507}=0.60$ of the original, although the mean is preserved. The spread of $\\log\\sigma^2$ grows like $\\sqrt{2t/(n-1)}$, about 1.0 after 50 generations, so individual runs wander far. With the MLE the log drift doubles to about $0.0202$ per generation and the median is about 0.36 (a simulation agrees). Accumulating all past samples instead keeps the variance close to 1 (simulated mean about 0.98), which is the Gerstgrasser et al. contrast.</p>",
          "rubric": [
            { "pts": 1.5, "item": "0.605 from the per-generation factor" },
            { "pts": 1.5, "item": "Tail probability about $1.1\\times10^{-4}$ versus $2.7\\times10^{-3}$" },
            { "pts": 1, "item": "Median about 0.60 from the log drift, with the replace versus accumulate point" }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Critique: list two ways the real proposal differs from the toy, one that makes collapse more likely and one that makes it less likely, and the control you would require before approving it.",
          "hints": [
            "Who checks the generated explanations, and is the original human data kept?"
          ],
          "solution": "<p>More likely: a language model's generation also uses low temperature or truncated sampling, which removes tail tokens on purpose, so diversity shrinks faster than the unbiased toy suggests; errors in generated explanations are fluent and can pass a weak reviewer. Less likely: the human-written examples can be kept in every round (accumulate), and each generated example can be verified (recomputed keys, SME review), which filters toward correct outputs. Required controls: keep the SME core in every round, verify and tag lineage of every synthetic example, track coverage of rare item types and difficulty tails across rounds, and evaluate on a real held-out set that is never synthetic.</p>",
          "rubric": [
            { "pts": 1, "item": "One valid factor each way" },
            { "pts": 1, "item": "A concrete control set including retention of real data and verification" }
          ]
        }
      ],
      "takeaway": "Buy data on a marginal-value curve and remember its floor; and when data is self-generated, the protocol (replace or accumulate, verified or not) decides whether the tails survive."
    },
    {
      "id": "asd-finetune-data-x5",
      "title": "Near-duplicate detection with MinHash and LSH",
      "points": 11,
      "difficulty": 2,
      "source": { "label": "AIE ch.8, §Deduplicate Data (hashing, MinHash); Lee et al. (ACL 2022), Deduplicating Training Data Makes Language Models Better", "url": "https://arxiv.org/abs/2107.06499", "relation": "motivated by" },
      "stem": "<p>Documents are represented as sets of word $k$-shingles. Jaccard similarity $J(A,B)=|A\\cap B|/|A\\cup B|$. A MinHash signature has $K$ hash values; locality-sensitive hashing splits it into $b$ bands of $r$ rows and makes two documents candidates if any band matches exactly.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "(i) Two 13-word sentences differ in one word near the middle. With 3-word shingles, how many shingles does each have, how many are shared, and what is $J$? (ii) Generalise: a document with $L$ shingles has one word substituted far from either end, with $k$-word shingles. Give $J$ and evaluate it for $L=500$, $k=5$. (iii) What does this say about choosing $k$ for short items such as exam stems?",
          "hints": [
            "A substituted word appears in exactly $k$ shingles."
          ],
          "solution": "<p>(i) $13-3+1=11$ shingles each; the changed word appears in 3 of them, so 8 are shared and the union is $11+3=14$: $J=8/14=0.571$.</p><p>(ii) $k$ shingles change on each side: $|A\\cap B|=L-k$, $|A\\cup B|=L+k$, $J=(L-k)/(L+k)$. For $L=500$, $k=5$: $495/505=0.980$.</p><p>(iii) For short texts a single edit moves $J$ a lot, and longer shingles make it move more. Two exam stems that differ only in one number may have $J$ near 0.5 and be missed by a 0.8 threshold. Short items need short shingles, character shingles, normalisation (replace numbers with placeholders) or embedding similarity.</p>",
          "rubric": [
            { "pts": 1, "item": "11, 8, 14 and $J=0.571$" },
            { "pts": 1, "item": "$J=(L-k)/(L+k)=0.980$" },
            { "pts": 1, "item": "Implication for short items with a remedy" }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "(i) Show that for a random permutation, the probability that $A$ and $B$ have the same minimum element is $J$. (ii) Derive the probability that a pair with similarity $J$ becomes a candidate under $b$ bands of $r$ rows, and the approximate threshold. (iii) Evaluate for $(b,r)=(20,5)$ at $J=0.3,0.5,0.8$ and for $(9,13)$ at $J=0.8,0.9$. You want to catch near-duplicates with $J\\ge0.8$; which setting do you choose and why?",
          "hints": [
            "A band matches with probability $J^r$ and the bands are independent."
          ],
          "solution": "<p>(i) Under a uniformly random permutation, each element of $A\\cup B$ is equally likely to be first. The minima of $A$ and $B$ coincide exactly when that first element lies in $A\\cap B$, which happens with probability $|A\\cap B|/|A\\cup B|=J$.</p><p>(ii) A band of $r$ independent hashes matches with probability $J^r$; no band matches with probability $(1-J^r)^b$; so $\\Pr[\\text{candidate}]=1-(1-J^r)^b$. The steepest point is near $J^*\\approx(1/b)^{1/r}$.</p><p>(iii) $(20,5)$: threshold $0.549$; candidate probabilities 0.048 at $J=0.3$, 0.470 at 0.5, 0.9996 at 0.8. $(9,13)$: threshold $0.844$; 0.399 at $J=0.8$, 0.929 at 0.9. Choose $(20,5)$: it catches essentially all pairs at 0.8, and its false candidates (about half of pairs near 0.5) are cheap to remove by computing the exact Jaccard on candidates only. $(9,13)$ misses 60% of the pairs at the target threshold, and a missed duplicate cannot be recovered later. Use recall-oriented banding plus exact verification.</p>",
          "rubric": [
            { "pts": 1, "item": "Permutation argument for $\\Pr=J$" },
            { "pts": 1, "item": "S-curve and threshold derived" },
            { "pts": 1, "item": "Five probabilities and two thresholds correct" },
            { "pts": 1, "item": "Chooses (20,5) with the recall-plus-verification argument" }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "(i) How many pairs would exhaustive comparison of 2 million documents check? (ii) What is the standard error of a MinHash estimate of $J=0.8$ with $K=128$ hashes, and why does it matter for the verification step?",
          "hints": [
            "Each hash collides independently with probability $J$."
          ],
          "solution": "<p>(i) $n(n-1)/2=2\\times10^{12}$ pairs. LSH hashes each document into $b$ buckets once and compares only documents sharing a bucket, which is near-linear for typical data.</p><p>(ii) The estimate is a binomial proportion: $\\sqrt{0.8\\times0.2/128}=0.035$. A pair at true 0.80 can easily show 0.75 or 0.85, so the verification step should use the exact Jaccard on shingle sets (or many more hashes) near the threshold, not the signature estimate.</p>",
          "rubric": [
            { "pts": 1, "item": "$2\\times10^{12}$ pairs and why LSH avoids it" },
            { "pts": 1, "item": "SE 0.035 and its implication" }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Critique: the provider runs this dedup between its training explanations and its evaluation items and finds no overlap above 0.8. Give two reasons this does not prove the evaluation is uncontaminated.",
          "hints": [
            "Think about paraphrase, and about where the base model's own training data came from."
          ],
          "solution": "<p>First, lexical similarity misses semantic duplicates: an explanation paraphrased by a model, or an item with changed numbers and names, can have low Jaccard and the same content; an embedding-similarity pass with a threshold tuned on labelled pairs is needed. Second, contamination can enter through the base model or through a generator model trained on public web data that contains the same or similar licensed items; dedup on your own training set cannot see that, so use a fresh, never-published evaluation set and compare performance on it with older items.</p>",
          "rubric": [
            { "pts": 1, "item": "Semantic paraphrase or templated variant limitation with a remedy" },
            { "pts": 1, "item": "Contamination through pre-training or generator data" }
          ]
        }
      ],
      "takeaway": "MinHash turns Jaccard into a collision probability and banding turns it into a tunable S-curve: set it for recall and verify exactly. Lexical dedup is necessary, not sufficient, for clean evaluation."
    },
    {
      "id": "asd-finetune-data-x6",
      "title": "Design doc: a house-style explanation writer for the QBank",
      "points": 15,
      "difficulty": 3,
      "source": { "label": "AIE ch.7, §When to Finetune and §Finetuning Tactics; AIE ch.8, §Data Curation and §Data Acquisition and Annotation", "url": "", "relation": "motivated by" },
      "stem": "<p>The provider has 20,000 QBank items. About 4,000 have explanations written by staff over several years in uneven styles; the rest have none or a one-line key. It wants every item to have an explanation in a new house style (structure: why the key is right, why each distractor is wrong, syllabus reference, one-line takeaway), and new items to get explanations within a day of being approved. Some explanations belong to items licensed from a third party whose contract forbids use for model training. All numbers you introduce must be labelled as assumptions. Use these assumptions where needed: a frontier API at USD 3 per million input tokens and USD 15 per million output tokens; an explanation of 400 output tokens; a few-shot prompt with retrieval of 1,500 input tokens; a self-hosted GPU at USD 1.50 per hour generating 1,500 output tokens per second across a batch; SMEs at USD 60 per hour and 6 minutes to review or edit one explanation.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Estimate: (i) the cost of generating all 20,000 explanations with the frontier API and with a self-hosted finetuned 8B model; (ii) the compute to LoRA-finetune an 8B model on 3,000 examples of 800 tokens for 3 epochs, using about $4ND$ FLOPs for a frozen-base backward pass, at an effective 125 TFLOP/s; (iii) the SME cost of building those 3,000 examples. Which term dominates?",
          "hints": [
            "With frozen weights, the backward pass skips weight gradients for the base, so roughly 4ND instead of 6ND."
          ],
          "solution": "<p>(i) API: $1500\\times3\\times10^{-6}+400\\times15\\times10^{-6}=$ USD 0.0105 per explanation, USD 210 for 20,000. Self-hosted: $400/1500=0.267$ GPU-seconds, USD $1.5\\times0.267/3600=0.00011$ per explanation, about USD 2 for 20,000 (plus idle time and engineering).</p><p>(ii) $D=3000\\times800\\times3=7.2$M tokens; $4ND=4\\times8\\times10^9\\times7.2\\times10^6=2.3\\times10^{17}$ FLOPs; at $1.25\\times10^{14}$ FLOP/s that is 1,840 s, about 0.5 GPU-hours (0.77 hours with $6ND$), a few dollars.</p><p>(iii) $3000\\times6$ min $=300$ hours, USD 18,000.</p><p>The SME time dominates by two orders of magnitude; inference cost is irrelevant for a 20,000-item backfill. The decision therefore turns on quality, consistency, data rights and maintenance, not on serving cost.</p>",
          "rubric": [
            { "pts": 1, "item": "USD 210 versus about USD 2 for 20,000 explanations" },
            { "pts": 1, "item": "7.2M tokens, $2.3\\times10^{17}$ FLOPs, about 0.5 GPU-hours" },
            { "pts": 1, "item": "USD 18,000 SME cost identified as dominant, with the implication" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Explain the decision procedure: which observed failure modes of a few-shot prompt with retrieval would justify finetuning, which would not, and what experiment settles it before any SME money is spent on 3,000 training examples.",
          "hints": [
            "Classify failures as information-shaped or behaviour-shaped."
          ],
          "solution": "<p>Justify finetuning: behaviour failures that persist after systematic prompt iteration: inconsistent section structure, distractor explanations missing or generic, wrong length or tone, house terminology not used, high variance between runs. Do not justify it: factual or syllabus errors (fix retrieval and the passages), wrong keys (fix the item data), and errors on items the model cannot solve (finetuning would make them more fluent, not more correct).</p><p>Settling experiment: 200 SME-written reference explanations as an evaluation set and a rubric with per-criterion scores; run the best prompt with retrieval; read and label 100 failures by type. If behaviour failures are a large share of the gap and correctness is acceptable, run a pilot LoRA on 300 to 500 SME-edited examples and check the learning curve (AIE: clear gains should appear with 50 to 100 good examples) before buying 3,000.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Correct split of failure modes into finetuning and non-finetuning fixes" },
            { "pts": 1.5, "item": "Evaluation set, failure labelling and a small pilot with a learning curve before scaling" }
          ]
        },
        {
          "label": "c",
          "points": 9,
          "prompt": "Write a 1 to 2 page design doc for the explanation writer with these sections: requirements (functional; SLOs for latency, quality and cost), data, architecture, evaluation (offline and online), cost (per item and per student, with assumptions), risks (including privacy, licensing, safety and failure modes), monitoring.",
          "hints": [
            "The live path (new items within a day) is a batch job, not an interactive one.",
            "Students see explanations; per-student cost can be estimated from items attempted per student."
          ],
          "solution": "<p><strong>Requirements.</strong> Functional: produce a house-style explanation for each approved item, with syllabus citation from the provider's own course material; SMEs approve before publication; regenerate on item edits. SLOs: new items explained within 24 hours (batch, not interactive); quality: at least 90% of explanations pass the 5-criterion rubric on SME audit and 0 published explanations with a wrong key rationale in the audit sample; SME edit time under 3 minutes median (half of writing time); cost: under USD 0.05 per item including generation (assumption).</p><p><strong>Data.</strong> Evaluation: 200 SME-written reference explanations stratified by exam section, item type (calculation, concept, scenario) and difficulty. Training (only if the pilot justifies finetuning): 2,000 to 4,000 examples, built by rewriting the provider-owned subset of the existing 4,000 explanations into house style and SME-editing them. The rewriting model must be one whose terms allow training a text-generating model on its outputs (an open-weight model under a permissive licence): the stage-1 frontier API usually may not be used for this, nor as the judge that selects training examples, so check its terms on the day and record generator, licence and date per example; licensed items excluded from training, prompts and exemplars, enforced by a licence flag in the item table; dedup against the evaluation set; learning curve at 500, 1,000, 2,000 decides the final size. Training prompt includes the retrieved syllabus passage, so the model learns to use context rather than memorise facts.</p><p><strong>Architecture.</strong> Batch pipeline: item approved, then retrieve syllabus passages (hybrid search over owned course material), then generate (stage 1: frontier API with few-shot plus retrieval; stage 2 if justified: LoRA adapter on an 8B open model, served as one adapter per exam family on a shared base), then automated checks (key consistent with the item key, every distractor addressed, citation resolves to a real passage, length bounds), then SME review queue with the draft, then publish. A second model answers the item blind; disagreement with the key routes the item to an SME with priority.</p><p><strong>Evaluation.</strong> Offline: rubric scores on the 200-item set per criterion and per slice; correctness judged by SMEs on a sample and by an LLM judge calibrated against SME labels (report agreement); comparison prompt versus finetuned with paired differences; general-ability and new-item-type checks for the finetuned model. Online: SME edit time and edit distance per explanation; rejection rate; student signals (thumbs, 'this explanation is wrong' reports per 1,000 views); an A/B test on the subsequent accuracy of students on similar items after reading old versus new explanations (a learning outcome, not a click).</p><p><strong>Cost.</strong> Backfill: about USD 210 with the API or about USD 2 self-hosted, plus SME review of 20,000 drafts at, say, 3 minutes each $=1{,}000$ hours, USD 60,000, which dominates; reviewing a 20% sample plus all flagged items instead cuts this to about USD 12,000 to 20,000 (assumption) at a quality risk measured by the audit. Training data (if finetuning): about USD 18,000 of SME time; compute under USD 10. Per student: if a student attempts 1,500 items (assumption), the generation cost is shared across all students and is effectively zero per student; the per-student cost is the amortised SME review, for example USD 20,000 over 5,000 students a year is USD 4 per student-year (assumption).</p><p><strong>Risks.</strong> Licensing: licensed content leaking into training or prompts; mitigated by the licence flag, exclusion at query time, and similarity checks of outputs against licensed explanations. Correctness: fluent but wrong rationales; mitigated by blind-solve disagreement routing and SME review. Privacy: no student data is used here; keep it that way (no tutor transcripts in this model). Model risk: base-model upgrades change style; keep the evaluation set and rerun it before any switch. Failure modes: retrieval returns the wrong syllabus version; adapter trained on one exam family used on another.</p><p><strong>Monitoring.</strong> Weekly: rubric pass rate on a random audit of 50 published explanations; student error reports per 1,000 views by exam section; SME edit time trend; share of items routed by blind-solve disagreement; retrieval citation validity. Alerts on a jump in error reports after any model, prompt or syllabus change; every published explanation carries the model, prompt and adapter version for rollback.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Requirements: functional plus quantified latency, quality and cost SLOs" },
            { "pts": 1.5, "item": "Data: evaluation set, licence exclusion, training set construction and the learning-curve stopping rule" },
            { "pts": 1.5, "item": "Architecture: batch pipeline with retrieval, generation, automated checks and SME gate; finetuning as a justified stage" },
            { "pts": 1.5, "item": "Evaluation: offline rubric and calibrated judge; online outcome metric beyond clicks" },
            { "pts": 1, "item": "Cost: per item and per student with labelled assumptions; recognises SME time dominates" },
            { "pts": 1, "item": "Risks: licensing, correctness, model change, with mitigations" },
            { "pts": 1, "item": "Monitoring: concrete weekly metrics, alerts and versioning for rollback" }
          ]
        }
      ],
      "takeaway": "For batch generation, the money is in expert review, not inference or training; finetuning is justified only by behaviour failures that a measured prompt baseline cannot fix, and only after a small pilot shows a learning curve."
    },
    {
      "id": "asd-finetune-data-x7",
      "title": "Design doc: from tutor transcripts and generated items to a safe training and item pipeline",
      "points": 15,
      "difficulty": 2,
      "source": { "label": "AIE ch.8, §Data Acquisition and Annotation, §AI-Powered Data Synthesis (data verification), §Clean and Filter Data; Jiang et al. (AIME-Con 2026), A Comprehensive Evaluation of GenAI-based Items in a Medical Examination", "url": "https://aclanthology.org/2026.aimecon-wip.35.pdf", "relation": "motivated by" },
      "stem": "<p>The provider has 50,000 recorded and transcribed tutor sessions (assumption) and wants two things: (1) a finetuning set that teaches the study assistant to explain concepts the way good tutors do, and (2) a supply of generated practice items validated with student data. About 8,000 students a year (assumption) each take about 6 mock exams; each mock can hold 10 unscored pretest items. Students consented to recording for quality purposes; consent for model training is not yet collected.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "PII arithmetic. Transcripts contain on average $k=4$ identifiers. (i) With a single detector of per-entity recall 0.97, what fraction of transcripts is fully clean and how many identifiers leak across 50,000 transcripts? (ii) Two detectors with recall 0.95 and 0.90, run in sequence, assuming their misses are independent? (iii) How many scrubbed transcripts must be audited with zero findings to claim a residual rate below 0.1% of transcripts at 95% confidence? Which assumption in (ii) is most doubtful?",
          "hints": [
            "Combined miss probability is the product of the miss probabilities under independence.",
            "Zero findings in $n$: $(1-p)^n\\le0.05$."
          ],
          "solution": "<p>(i) $0.97^4=0.885$ of transcripts clean; expected leaked identifiers $50{,}000\\times4\\times0.03=6{,}000$.</p><p>(ii) Miss probability $0.05\\times0.10=0.005$, recall $0.995$; clean share $0.995^4=0.980$; leaked $50{,}000\\times4\\times0.005=1{,}000$.</p><p>(iii) $n\\ge\\ln0.05/\\ln0.999=2{,}995$, about 3,000 (rule of three, $3/p$). Independence is the doubtful assumption: both detectors tend to miss the same hard cases (identifiers in unusual formats, context-only identifiers), so the true combined recall is lower than 0.995. Measure it on a labelled sample with planted and real cases instead of multiplying.</p>",
          "rubric": [
            { "pts": 1, "item": "0.885 clean and 6,000 leaked" },
            { "pts": 1, "item": "0.995 recall, 0.980 clean, 1,000 leaked" },
            { "pts": 1, "item": "About 3,000 audited and the independence caveat" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Pretest arithmetic. (i) How many responses pin an item's proportion correct to a standard error of 0.05 when $p=0.5$, and how many pin a point-biserial near 0.3 to a standard error of 0.05 using $\\operatorname{SE}(r)\\approx(1-\\rho^2)/\\sqrt n$? (ii) With 300 responses per item, how many mock-exam attempts are needed to pretest 2,000 generated items, and how long does that take at the stated volume? (iii) What share of a year's students sees each pretest item, and why does it matter?",
          "hints": [
            "Pretest capacity is attempts times slots."
          ],
          "solution": "<p>(i) $n=p(1-p)/0.05^2=100$; for discrimination $n=((1-0.09)/0.05)^2=331$, so about 300 responses is the binding number.</p><p>(ii) $2{,}000\\times300=600{,}000$ item-responses; at 10 slots per mock that is 60,000 mock attempts. The annual volume is $8{,}000\\times6=48{,}000$ attempts, so 1.25 years if every slot is filled with these items.</p><p>(iii) $300/8{,}000=3.75\\%$ of the cohort sees each item. Each exposure is a chance for the item to be shared, so items with high exposure before going live may be compromised; it also caps throughput, which means generating 2,000 items at once is pointless if only about 1,600 a year can be pretested.</p>",
          "rubric": [
            { "pts": 1, "item": "100 and about 331 responses" },
            { "pts": 1, "item": "60,000 attempts and 1.25 years" },
            { "pts": 1, "item": "3.75% exposure with its consequences" }
          ]
        },
        {
          "label": "c",
          "points": 9,
          "prompt": "Write a 1 to 2 page design doc covering both pipelines (transcript-to-SFT dataset and generated-item supply) with these sections: requirements (functional; SLOs for latency, quality and cost), data, architecture, evaluation (offline and online), cost (per item or per example, and per student, with assumptions), risks (including privacy, consent, licensing and failure modes), monitoring.",
          "hints": [
            "The consent gap is a blocking requirement, not a footnote.",
            "Reuse the numbers from (a) and (b)."
          ],
          "solution": "<p><strong>Requirements.</strong> Transcript pipeline: produce an SFT set of (student question, tutor explanation) pairs, PII-scrubbed to a measured residual rate below 0.1% of examples (95% upper bound), from consenting students only; rebuilt monthly; deletion requests honoured within 30 days in the data and at the next retrain for models. Item pipeline: 100 to 150 accepted items per month (sized to SME and pretest capacity), each with a recomputed key, SME approval and pretest statistics in band. SLOs: data rebuild under one day; item turnaround from generation to pretest-ready under two weeks; SME cost under USD 20 per accepted item excluding pretest (assumption).</p><p><strong>Data.</strong> Consent: add an opt-in for model training to the privacy notice; only sessions after opt-in (or with retroactive consent) enter the corpus; record consent ID per session. Transcripts: drop account fields structurally; two detectors (rules plus NER) with typed placeholders; keep only tutor turns that explain a concept, paired with the student's question; filter short, off-task and low-quality turns (heuristics plus a classifier trained on 500 SME-labelled turns); near-dedup with MinHash (20 bands of 5, shingle length and threshold chosen for the length of a turn, candidates checked exactly) and dedup against the evaluation set, with hits removed from training. A lower-risk alternative from the lesson on curation: take only the topic and the mistake from a transcript and let a tutor write a new exchange, so that the student's text never enters training. Items: blueprint rows (outcome, type, target difficulty), provider-owned passages, no licensed items anywhere. Lineage for every example and item.</p><p><strong>Architecture.</strong> Transcript path: the data steps above in that order (consent filter first), then the audit sample and a versioned snapshot with a data card. Item path: generate from blueprint, automated checks (code-recomputed keys, blind solve by a second model, cue detection, similarity search against licensed and existing banks), SME review, pretest in mocks (10 slots, random positions, unscored), statistical gate, release to the operational bank with exposure caps.</p><p><strong>Evaluation.</strong> Offline: PII recall on a 1,000-transcript labelled set including planted identifiers; audit of 3,000 scrubbed transcripts; canary-extraction test on any model trained on the set; SFT quality by rubric on 200 held-out student questions compared with the current assistant. Items: SME acceptance rate, pretest pass rate (difficulty in band, point-biserial above 0.2, functional distractors) compared with human-written items pretested in the same forms. Online: assistant helpfulness ratings and follow-up question rate; for items, operational statistics drift and student item-challenge reports.</p><p><strong>Cost.</strong> Transcript pipeline: compute is small; the main cost is labelling (1,000 transcripts for PII evaluation at 5 minutes $\\approx$ 83 hours) and the 3,000-transcript audit (at 3 minutes, 150 hours): about 233 hours, USD 14,000 at USD 60 per hour (assumption), repeated quarterly at a smaller audit size once rates are stable. Items: generation cents per item; SME review at 10 minutes is USD 10 per reviewed item; with a 60% acceptance rate about USD 17 per accepted item entering pretest (assumption), plus pretest slots which cost student attention rather than money. Per student: about USD 14,000 plus about USD 25,000 of item review a year (assumption) over 8,000 students is about USD 5 per student-year.</p><p><strong>Risks.</strong> Privacy: residual PII and quasi-identifiers; memorisation of rare strings (mitigate with dedup, few epochs, canaries, an output PII filter). Consent: using data beyond the stated purpose is the largest legal risk; blocked until opt-in exists. Licensing: generated items resembling licensed items; similarity gate and lineage. Item validity: wrong keys, ambiguous stems, difficulty mislabelled, style tells that let students spot pretest items. Fairness: tutor sessions over-represent students who book tutoring, so the SFT set may not cover struggling students who never ask; check coverage by exam section and student segment.</p><p><strong>Monitoring.</strong> Per rebuild: detector hit rates by type (a drop signals format drift), audit findings, dedup rates, snapshot hash. Per month: item acceptance and pretest pass rates, exposure per item, challenge reports per 1,000 administrations, comparison of generated versus human-written item statistics. Alert on any audit finding above the bound, any canary extraction, or a generated-item pass rate falling below human items by more than an agreed margin.</p>",
          "rubric": [
            { "pts": 1.5, "item": "Requirements: both pipelines, measurable privacy and quality SLOs, consent as a blocking requirement" },
            { "pts": 1.5, "item": "Data: consent filter, structural plus layered PII removal, pairing and filtering, dedup, blueprint-based items without licensed content, lineage" },
            { "pts": 1.5, "item": "Architecture: ordered stages for both paths with the statistical gate and exposure caps" },
            { "pts": 1.5, "item": "Evaluation: PII recall, audit, canaries; item acceptance and pretest comparison with human items; online signals" },
            { "pts": 1, "item": "Cost per item or example and per student with labelled assumptions" },
            { "pts": 1, "item": "Risks: privacy, consent, licensing, validity and coverage bias with mitigations" },
            { "pts": 1, "item": "Monitoring with concrete metrics and alerts" }
          ]
        }
      ],
      "takeaway": "Both pipelines are verification pipelines: the scrubber needs a measured recall and an audit bound, and generated items need statistical evidence from real students, whose exposure is itself a budget."
    }
  ]
});
