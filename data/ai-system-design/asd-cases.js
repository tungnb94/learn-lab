LAB.module("ai-system-design", {
  "id": "asd-cases",
  "order": 10,
  "title": "Design practice: timed cases from public engineering write-ups",
  "summary": "Eight timed design cases built from public engineering write-ups (Khan Academy's Khanmigo, Duolingo's Birdbrain, LLM lesson drafting and Video Call, LinkedIn's assistant, Uber's Genie, Honeycomb's Query Assistant), plus a first lesson on how to run a case and score your design doc. Each case is a self-contained brief, a 45-minute protocol, a misses log after reading the write-up, a debrief listing what the write-up reports, and links into DMLS (chs. 2–4, 6–9) and AIE (chs. 1–10) for the concepts it exercises. Replaces a book of interview cases with real systems, EdTech first.",
  "sources": [
    {
      "label": "DMLS = Huyen, Designing Machine Learning Systems (O'Reilly, 2022), chs. 2, 3, 4, 6, 7, 8, 9",
      "url": ""
    },
    {
      "label": "AIE = Huyen, AI Engineering (O'Reilly, 2025), chs. 1–10",
      "url": ""
    },
    {
      "label": "Khan Academy (2025), Khanmigo Math Computation and Tutoring Updates",
      "url": "https://blog.khanacademy.org/khanmigo-math-computation-and-tutoring-updates/"
    },
    {
      "label": "Khan Academy (2026), How Khan Academy Is Building a Better AI Tutor: Our Most Recent Learnings",
      "url": "https://blog.khanacademy.org/how-khan-academy-is-building-a-better-ai-tutor-our-most-recent-learnings/"
    },
    {
      "label": "Duolingo (2020), Learning how to help you learn: Introducing Birdbrain!",
      "url": "https://blog.duolingo.com/learning-how-to-help-you-learn-introducing-birdbrain"
    },
    {
      "label": "Duolingo (2023), How Duolingo uses AI to create lessons faster",
      "url": "https://blog.duolingo.com/large-language-model-duolingo-lessons"
    },
    {
      "label": "Duolingo (2025), Get to know the AI behind every Video Call with Lily",
      "url": "https://blog.duolingo.com/ai-and-video-call"
    },
    {
      "label": "LinkedIn (2024), Musings on Building a Generative AI Product",
      "url": "https://www.linkedin.com/blog/engineering/generative-ai/musings-on-building-a-generative-ai-product"
    },
    {
      "label": "Uber (2024), Genie: Uber's Gen AI On-Call Copilot",
      "url": "https://www.uber.com/lt/en/blog/genie-ubers-gen-ai-on-call-copilot/"
    },
    {
      "label": "Honeycomb (2023, updated 2024), All the Hard Stuff Nobody Talks About when Building Products with LLMs",
      "url": "https://www.honeycomb.io/blog/hard-stuff-nobody-talks-about-llm"
    },
    {
      "label": "Evidently AI, ML and LLM system design case-study database",
      "url": "https://www.evidentlyai.com/ml-system-design"
    },
    {
      "label": "ZenML, LLMOps Database",
      "url": "https://www.zenml.io/llmops-database"
    },
    {
      "label": "Huyen (2024), Building A Generative AI Platform",
      "url": "https://huyenchip.com/2024/07/25/genai-platform.html"
    },
    {
      "label": "Yan (2023), Patterns for Building LLM-based Systems & Products",
      "url": "https://eugeneyan.com/writing/llm-patterns/"
    },
    {
      "label": "Yan et al. (2024), What We've Learned From A Year of Building with LLMs",
      "url": "https://applied-llms.org/"
    },
    {
      "label": "Anthropic (2024), Building effective agents",
      "url": "https://www.anthropic.com/engineering/building-effective-agents"
    },
    {
      "label": "Husain (2024), Your AI Product Needs Evals",
      "url": "https://hamel.dev/blog/posts/evals/"
    }
  ],
  "lessons": [
    {
      "id": "asd-cases-1",
      "title": "How to run a timed design case",
      "minutes": 60,
      "links": [
        {
          "label": "DMLS ch.2, Introduction to Machine Learning Systems Design (Business and ML Objectives; Requirements for ML Systems; Framing ML Problems)",
          "url": ""
        },
        {
          "label": "AIE ch.1, §Planning AI Applications (Use Case Evaluation, Setting Expectations, Milestone Planning, Maintenance)",
          "url": ""
        },
        {
          "label": "AIE ch.10, §AI Engineering Architecture (the five-step build-up from context to agent patterns, plus monitoring)",
          "url": ""
        },
        {
          "label": "Huyen (2024), Building A Generative AI Platform",
          "url": "https://huyenchip.com/2024/07/25/genai-platform.html"
        },
        {
          "label": "Yan (2023), Patterns for Building LLM-based Systems & Products",
          "url": "https://eugeneyan.com/writing/llm-patterns/"
        },
        {
          "label": "Yan, Bischof, Frye, Husain, Liu, Shankar (2024), What We've Learned From A Year of Building with LLMs",
          "url": "https://applied-llms.org/"
        },
        {
          "label": "Anthropic (2024), Building effective agents",
          "url": "https://www.anthropic.com/engineering/building-effective-agents"
        },
        {
          "label": "Husain (2024), Your AI Product Needs Evals",
          "url": "https://hamel.dev/blog/posts/evals/"
        },
        {
          "label": "Husain, Using LLM-as-a-Judge For Evaluation: A Complete Guide",
          "url": "https://hamel.dev/blog/posts/llm-judge/"
        },
        {
          "label": "Case pool: Evidently AI, ML and LLM system design case-study database",
          "url": "https://www.evidentlyai.com/ml-system-design"
        },
        {
          "label": "Case pool: ZenML, LLMOps Database",
          "url": "https://www.zenml.io/llmops-database"
        }
      ],
      "focus": "<h3>Why cases, and why timed</h3><p>The two books give you a vocabulary: objectives and requirements, data and labels, offline and online evaluation, deployment, drift, guardrails, routing, caching, feedback. A design interview, or a design review at work, tests whether you can apply that vocabulary under a clock to a system you have not seen. The cases in this module are public engineering write-ups. You first design the system from a short brief, then read what the company actually did, and the difference is the lesson. The clock matters because the failure you want to expose is not ignorance but misallocation: spending 30 minutes on the model and none on how you would know it works.</p><h3>The protocol</h3><ol><li><strong>Requirements and metrics (5 min).</strong> Who uses it, for what decision, how often. One business metric, one or two model or system metrics that you believe move it, and guardrail metrics that must not get worse. Latency and cost targets as numbers, even if guessed (label guesses as assumptions). Say what is out of scope.</li><li><strong>Data (10 min).</strong> Inputs at request time and where they come from; labels or reference answers and how they are obtained (natural labels, human annotation, expert review, LLM judge); feedback loops; volumes; privacy class of each field and retention.</li><li><strong>Architecture (15 min).</strong> Draw the request path box by box: entry, routing, context construction (retrieval, user state), model calls, tools, output checks, response. Mark which parts are batch and which online. Give a latency budget per box. Name the simplest version you would ship first.</li><li><strong>Evaluation and monitoring (10 min).</strong> Offline: a test set with its source and size, metrics per component and end to end, the judge and how it is validated. Online: experiment design, primary and guardrail metrics, minimum detectable effect. Monitoring: what is logged, which dashboards and alerts, who reads them.</li><li><strong>Cost and risks (5 min).</strong> A per-request and per-user cost estimate from tokens or compute. The three failure modes you fear most, with a mitigation and a detection signal for each: wrong answers, unsafe output, prompt injection, privacy leaks, outages, runaway cost.</li></ol><p>Then write the doc. Keep it to one or two pages: bullets are fine, numbers are required, and every choice gets a one-line reason. Only then read the write-up.</p><p>After reading, list at least three misses in a misses log and tag each one <em>requirement</em>, <em>data</em>, <em>architecture</em>, <em>eval</em>, <em>cost</em> or <em>risk</em>. Count a miss only if it would change a decision; for a defensible different choice, write one line on why you keep yours. Each case lesson ends with a debrief that lists what the write-up reports and what it leaves out. Open it only after your log is written, and only then the worked design below it, which goes through the same seven sections for that case; the book links and the running-case notes below it are this site's commentary, not the company's.</p><h3>Self-scoring rubric for the design doc (20 points)</h3><table><thead><tr><th>Section</th><th>Pts</th><th>Full marks when</th></tr></thead><tbody><tr><td>Requirements</td><td>3</td><td>Users and decision named; one business metric linked to system metrics; latency, quality and cost targets as numbers; scope stated.</td></tr><tr><td>Data</td><td>3</td><td>Request-time inputs, label or reference source, volumes, freshness and privacy class; at least one data risk (leakage, selection, drift).</td></tr><tr><td>Architecture</td><td>4</td><td>Request path with every model call and tool; batch versus online split; latency budget that adds up; a simpler v0 and the reason to go beyond it.</td></tr><tr><td>Evaluation</td><td>4</td><td>Offline set with source and size; component and end-to-end metrics; judge validated against humans; online test with primary, guardrail and a power or MDE estimate.</td></tr><tr><td>Cost</td><td>2</td><td>Per-request and per-user estimate with the token or compute arithmetic shown; the main lever to reduce it.</td></tr><tr><td>Risks</td><td>2</td><td>At least three failure modes with mitigation and detection, including one privacy or safety item.</td></tr><tr><td>Monitoring</td><td>2</td><td>What is logged, which metrics are alerted on with thresholds, and the response when an alert fires.</td></tr></tbody></table><p>Score yourself right after writing, again after reading the write-up, and log both numbers. The gap between the two scores is more informative than either.</p><h3>Common failure patterns</h3><ul><li><strong>Model first.</strong> Picking a model or a framework before stating what decision the output supports. Both books open with objectives for this reason (DMLS ch.2; AIE ch.1).</li><li><strong>No reference answers.</strong> An evaluation plan that says \"use an LLM judge\" with no labelled set to check the judge against (Husain's posts are the antidote).</li><li><strong>Latency as an afterthought.</strong> Adding retrieval, a checker and chain-of-thought without adding up their times; streaming hides only the time after the first token.</li><li><strong>Agent by default.</strong> Proposing an autonomous loop where a fixed workflow would do; Anthropic's post argues for the simplest pattern that meets the requirement.</li><li><strong>Feedback as ground truth.</strong> Treating thumbs-up rates as quality without asking who clicks.</li><li><strong>Silent privacy.</strong> Sending user data to a third-party model, logging it, or using it for training, without a line on consent and retention.</li><li><strong>Unpriced design.</strong> No per-user cost, so no way to tell whether the design is a business.</li></ul><h3>How to pick more cases</h3><p>The two databases linked above index hundreds of production write-ups by industry and task. Prefer write-ups by the team that built the system, with enough detail on data and evaluation to grade yourself against. Vendor marketing and conference summaries make poor cases because they leave out the trade-offs.</p><h3>Leave with</h3><p>A design is judged by whether its owner could tell, from data, that it works and what it costs. Spend your 45 minutes so that the evaluation and cost sections are as concrete as the architecture.</p><h3>Equity-QR angle</h3><p>A timed case is a research pre-registration: you commit to a hypothesis, a metric and a test before you see the outcome, and the misses log is your record of where your priors were wrong. The analogy breaks in one place. In research the outcome is a market you do not control; here the write-up is one company's choice under its own constraints, which you may legitimately beat. Grade misses on whether they would change a decision, not on whether you matched the company.</p>"
    },
    {
      "id": "asd-cases-2",
      "title": "Case: an LLM math tutor that must not get the math wrong (Khan Academy, Khanmigo)",
      "minutes": 100,
      "links": [
        {
          "label": "Khan Academy blog (DiCerbo, 2025), Khanmigo Math Computation and Tutoring Updates",
          "url": "https://blog.khanacademy.org/khanmigo-math-computation-and-tutoring-updates/"
        },
        {
          "label": "Supporting: Khan Academy blog (2024, updated 2025), Why We're Deeply Invested in Making AI Better at Math Tutoring",
          "url": "https://blog.khanacademy.org/why-were-deeply-invested-in-making-ai-better-at-math-tutoring-and-what-weve-been-up-to-lately/"
        },
        {
          "label": "Supporting: Khan Academy blog (de Angulo, 2023, updated 2025), Khan Academy's 7-Step Approach to Prompt Engineering for Khanmigo",
          "url": "https://blog.khanacademy.org/khan-academys-7-step-approach-to-prompt-engineering-for-khanmigo"
        },
        {
          "label": "Supporting: Miller and DiCerbo (Khan Academy, 2024), LLM Based Math Tutoring: Challenges and Dataset",
          "url": "https://github.com/Khan/tutoring-accuracy-dataset/blob/main/LLM_Based_Math_Tutoring.pdf"
        },
        {
          "label": "Supporting: Udeshi et al. (Khan Academy, AIED 2026), Methodologies for Improving the Quality of AI Tutoring in K-12 Education",
          "url": "https://arxiv.org/abs/2608.11259"
        },
        {
          "label": "AIE ch.5, §Prompt Engineering Best Practices (Break Complex Tasks into Simpler Subtasks; Give the Model Time to Think)",
          "url": ""
        },
        {
          "label": "AIE ch.6, §Agents (Tools; Agent Failure Modes and Evaluation)",
          "url": ""
        },
        {
          "label": "AIE ch.4, §Design Your Evaluation Pipeline (Step 1, evaluate all components)",
          "url": ""
        },
        {
          "label": "AIE ch.10, §Step 2. Put in Guardrails",
          "url": ""
        }
      ],
      "focus": "<h3>The brief</h3><p>You lead the AI team of a large non-profit learning platform with a library of human-written exercises (each with steps, hints and a worked solution) covering school mathematics. The organisation has launched an AI tutor built on a third-party frontier model. Its pedagogical rule is that the tutor must not hand out answers: it should ask questions, check the student's work and nudge. Teachers and parents report that the tutor sometimes makes arithmetic or algebra errors, and sometimes marks a correct student step as wrong (or the reverse) even when its own computation was right. It also struggles with exercises that contain graphs, number lines and other visuals. Design the changes that make the tutor's mathematics reliable, and the evaluation that would show it worked, without making the tutor slower than students will tolerate or turning it into an answer machine.</p><p>Constraints: the audience includes minors; the tutor runs inside exercises the platform already owns; you may change the model, the prompts and the surrounding system, but not train a model from scratch.</p><h3>45-minute protocol</h3><p>Write-up closed, timer on, minutes split 5/10/15/10/5 as in the first lesson; then the 1–2 page doc with all seven sections. Prompts for each phase:</p><ol><li>Requirements: separate the two failure types (computing wrongly versus judging the student wrongly). Which one hurts learning more, and how would you measure each as a rate?</li><li>Data: what assets does the platform already own that a generic chatbot does not? What would a tutoring test set look like, and who writes the expected behaviour?</li><li>Architecture: where should arithmetic and symbolic manipulation happen? What context should be gathered before the model replies, and how do visual exercises become usable input?</li><li>Evaluation and monitoring: how do you catch regressions when you change the model or a prompt? What would a production dashboard track?</li><li>Cost and risks: what does every extra call add in latency and money, and what new failure modes does a tool or checker introduce?</li></ol><h3>Then read the write-up</h3><p>Only after the doc is written. While reading, mark every claim that has no number attached and write the metric you would have wanted. Then log at least three misses, tagged as in the first lesson.</p><p>The supporting posts fill in the earlier steps (the 2024 status post and the prompt-engineering process); read the 2025 update first.</p><h3>Debrief: what the write-up reports</h3><p>Open after your misses log. From Khan Academy's 2025 update and its 2024 status post:</p><ul><li>The 2024 post names two separate problems: the tutor sometimes miscalculates, and it sometimes misjudges whether a student's answer is right even when its own calculation was correct.</li><li>Computation: a calculator built for the tutor handles numerical problems instead of the model's token prediction; the 2025 update adds symbol handling for geometry, calculus and trigonometry.</li><li>Judging student work: before replying, the model writes out, behind the scenes, the ways the student may have arrived at their answer.</li><li>Context: before it calculates or evaluates, the tutor gathers the human-written exercise, steps, hints and solutions; the architecture was changed so this step always happens.</li><li>Visuals: text representations are generated for the graphics, so the tutor can read nearly all exercise content, including graphs and number lines.</li><li>Model: math tutoring moved from GPT-4 Turbo to GPT-4o.</li><li>Evaluation: a benchmark set of math tutoring conversations, used to test each fix and catch regressions, plus manual review of conversations; against the raw GPT-4o model the tutor is described as much better at catching and pointing out mistakes.</li></ul><p><strong>Not reported in these two posts:</strong> error rates, the size of the benchmark, latency, cost. Two papers fill part of the gap. The one on the published data set describes 188 conversations, cut at a claim by the student: GPT-4o noticed 68.5% of the wrong claims and accepted 85.8% of the right ones. It has no result for Khanmigo itself. The 2026 conference paper gives the error rates of the judge that watches for math errors in production (it misses 41% of them and flags 5% of the correct threads), but not the error rate of the tutor.</p><h3>Worked design</h3><p>When your misses log and the debrief are done, open the full lesson below: a full design for this brief, with a latency and cost budget, the test sizes, and the point at which a tutor may say \"that is wrong\". It is ours, not the company's. Compare decision by decision and score both documents with the grading notes at its end.</p><h3>Book links</h3><ul><li>AIE ch.5: decomposing a task and letting the model reason before answering; the hidden enumeration of student solution paths is an instance.</li><li>AIE ch.6 §Tools: a calculator is the textbook example of a tool that replaces token prediction with computation; §Agent Failure Modes covers tool misuse.</li><li>AIE ch.4 §Design Your Evaluation Pipeline: evaluate each component (the checker, the tutor) and the whole conversation.</li><li>AIE ch.10 §Guardrails: output checks that run before the student sees a response.</li><li>DMLS ch.6 §Baselines: the raw base model is the baseline every change must beat.</li></ul><h3>Running case</h3><p>The exam-prep provider's QBank has worked solutions for quantitative items (time value of money, bond pricing, ratios). An explanation tutor for those items has the same two failure types. Transfer: ground every calculation in a deterministic tool, feed the item's official solution to the model as hidden context, and build a tutoring test set from real items where the student's step is wrong in a known way. Problem x3 in this module asks for that design.</p>"
    },
    {
      "id": "asd-cases-3",
      "title": "Case: improving an LLM tutor with online experiments (Khan Academy, recent learnings)",
      "minutes": 105,
      "links": [
        {
          "label": "Khan Academy blog (May 2026), How Khan Academy Is Building a Better AI Tutor: Our Most Recent Learnings",
          "url": "https://blog.khanacademy.org/how-khan-academy-is-building-a-better-ai-tutor-our-most-recent-learnings/"
        },
        {
          "label": "Supporting: Udeshi et al. (Khan Academy, AIED 2026), Methodologies for Improving the Quality of AI Tutoring in K-12 Education",
          "url": "https://arxiv.org/abs/2608.11259"
        },
        {
          "label": "Supporting: Oreopoulos and Low (2026), One Click Away: AI Tutoring with Khanmigo in a Two-Year School Experiment (independent study)",
          "url": "https://edworkingpapers.com/sites/default/files/ai26-1551.pdf"
        },
        {
          "label": "DMLS ch.9, §Test in Production (Shadow Deployment, A/B Testing, Canary Release, Bandits)",
          "url": ""
        },
        {
          "label": "DMLS ch.6, §Model Offline Evaluation (Baselines, Evaluation Methods)",
          "url": ""
        },
        {
          "label": "AIE ch.9, §Inference Performance Metrics (latency, time to first token, time per output token)",
          "url": ""
        },
        {
          "label": "AIE ch.6, §Memory (what context an application carries across turns and sessions)",
          "url": ""
        },
        {
          "label": "AIE ch.10, §User Feedback",
          "url": ""
        }
      ],
      "focus": "<h3>The brief</h3><p>The same tutor from the previous case is now in wide use: millions of tutoring threads per month, each thread a conversation attached to one exercise. Leadership asks for a programme of product experiments that makes the tutor measurably better for <em>learning</em>, not just for engagement or satisfaction. Candidate changes include: a faster model for the internal math-checking component, shorter checker outputs, skipping the checker when it is not needed, and giving the tutor more of the student's history (recent attempts, unmastered prerequisite skills, earlier conversations on the same skill). Design the experimentation system: metrics, guardrails, decision rule, data plumbing, and the order in which you would test these changes.</p><p>Constraints: students are mostly school-age, so data use is regulated; the tutor must not give answers away; each test should finish in days, not months.</p><h3>45-minute protocol</h3><p>Write-up closed, timer on, minutes split 5/10/15/10/5 as in the first lesson; then the 1–2 page doc with all seven sections. Prompts for each phase:</p><ol><li>Requirements: what single metric would show learning transfer within one session, without a separate test? Which guardrails must never get worse?</li><li>Data: which events must be logged per thread and per student to compute your metric? What is the unit of randomisation, and why does it matter?</li><li>Architecture: where in the request path does each candidate change act, and which of them can change latency, accuracy or answer-giveaway rates?</li><li>Evaluation: write the ship rule. How many tests will you run in six months, and what is the expected number of false wins under your rule?</li><li>Cost and risks: what does extra context cost in tokens per turn, and what privacy question does feeding a student's history to a third-party model raise?</li></ol><h3>Then read the write-up</h3><p>Only after the doc is written. While reading, mark every claim that has no number attached and write the metric you would have wanted. Then log at least three misses, tagged as in the first lesson.</p><h3>Debrief: what the write-up reports</h3><p>Open after your misses log. From Khan Academy's 2026 post:</p><ul><li>Primary metric: next-item correctness, whether the student answers the next problem on the same skill correctly, in the same session, without the tutor's help. Response latency and an automatically rated cognitive-engagement quality (passive, active, constructive) are tracked beside it.</li><li>Ship rule: the A/B platform's \"chance to win\" above 0.95 with no negative impact on three guardrails: giving the answer away before the student responds, math error rate, interactions per thread.</li><li>Scale: about 20 product tests from October 2025 to April 2026 over more than 15 million tutoring threads.</li><li>Latency tests on the math-checking agent, accuracy steady in each: a faster model (0.3 s faster; 1.35 million threads, 12 days); concise outputs (about 3 s faster; 352,000 threads, 5 days); limiting the agent to checking work the student has already done (a further 400 ms, and answer giveaways halved); a pre-check that skips unneeded verification (about 0.3 s; 1.04 million threads).</li><li>Learner history: a summary of recent problem solving gave +3.4% next-item correctness (608,000 threads, 97.5% chance to win); unmastered prerequisite skills with a brief review gave +2.7% (1.36 million threads, 98.5%). The 6.1% in the post is the sum of these two separate tests, not a test of both together.</li><li>Conversation log: a first version (JSON, current session only) showed no measurable gain; a revised version (plain text, all threads on the skill from the previous 24 hours) raised cognitive engagement by 5.09% (99.4%). Format and scope changed together, and no next-item result is given for it.</li><li>Neutral results: examples of different problem types had no effect; more relevant follow-up content links did not move next-item correctness and shipped because they did no harm and were slightly faster.</li><li>The post announces a full paper for AIED 2026. It has appeared (Udeshi et al., in the links) and is worth reading right after the post.</li></ul><p><strong>Not in the post, but in the paper:</strong> most experiments assign single threads, so one student can meet both versions, and large changes of the interface assign students. The paper also gives margins of error (prerequisites 2.74% ± 2.46%, attempt history 3.37% ± 3.79%), the error rates of the automatic judges, and a drop in cognitive engagement of 18.09% in a test that restricted the math agent and reduced giveaways.</p><p><strong>Reported in neither:</strong> whether the percentages are relative or absolute (the introduction of the post speaks of six percentage points, the body of 6.1 percent); how many threads enter the metric; sample-size planning or any allowance for running many tests; privacy beyond a statement of compliance with FERPA, COPPA and state laws.</p><h3>Worked design</h3><p>When your misses log and the debrief are done, open the full lesson below: a full design for this brief, with two derivations (assign students or threads, few large tests or many small ones) and a closer look at the published numbers. It is ours, not the company's. Compare decision by decision and score both documents with the grading notes at its end.</p><h3>Book links</h3><ul><li>DMLS ch.9 §A/B Testing and §Bandits: randomisation unit, sample size, and when a bandit is the better tool.</li><li>DMLS ch.6 §Evaluation Methods: slice-based evaluation (subject, grade, prior mastery) before trusting an average lift.</li><li>AIE ch.9 §Inference Performance Metrics: why a faster model or shorter output changes the latency students feel.</li><li>AIE ch.6 §Memory and AIE ch.10 §Step 1. Enhance Context: learner history as context, and its token cost.</li><li>AIE ch.10 §User Feedback: why explicit feedback is a weak primary metric for a tutor.</li></ul><h3>Running case</h3><p>The exam-prep provider can define the analogue of next-item correctness on its QBank: after an assistant conversation about an item, is the next item on the same learning objective answered correctly without help? Problem x6 works through the sample size and the ship rule; problem x1 uses this as the online metric for the study assistant.</p>"
    },
    {
      "id": "asd-cases-4",
      "title": "Case: a learner model that picks the next exercise (Duolingo, Birdbrain)",
      "minutes": 100,
      "links": [
        {
          "label": "Duolingo blog (Bicknell and Brust, 2020), Learning how to help you learn: Introducing Birdbrain!",
          "url": "https://blog.duolingo.com/learning-how-to-help-you-learn-introducing-birdbrain"
        },
        {
          "label": "Supporting: Bicknell, Brust and Settles (IEEE Spectrum, 2023), How Duolingo's AI Learns What You Need to Learn",
          "url": "https://spectrum.ieee.org/duolingo"
        },
        {
          "label": "DMLS ch.2, §Framing ML Problems (Types of ML Tasks, Objective Functions)",
          "url": ""
        },
        {
          "label": "DMLS ch.4, §Labeling (Natural Labels)",
          "url": ""
        },
        {
          "label": "DMLS ch.7, §Batch Prediction Versus Online Prediction",
          "url": ""
        },
        {
          "label": "DMLS ch.9, §Continual Learning (Stateless Retraining Versus Stateful Training) and §Test in Production (Shadow Deployment)",
          "url": ""
        }
      ],
      "focus": "<h3>The brief</h3><p>A language-learning app with tens of millions of active learners builds each lesson from a large pool of candidate exercises (translate this sentence, pick the right word, listen and type). Today a set of hand-written rules picks the exercises. The product goal is lessons that are neither too easy nor too hard for each learner, so that learners both learn more and keep coming back. You have every answer every learner has ever given: which exercise, which words and grammar it involved, correct or not, and when. Design the model that estimates, for a learner and a candidate exercise, how likely the learner is to get it right, and the system that uses it to build lessons.</p><p>Constraints: lessons are assembled on the device or server when a learner starts one; learners often abandon lessons midway; there is a separate, older system that tracks how well each learner knows each individual word.</p><h3>45-minute protocol</h3><p>Write-up closed, timer on, minutes split 5/10/15/10/5 as in the first lesson; then the 1–2 page doc with all seven sections. Prompts for each phase:</p><ol><li>Requirements: what does the model output, and what decision does the session builder make with it? What would \"right difficulty\" mean as a number?</li><li>Data: estimate the event volume per day from the user count you assume. What is the label, and is it natural or annotated? What happens to the data from abandoned lessons?</li><li>Architecture: what model family would you start with, and how are learner and exercise parameters updated (nightly batch, streaming, on device)? How do you combine it with the older word-level system?</li><li>Evaluation and monitoring: offline metrics for a probability (log loss, calibration) versus the online metric the business cares about. How would you de-risk the first launch?</li><li>Cost and risks: what feedback loop does a model that chooses its own training data create?</li></ol><h3>Then read the write-up</h3><p>Only after the doc is written. While reading, mark every claim that has no number attached and write the metric you would have wanted. Then log at least three misses, tagged as in the first lesson.</p><p>The IEEE Spectrum article, by the same team, gives the model families, the data volumes and the update cadence that the 2020 blog post leaves out. Read both.</p><h3>Debrief: what the write-up reports</h3><p>Open after your misses log. From the 2020 Duolingo post and the 2023 IEEE Spectrum article by the same team:</p><ul><li>Blog post: the model tracks both learner knowledge and exercise difficulty and predicts whether a learner will get an exercise right; the session generator uses it to filter candidates to the right difficulty; it complements the older word-level system. Rollout was gradual from March 2020, with over 20% of lessons personalised by October; A/B tests showed more learning and more engagement, without effect sizes.</li><li>Spectrum, scale: more than 50 million active learners and about a billion exercises a day.</li><li>Spectrum, first version: logistic regression inspired by item response theory; an exercise's difficulty is the sum of the difficulties of its features (type, vocabulary and so on); one stochastic-gradient step on the relevant parameters after each answer, described as a generalisation of Elo; retrained nightly, with the model and the daily data split into chunks once the per-learner parameters no longer fitted in memory.</li><li>Spectrum, the data problem: results were sent only when a lesson finished, and about 20% of started lessons never are, so those answers were lost.</li><li>Spectrum, second version: an LSTM compresses a learner's history into a 40-dimensional vector, updated within minutes of an exercise, with data streamed in chunks during the lesson.</li><li>Spectrum, launch: shadow mode (predictions logged and compared with outcomes, not used), then A/B tests against the heuristic system, with engagement measured as time in the app and learning as how quickly learners reach harder material. The first version raised both and the second raised both further; the first was retired in May 2022.</li></ul><p><strong>Not reported:</strong> offline accuracy or calibration, effect sizes, serving latency, the target success rate, any exploration policy.</p><h3>Worked design</h3><p>When your misses log and the debrief are done, open the full lesson below: a full design for this brief, with the load and cost worked out, a formula for the target success rate, and the number of answers from which several abilities per learner beat one. It is ours, not the company's. Compare decision by decision and score both documents with the grading notes at its end.</p><h3>Book links</h3><ul><li>DMLS ch.2 §Framing ML Problems: the business goal (learning and retention) is not the model's objective (predict correctness); the session builder bridges them.</li><li>DMLS ch.4 §Natural Labels: every answered exercise is a free label with almost no delay, the best case in the chapter.</li><li>DMLS ch.7 §Batch Versus Online Prediction and ch.9 §Stateful Training: nightly retraining versus per-event updates of learner state.</li><li>DMLS ch.9 §Shadow Deployment and §A/B Testing: the two-step launch the Spectrum article describes.</li><li>DMLS ch.6 §Evaluation Methods: calibration, because the session builder consumes probabilities, not ranks.</li></ul><h3>Running case</h3><p>The exam-prep provider's early-warning model is the same machinery one level up: an ability estimate per learning objective, updated from QBank answers, feeds a dropout or fail prediction. Problem x7 derives the update rule; problem x2 designs the early-warning system. The feedback-loop caveat transfers too: an adaptive QBank that serves items near 50% success changes the data the ability model is trained on.</p>"
    },
    {
      "id": "asd-cases-5",
      "title": "Case: LLM-drafted learning content with experts in the loop (Duolingo)",
      "minutes": 85,
      "links": [
        {
          "label": "Duolingo blog (Henry, 2023), How Duolingo uses AI to create lessons faster",
          "url": "https://blog.duolingo.com/large-language-model-duolingo-lessons"
        },
        {
          "label": "Supporting: Duolingo blog (March 2025), We scaled DuoRadio DAUs from 100K to 5.5M while cutting costs by 99%. Here's how.",
          "url": "https://blog.duolingo.com/scaling-duoradio/"
        },
        {
          "label": "AIE ch.8, §Data Augmentation and Synthesis (AI-Powered Data Synthesis) and §Data Curation (Data Quality)",
          "url": ""
        },
        {
          "label": "AIE ch.5, §Prompt Engineering Best Practices (Write Clear and Explicit Instructions; Organize and Version Prompts)",
          "url": ""
        },
        {
          "label": "AIE ch.3, §AI as a Judge",
          "url": ""
        },
        {
          "label": "AIE ch.4, §Evaluation Criteria (Domain-Specific Capability, Instruction-Following Capability)",
          "url": ""
        }
      ],
      "focus": "<h3>The brief</h3><p>A language-learning company with a small staff and a very large catalogue of courses wants to produce exercises faster. Today learning designers plan each lesson (theme, grammar targets, vocabulary, exercise types) and then write, review, edit and translate every exercise by hand, so most courses get new content only a few times a year. Design a system in which a language model drafts exercises and the experts stay in control of what ships. Cover how a designer's intent reaches the model, how candidate exercises are checked, and how you would know the new process produces content as good as the old one.</p><p>Constraints: exercises are short and tightly specified (length limits, proficiency level, required grammar and vocabulary, number of answer options); content quality is the product, so nothing ships without expert approval.</p><h3>45-minute protocol</h3><p>Write-up closed, timer on, minutes split 5/10/15/10/5 as in the first lesson; then the 1–2 page doc with all seven sections. Prompts for each phase:</p><ol><li>Requirements: what is the throughput goal (exercises per expert-hour) and what is the quality bar? Which requirements are hard constraints a program can check?</li><li>Data: what fills each prompt, and which fields come from the course plan versus the designer? Where would you get examples of good exercises?</li><li>Architecture: generate how many candidates per slot, filter how, present how? Where do automated checks end and expert judgement begin?</li><li>Evaluation: how would you compare AI-drafted and hand-written exercises once they reach learners? What would you measure on the review step itself?</li><li>Cost and risks: model cost versus expert minutes; homogenised or stilted content; errors that pass review because the reviewer is tired.</li></ol><h3>Then read the write-up</h3><p>Only after the doc is written. While reading, mark every claim that has no number attached and write the metric you would have wanted. Then log at least three misses, tagged as in the first lesson.</p><h3>Debrief: what the write-up reports</h3><p>Open after your misses log. From Duolingo's 2023 post:</p><ul><li>A learning designer first plans the lesson: theme, grammar, vocabulary, exercise types.</li><li>The prompt is a template. Some rules are fixed per exercise type (in the example: two answer options, under 75 characters); engineers fill language, CEFR level and theme automatically; the designer fills exercise type and grammar focus.</li><li>In the example the model returns ten candidates within seconds; the designer picks three and edits them before they enter the app. Experts have the final say.</li><li>The defect that still needs people: output that follows every rule but sounds stilted or unnatural; experts edit for naturalness, learning value and vocabulary.</li><li>The team keeps adjusting the prompt instructions.</li></ul><p><strong>Not reported in this post:</strong> automated checks on the output, a model judge, throughput figures, learner-side quality data for generated exercises. A later post (March 2025, in the links) describes a model-based filter for generated audio lessons, with prompts written by the learning designers, and a pipeline without human work after the start. It reports volume, cost and use, but no error rate of the filter and no comparison of learning.</p><p>One thing to do yourself: check the ten printed sample outputs against the rules of the printed prompt.</p><h3>Worked design</h3><p>When your misses log and the debrief are done, open the full lesson below: a full design for this brief, with the minutes and cents per exercise, the size of a fair comparison with hand-written content, and the share of usable drafts below which writing by hand is faster. It is ours, not the company's. Compare decision by decision and score both documents with the grading notes at its end.</p><h3>Book links</h3><ul><li>AIE ch.8 §AI-Powered Data Synthesis and §Data Quality: generated content needs verification, and rule-checkable constraints should be checked by code.</li><li>AIE ch.5 §Write Clear and Explicit Instructions and §Organize and Version Prompts: the fill-in-the-blank template is a versioned prompt with typed slots.</li><li>AIE ch.3 §AI as a Judge: a judge can pre-rank candidates, but its blind spots shape what experts see.</li><li>AIE ch.4 §Instruction-Following Capability: measuring whether outputs obey length, level and grammar constraints.</li></ul><h3>Running case</h3><p>The exam-prep provider could draft QBank items (stem, options, distractor rationales, explanation) the same way. The extra risk is assessment validity: a scored item needs a correct key, plausible distractors and a known difficulty, which only pretest data gives. Problem x4 prices the expert review step with and without a judge pre-filter and asks for the design doc.</p>"
    },
    {
      "id": "asd-cases-6",
      "title": "Case: a structured conversational character (Duolingo, Video Call with Lily)",
      "minutes": 85,
      "links": [
        {
          "label": "Duolingo blog (Henry, 2025), Get to know the AI behind every Video Call with Lily",
          "url": "https://blog.duolingo.com/ai-and-video-call"
        },
        {
          "label": "AIE ch.5, §Introduction to Prompting (System Prompt and User Prompt) and §Break Complex Tasks into Simpler Subtasks",
          "url": ""
        },
        {
          "label": "AIE ch.6, §Memory",
          "url": ""
        },
        {
          "label": "AIE ch.10, §Step 2. Put in Guardrails",
          "url": ""
        },
        {
          "label": "AIE ch.9, §Inference Performance Metrics",
          "url": ""
        },
        {
          "label": "Duolingo blog (2024), Video Call lets you have real life conversations with Lily (announcement: length of a call, languages)",
          "url": "https://blog.duolingo.com/video-call"
        },
        {
          "label": "Stivers et al. (2009), Universals and cultural variation in turn-taking in conversation",
          "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC2705608/"
        }
      ],
      "focus": "<h3>The brief</h3><p>A language-learning app wants a premium feature: a short spoken video call with one of its cartoon characters, in the language the learner is studying. Every call must match the learner's proficiency level, have a purpose (a story, an opinion, a small lesson, a chat), sound like the character and not like a generic assistant, end after a reasonable time, and remember things the learner said in earlier calls. Design the conversation system: how each call is planned and steered, how state is carried across calls, and how unsafe or confused turns are handled.</p><p>Constraints: it is a voice experience, so every turn has a tight latency budget; learners include beginners who will often misunderstand; the character has a fixed personality defined by the company's designers.</p><h3>45-minute protocol</h3><p>Write-up closed, timer on, minutes split 5/10/15/10/5 as in the first lesson; then the 1–2 page doc with all seven sections. Prompts for each phase:</p><ol><li>Requirements: what makes a call good for a beginner versus an intermediate learner? Pick two measurable properties per call and a latency target per turn.</li><li>Data: what is stored about a learner between calls, who extracts it, and what must never be stored?</li><li>Architecture: one prompt for the whole call, or separate steps? What can be prepared before the learner picks up? Who decides the call is over?</li><li>Evaluation and monitoring: how would you test that the character speaks at the right level and uses the required vocabulary? What would you sample and review from production calls?</li><li>Cost and risks: tokens per call as conversation history grows; inappropriate input; the model drifting off persona or off level.</li></ol><h3>Then read the write-up</h3><p>Only after the doc is written. While reading, mark every claim that has no number attached and write the metric you would have wanted. Then log at least three misses, tagged as in the first lesson.</p><h3>Debrief: what the write-up reports</h3><p>Open after your misses log. From Duolingo's 2025 post:</p><ul><li>Roles: the system role is a coach whose instructions are written by learning designers (personality, backstory, how to help a stuck learner, speech at the target level); the assistant role is the character; the user role is the learner.</li><li>Blueprint: an opener (a cycle of greetings per CEFR level), a first question that sets the topic, the conversation, and a closer after a set number of exchanges, when the system tells the character it is time to go.</li><li>The first question is generated in a separate preparation step while the call rings and then passed to the main conversation prompt. With everything in one prompt the model was overloaded: sentences came out too complex and target vocabulary went missing.</li><li>After each learner turn the model checks the message: something the character loves (she reacts with excitement); inappropriate content (she hangs up); confusion (she rephrases); the learner wants to lead (she drops the planned topic; added after the character ignored something a learner said).</li><li>Memory: after the call the transcript goes to the model with a question about what it revealed about the learner; the answers join a list of facts that is included in the system instructions of the next call.</li></ul><p><strong>Not reported:</strong> latency, the models used, safety beyond the hang-up check, retention or deletion of the stored facts, any metric or result. The announcement of September 2024 adds the length: about a minute early in a course, up to three minutes later. (Both pages read again on 30 December 2026.)</p><p><strong>Then compare.</strong> After the debrief, open the worked design below: a complete answer to this brief with a time budget for one turn, the price of a call, and two decisions calculated, among them how long the character should wait before it speaks.</p><h3>Book links</h3><ul><li>AIE ch.5 §System Prompt and User Prompt: the coach-in-the-system-role design.</li><li>AIE ch.5 §Break Complex Tasks into Simpler Subtasks: why one overloaded prompt misses vocabulary and level constraints.</li><li>AIE ch.6 §Memory: extracted facts as long-term memory, injected into the next session's system prompt.</li><li>AIE ch.10 §Guardrails: per-turn checks with actions (redirect, rephrase, end the call).</li><li>AIE ch.9: time to first token dominates a voice turn, and preparing the first question while the call rings hides one model call. This is the site's reading; the post does not discuss latency.</li></ul><h3>Running case</h3><p>For the exam-prep provider, the analogue is an oral-style practice mode (\"explain why this bond's price fell\") or a structured review session. The transferable pattern is a fixed blueprint (opener, focus question chosen from weak objectives, open discussion, closer with a summary) with a coach prompt authored by the provider's instructors, plus a per-learner fact list that is shown to the learner and can be deleted.</p>"
    },
    {
      "id": "asd-cases-7",
      "title": "Case: an assistant on a large consumer platform, built by several teams (LinkedIn)",
      "minutes": 100,
      "links": [
        {
          "label": "LinkedIn Engineering (Bottaro and Karthik R., 2024), Musings on Building a Generative AI Product",
          "url": "https://www.linkedin.com/blog/engineering/generative-ai/musings-on-building-a-generative-ai-product"
        },
        {
          "label": "AIE ch.6, §RAG (RAG Architecture) and §Agents (Tools, Planning)",
          "url": ""
        },
        {
          "label": "AIE ch.10, §Step 3. Add Model Router and Gateway",
          "url": ""
        },
        {
          "label": "AIE ch.2, §Sampling (Structured Outputs)",
          "url": ""
        },
        {
          "label": "AIE ch.9, §Inference Performance Metrics and §Inference Service Optimization",
          "url": ""
        },
        {
          "label": "AIE ch.4, §Design Your Evaluation Pipeline (Step 2. Create an Evaluation Guideline)",
          "url": ""
        }
      ],
      "focus": "<h3>The brief</h3><p>A professional networking platform wants to add an assistant to its feed and job pages: a member clicks a suggested question on a post or a job (\"summarise this\", \"am I a good fit?\", \"how do I prepare for this interview?\") and gets an answer that draws on the platform's own data (profiles, jobs, posts, learning content) and sometimes on web search. Several product teams will each own one type of question. Design the system, the way teams share it, and how its quality is measured.</p><p>Constraints: the platform's internal data is reachable only through existing internal service APIs; GPU capacity is limited and shared with development; answers stream to web and mobile clients; the platform has a responsible-AI policy and a strong brand risk around wrong or tactless career advice.</p><h3>45-minute protocol</h3><p>Write-up closed, timer on, minutes split 5/10/15/10/5 as in the first lesson; then the 1–2 page doc with all seven sections. Prompts for each phase:</p><ol><li>Requirements: which questions are in scope, and what is the latency target for first visible text and for the full answer?</li><li>Data: how does the model reach internal APIs it was not trained on? What would you put into prompts as examples, and where do they come from?</li><li>Architecture: how are questions routed to the right team's handler? Which steps need a large model and which can use a small one? How do you parse model output that must call an API?</li><li>Evaluation and monitoring: who writes the quality guidelines, who labels, how many conversations per day, and how fast is each feedback loop?</li><li>Cost and risks: what happens to capacity and latency if you add chain-of-thought? What if many teams build in parallel?</li></ol><h3>Then read the write-up</h3><p>Only after the doc is written. While reading, mark every claim that has no number attached and write the metric you would have wanted. Then log at least three misses, tagged as in the first lesson.</p><h3>Debrief: what the write-up reports</h3><p>Open after your misses log. From LinkedIn's 2024 post:</p><ul><li>Pipeline: three fixed steps. Routing decides whether the question is in scope and which agent handles it; retrieval is the agent choosing which services to call (internal search, Bing); generation filters the results and writes the answer. Routing and retrieval were treated as classification with small models; generation used larger models and took most of the effort.</li><li>Teams: a horizontal pod owned the shared service, evaluation tooling, global prompt templates and UX components; vertical pods owned one agent each (post summaries, job fit, interview tips). The stated trade-off is speed against a fragmented experience.</li><li>Internal APIs are wrapped as skills: a description and input and output schemas written for the model, plus the mapping to the real call.</li><li>Structured output: the model emits call parameters in YAML (fewer tokens than JSON); about 10% were malformed or invalid against the schema. Re-prompting was rejected for latency and GPU cost; a defensive parser that patches common mistakes, plus prompt hints, cut errors to about 0.01%.</li><li>Example responses retrieved by embedding are injected into prompts (called a poor man's fine-tuning); finetuned in-house models are future work.</li><li>Quality curve: 80% of the basic experience in the first month, then four more months to get past 95%; hallucination work was underestimated.</li><li>Evaluation: guidelines were hard to write (job-fit feedback must be factual and empathetic); an internal linguist team with tooling rates up to 500 conversations a day on overall quality, hallucination, responsible-AI violations, coherence and style; automatic evaluation was still in progress. Engineers get coarse feedback fast, annotators in about a day, members in three or more days.</li><li>Capacity: chain-of-thought tokens are hidden output, and time to first token and time between tokens rise with utilisation. The team first bounded only time to first token; with a 200-token reasoning step, 10 ms more between tokens adds about 2 s. A public ramp triggered timeout alerts and capacity was added. Everything streams end to end, and API calls fire as soon as their parameters are parsed.</li></ul><p><strong>Not reported:</strong> absolute quality numbers, cost, member outcomes. (Post read again on 30 December 2026; unchanged in everything listed here.)</p><p><strong>Then compare.</strong> After the debrief, open the worked design below: a complete answer to this brief, with the rating capacity divided among the teams, the number of servers, and a short proof of how hidden tokens can take away the steady state of a server.</p><h3>Book links</h3><ul><li>AIE ch.6 §RAG Architecture and §Tools: internal APIs wrapped as tools with model-friendly descriptions.</li><li>AIE ch.10 §Model Router and Gateway: a cheap router in front of specialised handlers.</li><li>AIE ch.2 §Structured Outputs: constrained formats, defensive parsing, and the cost of retries.</li><li>AIE ch.9 §Inference Performance Metrics: time to first token, time per output token, and how utilisation moves both.</li><li>AIE ch.4 §Create an Evaluation Guideline: writing down what a good answer is before labelling.</li></ul><h3>Running case</h3><p>The exam-prep provider's assistant will have several intents too (explain this item, find the syllabus section, plan my week, account questions). Transfer: route first with a small model, give each intent a fixed pipeline, and own evaluation tooling centrally. The LinkedIn quality curve is a warning for planning: budget most of the timeline for the last stretch of quality, not the demo.</p>"
    },
    {
      "id": "asd-cases-8",
      "title": "Case: a support copilot over internal documentation (Uber, Genie)",
      "minutes": 85,
      "links": [
        {
          "label": "Uber Engineering (Marcott, Sidorovics, Chothani et al., 2024), Genie: Uber's Gen AI On-Call Copilot",
          "url": "https://www.uber.com/lt/en/blog/genie-ubers-gen-ai-on-call-copilot/"
        },
        {
          "label": "AIE ch.6, §RAG (Retrieval Algorithms, Retrieval Optimization)",
          "url": ""
        },
        {
          "label": "AIE ch.3, §AI as a Judge",
          "url": ""
        },
        {
          "label": "AIE ch.10, §User Feedback (Feedback Design, Feedback Limitations) and §Monitoring and Observability",
          "url": ""
        },
        {
          "label": "DMLS ch.3, §Data Storage Engines and Processing (ETL) and §Batch Processing Versus Stream Processing",
          "url": ""
        },
        {
          "label": "AIE ch.7, §When to Finetune (Finetuning and RAG)",
          "url": ""
        }
      ],
      "focus": "<h3>The brief</h3><p>A large technology company runs internal support channels in its chat tool where engineers ask platform teams questions; volume is in the tens of thousands of questions a month, and the on-call engineer of each team answers by hand. The answers usually exist somewhere in the internal wiki, an internal Q&amp;A site or design documents, but they are scattered. Design a copilot that answers in the support channels, cites its sources, and hands off to the human on-call when it cannot help. Show how you would know how much it helps.</p><p>Constraints: some internal documents are sensitive and not every engineer may see every document; the LLM and embedding models are from an external provider; the company wants per-request cost tracking.</p><h3>45-minute protocol</h3><p>Write-up closed, timer on, minutes split 5/10/15/10/5 as in the first lesson; then the 1–2 page doc with all seven sections. Prompts for each phase:</p><ol><li>Requirements: what counts as a solved question, and what is the cost of a wrong confident answer here compared with a student-facing product?</li><li>Data: which sources go into the index, how often is it rebuilt, and how do you enforce that the bot never reveals a document the asker could not open?</li><li>Architecture: how do documents get into the system and stay current, what happens between a question in the chat tool and the reply, and when does it escalate?</li><li>Evaluation and monitoring: what feedback can users give in a chat tool, and what bias does that feedback carry? What offline checks run without users?</li><li>Cost and risks: embedding the corpus versus answering queries; stale documents; the bot answering confidently from an outdated page.</li></ol><h3>Then read the write-up</h3><p>Only after the doc is written. While reading, mark every claim that has no number attached and write the metric you would have wanted. Then log at least three misses, tagged as in the first lesson.</p><h3>Debrief: what the write-up reports</h3><p>Open after your misses log. From Uber's 2024 post:</p><ul><li>Scale: about 45,000 questions a month in the Slack support channels.</li><li>Retrieval over finetuning, in their words: finetuning needs curated, diverse examples and compute to keep the model current; retrieval needed neither up front and shortened time to market.</li><li>Sources and access: the internal wiki, the internal Stack Overflow and engineering requirement documents. Only pre-curated sources that most engineers can already read are embedded, so sensitive documents reach neither the external model nor Slack users without access.</li><li>Ingestion: Spark jobs fetch content through the source APIs, chunk it, embed it with an external embedding model, store the vectors in blob storage and load them into an in-house vector database.</li><li>Query path: the question is embedded, a knowledge service fetches the closest chunks, and the prompt presents each chunk as a labelled sub-context with its source URL, with the instruction to answer only from them and return the URL.</li><li>In the chat reply: buttons to ask a follow-up, mark resolved or contact the human on-call, and four feedback buttons whose clicks flow through Kafka into a Hive table and a dashboard. Resolved: solved completely. Helpful: helped in part. Not Helpful: wrong or beside the point. Not Relevant: a person is needed, for example for a code review.</li><li>A separate pipeline joins contexts, responses and feedback and runs a model judge for metrics such as hallucination and answer relevancy; another judge scores each source document and suggests improvements.</li><li>Cost: a UUID per request is carried through the model gateway into an audit log.</li><li>Reported results: 154 channels, more than 70,000 questions answered since September 2023, a helpfulness rate of 48.9%, an estimated 13,000 engineering hours saved.</li></ul><p><strong>Not reported:</strong> how the helpfulness rate is computed (which buttons, what share of answers were rated), how hours saved were estimated, retrieval or judge metrics, how often the index is rebuilt, whether Genie answers unasked. (Post read again on 30 December 2026.)</p><p><strong>Then compare.</strong> After the debrief, open the worked design below: a complete answer to this brief, counted in minutes of people, with a rule for when to stay silent, a bound for the share of outdated answers, and the reason why a filter on the asker's rights is not enough in a channel.</p><h3>Book links</h3><ul><li>AIE ch.6 §RAG: chunking, embedding retrieval, and instructions to answer only from labelled context with source links.</li><li>AIE ch.3 §AI as a Judge: hallucination and relevance judges in an offline pipeline.</li><li>AIE ch.10 §Feedback Design and §Feedback Limitations: button design and the selection bias of who rates.</li><li>DMLS ch.3 §ETL and §Batch Processing: the index is a batch data product with its own freshness SLO.</li><li>AIE ch.7 §Finetuning and RAG: the build choice the write-up explains.</li></ul><h3>Running case</h3><p>The exam-prep provider's study assistant is the student-facing version of this system: the index is the provider's own course material, every answer cites a section, and the bot hands off to an instructor queue. Two differences raise the bar: students cannot easily spot a wrong answer, and course material is licensed content that must not leak in bulk. Problem x5 transfers this case to the provider's internal student-support team, problem x1 to the study assistant.</p>"
    },
    {
      "id": "asd-cases-9",
      "title": "Case: natural language to a query language, with latency, cost and injection limits (Honeycomb)",
      "minutes": 85,
      "links": [
        {
          "label": "Honeycomb blog (Carter, 2023, updated 2024), All the Hard Stuff Nobody Talks About when Building Products with LLMs",
          "url": "https://www.honeycomb.io/blog/hard-stuff-nobody-talks-about-llm"
        },
        {
          "label": "AIE ch.5, §Defensive Prompt Engineering (Jailbreaking and Prompt Injection; Defenses Against Prompt Attacks)",
          "url": ""
        },
        {
          "label": "AIE ch.5, §Introduction to Prompting (Context Length and Context Efficiency)",
          "url": ""
        },
        {
          "label": "AIE ch.4, §Evaluation Criteria (Cost and Latency) and §Model Selection",
          "url": ""
        },
        {
          "label": "AIE ch.1, §Planning AI Applications (Use Case Evaluation)",
          "url": ""
        },
        {
          "label": "Honeycomb blog (updated September 2023), Improving LLMs in Production With Observability (errors, success target, who uses it)",
          "url": "https://www.honeycomb.io/blog/improving-llms-production-observability"
        },
        {
          "label": "Honeycomb blog (updated October 2023), So We Shipped an AI Product. Did it Work? (usage, retention, monthly bill)",
          "url": "https://www.honeycomb.io/blog/we-shipped-ai-product"
        }
      ],
      "focus": "<h3>The brief</h3><p>An observability company lets users explore their telemetry with a query builder. It wants a feature where a user types a question in plain language (\"which endpoints got slow yesterday?\", or just \"slow\") and gets a runnable query in the product's query language, which they can then edit. Each customer's data has its own schema, and some schemas have thousands of fields. Design the feature end to end, including what you will do about long schemas, latency, cost, prompt injection and enterprise customers' legal and security requirements.</p><p>Constraints: answers must be queries the product can execute; some customers are in regulated industries; the team is small and wants to ship within weeks; the feature is free to use inside the paid product, so cost per query matters.</p><h3>45-minute protocol</h3><p>Write-up closed, timer on, minutes split 5/10/15/10/5 as in the first lesson; then the 1–2 page doc with all seven sections. Prompts for each phase:</p><ol><li>Requirements: is the output a final answer or a starting point? Define correct and useful separately; give a latency target.</li><li>Data: what goes into the prompt (schema, examples, the current query)? How do you fit a schema that does not fit the context window?</li><li>Architecture: one call or a chain? Where do you parse, validate and repair the output before running it?</li><li>Evaluation: how do you build a test set when inputs range from precise questions to single words? What can be checked automatically (it parses, it runs, it touches real fields)?</li><li>Cost and risks: tokens per request with a large schema; injection attempts to read other customers' data; what legal and security review a third-party model needs, and what a customer who refuses must be able to do.</li></ol><h3>Then read the write-up</h3><p>Only after the doc is written. While reading, mark every claim that has no number attached and write the metric you would have wanted. Then log at least three misses, tagged as in the first lesson.</p><h3>Debrief: what the write-up reports</h3><p>Open after your misses log. From Honeycomb's post:</p><ul><li>Product stance: the output is a best-effort query the user refines in the query builder; showing something beats showing nothing, even for an input like \"slow\".</li><li>Context window: some schemas exceed 5,000 fields. The fix was to include only fields that received data in the past seven days, which usually fits; the remaining cases are truncated, with hit-or-miss results. Embedding-based field selection was planned. A 100k-context model given a full schema was several times slower and hallucinated more than with a selected subset.</li><li>Chaining: a step that is right 90% of the time, chained five times, gives about 59%. The author adds that in practice the drop is less steep, but chaining brought no tangible improvement and added latency.</li><li>Latency ran from 2 to 15 or more seconds depending on model and input; the largest model was too slow.</li><li>Prompting: zero-shot failed, few-shot worked; step-by-step prompting made the model less likely to return a query for vague inputs.</li><li>Injection mitigations: output is non-destructive and undoable; nobody is paged on model output; the model is not connected to databases or other services; output is parsed into a fixed format and validated; no chat UI; input and output lengths are capped; per-user daily rate limits. The author says these would not stop a determined attacker, and that attempts, including attempts to get other customers' data, were already seen.</li><li>Legal and compliance: a security and compliance audit of model providers (one passed); new terms stating what data goes to the provider; an obvious in-product control to turn the feature off; customers under a business associate agreement handled case by case; all in under a month.</li></ul><p><strong>Not reported in this post:</strong> query accuracy, a description of a test set, cost per query. Two later posts fill part of the gap (read on 30 December 2026). The first (updated September 2023): a target of 75% of requests without any error, raised to 80%; most datasets fit the context window, and yet the teams with the largest schemas used the feature most. The second (updated October 2023): about 1,800 input and 100 output tokens per request and a model bill of about USD 30 a month; embeddings of the schemas are in use; new teams that used the feature still queried by hand in week six in 26.5% of the cases, the others in 4.5%, which the company calls a correlation. Whether the queries mean what the user asked is not reported in any of the three.</p><p><strong>Then compare.</strong> After the debrief, open the worked design below: a complete answer to this brief, with the bill multiplied out, the choice between all fields and a hundred, and a short proof of what a hidden cause must look like to explain the retention gap.</p><h3>Book links</h3><ul><li>AIE ch.5 §Context Length and Context Efficiency: schema pruning as context selection.</li><li>AIE ch.5 §Defensive Prompt Engineering: injection has no complete defence, so limit what a successful injection can do.</li><li>AIE ch.4 §Cost and Latency and §Model Selection: picking the faster, cheaper model once quality is adequate.</li><li>AIE ch.1 §Use Case Evaluation: an LLM as an engine inside an existing workflow rather than a chatbot.</li></ul><h3>Running case</h3><p>The exam-prep provider's analytics dashboards could offer \"ask your data\" for instructors (\"which objectives did my cohort miss most in the last mock?\"). The Honeycomb lessons transfer directly: generate a query, not an answer; validate it against the schema; run it with the instructor's permissions only; and never let the model see raw student-level PII when an aggregate suffices.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Design-doc checklist",
      "note": "Requirements (users, decision, business metric, system metrics, SLOs for latency, quality and cost, scope); data (request-time inputs, labels or references, volumes, freshness, privacy class); architecture (request path, batch versus online, latency budget, v0); evaluation (offline set, component and end-to-end metrics, validated judge, online test with MDE); cost (per request and per user); risks (three failure modes with mitigation and detection); monitoring (logs, alerts with thresholds, owner)."
    },
    {
      "term": "Time split for a 45-minute case",
      "note": "5 requirements and metrics, 10 data, 15 architecture, 10 evaluation and monitoring, 5 cost and risks, then the doc. If you run over on architecture, cut it, not evaluation."
    },
    {
      "term": "Average and peak request rate",
      "formula": "\\text{QPS}_{\\text{avg}}=\\frac{\\text{DAU}\\times r}{86\\,400},\\qquad \\text{QPS}_{\\text{peak}}=\\frac{f\\cdot \\text{DAU}\\cdot r}{3600\\,h}",
      "note": "r requests per active user per day; a share f of daily traffic falls in a peak window of h hours. Study products peak in evenings and before exam dates; size for the peak."
    },
    {
      "term": "Token cost per request and per user",
      "formula": "c=T_{\\text{in}}\\,p_{\\text{in}}+T_{\\text{out}}\\,p_{\\text{out}},\\qquad C_{\\text{user}}=c\\cdot r\\cdot d",
      "note": "Prices per token; d active days per month. Input tokens include system prompt, retrieved context and history, which usually dominate. Cached prompt prefixes are billed at a discount by most providers."
    },
    {
      "term": "Concurrency (Little's law)",
      "formula": "N=\\lambda\\,W",
      "note": "In-flight requests equal arrival rate times mean time in system. 3 QPS at 6 s per streamed answer means about 18 concurrent streams to provision for."
    },
    {
      "term": "Streaming latency",
      "formula": "T_{\\text{total}}=\\text{TTFT}+(n_{\\text{out}}-1)\\,\\text{TPOT}",
      "note": "Time to first token plus time per output token for the rest. Hidden steps (a checker, chain-of-thought) add to the time to first visible token, which is what users feel."
    },
    {
      "term": "KV-cache memory per sequence",
      "formula": "M=2\\,L\\,n_{\\text{kv}}\\,d_{\\text{head}}\\,b\\,T",
      "note": "Factor 2 for keys and values; L layers, n_kv key-value heads, head dimension, b bytes per value, T tokens in context. Multiply by concurrent sequences; this, not weights, often caps batch size when self-hosting."
    },
    {
      "term": "Compound accuracy of a chain",
      "formula": "P(\\text{all correct})=\\prod_{i=1}^{k}p_i",
      "note": "Five steps at 0.9 give 0.59 if errors are independent. Add a step only if it raises end-to-end quality on your eval, not because it is more modular."
    },
    {
      "term": "Retrieval: recall@k and hit rate",
      "formula": "\\text{recall@}k=\\frac{|\\text{relevant}\\cap\\text{top-}k|}{|\\text{relevant}|}",
      "note": "With one gold passage per query, recall@k is the hit rate. Measure it on a labelled query set before judging the generator; generation cannot cite what retrieval missed."
    },
    {
      "term": "Mean reciprocal rank",
      "formula": "\\text{MRR}=\\frac1{|Q|}\\sum_{q\\in Q}\\frac1{\\text{rank}_q}",
      "note": "Rank of the first relevant result; a miss contributes 0. Sensitive to position, which matters when only the top few chunks fit in the prompt."
    },
    {
      "term": "Citation precision and recall",
      "formula": "\\text{prec}=\\frac{\\#\\text{citations supporting their claim}}{\\#\\text{citations}},\\quad \\text{rec}=\\frac{\\#\\text{claims with a supporting citation}}{\\#\\text{claims needing one}}",
      "note": "Graded per claim, by humans first and a validated judge later. Report a Wilson interval; 40 audited citations give a band of about plus or minus 10 points."
    },
    {
      "term": "Wilson interval for a rate",
      "formula": "\\frac{\\hat p+\\frac{z^2}{2n}\\pm z\\sqrt{\\frac{\\hat p(1-\\hat p)}{n}+\\frac{z^2}{4n^2}}}{1+\\frac{z^2}{n}}",
      "note": "Use for small audits of error, hallucination or citation rates; better behaved than the normal interval near 0 or 1."
    },
    {
      "term": "A/B sample size per arm (two proportions)",
      "formula": "n=\\frac{(z_{1-\\alpha/2}+z_{1-\\beta})^2\\,[p_1(1-p_1)+p_2(1-p_2)]}{(p_2-p_1)^2}",
      "note": "About 7.85 for the squared z term at 5% two-sided and 80% power. Multiply by the design effect if you randomise students but measure threads."
    },
    {
      "term": "Design effect for clustered units",
      "formula": "\\text{DE}=1+(m-1)\\,\\rho",
      "note": "m observations per cluster (threads per student), intra-cluster correlation rho. Effective sample size is n divided by DE."
    },
    {
      "term": "Alert budget for an early-warning model",
      "formula": "\\text{TP}=\\text{precision}\\times K,\\quad \\text{recall}=\\frac{\\text{TP}}{\\pi N},\\quad \\text{lift}=\\frac{\\text{precision}}{\\pi}",
      "note": "K flagged students per period (set by advisor capacity), base rate pi, population N. Evaluate at the capacity cutoff, not at a 0.5 threshold."
    },
    {
      "term": "Expert review cost per accepted item",
      "formula": "\\text{min/accepted}=\\frac{t_{\\text{review}}\\,E[\\#\\text{shown}]+t_{\\text{edit}}\\,P(\\text{usable shown})}{P(\\text{usable shown})}",
      "note": "Use it to decide how many candidates to generate and whether a judge pre-filter pays for itself."
    },
    {
      "term": "Bounds under feedback non-response",
      "formula": "\\frac{h}{N}\\le \\text{rate}\\le \\frac{h+(N-r)}{N}",
      "note": "h helpful votes among r raters out of N answers. Without assumptions about non-raters the true rate can be anywhere in this band; a random audit of non-raters narrows it."
    }
  ],
  "flashcards": [
    {
      "q": "What are the five timed phases of a case and their minutes?",
      "a": "Requirements and metrics 5, data 10, architecture 15, evaluation and monitoring 10, cost and risks 5. Then a 1–2 page doc with requirements, data, architecture, evaluation, cost, risks, monitoring."
    },
    {
      "q": "How do you classify a miss after reading a write-up?",
      "a": "As requirement, data, architecture, eval, cost or risk, and only if it would change a decision. A different but defensible choice is not a miss."
    },
    {
      "q": "Khanmigo math: what are the two distinct accuracy failures the write-ups name?",
      "a": "Computing a result wrongly, and judging a student's step wrongly even when the model's own computation is right. They need different fixes (a calculator or checker for the first, context such as the official solution and enumeration of solution paths for the second)."
    },
    {
      "q": "What is next-item correctness, and why is it a better primary metric for a tutor than thumbs-up?",
      "a": "Whether the student answers the next problem on the same skill correctly without help in the same session. It measures transfer of learning on the platform's own items; thumbs-up measures satisfaction and is given by a self-selected minority."
    },
    {
      "q": "Birdbrain V1 in one line?",
      "a": "A logistic, IRT-style model of P(correct) from learner ability and exercise difficulty (difficulty a sum of feature components), updated by one SGD step per answer, a generalisation of Elo; retrained nightly. V2 replaced it with an LSTM learner state (a 40-dimensional vector) updated within minutes."
    },
    {
      "q": "Why did streaming updates matter for Birdbrain?",
      "a": "Data was otherwise only available when a lesson ended, and about a fifth of started lessons are never finished, so their answers were lost or late. Streaming in chunks during the lesson keeps that data."
    },
    {
      "q": "How was Birdbrain de-risked before learners saw it?",
      "a": "Shadow mode (predictions logged and compared with outcomes, not used), then A/B tests against the previous heuristic system, as told in the IEEE Spectrum article; the 2020 blog post mentions only the A/B tests."
    },
    {
      "q": "Duolingo content generation: what does the designer do and what does the model do?",
      "a": "The designer plans the lesson and fills some prompt slots (exercise type, grammar focus), engineers auto-fill others (language, level, theme); the model returns ten candidates in the post's example; the designer picks three and edits them for naturalness and learning value."
    },
    {
      "q": "Video Call with Lily: why is the first question generated in a separate step?",
      "a": "Putting level, required vocabulary and difficulty constraints into the main conversation prompt overloaded the model (too complex sentences, missing words). The separate preparation step runs while the call rings."
    },
    {
      "q": "LinkedIn: what was the structured-output problem and fix?",
      "a": "The model emitted API calls in YAML; about 10% had format or schema errors. Retrying was rejected for latency and GPU cost; a defensive parser that patches common mistakes plus prompt hints brought errors to about 0.01%."
    },
    {
      "q": "LinkedIn: how fast did quality come?",
      "a": "About 80% of the target experience in the first month, then four more months to get past 95%. Plan for the tail."
    },
    {
      "q": "Uber Genie: how is sensitive data kept out of answers?",
      "a": "By choosing what enters the index: only pre-curated sources that most engineers can already read are embedded, so neither the external model nor unauthorised users see sensitive documents."
    },
    {
      "q": "Honeycomb: what did they do about schemas too large for the context window?",
      "a": "Restricted the schema to fields that received data in the last seven days, which usually fits; truncation for the rest. A much longer-context model was several times slower and hallucinated more than a selected subset."
    },
    {
      "q": "Why does chaining five 90%-accurate steps worry you?",
      "a": "With independent errors the chain is right $0.9^5\\approx0.59$ of the time. Each step must earn its place on the end-to-end eval."
    },
    {
      "q": "Which prompt-injection defences do not depend on the prompt holding?",
      "a": "Those that limit the blast radius: outputs that are non-destructive and reversible, no direct database access, validated outputs, per-user rate limits. The prompt itself cannot be made injection-proof, and Honeycomb says even this list would not stop a determined attacker."
    },
    {
      "q": "Little's law for an LLM endpoint?",
      "a": "$N=\\lambda W$: concurrent requests equal arrival rate times mean latency. It converts a QPS estimate into streams, KV-cache memory and GPUs."
    }
  ],
  "projects": [
    {
      "id": "asd-cases-p1",
      "title": "Six cases in six weeks, with a misses log",
      "level": "core",
      "hours": "12–15",
      "goal": "Run the timed protocol on six cases from this module (or from the Evidently and ZenML databases), one per week, and turn your misses into data. The aim is to find which section of a design you systematically under-think and fix it before an interview or a design review. The AI can help you format the doc and the log; the design, the scoring and the analysis are yours.",
      "data": "The public write-ups linked in the lessons and any further cases from the two databases. Your own design docs and scores. No employer material.",
      "steps": [
        "Before week 1, copy the 20-point rubric from the first lesson into a spreadsheet with one row per case and columns for each section's self-score, before and after reading.",
        "Each week: pick a case, run the 45-minute protocol with a timer, write the doc, score it, then read the write-up and log at least three misses with their category (requirement, data, architecture, eval, cost, risk) and a one-line reason.",
        "For each miss, write the question you should have asked yourself during the timed phases (for example \"who rates, and who does not?\"). Add it to a personal checklist.",
        "After case 3, re-run case 1 cold from the brief, without rereading your old doc, and score it. Compare with the first attempt.",
        "After case 6, count misses by category and by phase, and compute the mean before-minus-after score gap per section.",
        "Write one page: which category you miss most, whether it shrank over the six weeks, and the three checklist questions that would have prevented most misses."
      ],
      "deliverables": [
        "Six design docs with timestamps and self-scores.",
        "The misses log (at least 18 rows) and the per-category counts.",
        "The one-page analysis and your updated personal checklist."
      ],
      "acceptance": [
        "All six docs were written within the 45-minute protocol plus doc time, and each has all seven sections.",
        "Every miss is categorised and tied to a sentence in the write-up.",
        "The analysis reports misses per category for cases 1–3 versus 4–6 and says honestly whether the trend is distinguishable from noise with this few cases."
      ],
      "extensions": [
        "Swap one case with a peer: each writes the brief for the other from a write-up the other has not read.",
        "Add a seventh case from a non-EdTech industry in the Evidently database and check whether your weakest section is domain-specific."
      ]
    },
    {
      "id": "asd-cases-p2",
      "title": "A citation-grounded study assistant over an open textbook, with an eval you trust",
      "level": "stretch",
      "hours": "20–30",
      "goal": "Build the smallest version of the running case's study assistant on an openly licensed textbook and evaluate it the way the write-ups suggest: retrieval measured separately, citations graded per claim, a judge validated against your own labels, cost and latency per question reported. AI writes the code; you write the eval set, label the outputs, and explain each component and each result.",
      "data": "An openly licensed textbook in finance, accounting or economics (for example an OpenStax title; read the licence on the book's own page before use, since it differs between titles and some forbid commercial use, and keep the required attribution). Questions you write yourself in the style of a certification exam. Any API model or a local model. No employer or student data.",
      "steps": [
        "Chunk the book by section with section ids; index with embeddings and BM25. Explain your chunk size choice.",
        "Write 60 questions, each with the gold section ids that contain the answer and a short reference answer. Include 10 that the book does not answer.",
        "Measure retrieval alone: recall@5, MRR, and the hit rate of the hybrid versus each retriever.",
        "Generate answers that cite section ids. Label 40 answers yourself per claim: supported, unsupported, contradicted; and whether the unanswerable questions were refused.",
        "Write an LLM judge for citation support; measure its agreement with your labels (Cohen's kappa, false-pass rate) on a held-out half.",
        "Report cost per question from token counts and p50 and p95 latency; estimate the cost per student per month under the running-case assumptions of problem x1."
      ],
      "deliverables": [
        "The eval set with gold sections, your labels and the judge prompt.",
        "A results table: retrieval metrics, citation precision and recall with Wilson intervals, refusal accuracy, judge agreement, cost and latency.",
        "A two-page design note that reads like the doc in problem x1, with your measured numbers in place of the assumptions."
      ],
      "acceptance": [
        "Retrieval and generation are evaluated separately, and at least one failure is traced to retrieval and one to generation.",
        "The judge's false-pass rate on citations is reported with its sample size, and you state whether it is good enough to replace your labels.",
        "Cost and latency come from logged token counts and timings, not from list prices alone."
      ],
      "extensions": [
        "Add a calculator tool for numeric questions and measure the change in numeric accuracy (the Khanmigo lesson).",
        "Run the same eval with the textbook chunks replaced by a summary per section and report what citation precision does."
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "Public engineering write-ups on generative AI systems have moved from launch stories to measured iteration. In education the clearest example is Khan Academy's 2026 report on six months of A/B tests across millions of tutoring threads, with a learning-transfer metric and explicit guardrails, and the full paper at AIED 2026 (Udeshi et al., arXiv:2608.11259), which adds what the post leaves out: margins of error, the error rates of the automatic judges, and that most tests assign single threads, not students. Controlled studies of LLM tutors now point both ways: an unguarded chat assistant raised practice scores and then lowered exam scores in a large high-school field experiment, while a carefully designed physics tutor beat in-class active learning in a randomised crossover trial. Model developers are training for pedagogy directly (LearnLM). Across industries, the case-study databases now hold hundreds to thousands of entries, and the recurring lessons are the same: evaluation is the bottleneck, LLM judges need validation against people, structured outputs and latency budgets break naive designs, and the last stretch of quality takes most of the time. What is not settled: which online metrics track learning rather than engagement, how to keep judges honest as systems are optimised against them, and what an LLM feature really costs per user once evaluation and review are included.",
    "threads": [
      {
        "title": "Do LLM tutors help learning? Field evidence with opposite signs",
        "why": "The design of the tutor, not the presence of an LLM, seems to decide the sign. Bastani et al. find that unrestricted access helped practice and hurt later exam performance, while a version with hint-only guardrails largely avoided the harm; Kestin et al. find large gains from a tutor built on research-based pedagogy; Khan Academy reports small but measured gains in next-item correctness from adding learner history. For a design, this means guardrails against answer-giving are a requirement, and the online metric must measure unaided performance.",
        "refs": [
          {
            "label": "Bastani et al. (PNAS, 2025) — Generative AI without guardrails can harm learning: Evidence from high school mathematics (doi:10.1073/pnas.2422633122)",
            "url": "https://chibe.upenn.edu/publications/generative-ai-without-guardrails-can-harm-learning-evidence-from-high-school-mathematics"
          },
          {
            "label": "Kestin, Miller, Klales, Milbourne, Ponti (Scientific Reports, 2025) — AI tutoring outperforms in-class active learning: an RCT",
            "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12179260/"
          },
          {
            "label": "Khan Academy (2026) — How Khan Academy Is Building a Better AI Tutor: Our Most Recent Learnings",
            "url": "https://blog.khanacademy.org/how-khan-academy-is-building-a-better-ai-tutor-our-most-recent-learnings/"
          },
          {
            "label": "Udeshi et al. (Khan Academy, AIED 2026) — Methodologies for Improving the Quality of AI Tutoring in K-12 Education",
            "url": "https://arxiv.org/abs/2608.11259"
          }
        ]
      },
      {
        "title": "Training models for pedagogy instead of prompting for it",
        "why": "Every case in this module steers a general model with prompts and surrounding checks. LearnLM trains pedagogical instruction-following into the model and reports expert preference over prompted frontier models. The open design question is whether a pedagogy-tuned model removes the need for the checker and context layers or only shifts where they are needed.",
        "refs": [
          {
            "label": "LearnLM Team, Google (2024) — LearnLM: Improving Gemini for Learning",
            "url": "https://arxiv.org/abs/2412.16429"
          }
        ]
      },
      {
        "title": "Validating the evaluators",
        "why": "Nearly every write-up here leans on human labelling at first and wants automated judges later. The research says judges can match human agreement on some tasks and fail on others, and that the criteria themselves shift as people grade. A production design needs a labelled set to check the judge, and a schedule for re-checking it.",
        "refs": [
          {
            "label": "Zheng et al. (NeurIPS 2023) — Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena",
            "url": "https://arxiv.org/abs/2306.05685"
          },
          {
            "label": "Bavaresco et al. (2024) — LLMs instead of Human Judges? A Large Scale Empirical Study across 20 NLP Evaluation Tasks",
            "url": "https://arxiv.org/abs/2406.18403"
          },
          {
            "label": "Shankar et al. (2024) — Who Validates the Validators? Aligning LLM-Assisted Evaluation of LLM Outputs with Human Preferences",
            "url": "https://arxiv.org/abs/2404.12272"
          },
          {
            "label": "Husain — Using LLM-as-a-Judge For Evaluation: A Complete Guide",
            "url": "https://hamel.dev/blog/posts/llm-judge/"
          }
        ]
      },
      {
        "title": "Learner models: from IRT and spaced repetition to sequence models",
        "why": "Birdbrain's path (logistic IRT-style model updated per answer, then an LSTM state) mirrors the research line from trainable spaced repetition to deep knowledge tracing. For an exam-prep platform these models are the backbone of adaptive practice and early warning; the open problems are calibration under adaptive item selection and explaining a sequence model's state to an advisor.",
        "refs": [
          {
            "label": "Settles and Meeder (ACL 2016) — A Trainable Spaced Repetition Model for Language Learning",
            "url": "https://aclanthology.org/P16-1174/"
          },
          {
            "label": "Piech et al. (2015) — Deep Knowledge Tracing",
            "url": "https://arxiv.org/abs/1506.05908"
          },
          {
            "label": "Bicknell, Brust and Settles (IEEE Spectrum, 2023) — How Duolingo's AI Learns What You Need to Learn",
            "url": "https://spectrum.ieee.org/duolingo"
          }
        ]
      },
      {
        "title": "Case-study databases as a design corpus",
        "why": "Two maintained databases index production write-ups by industry and task. They make it possible to study design choices across companies (how many use LLM judges, how many report cost), but entries are self-reported successes, so the corpus has survivorship bias.",
        "refs": [
          {
            "label": "Evidently AI — ML and LLM system design: case-study database",
            "url": "https://www.evidentlyai.com/ml-system-design"
          },
          {
            "label": "ZenML — LLMOps Database",
            "url": "https://www.zenml.io/llmops-database"
          }
        ]
      }
    ],
    "openQuestions": [
      "Which cheap online metric best predicts unaided exam performance weeks later: next-item correctness, engagement quality ratings, or something else? None of the write-ups link a session metric to a downstream exam outcome.",
      "When a tutor is optimised by many A/B tests against a fixed set of metrics and judges, how much of the measured gain is real learning and how much is metric gaming?",
      "What is the full cost per user of an LLM feature once human labelling, judge calls, expert review and failed experiments are included, not just inference tokens?",
      "Can learner history be used as context (the Khan finding) under data-minimisation rules, and what is the smallest summary that keeps the gain?",
      "How should a citation-grounded assistant behave when the provider's own material is wrong or outdated?"
    ],
    "brainstorm": [
      "Pick one write-up and write the evaluation section its authors did not publish: test set, metrics, sample sizes, decision rule.",
      "Search the Evidently database for EdTech entries and run one as a timed case; compare your misses with the EdTech cases here.",
      "Take the Honeycomb injection mitigations and map each onto the exam-prep study assistant: which still apply, which need a new form?",
      "Estimate, from public numbers only, the cost per active learner per month of one feature in this module, and list the assumptions that move it most.",
      "Write a one-page memo arguing for or against an LLM judge as the ship gate for a tutor, using the judge-validation papers in the frontier."
    ]
  }
});
