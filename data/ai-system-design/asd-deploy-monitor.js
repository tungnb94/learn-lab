LAB.module("ai-system-design", {
  "id": "asd-deploy-monitor",
  "order": 4,
  "title": "Deployment, monitoring and experiments in production",
  "summary": "Follows Kästner, Machine Learning in Production (free online), chapters 4 to 8, 10, 13, 14 and 16 to 19. Serve a prediction, choose where the model runs, combine models with rules, understand why deployed models fail and feed on their own output, design for mistakes, check data and drift, set service levels, test code that AI wrote, measure quality when labels are missing or treated, update on a schedule or because a vendor retires a model, and run experiments. The statistics are proved: cascade cost and accuracy, the self-defeating flag, importance weighting and label shift, alert precision, Horvitz–Thompson audits, the best update interval, sample size and design effect. Running example: a course provider with an at-risk flag and a study assistant on a hosted model; every lesson adds a part to one design document.",
  "sources": [
    {
      "label": "Kästner, Machine Learning in Production: From Models to Products (free online, licence CC BY-NC-ND 4.0; the lessons are original text with their own examples)",
      "url": "https://mlip-cmu.github.io/book/"
    },
    {
      "label": "Sculley et al. (NIPS 2015) — Hidden Technical Debt in Machine Learning Systems",
      "url": "https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html"
    },
    {
      "label": "Breck, Cai, Nielsen, Salib & Sculley (IEEE Big Data 2017) — The ML Test Score: A Rubric for ML Production Readiness and Technical Debt Reduction",
      "url": "https://research.google/pubs/the-ml-test-score-a-rubric-for-ml-production-readiness-and-technical-debt-reduction/"
    },
    {
      "label": "Chen, Zaharia & Zou (2023) — FrugalGPT",
      "url": "https://arxiv.org/abs/2305.05176"
    },
    {
      "label": "Perdomo, Zrnic, Mendler-Dünner & Hardt (ICML 2020) — Performative Prediction",
      "url": "https://arxiv.org/abs/2002.06673"
    },
    {
      "label": "Chaney, Stewart & Engelhardt (RecSys 2018) — How Algorithmic Confounding in Recommendation Systems Increases Homogeneity and Decreases Utility",
      "url": "https://arxiv.org/abs/1710.11214"
    },
    {
      "label": "Lipton, Wang & Smola (ICML 2018) — Detecting and Correcting for Label Shift with Black Box Predictors",
      "url": "https://arxiv.org/abs/1802.03916"
    },
    {
      "label": "Rabanser, Günnemann & Lipton (NeurIPS 2019) — Failing Loudly: An Empirical Study of Methods for Detecting Dataset Shift",
      "url": "https://arxiv.org/abs/1810.11953"
    },
    {
      "label": "Podkopaev & Ramdas (ICLR 2022) — Tracking the risk of a deployed model and detecting harmful distribution shifts",
      "url": "https://arxiv.org/abs/2110.06177"
    },
    {
      "label": "Google, Site Reliability Workbook, ch. 5 — Alerting on SLOs",
      "url": "https://sre.google/workbook/alerting-on-slos/"
    },
    {
      "label": "Anthropic (January 2026) — Demystifying evals for AI agents",
      "url": "https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents"
    },
    {
      "label": "Lakkaraju, Kleinberg, Leskovec, Ludwig & Mullainathan (KDD 2017) — The Selective Labels Problem",
      "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC5958915/"
    },
    {
      "label": "Ash & Adams (NeurIPS 2020) — On Warm-Starting Neural Network Training",
      "url": "https://arxiv.org/abs/1910.08475"
    },
    {
      "label": "Kohavi, Deng, Frasca, Longbotham, Walker & Xu (KDD 2012) — Trustworthy Online Controlled Experiments: Five Puzzling Outcomes Explained",
      "url": "https://exp-platform.com/puzzling-outcomes/"
    },
    {
      "label": "Chapelle, Joachims, Radlinski & Yue (TOIS 2012) — Large-Scale Validation and Analysis of Interleaved Search Evaluation",
      "url": "https://www.cs.cornell.edu/people/tj/publications/chapelle_etal_12a.pdf"
    }
  ],
  "lessons": [
    {
      "id": "asd-deploy-monitor-1",
      "title": "Serving a prediction",
      "minutes": 22,
      "links": [
        {
          "label": "Kästner, Machine Learning in Production, ch. 10: Feature Encoding; Model Serving Infrastructure",
          "url": "https://mlip-cmu.github.io/book/10-deploying-a-model.html"
        },
        {
          "label": "Sculley et al. (NIPS 2015), Hidden Technical Debt in Machine Learning Systems",
          "url": "https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html"
        },
        {
          "label": "Breck et al. (MLSys 2019), Data Validation for Machine Learning",
          "url": "https://mlsys.org/Conferences/2019/doc/2019/167.pdf"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>What one prediction consists of, and why it is easy to copy to many machines.</li><li>Four ways to serve it: library, service, batch job, cached table; how to choose for each model of one product.</li><li>The same feature code in training and in serving, with a worked example of what goes wrong otherwise.</li><li>Who reads the prediction, and why that list has to be written down.</li></ul><h3>Key ideas</h3><ul><li><strong>A prediction is a function call with three parts.</strong> Encode the raw input into the features the model expects, run the model, turn its output into something the caller can use. None of the parts normally keeps state between calls: whatever the model must know arrives with the input. That is why serving more traffic is mostly a matter of starting more copies, and why the hard questions are elsewhere: where the features come from, how old the answer may be, and who depends on it.</li><li><strong>Four ways to serve.</strong><table><thead><tr><th>Shape</th><th>How it works</th><th>Fits when</th><th>Main weakness</th></tr></thead><tbody><tr><td>Library</td><td>The model is a file loaded by the program that needs it; a local call</td><td>The model is small and one program uses it</td><td>A new model means a new release of that program</td></tr><tr><td>Service</td><td>A separate process answers requests over the network</td><td>Several callers, special hardware, frequent model changes</td><td>Network delay, and one more thing that can be down</td></tr><tr><td>Batch job</td><td>A scheduled job scores everybody and stores the results</td><td>You can list all inputs in advance and the decision is not urgent</td><td>The score is as old as the last run</td></tr><tr><td>Cached table</td><td>Answers are computed once per distinct input and looked up</td><td>Few distinct inputs, each expensive</td><td>Old answers stay after the model or the content changes</td></tr></tbody></table></li><li><strong>Two questions decide most cases.</strong> Can I list the inputs before anyone asks? How old may the answer be when it is used? If the inputs can be listed and a day-old answer is acceptable, use a batch job: it can be rerun, inspected before anybody sees it, and it fails at night instead of in front of a student. Otherwise you need a call at request time, as a library if the model is small, as a service if it is not. Shapes mix: slow parts computed at night, fast parts at request time.</li><li><strong>A cache needs a key and an expiry rule.</strong> The key must contain everything that changes the answer: the input, the model version, the prompt version, the version of the course content. A cached explanation of question 512 that outlives a correction of question 512 is a wrong answer that no model evaluation will find.</li><li><strong>One definition of each feature.</strong> Training computes features over history; serving computes them for now. If two pieces of code do this, they will disagree on time zones, late events or missing values, and the model receives inputs it was never trained on. This is <em>training–serving skew</em>. The first remedy is plain: one function, imported by both sides, versioned together with the model. The second is a check. Store the features exactly as they were at the moment of serving, recompute them later with the training code, and compare row by row.</li><li><strong>Time travel.</strong> Breck et al. (2019) name a form of skew that shared code does not prevent: the training job asks the database for a value <em>today</em>, while at serving time the value was what was known <em>then</em>. \"Questions answered\" read in June for a prediction made in March contains three extra months. Training rows need values as of the prediction time. The same paper reports that, in one app recommender at Google, some features were always missing in the serving logs and always present in training; removing the difference raised the install rate on the store's main page by 2%.</li><li><strong>Know your consumers.</strong> Sculley et al. (2015) describe undeclared consumers: people who find the table of scores useful and build on it without telling you. From then on every improvement of the model changes a report or a rule you have never seen. Give each consumer read access by name and keep the list next to the model.</li></ul><h3>Worked example: one line of date arithmetic</h3><p>All data here are invented. The at-risk model is a logistic regression with the feature \"practice hours in the last 7 days\" and coefficient $-0.5$ per hour. Training used seven complete days. The live job runs on Monday at 06:00 and counts \"today and the six days before\", so its window holds six complete days and a few quiet hours.</p><ol><li>A student who practices 4 hours a week, evenly spread, now shows about $4\\cdot 6/7=3.43$ hours. Nothing about the student changed.</li><li>The log-odds of failing rise by $0.5\\cdot(4-3.43)=0.286$.</li><li>With a correct risk of $0.28$ the log-odds are $\\ln(0.28/0.72)=-0.944$. The live value is $-0.659$, that is, a risk of $0.34$.</li><li>The provider calls students above $0.30$. This student is called because of a date calculation, and so is everybody else just below the line.</li></ol><p>No error is raised, the scores look plausible, and an offline test cannot see it, because the offline test uses the training code. The row-by-row comparison finds it on the first day: nearly every student who practices has a live value below the recomputed one.</p><h3>Running case</h3><p>The provider has about 3,000 active students and three models, and each gets a different shape.</p><ul><li><strong>At-risk flag: batch.</strong> Tutors plan calls once a day. Scoring 3,000 students at 5 ms each takes 15 seconds, so computing cost plays no part in the decision. What matters is that the list can be checked before tutors open it.</li><li><strong>Question recommender: library.</strong> It reacts to the answer given a second ago and is a small model, so it lives inside the course server. A separate service would add a network call and a deployment for no gain at this size.</li><li><strong>Study assistant: service for free text, cached table for the rest.</strong> Free questions cannot be listed in advance. \"Explain the solution of question $n$\" can: there are only 2,000 questions in the bank. Take 1,500 input and 250 output tokens per explanation. On 27 December 2026 one provider's list price for a large model was 4 USD per million input tokens and 20 USD per million output tokens, half of that for asynchronous batch jobs. Generating all explanations once costs $2{,}000\\cdot(0.006+0.005)=22$ USD, or 11 USD as a batch job. Generating one at each of 60,000 clicks would cost 660 USD. The larger gain is that a teacher can read 2,000 explanations before students do, and cannot read 60,000.</li></ul><p>Streaming features, separate online stores and fleets of model servers solve problems of much larger traffic. The later lesson on <a href=\"#/m/asd-infra-people/learn/3\">versioning, provenance and the feature store</a> says when a shared store of features begins to pay.</p><h3>Predict before you read</h3><ol><li>A tutor asks for the flag to be \"real time\". Which question do you ask back before you build anything?</li><li>In the worked example, would a check of the feature's range (0 to 60 hours) have caught the error?</li><li>The prompt of the assistant changes. Which entries of the explanation table are still valid?</li></ol><h3>Equity-QR angle</h3><p>End-of-day scoring is a batch job, and skew is the difference between the research factor and the live one: another holiday calendar, a restated figure, a universe filter applied at another hour. Time travel is look-ahead bias under a different name. The daily replay is the same tool in both worlds: recompute yesterday's live values from the research path and explain every difference. One thing is easier in trading. A wrong position shows up in the P&amp;L sooner or later; a student who was called for no reason, or never called, leaves no such trace.</p><h3>For the design document</h3><p>One row per model: shape, trigger, oldest acceptable answer, feature code, consumers, behavior when it is missing.</p><blockquote><p><strong>At-risk flag.</strong> Batch job, daily at 05:00, scores at most one day old. Features: <code>features.py</code>, imported by the training and the scoring job, version stored with every score. Live feature values are kept 90 days; a nightly job recomputes yesterday's and reports any student with a difference above 1%. Consumers: tutor list, weekly report to the head of teaching; nobody else has read access. If the job fails, tutors see yesterday's list with its date in red; after two days, the list is replaced by \"no login for 10 days\".</p></blockquote><h3>Leave with</h3><p>Choose the shape from two facts, whether the inputs can be listed and how old an answer may be. Then make sure that training and serving share one feature definition, and prove it every day by replaying yesterday.</p>"
    },
    {
      "id": "asd-deploy-monitor-2",
      "title": "Where the model runs",
      "minutes": 20,
      "links": [
        {
          "label": "Kästner, Machine Learning in Production, ch. 10: Deployment Architecture Trade-offs",
          "url": "https://mlip-cmu.github.io/book/10-deploying-a-model.html"
        },
        {
          "label": "One provider's current price list, for the hosted option (prices change; read 27 December 2026)",
          "url": "https://platform.claude.com/docs/en/about-claude/pricing"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Three places a model can run: a provider's hosted API, a server you control, the student's own device.</li><li>What each choice fixes for cost, delay, offline use, data, updates and experiments.</li><li>A latency budget worked by hand, and why percentiles do not add up the way averages do.</li></ul><h3>Key ideas</h3><ul><li><strong>The place decides more than speed.</strong><table><thead><tr><th></th><th>Hosted API</th><th>Your own server</th><th>Student's device</th></tr></thead><tbody><tr><td>Who pays for computing</td><td>You, per call</td><td>You, per hour, used or not</td><td>The student: battery, memory, download</td></tr><tr><td>Works offline</td><td>No</td><td>No</td><td>Yes</td></tr><tr><td>Where the data go</td><td>To a third party</td><td>Your systems</td><td>Can stay on the device</td></tr><tr><td>Changing the model</td><td>You pick a version; the provider retires old ones</td><td>Any time, for everybody at once</td><td>Slow; old versions stay in use for months</td></tr><tr><td>Seeing what happens</td><td>Inputs and outputs, if you log them</td><td>Everything</td><td>Only what the device sends back, later</td></tr><tr><td>Largest model</td><td>Very large</td><td>What your hardware holds</td><td>What the weakest supported phone holds</td></tr></tbody></table></li><li><strong>Start from requirements that rule a place out.</strong> \"Must work in a train tunnel\" excludes both servers. \"Needs a model of the best available quality\" excludes the phone. \"Answers may not leave our systems\" excludes the hosted API, unless a contract settles it. Often one place survives. Compare cost only among the places that are left.</li><li><strong>Client-side models are hard to take back.</strong> On a server, a bad model is replaced in minutes and two versions can be compared by sending students to one or the other. On devices, some students skip updates, so model, feature code and application meet in combinations nobody tested. Anyone with the application also has the model file.</li><li><strong>There is a fourth option: ship a table, not a model.</strong> If the inputs can be listed, compute the answers at home and send the lookup table. For a next-question choice that depends on the current question (4,000) and one of 12 ability levels, that is 48,000 entries, under 100 kB at two bytes each. It works offline, cannot run out of memory, and is small enough to refresh at every connection.</li><li><strong>Making a model smaller</strong> widens the choice of places. The main tool, storing weights with fewer bits, is explained in <a href=\"#/m/asd-finetune-data/learn/1\">memory bottlenecks</a>. How a language model spends its time, and how servers speed it up, is in <a href=\"#/m/asd-inference-arch/learn/0\">inference overview</a>. When renting your own accelerator costs less than paying per call is worked out in <a href=\"#/m/asd-infra-people/learn/2\">cloud, containers and cost</a>.</li></ul><h3>Worked example: a latency budget for the assistant</h3><p>Requirement: 95% of students see the first sentence within 3 seconds. The parts run one after the other. All times are invented, in milliseconds; p95 is the value that 95% of requests stay under.</p><table><thead><tr><th>Step</th><th>Median</th><th>p95</th><th>p99</th></tr></thead><tbody><tr><td>Network and login check</td><td>60</td><td>120</td><td>200</td></tr><tr><td>Find course passages</td><td>120</td><td>250</td><td>400</td></tr><tr><td>Check the question (small model)</td><td>150</td><td>300</td><td>500</td></tr><tr><td>First token of the answer (large model)</td><td>700</td><td>1,500</td><td>2,500</td></tr><tr><td>Rest of the first sentence and its check</td><td>420</td><td>700</td><td>1,000</td></tr><tr><td><strong>Sum of the column</strong></td><td><strong>1,450</strong></td><td><strong>2,870</strong></td><td><strong>4,600</strong></td></tr></tbody></table><ol><li><strong>What may be added.</strong> Averages add, always. Percentiles do not. The p95 column sums to 2,870 ms, which looks like a pass, but it is not the p95 of the total.</li><li><strong>What the sum does guarantee.</strong> If the total exceeds 2,870, at least one step exceeded its own p95. Each does so with probability at most 0.05, so by adding the five probabilities the total exceeds 2,870 with probability at most 0.25. That is all the p95 column proves.</li><li><strong>A guarantee of 95%.</strong> Use the p99 column: the total exceeds 4,600 with probability at most $5\\cdot0.01=0.05$. No assumption about dependence was needed, and the price is a pessimistic number.</li><li><strong>What really happens lies between.</strong> With log-normal times fitted to the medians and p95 values, a simulation gives a p95 of 2,350 ms if the steps are independent, and 2,870, the plain sum, if they are always slow together. Exam eve is the second case: everything is slow at once. So measure the total end to end, and use the table only to see which step to attack.</li><li><strong>Attack the large terms.</strong> Finding passages and checking the question do not need each other. Run in parallel, they cost the larger of the two times, and in the independent simulation the median falls by about 110 ms. The first token accounts for half of the median. A shorter prompt, a cached prompt prefix or a smaller model works on that term.</li></ol><p><strong>The whole answer.</strong> At 60 tokens per second, 350 tokens take 5.8 seconds. Taking 0.75 words per token and a reading speed of 4 words per second, a student needs over a minute to read it. Shown as it is produced, the text stays far ahead of the reader, so a faster stream buys nothing. The reverse holds when a program waits for the complete output, for example structured data for the next step. Then only the total counts.</p><h3>Running case</h3><ul><li><strong>At-risk flag: own server.</strong> A small model inside a nightly job. Nobody waits for it, and student records stay in the provider's systems.</li><li><strong>Study assistant: hosted API.</strong> No model that a small team can run itself reached the required answer quality in its tests, traffic is low and uneven, and 3 seconds are feasible. Accepted in exchange: a contract about student data, dependence on the vendor's limits and retirement dates, and a fallback for outages.</li><li><strong>Question recommender: own server, with a table on the device.</strong> The normal choice is made on the server. During a timed mock exam on a bad connection the application uses the shipped table and reports the choices afterwards.</li></ul><p>Serving from several regions, keeping spare accelerators warm and mixing vendors for capacity matter at far larger volume. With a few thousand students, the vendor's rate limit on exam eve is the capacity question that matters.</p><h3>Predict before you read</h3><ol><li>Every step of a five-step request meets its own p95 target. What is the worst possible share of slow requests?</li><li>Which of the three places makes an A/B test of two models hardest?</li><li>A product manager wants the answer stream twice as fast. What would you measure before paying for it?</li></ol><h3>Equity-QR angle</h3><p>For an end-of-day model the question \"where does it run\" is about data rights and reproducibility, not about milliseconds: may this vendor's data be sent to an outside model, and can you rerun last March with the same model version? The budget arithmetic is familiar from risk. A sum of stand-alone VaR numbers is not the VaR of the portfolio, and it is exact when everything moves together, which is when you need it.</p><h3>For the design document</h3><p>Per model: the place, the requirement that ruled the others out, the budget by step, and what happens when the place is unavailable.</p><blockquote><p><strong>Study assistant.</strong> Hosted API, model version pinned. Ruled out: device (quality), own server (quality in our test of 200 course questions, and cost at low use). Budget: first sentence within 3 s for 95% of requests, measured in the student's browser, reported weekly and separately for the 48 hours before exams. Steps: 120, 300 (passages and check in parallel), 1,500, 700 ms at p95. After 8 s without a first token: show the three best course passages and say that the assistant is busy.</p></blockquote><h3>Leave with</h3><p>Let the hard requirements exclude places first, then compare costs. Write the latency budget step by step, but judge it on the measured total, because percentiles of parts do not add up to the percentile of the whole.</p>"
    },
    {
      "id": "asd-deploy-monitor-8",
      "title": "The model inside a system",
      "minutes": 50,
      "links": [
        {
          "label": "Kästner, Machine Learning in Production, ch. 10: Model Inference in a System; Documenting Model-Inference Interfaces",
          "url": "https://mlip-cmu.github.io/book/10-deploying-a-model.html"
        },
        {
          "label": "Kästner, Machine Learning in Production, ch. 8: Common Architectural Design Challenges",
          "url": "https://mlip-cmu.github.io/book/08-thinking-like-a-software-architect.html"
        },
        {
          "label": "Kästner, Machine Learning in Production, ch. 18: Limits of Modular Reasoning",
          "url": "https://mlip-cmu.github.io/book/18-system-quality.html"
        },
        {
          "label": "Chen, Zaharia & Zou (2023), FrugalGPT",
          "url": "https://arxiv.org/abs/2305.05176"
        },
        {
          "label": "Ong et al. (ICLR 2025), RouteLLM",
          "url": "https://arxiv.org/abs/2406.18665"
        },
        {
          "label": "Nushi, Kamar, Horvitz & Kossmann (AAAI 2017), On Human Intellect and Machine Failures",
          "url": "https://arxiv.org/abs/1611.08309"
        },
        {
          "label": "Sculley et al. (NIPS 2015), Hidden Technical Debt in Machine Learning Systems",
          "url": "https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Score, decision, action: which part is the model and which is ordinary code.</li><li>Four ways to combine models: ensemble, chain, cascade, router.</li><li>Three small results: bounds for the error of a chain, the cost of a cascade, and the exact condition under which a cascade is no less accurate.</li><li>Why tested parts can make a bad whole, and what the interface page of a model has to say.</li><li>A design exercise: the answer path of the study assistant within a budget.</li></ul><h3>Key ideas</h3><ul><li><strong>Rules belong in code.</strong> Whatever must hold every time (opt-outs, no solutions of open assignments) is checked outside the model. A sentence in a prompt is a request.</li><li><strong>A chain fails at a rate between $\\max_i e_i$ and $\\sum_i e_i$.</strong> The product formula needs independence, or error rates measured given that the earlier steps were right.</li><li><strong>A cascade costs $c_1+qc_2$</strong> and is cheaper than the large model exactly when $q\\lt1-c_1/c_2$.</li><li><strong>Compare on the same questions.</strong> A cascade is no less accurate exactly when the small model's error on the kept questions is at most the large model's error on those questions. The large model's average is the wrong yardstick, and it flatters the cascade.</li><li><strong>Meaning and calibration are part of the interface.</strong> A better model with another scale breaks the threshold of whoever uses it.</li></ul><h3>Predict before you read</h3><ol><li>Three steps fail on 5%, 8% and 4% of questions. What is the smallest possible share of questions with at least one failure?</li><li>The small model errs on 6% of the questions it keeps, the large one on 8.5% of all questions. Is the cascade more accurate?</li><li>The recommender improves and gives weak students easier questions. What happens to a risk score that uses the share of correct answers?</li></ol><h3>Running case</h3><p>The assistant gets 40,000 questions a month and 800 USD for models. The lesson ends with a rule-based router and no cascade, together with the conditions under which that decision should be reopened.</p><h3>Equity-QR angle</h3><p>Score, decision and action are alpha, portfolio construction and execution, and you know why they are kept apart. The cascade result is a comparison on a selected subsample: a cheap signal used \"only on the easy names\" has to be compared with the expensive signal on those names, not with its full-universe result. The analogy ends at the hidden interactions. In a portfolio the risk model shows most overlaps between signals; between product features nothing shows them unless someone looks.</p><h3>Leave with</h3><p>Draw the line between model and rules, choose the simplest combination that meets cost and delay, and judge every change at the end of the path, on the same questions.</p>"
    },
    {
      "id": "asd-deploy-monitor-3",
      "title": "Why deployed models fail, and feedback loops",
      "minutes": 50,
      "links": [
        {
          "label": "Kästner, Machine Learning in Production, ch. 7: Mistakes Will Happen",
          "url": "https://mlip-cmu.github.io/book/07-planning-for-mistakes.html"
        },
        {
          "label": "Kästner, Machine Learning in Production, ch. 17: Silent Mistakes in ML Pipelines",
          "url": "https://mlip-cmu.github.io/book/17-pipeline-quality.html"
        },
        {
          "label": "Kästner, Machine Learning in Production, ch. 6: Questioning Assumptions in Machine Learning",
          "url": "https://mlip-cmu.github.io/book/06-gathering-requirements.html"
        },
        {
          "label": "Kästner, Machine Learning in Production, ch. 26: feedback loops",
          "url": "https://mlip-cmu.github.io/book/26-fairness.html"
        },
        {
          "label": "Perdomo, Zrnic, Mendler-Dünner & Hardt (ICML 2020), Performative Prediction",
          "url": "https://arxiv.org/abs/2002.06673"
        },
        {
          "label": "Chaney, Stewart & Engelhardt (RecSys 2018), How Algorithmic Confounding Increases Homogeneity and Decreases Utility",
          "url": "https://arxiv.org/abs/1710.11214"
        },
        {
          "label": "Shankar et al. (2022), Operationalizing Machine Learning: An Interview Study",
          "url": "https://arxiv.org/abs/2209.09125"
        },
        {
          "label": "Caruana et al. (KDD 2015), Intelligible Models for HealthCare",
          "url": "https://people.dbmi.columbia.edu/noemie/papers/15kdd.pdf"
        },
        {
          "label": "Zech et al. (2018), Confounding variables can degrade generalization performance of radiological deep learning models",
          "url": "https://arxiv.org/abs/1807.00431"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Ordinary software failures, and why they stay silent in systems with models.</li><li>Shortcuts, confounding and missing counterfactuals, each with a documented case.</li><li>Why mistakes are not random.</li><li>The loop in the at-risk flag, worked out completely, and its two repairs.</li><li>The loop in the question recommender, and what to log from the first day.</li></ul><h3>Key ideas</h3><ul><li><strong>Check the plumbing first.</strong> A model that gets last week's file still returns plausible scores.</li><li><strong>A clean test set can contain the same shortcut</strong> as the training set. Leave out whole groups: another course, another customer.</li><li><strong>Outcomes are outcomes under past actions.</strong> The decision needs the risk if nothing is done, $P(Y(0)=1\\mid x)$. The data show a mixture.</li><li><strong>Success erases its own evidence.</strong> If help cuts the risk to $(1-\\tau)p$ and the model does not know who was helped, all students with $c\\le p\\lt c/(1-\\tau)$ are flagged in every second cohort. Pooling old data does not cure it.</li><li><strong>Two repairs, both needed.</strong> Record the treatment, and keep a little randomness so that untreated outcomes exist. A lottery for scarce tutor slots gives it at no extra harm.</li><li><strong>Log propensities.</strong> Without the probability of what was shown, old recommender logs cannot judge a new policy.</li></ul><h3>Predict before you read</h3><ol><li>The threshold is 0.30 and a call cuts the risk by 40%. A group with risk 0.40 is flagged this term. What does next term's model say about it?</li><li>On held-out students of the last cohort that model is perfectly calibrated. How can it still be wrong for the decision?</li><li>You spread 5% exploration evenly over 400 questions. How often will a particular question appear by exploration in 100,000 choices?</li></ol><h3>Running case</h3><p>The at-risk flag has a loop that defeats itself, the recommender one that confirms itself, and between the two lies a hidden one. Each gets a line in the design document: path, direction, first sign, repair.</p><h3>Equity-QR angle</h3><p>A risk model that triggers de-risking prevents the losses it predicted, so its realized history understates the risk; that is the flag's loop. The recommender's loop resembles a fund that has return estimates for traded names only. Where the analogy breaks: a product can randomize whom it calls and what it shows, cheaply and with a known probability. A trader can randomize only their own participation, and the market is not a set of independent students.</p><h3>Leave with</h3><p>Before the first version runs, write down how its output comes back as its input, store who was treated and with what probability, and decide with the responsible people where chance may decide.</p>"
    },
    {
      "id": "asd-deploy-monitor-9",
      "title": "Designing for mistakes",
      "minutes": 50,
      "links": [
        {
          "label": "Kästner, Machine Learning in Production, ch. 7: Designing for Failures; Hazard Analysis and Risk Analysis",
          "url": "https://mlip-cmu.github.io/book/07-planning-for-mistakes.html"
        },
        {
          "label": "Kästner, Machine Learning in Production, ch. 6: Untangling Requirements",
          "url": "https://mlip-cmu.github.io/book/06-gathering-requirements.html"
        },
        {
          "label": "Kästner, Machine Learning in Production, ch. 27: Building Safer Systems",
          "url": "https://mlip-cmu.github.io/book/27-safety.html"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Requirements about the world, specifications about software, and the assumptions between them.</li><li>How forceful a prediction may be: automate, prompt, augment; four rules for the screen.</li><li>When to act: a cost threshold, and what changes when only $k$ actions are possible.</li><li>Defenses: undo, guardrails, doer and checker, fallback, containment, redundancy.</li><li>Fault trees, FMEA and HAZOP, with a complete FMEA of the at-risk flag.</li></ul><h3>Key ideas</h3><ul><li><strong>\"The prediction is right\" is an assumption known to be false.</strong> Write the requirement without it and see what else has to hold.</li><li><strong>Act if $p\\ge c_{FP}/(c_{FP}+c_{FN})$.</strong> With capacity for $k$ actions, take the $k$ highest risks among these. The costs then no longer decide who is chosen; they tell you the value of one more slot.</li><li><strong>Two checks fail together with probability $p^2+\\rho p(1-p)$.</strong> For $p=0.05$ and $\\rho=0.5$ that is ten times the independent value. A checker is worth its price if it fails for other reasons.</li><li><strong>Minimal cut sets show the single points of failure.</strong> The probability of the harm lies between the largest cut-set probability and their sum. Use this to compare defenses under rough guesses, never as a forecast.</li><li><strong>FMEA goes from parts to harm.</strong> \"Wrong prediction\" is too coarse a row: too low, too high, late, missing and unexplained have different effects.</li></ul><h3>Predict before you read</h3><ol><li>A needless call costs 1, a missed student 9. There are 420 students above the resulting threshold and 120 slots. Do the costs still influence who is called?</li><li>You add a second language model to check the first. What would you measure to find out whether it helps?</li><li>Which failure of the at-risk flag is both severe and invisible in daily operation?</li></ol><h3>Running case</h3><p>The tree for \"no help in the first eight weeks\" has three cut sets, and the student's own silence is in all of them. So a visible help button is a defense against model errors, against stale data and against an overloaded tutor at once.</p><h3>Equity-QR angle</h3><p>Position limits and kill switches are guardrails, an independent risk system is a checker, and a trade from a capped book is the $k$-slot rule: with a binding constraint the cost ratio appears only as the shadow price. The correlation formula is the reason why two signals from the same data are not two opinions. The analogy breaks at reversibility. A bad trade can be closed at a cost known the same day; a student who gave up in October does not come back because the flag was repaired in November.</p><h3>Leave with</h3><p>Assume that the model is wrong on the case in front of you. Then the design has to answer three questions: who notices, what happens instead, and which mistakes you have decided to accept.</p>"
    },
    {
      "id": "asd-deploy-monitor-10",
      "title": "Data quality",
      "minutes": 20,
      "links": [
        {
          "label": "Kästner, Machine Learning in Production, ch. 16: all except Drift and Data-Quality Monitoring",
          "url": "https://mlip-cmu.github.io/book/16-data-quality.html"
        },
        {
          "label": "Breck et al. (IEEE Big Data 2017), The ML Test Score",
          "url": "https://research.google/pubs/the-ml-test-score-a-rubric-for-ml-production-readiness-and-technical-debt-reduction/"
        },
        {
          "label": "Breck et al. (MLSys 2019), Data Validation for Machine Learning",
          "url": "https://mlsys.org/Conferences/2019/doc/2019/167.pdf"
        },
        {
          "label": "Hynes, Sculley & Terry (2017), The Data Linter",
          "url": "https://research.google/pubs/the-data-linter-lightweight-automated-sanity-checking-for-ml-data-sets/"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Noise against systematic error: which of the two more data can repair.</li><li>Three layers of checks: schema, plausibility, linting; what each can and cannot see.</li><li>What to do with a row that fails, and why the best repair is where the data are created.</li><li>How many false alarms a set of checks produces on a day when nothing is wrong.</li></ul><h3>Key ideas</h3><ul><li><strong>Imprecise and inaccurate are different problems.</strong> If the recorded practice time is off by a random minute, the errors average out over many students. If the mobile app never reports time spent offline, every commuter looks idle, and ten times more data make you ten times more certain of a wrong picture. Ask of each field who or what writes it, and in which direction it can be wrong.</li><li><strong>Five questions per table.</strong> Is it recorded correctly (accuracy), is all of it there (completeness), is it there once (uniqueness), do two sources agree (consistency), is it up to date (currentness)? Each has its own check.</li><li><strong>Layer 1, the schema: hard rules.</strong> Types, allowed values, ranges, keys, which fields may be empty. A row that breaks one is wrong by definition, so a schema check that states a true rule gives no false alarms. Tools can propose a schema from existing data; a person who knows the data has to correct the proposal, because it also learns the mistakes.</li><li><strong>Layer 2, plausibility: soft rules.</strong> The value is legal but unlikely: today's row count is 40% below last Tuesday's; the platform log and the calendar disagree about who attended; the share of zeros in one column doubled. These checks compare with history or with a second source. They point to suspicious data and will sometimes be wrong. Counting them is the worked example.</li><li><strong>Layer 3, linting.</strong> A list of patterns that experience says are often mistakes: 999, −1 or 1 January 1970 standing for \"missing\", numbers stored as text, a date whose day and month could be swapped, a duration without a unit, a postal code used as a number. Hynes, Sculley and Terry (2017) built such a \"data linter\". The idea is easy to reproduce today: a few rules, plus a language model that reads a sample of each column and its description and proposes suspicious cases for a person to confirm.</li><li><strong>A legal value can be the error.</strong> Breck et al. (2019) describe the standard accident. A code change makes a call to another system fail, and the failure is written as −1. The column allows −1, the model still produces scores, slightly worse for one group of users, and since live data become training data, the next model learns from the damage. An average accuracy figure hardly moves. The check that finds it is specific: the share of the value −1 in this column, by group, against last week.</li><li><strong>Measure the size of a change, not its significance.</strong> The same paper replaced 10,000 of 100 million normal draws by draws from a wider normal distribution, a change of 0.01% that no model would notice. A chi-square test at the 1% level still raised an alarm in 7 of 10 runs. The authors use the largest change in the frequency of any single value instead: it has a meaning people can set a limit for, and it names the value to look at.</li><li><strong>Decide in advance what a failure does.</strong> Block the job, set the row aside, or let it pass with a note. A missing key or an empty file blocks. A strange row is set aside and counted. Silent replacement by a default is the dangerous option, because it turns a visible problem into a legal value.</li><li><strong>Repair at the source.</strong> Cleaning downstream has to be repeated by every consumer, for ever. Often the source is a person with little time: a tutor who has to pick a reason for each call from 40 codes will pick the first. Four codes and a free-text line give better data than any repair program. Tell the people who enter data what is done with it, and ask them what the odd values mean; they usually know.</li></ul><h3>Worked example: 200 checks and nothing wrong</h3><p>The provider runs $k=200$ plausibility checks each morning. Each raises an alarm when today's value lies more than three standard deviations from its usual mean. Suppose that nothing is wrong and every measure is normally distributed with known mean and standard deviation.</p><ol><li><strong>One check.</strong> $P(|Z|\\gt3)=0.0027$.</li><li><strong>Expected false alarms per day.</strong> $200\\cdot0.0027=0.54$, about 16 in 30 days. Expectations add whatever the dependence between the checks, so this number needs no independence.</li><li><strong>Days with at least one.</strong> At most $0.54$ by adding the probabilities. If the checks are independent, $1-0.9973^{200}=0.42$. Correlated checks alarm together: fewer bad days, more alarms on each, the same 16 a month.</li><li><strong>Setting the limit from a budget.</strong> One false alarm a month is $1/(200\\cdot30)=1/6{,}000$ per check and day. For a normal variable the two-sided limit is $3.76$ standard deviations.</li><li><strong>Two reasons why reality is worse.</strong> With the mean and standard deviation estimated from only 20 past days, a new value lies more than three estimated deviations away with probability $0.0086$ (Student's $t$ with 19 degrees of freedom), three times as often. With heavy tails, for example a $t$ distribution with 3 degrees of freedom scaled to standard deviation one, the probability is $0.014$, five times as often. That makes 1.7 and 2.8 false alarms a day.</li></ol><p>So \"three sigma\" is not a quality standard. Choose the number of false alarms you can look at, then set limits from the measured history: replay the last 90 days and count. Use few plausibility checks and many schema checks, since the second kind costs no attention on good days. Controlling error rates over many tests is treated properly in <a href=\"#/m/hds-mult/learn/1\">FWER and FDR</a>. What to do when the data are correct and the world has changed is the subject of <a href=\"#/m/asd-deploy-monitor/learn/6\">drift</a>.</p><h3>Running case</h3><p>The table <code>practice_events</code> feeds the at-risk flag. A schema in a few lines:</p><pre><code>event_id      text      required, unique\nstudent_id    integer   required, must exist in students\nstarted_at    datetime  required, with time zone, not in the future\nminutes       number    0 to 240, empty allowed, never 0 for \"unknown\"\nsource        one of    web, ios, android, import\nquestion_id   integer   must exist in questions</code></pre><p>Plus five plausibility checks: rows per source against the same weekday, share of empty <code>minutes</code> per source, share of the most frequent value of <code>minutes</code>, students active on the platform but absent from this table, and hours between the newest event and now. Each check exists because of a way the flag can go wrong. An outage of the iOS upload would otherwise look like a wave of students who stopped practicing, and tutors would call them.</p><h3>Predict before you read</h3><ol><li>The app reports 0 minutes when the timer crashes. Which layer can catch it?</li><li>Your 200 checks are strongly correlated. Does the expected number of false alarms per month fall?</li><li>A row fails the check \"minutes at most 240\" because a student left a tab open. Block, set aside, or clip at 240? What does each do to the flag?</li></ol><h3>Equity-QR angle</h3><p>You know this work: stale prices, unadjusted splits, a delisting return recorded as missing, a vendor field that changes its unit. The layers carry over, and so does the rule about legal values, since a zero return can be a quiet stock or a dead feed. One difference helps the desk. Prices have many independent sources to reconcile with; a student's practice log has one, so completeness has to be checked through a second trace of the same behavior, such as logins.</p><h3>For the design document</h3><p>One line per check: field, rule, layer, what happens on failure, who looks at it. At the end, the false-alarm budget.</p><blockquote><p><strong>Practice events.</strong> Schema: 11 rules; a missing key or an empty file stops the scoring job, a bad row goes to a quarantine table that is read on Mondays. Plausibility: 5 checks per source, limits set from a 90-day replay to give at most one false alarm a month in total. Unknown minutes stay empty; the model has its own \"unknown\" indicator. Owner: the engineer on data duty this week. Source repair in progress: the iOS app will write the reason when a timer stops.</p></blockquote><h3>Leave with</h3><p>State what must be true and enforce it. Watch what is usually true, with a budget for false alarms. And spend the effort you save on the place where the data are written.</p>"
    },
    {
      "id": "asd-deploy-monitor-4",
      "title": "Drift: what moved, how you would know, and what you may correct",
      "minutes": 45,
      "links": [
        {
          "label": "Kästner, Machine Learning in Production, ch. 16 (section on drift and monitoring)",
          "url": "https://mlip-cmu.github.io/book/16-data-quality.html"
        },
        {
          "label": "Lipton, Wang & Smola (ICML 2018), Detecting and Correcting for Label Shift with Black Box Predictors",
          "url": "https://arxiv.org/abs/1802.03916"
        },
        {
          "label": "Rabanser, Günnemann & Lipton (NeurIPS 2019), Failing Loudly",
          "url": "https://arxiv.org/abs/1810.11953"
        },
        {
          "label": "Gretton et al. (JMLR 2012), A Kernel Two-Sample Test",
          "url": "https://jmlr.org/papers/v13/gretton12a.html"
        },
        {
          "label": "Podkopaev & Ramdas (ICLR 2022), Tracking the risk of a deployed model",
          "url": "https://arxiv.org/abs/2110.06177"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Four kinds of drift, named by the factor of $p(x,y)$ that moved: data, label, concept, and schema drift, which is a bug.</li><li>Reference windows, PSI and its value when nothing changed, two-sample tests, and how many alarms they cause.</li><li>Two repairs without labels: importance weighting under data drift, and the confusion-matrix equation under label shift. Both proved.</li><li>Concept drift: early labels, a calendar, and a test that may be looked at every week.</li><li>A decision table that replaces \"retrain on every alarm\".</li></ul><h3>Key ideas</h3><ul><li><strong>PSI ranks, it does not test.</strong> Under no change its average is about $(B-1)(1/n+1/m)$. With ten bins and 200 students per window that is $0.09$, next to the popular line at $0.1$.</li><li><strong>Weights cost data.</strong> A mean shift of $\\mu$ standard deviations leaves $n\\,e^{-\\mu^2}$ observations, and small shifts in many features multiply.</li><li><strong>The flag reveals the rate.</strong> Under label shift $\\mu_t=C\\pi_t$ for any fixed classifier, however badly calibrated.</li><li><strong>The assumption decides the answer.</strong> The same unlabeled data can mean a failure rate of 26% or of 52%.</li></ul><h3>Running case</h3><p>The at-risk flag meets all four kinds: seconds logged as minutes, a new partner, a hard season, a new syllabus. Only the first has a certain repair. For the study assistant, a fixed daily set of questions separates a changed model from changed students.</p><h3>Predict before you read</h3><ol><li>Eight weekly rows of each of 300 students go into a 5% Kolmogorov–Smirnov test and nothing has changed. How often does it reject?</li><li>The share flagged falls from 16% to 12%. What happened to the failure rate, and what did you assume?</li><li>The syllabus changed on 1 September. Which input statistic will show it?</li></ol><h3>Leave with</h3><p>Before correcting anything, say which factor you believe stayed fixed and why. The unlabeled data cannot check it for you.</p><h3>Equity-QR angle</h3><p>Reweighting is familiar from estimating a model on periods that resemble today, and it carries the same bill: a few old months hold all the weight. The difference is in the label. Returns arrive for every prediction, but they are so noisy that concept drift in a signal stays hidden for years, while a hundred exam results show it at once.</p>"
    },
    {
      "id": "asd-deploy-monitor-5",
      "title": "Service levels, observability and incidents",
      "minutes": 42,
      "links": [
        {
          "label": "Kästner, Machine Learning in Production, ch. 13 (Planning for Operations)",
          "url": "https://mlip-cmu.github.io/book/13-planning-for-operations.html"
        },
        {
          "label": "Google, Site Reliability Workbook, ch. 5: Alerting on SLOs",
          "url": "https://sre.google/workbook/alerting-on-slos/"
        },
        {
          "label": "Google, Site Reliability Engineering, ch. 14: Managing Incidents",
          "url": "https://sre.google/sre-book/managing-incidents/"
        },
        {
          "label": "Google, Site Reliability Engineering, ch. 15: Postmortem Culture",
          "url": "https://sre.google/sre-book/postmortem-culture/"
        },
        {
          "label": "Claude API documentation: Rate limits (read 2026-12-27)",
          "url": "https://platform.claude.com/docs/en/api/rate-limits"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Indicators, objectives and error budgets, and what limits the number you may promise: dependencies, staff, number of events.</li><li>Metrics, logs and traces; five monitoring layers from pipeline to outcomes.</li><li>Alerts on the rate at which the budget is spent, and where the standard recipe fails.</li><li>How rare problems ruin the precision of an alert.</li><li>Rate and spend limits of a hosted model as an outage; incidents, and what is special when a model was wrong.</li></ul><h3>Key ideas</h3><ul><li><strong>Burn rate.</strong> $b=e/B$ spends the share $bw/T$ of the budget in a window $w$. For a 30-day period, $14.4$ over one hour is 2%.</li><li><strong>Precision follows the base rate.</strong> $\\pi\\,\\mathrm{TPR}/(\\pi\\,\\mathrm{TPR}+(1-\\pi)\\,\\mathrm{FPR})$: with a real problem in 2% of weeks, a check with 5% false positives is right 27% of the time.</li><li><strong>Money has a burn rate too.</strong> Alert on the projected day on which the spend cap is reached, not on the share used.</li><li><strong>A model's harm outlives the outage.</strong> Wrong lists must be found, corrected and kept out of the next training set.</li></ul><h3>Running case</h3><p>The provider promises 99.5% good replies over 30 days for the assistant: 216 minutes. The parts alone allow at most 0.7% of failures, so the promise needs a fallback model. Nobody works nights, so a switch does. The lesson ends with the full alert table for exam week.</p><h3>Predict before you read</h3><ol><li>The objective is 99.5% and one request in fifty fails, all day. Which of the three standard alerts fires, and when?</li><li>800 students ask six questions an hour, with 6,000 input tokens each. The limit is 400,000 input tokens a minute. Does it hold?</li><li>A check catches 90% of real problems. Does raising that to 99% help its precision much?</li></ol><h3>Leave with</h3><p>Decide what a good reply is for the student, how many bad ones you accept, and which two signals may wake a person. Everything else goes into the weekly report.</p><h3>Equity-QR angle</h3><p>A desk watches exposures against limits because profit and loss tells it too late, which is the same layering by delay. A drawdown limit is an error budget, and the speed of the loss is its burn rate. The analogy ends at the base rate: a service that fails is plainly down, while a strategy that lost money may be healthy, so an alert on returns has far lower precision.</p>"
    },
    {
      "id": "asd-deploy-monitor-11",
      "title": "Testing code, pipeline and system",
      "minutes": 45,
      "links": [
        {
          "label": "Kästner, Machine Learning in Production, ch. 14 (Quality Assurance Basics)",
          "url": "https://mlip-cmu.github.io/book/14-quality-assurance-basics.html"
        },
        {
          "label": "Kästner, ch. 17 (Pipeline Quality)",
          "url": "https://mlip-cmu.github.io/book/17-pipeline-quality.html"
        },
        {
          "label": "Kästner, ch. 18 (System Quality)",
          "url": "https://mlip-cmu.github.io/book/18-system-quality.html"
        },
        {
          "label": "Breck et al. (2017), The ML Test Score",
          "url": "https://research.google/pubs/the-ml-test-score-a-rubric-for-ml-production-readiness-and-technical-debt-reduction/"
        },
        {
          "label": "Anthropic (January 2026), Demystifying evals for AI agents",
          "url": "https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Why ML systems fail without crashing, and the four sizes of tests.</li><li>What is left for you when AI writes both the code and the tests.</li><li>Pipeline tests, stubs, and failures produced on purpose.</li><li>Safeguards, releases, rollback and alarms as things to test.</li><li>A regression set for every prompt or model change, with the arithmetic of its gate.</li><li>The ML Test Score, worked for the at-risk flag, and a plan for ten days of testing.</li></ul><h3>Key ideas</h3><ul><li><strong>Expectations must have another source than the code.</strong> Hand-computed values and properties, not tests generated from the same misunderstanding.</li><li><strong>The future changes nothing.</strong> Adding later rows must leave every feature for an earlier date as it was.</li><li><strong>A safeguard is idle until something fails.</strong> Force the failure and check what the student receives.</li><li><strong>\"All must pass\" blocks good changes.</strong> Forty tasks at 98% each pass together 45% of the time.</li><li><strong>The weakest side decides.</strong> The ML Test Score is a minimum of four sums, not an average.</li></ul><h3>Running case</h3><p>A week of missing minutes became zeros and flagged half the evening program. A friendlier prompt gave away graded solutions. Neither raised an error. Each becomes a test that would have stopped it, and the flag scores 1.5 on the ML Test Score because of its monitoring.</p><h3>Predict before you read</h3><ol><li>Every line of a function is executed by its tests. You change one <code>&lt;</code> to <code>&lt;=</code> and they all still pass. What are the two possible explanations?</li><li>The stub model always returns the full solution. Which sentence should the test assert?</li><li>A new prompt breaks six tasks out of 60 and repairs two. Do you release it?</li></ol><h3>Leave with</h3><p>Write one line per failure you fear: the test, when it runs, and what stops if it fails. Supply the expected values yourself.</p><h3>Equity-QR angle</h3><p>The property on future data is the test every backtest needs: append tomorrow's rows, restatements included, and require that no past signal moves. A regression set reused for months is overfitted like a backtest. One thing is easier here: a wrong feature value is simply wrong, while a wrong signal can still make money for a year.</p>"
    },
    {
      "id": "asd-deploy-monitor-12",
      "title": "Measuring quality in production: telemetry, audits and treated outcomes",
      "minutes": 50,
      "links": [
        {
          "label": "Kästner, Machine Learning in Production, ch. 19, Testing and Experimenting in Production (first half)",
          "url": "https://mlip-cmu.github.io/book/19-testing-and-experimenting-in-production.html"
        },
        {
          "label": "Kästner, ch. 5, Setting and Measuring Goals (measurement part)",
          "url": "https://mlip-cmu.github.io/book/05-setting-and-measuring-goals.html"
        },
        {
          "label": "Lakkaraju, Kleinberg, Leskovec, Ludwig & Mullainathan (KDD 2017), The Selective Labels Problem",
          "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC5958915/"
        },
        {
          "label": "Shankar et al. (2024), Who Validates the Validators?",
          "url": "https://arxiv.org/abs/2404.12272"
        },
        {
          "label": "applied-llms.org, What We've Learned From a Year of Building with LLMs",
          "url": "https://applied-llms.org/"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>System success, feature success and model quality; a measure as quantity, data collection and calculation.</li><li>Seven telemetry patterns, and how the interface decides which are possible.</li><li>Label lag, and why the first labels are not random labels.</li><li>What reported answers prove, and how a random audit with known probabilities repairs it.</li><li>How many answers to read; reading traces; judge models that age.</li><li>Outcomes of flagged students as treated outcomes.</li></ul><h3>Key ideas</h3><ul><li><strong>Reviewing complaints leaves the rest unidentified.</strong> With review rate $r$ and error rate $e_1$ among reviewed answers, the true error rate can be anything from $re_1$ to $re_1+1-r$, at any sample size.</li><li><strong>Known probabilities fix it.</strong> Weighting each reviewed answer by $1/\\pi_i$ (Horvitz–Thompson) is unbiased, whatever steered the sampling. A judge model may point to suspicious answers and may be wrong.</li><li><strong>Two sizes to remember.</strong> About 456 random answers for $\\pm2$ points at a 5% error rate. No serious error in $n$ answers excludes only rates above $3/n$.</li><li><strong>A good flag looks bad.</strong> Help cuts the failure rate of flagged students from 40% to 28%, and the measured precision falls with it. Only a random holdout or a silent period shows the model's own precision.</li></ul><h3>Running case</h3><p>The provider reads all reported answers and 100 random others a week, follows the four-week total, and replaces \"precision of the flag\" on its dashboard by \"failure rate under current support\".</p><h3>Predict before you read</h3><ol><li>4,000 answers, 60 reported, 45 of them wrong. What is the smallest and the largest error rate compatible with these data?</li><li>Reports fall by half after a model change. Name two explanations that are not better answers.</li><li>The tutors get better at helping flagged students. What happens to the measured precision of the flag?</li></ol><h3>Equity-QR angle</h3><p>Selective labels are familiar from trading: you see the slippage of orders you sent and never of those the risk check rejected. A treated outcome is a signal that you trade on, whose realized return includes your own impact. The audit is a randomized order: a small known probability of acting against the rule buys an unbiased estimate. The difference is that a missed fill costs money, and a missed call may cost a student a term, so the size and fairness of the holdout need an argument of their own.</p><h3>Leave with</h3><p>Decide how labels will be sampled before you decide what to plot. A number without known sampling probabilities is a bug list, not a quality measure.</p>"
    },
    {
      "id": "asd-deploy-monitor-6",
      "title": "Updating models: how often, through which gate, and when the vendor decides",
      "minutes": 45,
      "links": [
        {
          "label": "Kästner, Machine Learning in Production, ch. 10, Deploying a Model (updates and experimentation)",
          "url": "https://mlip-cmu.github.io/book/10-deploying-a-model.html"
        },
        {
          "label": "Kästner, ch. 4, When to use Machine Learning (time-changing problems)",
          "url": "https://mlip-cmu.github.io/book/04-when-to-use-machine-learning.html"
        },
        {
          "label": "Huyen (2022), Real-time machine learning: challenges and solutions, section Towards Continual Learning",
          "url": "https://huyenchip.com/2022/01/02/real-time-machine-learning-challenges-and-solutions.html"
        },
        {
          "label": "Ash & Adams (NeurIPS 2020), On Warm-Starting Neural Network Training",
          "url": "https://arxiv.org/abs/1910.08475"
        },
        {
          "label": "Anthropic, Model deprecations (read 2026-12-27)",
          "url": "https://platform.claude.com/docs/en/about-claude/model-deprecations"
        },
        {
          "label": "OpenAI, Deprecations (read 2026-12-27)",
          "url": "https://developers.openai.com/api/docs/deprecations"
        },
        {
          "label": "Google, Gemini deprecations (read 2026-12-27)",
          "url": "https://ai.google.dev/gemini-api/docs/deprecations"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Six things that count as an update, from new data to a model the vendor replaces.</li><li>Four stages: manual, automated, stateful, continual.</li><li>Starting from the old weights: what Ash and Adams measured, and the separate risk of forgetting.</li><li>The freshness experiment, and the best update interval derived from it.</li><li>The gate before a new version goes live.</li><li>Retirement of hosted models, pinning, and a worked migration plan.</li></ul><h3>Key ideas</h3><ul><li><strong>Labels set the ceiling.</strong> A model whose labels come once per term gains nothing from a weekly refit.</li><li><strong>The interval is a calculation.</strong> With update cost $C$ and staleness cost $\\beta$ per unit of age, the best interval is $\\sqrt{2C/\\beta}$. The optimum is flat: a factor of two costs 25%. A label delay raises the cost and leaves the interval alone, as long as the staleness cost is linear.</li><li><strong>Warm starts are not free.</strong> With all the data and similar training loss, a network continued from old weights can be worse on new data than one trained afresh.</li><li><strong>Hosted models end loudly or quietly.</strong> Either requests fail, or another model answers under the old name. Pin the whole configuration, including embedding and judge models.</li><li><strong>Migrate while the way back exists.</strong> After the retirement date there is nothing to roll back to.</li></ul><h3>Running case</h3><p>The at-risk flag is refitted from scratch once per term, when results are in. The assistant changes at most once a week, as one versioned configuration. A notice of retirement 60 days ahead turns into 33 usable days, because of an exam freeze.</p><h3>Predict before you read</h3><ol><li>An update costs four times less after automation. What happens to the best interval?</li><li>Labels arrive 14 weeks late instead of 4. Should you retrain more often, less often, or as before?</li><li>The vendor routes your old model name to a newer model. Which of your alerts goes off?</li></ol><h3>Equity-QR angle</h3><p>The interval formula is the trade-off between turnover cost and alpha decay when a signal is refitted or a portfolio is rebalanced, and it has the same flat optimum. The freshness experiment is a study of refit lag. Two things differ. Returns are so noisy that the slope $\\beta$ is rarely measurable, which argues for slow, scheduled refits. And a data vendor who restates history without notice is the exact counterpart of a hosted model that changes under an unchanged name.</p><h3>Leave with</h3><p>Update when new labels exist and the freshness curve is not flat, through a gate, with a way back. For hosted models, keep a calendar of end dates and the ability to migrate in two weeks.</p>"
    },
    {
      "id": "asd-deploy-monitor-7",
      "title": "Experiments in production: shadow, canary, A/B, interleaving and chaos",
      "minutes": 50,
      "links": [
        {
          "label": "Kästner, Machine Learning in Production, ch. 19, Testing and Experimenting in Production (second half)",
          "url": "https://mlip-cmu.github.io/book/19-testing-and-experimenting-in-production.html"
        },
        {
          "label": "Kohavi et al. (KDD 2012), Trustworthy Online Controlled Experiments: Five Puzzling Outcomes Explained",
          "url": "https://exp-platform.com/puzzling-outcomes/"
        },
        {
          "label": "Johari, Pekelis & Walsh (2015), Always Valid Inference: Continuous Monitoring of A/B Tests",
          "url": "https://arxiv.org/abs/1512.04922"
        },
        {
          "label": "Chapelle, Joachims, Radlinski & Yue (TOIS 2012), Large-Scale Validation and Analysis of Interleaved Search Evaluation",
          "url": "https://www.cs.cornell.edu/people/tj/publications/chapelle_etal_12a.pdf"
        },
        {
          "label": "Google SRE Workbook, Canarying Releases",
          "url": "https://sre.google/workbook/canarying-releases/"
        }
      ],
      "focus": "<h3>Outline</h3><ul><li>Six methods and the one question each answers.</li><li>Switches, stable assignment by hash, and the check of group sizes.</li><li>Shadow and canary runs for a small service.</li><li>A/B experiments: the outcome, the sample size, the design effect of classes.</li><li>Interference through shared tutors; early looks; interleaving and bandits.</li><li>Chaos drills, ethics, and a complete rollout plan.</li></ul><h3>Key ideas</h3><ul><li><strong>Choose the outcome before the test.</strong> At Bing a bug that worsened the results raised queries and revenue.</li><li><strong>Small providers see only large effects.</strong> From 60% to 63% needs 4,126 students per group. With 1,000 per group the smallest visible lift is 6 points.</li><li><strong>Count classes, not students.</strong> Assigning classes of size $m$ multiplies the required number by $1+(m-1)\\rho$. With $m=25$ and $\\rho=0.1$ that is 3.4.</li><li><strong>A shared tutor breaks the comparison.</strong> Help given to one group is taken from the other, and the measured gain can vanish at full release.</li><li><strong>Ten looks at a 5% test make it a 19% test.</strong> Fix the end date or use an always valid method.</li></ul><h3>Running case</h3><p>A version of the assistant that asks a guiding question first goes through shadow, staff, a canary of eight classes and an experiment with 40 against 40 classes. The plan states beforehand that only a lift of about 8 to 11 points can be shown.</p><h3>Predict before you read</h3><ol><li>Can a shadow run of the at-risk flag tell you whether it helps students?</li><li>1,000 students in 40 classes per group: how much larger does the detectable lift get compared with 1,000 independent students?</li><li>An alert for tutors shows a gain of 8 points in a randomized test inside each class. Why might the gain be zero after release?</li></ol><h3>Equity-QR angle</h3><p>A shadow run is paper trading: it checks the plumbing and cannot show your own impact. A canary is a capital ramp with a drawdown limit. The design effect is the breadth problem: 500 stocks in ten industries are far fewer than 500 independent bets. Interference is capacity: two strategies tested side by side compete for the same liquidity, as two groups compete for one tutor. The market itself cannot be randomized, but execution algorithms can, order by order.</p><h3>Leave with</h3><p>Match the method to the question, compute what the experiment can detect before it starts, and write down who may stop it.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Four ways to serve a prediction",
      "note": "Library (small model, one program), service (several callers, special hardware), batch job (inputs can be listed, a day-old answer is fine), cached table (few distinct inputs, each expensive). Decide by two questions: can I list the inputs, and how old may the answer be?"
    },
    {
      "term": "Latency budget with percentiles",
      "formula": "P\\Big(\\sum_i X_i>\\sum_i x_{i,p}\\Big)\\le k\\,(1-p)",
      "note": "$x_{i,p}$ is the p-quantile of step $i$ of $k$. Five steps: the sum of the p95 column only guarantees 75%, the sum of the p99 column 95%. Averages add, percentiles do not; measure the total."
    },
    {
      "term": "Error of a chain",
      "formula": "\\max_i e_i\\le P(\\text{some step wrong})\\le\\sum_i e_i",
      "note": "The product formula needs independence, or error rates measured given that the earlier steps were right."
    },
    {
      "term": "Cascade: cost and accuracy",
      "formula": "c_1+q\\,c_2<c_2\\iff q<1-\\frac{c_1}{c_2},\\qquad \\text{no less accurate}\\iff e_S(K)\\le e_L(K)",
      "note": "$q$ = share forwarded, $K$ = questions the small model keeps. Compare both models on the same kept questions, never with the large model's average."
    },
    {
      "term": "The flag that defeats itself",
      "formula": "c\\le p<\\frac{c}{1-\\tau}",
      "note": "Help cuts the risk from $p$ to $(1-\\tau)p$. If the model does not know who was helped, students in this band are flagged in every second cohort. Repairs: record the treatment and keep some randomness, for example a lottery for scarce slots."
    },
    {
      "term": "When to act",
      "formula": "p\\ge t^*=\\frac{c_{FP}}{c_{FP}+c_{FN}}",
      "note": "With capacity for k actions take the k highest risks among these. Then the order decides who is chosen, and the costs give the value of one more slot."
    },
    {
      "term": "Two checks fail together",
      "formula": "P(A\\cap B)=p^2+\\rho\\,p(1-p)",
      "note": "For $p=0.05$, $\\rho=0.5$: 2.6%, ten times the independent value. A second check is worth its price if it fails for other reasons."
    },
    {
      "term": "Fault tree bounds",
      "formula": "\\max_j P(C_j)\\le P(\\text{harm})\\le\\sum_j P(C_j)",
      "note": "C_j are the minimal cut sets. Use the bounds to compare defenses, not as a forecast. FMEA goes the other way, from component to effect."
    },
    {
      "term": "False alarms from k plausibility checks",
      "formula": "k\\cdot P(|Z|>3)=0.0027\\,k",
      "note": "200 checks: 0.54 a day, about 16 a month, whatever the dependence. At least one on a given day: 42% if independent. Schema checks that state true rules give none. Limits come from a replay of past days."
    },
    {
      "term": "Four kinds of drift",
      "formula": "p(x,y)=p(y\\mid x)\\,p(x)=p(x\\mid y)\\,p(y)",
      "note": "Data drift: $p(x)$ moves, $p(y\\mid x)$ stays. Label shift: $p(y)$ moves, $p(x\\mid y)$ stays. Concept drift: $p(y\\mid x)$ moves, needs labels. Schema drift is a bug: repair it, never retrain on it."
    },
    {
      "term": "Importance weighting and its price",
      "formula": "R_t(f)=\\mathbb E_{s}[w(x)\\,\\ell(f(x),y)],\\quad w=\\frac{p_t(x)}{p_s(x)},\\qquad n_{\\text{eff}}=n\\,e^{-\\mu^2}",
      "note": "Unbiased if $p(y\\mid x)$ is fixed and the source covers the target. $n_{\\text{eff}}$ is for a Gaussian mean shift of $\\mu$ standard deviations: 37% left at 1, 2% at 2."
    },
    {
      "term": "Label shift: rate and correction",
      "formula": "\\mu_t=C\\,\\pi_t;\\quad \\pi_t=\\frac{q-\\text{FPR}}{\\text{TPR}-\\text{FPR}};\\qquad p_t(y\\mid x)\\propto\\frac{\\pi_t(y)}{\\pi_s(y)}\\,p_s(y\\mid x)",
      "note": "$q$ = share flagged now. The classifier may be badly calibrated; it only has to respond differently to the classes (Lipton et al. 2018)."
    },
    {
      "term": "PSI and its value under no change",
      "formula": "\\mathrm{PSI}=\\sum_b(a_b-e_b)\\ln\\frac{a_b}{e_b},\\qquad \\mathbb E[\\mathrm{PSI}]\\approx(B-1)\\Big(\\frac1n+\\frac1m\\Big)",
      "note": "A ranking, not a test. Ten bins and two windows of 200: 0.09 with no change at all, next to the popular line at 0.1. Print the no-change level beside it."
    },
    {
      "term": "Error budget and burn rate",
      "formula": "B=1-s,\\qquad b=\\frac{e}{B},\\qquad \\text{share spent}=\\frac{b\\,w}{T}",
      "note": "99.9% over 30 days = 43.2 minutes, 99.5% = 216. Burn rate 14.4 for one hour spends 2%. The recipe fails for loose objectives (90%) and thin traffic; add a minimum number of failures."
    },
    {
      "term": "Precision of an alert",
      "formula": "P(\\text{real}\\mid\\text{alert})=\\frac{\\pi\\,\\text{TPR}}{\\pi\\,\\text{TPR}+(1-\\pi)\\,\\text{FPR}}",
      "note": "Real problem in 2% of weeks, TPR 0.9, FPR 0.05: 27%. For rare problems the false-positive rate decides."
    },
    {
      "term": "Gates and readiness",
      "formula": "P(\\text{all }n\\text{ tasks pass})=p^n,\\qquad 0.98^{40}=0.45",
      "note": "\"All must pass\" blocks harmless changes; compare versions, and keep zero tolerance for the few grave tasks. ML Test Score: 28 checks in four groups, half a point if done by hand and recorded, one if automatic; the score is the minimum of the four sums."
    },
    {
      "term": "What complaints prove, and the audit",
      "formula": "re_1\\le\\theta\\le re_1+1-r,\\qquad \\hat\\theta=\\frac1N\\sum_{i}\\frac{R_i\\,y_i}{\\pi_i}",
      "note": "Reviewing only a share $r$ of reported answers leaves the rest unidentified at any volume. With known positive probabilities $\\pi_i$ the weighted estimate is unbiased. Size: 456 random answers for $\\pm2$ points at 5%; no serious error in $n$ excludes only rates above $3/n$."
    },
    {
      "term": "Best update interval",
      "formula": "\\frac CT+\\frac{\\beta T}2\\ \\Rightarrow\\ T^*=\\sqrt{\\frac{2C}{\\beta}}",
      "note": "$C$ = cost of an update, $\\beta$ = staleness cost per unit of age. Twice or half the best interval costs only 25% more. A label delay $d$ adds $\\beta d$ and leaves $T^*$ unchanged."
    },
    {
      "term": "A/B sample size and design effect",
      "formula": "n=\\frac{(z_{1-\\alpha/2}+z_{1-\\beta})^2[p_1(1-p_1)+p_2(1-p_2)]}{\\delta^2}\\cdot[1+(m-1)\\rho]",
      "note": "Per group. 0.60 to 0.63 at 5% and 80%: 4,126 independent students. Classes of 25 with correlation 0.1 multiply this by 3.4. Count classes, not students."
    },
    {
      "term": "Which method answers what",
      "note": "Shadow: does it run, how often does it differ? Canary: is it badly broken? A/B: what does it cause? Interleaving: which ranking is preferred? Chaos drill: do the safeguards work? Blue/green is only a switch. Ten looks at a 5% test make it a 19% test."
    }
  ],
  "flashcards": [
    {
      "q": "Which two questions decide how a prediction is served?",
      "a": "Can the inputs be listed before anyone asks, and how old may the answer be when it is used? If they can be listed and a day-old answer is acceptable, use a batch job: it can be rerun and inspected before anybody sees it. Otherwise call the model at request time, as a library if it is small and one program uses it, as a service if not."
    },
    {
      "q": "What is training–serving skew, and why is shared feature code not enough?",
      "a": "The model gets inputs in production that differ from those it was trained on. One imported feature function removes the two-code-paths cause. Time travel remains: training reads a value as it is today, serving had the value known then. So take training values as of the prediction time, log the served features, and recompute and compare them row by row."
    },
    {
      "q": "On the questions it keeps, the small model is wrong in 6% of cases; the large model is wrong in 8.5% of all questions. Is the cascade more accurate?",
      "a": "Unknown. The two rates belong to different questions. The cascade is no less accurate exactly if the small model's error on the kept questions is at most the large model's error on those same questions, and kept questions are usually the easy ones."
    },
    {
      "q": "Why can a perfectly calibrated at-risk model be wrong for the decision?",
      "a": "Outcomes were produced under past help. It is calibrated for the mixture of treated and untreated students, while the decision needs $P(Y(0)=1\\mid x)$, the risk if nothing is done. A group with risk 0.40 that was helped (cut by 40%) shows 0.24 in the data and drops below a threshold of 0.30."
    },
    {
      "q": "Which two repairs does a self-defeating flag need, and why both?",
      "a": "Record the treatment, so the model can tell helped from unhelped students; and keep some randomness, so that untreated outcomes exist at every risk level. Pooling old cohorts does not cure it. A lottery for scarce tutor slots gives the randomness without extra harm."
    },
    {
      "q": "What must a recommender log from the first day, and why?",
      "a": "The candidates shown, their position and the probability with which each was shown (the propensity). Without it old logs cannot judge a new policy, and items that were never shown have no evidence at all. Exploration should run among plausible candidates, not evenly over the bank."
    },
    {
      "q": "A second language model reviews the first. What do you measure to see whether it helps?",
      "a": "Its miss rate on answers that are wrong, not its overall error rate, and how strongly its misses go together with the first model's errors. Two checks with the same blind spots fail together far more often than the product of their rates. A lookup in the source or a calculation by code fails for other reasons."
    },
    {
      "q": "Why is a legal value the dangerous kind of data error?",
      "a": "A failed call written as −1 or 0 passes the schema, the model still scores, and the live data become the next training set. The average accuracy hardly moves. The check that finds it is specific: the share of that value in that column, by group, against last week."
    },
    {
      "q": "How does the share flagged reveal the new failure rate without labels?",
      "a": "<p>Under label shift the classifier's true- and false-positive rates stay the same, so $q=\\text{TPR}\\,\\pi_t+\\text{FPR}(1-\\pi_t)$ and $\\pi_t=(q-\\text{FPR})/(\\text{TPR}-\\text{FPR})$. The same data read as data drift can give half that rate, so the assumption has to be argued.</p>"
    },
    {
      "q": "Name three reasons why a significant drift test is a poor alarm.",
      "a": "It detects a difference, not harm. Forty tests at 5% give two false alarms per run on average. And rows are often not independent: with eight weekly rows per student a 5% Kolmogorov–Smirnov test rejected in about 40% of simulated runs without any change. Test the distribution of the predicted risk first, one row per student."
    },
    {
      "q": "Where does the burn rate 14.4 come from, and when does it fail?",
      "a": "<p>Spending 2% of a 30-day budget in one hour: $0.02\\cdot720=14.4$. For an objective of 90% it would ask for an error rate of 144%, so it never fires. With 20 requests an hour at 99.5%, two failures already exceed it, so require a minimum number of failures.</p>"
    },
    {
      "q": "Rate limit and spend limit of a hosted model: why treat them differently?",
      "a": "A rate limit passes: back off with a random delay, cache, shorten the context. A spend limit lasts until the month ends or somebody raises it, and retrying is useless. Alert on the projected day on which the cap is reached, not on the share already used."
    },
    {
      "q": "AI wrote the code and 80 tests, all pass with 96% coverage. What is proved?",
      "a": "That the lines run and that code and tests share one reading of the requirements. Independent evidence comes from values a person computed by hand, from properties (later rows change no past feature), from a parallel run against the old version, and from breaking the code on purpose to see whether a test notices."
    },
    {
      "q": "How is the ML Test Score computed, and why as a minimum?",
      "a": "Breck et al. list 28 checks in four groups of seven. A check counts half a point if done by hand with the result recorded, one point if it runs automatically. The score is the smallest of the four group sums, because a system is as ready as its weakest side. (Kästner's summary uses one and two points.)"
    },
    {
      "q": "Error reports halved after a model change. Why is that no proof of better quality?",
      "a": "Reports count the error rate times the chance that an error is noticed and reported. A more fluent model lowers the second factor. Reviewed complaints bound the error rate only between re₁ and re₁ + 1 − r. A small random audit with known probabilities settles it."
    },
    {
      "q": "The tutors get better at helping flagged students. What happens to the measured precision of the flag?",
      "a": "It falls, because the outcomes of flagged students are treated outcomes. If untreated risk is 40% and help cuts it by 30%, the report shows 28%. Only a random holdout or a silent period shows the model's own precision. Call the reported number the failure rate under current support."
    },
    {
      "q": "Labels arrive 14 weeks late instead of 4. Should you retrain more or less often?",
      "a": "<p>As before, if staleness costs rise linearly: a delay $d$ adds $\\beta d$ to the average cost and leaves $T^*=\\sqrt{2C/\\beta}$ alone. If labels come in batches, such as once per term, the batches set the date and a weekly refit gains nothing.</p>"
    },
    {
      "q": "What did Ash and Adams show about warm starts, and what did they not?",
      "a": "A network continued from weights fitted on half of the data and then trained on all of it reached a similar training loss but was worse on new data than one trained from scratch (ResNet-18 with Adam on CIFAR-10: 74.4% against 78.0%; on SVHN hardly any difference). They used all the data. Continuing on new data only adds a separate risk, forgetting."
    },
    {
      "q": "Interleaving against an A/B test for a recommender: what is gained and what is lost?",
      "a": "Each person sees both rankings in one list, so differences between people cancel. On the Yahoo! data of Chapelle et al. five of six comparisons needed about 18 to 380 times fewer queries than the best absolute click measure, and the sixth needed somewhat more. It measures which item is opened, not whether anyone learns; students may open the easier one."
    },
    {
      "q": "An alert for tutors shows a gain of 8 points in a randomized test inside each class. Why might it vanish after release?",
      "a": "Both groups share one tutor. Hours given to students with alerts are taken from the others, so the difference is a transfer. Assign the unit that shares the resource (whole tutors or classes) and accept the design effect."
    }
  ],
  "projects": [
    {
      "id": "asd-deploy-monitor-p1",
      "title": "A drift-detection testbed for an early-warning model on a synthetic exam platform",
      "level": "core",
      "hours": "10–14",
      "goal": "Have an AI assistant write a simulator of an exam-prep platform (students, weekly activity features, pass/fail outcomes) and a monitor that runs on it. You then inject controlled covariate shift, label shift, concept drift and a pipeline bug, and explain, experiment by experiment, which detector fires, how fast, how often it fires falsely, and whether firing corresponds to harm. AI writes the code; you design the experiments, predict the results before each run, and explain every surprise.",
      "data": "Fully synthetic. Students have a latent ability and background; weekly features (practice minutes, accuracy by topic, mock-exam scores, days since last login) are generated from those; pass/fail from a logistic model in latent ability and topic coverage. No real student data and no employer data.",
      "steps": [
        "Generate a reference cohort of 20,000 students and train a gradient-boosted early-warning model on it. Record its calibration curve and AUC on a held-out reference split.",
        "Write down, before running anything, your prediction for each scenario: which detectors fire and whether accuracy falls.",
        "Scenario A (covariate shift): a new cohort with lower background mean but the same outcome model. Scenario B (label shift): more at-risk students with unchanged class-conditional features. Scenario C (concept drift): change the outcome model (a topic's weight flips, as after a syllabus change). Scenario D (schema drift, a pipeline bug): practice minutes logged in seconds for 30% of rows.",
        "Run detectors weekly on one row per student: the distribution of the predicted risk first, then per-feature KS with and without Bonferroni, PSI per feature next to its no-change level $(B-1)(1/n+1/m)$, MMD on the joint feature vector with a permutation threshold, a domain classifier, and BBSE on the predicted labels. Repeat the KS test once on eight rows per student and measure how much its false-alarm rate rises.",
        "Measure for each detector and scenario: false-alarm rate in 52 weeks of no-shift data, detection delay after the shift, and whether the alarm corresponds to a real drop in AUC or calibration (harmful versus benign).",
        "Apply corrections: importance weighting for A (report effective sample size), BBSE prior correction for B (report calibration before and after), and nothing for C until labels arrive. Explain why the correction helps or not in each case."
      ],
      "deliverables": [
        "A table: detector by scenario, with false-alarm rate, median detection delay and harmful/benign agreement.",
        "Calibration plots before and after the BBSE correction in scenario B, and the importance-weighted versus unweighted risk estimate with its effective sample size in scenario A.",
        "A one-page monitoring policy for the real platform derived from the results: which checks page, which open tickets, which only appear on a dashboard."
      ],
      "acceptance": [
        "Unadjusted per-feature KS on all features (use at least 20) produces at least one false alarm in most no-shift weeks, and the Bonferroni version is at or below about 5% of weeks; the report states the observed rates.",
        "The BBSE prior estimate in scenario B is within two standard errors of the true new prior, and the report states the standard error formula used.",
        "Scenario C is shown to be invisible to all input-only detectors when inputs are unchanged, with the explanation.",
        "Scenario D is caught by a schema or plausibility rule before any statistical detector, and the report says which rule.",
        "The mean PSI over no-shift weeks agrees with $(B-1)(1/n+1/m)$ for two window sizes, and the report shows how often the 0.1 line is crossed with 200 students per window."
      ],
      "extensions": [
        "Replace weekly fixed-sample tests with a sequential test of the risk itself (Podkopaev and Ramdas) on labels that arrive in a trickle, and compare false alarms over a year of daily checks.",
        "Add a delayed-label pipeline: true labels arrive 20 weeks after prediction. Measure how much earlier the proxy label catches scenario C.",
        "Close the loop: tutors help flagged students (risk cut by 40%), the model is refitted each cohort without a treatment feature. Show the band of students that is flagged every second cohort, then repair it with a treatment feature and a lottery."
      ]
    },
    {
      "id": "asd-deploy-monitor-p2",
      "title": "Feedback loops and online testing for a simulated QBank recommender",
      "level": "stretch",
      "hours": "14–20",
      "goal": "Simulate students practising from a question bank with a recommender in the loop, show a degenerate feedback loop forming, and compare ways of testing and choosing policies online: A/B testing, interleaving, explore-then-commit and Thompson sampling. AI writes the simulator and policies; you specify the experiments, compute the expected sample sizes and regrets by hand first, and explain any gap between your numbers and the simulation.",
      "data": "Synthetic. 2,000 items with topic, difficulty and true learning value; simulated students whose ability per topic grows when they practise items of suitable difficulty. Rewards: correct answer and session continuation (the engagement proxy) and, separately, true learning gain (the outcome you actually care about).",
      "steps": [
        "Implement three policies: a greedy model retrained weekly on its own logs, the same model with 5% exploration among the 20 most plausible items and logged propensities, and a Thompson-sampling policy over item clusters.",
        "Run 26 simulated weeks. Track catalogue coverage, Gini of item exposure, engagement proxy and true learning gain per policy.",
        "Using logged data from the exploring policy, estimate the value of the greedy policy with inverse-propensity weighting and compare with its true simulated value. Then try the reverse, the value of the exploring policy from the greedy policy's logs, and explain why it fails.",
        "Compare two rankers that differ slightly in true quality with an A/B test and with team-draft interleaving: estimate by simulation how many sessions each needs to reach 80% power.",
        "Compute by hand the A/B sample size and the explore-then-commit regret for your effect size, and compare with the Thompson-sampling regret in simulation."
      ],
      "deliverables": [
        "Plots of coverage, exposure Gini, engagement and learning gain over time for each policy.",
        "The off-policy evaluation comparison with confidence intervals.",
        "A short memo: which test-in-production method you would use for which recommender change on the real platform, and why."
      ],
      "acceptance": [
        "The greedy policy's coverage falls over time while its engagement proxy stays flat or rises, and the memo explains why logged offline metrics did not reveal it.",
        "The IPW estimate from the exploring logs has a 95% interval that covers the true value; the estimate from greedy logs is shown to be undefined or biased for unexposed items.",
        "The interleaving sample size is reported against the A/B sample size for the same pair of rankers, with simulation error.",
        "Hand-computed A/B sample size agrees with the simulation's power curve within simulation error."
      ],
      "extensions": [
        "Make the engagement proxy and true learning gain disagree (easy items raise engagement but not learning) and show which test methods would ship the wrong policy.",
        "Add non-stationarity (a syllabus change halfway) and compare a discounted Thompson sampler with the stationary one.",
        "Compute how often one particular item appears by exploration in 100,000 choices when 5% is spread evenly over all 2,000 items, and compare with exploration among plausible candidates."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The engineering routine (staged rollout, registries, layered monitoring) is settled; what is open is mostly statistical. Drift tests still answer whether something changed better than whether it hurts, and the promising line tests the risk itself with guarantees that survive daily looking. Language-model products added three problems: judging answers at scale with judges that are themselves wrong, choosing among several models per question, and depending on a model that its vendor changes or retires. And two old problems have become everyday ones: models that change the outcomes they are trained on, and experiments whose groups share a scarce resource.",
    "threads": [
      {
        "title": "From \"did it shift?\" to \"did it hurt?\"",
        "why": "Two-sample tests flag harmless changes and miss concept drift. Podkopaev and Ramdas test whether the risk rose by more than a tolerance, at any time and with some true labels; Ginsberg et al. look for shifts under which an ensemble of classifiers starts to disagree. Rabanser et al. found that testing the outputs of the already trained classifier was the best simple method on image data.",
        "refs": [
          {
            "label": "Podkopaev & Ramdas (ICLR 2022) — Tracking the risk of a deployed model and detecting harmful distribution shifts",
            "url": "https://arxiv.org/abs/2110.06177"
          },
          {
            "label": "Ginsberg, Liang & Krishnan (2022) — A Learning Based Hypothesis Test for Harmful Covariate Shift",
            "url": "https://arxiv.org/abs/2212.02742"
          },
          {
            "label": "Rabanser, Günnemann & Lipton (NeurIPS 2019) — Failing Loudly: An Empirical Study of Methods for Detecting Dataset Shift",
            "url": "https://arxiv.org/abs/1810.11953"
          }
        ]
      },
      {
        "title": "Estimating quality with an imperfect judge",
        "why": "A judge model reads every answer but is wrong at an unknown rate; people are right but can read a hundred a week. Prediction-powered inference combines a small labeled sample with many model predictions and stays valid however bad the predictions are. Lee et al. correct the judge's sensitivity and specificity and ask when the judge is worth using at all. Shankar et al. show that people change their criteria while they grade, so the rubric itself moves.",
        "refs": [
          {
            "label": "Angelopoulos, Bates, Fannjiang, Jordan & Zrnic (2023) — Prediction-Powered Inference",
            "url": "https://arxiv.org/abs/2301.09633"
          },
          {
            "label": "Lee, Zeng, Jeong, Sohn & Lee (2025) — How to Correctly Report LLM-as-a-Judge Evaluations",
            "url": "https://arxiv.org/abs/2511.21140"
          },
          {
            "label": "Shankar et al. (2024) — Who Validates the Validators? Aligning LLM-Assisted Evaluation of LLM Outputs with Human Preferences",
            "url": "https://arxiv.org/abs/2404.12272"
          }
        ]
      },
      {
        "title": "Cascades and routers with guarantees",
        "why": "FrugalGPT showed that cascades can save most of the cost, RouteLLM learned a router from preference data. Dekoninck et al. derive optimal rules for both, combine them, and find that the quality of the estimate of each model's error decides whether any of this pays. That is the quantity the lesson's audit measures.",
        "refs": [
          {
            "label": "Chen, Zaharia & Zou (2023) — FrugalGPT: How to Use Large Language Models While Reducing Cost and Improving Performance",
            "url": "https://arxiv.org/abs/2305.05176"
          },
          {
            "label": "Ong et al. (ICLR 2025) — RouteLLM: Learning to Route LLMs with Preference Data",
            "url": "https://arxiv.org/abs/2406.18665"
          },
          {
            "label": "Dekoninck, Baader & Vechev (2024) — A Unified Approach to Routing and Cascading for LLMs",
            "url": "https://arxiv.org/abs/2410.10347"
          }
        ]
      },
      {
        "title": "Building on a model that somebody else changes",
        "why": "Chen, Zaharia and Zou compared the March and June 2023 versions of GPT-3.5 and GPT-4 and found large changes in both directions. Vendors now publish pinned versions and retirement dates: the page read on 27 December 2026 gives at least 60 days' notice for publicly released models and then lets requests fail. Little is published on how to test cheaply that a replacement is not worse on one product's questions.",
        "refs": [
          {
            "label": "Chen, Zaharia & Zou (2023) — How is ChatGPT's behavior changing over time?",
            "url": "https://arxiv.org/abs/2307.09009"
          },
          {
            "label": "Anthropic — Model deprecations (read 27 December 2026)",
            "url": "https://platform.claude.com/docs/en/about-claude/model-deprecations"
          }
        ]
      },
      {
        "title": "Performative prediction, feedback loops and selective labels",
        "why": "When predictions change the outcomes they are evaluated on, retraining is a dynamic system. Perdomo et al. give conditions under which repeated retraining converges; the threshold rule of the at-risk flag answers a small change with a jump, falls outside these conditions and can alternate for ever. Chaney et al. simulate the recommender's loop. Lakkaraju et al. evaluate a decision rule when labels exist only for the cases somebody chose.",
        "refs": [
          {
            "label": "Perdomo, Zrnic, Mendler-Dünner & Hardt (ICML 2020) — Performative Prediction",
            "url": "https://arxiv.org/abs/2002.06673"
          },
          {
            "label": "Chaney, Stewart & Engelhardt (RecSys 2018) — How Algorithmic Confounding in Recommendation Systems Increases Homogeneity and Decreases Utility",
            "url": "https://arxiv.org/abs/1710.11214"
          },
          {
            "label": "Lakkaraju et al. (KDD 2017) — The Selective Labels Problem",
            "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC5958915/"
          }
        ]
      },
      {
        "title": "Experiments that may be watched, and groups that touch",
        "why": "Always-valid p-values, confidence sequences and e-values make continuous monitoring legitimate; the argument is about the price in power and about Bayesian stopping. Interference is less settled: Johari et al. show that in a two-sided market the unbiased design depends on which side is scarce. A platform with few tutors and many students is the supply-constrained case.",
        "refs": [
          {
            "label": "Johari, Pekelis & Walsh (2015) — Always Valid Inference: Bringing Sequential Analysis to A/B Testing",
            "url": "https://arxiv.org/abs/1512.04922"
          },
          {
            "label": "Deng, Lu & Chen (2016) — Continuous Monitoring of A/B Tests without Pain: Optional Stopping in Bayesian Testing",
            "url": "https://arxiv.org/abs/1602.05549"
          },
          {
            "label": "Ramdas, Grünwald, Vovk & Shafer (2022) — Game-theoretic statistics and safe anytime-valid inference",
            "url": "https://arxiv.org/abs/2210.01948"
          },
          {
            "label": "Johari, Li, Liskovich & Weintraub (2020) — Experimental Design in Two-Sided Platforms: An Analysis of Bias",
            "url": "https://arxiv.org/abs/2002.05670"
          }
        ]
      },
      {
        "title": "Updating without forgetting",
        "why": "Warm starts can cost accuracy even with all the data, and continuing on new data alone risks forgetting. For large language models the question extends to continued pretraining and to keeping instruction-following intact; the survey by Shi et al. maps the methods.",
        "refs": [
          {
            "label": "Ash & Adams (NeurIPS 2020) — On Warm-Starting Neural Network Training",
            "url": "https://arxiv.org/abs/1910.08475"
          },
          {
            "label": "Shi et al. (2024) — Continual Learning of Large Language Models: A Comprehensive Survey",
            "url": "https://arxiv.org/abs/2404.16789"
          }
        ]
      },
      {
        "title": "Calibrated uncertainty under shift",
        "why": "Conformal prediction promises coverage if old and new cases are exchangeable, which drift breaks. Adaptive conformal inference updates its level online and keeps the long-run coverage under any drift. The level it needs is itself a signal to monitor.",
        "refs": [
          {
            "label": "Gibbs & Candès (2021) — Adaptive Conformal Inference Under Distribution Shift",
            "url": "https://arxiv.org/abs/2106.00170"
          }
        ]
      }
    ],
    "openQuestions": [
      "How should a monitor decide that an input shift is harmful when true labels arrive months later and proxies are themselves affected by the shift?",
      "How large a random holdout of untreated students is needed to keep a flag honest over many cohorts, and who may decide that chance withholds help?",
      "Can a feedback loop be detected from logged data alone, without randomized exploration, and under which assumptions?",
      "What is the cheapest valid test that a replacement for a retired hosted model is not worse, when differences are rare and the few that matter are grave?",
      "What update policy fits data in which both concept drift and estimation noise are large, as in returns or small cohorts, so that the staleness slope cannot be measured?"
    ],
    "brainstorm": [
      "Take one model you run and write its label-lag table: for each measure, how long until it is observable, and was the outcome treated by the model's own output? Which layer of monitoring is missing?",
      "Rerun a past strategy's history as if it had been monitored with a sequential risk test on its live IC. When would it have alerted, and would that have been a false alarm?",
      "Design the smallest randomization you could add to a production recommender or allocator that would make off-policy evaluation possible later. What does it cost per day?",
      "Pick a published anomaly and model its post-publication decay as concept drift. Would any drift detector have caught it before the returns did?",
      "List every hosted model, embedding model and data feed you depend on, with its announced end date. For which of them could you migrate within two weeks?"
    ]
  }
});
