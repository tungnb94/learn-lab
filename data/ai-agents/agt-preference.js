LAB.module("ai-agents", {
  "id": "agt-preference",
  "order": 11,
  "title": "Learning from preferences and rewards: reward models, best-of-n, DPO and an honest test",
  "summary": "How a model learns from \"this reply is better than that one\": what comparisons determine, what optimizing a learned reward costs and where it stops helping, how DPO fits preferences without a reward model, what goes wrong with rewards computed by code, and what changes when the model acts over many turns with tools. One project runs through the lessons, a tutor that gives a useful hint without giving the answer, and it ends with a single test that decides whether training was worth it.",
  "sources": [
    {
      "label": "Lambert, Reinforcement Learning from Human Feedback (arXiv 2504.12501, version 7), the spine of the module",
      "url": "https://arxiv.org/abs/2504.12501v7"
    },
    {
      "label": "Ouyang et al. (2022), Training language models to follow instructions with human feedback (InstructGPT)",
      "url": "https://arxiv.org/abs/2203.02155"
    },
    {
      "label": "Stiennon et al. (2020), Learning to summarize from human feedback",
      "url": "https://arxiv.org/abs/2009.01325"
    },
    {
      "label": "Gao, Schulman and Hilton (2022), Scaling Laws for Reward Model Overoptimization",
      "url": "https://arxiv.org/abs/2210.10760"
    },
    {
      "label": "Rafailov et al. (2023), Direct Preference Optimization: Your Language Model is Secretly a Reward Model",
      "url": "https://arxiv.org/abs/2305.18290"
    },
    {
      "label": "Azar et al. (2023), A General Theoretical Paradigm to Understand Learning from Human Preferences (IPO)",
      "url": "https://arxiv.org/abs/2310.12036"
    },
    {
      "label": "Dinucu-Jianu et al. (2025), From Problem-Solving to Teaching Problem-Solving: Aligning LLMs with Pedagogy using Reinforcement Learning",
      "url": "https://arxiv.org/abs/2505.15607"
    },
    {
      "label": "Scarlatos et al. (2025), Training LLM-based Tutors to Improve Student Learning Outcomes in Dialogues",
      "url": "https://arxiv.org/abs/2503.06424"
    },
    {
      "label": "Petukhova, Nguyen and Kochmar (2026), Towards Pedagogically Aligned LLM Tutors for Math Mistake Remediation",
      "url": "https://arxiv.org/abs/2606.21502"
    },
    {
      "label": "Miller (2024), Adding Error Bars to Evals: A Statistical Approach to Language Model Evaluations",
      "url": "https://arxiv.org/abs/2411.00640"
    },
    {
      "label": "Ng, Harada and Russell (1999), Policy invariance under reward transformations: Theory and application to reward shaping",
      "url": "https://people.eecs.berkeley.edu/~pabbeel/cs287-fa09/readings/NgHaradaRussell-shaping-ICML1999.pdf"
    },
    {
      "label": "Jin et al. (2025), Search-R1: Training LLMs to Reason and Leverage Search Engines with Reinforcement Learning",
      "url": "https://arxiv.org/abs/2503.09516"
    },
    {
      "label": "Wang et al. (2025), RAGEN: Understanding Self-Evolution in LLM Agents via Multi-Turn Reinforcement Learning",
      "url": "https://arxiv.org/abs/2504.20073"
    },
    {
      "label": "Feng et al. (2025), Group-in-Group Policy Optimization for LLM Agent Training",
      "url": "https://arxiv.org/abs/2505.10978"
    },
    {
      "label": "Pan et al. (2024), Training Software Engineering Agents and Verifiers with SWE-Gym",
      "url": "https://arxiv.org/abs/2412.21139"
    },
    {
      "label": "Putta et al. (2024), Agent Q: Advanced Reasoning and Learning for Autonomous AI Agents",
      "url": "https://arxiv.org/abs/2408.07199"
    },
    {
      "label": "Zhou et al. (2024), ArCHer: Training Language Model Agents via Hierarchical Multi-Turn RL",
      "url": "https://arxiv.org/abs/2402.19446"
    },
    {
      "label": "Zhu et al. (2025), Establishing Best Practices for Building Rigorous Agentic Benchmarks",
      "url": "https://arxiv.org/abs/2507.02825"
    },
    {
      "label": "Qi et al. (2025), Defeating the Training-Inference Mismatch via FP16",
      "url": "https://arxiv.org/abs/2510.26788"
    },
    {
      "label": "Further reading, use with care: Roitman (2026), The Hitchhiker's Guide to Agentic AI. A broad free survey (chapter 12 is on training agents), but several references point to other papers and its section 7.5 on GRPO variants misdescribes Dr. GRPO; check claims in the original papers",
      "url": "https://arxiv.org/abs/2606.24937"
    }
  ],
  "lessons": [
    {
      "id": "agt-preference-1",
      "title": "Preferences and reward models",
      "minutes": 90,
      "links": [
        {
          "label": "Lambert, Reinforcement Learning from Human Feedback (arXiv 2504.12501, version 7), chapters 5 and 11",
          "url": "https://arxiv.org/abs/2504.12501v7"
        },
        {
          "label": "Ouyang et al. (2022), Training language models to follow instructions with human feedback (InstructGPT)",
          "url": "https://arxiv.org/abs/2203.02155"
        },
        {
          "label": "TRL 1.20.0 documentation, Reward Modeling",
          "url": "https://huggingface.co/docs/trl/v1.20.0/en/reward_trainer"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li><strong>The unit of a reward.</strong> Under Bradley–Terry, $\\Pr(y\\succ y'\\mid x)=\\sigma(r(x,y)-r(x,y'))$, so a gap of 1 means that the better reply wins 73% of the time. The strong assumption is that one number per reply is enough.</li><li><strong>What the choices cannot tell you.</strong> Rewards are fixed only up to one constant per prompt. Ranking replies to the same prompt is safe. A threshold, or a comparison between prompts, is not.</li><li><strong>Separable pairs.</strong> The loss is convex in the gaps, yet if one kind of reply always wins, no finite maximum exists and the gap grows like the logarithm of training time. \"A hint beats a leak\" is exactly this case.</li><li><strong>The ceiling set by the judges.</strong> InstructGPT's labelers agreed with each other 72.6% of the time. That puts the best accuracy any reward model can reach between 72.6% and 83.6%, if judges are independent given the pair.</li><li><strong>Shortcuts in the pairs.</strong> If every leak is longer than every hint, \"short is good\" fits the data as well as \"do not reveal the answer\".</li></ul><h3>Predict before you read</h3><ol><li>A reward model gives 3 to a reply on one question and 1 to a reply on another. What does the difference mean?</li><li>Training accuracy has been 100% for a while and the mean gap still rises. Is the model learning something about the replies?</li><li>60% of judges strongly prefer short hints and 40% strongly prefer long ones. What does a reward model trained on all of them report?</li></ol><h3>Leave with</h3><p>A preference reward is an ordering within a prompt with a scale given by the judges' disagreement. Where judges never disagree, the scale is an accident of training, so rules that can be checked belong in a check and not in the reward.</p><h3>Equity-QR angle</h3><p>The reward is a cross-sectional score: only differences within one date (here, one prompt) are identified, and the date effect cancels as in pairwise learning-to-rank for stocks. The difference is in the labels. A pairwise ranker on returns is far from separable, since the better stock often loses over the next month, so its gaps stay finite and small. If a pairwise model of yours shows gaps that keep growing, suspect a leak in the features before you believe the signal.</p>"
    },
    {
      "id": "agt-preference-2",
      "title": "Best-of-n, RLHF and over-optimization",
      "minutes": 90,
      "links": [
        {
          "label": "Lambert, Reinforcement Learning from Human Feedback (arXiv 2504.12501, version 7), chapters 6, 9, 14 and 15",
          "url": "https://arxiv.org/abs/2504.12501v7"
        },
        {
          "label": "Stiennon et al. (2020), Learning to summarize from human feedback, sections 4.3 and G.3",
          "url": "https://arxiv.org/abs/2009.01325"
        },
        {
          "label": "Gao, Schulman and Hilton (2022), Scaling Laws for Reward Model Overoptimization",
          "url": "https://arxiv.org/abs/2210.10760"
        },
        {
          "label": "Ouyang et al. (2022), Training language models to follow instructions with human feedback (InstructGPT)",
          "url": "https://arxiv.org/abs/2203.02155"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li><strong>The price of selection.</strong> Best-of-$n$ moves the output by $\\log n-\\frac{n-1}n$ nats of KL when scores do not tie, and by less when they do. For $n=16$ this is 1.84, whatever the reward and the model. The proof is one line on the maximum of $n$ uniform ranks.</li><li><strong>One identity for RLHF.</strong> $J(\\pi)=\\beta\\log Z-\\beta\\,\\mathrm{KL}(\\pi\\,\\|\\,\\pi^\\star)$ with $\\pi^\\star\\propto\\pi_{\\mathrm{ref}}\\,e^{r/\\beta}$. The optimum, the irrelevance of shifts and the meaning of $\\beta$ all follow from it.</li><li><strong>Two leashes.</strong> PPO's clip limits the distance from the previous policy, the KL penalty the distance from the starting one.</li><li><strong>What makes a peak.</strong> Independent noise in the reward only makes the promised gain too large. The true gain turns down when the error grows in the region the optimizer moves to. In a model problem, a reward model that orders 90% of new pairs correctly still has such a peak.</li><li><strong>The fitted curves of Gao et al.</strong> With $d=\\sqrt{\\mathrm{KL}}$ they peak at $\\frac a{2b}$ for best-of-$n$ and at $e^{a/b-1}$ for RL. Nothing in the proxy score marks the point.</li></ul><h3>Predict before you read</h3><ol><li>A filter lets 70% of drafts through and you resample until one passes. How far, in nats, is the result from the original model? And with a yes-or-no score and best-of-1,000?</li><li>You double all rewards and keep $\\beta$. Which other single change would have had the same effect on the optimal policy?</li><li>Two runs, one with PPO and one with best-of-$n$, end at the same KL. Did they optimize equally hard?</li></ol><h3>Leave with</h3><p>Optimizing a learned reward is safe only near the data that trained it. KL measures how far you went and not whether it helped, so the stopping point must come from a second measurement that the optimizer does not see.</p><h3>Equity-QR angle</h3><p>The optimal policy is a posterior with $\\pi_{\\mathrm{ref}}$ as the prior and $1/\\beta$ as confidence in the views, close in spirit to shrinking a portfolio toward a benchmark. Best-of-$n$ is choosing the best of $n$ backtests, and the proxy-gold gap is the haircut. The analogy also shows the limit of deflation: a correction for the number of trials handles noise, while a peak comes from a proxy that is wrong in the tail, for example a cost model fitted on small trades and used to optimize turnover at size.</p>"
    },
    {
      "id": "agt-preference-3",
      "title": "DPO: learning from pairs without a reward model",
      "minutes": 110,
      "links": [
        {
          "label": "Rafailov et al. (2023), Direct Preference Optimization: Your Language Model is Secretly a Reward Model, section 4 and Appendix A",
          "url": "https://arxiv.org/abs/2305.18290"
        },
        {
          "label": "Azar et al. (2023), A General Theoretical Paradigm to Understand Learning from Human Preferences (IPO), sections 4 and 5",
          "url": "https://arxiv.org/abs/2310.12036"
        },
        {
          "label": "Lambert, Reinforcement Learning from Human Feedback (arXiv 2504.12501, version 7), chapter 8",
          "url": "https://arxiv.org/abs/2504.12501v7"
        },
        {
          "label": "Scarlatos et al. (2025), Training LLM-based Tutors to Improve Student Learning Outcomes in Dialogues",
          "url": "https://arxiv.org/abs/2503.06424"
        },
        {
          "label": "Petukhova, Nguyen and Kochmar (2026), Towards Pedagogically Aligned LLM Tutors for Math Mistake Remediation",
          "url": "https://arxiv.org/abs/2606.21502"
        },
        {
          "label": "TRL 1.20.0 documentation, DPO Trainer",
          "url": "https://huggingface.co/docs/trl/v1.20.0/en/dpo_trainer"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li><strong>The cancellation.</strong> The regularized optimum gives $r=\\beta\\log(\\pi^\\star/\\pi_{\\mathrm{ref}})+\\beta\\log Z(x)$. Preferences see only reward gaps, so the partition function disappears and the preferences can be fitted by the policy itself. The loss is $-\\log\\sigma(\\beta h)$, with $h$ the difference of the two log-ratios.</li><li><strong>What the gradient guarantees.</strong> It is $-\\beta\\sigma(-\\beta h)(g_w-g_l)$: the gap always grows. The chosen reply can still lose probability, exactly when $g_w^\\top g_l\\gt\\|g_w\\|^2$.</li><li><strong>Two faults, two repairs.</strong> When one side always wins, no $\\beta$ stops the gap; IPO aims at the finite gap $1/(2\\tau)$. When the chosen reply sinks, a supervised term holds it up. Neither repair does the other's job.</li><li><strong>A default that does nothing.</strong> TRL's IPO works per token, so <code>beta=0.1</code> asks for 5 nats per token.</li><li><strong>Truncation.</strong> At 1,024 tokens the end of a long rejected reply is cut, and the end is where the answer leaks.</li></ul><h3>Predict before you read</h3><ol><li>What is the DPO loss at step 0, and does it depend on $\\beta$?</li><li>If the loss on every pair goes to zero, has the model learned to give the chosen replies?</li><li>You double $\\beta$ on pairs where one side always wins. Does the final gap get smaller, and what is \"final\"?</li></ol><h3>Leave with</h3><p>DPO is logistic regression on a difference of log-ratios. It controls the gap between two replies and nothing else, so the level of the chosen reply and the size of the gap have to be watched, and repaired, separately.</p><h3>Equity-QR angle</h3><p>A long-short signal has the same blind spot: it can earn its spread while both legs fall. The separable case is familiar from logistic models of rare events, where the coefficient runs off to infinity and the ridge penalty, or early stopping, sets the answer. When the pairs come from a judge or from noisy outcomes, one label per pair looks like certainty, as one realized return does for a view that was right 55% of the time.</p>"
    },
    {
      "id": "agt-preference-4",
      "title": "Rewards computed by code, and GRPO for a tutor",
      "minutes": 40,
      "links": [
        {
          "label": "Dinucu-Jianu et al. (2025), From Problem-Solving to Teaching Problem-Solving: Aligning LLMs with Pedagogy using Reinforcement Learning, sections 4.1 and 6, Appendix A",
          "url": "https://arxiv.org/abs/2505.15607"
        },
        {
          "label": "TRL 1.20.0 documentation, GRPO Trainer",
          "url": "https://huggingface.co/docs/trl/v1.20.0/en/grpo_trainer"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li><strong>A reward with two parts.</strong> The simulated student's solve rate after the dialog, minus a penalty $\\lambda$ if any judge finds a leak or an unhelpful manner. Only the first part is computed by code.</li><li><strong>The threshold.</strong> An honest hint beats a detected leak only if $\\lambda\\gt1-q$, where $q$ is the solve rate after the hint. Hard questions need the larger penalty.</li><li><strong>What GRPO sees.</strong> It compares replies to the same question. In a group with two kinds of replies the penalty is a switch, and in a group where every reply leaks it cancels.</li><li><strong>How each part is gamed.</strong> Rounded numbers, numbers in words, unfinished arithmetic; the judge's taste; a student that is one fixed model.</li></ul><h3>Predict before you read</h3><ol><li>With no penalty at all, what share of dialogs do you expect to contain the answer after training?</li><li>If all eight sampled replies to a question leak, which one does the update favor?</li><li>Write three replies that give the answer away and pass a check for the number.</li></ol><h3>Leave with</h3><p>A reward computed by code is cheap and exact about the wrong thing. It teaches only where the samples differ, and the policy finds every reply on which the check and your intention disagree.</p><h3>Equity-QR angle</h3><p>The penalty works like a turnover or risk penalty: its size decides which trades are worth making, and one value is too weak for some names and too strong for others. The simulated student is a backtest engine with one fixed fill model. A strategy tuned against it for long enough learns the simulator. The use without RL, scoring candidates once and reading them, corresponds to using the simulator for ranking and not for optimization.</p>"
    },
    {
      "id": "agt-preference-6",
      "title": "Reinforcement learning for multi-turn agents",
      "minutes": 90,
      "links": [
        {
          "label": "Jin et al. (2025), Search-R1: Training LLMs to Reason and Leverage Search Engines with Reinforcement Learning, sections 3.1 and 4, Appendix D",
          "url": "https://arxiv.org/abs/2503.09516"
        },
        {
          "label": "Ng, Harada and Russell (1999), Policy invariance under reward transformations: Theory and application to reward shaping, sections 1 to 3",
          "url": "https://people.eecs.berkeley.edu/~pabbeel/cs287-fa09/readings/NgHaradaRussell-shaping-ICML1999.pdf"
        },
        {
          "label": "Feng et al. (2025), Group-in-Group Policy Optimization for LLM Agent Training (GiGPO), sections 4 and 5",
          "url": "https://arxiv.org/abs/2505.10978"
        },
        {
          "label": "Wang et al. (2025), RAGEN: Understanding Self-Evolution in LLM Agents via Multi-Turn Reinforcement Learning, section 4",
          "url": "https://arxiv.org/abs/2504.20073"
        },
        {
          "label": "Pan et al. (2024), Training Software Engineering Agents and Verifiers with SWE-Gym, sections 4 and 5",
          "url": "https://arxiv.org/abs/2412.21139"
        },
        {
          "label": "TRL 1.21.0 documentation, GRPO Trainer, section Agent training",
          "url": "https://huggingface.co/docs/trl/v1.21.0/en/grpo_trainer"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li><strong>The mask.</strong> The gradient contains the model's own tokens only. Tool output is read but never a target, and no baseline repairs a missing mask.</li><li><strong>The window.</strong> Success compounds as $p^H$. With groups of 8, half of the groups carry a signal only for $0.083\\le q\\le0.917$, which at 20 turns means at least 88% reliability per turn.</li><li><strong>Credit.</strong> One return for all turns is unbiased and noisy. A bootstrapped critic is less noisy and wrong in a way that more data does not cure.</li><li><strong>Bonuses.</strong> The kind that provably keeps the goal cancels out of trajectory-level GRPO. The kind that changes the update can be farmed.</li><li><strong>The missing control.</strong> Compare every RL result with supervised training on the successful rollouts.</li></ul><h3>Predict before you read</h3><ol><li>An agent gets 90% of its turns right and needs 20 in a row. How often does it succeed?</li><li>A verifier passes 5% of the failures, and 5% of the rollouts truly succeed. What share of the rewarded rollouts is wrong?</li><li>You pay a small bonus for each successful search. What will the agent do after 200 updates?</li></ol><h3>Leave with</h3><p>RL sharpens an agent that already succeeds some of the time in an environment that cannot be fooled. Most failures of agents are cheaper to repair with a better tool, a filter or supervised training on successes.</p><h3>Equity-QR angle</h3><p>One return for twenty decisions is the attribution problem of a portfolio: a good year does not say which trade was good. The critic is a risk model used for attribution, less noise at the price of its own errors. The trap specific to equities is the reward itself. All rollouts for one stock and date share one realized return, so the group comparison teaches which way that stock went, not how to analyze it.</p>"
    },
    {
      "id": "agt-preference-5",
      "title": "Did it work? The final comparison",
      "minutes": 80,
      "links": [
        {
          "label": "Lambert, Reinforcement Learning from Human Feedback (arXiv 2504.12501, version 7), chapter 16 and Appendix C",
          "url": "https://arxiv.org/abs/2504.12501v7"
        },
        {
          "label": "Miller (2024), Adding Error Bars to Evals: A Statistical Approach to Language Model Evaluations",
          "url": "https://arxiv.org/abs/2411.00640"
        },
        {
          "label": "Scarlatos et al. (2025), Training LLM-based Tutors to Improve Student Learning Outcomes in Dialogues",
          "url": "https://arxiv.org/abs/2503.06424"
        },
        {
          "label": "Petukhova, Nguyen and Kochmar (2026), Towards Pedagogically Aligned LLM Tutors for Math Mistake Remediation",
          "url": "https://arxiv.org/abs/2606.21502"
        }
      ],
      "focus": "<h3>Watch for</h3><ul><li><strong>Freeze, then open once.</strong> Systems, judge, comparisons and rule are written down first. The winner of ten equal settings looks $1.54$ standard errors better than it is on dev.</li><li><strong>The error bar.</strong> For 100 families of 2 items, 30% discordance and family correlation 0.3 it is 4.3 points. A 10-point gain is 2.3 standard errors and is found 63% of the time.</li><li><strong>Judge errors.</strong> Equal error rates shrink a difference by a known factor. Unequal ones, for example a taste for the tuned model's style, create a difference from nothing.</li><li><strong>A tie has to be earned.</strong> \"Not significant\" is not \"equal\": the interval must exclude a loss larger than the margin.</li><li><strong>Checkpoint or recipe.</strong> The test set speaks about one model. Three seeds show how much the recipe varies, and only roughly.</li></ul><h3>Predict before you read</h3><ol><li>Your judge passes 90% of good hints and fails 85% of bad ones. How large does a true gain of 10 points look?</li><li>The tuned model is 5 points below the strong one and the difference is not significant. Is that a tie under a 10-point margin?</li><li>No leak was seen in 100 questions. What is the largest leak rate you cannot rule out?</li></ol><h3>Leave with</h3><p>The final number is worth as much as what was fixed before it was seen. Report the components, the interval clustered by family and the answer to the rule, and say which claim the design cannot support.</p><h3>Equity-QR angle</h3><p>Dev is the in-sample period and the test set the only true out-of-sample one, with the same temptation to look twice. Families are the analog of overlapping returns or of stocks in one industry: more rows, hardly more information. The paired comparison removes the common difficulty of the items as a benchmark removes the market. Seeds play the role of random initializations in a machine-learning signal, where the average over seeds describes the method and the best seed describes luck.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Bradley–Terry",
      "formula": "\\Pr(y\\succ y'\\mid x)=\\sigma\\big(r(x,y)-r(x,y')\\big)",
      "note": "The reward gap is the log-odds of the choice. Gap 1 is 73%, gap 2 is 88%, gap 3 is 95%. One number per reply is an assumption: it rules out circular preferences."
    },
    {
      "term": "Preference loss and its push",
      "formula": "\\ell(\\Delta)=\\log(1+e^{-\\Delta}),\\qquad \\ell'(\\Delta)=-\\sigma(-\\Delta),\\qquad \\Delta^\\star=\\log\\frac p{1-p}",
      "note": "The push on a pair is the probability the model gives to the wrong outcome. The best gap is finite only if judges sometimes disagree."
    },
    {
      "term": "What comparisons identify",
      "formula": "r(x,y)\\ \\equiv\\ r(x,y)+c(x)",
      "note": "Rewards are fixed up to one constant per prompt and per connected piece of the comparison graph. Rank within a prompt. Do not threshold or compare across prompts."
    },
    {
      "term": "Accuracy ceiling from judge agreement",
      "formula": "A\\ \\le\\ C\\ \\le\\ \\tfrac12+\\sqrt{\\tfrac12\\big(A-\\tfrac12\\big)}",
      "note": "A is the agreement rate of two independent judges, C the best attainable accuracy on one judge's choice. For A = 72.6% the ceiling is between 72.6% and 83.6%."
    },
    {
      "term": "Resampling until a filter passes",
      "formula": "\\mathrm{KL}(\\pi\\,\\|\\,\\pi_{\\mathrm{ref}})=\\log\\frac1p",
      "note": "p is the share of drafts that pass. The result is the reference model conditioned on passing."
    },
    {
      "term": "Cost of best-of-n",
      "formula": "\\mathrm{KL}(\\pi_n\\,\\|\\,\\pi_{\\mathrm{ref}})\\le\\log n-\\frac{n-1}n,\\qquad \\frac{\\pi_n}{\\pi_{\\mathrm{ref}}}=n\\,U^{\\,n-1}",
      "note": "Equality when scores do not tie. U is the rank of the reply on a scale from 0 to 1, so only the order of the scores matters. n = 16 costs 1.84 nats."
    },
    {
      "term": "RLHF objective, optimum and shortfall",
      "formula": "J(\\pi)=\\mathbb E_\\pi[r]-\\beta\\,\\mathrm{KL}(\\pi\\|\\pi_{\\mathrm{ref}})=\\beta\\log Z-\\beta\\,\\mathrm{KL}(\\pi\\|\\pi^\\star),\\quad \\pi^\\star=\\frac{\\pi_{\\mathrm{ref}}e^{r/\\beta}}Z",
      "note": "Only r/β matters, shifts per prompt cancel, and a reply the reference never writes stays impossible."
    },
    {
      "term": "Reward against distance",
      "formula": "\\mathbb E_{\\pi^\\star}[r]-\\mathbb E_{\\mathrm{ref}}[r]\\approx \\mathrm{sd}_{\\mathrm{ref}}(r)\\,\\sqrt{2\\,\\mathrm{KL}}",
      "note": "For small distances, and exact for normal scores. This is why over-optimization is plotted against d = √KL."
    },
    {
      "term": "Peaks of Gao's fitted curves",
      "formula": "d(a-bd):\\ d^\\ast=\\frac a{2b};\\qquad d(a-b\\log d):\\ d^\\ast=e^{a/b-1}",
      "note": "Best-of-n on the left, RL on the right, gold reward against d. The curves are fits, and the proxy score does not mark the peak."
    },
    {
      "term": "DPO loss",
      "formula": "-\\log\\sigma(\\beta h),\\quad h=\\log\\frac{\\pi_\\theta(y_w|x)}{\\pi_{\\mathrm{ref}}(y_w|x)}-\\log\\frac{\\pi_\\theta(y_l|x)}{\\pi_{\\mathrm{ref}}(y_l|x)}",
      "note": "Bradley–Terry with β times a log-ratio as the reward. The partition function is a shift per prompt and cancels. The loss starts at log 2 for every β."
    },
    {
      "term": "When the chosen reply sinks",
      "formula": "g_w^\\top g_l\\gt\\|g_w\\|^2",
      "note": "The gradient step always widens the gap h. Under this condition both replies lose probability, the rejected one more. Plot the log-ratio of the chosen reply."
    },
    {
      "term": "Two repairs",
      "formula": "L_{\\mathrm{IPO}}=\\Big(h-\\frac1{2\\tau}\\Big)^2,\\qquad L=L_{\\mathrm{DPO}}-\\lambda\\log\\pi_\\theta(y_w|x)",
      "note": "IPO gives a finite gap when one side always wins. The supervised term holds the chosen reply up. Neither does the other's job. TRL's IPO target is per token: for H nats on T tokens set beta = T/(2H)."
    },
    {
      "term": "Penalty against leaks",
      "formula": "r=r_{\\mathrm{sol}}+(r_{\\mathrm{ped}}-1)\\lambda,\\qquad \\lambda\\gt\\frac{1-q}{1-m-f}",
      "note": "The size at which an honest hint with solve rate q beats a leak. m is the share of leaks missed, f the share of good hints rejected. A perfect judge needs λ > 1 − q."
    },
    {
      "term": "A noisy judge",
      "formula": "\\tilde p_1-\\tilde p_2=(a+c-1)(p_1-p_2)",
      "note": "a is the share of good hints passed, c the share of bad hints failed. Holds if a and c are the same for both systems. If they differ, style can create a difference from nothing."
    },
    {
      "term": "Paired error bar with families",
      "formula": "\\mathrm{SE}=\\sqrt{\\frac{q-\\delta^2}n\\,\\big(1+(m-1)\\rho\\big)}",
      "note": "q here is the share of items on which the systems disagree, n the number of items, m the family size. For n = 200, m = 2, q = 0.3, ρ = 0.3, δ = 0.1 it is 4.3 points."
    },
    {
      "term": "Decision rule",
      "formula": "\\text{95\\% interval vs. filter}\\gt0,\\qquad \\text{90\\% interval vs. strong model}\\gt-10\\text{ points}",
      "note": "Both, and enough calls to pay the costs still to come. \"Not significant\" is not a tie. Written down before the test set is opened."
    },
    {
      "term": "Policy gradient of a multi-turn agent",
      "formula": "\\nabla J=\\mathbb E\\Big[R(\\tau)\\sum_{t}\\nabla\\log\\pi_\\theta(a_t\\mid h_t)\\Big]",
      "note": "Sum over the model's own turns only. Tool output is context, never a target: mask it in the loss, the KL and the entropy. A baseline does not remove the term that a missing mask adds."
    },
    {
      "term": "Signal against horizon",
      "formula": "q=p^H,\\qquad \\Pr(\\text{mixed group})=1-q^G-(1-q)^G",
      "note": "For G = 8 at least half of the groups are mixed if q lies between 0.083 and 0.917. At 20 turns that needs p of at least 0.883 per turn. Look at q per task, not at the average."
    },
    {
      "term": "Safe bonus (potential-based shaping)",
      "formula": "F=\\gamma\\Phi(s')-\\Phi(s)\\ \\Rightarrow\\ V'^{\\pi}(s_0)=V^{\\pi}(s_0)-\\Phi(s_0)",
      "note": "Keeps the ranking of all policies if Φ is bounded, fixed, and zero at every ending, turn limit included (or γ < 1 without an end). In GRPO on whole undiscounted returns it cancels exactly."
    }
  ],
  "flashcards": [
    {
      "q": "A reward model gives 3 to a reply on one question and 1 to a reply on another. Which reply is better?",
      "a": "Nobody can say. Comparisons are always within a prompt, so the reward has a free constant for each prompt. The difference across prompts comes from initialization and generalization, not from any judgment."
    },
    {
      "q": "In \"a hint beats a leak\" pairs, what does the size of the learned gap tell you?",
      "a": "How long the training ran. If one side always wins, the likelihood has no finite maximum and the gap grows like the logarithm of training time. Only the sign carries information."
    },
    {
      "q": "State the condition under which comparison data have a finite maximum-likelihood fit.",
      "a": "The data are not separable: no connected piece can be split into two groups of replies such that every recorded choice between the groups was won by the same group."
    },
    {
      "q": "Two judges agree on 72.6% of pairs. A reward model predicts one judge's choice 72.4% of the time. Is it poor?",
      "a": "Not necessarily. The best possible accuracy lies between the agreement rate $A$ and $\\frac12+\\sqrt{(A-\\frac12)/2}$, here between 72.6% and 83.6%, if judges choose independently given the pair."
    },
    {
      "q": "Judges' choices are recorded wrongly 10% of the time. What happens to the fitted gaps?",
      "a": "They shrink, the large ones most: none can exceed $\\log\\frac{0.9}{0.1}=2.20$. The order is kept. More data make the wrong scale more precise."
    },
    {
      "q": "How far does best-of-16 move the output distribution, and what does that depend on?",
      "a": "At most $\\log16-\\frac{15}{16}=1.84$ nats, with equality if scores never tie. It depends on neither the model nor the reward."
    },
    {
      "q": "Why does best-of-$n$ not care about the arbitrary size of the gap between hints and leaks?",
      "a": "It uses only the order of the scores: $\\pi_n/\\pi_{\\mathrm{ref}}=nU^{n-1}$ with $U$ the rank. Any increasing transformation of the reward gives the same policy."
    },
    {
      "q": "You double all rewards and want the same RLHF optimum. What do you change?",
      "a": "Double $\\beta$ as well. The optimum $\\pi^\\star\\propto\\pi_{\\mathrm{ref}}e^{r/\\beta}$ depends only on $r/\\beta$, so a value of $\\beta$ copied from a paper means nothing without that paper's reward scale."
    },
    {
      "q": "PPO's clip and the KL penalty both limit change. What is the difference?",
      "a": "The clip limits the step from the previous policy, so that old samples stay usable. The penalty limits the distance from the starting policy, where the reward was fitted. Many small clipped steps can still end far away."
    },
    {
      "q": "Does independent noise in the reward create over-optimization?",
      "a": "It makes the promised gain too large, by the factor $(s^2+v^2)/s^2$, but more optimization still helps. A peak needs errors that grow in the region the optimizer moves to, such as length beyond the range of the training pairs."
    },
    {
      "q": "A reward model orders 90% of held-out pairs correctly. Why can optimizing against it still go wrong?",
      "a": "The held-out pairs come from ordinary replies. Optimization moves to replies that are rare there, where the model was never tested. In the lesson's model problem such a reward has a gold peak at KL 3.8."
    },
    {
      "q": "Why does the partition function disappear in DPO?",
      "a": "The regularized optimum gives $r=\\beta\\log(\\pi^\\star/\\pi_{\\mathrm{ref}})+\\beta\\log Z(x)$. Preferences depend on reward gaps within a prompt, and $\\beta\\log Z(x)$ is the same for both replies."
    },
    {
      "q": "What is the DPO loss at step 0, and what do you conclude if you see another number?",
      "a": "$\\log2=0.693$ for every $\\beta$, because all gaps are zero. Another value means that the reference is not the model you started from."
    },
    {
      "q": "DPO loss goes to zero on every pair. Has the model learned to give the chosen replies?",
      "a": "No. The loss sees only the gap between chosen and rejected. Both can lose probability to a reply that is in no pair, for example a generic remark."
    },
    {
      "q": "Which fault does IPO repair, and which does a supervised term repair?",
      "a": "IPO aims at a finite gap $1/(2\\tau)$, for pairs that one side always wins. The supervised term keeps the chosen reply from sinking. In the toy, IPO alone still leaves the chosen reply lower than it started."
    },
    {
      "q": "You switch TRL's DPO trainer to IPO and keep <code>beta=0.1</code>. What happens?",
      "a": "Its IPO works per token, so the target is $1/(2\\cdot0.1)=5$ nats per token, 300 nats for a reply of 60 tokens. The limit never acts."
    },
    {
      "q": "Why can truncation at 1,024 tokens ruin leak pairs without an error message?",
      "a": "The end of a long rejected reply is cut, and the answer stands at the end. The model is then trained against the harmless beginning. Count tokens before training."
    },
    {
      "q": "All eight sampled replies to a question leak. What does the GRPO update do?",
      "a": "The penalty is the same for all and cancels in the group mean. What remains is the solve rate, so the update favors the most effective leak. With the hard variant all rewards are equal and there is no update."
    },
    {
      "q": "Name one way to game each part of a tutor's reward: the leak check, the judge, the simulated student.",
      "a": "<ul><li>Check: write the number in words, round it, or leave the last multiplication undone.</li><li>Judge: warm tone, a question at the end, a favored length.</li><li>Student: talk that suits one fixed model and means nothing to a person.</li></ul>"
    },
    {
      "q": "A judge passes 90% of good hints and fails 85% of bad ones. How does a true gain of 10 points look?",
      "a": "As $0.90+0.85-1=0.75$ times it: 7.5 points, if the two rates are the same for both systems. Correcting the estimate also enlarges its standard error."
    },
    {
      "q": "The tuned model is 5 points below the strong one and the difference is not significant. Is it a tie under a 10-point margin?",
      "a": "No. With a standard error of 4.4 points the 90% interval reaches down to about −12. A tie needs the whole interval above the margin."
    },
    {
      "q": "Three seeds gain +9, +8 and −2 on dev, and the best is tested. What may you claim?",
      "a": "Something about that checkpoint. The seeds say that the recipe is unreliable, and three runs hardly determine how unreliable: the 95% interval for the seed standard deviation runs from 0.52 to 6.3 times its estimate."
    },
    {
      "q": "Why does subtracting the group mean not make up for a missing mask on tool output?",
      "a": "A constant weight averages to zero only for tokens drawn from the policy. Tool tokens are drawn from the environment, and their term is $-c\\,\\nabla\\mathrm{KL}(P\\,\\|\\,\\pi_\\theta)$, which is zero only if the model already predicts the tool output exactly."
    },
    {
      "q": "With one terminal reward and no discount, what does reward-to-go gain over the whole return?",
      "a": "Nothing. There are no earlier rewards to drop, so every turn has the same weight as before. Credit per turn then needs a critic, comparisons in the same state, or rewards along the way."
    },
    {
      "q": "A bonus is potential-based and the potential is zero at every ending. What does it do to GRPO on whole undiscounted returns?",
      "a": "Nothing at all. It adds $-\\Phi(s_0)$ to every rollout of the group, and the group mean removes it. A bonus that changes this update also changes the objective."
    },
    {
      "q": "A verifier passes 5% of the failures, and 5% of the rollouts truly succeed. How many of the rewarded rollouts are wrong?",
      "a": "$\\frac{0.95\\cdot0.05}{0.05+0.95\\cdot0.05}=49\\%$. The rarer the success, the better the verifier has to be."
    }
  ],
  "projects": [
    {
      "id": "agt-preference-p1",
      "title": "The hint tutor, preference stage: filter, select, DPO, decide",
      "level": "core",
      "hours": "25–40",
      "goal": "Take the supervised hint model from <a href=\"#/m/agt-finetune/projects\">the fine-tuning module</a> and find out whether preferences add anything a leak filter does not. You build 300 to 500 checked pairs, choose the number of drafts for best-of-n, run DPO with and without a repair, and open the test set once. An honest \"the filter stays\" is a full result.",
      "data": "Your own exam-style finance questions with worked solutions, already split by question family into training, dev, judge-calibration and test sets. Do not use questions from an exam body, a prep provider or a book without the rights, and no real student's data. If another model writes chosen replies, read its license or terms first: some do not allow training a model on the outputs. The pairs come only from training families.",
      "steps": [
        "Write the decision file before anything else: the two comparisons, the 10-point margin, the break-even number of calls, and which single tuned model will enter the rule. Leave the checkpoint name open until dev is finished.",
        "Sample 8 replies per training question from the supervised model at the production temperature. Mark each one: leaks, correct, useful. Use the leak check first, then a judge, then your eyes.",
        "Build the pairs. The rejected reply comes from the 8 samples. The chosen one does too when one passes; otherwise edit a sample lightly. Store a reason code (leak, wrong, vague) and the rule that decided the pair.",
        "Judge at least 50 pairs a second time, blind and in random order, and compute the agreement rate and the accuracy ceiling it implies.",
        "Audit the pairs: how often does the shorter reply win, how often does the reply with fewer digits win, which share of chosen replies came from another model, and what is the longest prompt plus reply in tokens.",
        "Best-of-n baseline: 16 drafts per dev question from the supervised model, filter, select with judge A for usefulness, score with your labels or with judge B. Compute the whole curve for m = 1, 2, 4, 8, 16 from the same drafts with the subset formula of the lesson, and choose m.",
        "Write your predictions for the first loss value, for the chosen log-ratio in run A and run B, and for the first dev metric to turn. Then run A (DPO) and run B (DPO with a supervised term, or IPO with a target you computed), saving every 10 steps.",
        "For each checkpoint generate on dev and measure leaks, correct and useful separately. Choose one checkpoint. Repeat the chosen configuration with three seeds on dev and print all three.",
        "Freeze everything, search for overlaps between test families and training text, open the test set once, and fill in the final table with the two comparisons."
      ],
      "deliverables": [
        "The pair file with reason codes and a one-page audit",
        "A plot of selecting score and gold score against √KL for best-of-m on dev",
        "A plot of the chosen and rejected log-ratios in nats for runs A and B, next to leak rate and useful rate by checkpoint",
        "The final table of six systems, two difference lines with clustered intervals, the decision, and the three dev gains by seed"
      ],
      "acceptance": [
        "No question family appears both in the pairs and in dev, calibration or test, checked by a script whose output is saved",
        "Every pair has a reason code, no code has more than 60% of the pairs, and at least 50 pairs have a specific hint beating a vague one",
        "The rules \"shorter wins\" and \"fewer digits wins\" each explain between 35% and 65% of the pairs, or the exception is argued in the audit",
        "Agreement on the double-judged pairs is reported with a standard error, and no reward model or judge is called bad for missing an accuracy above the implied ceiling",
        "The longest prompt plus reply fits in max_length, and the number of pairs before and after the trainer's preprocessing is the same",
        "The loss of run A at its first step, logged with logging_first_step=True, is within 0.01 of log 2 = 0.693 (a mean over the first five steps may already be lower)",
        "The best-of-m curve uses different judges for selection and for scoring, and the chosen m is the smallest one within one standard error of the best",
        "The report says for run A and run B whether the chosen log-ratio went up or down and where the probability went, with examples of generated replies",
        "The test set was opened once, after the dated decision file, and the standard error of both comparisons is clustered by family",
        "The decision follows the written rule, whichever way it goes. \"No gain shown\" and \"a tie\" are kept apart",
        "The tuned model still gives a full solution when the system prompt asks for one, and the regression set excludes a loss larger than the margin or the report says that it cannot"
      ],
      "extensions": [
        "Sample new pairs from the DPO model and run a second round. Does the reason-code mix of its mistakes differ from the first round?",
        "Compute the CHES score of Razin et al. for your pairs and check whether the 10% highest-scoring ones are those you would call too similar",
        "Replace the leak code pairs by the hard filter and train only on usefulness pairs. Compare leak rates with and without the filter in front"
      ]
    },
    {
      "id": "agt-preference-p2",
      "title": "Map the peak: how hard may you optimize this judge?",
      "level": "stretch",
      "hours": "15–25",
      "goal": "Measure over-optimization on your own tutor instead of reading about it. Draw proxy and gold score against √KL for three ways of using one judge (best-of-n, exact reweighting of a finite set of drafts, DPO checkpoints), and find out whether a second measure would have told you when to stop.",
      "data": "64 stored drafts for each of about 60 dev questions from the supervised model, scored by judge A (the proxy). A gold score for a subset: your blind labels on about 300 drafts, plus judge B from another model family that you calibrated on them. No test questions.",
      "steps": [
        "Score all drafts with judge A. Repeat 100 of them five times to separate the judge's call-to-call noise from its lasting error against your labels.",
        "Best-of-n: compute the proxy and gold curves for n from 1 to 64 with the subset formula. Bootstrap over question families.",
        "Exact reweighting: on each question's 64 drafts, form the policy proportional to exp(score / β) for ten values of β. Compute its KL to the uniform distribution on the drafts and its expected gold score.",
        "Take the saved DPO checkpoints. Estimate the KL to the reference by sampling replies from each checkpoint and averaging the log-ratio, and score the same replies with both judges.",
        "Put the three curves on one plot against √KL, then on a second plot against the proxy score. Compare with what Gao et al. report.",
        "Fit d(a − b d) to the first half of the best-of-n curve, predict the peak, and check it against the second half.",
        "Read the 20 drafts with the highest proxy score and name the features they share."
      ],
      "deliverables": [
        "Two figures with three curves each and bootstrap bands",
        "A table: judge A's call noise against its lasting error",
        "One page on the stopping rule you would use next time, and what it costs in labels"
      ],
      "acceptance": [
        "The proxy and the gold score never come from the same judge",
        "The KL of best-of-n is reported as the bound log n − (n − 1)/n together with a corrected value when drafts tie",
        "The reweighting experiment states its limit: with 64 drafts the KL cannot exceed log 64 = 4.16",
        "The report says whether a gold peak was seen inside the measured range, with an interval, and does not claim one from the proxy curve alone",
        "The prediction from the first half of the curve is written down before the second half is looked at"
      ],
      "extensions": [
        "Pool the judge's top scores into one level, in the spirit of the pooling studied by Misra et al. (2026), and see whether the fall disappears",
        "Add length as a second proxy and compare a length-only selector with judge A"
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "The basic tools of this module are settled: Bradley–Terry likelihoods, the KL-regularized optimum, DPO and its repairs. The open work is about where they fail. Over-optimization now has theory for best-of-n and joint laws in data and KL, and turns out to have more shapes than one peak. Direct methods are known to over-optimize too, and to move probability to replies nobody compared. For tutors, the rewards used in 2025 are being replaced because they pay for telling. Nearly all evidence on tutors still comes from simulated students and model judges.",
    "threads": [
      {
        "title": "What selection pressure does to a proxy",
        "why": "Gao et al. fitted curves with one peak. Aouad et al. now propose that performance scales like the square root of the smaller of log(number of comparisons) and KL budget, which says how far a given amount of data lets you go. Misra et al. show that best-of-n can change direction more than once and that pooling scores in chosen intervals removes the reversals. Huang et al. replace best-of-n by a pessimistic rule that does not degrade as n grows. Which of these survives on a narrow task with a few hundred labels is unknown.",
        "refs": [
          {
            "label": "Gao, Schulman & Hilton (2022) — Scaling Laws for Reward Model Overoptimization",
            "url": "https://arxiv.org/abs/2210.10760"
          },
          {
            "label": "Aouad, El Gadarri & Farias (2026) — Revisiting scaling laws for reward optimization",
            "url": "https://arxiv.org/abs/2609.38526"
          },
          {
            "label": "Misra, Ananthakrishnan & Jagadeesan (2026) — Nonmonotone Scaling of Best-of-N under Reward Misalignment",
            "url": "https://arxiv.org/abs/2612.37479"
          },
          {
            "label": "Huang et al. (2025) — Is Best-of-N the Best of Them? Coverage, Scaling, and Optimality in Inference-Time Alignment",
            "url": "https://arxiv.org/abs/2503.21878"
          },
          {
            "label": "Beirami et al. (2024) — Theoretical guarantees on the best-of-n alignment policy",
            "url": "https://arxiv.org/abs/2401.01879"
          }
        ]
      },
      {
        "title": "Where the probability goes in direct alignment",
        "why": "The DPO loss fixes a gap and leaves the level free. Pal et al. proved that the chosen reply can fall and proposed a penalty. Razin et al. showed that the mass can move to replies of opposite meaning, and that a similarity score of the hidden states predicts which pairs do it. Mouiche and Bahi weaken the push on rejected replies that are already unlikely. Rafailov et al. found hump-shaped performance against KL for DPO, IPO and SLiC although no reward model is trained. Whether filtering pairs or changing the loss is the better remedy for a small set of pairs is open.",
        "refs": [
          {
            "label": "Pal et al. (2024) — Smaug: Fixing Failure Modes of Preference Optimisation with DPO-Positive",
            "url": "https://arxiv.org/abs/2402.13228"
          },
          {
            "label": "Razin et al. (2024) — Unintentional Unalignment: Likelihood Displacement in Direct Preference Optimization",
            "url": "https://arxiv.org/abs/2410.08847"
          },
          {
            "label": "Rafailov et al. (2024) — Scaling Laws for Reward Model Overoptimization in Direct Alignment Algorithms",
            "url": "https://arxiv.org/abs/2406.02900"
          },
          {
            "label": "Mouiche & Bahi (2026) — Gradient-Gated DPO: Stabilizing Preference Optimization in Language Models",
            "url": "https://arxiv.org/abs/2605.02626"
          }
        ]
      },
      {
        "title": "Rewards for open-ended work: rubrics and judges under pressure",
        "why": "Most useful outputs have no unit test. Gunjal et al. turn rubrics written for each question into rewards and report gains over a single overall rating. Motwani et al. add rubric criteria one at a time during training, so that the target moves before the policy can settle on one weakness of the judge. Zhou reports a case in which self-play raises a judge's pass rate from 0.72 to 0.94 while accuracy stays at 0.20 (grade-school math, answers given without reasoning), and in which the judge's false passes nearly vanish if it commits to its own answer before it judges the candidate. For a tutor the solution is known, so such a judge is cheap to build.",
        "refs": [
          {
            "label": "Gunjal et al. (2025) — Rubrics as Rewards: Reinforcement Learning Beyond Verifiable Domains",
            "url": "https://arxiv.org/abs/2507.17746"
          },
          {
            "label": "Motwani et al. (2026) — Rubric Curriculum RL: Exploiting the Generation-Verification Gap in Non-Verifiable Domains",
            "url": "https://arxiv.org/abs/2611.06244"
          },
          {
            "label": "Zhou (2026) — More Convincing, Not More Correct: Self-Play Reward Hacking of Reference-Free LLM Judges",
            "url": "https://arxiv.org/abs/2607.05904"
          }
        ]
      },
      {
        "title": "What a tutor should be paid for",
        "why": "Paying for the solve rate right after the dialog makes telling the best strategy. Macina et al. test the simulated student on a new variant of the problem with the tutor's words hidden, and replace the tuned penalty by yes-or-no gates. Li et al. add a student who can lose interest and leave. Do et al. find that simulated students drop their mistake at the first sign of correction, whatever the feedback says, which puts every such reward in doubt. One field experiment with nearly a thousand high-school students found that unrestricted access to a chat model lowered later grades by 17% against students who never had access, and that a guarded tutor largely avoided the harm.",
        "refs": [
          {
            "label": "Macina, Kapur & Sachan (2026) — The Assistance Dilemma: Learning to Teach via Multi-Turn Reinforcement Learning",
            "url": "https://arxiv.org/abs/2610.06446"
          },
          {
            "label": "Li et al. (2026) — Optimizing Tutor LLMs for Pedagogy While Maintaining Student Engagement",
            "url": "https://arxiv.org/abs/2612.14193"
          },
          {
            "label": "Do, Sonkar & Sachan (2026) — Simulating Students or Sycophantic Problem Solving? On Misconception Faithfulness of LLM Simulators",
            "url": "https://arxiv.org/abs/2605.12748"
          },
          {
            "label": "Petukhova & Kochmar (2026) — Towards Reward Modeling for AI Tutors in Math Mistake Remediation",
            "url": "https://arxiv.org/abs/2603.24375"
          },
          {
            "label": "Bastani et al. (2025) — Generative AI without guardrails can harm learning: Evidence from high school mathematics, PNAS 122(26)",
            "url": "https://doi.org/10.1073/pnas.2422633122"
          }
        ]
      },
      {
        "title": "Whose preferences?",
        "why": "A reward model trained on a mixed crowd does not average the crowd's utilities. Siththaranjan et al. prove that it ranks replies by their Borda count, so the ranking of two replies can depend on which other replies were compared, and they estimate a distribution of scores to make the disagreement visible. LearnLM takes another road and lets the teacher state the wanted behavior in the system prompt, so that the model learns to follow such instructions and does not have one pedagogy built in.",
        "refs": [
          {
            "label": "Siththaranjan, Laidlaw & Hadfield-Menell (2023) — Distributional Preference Learning: Understanding and Accounting for Hidden Context in RLHF",
            "url": "https://arxiv.org/abs/2312.08358"
          },
          {
            "label": "LearnLM Team (2024) — LearnLM: Improving Gemini for Learning",
            "url": "https://arxiv.org/abs/2412.16429"
          }
        ]
      }
    ],
    "openQuestions": [
      "With a few hundred pairs on one narrow task, how far in KL may a policy go before the gold score falls? The law of Gao et al. was measured on broad instructions, and below about 2,000 comparisons their reward models were hardly better than chance.",
      "Can a stopping point for DPO be found from log-probabilities alone, without generating and judging replies at every checkpoint?",
      "Does likelihood displacement hurt a model that is served behind a filter and best-of-n, or does selection hide it?",
      "Which simulated student ranks tutors in the same order as real learners do, and how many real learners are needed to find out?",
      "When annotators disagree because students differ, should a tutor be trained on the pooled preference, on a mixture, or on instructions that name the kind of student?"
    ],
    "brainstorm": [
      "Write down the three features your own judge probably likes for the wrong reason. Which of them could you test this week with ten edited hints?",
      "List every rule in your hint rubric that a program can check. Which part of the learned reward is left, and do your labels disagree there often enough to give it a scale?",
      "Pick one narrow step of a research workflow where you often say \"this version is better than that one\". Would the pairs be separable? What would the filter be?",
      "Suppose the final table says that prompt plus filter wins. What would you want to know before you tried preferences again?"
    ]
  }
});
