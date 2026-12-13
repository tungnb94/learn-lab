LAB.extend("agt-foundations", {
  "questions": [
    {
      "id": "agt-foundations-q1",
      "type": "critique",
      "difficulty": 3,
      "prompt": "<p>A preprint introduces a tree-structured self-debugging agent and reports 93.3% on HumanEval against 89.6% for a single GPT-4 call. The abstract concludes that the result “establishes the value of tree-structured self-debugging”. From the paper you can also read: the benchmark has 164 problems, the agent was run once, its total cost was about 3.3 times that of the single call, the example tests in each problem statement were executed inside the agent loop, and three problems without example tests were dropped.</p><ol><li>List every reason the headline comparison does not support the conclusion. Separate statistical reasons from design reasons.</li><li>Specify the two cheapest additional experiments that would make the claim testable, and state what outcome of each would refute it.</li><li>The authors reply that cost is irrelevant because model prices fall every year. For which reader is that reply right, and for which is it wrong?</li></ol>",
      "whyItMatters": "Most agent papers you will read report a single accuracy number. Knowing which controls are missing tells you how much of a reported gain to believe before you spend a week reproducing it.",
      "hints": [
        "What does a 3.7-point gap look like next to the binomial standard error on 164 problems, and what does one run tell you about run-to-run variance?",
        "Kapoor et al. built baselines that use the same example tests with no architecture at all: retry, warming, escalation. What would they score here, and at what cost?",
        "Kapoor et al. distinguish model evaluation, where a proxy for cost is acceptable, from downstream evaluation, where dollars and token counts matter."
      ],
      "keyPoints": [
        "Statistical: with 164 problems the standard error of an accuracy near 0.93 is about 2 percentage points, so a 3.7-point difference between independent estimates is within noise. One run gives no estimate of run-to-run variance. Kapoor et al. ran each agent five times and found that some published scores exceeded the maximum of their reproduction runs. A paired analysis per problem would be sharper, and it is not reported.",
        "Design: the agent uses the example tests as a verifier, and the single call does not. Any procedure that resamples until the tests pass gains accuracy, so the control must have the same information: retry or warming with the same tests. In Kapoor et al.'s table those baselines reach about the same accuracy as the best agents at lower cost.",
        "Comparability: dropping the three problems without example tests changes the denominator, and other papers handled them differently, so the number is not comparable across papers. The same example tests are public, so nothing here is held out.",
        "Cost: accuracy must be read on a cost–accuracy plot. The claim that the architecture adds value means lying above the convex frontier formed by the simple baselines, not above a single cheaper point.",
        "Experiments: (i) retry and warming baselines with the same model, tests and five runs: if their mean accuracy is within the interval of the agent's and their cost is lower, the claim fails. (ii) five runs of the agent with intervals and a per-problem paired test against the baseline.",
        "The reply about prices is reasonable for model evaluation, where the research question is about capability and a cost proxy can stand in, and wrong for downstream evaluation, where a developer chooses a system to deploy and pays today's price. Even for researchers, uncontrolled cost confounds the attribution of the gain."
      ],
      "followUps": [
        "How many problems would the benchmark need for a 3.7-point gap at this accuracy level to be significant at the 5% level with independent samples, and how much does pairing help if 85% of problems are solved by both systems?",
        "Design a reporting standard for cost that survives a price change: which raw quantities must be published?"
      ],
      "source": {
        "label": "Kapoor et al., AI Agents That Matter, §2 (cost-controlled evaluation) and §6 (standardization)",
        "url": "https://arxiv.org/abs/2407.01502",
        "relation": "adapted from"
      }
    },
    {
      "id": "agt-foundations-q2",
      "type": "debate",
      "difficulty": 3,
      "prompt": "<p>Will better models make the scaffolding around them unnecessary? Zaharia et al. argue that state-of-the-art results increasingly come from compound systems and that this will remain true as models improve. Sutton's essay argues that across the history of AI, methods that build in human knowledge of the domain were overtaken by general methods that scale with computation. Schluntz and Zhang advise builders to use the simplest design that works and to add agentic complexity only when it pays.</p><ol><li>State each position in a form that could be refuted by data, and say what data.</li><li>Sort the components of a typical agent harness (retrieval over private data, tool execution, a verifier that runs tests, a hand-written plan-then-act prompt, a multi-agent role structure, access control) into those the scaling argument predicts will disappear and those it does not touch. Justify each.</li><li>Sampling many candidates and testing them is a system-level technique. Is it an instance of the bitter lesson or a counterexample to it?</li><li>Take a position for a three-year horizon on one concrete product: a research assistant that answers questions from company filings.</li></ol>",
      "whyItMatters": "It decides where you put engineering effort: into scaffolds that the next model release may absorb, or into the parts of the system that stay yours whatever the model does.",
      "hints": [
        "Separate what a model cannot have by construction (fresh or private data, the ability to execute code, permissions) from what it lacks today (planning skill, self-checking).",
        "Sutton names two general methods that scale: search and learning. Which harness components are search?",
        "Kapoor et al. found that simple baselines matched complex agent architectures on HumanEval. Which side does that evidence support?"
      ],
      "keyPoints": [
        "Refutable forms. Compound systems: for a fixed budget, the best system built on model generation g beats the bare model of generation g+1 on tasks of interest. Bitter lesson: the accuracy gain of a given hand-designed scaffold over the bare model shrinks with each model generation. Simplicity: on a cost–accuracy plot, most complex architectures lie on or below the frontier of simple baselines.",
        "Components that scaling does not remove: retrieval over data the model was not trained on, tool execution, access control and verifiers that touch ground truth. These supply information or actions, not reasoning. Zaharia et al. list exactly these reasons: dynamic data, control and trust, and different cost targets.",
        "Components at risk: prompt-encoded reasoning procedures, fixed plan-then-act decompositions and role structures that encode how a human would organise the work. These build in human knowledge about how to think, the category Sutton's essay says gets overtaken.",
        "Sample-and-test is search plus a verifier, so it is consistent with the bitter lesson: it converts compute into accuracy without domain knowledge. The disagreement between the two texts is therefore narrower than it looks: it is about hand-built structure, not about systems as such.",
        "A defended position for the filings assistant names what stays (retrieval with entitlements, numeric checks against structured data, citation of sources, cost routing) and what is expected to be absorbed (elaborate reasoning prompts), and says how the claim will be checked at each model upgrade: rerun the ablation of each scaffold component."
      ],
      "followUps": [
        "Design the ablation you would rerun at every model release to detect which harness components have stopped paying for themselves.",
        "Does the answer change if inference cost per token falls 10-fold while latency does not?"
      ],
      "source": {
        "label": "Zaharia et al. (2024), The Shift from Models to Compound AI Systems",
        "url": "https://bair.berkeley.edu/blog/2024/02/18/compound-ai-systems/",
        "relation": "motivated by"
      },
      "sides": [
        {
          "position": "System design is the faster lever and stays one: compound systems give gains that training alone does not, and they supply fresh data, control and flexible cost. They will remain a leading paradigm as models improve.",
          "refs": [
            {
              "label": "Zaharia et al. (2024) — The Shift from Models to Compound AI Systems (BAIR blog)",
              "url": "https://bair.berkeley.edu/blog/2024/02/18/compound-ai-systems/"
            }
          ]
        },
        {
          "position": "General methods that scale with computation (search and learning) end up beating methods that encode human knowledge of the domain. Hand-built structure helps in the short run and plateaus.",
          "refs": [
            {
              "label": "Sutton (2019) — The Bitter Lesson",
              "url": "http://www.incompleteideas.net/IncIdeas/BitterLesson.html"
            }
          ]
        },
        {
          "position": "Use the simplest design that works. Workflows suit well-defined tasks and agents suit open-ended ones, and added complexity has to earn its cost. Empirically, simple baselines often match complex agent architectures once cost is controlled.",
          "refs": [
            {
              "label": "Schluntz & Zhang (2024) — Building Effective AI Agents",
              "url": "https://www.anthropic.com/engineering/building-effective-agents"
            },
            {
              "label": "Kapoor, Stroebl, Siegel, Nadgir & Narayanan (2024) — AI Agents That Matter",
              "url": "https://arxiv.org/abs/2407.01502"
            }
          ]
        }
      ]
    },
    {
      "id": "agt-foundations-q3",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>Vaswani et al. scale the attention scores by $1/\\sqrt{d_k}$ and justify it in one sentence. Make the argument precise, then push it to long contexts.</p><ol><li>Let the components of $q$ and $k$ be independent with mean 0 and variance 1. Derive the mean and variance of $q^\\top k$.</li><li>Write the Jacobian of the softmax, $\\partial p_i/\\partial z_j$, and show it tends to zero as $p$ approaches a one-hot vector. Explain why unscaled scores in dimension $d_k=64$ put a randomly initialised head close to that regime when there are many keys.</li><li>Now a trained head. Suppose the scores of all $n$ keys lie in an interval of width $2B$. Derive the largest weight a single key can receive, and the score gap needed for one key to hold at least half of the attention among $n$ keys.</li><li>Use the result of part 3 to give a mechanistic reading of the statement in the context-engineering post that every token added to the context draws down an attention budget. State what the argument does not prove.</li></ol>",
      "whyItMatters": "The same softmax that makes attention trainable makes it dilute over long contexts. This is one concrete mechanism behind the degradation of long-context accuracy that harness design has to work around.",
      "hints": [
        "$\\operatorname{Var}(q^\\top k)=\\sum_i\\operatorname{Var}(q_ik_i)$, and $\\mathbb{E}[q_i^2k_i^2]=1$.",
        "$\\partial p_i/\\partial z_j=p_i(\\delta_{ij}-p_j)$. The largest of $n$ independent Gaussian scores with standard deviation $\\sigma$ sits near $\\sigma\\sqrt{2\\ln n}$.",
        "Put the favoured key at the top of the interval and the other $n-1$ keys at the bottom. Its weight is $1/(1+(n-1)e^{-2B})$."
      ],
      "keyPoints": [
        "Mean 0 and variance $d_k$, so the standard deviation of raw scores is $\\sqrt{d_k}$ (8 for $d_k=64$), and division by $\\sqrt{d_k}$ restores unit variance.",
        "Jacobian $p_i(\\delta_{ij}-p_j)$: every entry is at most $\\max(p_i(1-p_i),p_ip_j)$, which vanishes as $p$ becomes one-hot. With scores of standard deviation 8, the gap between the largest and the typical score among many keys is several tens of nats, so the softmax is saturated at initialisation and gradients through it are tiny.",
        "With scores confined to width $2B$, the maximal single weight is $1/(1+(n-1)e^{-2B})$. Holding at least half the mass needs a gap of at least $\\ln(n-1)$: 6.9 nats at $n=1000$, 11.5 at $n=10^5$. With $B=4$ the bound on the weight is 0.75 at $n=1000$ and 0.03 at $n=10^5$.",
        "Reading: for a head with a bounded score range, adding tokens lowers the mass available to the relevant one unless the model widens the score gap logarithmically in $n$. Irrelevant but similar tokens (distractors) sit near the top of the range and are the costly ones. This is a mechanism for dilution, consistent with gradual degradation.",
        "Limits: it is a single-head, single-layer bound. Real models can sharpen with large norms, use many heads and layers, and were trained on fewer long sequences, which the post gives as a separate cause. The argument does not predict the size of any benchmark effect."
      ],
      "followUps": [
        "Layer normalisation bounds the norm of the residual stream. What does that imply for $B$, and through which parameters can a head still increase its score gap?",
        "Repeat part 3 for $m$ relevant tokens among $n$: how does the required gap change, and why are aggregation tasks harder than single lookups?"
      ],
      "source": {
        "label": "Vaswani et al. (2017), Attention Is All You Need, §3.2.1 and its footnote on dot-product variance",
        "url": "https://arxiv.org/abs/1706.03762",
        "relation": "adapted from"
      }
    },
    {
      "id": "agt-foundations-q4",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>An agent is at turn 30 of a session. Its context is, in order: system prompt (2k tokens), tool schemas (4k), the user task (0.5k), then 29 blocks of 2k tokens each (model output and tool result). The provider caches prefixes: cached input is billed at 10% of the normal input price and newly cached input at 125%. For each change below, predict before computing which share of the 64.5k-token context is read from cache on the next call, and rank the changes by cost.</p><ol><li>Append the next tool result (the normal case).</li><li>The system prompt contains the current time to the second.</li><li>The harness serialises the tool schemas from a dictionary whose key order is not stable between calls.</li><li>The harness deletes the five blocks of turns 10 to 14 (10k tokens) to save space.</li><li>The harness compacts: it replaces all 29 blocks by a 4k-token summary.</li></ol><p>Then answer: for change 4, how many further turns are needed before the deletion has paid for itself, and what does that say about when to clear old tool results?</p>",
      "whyItMatters": "Cache behaviour is invisible in the transcript and dominates the bill. Harness choices that look harmless (a timestamp, a re-serialised schema) can multiply cost several times.",
      "hints": [
        "A cached entry for a token is valid only if every token before it is unchanged.",
        "Find the first changed position for each case. Everything before it is a cache hit and everything after it is rewritten.",
        "For the deletion: one-time cost is rewriting what follows the deleted block at the write price instead of reading it at the cached price. The saving per later turn is the deleted tokens times the cached-read price."
      ],
      "keyPoints": [
        "The rule: the reusable part is the longest unchanged prefix. Case 1: everything already cached is reused, and only the new block is written. Cases 2 and 3: the first change is inside the first 6k tokens, so nothing useful after it is reused, on every turn. These are the expensive ones because they repeat.",
        "Case 4: the 6.5k of fixed prefix plus the 9 blocks before turn 10 are reused (24.5k tokens). The 30k tokens after the deleted blocks are rewritten once. Case 5: only the 6.5k fixed prefix is reused, and the summary is written once. Both are one-off costs.",
        "Ranking by cost over the remaining session: 2 and 3 are worst (a full rewrite every turn, more expensive than no caching at all at the 125% write price), then 5 and 4 (one rewrite), then 1.",
        "Break-even for case 4 (10k tokens deleted, 30k tokens after them) at an input price $c$: one-off extra cost $30\\text{k}\\times(1.25-0.10)c$, saving $10\\text{k}\\times0.10c$ per turn, so about 35 turns. Clearing pays in dollars only if the session will run long or if the cleared block is near the end. Its main benefits are staying inside the window and lower context rot.",
        "Design consequences: put stable content first (system prompt, tools, reference documents) and volatile content last, serialise deterministically, never put changing values at the top, and batch deletions with compaction so the cache is broken once."
      ],
      "followUps": [
        "Where would you put a document that is re-fetched every 10 turns with small changes?",
        "Caches expire after a period of inactivity. How does a slow human-in-the-loop approval step change the accounting?"
      ],
      "source": {
        "label": "CS329Z lecture 2 (KV cache, compaction) and Rajasekaran et al. (2025), Effective Context Engineering for AI Agents",
        "url": "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents",
        "relation": "motivated by"
      }
    },
    {
      "id": "agt-foundations-q5",
      "type": "design",
      "difficulty": 3,
      "prompt": "<p>Design the context policy for a research agent that answers analyst questions over public company filings. A typical question needs three to six annual reports of 80k to 150k tokens each, a session lasts up to 60 turns, the model has a 200k-token window, and answers must cite page-level sources. Specify:</p><ol><li>What is in the window at turn 1, in what order, and why that order.</li><li>How filings enter the context: loaded whole, retrieved in passages before the call, or explored by the agent with tools. Give the rule that decides.</li><li>A token budget per category (instructions, tools, documents, history, notes) and the trigger and content of compaction.</li><li>Whether sub-agents are used, what they receive and what they return.</li><li>The evaluation: which measurements would make you change the policy.</li></ol>",
      "whyItMatters": "Context policy is the part of an agent you design entirely yourself, and it sets cost, latency and accuracy together. Filings are a good test because they are long, repetitive and numerically dense.",
      "hints": [
        "Six filings do not fit. Even two filings leave little room, and accuracy over a nearly full window is worse than over a focused one.",
        "The context-engineering post describes three long-horizon techniques (compaction, structured notes, sub-agents) and a hybrid of up-front and just-in-time retrieval.",
        "Decide what has to survive compaction for the final answer to be citable: figures with units, period, filing and page."
      ],
      "keyPoints": [
        "Order: stable content first (instructions, tool schemas, a compact index of the available filings with section offsets), volatile content last (history, retrieved passages), so the prefix cache survives every turn. No timestamps or per-turn values near the top.",
        "Entry rule: an index and section table of contents up front, then just-in-time loading of sections through tools (search within filing, read section, read table). Whole-filing loading only when a question needs aggregation over one document and the document fits with room to spare. The rule is stated in tokens.",
        "A numeric budget that adds up to well under the window (for example at most half the window in use before compaction), a compaction trigger, and a list of what is preserved verbatim: extracted figures with unit, period, filing identifier and page, open sub-questions, and decisions taken. Tool results older than a few turns are dropped first.",
        "A structured notes file outside the window holding the evidence table, re-read after compaction. Sub-agents per filing or per sub-question with a clean context, returning a short structured summary (a few thousand tokens at most) with citations, never raw passages.",
        "Evaluation tied to decisions: answer accuracy on questions with ground truth from structured data, citation correctness, cost and latency per question, accuracy as a function of tokens in the window at answer time, and loss at compaction measured by questions whose needed fact appeared before the compaction point.",
        "Named risks: summaries that drop units or periods, sub-agents that disagree silently, retrieval that misses restated figures, and stale cached documents."
      ],
      "followUps": [
        "Which parts of this policy would you delete if the window were 2M tokens at the same price per token, and which would you keep?",
        "How would you detect, from logs alone, that compaction lost a fact that mattered?"
      ],
      "source": {
        "label": "Original design question, built on the techniques in Effective Context Engineering for AI Agents",
        "url": "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents",
        "relation": "original"
      }
    },
    {
      "id": "agt-foundations-q6",
      "type": "connect",
      "difficulty": 3,
      "prompt": "<p>Self-consistency draws $k$ samples from one model and returns the most common answer. Forecast combination averages $k$ signals. Condorcet's jury theorem says a majority of independent voters, each right with probability above one half, is right with probability tending to 1.</p><ol><li>For $k$ signals with common variance $\\sigma^2$ and pairwise correlation $\\rho$, write the variance of their average and its limit. Define the effective number of independent signals.</li><li>Map the three ingredients of the jury theorem (competence above one half, independence, a common question) onto samples from one language model on one task. Which fails, and in what sense are the samples still independent?</li><li>Use the mapping to explain two empirical facts reported for repeated sampling: coverage keeps rising with $k$ over orders of magnitude, while majority voting stops improving after a few hundred samples.</li><li>What is the analogue, for an agent, of adding a signal with low correlation to the existing ones? Give two concrete ways and their cost.</li></ol>",
      "whyItMatters": "You already know that averaging correlated alphas has a floor. The same arithmetic tells you when more samples from one model are wasted and where diversity has to come from.",
      "hints": [
        "$\\operatorname{Var}(\\bar s)=\\sigma^2\\big(\\rho+(1-\\rho)/k\\big)$.",
        "Samples are independent conditional on the task and the model. Across tasks the per-task success probability varies, and on some tasks it is below one half.",
        "Coverage needs one correct sample and a verifier to recognise it. Voting needs the correct answer to be the mode."
      ],
      "keyPoints": [
        "$\\operatorname{Var}(\\bar s)=\\sigma^2(\\rho+(1-\\rho)/k)\\to\\rho\\sigma^2$, and the effective number is $k/(1+(k-1)\\rho)\\to1/\\rho$. With $\\rho=0.5$, 45 signals are worth fewer than 2 independent ones.",
        "Samples from one model on one task are conditionally independent draws from that task's answer distribution, so voting removes sampling variance and converges to the mode. The model's systematic error on the task (its bias) is shared by all samples and is not reduced. Competence above one half fails on the tasks where the mode is wrong, and there voting drives accuracy to zero.",
        "Coverage versus voting: coverage only needs the correct answer to have non-zero probability, so it keeps rising as rare successes are found, and a verifier converts it into accuracy. Voting saturates once the mode is identified, which takes few samples. This matches the reported plateau of majority voting and reward-model selection without a verifier.",
        "Low-correlation additions: a different model or a different prompt or decomposition (changes the bias, costs another call and calibration of how to combine), new information through retrieval or a tool (changes the answer distribution itself), or a verifier (tests, a numerical recomputation) that selects instead of averaging.",
        "A strong answer notes where the analogy breaks: answers are discrete and may be unverifiable, and a heavy-tailed spread of per-task success probabilities matters more than an average correlation."
      ],
      "followUps": [
        "Estimate from data the share of tasks on which a model's modal answer is wrong, using only $k$ samples per task and the labels.",
        "How would you weight votes from two different models with different accuracies, and when is the weaker one worth its cost?"
      ],
      "source": {
        "label": "Original connection question, using Wang et al. (2023) and Brown et al. (2024) as the empirical anchors",
        "url": "https://arxiv.org/abs/2203.11171",
        "relation": "original"
      }
    },
    {
      "id": "agt-foundations-q7",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>Claim: “Our web agent is evaluated on a private test set that it never saw during development, so its score cannot be the result of overfitting to the benchmark.”</p><ol><li>Construct an explicit toy benchmark and agent for which the claim is false: the agent scores 100% on an unseen test set and close to 0% on the first real deployment. Say exactly what the test set shares with the development set.</li><li>Kapoor et al. describe a published agent whose benchmark result relied on a shortcut of this kind. What was the shortcut, and what did the benchmark lack?</li><li>State the general rule that links the kind of generality an agent claims to what must be held out, and place your toy example in it.</li><li>Give the closest analogue in backtesting a trading signal, and say what plays the role of the holdout there.</li></ol>",
      "whyItMatters": "A held-out set protects only against the kind of overfitting it was designed for. Agents are built by people who can read the environment, so shortcuts enter through the developer, not through gradient descent.",
      "hints": [
        "Make every task, in development and test, live on the same website with the same URL scheme.",
        "Kapoor et al., §5, discuss WebArena and an agent with hand-written policies for particular task types.",
        "Their table has four levels: distribution-specific, task-specific, domain-general, general-purpose."
      ],
      "keyPoints": [
        "Toy: all tasks ask for a user's profile page on one site clone. Development and test tasks differ only in the user name. An agent that hard-codes the URL pattern for profile pages scores 100% on the unseen test names and fails on any site with a different URL structure, or on the same site after a redesign. The test set shares the environment and the task template with development.",
        "The published case: on WebArena, the STeP agent encoded task-specific policies, for example building a profile URL from the user name. The benchmark had no held-out set of unseen tasks or websites and did not model drift in the sites, so the shortcut could not be detected.",
        "Rule: what is held out must match the generality claimed. In-distribution samples suffice only for a distribution-specific claim. A task-specific claim needs out-of-distribution samples, a domain-general claim needs unseen tasks, and a general-purpose claim needs unseen domains. The toy holds out samples while the claim (\"a web agent\") is domain-general.",
        "Backtest analogue: an out-of-sample period drawn from the same market regime, universe and data vendor as the research period. The rule that worked in development also works there for structural reasons, so it does not test whether the signal survives a new regime, a new universe or live trading frictions. The honest holdout is a different market, a later regime or paper trading.",
        "The developer is part of the training loop: repeated evaluation against the same environment, even with fresh samples, selects for environment-specific tricks."
      ],
      "followUps": [
        "Propose a cheap drift test for a web benchmark that does not require building new websites.",
        "How many private re-evaluations of one test set can a team run before its leaderboard position stops being informative? Relate this to the number of backtest variants tried."
      ],
      "source": {
        "label": "Kapoor et al., AI Agents That Matter, §5 (shortcuts, holdouts and levels of generality)",
        "url": "https://arxiv.org/abs/2407.01502",
        "relation": "adapted from"
      }
    }
  ],
  "problems": [
    {
      "id": "agt-foundations-x1",
      "title": "Compounding errors and the horizon of an agent",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "CS329Z lecture 1, key challenges: errors compound in an agent setup",
        "url": "https://web.stanford.edu/class/cs329z/slides/lecture01.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>An agent completes a task in $n$ sequential steps. Each step is correct with probability $p$, independently of the others, and one wrong step makes the task fail (no recovery).</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Give the success probability. Evaluate it for $p=0.95$, $n=20$. Define the horizon $n_{1/2}$ as the number of steps at which success falls to one half: compute it for $p=0.95$ and $p=0.99$, and derive an approximation in terms of the per-step error $\\epsilon=1-p$. Which $p$ gives 90% success on a 50-step task?",
          "hints": [
            "Independence gives a product.",
            "$-\\ln(1-\\epsilon)\\approx\\epsilon$ for small $\\epsilon$."
          ],
          "solution": "<p>$P(\\text{success})=p^n$. For $p=0.95$, $n=20$: $0.95^{20}=0.358$.</p><p>Setting $p^n=\\tfrac12$ gives $n_{1/2}=\\ln 2/(-\\ln p)$. For $p=0.95$: $0.6931/0.05129=13.5$ steps. For $p=0.99$: $0.6931/0.01005=69.0$ steps.</p><p>Since $-\\ln(1-\\epsilon)\\approx\\epsilon$, $n_{1/2}\\approx 0.69/\\epsilon$: 13.9 and 69.3, close to the exact values. The horizon is inversely proportional to the per-step error, so doubling the length of task an agent can do at even odds requires halving the error per step.</p><p>For 90% at $n=50$: $p=0.9^{1/50}=0.99790$, a per-step error of 0.21%.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "$p^n$ and the value 0.358"
            },
            {
              "pts": 2,
              "item": "Horizon formula with 13.5 and 69.0 steps"
            },
            {
              "pts": 1,
              "item": "Approximation $0.69/\\epsilon$ and the statement that the horizon scales as $1/\\epsilon$"
            },
            {
              "pts": 1,
              "item": "$p=0.9979$ (error about 0.21%) for 90% over 50 steps"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "After every step a checker inspects the result. It flags a wrong step with probability $d$ and never flags a correct one. A flagged step is redone from scratch, as often as needed, each attempt independent. Derive the probability $p_{\\text{eff}}$ that the step finally passed on is correct, and the expected number of attempts per step. Evaluate for $p=0.95$, $d=0.8$, and recompute the success probability for $n=20$ and the horizon.",
          "hints": [
            "An attempt ends the step unless it is wrong and flagged. Condition on the attempt that is passed on.",
            "The number of attempts is geometric."
          ],
          "solution": "<p>Each attempt has three outcomes: correct (probability $p$, passed on), wrong and missed ($(1-p)(1-d)$, passed on), wrong and flagged ($(1-p)d$, repeat). The step ends at the first attempt that is not flagged, and that attempt is correct with probability</p>$$p_{\\text{eff}}=\\frac{p}{p+(1-p)(1-d)}=\\frac{p}{1-(1-p)d}.$$<p>The number of attempts is geometric with stopping probability $1-(1-p)d$, so $\\mathbb{E}[\\text{attempts}]=1/(1-(1-p)d)$.</p><p>Numbers: $(1-p)d=0.04$, so $p_{\\text{eff}}=0.95/0.96=0.9896$ and the expected number of attempts is $1/0.96=1.042$. Then $p_{\\text{eff}}^{20}=0.811$ (up from 0.358), and the horizon is $\\ln 2/(-\\ln 0.9896)=66.2$ steps (up from 13.5). The residual per-step error is $(1-p)(1-d)/(1-(1-p)d)=0.0104$, about one fifth of the original, for 4.2% more step executions (plus the cost of the checker itself).</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Derivation of $p_{\\text{eff}}=p/(1-(1-p)d)$"
            },
            {
              "pts": 1,
              "item": "Expected attempts $1/(1-(1-p)d)=1.042$"
            },
            {
              "pts": 1,
              "item": "$p_{\\text{eff}}=0.9896$, success 0.811 at $n=20$, horizon about 66 steps"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "Critique the model. A benchmark of 20-step tasks is a half-and-half mixture of easy tasks with $p=0.99$ and hard tasks with $p=0.91$ (mean 0.95). Compute the benchmark success rate, the single $\\hat p$ you would infer from it under the homogeneous model, and the error you make when you use $\\hat p$ to forecast 40-step tasks from the same mixture. State the direction of the error and one further assumption of the model that fails in practice.",
          "hints": [
            "Average $p^{20}$ over the two task types, then take the 20th root.",
            "$p\\mapsto p^n$ is convex."
          ],
          "solution": "<p>Success rate: $\\tfrac12(0.99^{20}+0.91^{20})=\\tfrac12(0.8179+0.1516)=0.485$, well above the $0.358$ that the mean $p=0.95$ would give, because $p^n$ is convex in $p$ (Jensen).</p><p>Inferred $\\hat p=0.485^{1/20}=0.9644$. Forecast for 40 steps: $\\hat p^{40}=0.235$. Truth: $\\tfrac12(0.99^{40}+0.91^{40})=\\tfrac12(0.6690+0.0230)=0.346$.</p><p>The homogeneous forecast is too pessimistic at longer horizons: the hard tasks have almost all failed already, and the survivors are the easy tasks, which decay slowly. Success as a function of length falls more slowly than a single exponential when tasks are heterogeneous.</p><p>Other failing assumptions: steps are not independent (an early misreading makes later steps wrong together, and a long context makes later steps worse), errors are often recoverable because the agent sees an error message and repairs, and steps differ in difficulty.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Mixture success rate 0.485 and the convexity explanation"
            },
            {
              "pts": 1,
              "item": "$\\hat p=0.964$, forecast 0.235 against a true 0.346: too pessimistic"
            },
            {
              "pts": 1,
              "item": "One further failed assumption stated correctly (dependence, recovery, unequal steps)"
            }
          ]
        }
      ],
      "takeaway": "Under independence, an agent's horizon is about 0.69 divided by its per-step error, and a cheap checker that catches most errors extends it several-fold. Fitted to aggregate data, the same model misleads because tasks are heterogeneous and errors are neither independent nor final."
    },
    {
      "id": "agt-foundations-x2",
      "title": "Cost-controlled evaluation: the retry baseline and the Pareto frontier",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "Kapoor et al., AI Agents That Matter, §2 and Table A1",
        "url": "https://arxiv.org/abs/2407.01502",
        "relation": "adapted from"
      },
      "stem": "<p>Kapoor et al. evaluate coding agents on HumanEval (164 problems) and report mean accuracy and mean total cost over five runs. A subset of their Table A1:</p><table><thead><tr><th>System</th><th>Accuracy (%)</th><th>Cost (USD)</th></tr></thead><tbody><tr><td>GPT-3.5, single call</td><td>73.9</td><td>0.05</td></tr><tr><td>Escalation (cheap model first, stronger on test failure)</td><td>85.0</td><td>0.27</td></tr><tr><td>GPT-4, single call</td><td>89.6</td><td>1.93</td></tr><tr><td>LDB (GPT-4, GPT-3.5)</td><td>91.0</td><td>2.19</td></tr><tr><td>Warming (GPT-4, retry with rising temperature)</td><td>93.2</td><td>2.45</td></tr><tr><td>Retry (GPT-4, up to five tries)</td><td>92.0</td><td>2.51</td></tr><tr><td>Reflexion (GPT-4)</td><td>87.8</td><td>3.90</td></tr><tr><td>LATS (GPT-4)</td><td>88.0</td><td>134.50</td></tr></tbody></table><p>The retry baselines rerun the model when the code fails the example tests given in the problem statement.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Model the retry baseline. One call solves a problem with probability $p$, attempts are independent, the tests identify a correct solution without error, and the agent stops at the first success or after $k$ calls. Derive the accuracy and the expected number of calls. Evaluate for $p=0.6$, $k=5$. Then redo the calculation for a benchmark with the same mean single-call accuracy in which 10% of problems are never solved ($p=0$) and the rest have $p=2/3$.",
          "hints": [
            "$\\mathbb{E}[N]=\\sum_{j=0}^{k-1}P(N\\gt j)$ in words: the $j$-th extra call happens only if the first $j$ all failed.",
            "Average over the two kinds of problem, do not average p first."
          ],
          "solution": "<p>Accuracy is the probability of at least one success: $1-(1-p)^k$. The call number $j+1$ is made only if the first $j$ calls failed, so</p>$$\\mathbb{E}[N]=\\sum_{j=0}^{k-1}(1-p)^j=\\frac{1-(1-p)^k}{p}.$$<p>For $p=0.6$, $k=5$: accuracy $1-0.4^5=0.990$, expected calls $0.98976/0.6=1.65$. The baseline lifts accuracy from 60% to 99% for 65% more calls.</p><p>Heterogeneous case: the unsolvable 10% contribute accuracy 0 and always use 5 calls. The rest: accuracy $1-(1/3)^5=0.9959$, calls $0.9959/(2/3)=1.494$. Overall accuracy $0.9\\times0.9959=0.896$ and expected calls $0.1\\times5+0.9\\times1.494=1.84$.</p><p>Same mean single-call accuracy (0.6), but retrying now saturates at 90% and costs more, because the budget is spent on problems that cannot be solved.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Accuracy $1-(1-p)^k$"
            },
            {
              "pts": 1,
              "item": "Expected calls $(1-(1-p)^k)/p$ with a derivation"
            },
            {
              "pts": 1,
              "item": "Values 0.990 and 1.65"
            },
            {
              "pts": 1,
              "item": "Heterogeneous case: 0.896 and 1.84 calls, with the saturation explained"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "From the table, list the systems that are Pareto-optimal (no other system is at least as accurate and at least as cheap, with one strict). Then allow randomisation between two systems and find the convex frontier. For each Pareto-optimal system that is not on the convex frontier, give the mixture that dominates it and its accuracy at equal cost.",
          "hints": [
            "Sort by cost and keep a system only if its accuracy exceeds that of every cheaper system.",
            "Using system B with probability $w$ and A otherwise costs $c_A+w(c_B-c_A)$ and scores $a_A+w(a_B-a_A)$ in expectation."
          ],
          "solution": "<p>Sorted by cost, the running maximum of accuracy is 73.9, 85.0, 89.6, 91.0, 93.2, and then nothing higher. So the Pareto-optimal systems are GPT-3.5, Escalation, GPT-4, LDB (GPT-4, GPT-3.5) and Warming. Retry (92.0 at 2.51) is dominated by Warming (93.2 at 2.45). Reflexion and LATS are dominated by GPT-4 alone, which is both cheaper and more accurate.</p><p>Convex frontier: slopes between successive candidates are $(85.0-73.9)/(0.27-0.05)=50.5$ points per dollar from GPT-3.5 to Escalation and $(93.2-85.0)/(2.45-0.27)=3.76$ from Escalation to Warming. The slope from Escalation to GPT-4 is only $(89.6-85.0)/(1.93-0.27)=2.77$, below 3.76, so GPT-4 lies under the chord from Escalation to Warming, and so does LDB.</p><ul><li>At the cost of GPT-4 (1.93): use Warming with probability $w=(1.93-0.27)/(2.45-0.27)=0.761$ and Escalation otherwise. Expected accuracy $85.0+0.761\\times8.2=91.2$, against 89.6.</li><li>At the cost of LDB (2.19): $w=0.881$, expected accuracy $85.0+0.881\\times8.2=92.2$, against 91.0.</li></ul><p>The convex frontier is GPT-3.5, Escalation, Warming. Everything else in the table is dominated by a system or by a mixture of two.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Correct Pareto set of five systems, with the three dominated systems identified"
            },
            {
              "pts": 1,
              "item": "Convexity argument through slopes or chords"
            },
            {
              "pts": 2,
              "item": "Mixtures for GPT-4 (weight 0.76, accuracy 91.2) and LDB (weight 0.88, accuracy 92.2)"
            }
          ]
        },
        {
          "label": "c",
          "points": 4,
          "prompt": "Interpret. (i) Treating the 164 problems as an independent sample, compute the standard error of an accuracy of 93.2% and say whether the table lets you rank Warming above Retry. (ii) LATS costs how many times as much as Warming? (iii) State in two sentences what the table implies about claims that an agent architecture is the source of an accuracy gain, and one limitation of the mixture argument in part b.",
          "hints": [
            "$\\sqrt{a(1-a)/n}$.",
            "A mixture has the right expected accuracy. What does a user of a single task see?"
          ],
          "solution": "<p>(i) $\\sqrt{0.932\\times0.068/164}=0.0197$, about 2.0 points (2.1 points at 92.0%). The standard error of the difference of two independent estimates is about 2.9 points, and the observed gap is 1.2 points, a $z$ of 0.4. The ranking is not established by this table. The right analysis is paired by problem and uses the spread over the five runs. The paper itself states that the accuracy of Warming is not significantly different from that of the best complex agent.</p><p>(ii) $134.50/2.45\\approx55$ times, for 5.2 points less accuracy.</p><p>(iii) Baselines that only resample until the example tests pass reach the accuracy of the published architectures at lower cost, so accuracy alone cannot attribute a gain to an architecture: the control must use the same verifier and the comparison must be made on the cost–accuracy plane. Limitation of mixing: it delivers the expected accuracy over tasks, but any given task is handled by one of the two systems, so run-to-run consistency and worst-case behaviour are those of the components. It also assumes cost and accuracy are measured on the same task distribution on which the mixture will be used.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Standard error about 2.0 points, and the conclusion that 93.2 against 92.0 is within noise, with pairing or repeated runs named as the fix"
            },
            {
              "pts": 1,
              "item": "Cost ratio about 55"
            },
            {
              "pts": 1,
              "item": "Attribution statement and one valid limitation of mixtures"
            }
          ]
        }
      ],
      "takeaway": "Retrying against a verifier buys accuracy cheaply, so an architecture has to be judged against that baseline on a cost–accuracy plot, where the relevant frontier is the convex hull and where differences of a point or two on 164 problems are noise."
    },
    {
      "id": "agt-foundations-x3",
      "title": "One next-token distribution: temperature, nucleus sampling and loss",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "CS329Z lecture 2, language model sampling and cross-entropy loss",
        "url": "https://web.stanford.edu/class/cs329z/slides/lecture02.pdf",
        "relation": "motivated by"
      },
      "stem": "<p>At some position a model produces logits $z=(2.0,\\ 1.0,\\ 0.5,\\ 0.0,\\ -1.0)$ over a five-token vocabulary, tokens numbered 1 to 5. Use natural logarithms.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Compute the distribution at temperature $T=1$, its entropy and perplexity, and the training loss at this position if the token in the data is token 3. Then compute the distributions at $T=0.5$ and $T=2$ and their entropies.",
          "hints": [
            "$p_i(T)=e^{z_i/T}/\\sum_je^{z_j/T}$.",
            "Perplexity is the exponential of the entropy."
          ],
          "solution": "<p>$T=1$: $e^{z}=(7.389,\\,2.718,\\,1.649,\\,1,\\,0.368)$ with sum $13.124$, so $p=(0.563,\\,0.207,\\,0.126,\\,0.076,\\,0.028)$. Entropy $H=-\\sum p_i\\ln p_i=1.207$ nats, perplexity $e^{H}=3.34$: the model behaves as if choosing among about 3.3 equally likely tokens. The loss for token 3 is $-\\ln 0.1256=2.074$.</p><p>$T=0.5$ (logits doubled): $p=(0.829,\\,0.112,\\,0.041,\\,0.015,\\,0.002)$, $H=0.609$.</p><p>$T=2$ (logits halved): $p=(0.375,\\,0.227,\\,0.177,\\,0.138,\\,0.084)$, $H=1.492$, against a maximum of $\\ln5=1.609$.</p><p>Lower temperature moves mass to the top token and lowers entropy. Higher temperature flattens the distribution towards uniform.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Correct distribution at T = 1"
            },
            {
              "pts": 1,
              "item": "Entropy 1.207 nats and perplexity 3.34"
            },
            {
              "pts": 1,
              "item": "Loss 2.074 for token 3"
            },
            {
              "pts": 1,
              "item": "Distributions and entropies at T = 0.5 and T = 2"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Apply nucleus (top-$p$) sampling with threshold 0.9: give the set of tokens kept and the renormalised distribution, first at $T=1$ and then at $T=0.5$ (temperature applied before the truncation). What is the probability of emitting token 3 in each case?",
          "hints": [
            "Add tokens in order of decreasing probability until the cumulative mass first reaches 0.9."
          ],
          "solution": "<p>$T=1$: cumulative masses are $0.563,\\ 0.770,\\ 0.896,\\ 0.972$. Three tokens give 0.896, just short of 0.9, so four tokens are kept. Renormalising by 0.972: $(0.579,\\,0.213,\\,0.129,\\,0.078)$. Token 3 is emitted with probability 0.129.</p><p>$T=0.5$: cumulative masses are $0.829,\\ 0.941$. Two tokens are kept, renormalised to $(0.881,\\,0.119)$. Token 3 is emitted with probability 0.</p><p>The two controls interact: at the lower temperature the nucleus shrinks from four tokens to two, and a token with one eighth of the mass at $T=1$ becomes impossible.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "T = 1: four tokens kept, renormalised distribution, token 3 at 0.129"
            },
            {
              "pts": 2,
              "item": "T = 0.5: two tokens kept at 0.881 and 0.119, token 3 at 0"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "(i) A common verbal description of temperature is: divide all the probabilities by $T$ and renormalise. Show that this operation does nothing, and give the correct operation expressed on probabilities. (ii) State the limits $T\\to0$ and $T\\to\\infty$. (iii) Give one agent setting that needs $T\\gt0$ and one that wants $T$ near 0, with the reason.",
          "hints": [
            "A common factor cancels in the normalisation. Compare with $p_i^{1/T}$."
          ],
          "solution": "<p>(i) $(p_i/T)/\\sum_j(p_j/T)=p_i$: a common factor cancels. Temperature divides the logits, and on probabilities this is a power: $p_i(T)=p_i(1)^{1/T}/\\sum_jp_j(1)^{1/T}$, because $e^{z_i/T}=(e^{z_i})^{1/T}$. Check with $T=0.5$: squaring $(0.563,0.207,0.126,0.076,0.028)$ and renormalising gives $(0.829,0.112,0.041,0.015,0.002)$, as in part a.</p><p>(ii) $T\\to0$: all mass on the largest logit, which is greedy decoding. $T\\to\\infty$: the uniform distribution.</p><p>(iii) $T\\gt0$ is needed whenever several samples are drawn and combined or selected: self-consistency, retry against tests, generating candidate hypotheses. At $T=0$ the samples would be identical and nothing is gained. $T$ near 0 suits extraction of a number from a document or filling a tool-call schema, where there is one right output and variance is pure cost.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Shows the division cancels and gives $p_i^{1/T}$ renormalised (or division of logits)"
            },
            {
              "pts": 1,
              "item": "Both limits"
            },
            {
              "pts": 1,
              "item": "One valid setting for each regime with the reason"
            }
          ]
        }
      ],
      "takeaway": "Temperature rescales logits, which is a power on probabilities, and truncation rules act after it. Together they decide which tokens are possible at all, so sampling settings are part of an agent's design and of any reported result."
    },
    {
      "id": "agt-foundations-x4",
      "title": "Softmax attention, linear attention and what a fixed-size state can hold",
      "points": 14,
      "difficulty": 3,
      "source": {
        "label": "Vaswani et al. (2017) §3.2 and Katharopoulos et al. (2020) §3.2–3.4",
        "url": "https://arxiv.org/abs/2006.16236",
        "relation": "adapted from"
      },
      "stem": "<p>One attention head with key dimension $D=2$ and scalar values. Three tokens have keys $k_1=(1,0)$, $k_2=(0,1)$, $k_3=(1,1)$ and values $v_1=1$, $v_2=2$, $v_3=4$. The query at position 3 is $q_3=(1,0)$, and attention is causal, so position 3 sees all three tokens. Linear attention uses the feature map $\\phi(x)=\\operatorname{elu}(x)+1$ applied componentwise, which equals $x+1$ for $x\\ge0$.</p>",
      "parts": [
        {
          "label": "a",
          "points": 5,
          "prompt": "Compute the output at position 3 (i) for scaled dot-product softmax attention and (ii) for linear attention, directly from the similarities $\\phi(q)^\\top\\phi(k_j)$. Then (iii) write the recurrent form: give the states $(S_2,Z_2)$ after two tokens, update them with token 3, and recover the same output.",
          "hints": [
            "Scores are $q^\\top k_j/\\sqrt{2}$.",
            "$S_i=\\sum_{j\\le i}\\phi(k_j)v_j$ and $Z_i=\\sum_{j\\le i}\\phi(k_j)$, and the output is $\\phi(q)^\\top S_i/\\phi(q)^\\top Z_i$."
          ],
          "solution": "<p>(i) Scores $q^\\top k_j/\\sqrt2=(0.707,\\,0,\\,0.707)$. Softmax weights: $e^{0.707}=2.028$, so $(2.028,1,2.028)/5.056=(0.401,\\,0.198,\\,0.401)$. Output $0.401\\times1+0.198\\times2+0.401\\times4=2.401$.</p><p>(ii) $\\phi(k_1)=(2,1)$, $\\phi(k_2)=(1,2)$, $\\phi(k_3)=(2,2)$, $\\phi(q_3)=(2,1)$. Similarities: $5,\\ 4,\\ 6$, sum 15. Output $(5\\times1+4\\times2+6\\times4)/15=37/15=2.467$. The weights are $(0.333,\\,0.267,\\,0.400)$.</p><p>(iii) $S_2=\\phi(k_1)v_1+\\phi(k_2)v_2=(2,1)+(2,4)=(4,5)$ and $Z_2=(3,3)$. Token 3 adds $\\phi(k_3)v_3=(8,8)$ and $\\phi(k_3)=(2,2)$: $S_3=(12,13)$, $Z_3=(5,5)$. Output $\\phi(q_3)^\\top S_3/\\phi(q_3)^\\top Z_3=(24+13)/(10+5)=37/15$, the same as in (ii). The update used only token 3 and the previous state, never tokens 1 and 2 again.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Softmax weights (0.401, 0.198, 0.401) and output 2.401"
            },
            {
              "pts": 1,
              "item": "Linear attention output 37/15 from the similarities"
            },
            {
              "pts": 2,
              "item": "States $(4,5),(3,3)$ updated to $(12,13),(5,5)$, and the same output recovered"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Count memory during decoding for a model with $L=32$ layers, $d_{\\text{model}}=4096$, 32 heads of dimension 128, and 16-bit floats. (i) How many bytes does the softmax model's KV cache need per token, and in total at 200,000 tokens of context? (ii) How many bytes does the linear-attention state $S$ need in total (ignore $Z$)? Express it as a number of tokens' worth of KV cache. (iii) State how the work to produce one more token depends on context length $n$ in each case.",
          "hints": [
            "Per layer the cache stores one key vector and one value vector of total width $d_{\\text{model}}$ each.",
            "Per head $S$ is a $128\\times128$ matrix."
          ],
          "solution": "<p>(i) Per token and per layer: keys and values, $2\\times4096$ numbers. Over 32 layers at 2 bytes: $2\\times32\\times4096\\times2=524{,}288$ bytes, which is 0.5 MiB per token. At 200,000 tokens: $1.05\\times10^{11}$ bytes, about 105 GB.</p><p>(ii) Per head $S$ has $128\\times128=16{,}384$ numbers. Times 32 heads, 32 layers and 2 bytes: $33{,}554{,}432$ bytes, about 34 MB, whatever the context length. That equals the KV cache of 64 tokens.</p><p>(iii) Softmax: the new token's query is compared with all $n$ cached keys in every layer, so work per token grows linearly in $n$ and the whole sequence costs $O(n^2)$. Linear attention: one update and one read of a fixed-size state, constant per token and $O(n)$ for the sequence.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "524,288 bytes per token and about 105 GB at 200k tokens"
            },
            {
              "pts": 1,
              "item": "About 34 MB for the state, equal to 64 tokens of cache"
            },
            {
              "pts": 1,
              "item": "Per-token work linear in n against constant"
            }
          ]
        },
        {
          "label": "c",
          "points": 5,
          "prompt": "The saving has a price. (i) Show that when the number of stored tokens $n$ exceeds $D$, two different assignments of values to the same keys produce exactly the same state $S_n$, so no query can tell them apart. Exhibit such a pair for the three keys of this problem. (ii) Show that softmax attention over the same three tokens does distinguish your two assignments. (iii) Multiply the softmax scores by $\\beta=20$ and compute the output at position 3. What ability does this illustrate that the linear form above lacks?",
          "hints": [
            "$v\\mapsto S_n=\\sum_j\\phi(k_j)v_j$ is a linear map from $\\mathbb{R}^n$ to $\\mathbb{R}^D$.",
            "Find $c\\ne0$ with $\\sum_jc_j\\phi(k_j)=0$ and add it to $v$."
          ],
          "solution": "<p>(i) The state is $S_n=\\Phi^\\top v$ with $\\Phi$ the $n\\times D$ matrix of feature vectors, a linear map from $\\mathbb{R}^n$ to $\\mathbb{R}^D$. For $n\\gt D$ it has a non-trivial kernel: there is $c\\ne0$ with $\\sum_jc_j\\phi(k_j)=0$, and then $v$ and $v+c$ give the same $S_n$. The normaliser $Z_n$ does not depend on the values, so every output $\\phi(q)^\\top S_n/\\phi(q)^\\top Z_n$ is identical for the two assignments, for every query. Here: $c_1(2,1)+c_2(1,2)+c_3(2,2)=0$ gives $c=(2,2,-3)$. So $v=(1,2,4)$ and $v'=(3,4,1)$ both give $S_3=(12,13)$: check $3(2,1)+4(1,2)+1(2,2)=(12,13)$. The state has forgotten which of the two histories occurred.</p><p>(ii) Softmax attention keeps all three pairs. With weights $(0.401,0.198,0.401)$ the outputs are $2.401$ for $v$ and $0.401\\times3+0.198\\times4+0.401\\times1=2.396$ for $v'$. They differ, here only slightly because this query happens to put weight close to 0.4 on token 3. For the query $q=(1,1)$ the weights are $(0.248,\\,0.248,\\,0.503)$ and the outputs are $2.759$ and $2.241$. Since every $(k_j,v_j)$ is stored, the values can in principle be recovered with enough distinct queries.</p><p>(iii) With $\\beta=20$ the scores are $(14.14,\\,0,\\,14.14)$ and the weights $(0.5,\\,3.6\\times10^{-7},\\,0.5)$, so the output is $2.500$: the average of $v_1$ and $v_3$, the two keys that match the query equally, with token 2 excluded. Softmax attention can sharpen onto the best-matching keys by scaling its scores, and so perform an almost exact lookup among many tokens. The linear form with this feature map has no such control: its weights are ratios of inner products of positive features and stay spread out, here $(0.333,0.267,0.400)$, with the unrelated token 2 still receiving 27%.</p><p>Together: a state of $D\\times M$ numbers can hold about $D$ associations per head before interference is unavoidable, and with this feature map it cannot be queried sharply. This is one mechanism behind the weaker long-context retrieval of linear attention, and the reason hybrids keep some full attention.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "Kernel argument for n above D, including that Z does not depend on the values"
            },
            {
              "pts": 1,
              "item": "An explicit pair such as $(1,2,4)$ and $(3,4,1)$ with the check"
            },
            {
              "pts": 1,
              "item": "Softmax outputs differ (2.401 against 2.396, or 2.759 against 2.241 for another query), with the reason that all pairs are stored"
            },
            {
              "pts": 1,
              "item": "Output 2.5 at β = 20 and the sharpening interpretation"
            }
          ]
        }
      ],
      "takeaway": "Linear attention is softmax attention with the kernel replaced by a finite feature map, which turns the layer into a recurrence with constant memory. The constant-size state is also the limit: beyond about D stored associations per head, different histories collapse to the same state."
    },
    {
      "id": "agt-foundations-x5",
      "title": "Token and dollar accounting for an agent loop with a prefix cache",
      "points": 13,
      "difficulty": 2,
      "source": {
        "label": "CS329Z lecture 2 (KV cache, context engineering) and Rajasekaran et al. (2025), Effective Context Engineering for AI Agents",
        "url": "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents",
        "relation": "motivated by"
      },
      "stem": "<p>An agent starts from a fixed prefix of $P_0=6{,}500$ tokens (system prompt, tool schemas, task). On every turn the model emits 300 output tokens (reasoning and a tool call) and receives a 1,700-token tool result, so the context grows by $g=2{,}000$ tokens per turn. The session has $T=40$ model calls and no compaction. Prices (assumed for this problem): input 3 USD per million tokens, output 15 USD per million, cached input read at 10% of the input price, input written to the cache at 125% of it.</p>",
      "parts": [
        {
          "label": "a",
          "points": 3,
          "prompt": "Without caching, derive the total number of input tokens as a function of $P_0$, $g$ and $T$, and compute the cost of the session. What share of the cost is input?",
          "hints": [
            "Call $t$ sees $P_0+g(t-1)$ tokens."
          ],
          "solution": "<p>Call $t$ has $P_0+g(t-1)$ input tokens, so</p>$$\\sum_{t=1}^{T}\\big(P_0+g(t-1)\\big)=TP_0+g\\,\\frac{T(T-1)}{2}=260{,}000+1{,}560{,}000=1{,}820{,}000.$$<p>Output: $40\\times300=12{,}000$ tokens. Cost: $1.82\\times3+0.012\\times15=5.46+0.18=5.64$ USD. Input is 96.8% of the bill. The quadratic term dominates: the same tool results are re-read on every later turn.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Formula $TP_0+gT(T-1)/2$"
            },
            {
              "pts": 1,
              "item": "1,820,000 input tokens"
            },
            {
              "pts": 1,
              "item": "5.64 USD, with input at about 97%"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Now the context is append-only and the prefix is cached: on each call everything that was in the previous call's input is read from cache, and the new tokens are written to it. Compute the cached-read and cache-write token totals and the cost. By what factor did the bill fall?",
          "hints": [
            "Call 1 writes the whole prefix. Call t reads the input of call t − 1 and writes the 2,000 new tokens."
          ],
          "solution": "<p>Call 1 writes $6{,}500$ tokens. Call $t\\ge2$ reads $P_0+g(t-2)$ tokens and writes $g=2{,}000$.</p><p>Reads: $\\sum_{t=2}^{40}\\big(6{,}500+2{,}000(t-2)\\big)=39\\times6{,}500+2{,}000\\times\\tfrac{38\\times39}{2}=253{,}500+1{,}482{,}000=1{,}735{,}500$.</p><p>Writes: $6{,}500+39\\times2{,}000=84{,}500$. (Check: $1{,}735{,}500+84{,}500=1{,}820{,}000$.)</p><p>Cost: reads $1.7355\\times0.30=0.521$, writes $0.0845\\times3.75=0.317$, output $0.18$, total $1.02$ USD. The bill falls by a factor of 5.5, and output is now 18% of it.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Reads 1,735,500"
            },
            {
              "pts": 1,
              "item": "Writes 84,500"
            },
            {
              "pts": 2,
              "item": "Cost 1.02 USD and the factor 5.5"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "A developer adds the current time, to the second, as the first line of the system prompt. Caching stays switched on. Compute the cost of the session and compare it with parts a and b. Explain the mechanism in one sentence.",
          "hints": [
            "Where is the first changed token on every call?"
          ],
          "solution": "<p>The first tokens differ on every call, so no prefix is ever reused and every input token is a cache write: $1.82\\times3.75=6.825$ USD, plus $0.18$ for output, total $7.01$ USD. That is 24% more than with no caching and 6.9 times the cost of the append-only design.</p><p>Mechanism: with causal attention the cached state of each token depends on all tokens before it, so a change at position 1 invalidates the cache for the entire context. The fix is to put the time at the end of the context, or to pass it through a tool.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "7.01 USD, with the comparison (24% above no caching, about 6.9 times part b)"
            },
            {
              "pts": 1,
              "item": "Mechanism: every cached entry depends on the whole prefix before it"
            }
          ]
        },
        {
          "label": "d",
          "points": 3,
          "prompt": "Compaction. After call 20 the context holds $46{,}500$ tokens. The harness asks the model to summarise the 40,000 tokens of history into 4,000 tokens, which then replace them (the 6,500-token prefix is untouched). Count the one-off cost of compaction as: reading the 46,500 tokens from cache, 4,000 output tokens, and writing the 4,000-token summary to the cache. How many later turns does it take for the smaller context to repay that cost? What does the answer say about why harnesses compact?",
          "hints": [
            "After compaction each call reads 36,000 fewer cached tokens."
          ],
          "solution": "<p>One-off cost: $46{,}500\\times0.30/10^6=0.0140$, plus $4{,}000\\times15/10^6=0.0600$, plus $4{,}000\\times3.75/10^6=0.0150$: $0.089$ USD.</p><p>Saving per later call: $36{,}000$ fewer cached tokens read, $36{,}000\\times0.30/10^6=0.0108$ USD.</p><p>Break-even: $0.089/0.0108=8.2$, so from the ninth call after compaction. With 20 calls left in this session compaction saves about $20\\times0.0108-0.089=0.13$ USD, a small amount next to the 1.02 USD total.</p><p>With a working prefix cache the dollar saving from compaction is modest, because the tokens removed were being read at the cheap rate. The reasons to compact are the hard window limit and the loss of accuracy as the context fills. The risk is on the other side: whatever the summary drops is gone.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "One-off cost about 0.089 USD"
            },
            {
              "pts": 1,
              "item": "Saving 0.0108 USD per call and break-even after about 8.2 calls"
            },
            {
              "pts": 1,
              "item": "Interpretation: compaction is driven by window limits and context quality, not by dollars, once caching works"
            }
          ]
        }
      ],
      "takeaway": "Input tokens in an agent loop grow with the square of the number of turns. An append-only context turns almost all of them into cheap cache reads, and a single changing token at the top of the prompt undoes that. Compaction pays mainly in context quality."
    },
    {
      "id": "agt-foundations-x6",
      "title": "Voting without a verifier, sampling with one",
      "points": 12,
      "difficulty": 2,
      "source": {
        "label": "Wang et al. (2023), Self-Consistency Improves Chain of Thought Reasoning in Language Models, and Brown et al. (2024), Large Language Monkeys",
        "url": "https://arxiv.org/abs/2203.11171",
        "relation": "motivated by"
      },
      "stem": "<p>A model is sampled $k$ times on one question at non-zero temperature. Samples are independent given the question. Self-consistency returns the most frequent answer. With a verifier, the system returns any sample the verifier accepts, and the verifier is perfect.</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "Each sample is correct with probability $p=0.6$, and every wrong sample gives the same wrong answer. Compute the accuracy of majority voting for $k=5$ and $k=15$, and the accuracy with a verifier for $k=5$. Then repeat the vote for $p=0.4$, $k=5$ and $k=15$.",
          "hints": [
            "Majority is correct when at least $(k+1)/2$ samples are correct: a binomial tail."
          ],
          "solution": "<p>Majority with $p=0.6$, $k=5$: $\\sum_{j=3}^{5}\\binom5j0.6^j0.4^{5-j}=0.3456+0.2592+0.0778=0.683$. For $k=15$ (at least 8 correct): $0.787$.</p><p>Verifier, $k=5$: $1-0.4^5=0.990$.</p><p>Majority with $p=0.4$: by symmetry the $k=5$ value is $1-0.683=0.317$, and for $k=15$ it is $1-0.787=0.213$. Voting makes things worse than a single sample (0.4) and gets worse as $k$ grows.</p><p>With the same five samples, a verifier gives 99% and a vote gives 68%: the vote throws away the cases in which one or two samples were right.</p>",
          "rubric": [
            {
              "pts": 2,
              "item": "0.683 and 0.787 for p = 0.6"
            },
            {
              "pts": 1,
              "item": "0.990 with a verifier"
            },
            {
              "pts": 1,
              "item": "0.317 and 0.213 for p = 0.4, with the observation that voting hurts"
            }
          ]
        },
        {
          "label": "b",
          "points": 5,
          "prompt": "Now the answer distribution on a question is: correct answer 0.4, and three different wrong answers with probability 0.2 each. Plurality voting breaks ties uniformly at random among the tied answers. (i) What does plurality voting converge to as $k\\to\\infty$, and why does the result differ from the $p=0.4$ case of part a? (ii) Compute the accuracy for $k=5$ exactly.",
          "hints": [
            "Voting needs the correct answer to be the mode, not to have a majority.",
            "For k = 5, enumerate the count of correct samples c from 0 to 5 and, for each, the ways the remaining samples split over the three wrong answers."
          ],
          "solution": "<p>(i) By the law of large numbers the empirical frequencies converge to $(0.4,0.2,0.2,0.2)$, whose mode is the correct answer, so accuracy tends to 1. In part a the wrong mass 0.6 sat on one answer, which was the mode. What matters for voting is whether the correct answer is the most likely single answer, and here the errors are dispersed.</p><p>(ii) Let $c$ be the number of correct samples among 5, and condition on it. Given $c$, the other $5-c$ samples fall uniformly on the three wrong answers.</p><ul><li>$c\\ge3$: the correct answer wins outright. Probability $\\binom53 0.4^3 0.6^2+\\binom54 0.4^4 0.6+0.4^5=0.2304+0.0768+0.0102=0.3174$.</li><li>$c=2$ (probability $\\binom52 0.4^2 0.6^3=0.3456$): the three wrong samples split as $(3,0,0)$ with probability $3/27$ (lose), $(2,1,0)$ with probability $18/27$ (two-way tie, win with probability $\\tfrac12$), or $(1,1,1)$ with probability $6/27$ (win). Conditional win probability $\\tfrac{18}{27}\\cdot\\tfrac12+\\tfrac{6}{27}=\\tfrac{15}{27}$. Contribution $0.3456\\times0.5556=0.1920$.</li><li>$c=1$ (probability $5\\times0.4\\times0.6^4=0.2592$): four wrong samples over three answers always give some wrong answer at least 2, so the correct answer cannot win or tie. Contribution 0.</li><li>$c=0$: contribution 0.</li></ul><p>Accuracy $0.3174+0.1920=0.509$. For reference, exact enumeration gives 0.695 at $k=15$ and 0.910 at $k=45$: the vote improves on the single-sample 0.4, slowly.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Limit 1, because the correct answer is the mode"
            },
            {
              "pts": 1,
              "item": "Contrast with part a: dispersion of the wrong answers, not p, decides"
            },
            {
              "pts": 1,
              "item": "Contribution 0.3174 from three or more correct"
            },
            {
              "pts": 1,
              "item": "Tie analysis for two correct: conditional probability 15/27, contribution 0.192"
            },
            {
              "pts": 1,
              "item": "Total 0.509"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "A benchmark has two kinds of question in equal numbers: on the first kind a sample is correct with probability 0.9, on the second with probability 0.1 (one wrong answer takes the other 0.9). Compute the benchmark accuracy of a single sample, of majority voting as $k\\to\\infty$, and of ten samples with a perfect verifier. Compare the last with the value you would get by plugging the average $p$ into the coverage formula, and state what this implies for reading a self-consistency result.",
          "hints": [
            "Voting pushes each question to its mode.",
            "Average the coverage over the two kinds of question."
          ],
          "solution": "<p>Single sample: $\\tfrac12(0.9+0.1)=0.5$.</p><p>Voting, $k\\to\\infty$: the first kind goes to 1 and the second to 0, so $0.5$. In fact for every odd $k$ the two binomial tails add to 1, so the benchmark accuracy is exactly 0.5 for all $k$: the vote changes which questions are right run by run, and not how many.</p><p>Verifier, $k=10$: $\\tfrac12\\big((1-0.1^{10})+(1-0.9^{10})\\big)=\\tfrac12(1.000+0.651)=0.826$. Plugging the average $p=0.5$ into $1-(1-p)^k$ would give $0.999$, far too high: coverage must be averaged over questions, and it is the hard questions that set the pace.</p><p>Implication: voting amplifies what the model already believes. It removes sampling noise and cannot fix questions on which the modal answer is wrong. A gain from self-consistency therefore measures how often the model's mode is right while a single sample is wrong, and extra samples beyond the point where the mode is stable buy nothing. More samples keep paying only when something can recognise a correct answer, which is consistent with the reported plateau of voting and reward-model selection against the continued rise of coverage.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "0.5 for a single sample and for voting at any k"
            },
            {
              "pts": 1,
              "item": "0.826 with a verifier, against 0.999 from the wrong plug-in"
            },
            {
              "pts": 1,
              "item": "Interpretation: voting converges to the mode, and only a verifier turns coverage into accuracy"
            }
          ]
        }
      ],
      "takeaway": "A vote converges to the model's modal answer, so it helps only where the mode is right, while a verifier turns any single correct sample into a correct output. Averages over tasks must be taken after applying the per-task formula."
    },
    {
      "id": "agt-foundations-x7",
      "title": "Speculative decoding: acceptance, speed-up and compute",
      "points": 11,
      "difficulty": 2,
      "source": {
        "label": "Leviathan, Kalman & Matias (2023), Fast Inference from Transformers via Speculative Decoding, §3",
        "url": "https://arxiv.org/abs/2211.17192",
        "relation": "adapted from"
      },
      "stem": "<p>A small draft model with next-token distribution $q$ proposes tokens and the large target model with distribution $p$ checks them. A proposed token $x\\sim q$ is accepted with probability $\\min(1,p(x)/q(x))$. On rejection, a token is drawn from the residual distribution proportional to $\\max(0,p(x)-q(x))$. In one run the draft proposes $\\gamma$ tokens, the target scores all of them in one parallel pass, the tokens up to the first rejection are kept, and one further token comes from the target (the residual sample at the rejection, or a fresh sample after $\\gamma$ acceptances).</p>",
      "parts": [
        {
          "label": "a",
          "points": 4,
          "prompt": "At some position $p=(0.5,\\,0.3,\\,0.2)$ and $q=(0.2,\\,0.6,\\,0.2)$ over three tokens. Compute the probability that the draft token is accepted, the residual distribution, and the distribution of the token finally emitted. State the general formula for the acceptance probability.",
          "hints": [
            "Token $x$ is proposed and accepted with probability $q(x)\\min(1,p(x)/q(x))=\\min(p(x),q(x))$."
          ],
          "solution": "<p>Token $x$ is proposed and accepted with probability $\\min(p(x),q(x))$: $(0.2,\\,0.3,\\,0.2)$. The acceptance probability is the sum, $0.7$. In general it is $\\sum_x\\min(p(x),q(x))$, which is one minus the total variation distance between $p$ and $q$.</p><p>Residual: $\\max(0,p-q)=(0.3,\\,0,\\,0)$, normalised to $(1,0,0)$. A rejection, which has probability $0.3$, always emits token 1.</p><p>Emitted distribution: token 1: $0.2+0.3\\times1=0.5$. Token 2: $0.3$. Token 3: $0.2$. This is exactly $p$. The general identity is $\\min(p,q)+\\max(0,p-q)=p$, with the rejection mass $1-\\sum\\min(p,q)$ equal to $\\sum\\max(0,p-q)$, so the output distribution is the target's whatever the draft is.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Acceptance probability 0.7"
            },
            {
              "pts": 1,
              "item": "General formula $\\sum_x\\min(p(x),q(x))$"
            },
            {
              "pts": 1,
              "item": "Residual distribution concentrated on token 1"
            },
            {
              "pts": 1,
              "item": "Emitted distribution equals p, with the reason"
            }
          ]
        },
        {
          "label": "b",
          "points": 4,
          "prompt": "Assume each draft token is accepted independently with probability $\\alpha$. Derive the expected number of tokens produced per run. One draft step takes a fraction $c$ of the time of one target pass. Derive the speed-up over ordinary decoding, and for $c=0.1$ find the best integer $\\gamma$ and the speed-up for $\\alpha=0.7$ and for $\\alpha=0.9$.",
          "hints": [
            "The run yields at least $i+1$ tokens exactly when the first $i$ drafts are accepted, for $i\\le\\gamma$.",
            "A run costs $\\gamma c+1$ target-pass units."
          ],
          "solution": "<p>The run produces $1+A$ tokens, where $A\\le\\gamma$ is the number of accepted drafts before the first rejection. $P(A\\ge i)=\\alpha^i$ for $i=1,\\dots,\\gamma$, so</p>$$\\mathbb{E}[\\text{tokens}]=\\sum_{i=0}^{\\gamma}\\alpha^i=\\frac{1-\\alpha^{\\gamma+1}}{1-\\alpha}.$$<p>A run takes $\\gamma c+1$ units (one unit is a target pass), and ordinary decoding produces one token per unit, so</p>$$\\text{speed-up}=\\frac{1-\\alpha^{\\gamma+1}}{(1-\\alpha)(\\gamma c+1)}.$$<p>$\\alpha=0.7$, $c=0.1$: the values for $\\gamma=3,4,5$ are $1.949,\\ 1.981,\\ 1.961$. The best is $\\gamma=4$: $2.773$ tokens per run and a speed-up of $1.98$.</p><p>$\\alpha=0.9$: the values for $\\gamma=9,10,11$ are $3.428,\\ 3.431,\\ 3.417$. The best is $\\gamma=10$: $6.86$ tokens per run and a speed-up of $3.43$.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "Expected tokens $(1-\\alpha^{\\gamma+1})/(1-\\alpha)$ with a derivation"
            },
            {
              "pts": 1,
              "item": "Speed-up formula"
            },
            {
              "pts": 1,
              "item": "α = 0.7: γ = 4, speed-up 1.98"
            },
            {
              "pts": 1,
              "item": "α = 0.9: γ = 10, speed-up 3.43"
            }
          ]
        },
        {
          "label": "c",
          "points": 3,
          "prompt": "(i) For $\\alpha=0.7$, $\\gamma=4$, how many target-model token evaluations are spent per emitted token, compared with 1 for ordinary decoding? (ii) For $\\gamma=1$, give the condition on $\\alpha$ and $c$ for any speed-up. (iii) Which parts of an agent's output do you expect to have high $\\alpha$, and why does the method suit an interactive agent better than a batch job billed by compute?",
          "hints": [
            "The target scores $\\gamma+1$ positions per run."
          ],
          "solution": "<p>(i) The target evaluates $\\gamma+1=5$ positions per run and the run emits $2.773$ tokens on average: $5/2.773=1.80$ target evaluations per token. Latency falls by half while target compute rises by 80% (plus the draft model's work).</p><p>(ii) For $\\gamma=1$ the speed-up is $(1+\\alpha)/(1+c)$, which exceeds 1 exactly when $\\alpha\\gt c$: the draft must be accepted more often than it costs in relative time.</p><p>(iii) High acceptance where the next tokens are predictable from context: tool-call syntax and JSON structure, code boilerplate, repeated identifiers and file paths, text copied from a tool result. Low acceptance on the first tokens of a decision (which tool, which argument value). The method trades extra total compute for lower wall-clock time, which is worth it when a person or a sequential agent loop is waiting for each token, and not when throughput per unit of compute is what is being paid for.</p>",
          "rubric": [
            {
              "pts": 1,
              "item": "1.80 target evaluations per emitted token"
            },
            {
              "pts": 1,
              "item": "Condition $\\alpha\\gt c$ for $\\gamma=1$"
            },
            {
              "pts": 1,
              "item": "Predictable spans named, and the latency-for-compute trade stated"
            }
          ]
        }
      ],
      "takeaway": "Speculative decoding keeps the target model's output distribution exactly and converts agreement between draft and target into speed: the expected run length is a truncated geometric series in the acceptance rate. It buys latency with extra compute."
    }
  ],
  "projects": [
    {
      "id": "agt-foundations-r1",
      "title": "Replicate the retry, warming and escalation baselines of AI Agents That Matter",
      "level": "replication",
      "hours": "10–16",
      "paper": {
        "label": "Kapoor, Stroebl, Siegel, Nadgir & Narayanan (2024) — AI Agents That Matter",
        "url": "https://arxiv.org/abs/2407.01502"
      },
      "goal": "Reproduce the qualitative finding of §2 with current models: on HumanEval, baselines that rerun a model when the example tests fail sit on the cost–accuracy frontier. Use models you can afford (one small and one large, hosted or local) and report honestly where your numbers differ from the paper, which used GPT-3.5, GPT-4 and Llama-3 in 2024.",
      "data": "HumanEval (164 problems, public, from the openai/human-eval repository). The example tests are the doctest-style examples in each prompt, and the hidden tests are the benchmark's check functions. Run generated code only inside a sandbox (a container without network access).",
      "steps": [
        "Extract the example tests from each prompt. List the problems that have none and decide, in writing, how you treat them.",
        "Implement four systems: single call, retry (up to five calls at temperature 0, stop when the example tests pass), warming (temperatures 0, 0.3, 0.3, 0.5, 0.5), escalation (small model first, large model when the example tests fail).",
        "Log input and output tokens for every call and convert to dollars with the prices on the day you run. Keep the token counts so the cost can be recomputed.",
        "Run every system five times. Report mean accuracy on the hidden tests, a 95% interval from the five runs, and mean cost.",
        "Plot cost against accuracy, mark the Pareto-optimal systems and draw the convex frontier.",
        "Measure the false-pass rate of the example tests: the share of solutions that pass them and fail the hidden tests."
      ],
      "deliverables": [
        "Code, sandbox configuration and raw logs (tokens, outcomes per problem and run).",
        "Cost–accuracy plot and a table in the format of the paper's Table A1.",
        "A paragraph on each difference from the paper: models, prices, treatment of problems without example tests, run-to-run variance."
      ],
      "acceptance": [
        "All 164 problems are accounted for, and the handling of problems without example tests is stated.",
        "Every system has five runs, and intervals are computed from them.",
        "Cost is reported in dollars and in tokens.",
        "The report states whether retry or warming lies on your convex frontier and whether its accuracy differs from the single large-model call by more than the interval.",
        "The false-pass rate of the example tests is reported and related to the gap between coverage and accuracy."
      ],
      "extensions": [
        "Add one published agent architecture with an open implementation and place it on the plot.",
        "Repeat on a benchmark with a held-out test set that the model cannot have seen and compare the frontier."
      ]
    }
  ]
}
);
