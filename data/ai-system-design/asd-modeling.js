LAB.module("ai-system-design", {
  "id": "asd-modeling",
  "order": 3,
  "title": "Model development and offline evaluation",
  "summary": "Chapter 6 of Huyen's Designing Machine Learning Systems (DMLS), section by section: choosing a model without fooling yourself, and what the best of many trials is worth; why ensembles work and when they do not; tracking experiments and the spread between runs; the memory and communication arithmetic of data, model and pipeline parallelism; AutoML and search budgets; and offline evaluation beyond one number: baselines, perturbation, invariance and directional tests, calibration (reliability diagrams, ECE, Platt and isotonic), confidence and slices with Simpson's paradox. The lessons use one invented running case, a course provider with an at-risk flag, a pass probability and a study assistant. The problems, questions and some cards keep an older setting, an exam-preparation platform with its own numbers.",
  "sources": [
    {
      "label": "DMLS (Huyen 2022) ch.6, Model Development and Offline Evaluation (ch.5 in the 2021 early release)",
      "url": ""
    },
    {
      "label": "Huyen — DMLS book repository and chapter summaries",
      "url": "https://github.com/chiphuyen/dmls-book/blob/main/summary.md"
    },
    {
      "label": "Stanford CS329S Machine Learning Systems Design (Winter 2022) — syllabus, notes and slides",
      "url": "https://stanford-cs329s.github.io/syllabus.html"
    },
    {
      "label": "Zinkevich — Rules of Machine Learning: Best Practices for ML Engineering",
      "url": "https://developers.google.com/machine-learning/guides/rules-of-ml"
    },
    {
      "label": "Guo, Pleiss, Sun & Weinberger (ICML 2017) — On Calibration of Modern Neural Networks",
      "url": "https://arxiv.org/abs/1706.04599"
    },
    {
      "label": "scikit-learn user guide — Probability calibration",
      "url": "https://scikit-learn.org/stable/modules/calibration.html"
    },
    {
      "label": "Ribeiro, Wu, Guestrin & Singh (ACL 2020) — Beyond Accuracy: Behavioral Testing of NLP Models with CheckList",
      "url": "https://arxiv.org/abs/2005.04118"
    },
    {
      "label": "Bergstra & Bengio (JMLR 2012) — Random Search for Hyper-Parameter Optimization",
      "url": "https://www.jmlr.org/papers/v13/bergstra12a.html"
    },
    {
      "label": "Cawley & Talbot (JMLR 2010) — On Over-fitting in Model Selection and Subsequent Selection Bias in Performance Evaluation",
      "url": "https://jmlr.org/papers/v11/cawley10a.html"
    },
    {
      "label": "Rajbhandari, Rasley, Ruwase & He (2019) — ZeRO: Memory Optimizations Toward Training Trillion Parameter Models",
      "url": "https://arxiv.org/abs/1910.02054"
    },
    {
      "label": "Chung, Kraska, Polyzotis, Tae & Whang (2018) — Automated Data Slicing for Model Validation",
      "url": "https://arxiv.org/abs/1807.06068"
    }
  ],
  "lessons": [
    {
      "id": "asd-modeling-1",
      "title": "Model selection: six tips tested, the best of many models, and nested validation",
      "minutes": 50,
      "links": [
        {
          "label": "DMLS (Huyen 2022) ch.6, section Evaluating ML Models (six tips) and the part on the four phases of ML model development",
          "url": ""
        },
        {
          "label": "Zinkevich, Rules of Machine Learning",
          "url": "https://developers.google.com/machine-learning/guides/rules-of-ml"
        },
        {
          "label": "Cawley & Talbot (JMLR 2010), On Over-fitting in Model Selection and Subsequent Selection Bias in Performance Evaluation",
          "url": "https://jmlr.org/papers/v11/cawley10a.html"
        },
        {
          "label": "Varma & Simon (2006), Bias in error estimation when using cross-validation for model selection",
          "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC1397873/"
        },
        {
          "label": "Viering & Loog (2021), The Shape of Learning Curves: a Review",
          "url": "https://arxiv.org/abs/2103.10948"
        },
        {
          "label": "McElfresh et al. (2023), When Do Neural Nets Outperform Boosted Trees on Tabular Data?",
          "url": "https://arxiv.org/abs/2305.02997"
        },
        {
          "label": "Erickson et al. (2025), TabArena: A Living Benchmark for Machine Learning on Tabular Data",
          "url": "https://arxiv.org/abs/2506.16791"
        },
        {
          "label": "Hegselmann et al. (2022), TabLLM: Few-shot Classification of Tabular Data with Large Language Models",
          "url": "https://arxiv.org/abs/2210.10723"
        },
        {
          "label": "Melis, Dyer & Blunsom (2017), On the State of the Art of Evaluation in Neural Language Models",
          "url": "https://arxiv.org/abs/1707.05589"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>What is chosen: a procedure with features, search and refit, and not a bare model.</li><li>Huyen's six tips, each with the case in which it misleads.</li><li>Learning curves $a+b\\,n^{-c}$: a crossing worked out, with the error of the extrapolation.</li><li>Why the best of $k$ validation scores is too high, proved without assumptions on independence; how much of a search is gain and how much is illusion.</li><li>Nested validation: what it estimates, what it costs, when to skip it.</li><li>The four phases with a condition for leaving each, and the cases in which a hosted language model is the first baseline.</li></ul><h3>Key ideas</h3><ul><li><strong>Two losses of selection.</strong> $\\mathbb E[\\mu_{\\hat\\imath}]\\le\\max_i\\mu_i\\le\\mathbb E[X_{\\hat\\imath}]$. The number you report is too high, and the model you picked is on average not the best one.</li><li><strong>Common noise cancels.</strong> Only the part of the validation noise that differs between the models can flatter the winner.</li><li><strong>The ratio does not depend on the number of trials.</strong> In the normal case optimism to true gain is $\\sigma^2/\\tau^2$. Better validation changes the ratio; more trials do not.</li><li><strong>Simple means three things:</strong> easy to start, easy to explain, easy to run. A prompt to a hosted model is only the first.</li></ul><h3>Running case</h3><p>For the at-risk flag, a rule, a logistic regression and boosted trees compete under a budget and a margin that were written down before the comparison. For sorting forum posts, a hosted model costs a few dollars a week and is the baseline. For the flag it is not: tabular input, thousands of labels, private data.</p><h3>Predict before you read</h3><ol><li>Fifty useless classifiers are tried on 120 rows with coin-flip labels. What is the best cross-validated accuracy, on average?</li><li>You raise the number of trials from 50 to 500. How much of the additional improvement on the validation set is real, if noise and true differences are of equal size?</li><li>Each outer fold of a nested validation chose a different configuration. Is something wrong?</li></ol><h3>Leave with</h3><p>Compare procedures under stated budgets, judge the winner on data the search has not seen, and write down before the comparison which margin would justify the more complex candidate.</p><h3>Equity-QR angle</h3><p>You know the best of many trials from strategy research. What may be new is the decomposition into gain and optimism: it says when to stop searching for signals and improve the evaluation instead. The learning curve transfers less well. A few more years of returns do not come from the same process, so the axis \"number of rows\" promises more than it can keep, while a new term of students is much closer to a real new sample.</p>"
    },
    {
      "id": "asd-modeling-2",
      "title": "Ensembles: what combining models buys, and what correlation takes away",
      "minutes": 50,
      "links": [
        {
          "label": "DMLS (Huyen 2022) ch.6, section Ensembles (Bagging, Boosting, Stacking)",
          "url": ""
        },
        {
          "label": "Breiman (1994), Bagging Predictors",
          "url": "https://www.stat.berkeley.edu/~breiman/bagging.pdf"
        },
        {
          "label": "Krogh & Vedelsby (NIPS 1994), Neural Network Ensembles, Cross Validation, and Active Learning",
          "url": "https://papers.nips.cc/paper_files/paper/1994/hash/b8c37e33defde51cf91e1e03e51657da-Abstract.html"
        },
        {
          "label": "Wood et al. (2023), A Unified Theory of Diversity in Ensemble Learning",
          "url": "https://arxiv.org/abs/2301.03962"
        },
        {
          "label": "scikit-learn user guide, Ensembles",
          "url": "https://scikit-learn.org/stable/modules/ensemble.html"
        },
        {
          "label": "Erickson et al. (2025), TabArena: A Living Benchmark for Machine Learning on Tabular Data",
          "url": "https://arxiv.org/abs/2506.16791"
        },
        {
          "label": "Zinkevich, Rules of Machine Learning",
          "url": "https://developers.google.com/machine-learning/guides/rules-of-ml"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Majority votes: why they work with independent errors, why pairwise uncorrelated errors are not enough, and why a vote can be worse than one voter.</li><li>The variance of an average with correlated errors; when a worse model still helps.</li><li>The ambiguity decomposition: ensemble error = average error − disagreement.</li><li>Bagging, random forests and boosting: which part of the error each one attacks, with our own runs.</li><li>Stacking on out-of-fold predictions, and what happens without them.</li><li>What an ensemble costs in operation, and the cheaper alternative.</li></ul><h3>Key ideas</h3><ul><li><strong>The floor.</strong> $\\rho\\sigma^2+(1-\\rho)\\sigma^2/M$ with $\\rho$ measured on the errors. With $\\rho=0.95$ even many members save at most 5%.</li><li><strong>Hard cases are hard for everybody.</strong> With many voters the accuracy tends to the share of cases on which a voter is right more often than not.</li><li><strong>The entry test.</strong> A model with larger error deserves some weight exactly if its correlation is below the ratio of the error sizes.</li><li><strong>Bagging cannot replace data.</strong> It removes the variance due to resampling and leaves the variance due to having this training set.</li></ul><h3>Running case</h3><p>A stack of three models finds 3 more failing students per term than boosted trees alone, with a standard error of 2.5 and a day of work a month. The provider keeps the single model and gives it the new information as a feature.</p><h3>Predict before you read</h3><ol><li>Three classifiers are each 70% accurate and pairwise uncorrelated. Between which values can the accuracy of their vote lie?</li><li>Model 2 has a 25% larger error than model 1. Below which correlation is it still useful?</li><li>A full tree, a regression and boosted trees are stacked, with weights fitted on the training predictions. Who gets the weight?</li></ol><h3>Leave with</h3><p>An ensemble is worth what its members disagree about, measured on their errors. Ask for the correlation, the gain with its standard error, and the owner of the second pipeline, in this order.</p><h3>Equity-QR angle</h3><p>Combining signals is the same mathematics, and the entry test is the familiar one: a weaker signal is added if its correlation is low enough. Two points deserve attention on the desk. Averaging models that share a data vendor and a universe leaves the shared error in place, whatever the count. And the hard cases of returns are not constant in time: the correlation of model errors tends to rise in just those weeks when you count on the diversification.</p>"
    },
    {
      "id": "asd-modeling-3",
      "title": "Experiment tracking, run-to-run spread and debugging",
      "minutes": 22,
      "links": [
        {
          "label": "DMLS (Huyen 2022) ch.6, section Experiment Tracking and Versioning (the debugging part of this lesson is not in the book)",
          "url": ""
        },
        {
          "label": "Karpathy (2019), A Recipe for Training Neural Networks",
          "url": "https://karpathy.github.io/2019/04/25/recipe/"
        },
        {
          "label": "Bouthillier et al. (2021), Accounting for Variance in Machine Learning Benchmarks",
          "url": "https://arxiv.org/abs/2103.03098"
        },
        {
          "label": "PyTorch documentation, Reproducibility",
          "url": "https://docs.pytorch.org/docs/stable/notes/randomness.html"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Watching a run while it trains, and recording it so that it can be repeated: two jobs, two lists.</li><li>What \"reproducible\" can mean, in three grades.</li><li>Run-to-run spread, worked out: how many seeds, and what seeds cannot tell.</li><li>An order for debugging a model that trains without an error message and is still wrong.</li></ul>\n<h3>Key ideas</h3>\n<p><strong>The record of a run.</strong> A run is one execution of the training script. Its record must answer a single question in half a year: <em>could I start this again, and what would I compare it with?</em></p>\n<table><thead><tr><th>Item</th><th>What to store</th><th>What goes wrong without it</th></tr></thead><tbody>\n<tr><td>Code</td><td>Commit; refuse to start if there are uncommitted changes</td><td>The \"too small to commit\" change that made the difference</td></tr>\n<tr><td>Data</td><td>Snapshot name, row count, content hash, cut-off date, the split itself</td><td>A backfill changes last year's features; two runs are compared on different students</td></tr>\n<tr><td>Settings</td><td>The complete resolved configuration, defaults included, and the seed</td><td>A library update changes a default that nobody wrote down</td></tr>\n<tr><td>Environment</td><td>Lock file or image digest, hardware type</td><td>Same code, other numbers</td></tr>\n<tr><td>Purpose</td><td>One sentence before the run: what is changed, what is expected</td><td>200 runs, and nobody knows which question they answered</td></tr>\n<tr><td>Result</td><td>Metrics on each split, <em>predictions for each validation row</em>, model file</td><td>No paired comparison is possible later</td></tr>\n</tbody></table>\n<p>The stored predictions are the item most often forgotten and the most useful. With them you can compute a new metric, a slice or a paired interval next year without training again. Failed and abandoned runs stay in the log: the number of trials is needed to judge the winner (<a href=\"#/m/asd-modeling/learn/0\">the best of k models</a>).</p>\n<p>A tool such as MLflow or Weights &amp; Biases makes this comfortable, and for one or two people an append-only table and a folder per run do the same job. How code, data, model and served prediction point to each other in operation is the subject of <a href=\"#/m/asd-infra-people/learn/3\">versioning and provenance</a>. Here we stay with the experiment.</p>\n<p><strong>Three grades of reproducibility.</strong></p>\n<ul><li><em>Same bits.</em> Same machine, same versions, fixed seeds, deterministic operations. The PyTorch documentation (version 2.16, read on 27 December 2026) promises identical results neither across releases or platforms nor between CPU and GPU, even with equal seeds, and notes that deterministic operations are often slower. Useful while you look for a bug.</li><li><em>Same number within the spread.</em> A fresh run lands within the known run-to-run variation. This is the standard to demand of a model in use.</li><li><em>Same conclusion.</em> Another split, another term, and the better model is still better. This is what a decision needs, and no log file provides it.</li></ul>\n<p>Sometimes the first two are impossible, because a student asked for deletion and the snapshot was changed. Then the record explains the old result, and the report says that it cannot be recomputed.</p>\n<p><strong>What to watch during training.</strong> Loss on training and validation data in one plot; the metric you will decide on; learning rate and gradient size for networks; rows or tokens per second; memory. Few curves that somebody looks at are better than forty. For the reading of these curves in fine-tuning, see <a href=\"#/m/agt-finetune/learn/4\">when training goes wrong</a>.</p>\n<h3>Worked example: is 0.003 an improvement?</h3>\n<p>A network that reads weekly activity reaches a validation AUC of 0.803. With a new feature it reaches 0.806. Repeating a run with another seed changes the AUC with a standard deviation of $s=0.004$.</p>\n<ol><li><strong>One run each.</strong> The difference of two runs has a standard deviation of $\\sqrt2\\cdot0.004=0.0057$. The observed 0.003 is half of that. Nothing has been shown.</li>\n<li><strong>Five seeds each.</strong> The standard error of the difference of the means is $0.004\\sqrt{2/5}=0.0025$. A difference of 0.003 is 1.2 standard errors.</li>\n<li><strong>Enough seeds.</strong> To detect a true difference $\\delta$ with 80% probability in a two-sided 5% test, one needs about $n=2\\,(1.96+0.84)^2\\,s^2/\\delta^2$ seeds per variant. With $\\delta=0.003$ this is $2\\cdot7.85\\cdot1.78\\approx28$.</li>\n<li><strong>What the seeds do not see.</strong> All runs were scored on the same 3,000 validation students, 450 of them failing. For an AUC of 0.80 the sampling error of such a set is about 0.013 (Hanley–McNeil formula). If the errors of the two variants on it are correlated at 0.8, the difference has a standard error of $0.013\\sqrt{2(1-0.8)}=0.008$. More seeds do not reduce it by any amount.</li>\n<li><strong>The verdict.</strong> 28 seeds can show that the new feature is better <em>on these students</em>. For next term's students the uncertainty is 0.008, and 0.003 stays an open question. If the feature is cheap, keep it because it makes sense. Do not announce a gain.</li></ol>\n<p>Bouthillier et al. (2021) measured such parts on five tasks. Resampling the data was the largest source of variation, the initial weights usually contributed less than half as much variance, and the choice of settings was not negligible. Their advice fits a small budget: vary as many sources as possible at once (split, seed, order) in the runs you can afford, instead of the seed alone. And never report the best seed: the best of ten lies on average 1.54 standard deviations above the mean, here 0.006, for no reason at all.</p>\n<h3>A debugging order</h3>\n<p>Training code fails silently: a wrong join or a shifted label gives a slightly worse number and no exception. So check in an order in which each step trusts only the previous ones. The early steps are close to Karpathy's recipe (2019); the order for a table is ours.</p>\n<ol><li><strong>Look at rows.</strong> Print twenty rows exactly as the model receives them, with label and date. Recompute one feature by hand.</li>\n<li><strong>Predict the first loss.</strong> With 15% failures, a model that knows only the base rate has a log loss of $-(0.15\\ln0.15+0.85\\ln0.85)=0.423$. A network that starts at probability 0.5 shows $\\ln2=0.693$, so set its last bias to $\\ln(0.15/0.85)=-1.73$. If the first loss is something else, stop there.</li>\n<li><strong>Give it nothing.</strong> Replace all inputs by zeros, or shuffle the labels. The score must fall to that of the base rate. If it does not, information leaks.</li>\n<li><strong>Memorize a little.</strong> Twenty rows with a flexible model and no regularization must give a loss near zero. If not, the bug is in the code between input and loss.</li>\n<li><strong>Beat the simple model,</strong> then add one thing at a time, with a prediction of the effect before each run.</li>\n<li><strong>Only now tune.</strong> Search cannot repair a wrong label, but it can hide it.</li></ol>\n<h3>Predict before you read</h3><ol><li>Same commit, same settings, a month later: AUC 0.812 instead of 0.818. In which order do you check code, data, environment and seed?</li><li>A colleague fixes the seed \"so that the results are comparable\". What is gained and what is hidden?</li><li>Shuffled labels still give an AUC of 0.57 in cross-validation. What do you suspect?</li></ol>\n<h3>For the design document</h3><blockquote><p><strong>Experiments.</strong> One table <code>runs</code>, one folder per run with configuration, metrics and predictions. The script refuses to start with uncommitted code or without a sentence in \"purpose\". Seeds: five for networks; for boosted trees with row sampling also five. Known spread of the main metric: 0.004 over seeds, 0.008 for paired differences over students. Differences below 0.016 are written as \"not distinguishable\". Snapshots are kept for two years and purged after deletion requests; affected runs are marked \"documented, not repeatable\".</p></blockquote>\n<h3>Leave with</h3><p>Record a run so that a stranger can repeat it, keep the predictions of every row, and know your spread before you believe a gain. When the number is wrong, start at the rows and not at the settings.</p>\n<h3>Equity-QR angle</h3><p>A backtest needs the same record, with the vendor's data as of the date of the run. The equivalent of the seed is less obvious: rebalancing day, start month, tie-breaking in the ranking. Shifting the rebalancing day by one gives a free estimate of the spread, and results that do not survive the shift are common. The shuffled-label check carries over as well: permute returns across stocks within each date, and the strategy must earn nothing before costs.</p>"
    },
    {
      "id": "asd-modeling-4",
      "title": "Distributed training: data, model and pipeline parallelism, and the single card",
      "minutes": 22,
      "links": [
        {
          "label": "DMLS (Huyen 2022) ch.6, section Distributed Training (Data Parallelism, Model Parallelism)",
          "url": ""
        },
        {
          "label": "Hugging Face Transformers documentation, Parallelism methods",
          "url": "https://huggingface.co/docs/transformers/main/en/perf_train_gpu_many"
        },
        {
          "label": "Huang et al. (2018), GPipe: Efficient Training of Giant Neural Networks using Pipeline Parallelism",
          "url": "https://arxiv.org/abs/1811.06965"
        },
        {
          "label": "Goyal et al. (2017), Accurate, Large Minibatch SGD: Training ImageNet in 1 Hour",
          "url": "https://arxiv.org/abs/1706.02677"
        },
        {
          "label": "Additional: Rajbhandari et al. (2019), ZeRO: Memory Optimizations Toward Training Trillion Parameter Models",
          "url": "https://arxiv.org/abs/1910.02054"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Three ways to divide the training of a network: by rows, by layers, inside a layer.</li><li>What each one costs: moving gradients, waiting, moving activations.</li><li>A speed-up worked out for four cards, with a result that is slower than one card.</li><li>What matters if you fine-tune on a single card.</li></ul>\n<h3>Key ideas</h3>\n<p><strong>First ask which limit you hit.</strong> There are two different reasons to use several devices. The model does not <em>fit</em>, or it fits and the training takes <em>too long</em>. The remedies differ, and buying the wrong one is expensive. For a model that does fit on one card, the current guide of the Transformers library (read on 27 December 2026) recommends data parallelism, and the other methods only when it does not fit or when many machines are used.</p>\n<p><strong>Data parallelism: divide the rows.</strong> Each of $N$ devices holds the full model and processes $1/N$ of the batch. Then the gradients are averaged and every device takes the same step. If all shares have the same size and no layer looks across rows (as batch normalization does), the average is exactly the gradient of the whole batch. So four devices with 8 rows each take the same step as one device with 32 rows. Two versions exist. In the <em>synchronous</em> one all wait for the slowest device in every step. In the <em>asynchronous</em> one nobody waits, and gradients arrive that were computed with outdated weights. The synchronous version is the usual one for networks today.</p>\n<p>The cost is communication. With the common ring scheme each device sends about $2\\frac{N-1}{N}G$ bytes per step, where $G$ is the size of the gradient. This hardly grows with $N$. It depends on the number of <em>trained</em> parameters and on the speed of the connection.</p>\n<p><strong>More devices mean another experiment.</strong> If you keep 32 rows per device and go from one to four, the batch is 128. There are four times fewer steps per pass through the data, so the learning rate has to change. Goyal et al. (2017) multiplied it by the same factor, with a slow start, and trained ResNet-50 on 256 GPUs with batches of 8,192 images in one hour without loss of accuracy; above that size the accuracy fell. That is evidence for one kind of model. Record batch size and device count as settings of the run.</p>\n<p><strong>Pipeline parallelism: divide the layers.</strong> Device 1 holds the first quarter of the layers, device 2 the second, and so on. Done naively, one device works while three wait: more memory, no speed. The remedy is to cut the batch into $m$ small pieces that follow each other as on an assembly line. With $k$ stages of equal length, a pass takes $m+k-1$ time slots instead of $mk$, so</p>\n$$\\text{speed-up}=\\frac{mk}{m+k-1},\\qquad \\text{idle share}=\\frac{k-1}{m+k-1}.$$\n<p>For $k=4$ and $m=8$: a speed-up of $32/11=2.9$, and 27% of the device time is spent waiting. One can compare the formula with a published measurement. For $m=32$ it gives 1.94, 3.66 and 6.56 for 2, 4 and 8 stages. Huang et al. (GPipe, 2018) report 1.8, 3.4 and 6.3 for a transformer, close to it (throughput relative to two stages with an undivided batch, which works like one device). For an image network with unequal stages they measured 1.21, 1.84 and 3.48. The slowest stage sets the pace, and the formula assumes that there is none.</p>\n<p><strong>Tensor parallelism: divide a layer.</strong> A large matrix is cut into blocks, each device multiplies its block, and the parts are put together. Devices exchange data inside every layer, so this needs very fast connections, usually within one machine. <strong>Sharding</strong> (ZeRO, and FSDP in PyTorch) is a relative of data parallelism: rows are divided, and the optimizer state, the gradients and finally the weights are also spread over the devices instead of being copied $N$ times. Large trainings combine all of these.</p>\n<h3>Worked example: four cards instead of one</h3>\n<p>One training step on one card takes 1.6 s for a batch of 32. We spread the same batch over four cards, so the computing takes 0.4 s. Assume that the gradients are sent after the computing. (In practice sending overlaps with it, so this is a cautious estimate.) All speeds are assumptions for the example.</p>\n<table><thead><tr><th>Case</th><th>Trained values</th><th>Sent per card, $2\\cdot\\frac34\\cdot G$</th><th>Connection</th><th>Sending</th><th>Step</th><th>Speed-up</th></tr></thead><tbody>\n<tr><td>A. All weights, one machine</td><td>1 billion at 2 bytes, $G=2$ GB</td><td>3 GB</td><td>25 GB/s</td><td>0.12 s</td><td>0.52 s</td><td>3.1</td></tr>\n<tr><td>B. All weights, four machines</td><td>the same</td><td>3 GB</td><td>1.25 GB/s (10 Gbit network)</td><td>2.4 s</td><td>2.8 s</td><td>0.57</td></tr>\n<tr><td>C. LoRA, four machines</td><td>20 million at 4 bytes, $G=0.08$ GB</td><td>0.12 GB</td><td>1.25 GB/s</td><td>0.10 s</td><td>0.50 s</td><td>3.2</td></tr>\n</tbody></table>\n<ol><li><strong>Case B is slower than one card.</strong> Four times the hardware, and each step takes 75% longer. The network is the bottleneck and not the cards.</li>\n<li><strong>Case C repairs it without a faster network.</strong> Only the adapters are trained, so only they travel, 25 times fewer bytes.</li>\n<li><strong>What cannot be divided sets a limit.</strong> If 10% of the original 1.6 s is spent on reading data in one process, then four cards reach at most $1/(0.1+0.9/4)=3.1$ and eight at most 4.7, before any sending (Amdahl's law).</li>\n<li><strong>Faster is not cheaper.</strong> A speed-up of 3.2 on four rented cards uses $4/3.2=1.24$ times the card hours of one card (with the unrounded figures). You pay 24% more to wait a third of the time.</li></ol>\n<p>The useful habit is to write down three numbers before renting anything: seconds of computing per step, bytes sent per step, bytes per second of the connection.</p>\n<h3>What matters on a single card</h3>\n<p>The provider fine-tunes a small open model for tagging questions, on one card with 12 GB. None of the schemes above applies. The question is what fits and how to use the time.</p>\n<ul><li><strong>Fit by training less.</strong> Gradients and optimizer states exist only for trained values. LoRA on a 4-bit base removes nearly all of them. The sums are in <a href=\"#/m/asd-finetune-data/learn/1\">memory bottlenecks</a>, and a full budget for a 12 GB card is in <a href=\"#/m/agt-finetune/learn/3\">LoRA and QLoRA</a>.</li>\n<li><strong>Gradient accumulation is data parallelism in time.</strong> Process four batches of 8 one after the other, add up the gradients, take one step. The step is that of a batch of 32, by the same argument as above, with the memory of 8. If the rows have different numbers of tokens, divide by the total number of tokens and not batch by batch, or short batches get too much weight.</li>\n<li><strong>Gradient checkpointing</strong> keeps few intermediate results and recomputes the rest, at the price of roughly one extra forward pass per step. On a small card it is often what makes long texts possible.</li>\n<li><strong>Keep the card busy.</strong> If its utilization moves between 100% and 0%, it is waiting for data. Tokenize in advance and sort texts by length, so that little padding is computed.</li>\n<li><strong>Use a second card for a second experiment.</strong> With two cards and a model that fits on one, two independent runs have a perfect speed-up of 2 and no communication. The same holds for tuning, seeds and folds.</li></ul>\n<h3>Predict before you read</h3><ol><li>A job runs on one card at full use. You add three cards in three other machines on an ordinary network and train all weights. Faster or slower?</li><li>Why does a pipeline over four devices with a single batch save no time, although each device does only a quarter of the work?</li><li>You double the number of cards and keep the rows per card. Which settings of the experiment have changed?</li></ol>\n<h3>For the design document</h3><blockquote><p><strong>Training hardware.</strong> At-risk flag: processor only, 4 minutes a night. Tagging model: one 12 GB card, LoRA on a 4-bit base, batch 2 with 8 accumulation steps (effective batch 16), about 3 hours a run. No distributed training. We reconsider if one run takes longer than a night. First step then: a rented larger single card. Second: four cards in <em>one</em> machine with data parallelism, after an estimate of the bytes per step. The effective batch and the device count are stored with each run.</p></blockquote>\n<h3>Leave with</h3><p>Divide rows for speed, layers or matrices for size, and estimate the sending before you add devices. On one card, train fewer values, accumulate gradients, and keep the card fed.</p>\n<h3>Equity-QR angle</h3><p>Return models fit on one device, and the parallelism of research is the easy kind: independent backtests, dates or folds, with nothing to send between them. Amdahl's law is what you will meet there. If each of 200 workers first loads the same panel from one disk, the loading decides, and the remedy is a shared file in memory and not more workers. The other schemes are for reading: a training report of a large language model names them in its first pages.</p>"
    },
    {
      "id": "asd-modeling-5",
      "title": "AutoML: search budgets, random against grid, and over-tuning",
      "minutes": 22,
      "links": [
        {
          "label": "DMLS (Huyen 2022) ch.6, section AutoML (Soft AutoML: Hyperparameter Tuning; Hard AutoML: Architecture search and learned optimizer)",
          "url": ""
        },
        {
          "label": "Bergstra & Bengio (JMLR 2012), Random Search for Hyper-Parameter Optimization",
          "url": "https://www.jmlr.org/papers/v13/bergstra12a.html"
        },
        {
          "label": "Li et al. (JMLR 2018), Hyperband: A Novel Bandit-Based Approach to Hyperparameter Optimization",
          "url": "https://arxiv.org/abs/1603.06560"
        },
        {
          "label": "Schneider, Bischl & Feurer (AutoML 2025), Overtuning in Hyperparameter Optimization",
          "url": "https://arxiv.org/abs/2506.19540"
        },
        {
          "label": "Additional: Hutter, Kotthoff & Vanschoren (eds.), AutoML: Methods, Systems, Challenges (free book, ch.1)",
          "url": "https://www.automl.org/book/"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Three questions behind every tuning tool: which space, which way through it, how much effort per configuration.</li><li>Random against grid search, worked out; the budget of successive halving.</li><li>Over-tuning: how often more search made things worse, and what reduces it.</li><li>Architecture search and learned optimizers: what to know about them.</li><li>A plan for a small team.</li></ul>\n<h3>Key ideas</h3>\n<p><strong>A hyperparameter is what training does not choose:</strong> tree depth, learning rate, number of features, and also the training window or the prompt. Huyen separates <em>soft</em> AutoML, the tuning of such settings, from <em>hard</em> AutoML, the search for architectures and optimizers. You will do the first weekly and the second probably never.</p>\n<p><strong>The space matters more than the algorithm.</strong> Search rates and penalties on a logarithmic scale: between $0.001$ and $1$, a uniform draw falls above $0.1$ in 90% of the cases. Tie settings that depend on each other; for boosting, fix a small learning rate and let early stopping choose the number of trees. Put the library's default in as the first trial. If the best value lies at the edge of the range, the range was wrong.</p>\n<p><strong>Random beats grid, for one reason.</strong> Usually a few settings matter, and nobody knows in advance which. A grid repeats the same few values of the important setting again and again; random trials take a new value every time. Bergstra and Bengio (2012) found this pattern for neural networks: for most data sets only a few settings mattered, and not the same ones each time. <strong>Bayesian optimization</strong> goes one step further. It fits a model to the finished trials and proposes the next one where that model is good or uncertain. It pays when a trial takes hours. When a trial takes seconds, random search with more trials is simpler and runs in parallel.</p>\n<p><strong>Successive halving spends little on bad configurations.</strong> Start many with a small effort (few epochs, few trees, a part of the rows), keep the best quarter, give them four times the effort, and repeat. Hyperband runs several such rounds with different starting efforts, since nobody knows how small the first effort may be. The assumption is that the early ranking resembles the final one. It fails for a small learning rate, which looks bad early and wins late.</p>\n<h3>Worked example: 81 trials for the at-risk trees</h3>\n<p>Four settings are tuned. Suppose, unknown to us, that only two matter: the learning rate must hit a window that covers 20% of its (logarithmic) range, and the depth a window that covers 30%. The windows can lie anywhere.</p>\n<ol><li><strong>Random search.</strong> One trial hits both windows with probability $0.2\\cdot0.3=0.06$. At least one of 81 does so with probability $1-0.94^{81}=0.993$. After 20 trials it is already 0.71, after 49 trials 0.95. The two useless settings do not matter at all.</li>\n<li><strong>Grid.</strong> 81 trials are $3^4$, three values per setting, placed at $\\frac16,\\frac12,\\frac56$ of the range. The learning rate is tried at only three places. A window of width 0.2 at a random position contains one of them with probability 0.67, and a window of width 0.3 with probability 0.90. Both together: 0.60. In 40% of the cases the grid never finds the good region, with the same effort.</li>\n<li><strong>Successive halving.</strong> 64 configurations start with $\\frac1{64}$ of a full training. Then 16 get $\\frac1{16}$, 4 get $\\frac14$, and 1 gets everything. Each round costs $64\\cdot\\frac1{64}=1$ full training, together 4 instead of 64.</li>\n<li><strong>What the savings cost.</strong> We simulated it. True qualities are normal draws, and the ranking after the three cut rounds correlates with the truth at 0.5, 0.8 and 0.95. The survivor is on average 2.11 standard deviations above the mean. Full training of all 64, with exact measurement, gives 2.34 for 16 times the effort. Four full trainings of random configurations give 1.03. If the first round is nearly useless, with a correlation of 0.2 (and then 0.6 and 0.95), the result falls to 1.77.</li></ol>\n<p>So halving is a very good bargain if the early signal is moderately informative. Test this once: train ten configurations fully and compare their early ranks with the final ones.</p>\n<h3>Over-tuning</h3>\n<p>Each trial is another chance for luck on the validation data. In <a href=\"#/m/asd-modeling/learn/0\">model selection</a> we derived that optimism and true gain of a search stand in the ratio $\\sigma^2/\\tau^2$, validation noise to true spread. With $\\sigma=0.006$ and $\\tau=0.004$ in AUC, going from 50 to 500 trials raises the best validation score by 0.0057, of which 0.0017 is real.</p>\n<p>Can more search make the chosen model <em>worse</em>? Yes. Schneider, Bischl and Feurer (2025) call it overtuning and re-analyzed large collections of tuning runs. In about 60% of the runs it did not occur, and mostly it was mild. In about 10% of the runs the final choice generalized worse than the default or the first configuration tried. It was more frequent with small data sets and a single validation split. More careful validation (repeated cross-validation) reduced it clearly.</p>\n<p>Therefore:</p>\n<ul><li>Spend on validation before you spend on trials. Five folds with 40 trials are a better use of 200 fits than one split with 200 trials when data are few.</li>\n<li>Take the default unless the winner beats it by more than the paired standard error. Among configurations that are level, take the one that is simpler or lies in the middle of a good region.</li>\n<li>Choose with log loss, even if you report recall at 120 calls. The same study found it generally more robust than accuracy and AUC as a target for tuning, and it uses all students instead of those near the cut.</li>\n<li>Judge the final choice on a later term that the search did not see.</li></ul>\n<p><strong>Prompts are hyperparameters.</strong> Thirty wordings tested on the same 100 questions are a search with a noisy validation set: at 80% correct answers, one score has a standard error of 4 points. A coding agent that changes the script and starts it again until the number improves is a search as well, in a space without limits. Let it write every trial to the log, and keep the final test out of its reach.</p>\n<p><strong>Hard AutoML, for recognition.</strong> Architecture search needs a space of building blocks, a cheap estimate of the quality of a candidate, and a strategy such as evolution or reinforcement learning. Learned optimizers replace the update rule by a trained network. Both are expensive to develop, and most teams meet only the results, as ready-made models. For tables, the useful form of automation is another one: libraries that train several model families with sound defaults and combine them. Take one as a <em>benchmark</em>. If it beats your model clearly after an hour, find out why before you tune further.</p>\n<h3>Predict before you read</h3><ol><li>You have 81 trials and four settings. How many different learning rates does a grid test, and how many does random search?</li><li>Halving with 64 configurations and a factor of 4: how many full trainings does it cost in total?</li><li>Your best configuration has the largest allowed depth and the smallest allowed learning rate. What is the next step?</li></ol>\n<h3>For the design document</h3><blockquote><p><strong>Tuning of the flag.</strong> Trees: learning rate fixed at 0.05, early stopping on validation log loss. Tuned by random search, default as trial 1: number of leaves (8–128, log scale), minimum students per leaf (10–200, log scale), share of features per tree (0.3–1), L2 penalty (0.01–10, log scale). 60 trials, validated on terms 4 and 5, about 20 minutes. The default stays unless the winner is better by more than one paired standard error over courses. Final number from term 6, looked at once. The search is repeated once a year; the monthly refit keeps the settings.</p></blockquote>\n<h3>Leave with</h3><p>Choose the space with care, search it at random or adaptively, stop early where early ranks are informative, and put the next hour into better validation instead of more trials.</p>\n<h3>Equity-QR angle</h3><p>Tuning a signal on a backtest is the case with the largest $\\sigma^2/\\tau^2$: few independent periods, small true differences between parameter values. That argues for fixing parameters in advance or averaging over a plausible range, for example lookbacks of 6, 9 and 12 months, instead of choosing the best one. Early stopping of trials has a trap of its own there, because \"a part of the data\" means a part of history, and the ranking in one regime says little about the next.</p>"
    },
    {
      "id": "asd-modeling-6",
      "title": "Baselines and behavioral tests",
      "minutes": 50,
      "links": [
        {
          "label": "Huyen, Designing Machine Learning Systems, ch. 6 Model Development and Offline Evaluation: sections Baselines, Perturbation Tests, Invariance Tests, Directional Expectation Tests",
          "url": ""
        },
        {
          "label": "Ribeiro, Wu, Guestrin & Singh (ACL 2020), Beyond Accuracy: Behavioral Testing of NLP Models with CheckList",
          "url": "https://arxiv.org/abs/2005.04118"
        },
        {
          "label": "Ferrari Dacrema, Cremonesi & Jannach (RecSys 2019), Are We Really Making Much Progress?",
          "url": "https://arxiv.org/abs/1907.06902"
        },
        {
          "label": "Sclar et al. (ICLR 2024), Quantifying Language Models' Sensitivity to Spurious Features in Prompt Design",
          "url": "https://arxiv.org/abs/2310.11324"
        },
        {
          "label": "Sharma et al. (ICLR 2024), Towards Understanding Sycophancy in Language Models",
          "url": "https://arxiv.org/abs/2310.13548"
        },
        {
          "label": "scikit-learn example: monotonic constraints",
          "url": "https://scikit-learn.org/stable/auto_examples/ensemble/plot_monotonic_constraints.html"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Five baselines on one intake of students: random, zero rule, heuristic, tutors, present solution. A sixth row shows what perfect knowledge could reach.</li><li>Why methods must be compared at the same number of flags, and how to test the difference on the same students.</li><li>Perturbation, invariance and directional tests: what is changed, what should happen, which of them need labels.</li><li>How many tests, how many cases, and how many false alarms.</li><li>CheckList, and the same ideas for an assistant that does not answer the same way twice.</li></ul><h3>Key ideas</h3><ul><li><strong>F1 rewards flagging more.</strong> A random rule that flags a share $r$ has $F_1=2\\pi r/(\\pi+r)$, which is largest when everybody is flagged. At a fixed number of flags, precision, recall, F1 and accuracy all rank by the number of hits.</li><li><strong>A short list is fragile.</strong> Losing the activity log of 5% of 2,000 students creates 100 false worst cases for 120 places.</li><li><strong>Tests without labels check consistency.</strong> A model that gives everybody the same risk passes all of them.</li><li><strong>An expectation can be wrong.</strong> More practice exams may truly go with a higher risk, because those who fail take more.</li><li><strong>Rephrasing against chance.</strong> For pass probabilities $p$ and $q$ in two wordings, the disagreement between them exceeds the average disagreement within each by exactly $(p-q)^2$.</li></ul><h3>Running case</h3><p>On an untouched intake, 120 calls reach 23 failing students at random, 51 with a login rule, 66 with a three-feature regression and 70 with boosted trees. The last difference is not evidence, so the regression ships. The assistant gets a table of capabilities and kinds of test that runs at each change of prompt or model.</p><h3>Predict before you read</h3><ol><li>Failures are 19% and a model that flags 120 of 2,000 students has $F_1=0.28$. What is the F1 of flagging everybody?</li><li>Twelve tests each give a false alarm with probability 5%. How often does the suite sound although nothing is wrong?</li><li>An assistant's verdict changes for 11% of the questions when they are rephrased. What else do you need to know?</li></ol><h3>Leave with</h3><p>Report hits at the real capacity next to the best simple rule. Then state in advance what must not change and what must, and test it on real inputs.</p><h3>Equity-QR angle</h3><p>The baseline is the benchmark and the known factors, and the fixed list length is the fixed gross exposure: compare signals at equal risk, not each at its own. Perturbation is the test of stale prices and late fundamentals. The difference is that a backtest usually has the outcome for every name, while here an earlier rule has changed the outcomes of those it flagged.</p>"
    },
    {
      "id": "asd-modeling-7",
      "title": "Calibration, confidence and slices",
      "minutes": 50,
      "links": [
        {
          "label": "Huyen, Designing Machine Learning Systems, ch. 6 Model Development and Offline Evaluation: sections Model Calibration, Confidence Measurement, Slice-based Evaluation",
          "url": ""
        },
        {
          "label": "Guo, Pleiss, Sun & Weinberger (ICML 2017), On Calibration of Modern Neural Networks",
          "url": "https://arxiv.org/abs/1706.04599"
        },
        {
          "label": "Minderer et al. (NeurIPS 2021), Revisiting the Calibration of Modern Neural Networks",
          "url": "https://arxiv.org/abs/2106.07998"
        },
        {
          "label": "Kumar, Liang & Ma (NeurIPS 2019), Verified Uncertainty Calibration",
          "url": "https://arxiv.org/abs/1909.10155"
        },
        {
          "label": "scikit-learn user guide, Probability calibration",
          "url": "https://scikit-learn.org/stable/modules/calibration.html"
        },
        {
          "label": "ffrench-Constant et al. (2026), ConfidenceBench: confidence calibration in language models",
          "url": "https://arxiv.org/abs/2607.20526"
        },
        {
          "label": "Jones et al. (ICLR 2021), Selective Classification Can Magnify Disparities Across Groups",
          "url": "https://arxiv.org/abs/2010.14134"
        },
        {
          "label": "Chung et al. (2018), Automated Data Slicing for Model Validation (Slice Finder)",
          "url": "https://arxiv.org/abs/1807.06068"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>When only the order of scores matters, and when the number does. The reliability diagram with a range for chance.</li><li>The Brier score as reliability, resolution and uncertainty, proved, with the extra terms for bins.</li><li>The expected calibration error: too high from noise, too low from grouping, and an unbiased version for squares.</li><li>Platt, temperature and isotonic: what each can repair, and with how many cases.</li><li>Stated confidence of language models, when to refer a question to a person, and slices: multiple testing and Simpson's paradox.</li></ul><h3>Key ideas</h3><ul><li><strong>Calibration is not skill.</strong> Always saying the base rate is calibrated. In $\\mathbb E(S-Y)^2=\\text{rel}-\\text{res}+\\pi(1-\\pi)$, recalibration removes the first term and cannot raise the second.</li><li><strong>A perfect model has a positive ECE.</strong> With ten bins, about $0.05$ on 200 students and $0.017$ on 2,000 in our simulation. Print that value next to yours.</li><li><strong>Repair needs data.</strong> With 100 cases both Platt and isotonic made our scores worse than leaving them alone.</li><li><strong>Calibrated in total, wrong in each half.</strong> At a score of 28%, day students fail at 22% and evening students at 42%.</li><li><strong>Abstention changes the mix.</strong> A version can be worse on easy and on hard questions and better on the ones it chose to answer.</li></ul><h3>Running case</h3><p>The flag's highest group is told 72% and fails at 58%, on an intake where nobody was called. The assistant's stated 78% is right in 66% of the cases, so referrals to a tutor use the observed rates. A new version shows 85.0% against 83.2% and is weaker in both slices.</p><h3>Predict before you read</h3><ol><li>The model's highest scores are too high and tutors called these students. Is the model overconfident?</li><li>Temperature scaling is applied to a flag whose base rate is 19% and whose scores are too spread out. What happens to the average predicted risk?</li><li>40 topics, 50 questions each, true accuracy 80% everywhere. What accuracy do you expect in the worst topic?</li></ol><h3>Leave with</h3><p>If a number is shown, added up or compared with a cost, check it against outcomes for the population that uses it, with the size of chance next to it. Count right, wrong and referred over all cases.</p><h3>Equity-QR angle</h3><p>A ranking signal needs only the order; a forecast that sizes positions needs the level, and an overconfident one takes positions that are too large. The worst-slice problem is performance attribution: with forty buckets one is always terrible. The difference is that nobody trades against a wrong probability here, and the student who reads it may act on it and change the outcome.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Winner's curse in tuning",
      "formula": "\\mathbb E[\\mu_{\\hat\\imath}]\\le\\max_i\\mu_i\\le\\mathbb E[X_{\\hat\\imath}],\\qquad \\text{gain}=\\frac{\\tau^2E_K}{\\sqrt{\\sigma^2+\\tau^2}},\\quad \\text{optimism}=\\frac{\\sigma^2E_K}{\\sqrt{\\sigma^2+\\tau^2}}",
      "note": "K trials, true spread tau, noise sigma, both normal; E_K = expected maximum of K standard normals (1.54 for K = 10, 2.25 for K = 50). sigma is only the noise that differs between the trials: a part shared by all changes the reported number, not the choice. The ratio sigma^2/tau^2 does not depend on K. Report the winner on untouched data."
    },
    {
      "term": "Majority vote of M independent classifiers",
      "formula": "P(\\text{correct})=\\sum_{k>M/2}\\binom Mk q^k(1-q)^{M-k}",
      "note": "q = individual accuracy. q = 0.7: M = 3 gives 0.784, M = 5 gives 0.837, M = 11 gives 0.922. Only with independent errors; pairwise uncorrelated is not enough. With exchangeable members the limit for large M is the share of cases on which more than half of them are right, not 100%."
    },
    {
      "term": "Variance of an averaged ensemble",
      "formula": "\\operatorname{Var}\\Big(\\frac1M\\sum_m e_m\\Big)=\\rho\\sigma^2+\\frac{1-\\rho}{M}\\sigma^2",
      "note": "e_m = errors of the members, equal variance sigma^2, pairwise correlation rho, measured on the errors and not on the predictions. Floor rho sigma^2: diversity matters more than count. A shared bias stays."
    },
    {
      "term": "Ambiguity and the entry test",
      "formula": "(\\bar f-y)^2=\\frac1M\\sum_m(f_m-y)^2-\\frac1M\\sum_m(f_m-\\bar f)^2,\\qquad \\text{add model 2 if } \\rho<\\frac{\\sigma_1}{\\sigma_2}",
      "note": "Left: error of the average = average error minus disagreement, for every case. Right: model 2 is no better than model 1 (sigma_2 at least sigma_1), their errors have correlation rho and mean zero; below the ratio it deserves a positive weight, above it none."
    },
    {
      "term": "Bagging, boosting, stacking",
      "note": "Bagging: bootstrap resamples, average, reduces variance (unstable learners). Boosting: each new tree fits the negative gradient of the loss (observed minus predicted for log loss), reduces bias, and can overfit with too many rounds. Stacking: meta-learner on out-of-fold base predictions."
    },
    {
      "term": "How many seeds",
      "formula": "n=\\frac{2\\,(1.96+0.84)^2\\,s^2}{\\delta^2}",
      "note": "Runs per variant to detect a difference delta with 80% power, two-sided 5%; s = SD between runs. s = 0.004 and delta = 0.003: 28 runs each. Seeds say nothing about another cohort: for that you need cases, not runs."
    },
    {
      "term": "Training memory: Adam and ZeRO",
      "formula": "2+2+12=16\\ \\tfrac{\\text{bytes}}{\\text{param}};\\qquad \\text{per worker: S1 }4+\\tfrac{12}{N_d},\\ \\ \\text{S2 }2+\\tfrac{14}{N_d},\\ \\ \\text{S3 }\\tfrac{16}{N_d}",
      "note": "fp16 weights and gradients, fp32 weights and two Adam moments; before activations. 1B parameters: 16 GB. N_d data-parallel workers; stage 3 adds parameter all-gathers to the traffic."
    },
    {
      "term": "Ring all-reduce traffic",
      "formula": "\\text{bytes per worker per step}\\approx 2\\,\\frac{N-1}{N}\\,G",
      "note": "G = gradient size in bytes. Nearly independent of N; overlapped with the backward pass in practice."
    },
    {
      "term": "Pipeline bubble (GPipe-style)",
      "formula": "\\text{idle fraction}=\\frac{p-1}{m+p-1},\\qquad \\text{speed-up}=\\frac{mp}{m+p-1}",
      "note": "p equal stages, m micro-batches, no communication cost. p = 4: m = 8 gives 27% idle and a speed-up of 2.9; m = 32 gives 8.6%. Each stage added also makes the bubble longer."
    },
    {
      "term": "Random search hit probability",
      "formula": "P(\\text{some trial in top }q)=1-(1-q)^n",
      "note": "Independent of dimension. q = 0.05: n = 59 for 95%. It is the top 5% of the trials you could draw, not 5% from the best score. Grid search wastes trials on unimportant axes."
    },
    {
      "term": "Successive halving budget",
      "formula": "\\text{total}=\\sum_{i=0}^{s}n\\eta^{-i}\\cdot r\\eta^{i}=(s+1)\\,n\\,r",
      "note": "n configurations, minimum budget r, factor eta. 81 configs, eta = 3, r = 1: 405 units versus 6,561 for full training of all."
    },
    {
      "term": "Metrics at a fixed capacity k",
      "formula": "\\text{prec@}k=\\frac hk,\\quad \\text{rec@}k=\\frac hP,\\quad F_1=\\frac{2h}{k+P}",
      "note": "h = hits among the k contacted, P = number of positives. With k fixed, all three and accuracy rank models by h alone, so choosing between them is no decision. Random selection: precision = base rate, recall = k/N."
    },
    {
      "term": "Random-baseline F1",
      "formula": "F_1=\\frac{2\\pi r}{\\pi+r},\\qquad \\text{flag everybody }(r=1):\\ \\frac{2\\pi}{1+\\pi}",
      "note": "Positive rate pi, flags at random with rate r: precision = pi, recall = r (large-sample values). F1 rises with r, so the baseline to beat is flagging everybody: 0.18 at pi = 0.1, 0.32 at 0.19. A coin gives 0.167 at pi = 0.1."
    },
    {
      "term": "Expected calibration error",
      "formula": "\\mathrm{ECE}=\\sum_{k=1}^{K}\\frac{|B_k|}{n}\\,\\big|\\bar o_k-\\bar p_k\\big|",
      "note": "Depends on the bins; errors of opposite sign inside a bin cancel, so it can also be too low. Positive even for a perfect model, about sqrt(2/pi) sqrt(p(1-p)/n_k) per bin: print that value next to it, with an interval."
    },
    {
      "term": "Debiased calibration error",
      "formula": "\\mathbb E\\Big[(\\bar o_k-p_k)^2-\\frac{\\bar o_k(1-\\bar o_k)}{n_k-1}\\Big]=(c_k-p_k)^2",
      "note": "One group with a common score p_k, observed share o_k, true rate c_k and at least 2 independent cases. Average over groups with weights n_k/n. The estimate can be negative; that means no miscalibration was found."
    },
    {
      "term": "Brier score decomposition",
      "formula": "\\mathrm{BS}=\\underbrace{\\textstyle\\sum_k\\frac{n_k}{n}(\\bar p_k-\\bar o_k)^2}_{\\text{reliability}}-\\underbrace{\\textstyle\\sum_k\\frac{n_k}{n}(\\bar o_k-\\bar o)^2}_{\\text{resolution}}+\\underbrace{\\bar o(1-\\bar o)}_{\\text{uncertainty}}",
      "note": "Murphy decomposition (exact when predictions are constant within bins). Low reliability term and high resolution are both needed."
    },
    {
      "term": "Platt scaling and temperature scaling",
      "formula": "\\hat p=\\sigma(a\\,s+b),\\ \\ s=\\log\\frac{p}{1-p},\\ a>0;\\qquad \\hat p_c=\\operatorname{softmax}(z/T)_c",
      "note": "s = log-odds of the model's probability, not the probability itself. Fit on held-out data by log loss. With a > 0 the order and AUC stay; check the sign of a. Temperature (a = 1/T, b = 0) cannot repair a wrong level. Isotonic: any non-decreasing step map; needs more data and creates ties."
    },
    {
      "term": "Simpson's paradox condition",
      "formula": "\\text{acc}=\\sum_g w_g\\,\\text{acc}_g",
      "note": "A comparison can reverse under aggregation only if the two models' slice weights w_g differ (different evaluation sets or coverage). Fix: same evaluation set, or standardize to one reference mix."
    }
  ],
  "flashcards": [
    {
      "q": "Name the six model-selection tips in DMLS ch.6.",
      "a": "Avoid the state-of-the-art trap; start with the simplest models; avoid human biases in selecting models (equal tuning effort); evaluate good performance now versus later; evaluate trade-offs; understand your model's assumptions."
    },
    {
      "q": "What are the four phases of ML model development, and how do they relate to baselines?",
      "a": "Before ML (heuristics), simplest ML models, optimizing simple models, complex models. Each phase's solution is the baseline the next must beat."
    },
    {
      "q": "Three independent 70%-accurate classifiers vote. Ensemble accuracy, and what happens if they are perfectly correlated?",
      "a": "$0.7^3+3\\cdot0.7^2\\cdot0.3=0.784$. Perfectly correlated: 0.70, no gain. Errors arranged in pairs give 0.55. If the errors are only pairwise uncorrelated, the vote can lie anywhere from 0.73 to 0.91."
    },
    {
      "q": "Why does bagging reduce variance but not bias, and which learners benefit most?",
      "a": "Averaging predictors trained on resamples cancels fluctuations that differ between resamples but not a systematic error shared by all. Unstable learners (deep trees, networks) gain; stable ones (k-NN with a large k, linear models) gain little or lose slightly. Every variance formula needs the correlation of the errors, not of the predictions."
    },
    {
      "q": "A second model is worse than the one you have. When does it still improve a weighted average?",
      "a": "When $\\rho\\lt\\sigma_1/\\sigma_2$: the correlation of the errors is below the ratio of the error sizes (mean-zero errors, $\\sigma_1\\le\\sigma_2$). Above the ratio it deserves no positive weight, however good it looks alone. Estimate weights or a stacking model on out-of-fold predictions, since in-sample ones favor whoever memorized most."
    },
    {
      "q": "Why is data versioning harder than code versioning (four reasons)?",
      "a": "Data is large (copies and local clones are infeasible), a line-by-line diff is meaningless for big or binary records, merging two data versions has no meaning, and privacy-law deletion can make old versions legally unrecoverable."
    },
    {
      "q": "Bytes per parameter for mixed-precision Adam training, and per-worker memory under ZeRO stage 3 with 8 workers for 1B parameters?",
      "a": "16 bytes per parameter, 16 GB in total; stage 3 shards everything, 2 GB per worker (plus activations and temporary buffers). Fine-tuning only a small adapter removes the gradient and Adam memory of the frozen weights."
    },
    {
      "q": "Two variants differ by 0.003 in AUC and runs of one variant spread with SD 0.004. How many seeds, and what do they not tell?",
      "a": "$n=2(1.96+0.84)^2s^2/\\delta^2\\approx28$ runs each for 80% power. With five each, the difference is only 1.2 standard errors. Even 28 runs speak only about this test set: the uncertainty from the students needs more students or a paired bootstrap over them."
    },
    {
      "q": "Synchronous versus asynchronous SGD: the failure mode of each?",
      "a": "Synchronous: every step waits for the slowest worker (stragglers), worse as workers grow. Asynchronous: gradients are computed on stale weights; tolerable when updates are sparse."
    },
    {
      "q": "Why does random search beat grid search when few hyperparameters matter?",
      "a": "A grid of $n$ points over $d$ axes explores only $n^{1/d}$ values per axis, so the important axis gets few distinct values. Random trials each give a new value on every axis; the chance of hitting the top fraction $q$ is $1-(1-q)^n$ regardless of $d$."
    },
    {
      "q": "What is the selection bias of choosing the best of 50 equally good configurations when the validation metric has noise SD 0.01?",
      "a": "About $2.25\\times0.01\\approx0.022$, if 0.01 is the noise that differs between the configurations. A shared part (all judged on the same hard cohort) adds error to the reported number but does not favor a winner. With true spread $\\tau$, optimism and true gain stand in the ratio $\\sigma^2/\\tau^2$, whatever the number of trials."
    },
    {
      "q": "With 10% positives, what F1 do you get without a model?",
      "a": "Flagging everybody gives $2\\pi/(1+\\pi)=0.18$; a coin gives 0.167; flagging a random 10% gives 0.1. So the baseline to beat is 0.18, not 0.1. With a fixed number $k$ of flags, $F_1=2h/(k+P)$ ranks models by hits only."
    },
    {
      "q": "Define perturbation, invariance and directional expectation tests, with one example each for an at-risk-student model.",
      "a": "Perturbation: noisy inputs, the score should degrade gently (drop a week of clicks). Invariance: change an attribute that should have no direct use, all else fixed; the output should not move (region). Directional: change one input, all others fixed, and the output should move one way or not at all (a higher average grade should not raise risk)."
    },
    {
      "q": "When do you need calibration and when is ranking enough?",
      "a": "Ranking is enough when only the order is used (choose which ad or which students to contact first). Calibration is needed when the number is used: expected counts, costs, capacity planning, thresholds with a meaning, or a probability shown to a person."
    },
    {
      "q": "Platt scaling versus isotonic regression?",
      "a": "Platt: $\\sigma(as+b)$ on the log-odds $s$, two parameters, data-efficient, assumes that shape of distortion; it keeps the order if $a\\gt0$. Isotonic: any non-decreasing step function, more flexible, needs more data, creates ties, so the order is kept but not strictly. Neither changes who is contacted by much."
    },
    {
      "q": "Why is binned ECE positive for a perfectly calibrated model?",
      "a": "Each bin's observed share is a noisy estimate of the true rate, and the absolute value of a zero-mean error has positive expectation, about $\\sqrt{2/\\pi}\\sqrt{p(1-p)/n_k}$; 300 cases at $p=0.5$ give about 0.023 per bin. On squares the bias can be removed exactly: subtract $\\bar o_k(1-\\bar o_k)/(n_k-1)$."
    },
    {
      "q": "When can every slice favor model A and the total favor model B?",
      "a": "Only if the two models' accuracies are weighted by different slice mixes: different evaluation sets, or different coverage after abstention. On one shared, fully covered evaluation set, being better in every slice implies being better overall."
    },
    {
      "q": "One more passed assessment raises a student's risk score. Is the model broken?",
      "a": "Not necessarily. A monotone constraint binds one feature with the others fixed; a new assessment moves several at once: a pass at 45 raises the count and lowers the average. Change the raw event, recompute all features, and state in advance which of them may move. The rule itself must also hold in the data."
    }
  ],
  "projects": [
    {
      "id": "asd-modeling-p1",
      "title": "Offline evaluation harness for an at-risk-student model on OULAD",
      "level": "core",
      "hours": "12–18",
      "goal": "AI writes the code; you design the protocol, run the experiments and explain every result. Build an early-warning model on the public Open University Learning Analytics Dataset that predicts fail-or-withdraw from the first weeks of activity, and evaluate it the way DMLS ch.6 asks: against baselines at a fixed contact capacity, with behavioral tests, calibration and slice analysis by presentation (the dataset's equivalent of an exam sitting), region and prior education.",
      "data": "Open University Learning Analytics Dataset (OULAD), CC BY 4.0, about 32,000 students over seven modules: https://archive.ics.uci.edu/dataset/349/open+university+learning+analytics+dataset (also at https://research.stem.open.ac.uk/ouanalyze/dataset/). Use studentInfo (final_result, region, code_presentation, highest_education), studentVle (date, sum_click: clicks per day and resource), assessments (due dates) and studentAssessment (date_submitted, score). Caveats: one university, anonymized, regions are UK regions not countries; not every module runs in every presentation (2013B, 2013J, 2014B, 2014J), so check coverage per module before fixing the split. Never use employer or real platform data.",
      "steps": [
        "Define the label (Fail or Withdrawn versus Pass or Distinction) and the prediction time (end of week 4 of the presentation). Build features only from data dated before that cut-off, and write down why each feature is point-in-time correct.",
        "Split by time: train on the 2013 presentations, calibrate on 2014B, test on 2014J. Explain why a random student split would overstate performance.",
        "Baselines: base rate, zero rule, flag everybody (for F1), a heuristic (no VLE activity in the last 14 days, or a missed first assessment where its due date falls before the cut-off), and logistic regression on three features. Report precision and recall at a contact capacity of 10% of students, with bootstrap intervals.",
        "Model: a gradient-boosted tree with monotone constraints on clicks and assessment scores. Use a random search of 60 trials scored on 2014B and log every trial; report the best validation score and its estimated selection bias, with the noise taken from paired bootstrap differences between trials, their SD divided by the square root of 2 (noise shared by all trials does not favor a winner). Tuning and the calibration map then share 2014B, so say what that does to the calibrated numbers and why 2014J stays untouched.",
        "Behavioral tests: perturbation (drop one week of clicks), invariance (swap region or age band with everything else fixed; this tests direct use only, not proxies), directional (add one submitted assessment and recompute all features). One more passed exam must not raise risk only under a condition: the features the model sees move in the safe direction or stay. A pass with a low score raises the count and lowers the average, and a per-feature constraint promises nothing then. So test two versions, a new score equal to the student's average (rounded up) and a bare pass, and report the share of wrong moves in each.",
        "Calibration: reliability diagram and ECE with a bootstrap interval before and after Platt and isotonic maps fitted on 2014B (Platt on the log-odds; check that the slope is positive); then per region and per module.",
        "Slices: precision and recall at capacity per module, presentation, region, gender and disability flag; flag slices whose gap from the overall is more than twice its standard error; look for any Simpson reversal between the heuristic and the model."
      ],
      "deliverables": [
        "A one-page model card: label, prediction time, splits, baselines and model results at capacity with intervals, calibration before and after, the slice table.",
        "The trial log of the hyperparameter search with the selection-bias estimate.",
        "A behavioral-test report with the failing cases and your explanation of each."
      ],
      "acceptance": [
        "No feature uses information dated after the week-4 cut-off (a check script lists every feature's latest timestamp).",
        "The model's recall at 10% capacity beats the heuristic's by more than the bootstrap interval of the difference, or the report states that it does not.",
        "ECE after calibration on the 2014J test set is reported with an interval and compared with the noise floor of a perfectly calibrated model at the same bin sizes.",
        "Every slice result carries its sample size and standard error, and you can explain in your own words why each flagged gap is or is not a model problem."
      ],
      "extensions": [
        "Replace one-shot prediction with weekly re-scoring and show how precision at capacity changes over the presentation.",
        "Compare Platt scaling fitted on all students with per-module Platt maps and discuss the fairness trade-off (calibration within groups versus equal error rates)."
      ]
    },
    {
      "id": "asd-modeling-p2",
      "title": "Knowledge tracing bake-off with equal tuning budgets: logistic IRT, BKT and a sequence model",
      "level": "stretch",
      "hours": "16–24",
      "goal": "AI writes the code; you specify the comparison and defend the conclusion. Compare an item-response logistic model (student ability plus item difficulty plus practice counts), Bayesian knowledge tracing and a small sequence model (DKT-style) on next-response prediction, with the same tuning budget per family, student-level splits, seed variance and calibration. The point is to reproduce, on your own run, the published disagreement about whether deep knowledge tracing beats well-specified simpler models.",
      "data": "ASSISTments 2009–2010 skill-builder data, free to use with a citation of the data page: https://sites.google.com/site/assistmentsdata/home/2009-2010-assistment-data. Middle-school math, so treat it as a stand-in for a professional-exam QBank. Clean duplicates as the later literature recommends and document every filter.",
      "steps": [
        "Split by student (not by interaction) into train, validation and test; explain the leakage that an interaction-level split creates.",
        "Implement or adapt three families; give each 40 random-search trials on validation and five seeds for the final configuration.",
        "Report AUC, log loss and ECE on test with seed spread and a student-level bootstrap interval; test the pairwise differences with a paired bootstrap over students.",
        "Slices: new versus experienced students (fewer than 20 interactions), rare versus common skills, items seen fewer than 50 times (cold start).",
        "Estimate item difficulties from the logistic model and check them against observed first-attempt correctness; list the items whose difficulty is most uncertain.",
        "Write a recommendation for which model should power item selection on the platform, including cost and interpretability."
      ],
      "deliverables": [
        "Results table with intervals and seed spread for the three families.",
        "Slice table and a reliability diagram per family.",
        "A one-page recommendation with the conditions under which it would change."
      ],
      "acceptance": [
        "Tuning budget and seeds are identical across families and stated.",
        "No student appears in more than one split.",
        "The report says which differences are inside the seed spread or the bootstrap interval and draws no conclusion from those."
      ],
      "extensions": [
        "Add a pass-probability layer: map the estimated abilities to an expected mock-exam score and check its calibration against held-out mock results.",
        "Add a time-split evaluation (train on the first months, test on later ones) and compare with the student split."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "Model development practice in 2026 is shaped by two pressures. For tabular and behavioral data, gradient-boosted trees remain the default, while tabular foundation models (TabPFN and successors) and better-tuned deep models compete on small and medium datasets; careful benchmarks keep showing that tuning budget, dataset selection and seed variance decide many headline comparisons. For evaluation, the field is moving from single aggregate scores to behavioral test suites, calibrated and uncertainty-aware outputs (conformal prediction, selective prediction), slice discovery and fairness metrics, with known conflicts between calibration within groups and equal error rates. Open problems: calibration metrics that are unbiased and comparable, slice discovery without multiple-testing artifacts, evaluation of models whose predictions change the outcome (interventions on students), and the reproducibility of results that depend on nondeterministic hardware and deleted data.",
    "threads": [
      {
        "title": "Deep models versus trees on tabular data",
        "why": "Directly relevant to the at-risk model. Grinsztajn et al. find trees still ahead on medium-sized tabular data; Gorishniy et al. show tuned deep baselines are competitive; McElfresh et al. find that the choice matters less than tuning and that dataset properties predict the winner; TabPFN changes the picture for small datasets by meta-learning across synthetic tasks. TabArena, a maintained benchmark, finds boosted trees still strong, deep models level with them when given time and ensembling, and pretrained models ahead on small tables. Check the license first: on 27 December 2026 the TabPFN repository lists the weights of version 2 under Apache 2.0 with an attribution clause, and those of versions 2.5, 2.6, 3 and 3.5 as non-commercial.",
        "refs": [
          {
            "label": "Grinsztajn, Oyallon & Varoquaux (2022) — Why do tree-based models still outperform deep learning on tabular data?",
            "url": "https://arxiv.org/abs/2207.08815"
          },
          {
            "label": "Gorishniy, Rubachev, Khrulkov & Babenko (NeurIPS 2021) — Revisiting Deep Learning Models for Tabular Data",
            "url": "https://arxiv.org/abs/2106.11959"
          },
          {
            "label": "McElfresh et al. (NeurIPS 2023 Datasets and Benchmarks) — When Do Neural Nets Outperform Boosted Trees on Tabular Data?",
            "url": "https://arxiv.org/abs/2305.02997"
          },
          {
            "label": "Hollmann, Müller, Eggensperger & Hutter (2022) — TabPFN: A Transformer That Solves Small Tabular Classification Problems in a Second",
            "url": "https://arxiv.org/abs/2207.01848"
          },
          {
            "label": "Erickson et al. (2025) — TabArena: A Living Benchmark for Machine Learning on Tabular Data",
            "url": "https://arxiv.org/abs/2506.16791"
          },
          {
            "label": "Prior Labs — TabPFN repository, section on licenses",
            "url": "https://github.com/PriorLabs/TabPFN"
          }
        ]
      },
      {
        "title": "Measuring and fixing calibration",
        "why": "Guo et al. found modern networks overconfident and temperature scaling effective; Minderer et al. found that recent architectures are better calibrated and that calibration depends on architecture more than size; Nixon et al. and Kumar et al. show that binned ECE is biased and sensitive to the binning scheme and propose alternatives and debiased estimators. For a student-facing probability, these choices decide whether a reported improvement is real.",
        "refs": [
          {
            "label": "Guo, Pleiss, Sun & Weinberger (ICML 2017) — On Calibration of Modern Neural Networks",
            "url": "https://arxiv.org/abs/1706.04599"
          },
          {
            "label": "Minderer et al. (NeurIPS 2021) — Revisiting the Calibration of Modern Neural Networks",
            "url": "https://arxiv.org/abs/2106.07998"
          },
          {
            "label": "Nixon et al. (2019) — Measuring Calibration in Deep Learning",
            "url": "https://arxiv.org/abs/1904.01685"
          },
          {
            "label": "Kumar, Liang & Ma (NeurIPS 2019) — Verified Uncertainty Calibration",
            "url": "https://arxiv.org/abs/1909.10155"
          },
          {
            "label": "Desai & Durrett (EMNLP 2020) — Calibration of Pre-trained Transformers",
            "url": "https://arxiv.org/abs/2003.07892"
          }
        ]
      },
      {
        "title": "Confidence, abstention and distribution-free guarantees",
        "why": "The chapter's confidence measurement becomes rigorous through selective classification (choose a coverage to meet a target risk) and conformal prediction (prediction sets with finite-sample coverage under exchangeability). Exchangeability fails across exam sittings and countries, which is exactly where the platform needs guarantees; group-conditional and shift-aware variants are active research. Abstaining is not neutral either: Jones et al. show that it can raise average accuracy and lower that of some groups.",
        "refs": [
          {
            "label": "Geifman & El-Yaniv (2017) — Selective Classification for Deep Neural Networks",
            "url": "https://arxiv.org/abs/1705.08500"
          },
          {
            "label": "Angelopoulos & Bates (2021) — A Gentle Introduction to Conformal Prediction and Distribution-Free Uncertainty Quantification",
            "url": "https://arxiv.org/abs/2107.07511"
          },
          {
            "label": "Lakshminarayanan, Pritzel & Blundell (NIPS 2017) — Simple and Scalable Predictive Uncertainty Estimation using Deep Ensembles",
            "url": "https://arxiv.org/abs/1612.01474"
          },
          {
            "label": "Jones et al. (2020) — Selective Classification Can Magnify Disparities Across Groups",
            "url": "https://arxiv.org/abs/2010.14134"
          }
        ]
      },
      {
        "title": "Fairness of risk scores: calibration within groups versus error-rate balance",
        "why": "An at-risk flag or a pass probability is a risk score. Kleinberg et al. and Chouldechova prove that calibration within groups and equal false-positive and false-negative rates cannot all hold when base rates differ; Pleiss et al. show what can be achieved. The debate started with ProPublica's analysis of a recidivism score. Slice-based evaluation by country is where this choice becomes concrete.",
        "refs": [
          {
            "label": "Kleinberg, Mullainathan & Raghavan (ITCS 2017) — Inherent Trade-Offs in the Fair Determination of Risk Scores",
            "url": "https://arxiv.org/abs/1609.05807"
          },
          {
            "label": "Chouldechova (2016) — Fair prediction with disparate impact: A study of bias in recidivism prediction instruments",
            "url": "https://arxiv.org/abs/1610.07524"
          },
          {
            "label": "Pleiss, Raghavan, Wu, Kleinberg & Weinberger (NIPS 2017) — On Fairness and Calibration",
            "url": "https://arxiv.org/abs/1709.02012"
          },
          {
            "label": "Angwin, Larson, Mattu & Kirchner (ProPublica, 2016) — Machine Bias",
            "url": "https://www.propublica.org/article/machine-bias-risk-assessments-in-criminal-sentencing"
          }
        ]
      },
      {
        "title": "Benchmark variance and reproducible model comparison",
        "why": "Model comparisons in papers and in teams are often within the noise. Bouthillier et al. quantify the sources of variance and recommend randomizing more of them; Melis et al. and Cawley and Talbot show how tuning effort and selection bias change conclusions; a 2025 reanalysis of hyperparameter searches finds that in about 10% of cases the selected setting is worse on new data than the default or the first one tried. This is the statistical backbone of the chapter's model-selection tips.",
        "refs": [
          {
            "label": "Bouthillier et al. (2021) — Accounting for Variance in Machine Learning Benchmarks",
            "url": "https://arxiv.org/abs/2103.03098"
          },
          {
            "label": "Melis, Dyer & Blunsom (2017) — On the State of the Art of Evaluation in Neural Language Models",
            "url": "https://arxiv.org/abs/1707.05589"
          },
          {
            "label": "Cawley & Talbot (JMLR 2010) — On Over-fitting in Model Selection and Subsequent Selection Bias in Performance Evaluation",
            "url": "https://jmlr.org/papers/v11/cawley10a.html"
          },
          {
            "label": "Schneider et al. (2025) — Overtuning in Hyperparameter Optimization",
            "url": "https://arxiv.org/abs/2506.19540"
          }
        ]
      }
    ],
    "openQuestions": [
      "How should a probability of passing be evaluated when outcome reports are voluntary and the students least likely to pass are least likely to report?",
      "When a model's predictions trigger interventions (advisor outreach), offline labels on past cohorts measure the untreated outcome; what offline evaluation is still valid, and when is a randomized holdout unavoidable?",
      "Is there a calibration metric that is unbiased, comparable across datasets of different sizes and sensitive to the miscalibration that matters for decisions (near the threshold)?",
      "Can automated slice discovery be made statistically honest (controlled false discovery over thousands of candidate slices) and still find the slices a domain expert would?",
      "For small and medium tabular datasets, do tabular foundation models change the default from gradient-boosted trees, once latency, interpretability and calibration are counted?"
    ],
    "brainstorm": [
      "Write the reliability diagram you would accept before showing a probability of passing to students: number of bins, minimum count per bin, maximum gap, and per which slices.",
      "List every way your last model comparison could have been an unequal search. How many trials did each side get?",
      "Pick one directional expectation you believe about student outcomes and design a test that would show whether a trained model violates it. What would you do if it does?",
      "Compute the pipeline bubble and memory per GPU for a model you might fine-tune for the study assistant. Is one GPU enough?"
    ]
  }
});
