LAB.extend("asd-cases", {
  "questions": [
    {
      "id": "asd-cases-q1",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p><strong>Motion: for the exam-prep provider's study assistant, finetuning a model on the provider's course material is a better investment than retrieval-augmented generation.</strong></p><p>Uber's Genie team chose retrieval over finetuning because it needed no curated training examples and shipped faster; LinkedIn's team used retrieved example responses in prompts as a cheap substitute for finetuning and listed finetuned models as future work. Argue both sides with the published evidence, then decide for the study assistant. Your answer must address:</p><ol><li>What each approach does to <em>facts</em> (new knowledge the model must state correctly) versus <em>behaviour</em> (tone, format, the tutoring style of never giving the answer away).</li><li>Citations: the assistant must point to the section of the provider's material that supports each claim. Which approach makes that possible, and why?</li><li>Change: the syllabus and the material are revised every year. What does each approach cost when a section changes?</li><li>The evidence that the two combine, and what a combined design would look like here.</li></ol>",
      "whyItMatters": "Finetune-or-retrieve is the first architectural fork in almost every domain assistant, and it is usually argued from taste. The evidence is specific about what each approach is good at.",
      "hints": [
        "Separate knowledge injection from behaviour shaping; the papers test the first.",
        "A citation needs a pointer to a retrievable passage at answer time. Ask whether a finetuned model knows where a fact came from.",
        "RAFT finetunes the model to use retrieved documents, which is neither pure option."
      ],
      "keyPoints": [
        "For RAG: Ovadia et al. find retrieval consistently beats unsupervised finetuning for injecting both existing and new knowledge; updates are an index rebuild, not a training run; access control and citations are natural because each answer is tied to retrieved passages (Genie's design).",
        "For finetuning: it is the right tool for behaviour (a consistent tutoring style, output format, shorter answers that cut latency and tokens), and Balaguer et al. find finetuning and RAG gains add up on an agricultural QA task; RAFT shows that finetuning a model to read retrieved documents and ignore distractors improves domain RAG.",
        "Citations decide it for this product: a finetuned model cannot reliably say which section a fact came from, and a wrong citation is worse than none for a student who cannot check.",
        "Change cost: yearly syllabus revisions mean re-indexing changed sections versus re-training and re-evaluating the model; finetuning also risks the model stating last year's rules confidently.",
        "A defensible decision: RAG with citations as the core; finetune later, if at all, for behaviour (style, format, refusal) on transcripts labelled by instructors, never as the store of facts; evaluate retrieval and generation separately (AIE ch.7, §Finetuning and RAG)."
      ],
      "followUps": [
        "Design the ablation that would tell you whether a finetuned small model plus RAG beats a large prompted model plus RAG on citation precision and cost per answer.",
        "The provider's material contains worked numerical examples. Would you index them, finetune on them, or both, and why?"
      ],
      "source": {
        "label": "AIE ch.7, §When to Finetune (Finetuning and RAG); Uber Genie and LinkedIn write-ups",
        "url": "",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "Retrieval first: RAG injects knowledge better than finetuning, updates cheaply, and supports citations and access control.",
          "refs": [
            {
              "label": "Ovadia, Brief, Mishaeli, Elisha (2023) — Fine-Tuning or Retrieval? Comparing Knowledge Injection in LLMs",
              "url": "https://arxiv.org/abs/2312.05934"
            },
            {
              "label": "Uber Engineering (2024) — Genie: Uber's Gen AI On-Call Copilot",
              "url": "https://www.uber.com/lt/en/blog/genie-ubers-gen-ai-on-call-copilot/"
            }
          ]
        },
        {
          "position": "Finetuning earns its place: its gains add to RAG's, and finetuning a model to use retrieved context improves domain RAG.",
          "refs": [
            {
              "label": "Balaguer et al. (2024) — RAG vs Fine-tuning: Pipelines, Tradeoffs, and a Case Study on Agriculture",
              "url": "https://arxiv.org/abs/2401.08406"
            },
            {
              "label": "Zhang et al. (2024) — RAFT: Adapting Language Model to Domain Specific RAG",
              "url": "https://arxiv.org/abs/2403.10131"
            },
            {
              "label": "LinkedIn Engineering (2024) — Musings on Building a Generative AI Product",
              "url": "https://www.linkedin.com/blog/engineering/generative-ai/musings-on-building-a-generative-ai-product"
            }
          ]
        }
      ]
    },
    {
      "id": "asd-cases-q2",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p><strong>Motion: giving exam candidates an LLM study assistant improves their exam results.</strong></p><p>Two well-designed studies point in opposite directions. In a field experiment with about a thousand high-school mathematics students, Bastani et al. found that an unrestricted chat assistant raised practice performance (by 48% over control) and then lowered exam performance once access ended (by 17%), while a version with hint-only guardrails raised practice performance more (127%) with the exam harm largely removed (48%, 127% and 17% are the abstract's figures as recalled; the journal page could not be opened at review, so confirm before quoting). In a randomised crossover trial in an introductory physics course, Kestin et al. found that a tutor built on research-based pedagogy produced more than double the learning gain of in-class active learning, in less time. Khan Academy reports small measured gains (a few per cent in next-item correctness) from adding learner history to its tutor.</p><p>Argue both sides, then state the design requirements that would make the motion true for the exam-prep provider, and the measurement that would show it.</p>",
      "whyItMatters": "Every design decision in the study assistant (refuse to give answers, cite material, show steps) follows from a view about whether and how the assistant helps learning. A provider that measures satisfaction instead of unaided performance can ship a harmful assistant that users love.",
      "hints": [
        "Compare what was measured, and when: practice with the tool, a test without it, a post-test right after a lesson.",
        "List the design differences between the tools in each study, not just the result.",
        "Think about what an exam-prep candidate does with an assistant the night before a mock exam."
      ],
      "keyPoints": [
        "The studies test different interventions: an unguarded general assistant (Bastani's GPT Base) versus purpose-built tutors (Bastani's GPT Tutor, Kestin's physics tutor, Khanmigo). The sign follows the design: answer-giving tools act as a crutch, guided tools do not.",
        "Outcomes differ in timing and independence: performance with the tool in hand overstates learning; the decisive measure is unaided performance later (Bastani's exam, Khan's next-item correctness without help).",
        "External validity limits: one high-school system, one university course of about 200 students, one platform's own metrics; exam-prep candidates are adults with different motivation and stakes.",
        "Requirements that follow: never give the final answer before an attempt; cite the provider's material; prompt for self-explanation; log attempts so unaided performance can be measured.",
        "Measurement: randomise access (or features) at the student level, primary metric unaided next-item correctness and mock-exam score, guardrail on answer-giveaway rate, and a delayed outcome (the real exam pass rate) checked on a holdout cohort."
      ],
      "followUps": [
        "Design a holdout that lets you measure the effect on the real certification exam months later without denying a useful tool to too many candidates.",
        "Khan's gains are a few per cent; Kestin's effect is near a standard deviation. Give three reasons the size of the effect could differ so much."
      ],
      "source": {
        "label": "Bastani et al. (PNAS 2025) and Kestin et al. (Sci. Rep. 2025), main results (adapted from); AIE ch.1, §Foundation Model Use Cases (Education)",
        "url": "https://chibe.upenn.edu/publications/generative-ai-without-guardrails-can-harm-learning-evidence-from-high-school-mathematics",
        "relation": "adapted from"
      },
      "sides": [
        {
          "position": "Yes, if the assistant is designed as a tutor: purpose-built LLM tutors produce large, measured learning gains and help at scale.",
          "refs": [
            {
              "label": "Kestin et al. (Scientific Reports, 2025) — AI tutoring outperforms in-class active learning: an RCT",
              "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12179260/"
            },
            {
              "label": "Khan Academy (2026) — How Khan Academy Is Building a Better AI Tutor: Our Most Recent Learnings",
              "url": "https://blog.khanacademy.org/how-khan-academy-is-building-a-better-ai-tutor-our-most-recent-learnings/"
            }
          ]
        },
        {
          "position": "Not by default: an assistant that answers questions improves practice and can harm unaided performance; gains appear only with guardrails and must be measured without the tool.",
          "refs": [
            {
              "label": "Bastani et al. (PNAS, 2025) — Generative AI without guardrails can harm learning: Evidence from high school mathematics (doi:10.1073/pnas.2422633122)",
              "url": "https://chibe.upenn.edu/publications/generative-ai-without-guardrails-can-harm-learning-evidence-from-high-school-mathematics"
            }
          ]
        }
      ]
    },
    {
      "id": "asd-cases-q3",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>Khan Academy's 2026 write-up describes its ship rule for tutor experiments: a change ships if the A/B platform's \\\"chance to win\\\" against control exceeds 0.95 and the guardrails (answer giveaways before the student responds, math error rate, interactions per thread) show no negative impact. Over six months it ran about 20 tests. Some changes shipped because they did no harm and helped latency, even without a measurable learning gain.</p><p>Critique the rule as a statistician and as a product owner. The post does not state the unit of randomisation. The conference paper that followed (Udeshi et al., AIED 2026, arXiv:2608.11259) does: most tests assign single threads, so one student can meet both versions, and large changes of the interface assign students. Neither text states any allowance for running many tests. What is the expected number of false wins over 20 tests if no change has any effect? What does \\\"no negative impact\\\" on a guardrail have to mean statistically for the rule to protect anything? What would you add, and what would you keep?</p>",
      "whyItMatters": "Most AI products are now improved by a stream of small online tests. The decision rule, not any single test, decides how much noise you ship.",
      "hints": [
        "With a flat prior and a normal approximation, a chance to win above 0.95 is close to a one-sided p-value below 0.05.",
        "Absence of a significant harm is not evidence of no harm unless the test was powered for the harm you care about.",
        "Think about thread versus student as the unit (which of the two designs biases the estimate, and which one breaks the naive variance?), and about stopping early when the number crosses 0.95."
      ],
      "keyPoints": [
        "Under the null, each test crosses 0.95 with probability about 0.05 (one-sided), so 20 null tests produce about one false win on average and at least one with probability about 64%; continuous monitoring with early stopping raises this further.",
        "\"No negative impact\" must be a non-inferiority test with a stated margin and enough power (for example, math error rate may not rise by more than 0.5 points with 80% power); otherwise small tests pass guardrails by being uninformative.",
        "Unit: when threads are assigned independently, as in most of these tests, the naive thread-level variance is valid even though a student's threads are correlated, because the assignment is independent of the student and the cross terms have mean zero. What thread assignment costs is bias: an effect that carries over to the student's later threads reaches both arms, so the test estimates less than the effect of a full launch. The naive variance fails in the other design, when whole students are assigned and threads are analysed as if independent; then it is too small by the design effect 1 + (m − 1)ρ, and the analysis must be per student or use clustered errors.",
        "Shipping neutral changes for latency is reasonable if latency is a declared secondary objective, but the cumulative effect of many neutral changes on learning should be checked with a long-running holdout.",
        "Keep: a learning-transfer primary metric, explicit guardrails, a pre-declared threshold. Add: pre-registered sample size, sequential-testing correction or a fixed horizon, non-inferiority margins, a holdout group, and periodic replication of shipped wins."
      ],
      "followUps": [
        "Design a Bayesian rule with an informative prior centred on zero effect and show how it changes the false-win rate.",
        "Which of the 20 tests would you re-run first, and why?"
      ],
      "source": {
        "label": "Khan Academy (2026), Our Most Recent Learnings, evaluation framework (adapted from); DMLS ch.9, §A/B Testing",
        "url": "https://blog.khanacademy.org/how-khan-academy-is-building-a-better-ai-tutor-our-most-recent-learnings/",
        "relation": "adapted from"
      }
    },
    {
      "id": "asd-cases-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>LinkedIn's write-up reports that adding chain-of-thought improved quality but added hidden tokens, and that a small increase in time between tokens added seconds per request, caused timeouts and forced more capacity. Before reading the explanation, predict the mechanism with numbers. Take an assistant that serves $\\lambda=20$ requests per second at peak. Each request produces 300 visible output tokens; chain-of-thought adds 200 hidden tokens before the first visible token. Time per output token is 30 ms at current load and rises to 36 ms when the number of concurrent sequences grows by 40%. Time to first token is 0.5 s.</p><ol><li>Predict the time to first visible token and the full response time before and after chain-of-thought (ignore the load increase first).</li><li>Predict how many concurrent sequences the service holds before and after (Little's law), and why the extra load makes time per token rise.</li><li>Predict whether a client timeout of 15 s is at risk, and what the feedback loop looks like.</li></ol>",
      "whyItMatters": "Latency in LLM serving is not additive and fixed: hidden tokens increase concurrency, concurrency increases time per token, and the loop can turn a quality change into an outage. Predicting it is part of every design review.",
      "hints": [
        "Full time is TTFT plus output tokens times time per token; hidden tokens count as output tokens.",
        "Concurrency is arrival rate times time in system.",
        "Recompute with 36 ms per token after the concurrency rises, then ask whether concurrency rises again."
      ],
      "keyPoints": [
        "Before: first visible token at 0.5 s; full response $0.5+299\\times0.03\\approx9.5$ s. With 200 hidden tokens at 30 ms: first visible token at $0.5+200\\times0.03=6.5$ s, full response about $0.5+499\\times0.03\\approx15.5$ s.",
        "Little's law: concurrency goes from about $20\\times9.5=190$ to $20\\times15.5=310$ sequences, a rise of over 60%, which exceeds the 40% at which time per token was measured to reach 36 ms.",
        "The 15 s timeout is already breached at 30 ms per token (15.5 s). At 36 ms the full response becomes about $0.5+499\\times0.036\\approx18.5$ s and concurrency rises again (to about 370), so the loop pushes further unless capacity is added or load is shed.",
        "Time per token rises with concurrency because decoding is memory-bandwidth bound and larger batches share the same hardware; KV-cache memory also grows with sequences times tokens.",
        "Mitigations: keep reasoning short or move it to a smaller model, stream earlier (show intermediate status), raise capacity, set budgets on hidden tokens, and load-test the quality change before rollout."
      ],
      "followUps": [
        "Where would you place a router that sends only hard questions to the chain-of-thought path, and how would you evaluate it?",
        "Redo the prediction for a provider API billed per token: what happens to cost per request instead of capacity?"
      ],
      "source": {
        "label": "LinkedIn Engineering (2024), Musings on Building a Generative AI Product, capacity and latency section (motivated by); AIE ch.9, §Inference Performance Metrics",
        "url": "https://www.linkedin.com/blog/engineering/generative-ai/musings-on-building-a-generative-ai-product",
        "relation": "motivated by"
      }
    },
    {
      "id": "asd-cases-q5",
      "type": "derive",
      "difficulty": 2,
      "prompt": "<p>Honeycomb's write-up gives the arithmetic behind its caution about chaining calls: a step that is right 90% of the time, chained five times, is right about 59% of the time. (The author adds that the real drop was less steep, but chaining brought no tangible gain and cost latency.) LinkedIn, Khan Academy and Duolingo nonetheless all use several model calls per request. Derive when a chain helps.</p><ol><li>A single call does the whole task with accuracy $a$. A chain of $k$ steps has per-step accuracy $p_i$ with independent errors. Write the condition under which the chain is better. Evaluate it for $a=0.7$, $k=3$ and $p=(0.95,0.9,0.9)$.</li><li>Add a checker after the last step that detects an error with probability $d$ and, when it does, triggers one retry of the whole chain, which succeeds with the chain's accuracy. Derive the end-to-end accuracy and evaluate it for $d=0.8$.</li><li>What does the checker cost in latency (expected number of chain runs), and when do errors stop being independent?</li></ol>",
      "whyItMatters": "The number of model calls per request drives both latency and cost. Knowing when decomposition pays is the core architectural judgement in an LLM system.",
      "hints": [
        "Chain accuracy is the product of per-step accuracies under independence.",
        "With a checker: success = first run right, or first run wrong and detected and retry right. Ignore false alarms first.",
        "Expected runs is one plus the probability that a retry is triggered."
      ],
      "keyPoints": [
        "Chain is better iff $\\prod_ip_i>a$. Here $0.95\\times0.9\\times0.9=0.7695>0.7$: decomposition wins because each step is much easier than the whole task, not because chaining is good in itself.",
        "With a checker of detection rate $d$ and one retry: $A=q+(1-q)\\,d\\,q$ with $q=\\prod p_i$. For $q=0.7695$, $d=0.8$: $A=0.7695+0.2305\\times0.8\\times0.7695\\approx0.911$.",
        "Expected runs $=1+(1-q)d$ ignoring false alarms, here about 1.18, so latency and cost rise about 18% on average but the tail doubles for retried requests; false alarms (flagging correct outputs) add runs without benefit.",
        "Independence fails when steps share a misunderstanding of the input (a wrong field name propagates), when the checker is the same model with the same blind spots, or when a retry repeats the same reasoning at low temperature; then the gains above are overstated.",
        "The design lesson: add a step or a checker only if the end-to-end eval shows a gain that pays for its latency and cost."
      ],
      "followUps": [
        "Include a false-alarm rate $f$ on correct outputs and re-derive accuracy and expected runs.",
        "Khan Academy added a pre-check that skips the math checker when it is not needed. Model the accuracy and latency trade-off of that router."
      ],
      "source": {
        "label": "Honeycomb (2023, updated 2024), All the Hard Stuff Nobody Talks About, section on chaining (adapted from); AIE ch.6, §Agents (Agent Overview, on compound mistakes)",
        "url": "https://www.honeycomb.io/blog/hard-stuff-nobody-talks-about-llm",
        "relation": "adapted from"
      }
    },
    {
      "id": "asd-cases-q6",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>Uber's Genie write-up reports a helpfulness rate of 48.9% from user feedback buttons (Resolved, Helpful, Not Helpful, Not Relevant) and an estimate of about 13,000 engineering hours saved. It does not say which buttons count as helpful, what share of answers were rated, or how the hours were estimated. A team proposes to use the helpfulness rate as the target metric for the exam-prep provider's study assistant.</p><p>Construct two concrete counterexamples, with small illustrative numbers, in which the helpfulness rate goes up while the assistant gets worse for students. Then say what an hours-saved figure needs to be credible, and propose a metric set that resists both counterexamples.</p>",
      "whyItMatters": "Feedback-based rates are the most common headline number in public write-ups and the easiest to move without improving anything. Being able to break a metric on paper is how you choose a better one.",
      "hints": [
        "Who clicks a feedback button, and does that group change when the product changes?",
        "For students, what feels helpful in the moment and what helps on an exam can differ (see the Bastani study).",
        "Hours saved needs a counterfactual: what would have happened without the bot?"
      ],
      "keyPoints": [
        "Selection: a UI change makes the feedback prompt appear only after long answers; 1,000 answers, raters drop from 300 to 100 but are now mostly satisfied users (70 of 100 helpful versus 150 of 300): the rate rises from 50% to 70% while the answers are unchanged.",
        "Construct versus target: the assistant starts giving final answers to practice questions; students rate it more helpful (say from 50% to 65%) while unaided next-item correctness falls, the Bastani pattern.",
        "Other valid counterexamples: refusals of out-of-scope questions get fewer ratings; easy questions grow as a share of traffic (mix shift) so the rate rises without any answer improving.",
        "Hours saved needs a counterfactual: questions resolved by the bot that would otherwise have needed a human, times the human time per question, minus time lost on wrong answers, estimated from a holdout or a before-after with controls, not from the count of answers.",
        "A resistant metric set: a random audit of answers graded against a rubric (correctness, citation support), unaided next-item correctness, escalation and re-ask rates, and feedback rate reported with its response rate and non-response bounds."
      ],
      "followUps": [
        "Compute the non-response bounds for the true helpfulness rate if 2,000 of 10,000 answers were rated and 980 were helpful.",
        "Which of your metrics can be computed daily, and which only per exam sitting?"
      ],
      "source": {
        "label": "Uber Engineering (2024), Genie, evaluation and results sections (motivated by); AIE ch.10, §Feedback Limitations",
        "url": "https://www.uber.com/lt/en/blog/genie-ubers-gen-ai-on-call-copilot/",
        "relation": "motivated by"
      }
    },
    {
      "id": "asd-cases-q7",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>Connect three cases into one platform design for the exam-prep provider. Duolingo's Birdbrain estimates learner ability and item difficulty from every answer and uses them to choose the next exercises. Khan Academy found that giving its tutor a summary of the student's recent attempts and unmastered prerequisites improved next-item correctness. A raw JSON log of the current session did nothing, while a plain-text log of the last day's threads on the skill raised its engagement measure; format and scope changed together, so the post cannot say which mattered. The provider also wants an early-warning model for candidates at risk of dropping out or failing.</p><p>Describe one learner-state service that serves all three consumers (adaptive QBank, study assistant context, early warning). What state does it hold, how is it updated, what does each consumer read, and where do the consumers' needs conflict (freshness, interpretability, privacy, feedback loops)?</p>",
      "whyItMatters": "Real platforms do not build three separate student models. A shared learner state is cheaper and more consistent, but it couples systems whose failure modes differ.",
      "hints": [
        "Think of the state as per-student, per-learning-objective ability estimates plus activity features, with timestamps.",
        "The assistant needs a short natural-language summary; the early-warning model needs features as of a cutoff date; the QBank needs probabilities now.",
        "Adaptive selection changes which items a student sees, which changes the data the ability model learns from."
      ],
      "keyPoints": [
        "State: per student and objective, an ability estimate with uncertainty (IRT or Elo-style, updated per answer, Birdbrain V1 style), plus activity features (sessions per week, mock scores, days since last login) with point-in-time history.",
        "Consumers: the QBank reads probabilities online to pick items near a target success rate; the assistant reads a short text summary of recent attempts and weak prerequisites (the Khan finding); the early-warning model reads point-in-time snapshots to avoid leakage in training.",
        "Conflicts: freshness (online per-answer updates versus reproducible weekly snapshots), interpretability (advisors need reasons; the assistant needs prose; the QBank needs calibrated numbers), and privacy (what may be sent to a third-party model in a prompt).",
        "Feedback loops: adaptive selection concentrates observations near 50% success, which can bias difficulty estimates; early-warning interventions change the outcomes the model is later trained on, so log who was contacted.",
        "Engineering: a feature-store-like service with an online store and an offline point-in-time store (DMLS ch.10, §Feature Store), with versioned feature definitions shared across consumers."
      ],
      "followUps": [
        "Which single number in the learner state would you show to the student, and how would you validate that it is calibrated?",
        "How would you detect that the shared state has drifted after a syllabus change?"
      ],
      "source": {
        "label": "Duolingo Birdbrain and Khan Academy 2026 write-ups; DMLS ch.10, §Feature Store; AIE ch.6, §Memory",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "asd-cases-q8",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Design the citation-faithfulness check for the exam-prep provider's study assistant. Every answer contains claims with citations to section ids of the provider's material. You want to (i) block or repair answers with unsupported claims before the student sees them, and (ii) report a weekly citation-precision number that leadership can trust.</p><ol><li>Specify the online check: what it compares, which model or method, what it does on failure, and its latency budget.</li><li>Specify the offline measurement: sample design, labelling protocol, how the online checker's own error rates enter the reported number.</li><li>State the failure modes of the checker itself and how you would detect them.</li></ol>",
      "whyItMatters": "Citations are the main trust feature of a study assistant; an unchecked citation is a confident falsehood with a reference attached. The checker is a model too and needs its own evaluation.",
      "hints": [
        "Claim-level checks are more useful than answer-level checks: extract claims, then check each against its cited passage.",
        "A checker with false passes and false fails changes what you observe; use a human-labelled sample to correct the reported rate.",
        "Look at prediction-powered or ratio-style estimators that combine many judged answers with few human labels."
      ],
      "keyPoints": [
        "Online: extract claim and citation pairs; check entailment of each claim by its cited passage with a small model or NLI classifier plus exact checks for numbers and formula names; on failure, retry generation with the failing claim flagged, or drop the claim, or fall back to quoting the section; budget of a few hundred milliseconds run in parallel per claim.",
        "Offline: a weekly stratified random sample (by course, intent, answer length) of a few hundred answers, labelled per claim by instructors with a written guideline; report precision with a Wilson interval.",
        "Combine human labels with the checker's verdicts on all traffic: estimate the checker's false-pass and false-fail rates on the labelled sample and correct the large-sample rate (or use prediction-powered inference) so the weekly number is unbiased.",
        "Checker failure modes: paraphrase blindness (fails true claims), surface overlap (passes claims that merely share words), numerical errors, drift when the generator changes style; detected by the labelled sample, disagreement monitoring, and canary claims with known labels.",
        "Product link: what fraction of answers are blocked or repaired is itself a metric; too many blocks means the generator, retrieval or chunking needs work, not a stricter checker."
      ],
      "followUps": [
        "How many labelled claims per week do you need for a plus or minus 3-point interval on citation precision near 90%?",
        "Should the student see that an answer was repaired? Argue both ways."
      ],
      "source": {
        "label": "AIE ch.3, §AI as a Judge and ch.4, §Design Your Evaluation Pipeline; Genie and LinkedIn evaluation sections",
        "url": "",
        "relation": "original"
      }
    }
  ],
  "problems": [
    {
      "id": "asd-cases-x1",
      "title": "LLM study assistant with citations (exam-prep provider)",
      "points": 15,
      "difficulty": 2,
      "source": {
        "label": "Running case; Genie and LinkedIn write-ups (motivated by); AIE ch.6, §RAG and ch.4, §Design Your Evaluation Pipeline",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p><strong>Timed case (45 minutes, then the doc).</strong> A professional-exam preparation provider (finance and accounting certifications) wants an LLM study assistant inside its online platform. Students ask questions about concepts, about QBank items they just answered and about the syllabus. Every answer must cite the provider's own course material (section ids), refuse or hand off when the material does not cover the question, and never give the answer to a QBank item before the student has attempted it. Student data includes names, emails, progress and chat logs; consent, retention and the use of logs for training must be addressed.</p><p>Assumptions for estimates (illustrative, not real business figures): 40,000 active students; on a given day 30% use the assistant, 8 questions each; 40% of daily questions arrive in a 4-hour evening window. Per request: 800-token system prompt, 5 retrieved chunks of 400 tokens, 600 tokens of history, 100-token question, 350 output tokens. Prices: USD 2.50 per million input tokens and USD 10 per million output tokens; cached prefixes billed at 10% of the input price. Mean streamed response time 6 s.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Estimate daily requests, peak QPS, concurrent streams, cost per request, monthly cost and cost per active student per month. Then estimate the saving from caching the system prompt, and the KV-cache memory for the peak concurrency if you self-hosted an 8B model with 32 layers, 8 KV heads, head dimension 128, fp16, at about 3,850 tokens per sequence.",
          "hints": [
            "Input tokens per request: $800+5\\times400+600+100$.",
            "KV bytes per token: $2\\times L\\times n_{kv}\\times d_{head}\\times 2$."
          ],
          "solution": "<p>Daily users $0.3\\times40{,}000=12{,}000$; requests $12{,}000\\times8=96{,}000$ per day. Peak QPS $=0.4\\times96{,}000/(4\\times3600)\\approx2.67$. Concurrency by Little's law $\\approx2.67\\times6=16$ streams.</p><p>Input tokens $3{,}500$, output 350. Cost per request in USD: $3{,}500\\times2.5\\times10^{-6}+350\\times10^{-5}=0.00875+0.0035=0.01225$. Daily $96{,}000\\times0.01225=1{,}176$, so USD 1,176; monthly (30 days) USD 35,280; about USD 0.88 per month per student on the 40,000 base.</p><p>Caching the 800-token prefix saves $800\\times2.5\\times10^{-6}\\times0.9=0.0018$, that is USD 0.0018 per request, about 15% of the cost. Retrieved chunks and history dominate the rest, so the next lever is fewer or shorter chunks.</p><p>KV cache: $2\\times32\\times8\\times128\\times2=131{,}072$ bytes per token, about 481 MiB per 3,850-token sequence and about 7.5 GiB for 16 concurrent sequences, which fits next to 16 GB of fp16 weights on one 40–80 GB GPU.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Requests 96,000/day, peak about 2.7 QPS, about 16 concurrent streams"
            },
            {
              "pts": 1,
              "item": "Cost per request USD 0.01225, about USD 35k per month, about USD 0.88 per student-month"
            },
            {
              "pts": 1,
              "item": "Cache saving about 15% and KV cache about 7.5 GiB with the arithmetic shown"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "A retrieval test on 5 questions gives the rank of the first gold section in the top 10: $(1,3,\\text{miss},2,7)$. Compute hit rate at 5 and MRR. An audit of 40 citations finds 34 supporting their claim; give citation precision with a 95% Wilson interval. What do the numbers tell you to work on first?",
          "hints": [
            "A miss contributes 0 to MRR.",
            "Wilson centre $(\\hat p+z^2/2n)/(1+z^2/n)$."
          ],
          "solution": "<p>Hit rate at 5: ranks 1, 3 and 2 are within 5, so $3/5=0.60$. MRR $=(1+1/3+0+1/2+1/7)/5=1.976/5\\approx0.395$.</p><p>Citation precision $34/40=0.85$; Wilson 95% interval about $[0.71,0.93]$.</p><p>Retrieval misses 40% of gold sections within the top 5, which caps answer quality no matter how good generation is, so fix retrieval first (hybrid BM25 plus embeddings, section-aware chunking, query rewriting with syllabus terms) and enlarge the test set: 5 questions and 40 citations give intervals too wide to compare variants.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Hit@5 = 0.60 and MRR about 0.395"
            },
            {
              "pts": 1,
              "item": "Precision 0.85 with Wilson interval about [0.71, 0.93]"
            },
            {
              "pts": 1,
              "item": "Prioritises retrieval and notes that the samples are too small"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "A colleague proposes: finetune an open model on all course material so no retrieval is needed; train it further every month on student chat logs; evaluate with the same model as judge; let it answer QBank items directly to save students time. Critique the proposal in four points.",
          "hints": [
            "Think citations, consent, judge bias and the learning goal."
          ],
          "solution": "<p>(1) Finetuning does not give section-level citations and injects facts less reliably than retrieval; every syllabus change needs retraining. (2) Training on chat logs needs consent and a retention policy; logs contain PII and possibly other students' data; they also contain the model's own mistakes. (3) A judge from the same model shares its blind spots and prefers its own outputs; it must be validated against instructor labels. (4) Giving QBank answers before an attempt defeats practice and is the pattern that harmed unaided exam performance in the Bastani study; the requirement is hints and explanations after an attempt.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Citations and update cost of finetuning; consent and PII in chat logs"
            },
            {
              "pts": 1,
              "item": "Self-judging bias; answer-giving harms learning"
            }
          ]
        },
        {
          "label": "d",
          "points": 7,
          "prompt": "Write the 1–2 page design doc: requirements (functional, SLOs for latency, quality and cost), data, architecture, evaluation (offline and online), cost, risks (privacy, safety, failure modes), monitoring.",
          "hints": [
            "Use the numbers from (a) and (b); state which are assumptions.",
            "Keep retrieval and generation separately measurable."
          ],
          "solution": "<p><strong>Requirements.</strong> Answer concept, item and syllabus questions from the provider's material with section-id citations; refuse or hand off (instructor queue) when unsupported; no answer to an unattempted QBank item (hint ladder instead). SLOs (assumed): first token p95 under 2 s, full answer p95 under 10 s; citation precision at least 0.95 on the weekly audit; refusal on out-of-scope questions at least 0.9; cost under USD 1.50 per active student per month. Out of scope: account and billing (routed to support).</p><p><strong>Data.</strong> Course material chunked by section with ids, version and exam year; QBank items with metadata, explanations and the student's attempt status; student context limited to course, current item and a short summary of weak objectives (no name or email in prompts). Eval data: 300 questions written by instructors with gold sections and reference answers, including 50 unanswerable ones; refreshed each syllabus year. Chat logs retained 90 days (assumption) for quality review; used for training only with opt-in consent and after PII scrubbing.</p><p><strong>Architecture.</strong> Router (small model) classifies intent: concept, item help, syllabus, out of scope. Retrieval: hybrid BM25 plus embeddings over the current-year index, top 5 sections, filtered by the student's enrolled course. Item help adds the item's official explanation as hidden context and a gate that checks attempt status. Generation with a cached system prompt; answer as claims with section ids. Citation check (small model or NLI per claim) before display; on failure repair once, else show cited excerpts with a hand-off. Calculator tool for numerical items. Stream to the client. Index rebuilt on each material release (batch).</p><p><strong>Evaluation.</strong> Offline: retrieval hit@5 and MRR on the 300-question set (target hit@5 at least 0.85); generation graded per claim by instructors on 100 answers, then by a judge validated against them (report kappa and false-pass rate); refusal accuracy on the unanswerable subset; regression suite run on every prompt or model change. Online: student-randomised A/B tests; primary metric unaided next-item correctness on the same objective; guardrails answer-giveaway rate, citation precision (audit), p95 latency, hand-off rate; sample size from the two-proportion formula (about 9,300 threads per arm for a 2-point lift at 60%, more with clustering).</p><p><strong>Cost.</strong> About USD 0.012 per request, USD 0.88 per active student per month at the assumed usage; caching saves about 15%; levers are fewer chunks, a smaller model for routing and checking, and rate limits per student.</p><p><strong>Risks.</strong> Wrong confident answers (citation check, audit, hand-off); answer leakage on QBank items (attempt gate, audit of giveaways); prompt injection through pasted text (no tools with side effects, retrieval limited to provider material, output filters); bulk extraction of licensed material (rate limits, cap on quoted length); PII sent to the model provider (minimised context, data-processing agreement, no training on provider side); stale content after a syllabus change (versioned index, year filter).</p><p><strong>Monitoring.</strong> Per-request logs of route, retrieved ids, latency per stage, tokens and cost, check results; dashboards for p95 latency, cost per student-day, block/repair rate, hand-off rate, feedback with response rate; weekly citation audit with interval; alerts when p95 latency exceeds 10 s for 15 minutes, daily cost exceeds 1.5 times the forecast, or block rate doubles week on week; owner on call is the assistant team.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Requirements with functional scope and numeric SLOs for latency, quality, cost"
            },
            {
              "pts": 1,
              "item": "Data: chunked material with versions, eval set with gold sections and unanswerables, PII minimisation, retention and consent"
            },
            {
              "pts": 1,
              "item": "Architecture: router, hybrid retrieval, attempt gate, citation check, calculator, streaming"
            },
            {
              "pts": 1,
              "item": "Evaluation: retrieval and generation separately, validated judge, online test with learning metric and guardrails"
            },
            {
              "pts": 1,
              "item": "Cost per request and per student with levers"
            },
            {
              "pts": 1,
              "item": "Risks incl. answer leakage, injection, PII, licensed content, stale material"
            },
            {
              "pts": 1,
              "item": "Monitoring: logged fields, dashboards, alert thresholds, owner"
            }
          ]
        }
      ],
      "takeaway": "A study assistant is a RAG system whose quality bar is set by students who cannot check answers: measure retrieval separately, check every citation, gate answers behind attempts, and price it per student."
    },
    {
      "id": "asd-cases-x2",
      "title": "At-risk-candidate early warning system",
      "points": 15,
      "difficulty": 3,
      "source": {
        "label": "Running case; Duolingo Birdbrain write-ups (motivated by); DMLS ch.4 (Labeling, Class Imbalance), ch.5 (Data Leakage), ch.9 (A/B Testing)",
        "url": "",
        "relation": "motivated by"
      },
      "stem": "<p><strong>Timed case.</strong> The exam-prep provider wants a model that flags candidates at risk of not passing (dropping out before the exam or failing it) early enough for advisors to intervene. Illustrative assumptions: 20,000 candidates enrolled for one exam sitting; 30% of them end up not passing; the course runs 16 weeks; the model scores everyone weekly from week 4. Data available: enrolment details, logins and study time, QBank attempts with correctness and timing, mock-exam scores, assistant usage, payment status, support tickets. Advisors can contact 200 candidates per week.</p>",
      "parts": [
        {
          "label": "a",
          "points": 2,
          "prompt": "Define the label precisely and list three leakage traps in the feature set above, with the fix for each.",
          "hints": [
            "When is the label known, and when is the prediction made?",
            "Which features are recorded after, or because of, the outcome?"
          ],
          "solution": "<p>Label: for candidate $i$ in sitting $s$, $y_i=1$ if the candidate did not sit the exam or failed it, known only after results; censor candidates who defer to a later sitting (separate class or exclude, and say which). Predictions at week $w$ may use only data with timestamps before the end of week $w$.</p><p>Traps: (1) payment status or cancellation flags recorded when a candidate quits: these are the outcome, not a predictor; use only payment events before the cutoff. (2) Mock-exam scores from week 12 in a week-4 model: build point-in-time features per scoring week. (3) Support tickets that say \\\"I want to withdraw\\\" or advisor notes written after an intervention: they encode the outcome or the treatment; exclude or timestamp. Also split train and test by sitting (time), not randomly by candidate, so the model is tested on a future cohort.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Precise label with timing and deferral handled"
            },
            {
              "pts": 1,
              "item": "Three leakage traps with fixes, plus time-based split"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "At the week-4 scoring, the model flags the top 2,000 candidates with precision 0.60. Compute true positives, recall and lift. The advisors' capacity is 200 per week: how should the cutoff be chosen, and which metric would you report? If the top 400 had precision 0.75, what recall does contacting them over two weeks give?",
          "hints": [
            "Base rate times population gives the number of positives.",
            "Lift is precision over base rate."
          ],
          "solution": "<p>Positives $0.3\\times20{,}000=6{,}000$. Flagging 2,000 at precision 0.60 gives $1{,}200$ true positives, recall $1{,}200/6{,}000=0.20$, lift $0.60/0.30=2.0$.</p><p>2,000 flags would take 10 weeks of advisor capacity, so the cutoff should be set by capacity (top 200 per week, minus those already contacted), and the relevant metric is precision at $K$ (or expected true positives per advisor contact), ideally the expected benefit at $K$ once uplift is known. Top 400 at 0.75 precision: 300 true positives, recall $300/6{,}000=0.05$. Recall is low by construction; the model's job is to order a capacity-limited queue, so report precision@K and lift@K over time, by segment.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "TP 1,200, recall 0.20, lift 2.0"
            },
            {
              "pts": 1,
              "item": "Cutoff set by capacity; precision@K or benefit@K as metric"
            },
            {
              "pts": 1,
              "item": "Top 400: 300 TP, recall 0.05, with interpretation"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Leadership wants to know whether outreach helps. Among flagged candidates the non-pass rate is 60%; you expect outreach to reduce it to 55%. Compute the number of flagged candidates per arm for a two-sided 5% test with 80% power. Can one sitting answer the question? Explain why a high-precision risk model is not the same as a model of who benefits from outreach.",
          "hints": [
            "$(z_{0.975}+z_{0.8})^2\\approx7.85$.",
            "Variance term $p_1(1-p_1)+p_2(1-p_2)$."
          ],
          "solution": "<p>$n=7.85\\times(0.6\\cdot0.4+0.55\\cdot0.45)/0.05^2=7.85\\times0.4875/0.0025\\approx1{,}531$ per arm, about 3,060 flagged candidates in total. One sitting flags 2,000 at the week-4 cutoff (and advisors can reach far fewer), so one sitting cannot power the test; pool two or three sittings, or randomise among the capacity-limited queue across sittings, or accept a larger minimum detectable effect.</p><p>Risk is $P(y=1\\mid x)$; benefit is $P(y=1\\mid x,\\text{no contact})-P(y=1\\mid x,\\text{contact})$. The highest-risk candidates may have already disengaged and not respond to outreach, while medium-risk ones may benefit most. Targeting by risk alone can waste capacity; the randomised test gives the data to estimate uplift by risk band, and a later version can target by estimated uplift.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "About 1,531 per arm"
            },
            {
              "pts": 1,
              "item": "Explains that one sitting is underpowered and proposes a fix"
            },
            {
              "pts": 1,
              "item": "Risk versus uplift distinction with an example"
            }
          ]
        },
        {
          "label": "d",
          "points": 7,
          "prompt": "Write the design doc: requirements, data, architecture, evaluation, cost, risks, monitoring.",
          "hints": [
            "Batch scoring is enough here; say why.",
            "Advisors need reasons, not just scores."
          ],
          "solution": "<p><strong>Requirements.</strong> Weekly ranked list of candidates for advisor outreach from week 4, with the top three reasons per candidate; precision@200 at least 0.6 and lift@200 at least 2 on the last held-out sitting (assumption); list ready by Monday 8:00; no automated action other than the list. Out of scope: automated messages to candidates in v1.</p><p><strong>Data.</strong> Point-in-time weekly snapshots of activity features (logins, study minutes, QBank attempts, accuracy by objective, ability estimates from the learner-state service, mock scores when taken, days since last activity, assistant usage counts) and enrolment attributes; label from results data after the sitting; deferrals censored. Exclude protected attributes as inputs; keep them separately, under access control, for fairness audits. Retention: features and scores kept for two sittings, then aggregated.</p><p><strong>Architecture.</strong> Weekly batch job: snapshot features, score with a gradient-boosted model (baseline: logistic regression on five features, and a rule \\\"no activity for 14 days\\\"), calibrate (isotonic on the last sitting), rank, attach reasons (SHAP top features mapped to advisor-readable text), write to the advisor CRM. Contact outcomes and dates written back as treatment logs. Batch is enough because the decision cadence is weekly; online scoring adds cost without benefit.</p><p><strong>Evaluation.</strong> Offline: train on earlier sittings, test on the most recent one; precision@K and lift@K at each week, AUC-PR, calibration curve and Brier score; slice by course, region, full-time versus part-time. Online: randomised outreach among the queue (pooled across sittings, about 1,531 per arm for 5 points), primary outcome pass rate, secondary engagement in the next two weeks.</p><p><strong>Cost.</strong> Compute is negligible (one batch job per week); the cost is advisor time: 200 contacts at, say, 15 minutes each is 50 advisor-hours per week (assumption), so the business case rests on the uplift from part (c).</p><p><strong>Risks.</strong> Self-fulfilling labels (flagged candidates treated differently); unfair targeting across groups (audit precision and contact rates by group); stigma if candidates learn they are flagged (wording of outreach); leakage (point-in-time features); drift after course redesign or a new exam format; privacy: use of activity data must be covered by the privacy notice, with opt-out.</p><p><strong>Monitoring.</strong> Weekly: score distribution and feature drift (PSI per top feature, alert above 0.2), share of list contacted, contact outcomes; per sitting: realised precision@K and calibration once results arrive, fairness metrics; alert if the list is empty or late, or if the top-K precision on the latest sitting drops below the logistic baseline.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Requirements: decision, cadence, capacity-based metric and target, scope"
            },
            {
              "pts": 1,
              "item": "Data: point-in-time features, label timing, protected attributes handled, retention"
            },
            {
              "pts": 1,
              "item": "Architecture: weekly batch, baseline, calibration, reasons, treatment logging"
            },
            {
              "pts": 1,
              "item": "Evaluation: time split, precision@K, calibration, slices, randomised outreach"
            },
            {
              "pts": 1,
              "item": "Cost dominated by advisor time, with numbers"
            },
            {
              "pts": 1,
              "item": "Risks: feedback loop, fairness, stigma, drift, privacy"
            },
            {
              "pts": 1,
              "item": "Monitoring: drift statistics with thresholds, realised precision, fairness, ownership"
            }
          ]
        }
      ],
      "takeaway": "An early-warning model is judged at the advisors' capacity, on a future cohort, with point-in-time features; whether outreach helps is a separate, randomised question that one sitting usually cannot answer."
    },
    {
      "id": "asd-cases-x3",
      "title": "QBank explanation tutor with a math checker",
      "points": 14,
      "difficulty": 2,
      "source": {
        "label": "Khan Academy (2025) Khanmigo Math Computation and Tutoring Updates; Khan Academy (2026) Recent Learnings (motivated by)",
        "url": "https://blog.khanacademy.org/khanmigo-math-computation-and-tutoring-updates/",
        "relation": "motivated by"
      },
      "stem": "<p><strong>Timed case, transferred from Khanmigo.</strong> The exam-prep provider adds an explanation tutor to QBank items in quantitative topics (time value of money, bond pricing, ratio analysis). After a wrong answer, the student can chat with the tutor, which must check the student's work, point to the first wrong step, and never reveal the final answer in the first two turns. Each item has an official worked solution. Illustrative latencies: tutor model time to first token 0.6 s and 25 ms per output token, 150 output tokens; a checker model (verifies the student's step with a calculator tool) has 0.4 s to first token, 15 ms per token, 80 output tokens, plus 0.05 s for the tool.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "(i) Compute the tutor's time to complete a reply without a checker. (ii) With the checker run before the tutor (its verdict goes into the tutor prompt), compute the time to first visible token and to completion. (iii) A 0.1 s pre-check decides that 60% of turns need no checker. Compute the expected time to first visible token. (iv) Name the accuracy risk this router adds.",
          "hints": [
            "Total time $=\\text{TTFT}+(n-1)\\,\\text{TPOT}$.",
            "The checker's full output must finish before the tutor starts."
          ],
          "solution": "<p>(i) $0.6+149\\times0.025=4.325$ s to complete; first token at 0.6 s.</p><p>(ii) Checker: $0.4+79\\times0.015+0.05=1.635$ s. First visible token at $1.635+0.6=2.235$ s; completion at $2.235+3.725=5.96$ s.</p><p>(iii) Skipped turns: $0.1+0.6=0.7$ s; checked turns: $0.1+2.235=2.335$ s. Expected $0.6\\times0.7+0.4\\times2.335=1.354$ s, down from 2.235 s.</p><p>(iv) A false skip (pre-check says no checking needed when the student's step involves a calculation) brings back unverified math; measure the router's false-skip rate on labelled turns and track the math error rate as a guardrail, as Khan Academy did for each latency change.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "4.325 s without checker"
            },
            {
              "pts": 1,
              "item": "2.235 s first visible token and 5.96 s completion with checker"
            },
            {
              "pts": 1,
              "item": "1.354 s expected with the router"
            },
            {
              "pts": 1,
              "item": "False-skip risk and how to measure it"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Explain why a checker with a calculator, plus the item's official solution as hidden context, addresses the two failure types (computing wrongly, judging the student wrongly), and why prompting the tutor to \\\"be careful with math\\\" does not.",
          "hints": [
            "Where does each failure come from in a next-token predictor?"
          ],
          "solution": "<p>Computing wrongly comes from predicting digits as tokens; a calculator replaces prediction with computation, so arithmetic errors become tool-use errors (wrong expression), which are rarer and checkable. Judging the student wrongly comes from not knowing which solution path the student took or what the correct intermediate values are; the official solution gives reference intermediate values, and enumerating plausible student paths before replying (the Khan write-ups) lets the model match the student's step to a path. A prompt instruction changes neither the mechanism nor the information available, so it cannot fix either failure reliably; it may reduce some errors but there is nothing to measure it against unless the test set exists.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Calculator addresses computation by replacing prediction"
            },
            {
              "pts": 1,
              "item": "Official solution and path enumeration address judging"
            },
            {
              "pts": 1,
              "item": "Why an instruction alone fails"
            }
          ]
        },
        {
          "label": "c",
          "points": 7,
          "prompt": "Write the design doc: requirements, data, architecture, evaluation, cost, risks, monitoring.",
          "hints": [
            "Include a tutoring test set built from real items with known wrong steps."
          ],
          "solution": "<p><strong>Requirements.</strong> After a wrong answer, a chat that locates the first wrong step and guides the student; no final answer in the first two turns; math error rate in tutor messages under 1% on the audit set; first visible token p95 under 2.5 s; cost under USD 0.03 per tutoring thread (assumption).</p><p><strong>Data.</strong> Item text, official solution with intermediate values, common wrong paths written by instructors (distractor rationales); student's chosen answer and any work typed. Test set: 200 item-student-error triples (instructors write a wrong solution path per item) with the expected first wrong step; 50 correct-student cases to catch false alarms.</p><p><strong>Architecture.</strong> Pre-check router (rule or small model: does the turn contain numbers or an expression?); checker model with calculator tool that recomputes the student's steps and compares with the official intermediates; tutor model with the checker verdict, official solution (hidden), and the hint policy; output filter that blocks the final answer string before turn three; streaming.</p><p><strong>Evaluation.</strong> Offline: first-wrong-step accuracy, false-alarm rate on correct work, math error rate, giveaway rate, latency; compare with the raw model as baseline (as Khan did). Online: student-randomised test with unaided next-item correctness on the same objective as primary, guardrails math errors (audit), giveaways, p95 latency.</p><p><strong>Cost.</strong> Tutor about 1,500 input and 150 output tokens per turn, checker about 1,200 input and 80 output, on 40% of turns; at the x1 prices, in USD, about $1{,}500\\times2.5\\times10^{-6}+150\\times10^{-5}+0.4\\times(1{,}200\\times2.5\\times10^{-6}+80\\times10^{-5})\\approx0.0068$ per turn, about 3 turns per thread, so about USD 0.02 per thread.</p><p><strong>Risks.</strong> Wrong official solutions (instructor review and an errata flow); tool misuse (log expressions, test set); answer leakage via paraphrase (filter on numeric answer, audit); students gaming the tutor to extract answers; latency spikes from the checker.</p><p><strong>Monitoring.</strong> Tutoring-quality dashboard: weekly audit of 200 sampled threads for math errors and giveaways with intervals, router skip rate and false-skip estimate, p50 and p95 latency per stage, cost per thread; alerts when audited math error exceeds 1% or p95 first-token latency exceeds 2.5 s.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Requirements with no-giveaway rule and numeric SLOs"
            },
            {
              "pts": 1,
              "item": "Data: official solutions, wrong paths, test set with expected first wrong step"
            },
            {
              "pts": 1,
              "item": "Architecture: router, checker with calculator, tutor, giveaway filter"
            },
            {
              "pts": 1,
              "item": "Evaluation: offline component metrics plus baseline; online learning metric with guardrails"
            },
            {
              "pts": 1,
              "item": "Cost per turn and thread"
            },
            {
              "pts": 1,
              "item": "Risks including wrong official solutions and leakage"
            },
            {
              "pts": 1,
              "item": "Monitoring with audit and alert thresholds"
            }
          ]
        }
      ],
      "takeaway": "Make the tutor's mathematics a tool problem, give it the solution it is grading against, and pay for the checker's latency with a router whose false-skip rate you measure."
    },
    {
      "id": "asd-cases-x4",
      "title": "LLM-drafted QBank items with expert review",
      "points": 14,
      "difficulty": 2,
      "source": {
        "label": "Duolingo (2023), How Duolingo uses AI to create lessons faster (motivated by); AIE ch.8, §AI-Powered Data Synthesis; AIE ch.3, §AI as a Judge",
        "url": "https://blog.duolingo.com/large-language-model-duolingo-lessons",
        "relation": "motivated by"
      },
      "stem": "<p><strong>Timed case, transferred from Duolingo's lesson drafting.</strong> The exam-prep provider wants a model to draft QBank items (stem, four options, key, explanation) for a learning objective, with subject experts approving everything. Illustrative assumptions: the model drafts 10 candidates per item slot; each candidate is usable after light editing with probability 0.3, independently. Without a filter, an expert reads all 10 (1.5 minutes each) and then edits the best usable one (6 minutes). With an LLM judge pre-filter, the judge passes a usable candidate with probability 0.8 and an unusable one with probability 0.2; the expert reads only passed candidates. Expert time costs USD 60 per hour.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute, with and without the judge: the probability that the expert sees at least one usable candidate in a slot, the expected expert minutes per slot, and the expected expert cost per accepted item. Assume a slot with no usable candidate shown costs the reading time and yields nothing.",
          "hints": [
            "Per candidate: P(passed and usable) $=0.3\\times0.8$, P(passed and unusable) $=0.7\\times0.2$.",
            "Cost per accepted item = expected minutes per slot / P(accept)."
          ],
          "solution": "<p>No judge: $P(\\ge1\\text{ usable})=1-0.7^{10}=0.9718$. Minutes per slot $=15+6\\times0.9718=20.83$. Per accepted item $20.83/0.9718=21.44$ minutes, i.e. USD 21.44 at USD 1 per minute.</p><p>Judge: per candidate, passed and usable 0.24, passed and unusable 0.14, so expected candidates shown $10\\times0.38=3.8$ and reading time $5.7$ minutes. $P(\\ge1\\text{ usable shown})=1-0.76^{10}=0.9357$. Minutes per slot $=5.7+6\\times0.9357=11.31$; per accepted item $11.31/0.9357=12.09$ minutes, about USD 12.09.</p><p>The judge cuts expert cost per accepted item by about 44%, at the price of losing usable items in about 3.6% more slots. Generation and judging cost cents per slot (for example 10 candidates of 300 input and 250 output tokens plus 10 judge calls at the x1 prices is about USD 0.05), negligible next to expert time.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "No judge: 0.9718 and 21.44 min per accepted item"
            },
            {
              "pts": 1,
              "item": "Judge: 3.8 shown, 0.9357"
            },
            {
              "pts": 1,
              "item": "12.09 min (about USD 12) per accepted item"
            },
            {
              "pts": 1,
              "item": "Interprets the trade-off and model cost as negligible"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Critique the judge pre-filter beyond the arithmetic. What does it do to the item pool over time, and what can neither the judge nor the expert check before an item is used in a scored mock exam?",
          "hints": [
            "Which candidates does a judge systematically reject?",
            "Item difficulty and discrimination are empirical."
          ],
          "solution": "<p>The judge's false rejections are not random: it tends to reject unusual but valid items (novel contexts, harder multi-step items, unconventional distractors) and to pass items similar to what it considers typical, so the bank drifts toward homogeneous, easier items and loses coverage; experts never see what was rejected. Audit a random sample of rejected candidates each month and track coverage of objectives and difficulty. Neither judge nor expert can know an item's empirical difficulty, discrimination and distractor performance; those need pretest data: place new items unscored in practice sets, estimate IRT parameters, and promote only items that behave well. Also check for answer-key errors and near-duplicates of existing items (and of public material, for copyright).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Non-random false rejections and homogenisation, with an audit of rejects"
            },
            {
              "pts": 1,
              "item": "Need for pretest data and IRT calibration before scored use"
            },
            {
              "pts": 1,
              "item": "Key errors, duplicates or copyright as further checks"
            }
          ]
        },
        {
          "label": "c",
          "points": 7,
          "prompt": "Write the design doc: requirements, data, architecture, evaluation, cost, risks, monitoring.",
          "hints": [
            "Treat the prompt as a versioned template with typed slots, as in the Duolingo write-up."
          ],
          "solution": "<p><strong>Requirements.</strong> Raise expert throughput from, say, 3 to 5 accepted items per hour (assumption) at equal quality; every item approved by an expert; items used in scored mocks only after pretesting; coverage of all syllabus objectives.</p><p><strong>Data.</strong> Syllabus objectives, existing approved items as examples (few-shot, retrieved by objective), style guide, item-writing rules (one correct key, plausible distractors, no \\\"all of the above\\\"); generated candidates, judge scores, expert decisions and edits as training data for the judge; pretest responses.</p><p><strong>Architecture.</strong> Template prompt with slots (objective, difficulty target, item type, numbers to use); 10 candidates per slot; programmatic checks (four options, one key, length, numbers recompute with a calculator for numerical items, near-duplicate search against the bank); judge ranks and filters; expert review UI shows passed candidates plus one random rejected candidate; approved items go to pretest pool; IRT calibration after enough responses; promotion to scored pool.</p><p><strong>Evaluation.</strong> Process: accepted items per expert-hour, edit distance, reasons for rejection. Judge: precision and recall against expert decisions, monthly audit of rejects. Item quality: pretest difficulty and discrimination distributions versus hand-written items; error reports from students per 1,000 attempts.</p><p><strong>Cost.</strong> About USD 12 of expert time per accepted item with the judge versus about USD 21 without (part a); model cost about USD 0.05 per slot.</p><p><strong>Risks.</strong> Wrong keys reaching students (calculator check, expert review, pretest flags); homogenised bank (coverage and reject audits); copying public or copyrighted questions (similarity search); expert over-trust of fluent text (blind-review sample where experts check items with the key hidden).</p><p><strong>Monitoring.</strong> Weekly throughput and acceptance rate; judge agreement with experts; pretest item statistics and the share of items failing calibration; student error reports with an alert when any item exceeds a threshold; coverage per objective.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Requirements with throughput, quality and pretest rule"
            },
            {
              "pts": 1,
              "item": "Data: examples, rules, decisions and pretest responses"
            },
            {
              "pts": 1,
              "item": "Architecture: template, programmatic checks, judge, review UI, pretest pipeline"
            },
            {
              "pts": 1,
              "item": "Evaluation of process, judge and item quality"
            },
            {
              "pts": 1,
              "item": "Cost per accepted item from part (a)"
            },
            {
              "pts": 1,
              "item": "Risks: keys, homogenisation, copyright, over-trust"
            },
            {
              "pts": 1,
              "item": "Monitoring with item-level alerts"
            }
          ]
        }
      ],
      "takeaway": "When experts are the bottleneck, price the pipeline in expert minutes per accepted item; a judge pre-filter usually pays, but audit what it rejects and let pretest data, not judgement, certify scored items."
    },
    {
      "id": "asd-cases-x5",
      "title": "Support copilot: what does the helpfulness rate mean?",
      "points": 14,
      "difficulty": 3,
      "source": {
        "label": "Uber Engineering (2024), Genie: Uber's Gen AI On-Call Copilot, evaluation and results (motivated by); AIE ch.10, §Feedback Limitations",
        "url": "https://www.uber.com/lt/en/blog/genie-ubers-gen-ai-on-call-copilot/",
        "relation": "motivated by"
      },
      "stem": "<p><strong>Timed case, transferred from Uber's Genie.</strong> The exam-prep provider's student-support team answers questions about exam booking, deferrals, refunds, platform access and accommodations. The provider wants a copilot that drafts answers for support agents from the policy pages and the help centre, with citations; agents edit and send. In a pilot, the copilot drafted 10,000 answers; agents rated 2,000 of them, 980 as helpful. A random audit of 200 unrated drafts by a senior agent found 90 helpful.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "(i) Compute the helpfulness rate among rated drafts. (ii) Without any assumption about unrated drafts, give the bounds on the true helpfulness rate over all 10,000. (iii) Using the audit, estimate the overall rate and its standard error, treating rated and unrated as two strata. (iv) Give the 95% interval and say what it changes in the pilot report.",
          "hints": [
            "Stratified estimate $\\hat p=w_1\\hat p_1+w_2\\hat p_2$ with $w$ the stratum shares.",
            "$\\text{SE}^2=w_1^2\\hat p_1(1-\\hat p_1)/n_1+w_2^2\\hat p_2(1-\\hat p_2)/n_2$."
          ],
          "solution": "<p>(i) $980/2{,}000=0.49$.</p><p>(ii) If every unrated draft were unhelpful: $980/10{,}000=0.098$; if every one were helpful: $(980+8{,}000)/10{,}000=0.898$. The rated rate alone constrains the truth only to $[0.098,0.898]$.</p><p>(iii) $\\hat p=0.2\\times0.49+0.8\\times0.45=0.458$. $\\text{SE}^2=0.04\\times0.49\\times0.51/2{,}000+0.64\\times0.45\\times0.55/200$, so $\\text{SE}\\approx0.028$.</p><p>(iv) 95% interval about $0.458\\pm0.055=[0.40,0.51]$. The audit, not the feedback buttons, is what makes the number meaningful; nearly all the uncertainty comes from the 200-draft audit, so a larger audit narrows it most. The report should state the response rate, the audit size and the interval.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "0.49 among raters"
            },
            {
              "pts": 1,
              "item": "Bounds [0.098, 0.898]"
            },
            {
              "pts": 1,
              "item": "Stratified estimate 0.458 with SE about 0.028"
            },
            {
              "pts": 1,
              "item": "Interval about [0.40, 0.51] and interpretation"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "(i) How many unrated drafts must the audit cover for the 95% half-width of the overall estimate to fall to 3 points? (ii) Why does collecting more button ratings barely help? (iii) After a UI change the rating rate falls from 20% to 8% and the rated helpfulness rate rises from 49% to 58%. What can a repeated audit say about this that the buttons cannot?",
          "hints": [
            "Set the stratified $\\text{SE}$ to $0.03/1.96$ and solve for $n_2$.",
            "Compare the two variance terms in part (a)."
          ],
          "solution": "<p>(i) Target $\\text{SE}=0.03/1.96=0.0153$, so $\\text{SE}^2=2.34\\times10^{-4}$. The rated stratum contributes $0.04\\times0.49\\times0.51/2{,}000=5.0\\times10^{-6}$, leaving $2.29\\times10^{-4}=0.64\\times0.45\\times0.55/n_2$, so $n_2\\approx690$ audited drafts instead of 200.</p><p>(ii) The rated stratum has weight 0.2 and already 2,000 observations; its variance term is under 1% of the total. With that term at zero the half-width would still be about 5.5 points. The uncertainty sits in the unrated 80%, and only the audit samples it.</p><p>(iii) The rated rate after the change describes a smaller, differently selected group of raters, so the rise may reflect who still rates, or a shift toward easier questions, as much as better drafts. An audit of a random sample drawn the same way before and after (stratified by question category, graded blind to period) estimates quality on all drafts and does not depend on who clicks; if the audited rate has not moved, nothing improved.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "About 690 audited drafts"
            },
            {
              "pts": 1,
              "item": "Rated stratum contributes under 1% of the variance; the audit is the binding constraint"
            },
            {
              "pts": 1,
              "item": "Audit on a fixed random design is immune to who rates; selection or mix shift named"
            }
          ]
        },
        {
          "label": "c",
          "points": 7,
          "prompt": "Write the design doc for the copilot: requirements, data, architecture, evaluation, cost, risks, monitoring.",
          "hints": [
            "Agents edit the draft; their edits are labels.",
            "Policy pages change; who owns freshness?"
          ],
          "solution": "<p><strong>Requirements.</strong> Draft answers with citations for support agents within 5 s; agents always review; target: audited helpfulness at least 0.6 and audited incorrect-policy rate under 2%; reduce median handling time by 25% (assumptions). Out of scope: sending to students without review; actions on accounts.</p><p><strong>Data.</strong> Policy pages and help-centre articles chunked with ids and effective dates; ticket text with PII masked before the model call; ticket category; agent edits and final sent answers (a natural label: edit distance and whether the citation was kept); audit labels.</p><p><strong>Architecture.</strong> Batch ingestion when policy pages change (owner: policy team publishes, index rebuilds within an hour); retrieval filtered by effective date and region; draft generation with citations; check that cited pages are current; draft shown in the ticket tool with sources; one-click feedback; escalation tag when the copilot has no supported answer. Per-request cost tracking by ticket id, as in Genie.</p><p><strong>Evaluation.</strong> Offline: 200 historical tickets with the sent answer as reference; retrieval hit rate; judge for policy correctness validated against senior agents. Online: weekly random audit of 200 drafts (stratified by category), edit distance and handling time against a holdout of agents or ticket queues without the copilot.</p><p><strong>Cost.</strong> About 3,000 input and 300 output tokens per draft, about USD 0.01 per ticket at the x1 prices; the gain is agent minutes.</p><p><strong>Risks.</strong> Outdated policy cited after a change (effective dates, freshness SLO); wrong refund or deferral promises (agent review, audit category for money-related answers); PII in prompts (masking, provider agreement); automation bias, agents sending drafts without reading (audit sent answers, measure zero-edit sends on risky categories).</p><p><strong>Monitoring.</strong> Rating rate and rated helpfulness with response rate; weekly audit with interval; zero-edit send rate by category; retrieval of expired pages (should be zero, alert on any); latency p95 and cost per ticket; index freshness lag with an alert above one hour.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Requirements with review rule and numeric targets"
            },
            {
              "pts": 1,
              "item": "Data: chunked policies with dates, PII masking, agent edits as labels"
            },
            {
              "pts": 1,
              "item": "Architecture: ingestion with freshness owner, date-filtered retrieval, citations, escalation"
            },
            {
              "pts": 1,
              "item": "Evaluation: audit plus holdout for handling time"
            },
            {
              "pts": 1,
              "item": "Cost per ticket"
            },
            {
              "pts": 1,
              "item": "Risks: stale policy, money promises, PII, automation bias"
            },
            {
              "pts": 1,
              "item": "Monitoring with response rate, audit, freshness alerts"
            }
          ]
        }
      ],
      "takeaway": "A feedback rate is a statistic about raters. Report it with its response rate and pair it with a random audit; the audit is the number you can defend."
    },
    {
      "id": "asd-cases-x6",
      "title": "Powering and deciding an assistant A/B test",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Khan Academy (2026), Our Most Recent Learnings, evaluation framework (adapted from); DMLS ch.9, §A/B Testing",
        "url": "https://blog.khanacademy.org/how-khan-academy-is-building-a-better-ai-tutor-our-most-recent-learnings/",
        "relation": "adapted from"
      },
      "stem": "<p>Following Khan Academy's 2026 write-up, the exam-prep provider tests changes to its study assistant with next-item correctness (the student answers the next QBank item on the same objective correctly without help) as the primary metric. Baseline next-item correctness after an assistant thread is 0.60. The team wants to detect a 3.4% relative lift. That is the size of the largest single next-item gain in the Khan write-up, which does not say whether its percentages are relative or absolute; take relative here.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the treatment rate, the absolute difference and the number of threads per arm for a two-sided 5% test with 80% power. Then randomise by student instead of thread: with 5 threads per student and intra-student correlation 0.1, what is the design effect and the threads per arm needed?",
          "hints": [
            "$(z_{0.975}+z_{0.8})^2\\approx7.85$.",
            "$\\text{DE}=1+(m-1)\\rho$."
          ],
          "solution": "<p>$p_2=0.60\\times1.034=0.6204$, difference $0.0204$. $n=7.85\\times(0.6\\cdot0.4+0.6204\\cdot0.3796)/0.0204^2=7.85\\times0.4755/0.000416\\approx8{,}970$ threads per arm.</p><p>Design effect $1+4\\times0.1=1.4$, so about $12{,}560$ threads per arm (about 2,510 students per arm). If the analysis ignored clustering, the reported uncertainty would be too small by a factor of $\\sqrt{1.4}\\approx1.18$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "p2 = 0.6204, difference 0.0204, n about 8,970 per arm"
            },
            {
              "pts": 1,
              "item": "Design effect 1.4"
            },
            {
              "pts": 1,
              "item": "About 12,560 threads per arm and the consequence of ignoring clustering"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "After 9,000 threads per arm the observed rates are 0.600 and 0.612. Compute the z statistic and the approximate \\\"chance to win\\\" under a flat prior. Does it pass a 0.95 rule? What would you do?",
          "hints": [
            "Unpooled SE $\\sqrt{p_1(1-p_1)/n+p_2(1-p_2)/n}$.",
            "With a flat prior and normal approximation, chance to win $\\approx\\Phi(z)$."
          ],
          "solution": "<p>SE $=\\sqrt{0.24/9000+0.612\\times0.388/9000}\\approx0.00728$; $z=0.012/0.00728\\approx1.65$; $\\Phi(1.65)\\approx0.950$. It sits exactly on the threshold: the decision is a coin flip of noise. The observed lift (2.0% relative) is smaller than the effect the test was powered for, and threads are clustered, so the correct SE is about 18% larger, giving $z\\approx1.39$ and chance to win about 0.92. Do not ship on this reading; finish the pre-registered sample (by student), analyse with clustered errors, and check guardrails with non-inferiority margins.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "SE about 0.0073, z about 1.65, chance about 0.95"
            },
            {
              "pts": 1,
              "item": "Recognises clustering lowers it to about 0.92"
            },
            {
              "pts": 1,
              "item": "Decision: do not ship early; finish pre-registered test"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "A guardrail is the math error rate in tutor messages, 2.0% in control. Make \"no negative impact\" precise as a non-inferiority test: with a one-sided 5% level and 80% power when the true rates are equal, the test must exclude a rise of 0.5 points or more. (i) How many scored threads per arm does that need? (ii) If the error rate comes from a hand audit of 1,000 threads per arm, what is the smallest rise the audit can exclude? (iii) What follows for a ship rule that only asks for \"no significant harm\"?",
          "hints": [
            "$(z_{0.95}+z_{0.8})^2\\approx6.18$; variance term $2p(1-p)$ with $p=0.02$.",
            "Solve the same formula for the margin with $n=1{,}000$."
          ],
          "solution": "<p>(i) $n=6.18\\times2\\times0.02\\times0.98/0.005^2=6.18\\times0.0392/0.000025\\approx9{,}690$ threads per arm, about the size of the learning test itself, and only if every thread is scored.</p><p>(ii) $\\delta=\\sqrt{6.18\\times0.0392/1{,}000}\\approx0.0156$: the audit can exclude only a rise of about 1.6 points, from 2.0% to 3.6%. A change that raised math errors by half (to 3.0%) would escape a significance test on this audit more often than not.</p><p>(iii) Failing to find a significant harm in a small sample is not evidence of no harm; an underpowered guardrail passes by being uninformative. Either state the margin the data can support, or score every thread with an automated checker whose false-pass and false-fail rates were measured against the hand audit, and correct the rate for them. Guardrail margins and sample sizes belong in the test plan before the test starts, next to those of the primary metric.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "About 9,700 scored threads per arm"
            },
            {
              "pts": 1,
              "item": "Margin about 1.6 points with 1,000 per arm"
            },
            {
              "pts": 1,
              "item": "Absence of significant harm is not non-inferiority; underpowered guardrails pass by default"
            },
            {
              "pts": 1,
              "item": "Fix: pre-declared margin and sample, or validated automated scoring of all threads"
            }
          ]
        }
      ],
      "takeaway": "Small lifts on learning metrics need samples in the tens of thousands of threads, clustered by student, and a guardrail protects only when the test is powered to exclude the harm you care about."
    },
    {
      "id": "asd-cases-x7",
      "title": "The Elo-style learner update and its feedback loop",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "Bicknell, Brust, Settles (IEEE Spectrum, 2023), How Duolingo's AI Learns What You Need to Learn (adapted from); DMLS ch.9, §Stateful Training",
        "url": "https://spectrum.ieee.org/duolingo",
        "relation": "adapted from"
      },
      "stem": "<p>Birdbrain's first version modelled the probability that a learner answers an exercise correctly as a logistic function of learner ability minus exercise difficulty, updated by one stochastic-gradient step per answer, a generalisation of the Elo rating system. Use the simplest form: $P(y=1)=\\sigma(\\theta-b)$ with $\\sigma(x)=1/(1+e^{-x})$, ability $\\theta$, difficulty $b$, log loss $\\ell=-y\\log p-(1-y)\\log(1-p)$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Derive the gradients of $\\ell$ with respect to $\\theta$ and $b$ and the SGD update with learning rate $\\eta$. Apply one update with $\\theta=0.5$, $b=1.0$, $\\eta=0.4$ after a correct answer, and give the new predicted probability for the same pair.",
          "hints": [
            "$\\sigma'(x)=\\sigma(x)(1-\\sigma(x))$ gives $\\partial\\ell/\\partial x=p-y$ for $x=\\theta-b$."
          ],
          "solution": "<p>With $x=\\theta-b$, $\\partial\\ell/\\partial x=p-y$, so $\\partial\\ell/\\partial\\theta=p-y$ and $\\partial\\ell/\\partial b=-(p-y)$. SGD: $\\theta\\leftarrow\\theta+\\eta(y-p)$, $b\\leftarrow b-\\eta(y-p)$: a surprise moves ability up and difficulty down by the same amount, the Elo update with $y-p$ as the surprise, up to Elo's base-10 scale and its $K$ factor.</p><p>$p=\\sigma(-0.5)=0.3775$. After a correct answer: $\\theta=0.5+0.4\\times0.6225=0.749$, $b=1.0-0.249=0.751$, new $p=\\sigma(-0.002)\\approx0.4995$.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Gradient derivation and update rule"
            },
            {
              "pts": 1,
              "item": "Elo interpretation"
            },
            {
              "pts": 1,
              "item": "Numbers: p = 0.3775, theta 0.749, b 0.751, new p about 0.50"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Explain why the Duolingo team retrained the first version nightly and then moved the second version to near-real-time updates, and what an exam-prep platform should choose for (i) the adaptive QBank and (ii) the weekly early-warning model.",
          "hints": [
            "Consider abandoned lessons and the cadence of each decision."
          ],
          "solution": "<p>Nightly retraining of a model over about a billion answered exercises per day (the Spectrum figure) was feasible in batch (with data chunked to fit memory), but the learner state was then up to a day stale and data from lessons that were never finished (about a fifth of started lessons) arrived late or not at all, because data was sent at lesson end. Streaming in chunks during lessons fixed both and made the state current within minutes.</p><p>(i) The adaptive QBank makes a decision at every item, so per-answer online updates of $\\theta$ (cheap, one step) with periodic batch re-estimation of item difficulties are appropriate. (ii) Early warning decides weekly, so point-in-time weekly snapshots of the same state are enough and are what make training free of leakage.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Staleness and abandoned-lesson data as reasons"
            },
            {
              "pts": 1,
              "item": "Online updates for the adaptive QBank"
            },
            {
              "pts": 1,
              "item": "Weekly snapshots for early warning, linked to leakage"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "The session builder serves items with predicted success near 0.5. Explain the feedback loop this creates for estimating item difficulty, and propose two mitigations.",
          "hints": [
            "Which (learner, item) pairs are never observed?"
          ],
          "solution": "<p>Each item is shown mostly to learners whose ability is near its current difficulty estimate. If the estimate is wrong, the item is shown to the wrong learners, and those observations are informative only locally; items believed very hard are shown to few learners and their estimates update slowly (a rich-get-richer pattern in exposure). The training data is no longer a random sample of (learner, item) pairs, so naive re-estimation can lock in early errors, and offline evaluation on logged data overstates accuracy for the pairs actually served.</p><p>Mitigations: reserve a small exploration share of random or uncertainty-driven item choices (as in a bandit), log the selection probability and weight by its inverse when re-estimating; give new items a calibration phase (pretest) with broader exposure; check calibration on the exploration slice.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Explains non-random exposure and locked-in errors"
            },
            {
              "pts": 1,
              "item": "Exploration share with logged propensities"
            },
            {
              "pts": 1,
              "item": "Calibration phase or evaluation on the exploration slice"
            }
          ]
        }
      ],
      "takeaway": "The Elo update is SGD on log loss for a one-parameter IRT model; the cadence of updates should follow the cadence of decisions, and a model that chooses its own data needs exploration to stay honest."
    }
  ]
});
