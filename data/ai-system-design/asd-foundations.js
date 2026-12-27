LAB.module("ai-system-design", {
  "id": "asd-foundations",
  "order": 1,
  "title": "ML systems in production and ML systems design",
  "summary": "Chapters 1 and 2 of Huyen's Designing Machine Learning Systems (DMLS), tested with numbers: what a prediction is worth before a model is built and when a rule or a hosted language model does the job; latency, throughput and data as a dependency; the way back from money to an ML metric, and why a better metric can be worth nothing; requirements that can fail; framing one problem as classification, regression, ranking or survival; one weighted loss against two models; and reading a learning curve. The lessons use one invented running case, a course provider with an at-risk flag and a study assistant. The problems, questions and some cards keep an older setting, an exam-preparation platform with its own numbers. The equity-QR thread: a production ML system is a live strategy, not a backtest.",
  "sources": [
    {
      "label": "DMLS (Huyen 2022) ch.1, Overview of Machine Learning Systems",
      "url": ""
    },
    {
      "label": "DMLS ch.2, Introduction to Machine Learning Systems Design (the section \"Business and ML Objectives\" is not in the 2021 early release, where framing and decoupling stand in ch.5)",
      "url": ""
    },
    {
      "label": "Stanford CS329S (Winter 2022) Machine Learning Systems Design, syllabus with lecture notes and slides",
      "url": "https://stanford-cs329s.github.io/syllabus.html"
    },
    {
      "label": "DMLS book repository, chapter summaries",
      "url": "https://github.com/chiphuyen/dmls-book/blob/main/summary.md"
    },
    {
      "label": "Zinkevich (Google) — Rules of Machine Learning: Best Practices for ML Engineering",
      "url": "https://developers.google.com/machine-learning/guides/rules-of-ml"
    },
    {
      "label": "Sculley et al. (NIPS 2015) — Hidden Technical Debt in Machine Learning Systems",
      "url": "https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html"
    },
    {
      "label": "Perdomo, Britton, Hardt & Abebe (2023) — Difficult Lessons on Social Prediction from Wisconsin Public Schools",
      "url": "https://arxiv.org/abs/2304.06205"
    },
    {
      "label": "Kästner, Machine Learning in Production, ch.5, Setting and Measuring Goals",
      "url": "https://mlip-cmu.github.io/book/05-setting-and-measuring-goals.html"
    },
    {
      "label": "Google, Site Reliability Engineering, ch.4, Service Level Objectives",
      "url": "https://sre.google/sre-book/service-level-objectives/"
    }
  ],
  "lessons": [
    {
      "id": "asd-foundations-1",
      "title": "When to use ML, and what a prediction is worth",
      "minutes": 25,
      "links": [
        {
          "label": "Huyen, Designing Machine Learning Systems, ch. 1: When to Use Machine Learning; Machine Learning Use Cases",
          "url": ""
        },
        {
          "label": "Kästner, Machine Learning in Production, ch. 4: When to use Machine Learning",
          "url": "https://mlip-cmu.github.io/book/04-when-to-use-machine-learning.html"
        },
        {
          "label": "Google, Rules of Machine Learning",
          "url": "https://developers.google.com/machine-learning/guides/rules-of-ml"
        },
        {
          "label": "One provider's current price list, for the hosted option (prices change; read 27 December 2026)",
          "url": "https://platform.claude.com/docs/en/about-claude/pricing"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>What has to be true before a learned model can work, and before it can pay.</li><li>The value of a prediction in money, worked for the at-risk flag against a one-line rule.</li><li>When a call to a hosted language model replaces a trained model, and when it cannot.</li></ul><h3>Key ideas</h3><ul><li><strong>Six questions about the problem.</strong> They follow Huyen's definition of machine learning in chapter 1, \"When to Use Machine Learning\".<table><thead><tr><th>Question</th><th>At-risk flag</th><th>If the answer is no</th></tr></thead><tbody><tr><td>Is there a pattern that links inputs to the outcome?</td><td>Probably: students who fall silent fail more often</td><td>No model helps; next week's lottery numbers cannot be learned from last week's</td></tr><tr><td>Is it too complicated to write down?</td><td>Not sure: \"no login for 14 days\" already says a lot</td><td>Write the rule</td></tr><tr><td>Do examples with known outcomes exist?</td><td>Yes, two exam sessions a year</td><td>Start with people or a rule, and record the decisions</td></tr><tr><td>Is the unknown a prediction?</td><td>Yes: who will fail</td><td>A lookup or a calculation does it</td></tr><tr><td>Will the future resemble the data?</td><td>Until the exam format changes</td><td>Plan the update before the model</td></tr><tr><td>Can a single error be tolerated?</td><td>Yes: a needless call is a small nuisance</td><td>Use the model only as advice, or not at all</td></tr></tbody></table></li><li><strong>Three more conditions decide whether it pays:</strong> the prediction repeats, it is used at scale, and the pattern moves faster than people can rewrite rules. Kästner's chapter 4 comes to a similar list from the other side: machine learning is worth its trouble for problems that are intrinsically hard, big, or changing (a list he takes from Hulten). He adds that you should also consider the product without the feature.</li><li><strong>A model competes with a rule, not with nothing.</strong> Google's <em>Rules of Machine Learning</em> give the order: do not be afraid to launch without machine learning (rule 1), and move to it when the heuristic has become complicated (rule 3). A rule that has grown forty exceptions is as hard to maintain as a model, and cannot be retrained.</li><li><strong>\"Not enough\" is not a reason against a component.</strong> A model that cannot answer every question may still recognize the questions it can answer and pass on the rest.</li></ul><h3>Worked example: is a model worth it for the flag?</h3><p>All figures are invented. A course has 3,000 students, and 15% would fail without help. A tutor's call costs €8. For a student who would otherwise fail, it prevents the failure with probability 0.4, and a prevented failure is worth €200 to the provider (renewals, refunds, reputation). Tutors can make 120 calls per round, and there are six rounds a year. We count each round separately and ignore that a student may appear twice.</p><ol><li><strong>Value of one call.</strong> At risk $p$ it is $0.4\\cdot200\\,p-8=80p-8$ euros. It is positive for $p\\gt0.10$. The prediction has no value of its own. It gets one from the call.</li><li><strong>Value of a list.</strong> If a share $q$ of the 120 students called would have failed, the round earns $120\\,(80q-8)$.<table><thead><tr><th>Who gets the calls</th><th>Share $q$</th><th>Per round</th><th>Per year</th></tr></thead><tbody><tr><td>Nobody</td><td>–</td><td>€0</td><td>€0</td></tr><tr><td>120 at random</td><td>0.15</td><td>€480</td><td>€2,880</td></tr><tr><td>Rule: longest without login</td><td>0.35</td><td>€2,400</td><td>€14,400</td></tr><tr><td>Trained model</td><td>0.50</td><td>€3,840</td><td>€23,040</td></tr><tr><td>Perfect knowledge</td><td>1.00</td><td>€8,640</td><td>€51,840</td></tr></tbody></table></li><li><strong>The ceiling comes first.</strong> Before anyone builds anything, the last row and the rule give an upper bound: no model can add more than €37,440 a year. If the project costs more than that, the discussion is over.</li><li><strong>What this model adds.</strong> €8,640 a year over the rule. Against it stand ten days to build it, €4,000 at €400 a day, and one and a half days a month to run it, €7,200 a year. The surplus is €1,440 a year, so the building cost comes back after almost three years.</li><li><strong>Break-even gap.</strong> Each point of $q$ is worth $6\\cdot120\\cdot80\\cdot0.01=$ €576 a year. The running cost alone needs 12.5 points over the rule. With the building cost spread over three years it is 14.8. The measured gap is 15 points, and on one list of 120 the standard error of $q$ is about 4.5 points. That is a coin toss.</li></ol><p><strong>Decision.</strong> Launch the rule. Store the features, the calls and the outcomes from the first day. Score the model silently for two sessions and decide on the gap measured then. The same arithmetic shows what scale means: with ten times the students and tutors the model adds €86,400 a year at almost the same running cost, and the answer is a clear yes.</p><h3>When a language-model call replaces the trained model</h3><p>Huyen's chapter was written when \"use ML\" meant \"collect labels and train\". For tasks on text this has changed: a hosted model has already learned the pattern, and you supply the instruction.</p><p><strong>Sorting forum posts into three queues.</strong> 200 posts a day, 600 tokens in (instruction and post), 20 tokens out. A small hosted model costs USD 0.10 per million input tokens and USD 0.50 per million output tokens (Claude Haiku 5.5, read on 27 December 2026). One post costs USD 0.00007, a year of 73,000 posts about USD 5. Labeling 1,000 posts to train a classifier of your own takes a person some 17 hours at one minute each. The call wins, and its price hardly matters. What remains is the work that does not go away: 300 or so labeled posts to test it, a check of what personal data leaves the house, and a repeat of the test when the vendor retires the model. At a million posts a day the same call costs about USD 25,000 a year, and a small model of your own becomes worth a calculation.</p><p><strong>The at-risk flag.</strong> Here the call is the wrong tool. The inputs are numbers from your own logs, and how they relate to failing <em>this</em> course is written nowhere except in your own outcomes. A language model may help to write the code or to put a flagged student's reasons into words. The risk itself should come from a small model fitted to your data.</p><table><thead><tr><th>Speaks for a call</th><th>Speaks for training your own</th></tr></thead><tbody><tr><td>Input is language or images</td><td>Input is a table of your own records</td></tr><tr><td>You can explain the labels to a new colleague in a page</td><td>The label is an outcome that only time reveals</td></tr><tr><td>Few examples, modest volume, categories still changing</td><td>Many outcomes, huge volume, tight time limit</td></tr><tr><td>A category is enough</td><td>You need probabilities that are right on average</td></tr></tbody></table><p>Either way the test set and the baseline rule are yours to build. The longer version of this decision is in <a href=\"#/m/asd-fm-eval/learn/0\">from language models to an application decision</a>.</p><h3>Predict before you read</h3><ol><li>In the example, would you rather have a model with $q=0.55$ or tutors whose calls work with probability 0.44 instead of 0.40?</li><li>Which of the six questions is most often answered with a hope?</li><li>The rule flags on missing logins. What happens to it when the mobile app starts to keep students logged in?</li></ol><h3>Equity-QR angle</h3><p>The conditions are those of a signal: predictability, stationarity, breadth. The table above is the comparison of a new signal with the one already in the book, after costs. One item points the other way. Huyen lists changing patterns as a reason <em>for</em> learning; in markets a pattern that moves is first a reason to doubt the backtest. And a failing student does not trade against your model, although the call does change the outcome you will later train on.</p><h3>For the design document</h3><p>Open the document with one paragraph per feature: decision, baseline, ceiling, gap needed, choice.</p><blockquote><p><strong>At-risk flag.</strong> Decision: which 120 students tutors call in each of six rounds. Baseline: days since last login. Ceiling over the baseline: €37,440 a year. A model must beat the rule by 15 points of precision among the 120. Now: rule in service, model scored silently, decision after the June session. <strong>Forum sorting.</strong> Hosted small model with a written definition of three queues, tested on 300 labeled posts, unsure cases to a person.</p></blockquote><h3>Leave with</h3><p>Price the decision before you price the model. The rule sets the floor, perfect knowledge the ceiling, and a model has to earn its upkeep in the space between.</p>"
    },
    {
      "id": "asd-foundations-2",
      "title": "Research versus production, latency, and data as a dependency",
      "minutes": 28,
      "links": [
        {
          "label": "Huyen, Designing Machine Learning Systems, ch. 1: Machine Learning in Research Versus in Production; Machine Learning Systems Versus Traditional Software",
          "url": ""
        },
        {
          "label": "Sculley et al. (2015), Hidden Technical Debt in Machine Learning Systems",
          "url": "https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html"
        },
        {
          "label": "Ethayarajh & Jurafsky (EMNLP 2020), Utility is in the Eye of the User",
          "url": "https://arxiv.org/abs/2009.13888"
        },
        {
          "label": "Brutlag (Google, 2009), Speed Matters for Google Web Search",
          "url": "https://services.google.com/fh/files/blogs/google_delayexp.pdf"
        },
        {
          "label": "Bernardi, Mavridis & Estevez (KDD 2019), 150 Successful Machine Learning Models: 6 Lessons Learned at Booking.com",
          "url": "https://doi.org/10.1145/3292500.3330744"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>What changes when a model leaves the notebook: objectives, computation, data, and who bears the errors.</li><li>Latency as percentiles, and what batching does to latency and throughput, worked twice on one machine.</li><li>Data as a dependency that nobody compiles.</li></ul><h3>Key ideas</h3><ul><li><strong>Several owners, several objectives.</strong> For the at-risk flag, the head of teaching wants no failing student missed, tutors want a short list, finance wants renewals, and the data protection officer wants few features with reasons. Research optimizes one number on a fixed set. Here the first task is to agree which wish is the objective and which are limits. The next lesson does that.</li><li><strong>Public rankings answer another question.</strong> Ethayarajh and Jurafsky (2020) argue that a leaderboard rewards accuracy alone, while a user also pays for size, speed and energy. A second problem is chance: the best of many entries on one test set looks better than it is. The size of that effect is derived in <a href=\"#/m/asd-modeling/learn/0\">evaluating models</a>.</li><li><strong>The bottleneck moves.</strong> In development, training is the slow part, and only the total time counts. In service each answer has someone waiting for it. <em>Latency</em> is the time from request to answer, <em>throughput</em> the number of answers per second.</li><li><strong>Averages hide the slow answers.</strong> Take 100 answers of the assistant: 90 need 1.2 s, eight need 4 s, two need 20 s. The mean is 1.8 s and describes nobody. The median is 1.2 s, the 95th percentile 4 s, the 99th 20 s. And students ask often. One who asks 30 questions in exam week meets at least one 20-second answer with probability $1-0.98^{30}=0.45$, if slow answers strike at random. They rather hit long questions and the busy evening, so the same students suffer repeatedly. Report percentiles, by hour and by length of the question.</li><li><strong>Averages hide groups too.</strong> A group of 2% can get useless predictions while the overall accuracy hardly moves. In a published study this is a footnote. In a product it is somebody's complaint. See <a href=\"#/m/asd-infra-people/learn/6\">fairness</a>.</li><li><strong>Delay costs use.</strong> In controlled experiments at Google, 100 to 400 ms of added delay reduced daily searches per user by 0.2% to 0.6% (Brutlag 2009). Booking.com reports that about 30% more latency cost over 0.5% in conversion (Bernardi et al. 2019). Both effects are far too small to be measured with a few thousand students. Take the direction from them, and set your own limit by watching when students give up.</li></ul><h3>Worked example: one machine, two jobs</h3><p>The provider runs a small model that turns text into vectors for search. A batch of $b$ texts takes $t(b)=40+5b$ milliseconds (invented). The 40 ms are spent once per batch, whatever its size. Throughput is $b/t(b)$.</p><table><thead><tr><th>Batch $b$</th><th>Time $t(b)$</th><th>Throughput</th><th>60,000 passages</th></tr></thead><tbody><tr><td>1</td><td>45 ms</td><td>22 per s</td><td>45 min</td></tr><tr><td>8</td><td>80 ms</td><td>100 per s</td><td>10 min</td></tr><tr><td>32</td><td>200 ms</td><td>160 per s</td><td>6.3 min</td></tr><tr><td>128</td><td>680 ms</td><td>188 per s</td><td>5.3 min</td></tr></tbody></table><ol><li><strong>Job 1, nightly index.</strong> Nobody waits for a single passage. Only throughput counts. It can never exceed $1/0.005=200$ per second, because each text costs 5 ms however large the batch. From $b=32$ to $128$ the job gains one minute. Choose 32 and save the memory.</li><li><strong>Job 2, a student's question.</strong> On exam eve one question arrives per second. If the server insisted on batches of 32, the first student would wait 31 seconds for the batch to fill, and then 200 ms for the answer. With $b=1$ the answer takes 45 ms and the machine is busy 4.5% of the time. Here batching buys nothing and costs everything.</li><li><strong>When batching becomes necessary.</strong> Suppose 60 questions per second, a platform of another size. With $b=1$ the server manages 22, so the queue grows by 38 every second, without limit. We need $b/t(b)\\ge60$ per second, that is $b\\ge0.06\\,(40+5b)$, so $0.7\\,b\\ge2.4$ and $b\\ge3.4$. With $b=4$ the capacity is 66.7 per second. If questions come evenly spaced, the first of a batch waits $3/60$ s $=50$ ms and then 60 ms, 110 ms in total. With $b=32$ it would be $517+200=717$ ms.</li><li><strong>What is left out.</strong> Real questions come in bursts, and a server at 60 of 66.7, or 90% load, builds queues; <a href=\"#/m/asd-infra-people/learn/1\">capacity</a> computes them. In practice one sets a maximum batch <em>and</em> a maximum wait, say 8 texts or 10 ms, whichever comes first. The batch then grows with the load by itself.</li></ol><p>So \"latency or throughput\" is no property of a model. It belongs to a job. Beyond the smallest batch that keeps up with the arrivals, a larger one mainly buys lower cost per item and pays with waiting time. For the hosted language model the vendor does this for you: you see it as two prices, the normal one and a cheaper one for jobs that can wait. How language models batch while they write is in <a href=\"#/m/asd-inference-arch/learn/4\">inference service optimization</a>, and the time budget of a whole request in <a href=\"#/m/asd-deploy-monitor/learn/1\">where the model runs</a>.</p><h3>Data as a dependency</h3><p>Ordinary software depends on libraries. Their versions are pinned, and a missing one stops the build. A system with a model depends on data in the same way, and nothing stops. Sculley et al. (2015) put it as a rule of cost: data dependencies are more expensive than code dependencies, because no compiler finds them. They separate two kinds of trouble. <em>Unstable</em> inputs change their meaning because another team improved something. <em>Underused</em> inputs add almost nothing and can still break you.</p><p>Behavior is therefore fixed by three things: code, data, and what was made from both, the model, its thresholds, the search index. A change in any of them is a release. The hosted model adds a fourth dependency, made of someone else's code and data. Huyen's remaining differences follow from this. Tests must cover data, versions must cover data, and since a wrong number looks like a right one, failures are silent.</p><p>What to do is modest: treat each input like a library, with an owner, a definition and a way to notice change.</p><table><thead><tr><th>Input of the flag</th><th>Owner</th><th>Meaning, in one line</th><th>Arrives</th><th>If absent</th></tr></thead><tbody><tr><td>Days since last login</td><td>App team</td><td>Since a login by the student, not a renewed session</td><td>02:00 daily</td><td>Yesterday's value, at most two days</td></tr><tr><td>Mock exam result</td><td>Teaching team</td><td>Share of points, 0 to 1, first attempt</td><td>One day after the mock</td><td>Marked \"not taken\", never 0</td></tr><tr><td>Messages to tutors</td><td>Support tool, bought</td><td>Count in the last 14 days</td><td>Hourly</td><td>Leave out; the model has a version without it</td></tr></tbody></table><p>The second row shows why the definition matters more than the format. A missing mock stored as 0 passes every type check and moves the students with the least data to the top of the list.</p><h3>Predict before you read</h3><ol><li>With $t(b)=40+5b$, which cost would you attack to raise the limit of 200 per second: the 40 or the 5?</li><li>The mean latency of a service falls while its 99th percentile rises. Give an innocent cause.</li><li>Which input of a model you run has no owner?</li></ol><h3>Equity-QR angle</h3><p>A vendor field that changes its definition in the middle of the history is an unstable data dependency, and the remedy is the same: a frozen copy per version, and a note of the date. The leaderboard point is the best-of-many-signals problem. The comparison fails at feedback: trading results arrive daily and in one currency, while the flag learns twice a year whether it was right, and its own calls have changed the answer.</p><h3>For the design document</h3><p>Add the owners' objectives, one latency line per job, and the table of data dependencies.</p><blockquote><p><strong>Jobs.</strong> Index: 60,000 passages within 15 minutes after a course update, batches of 32. Question vector: one at a time, 95% within 100 ms at 1 per second. Assistant: first sentence within 3 s for 95% of questions, also reported for the last 48 hours before exams. <strong>Data.</strong> Three inputs of the flag with owner and definition as above; owners announce changes two weeks ahead; the nightly job stops if the share of \"not taken\" moves by more than 10 points.</p></blockquote><h3>Leave with</h3><p>Name the job before you tune the server, report the slow answers and not the average one, and write down for each input who may change it.</p>"
    },
    {
      "id": "asd-foundations-3",
      "title": "Business objectives and ML objectives",
      "minutes": 50,
      "links": [
        {
          "label": "Huyen, Designing Machine Learning Systems, ch. 2: Business and ML Objectives (not in the early release)",
          "url": ""
        },
        {
          "label": "Kästner, Machine Learning in Production, ch. 5: Setting and Measuring Goals",
          "url": "https://mlip-cmu.github.io/book/05-setting-and-measuring-goals.html"
        },
        {
          "label": "Bernardi, Mavridis & Estevez (KDD 2019), 150 Successful Machine Learning Models: 6 Lessons Learned at Booking.com",
          "url": "https://doi.org/10.1145/3292500.3330744"
        },
        {
          "label": "Perdomo et al. (2023), Difficult Lessons on Social Prediction from Wisconsin Public Schools",
          "url": "https://arxiv.org/abs/2304.06205"
        },
        {
          "label": "Bastani et al. (PNAS 2025), Generative AI without guardrails can harm learning",
          "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12232635/"
        },
        {
          "label": "Manheim & Garrabrant (2019), Categorizing Variants of Goodhart's Law",
          "url": "https://arxiv.org/abs/1803.04585"
        },
        {
          "label": "Athey, Chetty, Imbens & Kang, The Surrogate Index",
          "url": "https://arxiv.org/abs/1603.09326"
        },
        {
          "label": "Google, Rules of Machine Learning",
          "url": "https://developers.google.com/machine-learning/guides/rules-of-ml"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Goals in four layers, and why the quickest one attracts the work.</li><li>From the action back to the metric: precision among those who are called, with a price per point.</li><li>When a better ML metric cannot raise the value, and when it is a safe guide (proofs).</li><li>Proxies: when one may replace the late outcome, and how optimizing it goes wrong.</li><li>A one-page objective for the study assistant, worked out.</li></ul><h3>Key ideas</h3><ul><li><strong>Walk the chain backwards:</strong> score, list, call, response, result, money. With $k$ calls, effect $\\tau$, value $B$ and cost $a$ per call, a list with precision $q$ is worth $k(\\tau Bq-a)$.</li><li><strong>Only the chosen set counts.</strong> The same list of 120 students is compatible with an AUC anywhere from 0.13 to 0.98. Better calibration alone is worth nothing while the capacity binds.</li><li><strong>AUC is a safe guide only if one ROC curve lies above the other everywhere.</strong> If they cross, evaluate at the capacity you have.</li><li><strong>The model is one link.</strong> Ten percent better calls are worth as much as ten percent better precision.</li><li><strong>A proxy may stand in for the outcome</strong> if the whole effect passes through it and the old relation still holds. A high correlation in past data is not enough.</li><li><strong>Goodhart has four mechanisms.</strong> Picking the best of 20 prompts overstates the gain. Pushing the proxy along a path of its own can reverse the goal.</li></ul><h3>Predict before you read</h3><ol><li>Tutors can call 120 of 3,000 students. A new model has the same first 120 in another order. What is it worth?</li><li>Practice scores rise by 48% with an unrestricted chat assistant. What do you expect in the exam without it?</li><li>Of 20 prompts, the best one shows a gain of 3.4 points. The noise is 1.5 times as large as the true differences. What is your estimate of its true gain?</li></ol><h3>Running case</h3><p>The flag gets precision among the first 120 as its metric, with a price of €96 per point and round, and the login rule beside it. The assistant gets a weekly metric that lies behind the weakest link: solving a similar exercise a week later without help. Correctness, delay and cost become limits, and minutes of use are watched but never optimized.</p><h3>Equity-QR angle</h3><p>Rank correlation plays the part of the AUC, and net P&amp;L at the size you trade that of the value. A signal with the higher correlation can lose if its skill sits in names you cannot trade. The analogy ends at causation: your forecast hardly causes the return, while the call is meant to cause the pass, so a backtest cannot replace the experiment here.</p><h3>Leave with</h3><p>Write the action first, then the metric that prices it, then the cheapest way to cheat that metric. If you cannot name the last, you have not looked long enough.</p>"
    },
    {
      "id": "asd-foundations-4",
      "title": "Requirements that can fail, and the iterative process",
      "minutes": 25,
      "links": [
        {
          "label": "Huyen, Designing Machine Learning Systems, ch. 1 of the early release (ch. 2 in print): Requirements for ML Systems; Iterative Process",
          "url": ""
        },
        {
          "label": "Google, Site Reliability Engineering, ch. 4: Service Level Objectives",
          "url": "https://sre.google/sre-book/service-level-objectives/"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>The four general requirements of Huyen's chapter, and why none of them can be tested as stated.</li><li>A form that turns each into a number, a measurement and an owner.</li><li>Worked: what availability may the assistant promise, and what a fallback buys.</li><li>The iterative process as two loops of very different speed.</li></ul><h3>Key ideas</h3><ul><li><strong>A requirement is a sentence that can turn out false.</strong> \"The assistant is reliable\" cannot. \"From the first of the month, 95% of questions get a first sentence within 3 seconds, measured in the student's browser\" can. It needs five parts: <em>quantity, limit, conditions, how it is measured, who acts when it fails</em>. The <a href=\"https://sre.google/sre-book/service-level-objectives/\">chapter on service levels</a> in Google's reliability book uses the terms <em>indicator</em> for the measured quantity and <em>objective</em> for its limit. Its advice fits a small team well: few objectives, no absolutes such as \"always\", percentiles in place of means, and do not wait for perfect numbers.</li><li><strong>Reliability</strong> means doing the right thing although parts fail. For a model the difficulty is that wrong output looks like right output, and labels come months later. So reliability gets two lines: one for \"it ran\", one for \"it looks plausible today\". The second uses what can be known at once, such as the age of the newest row, the share of students flagged, the share of answers with a source.</li><li><strong>Scalability</strong> means growing <em>and shrinking</em> with demand. For a few thousand students the growth that hurts is not traffic. It is the number of courses: ten courses with one hand-made model each need ten updates per session. A requirement worth writing is \"a new course needs configuration, no new code\".</li><li><strong>Maintainability</strong> means that someone else can find and repair the fault. The test takes an hour: a colleague who did not build the flag explains why a given student was on the list of 3 March, from stored data, code and model version.</li><li><strong>Adaptability</strong> means changing the system without stopping it. The test: a changed prompt or a refitted model goes from idea to all students within a stated time, through a stated check, and back within minutes.</li></ul><h3>The requirements of a small team, on one page</h3><table><thead><tr><th>Wish</th><th>Requirement</th><th>Measured by</th><th>Owner acts by</th></tr></thead><tbody><tr><td rowspan=\"2\">Reliable</td><td>Flag list ready by 07:00 on call days, at most one miss per session</td><td>Time of the finished file</td><td>Sending the login rule's list instead</td></tr><tr><td>Newest activity row under 26 hours old; between 1% and 20% of students above the threshold</td><td>Check at the end of the nightly job</td><td>Holding the list until someone has looked</td></tr><tr><td rowspan=\"2\">Scalable</td><td>200 questions within one minute on exam eve without loss</td><td>Load test two weeks before</td><td>Asking the vendor for a higher limit</td></tr><tr><td>New course live in one day, no new code</td><td>Next course launch</td><td>Moving the exception into configuration</td></tr><tr><td>Maintainable</td><td>Any flag of the last 12 months explained in one hour by a second person</td><td>Drill, once per session</td><td>Storing what was missing</td></tr><tr><td>Adaptable</td><td>Prompt change live in one day after passing the test set; return to the old one in 5 minutes</td><td>Dates in the change log; one practice return</td><td>Shortening the slowest step</td></tr></tbody></table><p>Six lines are enough. Left out on purpose: automatic scaling across machines, several regions, availability with four nines. Each would cost more than the harm it prevents at this size. Their absence belongs in the document too, so that nobody assumes them.</p><h3>Worked example: what may the assistant promise?</h3><p>An answer needs three parts that must all work: login, the provider's own server, and the hosted model. Let their availabilities be 99.9%, 99.9% and 99.5% (invented; use the vendor's published record).</p><ol><li><strong>Together.</strong> If failures are independent, the assistant is available for $0.999^2\\cdot0.995=0.993$ of the time. A 30-day month has 720 hours, so it is down for $0.007\\cdot720=5.0$ hours. Without independence the sum gives a safe bound: at most $0.001+0.001+0.005=0.7\\%$ down, or 5.04 hours. For rare failures the two almost coincide.</li><li><strong>Consequence.</strong> The manager's wish of 99.9%, or 43 minutes a month, cannot be met by better code of your own. The vendor alone uses 3.6 hours. A promise above the weakest necessary part is a promise made for somebody else.</li><li><strong>Fallback.</strong> When the hosted model fails, show the three best course passages from your own search, which works 99% of the time. If its failures are independent of the vendor's, both are out for $0.005\\cdot0.01=0.00005$ of the time. \"Some useful answer\" is now available for $0.999^2\\cdot0.99995=0.998$, down for 1.5 hours a month. The largest remaining terms are your own.</li><li><strong>Two promises, not one.</strong> Full answers: 99.3%. Answer or passages: 99.8%. The second is the one students feel on exam eve. Averages over a month also hide <em>when</em>: five hours on a Sunday in August are nothing, and five hours before the exam are the whole session. So count the 48 hours before exams separately.</li></ol><p><strong>Was the requirement broken?</strong> In a sample of 500 questions, 35 waited longer than 3 seconds: 7%, with 5% allowed. If the true share were 5%, the standard error would be $\\sqrt{0.05\\cdot0.95/500}=0.0097$, so the excess is about two standard errors. That is a reason to look, not yet a reason to rebuild. Decide the sample and the reaction before the first measurement. Alerts are designed in <a href=\"#/m/asd-deploy-monitor/learn/7\">service levels and incidents</a>.</p><h3>The process is a loop, and you have two of them</h3><p>Huyen draws the work as a cycle: scoping, data, model, deployment, monitoring, business analysis, and back. Her example is a model for showing advertisements. It is retrained several times, because of wrong labels, too few positive examples and old data. It goes live, and then it turns out that the metric was wrong. Two lessons for planning:</p><ul><li><strong>Go round once, quickly and badly.</strong> The wrong metric was found at the last step because the last step came last. A rule in service for one session would have shown it. So the first pass uses the baseline of <a href=\"#/m/asd-foundations/learn/0\">when to use ML</a> and everything else for real: the list, the calls, the records.</li><li><strong>Count how often you can learn.</strong> A changed prompt can be judged in a day on stored questions. The flag learns twice a year, when results arrive. In two years the assistant can go round some hundred times and the flag four times. So decisions on the flag have to be made by argument and small experiments, its label must be right the first time, and its requirement for adaptability is modest. For the assistant the danger is the opposite: a hundred rounds against the same test set will fit the test set.</li></ul><p>With language models the first loop has become shorter, because a first version needs a prompt and no training. The slow steps have not changed: agreeing on what a good answer is, and seeing whether students learn.</p><h3>Predict before you read</h3><ol><li>Two parts, each available 99% of the time, are both required. Which availability can you promise without knowing anything about their dependence?</li><li>Which line of the table would have caught a job that runs every night on last week's file?</li><li>Which requirement would you drop first for a tool with ten users, all colleagues?</li></ol><h3>Equity-QR angle</h3><p>A nightly signal has the same page, usually unwritten: ready before the open, inputs no older than a day, last good value if a vendor fails, any past position explained from stored data. One line does not carry over. A stale signal can be set to zero, and the position shrinks. A flag set to zero tells the tutor that the student is fine. \"No information\" must look different from \"no risk\".</p><h3>For the design document</h3><p>Copy the table with your own numbers, then add the promises and the refusals.</p><blockquote><p><strong>Assistant.</strong> Full answer 99.3% of the month; answer or course passages 99.8%, counted separately for the 48 hours before exams. First sentence within 3 s for 95%. Not promised: answers during vendor outages, use by more than 5,000 students. <strong>Flag.</strong> List by 07:00 on call days, otherwise the login rule; data under 26 hours old; reviewed twice a year after results. Owner of both pages: the engineer on duty. Changes to the numbers: head of teaching.</p></blockquote><h3>Leave with</h3><p>Write requirements that can fail, promise no more than the weakest necessary part delivers, and plan with the number of times you will be able to learn.</p>"
    },
    {
      "id": "asd-foundations-5",
      "title": "Framing ML problems: task type, new classes, decoupled objectives",
      "minutes": 50,
      "links": [
        {
          "label": "Huyen, Designing Machine Learning Systems, ch. 2 (ch. 5 of the early release): Framing ML Problems; Objective Functions; Decoupling Objectives",
          "url": ""
        },
        {
          "label": "Gensheimer & Narasimhan (2019), A Scalable Discrete-Time Survival Model for Neural Networks",
          "url": "https://arxiv.org/abs/1805.00917"
        },
        {
          "label": "Sener & Koltun (NeurIPS 2018), Multi-Task Learning as Multi-Objective Optimization",
          "url": "https://arxiv.org/abs/1810.04650"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Unit, moment, label: the choices that come before the task type.</li><li>The at-risk flag framed as classification, regression, ranking and survival, with the same students.</li><li>What a new class costs, for a trained softmax and for a language model.</li><li>Two objectives: when one weighted loss and two separate models give the same order (proofs), and four cases in which they do not.</li><li>The question recommender framed on half a page.</li></ul><h3>Key ideas</h3><ul><li><strong>Expected points are not risk.</strong> A student with a mean of 58 and a wide spread can be in more danger than one with a mean of 54.</li><li><strong>Cutting a number in two costs data.</strong> At a failure rate of 15% a yes-or-no label carries 43% of the information in the points, under ideal conditions.</li><li><strong>Survival is classification on student-weeks.</strong> It uses students whose outcome is not known yet, without calling them safe.</li><li><strong>A new class added to old scores takes from all classes alike,</strong> which is usually wrong. The main cost is relabeling and retesting. A language model removes only the training.</li><li><strong>If the catalog grows, make the item an input</strong> and score pairs.</li><li><strong>Decoupling.</strong> For squared error and log loss, the best single score under a weighted loss orders items as $\\alpha\\hat q+\\beta\\hat e$ does. The equality fails for absolute error, for a shared layer with little capacity, for different rows, and when the value is a product.</li><li><strong>Weights need units.</strong> Conditional means on a fixed scale can be added; raw logits cannot.</li></ul><h3>Predict before you read</h3><ol><li>Ten students are followed; three withdraw and four disappear from view. What share withdraws within four weeks?</li><li>You add a class to a softmax and keep the old scores. Which old class loses most, relative to its size?</li><li>With weights 0.6 and 0.4 and absolute error as the loss, how much does the second objective count?</li></ol><h3>Running case</h3><p>The flag becomes two simple classifiers, one for withdrawing in a given week and one for failing the exam, combined into one risk. The recommender scores pairs of student and question with two models and combines them outside: the chance of an attempt times the learning value given an attempt.</p><h3>Equity-QR angle</h3><p>Return, rank and probability of a large loss are three framings of one forecast, and a sign label throws information away in the way computed here. Keeping expected return and risk in separate models and joining them in the optimizer is decoupling. Two differences: the optimizer has a theory for its trade-off, and the weights of learning against engagement are a matter of policy that somebody has to own.</p><h3>Leave with</h3><p>Choose the output from the decision, treat unfinished cases as unfinished, and keep trade-offs outside the model, in units that somebody can defend.</p>"
    },
    {
      "id": "asd-foundations-6",
      "title": "Mind versus data: reading a learning curve",
      "minutes": 22,
      "links": [
        {
          "label": "Huyen, Designing Machine Learning Systems, ch. 2: Mind Versus Data",
          "url": ""
        },
        {
          "label": "Sutton (2019), The Bitter Lesson",
          "url": "http://www.incompleteideas.net/IncIdeas/BitterLesson.html"
        },
        {
          "label": "Brooks (2019), A Better Lesson",
          "url": "https://rodneybrooks.com/a-better-lesson/"
        },
        {
          "label": "Viering & Loog (2021), The Shape of Learning Curves: a Review",
          "url": "https://arxiv.org/abs/2103.10948"
        },
        {
          "label": "Hestness et al. (2017), Deep Learning Scaling is Predictable, Empirically",
          "url": "https://arxiv.org/abs/1712.00409"
        },
        {
          "label": "Sambasivan et al. (CHI 2021), Data Cascades in High-Stakes AI",
          "url": "https://research.google/pubs/everyone-wants-to-do-the-model-work-not-the-data-work-data-cascades-in-high-stakes-ai/"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>What the two camps really disagree about.</li><li>The learning curve as a way to decide: more data, or a better model?</li><li>Worked: floor, slope and price of waiting for the at-risk flag, and how little three points can tell.</li><li>When more data hurt, and what language models did to the argument.</li></ul><h3>Key ideas</h3><ul><li><strong>The dispute.</strong> Huyen reports two positions under the title \"Mind Versus Data\". One side holds that structure put in by people is needed: causal knowledge, suitable architectures. The other answers with experience. Sutton's essay <em>The Bitter Lesson</em> (2019) says that over 70 years general methods that use more computation have won against built-in human knowledge. Brooks replied within days that the human knowledge has only moved, into the design of networks and training, and that the total cost must be counted. Nobody disputes that data are necessary. The question is whether a finite amount is <em>sufficient</em>.</li><li><strong>For one project the question has a number.</strong> Train on parts of your data and draw the test error against the size $n$. This <strong>learning curve</strong> often looks like $$\\varepsilon(n)=\\varepsilon_\\infty+a\\,n^{-b}.$$ The floor $\\varepsilon_\\infty$ is what remains with unlimited data of this kind: noise in the outcome, plus what these features and this model cannot express. \"Data\" moves you along the curve. \"Mind\", meaning a new feature, a better label or a suitable model, gives you another curve.</li><li><strong>Slope.</strong> Halving the part above the floor takes $2^{1/b}$ times the data: 4 times for $b=0.5$, 10 times for $b=0.3$. Hestness et al. (2017) found such power laws in four fields of deep learning. In their experiments better models shifted the curve and did not seem to change the exponent.</li><li><strong>No law of nature.</strong> Viering and Loog (2021) review the literature on learning curves. Power laws and exponentials describe many of them, no form fits all, and there are documented cases in which the error <em>rises</em> with more data. So treat the formula as a way to interpolate and as a cautious guess beyond the last point.</li><li><strong>More is not more of the same.</strong> The curve assumes that new data come from the same source as the test data. Outcomes from before a change of the exam format, or labels made with another definition, are different data. Put them in only if the error on the <em>latest</em> session falls.</li></ul><h3>Worked example: wait for more students, or build a feature?</h3><p>The flag for one of the smaller courses is trained on 2,000 students with known results. Nested random subsets give the following log loss on the latest session (all numbers invented; each is an average over several subsets).</p><table><thead><tr><th>Students $n$</th><th>500</th><th>1,000</th><th>2,000</th></tr></thead><tbody><tr><td>Log loss</td><td>0.430</td><td>0.410</td><td>0.396</td></tr></tbody></table><ol><li><strong>Slope.</strong> If sizes double each time, the gains form a geometric series with ratio $2^{-b}$. The gains are 0.020 and 0.014, so $2^b=0.020/0.014=1.43$ and $b=0.51$.</li><li><strong>Floor.</strong> All future doublings together gain $0.014\\,(0.7+0.7^2+\\cdots)=0.014\\cdot\\frac{0.7}{0.3}=0.033$. The floor is $0.396-0.033=0.363$.</li><li><strong>The next doubling.</strong> It gains $0.014\\cdot0.7=0.010$, giving 0.386 at 4,000 students. At 1,000 finished students a year that takes two years.</li><li><strong>The alternative.</strong> A mock exam in week 4 adds a feature. Tried on the 600 students who happened to take one, it lowered the loss by 0.025. It costs two weeks of work and an hour of each student's time. It gives two and a half times the gain of the next doubling, within one session.</li><li><strong>How sure is the floor?</strong> Change the last value by only 0.002.<table><thead><tr><th>Loss at 2,000</th><th>$b$</th><th>Floor</th><th>Forecast at 4,000</th></tr></thead><tbody><tr><td>0.398</td><td>0.74</td><td>0.380</td><td>0.391</td></tr><tr><td>0.396</td><td>0.51</td><td>0.363</td><td>0.386</td></tr><tr><td>0.394</td><td>0.32</td><td>0.330</td><td>0.381</td></tr></tbody></table>The forecast for one doubling moves by 0.005 either way. The floor moves over a range of 0.05, more than everything we hope to gain. The next step can be read off a curve. The end of it cannot.</li></ol><p><strong>Decision.</strong> Build the mock exam now. Data arrive by themselves in the meantime. Two cautions belong beside it. The 600 students took the mock by choice, so the 0.025 may partly describe diligent students; the first full session will tell. And log loss is not the goal: check that precision among the 120 students called improves as well (<a href=\"#/m/asd-foundations/learn/2\">business and ML objectives</a>).</p><h3>Reading a curve without a formula</h3><p>Draw the error on the training data too.</p><table><thead><tr><th>What you see</th><th>What it suggests</th><th>First thing to try</th></tr></thead><tbody><tr><td>Test error still falling, training error clearly lower</td><td>The model fits noise that more rows would average out</td><td>More rows, stronger regularization, fewer features</td></tr><tr><td>Both flat and close together, error too high</td><td>The floor is reached: features or model cannot express more</td><td>A new source of information; a richer model</td></tr><tr><td>Test error rises when older data are added</td><td>The past is a different population</td><td>Recent data only, or lower weights for old rows</td></tr><tr><td>Curve jumps up and down</td><td>Test set too small to see anything</td><td>Repeat subsets; enlarge the test set</td></tr></tbody></table><p>Two details decide whether the curve is honest. The test set stays the same for all sizes and is the latest session. And subsets are drawn by whole students, or by whole classes if classes share a teacher, because rows of one student are not new information. For the second line of the table people who know the students are the best source. A tutor who says \"they stop asking questions two weeks before they stop logging in\" has just supplied a feature.</p><h3>What language models did to the argument</h3><p>For the study assistant the data side has won, on somebody else's bill. A general model trained on enormous amounts of text writes better explanations than any rule. The provider buys the far end of a learning curve that it could never have walked itself.</p><p>For the provider's own part, small and structured knowledge counts again: a clean course text, a table that links each question to the section that explains it, a definition of a good hint, 200 test questions with approved answers. The curve then has another horizontal axis, for example the number of test questions or of worked examples in the prompt, and it is often flat early. Whether it is flat has to be measured, at a cost of an afternoon.</p><p>What a hosted model does not change is the flag. Its data are few because sessions are few. Structure is cheap there: knowledge that the trend of activity says more than its level, that a mock is a small exam, and that courses resemble each other, so that a new course can borrow from old ones (<a href=\"#/m/hds-eb/learn/0\">empirical Bayes</a> does this with numbers).</p><p>A last point is not visible in any curve. Sambasivan et al. (2021) interviewed 53 practitioners in high-stakes applications and describe <em>data cascades</em>: neglected data problems that show their effects late and far downstream. Of those interviewed, 92% had met at least one. An hour with the raw rows usually comes before both camps' advice.</p><h3>Predict before you read</h3><ol><li>The gains per doubling are 0.020 and then 0.019. What does the formula say about the floor, and do you believe it?</li><li>You double the data by adding a second course. Which assumption of the curve is at risk?</li><li>Where does the knowledge of people enter a system that calls a hosted model?</li></ol><h3>Equity-QR angle</h3><p>Finance is the hard case for the data side: history grows by one year per year, and old years come from other regimes. That is why priors do so much work in quant models, from factor structure to shrinkage. The calculation above is the choice between a longer history and a new data source, and it has the same weakness: the floor cannot be read from three points. One difference favors the provider. It can create information, by adding a mock exam. Nobody can add a mock exam to the market.</p><h3>For the design document</h3><p>Write down the next step on both levers, with gain, cost and time.</p><blockquote><p><strong>At-risk flag, data plan.</strong> Curve of May: 0.430, 0.410, 0.396 at 500, 1,000 and 2,000 students, tested on the latest session. Next doubling: about 0.010, two years, free. Mock exam in week 4: up to 0.025, two weeks of work, first session in autumn; accepted. Not pursued: buying general activity data (different students). Sessions before the format change are left out: with them, the loss on the latest session rose by 0.004. The curve is redrawn after each session.</p></blockquote><h3>Leave with</h3><p>Ask which lever gives more by the next deadline. Three points of a learning curve can price the next doubling of the data. They cannot tell you how good the model could ever become.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "When ML fits",
      "note": "The inputs carry a pattern, it is too complicated to write down, known outcomes exist, the unknown is a prediction, the future resembles the data, and single errors are tolerable. It pays more when the task repeats, runs at scale and the pattern changes. Compare with a rule, not with nothing."
    },
    {
      "term": "Value of a list of calls",
      "formula": "V=k\\,(\\tau B\\,q-a),\\qquad \\text{worth making only if } q>\\frac{a}{\\tau B}",
      "note": "k calls, q = precision among them, $\\tau$ = chance that a call prevents the failure (assumed equal for all who would fail), B = value of a prevented failure, a = cost of a call. One point of precision is worth $0.01\\,k\\,\\tau B$. With q = 1 it is the ceiling for any model."
    },
    {
      "term": "Capacity-constrained metric",
      "formula": "\\text{precision@}k=\\frac{\\#\\{\\text{positives in top }k\\}}{k},\\qquad \\text{lift@}k=\\frac{\\text{precision@}k}{\\pi}",
      "note": "pi = base rate. With a fixed number k of actions and an equal effect, precision@k is the metric that follows from the value. Report it at the capacities you may really have."
    },
    {
      "term": "One list, many AUCs",
      "formula": "\\frac{h\\,(n_0-k+h)}{n_1n_0}\\ \\le\\ \\mathrm{AUC}\\ \\le\\ 1-\\frac{(n_1-h)(k-h)}{n_1n_0}",
      "note": "n1 fail, n0 pass, the list of k holds h who fail. 450 of 3,000 fail, k = 120, h = 60: from 0.13 to 0.98, all worth the same. AUC is a safe guide only if one ROC curve lies on or above the other everywhere."
    },
    {
      "term": "Positive predictive value from base rate",
      "formula": "\\text{PPV}=\\frac{\\text{TPR}\\,\\pi}{\\text{TPR}\\,\\pi+\\text{FPR}\\,(1-\\pi)}",
      "note": "With pi = 0.1, TPR 0.8 and FPR 0.2 give PPV of about 0.31. Rare outcomes make flags mostly false alarms."
    },
    {
      "term": "Cost-sensitive threshold",
      "formula": "t^*=\\frac{c_{FP}}{c_{FP}+c_{FN}},\\qquad \\text{action works with probability } u:\\ \\ p>\\frac{c}{u\\,V}",
      "note": "On calibrated probabilities. The first form assumes that right decisions cost nothing, so that acting always works. An action of cost c that saves V with probability u needs the second. If a capacity binds as well, take the highest risks above the threshold."
    },
    {
      "term": "When a proxy can replace the outcome",
      "formula": "\\mathbb E[Y\\mid W]=\\mathbb E[\\mu(S)\\mid W],\\qquad \\mu(s)=\\mathbb E[Y\\mid S=s]",
      "note": "W = version (randomized), S = proxy, Y = later outcome. Needs: given S, the version says nothing more about Y, and the relation mu is the same now as in the past data. A high past correlation of S and Y is not enough."
    },
    {
      "term": "Choosing the best of noisy variants",
      "formula": "\\mathbb E[\\text{true gain}]=\\beta\\,\\mathbb E[\\text{measured gain}],\\qquad \\beta=\\frac{\\sigma_G^2}{\\sigma_G^2+\\sigma_\\varepsilon^2}",
      "note": "Of the variant with the largest measured gain; normal gains and noise, mean zero. Noise 1.5 times the true spread: beta = 0.31. Best of 20 prompts: 3.4 points announced, 1.0 true."
    },
    {
      "term": "Latency and throughput with batching",
      "formula": "\\text{throughput}=\\frac{b}{t(b)},\\qquad \\text{latency}\\approx \\underbrace{\\frac{b-1}{2\\lambda}}_{\\text{avg wait to fill}}+t(b)",
      "note": "b = batch size, t(b) = time per batch, lambda = arrival rate. Average latency for full batches and even arrivals; the first request of a batch waits twice the fill term. Stable only if b/t(b) exceeds lambda. Choose per job: throughput for a nightly index, latency when someone waits."
    },
    {
      "term": "Availability of a chain",
      "formula": "A=\\prod_i A_i\\ \\text{(independent)},\\qquad 1-A\\le\\sum_i(1-A_i),\\qquad \\text{downtime}=(1-A)\\,T",
      "note": "All parts needed. The bound needs no independence. 99.9%, 99.9% and 99.5% give 99.3%, or 5 hours in 30 days. Never promise more than the weakest necessary part. A single 99.9% allows 43.2 minutes a month."
    },
    {
      "term": "A requirement that can fail",
      "note": "Quantity, limit, conditions, how it is measured, who acts when it fails. Write reliability, scalability, maintainability and adaptability in this form, and add what is not promised. Then count how often you can learn: a prompt in a day, the flag twice a year."
    },
    {
      "term": "Targets of the losses",
      "formula": "\\text{squared error}\\to\\mathbb E[y\\mid x],\\qquad \\text{absolute error}\\to\\operatorname{median}(y\\mid x),\\qquad \\text{log loss}\\to \\Pr(y=1\\mid x)",
      "note": "RMSE is at least MAE and is dominated by large errors. Class weights change the target: the output is then no longer the risk."
    },
    {
      "term": "Cross-entropy (multiclass) and multilabel loss",
      "formula": "L_{\\text{mc}}=-\\log \\hat p_{y},\\qquad L_{\\text{ml}}=-\\sum_{j}\\big[y_j\\log\\hat p_j+(1-y_j)\\log(1-\\hat p_j)\\big]",
      "note": "Multiclass: one softmax, exactly one true class. Multilabel: independent sigmoids, any number of true labels (or one binary model per label)."
    },
    {
      "term": "Survival as classification",
      "formula": "S_t=\\prod_{s\\le t}(1-h_s),\\qquad L=\\prod_i\\prod_{s\\le t_i}h_s(x_i)^{y_{is}}\\,(1-h_s(x_i))^{1-y_{is}}",
      "note": "One row per student and week, label 1 only in the week of withdrawal, any classifier with log loss. Requires that being lost from view does not depend on the coming withdrawal, given x."
    },
    {
      "term": "Cutting a number in two",
      "formula": "R=\\frac{\\varphi(z)^2}{\\Phi(z)(1-\\Phi(z))},\\qquad z=\\frac{c-\\mu}{\\sigma}",
      "note": "Share of the information about the mean that a yes-or-no label keeps, for a normal outcome with known spread: 64% at a rate of 50%, 43% at 15%. Expected points and risk can also order two students differently."
    },
    {
      "term": "Growing set of classes",
      "formula": "P_{\\text{head}}=dN+N,\\qquad p_j^{\\text{new}}=(1-r)\\,p_j",
      "note": "d = last hidden width, N = classes. Adding a class with probability r to old scores takes from all classes in proportion, which is usually wrong; relabeling and retesting are the main cost. If the set keeps growing, make the item an input: f(user, context, item)."
    },
    {
      "term": "Coupled versus decoupled objectives",
      "formula": "\\text{coupled: } \\min_\\theta\\ \\alpha L_q(\\theta)+\\beta L_e(\\theta);\\qquad \\text{decoupled: } s(x)=\\alpha\\,\\hat q(x)+\\beta\\,\\hat e(x)",
      "note": "Same order for squared error and log loss with ideal models, and for linear least squares on the same rows. Not for absolute error, a shared layer of limited capacity, or different rows. Both parts must be conditional means in fixed units. If the value is a product, rank by P(attempt) times E[q | attempt]."
    },
    {
      "term": "Learning-curve power law",
      "formula": "\\varepsilon(n)\\approx\\varepsilon_\\infty+a\\,n^{-b}",
      "note": "eps_inf = floor (noise plus what features and model cannot express). Multiplying n by m divides the excess by m^b. With sizes that double, successive gains shrink by the factor 2^(-b). Three points can price the next doubling; they leave the floor almost open."
    }
  ],
  "flashcards": [
    {
      "q": "What do you compute before building any model, to know the most it could add?",
      "a": "The value of the list with perfect knowledge minus the value of the list that a simple rule makes. In the lesson: €51,840 − €14,400 = €37,440 a year. If the project costs more, the discussion is over. The model's own gain over the rule must then pay its upkeep."
    },
    {
      "q": "Four conditions under which DMLS says not to use ML?",
      "a": "It is unethical; a simpler solution works; a single error can be devastating; it is not cost-effective. Even then, ML may solve one component (e.g. match a query to an FAQ, else route to a human)."
    },
    {
      "q": "How can a provider launch a predictive feature with no training data?",
      "a": "Zero-shot transfer from a related task, online learning in production, or humans making the predictions first so that their decisions become labels (\"fake it till you make it\"). The last one also creates a rule baseline."
    },
    {
      "q": "Five axes on which ML in production differs from research?",
      "a": "Objectives (many stakeholders versus one metric), computational priority (fast inference and low latency versus fast training and throughput), data (messy and shifting versus clean and static), fairness (important versus optional), interpretability (required versus optional)."
    },
    {
      "q": "Batch of 100 processed in 50 ms versus one query in 10 ms: latency and throughput of each?",
      "a": "Single: 10 ms latency, 100 queries/s. Batched: 50 ms latency (plus time to fill the batch), 2,000 queries/s. Batching increases both."
    },
    {
      "q": "Why do ML systems \"fail silently\", and what does that imply for reliability engineering?",
      "a": "A wrong prediction is returned exactly like a right one: no crash, no error code. Ground truth may arrive late or never. Reliability needs checks computable at prediction time: input validation, score and flag-rate distributions, proxies, plus delayed evaluation when labels arrive."
    },
    {
      "q": "Why is precision@k often a better ML metric than AUC for an intervention with limited capacity?",
      "a": "Only the chosen set counts. With an equal effect the list is worth $k(\\tau Bq-a)$, which depends on precision $q$ alone. The same 120 students are compatible with an AUC from 0.13 to 0.98, and two models can swap order on the two metrics. AUC decides only if one ROC curve dominates."
    },
    {
      "q": "Give the cost-minimizing decision threshold for calibrated probabilities. What if the action works only sometimes?",
      "a": "$t^*=c_{FP}/(c_{FP}+c_{FN})$ if right decisions cost nothing. If an action of cost $c$ saves $V$ with probability $u$, act when $p\\gt c/(uV)$. A call for 8 that prevents one failure in four at 200 each: $p\\gt0.16$, not $8/208=0.04$."
    },
    {
      "q": "Why can't a multiclass softmax over all apps (or QBank items) cope with a growing catalog, and what framing fixes it?",
      "a": "The head has one output per class, so adding a class changes the architecture and requires retraining. Keeping the old scores takes the new share from all classes in proportion, usually wrongly. Score (user, context, item) with one output, or use item embeddings in a two-tower model: new items can be scored at once, as well as their features allow."
    },
    {
      "q": "Two ways to handle multilabel classification?",
      "a": "One model with a multi-hot target and independent sigmoid outputs (sum of binary cross-entropies), or one binary classifier per label."
    },
    {
      "q": "Two reasons DMLS gives for decoupling objectives into separate models?",
      "a": "The weighting can be changed without retraining (combine scores at ranking time), and each model can be maintained on its own schedule. A third reason: the two labels often exist on different rows, for example a learning value only where the question was attempted."
    },
    {
      "q": "What must be true of two model scores before $\\alpha\\hat q+\\beta\\hat e$ is meaningful?",
      "a": "Both must be conditional means in fixed units: then $\\alpha$ is the value of one unit of learning and $\\beta$ that of one attempt. They need not be probabilities; an expected number of clicks will do. A raw logit, or a score standardized anew in each batch, changes its scale at the next training, and with it the policy."
    },
    {
      "q": "Which items can rank first under $\\alpha q+\\beta e$ for some positive weights?",
      "a": "Only Pareto-optimal ones (not dominated on both scores), and specifically those on the upper convex hull of the score set. A dominated item never ranks first."
    },
    {
      "q": "When may a quick proxy stand in for a late outcome, and why is a high past correlation not enough?",
      "a": "If the whole effect of the version passes through the proxy, and the old relation between proxy and outcome still holds. Correlation describes how things used to vary, not what happens when the proxy is pushed. In Bastani et al. (2025) practice scores rose by 48% with a plain chat assistant and exam scores fell by 17%."
    },
    {
      "q": "Learning curve $\\varepsilon=\\varepsilon_\\infty+a n^{-0.5}$: how much more data halves the excess error?",
      "a": "Four times as much, since $(4n)^{-0.5}=n^{-0.5}/2$. With $b=0.3$ it takes $2^{1/0.3}\\approx10$ times as much. The formula interpolates well; three points say almost nothing about the floor $\\varepsilon_\\infty$."
    },
    {
      "q": "One weighted loss, or two models whose scores are added: when do they give the same order?",
      "a": "With ideal models under squared error or log loss, and for every sample with linear least squares on the same rows. Not with absolute error (the larger weight wins outright), with a shared layer of limited capacity, with different rows for the two labels, or when the value is a product."
    },
    {
      "q": "What did Perdomo et al. find about Wisconsin's dropout early-warning system?",
      "a": "Its scores ranked students well, but the estimated effect on graduation was a single-digit percentage increase, and no effect at all could not be ruled out. Ranking by school and district features alone also found students in need (68% of its lowest group graduated, against 61% with all features), so individual scores added little."
    },
    {
      "q": "Some students have neither withdrawn nor finished yet. How do you use them in training?",
      "a": "As censored cases: one row per student and week observed, label 1 only in the week of withdrawal, any classifier with log loss. Counting them as \"stayed\" makes the risk too low, and dropping them makes it too high. Assumption: being lost from view does not depend on the coming withdrawal, given the features."
    }
  ],
  "projects": [
    {
      "id": "asd-foundations-p1",
      "title": "Rule versus model for an early-warning list, judged at advisor capacity",
      "level": "core",
      "hours": "8–12",
      "goal": "Frame an at-risk-student prediction from public learning-analytics data, build a rule baseline and a simple model (the AI writes the code; you specify the framing and explain each result), and compare them on the metric the decision actually uses: precision and expected value in the top k each week, at prediction dates that respect what was known at the time. The point is the framing, the label definition and the metric choice, not the model.",
      "data": "Open University Learning Analytics Dataset (OULAD), CC BY 4.0, about 32,000 students in 7 modules with registration, assessment and daily virtual-learning-environment click data: https://archive.ics.uci.edu/dataset/349/open+university+learning+analytics+dataset. It is a real but anonymized public dataset; use it only for this exercise and never mix in employer or customer data. All costs and values are your stated assumptions.",
      "steps": [
        "Write the framing before any code: the decision (who is contacted each week), the capacity k, the label (fail or withdraw by module end), the prediction dates (for example day 30, 60, 90 of the presentation), and the features allowed at each date. Explain why each feature is or is not available at that date.",
        "Rule baseline: flag students with no click activity in the last 14 days, ordered by days inactive, and a second rule based on missing or low first assessment scores.",
        "Model: logistic regression and one gradient-boosted tree model on the same point-in-time features. Train on earlier presentations (2013) and evaluate on later ones (2014): a temporal split, not a random one.",
        "Report AUC, precision@k and lift@k for k at 5% and 10% of the cohort, at each prediction date, for both rules and both models. Next to each list, give the range of AUC values compatible with its hits. Show a case where the AUC ranking and the precision@k ranking disagree, or explain why none occurred.",
        "Calibrate the model and convert scores to expected value per contact under stated assumptions (value of a saved student, probability an outreach saves an at-risk student, cost per contact); find the value-maximizing k and compare it with the break-even precision a/(tau B).",
        "Fairness check: precision and recall in the top k by available demographic groups (age band, region, deprivation band) and a short discussion of which features act as proxies."
      ],
      "deliverables": [
        "A one-page framing note (decision, label, horizon, point-in-time feature list).",
        "A results table: rules versus models by prediction date, AUC, precision@k, lift@k, expected value at the chosen k.",
        "A short memo arguing whether the model is worth operating over the rule, including its maintenance cost."
      ],
      "acceptance": [
        "No feature uses information dated after the prediction date (a list maps each feature to its timestamp source), and the evaluation presentations are strictly later than the training ones.",
        "The rule baseline is reported at the same k and dates as the models, and the memo states the gap in precision@k with a bootstrap interval over students.",
        "The value calculation states every assumption as an assumption and shows how the chosen k changes when the outreach success probability is halved.",
        "The memo explains why measured precision on historical data does not equal the value of the intervention (no outreach happened in the data; the effect of outreach is unknown without an experiment)."
      ],
      "extensions": [
        "Add a survival framing (one row per student and week, a classifier for the weekly hazard) and compare the lists it produces with the binary model's.",
        "Following Perdomo et al., compare individual scores with a targeting rule that uses only course-level and region-level information, at the same k."
      ]
    },
    {
      "id": "asd-foundations-p2",
      "title": "Coupled versus decoupled objectives in a practice-item recommender (simulation)",
      "level": "stretch",
      "hours": "8–12",
      "goal": "Simulate students and practice items where learning value and engagement conflict, then compare a single model trained on a weighted sum of losses with two separately trained models combined at ranking time. Measure what each approach costs when the policy weight changes, and what happens to the policy when one score changes its units. You specify the simulation and the experiments; the AI writes the code; you explain each result.",
      "data": "Fully synthetic. Students have latent ability per topic; items have topic, difficulty and an 'appeal' attribute. Probability of attempting an item rises with appeal and falls with difficulty; learning gain is highest for items slightly above current ability. All parameters are invented and documented.",
      "steps": [
        "Write the generative model and justify each relationship in one sentence. Generate logs from a random recommendation policy (so both outcomes are observed for many student-item pairs).",
        "Train (i) a quality model predicting learning gain, on attempted items only (the gain of an item nobody opened is not observed) and (ii) an engagement model predicting attempt probability; and (iii) one shared model with two heads trained on alpha L_q + beta L_e for five values of alpha, with L_q counted on attempted items only.",
        "For weights w in a grid, rank items by w q + (1-w) e using the decoupled models, and by the joint model for the five trained alphas. Simulate one week of recommendations and record mean learning gain and attempt rate. Add one more policy, the product of attempt probability and learning gain given an attempt, which is the expected gain per item shown.",
        "Plot both families of policies in (attempt rate, learning gain) space and identify the Pareto front. Report how many training runs each approach needed.",
        "Repeat after replacing the engagement model's probability with a score on another scale (logit times 3) and show how the meaning of w changes.",
        "Introduce a drift: item appeal changes weekly while learning value does not. Compare retraining cost for each approach when only the engagement model needs updating."
      ],
      "deliverables": [
        "Simulation and experiment notebook with the generative model documented.",
        "A Pareto plot comparing decoupled and coupled policies, with training-run counts.",
        "A one-page explanation of when a joint model is worth it (shared representation, little data) and when decoupling wins."
      ],
      "acceptance": [
        "The decoupled policy sweep uses exactly two trained models, and the report shows its front alongside the coupled front with intervals over at least 5 simulation seeds.",
        "The rescaling experiment quantifies the shift in the optimal w after the score rescaling.",
        "The drift experiment reports how many models were retrained under each approach and the resulting learning-gain difference."
      ],
      "extensions": [
        "Replace the weighted sum with a constraint (maximize learning gain subject to attempt rate at least a target) and compare with the weighted sum.",
        "Try a gradient-based multi-objective method such as the one in Sener and Koltun and compare its front with the weight sweep."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The ideas in these two chapters have aged well and the arguments have moved up a level. That production ML is mostly data, operations and objectives rather than model architecture is now common ground, backed by interview studies and deployment surveys. The open fronts are about objectives and value: whether individual predictions improve outcomes when they drive interventions (social-prediction studies such as the Wisconsin early-warning evaluation suggest the gain can be modest), how to steer by short-term proxies for long-term outcomes, how to make the trade-off between conflicting objectives explicit, and how the mind-versus-data argument changes when foundation models supply the data side off the shelf and the remaining design work is framing, evaluation and integration.",
    "threads": [
      {
        "title": "Does prediction help when it triggers an intervention?",
        "why": "Early-warning systems in education are a clean test of the chain from ML metric to business outcome. Perdomo et al. find that accurate individual risk scores in Wisconsin had a modest effect on graduation at best (a null effect could not be ruled out) and that ranking by school and district features alone would also direct help to students who need it. Performative prediction formalizes a second problem: when predictions change outcomes, the training labels themselves move. Fairness work in education adds that accurate scores can still distribute help unequally.",
        "refs": [
          {
            "label": "Perdomo, Britton, Hardt & Abebe (2023) — Difficult Lessons on Social Prediction from Wisconsin Public Schools",
            "url": "https://arxiv.org/abs/2304.06205"
          },
          {
            "label": "Perdomo, Zrnic, Mendler-Dünner & Hardt (ICML 2020) — Performative Prediction",
            "url": "https://arxiv.org/abs/2002.06673"
          },
          {
            "label": "Kizilcec & Lee (2020) — Algorithmic Fairness in Education",
            "url": "https://arxiv.org/abs/2007.05443"
          }
        ]
      },
      {
        "title": "Objectives, proxies and explicit trade-offs",
        "why": "Business outcomes arrive late, so teams optimize proxies, and optimizing a proxy weakens its link to the outcome. Surrogate indices give a way to predict long-run effects from many short-run outcomes, valid if the whole effect passes through them; multi-objective optimization gives a way to trace Pareto fronts instead of fixing weights; Manheim and Garrabrant separate four mechanisms behind Goodhart's law; Bastani et al. show a proxy that pointed the wrong way, with better practice and worse exams; the recommender-alignment literature documents what happens when engagement is the only objective.",
        "refs": [
          {
            "label": "Athey, Chetty, Imbens & Kang (2016) — Estimating Treatment Effects using Multiple Surrogates",
            "url": "https://arxiv.org/abs/1603.09326"
          },
          {
            "label": "Sener & Koltun (NeurIPS 2018) — Multi-Task Learning as Multi-Objective Optimization",
            "url": "https://arxiv.org/abs/1810.04650"
          },
          {
            "label": "Stray et al. (2021) — What are you optimizing for? Aligning Recommender Systems with Human Values",
            "url": "https://arxiv.org/abs/2107.10939"
          },
          {
            "label": "Manheim & Garrabrant (2018) — Categorizing Variants of Goodhart's Law",
            "url": "https://arxiv.org/abs/1803.04585"
          },
          {
            "label": "Bastani et al. (PNAS 2025) — Generative AI without guardrails can harm learning: Evidence from high school mathematics",
            "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12232635/"
          }
        ]
      },
      {
        "title": "Production ML is mostly not the model",
        "why": "The research-versus-production contrast in DMLS ch.1 has empirical support: hidden technical debt in glue code and data dependencies, deployment surveys organized by life-cycle stage, interviews in which engineers name velocity, validation and versioning as what matters, and data cascades caused by under-valued data work. The open question is which of these costs shrink when the model is a hosted foundation model and which grow.",
        "refs": [
          {
            "label": "Sculley et al. (NIPS 2015) — Hidden Technical Debt in Machine Learning Systems",
            "url": "https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html"
          },
          {
            "label": "Paleyes, Urma & Lawrence (2022) — Challenges in Deploying Machine Learning: a Survey of Case Studies",
            "url": "https://arxiv.org/abs/2011.09926"
          },
          {
            "label": "Shankar, Garcia, Hellerstein & Parameswaran (2022) — Operationalizing Machine Learning: An Interview Study",
            "url": "https://arxiv.org/abs/2209.09125"
          },
          {
            "label": "Sambasivan et al. (CHI 2021) — Data Cascades in High-Stakes AI",
            "url": "https://research.google/pubs/everyone-wants-to-do-the-model-work-not-the-data-work-data-cascades-in-high-stakes-ai/"
          }
        ]
      },
      {
        "title": "Mind versus data after foundation models",
        "why": "Learning curves turn the argument into a number for one project, although no single shape fits them all (Viering and Loog). Scaling results made the data-and-compute side of the argument concrete, and foundation models now deliver it as a service. What remains for a system designer is the structure around the model: framing, retrieval of the organization's own material, evaluation and guardrails. Critics of pure scaling argue that structure and total human effort were always part of the cost. For small, shifting, rare-outcome domains such as education analytics, the question is open in practice.",
        "refs": [
          {
            "label": "Kaplan et al. (2020) — Scaling Laws for Neural Language Models",
            "url": "https://arxiv.org/abs/2001.08361"
          },
          {
            "label": "Brooks (2019) — A Better Lesson",
            "url": "https://rodneybrooks.com/a-better-lesson/"
          },
          {
            "label": "Halevy, Norvig & Pereira (2009) — The Unreasonable Effectiveness of Data",
            "url": "https://research.google/pubs/the-unreasonable-effectiveness-of-data/"
          },
          {
            "label": "Marcus (2018) — Deep Learning: A Critical Appraisal",
            "url": "https://arxiv.org/abs/1801.00631"
          },
          {
            "label": "Viering & Loog (2021) — The Shape of Learning Curves: a Review",
            "url": "https://arxiv.org/abs/2103.10948"
          }
        ]
      }
    ],
    "openQuestions": [
      "When an early-warning score triggers outreach, how should the model be retrained on outcomes that the outreach itself changed, and how much randomization is ethically acceptable to keep the labels informative?",
      "Can a surrogate index built from engagement and mock-exam scores predict the effect of a platform change on exam pass rates well enough to replace waiting for the sitting?",
      "Is there a principled way to choose the weights in a decoupled ranking score, or is it irreducibly a policy decision that should be made by accountable people and logged?",
      "For which education tasks does a general foundation model plus retrieval beat a small task-specific model trained on the provider's data, once cost, latency and auditability are counted?",
      "How much of the research-versus-production gap closes when the model is hosted by a vendor, and which new gaps (vendor drift, opaque updates, cost volatility) replace it?"
    ],
    "brainstorm": [
      "List every prediction your current team makes on a schedule. For each, name the decision it feeds and the capacity of that decision. Which one is evaluated with a metric that ignores the capacity?",
      "Take one rule in your own pipeline that a model could replace. Estimate the rule's precision at the capacity it is used at, then decide what gap a model must clear to pay for its maintenance.",
      "Pick a long-horizon outcome you care about (a pass rate, a strategy's live Sharpe). Which short-horizon proxies do you steer by, and what evidence links them to the outcome?",
      "Write down two objectives in your work that are currently blended in one model or one score. Would decoupling them change who decides the trade-off?"
    ]
  }
});
