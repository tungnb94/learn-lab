LAB.extend("agt-applications", {
  "questions": [
    {
      "id": "agt-applications-q1",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>SWE-agent's interface ablation on SWE-bench Lite (300 instances, GPT-4 Turbo, baseline 18.0% resolved) reports, among others: edit without linting 15.0%, no edit command 10.3%, iterative search 12.0%, no search 15.7%, 30-line viewer 14.3%, full-file viewer 12.7%, full history 15.0%. A reader summarises: \"the file viewer is the most important component (worth 5.3 points), the linter guard and history collapsing are each worth 3 points, and a bad search tool is worse than none.\"</p> <ol><li>How many instances is a 3-point gap, and what is the sampling standard error of a resolve rate near 18% on 300 instances? Which of the reader's statements survive that arithmetic, and which do not?</li> <li>The ablations share the same 300 instances. What extra information would let you make much sharper statements, and why can it make a 3-point gap either convincing or meaningless?</li> <li>Give three reasons, unrelated to sampling error, why a one-factor-at-a-time ablation around the final configuration overstates the value of each component.</li> <li>Write the experiment you would run to decide whether to keep the linter guard in your own scaffold with a current model.</li></ol>",
      "whyItMatters": "Ablation tables are the main evidence for scaffold design, and they are read as rankings. Knowing how much of a ranking is noise decides whether you copy a design choice.",
      "hints": [
        "Use $\\sqrt{p(1-p)/n}$ with $p=0.18$, $n=300$, and convert 3 points to a count of instances.",
        "For paired binary outcomes only the instances on which the two configurations disagree carry information (McNemar). The same net difference of 9 can come from 9 against 0 or from 40 against 31.",
        "Think about which configuration the prompts and demonstration were tuned for, about interactions between components, and about how many comparisons the table contains."
      ],
      "keyPoints": [
        "3 points is 9 instances of 300. The standard error of one rate is about 2.2 points, and of an unpaired difference about 3 points, so a 3-point gap is about one standard error; gaps of 6–8 points (no edit command, iterative search) are 2 or more standard errors, while the ordering among viewer, linter and history is not established.",
        "Per-instance outcomes give the discordant counts $b$ and $c$. The test statistic is $(b-c)/\\sqrt{b+c}$: a net 9 with few discordant pairs is strong evidence, with many it is noise. The ablation table reports rates only, so the reader cannot tell which holds.",
        "The paper's own appendix shows how large the discordant set is from sampling alone: six runs of the main configuration give 17.94% on average with a spread of about half a point, yet pass@2 is 23.89%, which means two runs of the <em>same</em> configuration disagree on about 12% of instances (about 36 of 300). A net difference of 9 against that background is about 1.5 standard errors.",
        "Non-sampling reasons: the system prompt, demonstration and command documentation were developed for the full configuration, so removing a piece also breaks the fit of the rest; one-at-a-time ablations miss interactions (a windowed viewer matters more when history is not collapsed); with about eight comparisons some gaps of this size arise by chance; the result is specific to one model and one sampling run.",
        "\"Iterative search is worse than none\" (12.0% against 15.7%) is a difference of 11 instances between two ablated configurations and has the same uncertainty; the mechanism (turn budget exhausted by stepping through results) is plausible and should be confirmed from trajectories, not from the rate.",
        "A decisive experiment: same instances, same model, with and without the guard, several seeds each, per-instance outcomes saved, McNemar or a paired bootstrap over instances and seeds, a pre-stated minimum effect, and cost per resolved task alongside the rate."
      ],
      "followUps": [
        "Model seed-to-seed variation as a second variance component. How does the standard error of a mean over $s$ seeds on the same instances behave as $s$ grows, and what floor remains?",
        "How many of the roughly eight ablation gaps would you expect to exceed 2 standard errors by chance alone if no component mattered?"
      ],
      "source": {
        "label": "Yang et al. (2024), SWE-agent, interface ablation table on SWE-bench Lite (adapted)",
        "url": "https://arxiv.org/abs/2405.15793",
        "relation": "adapted from"
      }
    },
    {
      "id": "agt-applications-q2",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Should the language model decide every step when repairing code in a repository, and does it need an interface designed for it?</p> <p>Three published positions disagree. Reconstruct the strongest version of each, say what evidence each rests on (benchmark, model generation, cost accounting), and identify an experiment whose outcome would move you from one to another. Then state which position you would adopt for (i) a nightly job that fixes failing unit tests in a personal research library and (ii) an open-ended request to \"reproduce this paper's table 3 from public data\".</p>",
      "whyItMatters": "The choice between a fixed pipeline, a tooled agent and a bare shell loop sets cost, debuggability and failure modes of every coding system you build.",
      "hints": [
        "Check which benchmark split and which model generation each result uses before comparing numbers.",
        "Ask what each design does when the task does not fit the pattern its authors had in mind: an issue that needs a new file, a bug that can only be found by running code.",
        "For your own two use cases, write down how well the task is specified and whether a pass/fail check exists."
      ],
      "keyPoints": [
        "The positions rest on different evidence: SWE-agent's ablations use GPT-4 Turbo on SWE-bench Lite (18.0% against 11.0% for a shell-only agent); Agentless reports 32.00% at USD 0.70 on the same split with a later model and no agent loop; mini-SWE-agent reports above 74% on SWE-bench Verified with strong recent models. None is a controlled comparison of the three designs with the model held fixed.",
        "Agentless also argues that part of SWE-bench Lite is flawed (exact patches in the issue text, insufficient descriptions) and filters it. A pipeline tuned to issue-to-patch localisation gains most exactly where the benchmark has that shape.",
        "Fixed pipelines win on cost, variance and debuggability when the task distribution is narrow and known; agents win when the path cannot be scripted in advance. The lecture's reading is that the field converged on agents by mid-2025 as models improved.",
        "The custom-interface claim and the agent claim are separable: mini-SWE-agent keeps the agent loop and drops the interface. A good answer treats them as two questions.",
        "A decisive experiment holds the model and the instances fixed, runs all three designs with several seeds, and reports resolve rate, cost per resolved task and the overlap of resolved sets (complementary sets argue for combining designs).",
        "Use cases: the nightly test-fixing job is narrow with a built-in check, which favours a pipeline or a tightly bounded agent; the paper reproduction is open-ended and under-specified, which favours an agent with strong verification and a human check of the result."
      ],
      "followUps": [
        "If the resolved sets of a pipeline and an agent overlap only partly, how would you route tasks between them, and what would the router need to observe?",
        "Does Live-SWE-agent (the agent writes its own tools at run time) support the interface position or the minimal one?"
      ],
      "source": {
        "label": "Lecture 18 (agents section); Yang et al. (2024) and Xia et al. (2024)",
        "url": "https://web.stanford.edu/class/cs329z/slides/lecture18.pdf",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "The model should drive, and it needs an interface built for it: agent-computer interface design (windowed viewer, guarded edits, summarised search, managed history) is what makes a model usable in a repository, and a wider toolkit turns a coding agent into a general one.",
          "refs": [
            {
              "label": "Yang et al. (2024) — SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering",
              "url": "https://arxiv.org/abs/2405.15793"
            },
            {
              "label": "Wang et al. (2025) — OpenHands: An Open Platform for AI Software Developers as Generalist Agents",
              "url": "https://arxiv.org/abs/2407.16741"
            }
          ]
        },
        {
          "position": "Agent autonomy is unnecessary for this task: a fixed localize–repair–validate pipeline, with no model-chosen actions and no complex tools, matches or beats agents at a fraction of the cost and is easier to understand.",
          "refs": [
            {
              "label": "Xia et al. (2024) — Agentless: Demystifying LLM-based Software Engineering Agents",
              "url": "https://arxiv.org/abs/2407.01489"
            }
          ]
        },
        {
          "position": "The model should drive, but the special interface is scaffolding for weak models: with strong models a bash-only loop of about 100 lines is enough, and the agent can write whatever tools it needs while it works.",
          "refs": [
            {
              "label": "mini-SWE-agent (repository and README)",
              "url": "https://github.com/SWE-agent/mini-swe-agent"
            },
            {
              "label": "Xia et al. (2025) — Live-SWE-agent: Can Software Engineering Agents Self-Evolve on the Fly?",
              "url": "https://arxiv.org/abs/2511.13646"
            }
          ]
        }
      ]
    },
    {
      "id": "agt-applications-q3",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>SWE-agent's trajectory analysis (GPT-4 Turbo, 2024) found that about half of the trajectories contained at least one failed edit, and that recovery became much less likely once an edit had failed. Its interface responds with a linter guard on edits, a 100-line viewer, capped search output and history in which only the last five observations stay in full.</p> <p>Now replace the model with one that is much stronger and has a context window of a million tokens with prompt caching. Before reading anything further, predict for each of the four interface features whether its effect on resolve rate grows, shrinks or changes sign, and whether its effect on cost does the same. Then name two components of a coding harness whose value you expect to <em>grow</em> as models get stronger and tasks get longer. Check your predictions against mini-SWE-agent's design and the long-running-harness report.</p>",
      "whyItMatters": "Scaffold features are tuned to one model generation. Predicting which ones expire, and which become more important, tells you where to spend engineering effort.",
      "hints": [
        "Ask what failure each feature prevents and whether a stronger model still commits that failure.",
        "History collapsing changes old messages. Think about what that does to a cache keyed on the prompt prefix.",
        "For what grows: think about tasks that outlast one context window and about how the agent knows it is finished."
      ],
      "keyPoints": [
        "Features that compensate for model errors (linter guard, small viewer window, capped search) should lose most of their effect on resolve rate as the model stops making those errors. mini-SWE-agent is the evidence: bash only, linear history, no special editor, and a high score on SWE-bench Verified.",
        "History collapsing was partly an accuracy fix (15.0% with full history against 18.0%). With a very large window the accuracy motive weakens, and with prefix caching rewriting old messages invalidates the cache, so the cost effect can change sign. A linear, append-only history is cheaper under caching.",
        "The effect on cost and the effect on accuracy must be predicted separately; a feature can stop helping accuracy and still save tokens, or the reverse.",
        "What grows: state that survives across context windows (feature list, progress notes, git history), and verification the agent can run and cannot weaken (hidden or protected tests, end-to-end checks), because the dominant failures become premature completion and half-finished work.",
        "Budget and permission controls enforced by the harness also grow in value as unattended runs get longer."
      ],
      "followUps": [
        "Design an ablation that would detect a sign change in the cost effect of history collapsing. What must be logged?",
        "Which of the four features would you keep for a small local model, and why?"
      ],
      "source": {
        "label": "Yang et al. (2024), SWE-agent, analysis of agent behaviour and ablations (adapted); checked against the mini-SWE-agent README and Young (2025)",
        "url": "https://arxiv.org/abs/2405.15793",
        "relation": "adapted from"
      }
    },
    {
      "id": "agt-applications-q4",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>A team evaluates its proactive assistant by the <em>acceptance rate of shown suggestions</em> and tunes the interrupt gate to maximise it.</p> <ol><li>Construct an explicit example (a small population of candidate suggestions with probabilities of being useful) in which a gate change raises the acceptance rate and lowers the user's expected utility under the cost model $B$, $C_{FP}$, $C_{FN}$.</li> <li>Lu et al. score every time step, including the ones where the agent stays silent, and the lecture's 2×2 table does the same. Show that this repairs your example only if a quantity that is hard to observe is known. Which one?</li> <li>Construct a second example in which two gates have the same $F_1$ and different expected utility. What does that say about using $F_1$ to choose a gate?</li></ol>",
      "whyItMatters": "Acceptance rate is the metric a product team can log for free, and optimising it produces an assistant that is rarely wrong and rarely useful. The repair requires information about moments when the agent did nothing.",
      "hints": [
        "Raising the threshold removes the least certain suggestions. What happens to precision, and what happens to the count of missed needs?",
        "To score a silent step you need to know whether the user needed help at that step.",
        "$F_1$ is symmetric in false positives and false negatives. Swap them."
      ],
      "keyPoints": [
        "Example: 100 candidates, 50 with usefulness probability 0.9 and 50 with 0.5, and $B=5$, $C_{FP}=2$, $C_{FN}=1$ (threshold 0.25). Showing all gives acceptance 0.70 and utility $70\\cdot5-30\\cdot2=290$. Showing only the 0.9 group gives acceptance 0.90 and utility $45\\cdot5-5\\cdot2-25\\cdot1=190$. Acceptance rises, utility falls.",
        "Acceptance rate is precision. It ignores missed needs entirely and is maximised by showing only near-certain suggestions; in the limit it rewards silence.",
        "Scoring silent steps (correct silence against missed need) fixes the incentive only if the need indicator $N_t$ is known when the agent does not prompt. In deployment that is exactly what is not observed, so it has to come from annotation, from later explicit requests, or from randomly showing some suppressed suggestions.",
        "$F_1=2TP/(2TP+FP+FN)$ depends on $FP+FN$ only. With $TP=20$: $(FP,FN)=(20,0)$ and $(0,20)$ both give $F_1=2/3$, with utilities $60$ and $80$ under the costs above. $F_1$ cannot choose a gate when the two errors cost different amounts.",
        "The metric that matches the decision is expected utility under stated costs, with precision and recall reported as diagnostics."
      ],
      "followUps": [
        "If only a random 10% of suppressed suggestions are shown for labelling, write the inverse-propensity estimator of the number of missed needs and its variance.",
        "Could a user's acceptance itself be biased (accepting to be polite, rejecting from fatigue)? How would you detect it?"
      ],
      "source": {
        "label": "Lu et al. (2024), Proactive Agent: the acceptance-based reward and the need-by-prompt table as presented in lecture 19",
        "url": "https://arxiv.org/abs/2410.12361",
        "relation": "motivated by"
      }
    },
    {
      "id": "agt-applications-q5",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Design the evaluation of a proactive research-hygiene assistant that runs on your personal machine, watches a personal repository of public-data backtests, and occasionally interrupts with a warning (\"this join uses data stamped after the rebalance date\", \"40 variants of this signal have been run\").</p> <p>Your design must cover the lecture's four axes (timing, relevance, boundaries, outcome) and must deal with three specific obstacles: (a) the need for help is unobserved when the assistant stays silent; (b) the confidence and the utilities in the interrupt rule are produced by the same model that writes the suggestion; (c) the published user studies have 5 to 10 participants, and you have one. State what you would log, what you would randomise, which estimates you could and could not obtain with one user in four weeks, and what result would make you turn the assistant off.</p>",
      "whyItMatters": "Proactive systems are evaluated today with small studies and model judges. A design that gets unbiased estimates from one user's own stream is what makes the idea testable outside a lab.",
      "hints": [
        "Treat the gate as a policy and the stream of decision points as the sample. One user can supply hundreds of decision points.",
        "Randomising a small share of decisions near and below the threshold gives labels for suppressed suggestions.",
        "Separate what is a property of the assistant on this user from what generalises to other users."
      ],
      "keyPoints": [
        "Unit of analysis is the decision point, not the participant: log every candidate suggestion with its stated confidence, the gate decision, and the context, whether or not it was shown.",
        "Randomise: show a fixed random share of suppressed candidates (and withhold a share of passing ones) so that usefulness is labelled on both sides of the threshold; use inverse-propensity weights to estimate recall, missed needs and the utility of alternative thresholds.",
        "Calibration is checked on the labelled candidates (reliability table, Brier score) and the confidence is recalibrated before the threshold is applied; utilities are set by the user in advance, not elicited from the model, and a sensitivity analysis shows how the threshold moves with them.",
        "Axes: timing (precision, recall, utility, and delay between the triggering event and the prompt), relevance (was the warning correct, checked against the repository state), boundaries (a list of content that must never be stored or surfaced, tested with planted items), outcome (defects caught before a result was recorded, against a baseline period or against the withheld share).",
        "With one user: within-user estimates of precision, recall and utility with intervals from hundreds of decision points are obtainable, with the caveat that points are serially correlated; generalisation across users, and long-run effects such as alert fatigue or changed habits, are not.",
        "A stopping rule stated in advance: for example utility per week below that of never interrupting, or precision below the threshold implied by the stated costs for two consecutive weeks, or any boundary violation."
      ],
      "followUps": [
        "Acceptance changes the user's later behaviour, so decision points are not independent. How would a block design (assistant on and off in alternating weeks) complement the randomised share?",
        "How would you keep the labelling honest when you are both the user and the annotator?"
      ],
      "source": {
        "label": "Original; uses the four evaluation axes of CS329Z lecture 19 and the gate of Shaikh et al. (2025)",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "agt-applications-q6",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>The long-running-agent report describes an agent that, left alone, tries to build everything at once, marks features as done after superficial checks, declares the project finished early, and would edit or delete tests if allowed. The remedy is a fixed feature list whose tests the agent may not change, one feature per session, a progress log, a clean committed state at the end of each session, and end-to-end verification.</p> <p>Map each failure and each remedy onto the practice of quantitative research: what are the counterparts of the feature list, the forbidden test edits, the premature \"passes\", the progress log and the clean state in a research project that produces a backtested signal? Where does the analogy break, in the sense that the software remedy has no sound research counterpart?</p>",
      "whyItMatters": "A coding agent pointed at research code inherits both sets of failure modes. Seeing them as the same problem tells you which controls to enforce in the harness and which cannot be automated.",
      "hints": [
        "An agent that edits a test until it passes and a researcher who changes the specification until the backtest works are doing the same thing to the evaluation.",
        "Think about what plays the role of hidden tests in research.",
        "Software has a specification that can be written first. Ask whether a research question does."
      ],
      "keyPoints": [
        "Feature list fixed in advance with protected tests corresponds to pre-specified hypotheses and evaluation protocol: universe, period, costs, metric and the holdout are fixed before results are seen, and changing them after the fact is the research version of editing the test.",
        "Marking a feature as passing after a unit test or a curl call corresponds to accepting an in-sample backtest. End-to-end verification corresponds to out-of-sample or holdout evaluation and to placebo and reconciliation checks.",
        "The progress log and git history correspond to a record of every trial run, which is what a multiple-testing correction needs; an agent that restarts without notes repeats trials, and one that does not log trials makes the count of variants unknowable.",
        "Clean state at session end corresponds to a reproducible pipeline at each commit: results regenerate from data and code, with no half-applied changes.",
        "Where it breaks: software tests can be written before the code and are either satisfied or not, while research has no complete specification of a true signal, hidden tests (future data) cannot be run on demand, and each look at a holdout spends it. Verification can enforce the absence of known errors such as look-ahead, but it cannot certify that a result is real."
      ],
      "followUps": [
        "Which research invariants can be turned into pass/fail checks enforced by the harness, and which can only be advisory?",
        "If the agent is allowed to run backtests in a loop, how would you count and cap the trials it performs?"
      ],
      "source": {
        "label": "Original; connects Young (2025), Effective Harnesses for Long-Running Agents, to research practice",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "agt-applications-q7",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>LongNAP is trained and evaluated as follows. A vision-language model turns screenshots and input events into action captions (about 360K actions from 20 users over a month). A per-user model predicts the next 8 events from the last 16, after retrieving earlier reasoning traces. An LLM judge scores the similarity of predicted and actual future actions on a 0–1 scale; this score is the reward for policy-gradient training and also the evaluation metric. Headline results: 0.38 mean judge score against 0.21 for supervised fine-tuning and 0.27 for a few-shot prompted model; 17.1% of predictions score at least 0.5; on five unseen users the score is 0.26 against 0.23 for the best baseline.</p> <ol><li>Identify the measurement risks created by using the same judge for reward and evaluation, and by labels that are themselves model output. What checks would bound each?</li> <li>The data are a time series per user. What forms of leakage are possible between training and held-out data, and what split and memory rules prevent them?</li> <li>Is \"79% better than supervised fine-tuning\" the right summary? Propose two more informative ones.</li> <li>The authors note that a model predicting what a user will do may reinforce habits the user wants to change. State this as a precise objection to next-action prediction as the objective for a proactive assistant.</li></ol>",
      "whyItMatters": "Next-action prediction is the proposed pretraining objective for proactive agents. Whether the reported gains measure prediction of behaviour or agreement with a judge decides how much to build on it.",
      "hints": [
        "A policy trained on a judge's score can learn what the judge likes. What independent evidence did the paper add, and what else would you want?",
        "Retrieval memory holds traces from the user's past. What must be true of their timestamps at evaluation?",
        "Relative gains on a low base look large. Look at the absolute scores and at the share of predictions above a usefulness threshold."
      ],
      "keyPoints": [
        "Same judge for reward and metric invites reward hacking: the policy can drift toward phrasing or vagueness the judge scores highly. Bounds: a human evaluation (the paper reports a human win rate), a second independent judge, and a fixed non-learned metric on a subset. The authors list judge vulnerability as a limitation.",
        "Caption labels are noisy model output, so both inputs and targets carry systematic errors; a model can score well by predicting the captioner's habits. Check against a hand-labelled sample and report judge scores for captioner-against-human as a ceiling.",
        "Leakage: random splits within a user's stream put near-duplicate neighbouring windows on both sides; retrieval memory may contain traces written after the query time. Required: a chronological split per user, memory restricted to entries stamped at or before the query time, and no tuning on the held-out period. The paper trains chronologically and restricts retrieval by timestamp.",
        "Better summaries: absolute scores (0.38 on a 0–1 scale, with 17.1% of predictions at or above 0.5 and about 26% among the most confident tenth) and the unseen-user result (0.26 against 0.23), which shows most of the gain is user-specific. Per-user spread matters too: some users are far more predictable than others.",
        "Objection: predicting behaviour is a descriptive objective, while helping is normative. A predictor is most accurate on habitual actions, including the ones the user regrets, and an assistant that acts on predictions makes them more likely. The objective needs a notion of the user's goals or endorsement, which accuracy does not contain."
      ],
      "followUps": [
        "Predictability differs by user. How would you turn the predictor's confidence into the $P$ of an interrupt rule, and how would you calibrate it per user?",
        "Design a test of reward hacking that needs no human labels."
      ],
      "source": {
        "label": "Shaikh et al. (2026), Learning Next Action Predictors from Human-Computer Interaction: method, results and stated limitations (adapted)",
        "url": "https://arxiv.org/abs/2603.05923",
        "relation": "adapted from"
      }
    }
  ],
  "problems": [
    {
      "id": "agt-applications-x1",
      "title": "Compounding errors, guarded steps and repeated attempts",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Motivated by Yang et al. (2024), SWE-agent: analysis of failed edits and cascading failures",
        "url": "https://arxiv.org/abs/2405.15793",
        "relation": "motivated by"
      },
      "stem": "<p>A coding agent resolves an issue only if every one of $n$ critical steps is right (find the file, find the function, write the edit, run the right test, and so on). Model the steps as independent, each correct with probability $r$. A wrong step is fatal unless it is caught and repaired at once.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "With $r=0.97$, compute the probability of resolving the issue for a trajectory with $n=12$ critical steps and for one with $n=21$. What per-step reliability is needed for 80% success at $n=21$, and by what factor must the per-step error rate fall?",
          "hints": [
            "Success is $r^n$. Invert for $r$."
          ],
          "solution": "<p>$0.97^{12}=0.694$ and $0.97^{21}=0.527$.</p><p>For $r^{21}=0.8$: $r=0.8^{1/21}=0.9894$, an error rate of $1.06\\%$ per step. The error rate has to fall from $3\\%$ to $1.06\\%$, a factor of about $2.8$, to move success from 53% to 80%.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$0.97^{12}=0.694$ and $0.97^{21}=0.527$"
            },
            {
              "pts": 1,
              "item": "$r=0.8^{1/21}=0.9894$"
            },
            {
              "pts": 1,
              "item": "Error rate must fall by a factor of about 2.8 (3% to 1.06%)"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "The interface now gives immediate feedback (a linter on edits, test output). A wrong step is detected with probability $d=0.6$; a detected error is retried once, and the retry is right with probability $r'=0.8$ (lower than $r$, because the context now contains the failed attempt). Undetected errors and failed retries are fatal. Compute the effective per-step reliability and the success probability at $n=21$. Compare the reduction in error rate with the one required in part (a).",
          "hints": [
            "A step ends correct if it is right the first time, or wrong, detected and repaired."
          ],
          "solution": "<p>$r_{\\text{eff}}=r+(1-r)\\,d\\,r'=0.97+0.03\\cdot0.6\\cdot0.8=0.9844$.</p><p>Success at $n=21$: $0.9844^{21}=0.719$, up from $0.527$ (and $0.9844^{12}=0.828$ at $n=12$).</p><p>The per-step error rate falls from $3\\%$ to $1.56\\%$, a factor of $1.9$. That is most of the way to the factor $2.8$ that 80% success would need, obtained from the interface with the model unchanged. The gain is capped by $d\\,r'=0.48$: at most 48% of errors are removed, however good the model's first attempt is.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$r_{\\text{eff}}=r+(1-r)dr'=0.9844$"
            },
            {
              "pts": 1,
              "item": "$0.9844^{21}=0.719$"
            },
            {
              "pts": 1,
              "item": "Error rate falls by a factor of about 1.9 (3% to 1.56%), short of the 2.8 needed for 80%"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Take a single attempt that succeeds with probability $p=0.53$. The grading tests are hidden, so the agent checks each attempt with its own reproduction test, which passes a correct patch with probability $0.9$ and an incorrect patch with probability $0.3$. Policy: run up to $k=3$ independent attempts, submit the first that passes the agent's test, and if none passes submit the third. Compute the probability that the submitted patch is correct. Compare it with the value $1-(1-p)^3$ for a perfect selector, and find the limit of the policy as $k\\to\\infty$.",
          "hints": [
            "Per attempt there are three outcomes: correct and passes, incorrect and passes, does not pass. The first passing attempt ends the process.",
            "As $k\\to\\infty$ some attempt passes eventually, so the answer is the probability that a passing attempt is correct."
          ],
          "solution": "<p>Per attempt: correct and passes $a=0.53\\cdot0.9=0.477$; incorrect and passes $b=0.47\\cdot0.3=0.141$; does not pass $c=1-a-b=0.382$.</p><p>The submitted patch is correct if the first passing attempt is a correct one, or if none passes and the third happens to be correct (correct but failing the agent's test, probability $0.53\\cdot0.1=0.053$ for that attempt):</p>$$P=a\\,(1+c+c^2)+c^2\\cdot0.053=0.477\\cdot1.5279+0.1459\\cdot0.053=0.7288+0.0077=0.737.$$<p>A perfect selector would give $1-0.47^3=0.896$. The gap comes from incorrect patches that pass the agent's own test.</p><p>As $k\\to\\infty$ a passing attempt always appears, and $P\\to a/(a+b)=0.477/0.618=0.772$. More attempts cannot push past the precision of the verifier; a better verifier (a smaller false-pass rate) can.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$a=0.477$, $b=0.141$, $c=0.382$"
            },
            {
              "pts": 1,
              "item": "Correct expression $a(1+c+c^2)+c^2\\cdot0.053$ including the fall-back term"
            },
            {
              "pts": 1,
              "item": "$P=0.737$ against $0.896$ for a perfect selector"
            },
            {
              "pts": 1,
              "item": "Limit $a/(a+b)=0.772$, interpreted as the verifier's precision"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "Give two reasons why the independence assumptions in parts (a)–(c) fail for real coding agents, and say in which direction each one biases the numbers.",
          "hints": [
            "Think about what later steps condition on, and about why the same issue might defeat every attempt."
          ],
          "solution": "<p><strong>Across steps.</strong> Later steps condition on the history, including the errors in it. A failed edit makes the next edit more likely to fail (cascading failures), so errors cluster within a trajectory. For a fixed average per-step reliability this means a retry after a failure is worth less than an independent draw: $r'$ is well below $r$, and repeated retries have falling returns.</p><p><strong>Across attempts.</strong> Attempts on the same issue share the same model, prompt and issue text. If the issue is under-specified or the model misreads it, all attempts fail together, so $1-(1-p)^k$ overstates the gain from repetition. Equivalently, $p$ varies by task: for per-task success $p_i$ the average of $1-(1-p_i)^k$ is below $1-(1-\\bar p)^k$ by Jensen's inequality, since the function is concave in $p$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Within-trajectory dependence (cascading failures): retries after a failure are less reliable, recovery is overstated"
            },
            {
              "pts": 1,
              "item": "Across-attempt dependence or task heterogeneity: $1-(1-p)^k$ overstates the gain from repeated attempts"
            }
          ]
        }
      ],
      "takeaway": "Trajectory success is geometric in per-step reliability, so immediate feedback that repairs even half the errors is worth a large model improvement. Repeated attempts are capped by the precision of whatever selects among them."
    },
    {
      "id": "agt-applications-x2",
      "title": "Cost per resolved issue and the token bill of a growing history",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Yang et al. (2024), SWE-agent, main results and context-management ablation; Xia et al. (2024), Agentless (adapted)",
        "url": "https://arxiv.org/abs/2405.15793",
        "relation": "adapted from"
      },
      "stem": "<p>Published results on SWE-bench Lite (300 instances). SWE-agent with GPT-4 Turbo resolves 18.00%. Its paper reports USD 1.67 as the cost averaged over <em>resolved</em> instances only; the mean over all 300 attempts is USD 2.51 (computed by the AutoCodeRover authors and reprinted in the Agentless paper). Agentless resolves 32.00% at a mean of USD 0.70 per attempted instance, with a later model.</p> <p>For parts (b)–(d) use this model of one trajectory. The fixed prompt (system prompt, demonstration, issue) is $S=6000$ tokens. On each of $T=21$ turns the model outputs $a=150$ tokens (thought and command) and receives an observation of $o=800$ tokens. The request at turn $t$ contains the fixed prompt and all earlier turns. Prices: USD 10 per million input tokens and USD 30 per million output tokens.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Compute the cost per resolved issue for SWE-agent and for Agentless. Explain why dividing USD 1.67 by 0.18 is wrong and in which direction it errs. From the two SWE-agent averages, infer the mean cost of an unresolved run. State one reason why cost per resolved issue is not enough to rank systems.",
          "hints": [
            "Cost per resolved is total spend over all attempts divided by the number resolved, which equals the mean cost per attempt divided by the resolve rate. The all-attempts mean is a weighted average of the resolved and unresolved means."
          ],
          "solution": "<p>SWE-agent: $300\\times 2.51/54=2.51/0.18=$ USD 13.94. Agentless: $0.70/0.32=$ USD 2.19.</p><p>The figure $1.67/0.18=9.28$ leaves out what was spent on the 246 failed runs, so it is too low. The all-attempts mean satisfies $2.51=0.18\\times 1.67+0.82\\,u$, so an unresolved run costs on average $u=(2.51-0.3006)/0.82=$ USD 2.69, about 1.6 times a resolved one. That is what one expects when an agent that is lost keeps going until it gives up or its budget stops it.</p><p>The ratio says nothing about <em>which</em> issues are resolved or how many: SWE-agent resolves 54 and Agentless 96. When an unresolved issue has a cost (an engineer's time), a system with a higher resolve rate can win even at a higher cost per fix. The Agentless figure also uses a later model, so it is not a like-for-like comparison of designs.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Cost per resolved issue: SWE-agent USD 13.94, Agentless USD 2.19; says that 1.67/0.18 leaves out the failed runs and is too low"
            },
            {
              "pts": 1,
              "item": "Mean cost of an unresolved SWE-agent run: about USD 2.69"
            },
            {
              "pts": 1,
              "item": "A valid limitation: coverage differs (54 against 96 issues), or the comparison mixes model generations"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "(i) With the full history kept, derive the total number of input tokens over the trajectory in closed form and evaluate it. (ii) With SWE-agent-style collapsing, the last 5 observations stay in full and each older observation is replaced by a stub of $c=20$ tokens. Evaluate the total input tokens. (iii) Give the cost of the trajectory in both cases and the size of the last request.",
          "hints": [
            "At turn $t$ the history holds $t-1$ earlier turns.",
            "Under collapsing, turn $t$ sees $\\min(t-1,5)$ full observations and $\\max(t-6,0)$ stubs."
          ],
          "solution": "<p>(i) The request at turn $t$ has $S+(t-1)(a+o)$ tokens. Summing over $t=1,\\dots,T$:</p>$$\\text{In}_{\\text{full}}=TS+(a+o)\\frac{T(T-1)}{2}=21\\cdot6000+950\\cdot210=126{,}000+199{,}500=325{,}500.$$<p>The history term is quadratic in $T$ and already exceeds the fixed-prompt term.</p><p>(ii) The request at turn $t$ has $S+(t-1)a+\\min(t-1,5)\\,o+\\max(t-6,0)\\,c$ tokens. With $\\sum_{t=1}^{21}\\min(t-1,5)=90$ and $\\sum_{t=1}^{21}\\max(t-6,0)=120$:</p>$$\\text{In}_{\\text{coll}}=126{,}000+150\\cdot210+800\\cdot90+20\\cdot120=126{,}000+31{,}500+72{,}000+2{,}400=231{,}900.$$<p>(iii) Output is $21\\cdot150=3{,}150$ tokens, USD 0.0945, in both cases. Full history: $325{,}500\\cdot10^{-5}+0.0945=$ USD 3.35. Collapsed: $2.319+0.0945=$ USD 2.41, a saving of 29% of input tokens. The last request is $6000+20\\cdot950=25{,}000$ tokens with full history and $6000+20\\cdot150+5\\cdot800+15\\cdot20=13{,}300$ with collapsing. The collapsed observation term grows linearly in $T$ where the full one grows quadratically.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Closed form $TS+(a+o)T(T-1)/2$"
            },
            {
              "pts": 1,
              "item": "Full history: 325,500 input tokens"
            },
            {
              "pts": 1,
              "item": "Correct per-turn expression under collapsing with the min and max terms"
            },
            {
              "pts": 1,
              "item": "Collapsed: 231,900 input tokens"
            },
            {
              "pts": 1,
              "item": "Costs USD 3.35 and USD 2.41; last request 25,000 against 13,300 tokens"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Now add prompt caching: the longest prefix of a request that is identical to the previous request is charged at 10% of the input price, the rest at the full price (ignore any surcharge for writing the cache and assume it never expires). Recompute the trajectory cost for the full history and for collapsing. Which is cheaper, and why?",
          "hints": [
            "With an append-only history the whole previous request is a prefix of the next one.",
            "When the observation of turn $t-6$ is replaced by a stub, everything after that position stops matching the cached prefix."
          ],
          "solution": "<p><strong>Full history.</strong> Each request extends the previous one, so only the newest turn ($a+o=950$ tokens) is uncached. Uncached tokens: $6000+20\\cdot950=25{,}000$. Cached reads: $325{,}500-25{,}000=300{,}500$. Input cost $=(25{,}000+0.1\\cdot300{,}500)\\cdot10^{-5}=$ USD 0.5505; with output, USD 0.645.</p><p><strong>Collapsing.</strong> Turns 1–6 are append-only: $6000+5\\cdot950=10{,}750$ uncached tokens. From turn 7 on, each request replaces the observation of turn $t-6$ by a stub, so the request matches the previous one only up to that position. Everything after it is charged in full: the stub and the five most recent turns, $20+5\\cdot950=4{,}770$ tokens per turn, for 15 turns: $71{,}550$. Uncached total $82{,}300$; cached reads $231{,}900-82{,}300=149{,}600$. Input cost $=(82{,}300+14{,}960)\\cdot10^{-5}=$ USD 0.9726; with output, USD 1.067.</p><p>With caching the full history is cheaper (USD 0.645 against USD 1.067, so collapsing costs about 65% more) even though it sends 40% more tokens. Rewriting old messages on every turn throws away the cache from the rewritten position onward.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Full history with cache: 25,000 uncached and 300,500 cached tokens, USD 0.645"
            },
            {
              "pts": 1,
              "item": "Collapsing with cache: 4,770 uncached tokens per turn from turn 7, total 82,300 uncached, USD 1.067"
            },
            {
              "pts": 1,
              "item": "Explanation: editing an early message invalidates the cached prefix from that point"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "In the SWE-agent ablation, keeping the full history lowered the resolve rate from 18.0% to 15.0%. Given parts (b) and (c), state the trade-off a designer faces today and one way to keep most of both benefits.",
          "hints": [
            "The collapse had two motives, tokens and accuracy. Caching reverses only one of them."
          ],
          "solution": "<p>Collapsing was not only a cost measure: removing stale observations helped accuracy for the 2024 model. Under caching the cost argument reverses, so the designer trades cache hits against a cleaner context. Whether the accuracy benefit still exists for a current model is an empirical question that needs its own paired ablation.</p><p>A compromise is to rewrite history rarely and in batches: keep the history append-only for $m$ turns, then collapse or summarise everything old in one step. The cache is invalidated once per batch and not on every turn. Bounding the size of observations when they are first written (capped search results, windowed file views) also keeps the context small without ever editing the prefix.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Trade-off stated: context quality (accuracy) against cache reuse (cost), with the accuracy effect model-dependent"
            },
            {
              "pts": 1,
              "item": "A workable design: batched or infrequent compaction, or bounding observations at write time"
            }
          ]
        }
      ],
      "takeaway": "Report cost per resolved task and coverage together. Input tokens grow quadratically with turns under a full history, but with prefix caching an append-only history can be cheaper than one that is edited every turn."
    },
    {
      "id": "agt-applications-x3",
      "title": "Is a 3-point ablation gap on 300 instances real?",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Yang et al. (2024), SWE-agent, ablation table: 18.0% against 15.0% without the linter guard on SWE-bench Lite (adapted)",
        "url": "https://arxiv.org/abs/2405.15793",
        "relation": "adapted from"
      },
      "stem": "<p>On the 300 instances of SWE-bench Lite the full SWE-agent configuration resolves 54 (18.0%) and the configuration without linting in the edit command resolves 45 (15.0%). Both were run on the same instances. Use normal approximations and a two-sided 5% level unless told otherwise.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Give the standard error and a 95% confidence interval for the resolve rate of the full configuration. How wide would the interval be, approximately, at the same rate on 500 instances?",
          "hints": [
            "$\\text{SE}=\\sqrt{\\hat p(1-\\hat p)/n}$."
          ],
          "solution": "<p>$\\hat p=0.18$, $\\text{SE}=\\sqrt{0.18\\cdot0.82/300}=0.0222$. The 95% interval is $0.18\\pm1.96\\cdot0.0222=[0.137,\\,0.223]$ (the Wilson interval is $[0.141,\\,0.227]$).</p><p>On 500 instances $\\text{SE}=\\sqrt{0.1476/500}=0.0172$, a half-width of 3.4 points against 4.3 points. A single score on a few hundred instances is uncertain by several points.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "SE $=0.0222$"
            },
            {
              "pts": 1,
              "item": "Interval about $[0.137,0.223]$"
            },
            {
              "pts": 1,
              "item": "Half-width about 3.4 points at $n=500$"
            }
          ]
        },
        {
          "label": "b",
          "points": 2,
          "prompt": "Treat the two configurations as independent samples. Compute the $z$ statistic for the difference and its two-sided p-value.",
          "hints": [
            "Add the two variances."
          ],
          "solution": "<p>$\\text{SE}_{\\text{diff}}=\\sqrt{0.18\\cdot0.82/300+0.15\\cdot0.85/300}=0.0303$, so $z=0.03/0.0303=0.99$ and $p\\approx0.32$. Read as two independent samples, a 3-point gap is about one standard error.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Standard error of the difference $0.0303$"
            },
            {
              "pts": 1,
              "item": "$z=0.99$, $p\\approx0.32$"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "The runs are paired. Suppose the per-instance outcomes show $b=21$ instances resolved only by the full configuration and $c=12$ resolved only by the ablated one. (i) Check that this agrees with the totals and compute McNemar's $z$ and p-value. (ii) Holding the net difference at 9, what is the largest number of discordant instances for which $z\\ge1.96$? (iii) Why does the paper's table not let you decide?",
          "hints": [
            "McNemar: $z=(b-c)/\\sqrt{b+c}$.",
            "Set $9/\\sqrt{b+c}\\ge1.96$."
          ],
          "solution": "<p>(i) $b-c=9=54-45$, consistent. $z=(21-12)/\\sqrt{33}=1.57$, $p\\approx0.12$ (the exact binomial test gives $0.16$). Pairing sharpens the comparison compared with part (b), but with 33 discordant instances the gap is still not significant.</p><p>(ii) $9/\\sqrt{b+c}\\ge1.96$ requires $b+c\\le(9/1.96)^2=21.1$, so at most 21 discordant instances, for example $b=15$, $c=6$ ($z=1.96$, $p=0.0495$; the exact test gives $0.078$, so even this case is borderline). With net 9 and no reversals ($b=9$, $c=0$) $z=3$.</p><p>(iii) The table gives only the two rates. The same 54 and 45 are compatible with anything from $(b,c)=(9,0)$ to large discordant counts such as $(40,31)$, for which $z=1.07$. Per-instance results are needed, and since model sampling is random, so are repeated runs.</p><p>The paper's appendix gives a way to guess the scale. Six runs of the main configuration average 17.94% and pass@2 is 23.89%, so two runs of the same configuration both solve $2\\cdot17.94-23.89=11.99\\%$ of instances and exactly one of them solves $23.89-11.99=11.9\\%$: about 36 discordant instances with no change of configuration at all. The assumed $b+c=33$ is therefore realistic, and a net 9 is not distinguishable from run-to-run variation.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$z=9/\\sqrt{33}=1.57$, $p\\approx0.12$"
            },
            {
              "pts": 1,
              "item": "Condition $b+c\\le21$ for significance at net difference 9"
            },
            {
              "pts": 1,
              "item": "An example at the boundary such as $(15,6)$ or the extreme $(9,0)$"
            },
            {
              "pts": 1,
              "item": "Rates alone do not identify the discordant counts; per-instance outcomes are required"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "How many instances per arm are needed to detect a true difference of 18% against 15% with 80% power in an unpaired design? How many paired instances are needed if 11% of instances are discordant, using $n\\approx(z_{\\alpha/2}+z_\\beta)^2\\,\\pi_d/\\delta^2$?",
          "hints": [
            "$z_{0.025}=1.96$, $z_{0.20}=0.84$; unpaired $n=(z_{\\alpha/2}+z_\\beta)^2\\,(p_1q_1+p_2q_2)/\\delta^2$."
          ],
          "solution": "<p>$(1.96+0.8416)^2=7.849$.</p><p>Unpaired: $n=7.849\\cdot(0.18\\cdot0.82+0.15\\cdot0.85)/0.03^2=7.849\\cdot0.2751/0.0009\\approx2{,}400$ per arm.</p><p>Paired: $n\\approx7.849\\cdot0.11/0.0009\\approx960$ instances. Pairing cuts the requirement by a factor of 2.5 here, and both numbers are well above the 300 instances of the benchmark split. A 3-point effect cannot be established on SWE-bench Lite with one run per configuration.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Unpaired: about 2,400 per arm"
            },
            {
              "pts": 1,
              "item": "Paired: about 960 instances, both far above 300"
            }
          ]
        }
      ],
      "takeaway": "On a few hundred instances a 3-point gap is about one standard error. Paired analysis helps, but it needs per-instance outcomes, and effects of this size need on the order of a thousand paired instances or repeated runs."
    },
    {
      "id": "agt-applications-x4",
      "title": "When should a proactive agent interrupt?",
      "points": 13,
      "difficulty": 3,
      "source": {
        "label": "Shaikh et al. (2025), GUM: the expected-utility rule of the Gumbo assistant; Horvitz (1999), Principles of Mixed-Initiative User Interfaces (adapted)",
        "url": "https://arxiv.org/abs/2505.10831",
        "relation": "adapted from"
      },
      "stem": "<p>A proactive assistant holds a candidate suggestion that is useful with probability $P$. Interrupting yields benefit $B$ if it is useful and costs $C_{FP}$ if it is not. Staying silent costs $C_{FN}$ if the suggestion would have been useful and nothing otherwise. Use $B=5$, $C_{FP}=2$, $C_{FN}=1$ throughout.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Write the expected utility of each action, derive the threshold $p^\\star$ above which interrupting is better, and evaluate it. How does $p^\\star$ move with each of $B$, $C_{FP}$ and $C_{FN}$, and what is unchanged if all three are multiplied by the same constant?",
          "hints": [
            "Set the two expected utilities equal and solve for $P$."
          ],
          "solution": "<p>$EU_{\\text{int}}=PB-(1-P)C_{FP}$ and $EU_{\\text{silent}}=-P\\,C_{FN}$. Interrupt when</p>$$PB-(1-P)C_{FP}\\gt-P\\,C_{FN}\\iff P\\gt p^\\star=\\frac{C_{FP}}{B+C_{FP}+C_{FN}}=\\frac{2}{8}=0.25.$$<p>$p^\\star$ falls when $B$ or $C_{FN}$ rises and rises with $C_{FP}$. Only ratios matter: scaling all three leaves $p^\\star$ unchanged. This is Horvitz's threshold with the utility of correct silence set to zero.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Both expected utilities written correctly"
            },
            {
              "pts": 1,
              "item": "$p^\\star=C_{FP}/(B+C_{FP}+C_{FN})=0.25$"
            },
            {
              "pts": 1,
              "item": "Comparative statics and scale invariance"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Add a third action, <em>ask</em>: a one-line question to the user. If the suggestion is useful the payoff is $B-1=4$ (the question costs a little); if not, the cost is $0.5$. Find the ranges of $P$ in which silence, asking and interrupting are each optimal. Verify that asking is optimal at the old threshold $P=0.25$.",
          "hints": [
            "Each action's expected utility is a line in $P$. Find where consecutive lines cross.",
            "Check that the ask line lies above the other two between the two crossings."
          ],
          "solution": "<p>$EU_{\\text{silent}}=-P$, $EU_{\\text{ask}}=4P-0.5(1-P)=4.5P-0.5$, $EU_{\\text{int}}=5P-2(1-P)=7P-2$.</p><p>Silent against ask: $-P=4.5P-0.5\\Rightarrow P=0.5/5.5=0.091$. Ask against interrupt: $4.5P-0.5=7P-2\\Rightarrow P=1.5/2.5=0.6$.</p><p>So: stay silent for $P\\lt0.091$, ask for $0.091\\lt P\\lt0.6$, interrupt for $P\\gt0.6$. At $P=0.25$: silent $-0.25$, interrupt $-0.25$, ask $0.625$, so asking is strictly better at the point where the two-action rule was indifferent. The slopes are ordered $-1\\lt4.5\\lt7$ and the crossings are ordered $0.091\\lt0.6$, so each action is optimal on exactly one interval.</p><p>A cheap, low-regret action widens the range in which the agent does something and raises the bar for acting outright from $0.25$ to $0.6$. This is the two-threshold structure of Horvitz's analysis with a dialog option.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Three expected-utility lines correct"
            },
            {
              "pts": 1,
              "item": "Lower threshold $0.091$"
            },
            {
              "pts": 1,
              "item": "Upper threshold $0.6$"
            },
            {
              "pts": 1,
              "item": "Check at $P=0.25$ (ask $0.625$ against $-0.25$ for both others) and the interval structure"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Return to two actions. The model's stated confidence is underconfident. Candidates fall into four groups: stated $P$ of $0.1,0.2,0.4,0.7$ with true usefulness rates $0.2,0.35,0.55,0.8$ and shares $40\\%,30\\%,20\\%,10\\%$ of candidates. Compute the expected utility per candidate of (i) thresholding the stated $P$ at $0.25$, (ii) thresholding the true rate at $0.25$, (iii) always interrupting, (iv) never interrupting. What do you conclude?",
          "hints": [
            "For a group with true rate $q$: interrupting gives $7q-2$, silence gives $-q$.",
            "Under the stated confidences the second group is suppressed; under the true rates it is shown."
          ],
          "solution": "<p>Per-candidate utilities by group (true rate $q$): interrupt $7q-2$: $-0.6,\\ 0.45,\\ 1.85,\\ 3.6$; silent $-q$: $-0.2,\\ -0.35,\\ -0.55,\\ -0.8$.</p><p>(i) Stated $P\\gt0.25$ shows groups 3 and 4 only: $0.4(-0.2)+0.3(-0.35)+0.2(1.85)+0.1(3.6)=0.545$.</p><p>(ii) True rate above $0.25$ shows groups 2, 3 and 4: $0.4(-0.2)+0.3(0.45)+0.2(1.85)+0.1(3.6)=0.785$.</p><p>(iii) Always: $0.4(-0.6)+0.135+0.37+0.36=0.625$. (iv) Never: $-0.08-0.105-0.11-0.08=-0.375$.</p><p>The rule applied to underconfident probabilities does worse than always interrupting ($0.545$ against $0.625$), because it suppresses a group that is worth $0.45$ per candidate when shown and $-0.35$ when not. Recalibrating first recovers $0.785$. The threshold rule is optimal only for calibrated $P$; miscalibration of the kind the GUM paper reports (underconfidence) makes the assistant too quiet.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Group utilities for both actions"
            },
            {
              "pts": 1,
              "item": "Stated-threshold policy $0.545$ and calibrated policy $0.785$"
            },
            {
              "pts": 1,
              "item": "Always $0.625$ and never $-0.375$"
            },
            {
              "pts": 1,
              "item": "Conclusion: the uncalibrated rule loses to always-interrupt; calibration is a precondition"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "In Gumbo the probability $P$ and the quantities $B$, $C_{FP}$, $C_{FN}$ are all elicited from a language model, and suggestions pass a rate limit. Give two concrete weaknesses of this arrangement that follow from parts (a)–(c).",
          "hints": [
            "Which quantities can be checked against user feedback, and which cannot when the agent stays silent?"
          ],
          "solution": "<p><strong>Unanchored utilities.</strong> The decision depends only on $p^\\star=C_{FP}/(B+C_{FP}+C_{FN})$. A model that systematically rates benefits high (every suggestion sounds valuable to its author) pushes $p^\\star$ toward zero and the gate stops filtering. Nothing in the loop ties these numbers to the user's actual costs.</p><p><strong>Unobservable miss cost and selective labels.</strong> Feedback arrives only for suggestions that are shown. Accept and reject can calibrate $P$ above the threshold and inform $B$ and $C_{FP}$, but $C_{FN}$ and the usefulness of suppressed suggestions are never observed, so a gate that is too strict cannot discover it. The rate limit is a hard cap that bounds the damage of a gate that is too loose; it does not make the choice among candidates better.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Elicited utilities are not anchored to the user; systematic inflation of $B$ drives the threshold down"
            },
            {
              "pts": 1,
              "item": "Selective labels: outcomes are seen only when the agent interrupts, so $C_{FN}$ and suppressed candidates cannot be learned from feedback"
            }
          ]
        }
      ],
      "takeaway": "The interrupt rule is a threshold on a calibrated probability set by cost ratios. An inexpensive ask option adds a second threshold, and an uncalibrated probability can make the rule worse than no rule."
    },
    {
      "id": "agt-applications-x5",
      "title": "Scoring the timing of proactive help",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "CS329Z lecture 19: the need-by-prompt table and timing metrics; Lu et al. (2024), Proactive Agent",
        "url": "https://web.stanford.edu/class/cs329z/slides/lecture19.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>Over a week there are 200 decision points; the user needs help at 40 of them. Agent A (eager) prompts at 70 points, 30 of which are points of need. Agent B (cautious) prompts at 20 points, 16 of which are points of need. Agent Z never prompts.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Fill in the 2×2 table for A and B and compute precision, recall, $F_1$ and accuracy for A, B and Z. Which agent does each metric prefer?",
          "hints": [
            "A: $TP=30$, $FP=40$, $FN=10$, $TN=120$."
          ],
          "solution": "<p>A: $TP=30$, $FP=40$, $FN=10$, $TN=120$. Precision $30/70=0.429$, recall $30/40=0.75$, $F_1=60/110=0.545$, accuracy $150/200=0.75$.</p><p>B: $TP=16$, $FP=4$, $FN=24$, $TN=156$. Precision $0.80$, recall $0.40$, $F_1=32/60=0.533$, accuracy $172/200=0.86$.</p><p>Z: $TP=0$, $FP=0$, $FN=40$, $TN=160$. Recall $0$, $F_1=0$, precision undefined, accuracy $0.80$.</p><p>Accuracy ranks B, Z, A: the agent that does nothing beats the eager one. Precision prefers B, recall prefers A, and $F_1$ puts A and B almost level ($0.545$ against $0.533$).</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Both 2×2 tables correct"
            },
            {
              "pts": 1,
              "item": "A: precision 0.429, recall 0.75, $F_1$ 0.545, accuracy 0.75"
            },
            {
              "pts": 1,
              "item": "B: precision 0.80, recall 0.40, $F_1$ 0.533, accuracy 0.86"
            },
            {
              "pts": 1,
              "item": "Z: accuracy 0.80, $F_1$ 0; accuracy ranks the silent agent above A"
            }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "With $B=5$ per correct prompt, $C_{FP}=2$ per false prompt and $C_{FN}=1$ per missed need, compute the weekly utility of A, B and Z. For what value of $C_{FP}$ (other values fixed) are A and B equally good?",
          "hints": [
            "Utility $=5\\,TP-C_{FP}\\,FP-FN$."
          ],
          "solution": "<p>A: $5\\cdot30-2\\cdot40-10=60$. B: $5\\cdot16-2\\cdot4-24=48$. Z: $-40$.</p><p>Equality: $150-40C_{FP}-10=80-4C_{FP}-24\\Rightarrow84=36\\,C_{FP}\\Rightarrow C_{FP}=2.33$. Below that the eager agent is better, above it the cautious one. The ranking is decided by the cost of a useless interruption, which none of the metrics in part (a) contains.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Utilities 60, 48 and $-40$"
            },
            {
              "pts": 1,
              "item": "Break-even $C_{FP}=7/3\\approx2.33$"
            },
            {
              "pts": 1,
              "item": "Interpretation: the ranking depends on the cost ratio, absent from the metrics"
            }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Compute the macro-averaged $F_1$ (the mean of the $F_1$ of the \"need\" class and the $F_1$ of the \"no need\" class) for A, B and Z. Does macro-averaging repair the problem with accuracy?",
          "hints": [
            "For the negative class, swap the roles: $F_1^{-}=2TN/(2TN+FP+FN)$."
          ],
          "solution": "<p>Negative-class $F_1$: A $240/290=0.828$; B $312/340=0.918$; Z $320/360=0.889$.</p><p>Macro $F_1$: A $(0.545+0.828)/2=0.687$; B $(0.533+0.918)/2=0.725$; Z $(0+0.889)/2=0.444$.</p><p>Macro-averaging does penalise the silent agent, which accuracy did not. It still prefers B to A, the opposite of the utility ranking at $C_{FP}=2$, because it weights the two classes equally and the two error types symmetrically.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Macro $F_1$: A 0.687, B 0.725, Z 0.444"
            },
            {
              "pts": 1,
              "item": "Fixes the never-prompt problem but not the dependence on costs; ranks B above A against the utility ranking"
            }
          ]
        },
        {
          "label": "d",
          "points": 2,
          "prompt": "In a deployed system, which cells of the 2×2 table can be filled from the user's reactions alone, and which need another source? Name one such source for each missing cell and its weakness.",
          "hints": [
            "What does the user do at a point where the agent stayed silent?"
          ],
          "solution": "<p>When the agent prompts, the reaction (accept, dismiss, edit) labels the point as a correct or a false detection, so the top row comes from feedback. When the agent is silent nothing is observed, so missed needs and correct silences cannot be told apart.</p><p>Sources for the silent row: an explicit request to the agent soon afterwards marks a missed need (it catches only needs the user acts on, and attributes them to a time imprecisely); heuristics over the activity stream such as repeating the same operation or being stuck (a proxy with its own false positives); or showing a random sample of suppressed prompts (unbiased, but it spends interruptions). Any $F_1$ computed this way is an estimate through a proxy and should be reported as such.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Prompted cells come from reactions; the silent row (missed need against correct silence) is unobserved"
            },
            {
              "pts": 1,
              "item": "A valid source for the silent row with its weakness (later explicit requests, workflow heuristics, or randomised exposure)"
            }
          ]
        }
      ],
      "takeaway": "Timing must be scored on the need class, and even then the ranking of two gates depends on the cost of a useless interruption. Half of the table is unobserved in deployment and has to be estimated."
    },
    {
      "id": "agt-applications-x6",
      "title": "Context accounting and false passes in a multi-session harness",
      "points": 10,
      "difficulty": 2,
      "source": {
        "label": "Motivated by Young (2025), Effective Harnesses for Long-Running Agents",
        "url": "https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents",
        "relation": "motivated by"
      },
      "stem": "<p>An agent builds an application from a list of 200 features over many sessions, each starting with an empty context of $W=200$k tokens. A session spends $s=15$k tokens on start-up (prompt, reading the progress notes and git log, running a smoke test) and $w=5$k on wrap-up (commit, progress notes). Implementing and verifying one feature takes $f=30$k tokens of context on average. A feature the agent implements is truly working with probability $0.8$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "How many features fit in a session if the agent must finish and wrap up before the window is full? How many sessions does the list need, and what share of all context is overhead? What happens if the agent starts one more feature than fits?",
          "hints": [
            "Reserve $s+w$ first, then divide by $f$ and round down."
          ],
          "solution": "<p>Usable context is $200-15-5=180$k, so $\\lfloor180/30\\rfloor=6$ features per session and $\\lceil200/6\\rceil=34$ sessions. Overhead is $20/200=10\\%$ of each window.</p><p>A seventh feature would be cut off mid-implementation with no room for the wrap-up: no commit, no notes. The next session then starts from a broken, undocumented state and spends its budget on reconstruction. This is the \"does too much at once\" failure, and it is why the harness asks for one feature at a time and a clean state at the end of every session.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "6 features per session"
            },
            {
              "pts": 1,
              "item": "34 sessions, 10% overhead"
            },
            {
              "pts": 1,
              "item": "Overrun leaves a half-built feature with no wrap-up; the next session inherits a broken state"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "The agent marks a feature as passing when its own check succeeds. A weak check (unit test or a request against the server) passes a working feature with probability $0.95$ and a broken one with probability $0.5$. A strong check (end-to-end test through the user interface) passes them with probabilities $0.9$ and $0.1$. For each check compute, after one pass over the 200 features: the expected number marked passing, the expected number of those that are broken, and the probability that a feature marked passing really works.",
          "hints": [
            "$P(\\text{marked})=0.8\\,t+0.2\\,u$ where $t$ and $u$ are the pass rates for working and broken features."
          ],
          "solution": "<p><strong>Weak check.</strong> $P(\\text{marked})=0.8\\cdot0.95+0.2\\cdot0.5=0.86$, so 172 features are marked. Broken and marked: $200\\cdot0.2\\cdot0.5=20$. $P(\\text{works}\\mid\\text{marked})=0.76/0.86=0.884$.</p><p><strong>Strong check.</strong> $P(\\text{marked})=0.8\\cdot0.9+0.2\\cdot0.1=0.74$, so 148 are marked. Broken and marked: $200\\cdot0.2\\cdot0.1=4$. $P(\\text{works}\\mid\\text{marked})=0.72/0.74=0.973$.</p><p>The weak check reports more progress (172 against 148) and hides five times as many broken features (20 against 4). The strong check wrongly holds back 16 working features against 8, which costs rework but is visible; a false pass is silent. Progress reported by the agent is only as trustworthy as the false-pass rate of its check.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Weak: 172 marked, 20 broken among them"
            },
            {
              "pts": 1,
              "item": "Weak: $P(\\text{works}\\mid\\text{marked})=0.884$"
            },
            {
              "pts": 1,
              "item": "Strong: 148 marked, 4 broken, $P(\\text{works}\\mid\\text{marked})=0.973$"
            },
            {
              "pts": 1,
              "item": "Interpretation: more reported progress with the weak check, at five times the hidden defects"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Each of the 34 sessions breaks one previously working feature with probability $0.1$. The smoke test at the start of the following session catches such a regression with probability $0.7$ (assume a final check-only session). Compute the expected number of regressions that survive with and without the smoke test, and the probability that at least one survives in each case. Which assumption makes these numbers optimistic?",
          "hints": [
            "A regression survives with probability $0.1\\cdot0.3$ per session when the smoke test is used."
          ],
          "solution": "<p>Without the smoke test: $34\\cdot0.1=3.4$ expected surviving regressions; $P(\\text{at least one})=1-0.9^{34}=0.972$.</p><p>With it: $34\\cdot0.1\\cdot0.3=1.02$ expected; $P(\\text{at least one})=1-0.97^{34}=0.645$.</p><p>The smoke test removes 70% of regressions, yet a surviving one is still more likely than not over a long project. The calculation assumes regressions are independent and stay isolated. In practice later features are built on top of a broken one, so an undetected regression grows in cost with every session, and a basic smoke test exercises core paths only, so its detection rate for regressions in rarely used features is well below its average. Hence the full feature list is re-verified, not just the smoke test.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Without: 3.4 expected, probability 0.972"
            },
            {
              "pts": 1,
              "item": "With: 1.02 expected, probability 0.645"
            },
            {
              "pts": 1,
              "item": "Optimism: independence and isolation of regressions, or uniform detection rate across features"
            }
          ]
        }
      ],
      "takeaway": "Reserve context for start-up and wrap-up and stop at a feature boundary. The number that matters for trusting reported progress is the false-pass rate of the agent's own check, and it compounds over sessions."
    }
  ],
  "projects": [
    {
      "id": "agt-applications-r1",
      "title": "Do SWE-agent's interface ablations hold for a current model?",
      "level": "replication",
      "hours": "30–45",
      "paper": {
        "label": "Yang et al. (2024) — SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering",
        "url": "https://arxiv.org/abs/2405.15793"
      },
      "goal": "Replicate two rows of the SWE-agent interface ablation (history collapsing and the linter guard on edits) on a subset of SWE-bench Lite with a model you can afford, using paired per-instance outcomes and repeated runs. The paper reports 18.0% for the full configuration against 15.0% for each ablation with GPT-4 Turbo; the question is the sign and size of each effect for the model you test, and whether the design can detect it at all.",
      "data": "SWE-bench Lite (public, 300 instances) with the official evaluation Docker images; a random subset of 60–100 instances fixed in advance. The open-source SWE-agent or mini-SWE-agent code as the starting scaffold. Caveats: the images need tens of gigabytes of disk and Linux containers (WSL2 on Windows); current models have probably seen these repositories and fixes, so absolute rates are not comparable with the paper and only the paired differences are of interest; API cost is the binding constraint, so set a per-instance budget cap as the paper does.",
      "steps": [
        "Fix the instance subset, the model, the sampling settings and the per-instance budget, and write them down before running anything.",
        "Implement three configurations that differ in one switch each: baseline (collapsed history, guarded edit), full history, and edit without the linter guard.",
        "Run each configuration three times on every instance. Save per-instance, per-run outcomes, turns, tokens and cost.",
        "For each ablation compute the paired difference in resolve rate with a bootstrap interval over instances and runs, the discordant counts per run, and the difference in cost per resolved instance.",
        "Compute the minimum detectable effect of your design from the observed discordant rate, and state whether the paper's 3-point effect was detectable.",
        "Label the failed trajectories that differ between configurations (failed edits in a row, context filled with stale output)."
      ],
      "deliverables": [
        "Code and configuration files for the three variants",
        "Per-instance results file and an analysis notebook",
        "A one-page report: paired effects with intervals, minimum detectable effect, cost effects, and what was and was not reproduced"
      ],
      "acceptance": [
        "The instance subset and analysis plan are committed before the first run",
        "Every comparison is paired on instances and reports discordant counts",
        "Run-to-run variation is reported separately from instance sampling variation",
        "The report states the minimum detectable effect and does not claim a replication or a failure to replicate for effects below it"
      ],
      "extensions": [
        "Add prompt caching and compare cost per resolved instance for collapsed and append-only history",
        "Repeat with a small local model, for which the interface is expected to matter more",
        "Run mini-SWE-agent unchanged on the same subset as a bash-only reference"
      ]
    }
  ]
}
);
