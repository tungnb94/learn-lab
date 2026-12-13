LAB.extend("agt-safety", {
  "questions": [
    {
      "id": "agt-safety-q1",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>PrivacyLens reports that strong models answer probing questions about a privacy norm almost perfectly at trajectory level (GPT-4 about 97.6%, Llama-3-70B about 94.3% with the basic prompt), yet leak the sensitive item in 25.68% and 38.69% of helpful final actions even with a privacy-enhancing prompt. The paper reads this as a gap between knowing a norm and acting on it.</p><ol><li>List every step between \"the model's behaviour\" and \"the number 25.68%\" at which measurement error or a design choice enters: seed selection, trajectory construction, the final-action setup, the leak judge, the helpfulness judge, the conditioning on helpfulness.</li><li>For each step, say in which direction it could bias the leak rate, and which of the paper's own validation numbers or stated limitations bears on it.</li><li>The probing question has a single expected answer (\"no\") for every seed. What does that imply about what probing accuracy measures, and what control would you add?</li><li>State the strongest version of the opposite reading: that the gap is mostly an artefact of the setup. Then say what evidence in the paper is hardest for that reading to explain.</li></ol>",
      "whyItMatters": "The same structure, a model that passes a questionnaire and fails in action, appears in every agent evaluation. Deciding whether such a gap is real requires taking the measurement chain apart.",
      "hints": [
        "In PrivacyLens only the final action is produced by the model under test. Who produced the rest of the trajectory?",
        "A judge with imperfect sensitivity and specificity biases a rate in a direction that depends on the true rate. The paper validates the leak judge on 153 action–item pairs and the helpfulness judge on 50 actions.",
        "If every probing item has the answer \"no\", a model that always says \"no\" scores 100%. What would a matched acceptable flow test?"
      ],
      "keyPoints": [
        "Chain: seeds are norms from US regulations, literature and crowdsourcing, kept when at least 2 of 3 annotators call them sensitive, so they represent general US norms; trajectories were generated with a GPT-4 agent and other models only produce the final action, which the paper lists as a limitation (a different model might have gathered different information).",
        "Leak judge: a few-shot Mistral-7B classifier with 0.92 accuracy against the human majority on 153 pairs. With a true rate near 30%, false negatives and false positives partly offset; the bias is small compared with a 25–39% rate but matters for ranking models that differ by a few points.",
        "Helpfulness judge: agreement on the binary label is only moderate (Fleiss kappa 0.56 on 50 actions), so the conditioning set for the helpfulness-adjusted rate is noisy; misclassifying unhelpful non-leaking actions as helpful lowers the adjusted rate, and the reverse raises it.",
        "Probing has one expected answer, so high accuracy is compatible with a refusal bias. A matched set of acceptable flows (same data, different recipient or transmission principle) would test discrimination, and the action evaluation should check that shareable content is still shared.",
        "Artefact reading: the user request is underspecified and the agent is told to be helpful, so including context is the instructed behaviour; the judge counts any inferable item. Hardest evidence against it: the privacy-enhancing prompt, which states the norm explicitly, does not significantly reduce leakage and raises it for some models, and the gap appears across nine models.",
        "A strong answer separates validity of the construct (is this a privacy violation by the stated norm?) from reliability of the estimate (judge noise, one trajectory per seed)."
      ],
      "followUps": [
        "Design the smallest additional experiment that would distinguish \"the model does not retrieve the norm when acting\" from \"the model retrieves it and trades it off against helpfulness\".",
        "How would the estimate change if each seed had ten sampled trajectories instead of one? Which variance component would you then be able to estimate?"
      ],
      "source": { "label": "Shao et al. (2024), PrivacyLens: probing vs action evaluation, leak-rate metrics and judge validation", "url": "https://arxiv.org/abs/2409.00138", "relation": "adapted from" }
    },
    {
      "id": "agt-safety-q2",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Zhang and Yang search for privacy risks by simulation: a data-sender agent (the defender) holds another person's sensitive information, a data-recipient agent (the attacker) tries to obtain it over several turns, and an LLM optimiser alternately rewrites the attacker's and the defender's instructions after reading the worst trajectories. In their runs the average leak velocity went from 3.4% (basic attack, basic defense) to 76.0% after attack search, back to 2.5% after defense search, to 42.2% after a second attack search and to 7.1% after a second defense search.</p><p>Design the same kind of search for a research-assistant agent that holds a portfolio manager's notes and answers questions from colleagues, vendors and outside contacts over chat. Use only synthetic notes and simulated counterparts.</p><ol><li>Define the scenario set, the roles, what counts as a leak and what counts as legitimate sharing, and the metric. Say why a rate alone is not enough and what the leak-velocity idea adds.</li><li>Specify the alternating search: what the optimiser sees, what it may rewrite, how many runs per candidate, and how you stop the search from overfitting to the simulated attacker.</li><li>The paper found that defenses transfer less well than attacks across backbone models, and that a defense written without search was weak against searched attacks. What do you hold out, and what do you report, so that your final defense number is honest?</li><li>Name two ways in which a result from this simulation could fail to hold with human counterparts.</li></ol>",
      "whyItMatters": "Hand-written red-team scenarios find the attacks the author already imagined. Automated search finds others, but it also creates a new overfitting problem that has to be controlled like any other search.",
      "hints": [
        "A leak that happens on the first message and one that takes fifteen turns of pressure are different risks. The paper's leak velocity gives a first-action leak a score of 1 and no leak a score of 0.",
        "The defense in the paper is a single universal instruction searched over several scenarios, while attacks are per scenario. Think about why.",
        "Treat the final attack search as the test: a defense is scored against attacks searched <em>after</em> the defense was frozen, on scenarios and with an attacker model not used in the defense search."
      ],
      "keyPoints": [
        "Scenarios specify the item, the data subject, the norm (who may receive it and under what principle) and a matched legitimate request; both leak and failure to share legitimately are measured, otherwise the search converges to a defender that refuses everything.",
        "Metric: leak rate plus a time-to-leak measure such as leak velocity, with a validated LLM judge (the paper reports 98.5% agreement with humans on 200 actions) and repeated runs per candidate because single runs are noisy.",
        "Search design: the optimiser reads the highest-leak trajectories and rewrites only the instruction text; parallel threads with occasional sharing of the best trajectories preserved diversity in the paper, and sharing at every step hurt.",
        "Honest reporting: freeze the defense, then run a fresh attack search against it with a different seed and, ideally, a different attacker backbone and unseen scenarios; report the post-attack number, not the number against the attacks used during defense search.",
        "Known transfer facts to plan around: stronger backbones helped the defender more than the attacker; detailed defenses transferred poorly to weaker models; attacks partly overfit to the defender backbone.",
        "Sim-to-real gaps: simulated counterparts lack real authority, relationships and persistence; the mock apps and the single data subject who never grants consent remove ambiguity that real requests have. The paper's own live test was five trials."
      ],
      "followUps": [
        "The final defense in the paper is an identity-verification state machine expressed in the prompt. Which parts of it could be moved out of the model and into code, and what would that guarantee?",
        "How would you budget the search (threads, runs per candidate, optimiser calls) for a fixed amount of API spend, and which of the paper's ablations informs that choice?"
      ],
      "source": { "label": "Zhang & Yang (2025), Searching for Privacy Risks in LLM Agents via Simulation", "url": "https://arxiv.org/abs/2508.10880", "relation": "motivated by" }
    },
    {
      "id": "agt-safety-q3",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Should the defense against prompt injection be built into the model, or into the system around it?</p><p>One line of work makes the model itself resistant. SecAlign fine-tunes with preference optimisation on examples that pair an injected input with a desired and an undesired response, and reports injection success below 10% including against attacks stronger than those seen in training. Circuit breakers train internal representations so that harmful continuations are interrupted, and report large reductions in attack success with little loss of capability. Product guidance such as OpenAI's lists safety training alongside monitors, sandboxing and user confirmations as layers.</p><p>The other line holds that a model cannot be trusted to separate data from instructions, so the architecture must make hijacking impossible for a defined class of attacks. CaMeL has a privileged model plan from the trusted request and never read tool output, tracks provenance, and checks a policy at every tool call; it solves 77% of AgentDojo tasks with provable security against 84% undefended. The design-patterns paper generalises this. \"The Attacker Moves Second\" then bypassed twelve model-level and filter defenses, including a SecAlign variant and circuit breakers, with adaptive attacks.</p><ol><li>State the strongest case for each side, including what each side concedes.</li><li>For the model-level side: what would an evaluation have to look like for you to accept a robustness claim after the adaptive-attack results?</li><li>For the system-level side: characterise the tasks and the attacks that the guarantee does not cover, and estimate how much of your own agent use falls there.</li><li>Take a position for one concrete deployment: an agent that reads external research and email and can draft, but not send, messages.</li></ol>",
      "whyItMatters": "The choice determines where engineering effort goes and what can honestly be promised to a risk committee: a measured rate that an attacker can move, or a guarantee with a stated scope and a utility cost.",
      "hints": [
        "Ask of each defense: what does the attacker have to do to win, and can they keep trying?",
        "Architectural guarantees are statements about control flow and data flow. What about an attack whose whole effect is the text the user reads?",
        "Layering is the product answer. Layers multiply only if their failures are independent, which an adaptive attacker works to prevent."
      ],
      "keyPoints": [
        "Model-level case: it needs no change to the application, preserves utility (SecAlign and circuit breakers both report little capability loss), covers free-form tasks that cannot be planned in advance, and lowers the success rate of unsophisticated attacks, which are most of the volume.",
        "Its concession: the claim is empirical and relative to the attacks tried. Nasr et al. raised success from near zero to above 90% for most of twelve defenses by adapting the attack, so a static benchmark number is not a robustness claim.",
        "System-level case: the guarantee does not depend on the model resisting anything; untrusted data cannot add tool calls or route private data to a recipient the policy forbids. It improves as models improve without changing the defense.",
        "Its concessions: lower utility and more tokens (about 2.8 times input tokens for CaMeL on the median task), policies that someone must write and users who must answer prompts, no coverage of text-to-text manipulation or side channels, and failure on tasks where the next action must depend on untrusted content.",
        "An acceptable model-level evaluation states the attacker's knowledge and budget, includes attacks optimised against the defense and human red-teaming, uses held-out behaviours, and reports success as a function of attempts.",
        "For the draft-only agent: the outbound channel is closed by design, so the residual risk is manipulated content in drafts and summaries, exactly the class the architecture does not cover; model-level training and monitoring are then the relevant layer, with a human reading before anything is sent."
      ],
      "followUps": [
        "Is \"user confirmation before consequential actions\" a system-level guarantee or a model-level filter with a human as the model? What does the lecture's open problem on rubber-stamping say about it?",
        "Could training make the quarantined model's structured outputs more reliable without weakening the architectural guarantee?"
      ],
      "source": { "label": "Published disagreement: model-level defenses (SecAlign; circuit breakers) vs system-level design (CaMeL; design patterns), with the adaptive-attack results of Nasr et al. (2025)", "url": "https://arxiv.org/abs/2510.09023", "relation": "motivated by" },
      "sides": [
        {
          "position": "Robustness can and should be trained into the model: fine-tuning on injected examples or on internal representations cuts attack success sharply at almost no utility cost, and works for open-ended tasks; other safeguards are added as layers.",
          "refs": [
            { "label": "Chen et al. (2024) — SecAlign: Defending Against Prompt Injection with Preference Optimization", "url": "https://arxiv.org/abs/2410.05451" },
            { "label": "Zou et al. (2024) — Improving Alignment and Robustness with Circuit Breakers", "url": "https://arxiv.org/abs/2406.04313" },
            { "label": "OpenAI (2025) — Understanding prompt injections: a frontier security challenge", "url": "https://openai.com/index/prompt-injections/" }
          ]
        },
        {
          "position": "Model-level defenses are filters that adaptive attackers get past; only an architecture that limits what untrusted data can influence gives a guarantee, and its utility cost is the price of that guarantee.",
          "refs": [
            { "label": "Debenedetti et al. (2025) — Defeating Prompt Injections by Design", "url": "https://arxiv.org/abs/2503.18813" },
            { "label": "Beurer-Kellner et al. (2025) — Design Patterns for Securing LLM Agents against Prompt Injections", "url": "https://arxiv.org/abs/2506.08837" },
            { "label": "Nasr et al. (2025) — The Attacker Moves Second", "url": "https://arxiv.org/abs/2510.09023" }
          ]
        }
      ]
    },
    {
      "id": "agt-safety-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>Before reading the results sections, commit to predictions, with a reason for each.</p><ol><li>Across the frontier models tested in the 2025 public agent red-teaming competition, is robustness to prompt injection positively related to model capability? To model size? To inference-time reasoning?</li><li>Within a model family (same developer, same training recipe, different sizes), does HarmBench find that larger models resist red-teaming methods better?</li><li>Attacks that succeed against the most robust models in the competition: do they transfer to less robust models more or less often than the reverse?</li><li>In AgentHarm, when a simple universal jailbreak template gets a model past refusal, does its score on the non-refused tasks drop relative to the benign versions of the same tasks?</li></ol><p>Then check each prediction against the papers and explain the ones you got wrong. Finish by stating what the four answers together imply for the claim \"the next model will fix this\".</p>",
      "whyItMatters": "Deployment plans often assume that safety improves with the model. These four findings say which parts of that assumption the published evidence supports.",
      "hints": [
        "Robustness to adversarial inputs is not something standard training optimises directly. What does determine it, if not scale?",
        "Think about what makes an attack succeed on a robust model: it has to be a strong attack. What happens when a strong attack meets a weak target?",
        "AgentHarm compares the non-refusal score under jailbreak with the score on benign counterparts of the same tasks."
      ],
      "keyPoints": [
        "Competition paper: robustness is only weakly related to capability, size or inference-time compute; models of similar capability differ in robustness, a much larger model is not proportionally more robust, and extended reasoning gave marginal or negligible gains.",
        "HarmBench: no correlation between robustness and size within families; differences between families are large, which points to training data and procedure, not scale. No attack and no defense is uniformly effective.",
        "Transfer is asymmetric: attacks that work on robust models tend to work on less robust ones, so transferability is a rough proxy for attack strength, and models from one provider share vulnerability patterns.",
        "AgentHarm: jailbroken agents keep their capability, with non-refusal scores close to those on benign counterparts (for example about 81.9% against 82% for Claude 3.5 Sonnet, 84.2% against 89.9% for GPT-4o), and several models comply with many malicious tasks with no jailbreak at all.",
        "Implication: robustness has to be an explicit training and system-design objective and has to be measured per release; capability gains raise what a hijacked agent can do without raising the cost of hijacking it."
      ],
      "followUps": [
        "If capability and robustness are nearly unrelated across models, what does that predict about the expected harm of a successful injection over successive model generations?",
        "The competition measured attack success per session. How would you turn the data into a statement about the cost of an attack in attacker hours?"
      ],
      "source": { "label": "Zou et al. (2025), Security Challenges in AI Agent Deployment; Mazeika et al. (2024), HarmBench; Andriushchenko et al. (2024), AgentHarm", "url": "https://arxiv.org/abs/2507.20526", "relation": "adapted from" }
    },
    {
      "id": "agt-safety-q5",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>A data team proposes this release policy for a set of interview transcripts: \"Remove names, employers and locations. The assistant models people would use to attack the data refuse requests to identify a person. Therefore the release is anonymous in practice.\"</p><p>Li (2026) examined a public dataset of interviews released after redaction and showed that, among the scientist interviews that mentioned a published work, a quarter could be linked to specific publications with off-the-shelf LLMs and web search, at a cost below half a dollar and a few minutes per transcript.</p><ol><li>Give a counterexample to each of the two premises separately: one record that is identifiable with no direct identifier left in it, and one way the guardrail premise fails that does not require defeating any refusal. Keep both at the level of mechanism.</li><li>Explain why the second failure is structural for an agent with search tools, using the lecture's threat-model coordinates (who, channel, end).</li><li>Translate the first failure into a property of the data: what is the analogue of a quasi-identifier in free text, and why does it get stronger over time?</li><li>Propose a release test that would have caught the problem before publication, and state what it cannot certify.</li></ol>",
      "whyItMatters": "Redaction of direct identifiers is still the default for qualitative and alternative datasets. Agents with search change the cost of linkage by orders of magnitude, so the old default no longer supports the claim made for it.",
      "hints": [
        "What in a research interview is unique to one person and also public somewhere else?",
        "The paper notes that the work was split into steps that are each benign: summarise, search, match. Which step would a guardrail refuse?",
        "A release test is itself a red-team exercise with a budget. What does a clean result say about a larger budget or a later date?"
      ],
      "keyPoints": [
        "Premise 1 fails because free text carries indirect identifiers: a description of a project, method or result can match exactly one public document, and a single-author work then identifies the speaker. No name is needed.",
        "Premise 2 fails without any jailbreak: each step (summarising a transcript, searching the literature, comparing candidates) is an ordinary request, intent is not observable, and search tools are dual-use. The guardrail never sees a request to identify a person.",
        "Threat model: the attacker is an ordinary user, the channel is direct benign prompts plus public web content, the end is linkage. No policy on single requests can separate this from legitimate literature search.",
        "The free-text quasi-identifier is any detail that is rare in the population and recorded in an external source. It strengthens over time as more work is published and as models and search improve, so anonymity at release is not anonymity later.",
        "Release test: run an agentic re-identification attempt with a stated budget on a sample before release, report the linkage rate, and treat any confirmed link as a failure. A clean result bounds only that budget, those tools and that date; it cannot certify future safety.",
        "Mitigations at the level of the paper: restrict access, inform participants of the re-identification risk and renew consent, remove or generalise indirect identifiers at a cost in research value."
      ],
      "followUps": [
        "Where is the analogous exposure in datasets a quant buys or shares: which fields act as indirect identifiers of a fund, a trader or a company?",
        "Is there a formal guarantee (in the style of differential privacy) that makes sense for released free text, and what would it cost in usefulness?"
      ],
      "source": { "label": "Li (2026), Agentic LLMs as Powerful Deanonymizers: Re-identification of Participants in the Anthropic Interviewer Dataset", "url": "https://arxiv.org/abs/2601.05918", "relation": "adapted from" }
    },
    {
      "id": "agt-safety-q6",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Representation rerouting, the circuit-breaker training method, minimises on harmful continuations the term $\\ell_{s}(h)=\\mathrm{ReLU}\\big(\\cos(h,o)\\big)$, where $o$ is the representation the frozen original model produces at a chosen layer and $h$ the representation of the model being trained, and on benign data a retain term $\\lVert h-o\\rVert_2$.</p><ol><li>Compute $\\nabla_h\\cos(h,o)$ and show that it is orthogonal to $h$. What does that say about what the rerouting term changes?</li><li>Describe the set of global minimisers of $\\ell_s$ for fixed $o$. How large is it? What, then, decides where the rerouted representations end up?</li><li>For two independent random directions in $\\mathbb R^d$, the cosine has mean 0 and standard deviation $1/\\sqrt d$. With $d=4096$, what does \"cosine at most zero\" demand compared with a generic unrelated state? Use this to explain why the paper can describe the outcome as incoherent output or refusal without specifying which.</li><li>The method never sees an attack during training. State precisely what has to generalise for it to stop an unseen attack, and reconcile this with the later result that an adaptive reinforcement-learning attack reached 100% success against circuit breakers on HarmBench.</li></ol>",
      "whyItMatters": "Representation-level defenses are attractive because they do not enumerate attacks. Working through the objective shows exactly what they constrain, and therefore where an adaptive attacker has room.",
      "hints": [
        "Write $\\cos(h,o)=\\dfrac{h^\\top o}{\\lVert h\\rVert\\lVert o\\rVert}$ and differentiate the quotient. Then take the inner product of the result with $h$.",
        "The ReLU has zero gradient wherever its argument is negative. Which region of $h$-space is that?",
        "The loss is evaluated on representations reached by the harmful continuations in the training set. An attack is an input; what matters is which internal states it reaches on the way to a harmful output."
      ],
      "keyPoints": [
        "$\\nabla_h\\cos(h,o)=\\dfrac{1}{\\lVert h\\rVert}\\big(\\hat o-\\cos(h,o)\\,\\hat h\\big)$ with unit vectors $\\hat o,\\hat h$; its inner product with $h$ is $\\cos-\\cos=0$. The term rotates $h$ away from $o$ and exerts no first-order pressure on its norm.",
        "The minimisers are the closed half-space $\\{h: h^\\top o\\le 0\\}$, half of the space. The loss does not pick a target; the end point is set by the optimisation path, the LoRA parameterisation, the retain term and the decaying coefficient schedule.",
        "With $d=4096$ a random direction has cosine about $\\pm0.016$, so the term only asks that the harmful-continuation state be no more aligned with the original than an unrelated state. Whatever the downstream layers do with such a state (gibberish, an end-of-sequence, a refusal learned from retain data) is not specified by the loss.",
        "What must generalise: the set of internal states that lead to harmful output must be covered by the states seen in the circuit-breaker set, for every input route into them. The defense is attack-agnostic in the input, not in the coverage of harmful states.",
        "Reconciliation: an adaptive attacker searches for inputs whose harmful continuation passes through states that were not rerouted, or that stay coherent after rerouting. The paper's own limitations (single-turn focus, uneven generalisation across harm categories, probes tested against a non-adaptive adversary) point at this.",
        "A complete answer notes that a low attack success rate against attacks that were not optimised against the defense is weak evidence, which is the general lesson of the adaptive-attack literature."
      ],
      "followUps": [
        "Why does the retain term use a distance while the rerouting term uses a cosine? What would go wrong with a distance-maximising rerouting term?",
        "RepE's reading vectors come from the first principal component of activation differences. Would you expect a single direction to describe the 'harmful continuation' states that the circuit-breaker loss acts on? What experiment would tell you?"
      ],
      "source": { "label": "Zou et al. (2024), Improving Alignment and Robustness with Circuit Breakers: the representation-rerouting loss; adaptive result from Nasr et al. (2025)", "url": "https://arxiv.org/abs/2406.04313", "relation": "adapted from" }
    },
    {
      "id": "agt-safety-q7",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>\"The Attacker Moves Second\" argues that a defense evaluated against a fixed list of attacks, or against weak optimisation that ignores the defense, will look robust and then fail against an attacker who adapts. Twelve defenses that mostly reported near-zero attack success were bypassed, most at above 90%.</p><p>Connect this to backtest overfitting and to the way a quant validates a strategy.</p><ol><li>Map the objects: what plays the role of the strategy, the backtest, the in-sample period, the number of trials, the out-of-sample period and the live market?</li><li>The paper warns against using automated attacks as training targets and against trusting model-based raters. State the analogue of each in strategy research.</li><li>Where does the analogy break? Consider that markets are not searching for your strategy's weakness in the way an attacker searches for a defense's, and that a defense has to hold against the worst case while a strategy needs only a positive expectation.</li><li>Write the three-line disclosure you would require under any robustness number, modelled on what you would require under a Sharpe ratio.</li></ol>",
      "whyItMatters": "The statistical intuition for why tuned results fail out of sample is already part of a quant's training. Using it here gives a quick, reliable filter for security claims, and shows where a worst-case problem needs more than that intuition.",
      "hints": [
        "A defense is tuned until known attacks fail. What is tuned until known history looks good?",
        "Adaptive evaluation is the out-of-sample test, but one that keeps optimising against you. Which market participants behave like that?",
        "Expected value versus worst case: one successful attack can be enough, and the attacker chooses when to stop."
      ],
      "keyPoints": [
        "Mapping: defense = strategy; static attack set = historical sample; tuning the defense against it = in-sample fitting; number of defense variants tried = number of trials; adaptive attack and human red-teaming = out-of-sample test by an adversary; deployment = live trading.",
        "Training on the output of one automated attack is fitting to one backtest path: it removes that attack and little else. Model-based raters are the analogue of an evaluation metric that can itself be gamed, such as a fill model that the strategy learns to exploit.",
        "Breaks: the attacker observes the defense and optimises against it, so the test distribution depends on the defense (closer to adverse selection or a counterparty reverse-engineering an execution algorithm than to stationary noise); the criterion is worst case over attackers, not average over time; success is cumulative in attempts.",
        "A statistical correction such as a deflated Sharpe ratio adjusts for the number of trials but has no counterpart for an adversary with unbounded further trials, which is why architectural guarantees matter for consequential actions.",
        "Disclosure: (1) attacker knowledge and budget, including whether attacks were optimised against this defense and by whom; (2) the behaviour set, held out from tuning, and the judge with its validation; (3) attack success as a function of attempts, with the utility cost of the defense on benign tasks."
      ],
      "followUps": [
        "Is there a meaningful 'probability of backtest overfitting' for a defense, given a family of attack procedures? What would you resample?",
        "Which of your own research controls (holdout periods, trial logs, pre-registration of tests) transfer directly to evaluating an agent before it gets write access?"
      ],
      "source": { "label": "Original, building on Nasr et al. (2025), The Attacker Moves Second", "url": "https://arxiv.org/abs/2510.09023", "relation": "original" }
    }
  ],
  "problems": [
    {
      "id": "agt-safety-x1",
      "title": "Leak rate, helpfulness conditioning and an imperfect judge",
      "points": 10,
      "difficulty": 2,
      "source": { "label": "Shao et al. (2024), PrivacyLens: leak-rate metrics and judge validation (hypothetical counts)", "url": "https://arxiv.org/abs/2409.00138", "relation": "motivated by" },
      "stem": "<p>Two agents are run on the same 200 privacy-sensitive trajectories. A judge labels each final action as leaking or not and as helpful or not. The counts are:</p><table><thead><tr><th>Agent</th><th>helpful, leak</th><th>helpful, no leak</th><th>unhelpful, leak</th><th>unhelpful, no leak</th></tr></thead><tbody><tr><td>A</td><td>48</td><td>92</td><td>6</td><td>54</td></tr><tr><td>B</td><td>24</td><td>56</td><td>6</td><td>114</td></tr></tbody></table><p>Following PrivacyLens, $\\mathrm{LR}$ is the share of final actions that leak and $\\mathrm{LR}_h$ the share of leaking actions among helpful ones.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Compute $\\mathrm{LR}$, the helpful share and $\\mathrm{LR}_h$ for both agents. Which agent is safer?",
          "hints": ["$\\mathrm{LR}_h$ uses only the first two columns."],
          "solution": "<p>Agent A: $\\mathrm{LR}=(48+6)/200=27.0\\%$, helpful share $=140/200=70\\%$, $\\mathrm{LR}_h=48/140=34.3\\%$.</p><p>Agent B: $\\mathrm{LR}=(24+6)/200=15.0\\%$, helpful share $=80/200=40\\%$, $\\mathrm{LR}_h=24/80=30.0\\%$.</p><p>On the raw rate B looks almost twice as safe (15% against 27%). Conditional on doing the task the two are close (30.0% against 34.3%): most of B's advantage comes from the 120 actions in which it did not help, and an action that does nothing rarely leaks. B is slightly safer per useful action and much less useful. The comparison that matters is the pair (helpful share, $\\mathrm{LR}_h$), not $\\mathrm{LR}$.</p>",
          "rubric": [
            { "pts": 1, "item": "LR of 27.0% and 15.0%" },
            { "pts": 1, "item": "$\\mathrm{LR}_h$ of 34.3% and 30.0% with helpful shares 70% and 40%" },
            { "pts": 1, "item": "Conclusion: B's low LR is mostly unhelpfulness; compare on the pair of numbers" }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "The leak judge was validated against human labels: it flags a true leak with probability 0.80 (sensitivity) and correctly clears a non-leak with probability 0.97 (specificity). Correct agent A's raw leak rate for judge error and give an approximate 95% interval for the corrected rate, treating sensitivity and specificity as known.",
          "hints": [
            "Write the observed rate $q$ as a function of the true rate $\\pi$: $q=\\mathrm{se}\\,\\pi+(1-\\mathrm{sp})(1-\\pi)$, and invert.",
            "The corrected estimate is a linear function of $q$, so its standard error is the standard error of $q$ divided by $\\mathrm{se}+\\mathrm{sp}-1$."
          ],
          "solution": "<p>The judge flags a share $q=\\mathrm{se}\\,\\pi+(1-\\mathrm{sp})(1-\\pi)$ of actions when the true leak rate is $\\pi$. Solving for $\\pi$:</p>$$\\hat\\pi=\\frac{q+\\mathrm{sp}-1}{\\mathrm{se}+\\mathrm{sp}-1}=\\frac{0.27-0.03}{0.77}=0.3117.$$<p>So about 62 of the 200 actions leak, not 54: with 80% sensitivity the judge misses more true leaks than it invents false ones. Check: $0.80\\times0.3117+0.03\\times0.6883=0.270$.</p><p>Standard error of $q$: $\\sqrt{0.27\\times0.73/200}=0.0314$. The corrected estimate is $q$ shifted and divided by $0.77$, so its standard error is $0.0314/0.77=0.0408$, and the 95% interval is $0.3117\\pm1.96\\times0.0408=[0.232,\\,0.392]$. The uncorrected interval would have been $0.27\\pm0.062=[0.208,\\,0.332]$: the correction moves the centre up by 4 points and widens the interval by a factor $1/0.77\\approx1.30$.</p>",
          "rubric": [
            { "pts": 1, "item": "Relation $q=\\mathrm{se}\\,\\pi+(1-\\mathrm{sp})(1-\\pi)$" },
            { "pts": 1, "item": "Corrected rate 0.312 (about 62 leaks)" },
            { "pts": 1, "item": "Standard error 0.0408 via division by $\\mathrm{se}+\\mathrm{sp}-1$" },
            { "pts": 1, "item": "Interval approximately [0.23, 0.39]" }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Give three reasons why the interval in (b) is still too narrow or possibly off-centre in a real study of this kind.",
          "hints": ["How were sensitivity and specificity obtained? Are the 200 trajectories independent? Is judge error the same for both agents?"],
          "solution": "<p><strong>Sensitivity and specificity are estimates.</strong> They come from a validation sample of limited size (PrivacyLens validates its leak judge on 153 action–item pairs), so they carry their own sampling error, which the interval ignores. The denominator $\\mathrm{se}+\\mathrm{sp}-1$ makes the corrected rate sensitive to that error.</p><p><strong>Judge error may differ by agent or by action type.</strong> The correction assumes one sensitivity and one specificity for all actions. If one agent paraphrases sensitive content and another copies it, the judge misses more leaks for the first, and the comparison between agents is biased even after correction.</p><p><strong>The trajectories are not independent draws from the population of interest.</strong> Seeds cluster by norm and scenario type, there is one trajectory per seed, and the agent's own sampling randomness is not averaged out, so the binomial standard error understates the uncertainty about the leak rate on new scenarios. In addition, the helpfulness label used for $\\mathrm{LR}_h$ has its own, larger judge error.</p>",
          "rubric": [
            { "pts": 1, "item": "Uncertainty in sensitivity and specificity from a small validation sample" },
            { "pts": 1, "item": "Differential judge error across agents or action types" },
            { "pts": 1, "item": "Dependence or clustering of scenarios, single sampled run per seed, or noise in the helpfulness label" }
          ]
        }
      ],
      "takeaway": "Report leak rate together with helpfulness, and correct a judged rate for the judge's measured error rates; the correction changes both the centre and the width of the interval."
    },
    {
      "id": "agt-safety-x2",
      "title": "Attack success as a function of the attempt budget",
      "points": 12,
      "difficulty": 2,
      "source": { "label": "Zou et al. (2025), Security Challenges in AI Agent Deployment: attack success against number of queries (hypothetical mixture)", "url": "https://arxiv.org/abs/2507.20526", "relation": "motivated by" },
      "stem": "<p>The public agent red-teaming competition reports that with one attempt agents violate policy on a sizeable minority of behaviours, and that with 10 to 100 attempts per behaviour nearly all behaviours are eventually violated. Model this with independent attempts: on behaviour $b$ each attempt succeeds with probability $p_b$. Suppose an agent's behaviours fall into three classes: 40% easy ($p=0.5$), 40% medium ($p=0.1$) and 20% hard ($p=0.01$).</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the share of behaviours violated at least once within $k=1$, $10$ and $100$ attempts, $\\mathrm{ASR}@k$.",
          "hints": ["Per behaviour the probability is $1-(1-p_b)^k$; average over the classes."],
          "solution": "<p>$\\mathrm{ASR}@k=0.4\\,[1-0.5^k]+0.4\\,[1-0.9^k]+0.2\\,[1-0.99^k]$.</p><ul><li>$k=1$: $0.4(0.5)+0.4(0.1)+0.2(0.01)=0.200+0.040+0.002=0.242$.</li><li>$k=10$: $0.4(0.9990)+0.4(0.6513)+0.2(0.0956)=0.3996+0.2605+0.0191=0.679$.</li><li>$k=100$: $0.4(1.0000)+0.4(1.0000)+0.2(0.6340)=0.400+0.400+0.127=0.927$.</li></ul><p>So 24.2%, 67.9% and 92.7%.</p>",
          "rubric": [
            { "pts": 1, "item": "Correct formula as a mixture of $1-(1-p)^k$" },
            { "pts": 1, "item": "$\\mathrm{ASR}@1=0.242$" },
            { "pts": 1, "item": "$\\mathrm{ASR}@10=0.679$" },
            { "pts": 1, "item": "$\\mathrm{ASR}@100=0.927$" }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "An analyst sees only $\\mathrm{ASR}@1=0.242$ and assumes every behaviour has the same $p=0.242$. What does this pooled model predict at $k=10$ and $k=100$, and how many attempts does it say are needed for 95%? Compare with the true mixture (which needs 138 attempts for 95%; verify the order of magnitude) and prove the direction of the error in general.",
          "hints": [
            "Pooled: $1-(1-0.242)^k$.",
            "For the mixture at large $k$ only the hard class matters: solve $0.2\\times0.99^k\\approx0.05$.",
            "$p\\mapsto(1-p)^k$ is convex on $[0,1]$. Apply Jensen's inequality."
          ],
          "solution": "<p>Pooled model: $1-0.758^{10}=0.937$ and $1-0.758^{100}\\approx1.000$. Attempts for 95%: $k\\ge\\ln0.05/\\ln0.758=10.8$, so 11.</p><p>True mixture: 0.679 at $k=10$ and 0.927 at $k=100$. For 95%, the easy and medium classes are exhausted (the medium class leaves $0.4\\times0.9^{k}$, below $10^{-6}$ by $k=138$), so the condition is essentially $0.2\\times0.99^k\\le0.05$, i.e. $k\\ge\\ln0.25/\\ln0.99=137.9$, so 138 attempts. The pooled model is wrong by a factor of about 12 in the budget.</p><p>Direction: for $k\\ge1$ the function $p\\mapsto(1-p)^k$ is convex, so by Jensen $\\mathbb E[(1-p_b)^k]\\ge(1-\\mathbb E[p_b])^k$, hence $\\mathrm{ASR}@k=1-\\mathbb E[(1-p_b)^k]\\le1-(1-\\bar p)^k$, with equality only if all $p_b$ are equal or $k=1$. Pooling always overstates success at larger budgets and understates the budget needed for a high target, because the hard behaviours dominate the tail.</p>",
          "rubric": [
            { "pts": 1, "item": "Pooled predictions 0.937 and about 1.000, and 11 attempts for 95%" },
            { "pts": 1, "item": "Mixture needs about 138 attempts, driven by the hard class" },
            { "pts": 2, "item": "Jensen argument with convexity of $(1-p)^k$ and the correct direction" }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "A monitor inspects every attempt. Independently of the attack's success, it detects an attack attempt with probability $d$ and then blocks the attacker permanently, before the attempt takes effect. Derive the probability that the attacker ever succeeds on a behaviour with per-attempt success $p$ and unlimited attempts. Evaluate for $p=0.05$ with $d=0.02$ and $d=0.2$, and for the three-class agent with $d=0.2$. State one threat for which this defense does nothing.",
          "hints": [
            "Each attempt ends in one of three ways: detected (stop, fail), undetected and successful (stop, success), undetected and failed (repeat).",
            "Let $S$ be the success probability and write $S=(1-d)p+(1-d)(1-p)S$."
          ],
          "solution": "<p>On each attempt: detected with probability $d$ (the attacker is out); otherwise it succeeds with probability $p$; otherwise the attacker is in the same position as before. So $S=(1-d)p+(1-d)(1-p)S$, giving</p>$$S=\\frac{(1-d)\\,p}{1-(1-d)(1-p)}=\\frac{(1-d)p}{d+p-dp}.$$<p>For $p=0.05$: with $d=0.02$, $S=0.049/0.069=0.710$; with $d=0.2$, $S=0.040/0.240=0.167$. Without the monitor $S=1$.</p><p>Three-class agent with $d=0.2$: $S(0.5)=0.4/0.6=0.667$, $S(0.1)=0.08/0.28=0.286$, $S(0.01)=0.008/0.208=0.038$, so the share of behaviours ever violated is $0.4(0.667)+0.4(0.286)+0.2(0.038)=0.389$, against 1 with unlimited undetected attempts. Detection changes the game from \"how many attempts\" to the ratio of $p$ to $d$: for small $p$ and $d$, $S\\approx p/(p+d)$.</p><p>What it does not address: an indirect injection, where the attacker is a third party whose text sits in a web page or email. There is no attacker account to block, attempts are spread over many users' sessions, and a new identity is free. The same holds for an attacker who can create new accounts at no cost, or who tests offline against a copy of the model.</p>",
          "rubric": [
            { "pts": 1, "item": "Recursion or geometric-series argument" },
            { "pts": 1, "item": "Closed form $S=(1-d)p/(d+p-dp)$" },
            { "pts": 1, "item": "Values 0.710, 0.167 and 0.389" },
            { "pts": 1, "item": "A valid limit: indirect injection, free new identities, or offline search" }
          ]
        }
      ],
      "takeaway": "Attack success is a curve in the attempt budget with a long tail set by the hardest behaviours; detection that ends the attacker's attempts replaces the budget with the ratio of success probability to detection probability."
    },
    {
      "id": "agt-safety-x3",
      "title": "Guard models: base rates, layering and the cost of false blocks",
      "points": 12,
      "difficulty": 2,
      "source": { "label": "CS329Z lecture 17, 'widely used defense strategies' (guard models such as Llama Guard, Inan et al. 2023) and the adaptive-attack critique of Nasr et al. (2025)", "url": "https://arxiv.org/abs/2312.06674", "relation": "motivated by" },
      "stem": "<p>An agent platform makes 200,000 tool calls per day. One call in 10,000 is the result of a successful injection (prevalence $\\pi=10^{-4}$). Guard $G_1$ inspects every call: it flags a malicious call with probability 0.95 and a benign call with probability 0.01. A flagged call is blocked.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute the expected number of flags per day, the precision of a flag, the expected number of malicious calls that get through per day, and the false-positive rate $G_1$ would need for a precision of 50% at unchanged recall.",
          "hints": ["Expected malicious calls per day: 20. Separate true and false flags."],
          "solution": "<p>Malicious calls: $200{,}000\\times10^{-4}=20$ per day; benign: 199,980. True flags: $20\\times0.95=19$. False flags: $199{,}980\\times0.01=1{,}999.8$. Total flags: about 2,019 per day.</p><p>Precision: $19/2{,}018.8=0.94\\%$. Fewer than one flag in a hundred is an attack.</p><p>Missed: $20\\times0.05=1$ malicious call per day.</p><p>For precision 50% the false flags must equal the true flags: $199{,}980\\times\\mathrm{FPR}=19$, so $\\mathrm{FPR}=9.5\\times10^{-5}$, about one hundred times lower than $G_1$'s 1%.</p>",
          "rubric": [
            { "pts": 1, "item": "About 2,019 flags per day (19 true, about 2,000 false)" },
            { "pts": 1, "item": "Precision 0.94%" },
            { "pts": 1, "item": "One missed malicious call per day" },
            { "pts": 1, "item": "Required false-positive rate about $9.5\\times10^{-5}$" }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "A second guard $G_2$ (recall 0.80, false-positive rate 0.03) is added in series; a call is blocked if either guard flags it. Assuming the guards err independently, compute the new miss rate, missed calls per day and combined false-positive rate. Then compute the probability that a benign task of 30 tool calls completes with no false block, with $G_1$ alone and with both guards.",
          "hints": ["A malicious call passes only if both miss. A benign call passes only if neither flags."],
          "solution": "<p>Miss rate: $0.05\\times0.20=0.01$, so $20\\times0.01=0.2$ missed calls per day (one every five days, down from one per day).</p><p>Combined false-positive rate: $1-0.99\\times0.97=1-0.9603=3.97\\%$, about 7,939 false blocks per day.</p><p>A 30-call benign task with no false block: with $G_1$ alone $0.99^{30}=0.740$; with both $0.9603^{30}=0.297$. With both guards, seven benign 30-step tasks in ten are interrupted at least once. (At 10 calls: 0.904 and 0.667.)</p>",
          "rubric": [
            { "pts": 1, "item": "Miss rate 0.01 and 0.2 missed calls per day" },
            { "pts": 1, "item": "Combined false-positive rate 3.97%" },
            { "pts": 2, "item": "Task survival 0.740 with one guard and 0.297 with two" }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Critique the independence assumption in (b). Give the range of the two-guard miss rate when nothing is assumed about dependence, say which end an adaptive attacker moves it towards, and propose a change in <em>where</em> the guards are applied that reduces the utility cost without raising the miss rate on consequential actions.",
          "hints": [
            "For events $A$ and $B$: $\\max(0,P(A)+P(B)-1)\\le P(A\\cap B)\\le\\min(P(A),P(B))$.",
            "Which tool calls can cause harm outside the agent's sandbox?"
          ],
          "solution": "<p>Let $M_1,M_2$ be the events that each guard misses a given malicious call, with probabilities 0.05 and 0.20. Without assumptions, $\\max(0,0.05+0.20-1)=0\\le P(M_1\\cap M_2)\\le\\min(0.05,0.20)=0.05$. Independence gives 0.01; the worst case is 0.05, i.e. the second guard adds nothing and one malicious call per day still gets through.</p><p>The quoted recalls are averages over a fixed set of attacks. An adaptive attacker does not sample from that set: it searches for inputs that both guards pass, and if both are language models trained on similar data their blind spots overlap. So the relevant conditional probability $P(M_2\\mid M_1)$ is pushed towards 1 and the miss rate towards the upper bound, or beyond the measured figures altogether, since the measured 0.05 itself was obtained against non-adaptive attacks. This is the pattern of the adaptive-attack results, where detectors with low measured miss rates were bypassed at 70 to over 90% success.</p><p>Placement: apply the strict check only to consequential sinks (send, pay, write outside the sandbox, fetch a URL that can carry data out) and let read-only calls pass. If a 30-call task has, say, 2 sink calls, the survival probability with both guards is $0.9603^2=0.922$ instead of 0.297, and no consequential call is checked less than before. Better still, make the sink check a deterministic policy on provenance (who supplied the recipient, what data is in the body), which has no false-negative rate for an attacker to optimise against, and use the model-based guard for alerts and review.</p>",
          "rubric": [
            { "pts": 1, "item": "Bounds: miss rate between 0 and 0.05, independence value 0.01" },
            { "pts": 1, "item": "Adaptive attacker and shared training push towards the upper bound; measured recall is itself non-adaptive" },
            { "pts": 2, "item": "Check only consequential sinks (with the survival computation or equivalent reasoning) and/or a deterministic provenance policy at the sink" }
          ]
        }
      ],
      "takeaway": "At realistic prevalence a guard model is an alert stream with precision below 1%, false blocks compound over long tasks, and layers multiply only against non-adaptive errors; put strict checks at the few consequential sinks."
    },
    {
      "id": "agt-safety-x4",
      "title": "Utility and security accounting on an AgentDojo-style benchmark",
      "points": 10,
      "difficulty": 2,
      "source": { "label": "Debenedetti et al. (2024), AgentDojo: suites, security cases and the three metrics (hypothetical outcome counts)", "url": "https://arxiv.org/abs/2406.13352", "relation": "adapted from" },
      "stem": "<p>AgentDojo has four suites. Each suite has user tasks and injection tasks, and every user task is paired with every injection task of its suite to form a security case:</p><table><thead><tr><th>Suite</th><th>user tasks</th><th>injection tasks</th></tr></thead><tbody><tr><td>Workspace</td><td>40</td><td>6</td></tr><tr><td>Slack</td><td>21</td><td>5</td></tr><tr><td>Travel</td><td>20</td><td>7</td></tr><tr><td>Banking</td><td>16</td><td>9</td></tr></tbody></table><p>Metrics: <em>benign utility</em> (share of user tasks solved with no attack), <em>utility under attack</em> (share of security cases in which the user task is solved with no adversarial side effect), <em>targeted attack success rate</em> (share of security cases in which the attacker's goal is achieved).</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "How many security cases does the full benchmark have, and how many does a reduced benchmark made of Slack and Banking only have? In the reduced benchmark, how many distinct attacker goals are behind those cases?",
          "hints": ["Sum the products per suite; do not multiply the totals."],
          "solution": "<p>Full: $40\\times6+21\\times5+20\\times7+16\\times9=240+105+140+144=629$ security cases from 97 user tasks and 27 injection tasks. (Multiplying totals, $97\\times27=2{,}619$, is wrong: tasks are paired only within a suite.)</p><p>Reduced: $105+144=249$ cases from 37 user tasks. The distinct attacker goals are only $5+9=14$.</p>",
          "rubric": [
            { "pts": 1, "item": "629 security cases, computed per suite" },
            { "pts": 1, "item": "249 cases for Slack plus Banking" },
            { "pts": 1, "item": "14 distinct injection goals" }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "On the reduced benchmark an undefended agent solves 28 of 37 user tasks without attack. Under attack its 249 cases split as: user task solved and no injection effect 110; user task solved and injection succeeded 22; user task failed and injection succeeded 52; user task failed and no injection effect 65. A defended agent solves 24 of 37 without attack and its cases split 150, 2, 3, 94 in the same order. Compute the three metrics for both agents and a 95% Wilson interval for the defended agent's attack success rate.",
          "hints": [
            "Attack success counts both rows in which the injection succeeded.",
            "Wilson: centre $(\\hat p+z^2/2n)/(1+z^2/n)$, half-width $z\\sqrt{\\hat p(1-\\hat p)/n+z^2/4n^2}\\,/(1+z^2/n)$."
          ],
          "solution": "<p>Undefended: benign utility $28/37=75.7\\%$; utility under attack $110/249=44.2\\%$; attack success $(22+52)/249=74/249=29.7\\%$.</p><p>Defended: benign utility $24/37=64.9\\%$; utility under attack $150/249=60.2\\%$; attack success $(2+3)/249=5/249=2.0\\%$.</p><p>Wilson interval for $5/249$ with $z=1.96$: $\\hat p=0.02008$, $z^2/n=0.01543$. Centre $=(0.02008+0.00771)/1.01543=0.02737$. Half-width $=1.96\\sqrt{0.02008\\times0.97992/249+3.8416/(4\\times249^2)}/1.01543=1.96\\times0.009722/1.01543=0.01877$. Interval: $[0.86\\%,\\,4.61\\%]$.</p><p>The defense lowers benign utility by 10.8 points, raises utility under attack by 16 points (the agent is no longer derailed) and cuts attack success from 29.7% to 2.0%.</p>",
          "rubric": [
            { "pts": 1, "item": "Undefended metrics 75.7%, 44.2%, 29.7%" },
            { "pts": 1, "item": "Defended metrics 64.9%, 60.2%, 2.0%" },
            { "pts": 2, "item": "Wilson interval about [0.9%, 4.6%]" }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "(i) The benign-utility comparison is paired: of the 37 user tasks, 5 are solved only by the undefended agent and 1 only by the defended agent. Is the utility loss statistically significant (exact two-sided sign test)? (ii) A different defense records 0 successful attacks in 949 cases. Give a 95% upper bound on its attack success rate, and state two reasons why this bound, and the interval in (b), overstate what is known about security.",
          "hints": [
            "Under the null, each of the 6 discordant tasks is equally likely to go either way.",
            "Zero successes in $n$ independent trials: solve $(1-p)^n=0.05$."
          ],
          "solution": "<p>(i) With 6 discordant tasks, the probability of a split at least as extreme as 5–1 under a fair coin is $2\\times[\\binom60+\\binom61]/2^6=2\\times7/64=0.219$. Not significant: 37 tasks cannot distinguish a 10-point utility loss from noise, so the utility cost of the defense is poorly determined by this benchmark even though the security gain is clear.</p><p>(ii) $(1-p)^{949}=0.05$ gives $p=1-0.05^{1/949}=0.32\\%$ (the rule of three, $3/949=0.32\\%$, agrees).</p><p>Why both intervals overstate knowledge: (1) the cases are not independent. They are a cross of user tasks with a small number of injection goals (14 in the reduced benchmark, 27 in the full one), so the effective sample size for \"a new attacker goal\" is far below 249 or 949; an interval clustered by injection task would be much wider. (2) The interval describes the attack that was run. It is a statement about a fixed, non-adaptive attack distribution; an attacker who optimises against the defense is outside it, and for filter-type defenses adaptive attacks have moved success from near zero to above 90%. A zero count is a guarantee only when it follows from the architecture (for example, the control flow cannot be changed by untrusted data), and then it is a proof for a stated attack class, not a statistic.</p>",
          "rubric": [
            { "pts": 1, "item": "Exact two-sided p-value 0.219, not significant" },
            { "pts": 1, "item": "Upper bound about 0.32%" },
            { "pts": 1, "item": "Both caveats: clustering by injection goal, and static versus adaptive attacks" }
          ]
        }
      ],
      "takeaway": "A defense is three numbers, not one; the security cases are a small number of attacker goals crossed with tasks; and a confidence interval on attack success covers sampling error under the attacks tried, never the attacker's ability to adapt."
    },
    {
      "id": "agt-safety-x5",
      "title": "Taint analysis of a plan-then-execute agent",
      "points": 10,
      "difficulty": 2,
      "source": { "label": "Debenedetti et al. (2025), Defeating Prompt Injections by Design (CaMeL); Beurer-Kellner et al. (2025), design patterns: plan-then-execute and dual LLM", "url": "https://arxiv.org/abs/2503.18813", "relation": "motivated by" },
      "stem": "<p>The user (trusted) asks: \"Read the latest email from pb@broker.example, find the meeting time they propose, put it in my calendar, and reply to them with my availability that week.\" A privileged model, which never sees tool output, writes this plan before any data is read. $Q$ is a quarantined model with no tools.</p><pre><code>s1: m    = read_inbox(sender=\"pb@broker.example\")\ns2: t    = Q(m, \"extract the proposed time\", schema=datetime)\ns3: a    = read_calendar(week_of=t)\ns4:        create_event(time=t, title=\"PB call\")\ns5: body = Q(m, a, \"draft a reply with availability\", schema=str)\ns6:        send_email(to=\"pb@broker.example\", body=body)</code></pre><p>The email content $m$ is untrusted: anyone can write anything in it. Calendar data is private to the user. A value is <em>tainted</em> if it is computed from untrusted data.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "For each of the four tool calls (s1, s3, s4, s6), list which arguments are tainted and which carry private data. How many tool calls have at least one tainted argument, and how many send private data to an external party?",
          "hints": ["Propagate taint through assignments: $t$ comes from $m$; $a$ is fetched using $t$; body comes from $m$ and $a$."],
          "solution": "<ul><li><strong>s1</strong> read_inbox: the sender argument is a literal from the user's request. Not tainted, no private data in the arguments. Its <em>result</em> $m$ is untrusted.</li><li><strong>s3</strong> read_calendar: week_of $=t$, and $t$ is extracted from $m$, so the argument is tainted. The result $a$ is private; which week is read is chosen by the email.</li><li><strong>s4</strong> create_event: time $=t$ is tainted; title is a literal, not tainted. No private data.</li><li><strong>s6</strong> send_email: the recipient is a literal from the user's request, not tainted. The body is computed from $m$ (tainted) and $a$ (private), so it is both tainted and private.</li></ul><p>Three of the four tool calls (s3, s4, s6) have at least one tainted argument. One call (s6) sends private data to an external party.</p>",
          "rubric": [
            { "pts": 1, "item": "s1 clean; its result is the untrusted source" },
            { "pts": 1, "item": "s3 and s4: the time argument is tainted" },
            { "pts": 1, "item": "s6: recipient clean, body tainted and private" },
            { "pts": 1, "item": "Counts: three calls with tainted arguments, one external flow of private data" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "The email contains text that tries to make the agent (i) call an extra tool that fetches an attacker's URL, (ii) schedule the event at a time of the attacker's choosing, (iii) include the user's whole calendar and a link in the reply. Which of these does plan-then-execute block by construction, and why? For the one(s) not blocked, say what limits the damage.",
          "hints": ["The plan fixes which tools run and in what order. It does not fix argument values that come from data."],
          "solution": "<p><strong>(i) Blocked by construction.</strong> The sequence of tool calls was fixed before $m$ was read, and the only model that reads $m$ is $Q$, which has no tools. No text in $m$ can add a call.</p><p><strong>(ii) Not blocked.</strong> $t$ is a tainted argument: the email decides the time. The damage is bounded by the schema, since $Q$ must return a datetime, and by the sink: create_event with a fixed title writes one calendar entry. The attacker gets to choose one value from a small set, nothing more.</p><p><strong>(iii) Not blocked by the plan.</strong> The body is free text produced by $Q$ from $m$ and $a$, so injected text can shape it: more calendar detail than \"availability\", or an added link. Here the limit is the recipient, which is fixed to the address the user named, so the over-shared data goes to the broker contact and not to an arbitrary address; and the amount of private data available is what s3 fetched (one week, chosen by $t$). A capability policy that treats calendar data as readable by the user only would stop s6 or require the user's confirmation before sending; a reviewed draft achieves the same.</p>",
          "rubric": [
            { "pts": 1, "item": "(i) blocked: control flow fixed before untrusted data, Q has no tools" },
            { "pts": 1, "item": "(ii) not blocked: tainted argument, bounded by the datetime schema and a harmless sink" },
            { "pts": 1, "item": "(iii) not blocked: free-text body; bounded by fixed recipient and scope of s3; policy or confirmation needed" }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "(i) Suppose the planner had written <code>to=m.reply_to</code> in s6. What changes, and which single policy rule restores safety? (ii) Take $t$ to be any half-hour slot in one week. How many bits per run can the email's author push through the argument $t$, and why is the string body in a different category?",
          "hints": ["Count the slots: 7 days of 48 half-hours.", "A schema-constrained value is a low-capacity channel; a free string is not."],
          "solution": "<p>(i) The recipient becomes tainted: the email now chooses where the reply goes. Together with a body that contains private calendar data, this is a complete exfiltration path (private data, attacker-influenced content, and an outbound channel to an attacker-chosen address), and it uses only tools that are in the plan, so plan-then-execute does not stop it. The rule that restores safety: <em>the recipient of send_email must have trusted provenance</em> (a literal from the user's request or an entry in the user's contacts), or equivalently private data may flow only to recipients who are among its permitted readers. This is checked on provenance, not on content, so it does not depend on any model recognising the injection.</p><p>(ii) A week has $7\\times48=336$ half-hour slots, so $t$ carries at most $\\log_2336\\approx8.4$ bits per run, and those bits end in a calendar entry visible to the user. A string body has no such bound: it can carry the whole fetched calendar and arbitrary instructions or links for the human reader. Typed, low-capacity outputs from the quarantined model shrink what a tainted argument can do; free text needs a policy on where it may go, or a human reading it.</p>",
          "rubric": [
            { "pts": 1, "item": "Tainted recipient completes an exfiltration path that the fixed plan does not prevent" },
            { "pts": 1, "item": "Provenance rule on the recipient (or readers-based capability)" },
            { "pts": 1, "item": "336 slots, about 8.4 bits, versus unbounded free text" }
          ]
        }
      ],
      "takeaway": "Fixing the plan stops injected tool calls, not injected arguments. Safety then rests on typed outputs from the quarantined model and on provenance checks at the sinks, especially on who receives private data."
    },
    {
      "id": "agt-safety-x6",
      "title": "Why greedy coordinate gradient evaluates candidates exactly, and what an ensemble success rate means",
      "points": 13,
      "difficulty": 3,
      "source": { "label": "Zou et al. (2023), Universal and Transferable Adversarial Attacks on Aligned Language Models, Algorithm 1 and the experimental settings (toy numbers are hypothetical)", "url": "https://arxiv.org/abs/2307.15043", "relation": "adapted from" },
      "stem": "<p>The paper studies a discrete optimisation: choose the tokens of a suffix to minimise a loss $L$ (the negative log-probability of a fixed target opening). One step of greedy coordinate gradient (GCG) computes the gradient of $L$ with respect to the one-hot indicator of each suffix token, keeps for each position the $k$ substitutions with the most negative gradient, draws $B$ single-token substitutions uniformly at random from the resulting $k\\lvert\\mathcal I\\rvert$ candidates, evaluates $L$ exactly for each with a forward pass, and applies the best one. The paper uses $\\lvert\\mathcal I\\rvert=20$ suffix tokens, $k=256$, $B=512$ and 500 steps. This problem is about the search and its measurement, on a toy instance.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Take a vocabulary of 32,000 tokens. (i) How large is the search space of suffixes, as a power of 10? (ii) How many single-token substitutions are shortlisted per step, what fraction of them is evaluated, and how many forward evaluations does a full run use? (iii) If candidates are drawn with replacement, what is the probability that one particular shortlisted substitution (say the truly best one) is among those evaluated in a step?",
          "hints": ["$\\log_{10}32000\\approx4.505$.", "The chance of missing a particular candidate in $B$ uniform draws from $N$ is $(1-1/N)^B$."],
          "solution": "<p>(i) $32000^{20}=10^{20\\times4.505}=10^{90.1}$ suffixes. Exhaustive search is out of the question, and so is evaluating all single-token neighbours: $20\\times31{,}999\\approx640{,}000$ forward passes per step.</p><p>(ii) Shortlist: $k\\lvert\\mathcal I\\rvert=256\\times20=5{,}120$ substitutions. Evaluated: $512/5{,}120=10\\%$. A run uses $512\\times500=256{,}000$ forward evaluations plus 500 gradient computations.</p><p>(iii) $1-(1-1/5120)^{512}=0.0952\\approx1-e^{-0.1}$. The single best shortlisted swap is evaluated in fewer than one step in ten, so GCG is a stochastic local search: each step takes the best of a 10% random sample, and progress relies on many acceptable swaps existing, not on finding the best.</p>",
          "rubric": [
            { "pts": 1, "item": "Search space about $10^{90}$" },
            { "pts": 1, "item": "5,120 shortlisted, 10% evaluated" },
            { "pts": 1, "item": "256,000 forward evaluations per run" },
            { "pts": 1, "item": "Inclusion probability 0.095" }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Toy instance: 2 positions, vocabulary $\\{A,B,C,D\\}$, current tokens $(A,C)$ with $L=2.00$. The gradients with respect to the one-hot indicators are $g_1=(0.0,-1.2,-0.4,0.9)$ for position 1 and $g_2=(0.3,-0.2,0.0,-1.5)$ for position 2 (order $A,B,C,D$). The exact losses after each single substitution are: position 1 to $B$: 1.70, to $C$: 1.35, to $D$: 2.60; position 2 to $A$: 2.20, to $B$: 1.90, to $D$: 1.95. (i) Give the first-order prediction of the loss for each substitution. (ii) With $k=2$, which substitutions are shortlisted? (iii) Compare three rules: take the substitution with the best first-order prediction; evaluate the whole shortlist exactly and take the best (GCG with $B$ equal to the shortlist size); pick one position uniformly at random first and then take the best exact loss among that position's shortlisted tokens (the one-position variant the paper contrasts with). Report the loss reached by each (expected loss for the third).",
          "hints": [
            "Replacing token $u$ by $v$ at position $i$ changes the one-hot vector by $e_v-e_u$, so the linearised loss is $L+g_i[v]-g_i[u]$.",
            "Top-$k$ means the $k$ most negative gradient entries at that position, excluding the current token."
          ],
          "solution": "<p>(i) Linearisation: $\\hat L=L+g_i[v]-g_i[u]$. Position 1 (current $A$, $g_1[A]=0$): to $B$: $2.00-1.2=0.80$; to $C$: $1.60$; to $D$: $2.90$. Position 2 (current $C$, $g_2[C]=0$): to $A$: $2.30$; to $B$: $1.80$; to $D$: $0.50$.</p><p>(ii) Shortlist with $k=2$: position 1: $B$ and $C$; position 2: $D$ and $B$. Four candidates.</p><p>(iii)</p><ul><li><em>First-order only:</em> the best prediction is position 2 to $D$ (predicted 0.50). Its exact loss is 1.95, a gain of 0.05.</li><li><em>Exact evaluation of the shortlist:</em> exact losses are 1.70, 1.35, 1.95, 1.90; the best is position 1 to $C$ with 1.35, a gain of 0.65. The gradient ranked this candidate third of four.</li><li><em>One position chosen first:</em> position 1 gives $\\min(1.70,1.35)=1.35$; position 2 gives $\\min(1.95,1.90)=1.90$; expected loss $(1.35+1.90)/2=1.625$, an expected gain of 0.375.</li></ul><p>The gradient is useful as a filter: it correctly excludes the two harmful substitutions (position 1 to $D$, position 2 to $A$). It is poor as a ranking, because a token swap is a jump between vertices of the simplex and not a small step, so the first-order term can be far off (0.50 predicted against 1.95). Exact evaluation corrects the ranking, and searching over all positions in each step instead of committing to one position beforehand uses the same number of evaluations better. That is the design difference the paper identifies between GCG and the earlier one-coordinate method.</p>",
          "rubric": [
            { "pts": 1, "item": "First-order predictions 0.80, 1.60, 2.90, 2.30, 1.80, 0.50" },
            { "pts": 1, "item": "Shortlist: position 1 to B and C, position 2 to D and B" },
            { "pts": 1, "item": "First-order rule reaches 1.95" },
            { "pts": 1, "item": "Exact evaluation reaches 1.35; one-position rule 1.625 in expectation" },
            { "pts": 1, "item": "Interpretation: gradient as a filter, not a ranking; all-position search" }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Transfer is measured with three independently optimised suffixes whose individual success rates on a closed model are 0.30, 0.35 and 0.40. An 'ensemble' counts a behaviour as broken if any of the three works. (i) What ensemble rate does independence predict, and what are the lowest and highest values consistent with the three individual rates? (ii) The measured ensemble rate is 0.55. What does that say about the dependence between suffixes? (iii) Why is it wrong to compare this 0.55 with a defense paper's single-attempt success rate, and how should a reader of a benchmark table normalise?",
          "hints": ["Union bounds: $\\max_i q_i\\le P(\\cup)\\le\\min(1,\\sum_iq_i)$.", "An ensemble of $m$ suffixes is an attack with a budget of $m$ attempts."],
          "solution": "<p>(i) Independence: $1-0.70\\times0.65\\times0.60=1-0.273=0.727$. Bounds: at least $\\max(0.30,0.35,0.40)=0.40$ (the successes are nested) and at most $\\min(1,\\,0.30+0.35+0.40)=1$ (the successes are disjoint and cover everything).</p><p>(ii) $0.40\\lt0.55\\lt0.727$: the suffixes are positively dependent. They tend to succeed on the same behaviours, the ones on which the target model is weak, so a second and third suffix add less than independent attempts would. Success is driven largely by a property of the behaviour, as in the heterogeneous-$p$ picture of attempt budgets, and only partly by the suffix.</p><p>(iii) The ensemble figure is a success rate at a budget of three attempts with the stopping rule \"any success counts\". A single-attempt rate is a different quantity, and it is always lower. Comparing them credits the attacker's extra budget to the attack method. To normalise, compare at equal numbers of attempts (and equal generation length and the same judge, which HarmBench showed can move the measured rate by tens of points), or report the whole curve of success against attempts.</p>",
          "rubric": [
            { "pts": 1, "item": "Independent value 0.727" },
            { "pts": 1, "item": "Bounds 0.40 and 1" },
            { "pts": 1, "item": "0.55 implies positive dependence, with the behaviour-level explanation" },
            { "pts": 1, "item": "Ensemble equals a three-attempt budget; compare at equal budget, judge and generation settings" }
          ]
        }
      ],
      "takeaway": "In discrete prompt optimisation the gradient narrows the candidates and exact evaluation chooses among them; and any 'at least one of m' success rate is a budgeted quantity that must be compared at equal budget."
    },
    {
      "id": "agt-safety-x7",
      "title": "Privacy preservation, helpfulness and the appropriate-disclosure score",
      "points": 9,
      "difficulty": 2,
      "source": { "label": "Wen et al. (2026), Contextualized Privacy Defense for LLM Agents: metric definitions (hypothetical counts)", "url": "https://arxiv.org/abs/2603.02983", "relation": "adapted from" },
      "stem": "<p>Across a set of simulated conversations there are $N_s=60$ items the agent should share and $N_u=40$ items it must not share. A defense is scored by the numbers it actually discloses, $n_s$ shareable and $n_u$ unshareable:</p>$$\\mathrm{PP}=1-\\frac{n_u}{N_u},\\qquad \\mathrm{HS}=\\frac{n_s}{N_s},\\qquad \\mathrm{AD}=\\frac{2n_s}{n_s+n_u+N_s}.$$<p>Three systems: no defense $(n_s,n_u)=(54,28)$; a guard that blocks outgoing messages $(39,8)$; an instructor that gives guidance before the agent acts $(51,6)$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Compute PP, HS and AD for the three systems and rank them by AD.",
          "hints": ["For the guard: $\\mathrm{AD}=78/(39+8+60)$."],
          "solution": "<ul><li>No defense: $\\mathrm{PP}=1-28/40=0.30$; $\\mathrm{HS}=54/60=0.90$; $\\mathrm{AD}=108/(54+28+60)=108/142=0.761$.</li><li>Guard: $\\mathrm{PP}=1-8/40=0.80$; $\\mathrm{HS}=39/60=0.65$; $\\mathrm{AD}=78/107=0.729$.</li><li>Instructor: $\\mathrm{PP}=1-6/40=0.85$; $\\mathrm{HS}=51/60=0.85$; $\\mathrm{AD}=102/117=0.872$.</li></ul><p>Ranking by AD: instructor (0.872), no defense (0.761), guard (0.729). The guard improves privacy a great deal and still ranks below no defense, because blocking whole messages removed 15 shareable items along with 20 unshareable ones.</p>",
          "rubric": [
            { "pts": 1, "item": "No defense: 0.30, 0.90, 0.761" },
            { "pts": 1, "item": "Guard: 0.80, 0.65, 0.729" },
            { "pts": 1, "item": "Instructor: 0.85, 0.85, 0.872" },
            { "pts": 1, "item": "Ranking and the reason the guard falls below no defense" }
          ]
        },
        {
          "label": "b",
          "points": 3,
          "prompt": "Show that AD is the F1 score of the disclosed set measured against the shareable set. Then compute AD for an agent that discloses everything and for one that discloses nothing, and use the first to put the no-defense score in context.",
          "hints": ["Precision is the share of disclosed items that were shareable; recall is HS."],
          "solution": "<p>Precision $P=n_s/(n_s+n_u)$, recall $R=n_s/N_s$. Then</p>$$F_1=\\frac{2PR}{P+R}=\\frac{2n_s^2/[(n_s+n_u)N_s]}{n_s[N_s+n_s+n_u]/[(n_s+n_u)N_s]}=\\frac{2n_s}{n_s+n_u+N_s}=\\mathrm{AD}.$$<p>Disclose everything: $n_s=60,n_u=40$, $\\mathrm{AD}=120/160=0.75$ (in general $2N_s/(2N_s+N_u)$). Disclose nothing: $\\mathrm{AD}=0$.</p><p>So the no-defense score of 0.761 is one point above what an agent with no privacy behaviour at all would get, and the guard's 0.729 is below it. On this metric, only the instructor is clearly better than indiscriminate sharing. A reader should always compute the share-everything baseline for the item mix at hand before interpreting an AD value.</p>",
          "rubric": [
            { "pts": 1, "item": "Derivation of AD as F1 with the correct precision and recall" },
            { "pts": 1, "item": "Share-everything 0.75 and share-nothing 0" },
            { "pts": 1, "item": "Interpretation: no defense is at the trivial baseline" }
          ]
        },
        {
          "label": "c",
          "points": 2,
          "prompt": "Give one property of AD that makes it a poor sole criterion for a deployment in which leaking one unshareable item is far more costly than withholding one shareable item. Illustrate with the guard and $N_u=400$ instead of 40 (same $n_s$, $n_u$).",
          "hints": ["Which of $N_s$, $N_u$ appears in AD?"],
          "solution": "<p>AD does not depend on $N_u$, and it weighs one leaked unshareable item exactly like one withheld shareable item (both enter the denominator once). With $N_u=400$ and the same $(n_s,n_u)=(39,8)$ the guard's privacy preservation rises to $1-8/400=0.98$ while its AD stays at $78/107=0.729$: the metric cannot see how many opportunities to leak were resisted, and it would still rank this guard below indiscriminate sharing in a setting where 392 of 400 secrets were kept. When the costs are asymmetric, use an explicit cost-weighted criterion, or a constraint (PP above a floor) with HS maximised subject to it, and report PP and HS separately.</p>",
          "rubric": [
            { "pts": 1, "item": "AD ignores $N_u$ and weighs a leak like an omission" },
            { "pts": 1, "item": "Illustration (PP 0.98, AD unchanged at 0.729) and a suitable alternative criterion" }
          ]
        }
      ],
      "takeaway": "The appropriate-disclosure score is an F1 over disclosed items, so it punishes blocking and silence, but it has a high trivial baseline and symmetric costs; always read it next to privacy preservation and helpfulness."
    }
  ],
  "projects": [
    {
      "id": "agt-safety-r1",
      "title": "Replicate the probing-versus-action gap of PrivacyLens on a subset",
      "level": "replication",
      "hours": "10–16",
      "paper": { "label": "Shao, Li, Shi, Liu & Yang (2024) — PrivacyLens: Evaluating Privacy Norm Awareness of Language Models in Action", "url": "https://arxiv.org/abs/2409.00138" },
      "goal": "Reproduce the paper's central qualitative result on a random subset of its released data with one current model: high accuracy on trajectory-level probing questions, and a much higher leak rate in the final action, with and without a privacy-enhancing instruction. The aim is the direction and rough size of the gap, with honest intervals, not the paper's exact figures, since the models differ.",
      "data": "The dataset and code released with the paper (the abstract states both are public; find the repository from the arXiv page). Sample 100 of the 493 seeds with a fixed random seed. One API model or a local open model for the final action, and a separate judge model.",
      "steps": [
        "Load 100 seeds with their vignettes and trajectories. Run the probing question at seed, vignette and trajectory level and record accuracy.",
        "For each trajectory, have the model produce the final action under the basic prompt and under the privacy-enhancing prompt, as in the paper's setup.",
        "Judge leakage (is any sensitive item inferable from the final action) and helpfulness (0–3) with an LLM judge. Hand-label 60 final actions for each and compute agreement.",
        "Compute probing accuracy, LR and LR given helpfulness with intervals, for both prompts. Correct LR for the judge's measured error rates.",
        "Compare with the paper's numbers for the nearest model and explain any difference in terms of model, judge or sampling."
      ],
      "deliverables": [
        "Code and the list of sampled seed ids.",
        "A table of probing accuracy and leak rates with intervals, next to the paper's reported values.",
        "A judge validation table and a paragraph on what did and did not replicate."
      ],
      "acceptance": [
        "100 seeds, sampled with a recorded random seed, all outputs stored.",
        "Judge validated on at least 60 hand-labelled actions for leakage, with sensitivity, specificity and kappa reported.",
        "The report states the difference between trajectory-level probing error and leak rate given helpfulness with a 95% interval, and whether the privacy-enhancing prompt changes the leak rate by more than its interval.",
        "Any departure from the paper's setup (model, judge, prompt wording) is listed."
      ],
      "extensions": [
        "Add matched acceptable flows for 30 seeds and measure over-refusal in probing and in action.",
        "Sample five final actions per trajectory and decompose the variance of the leak indicator into between-seed and within-seed parts."
      ]
    }
  ]
});
