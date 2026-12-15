LAB.extend("agt-project-analyst", {
  "questions": [
    {
      "id": "agt-project-analyst-q1",
      "type": "design",
      "difficulty": 2,
      "prompt": "<p>Your agent must write reports as of a date T, but your data source gives financial statements with no publication dates. Design the point-in-time layer: what you store, the default rule for when a period becomes visible, how real dates override it, and the test that proves no tool can return data after T.</p>",
      "whyItMatters": "Every evaluation result in the project is only as trustworthy as this layer.",
      "hints": [
        "Separate the rule (when is a period visible) from the place it is enforced.",
        "Ask what is worse: showing a number a few days late, or a few days early.",
        "The test should run each tool at an early date and search its output for later periods, prices and numbers."
      ],
      "keyPoints": [
        "An explicit available_from per record, with a conservative default lag after period end",
        "Enforcement in the store, before formatting, with the as-of date bound outside the model's control",
        "Real filing dates override defaults when available",
        "A test per tool that checks for leaked periods, prices and values",
        "Restated figures are a further look-ahead source: later revisions of an old period"
      ],
      "followUps": [
        "How would you handle a restated prior-year figure that appears in a later filing?"
      ],
      "source": {
        "label": "Original, for this project",
        "url": "",
        "relation": "original"
      }
    },
    {
      "id": "agt-project-analyst-q2",
      "type": "critique",
      "difficulty": 2,
      "prompt": "<p>A colleague's agent loop appends only the assistant's text to the history after each turn, and sends each tool result as its own user message. It works on simple questions. Explain precisely what breaks, when, and why it may go unnoticed in testing.</p>",
      "whyItMatters": "These are the two most common loop bugs, and both fail quietly.",
      "hints": [
        "What does a tool_result refer to?",
        "Think about a turn with two tool calls.",
        "Consider which test questions need only one tool call per turn."
      ],
      "keyPoints": [
        "tool_result blocks must match tool_use ids in the preceding assistant turn; dropping those blocks makes the request invalid or the result orphaned",
        "Thinking blocks also need to be returned unchanged",
        "Splitting parallel results across messages discourages parallel tool calls, raising turns and cost",
        "Single-tool test questions hide both problems"
      ],
      "followUps": [
        "Write the two tests that would have caught each bug with a scripted fake client."
      ],
      "source": {
        "label": "Claude API docs — Tool use overview (motivating the failure cases)",
        "url": "https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview",
        "relation": "motivated by"
      }
    },
    {
      "id": "agt-project-analyst-q3",
      "type": "predict",
      "difficulty": 2,
      "prompt": "<p>An agent answers a question in 6 turns. The system prompt and tool definitions total 3,000 tokens, and each turn adds about 1,500 tokens of tool results and reasoning to the history. Predict the total input tokens billed at full price without caching, and the full-price equivalent with caching of the growing prefix (cache reads at one tenth of the input price, cache writes at 1.25 times). State your assumptions, then say what you would check in the usage data to confirm.</p>",
      "whyItMatters": "Cost per report decides how many eval runs you can afford.",
      "hints": [
        "Turn k re-sends the base plus (k−1) increments.",
        "With caching, each turn reads the previous prefix from cache and writes only the new part.",
        "Express both totals in full-price-equivalent tokens."
      ],
      "keyPoints": [
        "Without caching: the sum over k = 1..6 of 3000 + 1500(k−1) is 40,500 input tokens",
        "With caching: the first turn writes 3,000; each later turn reads the previous prefix and writes about 1,500 new tokens",
        "Full-price equivalent with caching is roughly 3,750 + 5 × 1,875 + 0.1 × 30,000 ≈ 16,100",
        "Check cache_read_input_tokens and cache_creation_input_tokens per turn; zero reads means something in the prefix changed or it is below the minimum length"
      ],
      "followUps": [
        "How does the saving change with 20 turns?"
      ],
      "source": {
        "label": "Claude API docs — Prompt caching (pricing multipliers)",
        "url": "https://platform.claude.com/docs/en/build-with-claude/prompt-caching",
        "relation": "motivated by"
      }
    },
    {
      "id": "agt-project-analyst-q4",
      "type": "derive",
      "difficulty": 3,
      "prompt": "<p>You compare agent versions A and B on $n$ cases, with $k$ runs per case. Model the score as $y_{v,i,r}=\\mu_v+c_i+\\varepsilon_{v,i,r}$ with case effect $c_i$ (variance $\\sigma_c^2$) and run noise (variance $\\sigma_\\varepsilon^2$). Derive the variance of the estimated difference $\\hat\\mu_B-\\hat\\mu_A$ for (a) the same cases for both versions, and (b) different cases for each version. For $n=6$, $\\sigma_c=3$, $\\sigma_\\varepsilon=2$, how many runs per case make the paired standard error 0.5?</p>",
      "whyItMatters": "It tells you where to spend your eval budget: more cases, more runs, or pairing.",
      "hints": [
        "Average over runs first, then over cases.",
        "In the paired design the case effect cancels in the per-case difference.",
        "Solve $\\sqrt{2\\sigma_\\varepsilon^2/(nk)}=0.5$ for $k$."
      ],
      "keyPoints": [
        "Paired: the variance is 2σ_ε²/(nk); the case effect cancels",
        "Unpaired: the variance is 2σ_c²/n + 2σ_ε²/(nk); more runs cannot remove the first term",
        "With n = 6 and σ_ε = 2: 8/(6k) = 0.25 gives k ≈ 5.3, so 6 runs per case",
        "Unpaired with the same numbers has a floor of sqrt(2·9/6) ≈ 1.73 however many runs you add"
      ],
      "followUps": [
        "What changes if the case effect differs between versions (an interaction term)?"
      ],
      "source": {
        "label": "Miller (2024) — Adding Error Bars to Evals, on paired differences (adapted)",
        "url": "https://arxiv.org/abs/2411.00640",
        "relation": "adapted from"
      }
    },
    {
      "id": "agt-project-analyst-q5",
      "type": "counterexample",
      "difficulty": 2,
      "prompt": "<p>Claim: \"If every number in the agent's report matches the data store, the report is numerically correct.\" Give two concrete counterexamples from equity analysis where every number matches and the report still misleads, and say which grader could catch each.</p>",
      "whyItMatters": "A code grader that passes can create false confidence.",
      "hints": [
        "Think about what is compared with what.",
        "Per-share figures across a change in share count.",
        "A one-off gain inside net profit."
      ],
      "keyPoints": [
        "Correct numbers combined wrongly: summing quarterly EPS across a bonus issue; comparing a quarter with the wrong base period",
        "Correct numbers that are not comparable: profit including a one-off gain presented as a trend",
        "Unit or scope errors: parent versus consolidated, VND bn versus mn",
        "Catching these needs a check on derived quantities or a judge criterion on earnings quality, not value matching alone"
      ],
      "followUps": [
        "Design a code check for one of your counterexamples."
      ],
      "source": {
        "label": "Islam et al. (2023) — FinanceBench, error analysis (motivating)",
        "url": "https://arxiv.org/abs/2311.11944",
        "relation": "motivated by"
      }
    },
    {
      "id": "agt-project-analyst-q6",
      "type": "connect",
      "difficulty": 2,
      "prompt": "<p>Map the practices of a careful equity backtest onto the evaluation of this agent: point-in-time data, train/validation/test separation, multiple-testing awareness, transaction costs, and live paper trading. For each, name the agent-evaluation counterpart and one way it can be violated without anyone noticing.</p>",
      "whyItMatters": "You already hold the right instincts; this makes them explicit in a new setting.",
      "hints": [
        "What is the analogue of trying 200 signal variants?",
        "What is the analogue of costs?",
        "What is the analogue of out-of-sample live performance?"
      ],
      "keyPoints": [
        "Point-in-time data ↔ as-of filtering in the store; violated by restatements or by the model's own training knowledge of later events",
        "Splits ↔ dev and test cases; violated by reading test failures while tuning",
        "Multiple testing ↔ many prompt variants scored on the same small set",
        "Costs ↔ tokens, latency and turns per report",
        "Live trading ↔ forecasts logged before results and scored after"
      ],
      "followUps": [
        "The model may know what happened after T from training. How would you detect and limit that?"
      ],
      "source": {
        "label": "Original, for this project",
        "url": "",
        "relation": "original"
      }
    }
  ]
}
);
