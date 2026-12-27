LAB.module("ai-agents", {
  "id": "agt-project-analyst",
  "order": 12,
  "title": "Project: a fundamental equity analyst agent",
  "summary": "A build-along project that runs beside the course: an agent that writes a company report on a Vietnamese listed stock as of a date T. You write the agent loop by hand, design its tools over a point-in-time data store, build the evaluation before improving anything, and later fine-tune a small open model for narrow sub-tasks. These lessons cover steps 0 to 3; later steps are added as you reach them.",
  "sources": [
    {
      "label": "Schluntz & Zhang (Anthropic, 2024) — Building Effective Agents",
      "url": "https://www.anthropic.com/engineering/building-effective-agents"
    },
    {
      "label": "Anthropic (2025) — Writing effective tools for agents",
      "url": "https://www.anthropic.com/engineering/writing-tools-for-agents"
    },
    {
      "label": "Grace, Hadfield, Olivares & De Jonghe (Anthropic, 2026) — Demystifying Evals for AI Agents",
      "url": "https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents"
    },
    {
      "label": "Anthropic (2025) — Effective context engineering for AI agents",
      "url": "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents"
    },
    {
      "label": "Claude API docs — Tool use overview",
      "url": "https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview"
    },
    {
      "label": "Claude API docs — Prompt caching",
      "url": "https://platform.claude.com/docs/en/build-with-claude/prompt-caching"
    },
    {
      "label": "Islam et al. (2023) — FinanceBench: A New Benchmark for Financial Question Answering",
      "url": "https://arxiv.org/abs/2311.11944"
    },
    {
      "label": "Miller (2024) — Adding Error Bars to Evals: A Statistical Approach to Language Model Evaluations",
      "url": "https://arxiv.org/abs/2411.00640"
    }
  ],
  "lessons": [
    {
      "id": "agt-project-analyst-0",
      "title": "Step 0 · Specify before you build: report, rubric, golden set",
      "minutes": 14,
      "html": "<h3>Why this comes first</h3>\n<p>\"A good analyst agent\" has no meaning until you write down what a good report is. Without that, every later change (a new tool, a longer prompt, a fine-tuned model) is judged by how the last output felt. Step 0 produces three artefacts that every later step reuses.</p>\n<ul>\n<li><strong>A report template.</strong> The sections you actually read: thesis, business model, recent results, earnings quality, drivers, valuation, risks, a testable forecast, sources.</li>\n<li><strong>A rubric.</strong> Ten or so criteria scored 0, 1 or 2, each one gradeable on its own. If two careful readers would give different scores, the criterion is not finished.</li>\n<li><strong>A golden set.</strong> A dozen (company, date T) pairs across sectors, split into <em>dev</em> (you look at failures and fix the agent) and <em>test</em> (you only read the score).</li>\n</ul>\n<h3>The backtest analogy</h3>\n<p>You already know this discipline from research. An eval set is a backtest of an agent, and the same failures apply.</p>\n<table><thead><tr><th>Backtest</th><th>Agent evaluation</th></tr></thead><tbody>\n<tr><td>Look-ahead bias</td><td>The agent (or its tools) sees data published after T</td></tr>\n<tr><td>Overfitting to the sample</td><td>Tuning prompts while reading test-set failures</td></tr>\n<tr><td>One lucky path</td><td>One run per case, with no estimate of run-to-run noise</td></tr>\n<tr><td>Survivorship</td><td>Choosing only companies whose story you already know</td></tr>\n</tbody></table>\n<div class=\"callout\"><strong>Point in time.</strong> Every case has a date T. A statement for Q2 becomes visible only on the day it was published. When the source gives no filing date, use a conservative default lag after the period ends and replace it with real dates when you have them.</div>\n<h3>What a rubric can and cannot do</h3>\n<p>Split the criteria by how they can be graded. Whether every number matches the data, whether anything is dated after T, and whether each figure traces to a tool result can all be checked by code. Whether the report explains <em>why</em> margins moved, or names what would falsify the thesis, needs a reader: you, or a model you have calibrated against your own scores. A rubric measures the quality of the write-up. It does not measure whether the forecasts come true; that needs outcomes and time, and is a separate track later in the project.</p>\n<h3>Do this</h3>\n<p>Write one short report by hand for a dev company using only the store, then score it and two published broker notes with your rubric. Rewrite every criterion on which you hesitated.</p>"
    },
    {
      "id": "agt-project-analyst-1",
      "title": "Step 1 · The agent loop, written by hand",
      "minutes": 18,
      "html": "<h3>The whole idea</h3>\n<p>An agent is a loop. Send the conversation to the model. If it asks for tools, run them and append the results. Repeat until it answers. Everything else in this project (retrieval, memory, sub-agents, a fine-tuned worker) plugs into this loop, so you write it once yourself.</p>\n<pre><code class=\"language-python\">messages = [user question]\nrepeat up to max_turns:\n    response = model(system, tools, messages)\n    add up response.usage\n    if response.stop_reason is not \"tool_use\": return the text\n    messages.append(assistant: response.content)        # all of it\n    results = [run(block) for each tool_use block]\n    messages.append(user: results)                      # all in one message</code></pre>\n<h3>What the API gives you</h3>\n<p>The API is stateless: you send the full history each time. A response has a list of content blocks (text, tool_use, and possibly thinking), a <code>stop_reason</code>, and token <code>usage</code>. A <code>tool_use</code> block carries an id, a tool name and a JSON input. You answer it with a <code>tool_result</code> block that repeats the id.</p>\n<h3>Three mistakes almost everyone makes once</h3>\n<ol>\n<li><strong>Keeping only the assistant's text.</strong> The next request must contain the assistant turn exactly as it came, tool_use blocks included; otherwise the results you send have nothing to refer to.</li>\n<li><strong>One message per tool result.</strong> When the model calls two tools in one turn, both results go back in a single user message. Splitting them pushes the model toward calling one tool at a time.</li>\n<li><strong>Letting a tool error crash the loop.</strong> An error is information. Return it with <code>is_error</code> set and a message that says what to try; the model usually corrects itself on the next turn.</li>\n</ol>\n<h3>Stopping</h3>\n<p><code>end_turn</code> is the normal end. <code>max_tokens</code> means the reply was cut off. <code>refusal</code> means the model declined. Your own turn limit is a fourth way to stop, and you must decide what to return when it triggers.</p>\n<h3>Cost: where the tokens go</h3>\n<p>Each turn re-sends the whole conversation, so input tokens grow roughly quadratically with the number of turns. Prompt caching changes that: a prefix that is byte-identical to an earlier request is read at a tenth of the input price or less, depending on the model. Caching is a prefix match, so anything that changes early in the prompt (a timestamp in the system prompt, tools in a different order) silently turns it off. Check <code>cache_read_input_tokens</code> in the usage; if it stays at zero, look for what changed, or whether the prefix is below the minimum cacheable length.</p>\n<div class=\"callout warn\"><strong>Workflow or agent?</strong> If you can write the steps down in advance, write them as code and call the model at each step. Use a model-driven loop when the path depends on what the tools return. A company report has both kinds of parts, and a later step compares the two designs on the same eval.</div>"
    },
    {
      "id": "agt-project-analyst-2",
      "title": "Step 2 · Tools are an interface you design",
      "minutes": 15,
      "html": "<h3>The reader of your tools</h3>\n<p>A tool definition is documentation for a reader who is fast, literal, and cannot ask you a follow-up question. Most of an agent's quality is decided here: what it can see, in which units, and what an error tells it to do next.</p>\n<h3>Choices in the starter tools, and why</h3>\n<ul>\n<li><strong>Few tools, shaped like analyst questions.</strong> \"Give me the main income lines for the last eight quarters\" is one call, not eight.</li>\n<li><strong>The as-of date is bound outside the model.</strong> The model cannot pass a date, so it cannot ask for the future by mistake. The store filters on publication date before anything is returned.</li>\n<li><strong>Units are in the result.</strong> \"VND bn\" appears in the text the model reads. A number without a unit invites an error of a factor of a thousand.</li>\n<li><strong>Errors say what to do.</strong> \"item_id not found: revenue. Available: net_sales, gross_profit, …\" lets the model fix its own call.</li>\n<li><strong>Arithmetic lives in code.</strong> Growth rates, margins and a DCF are functions. The model chooses inputs and reads outputs.</li>\n</ul>\n<h3>A real pitfall: per-share numbers</h3>\n<p>Summing four quarterly EPS figures gives a wrong trailing EPS whenever the share count changed during the year, and stock dividends and bonus issues are common in this market. The starter <code>ratios</code> tool divides trailing profit to the parent by the share count implied by the latest quarter. That is a choice with its own weaknesses. Find them: the step asks you to defend or replace one such decision in writing.</p>\n<h3>Testing tools</h3>\n<p>Write the test before the tool. Each data tool needs at least a test that runs it at an early date and checks that no later period, price or number appears in its output, and a test for its error message. These tests are cheap, need no model, and guard the one property the whole evaluation depends on.</p>\n<h3>How many tools?</h3>\n<p>Each tool definition is sent on every turn and must be told apart from the others. Merge two tools when the model keeps calling them together with the same arguments. Split one when its description needs the word \"or\". Measure the change on the eval instead of arguing about it.</p>"
    },
    {
      "id": "agt-project-analyst-3",
      "title": "Step 3 · Measure, with error bars",
      "minutes": 18,
      "html": "<h3>Three kinds of grader</h3>\n<table><thead><tr><th>Grader</th><th>Good for</th><th>Weakness</th></tr></thead><tbody>\n<tr><td>Code</td><td>Numbers match the store; nothing dated after T; every figure traces to a tool result</td><td>Blind to meaning; brittle number parsing</td></tr>\n<tr><td>Model judge</td><td>Does the report explain the change, state falsifiers, size the risks</td><td>Biases (length, position, self-preference); must be calibrated</td></tr>\n<tr><td>Human</td><td>Ground truth for the judge; usefulness</td><td>Slow, and you drift</td></tr>\n</tbody></table>\n<h3>Calibrating a judge</h3>\n<p>Score ten reports by hand. Run the judge on the same reports, one criterion per call, asking for a score and the quoted evidence. Compare criterion by criterion: agreement rate, and the direction of disagreement. Fix the criterion's wording first and the judge prompt second. Hide which agent version wrote the report.</p>\n<h3>Noise</h3>\n<p>The same agent on the same case gives different reports on different runs. With six dev cases and one run each, a difference of a few rubric points between two versions tells you nothing. Two habits remove most of the confusion.</p>\n<ul>\n<li><strong>Repeat.</strong> Run each case $k$ times and report the mean with an interval.</li>\n<li><strong>Pair.</strong> Compare versions on the same cases and analyse the per-case differences $d_i$. The interval for the mean difference is $\\bar d \\pm t_{n-1,\\,0.975}\\; s_d/\\sqrt{n}$. Case difficulty cancels out of $d_i$, which is why pairing is so much sharper than comparing two averages.</li>\n</ul>\n<p>With $n=6$ cases, $t_{5,\\,0.975}\\approx 2.57$. If the per-case differences have a standard deviation of 2 rubric points, the mean difference must exceed about $2.57\\times 2/\\sqrt 6 \\approx 2.1$ points before the interval excludes zero. That is a large effect, so expect to need more cases, more repeats, or both.</p>\n<div class=\"callout\"><strong>What the score is not.</strong> A high rubric score says the report is accurate, sourced and well argued as of T. It does not say the forecast was right. Forecast accuracy is tracked separately, against outcomes, the same way a live forecast journal is scored.</div>\n<h3>Report alongside the score</h3>\n<p>Cost and time per report, number of turns, and tool errors. An improvement of one rubric point that triples the cost is a different decision from one that is free.</p>"
    }
  ],
  "cheatsheet": [
    {
      "term": "Agent loop",
      "note": "Send history; while stop_reason is tool_use, run the tools, append all results in one user message, send again."
    },
    {
      "term": "tool_use / tool_result",
      "note": "Paired by id. The assistant turn goes back unchanged; results carry is_error when the tool failed."
    },
    {
      "term": "Point-in-time filter",
      "formula": "\\text{visible}(p, T) \\iff \\text{published}(p) \\le T",
      "note": "Applied in the store, before any tool formats its output."
    },
    {
      "term": "Prompt caching",
      "note": "Prefix match. A cached prefix is read at a tenth of the input price or less, depending on the model; any earlier byte change invalidates it."
    },
    {
      "term": "Paired interval",
      "formula": "\\bar d \\pm t_{n-1,\\,0.975}\\, \\frac{s_d}{\\sqrt{n}}",
      "note": "Mean per-case difference between two agent versions on the same cases."
    },
    {
      "term": "Trailing EPS on the latest share count",
      "formula": "\\text{EPS}_{TTM} = \\frac{\\sum_{4q} NI^{parent}}{NI^{parent}_{q}/\\text{EPS}_{q}}",
      "note": "Avoids summing quarterly EPS across a change in share count."
    },
    {
      "term": "Terminal share of a DCF",
      "formula": "\\frac{PV_{terminal}}{PV_{explicit}+PV_{terminal}}",
      "note": "Report it: it shows how much of the value rests on the terminal assumptions."
    },
    {
      "term": "dev / test split",
      "note": "Read failures only on dev. Test is for the headline score."
    }
  ],
  "flashcards": [
    {
      "q": "What must the request after a tool call contain, besides the tool results?",
      "a": "The assistant turn exactly as it was returned, including its tool_use blocks (and any thinking blocks), followed by one user message holding all the tool_result blocks."
    },
    {
      "q": "The model called two tools in one turn. How do you send the results?",
      "a": "Both tool_result blocks in a single user message, each with the matching tool_use_id."
    },
    {
      "q": "A tool raised an exception. What does the loop do?",
      "a": "Return a tool_result with is_error set and a message that says what went wrong and what to try. The loop continues."
    },
    {
      "q": "Why does prompt caching matter more for agents than for single calls?",
      "a": "Each turn re-sends the growing conversation. With a stable prefix, earlier turns are read at a tenth of the input price or less, depending on the model."
    },
    {
      "q": "Name two things that silently disable prompt caching.",
      "a": "A value that changes on every request early in the prompt (for example a timestamp in the system prompt), and tools or JSON keys serialised in a different order. A prefix below the minimum cacheable length also will not cache."
    },
    {
      "q": "Where is look-ahead prevented in this project: prompt, tool, or store?",
      "a": "In the store, which filters on publication date for the bound as-of date. The prompt states the date too, but a prompt alone is not a guarantee."
    },
    {
      "q": "Why not let the model compute growth rates itself?",
      "a": "It can make arithmetic slips that look plausible, and the number then cannot be traced to code. Calculations go through tools."
    },
    {
      "q": "Six dev cases, one run each, version B scores 1 point higher than A. Conclusion?",
      "a": "None yet. Run-to-run noise is unknown and n is tiny. Repeat runs and analyse paired per-case differences with an interval."
    },
    {
      "q": "What does a calibrated LLM judge mean?",
      "a": "On reports you scored by hand, its scores agree with yours criterion by criterion at a rate you set in advance, and you know in which direction it errs."
    }
  ],
  "projects": [
    {
      "id": "agt-project-analyst-p1",
      "title": "VN equity analyst agent, steps 0 to 3",
      "level": "core",
      "hours": "25–40",
      "goal": "Build the base of a fundamental analyst agent for Vietnamese listed companies: a specification and golden set, a hand-written agent loop, tools over a point-in-time store, and an evaluation with a calibrated judge and a measured baseline.",
      "data": "Public financial statements and prices only, loaded into a local point-in-time store. Free sources return limited history and no filing dates; the store uses conservative default publication lags until you load real dates. Never use data, code or signals from an employer.",
      "steps": [
        "Step 0: edit the report template, rubric and golden set; hand-score three reports.",
        "Step 1: write the agent loop until the nine loop tests pass, then pass the five-question gate with the real model.",
        "Step 2: add a DCF tool and a cash-quality tool, tests first, including a look-ahead test for each.",
        "Step 3: build the numeric grader and the judge, calibrate the judge on ten hand-scored reports, and record baseline v0 with intervals."
      ],
      "deliverables": [
        "spec/ (template, rubric, golden set) in your own words",
        "va/loop.py passing its tests",
        "two new tools with tests",
        "an eval runner that prints per-criterion scores with intervals, and a baseline file"
      ],
      "acceptance": [
        "Loop tests: 9 of 9 pass",
        "Gate: 5 of 5, including the question about an unpublished quarter",
        "No tool returns a period or price after T in the look-ahead tests",
        "Judge agreement with your hand scores meets the threshold you wrote down before running it"
      ],
      "extensions": [
        "Load real filing dates for the golden set and measure how many answers change",
        "Run the gate at low and high effort and compare turns, tokens and accuracy"
      ]
    }
  ],
  "frontier": {
    "asOf": "2026-12",
    "summary": "Financial question answering over filings remains hard for general models mainly because of retrieval and numeric grounding, not reasoning alone. Practical work has moved from prompt wording toward tool design, context management and evaluation discipline, and small fine-tuned models are used for narrow, high-volume sub-tasks beside a stronger general model.",
    "threads": [
      {
        "title": "Grounded financial QA",
        "why": "FinanceBench showed that models with naive retrieval fail a large share of questions that an analyst answers from one filing. The failure modes (wrong period, wrong unit, unsupported number) are the ones your code grader targets.",
        "refs": [
          {
            "label": "Islam et al. (2023) — FinanceBench: A New Benchmark for Financial Question Answering",
            "url": "https://arxiv.org/abs/2311.11944"
          }
        ]
      },
      {
        "title": "Evaluation statistics for LLM systems",
        "why": "Treating eval questions as a sample, reporting standard errors and using paired comparisons is becoming the expected standard. With a dozen cases you are in the small-sample regime, where it matters most.",
        "refs": [
          {
            "label": "Miller (2024) — Adding Error Bars to Evals: A Statistical Approach to Language Model Evaluations",
            "url": "https://arxiv.org/abs/2411.00640"
          },
          {
            "label": "Grace, Hadfield, Olivares & De Jonghe (Anthropic, 2026) — Demystifying Evals for AI Agents",
            "url": "https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents"
          },
          {
            "label": "Zheng et al. (NeurIPS 2023) — Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena",
            "url": "https://arxiv.org/abs/2306.05685"
          }
        ]
      },
      {
        "title": "Parameter-efficient fine-tuning on consumer hardware",
        "why": "LoRA and its quantised variant make it possible to adapt a model of a few billion parameters on a single 12 GB card. The open question for this project is which sub-tasks are narrow enough for such a model to match a large one at a fraction of the cost.",
        "refs": [
          {
            "label": "Hu et al. (ICLR 2022) — LoRA: Low-Rank Adaptation of Large Language Models",
            "url": "https://arxiv.org/abs/2106.09685"
          },
          {
            "label": "Dettmers et al. (NeurIPS 2023) — QLoRA: Efficient Finetuning of Quantized LLMs",
            "url": "https://arxiv.org/abs/2305.14314"
          }
        ]
      },
      {
        "title": "Tools and context as the main design surface",
        "why": "Guidance from practitioners converges on simple loops, a small set of well-described tools, and deliberate control of what enters the context window.",
        "refs": [
          {
            "label": "Schluntz & Zhang (Anthropic, 2024) — Building Effective Agents",
            "url": "https://www.anthropic.com/engineering/building-effective-agents"
          },
          {
            "label": "Anthropic (2025) — Writing effective tools for agents",
            "url": "https://www.anthropic.com/engineering/writing-tools-for-agents"
          },
          {
            "label": "Anthropic (2025) — Effective context engineering for AI agents",
            "url": "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents"
          }
        ]
      }
    ],
    "openQuestions": [
      "How should an analyst agent's forecasts be scored when outcomes arrive quarterly and the sample is a few dozen per year?",
      "Can a judge calibrated on your scores for one sector be trusted on another, where the accounting differs (banks, developers)?",
      "Which parts of a company report benefit from a model-driven loop, and which are better as a fixed pipeline?"
    ],
    "brainstorm": [
      "Pick one rubric criterion you could not grade by code and sketch a code check that captures half of it.",
      "List three ways your golden set could flatter the agent, and how you would detect each.",
      "Which narrow sub-task in your pipeline would you fine-tune a small model for first, and how would you know it worked?"
    ]
  }
}
);
